-- Mme Karima v4 - Strict per-grade isolation (1, 2, 3 only — zero 'all' mixing)

-- 1) Classify starter vocab strictly by grade
UPDATE vocab SET grade = '1'
WHERE grade = 'all' AND theme IN ('التحيات والتعارف','الأرقام','الألوان','المدرسة والفصل','العائلة','الأيام والشهور','الوقت والأيام');

UPDATE vocab SET grade = '2'
WHERE grade = 'all' AND theme IN ('المنزل والأثاث','الملابس','الطقس والفصول','المهن','المدينة والاتجاهات','المدينة والأماكن');

UPDATE vocab SET grade = '3'
WHERE grade = 'all';

-- 2) Classify starter grammar strictly by grade
UPDATE grammar SET grade = '1' WHERE grade = 'all' AND id IN (1,2,3,4,5,6,7,8,12);
UPDATE grammar SET grade = '2' WHERE grade = 'all' AND id IN (9,11);
UPDATE grammar SET grade = '3' WHERE grade = 'all';

-- 3) Classify starter quizzes strictly by grade
UPDATE quizzes SET grade = '1' WHERE grade = 'all' AND id IN (1,2);
UPDATE quizzes SET grade = '2' WHERE grade = 'all' AND id = 3;
UPDATE quizzes SET grade = '3' WHERE grade = 'all';

-- 4) Split any 'all' announcements / daily_lessons / pdfs / voice_notes into explicit grades
INSERT INTO announcements (text, grade, pinned, created_at)
SELECT text, '1', pinned, created_at FROM announcements WHERE grade = 'all';
INSERT INTO announcements (text, grade, pinned, created_at)
SELECT text, '2', pinned, created_at FROM announcements WHERE grade = 'all';
UPDATE announcements SET grade = '3' WHERE grade = 'all';

UPDATE daily_lessons SET grade = '3' WHERE grade = 'all';
UPDATE pdfs SET grade = '3' WHERE grade = 'all';
UPDATE voice_notes SET grade = '3' WHERE grade = 'all';

-- 5) Rebuild verbs table with UNIQUE(infinitive, grade) and assign verbs cleanly per grade
CREATE TABLE IF NOT EXISTS verbs_v4 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  infinitive TEXT NOT NULL,
  ar TEXT NOT NULL,
  grp TEXT DEFAULT '',
  grade TEXT DEFAULT '1',
  data TEXT NOT NULL,
  UNIQUE(infinitive, grade)
);

-- Assign existing grade='all' verbs to their primary grade first
UPDATE verbs SET grade = '1' WHERE grade = 'all' AND infinitive IN ('être','avoir','aller','faire','parler','aimer','habiter','préférer');
UPDATE verbs SET grade = '2' WHERE grade = 'all' AND infinitive IN ('venir','pouvoir','vouloir','prendre','voir');
UPDATE verbs SET grade = '3' WHERE grade = 'all';

INSERT OR IGNORE INTO verbs_v4 (infinitive, ar, grp, grade, data)
SELECT infinitive, ar, grp, grade, data FROM verbs;

-- Ensure core auxiliary/essential verbs exist in Grade 2 & Grade 3 as well
INSERT OR IGNORE INTO verbs_v4 (infinitive, ar, grp, grade, data)
SELECT infinitive, ar, grp, '2', data FROM verbs WHERE infinitive IN ('être','avoir','aller','faire','parler','aimer');
INSERT OR IGNORE INTO verbs_v4 (infinitive, ar, grp, grade, data)
SELECT infinitive, ar, grp, '3', data FROM verbs WHERE infinitive IN ('être','avoir','aller','faire','venir','prendre','voir');

DROP TABLE verbs;
ALTER TABLE verbs_v4 RENAME TO verbs;
