/* ===== Mme Karima v2 — core, auth, offline engine, router ===== */
const API_BASE = window.MME_API_BASE || (location.hostname.endsWith('github.io') ? 'https://mme-karima.pages.dev' : '');

function getDeviceId() {
  let id = localStorage.getItem('mme_device_id');
  if (!id || id.length < 12) {
    id = (crypto.randomUUID ? crypto.randomUUID() : ('dev-' + Math.random().toString(36).slice(2) + Date.now().toString(36)));
    localStorage.setItem('mme_device_id', id);
  }
  return id;
}

const S = {
  content: null,
  student: JSON.parse(localStorage.getItem('mme_student') || 'null'),
  studentToken: localStorage.getItem('mme_student_token') || null,
  teacherToken: localStorage.getItem('mme_teacher') || sessionStorage.getItem('mme_teacher') || null,
  ownerToken: localStorage.getItem('mme_owner') || sessionStorage.getItem('mme_owner') || null,
  gradeFilter: localStorage.getItem('mme_grade_filter') || 'mine',
  voices: [],
  deferredPrompt: null,
  urlGrade: '',
};

function setStaffToken(t) {
  S.teacherToken = t || null;
  if (t) { localStorage.setItem('mme_teacher', t); sessionStorage.setItem('mme_teacher', t); }
  else { localStorage.removeItem('mme_teacher'); sessionStorage.removeItem('mme_teacher'); localStorage.removeItem('mme_teacher_ov_cache'); }
}
function setOwnerToken(t) {
  S.ownerToken = t || null;
  if (t) { localStorage.setItem('mme_owner', t); sessionStorage.setItem('mme_owner', t); }
  else { localStorage.removeItem('mme_owner'); sessionStorage.removeItem('mme_owner'); localStorage.removeItem('mme_owner_dash_cache'); }
}

const $ = (sel, el = document) => el.querySelector(sel);
const app = () => $('#app');
const apiUrl = path => `${API_BASE}/api/${path}`;

async function api(path, opts = {}) {
  const headers = { ...(opts.headers || {}), 'x-device-id': getDeviceId() };
  if (path.startsWith('owner/') && S.ownerToken) headers['authorization'] = 'Bearer ' + S.ownerToken;
  else if (path.startsWith('teacher/') && (S.ownerToken || S.teacherToken)) headers['authorization'] = 'Bearer ' + (window.MME_OWNER && S.ownerToken ? S.ownerToken : (S.teacherToken || S.ownerToken));
  else if (S.studentToken) headers['authorization'] = 'Bearer ' + S.studentToken;

  const init = { ...opts, headers };
  if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
    headers['content-type'] = 'application/json';
    init.body = JSON.stringify(opts.body);
  }
  const r = await fetch(apiUrl(path), init);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 403 && d.error && d.error.includes('حظر') && !path.startsWith('owner/') && !path.startsWith('teacher/')) {
      signOutStudent(false);
    }
    const err = new Error(d.error || 'حصلت مشكلة، جرب تاني');
    err.status = r.status;
    throw err;
  }
  return d;
}

/* ---------- IndexedDB Offline Outbox (for Teacher/Owner offline publishing + Blobs) ---------- */
function outboxDb() {
  return new Promise((res, rej) => {
    if (!('indexedDB' in window)) return rej(new Error('no idb'));
    const req = indexedDB.open('mme-karima-offline', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true });
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
async function outboxAdd(job) {
  const db = await outboxDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('outbox', 'readwrite');
    const r = tx.objectStore('outbox').add({ ...job, createdAt: Date.now() });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function outboxList() {
  try {
    const db = await outboxDb();
    return await new Promise((res, rej) => {
      const tx = db.transaction('outbox', 'readonly');
      const r = tx.objectStore('outbox').getAll();
      r.onsuccess = () => res(r.result || []);
      r.onerror = () => rej(r.error);
    });
  } catch { return []; }
}
async function outboxRemove(id) {
  const db = await outboxDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('outbox', 'readwrite');
    const r = tx.objectStore('outbox').delete(id);
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  });
}
async function outboxClear() {
  const db = await outboxDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('outbox', 'readwrite');
    const r = tx.objectStore('outbox').clear();
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  });
}

function serializeFormData(fd) {
  const entries = [];
  for (const [k, v] of fd.entries()) {
    if (v instanceof File) entries.push({ k, v, name: v.name });
    else if (v instanceof Blob) entries.push({ k, v, name: 'blob.bin' });
    else entries.push({ k, v: String(v) });
  }
  return entries;
}
function rebuildFormData(entries) {
  const fd = new FormData();
  for (const item of entries) {
    if (item.v instanceof Blob) fd.append(item.k, item.v, item.name || 'file');
    else fd.append(item.k, item.v);
  }
  return fd;
}

async function apiOrQueue(path, opts = {}, label = 'عملية محفوظة') {
  if (navigator.onLine) {
    try {
      return await api(path, opts);
    } catch (e) {
      if (e && e.status) throw e;
    }
  }
  const isForm = opts.body instanceof FormData;
  await outboxAdd({
    kind: 'request',
    label,
    path,
    method: opts.method || 'POST',
    isForm,
    payload: isForm ? serializeFormData(opts.body) : opts.body,
  });
  return { ok: true, queued: true };
}

let flushingOutbox = false;
async function outboxFlush(silent = false) {
  if (flushingOutbox || !navigator.onLine) return 0;
  if (!S.teacherToken && !S.ownerToken) return 0;
  const jobs = await outboxList();
  if (!jobs.length) return 0;
  flushingOutbox = true;
  let done = 0;
  try {
    for (const job of jobs) {
      try {
        if (job.kind === 'daily_bundle') {
          let voiceId = 0;
          if (job.voicePayload && job.voicePayload.blob) {
            for (const vg of (job.voicePayload.grades || ['3'])) {
              const fd = new FormData();
              fd.append('audio', job.voicePayload.blob, 'lesson.webm');
              fd.append('title', job.voicePayload.title);
              fd.append('category', 'حصة اليوم');
              fd.append('grade', vg);
              fd.append('duration', String(job.voicePayload.duration || 0));
              fd.append('mime', job.voicePayload.mime || 'audio/webm');
              const vr = await api('teacher/voice', { method: 'POST', body: fd });
              if (vr && vr.id) voiceId = vr.id;
            }
          }
          await api('teacher/daily', {
            method: 'POST',
            body: { ...job.dailyPayload, voice_id: voiceId || job.dailyPayload.voice_id || 0 },
          });
        } else {
          const body = job.isForm ? rebuildFormData(job.payload) : job.payload;
          await api(job.path, { method: job.method || 'POST', body });
        }
        await outboxRemove(job.id);
        done++;
      } catch (e) {
        if (!e || !e.status) break; // still offline
        // Server rejected permanently (e.g. validation/duplicate): remove broken item so rest sync
        await outboxRemove(job.id);
      }
    }
    if (done > 0) {
      try {
        S.content = await api('content');
        localStorage.setItem('mme_content_cache', JSON.stringify(S.content));
      } catch { /* ignore */ }
      if (!silent) toast(`تمت مزامنة ${done} حاجة كانت محفوظة أوفلاين ✅`, true);
      if (staffMode() || ownerMode()) route();
    }
  } finally {
    flushingOutbox = false;
  }
  return done;
}

async function cacheStudentMedia(grade, onProgress) {
  const c = S.content || {};
  const g = String(grade || activeGrade());
  const urls = [
    apiUrl(`content?grade=${encodeURIComponent(g)}`),
    apiUrl(`leaderboard?grade=${encodeURIComponent(g)}`),
  ];
  (c.voices || []).filter(v => String(v.grade) === g).forEach(v => urls.push(apiUrl(`voice?id=${v.id}`)));
  (c.pdfs || []).filter(p => String(p.grade) === g && !p.external_url).forEach(p => urls.push(apiUrl(`pdf?id=${p.id}`)));
  let ok = 0;
  for (let i = 0; i < urls.length; i++) {
    try {
      const r = await fetch(urls[i]);
      if (r.ok) ok++;
    } catch { /* ignore individual failure */ }
    if (onProgress) onProgress(i + 1, urls.length, ok);
  }
  return { total: urls.length, ok };
}

function readUrlGrade() {
  try {
    const sp = new URLSearchParams(location.search);
    const g = sp.get('grade');
    if (['1', '2', '3'].includes(g)) return g;
    const hq = (location.hash.split('?')[1] || '');
    const hg = new URLSearchParams(hq).get('grade');
    if (['1', '2', '3'].includes(hg)) return hg;
  } catch { /* ignore */ }
  return '';
}

function publicStudentBase() {
  if (location.hostname === 'mme-karima.pages.dev') return location.origin + '/';
  if (location.hostname.endsWith('github.io')) return location.origin + location.pathname;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !staffMode() && !ownerMode()) return location.origin + '/';
  return 'https://mme-karima.pages.dev/';
}

function studentGradeLink(g) {
  return `${publicStudentBase()}?grade=${encodeURIComponent(String(g || '3'))}`;
}

async function copyText(text, msg = 'تم النسخ ✅') {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      toast(msg, true);
      return true;
    }
  } catch { /* fallback below */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast(msg, true);
    return true;
  } catch {
    toast('تعذّر النسخ — انسخ النص يدويًا');
    return false;
  }
}

function formatDailyWhatsapp(d) {
  const words = Array.isArray(d.words) ? d.words : [];
  const tasks = String(d.tasks || '').split('\n').map(s => s.trim()).filter(Boolean);
  const lines = [
    `🇫🇷 *منصة مدام كريمة — ${gradeLabel(d.grade)}*`,
    `📝 *${d.title}*`,
  ];
  if (d.next_date) lines.push(`📅 الحصة الجاية: ${d.next_date}`);
  if (tasks.length) {
    lines.push('', '✅ *المطلوب للحصة الجاية:*');
    tasks.forEach(t => lines.push(`• ${t}`));
  }
  if (words.length) {
    lines.push('', `🗣️ *كلمات الحفظ (${words.length} كلمة بنطقها):*`);
    words.slice(0, 10).forEach(w => lines.push(`• ${w.fr}${w.ar ? ' = ' + w.ar : ''}`));
    if (words.length > 10) lines.push(`… وباقي الكلمات على المنصة`);
  }
  lines.push('', `🔗 افتح الحصة مباشرة:`, `${publicStudentBase()}#/devoirs`);
  return lines.join('\n');
}

function formatAnnounceWhatsapp(a) {
  return [
    `📣 *تنبيه من مدام كريمة — ${gradeLabel(a.grade)}*`,
    '',
    a.text,
    '',
    `🔗 تابع باقي الإعلانات على المنصة:`,
    `${publicStudentBase()}#/annonces`,
  ].join('\n');
}

/* ---------- PWA Install Engine ---------- */
function isStandalone() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || !!window.navigator.standalone;
}

function showInstallHelpModal() {
  if ($('.modal-bk')) return;
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>📲 ثبّت التطبيق على موبايلك</h2>
    <p>التطبيق بيشتغل بسرعة جدًا ومن غير نت بمجرد تثبيته:</p>
    <div style="text-align:start;font-size:.9rem;line-height:1.85;background:rgba(255,255,255,.05);padding:14px;border-radius:14px;margin-bottom:14px">
      <div style="margin-bottom:8px"><b>📱 للأندرويد (Chrome):</b><br>دوس على الثلاث نقط <b>(⋮)</b> فوق ← اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</div>
      <div><b>🍏 للآيفون (Safari):</b><br>دوس على زر المشاركة <b>(⬆️)</b> تحت ← انزل واختار <b>«إضافة إلى الصفحة الرئيسية»</b>.</div>
    </div>
    <button class="btn primary sm" id="instOk">فهمت 👍</button>
  </div>`;
  document.body.appendChild(m);
  $('#instOk', m).onclick = () => m.remove();
}

async function triggerInstallPwa() {
  if (S.deferredPrompt) {
    try {
      S.deferredPrompt.prompt();
      await S.deferredPrompt.userChoice;
    } catch { /* ignore */ }
    S.deferredPrompt = null;
    syncInstallUi();
    return;
  }
  showInstallHelpModal();
}

function syncInstallUi() {
  const show = !isStandalone() && !ownerMode();
  const topBtn = $('#installBtn');
  if (topBtn) topBtn.classList.toggle('hidden', !show);
  const banner = $('#pwaBanner');
  if (banner) banner.classList.toggle('hidden', !show || localStorage.getItem('mme_hide_pwa') === '1');
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  S.deferredPrompt = e;
  syncInstallUi();
});
window.addEventListener('appinstalled', () => {
  S.deferredPrompt = null;
  syncInstallUi();
  toast('تم تثبيت التطبيق على جهازك بنجاح 🎉', true);
});

/* ---------- Offline Pure-JS QR SVG Generator (Versions 1..5, Byte Mode, Level L) ---------- */
function makeQrSvg(text, size = 176) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const cap = [0, 17, 32, 53, 78, 106];
  let ver = 1;
  while (ver <= 5 && bytes.length > cap[ver]) ver++;
  if (ver > 5) ver = 5;
  const maxData = [0, 19, 34, 55, 80, 108][ver];
  const ecCount = [0, 7, 10, 15, 20, 26][ver];
  const n = ver * 4 + 17;

  // GF(256) exp/log tables (0x11d)
  const exp = new Uint8Array(512), log = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    exp[i] = exp[i + 255] = x; log[x] = i;
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
  }
  const mul = (a, b) => (a && b ? exp[log[a] + log[b]] : 0);
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]; next[j + 1] ^= mul(gen[j], exp[i]); }
    gen = next;
  }

  // Encode byte stream
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(Math.min(bytes.length, cap[ver]), 8);
  for (let i = 0; i < Math.min(bytes.length, cap[ver]); i++) pushBits(bytes[i], 8);
  pushBits(0, Math.min(4, maxData * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0; for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b);
  }
  for (let p = 0; data.length < maxData; p++) data.push(p % 2 ? 0x11 : 0xec);

  // Reed-Solomon EC codewords
  const rem = data.concat(new Array(ecCount).fill(0));
  for (let i = 0; i < data.length; i++) {
    const lead = rem[i];
    if (lead) for (let j = 0; j < gen.length; j++) rem[i + j] ^= mul(gen[j], lead);
  }
  const full = data.concat(rem.slice(data.length));

  // Build fixed patterns
  const mat = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
  const res = Array.from({ length: n }, () => new Uint8Array(n));
  const setFix = (r, c, v) => { if (r >= 0 && r < n && c >= 0 && c < n) { mat[r][c] = v ? 1 : 0; res[r][c] = 1; } };
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const dark = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      setFix(r0 + r, c0 + c, dark);
    }
  };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (let i = 8; i < n - 8; i++) { setFix(6, i, i % 2 === 0); setFix(i, 6, i % 2 === 0); }
  if (ver >= 2) {
    const center = n - 7;
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
      setFix(center + r, center + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    }
  }
  setFix(n - 8, 8, 1);
  // Reserve format info cells
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) { res[8][i] = 1; res[i][8] = 1; }
    if (i < 8) res[8][n - 1 - i] = 1;
    if (i < 7) res[n - 1 - i][8] = 1;
  }

  // Place data bits in zigzag
  const bitStream = [];
  full.forEach(byte => { for (let b = 7; b >= 0; b--) bitStream.push((byte >> b) & 1); });
  let bi = 0;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    const up = ((n - 1 - col) / 2) % 2 === 0;
    for (let step = 0; step < n; step++) {
      const r = up ? n - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (!res[r][c]) {
          mat[r][c] = bi < bitStream.length ? bitStream[bi++] : 0;
        }
      }
    }
  }

  const maskFn = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
    (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
    (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0,
  ];
  const putFormat = (grid, maskId) => {
    const raw = (0b01 << 3) | maskId;
    let r = raw << 10;
    for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= (0x537 << (i - 10));
    const fmt = ((raw << 10) | r) ^ 0x5412;
    const tl = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    for (let k = 0; k < 15; k++) {
      const bit = (fmt >> (14 - k)) & 1;
      grid[tl[k][0]][tl[k][1]] = bit;
      if (k < 7) grid[n - 1 - k][8] = bit;
      else grid[8][n - 15 + k] = bit;
    }
  };

  let bestGrid = null, bestPen = 1e9;
  for (let m = 0; m < 8; m++) {
    const g = mat.map((row, r) => row.map((v, c) => (!res[r][c] && maskFn[m](r, c) ? v ^ 1 : v)));
    putFormat(g, m);
    let pen = 0;
    for (let r = 0; r < n; r++) {
      let runR = 1, runC = 1;
      for (let c = 1; c < n; c++) {
        runR = g[r][c] === g[r][c - 1] ? runR + 1 : 1;
        if (runR === 5) pen += 3; else if (runR > 5) pen++;
        runC = g[c][r] === g[c - 1][r] ? runC + 1 : 1;
        if (runC === 5) pen += 3; else if (runC > 5) pen++;
        if (r < n - 1 && g[r][c] === g[r][c - 1] && g[r][c] === g[r + 1][c] && g[r][c] === g[r + 1][c - 1]) pen += 3;
      }
    }
    if (pen < bestPen) { bestPen = pen; bestGrid = g; }
  }

  let rects = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (bestGrid[r][c]) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1"/>`;
    }
  }
  const vb = n + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" width="${size}" height="${size}" shape-rendering="crispEdges" style="background:#fff;border-radius:12px;display:block;margin:auto"><g fill="#0C1228">${rects}</g></svg>`;
}

const GRADES = { '1': 'أولى ثانوي', '2': 'تانية ثانوي', '3': 'تالتة ثانوي', 'all': 'كل الصفوف' };
function gradeLabel(g) { return GRADES[String(g)] || 'كل الصفوف'; }
function gradeTag(g) {
  const s = String(g || 'all');
  if (s === 'all') return '<span class="grade-tag">كل الصفوف</span>';
  return `<span class="grade-tag g${s}">${gradeLabel(s)}</span>`;
}
function activeGrade() {
  if (S.student && ['1', '2', '3'].includes(String(S.student.grade))) return String(S.student.grade);
  return ['1', '2', '3'].includes(String(S.gradeFilter)) ? String(S.gradeFilter) : '3';
}
function matchesGrade(itemGrade) {
  return String(itemGrade || '') === activeGrade();
}
function gradeFilterBar() {
  if (S.student && !staffMode() && !ownerMode()) {
    const g = activeGrade();
    return `<div style="text-align:center;margin-bottom:14px"><span class="grade-tag g${esc(g)}">🔒 مخصص لـ ${gradeLabel(g)} فقط</span></div>`;
  }
  const cur = activeGrade();
  const opts = [['1', 'أولى ثانوي'], ['2', 'تانية ثانوي'], ['3', 'تالتة ثانوي']];
  return `<div class="chips" style="margin-bottom:12px;justify-content:center">${opts.map(([k, lbl]) =>
    `<button class="chip gold ${cur === k ? 'on' : ''}" data-gf="${k}">${lbl}</button>`).join('')}</div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-gf]');
  if (!b || (S.student && !staffMode() && !ownerMode())) return;
  S.gradeFilter = b.dataset.gf;
  localStorage.setItem('mme_grade_filter', S.gradeFilter);
  try {
    S.content = await api('content?grade=' + encodeURIComponent(S.gradeFilter));
    localStorage.setItem('mme_content_cache', JSON.stringify(S.content));
  } catch { /* offline fallback */ }
  route();
});

/* ---------- toast & custom confirm modal (zero alert/confirm/prompt) ---------- */
let toastT;
function toast(msg, gold) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (gold ? ' gold' : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2500);
}

function confirmModal(message, onConfirm) {
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>تأكيد</h2>
    <p>${esc(message)}</p>
    <div style="display:flex;gap:10px;justify-content:center">
      <button class="btn red sm" id="cmYes">تأكيد</button>
      <button class="btn ghost sm" id="cmNo">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(m);
  $('#cmNo', m).onclick = () => m.remove();
  $('#cmYes', m).onclick = () => { m.remove(); onConfirm(); };
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
}

/* ---------- TTS (Server Studio French Audio + Offline Web Speech Fallback) ---------- */
let ttsAudio = null;
let ttsTimer = null;
function loadVoices() {
  if ('speechSynthesis' in window) S.voices = speechSynthesis.getVoices();
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function cleanSpeakText(text) {
  return String(text || '')
    .replace(/\s*\((?:m|f|pl|m\.pl|f\.pl|le|la)\)\s*/gi, ' ')
    .replace(/\((?:e|s|es|se|ne)\)/gi, '')
    .replace(/\s*≠\s*/g, ', contraire de ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ').trim();
}

function speakBrowserFallback(q, btn, rate = 0.9) {
  if (!('speechSynthesis' in window)) {
    if (btn) btn.classList.remove('speaking');
    return toast('شغّل النت مرة لسماع النطق');
  }
  loadVoices();
  const frVoice = S.voices.find(v => v.lang && v.lang.toLowerCase().startsWith('fr'));
  if (!frVoice && !navigator.onLine) {
    if (btn) btn.classList.remove('speaking');
    return toast('شغّل النت مرة لسماع نطق الكلمات أو ثبّت الصوت الفرنسي');
  }
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
  clearTimeout(ttsTimer);
  ttsTimer = setTimeout(() => {
    const u = new SpeechSynthesisUtterance(q);
    u.lang = 'fr-FR';
    u.rate = rate;
    u.volume = 1;
    if (frVoice) u.voice = frVoice;
    if (btn) btn.classList.add('speaking');
    const done = () => { if (btn) btn.classList.remove('speaking'); };
    u.onend = done;
    u.onerror = () => { done(); toast('تعذّر تشغيل النطق على هذا الجهاز'); };
    try { speechSynthesis.speak(u); } catch { done(); }
  }, 40);
}

function speakFr(text, btn, rate = 0.95) {
  const q = cleanSpeakText(text);
  if (!q) return;
  document.querySelectorAll('.speak-btn.speaking').forEach(x => x.classList.remove('speaking'));
  if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch { /* ignore */ } }
  if (ttsAudio) { ttsAudio.pause(); ttsAudio.onended = ttsAudio.onerror = null; }

  const a = ttsAudio || (ttsAudio = new Audio());
  a.src = apiUrl(`tts?q=${encodeURIComponent(q)}`);
  a.playbackRate = rate;
  a.volume = 1;
  if (btn) btn.classList.add('speaking');
  let fellBack = false;
  const fallback = () => {
    if (fellBack) return;
    fellBack = true;
    speakBrowserFallback(q, btn, rate);
  };
  a.onended = () => { if (btn) btn.classList.remove('speaking'); };
  a.onerror = fallback;
  const p = a.play();
  if (p && typeof p.catch === 'function') p.catch(fallback);
}

function speakBtn(text, mini) {
  return `<button type="button" class="speak-btn${mini ? ' mini' : ''}" data-say="${encodeURIComponent(text)}">🔊 <span class="fr" style="font-style:italic">écouter</span></button>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) { e.preventDefault(); speakFr(decodeURIComponent(b.dataset.say), b); }
});

/* ---------- XP & Offline sync ---------- */
function updateXpPill() {
  const pill = $('#xpPill');
  if (!pill) return;
  if (!S.student || window.MME_STAFF || window.MME_OWNER) { pill.classList.add('hidden'); return; }
  pill.classList.remove('hidden');
  $('#xpVal').textContent = S.student.xp || 0;
  const st = $('#streakVal');
  if (S.student.streak > 1) { st.textContent = '🔥' + S.student.streak; st.classList.remove('hidden'); }
  else st.classList.add('hidden');
}

async function flushOfflineXp() {
  const pending = Number(localStorage.getItem('mme_pending_xp') || 0);
  if (!pending || !S.student) return;
  try {
    const r = await api('xp', { method: 'POST', body: { code: S.student.code, amount: pending, device_id: getDeviceId() } });
    localStorage.removeItem('mme_pending_xp');
    S.student.xp = r.xp; S.student.streak = r.streak;
    localStorage.setItem('mme_student', JSON.stringify(S.student));
    updateXpPill();
  } catch { /* retry later when online */ }
}

async function award(n, silent) {
  if (!S.student) { showAuthModal(); return; }
  S.student.xp = (S.student.xp || 0) + n;
  localStorage.setItem('mme_student', JSON.stringify(S.student));
  updateXpPill();
  if (!silent) toast(`+${n} نقاط ⭐`, true);
  try {
    const pending = Number(localStorage.getItem('mme_pending_xp') || 0);
    const r = await api('xp', { method: 'POST', body: { code: S.student.code, amount: n + pending, device_id: getDeviceId() } });
    localStorage.removeItem('mme_pending_xp');
    S.student.xp = r.xp; S.student.streak = r.streak;
    localStorage.setItem('mme_student', JSON.stringify(S.student));
    updateXpPill();
  } catch (e) {
    if (!navigator.onLine || String(e.message).includes('Failed to fetch')) {
      const prev = Number(localStorage.getItem('mme_pending_xp') || 0);
      localStorage.setItem('mme_pending_xp', String(prev + n));
    } else if (String(e.message).includes('حظر')) {
      toast(e.message);
    }
  }
}

async function signOutStudent(reload = true) {
  S.student = null;
  S.studentToken = null;
  localStorage.removeItem('mme_student');
  localStorage.removeItem('mme_student_token');
  localStorage.removeItem('mme_content_cache');
  updateXpPill();
  if (reload) {
    try {
      S.content = await api('content?grade=' + encodeURIComponent(activeGrade()));
      localStorage.setItem('mme_content_cache', JSON.stringify(S.content));
    } catch { /* ignore */ }
    route();
  }
}

/* ---------- Student Auth Modal (No Email Verification — Instant Entry, 1 Phone = 1 Account) ---------- */
function showAuthModal(defaultTab = 'reg') {
  if ($('.modal-bk')) return;
  const m = document.createElement('div');
  m.className = 'modal-bk';
  let tab = defaultTab;
  const preGrade = S.urlGrade || (['1', '2', '3'].includes(S.gradeFilter) ? S.gradeFilter : '');
  const render = () => {
    m.innerHTML = `<div class="modal">
      <div class="fr" style="font-family:'Fraunces',serif;font-size:1.85rem;font-weight:600">Bienvenue !</div>
      <h2>منصة مدام كريمة للفرنساوي</h2>
      <p style="margin-bottom:10px">سجل بياناتك وادخل فورًا من غير تفعيل إيميل (حساب واحد لكل موبايل 🔒)</p>
      ${S.urlGrade ? `<div style="margin-bottom:10px"><span class="grade-tag g${esc(S.urlGrade)}">✅ رابط مباشر: ${gradeLabel(S.urlGrade)}</span></div>` : ''}
      <div class="tabs" style="justify-content:center;margin:0 0 14px">
        <button class="tab ${tab === 'reg' ? 'on' : ''}" id="tabReg">حساب جديد</button>
        <button class="tab ${tab === 'login' ? 'on' : ''}" id="tabLog">عندي حساب</button>
      </div>
      ${tab === 'reg' ? `
        <input id="aName" placeholder="اسمك بالكامل" maxlength="50">
        <input id="aEmail" type="email" dir="ltr" placeholder="name@example.com (الإيميل)">
        <input id="aPass" type="password" dir="ltr" placeholder="كلمة السر (4 حروف فأكثر)">
        <select id="aGrade">
          <option value="">— اختار الصف الدراسي —</option>
          <option value="1" ${preGrade === '1' ? 'selected' : ''}>الصف الأول الثانوي</option>
          <option value="2" ${preGrade === '2' ? 'selected' : ''}>الصف الثاني الثانوي</option>
          <option value="3" ${preGrade === '3' ? 'selected' : ''}>الصف الثالث الثانوي</option>
        </select>
        <button class="btn primary" style="width:100%;justify-content:center" id="aGo">دخول فوري 🚀</button>
      ` : `
        <input id="aEmail" type="email" dir="ltr" placeholder="الإيميل المسجل">
        <input id="aPass" type="password" dir="ltr" placeholder="كلمة السر">
        <button class="btn primary" style="width:100%;justify-content:center" id="aGo">تسجيل الدخول 🔓</button>
      `}
      <div class="msg no" id="aMsg" style="margin-top:8px"></div>
    </div>`;
    $('#tabReg', m).onclick = () => { tab = 'reg'; render(); };
    $('#tabLog', m).onclick = () => { tab = 'login'; render(); };
    $('#aGo', m).onclick = async () => {
      const msg = $('#aMsg', m);
      msg.textContent = '';
      try {
        if (tab === 'reg') {
          const body = {
            name: $('#aName', m).value.trim(),
            email: $('#aEmail', m).value.trim(),
            password: $('#aPass', m).value,
            grade: $('#aGrade', m).value,
            device_id: getDeviceId(),
          };
          const r = await api('student/register', { method: 'POST', body });
          S.student = r.student;
          S.studentToken = r.token;
          localStorage.setItem('mme_student', JSON.stringify(r.student));
          localStorage.setItem('mme_student_token', r.token);
          S.gradeFilter = r.student.grade;
          localStorage.setItem('mme_grade_filter', r.student.grade);
          S.content = await api('content');
          localStorage.setItem('mme_content_cache', JSON.stringify(S.content));
          m.remove(); updateXpPill(); route();
          toast(`أهلاً يا ${r.student.name}! كودك: ${r.student.code} 🚀`, true);
        } else {
          const body = {
            email: $('#aEmail', m).value.trim(),
            password: $('#aPass', m).value,
            device_id: getDeviceId(),
          };
          const r = await api('student/login', { method: 'POST', body });
          S.student = r.student;
          S.studentToken = r.token;
          localStorage.setItem('mme_student', JSON.stringify(r.student));
          localStorage.setItem('mme_student_token', r.token);
          S.gradeFilter = r.student.grade;
          localStorage.setItem('mme_grade_filter', r.student.grade);
          S.content = await api('content');
          localStorage.setItem('mme_content_cache', JSON.stringify(S.content));
          m.remove(); updateXpPill(); route();
          toast(`أهلاً بعودتك يا ${r.student.name} ⭐`, true);
        }
      } catch (e) { msg.textContent = e.message; }
    };
  };
  document.body.appendChild(m);
  render();
}

/* ---------- accent keyboard ---------- */
const ACCENTS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'î', 'ï', 'ô', 'ù', 'û', 'ç', 'É', 'À'];
function accentRow(inputId) {
  return `<div class="accent-row">${ACCENTS.map(a => `<button type="button" data-acc="${a}" data-target="${inputId}">${a}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-acc]');
  if (!b) return;
  const inp = document.getElementById(b.dataset.target);
  if (!inp) return;
  const s = inp.selectionStart ?? inp.value.length;
  inp.value = inp.value.slice(0, s) + b.dataset.acc + inp.value.slice(inp.selectionEnd ?? s);
  inp.focus(); inp.selectionStart = inp.selectionEnd = s + 1;
});

/* ---------- text similarity ---------- */
function norm(t) {
  return (t || '').toLowerCase().trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?;:'"«»()\-\u060C]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[m][n];
}
function similarity(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return 0;
  const L = Math.max(x.length, y.length);
  return Math.max(0, Math.round((1 - lev(x, y) / L) * 100));
}

/* ---------- confetti ---------- */
function confetti() {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:200';
  document.body.appendChild(c);
  c.width = innerWidth; c.height = innerHeight;
  const x = c.getContext('2d');
  const cols = ['#C8102E', '#27418F', '#B98A2F', '#2E7D4F'];
  const ps = Array.from({ length: 75 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight / 2,
    vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4,
    s: Math.random() * 7 + 4, c: cols[Math.random() * 4 | 0], r: Math.random() * 6.3,
  }));
  let t = 0;
  (function frame() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += .35; p.r += .12;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      x.fillStyle = p.c; x.fillRect(-p.s/2, -p.s/2, p.s, p.s*.6); x.restore();
    });
    if (++t < 110) requestAnimationFrame(frame); else c.remove();
  })();
}

/* ---------- icons ---------- */
const IC = {
  mots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5h7v14H6a2 2 0 0 1-2-2V5z"/><path d="M20 5h-7v14h5a2 2 0 0 0 2-2V5z"/><path d="M11 5v14"/></svg>',
  pron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
  conj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  gram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 19V6a2 2 0 0 1 2-2h13v13H6.5a2.5 2.5 0 0 0 0 5H19"/><path d="M9 8h7"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.34c-.8.3-.9 1-.9 1.66"/><circle cx="12" cy="16.5" r=".5" fill="currentColor"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h6"/></svg>',
  voice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12v0a8 8 0 0 1 16 0v0"/><path d="M4 14h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4v-7zm16 0h-2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v-7z"/></svg>',
  ann: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 11l14-6v14L3 13v-2z"/><path d="M7 14l1.5 5"/></svg>',
  daily: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5M8 17h3"/><path d="M15 15l2 2 3-4"/></svg>',
};

/* ---------- router & offline boot ---------- */
const ROUTES = [
  ['', 'الرئيسية'],
  ['devoirs', 'حصة اليوم'],
  ['mots', 'القاموس'],
  ['vocaux', 'الريكوردات'],
  ['prononciation', 'النطق'],
  ['verbes', 'التصريفات'],
  ['grammaire', 'القواعد'],
  ['quiz', 'التدريب'],
  ['cours', 'الكتب PDF'],
  ['annonces', 'الإعلانات'],
  ['classement', 'التحدي'],
];
function staffMode() { return !!window.MME_STAFF; }
function ownerMode() { return !!window.MME_OWNER; }

function navHtml() {
  const cur = location.hash.replace(/^#\//, '').split('/')[0];
  if (ownerMode()) {
    $('#nav').innerHTML = `<a href="#/owner" class="nav-owner on">🛡️ لوحة الإدارة الكاملة</a>`;
    return;
  }
  if (staffMode()) {
    $('#nav').innerHTML = `<a href="#/prof" class="nav-teacher on">🎓 لوحة مدام كريمة</a>`;
    return;
  }
  $('#nav').innerHTML = ROUTES.map(([r, t]) =>
    `<a href="#/${r}" class="${cur === r ? 'on' : ''}">${t}</a>`).join('');
}

function updateOnlineBadge() {
  const el = $('#offlinePill');
  if (!el) return;
  el.classList.toggle('hidden', navigator.onLine);
}

async function boot() {
  if (S.teacherToken) localStorage.setItem('mme_teacher', S.teacherToken);
  if (S.ownerToken) localStorage.setItem('mme_owner', S.ownerToken);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  const ug = readUrlGrade();
  if (ug) {
    S.urlGrade = ug;
    if (!S.student) {
      S.gradeFilter = ug;
      localStorage.setItem('mme_grade_filter', ug);
    }
  }
  window.addEventListener('online', () => { updateOnlineBadge(); flushOfflineXp(); outboxFlush(false); });
  window.addEventListener('offline', updateOnlineBadge);
  updateOnlineBadge();
  outboxFlush(true);
  const ib = $('#installBtn');
  if (ib) ib.onclick = triggerInstallPwa;
  syncInstallUi();

  if (!staffMode() && !ownerMode()) {
    const sl = document.getElementById('staffLink');
    if (sl) sl.remove();
  }

  // Load cached content immediately for instant zero-lag startup
  const cached = localStorage.getItem('mme_content_cache');
  if (cached) {
    try { S.content = JSON.parse(cached); } catch { S.content = null; }
  }

  try {
    const query = (!staffMode() && !ownerMode() && !S.studentToken) ? ('?grade=' + encodeURIComponent(activeGrade())) : '';
    const fresh = await api('content' + query);
    S.content = fresh;
    localStorage.setItem('mme_content_cache', JSON.stringify(fresh));
  } catch (e) {
    if (!S.content) {
      S.content = { settings: { theme: 'night' }, vocab: [], verbs: [], grammar: [], quizzes: [], pdfs: [], voices: [], announcements: [], announcement: null, daily_lessons: [] };
    }
  }

  if (S.student && !staffMode() && !ownerMode()) {
    updateXpPill();
    flushOfflineXp();
    if (S.studentToken) {
      api('student/me').then(r => {
        S.student = r.student;
        localStorage.setItem('mme_student', JSON.stringify(r.student));
        updateXpPill();
      }).catch(err => {
        if (String(err.message).includes('حظر') || String(err.message).includes('جهاز')) {
          toast(err.message);
          signOutStudent(true);
        }
      });
    }
  }

  window.addEventListener('hashchange', route);
  route();
}

function route() {
  navHtml();
  const h = location.hash.replace(/^#\//, '');
  let [page, arg] = h.split('/');
  if (ownerMode()) page = 'owner';
  else if (staffMode()) page = 'prof';
  else if (page === 'prof' || page === 'owner') page = '';

  const fn = {
    '': vHome, 'devoirs': vDevoirs, 'mots': vMots, 'prononciation': vPron, 'verbes': vVerbes,
    'grammaire': vGram, 'vocaux': vVocaux, 'quiz': vQuiz, 'cours': vCours,
    'annonces': vAnnonces, 'classement': vBoard,
    'prof': typeof vTeacher === 'function' ? vTeacher : vHome,
    'owner': typeof vOwner === 'function' ? vOwner : vHome,
  }[page] || vHome;
  fn(arg);
  window.scrollTo({ top: 0 });
}

function secHead(t, fr, note) {
  return `<div class="sec-head"><h2>${t}</h2><span class="fr-sub">${fr}</span></div>${note ? `<p class="sec-note">${note}</p>` : ''}`;
}
document.addEventListener('DOMContentLoaded', boot);
