-- =========================================================
-- Raina Lifesciences — Supabase Schema
-- Run this in Supabase Dashboard → SQL Editor
-- =========================================================

-- Inquiries table
CREATE TABLE IF NOT EXISTS inquiries (
  id          BIGSERIAL PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT NOT NULL,
  company     TEXT,
  country     TEXT,
  role        TEXT,
  product     TEXT,
  quantity    TEXT,
  message     TEXT,
  source      TEXT DEFAULT 'website-contact-form',
  status      TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  notes       TEXT
);

-- Index for fast queries
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status     ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_email      ON inquiries(email);

-- Row Level Security — anon can INSERT only, no SELECT
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon insert"
  ON inquiries FOR INSERT
  TO anon
  WITH CHECK (true);

-- Only authenticated users (you) can read
CREATE POLICY "Allow authenticated read"
  ON inquiries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated update"
  ON inquiries FOR UPDATE
  TO authenticated
  USING (true);

-- =========================================================
-- View: useful for quick dashboard checks
-- =========================================================
CREATE OR REPLACE VIEW inquiry_summary AS
SELECT
  DATE(created_at)  AS date,
  COUNT(*)          AS total,
  COUNT(*) FILTER (WHERE status = 'new')       AS new_count,
  COUNT(*) FILTER (WHERE status = 'contacted') AS contacted,
  COUNT(*) FILTER (WHERE status = 'converted') AS converted
FROM inquiries
GROUP BY DATE(created_at)
ORDER BY date DESC;
