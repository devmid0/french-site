-- Migration v5: link optional voice note ID to daily lessons
ALTER TABLE daily_lessons ADD COLUMN voice_id INTEGER DEFAULT 0;
