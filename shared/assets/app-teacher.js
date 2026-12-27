/* ===== Mme Karima — teacher panel (tile home + full sections) ===== */
function vTeacher() {
  if (!S.teacherToken) return teacherLogin();
  teacherDash();
}
function teacherLogin() {
  app().innerHTML = secHead('دخول المدرّسة', 'espace prof', 'المنطقة دي خاصة بـ Mme Karima بس.') + `
    <div class="panel" style="max-width:420px;margin:auto">
      <div class="field"><label>كلمة السر</label>
      <input type="password" id="tp" placeholder="••••••••"></div>
      <button class="btn primary" style="width:100%;justify-content:center" id="tGo">دخول</button>
      <div class="msg" id="tMsg"></div>
    </div>`;
  const go = async () => {
    try {
      const r = await api('teacher/login', { method: 'POST', body: { password: $('#tp').value } });
      S.teacherToken = r.token;
      sessionStorage.setItem('mme_teacher', r.token);
      teacherDash();
    } catch (e) { $('#tMsg').className = 'msg no'; $('#tMsg').textContent = e.message; }
  };
  $('#tGo').onclick = go;
  $('#tp').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#tp').focus();
}

let T_OV = null;

const T_SECTIONS = [
  ['pdf', '📄', 'الدروس PDF'],
  ['vocab', '✍️', 'كلمة جديدة'],
  ['quiz', '⚡', 'سؤال اختبار'],
  ['verb', '🎬', 'فعل جديد'],
  ['grammar', '📖', 'قاعدة جديدة'],
  ['announce', '📣', 'إعلان للطلبة'],
  ['manage', '🗂️', 'إدارة المحتوى'],
  ['students', '👩‍🎓', 'الطلبة'],
  ['settings', '⚙️', 'شكل الموقع'],
  ['password', '🔑', 'كلمة السر'],
];

async function teacherDash(section) {
  app().innerHTML = '<div class="spinner"></div>';
  let ov;
  try { ov = await api('teacher/overview'); }
  catch (e) { S.teacherToken = null; sessionStorage.removeItem('mme_teacher'); return teacherLogin(); }
  T_OV = ov;
  if (!section) return teacherHome(ov);
  teacherSection(section);
}

function teacherHome(ov) {
  const counts = {
    pdf: (S.content.pdfs || []).length + ' درس',
    vocab: S.content.vocab.length + ' كلمة',
    quiz: S.content.quizzes.length + ' اختبار',
    verb: S.content.verbs.length + ' فعل',
    grammar: S.content.grammar.length + ' قاعدة',
    students: ov.students.length + ' طالب',
  };
  app().innerHTML = secHead('لوحة المدرّسة', 'tableau de bord', 'دوسي على أي جزء يفتح لوحده — من غير زحمة.') + `
    <div class="t-stats">
      <div class="t-stat"><b>${ov.students.length}</b><span>طالب مسجّل</span></div>
      <div class="t-stat"><b>${ov.counts.vocab}</b><span>كلمة</span></div>
      <div class="t-stat"><b>${ov.counts.verbs}</b><span>فعل</span></div>
      <div class="t-stat"><b>${ov.counts.quizzes}</b><span>اختبار</span></div>
      <div class="t-stat"><b>${ov.counts.pdfs}</b><span>ملف PDF</span></div>
    </div>
    <div class="t-tiles">
      ${T_SECTIONS.map(([k, ico, lbl]) => `
        <button class="t-tile" data-sec="${k}">
          <span class="ico">${ico}</span>
          <span class="lbl">${lbl}</span>
          ${counts[k] ? `<span class="cnt">${counts[k]}</span>` : ''}
        </button>`).join('')}
    </div>`;
  document.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => teacherSection(b.dataset.sec));
}

function teacherSection(key) {
  const meta = T_SECTIONS.find(s => s[0] === key);
  const c = S.content;
  const themes = [...new Set(c.vocab.map(v => v.theme))];
  const bodies = {
    pdf: `
      <div class="field"><label>عنوان الدرس</label><input id="pdfTitle" placeholder="مثال: Unité 1 — Leçon 2"></div>
      <div class="field"><label>الوحدة (اختياري)</label><input id="pdfUnit" placeholder="مثال: الوحدة الأولى"></div>
      <div class="field"><input type="file" id="pdfFile" accept="application/pdf"></div>
      <button class="btn primary sm" id="pdfUp">رفع الملف ⬆️</button>
      <div class="msg" id="pdfMsg"></div>
      <div id="pdfListT" style="margin-top:14px">${c.pdfs.map(p => `
        <div class="vrow" style="margin-bottom:6px"><span style="flex:1;font-size:.88rem">${esc(p.title)}</span>
        <button class="del-btn" data-del="pdfs" data-id="${p.id}">مسح</button></div>`).join('')}</div>`,
    vocab: `
      <div class="field"><label>الموضوع</label>
        <select id="vTheme">${themes.map(t => `<option>${esc(t)}</option>`).join('')}</select></div>
      <div class="field"><label>الكلمة بالفرنسي</label><input id="vFr" class="fr" dir="ltr" placeholder="ex: la bibliothèque"></div>
      ${accentRow('vFr')}
      <div class="field" style="margin-top:10px"><label>المعنى بالعربي</label><input id="vAr" placeholder="المكتبة"></div>
      <div class="field"><label>مثال (اختياري)</label><input id="vEx" class="fr" dir="ltr" placeholder="Je vais à la bibliothèque."></div>
      <button class="btn primary sm" id="vAdd">ضيفي الكلمة ➕</button>
      <div class="msg" id="vMsg"></div>`,
    quiz: `
      <div class="field"><label>اسم الاختبار</label>
        <select id="qQuiz"><option value="">— اختبار جديد —</option>${c.quizzes.map(q => `<option value="${q.id}">${esc(q.title)}</option>`).join('')}</select></div>
      <div class="field hidden" id="qNewWrap"><label>عنوان الاختبار الجديد</label><input id="qNewTitle" placeholder="مثال: اختبار الوحدة الأولى"></div>
      <div class="field"><label>السؤال</label><input id="qQ" placeholder="مثال: معنى كلمة merci؟"></div>
      <div class="field"><label>الاختيارات (اكتبي الصح الأول)</label>
        <input id="qC1" placeholder="الإجابة الصحيحة" style="margin-bottom:6px">
        <input id="qC2" placeholder="اختيار غلط 1" style="margin-bottom:6px">
        <input id="qC3" placeholder="اختيار غلط 2" style="margin-bottom:6px">
        <input id="qC4" placeholder="اختيار غلط 3 (اختياري)">
      </div>
      <div class="field"><label>تفسير بسيط (اختياري)</label><input id="qEx" placeholder="يظهر بعد الإجابة"></div>
      <button class="btn primary sm" id="qAdd">ضيفي السؤال ➕</button>
      <div class="msg" id="qMsg"></div>`,
    verb: `
      <div class="field"><label>المصدر</label><input id="vbInf" class="fr" dir="ltr" placeholder="ex: regarder"></div>
      <div class="field"><label>المعنى</label><input id="vbAr" placeholder="يتفرج / يشاهد"></div>
      <div class="field"><label>المجموعة</label><select id="vbGrp"><option>1er (-er)</option><option>2e (-ir)</option><option>irreg</option></select></div>
      <div class="field"><label>تصريف المضارع (6 صور بترتيب je, tu, il, nous, vous, ils — افصلي بفاصلة)</label><input id="vbPres" class="fr" dir="ltr" placeholder="regarde, regardes, regarde, regardons, regardez, regardent"></div>
      <div class="field"><label>الماضي المركب (اختياري، نفس الترتيب)</label><input id="vbPasse" class="fr" dir="ltr" placeholder="ai regardé, as regardé, ..."></div>
      <div class="field"><label>المستقبل (اختياري، نفس الترتيب)</label><input id="vbFut" class="fr" dir="ltr" placeholder="regarderai, ..."></div>
      <button class="btn primary sm" id="vbAdd">ضيفي الفعل ➕</button>
      <div class="msg" id="vbMsg"></div>`,
    grammar: `
      <div class="field"><label>عنوان القاعدة بالعربي</label><input id="grTa" placeholder="مثال: صيغة الأمر"></div>
      <div class="field"><label>بالفرنسي (اختياري)</label><input id="grTf" class="fr" dir="ltr" placeholder="L'impératif"></div>
      <div class="field"><label>الشرح بالعربي</label><textarea id="grBody" rows="3" placeholder="اشرحي القاعدة ببساطة..."></textarea></div>
      <div class="field"><label>أمثلة: كل سُطر "جملة فرنسية = ترجمتها"</label><textarea id="grEx" rows="3" class="fr" dir="ltr" placeholder="Écoute ! = اسمع!"></textarea></div>
      <button class="btn primary sm" id="grAdd">ضيفي القاعدة ➕</button>
      <div class="msg" id="grMsg"></div>`,
    announce: `
      <div class="field"><textarea id="anTxt" rows="4" placeholder="مثال: امتحان الوحدة الأولى يوم الخميس الجاي"></textarea></div>
      <button class="btn primary sm" id="anGo">انشري الإعلان</button>
      <div class="msg" id="anMsg"></div>`,
    settings: `
      <div class="field"><label>الجملة تحت الاسم في الرئيسية</label><input id="heroTag" value="${esc((c.settings && c.settings.hero_tag) || '').replace(/<[^>]*>/g, '')}" placeholder="الفرنسية بقت سهلة..."></div>
      <div class="field"><label>ألوان الموقع</label>
        <select id="themeSel">
          <option value="night" ${(c.settings||{}).theme==='night'||!(c.settings||{}).theme?'selected':''}>ليلي أزرق (الافتراضي)</option>
          <option value="emerald" ${(c.settings||{}).theme==='emerald'?'selected':''}>زمردي</option>
          <option value="rose" ${(c.settings||{}).theme==='rose'?'selected':''}>نبيتي وردي</option>
          <option value="ocean" ${(c.settings||{}).theme==='ocean'?'selected':''}>سماوي</option>
        </select></div>
      <button class="btn primary sm" id="setGo">احفظي ⚙️</button>
      <div class="msg" id="setMsg"></div>`,
    password: `
      <div class="field"><input type="password" id="pwOld" placeholder="كلمة السر الحالية" style="margin-bottom:6px">
      <input type="password" id="pwNew" placeholder="الجديدة"></div>
      <button class="btn primary sm" id="pwGo">تغيير</button>
      <div class="msg" id="pwMsg"></div>`,
    manage: `
      <div class="tabs" id="mgrTabs">
        <button class="tab on" data-mgr="vocab">الكلمات (${c.vocab.length})</button>
        <button class="tab" data-mgr="verbs">الأفعال (${c.verbs.length})</button>
        <button class="tab" data-mgr="grammar">القواعد (${c.grammar.length})</button>
        <button class="tab" data-mgr="quizzes">الاختبارات (${c.quizzes.length})</button>
        <button class="tab" data-mgr="announcements">الإعلانات</button>
      </div>
      <div id="mgrBody"></div>`,
    students: (T_OV.students.length ? `<table class="tbl"><tr><th>الاسم</th><th>النقاط</th><th>أيام متتالية</th><th>آخر نشاط</th><th></th></tr>
      ${T_OV.students.map(s => `<tr><td>${esc(s.name)}</td><td>${s.xp} ⭐</td><td>${s.streak || '—'}</td><td>${s.last_active || '—'}</td>
      <td style="white-space:nowrap"><button class="del-btn" data-ren="${esc(s.code)}" data-name="${esc(s.name)}" style="background:rgba(74,124,255,.15);border-color:rgba(74,124,255,.4);color:#9db8ff">تغيير الاسم</button>
      <button class="del-btn" data-del="students" data-id="${esc(s.code)}">مسح</button></td></tr>`).join('')}</table>`
      : '<div class="empty">لسه مفيش طلبة سجلوا.</div>'),
  };
  app().innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
      <button class="btn ghost sm" id="tBack">→ رجوع</button>
      <h2 style="margin:0;font-size:1.3rem">${meta[1]} ${meta[2]}</h2>
    </div>
    <div class="panel">${bodies[key]}</div>`;
  $('#tBack').onclick = () => teacherHome(T_OV);
  wireTeacherSection(key);
}

function wireTeacherSection(key) {
  const refresh = () => teacherDash(key);
  if (key === 'pdf') {
    $('#pdfUp').onclick = async () => {
      const f = $('#pdfFile').files[0];
      if (!f) return tMsg('pdfMsg', 'اختاري ملف PDF', 0);
      const fd = new FormData();
      fd.append('file', f);
      fd.append('title', $('#pdfTitle').value.trim() || f.name);
      fd.append('unit', $('#pdfUnit').value.trim());
      tMsg('pdfMsg', 'بيترفع…', 1);
      try { await api('teacher/pdf', { method: 'POST', body: fd }); S.content = await api('content'); refresh(); toast('اترفع ✅'); }
      catch (e) { tMsg('pdfMsg', e.message, 0); }
    };
  }
  if (key === 'vocab') {
    $('#vAdd').onclick = async () => {
      const body = { theme: $('#vTheme').value, fr: $('#vFr').value.trim(), ar: $('#vAr').value.trim(), example: $('#vEx').value.trim() };
      if (!body.fr || !body.ar) return tMsg('vMsg', 'اكتبي الكلمة والمعنى', 0);
      try { await api('teacher/vocab', { method: 'POST', body }); S.content = await api('content'); $('#vFr').value = $('#vAr').value = $('#vEx').value = ''; tMsg('vMsg', 'اتضافت ✅', 1); }
      catch (e) { tMsg('vMsg', e.message, 0); }
    };
  }
  if (key === 'quiz') {
    $('#qQuiz').onchange = e => $('#qNewWrap').classList.toggle('hidden', !!e.target.value);
    $('#qAdd').onclick = async () => {
      const sel = $('#qQuiz').value;
      const title = sel ? S.content.quizzes.find(q => q.id === +sel).title : $('#qNewTitle').value.trim();
      const q = $('#qQ').value.trim();
      const choices = [$('#qC1').value, $('#qC2').value, $('#qC3').value, $('#qC4').value].map(x => x.trim()).filter(Boolean);
      if (!title || !q || choices.length < 2) return tMsg('qMsg', 'كمّلي العنوان والسؤال واختيارين على الأقل', 0);
      try {
        if (sel) {
          const old = S.content.quizzes.find(x => x.id === +sel);
          const questions = [...old.questions, { q, choices, answer: 0, explain: $('#qEx').value.trim() }];
          await api('teacher/del', { method: 'POST', body: { table: 'quizzes', id: +sel } });
          await api('teacher/quiz', { method: 'POST', body: { title, questions } });
        } else {
          await api('teacher/quiz', { method: 'POST', body: { title, questions: [{ q, choices, answer: 0, explain: $('#qEx').value.trim() }] } });
        }
        S.content = await api('content');
        tMsg('qMsg', 'اتضاف ✅ (الاختيارات بتتلخبط عند الطالب)', 1);
        $('#qQ').value = $('#qC1').value = $('#qC2').value = $('#qC3').value = $('#qC4').value = $('#qEx').value = '';
      } catch (e) { tMsg('qMsg', e.message, 0); }
    };
  }
  if (key === 'announce') {
    $('#anGo').onclick = async () => {
      const text = $('#anTxt').value.trim();
      if (!text) return tMsg('anMsg', 'اكتبي الإعلان', 0);
      try { await api('teacher/announce', { method: 'POST', body: { text } }); S.content = await api('content'); $('#anTxt').value = ''; tMsg('anMsg', 'اتنشر ✅', 1); }
      catch (e) { tMsg('anMsg', e.message, 0); }
    };
  }
  if (key === 'password') {
    $('#pwGo').onclick = async () => {
      try {
        await api('teacher/password', { method: 'POST', body: { current: $('#pwOld').value, next: $('#pwNew').value } });
        tMsg('pwMsg', 'اتغيرت ✅', 1);
      } catch (e) { tMsg('pwMsg', e.message, 0); }
    };
  }
  if (key === 'settings') {
    $('#setGo').onclick = async () => {
      try {
        await api('teacher/settings', { method: 'POST', body: { hero_tag: $('#heroTag').value.trim(), theme: $('#themeSel').value } });
        S.content = await api('content');
        tMsg('setMsg', 'اتحفظ ✅ (هيظهر عند الطلبة فورًا)', 1);
      } catch (e) { tMsg('setMsg', e.message, 0); }
    };
  }
  if (key === 'verb') {
    $('#vbAdd').onclick = async () => {
      const body = { infinitive: $('#vbInf').value.trim(), ar: $('#vbAr').value.trim(), grp: $('#vbGrp').value, present: $('#vbPres').value, passe: $('#vbPasse').value, futur: $('#vbFut').value };
      if (!body.infinitive || !body.ar || !body.present.trim()) return tMsg('vbMsg', 'كمّلي المصدر والمعنى والمضارع', 0);
      try { await api('teacher/verb', { method: 'POST', body }); S.content = await api('content'); $('#vbInf').value = $('#vbAr').value = $('#vbPres').value = $('#vbPasse').value = $('#vbFut').value = ''; tMsg('vbMsg', 'اتضاف ✅', 1); }
      catch (e) { tMsg('vbMsg', e.message, 0); }
    };
  }
  if (key === 'grammar') {
    $('#grAdd').onclick = async () => {
      const body = { title_ar: $('#grTa').value.trim(), title_fr: $('#grTf').value.trim(), body_ar: $('#grBody').value.trim(), examples: $('#grEx').value };
      if (!body.title_ar || !body.body_ar) return tMsg('grMsg', 'كمّلي العنوان والشرح', 0);
      try { await api('teacher/grammar', { method: 'POST', body }); S.content = await api('content'); $('#grTa').value = $('#grTf').value = $('#grBody').value = $('#grEx').value = ''; tMsg('grMsg', 'اتضافت ✅', 1); }
      catch (e) { tMsg('grMsg', e.message, 0); }
    };
  }
  if (key === 'manage') {
    const mgrRender = kind => {
      const rows = {
        vocab: S.content.vocab.map(v => [`<span class="fr">${esc(v.fr)}</span> — ${esc(v.ar)} <span style="color:var(--muted);font-size:.78rem">(${esc(v.theme)})</span>`, v.id]),
        verbs: S.content.verbs.map(v => [`<span class="fr">${esc(v.infinitive)}</span> — ${esc(v.ar)}`, v.id]),
        grammar: S.content.grammar.map(g => [esc(g.title_ar), g.id]),
        quizzes: S.content.quizzes.map(q => [`${esc(q.title)} <span style="color:var(--muted);font-size:.78rem">(${q.questions.length} سؤال)</span>`, q.id]),
        announcements: [],
      }[kind] || [];
      $('#mgrBody').innerHTML = rows.length ? rows.map(([h, id]) => `
        <div class="vrow" style="margin-bottom:6px"><span style="flex:1;font-size:.88rem">${h}</span>
        <button class="del-btn" data-del="${kind}" data-id="${id}">مسح</button></div>`).join('')
        : (kind === 'announcements' ? '<div class="empty">آخر إعلان بس هو اللي بيظهر للطلبة — انشري إعلان جديد من صفحة "إعلان للطلبة".</div>' : '<div class="empty">فاضي.</div>');
      $('#mgrBody').querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        if (!confirm('متأكدة من المسح؟')) return;
        try { await api('teacher/del', { method: 'POST', body: { table: b.dataset.del, id: +b.dataset.id } }); S.content = await api('content'); teacherSection('manage'); }
        catch (e) { toast(e.message); }
      });
    };
    document.querySelectorAll('[data-mgr]').forEach(b => b.onclick = () => {
      document.querySelectorAll('[data-mgr]').forEach(x => x.classList.toggle('on', x === b));
      mgrRender(b.dataset.mgr);
    });
    mgrRender('vocab');
  }
  /* deletes shared by pdf list and students */
  document.querySelectorAll('[data-del]').forEach(b => {
    if (b.onclick) return;
    b.onclick = async () => {
      if (!confirm('متأكدة من المسح؟')) return;
      try {
        const body = b.dataset.del === 'students'
          ? { table: 'students', id: b.dataset.id }
          : { table: b.dataset.del, id: +b.dataset.id };
        await api('teacher/del', { method: 'POST', body });
        S.content = await api('content');
        refresh();
      } catch (e) { toast(e.message); }
    };
  });
  if (key === 'students') {
    document.querySelectorAll('[data-ren]').forEach(b => b.onclick = async () => {
      const n = prompt('الاسم الجديد للطالب:', b.dataset.name);
      if (n === null) return;
      if (!n.trim()) return toast('اكتب الاسم الجديد');
      try {
        await api('teacher/student-rename', { method: 'POST', body: { code: b.dataset.ren, name: n.trim() } });
        toast('الاسم اتغيّر ✅', true);
        refresh();
      } catch (e) { toast(e.message); }
    });
  }
}
function tMsg(id, txt, ok) { const m = document.getElementById(id); if (m) { m.className = 'msg ' + (ok ? 'ok' : 'no'); m.textContent = txt; } }
