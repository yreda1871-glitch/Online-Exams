/* تهنئة الإنجاز: صورة احتفال كحالة + رسالة نصية عادية في جروب فرقة أولى عربي */
(function(){
  const SB_URL="https://bouihbsnuuxqeityyrgl.supabase.co";
  const SB_KEY="sb_publishable_Ug3xBkJESfI973ZpOeXLFA_wjPoExD-";
  const GROUP_ID="c942f1ea-44bb-4ef7-92f8-0a7e62918718";
  function client(){
    if(window.__achDb) return window.__achDb;
    if(!window.supabase||!window.supabase.createClient) return null;
    window.__achDb=window.supabase.createClient(SB_URL,SB_KEY);
    return window.__achDb;
  }
  function wrapText(g,text,x,y,maxW,lh){
    const words=String(text||"").split(" "); let line="",yy=y;
    words.forEach(w=>{
      const t=line?line+" "+w:w;
      if(g.measureText(t).width>maxW){ g.fillText(line,x,yy); line=w; yy+=lh; } else line=t;
    });
    if(line) g.fillText(line,x,yy);
  }
  async function card(name,text){
    const c=document.createElement("canvas"); c.width=1080; c.height=1080;
    const g=c.getContext("2d");
    const grad=g.createLinearGradient(0,0,1080,1080);
    grad.addColorStop(0,"#1E5BC6"); grad.addColorStop(1,"#0A2347");
    g.fillStyle=grad; g.fillRect(0,0,1080,1080);
    for(let i=0;i<120;i++){
      g.fillStyle=["#FFD166","#25D366","#ffffff","#F59E0B"][i%4];
      g.globalAlpha=0.5+Math.random()*0.5;
      g.beginPath(); g.arc(Math.random()*1080,Math.random()*1080,3+Math.random()*7,0,7); g.fill();
    }
    g.globalAlpha=1;
    g.fillStyle="rgba(255,255,255,.10)"; g.beginPath(); g.arc(540,470,300,0,7); g.fill();
    g.textAlign="center"; g.direction="rtl";
    g.font="bold 150px Cairo, Tahoma, sans-serif"; g.fillText("🏆",540,320);
    g.fillStyle="#FFD166"; g.font="bold 82px Cairo, Tahoma, sans-serif"; g.fillText("مبروك!",540,510);
    g.fillStyle="#FFFFFF"; g.font="bold 64px Cairo, Tahoma, sans-serif"; g.fillText(name||"",540,630);
    g.font="44px Cairo, Tahoma, sans-serif"; g.fillStyle="#DCE9FF";
    wrapText(g,text,540,720,900,56);
    g.font="34px Cairo, Tahoma, sans-serif"; g.fillStyle="#9fb6d6";
    g.fillText("منصة الامتحانات",540,980);
    return await new Promise(r=>c.toBlob(r,"image/png"));
  }
  window.postExamAchievement=async function(o){
    o=o||{};
    const db=client(); if(!db) return {status:"no client"};
    const key=o.dedupeKey?("ach_done_"+o.dedupeKey):null;
    if(key){ try{ if(localStorage.getItem(key)) return {status:"already"}; }catch(e){} }
    const text=String(o.text||"").trim();
    if(!text) return {status:"empty"};
    const name=o.name||"طالب";
    let url=null;
    try{
      const blob=await card(name,text);
      const path="achievements/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".png";
      const up=await db.storage.from("chat").upload(path,blob,{contentType:"image/png"});
      if(!up.error) url=db.storage.from("chat").getPublicUrl(path).data.publicUrl;
    }catch(e){}
    const exp=new Date(Date.now()+24*3600*1000).toISOString();
    let statusId=null, messageId=null;
    try{
      const st=await db.from("chat_statuses").insert({student_code:o.code||null,full_name:name,avatar_url:o.avatar||null,
        text:text,image_url:url,kind:"achievement",expires_at:exp}).select("id").single();
      if(st&&st.data) statusId=st.data.id;
    }catch(e){}
    try{
      const ms=await db.from("chat_room_messages").insert({room_id:GROUP_ID,sender_code:o.code||null,sender_name:name,
        sender_avatar:o.avatar||null,body:"الحمد لله، "+text+" 🎉🏆",kind:"text"}).select("id").single();
      if(ms&&ms.data) messageId=ms.data.id;
    }catch(e){}
    if(key){ try{ localStorage.setItem(key,"1"); }catch(e){} }
    return {status:"ok",image:url,status_id:statusId,message_id:messageId,dedupe_key:key};
  };
})();
