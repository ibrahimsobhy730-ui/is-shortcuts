-- IS — password-reset codes (2026-12-01). Apply with:
--   psql -f drizzle/0002_password_reset.sql
-- (scripts/setup-db.ts applies 0001_init.sql only; apply this file on
-- deploy until the setup script covers every drizzle/*.sql file.)
-- Idempotent: every statement uses IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS password_reset_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMP(3) NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used_at TIMESTAMP(3),
  created_at TIMESTAMP(3) NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS password_reset_codes_user_id_idx ON password_reset_codes(user_id);
CREATE INDEX IF NOT EXISTS password_reset_codes_user_live_idx ON password_reset_codes(user_id, expires_at);
