/* ===== Mme Karima v2 — Ultra-Simple Teacher Panel (Zero Tech Friction) ===== */
function vTeacher() {
  if (!S.teacherToken && !S.ownerToken) return teacherLogin();
  teacherDash();
}

function teacherLogin() {
  app().innerHTML = secHead('لوحة مدام كريمة', 'espace prof', 'ادخلي بكلمة السر عشان تديري دروسك وطلبتك بسهولة.') + `
    <div class="panel" style="max-width:420px;margin:auto">
      <div class="field"><label>كلمة السر</label>
      <input type="password" id="tp" placeholder="••••••••"></div>
      <button class="btn primary" style="width:100%;justify-content:center" id="tGo">دخول للوحة 🎓</button>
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
const GRADE_SINGLE_OPTS = `<option value="1">أولى ثانوي</option><option value="2">تانية ثانوي</option><option value="3" selected>تالتة ثانوي</option>`;
const GRADE_OPTS = `<option value="1">أولى ثانوي</option><option value="2">تانية ثانوي</option><option value="3" selected>تالتة ثانوي</option><option value="all">الثلاث صفوف (نسخة مستقلة لكل صف)</option>`;

const T_SECTIONS = [
  ['daily', '📝', 'مهام وكلمات حصة اليوم'],
  ['voice', '🎙️', 'تسجيل صوتي (فويس نوت)'],
  ['scan', '📷', 'تصوير ورقة أسئلة'],
  ['pdf', '📚', 'كتب وملازم PDF'],
  ['announce', '📣', 'إعلان للطلبة'],
  ['vocab', '✍️', 'إضافة كلمة للقاموس'],
  ['grammar', '📖', 'إضافة قاعدة'],
  ['verb', '🎬', 'إضافة فعل'],
  ['quiz', '⚡', 'اختبار يدوي'],
  ['manage', '🗂️', 'مسح وتعديل المحتوى'],
  ['students', '👩‍🎓', 'الطلبة والدرجات'],
  ['settings', '⚙️', 'ألوان وشكل المنصة'],
  ['password', '🔑', 'كلمة السر'],
];

async function teacherDash(section) {
  app().innerHTML = '<div class="spinner"></div>';
  let ov;
  try { ov = await api('teacher/overview'); }
  catch { S.teacherToken = null; sessionStorage.removeItem('mme_teacher'); return teacherLogin(); }
  T_OV = ov;
  if (!section) return teacherHome(ov);
  teacherSection(section);
}

function teacherHome(ov) {
  const c = S.content;
  const counts = {
    daily: (c.daily_lessons || []).length + ' حصة',
    voice: (c.voices || []).length + ' تسجيل',
    pdf: (c.pdfs || []).length + ' كتاب/ملزمة',
    vocab: (c.vocab || []).length + ' كلمة',
    quiz: (c.quizzes || []).length + ' اختبار',
    verb: (c.verbs || []).length + ' فعل',
    grammar: (c.grammar || []).length + ' قاعدة',
    announce: (c.announcements || []).length + ' إعلان',
    students: ov.students.length + ' طالب',
  };
  app().innerHTML = secHead('أهلاً مدام كريمة 👋', 'tableau de bord', 'اختاري اللي عايزاه بضغطة واحدة — كل حاجة واضحة ومباشرة.') + `
    <div class="t-stats">
      <div class="t-stat"><b>${ov.students.length}</b><span>طالب مسجّل</span></div>
      <div class="t-stat"><b>${ov.counts.voices || 0}</b><span>فويس نوت</span></div>
      <div class="t-stat"><b>${ov.counts.pdfs || 0}</b><span>كتب وملازم</span></div>
      <div class="t-stat"><b>${ov.counts.quizzes || 0}</b><span>اختبار</span></div>
      <div class="t-stat"><b>${ov.counts.vocab || 0}</b><span>كلمة</span></div>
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

/* ---------- Smart Exam Paper Parser (OCR or Pasted Text -> MCQ array) ---------- */
function parseExamText(raw) {
  const lines = String(raw || '').replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean);
  const questions = [];
  let cur = null;

  const pushCur = () => {
    if (cur && cur.q && cur.choices.length >= 2) questions.push(cur);
    cur = null;
  };

  for (const line of lines) {
    // Inline choices on one line: e.g. "1) Bonjour... a) le b) la c) les d) l'"
    const optMatch = line.match(/^(?:[a-dA-D]|[1-4]|[أبجده])\s*[).:\-]\s*(.+)$/);
    const qMatch = line.match(/^(?:س\s*\d+|Q\s*\d+|\d+)\s*[).:\-]\s*(.+)$/i);

    if (qMatch && !optMatch) {
      pushCur();
      cur = { q: qMatch[1].trim(), choices: [], answer: 0, explain: '' };
    } else if (optMatch && cur) {
      let ch = optMatch[1].trim();
      const isRight = /[*✓✔]|\[صح\]|\(صح\)/.test(ch);
      ch = ch.replace(/[*✓✔]|\[صح\]|\(صح\)/g, '').trim();
      if (ch) {
        if (isRight) cur.answer = cur.choices.length;
        cur.choices.push(ch);
      }
    } else if (/^(?:الإجابة|الاجابة|réponse|ans)\s*[:\-]/i.test(line) && cur) {
      const val = line.split(/[:\-]/)[1].trim().toLowerCase();
      const map = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3, 'أ': 0, 'ب': 1, 'ج': 2, 'د': 3 };
      if (val in map) cur.answer = map[val];
    } else {
      // Check if line contains multiple inline choices like "a) ... b) ... c) ..."
      const inlineParts = line.split(/\s+(?=[a-dA-D][).]\s)/);
      if (inlineParts.length >= 2) {
        if (!cur) cur = { q: inlineParts.shift().trim(), choices: [], answer: 0, explain: '' };
        for (const p of inlineParts) {
          const m = p.match(/^[a-dA-D][).]\s*(.+)$/);
          if (m) {
            let ch = m[1].trim();
            if (/[*✓✔]/.test(ch)) { cur.answer = cur.choices.length; ch = ch.replace(/[*✓✔]/g, '').trim(); }
            if (ch) cur.choices.push(ch);
          }
        }
      } else if (!cur) {
        cur = { q: line, choices: [], answer: 0, explain: '' };
      } else if (cur.choices.length === 0) {
        cur.q += ' ' + line;
      } else {
        let ch = line;
        if (/[*✓✔]/.test(ch)) { cur.answer = cur.choices.length; ch = ch.replace(/[*✓✔]/g, '').trim(); }
        cur.choices.push(ch);
      }
    }
  }
  pushCur();
  return questions;
}

async function runImageOcr(file, statusEl) {
  statusEl.className = 'msg ok';
  statusEl.textContent = '⏳ جاري تجهيز قارئ الصور… (أول مرة بياخد كام ثانية)';
  if (!window.Tesseract) {
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = res; s.onerror = () => rej(new Error('تعذّر تحميل أداة قراءة الصور — اتأكدي من النت أو الصقي النص تحت.'));
      document.head.appendChild(s);
    });
  }
  statusEl.textContent = '📷 جاري قراءة الكلام من الورقة…';
  const result = await window.Tesseract.recognize(file, 'fra+eng', {
    logger: m => {
      if (m.status === 'recognizing text') {
        statusEl.textContent = `📷 جاري استخراج الأسئلة: ${Math.round((m.progress || 0) * 100)}%`;
      }
    },
  });
  return result.data.text || '';
}

function teacherSection(key) {
  const meta = T_SECTIONS.find(s => s[0] === key);
  const c = S.content;
  const themes = [...new Set((c.vocab || []).map(v => v.theme))];

  const bodies = {
    daily: `
      <div class="grid2">
        <div class="field"><label>الصف الدراسي</label><select id="dlGrade">${GRADE_OPTS}</select></div>
        <div class="field"><label>موعد الحصة الجاية (اختياري)</label><input id="dlNext" placeholder="مثال: الخميس الجاي الساعة 5"></div>
      </div>
      <div class="field"><label>عنوان الحصة</label><input id="dlTitle" placeholder="مثال: حصة اليوم — الدرس الثاني الوحدة الأولى"></div>
      <div class="field"><label>المطلوب من الطلبة للحصة الجاية (اكتبي كل مهمة في سطر)</label><textarea id="dlTasks" rows="3" placeholder="حفظ الكلمات الجديدة\nحل واجب صفحة 14 و 15 في المذكرة\nمراجعة تصريف فعل avoir"></textarea></div>
      <div class="field"><label>الكلمات المطلوب حفظها (كل كلمة في سطر: الكلمة بالفرنسي = معناها بالعربي)</label><textarea id="dlWords" rows="5" dir="auto" placeholder="le lycée = المدرسة الثانوية\nréviser = يراجع\nun devoir = واجب منزلي"></textarea></div>
      ${accentRow('dlWords')}
      <button class="btn primary" style="width:100%;justify-content:center;margin-top:12px" id="dlAdd">انشري مهام وكلمات الحصة للطلبة 📝</button>
      <div class="msg" id="dlMsg"></div>
      <div style="margin-top:18px">
        ${(c.daily_lessons || []).map(d => `
          <div class="vrow" style="margin-bottom:6px">
            <span style="flex:1;font-size:.88rem"><b>${esc(d.title)}</b> ${gradeTag(d.grade)} · ${(d.words || []).length} كلمة</span>
            <button class="del-btn" data-del="daily_lessons" data-id="${d.id}">مسح</button>
          </div>`).join('')}
      </div>`,

    voice: `
      <div class="rec-box">
        <button class="rec-btn" id="recBtn" type="button">🎙️</button>
        <div class="rec-timer" id="recTime">0:00</div>
        <p style="font-size:.86rem;color:var(--ink-soft);margin-top:6px" id="recHint">دوسي على الزرار الأحمر واتكلمي زي تسجيل الواتساب، ولما تخلصي دوسي تاني.</p>
        <audio id="recPrev" controls class="hidden" style="width:100%;margin-top:12px"></audio>
      </div>
      <div class="field"><label>أو اختاري ملف صوتي جاهز من الموبايل (اختياري)</label><input type="file" id="vcFile" accept="audio/*"></div>
      <div class="field"><label>عنوان التسجيل (مثال: تلخيص الوحدة الأولى / نطق كلمات الرياضة)</label><input id="vcTitle" placeholder="عنوان واضح للطلبة"></div>
      <div class="grid2">
        <div class="field"><label>النوع</label><select id="vcCat"><option>تلخيص درس</option><option>نطق كلمات</option><option>مراجعة</option></select></div>
        <div class="field"><label>الصف الدراسي</label><select id="vcGrade">${GRADE_SINGLE_OPTS}</select></div>
      </div>
      <button class="btn green" style="width:100%;justify-content:center" id="vcUp">انشري الفويس نوت للطلبة 🎙️</button>
      <div class="msg" id="vcMsg"></div>`,

    scan: `
      <p style="font-size:.9rem;color:var(--ink-soft);margin-bottom:14px;line-height:1.7">
        صوّري ورقة الأسئلة بالموبايل أو اختاري صورة، والمنصة هتقراها وتحولها لاختبار تفاعلي فورًا — أو الصقي نص الأسئلة مباشرة.
      </p>
      <div class="field">
        <label>📷 1. صوّري الورقة أو اختاري صورة من الاستوديو</label>
        <input type="file" id="scImg" accept="image/*" capture="environment">
      </div>
      <div class="field">
        <label>📝 2. النص المستخرج (تقدر تعدّلي فيه، وحطي علامة * جنب الإجابة الصح)</label>
        <textarea id="scTxt" rows="7" dir="auto" placeholder="مثال:\n1. Je vais ___ école.\na) à l'\nb) au *\nc) en\nd) aux\n\n2. معنى كلمة livre؟\na) كتاب *\nb) قلم\nc) فصل\nd) مدرسة"></textarea>
      </div>
      <button class="btn primary sm" id="scParse">🔍 حوّلي النص لأسئلة اختبار</button>
      <div class="msg" id="scMsg"></div>
      <div id="scPreview" style="margin-top:16px"></div>`,

    pdf: `
      <div class="grid2">
        <div class="field"><label>النوع</label><select id="pdfKind"><option value="book">📚 كتاب ثانوية عامة</option><option value="lesson">📄 ملزمة / شرح درس</option></select></div>
        <div class="field"><label>الصف الدراسي</label><select id="pdfGrade">${GRADE_SINGLE_OPTS}</select></div>
      </div>
      <div class="field"><label>اسم الكتاب أو الدرس</label><input id="pdfTitle" placeholder="مثال: كتاب برافو تالتة ثانوي / ملزمة الوحدة 1"></div>
      <div class="field"><label>الوحدة (اختياري)</label><input id="pdfUnit" placeholder="مثال: الوحدة الأولى"></div>
      <div class="field"><label>اختاري ملف PDF (حد أقصى 25 ميجا)</label><input type="file" id="pdfFile" accept="application/pdf"></div>
      <div class="field"><label>أو حطي رابط الكتاب لو حجمه كبير (اختياري)</label><input id="pdfUrl" dir="ltr" placeholder="https://drive.google.com/..."></div>
      <button class="btn primary sm" id="pdfUp">رفع وحفظ ⬆️</button>
      <div class="msg" id="pdfMsg"></div>`,

    announce: `
      <div class="field"><label>الصف الدراسي</label><select id="anGrade">${GRADE_OPTS}</select></div>
      <div class="field"><label>نص الإعلان</label><textarea id="anTxt" rows="4" placeholder="مثال: امتحان الوحدة الأولى يوم الخميس الساعة 6"></textarea></div>
      <label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:.9rem;cursor:pointer">
        <input type="checkbox" id="anPin" checked> 📌 تثبيت الإعلان في أعلى الصفحة
      </label>
      <button class="btn primary sm" id="anGo">انشري الإعلان 📣</button>
      <div class="msg" id="anMsg"></div>`,

    vocab: `
      <div class="grid2">
        <div class="field"><label>الصف الدراسي</label><select id="vGrade">${GRADE_OPTS}</select></div>
        <div class="field"><label>الموضوع</label><input id="vTheme" list="themesList" placeholder="مثال: الرياضة / المدرسة"><datalist id="themesList">${themes.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
      </div>
      <div class="field"><label>الكلمة بالفرنسي</label><input id="vFr" class="fr" dir="ltr" placeholder="ex: la bibliothèque"></div>
      ${accentRow('vFr')}
      <div class="field" style="margin-top:10px"><label>المعنى بالعربي</label><input id="vAr" placeholder="المكتبة"></div>
      <div class="field"><label>مثال (اختياري)</label><input id="vEx" class="fr" dir="ltr" placeholder="Je vais à la bibliothèque."></div>
      <button class="btn primary sm" id="vAdd">ضيفي الكلمة للقاموس ➕</button>
      <div class="msg" id="vMsg"></div>`,

    grammar: `
      <div class="field"><label>الصف الدراسي</label><select id="grGrade">${GRADE_OPTS}</select></div>
      <div class="field"><label>عنوان القاعدة بالعربي</label><input id="grTa" placeholder="مثال: صيغة الأمر"></div>
      <div class="field"><label>بالفرنسي (اختياري)</label><input id="grTf" class="fr" dir="ltr" placeholder="L'impératif"></div>
      <div class="field"><label>الشرح بالعربي البسيط</label><textarea id="grBody" rows="3" placeholder="اشرحي القاعدة للطلبة..."></textarea></div>
      <div class="field"><label>أمثلة: كل سطر "جملة فرنسية = ترجمتها"</label><textarea id="grEx" rows="3" class="fr" dir="ltr" placeholder="Écoute ! = اسمع!"></textarea></div>
      <button class="btn primary sm" id="grAdd">ضيفي القاعدة ➕</button>
      <div class="msg" id="grMsg"></div>`,

    verb: `
      <div class="grid2">
        <div class="field"><label>الصف الدراسي</label><select id="vbGrade">${GRADE_OPTS}</select></div>
        <div class="field"><label>المجموعة</label><select id="vbGrp"><option>1er (-er)</option><option>2e (-ir)</option><option>irreg</option></select></div>
      </div>
      <div class="field"><label>المصدر</label><input id="vbInf" class="fr" dir="ltr" placeholder="ex: regarder"></div>
      <div class="field"><label>المعنى</label><input id="vbAr" placeholder="يشاهد"></div>
      <div class="field"><label>المضارع (je, tu, il, nous, vous, ils بفاصلة)</label><input id="vbPres" class="fr" dir="ltr" placeholder="regarde, regardes, regarde, regardons, regardez, regardent"></div>
      <div class="field"><label>الماضي المركب (اختياري)</label><input id="vbPasse" class="fr" dir="ltr" placeholder="ai regardé, as regardé, ..."></div>
      <div class="field"><label>المستقبل (اختياري)</label><input id="vbFut" class="fr" dir="ltr" placeholder="regarderai, ..."></div>
      <button class="btn primary sm" id="vbAdd">ضيفي الفعل ➕</button>
      <div class="msg" id="vbMsg"></div>`,

    quiz: `
      <div class="grid2">
        <div class="field"><label>الاختبار</label>
          <select id="qQuiz"><option value="">— اختبار جديد —</option>${(c.quizzes || []).map(q => `<option value="${q.id}">${esc(q.title)}</option>`).join('')}</select></div>
        <div class="field"><label>الصف الدراسي</label><select id="qGrade">${GRADE_OPTS}</select></div>
      </div>
      <div class="field" id="qNewWrap"><label>عنوان الاختبار الجديد</label><input id="qNewTitle" placeholder="مثال: اختبار الوحدة الأولى"></div>
      <div class="field"><label>السؤال</label><input id="qQ" placeholder="مثال: معنى كلمة merci؟"></div>
      <div class="field"><label>الاختيارات (اكتبي الصح الأول)</label>
        <input id="qC1" placeholder="الإجابة الصحيحة" style="margin-bottom:6px">
        <input id="qC2" placeholder="اختيار غلط 1" style="margin-bottom:6px">
        <input id="qC3" placeholder="اختيار غلط 2" style="margin-bottom:6px">
        <input id="qC4" placeholder="اختيار غلط 3 (اختياري)">
      </div>
      <div class="field"><label>تفسير بسيط (اختياري)</label><input id="qEx" placeholder="يظهر للطالب بعد الإجابة"></div>
      <button class="btn primary sm" id="qAdd">ضيفي السؤال ➕</button>
      <div class="msg" id="qMsg"></div>`,

    manage: `
      <div class="tabs" id="mgrTabs">
        <button class="tab on" data-mgr="daily_lessons">مهام الحصة (${(c.daily_lessons || []).length})</button>
        <button class="tab" data-mgr="voices">الريكوردات (${(c.voices || []).length})</button>
        <button class="tab" data-mgr="pdfs">الكتب والملازم (${(c.pdfs || []).length})</button>
        <button class="tab" data-mgr="announcements">الإعلانات (${(c.announcements || []).length})</button>
        <button class="tab" data-mgr="quizzes">الاختبارات (${(c.quizzes || []).length})</button>
        <button class="tab" data-mgr="grammar">القواعد (${(c.grammar || []).length})</button>
        <button class="tab" data-mgr="vocab">الكلمات (${(c.vocab || []).length})</button>
        <button class="tab" data-mgr="verbs">الأفعال (${(c.verbs || []).length})</button>
      </div>
      <div id="mgrBody"></div>`,

    students: (T_OV.students.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>الاسم</th><th>الصف</th><th>النقاط</th><th>آخر نشاط</th><th>إجراء</th></tr>
      ${T_OV.students.map(s => `<tr>
        <td>${esc(s.name)} ${s.banned ? '<span class="grade-tag g3">محظور</span>' : ''}</td>
        <td>${gradeTag(s.grade)}</td>
        <td>${s.xp} ⭐</td>
        <td>${s.last_active || '—'}</td>
        <td style="white-space:nowrap">
          <button class="act-btn blue" data-ren="${esc(s.code)}" data-name="${esc(s.name)}">تعديل الاسم</button>
          <button class="del-btn" data-del="students" data-id="${esc(s.code)}">مسح</button>
        </td>
      </tr>`).join('')}</table></div>` : '<div class="empty">لسه مفيش طلبة سجلوا.</div>'),

    settings: `
      <div class="field"><label>الجملة الترحيبية تحت اسم المنصة</label><input id="heroTag" value="${esc((c.settings && c.settings.hero_tag) || '').replace(/<[^>]*>/g, '')}"></div>
      <div class="field"><label>ألوان المنصة</label>
        <select id="themeSel">
          <option value="night" ${(c.settings||{}).theme==='night'||!(c.settings||{}).theme?'selected':''}>ليلي أزرق (الافتراضي)</option>
          <option value="emerald" ${(c.settings||{}).theme==='emerald'?'selected':''}>زمردي</option>
          <option value="rose" ${(c.settings||{}).theme==='rose'?'selected':''}>نبيتي وردي</option>
          <option value="ocean" ${(c.settings||{}).theme==='ocean'?'selected':''}>سماوي</option>
        </select></div>
      <button class="btn primary sm" id="setGo">احفظي ⚙️</button>
      <div class="msg" id="setMsg"></div>`,

    password: `
      <div class="field"><label>كلمة السر الحالية</label><input type="password" id="pwOld" placeholder="••••••"></div>
      <div class="field"><label>كلمة السر الجديدة</label><input type="password" id="pwNew" placeholder="4 حروف فأكثر"></div>
      <button class="btn primary sm" id="pwGo">تغيير كلمة السر 🔑</button>
      <div class="msg" id="pwMsg"></div>`,
  };

  app().innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
      <button class="btn ghost sm" id="tBack">→ رجوع للرئيسية</button>
      <h2 style="margin:0;font-size:1.25rem">${meta[1]} ${meta[2]}</h2>
    </div>
    <div class="panel">${bodies[key]}</div>`;
  $('#tBack').onclick = () => window.MME_OWNER ? ownerHome() : teacherHome(T_OV);
  wireTeacherSection(key);
}

function wireTeacherSection(key) {
  const refresh = () => teacherDash(key);

  if (key === 'daily') {
    $('#dlAdd').onclick = async () => {
      const body = {
        title: $('#dlTitle').value.trim(),
        grade: $('#dlGrade').value,
        next_date: $('#dlNext').value.trim(),
        tasks: $('#dlTasks').value.trim(),
        words: $('#dlWords').value.trim(),
      };
      if (!body.title || (!body.tasks && !body.words)) return tMsg('dlMsg', 'اكتبي عنوان الحصة والمهام أو الكلمات المطلوبة', 0);
      try {
        await api('teacher/daily', { method: 'POST', body });
        S.content = await api('content');
        toast('تم نشر مهام وكلمات الحصة ✅', true);
        refresh();
      } catch (e) { tMsg('dlMsg', e.message, 0); }
    };
    document.querySelectorAll('[data-del="daily_lessons"]').forEach(b => b.onclick = () => {
      confirmModal('متأكدة من مسح مهام الحصة دي؟', async () => {
        try { await api('teacher/del', { method: 'POST', body: { table: 'daily_lessons', id: +b.dataset.id } }); S.content = await api('content'); refresh(); toast('تم المسح ✅'); }
        catch (e) { toast(e.message); }
      });
    });
  }

  if (key === 'voice') {
    let mediaRec = null, chunks = [], recBlob = null, recSec = 0, timer = null;
    const btn = $('#recBtn'), tEl = $('#recTime'), prev = $('#recPrev'), hint = $('#recHint');
    btn.onclick = async () => {
      if (mediaRec && mediaRec.state === 'recording') {
        mediaRec.stop();
        clearInterval(timer);
        btn.classList.remove('live'); btn.textContent = '🎙️';
        hint.textContent = 'تم التسجيل ✅ تقدري تسمعيه تحت قبل النشر.';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
        mediaRec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        chunks = []; recSec = 0; recBlob = null;
        mediaRec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
        mediaRec.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          recBlob = new Blob(chunks, { type: mediaRec.mimeType || 'audio/webm' });
          prev.src = URL.createObjectURL(recBlob);
          prev.classList.remove('hidden');
        };
        mediaRec.start(250);
        btn.classList.add('live'); btn.textContent = '⏹️';
        hint.textContent = 'جاري التسجيل الآن… دوسي للإيقاف';
        tEl.textContent = '0:00';
        timer = setInterval(() => { recSec++; tEl.textContent = fmtTime(recSec); }, 1000);
      } catch {
        tMsg('vcMsg', 'مقدرتش أفتح المايكروفون — تأكدي من صلاحية المايك أو اختاري ملف صوتي.', 0);
      }
    };

    $('#vcUp').onclick = async () => {
      const f = $('#vcFile').files[0] || recBlob;
      if (!f) return tMsg('vcMsg', 'سجلي بصوتك الأول أو اختاري ملف صوتي', 0);
      const title = $('#vcTitle').value.trim();
      if (!title) return tMsg('vcMsg', 'اكتبي عنوان للتسجيل الصوتي', 0);
      const fd = new FormData();
      fd.append('audio', f, f.name || 'voice.webm');
      fd.append('title', title);
      fd.append('category', $('#vcCat').value);
      fd.append('grade', $('#vcGrade').value);
      fd.append('duration', String(recSec || 0));
      fd.append('mime', f.type || 'audio/webm');
      tMsg('vcMsg', 'جاري رفع التسجيل…', 1);
      try {
        await api('teacher/voice', { method: 'POST', body: fd });
        S.content = await api('content');
        toast('اتنشر الفويس نوت ✅', true);
        refresh();
      } catch (e) { tMsg('vcMsg', e.message, 0); }
    };
  }

  if (key === 'scan') {
    let parsed = [];
    const renderPreview = () => {
      if (!parsed.length) { $('#scPreview').innerHTML = ''; return; }
      $('#scPreview').innerHTML = `
        <div class="grid2" style="margin-bottom:12px">
          <div class="field"><label>عنوان الاختبار</label><input id="scTitle" placeholder="مثال: اختبار الوحدة الأولى"></div>
          <div class="field"><label>الصف الدراسي</label><select id="scGrade">${GRADE_OPTS}</select></div>
        </div>
        ${parsed.map((q, qi) => `
          <div class="ocr-card">
            <div style="font-weight:700;margin-bottom:6px">${qi + 1}. ${esc(q.q)}</div>
            <div class="ocr-choices">
              ${q.choices.map((ch, ci) => `
                <button type="button" class="ocr-ch ${q.answer === ci ? 'ans' : ''}" data-qi="${qi}" data-ci="${ci}">
                  <span>${q.answer === ci ? '✅' : '⚪'}</span><span>${esc(ch)}</span>
                </button>`).join('')}
            </div>
          </div>`).join('')}
        <button class="btn green" style="width:100%;justify-content:center;margin-top:10px" id="scSave">نشر الاختبار فورًا (${parsed.length} سؤال) ⚡</button>`;
      $('#scPreview').querySelectorAll('.ocr-ch').forEach(b => b.onclick = () => {
        parsed[+b.dataset.qi].answer = +b.dataset.ci;
        renderPreview();
      });
      $('#scSave').onclick = async () => {
        const title = $('#scTitle').value.trim();
        if (!title) return tMsg('scMsg', 'اكتبي عنوان الاختبار الأول', 0);
        try {
          await api('teacher/quiz', { method: 'POST', body: { title, grade: $('#scGrade').value, questions: parsed } });
          S.content = await api('content');
          toast('تم نشر الاختبار بنجاح ✅', true);
          $('#scTxt').value = ''; parsed = []; renderPreview();
          tMsg('scMsg', 'الاختبار اتنشر للطلبة فورًا ✅', 1);
        } catch (e) { tMsg('scMsg', e.message, 0); }
      };
    };

    $('#scImg').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const txt = await runImageOcr(f, $('#scMsg'));
        $('#scTxt').value = txt;
        parsed = parseExamText(txt);
        tMsg('scMsg', parsed.length ? `اتعرفنا على ${parsed.length} سؤال ✅ راجعي الإجابة الصح وانشري` : 'تم استخراج النص — رتّبي الأسئلة واضغطي تحليل.', 1);
        renderPreview();
      } catch (err) { tMsg('scMsg', err.message, 0); }
    };

    $('#scParse').onclick = () => {
      parsed = parseExamText($('#scTxt').value);
      if (!parsed.length) return tMsg('scMsg', 'مقدرتش أطلع أسئلة — اتأكدي إن كل سؤال تحته اختيارات.', 0);
      tMsg('scMsg', `طلعنا ${parsed.length} سؤال ✅ اختاري الإجابة الصح لكل سؤال وانشري.`, 1);
      renderPreview();
    };
  }

  if (key === 'pdf') {
    $('#pdfUp').onclick = async () => {
      const f = $('#pdfFile').files[0];
      const extUrl = $('#pdfUrl').value.trim();
      if (!f && !extUrl) return tMsg('pdfMsg', 'اختاري ملف PDF أو حطي رابط الكتاب', 0);
      const fd = new FormData();
      if (f) fd.append('file', f);
      if (extUrl) fd.append('external_url', extUrl);
      fd.append('title', $('#pdfTitle').value.trim() || (f ? f.name : 'كتاب ثانوية عامة'));
      fd.append('unit', $('#pdfUnit').value.trim());
      fd.append('grade', $('#pdfGrade').value);
      fd.append('kind', $('#pdfKind').value);
      tMsg('pdfMsg', 'جاري الرفع…', 1);
      try { await api('teacher/pdf', { method: 'POST', body: fd }); S.content = await api('content'); toast('اترفع بنجاح ✅', true); refresh(); }
      catch (e) { tMsg('pdfMsg', e.message, 0); }
    };
  }

  if (key === 'announce') {
    $('#anGo').onclick = async () => {
      const text = $('#anTxt').value.trim();
      if (!text) return tMsg('anMsg', 'اكتبي الإعلان', 0);
      try {
        await api('teacher/announce', { method: 'POST', body: { text, grade: $('#anGrade').value, pinned: $('#anPin').checked } });
        S.content = await api('content'); $('#anTxt').value = '';
        tMsg('anMsg', 'اتنشر الإعلان للطلبة ✅', 1);
      } catch (e) { tMsg('anMsg', e.message, 0); }
    };
  }

  if (key === 'vocab') {
    $('#vAdd').onclick = async () => {
      const body = { theme: $('#vTheme').value.trim() || 'عام', grade: $('#vGrade').value, fr: $('#vFr').value.trim(), ar: $('#vAr').value.trim(), example: $('#vEx').value.trim() };
      if (!body.fr || !body.ar) return tMsg('vMsg', 'اكتبي الكلمة والمعنى', 0);
      try { await api('teacher/vocab', { method: 'POST', body }); S.content = await api('content'); $('#vFr').value = $('#vAr').value = $('#vEx').value = ''; tMsg('vMsg', 'اتضافت للقاموس ✅', 1); }
      catch (e) { tMsg('vMsg', e.message, 0); }
    };
  }

  if (key === 'grammar') {
    $('#grAdd').onclick = async () => {
      const body = { grade: $('#grGrade').value, title_ar: $('#grTa').value.trim(), title_fr: $('#grTf').value.trim(), body_ar: $('#grBody').value.trim(), examples: $('#grEx').value };
      if (!body.title_ar || !body.body_ar) return tMsg('grMsg', 'كمّلي العنوان والشرح', 0);
      try { await api('teacher/grammar', { method: 'POST', body }); S.content = await api('content'); $('#grTa').value = $('#grTf').value = $('#grBody').value = $('#grEx').value = ''; tMsg('grMsg', 'اتضافت القاعدة ✅', 1); }
      catch (e) { tMsg('grMsg', e.message, 0); }
    };
  }

  if (key === 'verb') {
    $('#vbAdd').onclick = async () => {
      const body = { grade: $('#vbGrade').value, infinitive: $('#vbInf').value.trim(), ar: $('#vbAr').value.trim(), grp: $('#vbGrp').value, present: $('#vbPres').value, passe: $('#vbPasse').value, futur: $('#vbFut').value };
      if (!body.infinitive || !body.ar || !body.present.trim()) return tMsg('vbMsg', 'كمّلي المصدر والمعنى والمضارع', 0);
      try { await api('teacher/verb', { method: 'POST', body }); S.content = await api('content'); $('#vbInf').value = $('#vbAr').value = $('#vbPres').value = $('#vbPasse').value = $('#vbFut').value = ''; tMsg('vbMsg', 'اتضاف الفعل ✅', 1); }
      catch (e) { tMsg('vbMsg', e.message, 0); }
    };
  }

  if (key === 'quiz') {
    $('#qQuiz').onchange = e => $('#qNewWrap').classList.toggle('hidden', !!e.target.value);
    $('#qAdd').onclick = async () => {
      const sel = $('#qQuiz').value;
      const old = sel ? S.content.quizzes.find(q => q.id === +sel) : null;
      const title = old ? old.title : $('#qNewTitle').value.trim();
      const grade = old ? old.grade : $('#qGrade').value;
      const q = $('#qQ').value.trim();
      const choices = [$('#qC1').value, $('#qC2').value, $('#qC3').value, $('#qC4').value].map(x => x.trim()).filter(Boolean);
      if (!title || !q || choices.length < 2) return tMsg('qMsg', 'كمّلي العنوان والسؤال واختيارين على الأقل', 0);
      try {
        const questions = old ? [...old.questions, { q, choices, answer: 0, explain: $('#qEx').value.trim() }] : [{ q, choices, answer: 0, explain: $('#qEx').value.trim() }];
        if (old) await api('teacher/del', { method: 'POST', body: { table: 'quizzes', id: +sel } });
        await api('teacher/quiz', { method: 'POST', body: { title, grade, questions } });
        S.content = await api('content');
        tMsg('qMsg', 'اتضاف السؤال ✅', 1);
        $('#qQ').value = $('#qC1').value = $('#qC2').value = $('#qC3').value = $('#qC4').value = $('#qEx').value = '';
      } catch (e) { tMsg('qMsg', e.message, 0); }
    };
  }

  if (key === 'settings') {
    $('#setGo').onclick = async () => {
      try {
        await api('teacher/settings', { method: 'POST', body: { hero_tag: $('#heroTag').value.trim(), theme: $('#themeSel').value } });
        S.content = await api('content');
        tMsg('setMsg', 'اتحفظت الإعدادات ✅', 1);
      } catch (e) { tMsg('setMsg', e.message, 0); }
    };
  }

  if (key === 'password') {
    $('#pwGo').onclick = async () => {
      try {
        await api('teacher/password', { method: 'POST', body: { current: $('#pwOld').value, next: $('#pwNew').value } });
        tMsg('pwMsg', 'اتغيرت كلمة السر ✅', 1);
        $('#pwOld').value = $('#pwNew').value = '';
      } catch (e) { tMsg('pwMsg', e.message, 0); }
    };
  }

  if (key === 'manage') {
    const mgrRender = kind => {
      const tableMap = { daily_lessons: 'daily_lessons', voices: 'voice_notes', pdfs: 'pdfs', announcements: 'announcements', quizzes: 'quizzes', grammar: 'grammar', vocab: 'vocab', verbs: 'verbs' };
      const rows = {
        daily_lessons: (S.content.daily_lessons || []).map(d => [`📝 ${esc(d.title)} ${gradeTag(d.grade)}`, d.id]),
        voices: (S.content.voices || []).map(v => [`🎙️ ${esc(v.title)} ${gradeTag(v.grade)}`, v.id]),
        pdfs: (S.content.pdfs || []).map(p => [`${p.kind === 'book' ? '📚' : '📄'} ${esc(p.title)} ${gradeTag(p.grade)}`, p.id]),
        announcements: (S.content.announcements || []).map(a => [`📣 ${esc(a.text.slice(0, 70))} ${gradeTag(a.grade)}`, a.id]),
        quizzes: (S.content.quizzes || []).map(q => [`⚡ ${esc(q.title)} (${q.questions.length} سؤال) ${gradeTag(q.grade)}`, q.id]),
        grammar: (S.content.grammar || []).map(g => [`📖 ${esc(g.title_ar)} ${gradeTag(g.grade)}`, g.id]),
        vocab: (S.content.vocab || []).map(v => [`<span class="fr">${esc(v.fr)}</span> — ${esc(v.ar)} ${gradeTag(v.grade)}`, v.id]),
        verbs: (S.content.verbs || []).map(v => [`<span class="fr">${esc(v.infinitive)}</span> — ${esc(v.ar)}`, v.id]),
      }[kind] || [];
      $('#mgrBody').innerHTML = rows.length ? rows.map(([h, id]) => `
        <div class="vrow" style="margin-bottom:6px"><span style="flex:1;font-size:.88rem">${h}</span>
        <button class="del-btn" data-del="${tableMap[kind]}" data-id="${id}">مسح</button></div>`).join('')
        : '<div class="empty">فاضي.</div>';
      $('#mgrBody').querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
        confirmModal('متأكدة من المسح؟', async () => {
          try { await api('teacher/del', { method: 'POST', body: { table: b.dataset.del, id: +b.dataset.id } }); S.content = await api('content'); mgrRender(kind); toast('تم المسح ✅'); }
          catch (e) { toast(e.message); }
        });
      });
    };
    document.querySelectorAll('[data-mgr]').forEach(b => b.onclick = () => {
      document.querySelectorAll('[data-mgr]').forEach(x => x.classList.toggle('on', x === b));
      mgrRender(b.dataset.mgr);
    });
    mgrRender('daily_lessons');
  }

  if (key === 'students') {
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      confirmModal('متأكدة من مسح الطالب ده؟', async () => {
        try { await api('teacher/del', { method: 'POST', body: { table: 'students', id: b.dataset.id } }); refresh(); }
        catch (e) { toast(e.message); }
      });
    });
    document.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => {
      const m = document.createElement('div');
      m.className = 'modal-bk';
      m.innerHTML = `<div class="modal">
        <h2>تعديل اسم الطالب</h2>
        <input id="rnInp" value="${esc(b.dataset.name)}">
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="btn primary sm" id="rnSave">حفظ</button>
          <button class="btn ghost sm" id="rnCancel">إلغاء</button>
        </div>
      </div>`;
      document.body.appendChild(m);
      $('#rnCancel', m).onclick = () => m.remove();
      $('#rnSave', m).onclick = async () => {
        const name = $('#rnInp', m).value.trim();
        if (!name) return toast('اكتبي الاسم الجديد');
        try { await api('teacher/student-rename', { method: 'POST', body: { code: b.dataset.ren, name } }); m.remove(); toast('الاسم اتغير ✅', true); refresh(); }
        catch (e) { toast(e.message); }
      };
    });
  }
}
function tMsg(id, txt, ok) { const m = document.getElementById(id); if (m) { m.className = 'msg ' + (ok ? 'ok' : 'no'); m.textContent = txt; } }
