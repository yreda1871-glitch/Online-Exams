(function () {
  var SB = 'https://bouihbsnuuxqeityyrgl.supabase.co';
  var KEY = 'sb_publishable_Ug3xBkJESfI973ZpOeXLFA_wjPoExD-';
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var PAGE = 8;
  var offset = 0, loading = false, done = false;

  function dev() {
    try {
      var k = 'oe_dev', d = localStorage.getItem(k);
      if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem(k, d); }
      return d;
    } catch (e) { return 'nodev-' + Math.random().toString(36).slice(2, 10); }
  }
  var DEV = dev();

  function el(id) { return document.getElementById(id); }
  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(n)));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }
  function fmtDate(s) {
    try { return new Date(s).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return ''; }
  }

  function loadStats() {
    fetch(SB + '/rest/v1/rpc/get_stats', { method: 'POST', headers: H, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (s) {
        var avg = Number(s.avg || 0), n = Number(s.reviews || 0), dl = Number(s.downloads || 0);
        if (el('stars')) el('stars').textContent = stars(avg);
        if (el('avg')) el('avg').textContent = n ? avg.toFixed(1) : '—';
        if (el('rcount')) el('rcount').textContent = n ? '(' + n + ')' : '(بدون تقييمات)';
        if (el('dlcount')) el('dlcount').textContent = dl.toLocaleString('ar-EG');
      })
      .catch(function () {});
  }

  function revNode(r) {
    var box = document.createElement('div'); box.className = 'rev';
    var top = document.createElement('div'); top.className = 'top';
    var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = r.name || 'طالب';
    var st = document.createElement('div'); st.className = 'st'; st.textContent = stars(r.stars);
    top.appendChild(nm); top.appendChild(st); box.appendChild(top);
    if (r.body) { var tx = document.createElement('div'); tx.className = 'tx'; tx.textContent = r.body; box.appendChild(tx); }
    var dt = document.createElement('div'); dt.className = 'dt'; dt.textContent = fmtDate(r.created_at); box.appendChild(dt);
    return box;
  }

  function loadReviews(reset) {
    if (loading || (done && !reset)) return;
    loading = true;
    if (reset) { offset = 0; done = false; if (el('rlist')) el('rlist').innerHTML = ''; }
    var url = SB + '/rest/v1/app_reviews?select=name,stars,body,created_at&order=created_at.desc&limit=' + PAGE + '&offset=' + offset;
    fetch(url, { headers: H })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) { rows = []; }
        if (rows.length < PAGE) done = true;
        offset += rows.length;
        var list = el('rlist');
        if (!list) return;
        if (reset && rows.length === 0) {
          var e = document.createElement('p'); e.className = 'empty'; e.textContent = 'لسه مفيش تقييمات. كن أول واحد يقيّم التطبيق.';
          list.appendChild(e);
        }
        rows.forEach(function (r) { list.appendChild(revNode(r)); });
      })
      .catch(function () {})
      .then(function () { loading = false; });
  }

  function bindStars() {
    var wrap = el('starsInput'); if (!wrap) return;
    var sel = 5;
    var btns = wrap.querySelectorAll('button');
    function paint() {
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', i < sel);
    }
    for (var i = 0; i < btns.length; i++) {
      (function (idx) {
        btns[idx].addEventListener('click', function () { sel = idx + 1; paint(); });
      })(i);
    }
    paint();
    wrap.setAttribute('data-sel', '5');
    wrap.addEventListener('click', function () { wrap.setAttribute('data-sel', String(sel)); });
    return function () { return Number(wrap.getAttribute('data-sel') || sel); };
  }

  function submitHandler(getStars) {
    var btn = el('rsubmit'); if (!btn) return;
    btn.addEventListener('click', function () {
      var name = (el('rname').value || '').trim();
      var body = (el('rbody').value || '').trim();
      var msg = el('rmsg');
      if (!name) { msg.textContent = 'اكتب اسمك الأول.'; return; }
      if (body.length > 600) { msg.textContent = 'الرأي طويل شوية، خليه أقل من 600 حرف.'; return; }
      btn.disabled = true; msg.textContent = 'جاري الإرسال…';
      fetch(SB + '/rest/v1/rpc/submit_review', {
        method: 'POST', headers: H,
        body: JSON.stringify({ p_name: name, p_stars: getStars(), p_body: body, p_device: DEV })
      }).then(function (r) { return r.json(); }).then(function (res) {
        btn.disabled = false;
        if (res && res.ok) {
          msg.textContent = 'شكرًا! تقييمك اتسجل.';
          el('rname').value = ''; el('rbody').value = '';
          loadStats(); loadReviews(true);
        } else {
          var e = (res && res.error) || '';
          if (e === 'once') msg.textContent = 'إنت قيّمت التطبيق قبل كده، شكرًا ليك.';
          else if (e === 'rate') msg.textContent = 'في تقييمات كتير دلوقتي، جرب تاني بعد شوية.';
          else msg.textContent = 'مقدرناش نسجل التقييم، جرب تاني.';
        }
      }).catch(function () { btn.disabled = false; msg.textContent = 'مشكلة في الاتصال، جرب تاني.'; });
    });
  }

  function bindDownload() {
    var a = document.querySelector('a.btn'); if (!a) return;
    a.addEventListener('click', function () {
      try {
        fetch(SB + '/rest/v1/rpc/count_download', {
          method: 'POST', headers: H, keepalive: true,
          body: JSON.stringify({ p_device: DEV })
        }).then(function () { setTimeout(loadStats, 800); }).catch(function () {});
      } catch (e) {}
    });
  }

  function bindMore() {
    var sent = el('rmore'); if (!sent) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { if (en.isIntersecting && !done) loadReviews(false); });
      }, { rootMargin: '200px' });
      io.observe(sent);
    } else {
      sent.addEventListener('click', function () { loadReviews(false); });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var getStars = bindStars();
    bindDownload(); bindMore();
    submitHandler(getStars || function () { return 5; });
    loadStats(); loadReviews(true);
  });
})();
