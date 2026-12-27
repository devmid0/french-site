#!/usr/bin/env node
/* اختبار محلي للـAPI: بيبني قاعدة D1 في الذاكرة من database/*.sql ويجرب كل نقطة.
   محتاج Node 22.5+ (node:sqlite). الاستخدام: node scripts/smoke-test.mjs */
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
// test password: "testpass"
const h = createHash('sha256').update('testpass').digest('hex');
db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run('teacher_pass_hash', h);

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
  const url = 'https://x.pages.dev/api/' + path;
  const init = { method, headers: { ...headers } };
  if (form) { init.body = form; }
  else if (body !== undefined) { init.body = JSON.stringify(body); init.headers['content-type'] = 'application/json'; }
  const res = await mod.onRequest({ request: new Request(url, init), env, params: { path: path.split('?')[0].split('/').filter(Boolean) } });
  const ct = res.headers.get('content-type') || '';
  const payload = ct.includes('json') ? await res.json() : new Uint8Array(await res.arrayBuffer());
  return { status: res.status, payload, ct };
}
function check(name, cond, extra = '') {
  if (!cond) { fails++; console.log('FAIL', name, extra); } else console.log('ok  ', name, extra);
}

let r = await call('GET', 'content');
check('content status', r.status === 200);
check('vocab 169', r.payload.vocab.length === 169, `got ${r.payload.vocab.length}`);
check('verbs 20', r.payload.verbs.length === 20, `got ${r.payload.verbs.length}`);
check('grammar 12', r.payload.grammar.length === 12, `got ${r.payload.grammar.length}`);
check('quizzes 4', r.payload.quizzes.length === 4, `got ${r.payload.quizzes.length}`);
check('pdfs empty', Array.isArray(r.payload.pdfs) && r.payload.pdfs.length === 0);
check('announcement', !!r.payload.announcement && typeof r.payload.announcement.text === 'string');
check('settings theme', r.payload.settings.theme === 'rose', r.payload.settings.theme);
check('verb data parsed', !!r.payload.verbs[0].data.present, JSON.stringify(r.payload.verbs[0].data.present).slice(0, 80));
check('grammar examples pairs', Array.isArray(r.payload.grammar[0].examples) && Array.isArray(r.payload.grammar[0].examples[0]));

r = await call('POST', 'students', { body: { name: 'Test Student' } });
const code = r.payload.code;
check('student created', r.status === 200 && /^\d{4}$/.test(code), JSON.stringify(r.payload));

r = await call('POST', 'xp', { body: { code, amount: 10 } });
check('xp +10 streak 1', r.payload.xp === 10 && r.payload.streak === 1, JSON.stringify(r.payload));
r = await call('POST', 'xp', { body: { code, amount: 0 } });
check('xp sync no change', r.payload.xp === 10 && r.payload.streak === 1, JSON.stringify(r.payload));
r = await call('POST', 'xp', { body: { code: '0000', amount: 5 } });
check('xp unknown code 404', r.status === 404, JSON.stringify(r.payload));

r = await call('GET', 'leaderboard');
check('leaderboard has student', r.payload.leaderboard.some(x => x.name === 'Test Student'));

r = await call('GET', 'teacher/overview');
check('overview 401', r.status === 401 && r.payload.error === 'سجّل دخول الأول', JSON.stringify(r.payload));

r = await call('POST', 'teacher/login', { body: { password: 'wrong' } });
check('login wrong 401', r.status === 401, JSON.stringify(r.payload));
r = await call('POST', 'teacher/login', { body: { password: 'testpass' } });
const token = r.payload.token;
check('login ok token', r.status === 200 && typeof token === 'string' && token.length > 20);
const auth = { authorization: 'Bearer ' + token };

r = await call('GET', 'teacher/overview', { headers: auth });
check('overview counts', r.payload.counts.vocab === 169 && r.payload.counts.pdfs === 0, JSON.stringify(r.payload.counts));
check('overview students', r.payload.students.length === 1, `got ${r.payload.students.length}`);

r = await call('POST', 'teacher/vocab', { headers: auth, body: { theme: 'الألوان', fr: 'violet', ar: 'بنفسجي', example: 'Une fleur violette.' } });
check('add vocab', r.status === 200);
r = await call('POST', 'teacher/verb', { headers: auth, body: { infinitive: 'regarder', ar: 'يتفرج', grp: '1er (-er)', present: 'regarde, regardes, regarde, regardons, regardez, regardent', passe: 'ai regardé, as regardé, a regardé, avons regardé, avez regardé, ont regardé', futur: '' } });
check('add verb', r.status === 200, JSON.stringify(r.payload));
r = await call('POST', 'teacher/verb', { headers: auth, body: { infinitive: 'regarder', ar: 'يتفرج', grp: '1er', present: 'x, y' } });
check('duplicate verb rejected', r.status === 400, JSON.stringify(r.payload));
r = await call('POST', 'teacher/grammar', { headers: auth, body: { title_ar: 'صيغة الأمر', title_fr: "L'impératif", body_ar: 'شرح', examples: 'Écoute ! = اسمع!\nParle ! = اتكلم!' } });
check('add grammar', r.status === 200);
r = await call('POST', 'teacher/quiz', { headers: auth, body: { title: 'اختبار تجريبي', questions: [{ q: 'معنى merci؟', choices: ['Merci', 'Bonjour'], answer: 0, explain: 'شكرًا' }] } });
check('add quiz', r.status === 200);
r = await call('POST', 'teacher/announce', { headers: auth, body: { text: 'إعلان تجريبي' } });
check('add announce', r.status === 200);
r = await call('POST', 'teacher/settings', { headers: auth, body: { hero_tag: 'سطر جديد', theme: 'emerald' } });
check('settings saved', r.status === 200);
r = await call('GET', 'content');
check('content reflects edits', r.payload.settings.theme === 'emerald' && r.payload.vocab.length === 170 && r.payload.verbs.length === 21 && r.payload.grammar.length === 13 && r.payload.quizzes.length === 5 && r.payload.announcement.text === 'إعلان تجريبي',
  JSON.stringify({ v: r.payload.vocab.length, vb: r.payload.verbs.length, g: r.payload.grammar.length, q: r.payload.quizzes.length, th: r.payload.settings.theme }));
const newGrammar = r.payload.grammar[r.payload.grammar.length - 1];
check('grammar pairs parsed', JSON.stringify(newGrammar.examples) === JSON.stringify([['Écoute !', 'اسمع!'], ['Parle !', 'اتكلم!']]), JSON.stringify(newGrammar.examples));
const newVerb = r.payload.verbs[r.payload.verbs.length - 1];
check('verb tenses', newVerb.data.present.je === 'regarde' && newVerb.data.passe_compose['il/elle'] === 'a regardé' && !newVerb.data.futur, JSON.stringify(newVerb.data));

r = await call('POST', 'teacher/student-rename', { headers: auth, body: { code, name: 'Renamed Student' } });
check('rename', r.status === 200);

// PDF upload: ~900 KB -> 3 chunks
const big = new Uint8Array(900 * 1024);
big.set(Buffer.from('%PDF-1.4\n'));
for (let i = 20; i < big.length - 5; i++) big[i] = (i * 37) % 251;
big.set(Buffer.from('\n%%EOF'), big.length - 6);
const fd = new FormData();
fd.append('file', new File([big], 'cours.pdf', { type: 'application/pdf' }));
fd.append('title', 'Unité 1 — Leçon 1');
fd.append('unit', 'الوحدة الأولى');
r = await call('POST', 'teacher/pdf', { headers: auth, form: fd });
check('pdf upload', r.status === 200 && r.payload.id > 0, JSON.stringify(r.payload));
const pdfId = r.payload.id;
r = await call('GET', `pdf?id=${pdfId}`);
const same = r.payload.byteLength === big.byteLength && Buffer.compare(Buffer.from(r.payload), Buffer.from(big)) === 0;
check('pdf round-trip bytes', r.status === 200 && same, `${r.payload.byteLength} vs ${big.byteLength} ct=${r.ct}`);
const chunks = db.prepare('SELECT COUNT(*) AS n FROM pdf_chunks WHERE pdf_id = ?').get(pdfId);
check('pdf chunked', chunks.n === 3, `chunks=${chunks.n}`);
r = await call('GET', 'pdf?id=999');
check('pdf missing 404', r.status === 404 && r.payload.error === 'not found', JSON.stringify(r.payload));
r = await call('GET', 'content');
check('pdf listed', r.payload.pdfs.length === 1 && r.payload.pdfs[0].title === 'Unité 1 — Leçon 1' && r.payload.pdfs[0].unit === 'الوحدة الأولى' && r.payload.pdfs[0].size === big.byteLength, JSON.stringify(r.payload.pdfs[0]));

r = await call('POST', 'teacher/del', { headers: auth, body: { table: 'pdfs', id: pdfId } });
const left = db.prepare('SELECT COUNT(*) AS n FROM pdf_chunks WHERE pdf_id = ?').get(pdfId);
check('delete pdf + chunks', r.status === 200 && left.n === 0, `chunks left ${left.n}`);
r = await call('POST', 'teacher/del', { headers: auth, body: { table: 'vocab', id: 1 } });
check('delete vocab', r.status === 200);
r = await call('POST', 'teacher/del', { headers: auth, body: { table: 'sqlite_master', id: 1 } });
check('bad table rejected', r.status === 400, JSON.stringify(r.payload));

r = await call('POST', 'teacher/password', { headers: auth, body: { current: 'nope', next: 'newpass' } });
check('password wrong current', r.status === 401);
r = await call('POST', 'teacher/password', { headers: auth, body: { current: 'testpass', next: 'newpass' } });
check('password changed', r.status === 200);
r = await call('POST', 'teacher/login', { body: { password: 'newpass' } });
check('login new password', r.status === 200);
r = await call('POST', 'teacher/login', { body: { password: 'testpass' } });
check('old password rejected', r.status === 401);
r = await call('GET', 'teacher/overview', { headers: auth });
check('session kept after password change', r.status === 200);

r = await call('GET', 'nope');
check('unknown route shape', r.status === 404 && r.payload.route === 'nope', JSON.stringify(r.payload));

console.log(fails ? `\n${fails} FAILURES` : '\nALL PASS');
process.exit(fails ? 1 : 0);
