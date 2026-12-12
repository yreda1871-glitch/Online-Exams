/* ============================================================
   تسجيل بيانات الدخول (صامت، من غير أي حاجة ظاهرة للطالب)
   بيتسجل: الجهاز + المتصفح (user agent)، توقيت الجهاز ولغته،
   مصدر الدخول والصفحة، والوقت.
   المفتاح: onboarding_v1 (لوحة الإدارة > حسابات جديدة)
   ============================================================ */
(function () {
  'use strict';
  var FLAG_KEY = 'onboarding_v1';
  var flags = { onboarding_v1: false };
  var flagsLoaded = false;
  var sent = false;
  var meta = null;

  function curProfile() {
    try { return (typeof profile !== 'undefined' && profile) ? profile : null; } catch (e) { return null; }
  }
  function code() {
    var p = curProfile();
    return (p && p.student_code) ? String(p.student_code) : '';
  }

  function computeMeta() {
    if (meta) return meta;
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
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var lang = '';
    try { lang = navigator.language || ''; } catch (e) {}
    meta = {
      source: source,
      detail: detail,
      device: os + ' · ' + br,
      ua: ua,
      tz: tz,
      lang: lang
    };
    return meta;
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

  async function logEntry() {
    if (sent) return;
    var c = code();
    if (!c) return;
    sent = true;
    var m = computeMeta();
    try {
      await ensureDb();
      await db.rpc('log_entry', {
        p_student_code: c,
        p_entry_source: m.source,
        p_entry_detail: m.detail,
        p_device: m.device,
        p_user_agent: m.ua,
        p_timezone: m.tz,
        p_language: m.lang
      });
    } catch (e) { console.warn('entry log', e); }
  }

  async function afterLogin() {
    await loadFlags();
    if (!flags || !flags[FLAG_KEY]) return;
    await logEntry();
  }

  function install() {
    var orig = window.openStudent;
    if (typeof orig !== 'function' || orig.__entryWrapped) return;
    var wrapped = async function () {
      var r = await orig.apply(this, arguments);
      try { await afterLogin(); } catch (e) { console.warn('entry', e); }
      return r;
    };
    wrapped.__entryWrapped = true;
    window.openStudent = wrapped;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();

  window.OE_ENTRY_LOG = {
    meta: computeMeta,
    run: function () { return afterLogin(); }
  };
})();


/* subject cover badge: keep the "جديد" badge off the cover artwork lettering */
(function(){
  try{
    var css='.subject-card .sc-cover{overflow:visible}'
      +'.subject-card .sc-cover img{border-radius:12px;display:block}'
      +'.subject-card .sc-cover .sc-badge{top:-9px;left:-9px;z-index:3}'
      +'@media(max-width:600px){.subject-card .sc-cover img{border-radius:10px}}';
    var st=document.createElement('style');
    st.id='sc-badge-fix';
    st.textContent=css;
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
})();


/* photo backdrops behind each main page's content */
(function(){
  try{
    if(document.getElementById('page-bg-style')) return;
    var pages='#homePage,#examsPage,#profilePage,#leadersPage,#libraryPage,#lessonsPage,#messagesPage';
    var defs=[
      ['#homePage','',''],
      ['#examsPage','2-exams','rgba(255,255,255,.12)'],
      ['#libraryPage','9-library-v2','rgba(255,255,255,.12)'],
      ['#lessonsPage','15-lessons-v4a','rgba(255,255,255,.12)'],
      ['#leadersPage','11-leaders-v2','rgba(255,255,255,.12)'],
      ['#profilePage','12-profile-v2','rgba(255,255,255,.12)'],
      ['#messagesPage','7-messages','rgba(255,255,255,.12)']
    ];
    var css=pages+'{background-size:cover;background-position:center center;background-repeat:no-repeat;padding:26px 22px 28px;border-radius:22px;box-shadow:inset 0 0 0 1px rgba(15,23,42,.06),0 10px 28px rgba(15,23,42,.10)}';
    for(var i=0;i<defs.length;i++){
      var d=defs[i];
      if(!d[1]){ css+=d[0]+'{background-image:none;background-color:#fff}'; continue; }
      css+=d[0]+'{background-image:linear-gradient('+d[2]+','+d[2]+'),url(\'bg/'+d[1]+'.jpg\')}';
    }
    /* every block of text or cards sits on its own solid, calm, opaque surface */
    css+='.section-bar{background:#fff;border-radius:16px;padding:11px 15px;box-shadow:0 4px 14px rgba(15,23,42,.07)}';
    css+='#homePage>p.muted,#examsPage>p.muted,#libraryPage>p.muted,#lessonsPage>p.muted,#leadersPage>p.muted,#profilePage>p.muted,#messagesPage>p.muted,#homePage>h2,#libraryPage>h2,#lessonsPage>h2{background:#fff;border-radius:14px;padding:10px 15px;box-shadow:0 4px 14px rgba(15,23,42,.06)}';
    css+='.lesson-empty{background:#fff;border-radius:18px;padding:18px;box-shadow:0 4px 14px rgba(15,23,42,.06)}';
    css+='.site-footer{background:#fff;border-radius:14px;padding:10px 15px;box-shadow:0 4px 14px rgba(15,23,42,.06)}';
    css+=".subject-card,.contest-card,.assistant-card,.pc-card,.leader-card,.lesson-card,.examcard,.book-card{position:relative;border-radius:16px;border:1px solid rgba(15,23,42,.08);background-clip:padding-box;box-shadow:0 6px 18px rgba(15,23,42,.09),0 1px 2px rgba(15,23,42,.05),inset 0 1px 0 rgba(255,255,255,.55);transition:box-shadow .22s ease,transform .22s ease}";
    css+=".subject-card:after,.contest-card:after,.assistant-card:after,.pc-card:after,.leader-card:after,.lesson-card:after,.examcard:after,.book-card:after{content:\"\";position:absolute;top:0;right:0;bottom:0;left:0;border-radius:inherit;pointer-events:none;opacity:0;background-image:linear-gradient(100deg,rgba(255,255,255,0) 34%,rgba(255,255,255,.62) 50%,rgba(255,255,255,0) 66%);background-size:280% 100%;background-position:120% 0;background-repeat:no-repeat}";
    css+=".subject-card:hover,.contest-card:hover,.assistant-card:hover,.pc-card:hover,.leader-card:hover,.lesson-card:hover,.examcard:hover,.book-card:hover{box-shadow:0 10px 24px rgba(15,23,42,.13),0 1px 2px rgba(15,23,42,.05),inset 0 1px 0 rgba(255,255,255,.7)}";
    css+=".subject-card:hover:after,.contest-card:hover:after,.assistant-card:hover:after,.pc-card:hover:after,.leader-card:hover:after,.lesson-card:hover:after,.examcard:hover:after,.book-card:hover:after,.subject-card.tap-shine:after,.contest-card.tap-shine:after,.assistant-card.tap-shine:after,.pc-card.tap-shine:after,.leader-card.tap-shine:after,.lesson-card.tap-shine:after,.examcard.tap-shine:after,.book-card.tap-shine:after{animation:cardShine .62s ease forwards}";
    css+="@keyframes cardShine{0%{opacity:1;background-position:120% 0}100%{opacity:1;background-position:-20% 0}}";
    css+="@media(max-width:600px){.subject-card,.contest-card,.assistant-card,.pc-card,.leader-card,.lesson-card,.examcard,.book-card{border-radius:14px}}";
    css+='@media(max-width:600px){'+pages+'{padding:18px 14px 20px;border-radius:18px}.section-bar{padding:9px 12px}}';
    var st=document.createElement('style');
    st.id='page-bg-style';
    st.textContent=css;
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
})();


/* assistant avatar: never paint the broken-image icon before the face is set */
(function(){
  try{
    function fixFaces(){
      var list=document.querySelectorAll('img.helper-face');
      for(var i=0;i<list.length;i++){
        var im=list[i];
        if(!im.getAttribute('src')){
          try{ if(typeof window.syncHelperFace==='function') window.syncHelperFace(); }catch(e){}
          try{ if(!im.getAttribute('src') && typeof syncHelperFace==='function') syncHelperFace(); }catch(e){}
          if(!im.getAttribute('src')) im.style.visibility='hidden';
        }
        if(im.getAttribute('src')) im.style.visibility='';
      }
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fixFaces);
    else fixFaces();
    var n=0, t=setInterval(function(){ fixFaces(); if(++n>80) clearInterval(t); }, 250);
  }catch(e){}
})();

/* ============================================================
   المكتبة: باب مقفول يفتح بالسحب أو بالضغط
   ============================================================ */
(function(){
  'use strict';
  var KEY='lib_door_opened_v1';
  function seen(){ try{ return sessionStorage.getItem(KEY)==='1'; }catch(e){ return false; } }
  function mark(){ try{ sessionStorage.setItem(KEY,'1'); }catch(e){} }
  var built=false;

  function build(){
    if(built) return;
    var page=document.getElementById('libraryPage');
    if(!page) return;
    built=true;
    var st=document.createElement('style'); st.id='libDoorCss';
    st.textContent=[
      '#libraryPage{position:relative}',
      '#libDoor{position:absolute;top:0;right:0;bottom:0;left:0;z-index:80;perspective:1500px;overflow:hidden;border-radius:18px;touch-action:none;cursor:grab;outline:none}',
      '#libDoor .leaf{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:left center;transition:transform .62s cubic-bezier(.22,.8,.2,1),opacity .25s ease .35s;background:repeating-linear-gradient(90deg,rgba(0,0,0,.10) 0 1px,rgba(255,255,255,.05) 1px 3px,rgba(0,0,0,.04) 3px 46px),linear-gradient(100deg,#7a5233 0%,#966a44 35%,#6d4728 70%,#553318 100%);box-shadow:inset 0 0 0 12px #4a3018,inset 0 0 70px rgba(0,0,0,.55),0 18px 40px rgba(0,0,0,.28)}',
      '#libDoor .leaf:before,#libDoor .leaf:after{content:"";position:absolute;left:8%;right:8%;border:6px solid rgba(74,48,24,.85);border-radius:10px;box-shadow:inset 0 0 24px rgba(0,0,0,.35)}',
      '#libDoor .leaf:before{top:8%;height:38%}',
      '#libDoor .leaf:after{bottom:8%;height:38%}',
      '#libDoor .knob{position:absolute;top:50%;right:26px;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe9a8,#c8a54a 60%,#8a6a1f);box-shadow:0 2px 6px rgba(0,0,0,.5)}',
      '#libDoor .hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;background:rgba(255,255,255,.94);color:#1e3a5f;font-weight:700;font-size:15px;padding:10px 18px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.22);white-space:nowrap;transition:opacity .2s}',
      '#libDoor .hint span{font-weight:400;font-size:12px;color:#5b6b7f;display:block;margin-top:2px}',
      '#libDoor.open .leaf{transform:rotateY(-98deg);opacity:0}',
      '#libDoor.open .hint{opacity:0}',
      '#libDoor.gone{display:none}',
      '@media (max-width:640px){#libDoor .hint{font-size:13px;padding:9px 14px}}'
    ].join('');
    document.head.appendChild(st);

    var door=document.createElement('div'); door.id='libDoor'; door.tabIndex=0;
    door.innerHTML='<div class="leaf"><i class="knob"></i></div><div class="hint">اسحب لفتح المكتبة<span>أو اضغط في أي مكان</span></div>';
    page.appendChild(door);
    var leaf=door.querySelector('.leaf');
    var opened=false;

    function open(){
      if(opened) return;
      opened=true; mark();
      door.classList.add('open');
      setTimeout(function(){ door.classList.add('gone'); }, 720);
    }
    door.addEventListener('pointerdown', function(e){
      door.style.cursor='grabbing';
      var x0=e.clientX;
      function move(ev){
        var dx=Math.max(0, ev.clientX-x0);
        var deg=Math.min(26, dx/6);
        leaf.style.transition='none';
        leaf.style.transform='rotateY(-'+deg+'deg)';
      }
      function up(){
        door.removeEventListener('pointermove',move);
        door.removeEventListener('pointerup',up);
        door.removeEventListener('pointercancel',up);
        door.style.cursor='';
        leaf.style.transition='';
        leaf.style.transform='';
        open();
      }
      door.addEventListener('pointermove',move);
      door.addEventListener('pointerup',up);
      door.addEventListener('pointercancel',up);
    });
    door.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); } });
  }

  function tick(){
    var page=document.getElementById('libraryPage');
    if(!page) return;
    if(seen()){
      var d=document.getElementById('libDoor');
      if(d) d.classList.add('gone');
      return;
    }
    var shown = page.offsetParent!==null && getComputedStyle(page).display!=='none';
    if(shown) build();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',tick);
  else tick();
  var n=0, t=setInterval(function(){ tick(); if(++n>150) clearInterval(t); }, 400);
})();

/* لمعة الكروت عند اللمس */
(function(){
  'use strict';
  var SEL='.subject-card,.contest-card,.assistant-card,.pc-card,.leader-card,.lesson-card,.examcard,.book-card';
  document.addEventListener('pointerdown', function(e){
    var el = e.target;
    while(el && el !== document.body){
      if(el.matches && el.matches(SEL)){
        el.classList.remove('tap-shine');
        void el.offsetWidth;
        el.classList.add('tap-shine');
        (function(node){ setTimeout(function(){ node.classList.remove('tap-shine'); }, 700); })(el);
        return;
      }
      el = el.parentElement;
    }
  }, true);
})();

/* تثبيت أيقونة الهيدر: بعض التحميلات بتفضل على أيقونة التطبيق المدمجة بدل شعار المنصة */
(function(){
  'use strict';
  var LOGO='9-logo.svg?v=2';
  function fixLogo(){
    var imgs=document.querySelectorAll('.brand .mark img,.authlogo img,.mark img');
    for(var i=0;i<imgs.length;i++){
      var s=imgs[i].getAttribute('src')||'';
      if(s.indexOf('9-logo.svg')<0){ imgs[i].setAttribute('src',LOGO); }
    }
  }
  fixLogo();
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',fixLogo); }
  setTimeout(fixLogo,300); setTimeout(fixLogo,1200); setTimeout(fixLogo,3000);
})();
