/* ===== سطر «رقم المقعد + المكان» على كارت الطالب جوه المنصة ===== */
(function(){
'use strict';
var PLACES=[[15001,15070,'ق 116 الدور الأول'],[15071,15140,'ق 118 الدور الأول'],[15141,15159,'مدرج الدور الأول يمين'],[15191,15211,'مدرج الدور الأول يمين'],[15212,15257,'مدرج الدور الأول وسط'],[15271,15277,'مدرج الدور الأول وسط']];

function placeFor(seat){
  var n=parseInt(seat,10);
  if(!n) return '';
  for(var i=0;i<PLACES.length;i++){ if(n>=PLACES[i][0]&&n<=PLACES[i][1]) return PLACES[i][2]; }
  return '';
}
function nrm(s){
  s=String(s||'');
  s=s.replace(/[\u064B-\u0652\u0670\u0640]/g,'');
  s=s.replace(/[\u0623\u0625\u0622]/g,'\u0627');
  s=s.replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
  s=s.replace(/[\u0624\u0621]/g,'');
  s=s.replace(/\s*\(\s*ق\s*م\s*\)\s*$/,'');
  return s.replace(/\s+/g,' ').trim();
}
function findSeat(name){
  var q=nrm(name);
  if(!q||q.length<6) return null;
  var rows=window.__SEAT_ROWS||[];
  if(!rows.length) return null;
  var exact=[],part=[];
  for(var i=0;i<rows.length;i++){
    var nm=nrm(rows[i][0]);
    if(nm===q){ exact.push(rows[i]); continue; }
    if(nm.indexOf(q)===0||nm.indexOf(' '+q)>-1){ part.push(rows[i]); if(part.length>2) break; }
  }
  if(exact.length===1) return exact[0];
  if(!exact.length && part.length===1) return part[0];
  return null;
}
function css(){
  if(document.getElementById('stuSeatCss')) return;
  var st=document.createElement('style');
  st.id='stuSeatCss';
  st.textContent='.stu-seat-line{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:8px 0 2px;font:800 13px Cairo,Tahoma,Arial,sans-serif;color:#64748b;direction:rtl}'+
    '.stu-seat-line[hidden]{display:none}'+
    '.stu-seat-line b{font-weight:900;color:#0f2744}'+
    '.stu-seat-line .ss-place b{color:#0f8a5f}';
  document.head.appendChild(st);
}
function run(){
  var nameEl=document.getElementById('profileName');
  if(!nameEl) return;
  var card=nameEl.closest('.profile-card-modern');
  if(!card) return;
  var codeRow=card.querySelector('.profile-code-row');
  if(!codeRow) return;
  css();
  var line=card.querySelector('.stu-seat-line');
  if(!line){
    line=document.createElement('div');
    line.className='stu-seat-line';
    line.hidden=true;
    codeRow.parentNode.insertBefore(line, codeRow.nextSibling);
  }
  var rec=findSeat(nameEl.textContent||'');
  if(!rec){ line.hidden=true; return; }
  var seat=String(rec[2]||''), place=placeFor(seat);
  if(!place){ line.hidden=true; return; }
  line.innerHTML='<span class="ss-seat">رقم المقعد <b>'+seat+'</b></span><span class="ss-place">المكان: <b>'+place+'</b></span>';
  line.hidden=false;
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run);
run();
setInterval(run,1500);
})();
