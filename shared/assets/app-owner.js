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
    if (!navigator.onLine) { $('#oMsg').className = 'msg no'; $('#oMsg').textContent = 'لأول مرة لازم نت لتسجيل الدخول، وبعدها اللوحة هتشتغل أوفلاين.'; return; }
    try {
      const r = await api('owner/login', { method: 'POST', body: { password: $('#op').value } });
      setOwnerToken(r.token);
      ownerHome();
    } catch (e) { $('#oMsg').className = 'msg no'; $('#oMsg').textContent = e.message; }
  };
  $('#oGo').onclick = go;
  $('#op').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#op').focus();
}

let O_DATA = null;
let O_OFFLINE = false;
let O_FILTER = { q: '', grade: 'all', status: 'all' };

function exportStudentsCsv(list) {
  if (!list.length) return toast('مفيش طلبة في القائمة الحالية للتصدير');
  const csvCell = val => {
    let s = String(val ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ['الكود', 'الاسم', 'الإيميل', 'الصف', 'النقاط', 'الأيام المتتالية', 'ربط الموبايل', 'الحالة', 'آخر نشاط', 'تاريخ التسجيل'];
  const rows = list.map(s => [
    s.code, s.name, s.email || '', gradeLabel(s.grade), s.xp, s.streak,
    s.device_bound ? 'مربوط' : 'غير مربوط',
    s.banned ? 'محظور' : 'نشط',
    s.last_active || '', s.created_at || '',
  ].map(csvCell).join(','));
  const bom = '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([bom], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `mme-karima-students-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast(`تم تصدير ${list.length} طالب بنجاح 📥`, true);
}

function buildStudentWhatsappMsg({ name, email, grade, password, code }) {
  const lines = [
    `🇫🇷 *أهلاً يا ${name}*`,
    `تم تجهيز حسابك على منصة مدام كريمة للفرنساوي (${gradeLabel(grade)}):`,
    `🔗 رابط الدخول لصفك مباشرة:`,
    studentGradeLink(grade),
  ];
  if (email) lines.push(`📧 الإيميل: ${email}`);
  if (password) lines.push(`🔑 كلمة السر: ${password}`);
  if (code) lines.push(`🆔 الكود: ${code}`);
  lines.push('', 'بالتوفيق والدرجة النهائية إن شاء الله ⭐');
  return lines.join('\n');
}

async function ownerHome() {
  app().innerHTML = '<div class="spinner"></div>';
  O_OFFLINE = false;
  try {
    O_DATA = await api('owner/dashboard');
    localStorage.setItem('mme_owner_dash_cache', JSON.stringify(O_DATA));
  } catch (e) {
    if (e && (e.status === 401 || e.status === 403)) {
      setOwnerToken(null);
      return ownerLogin();
    }
    O_OFFLINE = true;
    try { O_DATA = JSON.parse(localStorage.getItem('mme_owner_dash_cache') || 'null'); } catch { O_DATA = null; }
    if (!O_DATA) {
      const c = S.content || {};
      O_DATA = {
        students: [],
        stats: { total_students: 0, active_today: 0, banned_students: 0, grade1: 0, grade2: 0, grade3: 0, total_xp: 0 },
        counts: { vocab: (c.vocab || []).length, pdfs: (c.pdfs || []).length, voices: (c.voices || []).length },
      };
    }
  }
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
    ${(O_OFFLINE || !navigator.onLine) ? `<div class="announce" style="margin-bottom:14px"><div class="stamp">📦</div><p><b>وضع الأوفلاين:</b> معروض آخر بيانات محفوظة للطلبة (البحث، الفلترة، تصدير CSV، QR ورسائل الواتساب شغالين، والمحتوى الجديد بيتخزن لحد ما النت يرجع).</p></div>` : ''}
    <div class="pwa-bar hidden" id="oOutbox" style="margin-bottom:14px"></div>
    <div class="t-stats">
      <div class="t-stat"><b>${stats.total_students}</b><span>إجمالي الطلبة</span></div>
      <div class="t-stat"><b>${stats.active_today}</b><span>نشط اليوم</span></div>
      <div class="t-stat"><b>${stats.banned_students}</b><span>محظورين</span></div>
      <div class="t-stat"><b>${stats.grade1} / ${stats.grade2} / ${stats.grade3}</b><span>أولى / تانية / تالتة</span></div>
      <div class="t-stat"><b>${stats.total_xp}</b><span>مجموع النقاط</span></div>
    </div>

    <div class="chips" style="margin-bottom:14px">
      <button class="btn green sm" id="oAddStu">➕ إضافة طالب يدويًا</button>
      <button class="btn primary sm" id="oExportCsv">📥 تصدير كشف الطلبة (CSV)</button>
      <button class="btn primary sm" id="oDailyMgr">📝 مهام وكلمات الحصة</button>
      <button class="btn ghost sm" id="oQrMgr">🔗 روابط و QR الصفوف</button>
      <button class="btn primary sm" id="oTeacherPw">🔑 تعيين باسورد مدام كريمة</button>
      <button class="btn ghost sm" id="oOwnerPw">🛡️ تغيير باسورد الإدارة</button>
      <button class="btn ghost sm" id="oContentMgr">📚 إدارة المحتوى (${(counts.vocab||0)} كلمة · ${(counts.pdfs||0)} PDF · ${(counts.voices||0)} ريكورد)</button>
      <button class="btn ghost sm" id="oSignOut">🚪 تسجيل الخروج</button>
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
              <button class="act-btn green" data-ocopy="${esc(s.code)}">📱 واتساب</button>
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
  $('#oExportCsv').onclick = () => exportStudentsCsv(list);
  $('#oDailyMgr').onclick = () => teacherDash('daily');
  $('#oQrMgr').onclick = () => teacherSection('qr');
  $('#oTeacherPw').onclick = () => openTeacherPwModal();
  $('#oOwnerPw').onclick = () => openOwnerPwModal();
  $('#oContentMgr').onclick = () => teacherDash('manage');
  $('#oSignOut').onclick = () => confirmModal('عايز تخرج من لوحة الإدارة؟', () => { setOwnerToken(null); ownerLogin(); });
  renderOutboxBanner('oOutbox');

  document.querySelectorAll('[data-ocopy]').forEach(b => b.onclick = () => {
    const stu = students.find(x => x.code === b.dataset.ocopy);
    if (stu) copyText(buildStudentWhatsappMsg(stu), `تم نسخ بيانات ${stu.name} للواتساب 📱`);
  });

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
      const r = await api(isEdit ? 'owner/student-update' : 'owner/student-create', { method: 'POST', body });
      toast(isEdit ? 'تم تحديث البيانات ✅' : 'تمت إضافة الطالب ✅', true);
      const savedCode = (r && r.code) || (stu && stu.code) || '';
      const waMsg = buildStudentWhatsappMsg({ ...body, code: savedCode });
      m.innerHTML = `<div class="modal">
        <h2>✅ تم الحفظ بنجاح</h2>
        <p style="margin-bottom:10px">تقدر تنسخ رسالة فيها بيانات الدخول جاهزة وتبعتها للطالب على الواتساب:</p>
        <textarea id="osWaTxt" rows="6" readonly style="width:100%;border:1.5px solid var(--line);border-radius:12px;background:rgba(255,255,255,.06);color:var(--ink);padding:10px;font-size:.86rem;line-height:1.65;margin-bottom:12px">${esc(waMsg)}</textarea>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn green sm" id="osCopyWa">📋 نسخ رسالة الواتساب</button>
          <button class="btn ghost sm" id="osDone">إغلاق</button>
        </div>
      </div>`;
      $('#osCopyWa', m).onclick = () => copyText(waMsg, 'تم نسخ بيانات الطالب للواتساب 📱');
      $('#osDone', m).onclick = () => { m.remove(); ownerHome(); };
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
