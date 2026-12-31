/* ==========================================================================
   Mme Karima v2 — Unified Cloudflare Pages Function API (/api/*)
   Supports: Student Platform (site/), Teacher Dashboard (staff/), Owner Admin (owner/),
   plus GitHub Pages cross-origin clients via allowlisted CORS.
   ========================================================================== */

const CHUNK = 400 * 1024;               // 400 KB per D1 blob chunk (D1 row max 1 MB)
const MAX_PDF = 25 * 1024 * 1024;       // 25 MB max PDF
const MAX_VOICE = 10 * 1024 * 1024;     // 10 MB max voice note
const MAX_LOGIN_FAILS = 6;
const LOCK_MINUTES = 5;

const ALLOWED_ORIGINS = new Set([
  'https://mme-karima.pages.dev',
  'https://mme-karima-staff.pages.dev',
  'https://mme-karima-owner.pages.dev',
  'https://mme-karima-owner.devmido2020.workers.dev',
  'https://devmid0.github.io',
]);

function corsHeaders(request) {
  const origin = request ? (request.headers.get('origin') || '') : '';
  const allow = !origin
    ? '*'
    : (ALLOWED_ORIGINS.has(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || /^https:\/\/[a-z0-9-]+\.mme-karima(-staff|-owner)?\.pages\.dev$/.test(origin))
      ? origin
      : 'https://mme-karima.pages.dev';
  return {
    'access-control-allow-origin': allow,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type, Authorization, X-Device-Id',
    'access-control-max-age': '86400',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };
}

const json = (data, status = 200, request = null) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...corsHeaders(request),
    },
  });

async function readJson(request) {
  try { return (await request.json()) || {}; } catch { return {}; }
}

const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return toHex(buf);
}

async function hashPassword(password) {
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const salt = toHex(saltBytes);
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 60000, hash: 'SHA-256' },
    key, 256
  );
  return `pbkdf2$${salt}$${toHex(bits)}`;
}

async function verifyPassword(password, storedHash) {
  if (!password || !storedHash) return false;
  if (storedHash.startsWith('pbkdf2$')) {
    const [, salt, expected] = storedHash.split('$');
    if (!salt || !expected) return false;
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 60000, hash: 'SHA-256' },
      key, 256
    );
    return toHex(bits) === expected;
  }
  // Legacy plain SHA-256 compatibility
  return (await sha256(password)) === storedHash;
}

const dayString = (d = new Date()) => d.toISOString().slice(0, 10);
const normGrade = g => (['1', '2', '3', 'all'].includes(String(g)) ? String(g) : '3');
const targetGrades = g => (String(g) === 'all' ? ['1', '2', '3'] : [['1', '2', '3'].includes(String(g)) ? String(g) : '3']);
const normEmail = e => String(e || '').trim().toLowerCase().slice(0, 120);
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function getSetting(env, key) {
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? row.value : null;
}

async function setSetting(env, key, value) {
  await env.DB.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).bind(key, value).run();
}

function makeToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return toHex(b);
}

async function createSession(env, role, subjectId = '', deviceId = '') {
  const token = makeToken();
  await env.DB.prepare(
    'INSERT INTO sessions (token, role, subject_id, device_id) VALUES (?, ?, ?, ?)'
  ).bind(token, role, subjectId, deviceId).run();
  return token;
}

async function currentSession(env, request) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT token, role, subject_id, device_id FROM sessions WHERE token = ?'
  ).bind(token).first();
  if (!row) return null;
  return {
    token: row.token,
    role: row.role || 'teacher',
    subject_id: row.subject_id || '',
    device_id: row.device_id || '',
  };
}

function clientIp(request, scope) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'local';
  return `${scope}:${ip.split(',')[0].trim()}`;
}

async function checkRateLimit(env, key) {
  try {
    const row = await env.DB.prepare('SELECT fails, locked_until FROM login_attempts WHERE ip = ?').bind(key).first();
    if (row && row.locked_until && new Date(row.locked_until).getTime() > Date.now()) {
      return Math.ceil((new Date(row.locked_until).getTime() - Date.now()) / 60000);
    }
  } catch { /* table optional in older local runs */ }
  return 0;
}

async function recordLoginResult(env, key, ok) {
  try {
    if (ok) {
      await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(key).run();
      return;
    }
    const row = await env.DB.prepare('SELECT fails FROM login_attempts WHERE ip = ?').bind(key).first();
    const fails = (row ? Number(row.fails) : 0) + 1;
    const locked = fails >= MAX_LOGIN_FAILS ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() : '';
    await env.DB.prepare(
      'INSERT INTO login_attempts (ip, fails, locked_until) VALUES (?, ?, ?) ON CONFLICT(ip) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until'
    ).bind(key, fails, locked).run();
  } catch { /* ignore */ }
}

function parseJsonColumn(raw, fallback) {
  if (raw == null) return fallback;
  if (typeof raw !== 'string') return raw;
  try { return JSON.parse(raw); } catch { return fallback; }
}

/* ---------- content (public platform data, strictly isolated by grade when specified) ---------- */
async function buildContent(env, filterGrade = null) {
  const g = ['1', '2', '3'].includes(String(filterGrade)) ? String(filterGrade) : null;
  const qAll = (sqlNoWhere, sqlWithGrade) =>
    g ? env.DB.prepare(sqlWithGrade).bind(g).all() : env.DB.prepare(sqlNoWhere).all();

  const [settingsRows, vocab, verbs, grammar, quizzes, pdfs, voices, anns, dailies] = await Promise.all([
    env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('hero_tag','theme')").all(),
    qAll('SELECT id, theme, grade, pos, fr, ar, example, example_ar FROM vocab ORDER BY theme, id',
         'SELECT id, theme, grade, pos, fr, ar, example, example_ar FROM vocab WHERE grade = ? ORDER BY theme, id'),
    qAll('SELECT id, infinitive, ar, grp, grade, data FROM verbs ORDER BY id',
         'SELECT id, infinitive, ar, grp, grade, data FROM verbs WHERE grade = ? ORDER BY id'),
    qAll('SELECT id, ord, grade, title_ar, title_fr, body_ar, examples FROM grammar ORDER BY ord, id',
         'SELECT id, ord, grade, title_ar, title_fr, body_ar, examples FROM grammar WHERE grade = ? ORDER BY ord, id'),
    qAll('SELECT id, title, grade, questions FROM quizzes ORDER BY id',
         'SELECT id, title, grade, questions FROM quizzes WHERE grade = ? ORDER BY id'),
    qAll('SELECT id, title, unit, grade, kind, external_url, size, created_at FROM pdfs ORDER BY id DESC',
         'SELECT id, title, unit, grade, kind, external_url, size, created_at FROM pdfs WHERE grade = ? ORDER BY id DESC'),
    qAll('SELECT id, title, category, grade, duration, mime, size, created_at FROM voice_notes ORDER BY id DESC',
         'SELECT id, title, category, grade, duration, mime, size, created_at FROM voice_notes WHERE grade = ? ORDER BY id DESC'),
    qAll('SELECT id, text, grade, pinned, created_at FROM announcements ORDER BY pinned DESC, id DESC LIMIT 12',
         'SELECT id, text, grade, pinned, created_at FROM announcements WHERE grade = ? ORDER BY pinned DESC, id DESC LIMIT 12'),
    qAll('SELECT id, title, grade, next_date, tasks, words, COALESCE(voice_id, 0) AS voice_id, created_at FROM daily_lessons ORDER BY id DESC LIMIT 15',
         'SELECT id, title, grade, next_date, tasks, words, COALESCE(voice_id, 0) AS voice_id, created_at FROM daily_lessons WHERE grade = ? ORDER BY id DESC LIMIT 15'),
  ]);

  const settings = { hero_tag: '', theme: 'night' };
  for (const row of (settingsRows.results || [])) {
    if (row.key === 'hero_tag' || row.key === 'theme') settings[row.key] = row.value;
  }
  if (!settings.theme) settings.theme = 'night';

  const annList = (anns.results || []).map(a => ({
    id: a.id, text: a.text, grade: a.grade || 'all', pinned: !!a.pinned, created_at: a.created_at,
  }));

  return {
    settings,
    vocab: (vocab.results || []).map(v => ({
      id: v.id, theme: v.theme, grade: v.grade || 'all', pos: v.pos || '',
      fr: v.fr, ar: v.ar, example: v.example || '', example_ar: v.example_ar || '',
    })),
    verbs: (verbs.results || []).map(v => ({
      id: v.id, infinitive: v.infinitive, ar: v.ar, grp: v.grp || '', grade: v.grade || 'all',
      data: parseJsonColumn(v.data, {}),
    })),
    grammar: (grammar.results || []).map(g => ({
      id: g.id, ord: g.ord || 0, grade: g.grade || 'all', title_ar: g.title_ar,
      title_fr: g.title_fr || '', body_ar: g.body_ar, examples: parseJsonColumn(g.examples, []),
    })),
    quizzes: (quizzes.results || []).map(q => ({
      id: q.id, title: q.title, grade: q.grade || 'all', questions: parseJsonColumn(q.questions, []),
    })),
    pdfs: (pdfs.results || []).map(p => ({
      id: p.id, title: p.title, unit: p.unit || '', grade: p.grade || 'all',
      kind: p.kind || 'lesson', external_url: p.external_url || '',
      size: p.size || 0, created_at: p.created_at,
    })),
    voices: (voices.results || []).map(vc => ({
      id: vc.id, title: vc.title, category: vc.category || 'تلخيص',
      grade: vc.grade || 'all', duration: vc.duration || 0,
      mime: vc.mime || 'audio/webm', size: vc.size || 0, created_at: vc.created_at,
    })),
    announcements: annList,
    announcement: annList.length ? { text: annList[0].text, created_at: annList[0].created_at, grade: annList[0].grade } : null,
    daily_lessons: (dailies.results || []).map(d => ({
      id: d.id, title: d.title, grade: d.grade || 'all', next_date: d.next_date || '',
      tasks: d.tasks || '', words: parseJsonColumn(d.words, []), voice_id: Number(d.voice_id) || 0, created_at: d.created_at,
    })),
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

function parseBulkWords(raw) {
  return String(raw || '')
    .replace(/\r/g, '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const m = line.split(/\s*=\s*|\s*\|\s*|\t+|\s+-\s+|\s*:\s*/);
      if (m.length < 2) return null;
      const fr = m[0].trim().slice(0, 200);
      const ar = m.slice(1).join(' ').trim().slice(0, 200);
      return (fr && ar) ? { fr, ar } : null;
    })
    .filter(Boolean);
}

function examplePairs(raw) {
  return String(raw || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const m = line.split(/\s*=\s*|\s*\|\s*|\t+|\s+-\s+|\s*:\s*/);
      return m.length > 1 ? [m[0].trim(), m.slice(1).join(' ').trim()] : [line, ''];
    });
}

async function generateStudentCode(env) {
  for (let i = 0; i < 60; i++) {
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const taken = await env.DB.prepare('SELECT 1 AS x FROM students WHERE code = ?').bind(code).first();
    if (!taken) return code;
  }
  return String(Date.now()).slice(-6);
}

/* ---------- byte stream assembly (PDF + Voice) ---------- */
async function assembleChunks(env, table, idCol, idVal) {
  const parts = await env.DB.prepare(
    `SELECT data FROM ${table} WHERE ${idCol} = ? ORDER BY seq ASC`
  ).bind(idVal).all();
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
  return out;
}

/* ---------- handler ---------- */
export async function onRequest({ request, env, params }) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }

  const url = new URL(request.url);
  const segs = (params && params.path ? params.path : []).filter(Boolean);
  const route = segs.join('/');
  const method = request.method;

  try {
    /* ------- public content & media ------- */
    if (method === 'GET' && route === 'content') {
      const session = await currentSession(env, request);
      let filterGrade = url.searchParams.get('grade');
      if (session && session.role === 'student') {
        const stu = await env.DB.prepare('SELECT grade, banned FROM students WHERE code = ?').bind(session.subject_id).first();
        if (stu && stu.banned) return json({ error: 'تم حظر حسابك من الإدارة' }, 403, request);
        if (stu && ['1', '2', '3'].includes(stu.grade)) filterGrade = stu.grade;
      } else if (session && (session.role === 'teacher' || session.role === 'owner')) {
        filterGrade = url.searchParams.get('grade') || null;
      }
      return json(await buildContent(env, filterGrade), 200, request);
    }

    if (method === 'GET' && route === 'leaderboard') {
      const session = await currentSession(env, request);
      let grade = url.searchParams.get('grade');
      if (session && session.role === 'student') {
        const stu = await env.DB.prepare('SELECT grade FROM students WHERE code = ?').bind(session.subject_id).first();
        if (stu && ['1', '2', '3'].includes(stu.grade)) grade = stu.grade;
      }
      const rows = grade && ['1', '2', '3'].includes(grade)
        ? await env.DB.prepare(
            'SELECT name, grade, xp, streak FROM students WHERE COALESCE(banned, 0) = 0 AND grade = ? ORDER BY xp DESC, name ASC LIMIT 25'
          ).bind(grade).all()
        : await env.DB.prepare(
            'SELECT name, grade, xp, streak FROM students WHERE COALESCE(banned, 0) = 0 ORDER BY xp DESC, name ASC LIMIT 25'
          ).all();
      return json({ leaderboard: rows.results || [] }, 200, request);
    }

    if (method === 'GET' && route === 'pdf') {
      const id = Number(url.searchParams.get('id'));
      const row = await env.DB.prepare('SELECT id, title, external_url FROM pdfs WHERE id = ?').bind(id).first();
      if (!row) return json({ error: 'not found' }, 404, request);
      if (row.external_url) return Response.redirect(row.external_url, 302);
      const out = await assembleChunks(env, 'pdf_chunks', 'pdf_id', id);
      return new Response(out, {
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(row.title || 'cours')}.pdf`,
          'cache-control': 'private, max-age=600',
          ...corsHeaders(request),
        },
      });
    }

    if (method === 'GET' && route === 'voice') {
      const id = Number(url.searchParams.get('id'));
      const row = await env.DB.prepare('SELECT id, title, mime FROM voice_notes WHERE id = ?').bind(id).first();
      if (!row) return json({ error: 'not found' }, 404, request);
      const out = await assembleChunks(env, 'voice_chunks', 'voice_id', id);
      const total = out.byteLength;
      const mime = row.mime || 'audio/webm';
      if (!total) {
        return new Response(out, { status: 200, headers: { 'content-type': mime, 'content-length': '0', ...corsHeaders(request) } });
      }
      const range = request.headers.get('range');
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (m) {
          const start = m[1] ? Math.min(Number(m[1]), total - 1) : 0;
          const end = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
          const slice = out.subarray(start, end + 1);
          return new Response(slice, {
            status: 206,
            headers: {
              'content-type': mime,
              'accept-ranges': 'bytes',
              'content-range': `bytes ${start}-${end}/${total}`,
              'content-length': String(slice.byteLength),
              'cache-control': 'private, max-age=600',
              ...corsHeaders(request),
            },
          });
        }
      }
      return new Response(out, {
        headers: {
          'content-type': mime,
          'accept-ranges': 'bytes',
          'content-length': String(total),
          'cache-control': 'private, max-age=600',
          ...corsHeaders(request),
        },
      });
    }

    if (method === 'GET' && route === 'tts') {
      const q = String(url.searchParams.get('q') || url.searchParams.get('text') || '').trim().slice(0, 200);
      if (!q) return json({ error: 'missing text' }, 400, request);
      const sources = [
        `https://translate.google.com/translate_tts?ie=UTF-8&tl=fr&client=tw-ob&q=${encodeURIComponent(q)}`,
        `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(q)}&le=fr`,
      ];
      for (const src of sources) {
        try {
          const r = await fetch(src, {
            headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
          });
          const ct = r.headers.get('content-type') || '';
          if (r.ok && (ct.includes('audio') || ct.includes('mpeg') || ct.includes('octet-stream'))) {
            const buf = await r.arrayBuffer();
            if (buf.byteLength > 200) {
              return new Response(buf, {
                status: 200,
                headers: {
                  'content-type': 'audio/mpeg',
                  'cache-control': 'public, max-age=31536000, immutable',
                  ...corsHeaders(request),
                },
              });
            }
          }
        } catch { /* try next source */ }
      }
      return json({ error: 'tts unavailable' }, 502, request);
    }

    /* ------- student auth (no email verification, 1 mobile = 1 account) ------- */
    if (method === 'POST' && route === 'student/register') {
      const body = await readJson(request);
      const name = String(body.name || '').trim().slice(0, 50);
      const email = normEmail(body.email);
      const password = String(body.password || '');
      const grade = ['1', '2', '3'].includes(String(body.grade)) ? String(body.grade) : '';
      const deviceId = String(body.device_id || '').trim().slice(0, 80);

      if (name.length < 2) return json({ error: 'اكتب اسمك ثنائي على الأقل' }, 400, request);
      if (!validEmail(email)) return json({ error: 'اكتب بريد إلكتروني صحيح' }, 400, request);
      if (password.length < 4) return json({ error: 'كلمة السر قصيرة (4 حروف أو أرقام على الأقل)' }, 400, request);
      if (!grade) return json({ error: 'اختار الصف الدراسي (أولى أو تانية أو تالتة ثانوي)' }, 400, request);
      if (!deviceId || deviceId.length < 8) return json({ error: 'تعذّر التحقق من الجهاز — حدّث الصفحة وجرب تاني' }, 400, request);

      const emailTaken = await env.DB.prepare('SELECT code FROM students WHERE LOWER(email) = ?').bind(email).first();
      if (emailTaken) return json({ error: 'الإيميل ده مسجل بالفعل — ادخل من "تسجيل الدخول"' }, 409, request);

      const deviceTaken = await env.DB.prepare(
        'SELECT name, banned FROM students WHERE device_id = ?'
      ).bind(deviceId).first();
      if (deviceTaken) {
        if (deviceTaken.banned) return json({ error: 'الجهاز ده محظور من المنصة' }, 403, request);
        return json({ error: `الموبايل ده مربوط بالفعل بحساب (${deviceTaken.name}). مسموح بحساب واحد بس لكل موبايل.` }, 403, request);
      }

      const code = await generateStudentCode(env);
      const passHash = await hashPassword(password);
      await env.DB.prepare(
        'INSERT INTO students (code, name, email, pass_hash, grade, device_id, banned, xp, streak, last_active) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?)'
      ).bind(code, name, email, passHash, grade, deviceId, dayString()).run();

      const token = await createSession(env, 'student', code, deviceId);
      return json({ token, student: { code, name, email, grade, xp: 0, streak: 0 } }, 200, request);
    }

    if (method === 'POST' && route === 'student/login') {
      const rlKey = clientIp(request, 'stu');
      const waitMin = await checkRateLimit(env, rlKey);
      if (waitMin) return json({ error: `محاولات كتير غلط — استنى ${waitMin} دقيقة` }, 429, request);

      const body = await readJson(request);
      const email = normEmail(body.email);
      const password = String(body.password || '');
      const deviceId = String(body.device_id || '').trim().slice(0, 80);

      if (!email || !password) return json({ error: 'اكتب الإيميل وكلمة السر' }, 400, request);
      if (!deviceId || deviceId.length < 8) return json({ error: 'تعذّر التحقق من الجهاز' }, 400, request);

      const stu = await env.DB.prepare(
        'SELECT code, name, email, pass_hash, grade, device_id, banned, ban_reason, xp, streak FROM students WHERE LOWER(email) = ?'
      ).bind(email).first();

      if (!stu || !(await verifyPassword(password, stu.pass_hash))) {
        await recordLoginResult(env, rlKey, false);
        return json({ error: 'الإيميل أو كلمة السر غلط' }, 401, request);
      }
      await recordLoginResult(env, rlKey, true);

      if (stu.banned) {
        return json({ error: 'تم حظر حسابك من الإدارة' + (stu.ban_reason ? `: ${stu.ban_reason}` : '') }, 403, request);
      }

      if (stu.device_id && stu.device_id !== deviceId) {
        return json({ error: 'الحساب ده مربوط بموبايل تاني. لو غيرت موبايلك تواصل مع الإدارة لفك الربط.' }, 403, request);
      }

      if (!stu.device_id) {
        const other = await env.DB.prepare('SELECT code FROM students WHERE device_id = ? AND code <> ?').bind(deviceId, stu.code).first();
        if (other) return json({ error: 'الموبايل ده مربوط بحساب تاني بالفعل.' }, 403, request);
        await env.DB.prepare('UPDATE students SET device_id = ? WHERE code = ?').bind(deviceId, stu.code).run();
      }

      const token = await createSession(env, 'student', stu.code, deviceId);
      return json({
        token,
        student: {
          code: stu.code, name: stu.name, email: stu.email, grade: stu.grade || '3',
          xp: Number(stu.xp) || 0, streak: Number(stu.streak) || 0,
        },
      }, 200, request);
    }

    if (method === 'GET' && route === 'student/me') {
      const session = await currentSession(env, request);
      if (!session || session.role !== 'student') return json({ error: 'سجل دخول الأول' }, 401, request);
      const stu = await env.DB.prepare(
        'SELECT code, name, email, grade, device_id, banned, ban_reason, xp, streak FROM students WHERE code = ?'
      ).bind(session.subject_id).first();
      if (!stu) return json({ error: 'الحساب مش موجود' }, 404, request);
      if (stu.banned) return json({ error: 'تم حظر حسابك' + (stu.ban_reason ? `: ${stu.ban_reason}` : '') }, 403, request);
      const reqDev = request.headers.get('x-device-id') || '';
      if (stu.device_id && reqDev && stu.device_id !== reqDev) {
        return json({ error: 'تم فتح الحساب من جهاز غير مصرح' }, 403, request);
      }
      return json({
        student: {
          code: stu.code, name: stu.name, email: stu.email || '',
          grade: stu.grade || '3', xp: Number(stu.xp) || 0, streak: Number(stu.streak) || 0,
        },
      }, 200, request);
    }

    /* Legacy quick-name endpoint kept for smoke-test compatibility */
    if (method === 'POST' && route === 'students') {
      const body = await readJson(request);
      const name = String(body.name || '').trim().slice(0, 40);
      if (!name) return json({ error: 'اكتب اسمك الأول' }, 400, request);
      const code = await generateStudentCode(env);
      const grade = ['1', '2', '3'].includes(String(body.grade)) ? String(body.grade) : '3';
      await env.DB.prepare(
        'INSERT INTO students (code, name, grade, xp, streak, last_active) VALUES (?, ?, ?, 0, 0, ?)'
      ).bind(code, name, grade, dayString()).run();
      return json({ code, name, grade, xp: 0, streak: 0 }, 200, request);
    }

    if (method === 'POST' && route === 'xp') {
      const body = await readJson(request);
      const session = await currentSession(env, request);
      const code = session && session.role === 'student' ? session.subject_id : String(body.code || '').trim();
      const amount = Math.max(0, Math.min(1000, Math.floor(Number(body.amount) || 0)));
      const row = await env.DB.prepare(
        'SELECT code, xp, streak, last_active, banned, device_id FROM students WHERE code = ?'
      ).bind(code).first();
      if (!row) return json({ error: 'الكود ده مش موجود' }, 404, request);
      if (row.banned) return json({ error: 'الحساب محظور' }, 403, request);
      const reqDev = request.headers.get('x-device-id') || String(body.device_id || '');
      if (row.device_id && reqDev && row.device_id !== reqDev) {
        return json({ error: 'جهاز غير مصرح لهذا الحساب' }, 403, request);
      }

      let xp = Number(row.xp) || 0;
      let streak = Number(row.streak) || 0;
      let last = row.last_active || null;
      const today = dayString();
      const yesterday = dayString(new Date(Date.now() - 86400000));

      if (amount > 0) {
        xp += amount;
        if (last === today) { if (!streak) streak = 1; }
        else if (last === yesterday) { streak += 1; }
        else { streak = 1; }
        last = today;
      }
      await env.DB.prepare(
        'UPDATE students SET xp = ?, streak = ?, last_active = ? WHERE code = ?'
      ).bind(xp, streak, last, code).run();
      return json({ xp, streak }, 200, request);
    }

    /* ------- teacher (Mme Karima) & owner shared content endpoints ------- */
    if (route.startsWith('teacher/')) {
      const action = route.slice('teacher/'.length);

      if (action === 'login' && method === 'POST') {
        const rlKey = clientIp(request, 'tch');
        const waitMin = await checkRateLimit(env, rlKey);
        if (waitMin) return json({ error: `محاولات كتير غلط — استني ${waitMin} دقيقة` }, 429, request);

        const body = await readJson(request);
        const password = String(body.password || '');
        const hash = await getSetting(env, 'teacher_pass_hash');
        if (!hash) return json({ error: 'مفيش كلمة سر متظبطة على السيرفر — ظبطي teacher_pass_hash الأول' }, 500, request);
        if (!(await verifyPassword(password, hash))) {
          await recordLoginResult(env, rlKey, false);
          return json({ error: 'كلمة السر غلط' }, 401, request);
        }
        await recordLoginResult(env, rlKey, true);
        const token = await createSession(env, 'teacher', 'teacher', '');
        return json({ token, role: 'teacher' }, 200, request);
      }

      const session = await currentSession(env, request);
      if (!session || (session.role !== 'teacher' && session.role !== 'owner')) {
        return json({ error: 'سجّل دخول الأول' }, 401, request);
      }

      if (method === 'GET' && action === 'overview') {
        const students = await env.DB.prepare(
          'SELECT code, name, email, grade, xp, streak, banned, last_active, created_at FROM students ORDER BY xp DESC, name ASC'
        ).all();
        const counts = await env.DB.prepare(
          `SELECT (SELECT COUNT(*) FROM vocab) AS vocab,
                  (SELECT COUNT(*) FROM verbs) AS verbs,
                  (SELECT COUNT(*) FROM quizzes) AS quizzes,
                  (SELECT COUNT(*) FROM pdfs) AS pdfs,
                  (SELECT COUNT(*) FROM voice_notes) AS voices,
                  (SELECT COUNT(*) FROM grammar) AS grammar`
        ).first();
        return json({
          students: (students.results || []).map(s => ({
            code: s.code, name: s.name, email: s.email || '', grade: s.grade || '3',
            xp: s.xp || 0, streak: s.streak || 0, banned: !!s.banned,
            last_active: s.last_active || null, created_at: s.created_at || null,
          })),
          counts: {
            vocab: counts ? counts.vocab : 0,
            verbs: counts ? counts.verbs : 0,
            quizzes: counts ? counts.quizzes : 0,
            pdfs: counts ? counts.pdfs : 0,
            voices: counts ? counts.voices : 0,
            grammar: counts ? counts.grammar : 0,
          },
        }, 200, request);
      }

      if (method === 'POST' && action === 'settings') {
        const body = await readJson(request);
        const hero = String(body.hero_tag || '').trim().slice(0, 200);
        const theme = String(body.theme || 'night').trim();
        const allowed = ['night', 'emerald', 'rose', 'ocean'];
        await setSetting(env, 'hero_tag', hero);
        await setSetting(env, 'theme', allowed.includes(theme) ? theme : 'night');
        return json({ ok: true, settings: { hero_tag: hero, theme: allowed.includes(theme) ? theme : 'night' } }, 200, request);
      }

      if (method === 'POST' && action === 'password') {
        const body = await readJson(request);
        const current = String(body.current || '');
        const next = String(body.next || '');
        const hash = await getSetting(env, 'teacher_pass_hash');
        if (!hash || !(await verifyPassword(current, hash))) return json({ error: 'كلمة السر الحالية غلط' }, 401, request);
        if (next.length < 4) return json({ error: 'كلمة السر الجديدة قصيرة (4 حروف على الأقل)' }, 400, request);
        await setSetting(env, 'teacher_pass_hash', await hashPassword(next));
        await env.DB.prepare("DELETE FROM sessions WHERE role = 'teacher' AND token <> ?").bind(session.token).run();
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'announce') {
        const body = await readJson(request);
        const text = String(body.text || '').trim().slice(0, 2000);
        const pinned = body.pinned ? 1 : 0;
        if (!text) return json({ error: 'اكتبي الإعلان' }, 400, request);
        for (const g of targetGrades(body.grade)) {
          await env.DB.prepare('INSERT INTO announcements (text, grade, pinned) VALUES (?, ?, ?)').bind(text, g, pinned).run();
        }
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'daily') {
        const body = await readJson(request);
        const title = String(body.title || '').trim().slice(0, 200);
        const nextDate = String(body.next_date || '').trim().slice(0, 80);
        const tasks = String(body.tasks || '').trim().slice(0, 3000);
        const voiceId = Math.max(0, Math.floor(Number(body.voice_id) || 0));
        const addToVocab = !!body.add_to_vocab;
        const vocabTheme = String(body.vocab_theme || title || 'كلمات الحصة').trim().slice(0, 80);
        let words = [];
        if (Array.isArray(body.words)) {
          words = body.words.map(w => ({
            fr: String(w.fr || '').trim().slice(0, 150),
            ar: String(w.ar || '').trim().slice(0, 150),
          })).filter(w => w.fr);
        } else if (typeof body.words === 'string') {
          words = examplePairs(body.words).map(([fr, ar]) => ({ fr: fr.slice(0, 150), ar: ar.slice(0, 150) })).filter(w => w.fr);
        }
        if (!title || (!tasks && !words.length && !voiceId)) {
          return json({ error: 'اكتبي عنوان الحصة والمهام أو الكلمات المطلوب حفظها' }, 400, request);
        }
        let lastId = null;
        let addedVocab = 0;
        for (const g of targetGrades(body.grade)) {
          const ins = await env.DB.prepare(
            'INSERT INTO daily_lessons (title, grade, next_date, tasks, words, voice_id) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(title, g, nextDate, tasks, JSON.stringify(words), voiceId).run();
          if (ins && ins.meta && ins.meta.last_row_id) lastId = ins.meta.last_row_id;
          if (addToVocab && words.length) {
            for (const w of words.slice(0, 150)) {
              if (!w.ar) continue;
              const exists = await env.DB.prepare('SELECT 1 AS x FROM vocab WHERE grade = ? AND LOWER(fr) = LOWER(?)').bind(g, w.fr).first();
              if (!exists) {
                await env.DB.prepare(
                  'INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar) VALUES (?, ?, ?, ?, ?, ?, ?)'
                ).bind(vocabTheme, g, '', w.fr, w.ar, '', '').run();
                addedVocab++;
              }
            }
          }
        }
        return json({ ok: true, id: lastId, added_vocab: addedVocab }, 200, request);
      }

      if (method === 'POST' && action === 'vocab-bulk') {
        const body = await readJson(request);
        const theme = String(body.theme || '').trim().slice(0, 80) || 'عام';
        const items = Array.isArray(body.words) ? body.words : parseBulkWords(body.text);
        if (!items.length) {
          return json({ error: 'مفيش كلمات مفهومة — اكتبي كل كلمة في سطر بالشكل: الكلمة = المعنى' }, 400, request);
        }
        let added = 0;
        let skipped = 0;
        for (const g of targetGrades(body.grade)) {
          for (const item of items.slice(0, 300)) {
            const fr = String(item.fr || '').trim().slice(0, 200);
            const ar = String(item.ar || '').trim().slice(0, 200);
            if (!fr || !ar) { skipped++; continue; }
            const exists = await env.DB.prepare('SELECT 1 AS x FROM vocab WHERE grade = ? AND LOWER(fr) = LOWER(?)').bind(g, fr).first();
            if (exists) { skipped++; continue; }
            await env.DB.prepare(
              'INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar) VALUES (?, ?, ?, ?, ?, ?, ?)'
            ).bind(theme, g, String(item.pos || '').slice(0, 30), fr, ar, '', '').run();
            added++;
          }
        }
        return json({ ok: true, added, skipped }, 200, request);
      }

      if (method === 'POST' && action === 'vocab') {
        const body = await readJson(request);
        const theme = String(body.theme || '').trim().slice(0, 80) || 'عام';
        const pos = String(body.pos || '').trim().slice(0, 30);
        const fr = String(body.fr || '').trim().slice(0, 200);
        const ar = String(body.ar || '').trim().slice(0, 200);
        if (!fr || !ar) return json({ error: 'اكتبي الكلمة والمعنى' }, 400, request);
        for (const g of targetGrades(body.grade)) {
          await env.DB.prepare(
            'INSERT INTO vocab (theme, grade, pos, fr, ar, example, example_ar) VALUES (?, ?, ?, ?, ?, ?, ?)'
          ).bind(theme, g, pos, fr, ar, String(body.example || '').trim().slice(0, 300), String(body.example_ar || '').trim().slice(0, 300)).run();
        }
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'verb') {
        const body = await readJson(request);
        const infinitive = String(body.infinitive || '').trim().slice(0, 100);
        const ar = String(body.ar || '').trim().slice(0, 200);
        const grp = String(body.grp || '').trim().slice(0, 20);
        const data = verbData(body.present, body.passe, body.futur);
        if (!infinitive || !ar || !data.present) return json({ error: 'كمّلي المصدر والمعنى والمضارع' }, 400, request);
        let inserted = 0;
        for (const g of targetGrades(body.grade)) {
          try {
            await env.DB.prepare(
              'INSERT INTO verbs (infinitive, ar, grp, grade, data) VALUES (?, ?, ?, ?, ?)'
            ).bind(infinitive, ar, grp, g, JSON.stringify(data)).run();
            inserted++;
          } catch { /* ignore if already exists in this grade */ }
        }
        if (!inserted) return json({ error: 'الفعل ده موجود بالفعل في الصف ده' }, 400, request);
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'grammar') {
        const body = await readJson(request);
        const titleAr = String(body.title_ar || '').trim().slice(0, 200);
        const titleFr = String(body.title_fr || '').trim().slice(0, 200);
        const bodyAr = String(body.body_ar || '').trim().slice(0, 4000);
        if (!titleAr || !bodyAr) return json({ error: 'كمّلي العنوان والشرح' }, 400, request);
        const max = await env.DB.prepare('SELECT COALESCE(MAX(ord), 0) AS m FROM grammar').first();
        let ord = (max ? max.m : 0) + 1;
        for (const g of targetGrades(body.grade)) {
          await env.DB.prepare(
            'INSERT INTO grammar (ord, grade, title_ar, title_fr, body_ar, examples) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(ord, g, titleAr, titleFr, bodyAr, JSON.stringify(examplePairs(body.examples))).run();
        }
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'quiz') {
        const body = await readJson(request);
        const title = String(body.title || '').trim().slice(0, 200);
        const questions = Array.isArray(body.questions) ? body.questions : [];
        if (!title || !questions.length) return json({ error: 'محتاجة عنوان وسؤال واحد على الأقل' }, 400, request);
        const clean = questions.map(q => ({
          q: String(q.q || '').slice(0, 500),
          choices: (Array.isArray(q.choices) ? q.choices : []).map(c => String(c).slice(0, 200)).filter(Boolean),
          answer: Math.max(0, Math.min(3, Number(q.answer) || 0)),
          explain: String(q.explain || '').slice(0, 500),
        })).filter(q => q.q && q.choices.length >= 2);
        if (!clean.length) return json({ error: 'السؤال محتاج اختيارين على الأقل' }, 400, request);
        for (const g of targetGrades(body.grade)) {
          await env.DB.prepare('INSERT INTO quizzes (title, grade, questions) VALUES (?, ?, ?)')
            .bind(title, g, JSON.stringify(clean)).run();
        }
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'pdf') {
        const form = await request.formData();
        const file = form.get('file');
        const extUrl = String(form.get('external_url') || '').trim().slice(0, 500);
        const rawGrade = form.get('grade');
        const grade = ['1', '2', '3'].includes(String(rawGrade)) ? String(rawGrade) : '3';
        const kind = form.get('kind') === 'book' ? 'book' : 'lesson';
        const unit = String(form.get('unit') || '').trim().slice(0, 100);

        if (extUrl && /^https?:\/\//i.test(extUrl)) {
          const title = String(form.get('title') || 'كتاب').trim().slice(0, 200);
          let lastId = null;
          for (const g of targetGrades(rawGrade)) {
            const ins = await env.DB.prepare(
              'INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks) VALUES (?, ?, ?, ?, ?, ?, 0, 0)'
            ).bind(title, unit, g, kind, extUrl, 'ext').run();
            if (ins && ins.meta && ins.meta.last_row_id) lastId = ins.meta.last_row_id;
          }
          return json({ ok: true, id: lastId }, 200, request);
        }

        if (!file || typeof file === 'string') return json({ error: 'اختاري ملف PDF أو حطي رابط الكتاب' }, 400, request);
        const buf = new Uint8Array(await file.arrayBuffer());
        if (!buf.byteLength) return json({ error: 'الملف فاضي' }, 400, request);
        if (buf.byteLength > MAX_PDF) return json({ error: 'الملف أكبر من 25 ميجا' }, 400, request);
        const title = String(form.get('title') || file.name || 'درس').trim().slice(0, 200);
        const count = Math.max(1, Math.ceil(buf.byteLength / CHUNK));
        const ins = await env.DB.prepare(
          'INSERT INTO pdfs (title, unit, grade, kind, external_url, r2_key, size, chunks) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(title, unit, grade, kind, '', 'd1', buf.byteLength, count).run();
        let id = ins && ins.meta ? ins.meta.last_row_id : null;
        if (!id) {
          const last = await env.DB.prepare('SELECT id FROM pdfs ORDER BY id DESC LIMIT 1').first();
          id = last ? last.id : null;
        }
        if (!id) return json({ error: 'مقدرتش أحفظ الملف' }, 500, request);
        await env.DB.prepare('UPDATE pdfs SET r2_key = ? WHERE id = ?').bind('d1:' + id, id).run();
        for (let seq = 0; seq < count; seq++) {
          const slice = buf.subarray(seq * CHUNK, Math.min((seq + 1) * CHUNK, buf.byteLength));
          await env.DB.prepare('INSERT INTO pdf_chunks (pdf_id, seq, data) VALUES (?, ?, ?)')
            .bind(id, seq, slice).run();
        }
        return json({ ok: true, id }, 200, request);
      }

      if (method === 'POST' && action === 'voice') {
        const form = await request.formData();
        const file = form.get('audio');
        if (!file || typeof file === 'string') return json({ error: 'سجلي الصوت أو اختاري ملف صوتي' }, 400, request);
        const buf = new Uint8Array(await file.arrayBuffer());
        if (!buf.byteLength) return json({ error: 'التسجيل فاضي' }, 400, request);
        if (buf.byteLength > MAX_VOICE) return json({ error: 'التسجيل أكبر من 10 ميجا' }, 400, request);
        const title = String(form.get('title') || 'تسجيل صوتي').trim().slice(0, 200);
        const category = String(form.get('category') || 'تلخيص').trim().slice(0, 60);
        const rawG = form.get('grade');
        const grade = ['1', '2', '3'].includes(String(rawG)) ? String(rawG) : '3';
        const duration = Math.max(0, Math.floor(Number(form.get('duration')) || 0));
        const mime = String(file.type || form.get('mime') || 'audio/webm').slice(0, 80);
        const count = Math.max(1, Math.ceil(buf.byteLength / CHUNK));

        const ins = await env.DB.prepare(
          'INSERT INTO voice_notes (title, category, grade, duration, mime, size, chunks) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).bind(title, category, grade, duration, mime, buf.byteLength, count).run();
        let id = ins && ins.meta ? ins.meta.last_row_id : null;
        if (!id) {
          const last = await env.DB.prepare('SELECT id FROM voice_notes ORDER BY id DESC LIMIT 1').first();
          id = last ? last.id : null;
        }
        if (!id) return json({ error: 'مقدرتش أحفظ التسجيل' }, 500, request);
        for (let seq = 0; seq < count; seq++) {
          const slice = buf.subarray(seq * CHUNK, Math.min((seq + 1) * CHUNK, buf.byteLength));
          await env.DB.prepare('INSERT INTO voice_chunks (voice_id, seq, data) VALUES (?, ?, ?)')
            .bind(id, seq, slice).run();
        }
        return json({ ok: true, id }, 200, request);
      }

      if (method === 'POST' && action === 'student-rename') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        const name = String(body.name || '').trim().slice(0, 50);
        if (!code || !name) return json({ error: 'الاسم فاضي' }, 400, request);
        const row = await env.DB.prepare('SELECT code FROM students WHERE code = ?').bind(code).first();
        if (!row) return json({ error: 'الطالب ده مش موجود' }, 404, request);
        await env.DB.prepare('UPDATE students SET name = ? WHERE code = ?').bind(name, code).run();
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'del') {
        const body = await readJson(request);
        const keyed = {
          vocab: 'id', verbs: 'id', grammar: 'id', quizzes: 'id',
          announcements: 'id', pdfs: 'id', voice_notes: 'id', daily_lessons: 'id', students: 'code',
        };
        const table = String(body.table || '');
        const key = keyed[table];
        if (!key) return json({ error: 'جدول مش معروف' }, 400, request);
        const value = table === 'students' ? String(body.id || '') : Number(body.id);
        if (table === 'pdfs') await env.DB.prepare('DELETE FROM pdf_chunks WHERE pdf_id = ?').bind(value).run();
        if (table === 'voice_notes') await env.DB.prepare('DELETE FROM voice_chunks WHERE voice_id = ?').bind(value).run();
        if (table === 'students') await env.DB.prepare("DELETE FROM sessions WHERE role = 'student' AND subject_id = ?").bind(value).run();
        await env.DB.prepare(`DELETE FROM ${table} WHERE ${key} = ?`).bind(value).run();
        return json({ ok: true }, 200, request);
      }

      return json({ error: 'not found', route }, 404, request);
    }

    /* ------- owner (project admin full control) ------- */
    if (route.startsWith('owner/')) {
      const action = route.slice('owner/'.length);

      if (action === 'login' && method === 'POST') {
        const rlKey = clientIp(request, 'own');
        const waitMin = await checkRateLimit(env, rlKey);
        if (waitMin) return json({ error: `محاولات كتير غلط — استنى ${waitMin} دقيقة` }, 429, request);

        const body = await readJson(request);
        const password = String(body.password || '');
        const hash = await getSetting(env, 'owner_pass_hash');
        if (!hash) return json({ error: 'كلمة سر الأونر مش متعينة — شغّل set-password.mjs --owner' }, 500, request);
        if (!(await verifyPassword(password, hash))) {
          await recordLoginResult(env, rlKey, false);
          return json({ error: 'كلمة سر الإدارة غلط' }, 401, request);
        }
        await recordLoginResult(env, rlKey, true);
        const token = await createSession(env, 'owner', 'owner', '');
        return json({ token, role: 'owner' }, 200, request);
      }

      const session = await currentSession(env, request);
      if (!session) return json({ error: 'سجّل دخول الأول' }, 401, request);
      if (session.role !== 'owner') return json({ error: 'غير مصرح — الصلاحية لصاحب المشروع فقط' }, 403, request);

      if (method === 'GET' && action === 'dashboard') {
        const students = await env.DB.prepare(
          'SELECT code, name, email, grade, device_id, banned, ban_reason, xp, streak, last_active, created_at FROM students ORDER BY created_at DESC, xp DESC'
        ).all();
        const counts = await env.DB.prepare(
          `SELECT (SELECT COUNT(*) FROM vocab) AS vocab,
                  (SELECT COUNT(*) FROM verbs) AS verbs,
                  (SELECT COUNT(*) FROM grammar) AS grammar,
                  (SELECT COUNT(*) FROM quizzes) AS quizzes,
                  (SELECT COUNT(*) FROM pdfs) AS pdfs,
                  (SELECT COUNT(*) FROM voice_notes) AS voices,
                  (SELECT COUNT(*) FROM announcements) AS announcements`
        ).first();
        const list = (students.results || []).map(s => ({
          code: s.code, name: s.name, email: s.email || '', grade: s.grade || '3',
          device_bound: !!s.device_id, banned: !!s.banned, ban_reason: s.ban_reason || '',
          xp: Number(s.xp) || 0, streak: Number(s.streak) || 0,
          last_active: s.last_active || null, created_at: s.created_at || null,
        }));
        const today = dayString();
        const stats = {
          total_students: list.length,
          active_today: list.filter(s => s.last_active === today).length,
          banned_students: list.filter(s => s.banned).length,
          grade1: list.filter(s => s.grade === '1').length,
          grade2: list.filter(s => s.grade === '2').length,
          grade3: list.filter(s => s.grade === '3').length,
          total_xp: list.reduce((a, b) => a + b.xp, 0),
        };
        return json({ students: list, stats, counts: counts || {} }, 200, request);
      }

      if (method === 'POST' && action === 'student-create') {
        const body = await readJson(request);
        const name = String(body.name || '').trim().slice(0, 50);
        const email = normEmail(body.email);
        const password = String(body.password || '');
        const grade = ['1', '2', '3'].includes(String(body.grade)) ? String(body.grade) : '3';
        const xp = Math.max(0, Math.floor(Number(body.xp) || 0));
        if (name.length < 2) return json({ error: 'اكتب اسم الطالب' }, 400, request);
        if (email && !validEmail(email)) return json({ error: 'الإيميل مش مظبوط' }, 400, request);
        if (email) {
          const taken = await env.DB.prepare('SELECT code FROM students WHERE LOWER(email) = ?').bind(email).first();
          if (taken) return json({ error: 'الإيميل ده مستخدم لطالب تاني' }, 409, request);
        }
        if (password && password.length < 4) return json({ error: 'كلمة السر 4 حروف على الأقل' }, 400, request);
        const code = await generateStudentCode(env);
        const passHash = password ? await hashPassword(password) : '';
        await env.DB.prepare(
          'INSERT INTO students (code, name, email, pass_hash, grade, xp, streak, banned, last_active) VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)'
        ).bind(code, name, email, passHash, grade, xp, dayString()).run();
        return json({ ok: true, code }, 200, request);
      }

      if (method === 'POST' && action === 'student-update') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        const cur = await env.DB.prepare('SELECT code, email FROM students WHERE code = ?').bind(code).first();
        if (!cur) return json({ error: 'الطالب ده مش موجود' }, 404, request);

        const name = String(body.name || '').trim().slice(0, 50);
        const email = normEmail(body.email);
        const grade = ['1', '2', '3'].includes(String(body.grade)) ? String(body.grade) : '3';
        const xp = Math.max(0, Math.floor(Number(body.xp) || 0));
        const newPass = String(body.password || '');

        if (name.length < 2) return json({ error: 'الاسم قصير' }, 400, request);
        if (email && !validEmail(email)) return json({ error: 'الإيميل مش مظبوط' }, 400, request);
        if (email) {
          const dup = await env.DB.prepare('SELECT code FROM students WHERE LOWER(email) = ? AND code <> ?').bind(email, code).first();
          if (dup) return json({ error: 'الإيميل مستخدم لحساب طالب تاني' }, 409, request);
        }
        if (newPass && newPass.length < 4) return json({ error: 'الباسورد الجديد 4 حروف على الأقل' }, 400, request);

        if (newPass) {
          const passHash = await hashPassword(newPass);
          await env.DB.prepare(
            'UPDATE students SET name = ?, email = ?, pass_hash = ?, grade = ?, xp = ? WHERE code = ?'
          ).bind(name, email, passHash, grade, xp, code).run();
        } else {
          await env.DB.prepare(
            'UPDATE students SET name = ?, email = ?, grade = ?, xp = ? WHERE code = ?'
          ).bind(name, email, grade, xp, code).run();
        }
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'student-ban') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        const banned = body.banned ? 1 : 0;
        const reason = String(body.reason || '').trim().slice(0, 200);
        const row = await env.DB.prepare('SELECT code FROM students WHERE code = ?').bind(code).first();
        if (!row) return json({ error: 'الطالب مش موجود' }, 404, request);
        await env.DB.prepare('UPDATE students SET banned = ?, ban_reason = ? WHERE code = ?').bind(banned, banned ? reason : '', code).run();
        if (banned) {
          await env.DB.prepare("DELETE FROM sessions WHERE role = 'student' AND subject_id = ?").bind(code).run();
        }
        return json({ ok: true, banned: !!banned }, 200, request);
      }

      if (method === 'POST' && action === 'student-reset-device') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        const row = await env.DB.prepare('SELECT code FROM students WHERE code = ?').bind(code).first();
        if (!row) return json({ error: 'الطالب مش موجود' }, 404, request);
        await env.DB.prepare("UPDATE students SET device_id = '' WHERE code = ?").bind(code).run();
        await env.DB.prepare("DELETE FROM sessions WHERE role = 'student' AND subject_id = ?").bind(code).run();
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'student-delete') {
        const body = await readJson(request);
        const code = String(body.code || '').trim();
        await env.DB.prepare("DELETE FROM sessions WHERE role = 'student' AND subject_id = ?").bind(code).run();
        await env.DB.prepare('DELETE FROM students WHERE code = ?').bind(code).run();
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'teacher-password') {
        const body = await readJson(request);
        const next = String(body.next || '');
        if (next.length < 4) return json({ error: 'كلمة السر 4 حروف على الأقل' }, 400, request);
        await setSetting(env, 'teacher_pass_hash', await hashPassword(next));
        await env.DB.prepare("DELETE FROM sessions WHERE role = 'teacher'").run();
        return json({ ok: true }, 200, request);
      }

      if (method === 'POST' && action === 'password') {
        const body = await readJson(request);
        const current = String(body.current || '');
        const next = String(body.next || '');
        const hash = await getSetting(env, 'owner_pass_hash');
        if (!hash || !(await verifyPassword(current, hash))) return json({ error: 'كلمة السر الحالية غلط' }, 401, request);
        if (next.length < 6) return json({ error: 'كلمة سر الأونر 6 حروف على الأقل' }, 400, request);
        await setSetting(env, 'owner_pass_hash', await hashPassword(next));
        await env.DB.prepare("DELETE FROM sessions WHERE role = 'owner' AND token <> ?").bind(session.token).run();
        return json({ ok: true }, 200, request);
      }

      return json({ error: 'not found', route }, 404, request);
    }

    return json({ error: 'not found', route }, 404, request);
  } catch (e) {
    return json({ error: 'حصلت مشكلة في السيرفر', detail: String((e && e.message) || e) }, 500, request);
  }
}
