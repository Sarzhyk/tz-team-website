CREATE TABLE IF NOT EXISTS price_submissions (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, payload TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS price_submissions_created ON price_submissions(created_at DESC);
