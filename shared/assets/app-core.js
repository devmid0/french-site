/* ===== Mme Karima — core ===== */
const S = {
  content: null,
  student: JSON.parse(localStorage.getItem('mme_student') || 'null'),
  teacherToken: sessionStorage.getItem('mme_teacher') || null,
  voices: [],
};

const $ = (sel, el = document) => el.querySelector(sel);
const app = () => $('#app');

async function api(path, opts = {}) {
  const headers = opts.headers || {};
  if (S.teacherToken) headers['authorization'] = 'Bearer ' + S.teacherToken;
  if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
    headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const r = await fetch('/api/' + path, { ...opts, headers });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'حصلت مشكلة، جرب تاني');
  return d;
}

/* ---------- toast ---------- */
let toastT;
function toast(msg, gold) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (gold ? ' gold' : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2200);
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

/* ---------- XP ---------- */
function updateXpPill() {
  const pill = $('#xpPill');
  if (!S.student) { pill.classList.add('hidden'); return; }
  pill.classList.remove('hidden');
  $('#xpVal').textContent = S.student.xp || 0;
  const st = $('#streakVal');
  if (S.student.streak > 1) { st.textContent = '🔥' + S.student.streak; st.classList.remove('hidden'); }
  else st.classList.add('hidden');
}
async function award(n, silent) {
  if (!S.student) { showNameModal(); return; }
  S.student.xp = (S.student.xp || 0) + n;
  updateXpPill();
  if (!silent) toast(`+${n} نقاط ⭐`, true);
  try {
    const r = await api('xp', { method: 'POST', body: { code: S.student.code, amount: n } });
    S.student.xp = r.xp; S.student.streak = r.streak;
    localStorage.setItem('mme_student', JSON.stringify(S.student));
    updateXpPill();
  } catch (e) { /* offline ok */ }
}
function showNameModal() {
  if ($('.modal-bk')) return;
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <div class="fr" style="font-family:'Fraunces',serif;font-size:2rem;font-weight:600">Bienvenue !</div>
    <h2>أهلًا بيك في Mme Karima</h2>
    <p>اكتب اسمك عشان نحفظ نقطك وتقدمك وتدخل التحدي مع زمايلك.</p>
    <input id="mName" placeholder="اسمك" maxlength="40">
    <button class="btn primary" style="width:100%;justify-content:center" id="mGo">يلا نبدأ 🚀</button>
  </div>`;
  document.body.appendChild(m);
  $('#mName').focus();
  $('#mGo').onclick = async () => {
    const name = $('#mName').value.trim();
    if (!name) return toast('اكتب اسمك الأول');
    try {
      const r = await api('students', { method: 'POST', body: { name } });
      S.student = { ...r, xp: 0, streak: 0 };
      localStorage.setItem('mme_student', JSON.stringify(S.student));
      m.remove(); updateXpPill();
      toast(`أهلًا ${name}! خدت كودك: ${r.code}`, true);
    } catch (e) { toast(e.message); }
  };
  $('#mName').onkeydown = e => { if (e.key === 'Enter') $('#mGo').click(); };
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
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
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
  const ps = Array.from({ length: 90 }, () => ({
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
    if (++t < 130) requestAnimationFrame(frame); else c.remove();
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
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 4h8v4a4 4 0 0 1-8 0V4z"/><path d="M8 5H4a4 4 0 0 0 4 5M16 5h4a4 4 0 0 1-4 5"/><path d="M12 12v4M8 20h8M10 16h4"/></svg>',
};

/* ---------- router ---------- */
const ROUTES = [
  ['', 'الرئيسية'],
  ['mots', 'الكلمات'],
  ['prononciation', 'النطق'],
  ['verbes', 'التصريفات'],
  ['grammaire', 'القواعد'],
  ['quiz', 'التدريب'],
  ['cours', 'الدروس PDF'],
  ['classement', 'التحدي'],
];
function staffMode() { return !!window.MME_STAFF; }
function navHtml() {
  const cur = location.hash.replace(/^#\//, '').split('/')[0];
  if (staffMode()) {
    $('#nav').innerHTML = `<a href="#/prof" class="nav-teacher on">🎓 لوحة المدرّسة والأسيستانت</a>`;
    return;
  }
  $('#nav').innerHTML = ROUTES.map(([r, t]) =>
    `<a href="#/${r}" class="${cur === r ? 'on' : ''}">${t}</a>`).join('');
}
async function boot() {
  if (!staffMode()) { const sl = document.getElementById('staffLink'); if (sl) sl.remove(); }
  try { S.content = await api('content'); }
  catch (e) { app().innerHTML = `<div class="empty">مش قادر أوصل للسيرفر دلوقتي.<br>جرّب تحدّث الصفحة.</div>`; return; }
  if (S.student) {
    api('leaderboard').catch(() => {});
    updateXpPill();
    api('xp', { method: 'POST', body: { code: S.student.code, amount: 0 } })
      .then(r => { S.student.xp = r.xp; S.student.streak = r.streak; localStorage.setItem('mme_student', JSON.stringify(S.student)); updateXpPill(); })
      .catch(() => {});
  }
  window.addEventListener('hashchange', route);
  route();
}
function route() {
  navHtml();
  const h = location.hash.replace(/^#\//, '');
  let [page, arg] = h.split('/');
  if (staffMode() && page === '') page = 'prof';
  if (!staffMode() && page === 'prof') page = '';
  const fn = {
    '': vHome, 'mots': vMots, 'prononciation': vPron, 'verbes': vVerbes,
    'grammaire': vGram, 'quiz': vQuiz, 'cours': vCours, 'classement': vBoard, 'prof': vTeacher,
  }[page] || vHome;
  fn(arg);
  window.scrollTo({ top: 0 });
}
function secHead(t, fr, note) {
  return `<div class="sec-head"><h2>${t}</h2><span class="fr-sub">${fr}</span></div>${note ? `<p class="sec-note">${note}</p>` : ''}`;
}
document.addEventListener('DOMContentLoaded', boot);
