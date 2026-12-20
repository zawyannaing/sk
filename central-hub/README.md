# Show Care Central Auth & Credits Hub (Port 4000)

One central user database + single sign-on (SSO) + atomic credit wallet connecting both websites:
- **Recap Studio**: `http://recap.localhost:3000` (or `http://localhost:3000`)
- **Image Studio**: `http://image.localhost:3001` (or `http://localhost:3001`)
- **Central Auth & Admin**: `http://auth.localhost:4000/admin` (or `http://localhost:4000/admin`)

---

## 1. Connect to Your Supabase PostgreSQL Database (Option A)
1. In **Supabase Dashboard** → click **Connect** (top bar) → copy the **Session Pooler** URI (`postgresql://postgres.<ref>:<password>@aws-0-...pooler.supabase.com:5432/postgres`).
2. Add 1 line to `/Users/macbookpro/Downloads/sk/.env`:
   ```env
   DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-0-...pooler.supabase.com:5432/postgres
   ```
3. Restart Central Hub (`npm run dev:central`).
   - It automatically detects `DATABASE_URL`, creates `users` + `credit_transactions` tables inside Supabase Postgres, seeds `admin` / `demo` if empty, and shows **`Supabase PostgreSQL`** in the `/admin` top bar!
   - *(If `DATABASE_URL` is omitted, it automatically falls back to local SQLite at `central-hub/data/central.db`.)*

## 2. Start Locally on Mac
```bash
# Terminal 1 — Central User & Credit Hub (:4000)
npm run dev:central

# Terminal 2 — Image Studio (:3001)
npm run dev
```
- **Default Admin**: `admin` / `admin123` (`50,000 cr`)
- **Default Demo User**: `demo` / `demo123` (`500 cr`)
- **Admin Dashboard**: open `http://auth.localhost:4000/admin` (or `http://localhost:4000/admin`)

---

## 2. Connect Recap Studio (`:3000`)

### Option A — React / Vite App (2-File Drop-In)
1. Copy these 2 files into your `:3000` (Recap Studio) project:
   - `src/utils/centralAuth.ts`
   - `src/components/CentralAccountBar.tsx`
2. Render in your navbar:
   ```tsx
   <StudioSuiteSwitcher activeApp="recap" />
   <CentralAccountControl />
   ```
3. Deduct credits whenever a user generates:
   ```ts
   const res = await CentralAuthClient.deductCredits(10, 'recap-studio', 'Generated 1-min Recap');
   if (!res.ok) alert(res.error);
   ```

### Option B — Any Backend (Node / Python / Next.js — Cheat-Proof Server-Side Deduction)
Forward the browser's `cookie` header to `http://127.0.0.1:4000/api/credits/deduct`:
```ts
const check = await fetch("http://127.0.0.1:4000/api/credits/deduct", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    cookie: req.headers.cookie || ""
  },
  body: JSON.stringify({ amount: 10, appSource: "recap-studio", reason: "Recap Render" })
});
if (!check.ok) return res.status(check.status).json(await check.json());
```

---

## 3. Deploying to 1 DigitalOcean Droplet (Production)
All ready-to-use files are in `central-hub/deploy/`:
- `schema.sql` — PostgreSQL schema (matches local SQLite 1-to-1)
- `Caddyfile` — Free automatic HTTPS for `recap.yourdomain.com`, `image.yourdomain.com`, `auth.yourdomain.com`
- `ecosystem.config.cjs` — PM2 config running all 3 services 24/7 on one server
