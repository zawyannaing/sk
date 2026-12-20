-- =========================================================================
-- Show Care Suite — Shared Central PostgreSQL Schema (DigitalOcean Ready)
-- Mirrors central-hub/data/central.db (SQLite) 1-to-1
-- =========================================================================

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  display_name VARCHAR(120) NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role VARCHAR(24) NOT NULL DEFAULT 'user',        -- 'admin' | 'user'
  plan VARCHAR(24) NOT NULL DEFAULT 'standard',    -- 'standard' | 'pro'
  credits INTEGER NOT NULL DEFAULT 100 CHECK (credits >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  app_source VARCHAR(40) NOT NULL DEFAULT 'central', -- 'recap-studio' | 'image-studio' | 'admin'
  delta INTEGER NOT NULL,                            -- e.g. -10 or +500
  balance_after INTEGER NOT NULL,
  reason VARCHAR(200) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions (user_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_credit_tx_app ON credit_transactions (app_source, created_at DESC);
