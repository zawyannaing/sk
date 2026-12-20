import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

export interface DbUser {
  id: number;
  username: string;
  display_name: string;
  password_hash: string;
  role: string;
  plan: string;
  credits: number;
  is_active: boolean;
  created_at: string;
}

export interface DbTransaction {
  id: number;
  user_id?: number;
  username?: string;
  app_source: string;
  delta: number;
  balance_after: number;
  reason: string;
  created_at: string;
}

export interface DbPaymentOrder {
  id: number;
  user_id: number;
  username: string;
  plan_id: string;
  amount_mmk: string;
  credits_amount: number;
  payment_method: string;
  transaction_ref: string;
  slip_data_url: string;
  status: "pending" | "approved" | "rejected";
  admin_note: string;
  reviewed_by: string;
  reviewed_at: string | null;
  created_at: string;
}

export interface CentralDbAdapter {
  engine: "postgresql" | "sqlite";
  engineLabel: string;
  init(seedFn: (db: CentralDbAdapter) => Promise<void>): Promise<void>;
  countUsers(): Promise<number>;
  getUserById(id: number, activeOnly?: boolean): Promise<DbUser | null>;
  getUserByUsername(username: string): Promise<DbUser | null>;
  createUser(params: {
    username: string;
    displayName: string;
    passwordHash: string;
    role: string;
    plan: string;
    credits: number;
    txSource: string;
    txReason: string;
  }): Promise<DbUser>;
  deductCreditsAtomic(
    userId: number,
    amount: number,
    appSource: string,
    reason: string
  ): Promise<{ ok: true; credits: number } | { ok: false; credits: number }>;
  refundCreditsAtomic(
    userId: number,
    amount: number,
    appSource: string,
    reason: string
  ): Promise<{ ok: true; credits: number } | { ok: false }>;
  adjustCreditsAtomic(
    userId: number,
    delta: number,
    reason: string
  ): Promise<{ ok: true; credits: number } | { ok: false }>;
  updateUser(
    userId: number,
    patch: { plan: string; isActive: boolean; passwordHash: string }
  ): Promise<DbUser | null>;
  deleteUser(userId: number): Promise<boolean>;
  getUserTransactions(userId: number, limit?: number): Promise<DbTransaction[]>;
  getAdminOverview(txLimit?: number): Promise<{ users: DbUser[]; transactions: DbTransaction[] }>;
  getAllSettings(): Promise<Record<string, string>>;
  setSetting(key: string, value: string): Promise<void>;
  deleteSetting(key: string): Promise<void>;
  createPaymentOrder(params: {
    userId: number;
    username: string;
    planId: string;
    amountMmk: string;
    creditsAmount: number;
    paymentMethod: string;
    transactionRef: string;
    slipDataUrl: string;
  }): Promise<DbPaymentOrder>;
  listPaymentOrders(userId?: number, limit?: number): Promise<DbPaymentOrder[]>;
  reviewPaymentOrder(
    orderId: number,
    decision: "approved" | "rejected",
    adminUsername: string,
    adminNote?: string
  ): Promise<{ ok: boolean; order?: DbPaymentOrder; credits?: number; error?: string }>;
}

function normalizeUserRow(row: any): DbUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    display_name: String(row.display_name || ""),
    password_hash: String(row.password_hash),
    role: String(row.role || "user"),
    plan: String(row.plan || "standard"),
    credits: Number(row.credits || 0),
    is_active: row.is_active === true || row.is_active === 1,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString().replace("T", " ").slice(0, 19)
        : String(row.created_at || "")
  };
}

function normalizeTxRow(row: any): DbTransaction {
  return {
    id: Number(row.id),
    user_id: row.user_id !== undefined ? Number(row.user_id) : undefined,
    username: row.username !== undefined ? String(row.username) : undefined,
    app_source: String(row.app_source || "central"),
    delta: Number(row.delta || 0),
    balance_after: Number(row.balance_after || 0),
    reason: String(row.reason || ""),
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString().replace("T", " ").slice(0, 19)
        : String(row.created_at || "")
  };
}

function normalizeOrderRow(row: any): DbPaymentOrder {
  const st = String(row.status || "pending");
  return {
    id: Number(row.id),
    user_id: Number(row.user_id),
    username: String(row.username || ""),
    plan_id: String(row.plan_id || "gold"),
    amount_mmk: String(row.amount_mmk || ""),
    credits_amount: Number(row.credits_amount || 0),
    payment_method: String(row.payment_method || "KBZPay"),
    transaction_ref: String(row.transaction_ref || ""),
    slip_data_url: String(row.slip_data_url || ""),
    status: st === "approved" || st === "rejected" ? st : "pending",
    admin_note: String(row.admin_note || ""),
    reviewed_by: String(row.reviewed_by || ""),
    reviewed_at: row.reviewed_at
      ? row.reviewed_at instanceof Date
        ? row.reviewed_at.toISOString().replace("T", " ").slice(0, 19)
        : String(row.reviewed_at)
      : null,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString().replace("T", " ").slice(0, 19)
        : String(row.created_at || "")
  };
}

// =========================================================================
// Adapter 1: Supabase / DigitalOcean PostgreSQL (when DATABASE_URL is set)
// =========================================================================
function createPostgresAdapter(connectionString: string): CentralDbAdapter {
  const isLocalPg = /localhost|127\.0\.0\.1/i.test(connectionString);
  const isSupabase = /supabase\.(co|com)/i.test(connectionString);
  const pool = new Pool({
    connectionString,
    ssl: isLocalPg ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000
  });

  const adapter: CentralDbAdapter = {
    engine: "postgresql",
    engineLabel: isSupabase ? "Supabase PostgreSQL" : "PostgreSQL",

    async init(seedFn) {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id BIGSERIAL PRIMARY KEY,
          username VARCHAR(64) NOT NULL UNIQUE,
          display_name VARCHAR(120) NOT NULL DEFAULT '',
          password_hash TEXT NOT NULL,
          role VARCHAR(24) NOT NULL DEFAULT 'user',
          plan VARCHAR(24) NOT NULL DEFAULT 'standard',
          credits INTEGER NOT NULL DEFAULT 100 CHECK (credits >= 0),
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS credit_transactions (
          id BIGSERIAL PRIMARY KEY,
          user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          app_source VARCHAR(40) NOT NULL DEFAULT 'central',
          delta INTEGER NOT NULL,
          balance_after INTEGER NOT NULL,
          reason VARCHAR(200) NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions (user_id, id DESC);

        CREATE TABLE IF NOT EXISTS hub_settings (
          key VARCHAR(80) PRIMARY KEY,
          value TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS hub_payment_orders (
          id BIGSERIAL PRIMARY KEY,
          user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          username VARCHAR(64) NOT NULL DEFAULT '',
          plan_id VARCHAR(32) NOT NULL DEFAULT 'gold',
          amount_mmk VARCHAR(40) NOT NULL DEFAULT '',
          credits_amount INTEGER NOT NULL DEFAULT 100,
          payment_method VARCHAR(40) NOT NULL DEFAULT 'KBZPay',
          transaction_ref VARCHAR(120) NOT NULL DEFAULT '',
          slip_data_url TEXT NOT NULL DEFAULT '',
          status VARCHAR(24) NOT NULL DEFAULT 'pending',
          admin_note TEXT NOT NULL DEFAULT '',
          reviewed_by VARCHAR(64) NOT NULL DEFAULT '',
          reviewed_at TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_hub_orders_unique_ref
          ON hub_payment_orders (LOWER(transaction_ref))
          WHERE transaction_ref <> '' AND status <> 'rejected';

        -- Lock down direct Supabase public REST API access (Central Hub connects server-side via postgres role)
        ALTER TABLE users ENABLE ROW LEVEL SECURITY;
        ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
        ALTER TABLE hub_settings ENABLE ROW LEVEL SECURITY;
        ALTER TABLE hub_payment_orders ENABLE ROW LEVEL SECURITY;
      `);
      await seedFn(adapter);
    },

    async countUsers() {
      const r = await pool.query("SELECT COUNT(*)::int AS c FROM users");
      return Number(r.rows[0]?.c || 0);
    },

    async getUserById(id, activeOnly = false) {
      const sql = activeOnly
        ? "SELECT * FROM users WHERE id = $1 AND is_active = TRUE"
        : "SELECT * FROM users WHERE id = $1";
      const r = await pool.query(sql, [id]);
      return r.rows[0] ? normalizeUserRow(r.rows[0]) : null;
    },

    async getUserByUsername(username) {
      const r = await pool.query("SELECT * FROM users WHERE LOWER(username) = LOWER($1)", [username]);
      return r.rows[0] ? normalizeUserRow(r.rows[0]) : null;
    },

    async createUser(params) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const ins = await client.query(
          `INSERT INTO users (username, display_name, password_hash, role, plan, credits)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [params.username.toLowerCase(), params.displayName, params.passwordHash, params.role, params.plan, params.credits]
        );
        const user = normalizeUserRow(ins.rows[0]);
        if (params.credits > 0) {
          await client.query(
            `INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason)
             VALUES ($1, $2, $3, $4, $5)`,
            [user.id, params.txSource, params.credits, params.credits, params.txReason]
          );
        }
        await client.query("COMMIT");
        return user;
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },

    async deductCreditsAtomic(userId, amount, appSource, reason) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const upd = await client.query(
          `UPDATE users
           SET credits = credits - $1, updated_at = NOW()
           WHERE id = $2 AND credits >= $1
           RETURNING credits`,
          [amount, userId]
        );
        if (upd.rows.length === 0) {
          await client.query("ROLLBACK");
          const cur = await pool.query("SELECT credits FROM users WHERE id = $1", [userId]);
          return { ok: false, credits: Number(cur.rows[0]?.credits || 0) };
        }
        const newBal = Number(upd.rows[0].credits);
        await client.query(
          `INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason)
           VALUES ($1, $2, $3, $4, $5)`,
          [userId, appSource, -amount, newBal, reason]
        );
        await client.query("COMMIT");
        return { ok: true, credits: newBal };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },

    async refundCreditsAtomic(userId, amount, appSource, reason) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const upd = await client.query(
          `UPDATE users
           SET credits = credits + $1, updated_at = NOW()
           WHERE id = $2
           RETURNING credits`,
          [amount, userId]
        );
        if (upd.rows.length === 0) {
          await client.query("ROLLBACK");
          return { ok: false };
        }
        const newBal = Number(upd.rows[0].credits);
        await client.query(
          `INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason)
           VALUES ($1, $2, $3, $4, $5)`,
          [userId, appSource, amount, newBal, reason]
        );
        await client.query("COMMIT");
        return { ok: true, credits: newBal };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },

    async adjustCreditsAtomic(userId, delta, reason) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const upd = await client.query(
          `UPDATE users
           SET credits = GREATEST(0, credits + $1), updated_at = NOW()
           WHERE id = $2
           RETURNING credits`,
          [delta, userId]
        );
        if (upd.rows.length === 0) {
          await client.query("ROLLBACK");
          return { ok: false };
        }
        const newBal = Number(upd.rows[0].credits);
        await client.query(
          `INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason)
           VALUES ($1, 'admin', $2, $3, $4)`,
          [userId, delta, newBal, reason]
        );
        await client.query("COMMIT");
        return { ok: true, credits: newBal };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },

    async updateUser(userId, patch) {
      const r = await pool.query(
        `UPDATE users
         SET plan = $1, is_active = $2, password_hash = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        [patch.plan, patch.isActive, patch.passwordHash, userId]
      );
      return r.rows[0] ? normalizeUserRow(r.rows[0]) : null;
    },

    async deleteUser(userId) {
      const r = await pool.query("DELETE FROM users WHERE id = $1", [userId]);
      return (r.rowCount || 0) > 0;
    },

    async getUserTransactions(userId, limit = 40) {
      const r = await pool.query(
        `SELECT id, app_source, delta, balance_after, reason, created_at
         FROM credit_transactions
         WHERE user_id = $1
         ORDER BY id DESC LIMIT $2`,
        [userId, limit]
      );
      return r.rows.map(normalizeTxRow);
    },

    async getAdminOverview(txLimit = 200) {
      const safeLimit = Math.min(Math.max(Number(txLimit) || 200, 10), 1000);
      const [uRes, tRes] = await Promise.all([
        pool.query("SELECT * FROM users ORDER BY id ASC"),
        pool.query(
          `SELECT t.id, t.user_id, u.username, t.app_source, t.delta, t.balance_after, t.reason, t.created_at
           FROM credit_transactions t
           JOIN users u ON u.id = t.user_id
           ORDER BY t.id DESC LIMIT $1`,
          [safeLimit]
        )
      ]);
      return {
        users: uRes.rows.map(normalizeUserRow),
        transactions: tRes.rows.map(normalizeTxRow)
      };
    },

    async getAllSettings() {
      const r = await pool.query("SELECT key, value FROM hub_settings");
      const out: Record<string, string> = {};
      for (const row of r.rows) {
        if (row.key && String(row.value || "").trim()) {
          out[String(row.key)] = String(row.value).trim();
        }
      }
      return out;
    },

    async setSetting(key, value) {
      await pool.query(
        `INSERT INTO hub_settings (key, value, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [key, value.trim()]
      );
    },

    async deleteSetting(key) {
      await pool.query("DELETE FROM hub_settings WHERE key = $1", [key]);
    },

    async createPaymentOrder(p) {
      const r = await pool.query(
        `INSERT INTO hub_payment_orders (user_id, username, plan_id, amount_mmk, credits_amount, payment_method, transaction_ref, slip_data_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [p.userId, p.username, p.planId, p.amountMmk, p.creditsAmount, p.paymentMethod, p.transactionRef, p.slipDataUrl]
      );
      return normalizeOrderRow(r.rows[0]);
    },

    async listPaymentOrders(userId, limit = 50) {
      const r = userId
        ? await pool.query("SELECT * FROM hub_payment_orders WHERE user_id = $1 ORDER BY id DESC LIMIT $2", [userId, limit])
        : await pool.query("SELECT * FROM hub_payment_orders ORDER BY id DESC LIMIT $1", [limit]);
      return r.rows.map(normalizeOrderRow);
    },

    async reviewPaymentOrder(orderId, decision, adminUsername, adminNote = "") {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const cur = await client.query("SELECT * FROM hub_payment_orders WHERE id = $1 FOR UPDATE", [orderId]);
        if (!cur.rows[0]) {
          await client.query("ROLLBACK");
          return { ok: false, error: "Order not found" };
        }
        const order = normalizeOrderRow(cur.rows[0]);
        if (order.status !== "pending") {
          await client.query("ROLLBACK");
          return { ok: false, error: `Order already ${order.status}` };
        }
        let nextCredits: number | undefined;
        if (decision === "approved") {
          const nextPlan = order.plan_id === "platinum" || order.plan_id === "pro" ? "pro" : "standard";
          const uRes = await client.query(
            `UPDATE users SET credits = credits + $1, plan = CASE WHEN $2 = 'pro' THEN 'pro' ELSE plan END, updated_at = NOW()
             WHERE id = $3 RETURNING credits`,
            [order.credits_amount, nextPlan, order.user_id]
          );
          if (uRes.rows.length === 0) {
            await client.query("ROLLBACK");
            return { ok: false, error: "User account no longer exists" };
          }
          nextCredits = Number(uRes.rows[0].credits);
          await client.query(
            `INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason)
             VALUES ($1, 'payment', $2, $3, $4)`,
            [order.user_id, order.credits_amount, nextCredits, `${order.payment_method} Approved (${order.plan_id})`]
          );
        }
        const upd = await client.query(
          `UPDATE hub_payment_orders SET status = $1, admin_note = $2, reviewed_by = $3, reviewed_at = NOW()
           WHERE id = $4 RETURNING *`,
          [decision, adminNote, adminUsername, orderId]
        );
        await client.query("COMMIT");
        return { ok: true, order: normalizeOrderRow(upd.rows[0]), credits: nextCredits };
      } catch (err: any) {
        await client.query("ROLLBACK").catch(() => {});
        return { ok: false, error: err?.message || "Review failed" };
      } finally {
        client.release();
      }
    }
  };

  return adapter;
}

// =========================================================================
// Adapter 2: Local SQLite Fallback (when DATABASE_URL is not set yet)
// =========================================================================
function createSqliteAdapter(): CentralDbAdapter {
  const dataDir = path.resolve(process.cwd(), "central-hub", "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, "central.db"));

  const adapter: CentralDbAdapter = {
    engine: "sqlite",
    engineLabel: "SQLite (Local — set DATABASE_URL for Supabase)",

    async init(seedFn) {
      db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL UNIQUE COLLATE NOCASE,
          display_name TEXT NOT NULL DEFAULT '',
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          plan TEXT NOT NULL DEFAULT 'standard',
          credits INTEGER NOT NULL DEFAULT 100,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS credit_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          app_source TEXT NOT NULL DEFAULT 'central',
          delta INTEGER NOT NULL,
          balance_after INTEGER NOT NULL,
          reason TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_tx_user ON credit_transactions(user_id, id DESC);

        CREATE TABLE IF NOT EXISTS hub_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS hub_payment_orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          username TEXT NOT NULL DEFAULT '',
          plan_id TEXT NOT NULL DEFAULT 'gold',
          amount_mmk TEXT NOT NULL DEFAULT '',
          credits_amount INTEGER NOT NULL DEFAULT 100,
          payment_method TEXT NOT NULL DEFAULT 'KBZPay',
          transaction_ref TEXT NOT NULL DEFAULT '',
          slip_data_url TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'pending',
          admin_note TEXT NOT NULL DEFAULT '',
          reviewed_by TEXT NOT NULL DEFAULT '',
          reviewed_at TEXT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_hub_orders_unique_ref
          ON hub_payment_orders (LOWER(transaction_ref))
          WHERE transaction_ref <> '' AND status <> 'rejected';
      `);
      await seedFn(adapter);
    },

    async countUsers() {
      const r = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
      return Number(r?.c || 0);
    },

    async getUserById(id, activeOnly = false) {
      const sql = activeOnly
        ? "SELECT * FROM users WHERE id = ? AND is_active = 1"
        : "SELECT * FROM users WHERE id = ?";
      const r = db.prepare(sql).get(id);
      return r ? normalizeUserRow(r) : null;
    },

    async getUserByUsername(username) {
      const r = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
      return r ? normalizeUserRow(r) : null;
    },

    async createUser(params) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const info = db
          .prepare("INSERT INTO users (username, display_name, password_hash, role, plan, credits) VALUES (?, ?, ?, ?, ?, ?)")
          .run(params.username.toLowerCase(), params.displayName, params.passwordHash, params.role, params.plan, params.credits);
        const uid = Number(info.lastInsertRowid);
        if (params.credits > 0) {
          db.prepare(
            "INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason) VALUES (?, ?, ?, ?, ?)"
          ).run(uid, params.txSource, params.credits, params.credits, params.txReason);
        }
        db.exec("COMMIT");
        const row = db.prepare("SELECT * FROM users WHERE id = ?").get(uid);
        return normalizeUserRow(row);
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch {}
        throw err;
      }
    },

    async deductCreditsAtomic(userId, amount, appSource, reason) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const updated = db
          .prepare("UPDATE users SET credits = credits - ?, updated_at = datetime('now') WHERE id = ? AND credits >= ? RETURNING credits")
          .get(amount, userId, amount) as { credits: number } | undefined;
        if (!updated) {
          db.exec("ROLLBACK");
          const fresh = db.prepare("SELECT credits FROM users WHERE id = ?").get(userId) as { credits: number };
          return { ok: false, credits: Number(fresh?.credits || 0) };
        }
        db.prepare(
          "INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason) VALUES (?, ?, ?, ?, ?)"
        ).run(userId, appSource, -amount, updated.credits, reason);
        db.exec("COMMIT");
        return { ok: true, credits: Number(updated.credits) };
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch {}
        throw err;
      }
    },

    async refundCreditsAtomic(userId, amount, appSource, reason) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const row = db
          .prepare("UPDATE users SET credits = credits + ?, updated_at = datetime('now') WHERE id = ? RETURNING credits")
          .get(amount, userId) as { credits: number } | undefined;
        if (!row) {
          db.exec("ROLLBACK");
          return { ok: false };
        }
        db.prepare(
          "INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason) VALUES (?, ?, ?, ?, ?)"
        ).run(userId, appSource, amount, row.credits, reason);
        db.exec("COMMIT");
        return { ok: true, credits: Number(row.credits) };
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch {}
        throw err;
      }
    },

    async adjustCreditsAtomic(userId, delta, reason) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const row = db
          .prepare("UPDATE users SET credits = MAX(0, credits + ?), updated_at = datetime('now') WHERE id = ? RETURNING credits")
          .get(delta, userId) as { credits: number } | undefined;
        if (!row) {
          db.exec("ROLLBACK");
          return { ok: false };
        }
        db.prepare(
          "INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason) VALUES (?, 'admin', ?, ?, ?)"
        ).run(userId, delta, row.credits, reason);
        db.exec("COMMIT");
        return { ok: true, credits: Number(row.credits) };
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch {}
        throw err;
      }
    },

    async updateUser(userId, patch) {
      db.prepare("UPDATE users SET plan = ?, is_active = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?")
        .run(patch.plan, patch.isActive ? 1 : 0, patch.passwordHash, userId);
      const r = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      return r ? normalizeUserRow(r) : null;
    },

    async deleteUser(userId) {
      const res = db.prepare("DELETE FROM users WHERE id = ?").run(userId);
      return Number(res.changes || 0) > 0;
    },

    async getUserTransactions(userId, limit = 40) {
      const rows = db
        .prepare("SELECT id, app_source, delta, balance_after, reason, created_at FROM credit_transactions WHERE user_id = ? ORDER BY id DESC LIMIT ?")
        .all(userId, limit);
      return rows.map(normalizeTxRow);
    },

    async getAdminOverview(txLimit = 200) {
      const safeLimit = Math.min(Math.max(Number(txLimit) || 200, 10), 1000);
      const users = db.prepare("SELECT * FROM users ORDER BY id ASC").all().map(normalizeUserRow);
      const transactions = db
        .prepare(
          `SELECT t.id, t.user_id, u.username, t.app_source, t.delta, t.balance_after, t.reason, t.created_at
           FROM credit_transactions t
           JOIN users u ON u.id = t.user_id
           ORDER BY t.id DESC LIMIT ?`
        )
        .all(safeLimit)
        .map(normalizeTxRow);
      return { users, transactions };
    },

    async getAllSettings() {
      const rows = db.prepare("SELECT key, value FROM hub_settings").all() as Array<{ key: string; value: string }>;
      const out: Record<string, string> = {};
      for (const row of rows) {
        if (row.key && String(row.value || "").trim()) {
          out[String(row.key)] = String(row.value).trim();
        }
      }
      return out;
    },

    async setSetting(key, value) {
      db.prepare(
        "INSERT INTO hub_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
      ).run(key, value.trim());
    },

    async deleteSetting(key) {
      db.prepare("DELETE FROM hub_settings WHERE key = ?").run(key);
    },

    async createPaymentOrder(p) {
      const info = db
        .prepare(
          `INSERT INTO hub_payment_orders (user_id, username, plan_id, amount_mmk, credits_amount, payment_method, transaction_ref, slip_data_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(p.userId, p.username, p.planId, p.amountMmk, p.creditsAmount, p.paymentMethod, p.transactionRef, p.slipDataUrl);
      const row = db.prepare("SELECT * FROM hub_payment_orders WHERE id = ?").get(Number(info.lastInsertRowid));
      return normalizeOrderRow(row);
    },

    async listPaymentOrders(userId, limit = 50) {
      const rows = userId
        ? db.prepare("SELECT * FROM hub_payment_orders WHERE user_id = ? ORDER BY id DESC LIMIT ?").all(userId, limit)
        : db.prepare("SELECT * FROM hub_payment_orders ORDER BY id DESC LIMIT ?").all(limit);
      return rows.map(normalizeOrderRow);
    },

    async reviewPaymentOrder(orderId, decision, adminUsername, adminNote = "") {
      db.exec("BEGIN IMMEDIATE");
      try {
        const cur = db.prepare("SELECT * FROM hub_payment_orders WHERE id = ?").get(orderId);
        if (!cur) {
          db.exec("ROLLBACK");
          return { ok: false, error: "Order not found" };
        }
        const order = normalizeOrderRow(cur);
        if (order.status !== "pending") {
          db.exec("ROLLBACK");
          return { ok: false, error: `Order already ${order.status}` };
        }
        let nextCredits: number | undefined;
        if (decision === "approved") {
          const nextPlan = order.plan_id === "platinum" || order.plan_id === "pro" ? "pro" : "standard";
          const uRow = db
            .prepare(
              "UPDATE users SET credits = credits + ?, plan = CASE WHEN ? = 'pro' THEN 'pro' ELSE plan END, updated_at = datetime('now') WHERE id = ? RETURNING credits"
            )
            .get(order.credits_amount, nextPlan, order.user_id) as { credits: number } | undefined;
          if (!uRow) {
            db.exec("ROLLBACK");
            return { ok: false, error: "User account no longer exists" };
          }
          nextCredits = Number(uRow.credits);
          db.prepare(
            "INSERT INTO credit_transactions (user_id, app_source, delta, balance_after, reason) VALUES (?, 'payment', ?, ?, ?)"
          ).run(order.user_id, order.credits_amount, nextCredits, `${order.payment_method} Approved (${order.plan_id})`);
        }
        db.prepare(
          "UPDATE hub_payment_orders SET status = ?, admin_note = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?"
        ).run(decision, adminNote, adminUsername, orderId);
        const upd = db.prepare("SELECT * FROM hub_payment_orders WHERE id = ?").get(orderId);
        db.exec("COMMIT");
        return { ok: true, order: normalizeOrderRow(upd), credits: nextCredits };
      } catch (err: any) {
        try { db.exec("ROLLBACK"); } catch {}
        return { ok: false, error: err?.message || "Review failed" };
      }
    }
  };

  return adapter;
}

/**
 * Safely normalizes a PostgreSQL / Supabase URI:
 * - Removes accidental `[...]` brackets copied from Supabase's `[YOUR-PASSWORD]` placeholder
 * - Percent-encodes `#`, `?`, `%`, etc. inside the password segment so URL parsing never truncates the host!
 */
export function normalizePostgresUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || "").trim();
  const match = trimmed.match(/^(postgres(?:ql)?:\/\/)([^:/@\s]+):(.+)@([^@]+)$/i);
  if (!match) return trimmed;
  const [, scheme, user, rawPass, hostAndRest] = match;
  let pass = rawPass;
  if (pass.startsWith("[") && pass.endsWith("]") && pass.length > 2) {
    pass = pass.slice(1, -1);
  }
  let decoded = pass;
  try {
    decoded = decodeURIComponent(pass);
  } catch {
    decoded = pass;
  }
  return `${scheme}${user}:${encodeURIComponent(decoded)}@${hostAndRest}`;
}

export function createCentralDb(): CentralDbAdapter {
  const rawPgUrl = (process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || "").trim();
  if (rawPgUrl && /^postgres(ql)?:\/\//i.test(rawPgUrl)) {
    const pgUrl = normalizePostgresUrl(rawPgUrl);
    return createPostgresAdapter(pgUrl);
  }
  return createSqliteAdapter();
}
