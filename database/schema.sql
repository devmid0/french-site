-- Mme Karima v2 - D1 schema (students + staff + owner + voice notes + grades + security)
-- Apply fresh with: wrangler d1 execute mme-karima-db --remote --file database/schema.sql

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  role TEXT DEFAULT 'teacher',
  subject_id TEXT DEFAULT '',
  device_id TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY,
  fails INTEGER DEFAULT 0,
  locked_until TEXT
);

CREATE TABLE IF NOT EXISTS students (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  pass_hash TEXT DEFAULT '',
  grade TEXT DEFAULT '3',
  device_id TEXT DEFAULT '',
  banned INTEGER DEFAULT 0,
  ban_reason TEXT DEFAULT '',
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vocab (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  theme TEXT NOT NULL,
  grade TEXT DEFAULT 'all',
  pos TEXT DEFAULT '',
  fr TEXT NOT NULL,
  ar TEXT NOT NULL,
  example TEXT DEFAULT '',
  example_ar TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS verbs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  infinitive TEXT NOT NULL,
  ar TEXT NOT NULL,
  grp TEXT DEFAULT '',
  grade TEXT DEFAULT '1',
  data TEXT NOT NULL,
  UNIQUE(infinitive, grade)
);

CREATE TABLE IF NOT EXISTS grammar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ord INTEGER DEFAULT 0,
  grade TEXT DEFAULT 'all',
  title_ar TEXT NOT NULL,
  title_fr TEXT DEFAULT '',
  body_ar TEXT NOT NULL,
  examples TEXT DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  grade TEXT DEFAULT 'all',
  questions TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pdfs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  unit TEXT DEFAULT '',
  grade TEXT DEFAULT 'all',
  kind TEXT DEFAULT 'lesson',
  external_url TEXT DEFAULT '',
  r2_key TEXT NOT NULL,
  size INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  chunks INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pdf_chunks (
  pdf_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (pdf_id, seq)
);

CREATE TABLE IF NOT EXISTS voice_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'تلخيص',
  grade TEXT DEFAULT 'all',
  duration INTEGER DEFAULT 0,
  mime TEXT DEFAULT 'audio/webm',
  size INTEGER DEFAULT 0,
  chunks INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS voice_chunks (
  voice_id INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (voice_id, seq)
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  grade TEXT DEFAULT 'all',
  pinned INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  grade TEXT DEFAULT 'all',
  next_date TEXT DEFAULT '',
  tasks TEXT DEFAULT '',
  words TEXT DEFAULT '[]',
  voice_id INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_vocab_theme ON vocab(theme);
CREATE INDEX IF NOT EXISTS idx_vocab_grade ON vocab(grade);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
CREATE INDEX IF NOT EXISTS idx_students_device ON students(device_id);
CREATE INDEX IF NOT EXISTS idx_sessions_subject ON sessions(subject_id);
