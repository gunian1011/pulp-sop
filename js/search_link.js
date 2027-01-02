/* search_link.js - 目录搜索框全站检索（工艺单在全局 all 数组）+ 微信收件箱自动归档 */
(function(){
"use strict";
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function ls(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function hl(t,q){var s=esc(t);if(!q)return s;try{return s.replace(new RegExp("("+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),'<mark style="background:#fde68a">$1</mark>');}catch(e){return s;}}
function snip(t,q){t=String(t||"").replace(/\s+/g," ");var i=t.toLowerCase().indexOf(q.toLowerCase());if(i<0)return t.slice(0,90);return (i>30?"…":"")+t.slice(Math.max(0,i-30),i+70)+"…";}
function sheets(){try{return (typeof all!=="undefined"&&Array.isArray(all))?all:[];}catch(e){return[];}}
function extraResults(q){
  var ql=q.toLowerCase(),out=[];
  function hit(t){return String(t||"").toLowerCase().indexOf(ql)>=0;}
  sheets().forEach(function(s){
    (s.productionRecords||[]).forEach(function(r){
      var rt=JSON.stringify(r);
      if(hit(rt))out.push({g:"🏭 生产记录",title:(s.title||"工艺单")+" · "+(r.date||"")+" "+(r.shift||r.team||""),date:r.date||"",body:snip(rt.replace(/[{}"\[\]]/g," "),q),act:"sheet",id:s.id});
    });
  });
  var mems=ls("sop_memories",[]); if(!Array.isArray(mems))mems=[];
  mems.forEach(function(m){var t=[m.title,m.content,m.category,m.text].join(" ");
    if(hit(t))out.push({g:"🧠 记忆本",title:m.title||"记忆",date:String(m.createdAt||m.date||"").slice(0,10),body:snip(m.content||m.text,q),act:"mem"});});
  var kb=ls("sop_kb_data",[]); if(!Array.isArray(kb))kb=[];
  kb.forEach(function(a){var t=[a.title,a.cat,a.content].join(" ");
    if(hit(t))out.push({g:"📚 造纸学习",title:a.title||"文章",date:a.date||"",body:snip(a.content,q),act:"kb"});});
  return out.slice(0,30);
}
function renderExtra(){
  var inp=document.getElementById("qSearch"),list=document.getElementById("sList");
  if(!inp||!list)return;
  var old=document.getElementById("gsExtra"); if(old)old.remove();
  var q=inp.value.trim(); if(!q)return;
  var items=extraResults(q); if(!items.length)return;
  var div=document.createElement("div"); div.id="gsExtra";
  div.style.cssText="border-top:1px dashed #cbd5e1;margin-top:6px;padding-top:6px";
  var lastG="";
  div.innerHTML=items.map(function(it){
    var head=it.g!==lastG?'<div style="font-size:11px;color:#64748b;font-weight:700;margin:6px 2px 3px">'+esc(it.g)+"</div>":"";
    lastG=it.g;
    return head+'<div class="sit" data-act="'+it.act+'" data-id="'+esc(it.id||"")+'"><div class="sit-t"><span>'+hl(it.title,q)+'</span><span class="sit-c">'+esc(it.date)+'</span></div><div class="sit-m"><span>'+hl(it.body,q)+"</span></div></div>";
  }).join("");
  div.querySelectorAll(".sit").forEach(function(el){el.onclick=function(){
    var act=el.getAttribute("data-act"),id=el.getAttribute("data-id");
    if(act==="sheet"&&window.openSheet)openSheet(id);
    else if(act==="mem"&&window.openMem)openMem();
    else if(act==="kb"&&window.openKB)openKB();
  };});
  list.parentNode.insertBefore(div,list.nextSibling);
}
function hook(){var inp=document.getElementById("qSearch");if(!inp){setTimeout(hook,500);return;}
  inp.addEventListener("input",function(){setTimeout(renderExtra,30);});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hook);else hook();
var BASE="https://cyoqxlxfpzgxqzgihbhk.supabase.co";
function anonKey(){try{var c=JSON.parse(localStorage.getItem("sop_ai_cfg_v2")||"{}");return (c.channels&&c.channels.supabaseKey)||"";}catch(e){return "";}}
async function processInbox(){
  var key=anonKey(); if(!key){if(window.toast&&!localStorage.getItem("sop_wx_hint")){toast("📥 微信收件箱：请在 AI配置①中转通道填 Supabase anon key 才能拉取");localStorage.setItem("sop_wx_hint","1");}return;}
  var rows;
  try{var r=await fetch(BASE+"/rest/v1/wechat_inbox?status=eq.pending&order=created_at.asc&limit=10",{headers:{apikey:key,Authorization:"Bearer "+key}});
    if(!r.ok){if(window.toast)toast("❌ 微信收件箱拉取失败 HTTP "+r.status+"，检查 anon key");return;} rows=await r.json();}catch(e){return;}
  if(!Array.isArray(rows)||!rows.length)return;
  if(window.toast)toast("📥 微信收件箱 "+rows.length+" 篇，自动归档中…");
  for(var i=0;i<rows.length;i++){
    var row=rows[i],ok=false;
    try{var art=await fetchArticleByUrl(row.url);
      var kb=ls("sop_kb_data",[]); if(!Array.isArray(kb))kb=[];
      kb.unshift({id:"kb"+Date.now(),title:art.title||row.url,cat:(window.guessKbCat?guessKbCat(art.title,art.content):"其他"),url:row.url,content:(window.autoFormatText?autoFormatText(String(art.content).slice(0,18000)):art.content),date:new Date().toISOString().slice(0,10),src:"微信收件箱"});
      localStorage.setItem("sop_kb_data",JSON.stringify(kb));
      if(window.autoP)autoP(); ok=true;}catch(e){}
    try{await fetch(BASE+"/rest/v1/wechat_inbox?id=eq."+row.id,{method:"PATCH",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({status:ok?"done":"failed"})});}catch(e){}
    if(window.toast)toast(ok?"✅ 已归档到造纸学习":"❌ 一篇抓取失败，已标记可重试");
  }
}
window.processWechatInbox=processInbox;
setTimeout(processInbox,3000);
document.addEventListener("click",async function once(){document.removeEventListener("click",once);
 try{var t=await navigator.clipboard.readText();var m=t&&t.match(/https?:\/\/mp\.weixin\.qq\.com\/[^\s]+/);
 if(m&&localStorage.getItem("sop_clip_seen")!==m[0]){localStorage.setItem("sop_clip_seen",m[0]);
  if(confirm("📋 检测到剪贴板有微信文章链接，归档到造纸学习？")){
   var art=await fetchArticleByUrl(m[0]);var kb=ls("sop_kb_data",[]);if(!Array.isArray(kb))kb=[];
   kb.unshift({id:"kb"+Date.now(),title:art.title||m[0],cat:"其他",url:m[0],content:String(art.content).slice(0,18000),date:new Date().toISOString().slice(0,10),src:"剪贴板"});
   localStorage.setItem("sop_kb_data",JSON.stringify(kb));if(window.toast)toast("✅ 已归档到造纸学习");}}}catch(e){}});

})();
