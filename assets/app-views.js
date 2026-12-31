/* ===== Mme Karima v2 — student platform views ===== */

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

function allVocab() {
  const dbVocab = S.content.vocab || [];
  const extra = Array.isArray(window.MME_DICT_EXTRA) ? window.MME_DICT_EXTRA.map((w, idx) => ({ id: 'ex-' + idx, ...w })) : [];
  return [...dbVocab, ...extra];
}

/* ---------- HOME ---------- */
function vHome() {
  const c = S.content;
  applyTheme();
  const vocabAll = allVocab().filter(w => matchesGrade(w.grade));
  const dailyList = (c.daily_lessons || []).filter(d => matchesGrade(d.grade));
  const voiceList = (c.voices || []).filter(v => matchesGrade(v.grade));
  const verbList = (c.verbs || []).filter(v => matchesGrade(v.grade));
  const gramList = (c.grammar || []).filter(g => matchesGrade(g.grade));
  const quizList = (c.quizzes || []).filter(q => matchesGrade(q.grade));
  const pdfList = (c.pdfs || []).filter(p => matchesGrade(p.grade));
  const visibleAnns = (c.announcements || []).filter(a => matchesGrade(a.grade));
  const heroTag = (c.settings && c.settings.hero_tag) || 'الفرنسية <b>بقت سهلة</b> — منهج الثانوية العامة المصرية (أولى وتانية وتالتة ثانوي) مع مدام كريمة.';
  const chips = [
    ['Bonjour', 6, 8, 0], ['Merci', 78, 6, 1.2], ['Le Caire', 4, 38, 2], ['Croissant', 80, 30, .6],
    ['Soleil', 8, 68, 1.6], ['Bac', 84, 62, .3], ['Étoile', 6, 90, 2.4], ['Bravo', 82, 86, 1],
  ];
  const cards = [
    ['#/devoirs', 'مهام وكلمات حصة اليوم', 'Devoirs du jour', 'الكلمات المطلوب حفظها بنطقها والمهام المطلوبة للحصة الجاية.', IC.daily, 'var(--gold)', dailyList.length],
    ['#/mots', 'القاموس والكلمات', 'Dictionnaire', `${vocabAll.length} كلمة بالصوت والبحث السريع وكروت الحفظ.`, IC.mots, 'var(--blue)', vocabAll.length],
    ['#/vocaux', 'التسجيلات الصوتية', 'Notes vocales', 'ريكوردات تلخيص ونطق من مدام كريمة زي الواتساب تمام.', IC.voice, 'var(--green)', voiceList.length],
    ['#/prononciation', 'تدريب النطق', 'La prononciation', 'اسمع واختار، اسمع واكتب، واتكلم والموقع يصححلك.', IC.pron, 'var(--red)', null],
    ['#/verbes', 'تصريف الأفعال', 'La conjugaison', `${verbList.length} فعل مصرفين في 3 أزمنة بالصوت والتدريب.`, IC.conj, 'var(--gold)', verbList.length],
    ['#/grammaire', 'قواعد الفرنساوي', 'La grammaire', 'قواعد صفك الدراسي متلخصة بالعربي وأمثلة مسموعة.', IC.gram, 'var(--green)', gramList.length],
    ['#/quiz', 'الاختبارات', "S'entraîner", `${quizList.length} اختبارات تفاعلية بتصحح فوري وتجمع نقط.`, IC.quiz, 'var(--blue)', quizList.length],
    ['#/cours', 'كتب الثانوية وPDF', 'Livres & Cours', 'كتاب صفك الدراسي وملازم الشرح، تشتغل أوفلاين.', IC.pdf, 'var(--red)', pdfList.length],
    ['#/annonces', 'قسم الإعلانات', 'Annonces', 'مواعيد الحصص، المراجعات، وأهم تنبيهات مدام كريمة.', IC.ann, 'var(--gold)', visibleAnns.length],
  ];
  const mots = ['Bonjour', 'Merci', 'Le Caire', 'Paris', 'Croissant', 'Soleil', 'Étoile', 'Lycée', 'Rêver', 'Chanson', 'Lumière', 'Baccalauréat', 'Voyage', 'Amitié'];
  const topAnn = visibleAnns[0] || null;
  const topDaily = dailyList[0] || null;
  const doneMap = JSON.parse(localStorage.getItem('mme_done_tasks') || '{}');
  const todayTasks = topDaily ? String(topDaily.tasks || '').split('\n').map(s => s.trim()).filter(Boolean) : [];
  const todayWords = topDaily && Array.isArray(topDaily.words) ? topDaily.words : [];
  const todayVoice = topDaily && topDaily.voice_id ? voiceList.find(v => v.id === topDaily.voice_id) : (voiceList[0] || null);
  const showPwaBar = !isStandalone() && localStorage.getItem('mme_hide_pwa') !== '1';

  const todayCardHtml = topDaily ? `
    <div class="daily-hero" style="margin-top:24px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <span style="font-size:1.35rem">📌</span>
        <div style="flex:1">
          <div style="font-size:.78rem;color:var(--gold);font-weight:700">مطلوب منك النهاردة</div>
          <h3 style="font-size:1.12rem;margin:0">${esc(topDaily.title)}</h3>
        </div>
        ${gradeTag(topDaily.grade)}
        ${topDaily.next_date ? `<span class="grade-tag">📅 ${esc(topDaily.next_date)}</span>` : ''}
      </div>
      ${todayVoice ? `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(62,213,152,.10);border:1px solid rgba(62,213,152,.32);margin-bottom:12px">
          <button class="vnote-play" style="width:38px;height:38px;font-size:1rem" data-play-voice="${todayVoice.id}">▶</button>
          <div style="flex:1;min-width:0">
            <div style="font-size:.88rem;font-weight:700">🎙️ ${esc(todayVoice.title)}</div>
            <div class="v-time" style="font-size:.75rem;color:var(--muted)">اسمع شرح/نطق مدام كريمة مباشرة</div>
          </div>
          <a class="btn green sm" href="#/vocaux">كل الريكوردات</a>
        </div>` : ''}
      ${todayTasks.length ? `
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
          ${todayTasks.map((t, idx) => {
            const key = `${topDaily.id}_${idx}`;
            const checked = !!doneMap[key];
            return `<label style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:11px;background:rgba(255,255,255,.05);border:1px solid var(--line);cursor:pointer;${checked ? 'opacity:.6;text-decoration:line-through' : ''}">
              <input type="checkbox" data-home-task="${key}" ${checked ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--green)">
              <span style="flex:1;font-size:.9rem">${esc(t)}</span>
            </label>`;
          }).join('')}
        </div>` : ''}
      ${todayWords.length ? `
        <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px">
          ${todayWords.slice(0, 6).map(w => `<button class="chip" data-say="${encodeURIComponent(w.fr)}" style="padding:5px 11px;font-size:.82rem">🔊 <span class="fr">${esc(w.fr)}</span>${w.ar ? ` — ${esc(w.ar)}` : ''}</button>`).join('')}
        </div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn primary sm" href="#/devoirs">افتح حصة اليوم بالكامل (${todayWords.length} كلمة)</a>
        ${quizList.length ? `<a class="btn ghost sm" href="#/quiz/${quizList[0].id}">⚡ ابدأ اختبار سريع</a>` : ''}
      </div>
    </div>` : `
    <div class="daily-hero" style="margin-top:24px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">
      <div style="flex:1;min-width:220px">
        <div style="font-size:.78rem;color:var(--gold);font-weight:700">📌 خطة مذاكرة النهاردة</div>
        <div style="font-weight:700;font-size:1.04rem;margin-top:2px">ابدأ بـ 10 كلمات من القاموس + تمرين نطق سريع</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn primary sm" href="#/mots">📚 افتح القاموس</a>
        <a class="btn green sm" href="#/prononciation">🎤 درّب نطقك</a>
        ${quizList.length ? `<a class="btn ghost sm" href="#/quiz/${quizList[0].id}">⚡ اختبار</a>` : ''}
      </div>
    </div>`;

  app().innerHTML = `
  <section class="hero">
    <div class="bokeh"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
    ${chips.map(([w, l, t, d]) => `<span class="float-chip" style="left:${l}%;top:${t}%;animation-delay:${d}s" data-say="${encodeURIComponent(w)}">${w}</span>`).join('')}
    <div class="hero-kicker">Apprendre le français · Égypte</div>
    <h1><span class="tri">Mme</span> <span class="rest">Karima</span></h1>
    <p class="hero-tag">${heroTag}</p>
    <div class="eg-badge">🇪🇬 ${gradeLabel(activeGrade())} · ${S.student ? esc(S.student.name) : 'اختر الصف بالأسفل'}</div>
    <div class="hero-cta">
      <a class="btn primary" href="#/devoirs">📝 مهام وكلمات حصة اليوم</a>
      <a class="btn ghost" href="#/mots">افتح القاموس 📚</a>
      <a class="btn green" href="#/vocaux">اسمع الريكوردات 🎙️</a>
      <a class="btn ghost" href="#/quiz">اختبر نفسك ⚡</a>
      ${!S.student ? `<button class="btn red" id="btnJoin">تسجيل الدخول / حساب جديد</button>` : ''}
    </div>
    <p style="margin-top:12px;font-size:.8rem;color:var(--muted)">👆 دوس على أي كلمة فرنسية طايرة تسمع نطقها</p>
  </section>
  <div class="marquee"><div class="marquee-track">${[...mots, ...mots].map(w => `<span data-say="${encodeURIComponent(w)}">${w}</span><i>✦</i>`).join('')}</div></div>
  ${showPwaBar ? `<div class="pwa-bar" id="pwaBanner" style="margin-top:18px">
    <div style="flex:1;min-width:200px"><b>📲 ثبّت المنصة كتطبيق على موبايلك</b><div style="font-size:.8rem;color:var(--ink-soft)">تفتح بضغطة واحدة وتشتغل معاك أوفلاين من غير نت</div></div>
    <button class="btn green sm" id="pwaGo">تثبيت الآن</button>
    <button class="btn ghost sm" id="pwaHide">إخفاء</button>
  </div>` : ''}
  ${topAnn ? `<div class="announce"><div class="stamp">📣</div><p>${esc(topAnn.text)}</p>${gradeTag(topAnn.grade)}</div>` : ''}
  ${todayCardHtml}
  <div class="sec-head" style="justify-content:center;margin-top:36px"><h2>أقسام المنصة</h2><span class="fr-sub">tout est là</span></div>
  <div style="display:flex;justify-content:center">${gradeFilterBar()}</div>
  <div class="cards">
    ${cards.map(([href, t, fr, p, ic, col, n]) => `
      <a class="card" style="--c:${col}" href="${href}">
        ${n !== null ? `<span class="count">${n}</span>` : ''}
        <div class="ic">${ic}</div>
        <h3>${t}</h3><span class="fr-name">${fr}</span><p>${p}</p>
      </a>`).join('')}
  </div>
  <div style="text-align:center;margin-top:32px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
    <a class="btn red" href="#/classement">🏆 شوف ترتيبك في التحدي</a>
    <button class="btn green sm" id="btnOfflinePack">📥 جهّز صفك للأوفلاين</button>
  </div>`;
  if ($('#btnJoin')) $('#btnJoin').onclick = () => showAuthModal('reg');
  if ($('#btnOfflinePack')) $('#btnOfflinePack').onclick = async () => {
    const b = $('#btnOfflinePack');
    if (!navigator.onLine) return toast('لازم تكون متصل بالنت ثواني لتحميل ملفات صفك للأوفلاين');
    b.disabled = true; b.textContent = '⏳ جاري التحضير…';
    const res = await cacheStudentMedia(activeGrade(), (done, total) => { b.textContent = `⏳ ${done}/${total}`; });
    b.disabled = false; b.textContent = '✅ جاهز أوفلاين';
    toast(`تم حفظ ${res.ok} ملف ومحتوى صفك للأوفلاين ✅`, true);
  };
  if ($('#pwaGo')) $('#pwaGo').onclick = triggerInstallPwa;
  if ($('#pwaHide')) $('#pwaHide').onclick = () => { localStorage.setItem('mme_hide_pwa', '1'); syncInstallUi(); };
  document.querySelectorAll('[data-home-task]').forEach(cb => cb.onchange = () => {
    const map = JSON.parse(localStorage.getItem('mme_done_tasks') || '{}');
    const was = !!map[cb.dataset.homeTask];
    map[cb.dataset.homeTask] = cb.checked;
    localStorage.setItem('mme_done_tasks', JSON.stringify(map));
    if (cb.checked && !was) award(3);
    vHome();
  });
  document.querySelectorAll('.daily-hero [data-play-voice]').forEach(btn => btn.onclick = () => playVoiceInline(btn));
  syncInstallUi();
  if (!S.student) setTimeout(() => showAuthModal('reg'), 900);
}

/* ---------- VOCAB & COMPREHENSIVE DICTIONARY ---------- */
let motState = { theme: 'الكل', idx: 0, mode: 'dict', known: JSON.parse(localStorage.getItem('mme_known') || '[]'), q: '' };

function vMots() {
  const wordsAll = allVocab().filter(w => matchesGrade(w.grade));
  const themes = ['الكل', ...new Set(wordsAll.map(v => v.theme))];
  if (!themes.includes(motState.theme)) motState.theme = 'الكل';

  app().innerHTML = secHead('القاموس والكلمات', 'le grand dictionnaire', `${wordsAll.length} كلمة شاملة منهج الثانوية العامة — دوّر بالعربي أو بالفرنسي أو ذاكر بالكروت.`) +
    gradeFilterBar() + `
    <div class="chips" style="margin-bottom:10px">
      <button class="chip ${motState.mode === 'dict' ? 'on' : ''}" data-mode="dict">📖 القاموس الشامل</button>
      <button class="chip ${motState.mode === 'cards' ? 'on' : ''}" data-mode="cards">🃏 كروت الحفظ</button>
      <button class="chip ${motState.mode === 'match' ? 'on' : ''}" data-mode="match">🎯 لعبة التوصيل</button>
    </div>
    <div class="chips">${themes.map(t => `<button class="chip ${t === motState.theme ? 'on' : ''}" data-theme="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div id="motBody"></div>`;

  document.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { motState.theme = b.dataset.theme; motState.idx = 0; vMots(); });
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { motState.mode = b.dataset.mode; vMots(); });
  if (motState.mode === 'cards') renderCards(wordsAll);
  else if (motState.mode === 'match') renderMatch(wordsAll);
  else renderDict(wordsAll);
}

function filteredWords(wordsAll) {
  return motState.theme === 'الكل' ? wordsAll : wordsAll.filter(v => v.theme === motState.theme);
}

function renderCards(wordsAll) {
  const words = filteredWords(wordsAll);
  if (!words.length) { $('#motBody').innerHTML = '<div class="empty">مفيش كلمات في الفلتر ده.</div>'; return; }
  const w = words[motState.idx % words.length];
  const known = motState.known.includes(w.id);
  $('#motBody').innerHTML = `
    <div class="flash-stage">
      <div class="flash" id="flash">
        <div class="flash-inner">
          <div class="face">
            <span class="fr fr-word">${esc(w.fr)}</span>
            ${w.pos ? `<span class="grade-tag">${esc(w.pos)}</span>` : ''}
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
      <div class="flash-progress">${motState.idx % words.length + 1} / ${words.length} · ${esc(w.theme)}</div>
    </div>`;
  const fl = $('#flash');
  fl.onclick = e => { if (!e.target.closest('[data-say]')) fl.classList.toggle('flip'); };
  $('#next').onclick = () => { motState.idx = (motState.idx + 1) % words.length; renderCards(wordsAll); };
  $('#prev').onclick = () => { motState.idx = (motState.idx - 1 + words.length) % words.length; renderCards(wordsAll); };
  $('#shuf').onclick = () => { motState.idx = Math.floor(Math.random() * words.length); renderCards(wordsAll); };
  $('#know').onclick = () => {
    if (!motState.known.includes(w.id)) {
      motState.known.push(w.id);
      localStorage.setItem('mme_known', JSON.stringify(motState.known));
      award(2);
    }
    motState.idx = (motState.idx + 1) % words.length;
    renderCards(wordsAll);
  };
}

function renderDict(wordsAll) {
  const base = filteredWords(wordsAll);
  const qNorm = norm(motState.q);
  const list = base.filter(w => !qNorm || norm(w.fr).includes(qNorm) || (w.ar || '').includes(motState.q.trim()));
  const shown = list.slice(0, 120);
  $('#motBody').innerHTML = `
    <div class="search-box">🔎 <input id="vq" placeholder="ابحث في ${base.length} كلمة (بالفرنسي أو العربي، حتى من غير accents)…" value="${esc(motState.q)}"></div>
    <div style="font-size:.8rem;color:var(--muted);margin-bottom:10px">عرض ${shown.length} من ${list.length} كلمة</div>
    <div class="vlist">${shown.map(w => `
      <div class="vrow ${motState.known.includes(w.id) ? 'known' : ''}">
        <span class="fr fr-w">${esc(w.fr)}</span>
        ${w.pos ? `<span class="pos-tag fr">${esc(w.pos)}</span>` : ''}
        <span class="ar-w">${esc(w.ar)}</span>
        ${speakBtn(w.fr, true)}
      </div>`).join('') || '<div class="empty">مفيش نتايج مطابقة</div>'}</div>`;
  $('#vq').oninput = e => {
    motState.q = e.target.value;
    renderDict(wordsAll);
    const inp = $('#vq'); inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length;
  };
}

function renderMatch(wordsAll) {
  const pool = filteredWords(wordsAll).sort(() => Math.random() - .5).slice(0, 5);
  if (pool.length < 3) { $('#motBody').innerHTML = '<div class="empty">محتاج 3 كلمات على الأقل في القسم ده.</div>'; return; }
  const left = [...pool].sort(() => Math.random() - .5);
  const right = [...pool].sort(() => Math.random() - .5);
  let pickL = null, matched = 0;

  $('#motBody').innerHTML = `
    <div class="panel">
      <div class="qtext">وصّل كل كلمة فرنسية بمعناها بالعربي 🎯</div>
      <div class="grid2">
        <div id="mL" style="display:flex;flex-direction:column;gap:8px">${left.map(w => `<button class="opt fr" data-id="${esc(w.id)}">${esc(w.fr)}</button>`).join('')}</div>
        <div id="mR" style="display:flex;flex-direction:column;gap:8px">${right.map(w => `<button class="opt" data-id="${esc(w.id)}">${esc(w.ar)}</button>`).join('')}</div>
      </div>
    </div>`;
  $('#mL').onclick = e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    $('#mL').querySelectorAll('.opt').forEach(x => x.style.borderColor = '');
    b.style.borderColor = 'var(--gold)';
    pickL = b;
  };
  $('#mR').onclick = e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled || !pickL) return;
    if (b.dataset.id === pickL.dataset.id) {
      b.classList.add('right'); pickL.classList.add('right');
      b.disabled = pickL.disabled = true;
      pickL = null; matched++;
      if (matched === pool.length) { award(5); confetti(); setTimeout(() => renderMatch(wordsAll), 1400); }
    } else {
      b.classList.add('wrong');
      setTimeout(() => b.classList.remove('wrong'), 450);
    }
  };
}

/* ---------- WHATSAPP-STYLE VOICE NOTES ---------- */
let curAudio = null, curBtn = null;
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function playVoiceInline(btn) {
  const id = btn.dataset.playVoice;
  const wrap = btn.closest('.vnote-card, .daily-hero, .panel');
  if (curAudio && curAudio.datasetId === id) {
    if (curAudio.paused) { curAudio.play(); btn.textContent = '⏸'; }
    else { curAudio.pause(); btn.textContent = '▶'; }
    return;
  }
  if (curAudio) { curAudio.pause(); if (curBtn) curBtn.textContent = '▶'; }
  const a = new Audio(apiUrl(`voice?id=${id}`));
  a.datasetId = id;
  a.volume = 1;
  const spdBtn = wrap ? $('[data-spd]', wrap) : null;
  a.playbackRate = spdBtn ? (parseFloat(spdBtn.textContent) || 1) : 1;
  curAudio = a; curBtn = btn;
  btn.textContent = '⏳';
  const waveBars = wrap ? wrap.querySelectorAll('.vnote-wave i') : [];
  const waveBox = wrap ? $('.vnote-wave', wrap) : null;
  const timeEl = wrap ? $('.v-time', wrap) : null;
  if (waveBox) {
    waveBox.onclick = e => {
      if (!a.duration || !isFinite(a.duration)) return;
      const r = waveBox.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      a.currentTime = pct * a.duration;
    };
  }
  a.onplaying = () => { btn.textContent = '⏸'; };
  a.ontimeupdate = () => {
    if (!a.duration || !isFinite(a.duration)) return;
    const pct = a.currentTime / a.duration;
    const n = Math.floor(pct * waveBars.length);
    waveBars.forEach((b, idx) => b.classList.toggle('played', idx <= n));
    if (timeEl) timeEl.textContent = `${fmtTime(a.currentTime)} / ${fmtTime(a.duration)}`;
  };
  a.onended = () => { btn.textContent = '▶'; waveBars.forEach(b => b.classList.remove('played')); award(2, true); };
  a.onerror = () => { btn.textContent = '▶'; toast('تعذّر تشغيل التسجيل'); };
  a.play().catch(() => { btn.textContent = '▶'; });
}
function vVocaux() {
  const list = (S.content.voices || []).filter(v => matchesGrade(v.grade));
  const bars = [35, 65, 90, 45, 80, 55, 95, 40, 75, 60, 85, 50, 70, 90, 45, 65, 80, 55, 40, 70];
  app().innerHTML = secHead('التسجيلات الصوتية', 'notes vocales', 'فويس نوتات تلخيص ونطق من مدام كريمة — اسمعها بسرعة 1x أو 1.5x وحتى أوفلاين.') +
    gradeFilterBar() +
    (list.length ? list.map(v => `
      <div class="vnote-card" data-vid="${v.id}">
        <button class="vnote-play" data-play-voice="${v.id}" aria-label="تشغيل">▶</button>
        <div class="vnote-main">
          <div class="vnote-top">
            <span class="vnote-title">${esc(v.title)}</span>
            <span class="grade-tag">${esc(v.category)}</span>
            ${gradeTag(v.grade)}
          </div>
          <div class="vnote-wave">${bars.map(h => `<i style="height:${h}%"></i>`).join('')}</div>
          <div class="vnote-meta">
            <span class="v-time">${fmtTime(v.duration)} · ${(v.size / 1024).toFixed(0)} KB</span>
            <button class="spd-btn" data-spd="${v.id}">1x</button>
          </div>
        </div>
      </div>`).join('')
    : '<div class="empty">لسه مدام كريمة منزلتش ريكوردات صوتية للصف ده.<br>أول ما تسجل فويس نوت هيظهر هنا زي الواتساب 🎙️</div>');

  document.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => {
    const spds = [1, 1.25, 1.5, 2];
    const cur = parseFloat(b.textContent) || 1;
    const nxt = spds[(spds.indexOf(cur) + 1) % spds.length];
    b.textContent = nxt + 'x';
    if (curAudio && curAudio.datasetId === b.dataset.spd) curAudio.playbackRate = nxt;
  });

  document.querySelectorAll('[data-play-voice]').forEach(btn => btn.onclick = () => playVoiceInline(btn));
}

/* ---------- PRONUNCIATION ---------- */
let pronMode = 'listen';
function vPron() {
  app().innerHTML = secHead('النطق', 'la prononciation', 'اسمع واختار، اسمع واكتب، أو اتكلم والموقع يصححلك.') + `
    <div class="chips">
      <button class="chip ${pronMode === 'listen' ? 'on' : ''}" data-pm="listen">🎧 اسمع واختار</button>
      <button class="chip ${pronMode === 'dictee' ? 'on' : ''}" data-pm="dictee">✍️ اسمع واكتب</button>
      <button class="chip ${pronMode === 'speak' ? 'on' : ''}" data-pm="speak">🎤 اتكلم</button>
    </div>
    <div class="qbox" id="pronBody"></div>`;
  document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { pronMode = b.dataset.pm; vPron(); });
  ({ listen: pronListen, dictee: pronDictee, speak: pronSpeak })[pronMode]();
}
const pickWords = n => [...allVocab().filter(w => matchesGrade(w.grade))].sort(() => Math.random() - .5).slice(0, n);
function pronListen() {
  const pool = pickWords(5);
  const w = pool[0];
  if (!w) { $('#pronBody').innerHTML = '<div class="empty">مفيش كلمات متاحة.</div>'; return; }
  const opts = pool.slice(0, 4).sort(() => Math.random() - .5);
  $('#pronBody').innerHTML = `
    <div class="qtext">اسمع الكلمة واختار معناها 🔊</div>
    <div style="text-align:center;margin-bottom:18px"><button class="speak-btn" style="font-size:1rem;padding:12px 24px" data-say="${encodeURIComponent(w.fr)}">🔊 اسمع</button></div>
    <div class="opts">${opts.map(o => `<button class="opt" data-id="${esc(o.id)}">${esc(o.ar)}</button>`).join('')}</div>
    <div class="fb" id="fb"></div>`;
  setTimeout(() => speakFr(w.fr), 350);
  document.querySelectorAll('#pronBody .opt').forEach(b => b.onclick = () => {
    const ok = b.dataset.id === String(w.id);
    document.querySelectorAll('#pronBody .opt').forEach(x => { if (x.dataset.id === String(w.id)) x.classList.add('right'); else if (x === b && !ok) x.classList.add('wrong'); else x.classList.add('dim'); x.disabled = true; });
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'no');
    $('#fb').innerHTML = ok ? `أحسنت! <span class="fr">${esc(w.fr)}</span> = ${esc(w.ar)}` : `الصح: <span class="fr">${esc(w.fr)}</span> = ${esc(w.ar)}`;
    if (ok) award(3);
    setTimeout(pronListen, 1600);
  });
}
function pronDictee() {
  const w = pickWords(1)[0];
  if (!w) return;
  $('#pronBody').innerHTML = `
    <div class="qtext">اسمع واكتب اللي سمعته بالفرنسي ✍️</div>
    <div style="text-align:center;margin-bottom:16px"><button class="speak-btn" style="font-size:1rem;padding:12px 24px" data-say="${encodeURIComponent(w.fr)}">🔊 اسمع</button></div>
    <div class="answer-row"><input id="dic" class="fr" placeholder="écris ici…" autocomplete="off" dir="ltr"><button class="btn primary sm" id="chk">تصحيح</button></div>
    ${accentRow('dic')}
    <div class="fb" id="fb"></div>`;
  setTimeout(() => speakFr(w.fr), 350);
  const check = () => {
    const v = $('#dic').value; if (!v.trim()) return;
    const sc = similarity(v, w.fr);
    $('#fb').className = 'fb ' + (sc >= 85 ? 'ok' : 'no');
    $('#fb').innerHTML = sc >= 85 ? `ممتاز! 👏 <span class="fr">${esc(w.fr)}</span>` : `ليها ${sc}% — الصحيح: <span class="fr">${esc(w.fr)}</span> (${esc(w.ar)})`;
    if (sc >= 85) { award(5); setTimeout(pronDictee, 1800); }
  };
  $('#chk').onclick = check;
  $('#dic').onkeydown = e => { if (e.key === 'Enter') check(); };
}
function pronSpeak() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const w = pickWords(1)[0];
  if (!w) return;
  if (!SR) {
    $('#pronBody').innerHTML = `<div class="empty">متصفحك مش بيدعم التعرف على الصوت — جرب متصفح Chrome.</div>
      <div class="qtext"><span class="fr" style="font-size:1.7rem">${esc(w.fr)}</span><br><br>${speakBtn(w.fr)}</div>`;
    return;
  }
  $('#pronBody').innerHTML = `
    <div class="qtext">اقرا الكلمة دي بصوت عالي 🎤</div>
    <div style="text-align:center">
      <span class="fr" style="font-family:'Fraunces',serif;font-size:1.9rem;font-weight:600">${esc(w.fr)}</span>
      <p style="color:var(--muted);font-size:.9rem;margin-top:6px">${esc(w.ar)}</p>
      ${speakBtn(w.fr)}
      <button class="mic-btn" id="mic">🎤</button>
      <div class="fb" id="fb"></div>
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
      $('#fb').innerHTML = sc >= 70 ? `نطقك ممتاز! ${sc}% 👏` : `قريب (${sc}%) — سمعت "<span class="fr">${esc(said[0])}</span>"`;
      if (sc >= 70) { award(5); setTimeout(pronSpeak, 2000); }
    };
    r.onerror = () => { $('#mic').classList.remove('rec'); toast('متسمعتش، حاول تاني'); };
    r.onend = () => $('#mic').classList.remove('rec');
    r.start();
  };
}

/* ---------- VERBS ---------- */
let verbState = { id: null, tense: 'present', drill: false };
function vVerbes() {
  const list = (S.content.verbs || []).filter(v => matchesGrade(v.grade));
  if (!list.length) { app().innerHTML = secHead('التصريفات', 'la conjugaison') + gradeFilterBar() + '<div class="empty">مفيش أفعال في الصف ده.</div>'; return; }
  if (!verbState.id || !list.some(x => x.id === verbState.id)) verbState.id = list[0].id;
  const v = list.find(x => x.id === verbState.id) || list[0];
  const tenses = [['present', 'المضارع'], ['passe_compose', 'الماضي المركب'], ['futur', 'المستقبل']];
  app().innerHTML = secHead('التصريفات', 'la conjugaison', 'اختار الفعل وشوف تصريفه بالصوت.') + gradeFilterBar() + `
    <div class="verb-grid">${list.map(x => `
      <button class="verb-btn ${x.id === v.id ? 'on' : ''}" data-v="${x.id}">
        <span class="fr">${esc(x.infinitive)}</span><span class="ar">${esc(x.ar)}</span>
      </button>`).join('')}</div>
    <div class="panel" style="margin-top:18px">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <span class="fr" style="font-family:'Fraunces',serif;font-size:1.9rem;font-weight:700">${esc(v.infinitive)}</span>
        <span style="color:var(--ink-soft)">${esc(v.ar)}</span>
        ${speakBtn(v.infinitive, true)}
        ${v.grp ? `<span class="grade-tag">${esc(v.grp)}</span>` : ''}
      </div>
      <div class="tabs">
        ${tenses.map(([k, t]) => `<button class="tab ${verbState.tense === k && !verbState.drill ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}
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
  verbState.drill ? renderDrill(v) : renderConj(v);
}
function renderConj(v) {
  const t = v.data[verbState.tense] || v.data.present || {};
  $('#conjBody').innerHTML = `<table class="conj-table">
    <tr><th>الضمير</th><th>التصريف</th><th></th></tr>
    ${Object.entries(t).map(([p, f]) => `<tr><td class="fr" style="color:var(--muted)">${esc(p)}</td><td><span class="fr">${esc(f)}</span></td><td>${speakBtn(p + ' ' + f, true)}</td></tr>`).join('')}
  </table>`;
}
function renderDrill(v) {
  const tenses = Object.keys(v.data || {});
  const tense = tenses[Math.floor(Math.random() * tenses.length)] || 'present';
  const entries = Object.entries(v.data[tense] || {});
  if (!entries.length) return;
  const [pron, form] = entries[Math.floor(Math.random() * entries.length)];
  $('#conjBody').innerHTML = `
    <div class="qtext" style="margin-top:10px">صَرِّف: <span class="fr" style="color:var(--red);font-weight:700">${esc(v.infinitive)}</span>
      مع <span class="fr" style="color:var(--blue);font-weight:700">${esc(pron)}</span>
      <span style="font-size:.84rem;color:var(--muted)">(${({ present: 'مضارع', passe_compose: 'ماضي مركب', futur: 'مستقبل' })[tense] || tense})</span></div>
    <div class="answer-row"><input id="dr" class="fr" placeholder="${esc(pron)} …" autocomplete="off" dir="ltr"><button class="btn primary sm" id="drGo">تأكد</button></div>
    ${accentRow('dr')}
    <div class="fb" id="fb"></div>
    <div style="text-align:center;margin-top:10px"><button class="btn ghost sm" id="drNext">سؤال تاني ⚡</button></div>`;
  const check = () => {
    const val = $('#dr').value; if (!val.trim()) return;
    const full = norm(val).startsWith(norm(pron)) ? val : pron + ' ' + val;
    const sc = similarity(full, pron + ' ' + form);
    $('#fb').className = 'fb ' + (sc >= 85 ? 'ok' : 'no');
    $('#fb').innerHTML = sc >= 85 ? `صح! <span class="fr">${esc(pron)} ${esc(form)}</span> 🎉` : `الصحيح: <span class="fr">${esc(pron)} ${esc(form)}</span>`;
    if (sc >= 85) { award(4); confetti(); setTimeout(() => renderDrill(v), 1600); }
  };
  $('#drGo').onclick = check;
  $('#dr').onkeydown = e => { if (e.key === 'Enter') check(); };
  $('#drNext').onclick = () => renderDrill(v);
}

/* ---------- GRAMMAR ---------- */
function vGram() {
  const list = (S.content.grammar || []).filter(g => matchesGrade(g.grade));
  app().innerHTML = secHead('القواعد', 'la grammaire', 'قواعد منهج الثانوية العامة متلخصة بالعربي وبأمثلة مسموعة.') + gradeFilterBar() +
    (list.length ? list.map((g, i) => `
    <div class="acc">
      <button class="acc-head">
        <span class="num">${g.ord || i + 1}</span>
        <h3>${esc(g.title_ar)}</h3>
        ${gradeTag(g.grade)}
        <span class="fr-t fr">${esc(g.title_fr)}</span>
        <span class="chev">▾</span>
      </button>
      <div class="acc-body"><div class="acc-body-in">
        <p>${esc(g.body_ar)}</p>
        ${(g.examples || []).map(([fr, ar]) => `<div class="ex-row"><span class="fr">${esc(fr)}</span><span class="ar">${esc(ar)}</span>${speakBtn(fr, true)}</div>`).join('')}
      </div></div>
    </div>`).join('') : '<div class="empty">مفيش قواعد مضافة للصف ده لسه.</div>');
  document.querySelectorAll('.acc-head').forEach(h => h.onclick = () => h.closest('.acc').classList.toggle('open'));
}

/* ---------- QUIZ ---------- */
let quizState = null;
function vQuiz(arg) {
  if (arg) {
    const q = (S.content.quizzes || []).find(x => x.id === +arg);
    if (q) { startQuiz(q); return; }
  }
  const list = (S.content.quizzes || []).filter(q => matchesGrade(q.grade));
  app().innerHTML = secHead('التدريب والاختبارات', "s'entraîner", 'اختبارات بتصحح فوري وتديك نقاط وتطلعك في الترتيب!') + gradeFilterBar() + `
    <div class="cards">${list.map(q => `
      <a class="card" style="--c:var(--blue)" href="#/quiz/${q.id}">
        <span class="count">${q.questions.length} أسئلة</span>
        <div class="ic">${IC.quiz}</div><h3>${esc(q.title)}</h3>
        <span class="fr-name">${gradeLabel(q.grade)}</span><p>جاوب صح وخد ${q.questions.length * 3} نقطة.</p>
      </a>`).join('') || '<div class="empty">مفيش اختبارات للصف ده لسه.</div>'}</div>`;
}
function startQuiz(q) { quizState = { q, i: 0, score: 0 }; renderQ(); }
function renderQ() {
  const { q, i } = quizState;
  const raw = q.questions[i];
  const order = raw.choices.map((_, ci) => ci).sort(() => Math.random() - .5);
  const qs = { ...raw, choices: order.map(ci => raw.choices[ci]), answer: order.indexOf(raw.answer) };
  app().innerHTML = secHead(esc(q.title), gradeLabel(q.grade), '') + `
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
    setTimeout(() => { quizState.i++; if (quizState.i < q.questions.length) renderQ(); else finishQuiz(); }, qs.explain ? 2100 : 1300);
  });
}
function finishQuiz() {
  const { q, score } = quizState;
  const total = q.questions.length, pct = Math.round(score / total * 100);
  const msg = pct === 100 ? 'ممتاز! درجة نهائية 🏆' : pct >= 75 ? 'برافو! مستوى عالي 👏' : pct >= 50 ? 'كويس! راجع الغلط وحاول تاني 💪' : 'اسمع الريكوردات وراجع الكلمات وحاول تاني 📚';
  if (pct >= 75) confetti();
  app().innerHTML = `
    <div class="panel score-hero">
      <div class="big">${pct}%</div>
      <p>${msg}<br>جبت ${score} من ${total} · كسبت ${score * 3} نقطة ⭐</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn primary" id="retryQ">حاول تاني 🔁</button>
        <a class="btn ghost" href="#/quiz">اختبارات تانية</a>
        <a class="btn red" href="#/classement">🏆 الترتيب</a>
      </div>
    </div>`;
  $('#retryQ').onclick = () => startQuiz(q);
}

/* ---------- BOOKS & PDFs ---------- */
function vCours() {
  const list = (S.content.pdfs || []).filter(p => matchesGrade(p.grade));
  const books = list.filter(p => p.kind === 'book');
  const lessons = list.filter(p => p.kind !== 'book');

  const renderGroup = (items, isBook) => items.map(p => {
    const href = p.external_url ? p.external_url : apiUrl(`pdf?id=${p.id}`);
    return `<a class="pdf-row" href="${esc(href)}" target="_blank" rel="noopener">
      <span class="pdf-ic ${isBook ? 'book' : ''}">${isBook ? '📚' : 'PDF'}</span>
      <div style="flex:1">
        <h4>${esc(p.title)} ${gradeTag(p.grade)}</h4>
        <div class="meta">${p.unit ? esc(p.unit) + ' · ' : ''}${p.size ? (p.size / 1048576).toFixed(1) + ' ميجا' : 'رابط خارجي'}</div>
      </div>
      <span style="color:var(--red);font-weight:700;font-size:.85rem">افتح ←</span>
    </a>`;
  }).join('');

  app().innerHTML = secHead('كتب الثانوية العامة والملازم', 'livres & cours PDF', 'كتب المنهج وملازم مدام كريمة مرتبة بالصف والوحدة — أول ما تفتحها بتتحفظ أوفلاين.') + gradeFilterBar() +
    (list.length ? `
      ${books.length ? `<div class="unit-h">📚 كتب الثانوية العامة</div>${renderGroup(books, true)}` : ''}
      ${lessons.length ? `<div class="unit-h">📄 ملازم وشرح مدام كريمة</div>${renderGroup(lessons, false)}` : ''}
    ` : '<div class="empty">لسه مفيش كتب أو ملازم مرفوعة للصف ده 📄</div>');
}

/* ---------- DAILY LESSON TASKS & WORDS ---------- */
function vDevoirs() {
  const list = (S.content.daily_lessons || []).filter(d => matchesGrade(d.grade));
  const doneMap = JSON.parse(localStorage.getItem('mme_done_tasks') || '{}');

  app().innerHTML = secHead('مهام وكلمات حصة اليوم', 'devoirs & mots du jour', 'الكلمات المطلوب حفظها بنطقها الصحيح والمطلوب منك تجهيزه للحصة الجاية من مدام كريمة.') +
    gradeFilterBar() +
    (list.length ? list.map(d => {
      const taskLines = String(d.tasks || '').split('\n').map(s => s.trim()).filter(Boolean);
      const words = Array.isArray(d.words) ? d.words : [];
      return `<div class="panel" style="margin-bottom:16px">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <h3 style="font-size:1.18rem;flex:1">${esc(d.title)}</h3>
          ${gradeTag(d.grade)}
          ${d.next_date ? `<span class="grade-tag">📅 الحصة الجاية: ${esc(d.next_date)}</span>` : ''}
        </div>
        ${d.voice_id ? `
          <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(62,213,152,.10);border:1px solid rgba(62,213,152,.32);margin-bottom:14px">
            <button class="vnote-play" style="width:40px;height:40px;font-size:1rem" data-play-voice="${d.voice_id}">▶</button>
            <div style="flex:1">
              <div style="font-size:.9rem;font-weight:700">🎙️ تسجيل شرح ونطق الحصة</div>
              <div class="v-time" style="font-size:.76rem;color:var(--muted)">دوسي تشغيل لسماع صوت مدام كريمة</div>
            </div>
          </div>` : ''}
        ${taskLines.length ? `
          <div style="margin-bottom:14px">
            <div style="font-size:.88rem;font-weight:700;color:var(--gold);margin-bottom:8px">✅ المطلوب للحصة الجاية:</div>
            <div style="display:flex;flex-direction:column;gap:7px">
              ${taskLines.map((t, idx) => {
                const key = `${d.id}_${idx}`;
                const checked = !!doneMap[key];
                return `<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--line);cursor:pointer;${checked ? 'opacity:.65;text-decoration:line-through' : ''}">
                  <input type="checkbox" data-task-key="${key}" ${checked ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--green)">
                  <span style="flex:1;font-size:.94rem">${esc(t)}</span>
                </label>`;
              }).join('')}
            </div>
          </div>` : ''}
        ${words.length ? `
          <div>
            <div style="font-size:.88rem;font-weight:700;color:var(--blue);margin-bottom:8px">🗣️ الكلمات المطلوب حفظها (${words.length} كلمة — دوس تسمع النطق):</div>
            <div class="vlist">
              ${words.map(w => `
                <div class="vrow">
                  <span class="fr fr-w">${esc(w.fr)}</span>
                  <span class="ar-w">${esc(w.ar || '')}</span>
                  ${speakBtn(w.fr, true)}
                </div>`).join('')}
            </div>
          </div>` : ''}
      </div>`;
    }).join('')
    : '<div class="empty">لسه مدام كريمة منزلتش مهام لحصة النهاردة.<br>أول ما تنزل المهام والكلمات هتظهر هنا فورًا 📝</div>');

  document.querySelectorAll('[data-play-voice]').forEach(btn => btn.onclick = () => playVoiceInline(btn));
  document.querySelectorAll('[data-task-key]').forEach(cb => cb.onchange = () => {
    const map = JSON.parse(localStorage.getItem('mme_done_tasks') || '{}');
    const was = !!map[cb.dataset.taskKey];
    map[cb.dataset.taskKey] = cb.checked;
    localStorage.setItem('mme_done_tasks', JSON.stringify(map));
    if (cb.checked && !was) award(3);
    vDevoirs();
  });
}

/* ---------- ANNOUNCEMENTS ---------- */
function vAnnonces() {
  const list = (S.content.announcements || []).filter(a => matchesGrade(a.grade));
  app().innerHTML = secHead('قسم الإعلانات', 'annonces', 'كل تنبيهات مدام كريمة ومواعيد المراجعات والامتحانات.') + gradeFilterBar() +
    (list.length ? list.map(a => `
      <div class="announce" style="margin-bottom:12px">
        <div class="stamp">${a.pinned ? '📌' : '📣'}</div>
        <p>${esc(a.text)}<br><span style="font-size:.75rem;color:var(--muted)">${new Date(a.created_at + 'Z').toLocaleDateString('ar-EG')}</span></p>
        ${gradeTag(a.grade)}
      </div>`).join('') : '<div class="empty">مفيش إعلانات جديدة دلوقتي 📣</div>');
}

/* ---------- LEADERBOARD & PROFILE ---------- */
async function vBoard() {
  const ag = activeGrade();
  app().innerHTML = secHead('التحدي والترتيب', 'le classement', 'أوائل الطلبة في المنصة — جمّع نقط من القاموس والريكوردات والاختبارات!') + gradeFilterBar() + '<div class="panel"><div class="spinner"></div></div>';
  const cacheKey = 'mme_lb_' + ag;
  let leaderboard = null, offlineUsed = false;
  try {
    const q = ['1', '2', '3'].includes(ag) ? `?grade=${ag}` : '';
    const r = await api('leaderboard' + q);
    leaderboard = r.leaderboard || [];
    localStorage.setItem(cacheKey, JSON.stringify(leaderboard));
  } catch {
    try { leaderboard = JSON.parse(localStorage.getItem(cacheKey) || 'null'); offlineUsed = true; } catch { leaderboard = null; }
  }
  if (!leaderboard) {
    $('.panel').innerHTML = '<div class="empty">افتح صفحة الترتيب مرة بالنت الأول وهتتحفظ معاك أوفلاين.</div>';
    return;
  }
  $('.panel').innerHTML = (offlineUsed ? '<div style="margin-bottom:10px;text-align:center"><span class="grade-tag g2">📦 عرض آخر ترتيب محفوظ أوفلاين</span></div>' : '') +
    (leaderboard.length ? leaderboard.map((s, i) => `
      <div class="lb-row">
        <span class="rank">${i + 1}</span>
        <span class="nm">${esc(s.name)} ${gradeTag(s.grade)} ${S.student && s.name === S.student.name ? ' <span style="color:var(--red);font-size:.75rem">(إنت)</span>' : ''}</span>
        <span class="xp">${s.xp} ⭐</span>
        ${s.streak > 1 ? `<span style="font-size:.8rem">🔥${s.streak}</span>` : ''}
      </div>`).join('') : '<div class="empty">لسه مفيش طلبة في الترتيب هنا — كون أول واحد! 🚀</div>');
}
