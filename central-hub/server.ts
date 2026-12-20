import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { Pool } from "pg";
import { createCentralDb, normalizePostgresUrl, type CentralDbAdapter, type DbUser } from "./db";

dotenv.config();

const app = express();
app.set("trust proxy", 1);
const IS_PROD = process.env.NODE_ENV === "production";
const PORT = Number(process.env.CENTRAL_PORT) || 4000;
const RAW_JWT_SECRET = (process.env.CENTRAL_JWT_SECRET || "").trim();
if (IS_PROD && (!RAW_JWT_SECRET || RAW_JWT_SECRET.length < 16 || RAW_JWT_SECRET === "showcare-local-dev-secret-change-in-prod")) {
  console.error("[Central Hub] FATAL: Set a strong CENTRAL_JWT_SECRET (16+ chars) in production .env!");
  process.exit(1);
}
const JWT_SECRET = RAW_JWT_SECRET || "showcare-local-dev-secret-change-in-prod";
const COOKIE_NAME = "showcare_sso";
const EXPLICIT_COOKIE_DOMAIN = (process.env.COOKIE_DOMAIN || "").trim();
const PUBLIC_RECAP_URL = (process.env.PUBLIC_RECAP_URL || "").trim().replace(/\/$/, "");
const PUBLIC_IMAGE_URL = (process.env.PUBLIC_IMAGE_URL || "").trim().replace(/\/$/, "");
const INTERNAL_RECAP_URL = (process.env.INTERNAL_RECAP_URL || "http://127.0.0.1:3000").trim().replace(/\/$/, "");
const INTERNAL_IMAGE_URL = (process.env.INTERNAL_IMAGE_URL || "http://127.0.0.1:3001").trim().replace(/\/$/, "");
const RAW_ADMIN_PATH = (process.env.ADMIN_SECRET_PATH || "").trim();
const ADMIN_MOUNT_PATHS: string[] = RAW_ADMIN_PATH
  ? [RAW_ADMIN_PATH.startsWith("/") ? RAW_ADMIN_PATH.replace(/\/+$/, "") : `/${RAW_ADMIN_PATH.replace(/\/+$/, "")}`]
  : ["/", "/admin"];

// Bounded in-memory rate limiter for auth & payment routes
const hubRateMap = new Map<string, { count: number; resetAt: number }>();
const MAX_HUB_RATE_KEYS = 10_000;

function createHubRateLimiter(maxRequests: number, windowMs: number, scope: string) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "127.0.0.1";
    const key = `${scope}:${ip}`;
    const now = Date.now();
    const cur = hubRateMap.get(key);
    if (!cur || now > cur.resetAt) {
      if (hubRateMap.size >= MAX_HUB_RATE_KEYS) {
        const oldestKey = hubRateMap.keys().next().value;
        if (oldestKey) hubRateMap.delete(oldestKey);
      }
      hubRateMap.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (cur.count >= maxRequests) {
      const retrySec = Math.max(1, Math.ceil((cur.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retrySec));
      return res.status(429).json({
        success: false,
        error: `Too many requests. Please wait ${retrySec}s and try again.`
      });
    }
    cur.count += 1;
    return next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hubRateMap.entries()) {
    if (now > v.resetAt) hubRateMap.delete(k);
  }
}, 5 * 60_000).unref();

const loginRateLimiter = createHubRateLimiter(15, 15 * 60_000, "login");
const registerRateLimiter = createHubRateLimiter(5, 60 * 60_000, "register");
const orderRateLimiter = createHubRateLimiter(12, 15 * 60_000, "orders");

function isLocalInternalRequest(req: express.Request): boolean {
  const ip = String(req.socket.remoteAddress || "");
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

/** Safe wrapper so rejected promises in Express 4 async handlers never crash Node */
const asyncHandler =
  (fn: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<any>) =>
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

function parseFiniteInt(val: unknown): number | null {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return Math.floor(n);
}

const ORDER_PLAN_CATALOG: Record<string, { credits: number; amountMmk: string; label: string }> = {
  starter: { credits: 100, amountMmk: "5,000 MMK", label: "Starter Pack" },
  member: { credits: 150, amountMmk: "8,000 MMK", label: "Member Monthly" },
  gold: { credits: 300, amountMmk: "15,000 MMK", label: "Gold Monthly" },
  platinum: { credits: 500, amountMmk: "30,000 MMK", label: "Platinum Pro" },
  pro: { credits: 1000, amountMmk: "50,000 MMK", label: "Studio Pro Pack" }
};

app.use(express.json({ limit: "2mb" }));

// Dynamic CORS allowing both local apps (localhost & *.localhost) + production subdomains
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const extraAllowed = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  const isLocalOrigin =
    typeof origin === "string" &&
    /^https?:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/i.test(origin);
  const isAllowed = !origin || isLocalOrigin || extraAllowed.includes(origin);

  if (origin && isAllowed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// =========================================================================
// 1. Central Database & Persisted Platform Settings
// =========================================================================
const db: CentralDbAdapter = createCentralDb();

const SETTINGS_PATH = path.resolve(process.cwd(), "central-hub", "data", "settings.json");

interface CentralSettings {
  starterCredits: number;
  image1kCost: number;
  image2kCost: number;
  recapCost: number;
  requireCentralAuth: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

const DEFAULT_SETTINGS: CentralSettings = {
  starterCredits: 20,
  image1kCost: 5,
  image2kCost: 10,
  recapCost: 10,
  requireCentralAuth: String(process.env.REQUIRE_CENTRAL_AUTH || "").toLowerCase() === "true",
  maintenanceMode: false,
  maintenanceMessage: ""
};

const PLATFORM_SETTINGS_DB_KEY = "platform_settings_json";
let cachedPlatformSettings: CentralSettings = { ...DEFAULT_SETTINGS };

function loadSettingsFromDisk(): Partial<CentralSettings> | null {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8"));
    }
  } catch {}
  return null;
}

async function hydrateSettingsFromDb(): Promise<CentralSettings> {
  try {
    const all = await db.getAllSettings();
    if (all[PLATFORM_SETTINGS_DB_KEY]) {
      const parsed = JSON.parse(all[PLATFORM_SETTINGS_DB_KEY]);
      cachedPlatformSettings = { ...DEFAULT_SETTINGS, ...parsed };
      return cachedPlatformSettings;
    }
    const disk = loadSettingsFromDisk();
    if (disk) {
      cachedPlatformSettings = { ...DEFAULT_SETTINGS, ...disk };
      await db.setSetting(PLATFORM_SETTINGS_DB_KEY, JSON.stringify(cachedPlatformSettings)).catch(() => {});
      return cachedPlatformSettings;
    }
  } catch {}
  cachedPlatformSettings = { ...DEFAULT_SETTINGS };
  return cachedPlatformSettings;
}

function loadSettings(): CentralSettings {
  return { ...cachedPlatformSettings };
}

async function saveSettings(next: Partial<CentralSettings>): Promise<CentralSettings> {
  const merged: CentralSettings = { ...cachedPlatformSettings, ...next };
  cachedPlatformSettings = merged;
  await db.setSetting(PLATFORM_SETTINGS_DB_KEY, JSON.stringify(merged));
  return { ...merged };
}

function persistEnvKey(keyName: string, value: string) {
  const envPath = path.resolve(process.cwd(), ".env");
  const cleanVal = value.replace(/[\r\n]+/g, "").trim();
  process.env[keyName] = cleanVal;
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  const regex = new RegExp(`^${keyName}=.*$`, "m");
  const line = `${keyName}="${cleanVal.replace(/"/g, '\\"')}"`;
  if (regex.test(content)) {
    content = content.replace(regex, line);
  } else {
    content = `${content.trimEnd()}\n${line}\n`;
  }
  const tmpPath = `${envPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmpPath, envPath);
}

// =========================================================================
// 2. Password Hashing (scrypt) & Stateless HMAC-SHA256 JWT Helpers
// =========================================================================
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str: string): string {
  let pad = str.replace(/-/g, "+").replace(/_/g, "/");
  while (pad.length % 4) pad += "=";
  return Buffer.from(pad, "base64").toString("utf8");
}

function signToken(payload: { uid: number; username: string; role: string }): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14;
  const body = base64UrlEncode(JSON.stringify({ ...payload, exp }));
  const sig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64UrlEncode(sig)}`;
}

function verifyToken(token: string): { uid: number; username: string; role: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = base64UrlEncode(
      crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest()
    );
    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const decoded = JSON.parse(base64UrlDecode(body));
    if (!decoded?.uid || (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000))) {
      return null;
    }
    return { uid: Number(decoded.uid), username: String(decoded.username), role: String(decoded.role || "user") };
  } catch {
    return null;
  }
}

function parseCookies(req: express.Request): Record<string, string> {
  const header = req.headers.cookie || "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function resolveCookieDomain(): string | null {
  if (EXPLICIT_COOKIE_DOMAIN && !/^\.?localhost$/i.test(EXPLICIT_COOKIE_DOMAIN)) {
    return EXPLICIT_COOKIE_DOMAIN;
  }
  return null;
}

function setSessionCookie(req: express.Request, res: express.Response, token: string) {
  const domain = resolveCookieDomain();
  const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${60 * 60 * 24 * 14}`
  ];
  if (domain) attrs.push(`Domain=${domain}`);
  if (isHttps) attrs.push("Secure");
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function clearSessionCookie(_req: express.Request, res: express.Response) {
  const domain = resolveCookieDomain();
  const attrs = [`${COOKIE_NAME}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (domain) attrs.push(`Domain=${domain}`);
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function serializeUser(u: DbUser) {
  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name || u.username,
    role: u.role,
    plan: u.plan,
    credits: u.credits,
    isActive: Boolean(u.is_active),
    createdAt: u.created_at
  };
}

async function getAuthUser(req: express.Request): Promise<DbUser | null> {
  const cookies = parseCookies(req);
  const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
  const rawToken = cookies[COOKIE_NAME] || bearer;
  if (!rawToken) return null;
  const decoded = verifyToken(rawToken);
  if (!decoded) return null;
  return await db.getUserById(decoded.uid, true);
}

// =========================================================================
// 3. Public Auth, Settings & Shared Credits API (Used by :3000 & :3001)
// =========================================================================
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Show Care Central Auth & Admin Hub",
    port: PORT,
    databaseEngine: db.engine,
    databaseLabel: db.engineLabel
  });
});

app.get("/api/public/settings", (_req, res) => {
  res.json({ success: true, settings: loadSettings() });
});

app.post("/api/auth/register", registerRateLimiter, asyncHandler(async (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const displayName = String(req.body?.displayName || username).trim();

  if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
    return res.status(400).json({ success: false, error: "Username must be 3-32 characters (letters, numbers, _, ., -)." });
  }
  if (password.length < 4) {
    return res.status(400).json({ success: false, error: "Password must be at least 4 characters." });
  }

  try {
    const starterCredits = loadSettings().starterCredits;
    const user = await db.createUser({
      username,
      displayName,
      passwordHash: hashPassword(password),
      role: "user",
      plan: "standard",
      credits: starterCredits,
      txSource: "central",
      txReason: "Welcome Starter Credits"
    });
    const token = signToken({ uid: user.id, username: user.username, role: user.role });
    setSessionCookie(req, res, token);
    return res.status(201).json({ success: true, token, user: serializeUser(user) });
  } catch (err: any) {
    if (/UNIQUE|duplicate key/i.test(err?.message || "")) {
      return res.status(409).json({ success: false, error: "Username already exists." });
    }
    return res.status(500).json({ success: false, error: IS_PROD ? "Registration failed." : err?.message || "Registration failed." });
  }
}));

app.post("/api/auth/login", loginRateLimiter, asyncHandler(async (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password are required." });
  }

  try {
    const user = await db.getUserByUsername(username);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ success: false, error: "Invalid username or password." });
    }
    if (!user.is_active) {
      return res.status(403).json({ success: false, error: "Account is suspended. Contact admin." });
    }

    const token = signToken({ uid: user.id, username: user.username, role: user.role });
    setSessionCookie(req, res, token);
    return res.json({ success: true, token, user: serializeUser(user) });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: IS_PROD ? "Login failed." : err?.message || "Login failed." });
  }
}));

app.post("/api/auth/logout", (req, res) => {
  clearSessionCookie(req, res);
  return res.json({ success: true });
});

app.get("/api/auth/me", asyncHandler(async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.json({ authenticated: false, user: null, databaseLabel: db.engineLabel });
    return res.json({ authenticated: true, user: serializeUser(user), databaseLabel: db.engineLabel });
  } catch (err: any) {
    return res.status(500).json({ authenticated: false, error: IS_PROD ? "Authentication check failed." : err?.message });
  }
}));

app.post("/api/credits/deduct", asyncHandler(async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, error: "Please log in first." });
  }

  const amount = parseFiniteInt(req.body?.amount);
  const appSource = String(req.body?.appSource || "image-studio").slice(0, 40);
  const reason = String(req.body?.reason || "Studio generation").slice(0, 140);

  if (amount === null || amount <= 0 || amount > 100000) {
    return res.status(400).json({ success: false, error: "Deduction amount must be a valid positive integer." });
  }

  const result = await db.deductCreditsAtomic(user.id, amount, appSource, reason);
  if (!result.ok) {
    return res.status(402).json({
      success: false,
      code: "INSUFFICIENT_CREDITS",
      credits: result.credits,
      error: `Not enough credits (need ${amount} cr, you have ${result.credits} cr).`
    });
  }
  return res.json({ success: true, credits: result.credits, deducted: amount, appSource });
}));

// Localhost-only internal refund endpoint used when an upfront reserved AI generation fails
app.post("/api/internal/credits/refund", asyncHandler(async (req, res) => {
  if (!isLocalInternalRequest(req)) {
    return res.status(403).json({ success: false, error: "Localhost internal access only." });
  }
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, error: "Valid session required." });
  }
  const amount = parseFiniteInt(req.body?.amount);
  const appSource = String(req.body?.appSource || "image-studio").slice(0, 40);
  const reason = String(req.body?.reason || "Failed render refund").slice(0, 140);
  if (amount === null || amount <= 0 || amount > 100000) {
    return res.status(400).json({ success: false, error: "Refund amount must be a valid positive integer." });
  }
  const result = await db.refundCreditsAtomic(user.id, amount, appSource, reason);
  if (!result.ok) {
    return res.status(404).json({ success: false, error: "User not found." });
  }
  return res.json({ success: true, credits: result.credits, refunded: amount, appSource });
}));

app.get("/api/credits/history", asyncHandler(async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, error: "Login required." });
  }
  const rows = await db.getUserTransactions(user.id, 40);
  return res.json({ success: true, credits: user.credits, transactions: rows });
}));

// =========================================================================
// 4. Unified Admin Management API (Users, Credits, API Keys, Settings, Health)
// =========================================================================
async function requireAdmin(req: express.Request, res: express.Response): Promise<DbUser | null> {
  const user = await getAuthUser(req);
  if (!user || user.role !== "admin") {
    res.status(403).json({ success: false, error: "Admin login required." });
    return null;
  }
  return user;
}

const MANAGED_KEYS = [
  { id: "gemini", envKey: "GEMINI_API_KEY", secretKey: "gemini_api_key", label: "Google Gemini API (Vision & Standard Prompts)" },
  { id: "openrouter", envKey: "OPENROUTER_API_KEY", secretKey: "openrouter_api_key", label: "OpenRouter API (Pro Claude, GPT-4o & 2K Images)" },
  { id: "groq", envKey: "GROQ_API_KEY", secretKey: "groq_api_key", label: "Groq Whisper API (Fast Audio Transcription)" },
  { id: "elevenlabs", envKey: "ELEVENLABS_API_KEY", secretKey: "elevenlabs_api_key", label: "ElevenLabs API (v4 Burmese Voice & Cloning)" },
  { id: "fal", envKey: "FAL_KEY", secretKey: "fal_api_key", label: "Fal.ai API (4K Upscale, Face Swap, Inpaint)" },
  { id: "nara", envKey: "NARA_TTS_WORKER_URL", secretKey: "nara_tts_worker_url", label: "Nara Burmese TTS Worker URL (Optional)" },
  { id: "linkproxy", envKey: "LINK_DOWNLOADER_API_URL", secretKey: "link_downloader_api_url", label: "Universal Link Downloader Proxy URL (Optional)" },
  { id: "kbzpay", envKey: "KBZPAY_ACCOUNT", secretKey: "kbzpay_account", label: "KBZPay Receiving Account (Name & Phone)" },
  { id: "wavepay", envKey: "WAVEPAY_ACCOUNT", secretKey: "wavepay_account", label: "WavePay Receiving Account (Name & Phone)" },
  { id: "database", envKey: "DATABASE_URL", secretKey: "database_url", label: "Supabase / PostgreSQL DATABASE_URL (Optional)" },
  { id: "jwt", envKey: "CENTRAL_JWT_SECRET", secretKey: "central_jwt_secret", label: "Central SSO JWT Secret" }
] as const;

function maskSecret(val?: string) {
  const clean = (val || "").trim();
  if (!clean) return "";
  if (clean.length <= 8) return "••••";
  return `${clean.slice(0, 6)}••••${clean.slice(-4)}`;
}

async function pingLocalService(url: string): Promise<{ online: boolean; status: number }> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return { online: r.ok, status: r.status };
  } catch {
    return { online: false, status: 0 };
  }
}

app.get("/api/admin/overview", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const txLimit = parseFiniteInt(req.query?.txLimit) ?? 200;
    const [{ users, transactions }, recapPing, imagePing] = await Promise.all([
      db.getAdminOverview(txLimit),
      pingLocalService(`${INTERNAL_RECAP_URL}/`),
      pingLocalService(`${INTERNAL_IMAGE_URL}/api/health`)
    ]);
    const serialized = users.map(serializeUser);
    const totalCredits = serialized.reduce((sum, u) => sum + u.credits, 0);
    return res.json({
      success: true,
      stats: {
        totalUsers: serialized.length,
        activeUsers: serialized.filter(u => u.isActive).length,
        proUsers: serialized.filter(u => u.plan === "pro").length,
        totalCredits,
        databaseLabel: db.engineLabel
      },
      services: {
        recap: recapPing,
        image: imagePing
      },
      settings: loadSettings(),
      users: serialized,
      transactions
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: IS_PROD ? "Failed to load admin overview." : err?.message });
  }
}));

app.get("/api/admin/keys", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const dbSettings = await db.getAllSettings().catch(() => ({} as Record<string, string>));
  const keys = MANAGED_KEYS.map(item => {
    const raw = (dbSettings[item.secretKey] || process.env[item.envKey] || "").trim();
    return {
      id: item.id,
      envKey: item.envKey,
      label: item.label,
      configured: raw.length > 2,
      masked: maskSecret(raw)
    };
  });
  return res.json({ success: true, keys });
}));

app.post("/api/admin/keys/rotate", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const envKey = String(req.body?.envKey || "").trim();
  const rawValue = String(req.body?.value || "").trim();
  const allowed = MANAGED_KEYS.find(k => k.envKey === envKey);
  if (!allowed) {
    return res.status(400).json({ success: false, error: "Unsupported environment key." });
  }
  const value = allowed.envKey === "DATABASE_URL" ? normalizePostgresUrl(rawValue) : rawValue;
  if (!value) {
    return res.status(400).json({ success: false, error: "Key value cannot be empty." });
  }
  try {
    persistEnvKey(allowed.envKey, value);
    await db.setSetting(allowed.secretKey, value).catch(() => {});
    const needsRestart = allowed.envKey === "DATABASE_URL" || allowed.envKey === "CENTRAL_JWT_SECRET";
    return res.json({
      success: true,
      envKey: allowed.envKey,
      masked: maskSecret(value),
      needsRestart,
      message: needsRestart
        ? `${allowed.envKey} saved to .env — restart Central Hub (:4000) to activate the new value.`
        : `${allowed.envKey} saved & synced live to Recap Studio (:3000) and Image Studio (:3001)!`
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: IS_PROD ? "Failed to update key." : err?.message || "Failed to update .env" });
  }
}));

// Localhost-only internal secrets endpoint so Recap Studio (:3000) & Image Studio (:3001) read live keys managed here
app.get("/api/internal/secrets", asyncHandler(async (req, res) => {
  if (!isLocalInternalRequest(req)) {
    return res.status(403).json({ success: false, error: "Localhost internal access only." });
  }
  const dbSettings = await db.getAllSettings().catch(() => ({} as Record<string, string>));
  const secrets: Record<string, string> = {};
  for (const item of MANAGED_KEYS) {
    if (item.secretKey === "database_url" || item.secretKey === "central_jwt_secret") continue;
    const val = (dbSettings[item.secretKey] || process.env[item.envKey] || "").trim();
    if (val) secrets[item.secretKey] = val;
  }
  return res.json({ success: true, secrets });
}));

// Unified KBZPay / WavePay Payment Slip Orders (submitted from Recap :3000 or Image :3001, approved here in :4000/admin)
app.get("/api/orders", asyncHandler(async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ success: false, error: "Login required." });
  const orders = await db.listPaymentOrders(user.id, 25);
  return res.json({ success: true, orders });
}));

app.post("/api/orders", orderRateLimiter, asyncHandler(async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) return res.status(401).json({ success: false, error: "Please sign in via the top bar before submitting a payment slip." });
  const rawPlanId = String(req.body?.plan_id || req.body?.planId || "gold").trim().toLowerCase();
  const planDef = ORDER_PLAN_CATALOG[rawPlanId] || ORDER_PLAN_CATALOG.gold;
  const planId = ORDER_PLAN_CATALOG[rawPlanId] ? rawPlanId : "gold";
  // Derive credits & price strictly server-side from catalog so client cannot spoof credit amounts
  const amountMmk = planDef.amountMmk;
  const creditsAmount = planDef.credits;
  const paymentMethod = String(req.body?.payment_method || req.body?.paymentMethod || "KBZPay").trim().slice(0, 40);
  const transactionRef = String(req.body?.transaction_ref || req.body?.transactionRef || "").trim().slice(0, 120);
  const rawSlip = String(req.body?.slip_data_url || req.body?.slipDataUrl || "").trim();
  const slipDataUrl =
    !rawSlip || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(rawSlip) || /^https:\/\//i.test(rawSlip)
      ? rawSlip
      : "";
  if (slipDataUrl.length > 450_000) {
    return res.status(400).json({ success: false, error: "Payment slip image is too large (max ~320 KB after compression)." });
  }
  if (!transactionRef && !slipDataUrl) {
    return res.status(400).json({ success: false, error: "Please provide a transaction reference or valid payment slip image." });
  }
  try {
    const order = await db.createPaymentOrder({
      userId: user.id,
      username: user.username,
      planId,
      amountMmk,
      creditsAmount,
      paymentMethod,
      transactionRef,
      slipDataUrl
    });
    return res.json({ success: true, order });
  } catch (err: any) {
    if (/UNIQUE|duplicate key/i.test(err?.message || "")) {
      return res.status(409).json({ success: false, error: "This transaction reference has already been submitted." });
    }
    throw err;
  }
}));

app.get("/api/admin/orders", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const orders = await db.listPaymentOrders(undefined, 80);
  return res.json({ success: true, orders });
}));

app.post("/api/admin/orders/:id/review", asyncHandler(async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const orderId = parseFiniteInt(req.params.id);
  const decision = String(req.body?.decision || "").toLowerCase();
  const adminNote = String(req.body?.adminNote || "").trim().slice(0, 240);
  if (!orderId || orderId <= 0 || (decision !== "approved" && decision !== "rejected")) {
    return res.status(400).json({ success: false, error: "Valid order id and decision ('approved' or 'rejected') required." });
  }
  const result = await db.reviewPaymentOrder(orderId, decision as "approved" | "rejected", admin.username, adminNote);
  if (!result.ok) return res.status(400).json({ success: false, error: result.error });
  return res.json({ success: true, order: result.order, credits: result.credits });
}));

app.post("/api/admin/keys/test", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const id = String(req.body?.id || "");
  try {
    if (id === "openrouter") {
      const key = (process.env.OPENROUTER_API_KEY || "").trim();
      if (!key) return res.json({ ok: false, message: "OPENROUTER_API_KEY is not configured." });
      const r = await fetch("https://openrouter.ai/api/v1/credits", {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(6000)
      });
      if (!r.ok) return res.json({ ok: false, message: `OpenRouter returned HTTP ${r.status}` });
      const d: any = await r.json();
      const rem = typeof d?.data?.total_credits === "number" && typeof d?.data?.total_usage === "number"
        ? (d.data.total_credits - d.data.total_usage).toFixed(2)
        : "unknown";
      return res.json({ ok: true, message: `OpenRouter OK — Wallet balance: $${rem}` });
    }
    if (id === "gemini") {
      const key = (process.env.GEMINI_API_KEY || "").trim();
      if (!key) return res.json({ ok: false, message: "GEMINI_API_KEY is not configured." });
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`, {
        signal: AbortSignal.timeout(6000)
      });
      if (!r.ok) return res.json({ ok: false, message: `Gemini API check returned HTTP ${r.status}` });
      return res.json({ ok: true, message: "Gemini API key is valid and reachable." });
    }
    if (id === "fal") {
      const key = (process.env.FAL_KEY || "").trim();
      if (!key) return res.json({ ok: false, message: "FAL_KEY is not configured yet." });
      return res.json({ ok: true, message: `FAL_KEY is configured (${maskSecret(key)}).` });
    }
    if (id === "database") {
      const dbUrl = normalizePostgresUrl(process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || "");
      if (!dbUrl || !/^postgres(ql)?:\/\//i.test(dbUrl)) {
        return res.json({ ok: true, message: `Active DB Engine: ${db.engineLabel} (paste a Supabase Session Pooler URI to connect)` });
      }
      const isLocalPg = /localhost|127\.0\.0\.1/i.test(dbUrl);
      const testPool = new Pool({
        connectionString: dbUrl,
        ssl: isLocalPg ? false : { rejectUnauthorized: false },
        connectionTimeoutMillis: 6000,
        max: 1
      });
      try {
        const r = await testPool.query("SELECT current_database() AS db, COUNT(*)::int AS tables FROM pg_tables WHERE schemaname = 'public'");
        const tblCount = Number(r.rows[0]?.tables || 0);
        const activeNote = db.engine === "postgresql"
          ? `Connected LIVE (${db.engineLabel} · ${tblCount} public tables)`
          : `Connection OK (${tblCount} public tables) — restart Central Hub (:4000) to switch from SQLite to Supabase!`;
        return res.json({ ok: true, message: activeNote });
      } finally {
        await testPool.end().catch(() => {});
      }
    }
    return res.json({ ok: true, message: "Configuration present." });
  } catch (err: any) {
    return res.json({ ok: false, message: err?.message || "Connection test failed." });
  }
}));

app.get("/api/admin/settings", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  return res.json({ success: true, settings: loadSettings() });
}));

app.post("/api/admin/settings", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const body = req.body || {};
  const next = await saveSettings({
    starterCredits: Math.max(0, Math.floor(Number(body.starterCredits ?? 20))),
    image1kCost: Math.max(0, Math.floor(Number(body.image1kCost ?? 5))),
    image2kCost: Math.max(0, Math.floor(Number(body.image2kCost ?? 10))),
    recapCost: Math.max(0, Math.floor(Number(body.recapCost ?? 10))),
    requireCentralAuth: Boolean(body.requireCentralAuth),
    maintenanceMode: Boolean(body.maintenanceMode),
    maintenanceMessage: String(body.maintenanceMessage || "").slice(0, 240)
  });
  try {
    persistEnvKey("REQUIRE_CENTRAL_AUTH", next.requireCentralAuth ? "true" : "false");
  } catch {}
  return res.json({ success: true, settings: next });
}));

app.post("/api/admin/users", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const displayName = String(req.body?.displayName || username).trim();
  const plan = req.body?.plan === "pro" ? "pro" : "standard";
  const role = req.body?.role === "admin" ? "admin" : "user";
  const credits = Math.max(0, Math.floor(Number(req.body?.credits ?? 500)));

  if (!/^[a-z0-9_.-]{3,32}$/.test(username) || password.length < 4) {
    return res.status(400).json({ success: false, error: "Valid username (3-32 chars) and password (4+ chars) required." });
  }

  try {
    const created = await db.createUser({
      username,
      displayName,
      passwordHash: hashPassword(password),
      role,
      plan,
      credits,
      txSource: "admin",
      txReason: "Admin initial balance"
    });
    return res.status(201).json({ success: true, user: serializeUser(created) });
  } catch (err: any) {
    return res.status(409).json({
      success: false,
      error: /UNIQUE|duplicate key/i.test(err?.message || "") ? "Username already exists." : (IS_PROD ? "Failed to create user." : err?.message)
    });
  }
}));

app.post("/api/admin/users/:id/credits", asyncHandler(async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const userId = parseFiniteInt(req.params.id);
  const delta = parseFiniteInt(req.body?.delta);
  const reason = String(req.body?.reason || ((delta ?? 0) >= 0 ? "Admin Top-Up" : "Admin Adjustment")).slice(0, 140);
  if (!userId || userId <= 0 || delta === null || delta === 0 || Math.abs(delta) > 10000000) {
    return res.status(400).json({ success: false, error: "Valid user id and non-zero integer delta required." });
  }

  const result = await db.adjustCreditsAtomic(userId, delta, reason);
  if (!result.ok) return res.status(404).json({ success: false, error: "User not found." });
  return res.json({ success: true, credits: result.credits });
}));

app.patch("/api/admin/users/:id", asyncHandler(async (req, res) => {
  const adminUser = await requireAdmin(req, res);
  if (!adminUser) return;
  const userId = parseFiniteInt(req.params.id);
  if (!userId || userId <= 0) return res.status(400).json({ success: false, error: "Valid user id required." });
  const target = await db.getUserById(userId);
  if (!target) return res.status(404).json({ success: false, error: "User not found." });

  const plan = req.body?.plan === "pro" || req.body?.plan === "standard" ? req.body.plan : target.plan;
  const isActive = typeof req.body?.isActive === "boolean" ? (userId === adminUser.id ? true : req.body.isActive) : target.is_active;
  const passwordHash =
    typeof req.body?.password === "string" && req.body.password.length >= 4
      ? hashPassword(req.body.password)
      : target.password_hash;

  const updated = await db.updateUser(userId, { plan, isActive, passwordHash });
  return res.json({ success: true, user: updated ? serializeUser(updated) : null });
}));

app.delete("/api/admin/users/:id", asyncHandler(async (req, res) => {
  const adminUser = await requireAdmin(req, res);
  if (!adminUser) return;
  const userId = parseFiniteInt(req.params.id);
  if (!userId || userId <= 0 || userId === adminUser.id) {
    return res.status(400).json({ success: false, error: "Cannot delete your own active admin account." });
  }
  const ok = await db.deleteUser(userId);
  return res.json({ success: ok });
}));

// =========================================================================
// 5. Unified Bitbucket-Styled 4-Tab Central Admin Panel (/ & /admin)
// =========================================================================
const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Show Care Central Admin (:4000)</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; }
    body { margin: 0; background: #f8f9fb; color: #101214; }
    header { background: #ffffff; border-bottom: 1px solid #dddee1; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 20; gap: 12px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; min-width: 0; }
    .badge { width: 32px; height: 32px; border-radius: 8px; background: #1868db; color: #fff; display: grid; place-items: center; font-weight: 800; flex-shrink: 0; }
    .db-pill { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 4px; background: #e9f2fe; color: #1868db; border: 1px solid #cfe1fd; white-space: nowrap; }
    .links { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .links a, button { font-size: 13px; font-weight: 600; border-radius: 6px; padding: 7px 12px; cursor: pointer; text-decoration: none; border: 1px solid #dddee1; background: #fff; color: #292a2e; }
    .links a:hover, button:hover { border-color: #1868db; color: #1868db; }
    .btn-primary { background: #1868db; color: #fff !important; border-color: #1868db; }
    .btn-primary:hover { background: #0052cc; }
    .btn-danger { color: #b91c1c; border-color: #fecaca; }
    .btn-danger:hover { background: #fef2f2; border-color: #ef4444; color: #b91c1c; }
    .tabs { background: #ffffff; border-bottom: 1px solid #dddee1; padding: 0 24px; display: flex; gap: 4px; overflow-x: auto; }
    .tab-btn { border: none; border-bottom: 2px solid transparent; border-radius: 0; padding: 13px 16px; background: transparent; color: #505258; font-size: 13.5px; font-weight: 600; white-space: nowrap; }
    .tab-btn.active { color: #1868db; border-bottom-color: #1868db; }
    main { max-width: 1160px; margin: 24px auto; padding: 0 20px 60px; }
    .card { background: #fff; border: 1px solid #dddee1; border-radius: 10px; padding: 20px; margin-bottom: 20px; }
    h2 { margin: 0 0 12px; font-size: 17px; }
    .sub { font-size: 13px; color: #505258; margin: -6px 0 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 18px; }
    .stat { background: #fafbfc; border: 1px solid #dddee1; border-radius: 8px; padding: 14px; }
    .stat .label { font-size: 11px; color: #505258; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
    .stat .val { font-size: 22px; font-weight: 700; margin-top: 4px; color: #101214; }
    input, select { height: 36px; padding: 0 10px; border-radius: 6px; border: 1px solid #cfd3da; background: #fafbfc; font-size: 13px; color: #101214; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #eef0f3; vertical-align: middle; }
    th { font-size: 11px; text-transform: uppercase; color: #505258; letter-spacing: 0.04em; }
    .pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #f0f1f2; color: #505258; }
    .pill-pro { background: #e9f2fe; color: #1868db; }
    .pill-ok { background: #ecfdf3; color: #15803d; }
    .pill-off { background: #fef2f2; color: #b91c1c; }
    .pos { color: #15803d; font-weight: 700; }
    .neg { color: #b91c1c; font-weight: 700; }
    .row-form { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .err { color: #b91c1c; font-size: 13px; margin-top: 8px; }
    .ok-msg { color: #15803d; font-size: 13px; margin-top: 8px; font-weight: 600; }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    .btn-sm { padding: 5px 9px; font-size: 12px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="badge">SC</div>
      <span>Show Care Central Admin</span>
      <span id="dbBadge" class="db-pill">Loading...</span>
    </div>
    <div class="links">
      <a id="recapLink" href="http://localhost:3000" target="_blank" rel="noopener noreferrer">Recap Studio (:3000) ↗</a>
      <a id="imageLink" href="http://localhost:3001" target="_blank" rel="noopener noreferrer">Image Studio (:3001) ↗</a>
      <button id="logoutBtn" style="display:none" onclick="logout()">Sign out</button>
    </div>
  </header>

  <nav id="tabsBar" class="tabs" style="display:none;">
    <button class="tab-btn active" onclick="switchTab('overview', this)">Overview &amp; Health</button>
    <button class="tab-btn" onclick="switchTab('users', this)">Users &amp; Credits</button>
    <button class="tab-btn" onclick="switchTab('orders', this)">Payment Orders <span id="pendingOrdersBadge"></span></button>
    <button class="tab-btn" onclick="switchTab('keys', this)">API Keys &amp; Accounts</button>
    <button class="tab-btn" onclick="switchTab('ledger', this)">Ledger &amp; Settings</button>
  </nav>

  <main>
    <!-- Login Box -->
    <div id="loginBox" class="card" style="max-width:420px;margin:48px auto;display:none;">
      <h2>Central Admin Sign In</h2>
      ${IS_PROD ? '<p style="font-size:13px;color:#505258;margin-top:0">Sign in with your administrator credentials.</p>' : '<p style="font-size:13px;color:#505258;margin-top:0">Local dev admin: <code>admin</code> / <code>admin123</code></p>'}
      <div style="display:flex;flex-direction:column;gap:10px;">
        <input id="loginUser" placeholder="Username" value="${IS_PROD ? "" : "admin"}" />
        <input id="loginPass" type="password" placeholder="Password" value="" onkeydown="if(event.key==='Enter')login()" />
        <button class="btn-primary" onclick="login()">Sign in to Central Admin</button>
      </div>
      <div id="loginErr" class="err"></div>
    </div>

    <div id="dashboard" style="display:none;">
      <!-- TAB 1: OVERVIEW -->
      <section id="tab-overview" class="tab-panel active">
        <div class="grid">
          <div class="stat"><div class="label">Total Users</div><div class="val" id="statUsers">0</div></div>
          <div class="stat"><div class="label">Pro Users</div><div class="val" id="statPro">0</div></div>
          <div class="stat"><div class="label">Active Shared Credits</div><div class="val" id="statCredits">0</div></div>
          <div class="stat"><div class="label">Database Engine</div><div class="val" id="statDb" style="font-size:15px;padding-top:6px">—</div></div>
        </div>

        <div class="card">
          <h2>Connected Studio Services</h2>
          <p class="sub">Live status across Recap Studio (:3000), Image Studio (:3001), and Central Hub (:4000).</p>
          <div class="grid" style="margin-bottom:0">
            <div class="stat">
              <div class="label">Recap Studio (:3000)</div>
              <div style="margin-top:8px" id="svcRecap"><span class="pill">Checking...</span></div>
            </div>
            <div class="stat">
              <div class="label">Image Studio (:3001)</div>
              <div style="margin-top:8px" id="svcImage"><span class="pill">Checking...</span></div>
            </div>
            <div class="stat">
              <div class="label">Central Admin (:4000)</div>
              <div style="margin-top:8px"><span class="pill pill-ok">● Online</span></div>
            </div>
          </div>
        </div>

        <div class="card">
          <h2>Latest Activity Across Both Studios</h2>
          <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Studio</th><th>Change</th><th>Balance</th><th>Reason</th></tr></thead>
              <tbody id="recentTxBody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- TAB 2: USERS & CREDITS -->
      <section id="tab-users" class="tab-panel">
        <div class="card">
          <h2>Create User Account</h2>
          <div class="row-form">
            <input id="newUsername" placeholder="username (e.g. aung)" />
            <input id="newPassword" type="password" placeholder="password" />
            <input id="newDisplay" placeholder="display name" />
            <select id="newPlan"><option value="standard">Standard</option><option value="pro">Pro</option></select>
            <input id="newCredits" type="number" value="500" style="width:110px" placeholder="credits" />
            <button class="btn-primary" onclick="createUser()">+ Create User</button>
          </div>
          <div id="createErr" class="err"></div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
            <h2 style="margin:0">Users &amp; Shared Credit Wallets</h2>
            <input id="userSearch" placeholder="Search username..." oninput="renderUsers()" style="width:220px" />
          </div>
          <div style="overflow-x:auto;">
            <table>
              <thead>
                <tr><th>User</th><th>Status &amp; Plan</th><th>Credits</th><th>Top-Up / Deduct</th><th>Account Actions</th></tr>
              </thead>
              <tbody id="usersBody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- TAB 2.5: PAYMENT SLIP ORDERS (KBZPay / WavePay) -->
      <section id="tab-orders" class="tab-panel">
        <div class="card">
          <h2>KBZPay / WavePay Payment Slip Orders</h2>
          <p class="sub">Approve a payment slip in 1 click to automatically add credits &amp; upgrade the user's shared wallet across Recap Studio (:3000) and Image Studio (:3001).</p>
          <div id="ordersContainer"><p style="font-size:13px;color:#505258">Loading orders...</p></div>
        </div>
      </section>

      <!-- TAB 3: API KEYS & DATABASE -->
      <section id="tab-keys" class="tab-panel">
        <div class="card">
          <h2>Central API Keys &amp; Database Vault (.env)</h2>
          <p class="sub">All provider keys are managed exclusively from this authenticated :4000 Admin Panel and persisted safely to <code>.env</code>.</p>
          <div id="keysContainer"></div>
          <div id="keysNotice" class="ok-msg"></div>
        </div>
      </section>

      <!-- TAB 4: LEDGER & SETTINGS -->
      <section id="tab-ledger" class="tab-panel">
        <div class="card">
          <h2>Platform Credit Pricing &amp; Auth Controls</h2>
          <div class="grid">
            <div class="stat"><div class="label">New User Starter Credits</div><input id="setStarter" type="number" style="width:100%;margin-top:6px" /></div>
            <div class="stat"><div class="label">Image 1K Draft Cost</div><input id="set1k" type="number" style="width:100%;margin-top:6px" /></div>
            <div class="stat"><div class="label">Image 2K Pro Cost</div><input id="set2k" type="number" style="width:100%;margin-top:6px" /></div>
            <div class="stat"><div class="label">Recap Render Cost</div><input id="setRecap" type="number" style="width:100%;margin-top:6px" /></div>
          </div>
          <div class="row-form" style="margin-bottom:12px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;">
              <input id="setRequireAuth" type="checkbox" style="height:auto" />
              Require Central Login before generating (Production Mode)
            </label>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;margin-left:16px;">
              <input id="setMaint" type="checkbox" style="height:auto" />
              Maintenance Mode
            </label>
          </div>
          <div class="row-form">
            <input id="setMaintMsg" placeholder="Optional maintenance notice message..." style="flex:1;min-width:240px" />
            <button class="btn-primary" onclick="savePlatformSettings()">Save Platform Settings</button>
          </div>
          <div id="settingsNotice" class="ok-msg"></div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
            <h2 style="margin:0">Full Cross-App Credit Ledger</h2>
            <select id="txAppFilter" onchange="renderLedger()">
              <option value="all">All Studios</option>
              <option value="image-studio">Image Studio (:3001)</option>
              <option value="recap-studio">Recap Studio (:3000)</option>
              <option value="admin">Admin Top-Ups</option>
            </select>
          </div>
          <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Studio</th><th>Change</th><th>Balance</th><th>Reason</th></tr></thead>
              <tbody id="txBody"></tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  </main>

  <script>
    let state = { users: [], transactions: [], keys: [], currentUserId: null };

    (function syncStudioLinks() {
      const configuredRecap = ${JSON.stringify(PUBLIC_RECAP_URL)};
      const configuredImage = ${JSON.stringify(PUBLIC_IMAGE_URL)};
      const useSub = location.hostname.endsWith('.localhost');
      document.getElementById('recapLink').href = configuredRecap || (useSub ? 'http://recap.localhost:3000' : 'http://localhost:3000');
      document.getElementById('imageLink').href = configuredImage || (useSub ? 'http://image.localhost:3001' : 'http://localhost:3001');
    })();

    function escHtml(v) {
      return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function safeSlipUrl(url) {
      const s = String(url || '').trim();
      const lower = s.toLowerCase();
      if (
        lower.startsWith('https://') ||
        lower.startsWith('data:image/png;base64,') ||
        lower.startsWith('data:image/jpeg;base64,') ||
        lower.startsWith('data:image/jpg;base64,') ||
        lower.startsWith('data:image/webp;base64,') ||
        lower.startsWith('data:image/gif;base64,')
      ) return s;
      return '';
    }

    function getSavedToken() { try { return sessionStorage.getItem('showcare_admin_token') || ''; } catch { return ''; } }
    function setSavedToken(tok) { try { tok ? sessionStorage.setItem('showcare_admin_token', tok) : sessionStorage.removeItem('showcare_admin_token'); } catch {} }

    async function api(url, opts = {}) {
      const tok = getSavedToken();
      const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
      if (tok) headers['Authorization'] = 'Bearer ' + tok;
      const r = await fetch(url, { credentials: 'include', ...opts, headers });
      return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
    }

    function switchTab(name, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.getElementById('tab-' + name).classList.add('active');
      if (btn) btn.classList.add('active');
    }

    function txRowsHtml(list) {
      return list.map(t => \`
        <tr>
          <td style="color:#505258;white-space:nowrap">\${escHtml(t.created_at)}</td>
          <td><strong>\${escHtml(t.username)}</strong></td>
          <td><span class="pill">\${escHtml(t.app_source)}</span></td>
          <td class="\${Number(t.delta) >= 0 ? 'pos' : 'neg'}">\${Number(t.delta) >= 0 ? '+' : ''}\${Number(t.delta)}</td>
          <td>\${Number(t.balance_after || 0).toLocaleString()} cr</td>
          <td>\${escHtml(t.reason)}</td>
        </tr>
      \`).join('') || '<tr><td colspan="6" style="color:#505258;text-align:center">No transactions yet.</td></tr>';
    }

    function renderUsers() {
      const q = (document.getElementById('userSearch')?.value || '').trim().toLowerCase();
      const list = q ? state.users.filter(u => u.username.toLowerCase().includes(q) || (u.displayName || '').toLowerCase().includes(q)) : state.users;
      document.getElementById('usersBody').innerHTML = list.map(u => {
        const uid = Number(u.id);
        const safeUser = escHtml(u.username);
        const safeName = escHtml(u.displayName);
        return \`
        <tr>
          <td>
            <strong>\${safeUser}</strong> <span class="pill">\${escHtml(u.role)}</span>
            <div style="font-size:11px;color:#505258">\${safeName} · #\${uid}</div>
          </td>
          <td>
            <span class="pill \${u.plan === 'pro' ? 'pill-pro' : ''}">\${escHtml(String(u.plan || '').toUpperCase())}</span>
            <span class="pill \${u.isActive ? 'pill-ok' : 'pill-off'}">\${u.isActive ? 'Active' : 'Suspended'}</span>
          </td>
          <td><strong>\${Number(u.credits || 0).toLocaleString()} cr</strong></td>
          <td>
            <div class="row-form">
              <button class="btn-sm" data-action="adjust" data-uid="\${uid}" data-delta="500">+500</button>
              <button class="btn-sm" data-action="adjust" data-uid="\${uid}" data-delta="1000">+1000</button>
              <button class="btn-sm" data-action="custom" data-uid="\${uid}" data-username="\${safeUser}">Custom</button>
            </div>
          </td>
          <td>
            <div class="row-form">
              <button class="btn-sm" data-action="plan" data-uid="\${uid}" data-plan="\${u.plan === 'pro' ? 'standard' : 'pro'}">\${u.plan === 'pro' ? 'Set Standard' : 'Set Pro'}</button>
              <button class="btn-sm" data-action="resetpw" data-uid="\${uid}" data-username="\${safeUser}">Reset PW</button>
              \${uid !== state.currentUserId ? \`
                <button class="btn-sm" data-action="active" data-uid="\${uid}" data-active="\${!u.isActive}">\${u.isActive ? 'Suspend' : 'Activate'}</button>
                <button class="btn-sm btn-danger" data-action="delete" data-uid="\${uid}" data-username="\${safeUser}">Delete</button>
              \` : ''}
            </div>
          </td>
        </tr>
      \`;
      }).join('');
    }

    function renderLedger() {
      const f = document.getElementById('txAppFilter')?.value || 'all';
      const list = f === 'all' ? state.transactions : state.transactions.filter(t => t.app_source === f);
      document.getElementById('txBody').innerHTML = txRowsHtml(list);
    }

    function renderKeys() {
      document.getElementById('keysContainer').innerHTML = state.keys.map(k => \`
        <div style="border:1px solid #dddee1;border-radius:8px;padding:14px;margin-bottom:12px;background:#fafbfc;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <div>
              <strong>\${escHtml(k.label)}</strong>
              <div style="font-size:12px;color:#505258"><code>\${escHtml(k.envKey)}</code> · \${k.configured ? 'Configured (<code>' + escHtml(k.masked) + '</code>)' : 'Not configured'}</div>
            </div>
            <span class="pill \${k.configured ? 'pill-ok' : 'pill-off'}">\${k.configured ? 'Configured' : 'Missing'}</span>
          </div>
          <div class="row-form">
            <input id="key_\${escHtml(k.envKey)}" type="password" placeholder="Paste new \${escHtml(k.envKey)} value..." style="flex:1;min-width:240px;background:#fff" />
            <button class="btn-primary btn-sm" onclick="rotateKey('\${escHtml(k.envKey)}')">Save to .env</button>
            <button class="btn-sm" onclick="testKey('\${escHtml(k.id)}')">Test Live</button>
          </div>
          <div id="test_\${escHtml(k.id)}" style="font-size:12px;margin-top:6px;color:#505258"></div>
        </div>
      \`).join('');
    }

    function renderOrders() {
      const el = document.getElementById('ordersContainer');
      const badge = document.getElementById('pendingOrdersBadge');
      const pending = (state.orders || []).filter(o => o.status === 'pending').length;
      if (badge) badge.innerHTML = pending > 0 ? '<span class="pill pill-pro" style="margin-left:4px">' + pending + '</span>' : '';
      if (!el) return;
      if (!state.orders || state.orders.length === 0) {
        el.innerHTML = '<p style="font-size:13px;color:#505258">No KBZPay / WavePay payment slip orders yet.</p>';
        return;
      }
      el.innerHTML = state.orders.map(o => {
        const oid = Number(o.id);
        const slip = safeSlipUrl(o.slip_data_url);
        return \`
        <div style="border:1px solid #dddee1;border-radius:8px;padding:14px;margin-bottom:12px;background:#fafbfc;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center;">
          <div style="min-width:220px;flex:1;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>#\${oid} · \${escHtml(o.username)}</strong>
              <span class="pill \${o.status === 'approved' ? 'pill-ok' : o.status === 'rejected' ? 'pill-off' : 'pill-pro'}">\${escHtml(String(o.status || '').toUpperCase())}</span>
              <span class="pill">\${escHtml(o.payment_method)} · \${escHtml(o.amount_mmk)}</span>
              <span class="pill">+\${Number(o.credits_amount || 0)} cr (\${escHtml(o.plan_id)})</span>
            </div>
            <div style="font-size:12px;color:#505258;margin-top:6px;">
              Ref: <code>\${escHtml(o.transaction_ref || '—')}</code> · Submitted: \${escHtml(o.created_at)}
              \${o.reviewed_by ? ' · Reviewed by ' + escHtml(o.reviewed_by) : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            \${slip ? '<a href="' + escHtml(slip) + '" target="_blank" rel="noopener noreferrer" style="font-size:12px;color:#1868db;font-weight:600;">View Slip</a>' : ''}
            \${o.status === 'pending' ? \`
              <button class="btn-primary btn-sm" onclick="reviewOrder(\${oid}, 'approved')">✓ Approve (+\${Number(o.credits_amount || 0)} cr)</button>
              <button class="btn-sm btn-danger" onclick="reviewOrder(\${oid}, 'rejected')">✕ Reject</button>
            \` : ''}
          </div>
        </div>
      \`;
      }).join('');
    }

    async function reviewOrder(id, decision) {
      const r = await api('/api/admin/orders/' + id + '/review', {
        method: 'POST',
        body: JSON.stringify({ decision })
      });
      if (!r.ok) { alert(r.data.error || 'Review failed'); return; }
      load();
    }

    async function load() {
      const me = await api('/api/auth/me');
      if (me.data.databaseLabel) document.getElementById('dbBadge').textContent = me.data.databaseLabel;
      if (!me.data.authenticated || me.data.user?.role !== 'admin') {
        document.getElementById('loginBox').style.display = 'block';
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('tabsBar').style.display = 'none';
        document.getElementById('logoutBtn').style.display = 'none';
        return;
      }
      state.currentUserId = me.data.user.id;
      document.getElementById('loginBox').style.display = 'none';
      document.getElementById('dashboard').style.display = 'block';
      document.getElementById('tabsBar').style.display = 'flex';
      document.getElementById('logoutBtn').style.display = 'inline-block';

      const [ov, keysRes, ordersRes] = await Promise.all([
        api('/api/admin/overview'),
        api('/api/admin/keys'),
        api('/api/admin/orders')
      ]);
      if (ordersRes.ok) {
        state.orders = ordersRes.data.orders || [];
        renderOrders();
      }
      if (ov.ok) {
        state.users = ov.data.users || [];
        state.transactions = ov.data.transactions || [];
        document.getElementById('statUsers').textContent = ov.data.stats.totalUsers;
        document.getElementById('statPro').textContent = ov.data.stats.proUsers;
        document.getElementById('statCredits').textContent = ov.data.stats.totalCredits.toLocaleString() + ' cr';
        document.getElementById('statDb').textContent = ov.data.stats.databaseLabel;
        document.getElementById('svcRecap').innerHTML = ov.data.services.recap.online ? '<span class="pill pill-ok">● Online (HTTP 200)</span>' : '<span class="pill pill-off">● Offline</span>';
        document.getElementById('svcImage').innerHTML = ov.data.services.image.online ? '<span class="pill pill-ok">● Online (HTTP 200)</span>' : '<span class="pill pill-off">● Offline</span>';
        document.getElementById('recentTxBody').innerHTML = txRowsHtml(state.transactions.slice(0, 10));
        if (ov.data.settings) {
          document.getElementById('setStarter').value = ov.data.settings.starterCredits;
          document.getElementById('set1k').value = ov.data.settings.image1kCost;
          document.getElementById('set2k').value = ov.data.settings.image2kCost;
          document.getElementById('setRecap').value = ov.data.settings.recapCost;
          document.getElementById('setRequireAuth').checked = !!ov.data.settings.requireCentralAuth;
          document.getElementById('setMaint').checked = !!ov.data.settings.maintenanceMode;
          document.getElementById('setMaintMsg').value = ov.data.settings.maintenanceMessage || '';
        }
        renderUsers();
        renderLedger();
      }
      if (keysRes.ok) {
        state.keys = keysRes.data.keys || [];
        renderKeys();
      }
    }

    async function login() {
      document.getElementById('loginErr').textContent = '';
      const r = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ username: loginUser.value.trim(), password: loginPass.value }) });
      if (!r.ok) { document.getElementById('loginErr').textContent = r.data.error || 'Login failed'; return; }
      if (r.data.token) setSavedToken(r.data.token);
      if (r.data.user?.role !== 'admin') { document.getElementById('loginErr').textContent = 'Admin account required (admin / admin123).'; return; }
      load();
    }
    async function logout() { setSavedToken(''); await api('/api/auth/logout', { method: 'POST' }); load(); }
    async function createUser() {
      document.getElementById('createErr').textContent = '';
      const r = await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ username: newUsername.value, password: newPassword.value, displayName: newDisplay.value, plan: newPlan.value, credits: Number(newCredits.value) }) });
      if (!r.ok) { document.getElementById('createErr').textContent = r.data.error || 'Failed'; return; }
      newUsername.value = ''; newPassword.value = ''; newDisplay.value = '';
      load();
    }
    async function adjustCredits(id, delta, reason) {
      await api('/api/admin/users/' + id + '/credits', { method: 'POST', body: JSON.stringify({ delta, reason: reason || (delta > 0 ? 'Admin Top-Up' : 'Admin Deduction') }) });
      load();
    }
    async function customCredits(id, username) {
      const val = prompt('Enter credit amount for ' + username + ' (use negative number like -50 to deduct):', '500');
      if (val === null) return;
      const num = parseInt(val, 10);
      if (!num) return;
      const reason = prompt('Reason / note:', num > 0 ? 'KBZPay Top-Up' : 'Manual Adjustment') || 'Admin Adjustment';
      await adjustCredits(id, num, reason);
    }
    async function togglePlan(id, plan) { await api('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify({ plan }) }); load(); }
    async function toggleActive(id, isActive) { await api('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify({ isActive }) }); load(); }
    async function resetUserPassword(id, username) {
      const pw = prompt('Enter new password for ' + username + ' (min 4 chars):');
      if (!pw || pw.length < 4) return;
      await api('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify({ password: pw }) });
      alert('Password updated for ' + username);
    }
    async function deleteUser(id, username) {
      if (!confirm('Delete user "' + username + '" and their credit history?')) return;
      await api('/api/admin/users/' + id, { method: 'DELETE' });
      load();
    }
    async function rotateKey(envKey) {
      const input = document.getElementById('key_' + envKey);
      const val = (input?.value || '').trim();
      if (!val) return;
      const r = await api('/api/admin/keys/rotate', { method: 'POST', body: JSON.stringify({ envKey, value: val }) });
      document.getElementById('keysNotice').textContent = r.ok ? r.data.message : (r.data.error || 'Failed to save key');
      if (r.ok && input) input.value = '';
      load();
    }
    async function testKey(id) {
      const el = document.getElementById('test_' + id);
      el.textContent = 'Testing live...';
      const r = await api('/api/admin/keys/test', { method: 'POST', body: JSON.stringify({ id }) });
      el.style.color = r.data.ok ? '#15803d' : '#b91c1c';
      el.textContent = r.data.message || 'Done';
    }
    async function savePlatformSettings() {
      const r = await api('/api/admin/settings', {
        method: 'POST',
        body: JSON.stringify({
          starterCredits: Number(setStarter.value),
          image1kCost: Number(set1k.value),
          image2kCost: Number(set2k.value),
          recapCost: Number(setRecap.value),
          requireCentralAuth: setRequireAuth.checked,
          maintenanceMode: setMaint.checked,
          maintenanceMessage: setMaintMsg.value
        })
      });
      document.getElementById('settingsNotice').textContent = r.ok ? 'Saved platform settings!' : (r.data.error || 'Failed');
    }
    document.getElementById('usersBody').addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button[data-action]') : null;
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const uid = Number(btn.getAttribute('data-uid'));
      const uname = btn.getAttribute('data-username') || '';
      if (action === 'adjust') adjustCredits(uid, Number(btn.getAttribute('data-delta')));
      else if (action === 'custom') customCredits(uid, uname);
      else if (action === 'plan') togglePlan(uid, btn.getAttribute('data-plan'));
      else if (action === 'resetpw') resetUserPassword(uid, uname);
      else if (action === 'active') toggleActive(uid, btn.getAttribute('data-active') === 'true');
      else if (action === 'delete') deleteUser(uid, uname);
    });
    load();
  </script>
</body>
</html>`;

app.get("/robots.txt", (_req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send("User-agent: *\nDisallow: /\n");
});

app.get(ADMIN_MOUNT_PATHS, (_req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Cache-Control", "no-store");
  res.send(ADMIN_HTML);
});

if (RAW_ADMIN_PATH) {
  app.get(["/", "/admin", "/admin/*"], (_req, res) => {
    res.status(404).type("text/plain").send("Not Found");
  });
}

// Global Express error handler so caught asyncHandler errors return clean JSON instead of crashing Node
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[Central Hub] Route error:", err?.message || err);
  if (res.headersSent) return;
  res.status(500).json({ success: false, error: IS_PROD ? "Internal Central Hub error" : err?.message || "Internal Central Hub error" });
});

async function bootstrap() {
  await db.init(async (adapter) => {
    const count = await adapter.countUsers();
    if (count === 0) {
      const initialAdminPass = (process.env.ADMIN_INITIAL_PASSWORD || "").trim();
      if (IS_PROD && initialAdminPass.length < 8) {
        console.error("[Central Hub] FATAL: Empty production database requires ADMIN_INITIAL_PASSWORD (8+ chars) to seed the initial admin account.");
        process.exit(1);
      }
      await adapter.createUser({
        username: "admin",
        displayName: "Studio Admin",
        passwordHash: hashPassword(initialAdminPass || "admin123"),
        role: "admin",
        plan: "pro",
        credits: 50000,
        txSource: "central",
        txReason: "Initial Admin Wallet"
      });
      if (!IS_PROD) {
        await adapter.createUser({
          username: "demo",
          displayName: "Demo Creator",
          passwordHash: hashPassword("demo123"),
          role: "user",
          plan: "standard",
          credits: 500,
          txSource: "central",
          txReason: "Starter Demo Credits"
        });
        console.log("[Central Hub] Seeded default local dev accounts -> admin / admin123 (50,000 cr) & demo / demo123 (500 cr)");
      } else {
        console.log("[Central Hub] Seeded production admin account from ADMIN_INITIAL_PASSWORD.");
      }
    }
  });

  await hydrateSettingsFromDb();

  app.listen(PORT, "0.0.0.0", () => {
    const adminPath = ADMIN_MOUNT_PATHS[ADMIN_MOUNT_PATHS.length - 1] || "/admin";
    console.log(`🔐 Show Care Central Admin Hub running at http://localhost:${PORT}${adminPath} [${db.engineLabel}]`);
  });
}

bootstrap().catch(err => {
  console.error("[Central Hub] Failed to initialize database:", err?.message || err);
  process.exit(1);
});
