/* ===== Mme Karima v2 — Project Owner Master Control Dashboard ===== */
function vOwner() {
  if (!S.ownerToken) return ownerLogin();
  ownerHome();
}

function ownerLogin() {
  app().innerHTML = secHead('لوحة تحكم المالك (الإدارة الكاملة)', 'owner console', 'تحكم كامل في الطلبة، الحظر، كلمات السر، فك ربط الأجهزة، والمحتوى.') + `
    <div class="panel" style="max-width:420px;margin:auto">
      <div class="field"><label>كلمة سر الإدارة العليا</label>
      <input type="password" id="op" placeholder="••••••••"></div>
      <button class="btn green" style="width:100%;justify-content:center" id="oGo">دخول الإدارة 🛡️</button>
      <div class="msg" id="oMsg"></div>
    </div>`;
  const go = async () => {
    try {
      const r = await api('owner/login', { method: 'POST', body: { password: $('#op').value } });
      S.ownerToken = r.token;
      sessionStorage.setItem('mme_owner', r.token);
      ownerHome();
    } catch (e) { $('#oMsg').className = 'msg no'; $('#oMsg').textContent = e.message; }
  };
  $('#oGo').onclick = go;
  $('#op').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#op').focus();
}

let O_DATA = null;
let O_FILTER = { q: '', grade: 'all', status: 'all' };

async function ownerHome() {
  app().innerHTML = '<div class="spinner"></div>';
  try { O_DATA = await api('owner/dashboard'); }
  catch { S.ownerToken = null; sessionStorage.removeItem('mme_owner'); return ownerLogin(); }
  renderOwnerDashboard();
}

function renderOwnerDashboard() {
  const { students, stats, counts } = O_DATA;
  const q = O_FILTER.q.toLowerCase();
  const list = students.filter(s => {
    if (O_FILTER.grade !== 'all' && s.grade !== O_FILTER.grade) return false;
    if (O_FILTER.status === 'banned' && !s.banned) return false;
    if (O_FILTER.status === 'active' && s.banned) return false;
    if (q && !s.name.toLowerCase().includes(q) && !s.email.toLowerCase().includes(q) && !s.code.includes(q)) return false;
    return true;
  });

  app().innerHTML = secHead('لوحة المالك — التحكم الكامل', 'master dashboard', 'كل بيانات الطلبة، الإضافة اليدوية، تعديل الاسم والإيميل والباسورد، الحظر، وفك ربط الموبايل.') + `
    <div class="t-stats">
      <div class="t-stat"><b>${stats.total_students}</b><span>إجمالي الطلبة</span></div>
      <div class="t-stat"><b>${stats.active_today}</b><span>نشط اليوم</span></div>
      <div class="t-stat"><b>${stats.banned_students}</b><span>محظورين</span></div>
      <div class="t-stat"><b>${stats.grade1} / ${stats.grade2} / ${stats.grade3}</b><span>أولى / تانية / تالتة</span></div>
      <div class="t-stat"><b>${stats.total_xp}</b><span>مجموع النقاط</span></div>
    </div>

    <div class="chips" style="margin-bottom:14px">
      <button class="btn green sm" id="oAddStu">➕ إضافة طالب يدويًا</button>
      <button class="btn primary sm" id="oDailyMgr">📝 مهام وكلمات الحصة</button>
      <button class="btn primary sm" id="oTeacherPw">🔑 تعيين باسورد مدام كريمة</button>
      <button class="btn ghost sm" id="oOwnerPw">🛡️ تغيير باسورد الإدارة</button>
      <button class="btn ghost sm" id="oContentMgr">📚 إدارة المحتوى (${(counts.vocab||0)} كلمة · ${(counts.pdfs||0)} PDF · ${(counts.voices||0)} ريكورد)</button>
    </div>

    <div class="panel">
      <div class="grid2" style="margin-bottom:12px">
        <div class="search-box" style="margin-bottom:0">🔎 <input id="oSearch" placeholder="ابحث بالاسم أو الإيميل أو الكود…" value="${esc(O_FILTER.q)}"></div>
        <div style="display:flex;gap:8px">
          <select id="oGradeF" style="flex:1;border:1.5px solid var(--line);border-radius:12px;background:var(--bg2);padding:8px">
            <option value="all" ${O_FILTER.grade==='all'?'selected':''}>كل الصفوف</option>
            <option value="1" ${O_FILTER.grade==='1'?'selected':''}>أولى ثانوي</option>
            <option value="2" ${O_FILTER.grade==='2'?'selected':''}>تانية ثانوي</option>
            <option value="3" ${O_FILTER.grade==='3'?'selected':''}>تالتة ثانوي</option>
          </select>
          <select id="oStatF" style="flex:1;border:1.5px solid var(--line);border-radius:12px;background:var(--bg2);padding:8px">
            <option value="all" ${O_FILTER.status==='all'?'selected':''}>كل الحالات</option>
            <option value="active" ${O_FILTER.status==='active'?'selected':''}>نشط فقط</option>
            <option value="banned" ${O_FILTER.status==='banned'?'selected':''}>محظور فقط</option>
          </select>
        </div>
      </div>

      <div class="tbl-wrap">
        <table class="tbl">
          <tr><th>الكود</th><th>الاسم</th><th>الإيميل</th><th>الصف</th><th>النقاط</th><th>الموبايل</th><th>الحالة</th><th>تحكم</th></tr>
          ${list.map(s => `<tr>
            <td class="fr">${esc(s.code)}</td>
            <td><b>${esc(s.name)}</b></td>
            <td class="fr" style="font-size:.82rem;color:var(--ink-soft)">${esc(s.email || '—')}</td>
            <td>${gradeTag(s.grade)}</td>
            <td>${s.xp} ⭐</td>
            <td>${s.device_bound ? '<span class="grade-tag g1">مربوط 🔒</span>' : '<span style="color:var(--muted);font-size:.78rem">غير مربوط</span>'}</td>
            <td>${s.banned ? `<span class="grade-tag g3">محظور</span>` : '<span class="grade-tag g1">نشط</span>'}</td>
            <td style="white-space:nowrap">
              <button class="act-btn blue" data-oedit="${esc(s.code)}">تعديل</button>
              <button class="act-btn ${s.banned ? 'green' : 'warn'}" data-oban="${esc(s.code)}">${s.banned ? 'فك الحظر' : 'حظر'}</button>
              ${s.device_bound ? `<button class="act-btn" data-oreset="${esc(s.code)}">فك الموبايل</button>` : ''}
              <button class="del-btn" data-odel="${esc(s.code)}">حذف</button>
            </td>
          </tr>`).join('') || `<tr><td colspan="8" class="empty">مفيش طلبة مطابقين للبحث</td></tr>`}
        </table>
      </div>
    </div>`;

  $('#oSearch').oninput = e => { O_FILTER.q = e.target.value; renderOwnerDashboard(); const inp = $('#oSearch'); inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; };
  $('#oGradeF').onchange = e => { O_FILTER.grade = e.target.value; renderOwnerDashboard(); };
  $('#oStatF').onchange = e => { O_FILTER.status = e.target.value; renderOwnerDashboard(); };

  $('#oAddStu').onclick = () => openStudentModal(null);
  $('#oDailyMgr').onclick = () => teacherDash('daily');
  $('#oTeacherPw').onclick = () => openTeacherPwModal();
  $('#oOwnerPw').onclick = () => openOwnerPwModal();
  $('#oContentMgr').onclick = () => teacherDash('manage');

  document.querySelectorAll('[data-oedit]').forEach(b => b.onclick = () => {
    const stu = students.find(x => x.code === b.dataset.oedit);
    if (stu) openStudentModal(stu);
  });

  document.querySelectorAll('[data-oban]').forEach(b => b.onclick = () => {
    const stu = students.find(x => x.code === b.dataset.oban);
    if (!stu) return;
    if (stu.banned) {
      confirmModal(`فك الحظر عن ${stu.name}؟`, async () => {
        try { await api('owner/student-ban', { method: 'POST', body: { code: stu.code, banned: 0 } }); toast('تم فك الحظر ✅', true); ownerHome(); }
        catch (e) { toast(e.message); }
      });
    } else {
      openBanModal(stu);
    }
  });

  document.querySelectorAll('[data-oreset]').forEach(b => b.onclick = () => {
    confirmModal('فك ربط الموبايل عشان الطالب يقدر يسجل دخول من موبايل جديد؟', async () => {
      try { await api('owner/student-reset-device', { method: 'POST', body: { code: b.dataset.oreset } }); toast('تم فك ربط الجهاز ✅', true); ownerHome(); }
      catch (e) { toast(e.message); }
    });
  });

  document.querySelectorAll('[data-odel]').forEach(b => b.onclick = () => {
    confirmModal('حذف الطالب نهائيًا من قاعدة البيانات؟', async () => {
      try { await api('owner/student-delete', { method: 'POST', body: { code: b.dataset.odel } }); toast('تم حذف الطالب ✅'); ownerHome(); }
      catch (e) { toast(e.message); }
    });
  });
}

function openStudentModal(stu) {
  const isEdit = !!stu;
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>${isEdit ? `تعديل بيانات: ${esc(stu.name)}` : 'إضافة طالب جديد يدويًا'}</h2>
    <input id="osName" placeholder="الاسم بالكامل" value="${esc(stu ? stu.name : '')}">
    <input id="osEmail" type="email" dir="ltr" placeholder="الإيميل (اختياري للإضافة اليدوية)" value="${esc(stu ? stu.email : '')}">
    <input id="osPass" type="password" dir="ltr" placeholder="${isEdit ? 'كلمة سر جديدة (سيبها فاضية لو مش هتغيرها)' : 'كلمة السر'}">
    <select id="osGrade">
      <option value="1" ${stu && stu.grade==='1'?'selected':''}>أولى ثانوي</option>
      <option value="2" ${stu && stu.grade==='2'?'selected':''}>تانية ثانوي</option>
      <option value="3" ${!stu || stu.grade==='3'?'selected':''}>تالتة ثانوي</option>
    </select>
    <input id="osXp" type="number" min="0" placeholder="النقاط (XP)" value="${stu ? stu.xp : 0}">
    <div style="display:flex;gap:10px;justify-content:center;margin-top:6px">
      <button class="btn green sm" id="osSave">${isEdit ? 'حفظ التعديلات' : 'إضافة الطالب'}</button>
      <button class="btn ghost sm" id="osCancel">إلغاء</button>
    </div>
    <div class="msg no" id="osMsg"></div>
  </div>`;
  document.body.appendChild(m);
  $('#osCancel', m).onclick = () => m.remove();
  $('#osSave', m).onclick = async () => {
    const body = {
      code: stu ? stu.code : undefined,
      name: $('#osName', m).value.trim(),
      email: $('#osEmail', m).value.trim(),
      password: $('#osPass', m).value,
      grade: $('#osGrade', m).value,
      xp: Number($('#osXp', m).value) || 0,
    };
    try {
      await api(isEdit ? 'owner/student-update' : 'owner/student-create', { method: 'POST', body });
      m.remove();
      toast(isEdit ? 'تم تحديث البيانات ✅' : 'تمت إضافة الطالب ✅', true);
      ownerHome();
    } catch (e) { $('#osMsg', m).textContent = e.message; }
  };
}

function openBanModal(stu) {
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>حظر الطالب: ${esc(stu.name)}</h2>
    <p>الطالب هيتم طرده فورًا ومش هيقدر يدخل أو يستخدم المنصة.</p>
    <input id="obReason" placeholder="سبب الحظر (اختياري)">
    <div style="display:flex;gap:10px;justify-content:center">
      <button class="btn red sm" id="obGo">تأكيد الحظر 🚫</button>
      <button class="btn ghost sm" id="obNo">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(m);
  $('#obNo', m).onclick = () => m.remove();
  $('#obGo', m).onclick = async () => {
    try {
      await api('owner/student-ban', { method: 'POST', body: { code: stu.code, banned: 1, reason: $('#obReason', m).value.trim() } });
      m.remove(); toast('تم حظر الطالب ✅'); ownerHome();
    } catch (e) { toast(e.message); }
  };
}

function openTeacherPwModal() {
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>تعيين كلمة سر جديدة لمدام كريمة</h2>
    <input id="tpNew" type="password" placeholder="كلمة السر الجديدة">
    <div style="display:flex;gap:10px;justify-content:center">
      <button class="btn primary sm" id="tpSave">حفظ</button>
      <button class="btn ghost sm" id="tpNo">إلغاء</button>
    </div>
    <div class="msg no" id="tpErr"></div>
  </div>`;
  document.body.appendChild(m);
  $('#tpNo', m).onclick = () => m.remove();
  $('#tpSave', m).onclick = async () => {
    try {
      await api('owner/teacher-password', { method: 'POST', body: { next: $('#tpNew', m).value } });
      m.remove(); toast('تم تغيير باسورد مدام كريمة ✅', true);
    } catch (e) { $('#tpErr', m).textContent = e.message; }
  };
}

function openOwnerPwModal() {
  const m = document.createElement('div');
  m.className = 'modal-bk';
  m.innerHTML = `<div class="modal">
    <h2>تغيير كلمة سر الإدارة العليا</h2>
    <input id="opOld" type="password" placeholder="كلمة السر الحالية">
    <input id="opNew" type="password" placeholder="كلمة السر الجديدة (6 حروف فأكثر)">
    <div style="display:flex;gap:10px;justify-content:center">
      <button class="btn green sm" id="opSave">حفظ</button>
      <button class="btn ghost sm" id="opNo">إلغاء</button>
    </div>
    <div class="msg no" id="opErr"></div>
  </div>`;
  document.body.appendChild(m);
  $('#opNo', m).onclick = () => m.remove();
  $('#opSave', m).onclick = async () => {
    try {
      await api('owner/password', { method: 'POST', body: { current: $('#opOld', m).value, next: $('#opNew', m).value } });
      m.remove(); toast('تم تغيير كلمة سر الإدارة ✅', true);
    } catch (e) { $('#opErr', m).textContent = e.message; }
  };
}
