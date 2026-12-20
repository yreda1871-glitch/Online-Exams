/* ===== تسجيل الزيارة: البلد + المدينة + الجهاز + المتصفح + IP + الصفحة =====
   بيشتغل بعد تحميل الصفحة بالكامل وفي وقت فراغ المتصفح، ومش بيوقف أي حاجة للطالب. */
(function(){
'use strict';
if(window.__visitGeoLoaded) return; window.__visitGeoLoaded=1;

function deviceInfo(){
  var ua=navigator.userAgent||'';
  var os='غير معروف', device='كمبيوتر';
  if(/Windows/i.test(ua)) os='Windows';
  else if(/Android/i.test(ua)){ os='Android'; device='موبايل'; }
  else if(/iPhone|iPod/i.test(ua)){ os='iOS'; device='آيفون'; }
  else if(/iPad/i.test(ua)){ os='iPadOS'; device='آيباد'; }
  else if(/Mac OS X/i.test(ua)) os='macOS';
  else if(/Linux/i.test(ua)) os='Linux';
  var browser='غير معروف';
  if(/Edg\//i.test(ua)) browser='Edge';
  else if(/OPR\//i.test(ua)) browser='Opera';
  else if(/SamsungBrowser/i.test(ua)) browser='Samsung Internet';
  else if(/Firefox\//i.test(ua)) browser='Firefox';
  else if(/Chrome\//i.test(ua)) browser='Chrome';
  else if(/Safari\//i.test(ua)) browser='Safari';
  if(device==='كمبيوتر' && /Mobile|Android|iPhone/i.test(ua)) device='موبايل';
  return {os:os, device:device, browser:browser};
}

async function fetchJson(url,ms){
  try{
    var c=(typeof AbortController!=='undefined')?new AbortController():null;
    var to=setTimeout(function(){ try{c&&c.abort()}catch(e){} },ms||3500);
    var r=await fetch(url,{signal:c?c.signal:undefined,cache:'no-store'});
    clearTimeout(to);
    if(!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
}

async function geoInfo(){
  var j=await fetchJson('https://ipwho.is/',3500);
  if(j && j.success!==false && (j.ip||j.country)) return {ip:j.ip||null,country:j.country||null,cc:j.country_code||null,city:j.city||null};
  var j2=await fetchJson('https://api.ipify.org?format=json',2500);
  if(j2 && j2.ip) return {ip:j2.ip,country:null,cc:null,city:null};
  return {ip:null,country:null,cc:null,city:null};
}

async function run(){
  try{
    var id=null;
    try{ id=(typeof window.visitDeviceId==='function')?window.visitDeviceId():localStorage.getItem('visit_device_id'); }catch(e){}
    if(!id) return;
    if(typeof window.ensureDb==='function'){ try{ await window.ensureDb(); }catch(e){} }
    if(!window.db || !window.db.rpc) return;
    var d=deviceInfo();
    var g=await geoInfo();
    var page=(location.pathname||'')+(location.search||'');
    await window.db.rpc('log_visit_geo',{
      p_device_id:id,
      p_ip:g.ip,
      p_country:g.country,
      p_country_code:g.cc,
      p_city:g.city,
      p_device:d.device,
      p_browser:d.browser,
      p_os:d.os,
      p_page:page.slice(0,200),
      p_referrer:(document.referrer||'direct').slice(0,200)
    });
  }catch(e){}
}

function start(){
  try{
    if('requestIdleCallback' in window) requestIdleCallback(function(){ run(); },{timeout:4000});
    else setTimeout(run,2500);
  }catch(e){ setTimeout(run,2500); }
}
if(document.readyState==='complete') start();
else window.addEventListener('load',start);
})();
