/* ============================================================
   ميزة الدخول الجديد (تحت مفتاح واحد: onboarding_v1)
   1) أول زيارة: تفتح المكتبة تلقائيًا + الأفاتار بيقول
      "ده أحدث كتاب عندنا" + زر تحميل لأحدث كتاب في library_books.
   2) أول زيارة: صورة واحدة بالكاميرا تروح لقسم "حسابات جديدة"
      في لوحة الإدارة. الصورة دي مش صورة الحساب ومش بتظهر للطلاب.
   المفتاح بيتشغّل ويطفي من: لوحة الإدارة > حسابات جديدة > المفتاح.
   ============================================================ */
(function () {
  'use strict';
  var FLAG_KEY = 'onboarding_v1';
  var flags = { onboarding_v1: true };
  var flagsLoaded = false;
  var meta = { source: 'direct', detail: '', device: '', ua: '' };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function curProfile() {
    try { return (typeof profile !== 'undefined' && profile) ? profile : null; } catch (e) { return null; }
  }
  function code() { var p = curProfile(); return (p && p.student_code) ? String(p.student_code) : ''; }

  function computeMeta() {
    var ua = ''; try { ua = navigator.userAgent || ''; } catch (e) {}
    var ref = ''; try { ref = document.referrer || ''; } catch (e) {}
    var host = ''; try { host = location.host || ''; } catch (e) {}
    var source = 'direct';
    if (ref) {
      try { var h = new URL(ref).host; source = (h === host) ? 'internal' : h; }
      catch (e) { source = 'link'; }
    }
    var utm = '';
    try {
      var q = new URLSearchParams(location.search);
      utm = q.get('utm_source') || q.get('src') || q.get('ref') || '';
    } catch (e) {}
    if (utm) source = utm + ((source !== 'direct' && source !== 'internal') ? ' · ' + source : '');
    var detail = '';
    try { detail = location.pathname + (location.search ? location.search.slice(0, 120) : ''); } catch (e) {}
    var os = /Android/i.test(ua) ? 'أندرويد'
      : /iPhone|iPad|iPod/i.test(ua) ? 'آيفون'
      : /Windows/i.test(ua) ? 'ويندوز'
      : /Mac OS X/i.test(ua) ? 'ماك'
      : /Linux/i.test(ua) ? 'لينكس' : 'جهاز آخر';
    var br = /Edg\//i.test(ua) ? 'Edge'
      : /OPR\//i.test(ua) ? 'Opera'
      : /Chrome\//i.test(ua) ? 'Chrome'
      : /Firefox\//i.test(ua) ? 'Firefox'
      : /Safari\//i.test(ua) ? 'Safari' : 'متصفح';
    meta = { source: source, detail: detail, device: os + ' · ' + br, ua: ua };
  }

  async function loadFlags() {
    if (flagsLoaded) return flags;
    flagsLoaded = true;
    try {
      await ensureDb();
      var r = await db.rpc('get_app_flags');
      if (r && r.data && typeof r.data === 'object') flags = r.data;
    } catch (e) { console.warn('flags', e); }
    return flags;
  }
  function featureOn() { return !!(flags && flags[FLAG_KEY]); }

  async function logEntry(extra) {
    var c = code();
    if (!c) return;
    try {
      await ensureDb();
      var p = {
        p_student_code: c,
        p_entry_source: meta.source,
        p_entry_detail: meta.detail,
        p_device: meta.device,
        p_user_agent: meta.ua
      };
      if (extra) for (var k in extra) p[k] = extra[k];
      await db.rpc('log_account_entry', p);
    } catch (e) { console.warn('entry log', e); }
  }

  /* ---------------- CSS ---------------- */
  function injectCss() {
    if (document.getElementById('onbCss')) return;
    var css = ''
      + '.onb-ov{position:fixed;inset:0;z-index:99999;background:#0b1f1733;backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,system-ui,sans-serif;direction:rtl}'
      + '.onb-card{background:#fff;border-radius:22px;max-width:400px;width:100%;padding:22px 20px;box-shadow:0 24px 60px #052e1f40;text-align:center;max-height:92vh;overflow:auto;animation:onbIn .25s ease}'
      + '@keyframes onbIn{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}'
      + '.onb-ava{width:78px;height:78px;border-radius:50%;object-fit:cover;border:3px solid #FBBF24;box-shadow:0 6px 16px #052e1f22;background:#e9f1ff}'
      + '.onb-line{font-weight:800;font-size:19px;color:#0f172a;margin:12px 0 4px}'
      + '.onb-sub{color:#64748b;font-size:13px;margin:0 0 14px;line-height:1.7}'
      + '.onb-book{display:flex;gap:12px;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:10px;text-align:right;margin-bottom:14px}'
      + '.onb-cover{width:64px;height:86px;object-fit:cover;border-radius:10px;background:#e2e8f0;flex:0 0 auto}'
      + '.onb-title{font-weight:800;font-size:14px;color:#0f172a;line-height:1.6}'
      + '.onb-meta{font-size:11px;color:#94a3b8;margin-top:4px}'
      + '.onb-btn{display:block;width:100%;border:0;border-radius:14px;padding:13px;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer;margin-top:8px}'
      + '.onb-btn.main{background:linear-gradient(100deg,#0f766e,#07513d);color:#fff;box-shadow:0 8px 18px #07513d33}'
      + '.onb-btn.gold{background:#FBBF24;color:#3f2d00;box-shadow:0 8px 18px #fbbf2433}'
      + '.onb-btn.ghost{background:transparent;color:#64748b;font-weight:700;font-size:13px;padding:10px}'
      + '.onb-vid{width:100%;border-radius:16px;background:#0f172a;aspect-ratio:4/3;object-fit:cover;margin-bottom:10px}'
      + '.onb-note{background:#fff7e6;border:1px solid #fde68a;color:#7c5b00;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.8;text-align:right;margin-bottom:12px}'
      + '.onb-err{color:#b91c1c;font-size:12.5px;margin:6px 0}';
    var st = document.createElement('style');
    st.id = 'onbCss';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function overlay(html) {
    injectCss();
    var ov = document.createElement('div');
    ov.className = 'onb-ov';
    ov.innerHTML = '<div class="onb-card">' + html + '</div>';
    document.body.appendChild(ov);
    return ov;
  }
  function close(ov) { try { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {} }
  function esc2(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- 1) المكتبة + أحدث كتاب ---------------- */
  async function newestBook() {
    var book = null;
    try {
      await ensureDb();
      var y = (typeof myYear === 'function') ? myYear() : 'الكل';
      var r = await db.from('library_books').select('*')
        .in('academic_year', [y, 'الكل'])
        .order('created_at', { ascending: false }).limit(1);
      if (r && r.data && r.data.length) book = r.data[0];
      if (!book) {
        var r2 = await db.from('library_books').select('*')
          .order('created_at', { ascending: false }).limit(1);
        if (r2 && r2.data && r2.data.length) book = r2.data[0];
      }
    } catch (e) { console.warn('newest book', e); }
    return book;
  }

  async function showLibraryWelcome() {
    var c = code();
    if (!c) return;
    if (lsGet('onb_lib_' + c) === '1') return;
    var book = await newestBook();
    lsSet('onb_lib_' + c, '1');
    try { if (typeof showPage === 'function') showPage('library'); } catch (e) {}

    var av = '';
    try { var pr = curProfile(); av = (typeof avatarSrc === 'function' && pr && avatarSrc(pr.avatar_url)) || myMascot(); } catch (e) {}
    var html = ''
      + '<img class="onb-ava" id="onbAva" alt="" src="' + esc2(av) + '">'
      + '<div class="onb-line">ده أحدث كتاب عندنا</div>'
      + '<p class="onb-sub">نزّل الكتاب الجديد وذاكر منه على طول.</p>';
    if (book) {
      html += '<div class="onb-book">'
        + '<img class="onb-cover" id="onbCover" alt="" src="' + esc2(book.cover_url || '') + '">'
        + '<div><div class="onb-title" id="onbTitle">' + esc2(book.title || '') + '</div>'
        + '<div class="onb-meta">' + esc2((book.academic_year || '') + (book.created_at ? ' · ' + new Date(book.created_at).toLocaleDateString('ar-EG') : '')) + '</div></div>'
        + '</div>'
        + '<button class="onb-btn gold" id="onbDl">📥 تحميل الكتاب</button>';
    } else {
      html += '<p class="onb-err">المكتبة لسه فاضية.</p>';
    }
    html += '<button class="onb-btn ghost" id="onbClose">تمام، شكرًا</button>';

    var ov = overlay(html);
    var done;
    var closed = new Promise(function (res) { done = res; });
    var shut = function () { close(ov); done(); };
    var dl = ov.querySelector('#onbDl');
    if (dl && book && book.pdf_url) {
      dl.addEventListener('click', function () {
        try { downloadPdf(book.pdf_url, (book.title || 'book') + '.pdf'); }
        catch (e) { window.open(book.pdf_url, '_blank'); }
        dl.textContent = '📥 جاري التحميل...';
        setTimeout(function () { dl.textContent = '📥 تحميل الكتاب'; }, 2500);
      });
    }
    var cl = ov.querySelector('#onbClose');
    if (cl) cl.addEventListener('click', shut);
    setTimeout(function () { if (ov.parentNode) shut(); }, 30000);
    if (typeof buddySay === 'function') {
      try {
        buddySay({
          title: '📖 أحدث كتاب',
          text: 'ده أحدث كتاب عندنا' + (book ? ' — "' + book.title + '"' : '') + '. نزّله وذاكر منه.',
          mood: 'tip', tone: 'info', duration: 12000, actions: []
        });
      } catch (e) {}
    }
    await closed;
  }

  /* ---------------- 2) صورة الدخول للإدارة ---------------- */
  function showEntryPhotoStep() {
    var c = code();
    if (!c) return Promise.resolve();
    if (lsGet('onb_photo_' + c) === '1') return Promise.resolve();

    return new Promise(function (resolve) {
      var stream = null;
      function finish(status, photo) {
        try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        stream = null;
        lsSet('onb_photo_' + c, '1');
        var extra = { p_photo_status: status };
        if (photo) extra.p_photo = photo;
        logEntry(extra).then(function () { resolve(); }, function () { resolve(); });
      }

      var html = ''
        + '<div class="onb-line" style="margin-top:0">خطوة واحدة قبل ما تبدأ</div>'
        + '<div class="onb-note">هناخد صورة واحدة بكاميرا الموبايل عشان نتأكد إن الحساب حقيقي. الصورة دي بتروح لإدارة المنصة بس، ومش بتظهر لأي طالب تاني، ومش بتتحول لصورة حسابك.</div>'
        + '<video class="onb-vid" id="onbVid" autoplay playsinline muted></video>'
        + '<canvas id="onbCanvas" style="display:none"></canvas>'
        + '<div class="onb-err" id="onbErr" style="display:none"></div>'
        + '<button class="onb-btn main" id="onbStart">افتح الكاميرا</button>'
        + '<button class="onb-btn gold" id="onbShot" style="display:none">التقط الصورة</button>'
        + '<button class="onb-btn ghost" id="onbSkip">مش دلوقتي</button>';
      var ov = overlay(html);
      var vid = ov.querySelector('#onbVid');
      var err = ov.querySelector('#onbErr');
      var startBtn = ov.querySelector('#onbStart');
      var shotBtn = ov.querySelector('#onbShot');
      var skipBtn = ov.querySelector('#onbSkip');
      var canvas = ov.querySelector('#onbCanvas');

      function showErr(t) { err.textContent = t; err.style.display = 'block'; }

      startBtn.addEventListener('click', async function () {
        startBtn.disabled = true;
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('unsupported');
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
          });
          vid.srcObject = stream;
          try { await vid.play(); } catch (e) {}
          startBtn.style.display = 'none';
          shotBtn.style.display = 'block';
        } catch (e) {
          showErr('مش قادرين نفتح الكاميرا على الجهاز ده. تقدر تكمّل عادي.');
          startBtn.style.display = 'none';
          var note = { 'NotAllowedError': 'refused', 'NotFoundError': 'no_camera', 'NotReadableError': 'no_camera' };
          finish(note[e && e.name] || 'no_camera');
          setTimeout(function () { close(ov); }, 1800);
        }
      });

      shotBtn.addEventListener('click', function () {
        try {
          var w = vid.videoWidth || 480, h = vid.videoHeight || 360;
          var maxW = 480;
          if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(vid, 0, 0, w, h);
          var data = canvas.toDataURL('image/jpeg', 0.72);
          shotBtn.disabled = true;
          shotBtn.textContent = 'جاري الإرسال...';
          finish('taken', data);
          close(ov);
          if (typeof toast === 'function') toast('تم إرسال الصورة للإدارة. شكرًا!');
        } catch (e) {
          showErr('حصلت مشكلة في التقاط الصورة. جرّب تاني.');
          shotBtn.disabled = false;
          shotBtn.textContent = 'التقط الصورة';
        }
      });

      skipBtn.addEventListener('click', function () {
        finish('refused', null);
        close(ov);
      });
    });
  }

  /* ---------------- hook ---------------- */
  async function afterLogin() {
    await loadFlags();
    if (!featureOn()) return;
    await logEntry(null);
    await showLibraryWelcome();
    await showEntryPhotoStep();
  }

  function install() {
    computeMeta();
    var orig = window.openStudent;
    if (typeof orig !== 'function' || orig.__onbWrapped) return;
    var wrapped = async function () {
      var r = await orig.apply(this, arguments);
      try { await afterLogin(); } catch (e) { console.warn('onboarding', e); }
      return r;
    };
    wrapped.__onbWrapped = true;
    window.openStudent = wrapped;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  } else {
    install();
  }
  window.OE_ENTRY_FLOW = {
    on: featureOn,
    meta: function () { return meta; },
    run: function () { return afterLogin(); },
    welcome: function () { return showLibraryWelcome(); },
    photoStep: function () { return showEntryPhotoStep(); }
  };
})();
