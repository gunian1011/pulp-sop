/* search_link.js - 全站搜索 + 关联推荐（本地检索，离线可用） */
(function(){
"use strict";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function ls(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function hl(t,q){var s=esc(t);if(!q)return s;try{return s.replace(new RegExp("("+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),'<mark style="background:#fde68a">$1</mark>');}catch(e){return s;}}
function snip(t,q){t=String(t||"");var i=t.toLowerCase().indexOf(q.toLowerCase());if(i<0)return t.slice(0,90);return (i>30?"…":"")+t.slice(Math.max(0,i-30),i+70)+"…";}
function sheets(){try{return (window.DB&&DB.sheets)||ls("sop_sheets",[])||[];}catch(e){return[];}}
function mems(){var m=ls("sop_memories",[]);return Array.isArray(m)?m:[];}
function cases(){var d=ls("sop_paper_pro_v1",{});return (d&&d.cases)||[];}

function search(q){
  q=String(q||"").trim();if(!q)return[];
  var ql=q.toLowerCase(),groups=[];
  function hit(t){return String(t||"").toLowerCase().indexOf(ql)>=0;}
  var g1=[];
  sheets().forEach(function(s){
    var txt=[s.name,s.category,s.date,JSON.stringify(s.params||{}),JSON.stringify(s.extraSections||[])].join(" ");
    if(hit(txt))g1.push({title:s.name||"工艺单",date:s.date||"",body:snip(txt,q),act:"sheet",id:s.id});
    (s.productionRecords||[]).forEach(function(r){
      var rt=[r.date,r.shift,r.team,r.note,JSON.stringify(r.values||{})].join(" ");
      if(hit(rt))g1.push({title:(s.name||"")+" · 生产记录",date:r.date||"",body:snip(rt,q),act:"sheet",id:s.id});
    });
  });
  if(g1.length)groups.push({name:"📋 工艺单/生产记录",items:g1.slice(0,20)});
  var g2=mems().filter(function(m){return hit([m.title,m.content,m.category].join(" "));})
    .map(function(m){return{title:m.title||"记忆",date:String(m.createdAt||m.date||"").slice(0,10),body:snip(m.content,q),act:"mem"};});
  if(g2.length)groups.push({name:"🧠 记忆本/读书笔记",items:g2.slice(0,20)});
  var g3=cases().filter(function(c){return hit([c.title,c.symptom,c.cause,c.fix].join(" "));})
    .map(function(c){return{title:c.title||"案例",date:c.date||"",body:snip([c.symptom,c.cause].join(" "),q),act:"case"};});
  if(g3.length)groups.push({name:"🩺 纸病案例",items:g3.slice(0,20)});
  return groups;
}

var modal=null;
function openSearch(){
  if(!modal){
    modal=document.createElement("div");
    modal.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:40px 12px";
    modal.innerHTML='<div style="background:#fff;border-radius:12px;width:100%;max-width:640px;max-height:85vh;overflow:auto;padding:14px">'
      +'<div style="display:flex;gap:8px"><input id="gsQ" placeholder="搜工艺单/生产记录/记忆本/纸病案例…" style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px">'
      +'<button id="gsX" style="padding:0 14px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc">✕</button></div>'
      +'<div id="gsR" style="margin-top:10px;font-size:13px;color:#64748b">输入关键词开始搜索（本地检索，离线可用）</div></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click",function(e){if(e.target===modal)modal.style.display="none";});
    modal.querySelector("#gsX").onclick=function(){modal.style.display="none";};
    var t=null;
    modal.querySelector("#gsQ").addEventListener("input",function(e){
      clearTimeout(t);var q=e.target.value;
      t=setTimeout(function(){render(q);},180);
    });
  }
  modal.style.display="flex";
  var inp=modal.querySelector("#gsQ");inp.focus();inp.select();
}
function render(q){
  var box=modal.querySelector("#gsR");
  if(!String(q||"").trim()){box.innerHTML="输入关键词开始搜索";return;}
  var groups=search(q);
  if(!groups.length){box.innerHTML="没搜到「"+esc(q)+"」";return;}
  box.innerHTML=groups.map(function(g){
    return '<div style="font-weight:700;color:#0f172a;margin:10px 0 4px">'+g.name+"（"+g.items.length+"）</div>"
      +g.items.map(function(it,i){
        return '<div data-act="'+it.act+'" data-id="'+esc(it.id||"")+'" style="padding:8px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:6px;cursor:pointer">'
          +'<div style="font-weight:600;color:#1e293b">'+hl(it.title,q)+' <span style="color:#94a3b8;font-weight:400">'+esc(it.date)+'</span></div>'
          +'<div style="color:#475569;margin-top:2px">'+hl(it.body,q)+'</div></div>';
      }).join("");
  }).join("");
  box.querySelectorAll("[data-act]").forEach(function(el){
    el.onclick=function(){
      modal.style.display="none";
      var act=el.getAttribute("data-act"),id=el.getAttribute("data-id");
      if(act==="sheet"&&window.openSheet)openSheet(id);
      else if(act==="mem"&&window.openMem)openMem();
      else if(act==="case"&&window.openPaperPro)openPaperPro();
    };
  });
}
window.openGlobalSearch=openSearch;

/* 关联推荐：工艺单页底部折叠区 */
function related(sheet){
  if(!sheet)return[];
  var keys=[sheet.category,sheet.name].join(" ").split(/[\s/·]+/).filter(function(k){return k&&k.length>=2;});
  var out=[];
  cases().forEach(function(c){
    var txt=[c.title,c.symptom].join(" ");
    if(keys.some(function(k){return txt.indexOf(k)>=0;}))out.push({tag:"🩺 案例",title:c.title});
  });
  mems().forEach(function(m){
    var txt=[m.title,m.content].join(" ");
    if(keys.some(function(k){return txt.indexOf(k)>=0;}))out.push({tag:"🧠 经验",title:m.title||String(m.content||"").slice(0,30)});
  });
  return out.slice(0,8);
}
window.relatedForSheet=related;
function injectRelated(){
  var host=document.querySelector(".ws")||document.body;
  var old=document.getElementById("relBox");if(old)old.remove();
  var s=null;try{s=(window.DB&&DB.sheets||[]).find(function(x){return x.id===(window.curSheetId||window.curId);});}catch(e){}
  if(!s)return;
  var items=related(s);if(!items.length)return;
  var box=document.createElement("details");
  box.id="relBox";box.style.cssText="margin:10px;padding:10px;border:1px solid #e2e8f0;border-radius:10px;background:#fffbeb;font-size:13px";
  box.innerHTML="<summary style='cursor:pointer;font-weight:700'>🔗 相关案例与经验（"+items.length+"）</summary>"
    +items.map(function(i){return '<div style="padding:4px 0">'+i.tag+" "+esc(i.title)+"</div>";}).join("");
  host.appendChild(box);
}
setInterval(injectRelated,4000);
})();

/* 微信收件箱自动归档：打开台账时拉取 pending 链接，抓正文→存造纸学习→标记 done */
(function(){
"use strict";
var BASE="https://cyoqxlxfpzgxqzgihbhk.supabase.co";
var ANON=""; /* 台账云同步里填的 anon key 复用 */
function anonKey(){
  try{var c=JSON.parse(localStorage.getItem("sop_ai_cfg_v2")||"{}");return (c.channels&&c.channels.supabaseKey)||"";}catch(e){return "";}
}
function toast2(m){if(window.toast)toast(m);}
async function processInbox(){
  var key=anonKey(); if(!key)return;
  var rows;
  try{
    var r=await fetch(BASE+"/rest/v1/wechat_inbox?status=eq.pending&order=created_at.asc&limit=10",
      {headers:{apikey:key,Authorization:"Bearer "+key}});
    if(!r.ok)return; rows=await r.json();
  }catch(e){return;}
  if(!Array.isArray(rows)||!rows.length)return;
  toast2("📥 微信收件箱 "+rows.length+" 篇，自动归档中…");
  for(var i=0;i<rows.length;i++){
    var row=rows[i], ok=false;
    try{
      var art=await fetchArticleByUrl(row.url);
      var kb=[];try{kb=JSON.parse(localStorage.getItem("sop_kb_data")||"[]");}catch(e){}
      kb.unshift({id:"kb"+Date.now(),title:art.title||row.url,cat:(window.guessKbCat?guessKbCat(art.title,art.content):"其他"),
        url:row.url,content:(window.autoFormatText?autoFormatText(String(art.content).slice(0,18000)):art.content),
        date:new Date().toISOString().slice(0,10),src:"微信收件箱"});
      localStorage.setItem("sop_kb_data",JSON.stringify(kb));
      if(window.autoP)autoP();
      ok=true;
    }catch(e){}
    try{
      await fetch(BASE+"/rest/v1/wechat_inbox?id=eq."+row.id,{method:"PATCH",
        headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
        body:JSON.stringify({status:ok?"done":"failed"})});
    }catch(e){}
    toast2(ok?"✅ 已归档到造纸学习":"❌ 一篇抓取失败，已标记可重试");
  }
}
window.processWechatInbox=processInbox;
setTimeout(processInbox,3000);
})();
