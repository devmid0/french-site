-- Mme Karima v2 - Non-destructive migration for existing mme-karima-db
-- Run once on remote D1: npx wrangler d1 execute mme-karima-db --remote --file database/migrate-v2.sql

ALTER TABLE sessions ADD COLUMN role TEXT DEFAULT 'teacher';
ALTER TABLE sessions ADD COLUMN subject_id TEXT DEFAULT '';
ALTER TABLE sessions ADD COLUMN device_id TEXT DEFAULT '';

ALTER TABLE students ADD COLUMN email TEXT DEFAULT '';
ALTER TABLE students ADD COLUMN pass_hash TEXT DEFAULT '';
ALTER TABLE students ADD COLUMN grade TEXT DEFAULT '3';
ALTER TABLE students ADD COLUMN device_id TEXT DEFAULT '';
ALTER TABLE students ADD COLUMN banned INTEGER DEFAULT 0;
ALTER TABLE students ADD COLUMN ban_reason TEXT DEFAULT '';

ALTER TABLE vocab ADD COLUMN grade TEXT DEFAULT 'all';
ALTER TABLE vocab ADD COLUMN pos TEXT DEFAULT '';

ALTER TABLE verbs ADD COLUMN grade TEXT DEFAULT 'all';

ALTER TABLE grammar ADD COLUMN grade TEXT DEFAULT 'all';

ALTER TABLE quizzes ADD COLUMN grade TEXT DEFAULT 'all';

ALTER TABLE pdfs ADD COLUMN grade TEXT DEFAULT 'all';
ALTER TABLE pdfs ADD COLUMN kind TEXT DEFAULT 'lesson';
ALTER TABLE pdfs ADD COLUMN external_url TEXT DEFAULT '';

ALTER TABLE announcements ADD COLUMN grade TEXT DEFAULT 'all';
ALTER TABLE announcements ADD COLUMN pinned INTEGER DEFAULT 0;

CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY,
  fails INTEGER DEFAULT 0,
  locked_until TEXT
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

CREATE INDEX IF NOT EXISTS idx_vocab_grade ON vocab(grade);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
CREATE INDEX IF NOT EXISTS idx_students_device ON students(device_id);
CREATE INDEX IF NOT EXISTS idx_sessions_subject ON sessions(subject_id);
