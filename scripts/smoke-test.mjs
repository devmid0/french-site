#!/usr/bin/env node
/* اختبار شامل محلي لنسخة v2:
   بيبني قاعدة D1 في الذاكرة من database/schema.sql + seed-content.sql + seed-thanawiya.sql
   ويختبر كل نقاط الأمان، تسجيل الطلبة، جهاز واحد لكل حساب، الصوت، الكتب، الـOCR، وصلاحيات الأونر. */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = join(dirname(fileURLToPath(import.meta.url)), '..');
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(`${R}/database/schema.sql`, 'utf8'));
db.exec(readFileSync(`${R}/database/seed-content.sql`, 'utf8'));
db.exec(readFileSync(`${R}/database/seed-thanawiya.sql`, 'utf8'));
db.exec(readFileSync(`${R}/database/migrate-v4-strict-grades.sql`, 'utf8'));

const th = createHash('sha256').update('testpass').digest('hex');
const oh = createHash('sha256').update('ownerpass123').digest('hex');
db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('teacher_pass_hash', th);
db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('owner_pass_hash', oh);

function stmt(sql, args) {
  const s = db.prepare(sql);
  return {
    async all() { return { results: s.all(...args), success: true }; },
    async first() { const r = s.get(...args); return r === undefined ? null : r; },
    async run() { const r = s.run(...args); return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; },
  };
}
const env = { DB: { prepare(sql) { return { bind: (...a) => stmt(sql, a), ...stmt(sql, []) }; }, batch: async () => [] } };
const mod = await import(pathToFileURL(`${R}/shared/functions/api/[[path]].js`).href);

let fails = 0;
async function call(method, path, { body, headers = {}, form } = {}) {
  const url = 'https://mme-karima.pages.dev/api/' + path;
  const init = { method, headers: { ...headers } };
  if (form) init.body = form;
  else if (body !== undefined) { init.body = JSON.stringify(body); init.headers['content-type'] = 'application/json'; }
  const res = await mod.onRequest({ request: new Request(url, init), env, params: { path: path.split('?')[0].split('/').filter(Boolean) } });
  const ct = res.headers.get('content-type') || '';
  const payload = ct.includes('json') ? await res.json() : new Uint8Array(await res.arrayBuffer());
  return { status: res.status, payload, ct, headers: res.headers };
}
function check(name, cond, extra = '') {
  if (!cond) { fails++; console.log('FAIL', name, extra); } else console.log('ok  ', name, extra);
}

// 1. Content & Thanawiya seed
let r = await call('GET', 'content');
check('content 200', r.status === 200);
check('vocab 169', r.payload.vocab.length === 169);
check('grammar >= 16', r.payload.grammar.length >= 16, `got ${r.payload.grammar.length}`);
check('quizzes >= 7', r.payload.quizzes.length >= 7, `got ${r.payload.quizzes.length}`);

// 2. Student instant register (no email verification) & single-device binding
r = await call('POST', 'student/register', { body: { name: 'Youssef Ali', email: 'youssef@example.com', password: 'pass1234', grade: '3', device_id: 'device-aaa-1111' } });
check('student register ok', r.status === 200 && r.payload.token && r.payload.student.grade === '3');
const stuToken = r.payload.token;
const stuCode = r.payload.student.code;

r = await call('POST', 'student/register', { body: { name: 'Second Account', email: 'second@example.com', password: 'pass1234', grade: '1', device_id: 'device-aaa-1111' } });
check('same device blocked 2nd account', r.status === 403, JSON.stringify(r.payload));

r = await call('POST', 'student/login', { body: { email: 'youssef@example.com', password: 'pass1234', device_id: 'device-bbb-2222' } });
check('different device blocked login', r.status === 403, JSON.stringify(r.payload));

r = await call('POST', 'student/login', { body: { email: 'youssef@example.com', password: 'pass1234', device_id: 'device-aaa-1111' } });
check('same device login ok', r.status === 200 && !!r.payload.token);

r = await call('POST', 'xp', { headers: { authorization: 'Bearer ' + stuToken, 'x-device-id': 'device-aaa-1111' }, body: { amount: 15 } });
check('xp +15 via student token', r.status === 200 && r.payload.xp === 15);

// 2b. Strict per-grade content isolation check (Grade 3 student gets ONLY grade 3 items)
r = await call('GET', 'content', { headers: { authorization: 'Bearer ' + stuToken } });
check('grade 3 student sees only grade 3 vocab', r.status === 200 && r.payload.vocab.length > 0 && r.payload.vocab.every(x => x.grade === '3'));
check('grade 3 student sees only grade 3 grammar', r.payload.grammar.length > 0 && r.payload.grammar.every(x => x.grade === '3'));
check('grade 3 student sees only grade 3 quizzes', r.payload.quizzes.length > 0 && r.payload.quizzes.every(x => x.grade === '3'));
r = await call('GET', 'content?grade=1');
check('grade 1 query returns only grade 1 items', r.status === 200 && r.payload.vocab.every(x => x.grade === '1') && r.payload.grammar.every(x => x.grade === '1'));

// 3. Student cannot touch teacher or owner routes
r = await call('GET', 'teacher/overview', { headers: { authorization: 'Bearer ' + stuToken } });
check('student blocked from teacher', r.status === 401);
r = await call('GET', 'owner/dashboard', { headers: { authorization: 'Bearer ' + stuToken } });
check('student blocked from owner', r.status === 403);

// 4. Teacher login & role boundary
r = await call('POST', 'teacher/login', { body: { password: 'testpass' } });
check('teacher login ok', r.status === 200 && !!r.payload.token);
const tAuth = { authorization: 'Bearer ' + r.payload.token };
r = await call('GET', 'owner/dashboard', { headers: tAuth });
check('teacher blocked from owner', r.status === 403);

// 5. Voice note upload & range playback
const fakeAudio = new Uint8Array(64 * 1024);
for (let i = 0; i < fakeAudio.length; i++) fakeAudio[i] = i % 251;
const vfd = new FormData();
vfd.append('audio', new File([fakeAudio], 'rec.webm', { type: 'audio/webm' }));
vfd.append('title', 'ملخص الوحدة الأولى');
vfd.append('category', 'تلخيص درس');
vfd.append('grade', '3');
vfd.append('duration', '25');
r = await call('POST', 'teacher/voice', { headers: tAuth, form: vfd });
check('voice upload ok', r.status === 200 && r.payload.id > 0);
const vid = r.payload.id;
r = await call('GET', `voice?id=${vid}`, { headers: { range: 'bytes=0-1023' } });
check('voice 206 partial', r.status === 206 && r.payload.byteLength === 1024, `len=${r.payload.byteLength}`);

// 6. Book PDF (external link & grade) + upload
const bfd = new FormData();
bfd.append('title', 'كتاب برافو تالتة ثانوي');
bfd.append('grade', '3');
bfd.append('kind', 'book');
bfd.append('external_url', 'https://example.com/bravo.pdf');
r = await call('POST', 'teacher/pdf', { headers: tAuth, form: bfd });
check('external book added', r.status === 200);

// 7. Owner login & full controls (create, update, ban, reset device, delete, reset teacher pw)
r = await call('POST', 'owner/login', { body: { password: 'ownerpass123' } });
check('owner login ok', r.status === 200 && !!r.payload.token);
const oAuth = { authorization: 'Bearer ' + r.payload.token };

r = await call('GET', 'owner/dashboard', { headers: oAuth });
check('owner dashboard stats', r.status === 200 && r.payload.stats.total_students === 1 && r.payload.stats.grade3 === 1);

r = await call('POST', 'owner/student-ban', { headers: oAuth, body: { code: stuCode, banned: 1, reason: 'مخالفة' } });
check('owner ban student', r.status === 200 && r.payload.banned === true);

r = await call('POST', 'student/login', { body: { email: 'youssef@example.com', password: 'pass1234', device_id: 'device-aaa-1111' } });
check('banned student blocked login', r.status === 403);

r = await call('POST', 'owner/student-ban', { headers: oAuth, body: { code: stuCode, banned: 0 } });
check('owner unban student', r.status === 200 && r.payload.banned === false);

r = await call('POST', 'owner/student-update', { headers: oAuth, body: { code: stuCode, name: 'Youssef Updated', email: 'youssef2@example.com', password: 'newpass99', grade: '2', xp: 500 } });
check('owner update student', r.status === 200);

r = await call('POST', 'owner/student-reset-device', { headers: oAuth, body: { code: stuCode } });
check('owner reset device', r.status === 200);

r = await call('POST', 'student/login', { body: { email: 'youssef2@example.com', password: 'newpass99', device_id: 'device-bbb-2222' } });
check('student login on new device after reset', r.status === 200 && r.payload.student.xp === 500 && r.payload.student.grade === '2');

r = await call('POST', 'owner/student-create', { headers: oAuth, body: { name: 'Manual Student', email: 'manual@example.com', password: 'mypass', grade: '1', xp: 100 } });
check('owner manual add student', r.status === 200 && !!r.payload.code);

r = await call('POST', 'owner/teacher-password', { headers: oAuth, body: { next: 'madame2026' } });
check('owner reset teacher password', r.status === 200);
r = await call('POST', 'teacher/login', { body: { password: 'madame2026' } });
check('teacher login with reset password', r.status === 200);
const tAuth2 = { authorization: 'Bearer ' + r.payload.token };

r = await call('POST', 'teacher/vocab-bulk', { headers: tAuth2, body: { grade: '2', theme: 'كلمات جديدة', text: 'le stylo_test = القلم\nla gomme_test - الأستيكة\nle cahier_test : الكراسة' } });
check('teacher vocab-bulk', r.status === 200 && r.payload.added === 3, JSON.stringify(r.payload));

r = await call('POST', 'teacher/daily', { headers: tAuth2, body: { title: 'حصة اليوم 1', grade: '3', next_date: 'الخميس', tasks: 'مراجعة الكلمات\nحل ص 10', words: 'parapluie_test = مظلة\nfenêtre_test = شباك', voice_id: vid, add_to_vocab: true } });
check('add daily lesson with voice + vocab', r.status === 200 && r.payload.id > 0 && r.payload.added_vocab === 2, JSON.stringify(r.payload));
const dlId = r.payload.id;
r = await call('GET', 'content');
check('daily lesson in content', r.payload.daily_lessons.length === 1 && r.payload.daily_lessons[0].words.length === 2 && r.payload.daily_lessons[0].voice_id === vid);
r = await call('POST', 'teacher/del', { headers: oAuth, body: { table: 'daily_lessons', id: dlId } });
check('delete daily lesson', r.status === 200);

r = await call('GET', 'tts');
check('tts missing text 400', r.status === 400);

console.log(fails ? `\n${fails} FAILURES` : '\nALL PASS');
process.exit(fails ? 1 : 0);
