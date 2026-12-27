-- Mme Karima v3 - Daily lesson tasks & words to memorize
CREATE TABLE IF NOT EXISTS daily_lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  grade TEXT DEFAULT 'all',
  next_date TEXT DEFAULT '',
  tasks TEXT DEFAULT '',
  words TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now'))
);
