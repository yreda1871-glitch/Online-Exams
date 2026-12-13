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
