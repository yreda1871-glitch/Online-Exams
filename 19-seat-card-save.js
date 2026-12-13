/* ===== حفظ بطاقة رقم الجلوس كصورة =====
   بيضيف زرار «حفظ كصورة» جوه كارت النتيجة اللي بيعمله 18-seat-lookup.js
   وبيرسم الكارت من الأول على canvas (1080 عرض) وينزّله صورة PNG. */
(function(){
'use strict';

var W=1080;
var NAVY='#0f2744', INK='#0f2744', MUTED='#64748b', GOLD='#d4af37', LINE='#e2e8f0';
var FONT='"Tajawal","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif';

function txt(el){ return el ? String(el.textContent||'').replace(/\s+/g,' ').trim() : ''; }

/* ---------- قراءة البيانات من الكارت الظاهر ---------- */
function readCard(detailEl){
  var out={name:'',seat:'',code:'',program:'',status:''};
  if(!detailEl) return out;
  out.seat = txt(detailEl.querySelector('.seat-seat b'));
  out.name = txt(detailEl.querySelector('.seat-who b'));
  var info = detailEl.querySelectorAll('.seat-info > div');
  for(var i=0;i<info.length;i++){
    var label = txt(info[i].querySelector('small'));
    var val   = txt(info[i].querySelector('b'));
    if(label.indexOf('الكود')>-1) out.code = val;
    else if(label.indexOf('البرنامج')>-1) out.program = val;
    else if(label.indexOf('حالة')>-1) out.status = val;
  }
  return out;
}

/* ---------- أدوات ---------- */
function setFont(ctx,weight,px){ ctx.font=weight+' '+px+'px '+FONT; }
function rr(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function fitPx(ctx,text,maxW,startPx,minPx,weight){
  var px=startPx;
  while(px>minPx){
    setFont(ctx,weight,px);
    if(ctx.measureText(text).width<=maxW) break;
    px-=2;
  }
  return px;
}
function wrapLines(ctx,text,maxW){
  var words=String(text||'').split(' ').filter(function(w){return w;}), lines=[], line='';
  for(var i=0;i<words.length;i++){
    var t=line?line+' '+words[i]:words[i];
    if(ctx.measureText(t).width>maxW && line){ lines.push(line); line=words[i]; }
    else line=t;
  }
  if(line) lines.push(line);
  return lines.length?lines:['—'];
}

/* ---------- الرسم ---------- */
function buildOps(data){
  var m=document.createElement('canvas').getContext('2d');
  m.direction='rtl';
  var INNERW=(W-120)-128;
  var ops=[], y=0;

  var seatTxt=data.seat||'—';
  var seatPx=fitPx(m,seatTxt,INNERW,120,66,'800');

  var nameTxt=data.name||'—';
  var namePx=fitPx(m,nameTxt,INNERW,40,24,'800');
  setFont(m,'800',namePx);
  var nameLines=wrapLines(m,nameTxt,INNERW);

  var rows=[['الكود',data.code||'—'],['البرنامج',data.program||'—'],['حالة القيد للترم الحالي',data.status||'—']];
  var rowData=[];
  for(var k=0;k<rows.length;k++){
    var vPx=fitPx(m,rows[k][1],INNERW,30,18,'700');
    setFont(m,'700',vPx);
    rowData.push({label:rows[k][0],lines:wrapLines(m,rows[k][1],INNERW),px:vPx});
  }

  ops.push({t:'text',s:'رقم المقعد',y:y+30,px:27,w:'700',c:MUTED,align:'center',x:W/2});
  y+=30+16+seatPx;
  ops.push({t:'text',s:seatTxt,y:y,px:seatPx,w:'800',c:INK,align:'center',x:W/2});
  y+=44;

  ops.push({t:'line',y:y});
  y+=52;

  ops.push({t:'text',s:'الاسم',y:y+26,px:25,w:'600',c:MUTED,align:'right',x:0});
  y+=26+22;
  for(var i=0;i<nameLines.length;i++){
    y+=namePx;
    ops.push({t:'text',s:nameLines[i],y:y,px:namePx,w:'800',c:INK,align:'right',x:0});
    y+=14;
  }
  y+=34;

  for(var r=0;r<rowData.length;r++){
    var row=rowData[r];
    ops.push({t:'text',s:row.label,y:y+26,px:25,w:'600',c:MUTED,align:'right',x:0});
    y+=26+22;
    for(var j=0;j<row.lines.length;j++){
      y+=row.px;
      ops.push({t:'text',s:row.lines[j],y:y,px:row.px,w:'700',c:INK,align:'right',x:0});
      y+=12;
    }
    y+=30;
  }
  return {ops:ops,height:y+8};
}

function draw(data){
  var PAD=64, CW=W-120, HEAD=300, FOOT=140;
  var L=buildOps(data);
  var cardH=Math.round(L.height+PAD*2);
  var H=Math.max(1150, Math.round(HEAD+cardH+FOOT+40));

  var c=document.createElement('canvas');
  c.width=W; c.height=H;
  var ctx=c.getContext('2d');
  ctx.direction='rtl'; ctx.textAlign='right'; ctx.textBaseline='alphabetic';

  ctx.fillStyle=NAVY; ctx.fillRect(0,0,W,H);
  ctx.fillStyle=GOLD; ctx.fillRect(0,0,W,7);

  ctx.save();
  ctx.beginPath(); ctx.arc(124,108,48,0,Math.PI*2); ctx.closePath();
  ctx.fillStyle='rgba(255,255,255,.10)'; ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.30)'; ctx.lineWidth=3; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='40px system-ui,"Segoe UI Emoji",sans-serif';
  ctx.fillText('🎓',124,110);
  ctx.restore();
  ctx.textAlign='right'; ctx.textBaseline='alphabetic';

  var R=W-64;
  ctx.fillStyle='#ffffff'; setFont(ctx,'700',38);
  ctx.fillText('منصة الامتحانات الجامعية', R, 96);
  ctx.fillStyle='rgba(255,255,255,.60)'; setFont(ctx,'400',25);
  ctx.fillText('كلية التربية — اللغة العربية', R, 136);

  ctx.fillStyle=GOLD; setFont(ctx,'800',44);
  ctx.fillText('بطاقة رقم الجلوس', R, 222);
  ctx.fillStyle='rgba(212,175,55,.55)';
  ctx.fillRect(R-200,240,200,4);

  var cx=60, cy=HEAD;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.30)'; ctx.shadowBlur=34; ctx.shadowOffsetY=14;
  rr(ctx,cx,cy,CW,cardH,40); ctx.fillStyle='#ffffff'; ctx.fill();
  ctx.restore();

  var innerR=cx+CW-PAD;
  var base=cy+PAD;

  for(var i=0;i<L.ops.length;i++){
    var op=L.ops[i];
    var yy=base+op.y;
    if(op.t==='line'){
      ctx.strokeStyle=LINE; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(cx+PAD,yy); ctx.lineTo(cx+CW-PAD,yy); ctx.stroke();
      continue;
    }
    ctx.textAlign=op.align;
    ctx.fillStyle=op.c;
    setFont(ctx,op.w,op.px);
    ctx.fillText(op.s, op.align==='center'?op.x:innerR, yy);
  }

  ctx.textAlign='center';
  ctx.fillStyle='rgba(255,255,255,.70)';
  setFont(ctx,'600',26);
  ctx.fillText('من إعداد الطالب / يوسف رضا 🎓', W/2, H-52);

  return c;
}


try{ window.__seatCardDraw=draw; window.__seatCardRead=readCard; }catch(e){}

/* ---------- التنزيل ---------- */
function fileName(d){
  var n=(d.name||'student').replace(/[^\u0621-\u064Aa-zA-Z0-9]+/g,'_').slice(0,40);
  return 'seat_'+(d.seat||n)+'.png';
}
function save(canvas,d){
  var name=fileName(d);
  function done(url,revoke){
    var a=document.createElement('a');
    a.href=url; a.download=name; a.rel='noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ try{ document.body.removeChild(a); }catch(e){} if(revoke) URL.revokeObjectURL(url); },5000);
  }
  if(canvas.toBlob){
    canvas.toBlob(function(b){
      if(!b){ done(canvas.toDataURL('image/png'),false); return; }
      try{
        var f=new File([b],name,{type:'image/png'});
        if(navigator.canShare && navigator.canShare({files:[f]})){
          navigator.share({files:[f],title:'بطاقة رقم الجلوس'}).catch(function(){ done(URL.createObjectURL(b),true); });
          return;
        }
      }catch(e){}
      done(URL.createObjectURL(b),true);
    },'image/png');
  }else{
    done(canvas.toDataURL('image/png'),false);
  }
}

/* ---------- الزرار ---------- */
function addButton(detailEl){
  if(!detailEl || detailEl.querySelector('.seat-save')) return;
  var b=document.createElement('button');
  b.type='button';
  b.className='seat-save';
  b.innerHTML='<span aria-hidden="true">📷</span> حفظ البطاقة كصورة';
  b.addEventListener('click',function(ev){
    ev.preventDefault(); ev.stopPropagation();
    var data=readCard(detailEl);
    var old=b.innerHTML;
    b.disabled=true;
    b.innerHTML='<span aria-hidden="true">⏳</span> جاري التحضير...';
    setTimeout(function(){
      try{
        var c=draw(data);
        save(c,data);
        b.innerHTML='<span aria-hidden="true">✅</span> اتحفظت';
        setTimeout(function(){ b.innerHTML=old; b.disabled=false; },2400);
      }catch(e){
        b.innerHTML='<span aria-hidden="true">⚠️</span> حاول تاني';
        b.disabled=false;
      }
    },60);
  });
  detailEl.appendChild(b);
}

/* ---------- أنماط ---------- */
function css(){
  if(document.getElementById('seatSaveCss')) return;
  var st=document.createElement('style');
  st.id='seatSaveCss';
  st.textContent=
    '.seat-save{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:13px 16px;border:0;border-radius:14px;background:linear-gradient(135deg,#0f2744,#1c4a7a);color:#fff;font:800 15px/1 "Tajawal","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(15,39,68,.22)}'+
    '.seat-save:active{transform:translateY(1px)}'+
    '.seat-save:disabled{opacity:.75;cursor:default}'+
    '.seat-save span{font-size:17px}';
  (document.head||document.documentElement).appendChild(st);
}

/* ---------- مراقبة الظهور ---------- */
function scan(){
  var boxes=document.querySelectorAll('.seat-detail');
  for(var i=0;i<boxes.length;i++) addButton(boxes[i]);
}
function boot(){
  css(); scan();
  var mo=new MutationObserver(function(){ scan(); });
  mo.observe(document.body,{childList:true,subtree:true});
  setInterval(scan,1500);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();

})();

/* ===== أول زيارة للرئيسية: تعتيم الشاشة وتنوير كارت أرقام الجلوس 5 ثوان ===== */
(function(){
'use strict';
var KEY='seat_spotlight_v1';
var shown=false, timer=null, nodes=null, onScroll=null;

function seen(){ try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } }
function mark(){ try{ localStorage.setItem(KEY,'1'); }catch(e){} }

function cardEl(){
  return document.querySelector('#homePage .seat-card') || document.querySelector('.seat-card');
}
function homeVisible(){
  var h=document.getElementById('homePage');
  if(!h) return false;
  var r=h.getBoundingClientRect();
  return r.height>10 && getComputedStyle(h).display!=='none';
}

function kill(){
  if(timer){ clearTimeout(timer); timer=null; }
  if(nodes){
    var wrap=nodes.wrap;
    wrap.style.opacity='0';
    setTimeout(function(){ try{ wrap.remove(); }catch(e){} },320);
    nodes=null;
  }
  if(onScroll){ window.removeEventListener('scroll',onScroll,true); onScroll=null; }
}

function build(){
  var card=cardEl();
  if(!card||!homeVisible()) return false;
  var r=card.getBoundingClientRect();
  if(r.width<40||r.height<20||r.top<0||r.top>window.innerHeight) return false;

  var gap=10;
  var wrap=document.createElement('div');
  wrap.className='seat-spot';
  wrap.setAttribute('aria-hidden','true');

  function panel(x,y,w,h){
    var d=document.createElement('div');
    d.className='seat-spot-dim';
    d.style.left=x+'px'; d.style.top=y+'px';
    d.style.width=Math.max(0,w)+'px'; d.style.height=Math.max(0,h)+'px';
    wrap.appendChild(d);
  }
  var VW=window.innerWidth, VH=window.innerHeight;
  var x=Math.max(0,r.left-gap), y=Math.max(0,r.top-gap);
  var w=Math.min(VW,r.right+gap)-x, h=Math.min(VH,r.bottom+gap)-y;
  panel(0,0,VW,y);                       /* فوق */
  panel(0,y+h,VW,VH-(y+h));              /* تحت */
  panel(0,y,x,h);                        /* شمال */
  panel(x+w,y,VW-(x+w),h);               /* يمين */

  var ring=document.createElement('div');
  ring.className='seat-spot-ring';
  ring.style.left=x+'px'; ring.style.top=y+'px';
  ring.style.width=w+'px'; ring.style.height=h+'px';
  wrap.appendChild(ring);

  var tip=document.createElement('div');
  tip.className='seat-spot-tip';
  tip.innerHTML='من هنا تكتب اسمك وتلاقي رقم مقعدك وكودك 🪑';
  wrap.appendChild(tip);

  document.body.appendChild(wrap);
  /* ضع التلميح فوق الكارت لو فيه مساحة، وإلا تحته */
  var tw=Math.min(330, VW-32);
  tip.style.width=tw+'px';
  tip.style.left=Math.max(12, Math.min(VW-tw-12, r.left + r.width/2 - tw/2))+'px';
  var tipH=tip.offsetHeight||70;
  if(r.top - tipH - 18 > 8){
    tip.style.top=(r.top - tipH - 16)+'px';
    tip.classList.add('below-fix','above');
  }else{
    tip.style.top=Math.min(VH-tipH-12, r.bottom+16)+'px';
    tip.classList.add('below');
  }

  nodes={wrap:wrap, card:card};
  requestAnimationFrame(function(){ wrap.style.opacity='1'; });

  onScroll=function(){ kill(); };
  window.addEventListener('scroll',onScroll,true);

  return true;
}

function run(){
  if(shown||seen()) return;
  if(!build()) return;
  shown=true;
  mark();
  timer=setTimeout(kill,5000);
}

function boot(){
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(shown||seen()){ clearInterval(iv); return; }
    if(homeVisible()){ run(); if(shown) clearInterval(iv); }
    if(tries>40) clearInterval(iv);
  },400);
  document.addEventListener('click',function(){ if(nodes) kill(); },true);
}

function css(){
  if(document.getElementById('seatSpotCss')) return;
  var st=document.createElement('style');
  st.id='seatSpotCss';
  st.textContent=
   '.seat-spot{position:fixed;inset:0;z-index:9000;opacity:0;transition:opacity .3s ease;pointer-events:none}'+
   '.seat-spot-dim{position:fixed;background:rgba(6,12,24,.72);pointer-events:none}'+
   '.seat-spot-ring{position:fixed;border-radius:20px;pointer-events:none;box-shadow:0 0 0 3px rgba(212,175,55,.95),0 0 0 9999px rgba(0,0,0,0),0 12px 40px rgba(212,175,55,.45);background:rgba(255,255,255,.04)}'+
   '.seat-spot-tip{position:fixed;background:#ffffff;color:#0f2744;border-radius:16px;padding:12px 14px;font:800 14.5px/1.6 "Tajawal","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;box-shadow:0 12px 30px rgba(0,0,0,.35);pointer-events:none}'+
   '.seat-spot-tip:after{content:"";position:absolute;left:50%;margin-left:-8px;width:0;height:0;border:8px solid transparent}'+
   '.seat-spot-tip.above:after{bottom:-16px;border-top-color:#ffffff}'+
   '.seat-spot-tip.below:after{top:-16px;border-bottom-color:#ffffff}';
  (document.head||document.documentElement).appendChild(st);
}

function start(){ css(); boot(); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
else start();

})();
