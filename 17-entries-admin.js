/* ============================================================
   لوحة الإدارة > حسابات جديدة
   قائمة واحدة ببيانات الدخول: الاسم والكود، الجهاز، المتصفح (user agent)،
   توقيت الجهاز ولغته، مصدر الدخول والصفحة، ووقت آخر دخول - الأحدث أولًا.
   مفتاح واحد (onboarding_v1) بيشغّل ويطفي التسجيل من ناحية الطالب.
   ============================================================ */
(function () {
  'use strict';
  var itemsCache = [];

  function el(id) { return document.getElementById(id); }
  function esc2(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dt(v) {
    if (!v) return '—';
    try { return new Date(v).toLocaleString('ar-EG'); } catch (e) { return String(v); }
  }

  function injectCss() {
    if (el('accCss')) return;
    var css = ''
      + '#entriesPage .ent-dev{font-size:12.5px;color:#0f172a;font-weight:700}'
      + '#entriesPage .ent-ua{font-size:11px;color:#94a3b8;word-break:break-all;max-width:230px;direction:ltr;text-align:left}'
      + '#entriesPage .ent-tz{font-size:12.5px;color:#0f172a;direction:ltr;text-align:right}'
      + '#entriesPage .ent-src{font-size:12.5px;color:#0f172a}'
      + '#entriesPage .ent-det{font-size:11px;color:#94a3b8;word-break:break-all;max-width:190px}'
      + '.ent-switch{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}'
      + '.ent-sw{position:relative;display:inline-block;width:56px;height:30px;flex:0 0 auto}'
      + '.ent-sw input{opacity:0;width:0;height:0}'
      + '.ent-sw span{position:absolute;inset:0;background:#cbd5e1;border-radius:30px;transition:.2s;cursor:pointer}'
      + '.ent-sw span:before{content:"";position:absolute;width:24px;height:24px;border-radius:50%;background:#fff;top:3px;right:3px;transition:.2s;box-shadow:0 1px 3px #0002}'
      + '.ent-sw input:checked + span{background:#15803d}'
      + '.ent-sw input:checked + span:before{transform:translateX(-26px)}';
    var st = document.createElement('style');
    st.id = 'accCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function buildUi() {
    injectCss();
    var nav = document.querySelector('.nav');
    if (nav && !nav.querySelector('[data-page="entries"]')) {
      var b = document.createElement('button');
      b.setAttribute('data-page', 'entries');
      b.innerHTML = '<i>🆕</i>حسابات جديدة';
      b.addEventListener('click', function () { showEntries(b); });
      var anchor = nav.querySelector('[data-page="verify"]');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
      else nav.appendChild(b);
    }
    var host = document.querySelector('#adminView .content') || el('adminView');
    if (host && !el('entriesPage')) {
      var d = document.createElement('div');
      d.id = 'entriesPage';
      d.className = 'hidden';
      d.innerHTML = ''
        + '<div class="pagehead"><div><h2>حسابات جديدة</h2><div class="sub" id="entriesCount"></div></div>'
        + '<button class="btn light small" onclick="OE_ENTRIES.load()">تحديث ↻</button></div>'
        + '<div class="panel" style="margin-bottom:12px"><div class="ent-switch">'
        + '  <div><b>مفتاح تسجيل بيانات الدخول</b><div class="muted" id="entFlagState" style="font-size:12px;margin-top:4px">جارٍ التحميل...</div></div>'
        + '  <label class="ent-sw"><input type="checkbox" id="entFlagToggle" onchange="OE_ENTRIES.toggle(this.checked)"><span></span></label>'
        + '</div>'
        + '<div class="muted" style="font-size:12px;margin-top:10px">لما يبقى شغّال، كل دخول بيتسجل هنا: الجهاز والمتصفح، توقيت الجهاز ولغته، مصدر الدخول والصفحة، ووقت الدخول. مفيش أي حاجة بتظهر للطالب.</div></div>'
        + '<div class="panel"><div class="toolbar"><input id="entriesSearch" placeholder="ابحث بالاسم أو الكود..." oninput="filterTable(\'entriesTable\',this.value)"></div>'
        + '<div class="tablewrap"><table id="entriesTable"><thead><tr><th>الطالب</th><th>الفرقة</th><th>الجهاز</th><th>المتصفح</th><th>التوقيت واللغة</th><th>مصدر الدخول</th><th>وقت الدخول</th></tr></thead><tbody></tbody></table></div></div>';
      host.appendChild(d);
    }
  }

  function showEntries(btn) {
    try {
      PAGES.forEach(function (p) { var n = el(p + 'Page'); if (n) n.classList.add('hidden'); });
    } catch (e) {
      document.querySelectorAll('#adminView .content > div').forEach(function (n) {
        if (n.id && n.id !== 'entriesPage') n.classList.add('hidden');
      });
    }
    var pg = el('entriesPage');
    if (pg) pg.classList.remove('hidden');
    document.querySelectorAll('.nav button').forEach(function (b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    try { el('side').classList.remove('open'); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    load();
  }

  async function loadFlag() {
    var state = el('entFlagState'), toggle = el('entFlagToggle');
    try {
      var r = await db.rpc('get_app_flags');
      var on = !!(r && r.data && r.data.onboarding_v1);
      if (toggle) toggle.checked = on;
      if (state) state.textContent = on ? 'شغّال — كل دخول جديد بيتسجل هنا.' : 'مقفول — مفيش بيانات جديدة بتتسجل.';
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
    var body = document.querySelector('#entriesTable tbody');
    if (body) body.innerHTML = loadingRow(7);
    await loadFlag();
    try {
      var r = await db.rpc('admin_list_entries', { p_admin_password: ADMIN_PASSWORD, p_limit: 80 });
      if (!r || !r.data || r.data.status !== 'ok') {
        if (body) body.innerHTML = emptyRow(7, 'تعذر تحميل البيانات');
        return;
      }
      itemsCache = r.data.items || [];
      var cnt = el('entriesCount');
      if (cnt) cnt.textContent = itemsCache.length + ' حساب (الأحدث أولًا)';
      if (!itemsCache.length) { if (body) body.innerHTML = emptyRow(7, 'لسه مفيش بيانات دخول مسجلة'); return; }
      if (!body) return;
      body.innerHTML = itemsCache.map(function (x) {
        var tz = x.timezone || '';
        var lang = x.language || '';
        var tzCell = (tz || lang)
          ? '<div class="ent-tz">' + esc2(tz || '—') + '</div><div class="ent-det">' + esc2(lang) + '</div>'
          : '<span class="muted">—</span>';
        var src = x.entry_source ? esc2(x.entry_source) : '<span class="muted">—</span>';
        var det = x.entry_detail ? '<div class="ent-det">' + esc2(x.entry_detail) + '</div>' : '';
        return '<tr>'
          + '<td style="white-space:normal;min-width:150px"><b>' + esc2(x.full_name || '—') + '</b><br><small dir="ltr">' + esc2(x.student_code || '') + '</small></td>'
          + '<td>' + esc2(x.academic_year || '—') + '</td>'
          + '<td><span class="ent-dev">' + esc2(x.device || '—') + '</span></td>'
          + '<td><div class="ent-ua">' + esc2(x.user_agent || '—') + '</div></td>'
          + '<td>' + tzCell + '</td>'
          + '<td class="ent-src">' + src + det + '</td>'
          + '<td style="white-space:nowrap">' + esc2(dt(x.updated_at || x.created_at)) + '</td>'
          + '</tr>';
      }).join('');
    } catch (e) {
      if (body) body.innerHTML = emptyRow(7, 'تعذر تحميل البيانات: ' + esc2(e.message || ''));
    }
  }

  window.OE_ENTRIES = { show: showEntries, load: load, toggle: toggle };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUi);
  else buildUi();
})();
