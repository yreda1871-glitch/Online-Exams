/* ============================================================
   لوحة الإدارة > حسابات جديدة
   - قائمة بكل حساب جديد: الصورة اللي اتاخدت عند الدخول، الاسم والكود،
     الفرقة، تاريخ التسجيل، مصدر الدخول، الجهاز، والحالة اللي الأدمن بيحددها.
   - مفتاح واحد (onboarding_v1) بيشغّل ويطفي ميزة الدخول الجديد كلها
     من ناحية الطالب: فتح المكتبة + بطاقة أحدث كتاب + صورة الدخول.
   ============================================================ */
(function () {
  'use strict';
  var STATUS = [['new', 'جديد'], ['checked', 'تم الفحص'], ['suspicious', 'مشكوك'], ['fake', 'حساب وهمي']];
  var PHOTO_LABEL = { pending: 'لسه مفيش', refused: 'امتنع', no_camera: 'بدون كاميرا', taken: '—' };
  var itemsCache = [];

  function el(id) { return document.getElementById(id); }
  function esc2(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function statusLabel(v) {
    for (var i = 0; i < STATUS.length; i++) if (STATUS[i][0] === v) return STATUS[i][1];
    return 'جديد';
  }
  function statusColor(v) {
    return v === 'fake' ? '#b91c1c' : v === 'suspicious' ? '#b45309' : v === 'checked' ? '#15803d' : '#334155';
  }
  function injectCss() {
    if (el('accCss')) return;
    var css = ''
      + '#accountsPage .acc-ph{border:1px solid #0f766e33;background:#ecfdf5;color:#065f46;border-radius:12px;padding:10px 12px;font-family:inherit;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap}'
      + '#accountsPage .acc-ph:hover{background:#d1fae5}'
      + '#accountsPage .acc-photo{width:54px;height:54px;border-radius:12px;object-fit:cover;border:1px solid #e2e8f0;background:#f1f5f9}'
      + '#accountsPage .acc-noph{width:54px;height:54px;border-radius:12px;background:#f1f5f9;border:1px dashed #cbd5e1;display:flex;align-items:center;justify-content:center;font-size:10px;color:#94a3b8;text-align:center;line-height:1.2}'
      + '#accountsPage .acc-src{font-size:12px;color:#0f172a}'
      + '#accountsPage .acc-det{font-size:11px;color:#94a3b8;word-break:break-all;max-width:190px}'
      + '#accountsPage select.acc-sel{border:1px solid #cbd5e1;border-radius:10px;padding:7px 8px;font-family:inherit;font-size:13px;font-weight:800;background:#fff}'
      + '.acc-switch{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}'
      + '.acc-sw{position:relative;display:inline-block;width:56px;height:30px;flex:0 0 auto}'
      + '.acc-sw input{opacity:0;width:0;height:0}'
      + '.acc-sw span{position:absolute;inset:0;background:#cbd5e1;border-radius:30px;transition:.2s;cursor:pointer}'
      + '.acc-sw span:before{content:"";position:absolute;width:24px;height:24px;border-radius:50%;background:#fff;top:3px;right:3px;transition:.2s;box-shadow:0 1px 3px #0002}'
      + '.acc-sw input:checked + span{background:#15803d}'
      + '.acc-sw input:checked + span:before{transform:translateX(-26px)}'
      + '.acc-ov{position:fixed;inset:0;z-index:99999;background:#0b1f1788;display:flex;align-items:center;justify-content:center;padding:16px}'
      + '.acc-ov img{max-width:92vw;max-height:82vh;border-radius:16px;box-shadow:0 24px 60px #0006;background:#fff}'
      + '.acc-ov .acc-x{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);background:#fff;border:0;border-radius:14px;padding:12px 22px;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 8px 20px #0004}';
    var st = document.createElement('style');
    st.id = 'accCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function buildUi() {
    injectCss();
    var nav = document.querySelector('.nav');
    if (nav && !nav.querySelector('[data-page="accounts"]')) {
      var b = document.createElement('button');
      b.setAttribute('data-page', 'accounts');
      b.innerHTML = '<i>🆕</i>حسابات جديدة';
      b.addEventListener('click', function () { showAccounts(b); });
      var anchor = nav.querySelector('[data-page="verify"]');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
      else nav.appendChild(b);
    }
    var main = document.querySelector('#adminView .content') || el('adminView');
    if (main && !el('accountsPage')) {
      var d = document.createElement('div');
      d.id = 'accountsPage';
      d.className = 'hidden';
      d.innerHTML = ''
        + '<div class="pagehead"><div><h2>حسابات جديدة</h2><div class="sub" id="accountsCount"></div></div>'
        + '<button class="btn light small" onclick="OE_ACC.load()">تحديث ↻</button></div>'
        + '<div class="panel" style="margin-bottom:12px"><div class="acc-switch">'
        + '  <div><b>مفتاح ميزة الدخول الجديد</b><div class="muted" id="accFlagState" style="font-size:12px;margin-top:4px">جارٍ التحميل...</div></div>'
        + '  <label class="acc-sw"><input type="checkbox" id="accFlagToggle" onchange="OE_ACC.toggle(this.checked)"><span></span></label>'
        + '</div>'
        + '<div class="muted" style="font-size:12px;margin-top:10px">المفتاح ده بيشغّل ويطفي الحاجتين مع بعض: فتح المكتبة تلقائيًا مع بطاقة «ده أحدث كتاب عندنا» وزر تحميل أحدث كتاب، وصورة الدخول مع تسجيل مصدر الدخول والجهاز. لما يبقى مقفول مفيش حاجة منهم بتحصل ومفيش بيانات جديدة بتوصل هنا.</div></div>'
        + '<div class="notice info" style="margin-bottom:12px">صورة الدخول بتوصل هنا للإدارة بس، ومش بتظهر للطالب ومش صورة حسابه.</div>'
        + '<div class="panel"><div class="toolbar"><input id="accountsSearch" placeholder="ابحث بالاسم أو الكود..." oninput="filterTable(\'accountsTable\',this.value)"></div>'
        + '<div class="tablewrap"><table id="accountsTable"><thead><tr><th>صورة الدخول</th><th>الطالب</th><th>الفرقة</th><th>تاريخ التسجيل</th><th>مصدر الدخول</th><th>الجهاز</th><th>الحالة</th></tr></thead><tbody></tbody></table></div></div>';
      main.appendChild(d);
    }
  }

  function showAccounts(btn) {
    try {
      PAGES.forEach(function (p) { var n = el(p + 'Page'); if (n) n.classList.add('hidden'); });
    } catch (e) {
      document.querySelectorAll('#adminView > div').forEach(function (n) {
        if (n.id && n.id !== 'accountsPage') n.classList.add('hidden');
      });
    }
    var pg = el('accountsPage');
    if (pg) pg.classList.remove('hidden');
    document.querySelectorAll('.nav button').forEach(function (b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    try { el('side').classList.remove('open'); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    load();
  }

  async function loadFlag() {
    var state = el('accFlagState'), toggle = el('accFlagToggle');
    try {
      var r = await db.rpc('get_app_flags');
      var on = !!(r && r.data && r.data.onboarding_v1);
      if (toggle) toggle.checked = on;
      if (state) state.textContent = on ? 'شغّال — الطلاب هيشوفوا المكتبة وصورة الدخول.' : 'مقفول — الميزة متوقفة بالكامل.';
    } catch (e) {
      if (state) state.textContent = 'تعذر قراءة حالة المفتاح.';
    }
  }

  async function toggle(enabled) {
    try {
      var r = await db.rpc('admin_set_app_flag', {
        p_admin_password: ADMIN_PASSWORD, p_key: 'onboarding_v1', p_enabled: !!enabled
      });
      if (!r || !r.data || r.data.status !== 'ok') { toast('تعذر تغيير المفتاح', true); await loadFlag(); return; }
      toast(enabled ? 'المفتاح اتشغّل' : 'المفتاح اتقفل');
      await loadFlag();
    } catch (e) {
      toast('تعذر تغيير المفتاح: ' + (e.message || ''), true);
      await loadFlag();
    }
  }

  async function load() {
    var body = document.querySelector('#accountsTable tbody');
    if (body) body.innerHTML = loadingRow(7);
    await loadFlag();
    try {
      var r = await db.rpc('admin_list_account_entries', { p_admin_password: ADMIN_PASSWORD, p_limit: 80 });
      if (!r || !r.data || r.data.status !== 'ok') {
        if (body) body.innerHTML = emptyRow(7, 'تعذر تحميل البيانات');
        return;
      }
      itemsCache = r.data.items || [];
      var cnt = el('accountsCount');
      if (cnt) cnt.textContent = itemsCache.length + ' حساب (الأحدث الأول)';
      if (!itemsCache.length) { if (body) body.innerHTML = emptyRow(7, 'لا توجد حسابات بعد'); return; }
      if (!body) return;
      body.innerHTML = itemsCache.map(function (x) {
        var code = esc2(x.student_code || '');
        var photoCell = x.has_photo
          ? '<button class="acc-ph" data-code="' + code + '" onclick="OE_ACC.photo(this)">📷 عرض</button>'
          : '<div class="acc-noph">' + esc2(PHOTO_LABEL[x.photo_status] || 'لسه مفيش') + '</div>';
        var src = x.entry_source ? esc2(x.entry_source) : '<span class="muted">—</span>';
        var det = x.entry_detail ? '<div class="acc-det">' + esc2(x.entry_detail) + '</div>' : '';
        var dev = x.device ? esc2(x.device) : '<span class="muted">—</span>';
        var sel = '<select class="acc-sel" style="color:' + statusColor(x.status) + '" onchange="OE_ACC.setStatus(\'' + code + '\',this.value)">'
          + STATUS.map(function (s) {
            return '<option value="' + s[0] + '"' + (s[0] === x.status ? ' selected' : '') + '>' + s[1] + '</option>';
          }).join('') + '</select>';
        return '<tr>'
          + '<td>' + photoCell + '</td>'
          + '<td style="white-space:normal;min-width:150px"><b>' + esc2(x.full_name || '—') + '</b><br><small dir="ltr">' + code + '</small></td>'
          + '<td>' + esc2(x.academic_year || '—') + '</td>'
          + '<td>' + (x.created_at ? esc2(new Date(x.created_at).toLocaleString('ar-EG')) : '—') + '</td>'
          + '<td class="acc-src">' + src + det + '</td>'
          + '<td class="acc-src">' + dev + '</td>'
          + '<td>' + sel + '</td>'
          + '</tr>';
      }).join('');
    } catch (e) {
      if (body) body.innerHTML = emptyRow(7, 'تعذر تحميل البيانات: ' + esc2(e.message || ''));
    }
  }

  async function setStatus(code, status) {
    try {
      var r = await db.rpc('admin_set_account_status', {
        p_admin_password: ADMIN_PASSWORD, p_student_code: code, p_status: status
      });
      if (!r || !r.data || r.data.status !== 'ok') { toast('تعذر حفظ الحالة', true); await load(); return; }
      toast('الحالة اتحدثت: ' + statusLabel(status));
    } catch (e) {
      toast('تعذر حفظ الحالة: ' + (e.message || ''), true);
    }
  }

  async function photo(img) {
    var code = img.getAttribute('data-code');
    try {
      var r = await db.rpc('admin_get_entry_photo', { p_admin_password: ADMIN_PASSWORD, p_student_code: code });
      if (!r || !r.data || r.data.status !== 'ok' || !r.data.photo) { toast('مفيش صورة محفوظة', true); return; }
      var ov = document.createElement('div');
      ov.className = 'acc-ov';
      ov.innerHTML = '<button class="acc-x" onclick="this.parentNode.remove()">إغلاق ✕</button><img alt="صورة الدخول" src="' + esc2(r.data.photo) + '">';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
      document.body.appendChild(ov);
    } catch (e) {
      toast('تعذر تحميل الصورة: ' + (e.message || ''), true);
    }
  }

  window.OE_ACC = { show: showAccounts, load: load, toggle: toggle, setStatus: setStatus, photo: photo };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUi);
  else buildUi();
})();
