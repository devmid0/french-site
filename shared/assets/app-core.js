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
  teacherToken: sessionStorage.getItem('mme_teacher') || null,
  ownerToken: sessionStorage.getItem('mme_owner') || null,
  gradeFilter: localStorage.getItem('mme_grade_filter') || 'mine',
  voices: [],
};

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
    throw new Error(d.error || 'حصلت مشكلة، جرب تاني');
  }
  return d;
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

/* ---------- TTS ---------- */
function loadVoices() { S.voices = speechSynthesis.getVoices(); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speakFr(text, btn, rate = 0.88) {
  if (!('speechSynthesis' in window)) return toast('المتصفح مش بيدعم النطق');
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'fr-FR'; u.rate = rate;
  const v = S.voices.find(v => v.lang && v.lang.toLowerCase().startsWith('fr'));
  if (v) u.voice = v;
  speechSynthesis.cancel();
  if (btn) { btn.classList.add('speaking'); u.onend = u.onerror = () => btn.classList.remove('speaking'); }
  speechSynthesis.speak(u);
}
function speakBtn(text, mini) {
  return `<button class="speak-btn${mini ? ' mini' : ''}" data-say="${encodeURIComponent(text)}">🔊 <span class="fr" style="font-style:italic">écouter</span></button>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) speakFr(decodeURIComponent(b.dataset.say), b);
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
  const render = () => {
    m.innerHTML = `<div class="modal">
      <div class="fr" style="font-family:'Fraunces',serif;font-size:1.85rem;font-weight:600">Bienvenue !</div>
      <h2>منصة مدام كريمة للفرنساوي</h2>
      <p style="margin-bottom:10px">سجل بياناتك وادخل فورًا من غير تفعيل إيميل (حساب واحد لكل موبايل 🔒)</p>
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
          <option value="1">الصف الأول الثانوي</option>
          <option value="2">الصف الثاني الثانوي</option>
          <option value="3">الصف الثالث الثانوي</option>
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
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  window.addEventListener('online', () => { updateOnlineBadge(); flushOfflineXp(); });
  window.addEventListener('offline', updateOnlineBadge);
  updateOnlineBadge();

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
