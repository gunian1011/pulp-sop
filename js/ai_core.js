// --- START OF FILE ai_core.js ---
/* ai_core.js - V17.43 全局 AI 同步桥(AES)、插件兼容、图片/数据清洗与调用引擎 */

/* ============ 全站唯一模型源（保留用于兼容旧引用；核心清单已统一至 ai_router.js） ============ */
const AI_MODEL_GROUPS=[
  {label:"--- 🤖 ChatGPT / OpenAI 官方（付费）---",prov:"chatgpt",url:"",items:[
    {id:"gpt-3.5-turbo",name:"gpt-3.5-turbo (经典3.5·仅文本·便宜) · 付费"},
    {id:"gpt-4o",name:"gpt-4o (经典主力·识图稳快) · 付费"},
    {id:"gpt-4o-mini",name:"gpt-4o-mini (超快低价·支持识图) · 付费"},
    {id:"chatgpt-4o-latest",name:"chatgpt-4o-latest (ChatGPT 同款·支持识图) · 付费"},
    {id:"gpt-4.1",name:"gpt-4.1 (高精度·支持识图) · 付费"},
    {id:"gpt-4.1-nano",name:"gpt-4.1-nano (极速低价·支持识图) · 付费"},
    {id:"o4-mini",name:"o4-mini (推理·支持识图) · 付费"},
    {id:"gpt-4.1-mini",name:"gpt-4.1-mini (轻量高性价比) · 付费"},
    {id:"gpt-5-mini",name:"gpt-5-mini (GPT-5 轻量) · 付费"},
    {id:"gpt-5.2",name:"gpt-5.2 (GPT-5.2 深度) · 付费"},
    {id:"gpt-6-luna",name:"gpt-6-luna (GPT-6 轻量) · 付费"},
    {id:"gpt-6.1-terra",name:"gpt-6.1-terra (GPT-6 视觉识图·推荐) · 付费"},
    {id:"gpt-6.2-sol",name:"gpt-6.2-sol (GPT-6.2 均衡主力) · 付费"},
    {id:"gpt-6.2-astra",name:"gpt-6.2-astra (GPT-6.2 旗舰深度) · 付费"}
  ]},
  {label:"--- ✨ Google Gemini 官方（免费）---",prov:"gemini",url:"",items:[
    {id:"gemini-3.8-flash",name:"gemini-3.8-flash (推荐·识图稳快) · 免费"},
    {id:"gemini-4-hydrogen",name:"gemini-4-hydrogen (Gemini4·备用档) · 免费"},
    {id:"gemini-2.5-flash",name:"gemini-2.5-flash (稳定经典版) · 免费"},
    {id:"gemini-3-flash-preview",name:"gemini-3-flash-preview (备用) · 免费"},
    {id:"gemini-3.5-flash-lite",name:"gemini-3.5-flash-lite (轻量备用) · 免费"}
  ]},
  {label:"--- 🇨🇳 DeepSeek（qnaigc 网关 · 按量计费）---",prov:"openai",url:"https://api.qnaigc.com/v1",items:[
    {id:"deepseek-flash",name:"deepseek-flash (V4.1 Flash·支持识图) · 付费"},
    {id:"deepseek-v4-pro",name:"deepseek-v4-pro (V4 Pro·深度推理/仅文本) · 付费"}
  ]},
  {label:"--- 🇨🇳 智谱 GLM 官方（部分免费）---",prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4",items:[
    {id:"glm-5.4",name:"glm-5.4 (智谱旗舰·支持识图) · 付费"},
    {id:"glm-5.3-flash",name:"glm-5.3-flash (多模态·高速高性价比) · 付费"},
    {id:"glm-5v-turbo",name:"glm-5v-turbo (视觉专精) · 付费"},
    {id:"glm-4.7",name:"glm-4.7 (智谱主力·文本) · 付费"},
    {id:"glm-4.7-flash",name:"glm-4.7-flash (轻量高速) · 免费"},
    {id:"glm-4-flash",name:"glm-4-flash (经典免费文本) · 免费"},
    {id:"glm-4v-plus",name:"glm-4v-plus (兼容旧版视觉) · 付费"},
    {id:"glm-4v-flash",name:"glm-4v-flash (免费视觉·识图) · 免费"},
    {id:"glm-4.6v-flash",name:"glm-4.6v-flash (免费多模态) · 免费"}
  ]},
  {label:"--- 🇨🇳 阿里百炼 / 通义千问（按量计费）---",prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1",items:[
    {id:"qwen4-max",name:"qwen4-max (Qwen4旗舰·支持识图) · 按量计费"},
    {id:"qwen3.7-plus",name:"qwen3.7-plus (均衡主力·支持识图) · 按量计费"},
    {id:"qwen3.8-flash",name:"qwen3.8-flash (极速轻量) · 按量计费"},
    {id:"qwen-vl-max",name:"qwen-vl-max (兼容视觉) · 按量计费"},
    {id:"qwen-turbo",name:"qwen-turbo (极速文本) · 免费额度"},
    {id:"qwen2.5-vl-72b-instruct",name:"qwen2.5-vl-72b (视觉识图) · 免费额度"}
  ]},
  {label:"--- 🇨🇳 Kimi / 硅基流动（按量计费）---",prov:"openai",url:"https://api.moonshot.cn/v1",items:[
    {id:"kimi-k3.1-pro",name:"kimi-k3.1-pro (Kimi旗舰·支持识图) · 按量计费"},
    {id:"kimi-k3",name:"kimi-k3 (K3多模态·支持识图) · 按量计费"},
    {id:"Qwen/Qwen2.5-VL-72B-Instruct",name:"硅基流动: Qwen2.5-VL-72B (视觉) · 按量计费"},
    {id:"deepseek-ai/DeepSeek-V3",name:"硅基流动: DeepSeek-V3 (文本) · 按量计费"},
    {id:"Qwen/Qwen2.5-7B-Instruct",name:"硅基流动: Qwen2.5-7B (文本) · 免费"},
    {id:"THUDM/GLM-4-9B-0414",name:"硅基流动: GLM-4-9B (文本) · 免费"},
    {id:"deepseek-ai/DeepSeek-R1-Distill-Qwen-7B",name:"硅基流动: DeepSeek-R1-7B (推理文本) · 免费"}
  ]}
];

/* ============ AI Key 与多通道路由云端加密同步 ============ */
const u8ToB64=u=>{let s="";for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);};
const b64ToU8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function getAiSyncOpt(){return {enabled:localStorage.getItem("sop_ai_sync_on")!=="0",pin:localStorage.getItem("sop_ai_sync_pin")||""};}
async function derivePinKey(pin,salt){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(String(pin)),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:50000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encAiCfg(cfgObj,pin){
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const k=await derivePinKey(pin,salt), pt=new TextEncoder().encode(JSON.stringify(cfgObj));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,pt));
  return {v:2,s:u8ToB64(salt),iv:u8ToB64(iv),ct:u8ToB64(ct)};
}
async function decAiCfg(encObj,pin){
  const k=await derivePinKey(pin,b64ToU8(encObj.s));
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64ToU8(encObj.iv)},k,b64ToU8(encObj.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function refreshAiCfgEncCache(){
  const {enabled,pin}=getAiSyncOpt();
  if(!enabled||!pin||!window.crypto?.subtle) return;
  try{
    const legacy=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
    const router=window.AIRouter?AIRouter.exportSyncData():null;
    const payload=router?{v:2,router,legacy}:legacy;
    localStorage.setItem("sop_gai_cfg_enc",JSON.stringify(await encAiCfg(payload,pin)));
  }catch(e){}
}
function mergeAiCfg(rem){
  if(!rem||typeof rem!=="object") return;
  if(rem.router&&window.AIRouter){
    AIRouter.importSyncData(rem.router);
  }
  const leg=rem.legacy||rem;
  if(leg&&typeof leg==="object"&&(leg.prov||leg.mod||leg.key||leg.keys)){
    const loc=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
    const next={
      prov:leg.prov||loc.prov||"gemini", mod:leg.mod||loc.mod||"gemini-3.8-flash",
      url:leg.url||loc.url||"", key:leg.key||loc.key||"",
      aiProxy:leg.aiProxy!==undefined?leg.aiProxy:(loc.aiProxy||""),
      aiProxyZhipu:leg.aiProxyZhipu!==undefined?leg.aiProxyZhipu:(loc.aiProxyZhipu||""),
      aiProxyOff:leg.aiProxyOff!==undefined?!!leg.aiProxyOff:!!loc.aiProxyOff,
      keys:{...(loc.keys||{}),...(leg.keys||{})}
    };
    localStorage.setItem("sop_gai_cfg",JSON.stringify(next));
    if(!rem.router&&window.AIRouter) AIRouter.applyLegacyCfg(next);
  }
  refreshAiCfgEncCache(); refreshAiBadges();
  if(cView==="chat"&&typeof renderChatView==="function") renderChatView();
}

function renderClAiSyncBox(){
  const mdb=$("clM")?.querySelector(".mdb"); if(!mdb) return;
  let box=$("clAiSyncBox");
  if(!box){
    box=document.createElement("div"); box.id="clAiSyncBox"; box.className="cbx"; box.style.cssText="border-color:#8b5cf6;background:#f5f3ff";
    box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
      <strong style="color:#5b21b6">🔑 AI 配置中心（中转地址、各平台 Key、页面模型）云同步</strong>
      <span id="clAiEncBadge" class="rt">未设口令</span>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin-bottom:7px;cursor:pointer">
      <input type="checkbox" id="clAiSyncChk" /> 随云同步打包 AI 中转通道、各平台 Key 与角色模型
    </label>
    <div class="fg"><div class="fgr full"><label>可选加密口令（使用 Supabase 建议填；私有 Gist 可留空）</label><input type="text" autocomplete="off" data-lpignore="true" style="-webkit-text-security:disc" id="clAiPin" placeholder="留空不加密；填写后云端仅存密文" /></div></div>
    <div style="display:flex;gap:7px;margin-top:7px;align-items:center;flex-wrap:wrap">
      <button class="btn pu" onclick="svAiSyncOpt()">💾 保存 AI 同步设置</button>
    </div>`;
    const bakCard=$("clBakList")?.closest(".cbx");
    if(bakCard) mdb.insertBefore(box,bakCard); else mdb.appendChild(box);
  }
  const opt=getAiSyncOpt();
  $("clAiSyncChk").checked=opt.enabled; $("clAiPin").value=opt.pin;
  $("clAiEncBadge").textContent=!opt.enabled?"已关闭":(opt.pin?"AES加密同步":"明文同步");
}
async function svAiSyncOpt(){
  const on=!!$("clAiSyncChk")?.checked, pin=($("clAiPin")?.value||"").trim();
  if(pin&&!window.crypto?.subtle) return alert("当前非 HTTPS 环境，不支持加密，请清空口令");
  localStorage.setItem("sop_ai_sync_on",on?"1":"0");
  localStorage.setItem("sop_ai_sync_pin",pin);
  await refreshAiCfgEncCache(); renderClAiSyncBox(); autoP();
  toast(on?(pin?"✅ 已开启 AI 配置 AES加密云同步":"✅ 已开启 AI 配置云同步"):"已关闭 AI 配置云同步");
}

/* ============ 屏蔽旧版劫持插件 ============ */
const isLegacyGaiPlg=p=>String((p&&p.id)||"")==="plg_gemini_ai_pro"||/Gemini\s*全能\s*AI\s*识图/.test(String((p&&p.name)||""));
const isDupSbPlg=p=>String((p&&p.id)||"")==="supabase-sync"||/Supabase\s*云端同步/.test(String((p&&p.name)||""));
const isLegacyKbPlg=p=>/造纸学习知识库|湿部化工百科/.test(String((p&&p.name)||""));
(function protectPlugins(){
  window.runAllPlgs=function(){
    const oldBtn=$("btnGai"); if(oldBtn) oldBtn.remove();
    const on=(typeof getPlgs==="function"?getPlgs():[]).filter(p=>p.on!==false);
    if(!on.length) return;
    const bad=[];
    on.forEach(p=>{
      if(isLegacyGaiPlg(p)||isDupSbPlg(p)||isLegacyKbPlg(p)){if(typeof plgLog==="function")plgLog(p.name,"已由新版接管");return;}
      try{new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});if(typeof plgLog==="function")plgLog(p.name,null);}
      catch(e){if(typeof plgLog==="function")plgLog(p.name,e);bad.push(p.name);}
    });
    if(bad.length) toast("⚠ 插件执行出错："+bad.join("、"));
  };
  window.purgeLegacyGaiPlg=function(){svPlgs(getPlgs().filter(p=>!isLegacyGaiPlg(p)&&!isLegacyKbPlg(p)));const b=$("btnGai");if(b)b.remove();rPlgL();runAllPlgs();plgSync();toast("✅ 已清理旧版接管插件");};
  window.rPlgL=function(){
    const ls=getPlgs(), hasLeg=ls.some(p=>isLegacyGaiPlg(p)||isLegacyKbPlg(p));
    const ban=hasLeg?`<div class="mb w" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>检测到旧版识图/学习插件（已自动屏蔽防止乱版）</span><button class="btn d" onclick="purgeLegacyGaiPlg()">🧹 一键清理</button></div>`:"";
    $("plgList").innerHTML=ban+(ls.length?ls.map(p=>{
      const leg=isLegacyGaiPlg(p)||isLegacyKbPlg(p)||isDupSbPlg(p), key=p.id||p.name;
      return `<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px"><div><strong>${esc(p.name)}</strong>${leg?` <span class="bwn">已内置接管</span>`:""}<div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div style="flex-shrink:0">${leg?"":`<button class="btn" onclick="togPlg('${esc(key)}')">${p.on===false?"启用":"停用"}</button> `}<button class="btn d" onclick="delPlg('${esc(key)}')">卸载</button></div></div>`;
    }).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>");
  };
})();

/* ============ 解析、图片压缩与清洗工具 ============ */
function parseJson(t){
  const raw=strip(t||"");
  try{return JSON.parse(raw);}catch(e){}
  const repair=s=>JSON.parse(String(s).replace(/,\s*([}\]])/g,"$1").trim());
  const fi=raw.search(/[\{\[]/), li=Math.max(raw.lastIndexOf("}"),raw.lastIndexOf("]"));
  if(fi>=0&&li>fi){const sub=raw.slice(fi,li+1);try{return JSON.parse(sub);}catch(e){try{return repair(sub);}catch(e2){}}}
  const mO=raw.match(/\{[\s\S]*\}/), mA=raw.match(/\[[\s\S]*\]/);
  const cand=mO?mO[0]:(mA?mA[0]:raw);
  try{return JSON.parse(cand);}catch(e){return repair(cand);}
}

const _imgPrepCache=new Map();
function prepImgForAi(dataUrl,maxEdge=2048,quality=0.88){
  if(!dataUrl||typeof dataUrl!=="string"||!dataUrl.startsWith("data:image/")) return Promise.resolve(dataUrl);
  const ck=dataUrl.length+"|"+dataUrl.slice(0,48)+"|"+dataUrl.slice(-32);
  if(_imgPrepCache.has(ck)) return Promise.resolve(_imgPrepCache.get(ck));
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{
      const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
      if(!w||!h){res(dataUrl);return;}
      const long=Math.max(w,h), kb=(dataUrl.length*0.75)/1024;
      if(long<=maxEdge&&kb<=850){_imgPrepCache.set(ck,dataUrl);res(dataUrl);return;}
      const sc=long>maxEdge?(maxEdge/long):1, cw=Math.max(1,Math.round(w*sc)), ch=Math.max(1,Math.round(h*sc));
      const cv=document.createElement("canvas"); cv.width=cw; cv.height=ch;
      const ctx=cv.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cw,ch);
      ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high"; ctx.drawImage(img,0,0,cw,ch);
      const out=cv.toDataURL("image/jpeg",quality), fin=out.length<dataUrl.length?out:dataUrl;
      _imgPrepCache.set(ck,fin); res(fin);
    };
    img.onerror=()=>res(dataUrl); img.src=dataUrl;
  });
}
async function prepImgsForAi(list){const out=[];for(const u of (list||[]))out.push(await prepImgForAi(u));return out;}

function normPmLayers(layers){
  const LK=["ratio","dry","wtFlow","jwHead","currFreq","ph","alum","pid","rosin","blade","defoam"];
  const hasData=x=>LK.some(k=>String((x&&x[k])||"").trim());
  const arr=(layers||[]).filter(x=>x&&String(x.layer||"").trim()).map(x=>({...x}));
  if(arr.length<2) return arr;
  const idxOf=nm=>arr.findIndex(x=>{const l=String(x.layer||"").replace(/\s/g,"");return l===nm||l===nm+"层";});
  const fi=idxOf("面"), ci=idxOf("衬");
  if(fi<0||ci<0||fi===ci) return arr;
  const face=arr[fi], liner=arr[ci];
  const filled=arr.filter(hasData).length;
  const isTriple=(filled<=3)||!hasData(face)||!hasData(liner);
  if(!isTriple) return arr;
  const merged={...face,...liner,layer:"衬"};
  LK.forEach(k=>{ merged[k]=String(liner[k]||"").trim()?liner[k]:(face[k]||""); });
  const res=arr.slice();
  res.splice(fi,1,merged);
  res.splice(ci,1);
  return res;
}

function normExtraSections(arr){
  return (Array.isArray(arr)?arr:[]).map(x=>({title:cleanTxt(x&&x.title),headers:(Array.isArray(x&&x.headers)?x.headers:[]).map(cleanTxt),rows:(Array.isArray(x&&x.rows)?x.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(cleanTxt)).filter(r=>r.some(Boolean)),lines:cleanList(x&&x.lines)})).filter(x=>x.title||x.rows.length||x.lines.length);
}
function normRec(raw,tm,extra){
  const r=raw||{},cs=v=>cleanTxt(v);
  const rawDate=cs(r.dateRaw), pd=normDateStrict(rawDate)||normDateStrict(r.date), tdNow=todayStr(), date=pd||tdNow;
  const dateGuessed=(pd&&(rawDate||pd!==tdNow))?"":1;
  const shift=normShift(r.shift||(String(r.label||"").match(/(早|中|夜|白|晚)班?/)||[])[0]);
  const p=r.pmSummary||{}, g=r.pulpLog||{}, l=r.labResults||{};
  const pmSummary={speed:cs(p.speed),coat:cs(p.coat),calender:cs(p.calender),press:cs(p.press),rod:cs(p.rod),plyConc:cs(p.plyConc),moisture:cs(p.moisture),basisWt:cs(p.basisWt),thickness:cs(p.thickness),dryers:cs(p.dryers),additives:cs(p.additives),note:cs(p.note)};
  if(pmSummary.thickness&&/m\/min/i.test(pmSummary.thickness)&&!pmSummary.speed){pmSummary.speed=pmSummary.thickness;pmSummary.thickness="";}
  const pmLayers=(Array.isArray(r.pmLayers)?r.pmLayers:[]).filter(x=>x&&!/^(损纸|面浆|底浆|化针|化阔|机针|机阔)/.test(String(x.layer||"").trim())).map(x=>({layer:cs(x.layer),ratio:cs(x.ratio),dry:cs(x.dry),wtFlow:cs(x.wtFlow),jwHead:cs(x.jwHead),currFreq:cs(x.currFreq),ph:cs(x.ph),alum:cs(x.alum),pid:cs(x.pid),rosin:cs(x.rosin),blade:cs(x.blade),defoam:cs(x.defoam)}));
  const pulpLog={ratioTimeline:cleanList(g.ratioTimeline),refining:(Array.isArray(g.refining)?g.refining:[]).map(x=>({line:cs(x.line),pulp:cs(x.pulp),power:cs(x.power),energy:cs(x.energy),flow:cs(x.flow),csfStd:cs(x.csfStd)}))};
  const insight=cs(l.shiftInsight);
  const labResults={pressure:cs(l.pressure),moisture:cs(l.moisture),foldCD:cs(l.foldCD),foldMD:cs(l.foldMD),bond:cs(l.bond),stiffCD:cs(l.stiffCD),stiffMD:cs(l.stiffMD),pickTop:cs(l.pickTop),pickBot:cs(l.pickBot),color:cs(l.color),shiftInsight:insight};
  const grade=cs(r.grade)||cs(r.categoryHint), label=cs(r.label)||`${date.slice(5)} ${shift}${grade?" ("+grade.slice(0,12)+")":""}`;
  const insightItems=insight?cleanList(insight.split(/\n|[；;]/)).filter(x=>x.length>1):[];
  const extraSections=normExtraSections(r.extraSections);
  return {categoryHint:cs(r.categoryHint),label,date,dateRaw:rawDate,dateGuessed,shift,grade,pmSummary,pmLayers:normPmLayers(pmLayers),pulpLog,labResults,extraSections,insightItems,userInput:extra||"",createdAt:tm,updatedAt:Date.now()};
}

function parseStruct(txt){
  const raw=strip(txt||"");
  let o=null; try{o=parseJson(raw);}catch(e){}
  const rows=a=>(Array.isArray(a)?a:[]).map(r=>({item:cleanTxt(r&&(r.item||r.name||r.key)),value:cleanTxt(r&&(r.value||r.val||r.内容)),note:cleanTxt(r&&(r.note||r.desc||r.说明))})).filter(r=>r.item||r.value);
  if(o&&(Array.isArray(o.sections)||Array.isArray(o.craft)||Array.isArray(o.production)||o.conclusion)){
    const types=["engine","linkage","control","risk","field","prod-cmp"];
    return {title:cleanTxt(o.title||""),conclusion:cleanTxt(o.conclusion||o.summary||""),
      sections:(Array.isArray(o.sections)?o.sections:[]).map(s=>({type:types.includes(s&&s.type)?s.type:"field",title:cleanTxt(s&&s.title)||"分析",items:cleanList(s&&s.items)})).filter(s=>s.items.length||s.title),
      craft:rows(o.craft),production:rows(o.production),raw:cleanTxt(raw)};
  }
  const lines=cleanTxt(raw).split("\n").map(x=>x.trim()).filter(Boolean);
  return {title:"",conclusion:lines[0]||"",sections:lines.length?[{type:"field",title:"AI 建议（按条排列）",items:lines}]:[],craft:[],production:[],raw:cleanTxt(raw)};
}
function aiStructHtml(st){
  if(!st)return "";
  const secs=(st.sections||[]).map(s=>`<div class="ai-sec ${esc(s.type||"field")}"><div class="ai-sec-t">${esc(s.title)}</div>${s.items&&s.items.length?`<ul class="ai-ul">${s.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`:""}</div>`).join("");
  const tbl=(rows,cls,tip)=>rows&&rows.length?`<div class="ai-sec-t" style="margin-top:8px;border-radius:6px 6px 0 0;border:1px solid #e2e8f0;border-bottom:none">${tip}</div><div class="tw" style="margin:0"><table class="ai-fld ${cls}"><thead><tr><th>项目</th><th>内容</th><th>说明</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="k">${esc(r.item||"—")}</td><td class="v">${esc(r.value||"—")}</td><td class="n">${esc(r.note||"—")}</td></tr>`).join("")}</tbody></table></div>`:"";
  return `${st.conclusion?`<div class="ai-concl">${esc(st.conclusion)}</div>`:""}${secs}${tbl(st.craft,"craft","⚙️ 工艺参数")}${tbl(st.production,"prod","🏭 生产数据")}`;
}

function addLog(boxId,msg){const b=$(boxId);if(!b)return;b.classList.remove("hidden");const t=new Date().toTimeString().slice(0,8),d=document.createElement("div");d.textContent=`[${t}] ${msg}`;b.appendChild(d);b.scrollTop=b.scrollHeight;}
function setRunProg(pct,txt){const w=$("gRunProg"),b=$("gRunBar"),t=$("gRunTxt");if(!w)return;w.classList.remove("hidden");if(pct<0){w.classList.add("waiting");b.style.width="100%";b.style.background="";}else{w.classList.remove("waiting");b.style.background="";b.style.width=Math.max(0,Math.min(100,pct))+"%";}if(t)t.textContent=txt;}

/* ============ 统一读取与独立 AI 配置入口 ============ */
function getActiveAiCfg(role){
  if(window.AIRouter) return AIRouter.legacyUiCfg(role||"ledger");
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  return {prov:c.prov||"gemini",mod:c.mod||"gemini-3.8-flash",url:c.url||"",key:c.key||"",aiProxy:c.aiProxy||""};
}

function refreshAiBadges(){
  const R=window.AIRouter;
  const gs=$("gaiCurModTxt");
  if(gs) gs.innerHTML=R?R.routeBadgeHtml("image"):`<strong>${esc(getActiveAiCfg("image").mod)}</strong>`;
  const qSel=$("gaiQuickMod");
  if(qSel&&R) qSel.value=R.roleModel("image");

  const rb=$("roleCurModTxt");
  if(rb) rb.innerHTML=R?`当前岗位分析模型：${R.routeBadgeHtml("scan")}`:`<strong>${esc(getActiveAiCfg("scan").mod)}</strong>`;

  const cb=$("chatAiModBtn");
  if(cb){
    const lc=getActiveAiCfg("ledger");
    const via=R?R.statusText("ledger"):"";
    cb.textContent=`🤖 ${lc.mod}${via?" · "+via:""}${lc.key?"":" (缺Key)"}`;
  }
}

/* 独立的 AI 配置中心入口（全站通用） */
function openAiCfg(tab){
  if(window.AIRouter&&typeof AIRouter.openCenter==="function"){
    AIRouter.openCenter(tab||"chan");
    return;
  }
  alert("js/ai_router.js 未加载，请刷新页面后重试");
}
function hideGaiErr(){const b=$("gErrBox");if(b){b.classList.add("hidden");b.innerHTML="";}}
function showGaiErr(e){
  const b=$("gErrBox");if(!b)return;
  const msg=(e&&e.message)||String(e)||"未知错误";
  b.innerHTML=`<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:9px 11px;font-size:12px;color:#7f1d1d">
    <div style="font-weight:700">❌ 请求失败：${esc(msg)}</div>
    ${e&&e.hint?`<div style="margin-top:4px;color:#9a3412">💡 排查建议：${esc(e.hint)}</div>`:""}
    ${e&&e.raw?`<details style="margin-top:5px"><summary style="cursor:pointer">查看原始返回</summary><pre style="white-space:pre-wrap;word-break:break-all;background:#fff;border:1px solid #fecaca;border-radius:4px;padding:6px;max-height:130px;overflow:auto;font-size:11px;margin-top:4px">${esc(String(e.raw).slice(0,1500))}</pre></details>`:""}
    <div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap">
      <button class="btn a" onclick="runGai()">🔁 重试</button>
      <button class="btn p" onclick="openAiCfg('chan')">🔑 打开 AI 配置中心</button>
      ${(e&&(e.ko==="channel"||e.ko==="proxy"||e.ko==="net"))?`<button class="btn w" onclick="openAiCfg('guide')">📖 中转部署指引</button>`:""}
      <button class="btn" onclick="hideGaiErr()">关闭</button>
    </div>
  </div>`;
  b.classList.remove("hidden");
}

async function callGai(prompt,imgs,opts={}){
  const R=window.AIRouter;
  if(!R) throw new Error("缺少 ai_router.js：请刷新页面");
  const role=opts.role||"image";
  const ov=opts.overrideCfg?{prov:opts.overrideCfg.prov,mod:opts.overrideCfg.mod,url:opts.overrideCfg.url,key:opts.overrideCfg.key}:null;
  const res=R.resolve(role,ov);
  if(!res.key){
    openAiCfg("prov");
    const e=new Error(`请先填入 ${res.prov.name} 的 API Key`);
    e.ko="key"; e.hint="已打开【AI 配置中心 → ② 供应商与密钥】，填好对应平台 Key 后保存重试";
    throw e;
  }

  const rawImgs=imgs||[];
  if(rawImgs.length&&typeof opts.onStatus==="function") opts.onStatus(-1,`正在预处理 ${rawImgs.length} 张图片...`);
  const prepImgs=rawImgs.length?(await prepImgsForAi(rawImgs)):[];
  if(prepImgs.length&&/^(deepseek-v4-pro|deepseek-chat|deepseek-reasoner|glm-4-flash|glm-4-plus|qwen3\.7-max|qwen-plus|qwen-max|moonshot-v1)/i.test(res.model)){
    const e=new Error(`模型 ${res.model} 为纯文本模型，不支持识别图片`);
    e.ko="model";
    e.hint="识图请换 gemini-3.8-flash / gpt-4o / glm-5.4 / qwen4-max 等视觉模型";
    throw e;
  }

  if(typeof opts.onStatus==="function") opts.onStatus(-1,`已发送给 ${res.model}（${R.statusText(role)}），等待返回...`);
  const txt=await R.call({
    role:role, prompt:prompt, imgs:prepImgs,
    stream:!!opts.stream, onDelta:typeof opts.onDelta==="function"?opts.onDelta:undefined,
    expectJson:!!opts.expectJson, think:opts.think, noRetry:!!opts.noRetry,
    temperature:opts.temperature!=null?opts.temperature:0.1,
    maxTokens:opts.maxTokens||32768,
    signal:opts.signal, override:ov
  });
  if(typeof opts.onStatus==="function") opts.onStatus(95,"模型已返回，正在整理...");
  return txt;
}

/* 启动时尝试用云端密文恢复本机 AI 配置（本机已有配置则自动跳过） */
async function restoreAiCfgFromEnc(force){
  try{
    const {pin}=getAiSyncOpt();
    const encRaw=localStorage.getItem("sop_gai_cfg_enc");
    if(!encRaw||!pin||!window.crypto?.subtle) return false;
    if(!force&&window.AIRouter){
      const hasAnyKey=Object.keys(AIRouter.PROVIDERS).some(pid=>!!AIRouter.keyOf(pid));
      if(hasAnyKey) return false;
    }
    const plain=await decAiCfg(JSON.parse(encRaw),pin);
    if(!plain) return false;
    mergeAiCfg(plain);
    toast("☁️ 已用 AES 通道恢复云端 AI 配置");
    return true;
  }catch(e){ return false; }
}
window.restoreAiCfgFromEnc=restoreAiCfgFromEnc;
setTimeout(function(){ try{ restoreAiCfgFromEnc(false); }catch(e){} }, 1800);