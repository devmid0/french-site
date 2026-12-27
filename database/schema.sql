-- Mme Karima - D1 schema (tables only, no data).
-- Derived from the live database dump of 2026-12-07.
-- Apply with: wrangler d1 execute mme-karima-db --remote --file database/schema.sql


CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE sessions (token TEXT PRIMARY KEY, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE students (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE vocab (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  theme TEXT NOT NULL,
  fr TEXT NOT NULL,
  ar TEXT NOT NULL,
  example TEXT DEFAULT '',
  example_ar TEXT DEFAULT ''
);
CREATE TABLE verbs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  infinitive TEXT NOT NULL UNIQUE,
  ar TEXT NOT NULL,
  grp TEXT DEFAULT '',
  data TEXT NOT NULL
);
CREATE TABLE grammar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ord INTEGER DEFAULT 0,
  title_ar TEXT NOT NULL,
  title_fr TEXT DEFAULT '',
  body_ar TEXT NOT NULL,
  examples TEXT DEFAULT '[]'
);
CREATE TABLE quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  questions TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE pdfs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  unit TEXT DEFAULT '',
  r2_key TEXT NOT NULL,
  size INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
, chunks INTEGER DEFAULT 0);
CREATE TABLE announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE pdf_chunks (
  pdf_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (pdf_id, seq)
);
DELETE FROM sqlite_sequence;
CREATE INDEX idx_vocab_theme ON vocab(theme);
