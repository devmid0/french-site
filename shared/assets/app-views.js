/* ===== Mme Karima — student views ===== */

/* ---------- HOME ---------- */
const THEMES = {
  night: {},
  emerald: { '--red': '#FF7A5C', '--blue': '#3ECFB2', '--gold': '#F2C14E' },
  rose: { '--red': '#FF5C8A', '--blue': '#B08CFF', '--gold': '#FFC46B' },
  ocean: { '--red': '#FF6B6B', '--blue': '#4FC3F7', '--gold': '#FFD54F' },
};
function applyTheme() {
  const t = (S.content.settings && S.content.settings.theme) || 'night';
  const p = THEMES[t] || {};
  const r = document.documentElement;
  ['--red', '--blue', '--gold'].forEach(v => r.style.removeProperty(v));
  Object.entries(p).forEach(([k, v]) => r.style.setProperty(k, v));
}
function vHome() {
  const c = S.content;
  applyTheme();
  const heroTag = (c.settings && c.settings.hero_tag) || 'الفرنسية <b>بقت سهلة</b> — كلمات، نطق، تصريف، قواعد، تدريب، ودروس… كله في مكان واحد.';
  const chips = [
    ['Bonjour', 6, 8, 0], ['Merci', 78, 6, 1.2], ['Amour', 4, 38, 2], ['Croissant', 80, 30, .6],
    ['Soleil', 8, 68, 1.6], ['Paris', 84, 62, .3], ['Étoile', 6, 90, 2.4], ['Bisous', 82, 86, 1],
  ];
  const cards = [
    ['#/mots', 'الكلمات', 'Le vocabulaire', `${c.vocab.length} كلمة بالصوت والمعنى والمثال، كروت تفاعلية تحفظ منها بسرعة.`, IC.mots, 'var(--blue)', c.vocab.length],
    ['#/prononciation', 'النطق', 'La prononciation', 'اسمع النطق الصح، كرر ورايا، والموقع يسمعك ويصححلك.', IC.pron, 'var(--red)', null],
    ['#/verbes', 'التصريفات', 'La conjugaison', `${c.verbs.length} فعل مصرفين في 3 أزمنة، بالصوت والتدريب.`, IC.conj, 'var(--gold)', c.verbs.length],
    ['#/grammaire', 'القواعد', 'La grammaire', 'القواعد متلخصة ببساطة بالعربي وأمثلة مسموعة.', IC.gram, 'var(--green)', c.grammar.length],
    ['#/quiz', 'التدريب', "S'entraîner", `${c.quizzes.length} اختبارات تفاعلية بتصحح فوري وتجمع نقط.`, IC.quiz, 'var(--blue)', c.quizzes.length],
    ['#/cours', 'الدروس PDF', 'Les cours', 'شرح المدرّسة PDF مرتب بالوحدات، افتحه من موبايلك على طول.', IC.pdf, 'var(--red)', c.pdfs.length],
  ];
  const mots = ['Bonjour', 'Merci', 'Amour', 'Paris', 'Croissant', 'Soleil', 'Étoile', 'Bisous', 'Rêver', 'Chanson', 'Lumière', 'Baguette', 'Château', 'Fleur', 'Voyage', 'Amitié'];
  app().innerHTML = `
  <section class="hero">
    <div class="bokeh"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
    ${chips.map(([w, l, t, d]) => `<span class="float-chip" style="left:${l}%;top:${t}%;animation-delay:${d}s" data-say="${encodeURIComponent(w)}">${w}</span>`).join('')}
    <div class="hero-kicker">Apprendre le français</div>
    <h1><span class="tri">Mme</span> <span class="rest">Karima</span></h1>
    <p class="hero-tag">${heroTag}</p>
    <div class="hero-cta">
      <a class="btn primary" href="#/mots">ابدأ بالكلمات 📚</a>
      <a class="btn ghost" href="#/quiz">اختبر نفسك ⚡</a>
    </div>
    <p style="margin-top:14px;font-size:.8rem;color:var(--muted)">👆 دوس على أي كلمة فرنسية طايرة تسمع نطقها</p>
  </section>
  <div class="marquee"><div class="marquee-track">${[...mots, ...mots].map(w => `<span data-say="${encodeURIComponent(w)}">${w}</span><i>✦</i>`).join('')}</div></div>
  ${c.announcement ? `<div class="announce"><div class="stamp">📣</div><p>${esc(c.announcement.text)}</p></div>` : ''}
  <div class="sec-head" style="justify-content:center;margin-top:44px"><h2>أقسام المنصة</h2><span class="fr-sub">tout est là</span></div>
  <div class="cards">
    ${cards.map(([href, t, fr, p, ic, col, n]) => `
      <a class="card" style="--c:${col}" href="${href}">
        ${n !== null ? `<span class="count">${n}</span>` : ''}
        <div class="ic">${ic}</div>
        <h3>${t}</h3><span class="fr-name">${fr}</span><p>${p}</p>
      </a>`).join('')}
  </div>
  <div style="text-align:center;margin-top:36px">
    <a class="btn red" href="#/classement">🏆 شوف ترتيبك في التحدي</a>
  </div>`;
  if (!S.student) setTimeout(showNameModal, 1200);
}
function esc(s) { return String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }

/* ---------- VOCAB ---------- */
let motState = { theme: null, idx: 0, mode: 'cards', known: JSON.parse(localStorage.getItem('mme_known') || '[]'), q: '' };
function vMots() {
  const c = S.content;
  const themes = [...new Set(c.vocab.map(v => v.theme))];
  if (!motState.theme || !themes.includes(motState.theme)) motState.theme = themes[0];
  app().innerHTML = secHead('الكلمات', 'le vocabulaire', 'اختار الموضوع، اقلب الكارت، اسمع النطق، وعلّم على اللي حفظته.') + `
    <div class="chips">${themes.map(t => `<button class="chip ${t === motState.theme ? 'on' : ''}" data-theme="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="chips" style="margin-top:-8px">
      <button class="chip ${motState.mode === 'cards' ? 'on' : ''}" data-mode="cards">🃏 كروت</button>
      <button class="chip ${motState.mode === 'list' ? 'on' : ''}" data-mode="list">📋 قائمة</button>
    </div>
    <div id="motBody"></div>`;
  $('#motBody').addEventListener('click', e => {
    const t = e.target.closest('[data-theme]'); if (t) { motState.theme = t.dataset.theme; motState.idx = 0; vMots(); }
  });
  document.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { motState.theme = b.dataset.theme; motState.idx = 0; vMots(); });
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { motState.mode = b.dataset.mode; vMots(); });
  motState.mode === 'cards' ? renderCards() : renderList();
}
function themeWords() { return S.content.vocab.filter(v => v.theme === motState.theme); }
function renderCards() {
  const words = themeWords();
  const w = words[motState.idx % words.length];
  const known = motState.known.includes(w.id);
  $('#motBody').innerHTML = `
    <div class="flash-stage">
      <div class="flash" id="flash">
        <div class="flash-inner">
          <div class="face">
            <span class="fr fr-word">${esc(w.fr)}</span>
            ${speakBtn(w.fr)}
            <span class="hint">دوس على الكارت تشوف المعنى</span>
          </div>
          <div class="face back">
            <span class="ar-word">${esc(w.ar)}</span>
            ${w.example ? `<p class="ex"><span class="fr">${esc(w.example)}</span><br>${esc(w.example_ar || '')}</p>` : ''}
            ${w.example ? speakBtn(w.example, true) : ''}
          </div>
        </div>
      </div>
      <div class="flash-nav">
        <button class="icon-btn" id="prev">→</button>
        <button class="icon-btn" id="shuf" title="خلط">🔀</button>
        <button class="icon-btn" id="next">←</button>
      </div>
      <div class="know-row">
        <button class="btn ${known ? 'ghost' : 'primary'} sm" id="know">${known ? '✓ حفظتها' : 'حفظتها دي +2 ⭐'}</button>
      </div>
      <div class="flash-progress">${motState.idx % words.length + 1} / ${words.length} · ${esc(motState.theme)} · حافظ ${motState.known.filter(id => words.some(x => x.id === id)).length} من ${words.length}</div>
    </div>`;
  const fl = $('#flash');
  fl.onclick = e => { if (!e.target.closest('[data-say]')) fl.classList.toggle('flip'); };
  $('#next').onclick = () => { motState.idx = (motState.idx + 1) % words.length; renderCards(); };
  $('#prev').onclick = () => { motState.idx = (motState.idx - 1 + words.length) % words.length; renderCards(); };
  $('#shuf').onclick = () => { motState.idx = Math.floor(Math.random() * words.length); renderCards(); };
  $('#know').onclick = () => {
    if (!motState.known.includes(w.id)) {
      motState.known.push(w.id);
      localStorage.setItem('mme_known', JSON.stringify(motState.known));
      award(2);
    }
    motState.idx = (motState.idx + 1) % words.length;
    renderCards();
  };
}
function renderList() {
  const words = themeWords().filter(w => !motState.q || w.fr.toLowerCase().includes(motState.q) || w.ar.includes(motState.q));
  $('#motBody').innerHTML = `
    <div class="search-box">🔎 <input id="vq" placeholder="دوّر على كلمة…" value="${esc(motState.q)}"></div>
    <div class="vlist">${words.map(w => `
      <div class="vrow ${motState.known.includes(w.id) ? 'known' : ''}">
        <span class="fr fr-w">${esc(w.fr)}</span>
        <span class="ar-w">${esc(w.ar)}</span>
        ${speakBtn(w.fr, true)}
      </div>`).join('') || '<div class="empty">مفيش نتايج</div>'}</div>`;
  $('#vq').oninput = e => { motState.q = e.target.value.toLowerCase(); renderList(); $('#vq').focus(); const v = $('#vq'); v.selectionStart = v.selectionEnd = v.value.length; };
}

/* ---------- PRONUNCIATION ---------- */
let pronMode = 'listen';
function vPron() {
  app().innerHTML = secHead('النطق', 'la prononciation', 'تلات تدريبات: اسمع واختار، اسمع واكتب، أو اتكلم والموقع يسمعك.') + `
    <div class="chips">
      <button class="chip ${pronMode === 'listen' ? 'on' : ''}" data-pm="listen">🎧 اسمع واختار</button>
      <button class="chip ${pronMode === 'dictee' ? 'on' : ''}" data-pm="dictee">✍️ اسمع واكتب</button>
      <button class="chip ${pronMode === 'speak' ? 'on' : ''}" data-pm="speak">🎤 اتكلم</button>
    </div>
    <div class="qbox" id="pronBody"></div>`;
  document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { pronMode = b.dataset.pm; vPron(); });
  ({ listen: pronListen, dictee: pronDictee, speak: pronSpeak })[pronMode]();
}
const pickWords = n => [...S.content.vocab].sort(() => Math.random() - .5).slice(0, n);
function pronListen() {
  const w = pickWords(1)[0];
  const opts = [w, ...pickWords(4).filter(x => x.id !== w.id).slice(0, 3)].sort(() => Math.random() - .5);
  $('#pronBody').innerHTML = `
    <div class="qtext">اسمع الكلمة واختار معناها 🔊</div>
    <div style="text-align:center;margin-bottom:20px"><button class="speak-btn" style="font-size:1.05rem;padding:14px 28px" data-say="${encodeURIComponent(w.fr)}">🔊 اسمع</button></div>
    <div class="opts">${opts.map(o => `<button class="opt" data-id="${o.id}">${esc(o.ar)}</button>`).join('')}</div>
    <div class="fb" id="fb"></div>`;
  setTimeout(() => speakFr(w.fr), 400);
  document.querySelectorAll('#pronBody .opt').forEach(b => b.onclick = () => {
    const ok = +b.dataset.id === w.id;
    document.querySelectorAll('#pronBody .opt').forEach(x => { if (+x.dataset.id === w.id) x.classList.add('right'); else if (x === b && !ok) x.classList.add('wrong'); else x.classList.add('dim'); });
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'no');
    $('#fb').innerHTML = ok ? `أحسنت! <span class="fr">${esc(w.fr)}</span> = ${esc(w.ar)}` : `الصح: <span class="fr">${esc(w.fr)}</span> = ${esc(w.ar)}`;
    if (ok) award(3);
    setTimeout(pronListen, 1800);
  });
}
function pronDictee() {
  const w = pickWords(1)[0];
  $('#pronBody').innerHTML = `
    <div class="qtext">اسمع واكتب اللي سمعته بالفرنسي ✍️</div>
    <div style="text-align:center;margin-bottom:18px"><button class="speak-btn" style="font-size:1.05rem;padding:14px 28px" data-say="${encodeURIComponent(w.fr)}">🔊 اسمع</button></div>
    <div class="answer-row"><input id="dic" class="fr" placeholder="écris ici…" autocomplete="off" dir="ltr"><button class="btn primary sm" id="chk">تصحيح</button></div>
    ${accentRow('dic')}
    <div class="fb" id="fb"></div>`;
  setTimeout(() => speakFr(w.fr), 400);
  const check = () => {
    const v = $('#dic').value;
    if (!v.trim()) return;
    const sc = similarity(v, w.fr);
    $('#fb').className = 'fb ' + (sc >= 85 ? 'ok' : 'no');
    $('#fb').innerHTML = sc >= 85
      ? `ممتاز! كتابة صح 👏 <span class="fr">${esc(w.fr)}</span>`
      : `ليها ${sc}% صح — الصحيح: <span class="fr">${esc(w.fr)}</span> (${esc(w.ar)})`;
    if (sc >= 85) { award(5); setTimeout(pronDictee, 2000); }
  };
  $('#chk').onclick = check;
  $('#dic').onkeydown = e => { if (e.key === 'Enter') check(); };
}
function pronSpeak() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const w = pickWords(1)[0];
  if (!SR) {
    $('#pronBody').innerHTML = `<div class="empty">متصفحك مش بيدعم التعرف على الصوت.<br>جرب من متصفح كروم على الموبايل أو الكمبيوتر. 👇<br><br>تقدر تتمرن بالاستماع والتكرار لوحدك:</div>
      <div class="qtext"><span class="fr fr-word" style="font-family:'Fraunces',serif;font-size:1.8rem">${esc(w.fr)}</span><br><br>${speakBtn(w.fr)}</div>`;
    return;
  }
  $('#pronBody').innerHTML = `
    <div class="qtext">اقرا الكلمة دي بصوت عالي 🎤</div>
    <div style="text-align:center">
      <span class="fr" style="font-family:'Fraunces',serif;font-size:2rem;font-weight:600">${esc(w.fr)}</span>
      <p style="color:var(--muted);font-size:.9rem;margin-top:6px">${esc(w.ar)}</p>
      ${speakBtn(w.fr)}
      <button class="mic-btn" id="mic">🎤</button>
      <div class="fb" id="fb"></div>
      <div id="ring"></div>
    </div>`;
  $('#mic').onclick = () => {
    const r = new SR();
    r.lang = 'fr-FR'; r.interimResults = false; r.maxAlternatives = 3;
    $('#mic').classList.add('rec');
    r.onresult = ev => {
      const said = [...ev.results[0]].map(x => x.transcript);
      const sc = Math.max(...said.map(t => similarity(t, w.fr)));
      $('#mic').classList.remove('rec');
      $('#fb').className = 'fb ' + (sc >= 70 ? 'ok' : 'no');
      $('#fb').innerHTML = sc >= 70
        ? `نطقك ممتاز! ${sc}% 👏`
        : `قريب (${sc}%) — سمعتك بتقول "<span class="fr">${esc(said[0])}</span>"، اسمع النطق وحاول تاني`;
      if (sc >= 70) { award(5); setTimeout(pronSpeak, 2200); }
    };
    r.onerror = () => { $('#mic').classList.remove('rec'); toast('متسمعتش، حاول تاني'); };
    r.onend = () => $('#mic').classList.remove('rec');
    r.start();
  };
}

/* ---------- VERBS ---------- */
let verbState = { id: null, tense: 'present', drill: false };
function vVerbes() {
  const c = S.content;
  if (!verbState.id) verbState.id = c.verbs[0].id;
  const v = c.verbs.find(x => x.id === verbState.id) || c.verbs[0];
  const tenses = [['present', 'المضارع'], ['passe_compose', 'الماضي المركب'], ['futur', 'المستقبل']];
  app().innerHTML = secHead('التصريفات', 'la conjugaison', 'اختار الفعل، شوف تصريفه في كل زمن بالصوت، وبعدين اختبر نفسك.') + `
    <div class="verb-grid">${c.verbs.map(x => `
      <button class="verb-btn ${x.id === v.id ? 'on' : ''}" data-v="${x.id}">
        <span class="fr">${esc(x.infinitive)}</span><span class="ar">${esc(x.ar)}</span>
      </button>`).join('')}</div>
    <div class="panel" style="margin-top:20px" id="verbPanel">
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <span class="fr" style="font-family:'Fraunces',serif;font-size:2rem;font-weight:700">${esc(v.infinitive)}</span>
        <span style="color:var(--ink-soft)">${esc(v.ar)}</span>
        ${speakBtn(v.infinitive, true)}
        <span class="count" style="position:static">${esc(v.grp)}</span>
      </div>
      <div class="tabs">
        ${tenses.map(([k, t]) => `<button class="tab ${verbState.tense === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}
        <button class="tab ${verbState.drill ? 'on' : ''}" data-t="drill" style="margin-inline-start:auto">⚡ اختبر نفسك</button>
      </div>
      <div id="conjBody"></div>
    </div>`;
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { verbState.id = +b.dataset.v; verbState.drill = false; vVerbes(); });
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    if (b.dataset.t === 'drill') { verbState.drill = true; renderDrill(v); }
    else { verbState.drill = false; verbState.tense = b.dataset.t; renderConj(v); }
    document.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b));
  });
  renderConj(v);
}
function renderConj(v) {
  const t = v.data[verbState.tense] || v.data.present;
  $('#conjBody').innerHTML = `<table class="conj-table">
    <tr><th>الضمير</th><th>التصريف</th><th></th></tr>
    ${Object.entries(t).map(([p, f]) => `
      <tr><td class="fr" style="color:var(--muted)">${p}</td><td><span class="fr">${esc(f)}</span></td>
      <td>${speakBtn(p + ' ' + f, true)}</td></tr>`).join('')}
  </table>`;
}
function renderDrill(v) {
  const tenses = Object.keys(v.data);
  const tense = tenses[Math.floor(Math.random() * tenses.length)];
  const entries = Object.entries(v.data[tense]);
  const [pron, form] = entries[Math.floor(Math.random() * entries.length)];
  $('#conjBody').innerHTML = `
    <div class="qtext" style="margin-top:10px">صَرِّف: <span class="fr" style="color:var(--red);font-weight:700">${esc(v.infinitive)}</span>
      مع <span class="fr" style="color:var(--blue);font-weight:700">${pron}</span>
      <span style="font-size:.85rem;color:var(--muted)">(${({ present: 'مضارع', passe_compose: 'ماضي مركب', futur: 'مستقبل' })[tense]})</span></div>
    <div class="answer-row"><input id="dr" class="fr" placeholder="${pron} …" autocomplete="off" dir="ltr"><button class="btn primary sm" id="drGo">تأكد</button></div>
    ${accentRow('dr')}
    <div class="fb" id="fb"></div>
    <div style="text-align:center;margin-top:12px"><button class="btn ghost sm" id="drNext">سؤال تاني ⚡</button></div>`;
  const check = () => {
    const val = $('#dr').value;
    if (!val.trim()) return;
    const full = norm(val).startsWith(norm(pron)) ? val : pron + ' ' + val;
    const sc = similarity(full, pron + ' ' + form);
    $('#fb').className = 'fb ' + (sc >= 85 ? 'ok' : 'no');
    $('#fb').innerHTML = sc >= 85 ? `صح! <span class="fr">${pron} ${esc(form)}</span> 🎉` : `الصحيح: <span class="fr">${pron} ${esc(form)}</span>`;
    if (sc >= 85) { award(4); confetti(); setTimeout(() => renderDrill(v), 1700); }
  };
  $('#drGo').onclick = check;
  $('#dr').onkeydown = e => { if (e.key === 'Enter') check(); };
  $('#drNext').onclick = () => renderDrill(v);
  $('#dr').focus();
}

/* ---------- GRAMMAR ---------- */
function vGram() {
  app().innerHTML = secHead('القواعد', 'la grammaire', 'كل قاعدة متلخصة في كلمتين بالعربي، وبأمثلة فرنسية تسمعها بصوت واضح.') +
    S.content.grammar.map(g => `
    <div class="acc" data-acc-open>
      <button class="acc-head">
        <span class="num">${g.ord}</span>
        <h3>${esc(g.title_ar)}</h3>
        <span class="fr-t fr">${esc(g.title_fr)}</span>
        <span class="chev">▾</span>
      </button>
      <div class="acc-body"><div class="acc-body-in">
        <p>${esc(g.body_ar)}</p>
        ${g.examples.map(([fr, ar]) => `
          <div class="ex-row"><span class="fr">${esc(fr)}</span><span class="ar">${esc(ar)}</span>${speakBtn(fr, true)}</div>`).join('')}
      </div></div>
    </div>`).join('');
  document.querySelectorAll('.acc-head').forEach(h => h.onclick = () => h.closest('.acc').classList.toggle('open'));
}

/* ---------- QUIZ ---------- */
let quizState = null;
function vQuiz(arg) {
  if (arg) {
    const q = S.content.quizzes.find(x => x.id === +arg);
    if (q) { startQuiz(q); return; }
  }
  app().innerHTML = secHead('التدريب', "s'entraîner", 'اختبارات قصيرة بتصحح فوري، كل إجابة صح بنقط. جمّع نقط واطلع الترتيب!') + `
    <div class="cards">${S.content.quizzes.map(q => `
      <a class="card" style="--c:var(--blue)" href="#/quiz/${q.id}">
        <span class="count">${q.questions.length} أسئلة</span>
        <div class="ic">${IC.quiz}</div><h3>${esc(q.title)}</h3>
        <span class="fr-name">quiz</span><p>جاوب صح وخد ${q.questions.length * 3} نقطة.</p>
      </a>`).join('')}</div>`;
}
function startQuiz(q) {
  quizState = { q, i: 0, score: 0 };
  renderQ();
}
function renderQ() {
  const { q, i } = quizState;
  const raw = q.questions[i];
  const order = raw.choices.map((_, ci) => ci).sort(() => Math.random() - .5);
  const qs = { ...raw, choices: order.map(ci => raw.choices[ci]), answer: order.indexOf(raw.answer) };
  app().innerHTML = secHead(esc(q.title), 'quiz', '') + `
    <div class="qbox">
      <div class="qbar"><i style="width:${(i / q.questions.length) * 100}%"></i></div>
      <div class="qtext">${esc(qs.q)}</div>
      <div class="opts">${qs.choices.map((ch, ci) => `<button class="opt" data-i="${ci}"><span class="fr" style="color:var(--muted)">${'ABCD'[ci]}</span> ${esc(ch)}</button>`).join('')}</div>
      <div class="explain" id="exp"></div>
    </div>`;
  document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const pick = +b.dataset.i, right = qs.answer;
    document.querySelectorAll('.opt').forEach(x => {
      const xi = +x.dataset.i;
      if (xi === right) x.classList.add('right');
      else if (xi === pick) x.classList.add('wrong');
      else x.classList.add('dim');
      x.disabled = true;
    });
    if (pick === right) { quizState.score++; award(3, true); }
    if (qs.explain) { $('#exp').textContent = '💡 ' + qs.explain; $('#exp').classList.add('show'); }
    $('.qbar i').style.width = ((i + 1) / q.questions.length) * 100 + '%';
    setTimeout(() => {
      quizState.i++;
      if (quizState.i < q.questions.length) renderQ(); else finishQuiz();
    }, qs.explain ? 2400 : 1500);
  });
}
function finishQuiz() {
  const { q, score } = quizState;
  const total = q.questions.length, pct = Math.round(score / total * 100);
  const msg = pct === 100 ? 'ممتاز! علامة كاملة 🏆' : pct >= 75 ? 'برافو! مستوى عالي 👏' : pct >= 50 ? 'كويس! راجع الغلط وحاول تاني 💪' : 'متزعلش، اسمع الدروس وحاول من الأول 📚';
  if (pct >= 75) confetti();
  app().innerHTML = `
    <div class="panel score-hero">
      <div class="big">${pct}%</div>
      <p>${msg}<br>جبت ${score} من ${total} · كسبت ${score * 3} نقطة ⭐</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn primary" onclick="startQuiz(S.content.quizzes.find(x=>x.id===${q.id}))">حاول تاني 🔁</button>
        <a class="btn ghost" href="#/quiz">اختبارات تانية</a>
        <a class="btn red" href="#/classement">🏆 الترتيب</a>
      </div>
    </div>`;
}

/* ---------- PDFS ---------- */
function vCours() {
  const pdfs = S.content.pdfs;
  const units = [...new Set(pdfs.map(p => p.unit || 'عام'))];
  app().innerHTML = secHead('الدروس PDF', 'les cours', 'ملفات الشرح من المدرّسة، مرتبة بالوحدات. دوس على أي ملف يفتح على طول.') +
    (pdfs.length ? units.map(u => `
      <div class="unit-h">📂 ${esc(u)}</div>
      ${pdfs.filter(p => (p.unit || 'عام') === u).map(p => `
        <a class="pdf-row" href="/api/pdf?id=${p.id}" target="_blank">
          <span class="pdf-ic">PDF</span>
          <div style="flex:1"><h4>${esc(p.title)}</h4>
          <div class="meta">${(p.size / 1048576).toFixed(1)} ميجا · ${new Date(p.created_at + 'Z').toLocaleDateString('ar-EG')}</div></div>
          <span style="color:var(--red);font-weight:700;font-size:.85rem">افتح ←</span>
        </a>`).join('')}`).join('')
    : `<div class="empty">المدرّسة لسه مرفعتش ملفات.<br>أول ما ترفع شرح PDF هيظهر هنا على طول. 📄</div>`);
}

/* ---------- LEADERBOARD ---------- */
async function vBoard() {
  app().innerHTML = secHead('التحدي', 'le classement', 'أعلى 20 طالب جمعوا نقط من التدريب والكروت والنطق.') + '<div class="panel"><div class="spinner"></div></div>';
  try {
    const { leaderboard } = await api('leaderboard');
    const me = S.student && leaderboard.findIndex(x => x.name === S.student.name);
    $('.panel').innerHTML = leaderboard.length ? leaderboard.map((s, i) => `
      <div class="lb-row"><span class="rank">${i + 1}</span><span class="nm">${esc(s.name)}${S.student && s.name === S.student.name ? ' <span style="color:var(--red);font-size:.75rem">(إنت)</span>' : ''}</span><span class="xp">${s.xp} ⭐</span>${s.streak > 1 ? `<span style="font-size:.8rem">🔥${s.streak}</span>` : ''}</div>
    `).join('') : '<div class="empty">لسه مفيش حد جمّع نقط — كون أول واحد! 🚀</div>';
  } catch (e) { $('.panel').innerHTML = '<div class="empty">مش قادر أجيب الترتيب دلوقتي.</div>'; }
}
