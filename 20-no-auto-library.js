/* ===== منع النقلة الأوتوماتيك للمكتبة أول ما الطالب يدخل المنصة =====
   الشات بيبعت رسالة فيها كتاب جديد، وكان بعدها بـ5.5 ثانية بينقل الطالب
   على المكتبة لوحده. هنا بنمنع أي نقلة للمكتبة مش ناتجة عن ضغطة من الطالب،
   وبن سيب رسالة الكتاب وزرار «وريني الكتاب» شغالين زي ما هما. */
(function(){
'use strict';
try{ if(window.__noAutoLib) return; window.__noAutoLib=1; }catch(e){}
var lastUser=0;
function mark(){ lastUser=Date.now(); }
document.addEventListener('click',mark,true);
document.addEventListener('keydown',mark,true);
document.addEventListener('touchstart',mark,true);
var tries=0;
function install(){
  if(typeof window.goPage!=='function'){
    if(++tries<40) setTimeout(install,400);
    return;
  }
  var orig=window.goPage;
  window.goPage=function(p){
    if(p==='library' && (Date.now()-lastUser)>1500) return;
    return orig.apply(this,arguments);
  };
}
install();
})();
