/* ==========================================================================
   Mme Karima — API for both Pages projects (students + staff)
   Cloudflare Pages Function, mounted at /api/* by the catch-all route file
   functions/api/[[path]].js. Talks to the D1 database bound as env.DB.
   Endpoints used by the front end:
     GET  content, leaderboard, pdf?id=N
     POST students, xp
     POST teacher/login, teacher/overview, teacher/settings, teacher/password,
          teacher/announce, teacher/vocab, teacher/verb, teacher/grammar,
          teacher/quiz, teacher/pdf, teacher/student-rename, teacher/del
   ========================================================================== */

const CHUNK = 400 * 1024;              // bytes per pdf_chunks row (D1 row limit is 1 MB)
const MAX_PDF = 25 * 1024 * 1024;      // refuse uploads above 25 MB
const SESSION_TTL_DAYS = 30;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

async function readJson(request) {
  try { return (await request.json()) || {}; } catch { return {}; }
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const dayString = (d = new Date()) => d.toISOString().slice(0, 10);

async function getSetting(env, key) {
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? row.value : null;
}

async function setSetting(env, key, value) {
  await env.DB.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).bind(key, value).run();
}

/* Returns the session token when the request carries a valid one. */
async function currentSession(env, request) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  const row = await env.DB.prepare('SELECT token FROM sessions WHERE token = ?').bind(token).first();
  return row ? token : null;
}

function parseJsonColumn(raw, fallback) {
  if (raw == null) return fallback;
  if (typeof raw !== 'string') return raw;
  try { return JSON.parse(raw); } catch { return fallback; }
}

/* ---------- content (what the student app renders) ---------- */
async function buildContent(env) {
  const [settingsRows, vocab, verbs, grammar, quizzes, pdfs, ann] = await Promise.all([
    env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('hero_tag','theme')").all(),
    env.DB.prepare('SELECT id, theme, fr, ar, example, example_ar FROM vocab ORDER BY theme, id').all(),
    env.DB.prepare('SELECT id, infinitive, ar, grp, data FROM verbs ORDER BY id').all(),
    env.DB.prepare('SELECT id, ord, title_ar, title_fr, body_ar, examples FROM grammar ORDER BY ord, id').all(),
    env.DB.prepare('SELECT id, title, questions FROM quizzes ORDER BY id').all(),
    env.DB.prepare('SELECT id, title, unit, size, created_at FROM pdfs ORDER BY id').all(),
    env.DB.prepare('SELECT text, created_at FROM announcements ORDER BY id DESC LIMIT 1').first(),
  ]);

  const settings = { hero_tag: '', theme: 'night' };
  for (const row of (settingsRows.results || [])) {
    if (row.key === 'hero_tag' || row.key === 'theme') settings[row.key] = row.value;
  }
  if (!settings.theme) settings.theme = 'night';

  return {
    settings,
    vocab: (vocab.results || []).map(v => ({
      id: v.id, theme: v.theme, fr: v.fr, ar: v.ar,
      example: v.example || '', example_ar: v.example_ar || '',
    })),
    verbs: (verbs.results || []).map(v => ({
      id: v.id, infinitive: v.infinitive, ar: v.ar, grp: v.grp || '',
      data: parseJsonColumn(v.data, {}),
    })),
    grammar: (grammar.results || []).map(g => ({
      id: g.id, ord: g.ord || 0, title_ar: g.title_ar, title_fr: g.title_fr || '',
      body_ar: g.body_ar, examples: parseJsonColumn(g.examples, []),
    })),
    quizzes: (quizzes.results || []).map(q => ({
      id: q.id, title: q.title, questions: parseJsonColumn(q.questions, []),
    })),
    pdfs: (pdfs.results || []).map(p => ({
      id: p.id, title: p.title, unit: p.unit || '', size: p.size || 0, created_at: p.created_at,
    })),
    announcement: ann ? { text: ann.text, created_at: ann.created_at } : null,
  };
}

/* ---------- verbs / grammar input helpers ---------- */
const PRONOUNS = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];

function conjugate(raw) {
  const parts = String(raw || '').split(',').map(s => s.trim());
  const out = {};
  let any = false;
  parts.forEach((v, i) => {
    if (v && PRONOUNS[i]) { out[PRONOUNS[i]] = v; any = true; }
  });
  return any ? out : null;
}

function verbData(present, passe, futur) {
  const data = {};
  const p = conjugate(present); if (p) data.present = p;
  const pc = conjugate(passe); if (pc) data.passe_compose = pc;
  const f = conjugate(futur); if (f) data.futur = f;
  return data;
}

/* "Écoute ! = اسمع!" one pair per line */
function examplePairs(raw) {
  return String(raw || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const m = line.split(/\s*=\s*|\s*\|\s*/);
      return m.length > 1 ? [m[0].trim(), m.slice(1).join(' ').trim()] : [line, ''];
    });
}

/* ---------- handler ---------- */
export async function onRequest({ request, env, params }) {
  const url = new URL(request.url);
  const segs = (params && params.path ? params.path : []).filter(Boolean);
  const route = segs.join('/');
  const method = request.method;

  try {
    /* ------- public ------- */
    if (method === 'GET' && route === 'content') {
      return json(await buildContent(env));
    }

    if (method === 'GET' && route === 'leaderboard') {
      const rows = await env.DB.prepare(
        'SELECT name, xp, streak FROM students ORDER BY xp DESC, name ASC LIMIT 20'
      ).all();
      return json({ leaderboard: rows.results || [] });
    }

    if (method === 'GET' && route === 'pdf') {
      const id = Number(url.searchParams.get('id'));
      const row = await env.DB.prepare('SELECT id, title FROM pdfs WHERE id = ?').bind(id).first();
      if (!row) return json({ error: 'not found' }, 404);
      const parts = await env.DB.prepare(
        'SELECT data FROM pdf_chunks WHERE pdf_id = ? ORDER BY seq ASC'
      ).bind(id).all();
      const list = parts.results || [];
      let total = 0;
      for (const r of list) {
        const b = r.data instanceof ArrayBuffer ? new Uint8Array(r.data) : r.data;
        total += b ? b.byteLength : 0;
      }
      const out = new Uint8Array(total);
      let offset = 0;
      for (const r of list) {
        const b = r.data instanceof ArrayBuffer ? new Uint8Array(r.data) : r.data;
        if (!b) continue;
        out.set(b, offset);
        offset += b.byteLength;
      }
      return new Response(out, {
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(row.title || 'cours')}.pdf`,
          'cache-control': 'private, max-age=600',
        },
      });
    }

    if (method === 'POST' && route === 'students') {
      const body = await readJson(request);
      const name = String(body.name || '').trim().slice(0, 40);
      if (!name) return json({ error: 'اكتب اسمك الأول' }, 400);
      let code = '';
      for (let i = 0; i < 40; i++) {
        code = String(Math.floor(1000 + Math.random() * 9000));
        const taken = await env.DB.prepare('SELECT 1 AS x FROM students WHERE code = ?').bind(code).first();
        if (!taken) break;
      }
      await env.DB.prepare(
        'INSERT INTO students (code, name, xp, streak, last_active) VALUES (?, ?, 0, 0, ?)'
      ).bind(code, name, dayString()).run();
      return json({ code, name, xp: 0, streak: 0 });
    }

    if (method === 'POST' && route === 'xp') {
      const body = await readJson(request);
      const code = String(body.code || '').trim();
      const amount = Math.max(0, Math.min(1000, Math.floor(Number(body.amount) || 0)));
      const row = await env.DB.prepare(
        'SELECT code, xp, streak, last_active FROM students WHERE code = ?'
      ).bind(code).first();
      if (!row) return json({ error: 'الكود ده مش موجود' }, 404);

      let xp = Number(row.xp) || 0;
      let streak = Number(row.streak) || 0;
      let last = row.last_active || null;
      const today = dayString();
      const yesterday = dayString(new Date(Date.now() - 86400000));

      if (amount > 0) {
        xp += amount;
        if (last === today) {
          /* same day: keep the streak, but a first day of work counts as 1 */
          if (!streak) streak = 1;
        } else if (last === yesterday) {
          streak += 1;
        } else {
          streak = 1;
        }
        last = today;
      }
      await env.DB.prepare(
        'UPDATE students SET xp = ?, streak = ?, last_active = ? WHERE code = ?'
      ).bind(xp, streak, last, code).run();
      return json({ xp, streak });
    }

    /* ------- teacher ------- */
    if (route.startsWith('teacher/')) {
      const action = route.slice('teacher/'.length);

      if (action === 'login' && method === 'POST') {
        const body = await readJson(request);
        const password = String(body.password || '');
        const hash = await getSetting(env, 'teacher_pass_hash');
        if (!hash) return json({ error: 'مفيش كلمة سر متظبطة على السيرفر — ظبطي teacher_pass_hash الأول' }, 500);
        if (!password || (await sha256(password)) !== hash) return json({ error: 'كلمة السر غلط' }, 401);
        const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '').slice(0, 8);
        await env.DB.prepare('INSERT INTO sessions (token) VALUES (?)').bind(token).run();
        await env.DB.prepare(
          "DELETE FROM sessions WHERE created_at < datetime('now', ?)"
        ).bind('-' + SESSION_TTL_DAYS + ' days').run();
        return json({ token });
      }

      const session = await currentSession(env, request);
      if (!session) return json({ error: 'سجّل دخول الأول' }, 401);

      if (method === 'GET' && action === 'overview') {
        const students = await env.DB.prepare(
          'SELECT code, name, xp, streak, last_active, created_at FROM students ORDER BY xp DESC, name ASC'
        ).all();
        const counts = await env.DB.prepare(
          `SELECT (SELECT COUNT(*) FROM vocab) AS vocab,
                  (SELECT COUNT(*) FROM verbs) AS verbs,
                  (SELECT COUNT(*) FROM quizzes) AS quizzes,
                  (SELECT COUNT(*) FROM pdfs) AS pdfs`
        ).first();
        return json({
          students: (students.results || []).map(s => ({
            code: s.code, name: s.name, xp: s.xp || 0, streak: s.streak || 0,
            last_active: s.last_active || null, created_at: s.created_at || null,
          })),
          counts: {
            vocab: counts ? counts.vocab : 0,
            verbs: counts ? counts.verbs : 0,
            quizzes: counts ? counts.quizzes : 0,
            pdfs: counts ? counts.pdfs : 0,
          },
        });
      }

      if (method === 'POST' && action === 'settings') {
        const body = await readJson(request);
        const hero = String(body.hero_tag || '').trim().slice(0, 200);
        const theme = String(body.theme || 'night').trim();
        const allowed = ['night', 'emerald', 'rose', 'ocean'];
        await setSetting(env, 'hero_tag', hero);
        await setSetting(env, 'theme', allowed.includes(theme) ? theme : 'night');
        return json({ ok: true, settings: { hero_tag: hero, theme: allowed.includes(theme) ? theme : 'night' } });
      }

      if (method === 'POST' && action === 'password') {
        const body = await readJson(request);
        const current = String(body.current || '');
        const next = String(body.next || '');
        const hash = await getSetting(env, 'teacher_pass_hash');
        if (!hash || (await sha256(current)) !== hash) return json({ error: 'كلمة السر الحالية غلط' }, 401);
        if (next.length < 4) return json({ error: 'كلمة السر الجديدة قصيرة (4 حروف على الأقل)' }, 400);
        await setSetting(env, 'teacher_pass_hash', await sha256(next));
        /* every other session is signed out; the one doing the change stays in */
        await env.DB.prepare('DELETE FROM sessions WHERE token <> ?').bind(session).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'announce') {
        const body = await readJson(request);
        const text = String(body.text || '').trim().slice(0, 2000);
        if (!text) return json({ error: 'اكتبي الإعلان' }, 400);
        await env.DB.prepare('INSERT INTO announcements (text) VALUES (?)').bind(text).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'vocab') {
        const body = await readJson(request);
        const theme = String(body.theme || '').trim().slice(0, 80) || 'عام';
        const fr = String(body.fr || '').trim().slice(0, 200);
        const ar = String(body.ar || '').trim().slice(0, 200);
        if (!fr || !ar) return json({ error: 'اكتبي الكلمة والمعنى' }, 400);
        await env.DB.prepare(
          'INSERT INTO vocab (theme, fr, ar, example, example_ar) VALUES (?, ?, ?, ?, ?)'
        ).bind(theme, fr, ar, String(body.example || '').trim().slice(0, 300), String(body.example_ar || '').trim().slice(0, 300)).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'verb') {
        const body = await readJson(request);
        const infinitive = String(body.infinitive || '').trim().slice(0, 100);
        const ar = String(body.ar || '').trim().slice(0, 200);
        const grp = String(body.grp || '').trim().slice(0, 20);
        const data = verbData(body.present, body.passe, body.futur);
        if (!infinitive || !ar || !data.present) return json({ error: 'كمّلي المصدر والمعنى والمضارع' }, 400);
        try {
          await env.DB.prepare(
            'INSERT INTO verbs (infinitive, ar, grp, data) VALUES (?, ?, ?, ?)'
          ).bind(infinitive, ar, grp, JSON.stringify(data)).run();
        } catch (e) {
          return json({ error: 'الفعل ده موجود بالفعل' }, 400);
        }
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'grammar') {
        const body = await readJson(request);
        const titleAr = String(body.title_ar || '').trim().slice(0, 200);
        const titleFr = String(body.title_fr || '').trim().slice(0, 200);
        const bodyAr = String(body.body_ar || '').trim().slice(0, 4000);
        if (!titleAr || !bodyAr) return json({ error: 'كمّلي العنوان والشرح' }, 400);
        const max = await env.DB.prepare('SELECT COALESCE(MAX(ord), 0) AS m FROM grammar').first();
        await env.DB.prepare(
          'INSERT INTO grammar (ord, title_ar, title_fr, body_ar, examples) VALUES (?, ?, ?, ?, ?)'
        ).bind((max ? max.m : 0) + 1, titleAr, titleFr, bodyAr, JSON.stringify(examplePairs(body.examples))).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'quiz') {
        const body = await readJson(request);
        const title = String(body.title || '').trim().slice(0, 200);
        const questions = Array.isArray(body.questions) ? body.questions : [];
        if (!title || !questions.length) return json({ error: 'محتاجة عنوان وسؤال واحد على الأقل' }, 400);
        const clean = questions.map(q => ({
          q: String(q.q || '').slice(0, 500),
          choices: (Array.isArray(q.choices) ? q.choices : []).map(c => String(c).slice(0, 200)).filter(Boolean),
          answer: Math.max(0, Math.min(3, Number(q.answer) || 0)),
          explain: String(q.explain || '').slice(0, 500),
        })).filter(q => q.q && q.choices.length >= 2);
        if (!clean.length) return json({ error: 'السؤال محتاج اختيارين على الأقل' }, 400);
        await env.DB.prepare('INSERT INTO quizzes (title, questions) VALUES (?, ?)')
          .bind(title, JSON.stringify(clean)).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'pdf') {
        const form = await request.formData();
        const file = form.get('file');
        if (!file || typeof file === 'string') return json({ error: 'اختاري ملف PDF' }, 400);
        const buf = new Uint8Array(await file.arrayBuffer());
        if (!buf.byteLength) return json({ error: 'الملف فاضي' }, 400);
        if (buf.byteLength > MAX_PDF) return json({ error: 'الملف أكبر من 25 ميجا' }, 400);
        const title = String(form.get('title') || file.name || 'درس').trim().slice(0, 200);
        const unit = String(form.get('unit') || '').trim().slice(0, 100);
        const count = Math.max(1, Math.ceil(buf.byteLength / CHUNK));
        const ins = await env.DB.prepare(
          'INSERT INTO pdfs (title, unit, r2_key, size, chunks) VALUES (?, ?, ?, ?, ?)'
        ).bind(title, unit, 'd1', buf.byteLength, count).run();
        let id = ins && ins.meta ? ins.meta.last_row_id : null;
        if (!id) {
          const last = await env.DB.prepare('SELECT id FROM pdfs ORDER BY id DESC LIMIT 1').first();
          id = last ? last.id : null;
        }
        if (!id) return json({ error: 'مقدرتش أحفظ الملف' }, 500);
        await env.DB.prepare('UPDATE pdfs SET r2_key = ? WHERE id = ?').bind('d1:' + id, id).run();
        for (let seq = 0; seq < count; seq++) {
          const slice = buf.subarray(seq * CHUNK, Math.min((seq + 1) * CHUNK, buf.byteLength));
          await env.DB.prepare('INSERT INTO pdf_chunks (pdf_id, seq, data) VALUES (?, ?, ?)')
            .bind(id, seq, slice).run();
        }
        return json({ ok: true, id });
      }

      if (method === 'POST' && action === 'student-rename') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        const name = String(body.name || '').trim().slice(0, 40);
        if (!code || !name) return json({ error: 'الاسم فاضي' }, 400);
        const row = await env.DB.prepare('SELECT code FROM students WHERE code = ?').bind(code).first();
        if (!row) return json({ error: 'الطالب ده مش موجود' }, 404);
        await env.DB.prepare('UPDATE students SET name = ? WHERE code = ?').bind(name, code).run();
        return json({ ok: true });
      }

      if (method === 'POST' && action === 'del') {
        const body = await readJson(request);
        const keyed = { vocab: 'id', verbs: 'id', grammar: 'id', quizzes: 'id', announcements: 'id', pdfs: 'id', students: 'code' };
        const table = String(body.table || '');
        const key = keyed[table];
        if (!key) return json({ error: 'جدول مش معروف' }, 400);
        const value = table === 'students' ? String(body.id || '') : Number(body.id);
        if (table === 'pdfs') {
          await env.DB.prepare('DELETE FROM pdf_chunks WHERE pdf_id = ?').bind(value).run();
        }
        await env.DB.prepare(`DELETE FROM ${table} WHERE ${key} = ?`).bind(value).run();
        return json({ ok: true });
      }

      return json({ error: 'not found', route }, 404);
    }

    return json({ error: 'not found', route }, 404);
  } catch (e) {
    return json({ error: 'حصلت مشكلة في السيرفر', detail: String((e && e.message) || e) }, 500);
  }
}
