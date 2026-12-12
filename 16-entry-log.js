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
