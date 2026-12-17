/* ===== بطاقة رقم الجلوس: كارت ذهبي + أفاتار + النتيجة المتوقعة + حفظ كصورة =====
   بيكمّل 18-seat-lookup.js: بيزوّق كارت النتيجة، بيضيف صورة أفاتار حسب الاسم،
   بيضيف «النتيجة المتوقعة»، وبيحفظ الكارت صورة PNG. */
(function(){
'use strict';

var W=1080;
var NAVY='#0f2744', NAVY2='#1b3f68', INK='#0f2744', MUTED='#64748b',
    GOLD='#d4af37', GOLD2='#f0d878', LINE='rgba(212,175,55,.35)';
var FONT='"Cairo","Tajawal",system-ui,-apple-system,"Segoe UI",sans-serif';

/* ---------- تحميل خط عربي حلو للكانفس ---------- */
var FONT_READY=(function(){
  try{
    if(!document.querySelector('link[data-seat-font]')){
      var l=document.createElement('link');
      l.rel='stylesheet'; l.setAttribute('data-seat-font','1');
      l.href='https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap';
      document.head.appendChild(l);
    }
    if(document.fonts && document.fonts.load){
      var want=['400 20px Cairo','700 20px Cairo','800 20px Cairo','900 20px Cairo'];
      return Promise.race([
        Promise.all(want.map(function(f){ return document.fonts.load(f,'أبج'); })),
        new Promise(function(r){ setTimeout(r,4000); })
      ]).catch(function(){});
    }
  }catch(e){}
  return Promise.resolve();
})();

/* ---------- أدوات نص ---------- */
function txt(el){ return el ? String(el.textContent||'').replace(/\s+/g,' ').trim() : ''; }
function normAr(s){
  s=String(s||'');
  s=s.replace(/[\u064B-\u0652\u0670\u0640]/g,'');
  s=s.replace(/[\u0623\u0625\u0622]/g,'\u0627');
  s=s.replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
  s=s.replace(/\u0624/g,'\u0648').replace(/\u0621/g,'');
  return s.trim();
}

/* ---------- تحديد النوع من أول اسم ---------- */
var FEMALE=['مريم','ساره','فاطمه','اسماء','ايمان','هبه','ندي','منه','مني','نوره','امل','هدي','رحاب','رحمه','سماح','سميه','سميحه','ايه','ايات','شيماء','دعاء','صفاء','وفاء','ولاء','هناء','سناء','علياء','سلمي','ياسمين','نرمين','شروق','عبير','اميره','سحر','ليلي','نجلاء','ناديه','اسراء','بسمه','تسنيم','جنه','حبيبه','خلود','دينا','رانيا','رنا','رهف','روان','زينب','سمر','شهد','صفيه','غاده','فرح','فريده','كريمه','لمياء','لينا','مروه','ملاك','ملك','منال','مي','ميار','نورهان','نهي','هاجر','هدير','ايه','بسمه','ريهام','شريفه','عزه','فاتن','فايزه','قمر','نجوي','نعيمه','هاله','هدي','وفاء','ياسمين','سعاد','سنيه','صفاء','ضحاء','عفاف','علا','فاطمه','لطيفه','مديحه','مرفت','نادره','نجاه','نسمه','هيا','وسام','ايمان','ابتسام','ابتسامه','احلام','ازهار','استبرق','الاء','اماني','امنيه','انتصار','انسام','ايمان','بشرى','بشري','تهاني','جميله','حنان','حوريه','خديجه','رتيبه','رضوي','زهراء','سعاد','سهام','سيده','شاديه','شريفه','شمس','صابرين','صافيه','ضحى','عفاف','فتحيه','فرحه','فوزيه','قدرية','كريمان','لبنى','ليلى','ماجده','مديحه','مرفت','مريم','مني','ناهد','نرجس','نسرين','نهاد','هند','وفاء','ياسمين','الشيماء','تقى','جنى','جواهر','حسناء','حنين','دنيا','ريتاج','سها','لنا','منار','نور','نورا','هايدى','وئام'];
var FEMALE_SET={}; for(var fi=0;fi<FEMALE.length;fi++) FEMALE_SET[normAr(FEMALE[fi])]=1;

var MALE_H={'عبدالله':1,'اسامه':1,'طه':1,'عبده':1,'عبدالل':1};
function isGirlName(fullName){
  var parts=String(fullName||'').trim().split(/\s+/);
  var raw=parts[0]||'';
  var first=normAr(raw);
  if(!first) return false;
  if(MALE_H[first]) return false;
  if(FEMALE_SET[first]) return true;
  if(/\u0629$/.test(raw)) return true;              /* تاء مربوطة: فاطمة، رقية، بسمة */
  if(/ه$/.test(raw) && first.length>2) return true;  /* هاء في الآخر: بثينه، بسمله، منةالله */
  return false;
}

/* ---------- النتيجة المتوقعة: رقم ثابت لنفس الطالب ---------- */
function expectedPct(seat,name){
  var s=String(seat||'')+'|'+String(name||'');
  var h=0;
  for(var i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))>>>0; }
  var v=55+(h%41);          /* 55% إلى 95% */
  return v;
}

/* ---------- التقدير حسب النسبة ---------- */
function gradeOf(pct){
  var p=Number(pct)||0;
  if(p>=85) return 'ممتاز';
  if(p>=75) return 'جيد جدًا';
  if(p>=65) return 'جيد';
  if(p>=50) return 'مقبول';
  return 'ضعيف';
}

/* ---------- قراءة بيانات الكارت ---------- */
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
  out.girl = isGirlName(out.name);
  out.pct  = expectedPct(out.seat,out.name);
  out.grade = gradeOf(out.pct);
  return out;
}

/* ---------- أدوات رسم ---------- */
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

/* ---------- زخارف الموك-أب ---------- */
function drawLaurel(ctx,cx,cy,r,dir){
  ctx.save();
  ctx.translate(cx,cy); ctx.scale(dir,1);
  ctx.strokeStyle='rgba(212,175,55,.95)'; ctx.fillStyle='rgba(212,175,55,.95)';
  ctx.lineWidth=6; ctx.lineCap='round';
  var R=r+16;
  ctx.beginPath();
  ctx.moveTo(-R*0.92, R*0.62);
  ctx.quadraticCurveTo(-R*1.30, 0, -R*0.92, -R*0.62);
  ctx.stroke();
  for(var i=0;i<6;i++){
    var t=(i+0.5)/6;
    var px=-R*(0.94+0.28*Math.sin(Math.PI*t));
    var py=-R*0.62 + t*R*1.24;
    ctx.save(); ctx.translate(px,py); ctx.rotate(-0.55+t*1.1);
    ctx.beginPath(); ctx.ellipse(0,0,20,8,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function drawIcon(ctx,kind,x,y,s){
  ctx.save();
  ctx.translate(x,y);
  ctx.strokeStyle='rgba(240,216,120,.95)'; ctx.lineWidth=Math.max(2,s*0.09);
  ctx.lineJoin='round'; ctx.lineCap='round';
  if(kind===0){
    ctx.beginPath(); ctx.arc(0,-s*0.20,s*0.19,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s*0.30,s*0.34); ctx.quadraticCurveTo(0,s*0.02,s*0.30,s*0.34); ctx.stroke();
  }else if(kind===1){
    ctx.beginPath(); ctx.moveTo(-s*0.42,-s*0.04); ctx.lineTo(0,-s*0.30); ctx.lineTo(s*0.42,-s*0.04); ctx.lineTo(0,s*0.22); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s*0.20,s*0.02); ctx.lineTo(-s*0.20,s*0.30); ctx.stroke();
  }else{
    ctx.beginPath(); ctx.rect(-s*0.25,-s*0.32,s*0.50,s*0.64); ctx.stroke();
    for(var i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(-s*0.13,-s*0.16+i*s*0.17); ctx.lineTo(s*0.13,-s*0.16+i*s*0.17); ctx.stroke(); }
  }
  ctx.restore();
}
function drawStar(ctx,cx,cy,r){
  ctx.save(); ctx.translate(cx,cy); ctx.beginPath();
  for(var i=0;i<10;i++){ var a=-Math.PI/2+i*Math.PI/5; var rr=(i%2)?r*0.45:r; if(i) ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); else ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); }
  ctx.closePath(); ctx.fillStyle='#f0d878'; ctx.fill();
  ctx.strokeStyle='rgba(120,90,10,.45)'; ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}
function drawDecor(ctx){
  ctx.save();
  var bx=8, by=64, bw=310, bh=238;
  var bg=ctx.createLinearGradient(bx,by,bx,by+bh);
  bg.addColorStop(0,'rgba(214,232,248,.55)'); bg.addColorStop(1,'rgba(214,232,248,0)');
  ctx.fillStyle=bg; ctx.fillRect(bx,by,bw,bh);
  ctx.globalAlpha=0.30; ctx.fillStyle='#0d2440';
  for(var r2=0;r2<5;r2++){ for(var c2=0;c2<7;c2++){ ctx.fillRect(bx+18+c2*40, by+26+r2*40, 22, 26); } }
  ctx.globalAlpha=0.22; ctx.fillStyle='#eaf3fb';
  for(var c3=0;c3<5;c3++){ ctx.fillRect(bx+10+c3*72, by+8, 10, bh-16); }
  ctx.globalAlpha=0.18; ctx.fillStyle='#eaf3fb'; ctx.fillRect(bx, by+2, bw, 8);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle='rgba(212,175,55,.50)'; ctx.lineWidth=11; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-60,300); ctx.quadraticCurveTo(150,20,560,-70); ctx.stroke();
  ctx.strokeStyle='rgba(212,175,55,.22)'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-40,340); ctx.quadraticCurveTo(170,70,540,-20); ctx.stroke();
  ctx.restore();
}

/* ---------- أفاتار ---------- */
/* صورة الطالب الحقيقية: بنجيبها من profiles.avatar_url بكود الطالب.
   لو مفيش صورة حقيقية، نرسم الولد/البنت حسب الاسم. */
var AV_STATE={url:null,img:null,gender:null,code:null};
var AV_READY=Promise.resolve();
/* نفس صورة صفحة المتفوقين: AVATAR_SQ[m|f] اللي في الصفحة، ولو فيه صورة حقيقية بنستخدمها */
function sqAvatar(girl){
  try{
    if(typeof AVATAR_SQ!=='undefined' && AVATAR_SQ) return AVATAR_SQ[girl?'f':'m']||null;
  }catch(e){}
  return null;
}
function loadImg(u){
  return new Promise(function(resolve){
    var img=new Image();
    try{ img.crossOrigin='anonymous'; }catch(e){}
    img.onload=function(){ AV_STATE.img=img; resolve(img); };
    img.onerror=function(){ AV_STATE.url=null; AV_STATE.img=null; resolve(null); };
    img.src=u;
  });
}
function resolveAvatar(code,girl){
  AV_STATE={url:null,img:null,gender:null,code:code||''};
  if(!code) return Promise.resolve(null);
  return Promise.resolve().then(function(){
    if(typeof window.ensureDb!=='function') return null;
    return window.ensureDb();
  }).then(function(c){
    if(!c||typeof c.from!=='function') return null;
    return c.from('profiles').select('avatar_url,gender').eq('student_code',code).limit(1);
  }).then(function(res){
    var row=res&&res.data&&res.data[0];
    var u=row?String(row.avatar_url||'').trim():'';
    if(row&&(row.gender==='m'||row.gender==='f')) AV_STATE.gender=row.gender;
    if(/^(https?:\/\/|data:image\/)/i.test(u) && !/mascot/i.test(u)){
      AV_STATE.url=u;
      return loadImg(u).then(function(img){ if(img) return img; var sq=sqAvatar(girl); return sq?(AV_STATE.url=sq, loadImg(sq)):null; });
    }
    var sq=sqAvatar(girl);
    if(sq){ AV_STATE.url=sq; return loadImg(sq); }
    return null;
  }).catch(function(){ return null; });
}
function drawAvatar(ctx,cx,cy,r,girl){
  var img=AV_STATE.img;
  if(img && img.complete && img.naturalWidth){
    ctx.save();
    ctx.beginPath(); ctx.arc(cx,cy,r+7,0,Math.PI*2);
    ctx.fillStyle='rgba(212,175,55,.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
    ctx.fillStyle='#12324f'; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
    /* cover زي صفحة المتفوقين بالظبط (دايرة + الصورة مالية الإطار) */
    var k=Math.max((2*r)/img.naturalWidth,(2*r)/img.naturalHeight);
    var dw=img.naturalWidth*k, dh=img.naturalHeight*k;
    ctx.drawImage(img, cx-dw/2, cy-dh/2, dw, dh);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
    ctx.lineWidth=5; ctx.strokeStyle='rgba(212,175,55,.9)'; ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(cx,cy,r+7,0,Math.PI*2);
  ctx.fillStyle='rgba(212,175,55,.16)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.fillStyle='#12324f'; ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
  /* كتفين */
  ctx.fillStyle=girl?'#e7a9c2':'#6fa8dc';
  ctx.beginPath(); ctx.arc(cx, cy+r*1.02, r*0.82, Math.PI, 0); ctx.fill();
  /* رقبة */
  ctx.fillStyle='#eec4a2';
  ctx.fillRect(cx-r*0.16, cy+r*0.18, r*0.32, r*0.32);
  /* شعر خلفي */
  ctx.fillStyle='#2b2119';
  if(girl){ ctx.beginPath(); ctx.ellipse(cx, cy-r*0.05, r*0.56, r*0.62, 0, 0, Math.PI*2); ctx.fill(); }
  /* وجه */
  ctx.fillStyle='#f6d5b6';
  ctx.beginPath(); ctx.ellipse(cx, cy-r*0.04, r*0.40, r*0.46, 0, 0, Math.PI*2); ctx.fill();
  /* شعر أمامي */
  ctx.fillStyle='#2b2119';
  ctx.beginPath(); ctx.ellipse(cx, cy-r*0.34, r*0.42, r*0.28, 0, Math.PI, 0); ctx.fill();
  if(girl){
    ctx.fillRect(cx-r*0.56, cy-r*0.30, r*0.16, r*0.78);
    ctx.fillRect(cx+r*0.40, cy-r*0.30, r*0.16, r*0.78);
  }
  /* عينين */
  ctx.fillStyle='#2b2119';
  ctx.beginPath(); ctx.arc(cx-r*0.15, cy-r*0.02, r*0.048, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx+r*0.15, cy-r*0.02, r*0.048, 0, Math.PI*2); ctx.fill();
  /* ابتسامة */
  ctx.strokeStyle='#b4765a'; ctx.lineWidth=Math.max(2,r*0.055); ctx.lineCap='round';
  ctx.beginPath(); ctx.arc(cx, cy+r*0.10, r*0.17, 0.18*Math.PI, 0.82*Math.PI); ctx.stroke();
  ctx.restore();
  /* حلقة ذهبية */
  ctx.beginPath(); ctx.arc(cx,cy,r+7,0,Math.PI*2);
  ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.stroke();
  ctx.restore();
}

/* ---------- تخطيط الكارت ---------- */
function buildOps(data){
  var m=document.createElement('canvas').getContext('2d');
  m.direction='rtl';
  var CW=W-120, PAD=64;
  var INNERW=CW-PAD*2;
  var ops=[], y=0;

  var seatTxt=data.seat||'—';
  var seatPx=fitPx(m,seatTxt,INNERW-40,104,58,'800');
  var nameTxt=data.name||'—';
  var namePx=fitPx(m,nameTxt,INNERW,38,22,'800');
  setFont(m,'800',namePx);
  var nameLines=wrapLines(m,nameTxt,INNERW);

  var rows=[['الكود',data.code||'—'],['البرنامج',data.program||'—'],['حالة القيد للترم الحالي',data.status||'—']];
  var rowData=[];
  for(var k=0;k<rows.length;k++){
    var vPx=fitPx(m,rows[k][1],INNERW,29,17,'700');
    setFont(m,'700',vPx);
    rowData.push({label:rows[k][0],lines:wrapLines(m,rows[k][1],INNERW),px:vPx});
  }

  /* أفاتار */
  ops.push({t:'avatar',y:y, r:74});
  y+=74*2+34;

  /* الاسم بالذهبي */
  for(var i=0;i<nameLines.length;i++){
    y+=namePx;
    ops.push({t:'text',s:nameLines[i],y:y,px:namePx,w:'800',c:GOLD2,align:'center',x:W/2});
    y+=14;
  }
  y+=26;

  /* رقم المقعد */
  ops.push({t:'text',s:'رقم المقعد',y:y+26,px:25,w:'700',c:'rgba(255,255,255,.62)',align:'center',x:W/2});
  y+=26+16+seatPx;
  ops.push({t:'text',s:seatTxt,y:y,px:seatPx,w:'800',c:'#ffffff',align:'center',x:W/2});
  var __pl=(window.__examPlaceFor?window.__examPlaceFor(seatTxt):'');
  if(__pl){ y+=34; ops.push({t:'text',s:'المكان: '+__pl,y:y,px:26,w:'800',c:'#f0d878',align:'center',x:W/2}); }
  y+=44;

  ops.push({t:'line',y:y});
  y+=46;

  for(var r=0;r<rowData.length;r++){
    var row=rowData[r];
    ops.push({t:'text',s:row.label,y:y+24,px:23,w:'600',c:'rgba(255,255,255,.58)',align:'right',x:0,icon:r});
    y+=24+20;
    for(var j=0;j<row.lines.length;j++){
      y+=row.px;
      ops.push({t:'text',s:row.lines[j],y:y,px:row.px,w:'700',c:'#ffffff',align:'right',x:0});
      y+=12;
    }
    y+=26;
  }

  /* النتيجة المتوقعة */
  y+=10;
  ops.push({t:'expect',y:y,pct:data.pct,grade:data.grade});
  y+=128;

  return {ops:ops,height:y+6};
}

/* ---------- الرسم ---------- */
function drawFallback(data){
  var PAD=56, CW=W-120, HEAD=300, FOOT=140;
  var L=buildOps(data);
  var cardH=Math.round(L.height+PAD*2);
  var H=Math.max(1200, Math.round(HEAD+cardH+FOOT+40));

  var c=document.createElement('canvas');
  c.width=W; c.height=H;
  var ctx=c.getContext('2d');
  ctx.direction='rtl'; ctx.textAlign='right'; ctx.textBaseline='alphabetic';

  /* خلفية الصفحة */
  ctx.fillStyle=NAVY; ctx.fillRect(0,0,W,H);
  ctx.fillStyle=GOLD; ctx.fillRect(0,0,W,7);
  drawDecor(ctx);

  /* شعار */
  ctx.save();
  ctx.beginPath(); ctx.arc(124,108,48,0,Math.PI*2); ctx.closePath();
  ctx.fillStyle='rgba(255,255,255,.10)'; ctx.fill();
  ctx.strokeStyle='rgba(212,175,55,.55)'; ctx.lineWidth=3; ctx.stroke();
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

  /* الكارت الذهبي */
  var cx=60, cy=HEAD;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=36; ctx.shadowOffsetY=16;
  var g=ctx.createLinearGradient(cx,cy,cx+CW,cy+cardH);
  g.addColorStop(0,'#102b4a'); g.addColorStop(.55,NAVY2); g.addColorStop(1,'#0b2138');
  rr(ctx,cx,cy,CW,cardH,40); ctx.fillStyle=g; ctx.fill();
  var rg=ctx.createRadialGradient(cx+CW*0.5, cy+cardH*0.34, 40, cx+CW*0.5, cy+cardH*0.34, CW*0.78);
  rg.addColorStop(0,'rgba(74,136,200,.30)'); rg.addColorStop(1,'rgba(74,136,200,0)');
  rr(ctx,cx,cy,CW,cardH,40); ctx.fillStyle=rg; ctx.fill();
  ctx.restore();
  /* إطار ذهبي */
  rr(ctx,cx+2,cy+2,CW-4,cardH-4,38);
  ctx.strokeStyle='rgba(212,175,55,.65)'; ctx.lineWidth=3; ctx.stroke();

  var innerR=cx+CW-PAD;
  var base=cy+PAD;

  for(var i=0;i<L.ops.length;i++){
    var op=L.ops[i];
    var yy=base+op.y;
    if(op.t==='line'){
      var lg=ctx.createLinearGradient(cx+PAD,0,cx+CW-PAD,0);
      lg.addColorStop(0,'rgba(212,175,55,0)');
      lg.addColorStop(.5,'rgba(240,216,120,.85)');
      lg.addColorStop(1,'rgba(212,175,55,0)');
      ctx.strokeStyle=lg; ctx.lineWidth=3;
      ctx.shadowColor='rgba(240,216,120,.55)'; ctx.shadowBlur=18;
      ctx.beginPath(); ctx.moveTo(cx+PAD,yy); ctx.lineTo(cx+CW-PAD,yy); ctx.stroke();
      ctx.shadowBlur=0;
      continue;
    }
    if(op.t==='avatar'){
      drawLaurel(ctx, W/2, yy+op.r, op.r, -1);
      drawLaurel(ctx, W/2, yy+op.r, op.r, 1);
      drawAvatar(ctx, W/2, yy+op.r, op.r, !!data.girl);
      continue;
    }
    if(op.t==='expect'){
      var bw=CW-2*PAD, bh=104, bx=cx+PAD, by=yy;
      rr(ctx,bx,by,bw,bh,24);
      ctx.fillStyle='rgba(212,175,55,.14)'; ctx.fill();
      var bg=ctx.createLinearGradient(bx,0,bx+bw,0);
      bg.addColorStop(0,'#f4e08a'); bg.addColorStop(.55,'#d4af37'); bg.addColorStop(1,'#b8901f');
      rr(ctx,bx,by,bw,bh,24);
      ctx.fillStyle=bg; ctx.fill();
      rr(ctx,bx,by,bw,bh,24);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.stroke();
      drawStar(ctx, bx+bw-40, by+bh/2, 26);
      ctx.textAlign='right'; ctx.fillStyle='#12253d'; setFont(ctx,'800',24);
      ctx.fillText('النسبة المتوقعة', bx+bw-78, by+42);
      ctx.textAlign='left'; ctx.fillStyle='#12253d'; setFont(ctx,'900',46);
      ctx.fillText(op.pct+'%', bx+28, by+64);
      ctx.textAlign='right'; ctx.fillStyle='#12253d'; setFont(ctx,'800',26);
      ctx.fillText(op.grade||'', bx+bw-78, by+80);
      continue;
    }
    if(op.icon!=null){
      drawIcon(ctx, op.icon, innerR-16, yy-9, 34);
      ctx.textAlign='right'; ctx.fillStyle=op.c; setFont(ctx,op.w,op.px);
      ctx.fillText(op.s, innerR-56, yy);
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
  return 'seat_'+(d.seat||n)+'.jpg';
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
      if(!b){ done(canvas.toDataURL('image/jpeg',0.92),false); return; }
      try{
        var f=new File([b],name,{type:'image/jpeg'});
        if(navigator.canShare && navigator.canShare({files:[f]})){
          navigator.share({files:[f],title:'بطاقة رقم الجلوس'}).catch(function(){ done(URL.createObjectURL(b),true); });
          return;
        }
      }catch(e){}
      done(URL.createObjectURL(b),true);
    },'image/jpeg',0.92);
  }else{
    done(canvas.toDataURL('image/jpeg',0.92),false);
  }
}


/* ---------- الصورة الأساس: كارت الموك-أب نفسه، والنص الحي فوقه ---------- */
var BASE_URL=(typeof window.__SEAT_BASE==='string'&&window.__SEAT_BASE.indexOf('data:image')===0)?window.__SEAT_BASE:'card-base.jpg';
var BASE_IMG=null;
var BASE_READY=(function(){
  try{
    return new Promise(function(resolve){
      var img=new Image();
      img.onload=function(){ BASE_IMG=img; resolve(img); };
      img.onerror=function(){ resolve(null); };
      img.src=BASE_URL;
    });
  }catch(e){ return Promise.resolve(null); }
})();

function drawBase(data){
  var b=BASE_IMG;
  var MW=1041, MH=1510;
  var SPLIT=780, SH=38, EXTRA=96;
  var k=W/MW;
  var H=Math.round(W*(MH+EXTRA)/MW);
  var c=document.createElement('canvas'); c.width=W; c.height=H;
  var ctx=c.getContext('2d');
  var topH=Math.round(SPLIT*k), gapH=Math.round(EXTRA*k);
  ctx.drawImage(b,0,0,MW,SPLIT,0,0,W,topH);
  ctx.drawImage(b,0,SPLIT,MW,SH,0,topH,W,gapH);
  ctx.drawImage(b,0,SPLIT,MW,MH-SPLIT,0,topH+gapH,W,Math.round((MH-SPLIT)*k));
  var dy=EXTRA;
  ctx.direction='rtl'; ctx.textBaseline='alphabetic';

  /* أفاتار الولد/البنت جوه الحلقة الذهبية */
  drawAvatar(ctx, 520*k, 400*k, 88*k, !!data.girl);

  var name=data.name||'—';
  var namePx=fitPx(ctx,name,700*k,46*k,26*k,'800');
  setFont(ctx,'800',namePx);
  ctx.textAlign='center'; ctx.fillStyle='#f4d977';
  ctx.fillText(name, 520*k, 570*k);
  /* سطر الكلية تحت العنوان */
  ctx.textAlign='right';
  setFont(ctx,'600',27*k);
  ctx.fillStyle='rgba(203,216,230,.95)';
  ctx.fillText('كلية الآداب – اللغة العربية', 962*k, 132*k);
  ctx.textAlign='right';

  var seat=data.seat||'—';
  var seatPx=fitPx(ctx,seat,470*k,112*k,54*k,'800');
  /* إطار ذهبي حوالين رقم المقعد */
  var __bx=232*k, __by=646*k, __bw=580*k, __bh=112*k;
  ctx.save();
  ctx.shadowColor='rgba(240,216,120,.45)'; ctx.shadowBlur=18*k;
  var __g=ctx.createLinearGradient(__bx,0,__bx+__bw,0);
  __g.addColorStop(0,'#b8901f'); __g.addColorStop(.5,'#f4e08a'); __g.addColorStop(1,'#b8901f');
  rr(ctx,__bx,__by,__bw,__bh,28*k);
  ctx.strokeStyle=__g; ctx.lineWidth=4*k; ctx.stroke();
  ctx.shadowBlur=0;
  rr(ctx,__bx,__by,__bw,__bh,28*k);
  ctx.fillStyle='rgba(212,175,55,.07)'; ctx.fill();
  ctx.restore();
  setFont(ctx,'800',seatPx);
  ctx.fillStyle='#ffffff';
  ctx.textAlign='center';
  ctx.fillText(seat, 522*k, 736*k);

  /* خانة المكان: اسم الخانة على اليمين والقيمة تحتها، زي الكود والبرنامج، من غير أي أيقونة موقع */
  var __pl=(window.__examPlaceFor?window.__examPlaceFor(seat):'');
  if(__pl){
    /* أيقونة الخانة: مبنى/مدرج ذهبي على نفس نمط أيقونات الخانات (من غير دبوس موقع) */
    var __ix=914*k, __iy=805*k, __iw=45*k, __ih=33*k;
    ctx.save();
    ctx.fillStyle='#e8c766';
    rr(ctx,__ix-__iw/2,__iy-__ih/2,__iw,__ih,9*k); ctx.fill();
    ctx.fillStyle='#12253d';
    ctx.beginPath();
    ctx.moveTo(__ix,__iy-__ih*0.30);
    ctx.lineTo(__ix+__iw*0.26,__iy-__ih*0.04);
    ctx.lineTo(__ix-__iw*0.26,__iy-__ih*0.04);
    ctx.closePath(); ctx.fill();
    for(var __ci=-1;__ci<2;__ci++){
      ctx.fillRect(__ix+__ci*__iw*0.15-__iw*0.030,__iy-__ih*0.01,__iw*0.060,__ih*0.25);
    }
    ctx.fillRect(__ix-__iw*0.28,__iy+__ih*0.28,__iw*0.56,__ih*0.06);
    ctx.restore();
    ctx.textAlign='right'; ctx.textBaseline='alphabetic';
    ctx.fillStyle='rgba(255,255,255,.62)';
    setFont(ctx,'600',23*k);
    ctx.fillText('المكان', 874*k, 814*k);
    var __vPx=fitPx(ctx,__pl,620*k,34*k,20*k,'700');
    setFont(ctx,'700',__vPx); ctx.fillStyle='#ffffff';
    ctx.fillText(__pl, 864*k, 856*k);
  }

  ctx.textAlign='right'; ctx.fillStyle='#ffffff';
  setFont(ctx,'700',34*k);
  ctx.fillText(data.code||'—', 864*k, (890+dy)*k);

  setFont(ctx,'700',31*k);
  var prog=wrapLines(ctx,data.program||'—',620*k);
  for(var i=0;i<Math.min(prog.length,2);i++){
    ctx.fillText(prog[i], 846*k, (1004+dy+i*34)*k);
  }

  setFont(ctx,'700',33*k);
  ctx.fillText(data.status||'—', 838*k, (1108+dy)*k);

  ctx.textAlign='left'; ctx.fillStyle='#f4d977';
  setFont(ctx,'800',74*k);
  ctx.fillText((data.pct||0)+'%', 136*k, (1238+dy)*k);

  ctx.textAlign='right'; ctx.fillStyle='#ffffff';
  setFont(ctx,'800',34*k);
  ctx.fillText(data.grade||'', 858*k, (1244+dy)*k);
  return c;
}

function draw(data){
  if(BASE_IMG && BASE_IMG.naturalWidth) return drawBase(data);
  return drawFallback(data);
}

/* ---------- تجميل كارت النتيجة + الزرار ---------- */
function avatarSVG(girl){
  var skin='#f6d5b6', hair='#2b2119';
  var s='<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">'+
    '<circle cx="50" cy="50" r="50" fill="#12324f"/>'+
    '<circle cx="50" cy="88" r="34" fill="'+(girl?'#e7a9c2':'#6fa8dc')+'"/>'+
    '<rect x="42" y="58" width="16" height="18" fill="'+skin+'"/>';
  if(girl) s+='<ellipse cx="50" cy="46" rx="28" ry="31" fill="'+hair+'"/>';
  s+='<ellipse cx="50" cy="46" rx="20" ry="23" fill="'+skin+'"/>'+
     '<ellipse cx="50" cy="30" rx="21" ry="14" fill="'+hair+'"/>';
  if(girl) s+='<rect x="22" y="30" width="8" height="40" fill="'+hair+'"/><rect x="70" y="30" width="8" height="40" fill="'+hair+'"/>';
  s+='<circle cx="42.5" cy="45" r="2.4" fill="'+hair+'"/><circle cx="57.5" cy="45" r="2.4" fill="'+hair+'"/>'+
     '<path d="M42 54 q8 7 16 0" stroke="#b4765a" stroke-width="2.8" fill="none" stroke-linecap="round"/>'+
     '</svg>';
  return s;
}

function laurelSVG(dir){
  var s='<svg class="seat-laurel" viewBox="0 0 40 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
  s+='<path d="M33 102 Q6 55 33 8" fill="none" stroke="#d4af37" stroke-width="5" stroke-linecap="round"/>';
  for(var i=0;i<6;i++){
    var t=(i+0.5)/6, x=33-27*Math.sin(Math.PI*t), y=8+t*94;
    s+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="11" ry="4.6" fill="#d4af37" transform="rotate('+(-30+t*60).toFixed(0)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/>';
  }
  s+='</svg>';
  if(dir<0) s='<span class="seat-laurel-flip">'+s+'</span>';
  return s;
}

function sigOf(d){
  return [d.name,d.seat,d.code,d.program,d.status,d.pct,d.grade,d.girl].join('|');
}
function paintPreview(el){
  var pv=el.querySelector('.seat-card-img');
  if(!pv) return;
  Promise.all([AV_READY,FONT_READY,BASE_READY]).then(function(){ return new Promise(function(r){ setTimeout(r,80); }); }).then(function(){
    try{
      pv.src=draw(readCard(el)).toDataURL('image/jpeg',0.92);
      pv.style.display='block';
      el.classList.add('seat-img');
    }catch(e){}
  });
}
function refresh(el){
  try{
    var d=readCard(el), sig=sigOf(d);
    if(el._seatSig===sig) return;
    el._seatSig=sig;
    if(el._seatEx) el._seatEx.innerHTML='<small>النسبة المتوقعة</small><b>'+d.pct+'%</b><i>'+d.grade+'</i><span class="seat-star" aria-hidden="true">★</span>';
    paintPreview(el);
  }catch(e){}
}

function decorate(detailEl){
  if(!detailEl || detailEl.getAttribute('data-seat-card')==='1') return;
  var d=readCard(detailEl);
  detailEl.setAttribute('data-seat-card','1');
  detailEl.classList.add('seat-gold');

  var av=document.createElement('div');
  av.className='seat-avatar';
  av.innerHTML=avatarSVG(d.girl);
  var wrap=document.createElement('div');
  wrap.className='seat-av-wrap';
  wrap.innerHTML=laurelSVG(1)+'<span class="seat-av-slot"></span>'+laurelSVG(-1);
  wrap.querySelector('.seat-av-slot').appendChild(av);
  detailEl.insertBefore(wrap, detailEl.firstChild);

  /* صورة الطالب الحقيقية لو موجودة، وإلا نرسم حسب الجنس المسجل */
  AV_READY=resolveAvatar(d.code, d.girl).then(function(){
    if(AV_STATE.gender){ d.girl=(AV_STATE.gender==='f'); av.innerHTML=avatarSVG(d.girl); }
    if(AV_STATE.url){
      av.classList.add('has-photo');
      av.innerHTML='<img src="'+AV_STATE.url+'" alt="" referrerpolicy="no-referrer">';
    }
  });

  var ex=document.createElement('div');
  ex.className='seat-expect';
  ex.innerHTML='<small>النسبة المتوقعة</small><b>'+d.pct+'%</b><i>'+d.grade+'</i><span class="seat-star" aria-hidden="true">★</span>';
  detailEl.appendChild(ex);

  var saveBtns=[];
  function runSave(){
    var data=readCard(detailEl);
    saveBtns.forEach(function(x){ x.disabled=true; x.innerHTML='<span aria-hidden="true">⏳</span> جاري التحضير...'; });
    Promise.all([AV_READY,FONT_READY,BASE_READY]).then(function(){ return new Promise(function(r){ setTimeout(r,60); }); }).then(function(){
      try{
        save(draw(data),data);
        saveBtns.forEach(function(x){ x.innerHTML='<span aria-hidden="true">✅</span> اتحفظت'; });
        setTimeout(function(){ saveBtns.forEach(function(x){ x.innerHTML=x._label; x.disabled=false; }); },2400);
      }catch(e){
        saveBtns.forEach(function(x){ x.innerHTML='<span aria-hidden="true">⚠️</span> حاول تاني'; x.disabled=false; });
      }
    });
  }
  function makeSaveBtn(cls, label){
    var btn=document.createElement('button');
    btn.type='button';
    btn.className='seat-save'+cls;
    btn.innerHTML=label;
    btn._label=label;
    btn.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); runSave(); });
    saveBtns.push(btn);
    return btn;
  }
  var bTop=makeSaveBtn(' seat-save-top','<span aria-hidden="true" class="seat-save-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v10"/><path d="M7.8 9.6 12 13.8l4.2-4.2"/><path d="M4.5 19.5h15"/></svg></span> حفظ البطاقة');
  detailEl.insertBefore(bTop, detailEl.firstChild);

  /* معاينة مطابقة للصورة المحفوظة: نرسم نفس الكارت ونعرضه كصورة داخل الصفحة */
  detailEl._seatEx=ex;
  var pv=document.createElement('img');
  pv.className='seat-card-img';
  pv.alt='بطاقة رقم الجلوس';
  pv.style.display='none';
  detailEl.insertBefore(pv, bTop.nextSibling);
  detailEl._seatSig=sigOf(readCard(detailEl));
  paintPreview(detailEl);
}

/* ---------- أنماط ---------- */
function css(){
  if(document.getElementById('seatSaveCss')) return;
  var st=document.createElement('style');
  st.id='seatSaveCss';
  st.textContent=
   '.seat-detail.seat-gold{position:relative;background:linear-gradient(160deg,#102b4a,#1b3f68 55%,#0b2138);border:2px solid rgba(212,175,55,.65);border-radius:24px;padding:18px 16px 16px;box-shadow:0 16px 38px rgba(9,20,38,.35)}'+
   '.seat-detail.seat-gold:before{content:"";position:absolute;inset:6px;border-radius:19px;border:1px solid rgba(212,175,55,.25);pointer-events:none}'+
   '.seat-avatar{width:86px;height:86px;border-radius:50%;box-shadow:0 0 0 3px rgba(212,175,55,.9),0 8px 20px rgba(0,0,0,.35);overflow:hidden;background:#12324f}'+
   '.seat-av-wrap{display:flex;align-items:center;justify-content:center;gap:6px;margin:2px auto 10px}'+
   '.seat-av-wrap .seat-laurel{width:34px;height:96px;display:block}'+
   '.seat-av-wrap .seat-laurel-flip{display:block;transform:scaleX(-1)}'+
   '.seat-av-slot{display:block}'+
   '.seat-expect .seat-star{margin-inline-start:auto;font-size:22px;color:#12253d;line-height:1}'+
   '.seat-avatar svg{display:block;width:100%;height:100%}'+
   '.seat-avatar img{display:block;width:100%;height:100%;object-fit:contain;background:#12324f}'+
   '.seat-detail.seat-gold .seat-who{text-align:center}'+
   '.seat-detail.seat-gold .seat-who small{color:rgba(255,255,255,.6)!important}'+
   '.seat-detail.seat-gold .seat-who b{color:#f0d878!important;font-weight:900;font-size:19px;line-height:1.6}'+
   '.seat-detail.seat-gold .seat-seat{text-align:center}'+
   '.seat-detail.seat-gold .seat-seat small{color:rgba(255,255,255,.6)!important}'+
   '.seat-detail.seat-gold .seat-seat b{color:#ffffff!important;font-size:34px;letter-spacing:1px}'+
   '.seat-detail.seat-gold .seat-info>div{background:rgba(255,255,255,.07);border:1px solid rgba(212,175,55,.28);border-radius:14px}'+
   '.seat-detail.seat-gold .seat-info small{color:rgba(255,255,255,.58)!important}'+
   '.seat-detail.seat-gold .seat-info b{color:#ffffff!important}'+
   '.seat-expect{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#f4e08a,#d4af37 55%,#b8901f);border:1px solid rgba(255,255,255,.35);box-shadow:0 8px 22px rgba(212,175,55,.28)}'+
   '.seat-expect small{color:#12253d!important;font-weight:800;font-size:12.5px}'+
   '.seat-expect b{color:#12253d;font-weight:900;font-size:24px}'+
   '.seat-expect i{font-style:normal;color:#f0d878;background:#12253d;border-radius:999px;padding:5px 12px;font-weight:900;font-size:13px}'+
   '.seat-save{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:13px 16px;border:0;border-radius:14px;background:linear-gradient(135deg,#d4af37,#b8901f);color:#12253d;font:900 15px/1 "Tajawal","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(212,175,55,.35)}'+
   '.seat-save:active{transform:translateY(1px)}'+
   '.seat-save:disabled{opacity:.75;cursor:default}'+
   '.seat-save span{font-size:17px}'+
   '.seat-gold{background:radial-gradient(120% 80% at 50% 28%, #1e4a78 0%, #143253 46%, #0d2440 100%)!important;border:1px solid rgba(212,175,55,.55)!important}'+
   '.seat-gold .seat-seat{background:linear-gradient(135deg,#f4e08a,#d4af37 55%,#b8901f)!important;border-radius:18px!important;padding:12px 16px!important;margin:0 0 12px!important;box-shadow:0 10px 26px rgba(212,175,55,.28)!important}'+
   '.seat-gold .seat-seat small{color:#12253d!important;font-weight:800!important;opacity:.85}'+
   '.seat-gold .seat-seat b{color:#12253d!important;font-weight:900!important}'+
   '.seat-gold .seat-info>div{position:relative!important;padding-right:32px!important}'+
   '.seat-gold .seat-info>div:before{content:"";position:absolute;right:6px;top:50%;transform:translateY(-50%);width:19px;height:19px;background-repeat:no-repeat;background-size:19px 19px}'+
   '.seat-gold .seat-info>div:nth-child(1):before{background-image:url("data:image/svg+xml;charset=utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23f0d878\' stroke-width=\'2\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'12\' cy=\'8\' r=\'3.6\'/%3E%3Cpath d=\'M5 20c1.6-4.2 5-6 7-6s5.4 1.8 7 6\'/%3E%3C/svg%3E")}'+
   '.seat-gold .seat-info>div:nth-child(2):before{background-image:url("data:image/svg+xml;charset=utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23f0d878\' stroke-width=\'2\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 9l9-4 9 4-9 4z\'/%3E%3Cpath d=\'M7 11v5c0 2 10 2 10 0v-5\'/%3E%3C/svg%3E")}'+
   '.seat-gold .seat-info>div:nth-child(3):before{background-image:url("data:image/svg+xml;charset=utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23f0d878\' stroke-width=\'2\' stroke-linecap=\'round\'%3E%3Crect x=\'6\' y=\'3\' width=\'12\' height=\'18\' rx=\'2\'/%3E%3Cpath d=\'M9 8h6M9 12h6M9 16h4\'/%3E%3C/svg%3E")}'+
   '.seat-gold .seat-info>div{border-color:rgba(212,175,55,.35)!important;background:rgba(255,255,255,.05)!important}'+
   '.seat-detail.seat-img{padding:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible}'+
   '.seat-detail.seat-img:before{display:none!important}'+
   '.seat-card-img{display:block;margin:0 auto;width:100%;height:auto;max-height:calc(100vh - 250px);object-fit:contain;border-radius:20px;box-shadow:0 12px 30px rgba(9,20,38,.45)}'+
   '.seat-detail.seat-img>*:not(.seat-card-img):not(.seat-save){display:none!important}'+
   '.seat-detail.seat-img .seat-save{margin-top:10px}'+
   '.seat-save.seat-save-top{margin:0 0 8px;background:linear-gradient(135deg,#f4e08a,#d4af37 60%,#b8901f);box-shadow:0 6px 16px rgba(212,175,55,.35)}'+
   '.seat-save.seat-save-top span{font-size:19px;line-height:1}'+
   '.seat-save .seat-save-ico{display:inline-flex;align-items:center}'+
   '.seat-save .seat-save-ico svg{display:block}'+
   '.seat-detail.seat-img .seat-save.seat-save-top{margin:0 0 8px}';
  (document.head||document.documentElement).appendChild(st);
}

/* ---------- مراقبة الظهور ---------- */
function scan(){
  var boxes=document.querySelectorAll('.seat-detail');
  for(var i=0;i<boxes.length;i++){
    if(boxes[i].getAttribute('data-seat-card')==='1') refresh(boxes[i]);
    else decorate(boxes[i]);
  }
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
function cardEl(){ return document.querySelector('#homePage .seat-card') || document.querySelector('.seat-card'); }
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
  panel(0,0,VW,y);
  panel(0,y+h,VW,VH-(y+h));
  panel(0,y,x,h);
  panel(x+w,y,VW-(x+w),h);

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
  var tw=Math.min(330, VW-32);
  tip.style.width=tw+'px';
  tip.style.left=Math.max(12, Math.min(VW-tw-12, r.left + r.width/2 - tw/2))+'px';
  var tipH=tip.offsetHeight||70;
  if(r.top - tipH - 18 > 8){
    tip.style.top=(r.top - tipH - 16)+'px';
    tip.classList.add('above');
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
function welcomeVisible(){
  var w=document.querySelector('.welcome');
  if(!w) return false;
  var r=w.getBoundingClientRect();
  var cs=getComputedStyle(w);
  return r.height>10 && cs.display!=='none' && cs.visibility!=='hidden' && Number(cs.opacity||1)>0.05 && r.bottom>0 && r.top<window.innerHeight;
}
function run(){
  if(shown||seen()) return;
  /* رسالة الترحيب الأول، وبعدين لمعة الكارت */
  if(welcomeVisible()){
    run.w=(run.w||0)+1;
    if(run.w<14){ setTimeout(run,700); return; }
  }
  if(!build()) return;
  shown=true;
  mark();
  timer=setTimeout(kill,5000);
}
function boot2(){
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(shown||seen()){ clearInterval(iv); return; }
    if(homeVisible()){ run(); if(shown) clearInterval(iv); }
    if(tries>40) clearInterval(iv);
  },400);
  document.addEventListener('click',function(){ if(nodes) kill(); },true);
}
function css2(){
  if(document.getElementById('seatSpotCss')) return;
  var st=document.createElement('style');
  st.id='seatSpotCss';
  st.textContent=
   '.seat-spot{position:fixed;inset:0;z-index:9000;opacity:0;transition:opacity .3s ease;pointer-events:none}'+
   '.seat-spot-dim{position:fixed;background:rgba(6,12,24,.72);pointer-events:none}'+
   '.seat-spot-ring{position:fixed;border-radius:20px;pointer-events:none;box-shadow:0 0 0 3px rgba(212,175,55,.95),0 12px 40px rgba(212,175,55,.45);background:rgba(255,255,255,.04)}'+
   '.seat-spot-tip{position:fixed;background:#ffffff;color:#0f2744;border-radius:16px;padding:12px 14px;font:800 14.5px/1.6 "Tajawal","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;box-shadow:0 12px 30px rgba(0,0,0,.35);pointer-events:none}'+
   '.seat-spot-tip:after{content:"";position:absolute;left:50%;margin-left:-8px;width:0;height:0;border:8px solid transparent}'+
   '.seat-spot-tip.above:after{bottom:-16px;border-top-color:#ffffff}'+
   '.seat-spot-tip.below:after{top:-16px;border-bottom-color:#ffffff}';
  (document.head||document.documentElement).appendChild(st);
}
function start(){ css2(); boot2(); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
else start();

})();
