-- IS — in-site share notifications (2026-12-02). Apply with:
--   psql -f drizzle/0004_notifications.sql
-- (scripts/setup-db.ts applies 0001_init.sql only; apply this file
-- on deploy — and to live Neon via the SQL Editor — until the
-- setup script covers every drizzle/*.sql file.)
-- Idempotent: every statement uses IF NOT EXISTS.
-- One row per share: when user A shares a reply or a folder with
-- user B, the share action inserts a row for B (user_id = the
-- recipient, sender_id = A). NO email anywhere in this feature —
-- the bell in the header is the only delivery channel. The title
-- is snapshotted so the notification still reads correctly after
-- the shared item is renamed. item_id is the id of the COPY in
-- the recipient's library (the copied reply id, or the copied
-- folder id), so the client can navigate straight to it.
-- Deleting either account deletes the notification
-- (ON DELETE CASCADE on both FKs).

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('reply', 'folder')),
  title TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  created_at TIMESTAMP(3) NOT NULL DEFAULT now(),
  read_at TIMESTAMP(3) NULL
);
CREATE INDEX IF NOT EXISTS notifications_user_unread_idx ON notifications(user_id, read_at, created_at);
CREATE INDEX IF NOT EXISTS notifications_sender_idx ON notifications(sender_id);
