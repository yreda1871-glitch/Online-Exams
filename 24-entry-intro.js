/* فيديو دخول المنصة — رأس السنة 2027
   يظهر مرة واحدة في الجلسة (sessionStorage)، وبيتوقف تلقائيًا بعد 7 يناير 2027.
   لو الفيديو مش راضي يشتغل، الأوفرلاي بيتشال فورًا والصفحة بتفضل شغالة عادي. */
(function () {
  'use strict';

  /* آخر لحظة يظهر فيها: نهاية 7 يناير 2027 بتوقيت القاهرة */
  var END_AT = Date.parse('2027-01-08T00:00:00+02:00');
  var KEY = 'oe_ny2027_intro';

  try {
    if (window.top !== window.self) return;      /* مش جوه iframe */
    if (Date.now() >= END_AT) return;
  } catch (e) { return; }

  var root = null, video = null, done = false;
  var started = false, startTimer = null, hardTimer = null;
  var htmlOverflow = '', bodyOverflow = '';

  /* علم الجلسة: لو الجلسة خلصت العرض قبل كده، مفيش عرض تاني */
  try {
    if (sessionStorage.getItem(KEY) === '1') return;
    sessionStorage.setItem(KEY, '1');
  } catch (e) { /* التخزين مقفول: نعرض من غير تذكّر */ }

  /* مسار الفيديو نسبةً لمكان السكربت نفسه */
  var base = '';
  try {
    var s = document.currentScript;
    if (s && s.src) base = s.src.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  } catch (e) {}
  var SRC = base + 'newyear-2027.mp4';

  var ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
  var ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';

  function css() {
    var st = document.createElement('style');
    st.id = 'oeIntroCss';
    st.textContent = [
      '#oeIntro{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;overscroll-behavior:contain;',
      'font-family:Tajawal,system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;-webkit-tap-highlight-color:transparent}',
      '#oeIntro video{width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;background:#000;display:block}',
      '#oeIntroLoad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:7px;pointer-events:none}',
      '#oeIntroLoad i{width:7px;height:7px;border-radius:50%;background:rgba(253,224,138,.85);animation:oeIntroDot 1.1s ease-in-out infinite}',
      '#oeIntroLoad i:nth-child(2){animation-delay:.16s}#oeIntroLoad i:nth-child(3){animation-delay:.32s}',
      '@keyframes oeIntroDot{0%,80%,100%{opacity:.25;transform:scale(.85)}40%{opacity:1;transform:scale(1)}}',
      '#oeIntroSkip,#oeIntroSound{position:fixed;z-index:2;display:inline-flex;align-items:center;gap:6px;border-radius:999px;',
      'background:rgba(0,0,0,.5);color:#fff;border:1px solid rgba(255,255,255,.38);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);',
      'font-family:inherit;font-weight:700;line-height:1;cursor:pointer}',
      '#oeIntroSkip{top:calc(12px + env(safe-area-inset-top,0px));left:calc(12px + env(safe-area-inset-left,0px));',
      'padding:9px 16px;font-size:13px;letter-spacing:.2px}',
      '#oeIntroSound{bottom:calc(18px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);',
      'padding:9px 15px;font-size:13px;color:#fde08a;border-color:rgba(253,224,138,.55)}',
      '#oeIntroSkip:active,#oeIntroSound:active{background:rgba(255,255,255,.18)}',
      '#oeIntroSkip:focus-visible,#oeIntroSound:focus-visible{outline:2px solid #fde08a;outline-offset:2px}',
      '@media (min-width:760px){#oeIntro{background:#000}#oeIntroSkip{padding:10px 18px;font-size:14px}#oeIntroSound{font-size:14px;padding:10px 18px}}',
      '@media (prefers-reduced-motion:reduce){#oeIntroLoad i{animation:none;opacity:.7}}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function dismiss() {
    if (done) return;
    done = true;
    try { clearTimeout(startTimer); clearTimeout(hardTimer); } catch (e) {}
    try { if (video) { video.pause(); video.removeAttribute('src'); video.load(); } } catch (e) {}
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
    try { document.documentElement.style.overflow = htmlOverflow; } catch (e) {}
    try { document.body.style.overflow = bodyOverflow; } catch (e) {}
    try { document.removeEventListener('keydown', onKey); } catch (e) {}
  }

  function onKey(e) {
    if (e && (e.key === 'Escape' || e.key === 'Esc')) dismiss();
  }

  function tryPlay() {
    if (!video || done) return;
    var p;
    try { p = video.play(); } catch (e) { return; }
    if (p && typeof p.catch === 'function') { p.catch(function () { /* المتصفح منع التشغيل التلقائي: الزرار شغال */ }); }
  }

  function build() {
    css();

    root = document.createElement('div');
    root.id = 'oeIntro';
    root.setAttribute('dir', 'rtl');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'فيديو رأس السنة 2027');

    video = document.createElement('video');
    video.id = 'oeIntroVideo';
    video.src = SRC;
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.loop = false;
    video.preload = 'auto';
    video.controls = false;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('preload', 'auto');
    video.setAttribute('aria-label', 'فيديو رأس السنة 2027');

    var load = document.createElement('div');
    load.id = 'oeIntroLoad';
    load.innerHTML = '<i></i><i></i><i></i>';

    var skip = document.createElement('button');
    skip.id = 'oeIntroSkip';
    skip.type = 'button';
    skip.textContent = 'تخطي';

    var sound = document.createElement('button');
    sound.id = 'oeIntroSound';
    sound.type = 'button';
    sound.setAttribute('aria-pressed', 'false');
    sound.setAttribute('aria-label', 'تشغيل الصوت');
    sound.innerHTML = ICON_OFF + '<span>الصوت</span>';

    root.appendChild(video);
    root.appendChild(load);
    root.appendChild(skip);
    root.appendChild(sound);

    /* أقفال التمرير — بتترجع في dismiss() */
    try {
      htmlOverflow = document.documentElement.style.overflow;
      bodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } catch (e) {}

    (document.body || document.documentElement).appendChild(root);

    /* أي فشل في تحميل الفيديو = الأوفرلاي بيتشال، الصفحة بتكمل */
    video.addEventListener('error', dismiss);
    video.addEventListener('stalled', function () { if (!started) dismiss(); });
    video.addEventListener('loadeddata', function () {
      started = true;
      try { clearTimeout(startTimer); } catch (e) {}
      if (load && load.parentNode) load.parentNode.removeChild(load);
      tryPlay();
    });
    video.addEventListener('playing', function () {
      started = true;
      try { clearTimeout(startTimer); } catch (e) {}
      if (load && load.parentNode) load.parentNode.removeChild(load);
    });
    video.addEventListener('ended', dismiss);

    skip.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); dismiss(); });

    sound.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (video.muted) {
        video.muted = false;
        video.removeAttribute('muted');
        sound.setAttribute('aria-pressed', 'true');
        sound.setAttribute('aria-label', 'كتم الصوت');
        sound.innerHTML = ICON_ON + '<span>كتم الصوت</span>';
        tryPlay();
      } else {
        video.muted = true;
        sound.setAttribute('aria-pressed', 'false');
        sound.setAttribute('aria-label', 'تشغيل الصوت');
        sound.innerHTML = ICON_OFF + '<span>الصوت</span>';
      }
    });

    /* ضغطة على الفيديو لو التشغيل التلقائي اتمنع */
    root.addEventListener('click', function (e) {
      if (e.target === skip || e.target === sound || skip.contains(e.target) || sound.contains(e.target)) return;
      tryPlay();
    });

    document.addEventListener('keydown', onKey);

    tryPlay();

    /* شبكة أمان: لو الفيديو مبدأش خلال 8 ثواني، أو عدّى 30 ثانية، نقفل الأوفرلاي */
    startTimer = setTimeout(function () { if (!started) dismiss(); }, 8000);
    hardTimer = setTimeout(dismiss, 30000);

    try { skip.focus({ preventScroll: true }); } catch (e) {}
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
