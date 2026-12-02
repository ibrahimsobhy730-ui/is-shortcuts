-- IS — reply edit history (2026-12-02, do-them-all pass). Apply with:
--   psql -f drizzle/0003_reply_versions.sql
-- (scripts/setup-db.ts applies 0001_init.sql only; apply this file on
-- deploy — and to live Neon via the SQL Editor — until the setup
-- script covers every drizzle/*.sql file.)
-- Idempotent: every statement uses IF NOT EXISTS.
-- The code degrades gracefully until this is applied: updateShortcut
-- catches a missing-table failure and still saves the reply, and
-- listReplyVersions / restoreReplyVersion fail cleanly instead.

CREATE TABLE IF NOT EXISTS reply_versions (
  id SERIAL PRIMARY KEY,
  reply_id INTEGER NOT NULL REFERENCES shortcuts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  trigger TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP(3) NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reply_versions_reply_id_idx ON reply_versions(reply_id);
CREATE INDEX IF NOT EXISTS reply_versions_reply_created_idx ON reply_versions(reply_id, created_at);
