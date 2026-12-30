/* ai_core.js - 全局 AI 模型配置(含Meta Muse)、AES同步、插件兼容、图片/数据清洗与底层请求引擎 */

/* ============ 全站唯一模型源 ============ */
const AI_MODEL_GROUPS=[
  {label:"--- 🤖 ChatGPT / OpenAI 官方 ---",prov:"chatgpt",url:"",items:[
    {id:"gpt-4o",name:"gpt-4o (经典主力·识图稳快)"},
    {id:"gpt-4o-mini",name:"gpt-4o-mini (超快低价·支持识图)"},
    {id:"gpt-4.1",name:"gpt-4.1 (高精度·支持识图)"},
    {id:"gpt-4.1-mini",name:"gpt-4.1-mini (轻量高性价比)"},
    {id:"gpt-5-mini",name:"gpt-5-mini (GPT-5 轻量)"},
    {id:"gpt-5.2",name:"gpt-5.2 (GPT-5.2 深度)"},
    {id:"gpt-6-luna",name:"gpt-6-luna (GPT-6 轻量)"},
    {id:"gpt-6.1-terra",name:"gpt-6.1-terra (GPT-6 视觉)"}
  ]},
  {label:"--- ✨ Google Gemini 官方 ---",prov:"gemini",url:"",items:[
    {id:"gemini-3.8-flash",name:"gemini-3.8-flash (推荐·免费可用)"},
    {id:"gemini-4-hydrogen",name:"gemini-4-hydrogen (Gemini4·免费备用)"},
    {id:"gemini-2.5-flash",name:"gemini-2.5-flash (稳定经典版)"},
    {id:"gemini-3-flash-preview",name:"gemini-3-flash-preview (备用)"},
    {id:"gemini-3.5-flash-lite",name:"gemini-3.5-flash-lite (轻量备用)"}
  ]},
  {label:"--- 🌀 Meta Muse (api.meta.ai / muse.ai 网关) ---",prov:"openai",url:"https://api.meta.ai/v1",items:[
    {id:"muse-spark-1.3",name:"muse-spark-1.3 (Muse主力·识图+1M长文)"},
    {id:"muse-wonder-1.0",name:"muse-wonder-1.0 (Muse旗舰·深度推理+识图)"},
    {id:"muse-ember-1.1",name:"muse-ember-1.1 (Muse轻量高速)"},
    {id:"muse-spark",name:"muse-spark (muse2api/中转兼容名)"}
  ]},
  {label:"--- 🇨🇳 DeepSeek 官方 (V4) ---",prov:"openai",url:"https://api.deepseek.com/v1",items:[
    {id:"deepseek-flash",name:"deepseek-flash (V4.1 Flash·支持识图+对话)"},
    {id:"deepseek-v4-pro",name:"deepseek-v4-pro (V4 Pro·深度推理/仅文本)"}
  ]},
  {label:"--- 🇨🇳 智谱 GLM 官方 (GLM-5) ---",prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4",items:[
    {id:"glm-5.4",name:"glm-5.4 (智谱旗舰·支持识图)"},
    {id:"glm-5.3-flash",name:"glm-5.3-flash (多模态·高速高性价比)"},
    {id:"glm-5v-turbo",name:"glm-5v-turbo (视觉专精)"},
    {id:"glm-4.7-flash",name:"glm-4.7-flash (免费轻量)"},
    {id:"glm-4v-plus",name:"glm-4v-plus (兼容旧版视觉)"}
  ]},
  {label:"--- 🇨🇳 阿里百炼 / 通义千问 ---",prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1",items:[
    {id:"qwen4-max",name:"qwen4-max (Qwen4旗舰·支持识图)"},
    {id:"qwen3.7-plus",name:"qwen3.7-plus (均衡主力·支持识图)"},
    {id:"qwen3.8-flash",name:"qwen3.8-flash (极速轻量)"},
    {id:"qwen-vl-max",name:"qwen-vl-max (兼容视觉)"}
  ]},
  {label:"--- 🇨🇳 Kimi / 硅基流动 ---",prov:"openai",url:"https://api.moonshot.cn/v1",items:[
    {id:"kimi-k3.1-pro",name:"kimi-k3.1-pro (Kimi旗舰·支持识图)"},
    {id:"kimi-k3",name:"kimi-k3 (K3多模态·支持识图)"},
    {id:"Qwen/Qwen2.5-VL-72B-Instruct",name:"硅基流动: Qwen2.5-VL-72B (视觉)"},
    {id:"deepseek-ai/DeepSeek-V3",name:"硅基流动: DeepSeek-V3 (文本)"}
  ]}
];

function buildModelOptionsHtml(curMod){
  return AI_MODEL_GROUPS.map(g=>`<optgroup label="${esc(g.label)}">${g.items.map(it=>`<option value="${esc(it.id)}" ${it.id===curMod?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`).join("")+`<option value="">自定义模型...</option>`;
}

/* ============ AI Key 云端加密与同步 ============ */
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
  return {v:1,s:u8ToB64(salt),iv:u8ToB64(iv),ct:u8ToB64(ct)};
}
async function decAiCfg(encObj,pin){
  const k=await derivePinKey(pin,b64ToU8(encObj.s));
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64ToU8(encObj.iv)},k,b64ToU8(encObj.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function refreshAiCfgEncCache(){
  const {enabled,pin}=getAiSyncOpt();
  /* 没设 PIN 时不要删掉密文：换设备拉回来的云端密文要先留着，等用户输入同一个 PIN 再解密还原 */
  if(!enabled||!pin||!window.crypto?.subtle) return;
  try{const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");localStorage.setItem("sop_gai_cfg_enc",JSON.stringify(await encAiCfg(cfg,pin)));}catch(e){}
}
function mergeAiCfg(rem){
  if(!rem||typeof rem!=="object") return;
  const loc=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const next={
    prov:rem.prov||loc.prov||"gemini", mod:rem.mod||loc.mod||"gemini-3.8-flash",
    url:rem.url||loc.url||"", key:rem.key||loc.key||"",
    aiProxy:rem.aiProxy!==undefined?rem.aiProxy:(loc.aiProxy||""),
    /* 智谱专用代理也随云端配置一起恢复，否则换设备后智谱又变回直连（必被跨域拦） */
    aiProxyZhipu:rem.aiProxyZhipu!==undefined?rem.aiProxyZhipu:(loc.aiProxyZhipu||""),
    keys:{...(loc.keys||{}),...(rem.keys||{})}
  };
  localStorage.setItem("sop_gai_cfg",JSON.stringify(next));
  refreshAiCfgEncCache(); refreshAiBadges();
  if(cView==="chat"&&typeof renderChatView==="function") renderChatView();
}

function renderClAiSyncBox(){
  const mdb=$("clM")?.querySelector(".mdb"); if(!mdb) return;
  let box=$("clAiSyncBox");
  if(!box){
    box=document.createElement("div"); box.id="clAiSyncBox"; box.className="cbx"; box.style.cssText="border-color:#8b5cf6;background:#f5f3ff";
    box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
      <strong style="color:#5b21b6">🔑 AI 模型、代理与各平台 Key 云同步（多设备拉取即用）</strong>
      <span id="clAiEncBadge" class="rt">未设口令</span>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin-bottom:7px;cursor:pointer">
      <input type="checkbox" id="clAiSyncChk" /> 随云同步打包 AI 模型、代理地址与各平台 Key
    </label>
    <div class="fg"><div class="fgr full"><label>可选加密口令（使用 Supabase 建议填；私有 Gist 可留空）</label><input type="password" id="clAiPin" placeholder="留空不加密；填写后云端仅存密文" /></div></div>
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
  toast(on?(pin?"✅ 已开启 AI Key AES加密云同步":"✅ 已开启 AI Key 云同步"):"已关闭 AI Key 云同步");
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
  return {categoryHint:cs(r.categoryHint),label,date,dateRaw:rawDate,dateGuessed,shift,grade,pmSummary,pmLayers:normPmLayers(pmLayers),pulpLog,labResults,insightItems,userInput:extra||"",createdAt:tm,updatedAt:Date.now()};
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
function setRunProg(pct,txt){const w=$("gRunProg"),b=$("gRunBar"),t=$("gRunTxt");if(!w)return;w.classList.remove("hidden");if(pct<0){b.style.width="100%";b.style.background="repeating-linear-gradient(45deg,#0f766e 0 10px,#14b8a6 10px 20px)";}else{b.style.background="";b.style.width=Math.max(0,Math.min(100,pct))+"%";}t.textContent=txt;}

/* ============ 全站唯一 AI 模型、Key 与云端代理配置中心 ============ */
const isOpenAiReasoning=m=>/^(gpt-5|gpt-6|o1|o3|o4)/i.test(String(m||"").trim());
const isDomesticApiHost=u=>/deepseek\.com|bigmodel\.cn|aliyuncs\.com|moonshot\.cn|siliconflow\.cn/i.test(String(u||""));
/* 智谱 open.bigmodel.cn 实测：POST 响应与 OPTIONS 预检都不带 Access-Control-Allow-* 头，
   浏览器直连必然被跨域拦截（带无效 Key 能拿到 401，说明服务端可达、只是浏览器不放行）。
   所以智谱单独给一个「专用代理前缀」字段，填了就一定走代理，不再被「国内域名默认直连」挡住 */
const isZhipuHost=u=>/bigmodel\.cn/i.test(String(u||""));
/* 选本次请求该用的代理：智谱专用优先，其次全局代理；非智谱域名只用全局代理 */
function pickAiProxy(cfg,url){
  const c=cfg||{}, u=String(url||c.url||"");
  const zp=String(c.aiProxyZhipu||"").trim(), gp=String(c.aiProxy||"").trim();
  if(isZhipuHost(u)&&zp) return {px:zp,src:"zhipu"};
  if(gp) return {px:gp,src:"global"};
  return {px:"",src:""};
}
function inferProviderUrl(mod){
  const m=String(mod||"").trim();
  if(/^(gpt-|o[134]-)/i.test(m)) return {prov:"chatgpt",url:""};
  if(/^gemini-/i.test(m)) return {prov:"gemini",url:""};
  if(/^muse-/i.test(m)) return {prov:"openai",url:"https://api.meta.ai/v1"};
  if(/^deepseek-(?!ai\/)/i.test(m)) return {prov:"openai",url:"https://api.deepseek.com/v1"};
  if(/^glm-/i.test(m)) return {prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4"};
  if(/^qwen/i.test(m)&&!/^Qwen\//.test(m)) return {prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1"};
  if(/^(kimi-|moonshot-)/i.test(m)) return {prov:"openai",url:"https://api.moonshot.cn/v1"};
  if(/^(Qwen\/|deepseek-ai\/|Pro\/)/i.test(m)) return {prov:"openai",url:"https://api.siliconflow.cn/v1"};
  return {prov:"openai",url:""};
}
function keyBucket(prov,url){
  if(prov==="gemini") return "gemini";
  if(prov==="chatgpt") return "chatgpt";
  try{return new URL(url).host||"openai";}catch(e){return "openai";}
}
function loadBucketKey(prov,url){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const k=c.keys&&c.keys[keyBucket(prov,url)];
  if(k!==undefined) return k;
  return (c.prov===prov&&(!url||c.url===url))?(c.key||""):"";
}
function getActiveAiCfg(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=c.prov||"gemini", mod=(c.mod||"gemini-3.8-flash").trim();
  const url=(c.url||inferProviderUrl(mod).url||"https://api.deepseek.com/v1").trim().replace(/\/$/,"");
  const key=(loadBucketKey(prov,url)||c.key||"").trim();
  const aiProxy=String(c.aiProxy||"").trim();
  /* 智谱专用代理：智谱不支持浏览器跨域，填了就一定走它（优先于全局代理） */
  const aiProxyZhipu=String(c.aiProxyZhipu||"").trim();
  return {prov,mod,url,key,aiProxy,aiProxyZhipu,bucket:keyBucket(prov,url)};
}
function applyAiProxy(targetEp,proxyStr,prov){
  const px=String(proxyStr||"").trim();
  /* 只要填了代理就一定走代理：智谱这类国内接口本身不支持浏览器跨域，再强制直连等于必然失败 */
  if(!px) return targetEp;
  /* 写法一：{url} 占位（可放在路径或参数里，如 https://w.dev/?url={url}、https://w.dev/{url}） */
  if(px.includes("{url}")) return px.split("{url}").join(encodeURIComponent(targetEp));
  let tpath="/";
  const mm=String(targetEp).match(/^https?:\/\/[^/]+(\/.*)$/);
  if(mm&&mm[1]) tpath=mm[1];
  /* 写法二：{path} 占位，只换路径（配合 Worker 的 /api/paas/v4/* 转发） */
  if(px.includes("{path}")) return px.replace("{path}",tpath.replace(/^\//,""));
  /* 写法三：尾部拼接 ...?url= 或 ...&url= */
  if(/[?&]url=$/i.test(px)) return px+encodeURIComponent(targetEp);
  const base=px.replace(/\/+$/,"");
  /* 写法四：代理前缀本身已带 /api/paas/v4 或 /api/paas，按目标剩余路径拼接 */
  if(/\/api\/paas(\/v\d+)?$/i.test(base)) return base+tpath.replace(/^\/api\/paas(\/v\d+)?/i,"");
  if(/\/chat\/completions$/i.test(base)) return base;                       /* 已经写到具体接口，原样用 */
  if(prov==="gemini") return targetEp.replace("https://generativelanguage.googleapis.com",`${base}/gemini`);
  if(prov==="chatgpt") return targetEp.replace("https://api.openai.com",`${base}/openai`);
  /* 写法五：只给 Worker 根地址，自动补成 ?url= 形态（与 worker_zhipu.js 约定一致） */
  return `${base}/?url=${encodeURIComponent(targetEp)}`;
}
/* 路由计划（最多两条，不重复）：
   · 智谱 / Gemini / ChatGPT：这些直连必被跨域或网络拦住，配了代理就先走代理，代理不通再回落直连；
   · 其它国内/中转接口：维持直连优先，直连一旦「完全没连上」（跨域/网络错），自动再走一次已配置的代理。 */
function planAiRoutes(rawEp,cfg,prov){
  const {px,src}=pickAiProxy(cfg,rawEp);
  const proxied=px?applyAiProxy(rawEp,px,prov):"";
  const hasProxy=!!(proxied&&proxied!==rawEp);
  const out=[];
  const proxyFirst=(prov==="gemini"||prov==="chatgpt"||isZhipuHost(rawEp)||src==="zhipu");
  if(hasProxy&&proxyFirst) out.push({ep:proxied,via:"proxy",src});
  if(rawEp&&rawEp!==proxied) out.push({ep:rawEp,via:"direct",src:""});
  if(hasProxy&&!proxyFirst) out.push({ep:proxied,via:"proxy",src});
  return out.length?out:[{ep:rawEp,via:"direct",src:""}];
}
function refreshAiBadges(){
  const ac=getActiveAiCfg(), hasK=!!ac.key, pk=pickAiProxy(ac,ac.url);
  const pxTag=pk.px?` · 🌐${pk.src==="zhipu"?"智谱代理":"代理"}`:(isZhipuHost(ac.url)?" · ⚠未配代理":"");
  const gs=$("gaiCurModTxt"); if(gs) gs.innerHTML=`<strong>${esc(ac.mod)}</strong>${pxTag} <span class="${hasK?"bok":"bwn"}">${hasK?"Key已就绪":"未填Key"}</span>`;
  const rb=$("roleCurModTxt"); if(rb) rb.innerHTML=`当前全局AI：<strong>${esc(ac.mod)}</strong>${pxTag} <span class="${hasK?"bok":"bwn"}">${hasK?"就绪":"未填Key"}</span>`;
  const cb=$("chatAiModBtn"); if(cb) cb.textContent=`🤖 ${ac.mod}${ac.key?"":" (未填Key)"}`;
}

function openAiCfg(){
  let m=$("aiCfgM");
  if(!m){
    m=document.createElement("div"); m.id="aiCfgM"; m.className="mbk hidden"; m.style.zIndex="1150";
    m.innerHTML=`<div class="md" style="max-width:780px">
      <div class="mdh" style="background:linear-gradient(90deg,#1e3a5f,#0284c7)"><h3>🔑 全局 AI 模型与接口中心（全站共用 · 测试延迟 · 云端代理）</h3><button class="mdc" onclick="cls('aiCfgM')">✕</button></div>
      <div class="mdb">
        <div class="mb ok" style="margin-bottom:2px">选好模型与 Key 保存后，<strong>全站所有 AI 功能</strong>（含阅读器）共用此配置，并随云同步自动备份！</div>
        <div class="cbx">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            <button class="btn p" onclick="acSetProvQuick('gemini')">✨ Google Gemini</button>
            <button class="btn pm" onclick="acSetProvQuick('chatgpt')">🤖 ChatGPT / OpenAI</button>
            <button class="btn pu" onclick="acUrlPreset('https://api.meta.ai/v1','muse-spark-1.3')">🌀 Meta Muse (muse.ai)</button>
            <button class="btn a" onclick="acSetProvQuick('openai')">🇨🇳 国内接口 (DeepSeek/GLM/千问)</button>
          </div>
          <div class="fg">
            <div class="fgr"><label>当前平台</label><select id="acProv" onchange="acTogProv(true)"><option value="gemini">Google Gemini 官方</option><option value="chatgpt">ChatGPT / OpenAI 官方 (api.openai.com)</option><option value="openai">国内接口 / Meta Muse / 兼容中转</option></select></div>
            <div class="fgr"><label>模型选择（选模型自动填平台与官方地址）</label><select id="acModSel" onchange="acOnModSel(this.value)"></select></div>
            <div class="fgr"><label>当前使用模型 ID</label><input id="acMod" /></div>
            <div class="fgr">
              <label style="display:flex;justify-content:space-between;align-items:center">
                <span>API Key（按平台独立记忆）</span>
                <button type="button" id="acKeyEye" class="btn" style="padding:1px 6px;font-size:11px" onclick="acTogEye()">👁️ 查看</button>
              </label>
              <input type="password" id="acKey" placeholder="AIza... 或 sk-..." />
            </div>
            <div class="fgr full hidden" id="acUrlB">
              <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span>接口 Base URL（国内直连 / Meta Muse / muse2api 网关）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.meta.ai/v1','muse-spark-1.3')">Meta Muse</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.deepseek.com/v1','deepseek-flash')">DeepSeek</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://open.bigmodel.cn/api/paas/v4','glm-5.4')">智谱GLM</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://dashscope.aliyuncs.com/compatible-mode/v1','qwen4-max')">阿里百炼</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.moonshot.cn/v1','kimi-k3.1-pro')">Kimi</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.siliconflow.cn/v1','Qwen/Qwen2.5-VL-72B-Instruct')">硅基流动</button>
                </span>
              </label>
              <input id="acUrl" placeholder="https://api.deepseek.com/v1 或 https://api.meta.ai/v1 或你的 muse2api 网关/v1" />
            </div>
            <div class="fgr full" id="acProxyB">
              <label>🌐 云端代理转发地址（可选；填了就走代理，不再被「国内域名默认直连」挡住。支持 {url} 占位与 ...?url= 尾部拼接两种写法）</label>
              <input id="acProxy" placeholder="https://你的代理域名/?url={url}  或  https://你的代理域名" />
            </div>
            <div class="fgr full" id="acZpB">
              <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span>🇨🇳 智谱 GLM 专用代理前缀（<b>必填</b>：智谱不支持浏览器直连）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn w" style="padding:1px 7px;font-size:11px" onclick="openZpGuide()">📖 部署指引 / 复制 Worker 代码</button>
                </span>
              </label>
              <input id="acProxyZhipu" placeholder="https://glm-proxy.你的账号.workers.dev  或  https://glm-proxy.你的账号.workers.dev/?url={url}" />
              <div style="font-size:11.5px;color:#9a3412;margin-top:3px;line-height:1.55">智谱官方接口 <code>open.bigmodel.cn</code> 的响应与 OPTIONS 预检都不返回 <code>Access-Control-Allow-Origin</code>，浏览器里直连必被跨域拦（<b>不是 Key 的问题</b>）。点上面的「部署指引」按 5 步把项目根目录的 <code>worker_zhipu.js</code> 传到 Cloudflare Worker，再把得到的地址填到左边这个框里即可。</div>
            </div>
          </div>
          <div style="font-size:11.5px;color:#64748b;margin-top:6px;line-height:1.55">
            💡 <strong>使用 muse.ai 说明：</strong>官方开发者 Key（dev.meta.ai）选 <code>Meta Muse</code>（<code>https://api.meta.ai/v1</code>）；若使用开源 <code>muse2api</code> 网页反代或第三方中转站，在 Base URL 填入你的网关地址并选 <code>muse-spark</code> 即可。
          </div>
          <div id="acTestRes" class="hidden" style="margin-top:8px"></div>
        </div>
      </div>
      <div class="mdf">
        <button class="btn a" id="acTestBtn" onclick="testAiCfg()">🔍 测试连接 & 测延迟</button>
        <button class="btn" onclick="cls('aiCfgM')">取消</button>
        <button class="btn p" onclick="svAiCfg()">💾 保存并同步云端</button>
      </div>
    </div>`;
    document.body.appendChild(m);
  }
  const c=getActiveAiCfg();
  $("acModSel").innerHTML=buildModelOptionsHtml(c.mod);
  $("acProv").value=c.prov; $("acMod").value=c.mod; $("acUrl").value=c.url; $("acProxy").value=c.aiProxy;
  if($("acProxyZhipu")) $("acProxyZhipu").value=c.aiProxyZhipu||"";
  $("acKey").type="password"; $("acKeyEye").textContent="👁️ 查看";
  $("acTestRes").classList.add("hidden"); $("acTestRes").innerHTML="";
  acTogProv(false); m.classList.remove("hidden");
}
function acTogEye(){const i=$("acKey"),b=$("acKeyEye");if(!i)return;const s=i.type==="password";i.type=s?"text":"password";b.textContent=s?"🙈 隐藏":"👁️ 查看";}
function acSyncKey(){const p=$("acProv").value,u=$("acUrl").value.trim().replace(/\/$/,"");$("acKey").value=loadBucketKey(p,u);$("acKey").placeholder=`请填入 ${keyBucket(p,u)} 的 API Key`;}
function acSetProvQuick(p){$("acProv").value=p;acTogProv(true);}
function acUrlPreset(u,defMod){$("acProv").value="openai";$("acUrl").value=u;if(defMod)$("acMod").value=defMod;acTogProv(false);acSyncKey();toast("已填入接口地址与对应Key");}
function acOnModSel(val){if(!val)return;$("acMod").value=val;const inf=inferProviderUrl(val);$("acProv").value=inf.prov;if(inf.url)$("acUrl").value=inf.url;acTogProv(false);acSyncKey();}
function acTogProv(resetMod){
  const p=$("acProv").value;
  $("acUrlB").classList.toggle("hidden",p!=="openai");
  if(resetMod){
    const def=p==="chatgpt"?"gpt-4o":(p==="gemini"?"gemini-3.8-flash":"deepseek-flash");
    $("acMod").value=def; const inf=inferProviderUrl(def); if(inf.url)$("acUrl").value=inf.url;
  }
  const curUrl=$("acUrl").value.trim();
  /* 代理框不再按「国内域名」强制隐藏：填了代理就一定走代理（智谱等接口直连必被跨域拦） */
  $("acProxyB")?.classList.toggle("hidden",p!=="openai");
  $("acZpB")?.classList.remove("hidden");
  const cur=$("acMod").value.trim(), sel=$("acModSel");
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:"";
  acSyncKey();
}
async function svAiCfg(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("acProv").value, mod=$("acMod").value.trim(), key=$("acKey").value.trim(), url=$("acUrl").value.trim().replace(/\/$/,""), aiProxy=($("acProxy")?.value||"").trim(), aiProxyZhipu=($("acProxyZhipu")?.value||"").trim();
  if(!mod) return alert("请填写模型 ID");
  if(isZhipuHost(url)&&!aiProxyZhipu) toast("⚠ 智谱不支持浏览器直连，未填专用代理将无法调用");
  const keys=c.keys||{}; keys[keyBucket(prov,url)]=key;
  localStorage.setItem("sop_gai_cfg",JSON.stringify({prov,mod,key,url,aiProxy,aiProxyZhipu,keys}));
  await refreshAiCfgEncCache();
  cls("aiCfgM"); refreshAiBadges();
  if(cView==="chat"&&typeof renderChatView==="function") renderChatView();
  autoP();
  toast(`✅ 全局 AI 已保存为 ${mod}`);
}

/* 换设备自动恢复：本机没有明文配置、但已从云端拉回密文时，用同一个 PIN 解密还原（AES 通道，不落明文到云端） */
async function restoreAiCfgFromEnc(force){
  try{
    const {pin}=getAiSyncOpt();
    const encRaw=localStorage.getItem("sop_gai_cfg_enc");
    if(!encRaw||!pin||!window.crypto?.subtle) return false;
    const cur=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
    if(!force&&cur&&cur.mod&&cur.key) return false;   /* 本机已有明文配置就不覆盖 */
    const plain=await decAiCfg(JSON.parse(encRaw),pin);
    if(!plain||!plain.mod) return false;
    mergeAiCfg(plain);
    refreshAiBadges();
    toast("☁️ 已用 AES 通道恢复云端 AI 配置");
    return true;
  }catch(e){ return false; }
}
window.restoreAiCfgFromEnc=restoreAiCfgFromEnc;

async function testAiCfg(){
  const btn=$("acTestBtn"), resBox=$("acTestRes");
  const prov=$("acProv").value, mod=$("acMod").value.trim(), key=$("acKey").value.trim(), url=$("acUrl").value.trim().replace(/\/$/,""), aiProxy=($("acProxy")?.value||"").trim(), aiProxyZhipu=($("acProxyZhipu")?.value||"").trim();
  if(!key) return alert("请先填入 API Key 再测试");
  if(!mod) return alert("请先填写模型 ID");
  const pkTest=pickAiProxy({url,aiProxy,aiProxyZhipu},url);
  const viaTxt=pkTest.px?`（经${pkTest.src==="zhipu"?"智谱专用代理":"云端代理"}）`:((isZhipuHost(url)?"（直连·智谱会被跨域拦）":"（直连）"));
  btn.disabled=1; btn.textContent="⏳ 测速中...";
  resBox.className="mb ok"; resBox.textContent=`⏳ 正在测试连接 ${mod}${viaTxt}...`;
  resBox.classList.remove("hidden");
  const t0=Date.now();
  try{
    const ans=await callGai("请只回复两个字母：OK",[],{
      expectJson:false,think:"LOW",noRetry:true,
      overrideCfg:{prov,mod,url,key,aiProxy,aiProxyZhipu,bucket:keyBucket(prov,url)}
    });
    const ms=Date.now()-t0;
    resBox.className="mb ok";
    resBox.innerHTML=`✅ 连接成功！实测延迟：<strong>${ms} ms</strong>（${(ms/1000).toFixed(2)} 秒） ｜ ${viaTxt} ｜ 模型回复：<strong>${esc(cleanTxt(ans).slice(0,40)||"OK")}</strong>`;
  }catch(e){
    const ms=Date.now()-t0, ko=e.ko||"";
    const head={cors:"❌ 连接被跨域拦截（不是 Key 的问题）",key:"❌ API Key 无效或已过期",balance:"❌ 余额/额度不足",model:"❌ 模型 ID 不存在",region:"❌ 出口地区受限",rate:"❌ 触发频率限制(429)",server:"❌ 接口服务端异常"}[ko]||"❌ 连接失败";
    const acts=[];
    if(ko==="cors"||ko==="net") acts.push(`<button class="btn w" style="padding:2px 8px" onclick="openZpGuide()">🧩 智谱中转部署指引</button>`);
    acts.push(`<button class="btn p" style="padding:2px 8px" onclick="openAiCfg()">🔑 回到配置</button>`);
    resBox.className="mb w";
    resBox.innerHTML=`${head}（耗时 ${ms} ms）：${esc(e.message)}${e.hint?`<br><span style="font-weight:400">💡 ${esc(e.hint)}</span>`:""}<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${acts.join("")}</div>`;
  }finally{btn.disabled=0;btn.textContent="🔍 测试连接 & 测延迟";}
}

window.setProvQuick=p=>{openAiCfg();acSetProvQuick(p);};
window.setUrlPreset=(u,m)=>{openAiCfg();acUrlPreset(u,m);};
window.onModSelChg=v=>{openAiCfg();acOnModSel(v);};
window.togGaiP=r=>{openAiCfg();acTogProv(r);};
window.svGai=()=>{openAiCfg();};

function hideGaiErr(){const b=$("gErrBox");if(b){b.classList.add("hidden");b.innerHTML="";}}
function showGaiErr(e){
  const b=$("gErrBox");if(!b)return;
  const msg=(e&&e.message)||String(e)||"未知错误";
  b.innerHTML=`<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:9px 11px;font-size:12px;color:#7f1d1d"><div style="font-weight:700">❌ 请求失败：${esc(msg)}</div>${e&&e.hint?`<div style="margin-top:4px;color:#9a3412">💡 排查建议：${esc(e.hint)}</div>`:""}${e&&e.raw?`<details style="margin-top:5px"><summary style="cursor:pointer">查看原始返回</summary><pre style="white-space:pre-wrap;word-break:break-all;background:#fff;border:1px solid #fecaca;border-radius:4px;padding:6px;max-height:130px;overflow:auto;font-size:11px;margin-top:4px">${esc(String(e.raw).slice(0,1500))}</pre></details>`:""}<div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn a" onclick="runGai()">🔁 重试</button><button class="btn p" onclick="openAiCfg()">🔑 换模型/测试/配代理</button>${(e&&(e.ko==="cors"||e.ko==="net"))?`<button class="btn w" onclick="openZpGuide()">🧩 智谱中转部署指引</button>`:""}<button class="btn" onclick="hideGaiErr()">关闭</button></div></div>`;
  b.classList.remove("hidden");
}

function buildHttpErr(status,text,prov,mod){
  let msg="",code2="";
  try{const j=JSON.parse(text);msg=(j&&j.error&&(j.error.message||j.error.status))||(j&&j.message)||"";if(j&&j.error&&(j.error.status||j.error.code))code2=String(j.error.status||j.error.code);}catch(e){msg=String(text||"").slice(0,400);}
  const e2=new Error(`HTTP ${status}${code2?" "+code2:""}${msg?"："+msg:""}`);
  e2.status=status; e2.raw=String(text||"").slice(0,3000);
  const hints={
    400:`请求参数或模型名(${mod})不被接受，或 API Key 无效`,
    401:"API Key 缺失、过期或与当前平台不匹配",
    403:/country|region|territory/i.test(msg)?"出口节点地区受限(如Cloudflare落到香港节点)，建议改用 Deno Deploy 代理或国内模型":"当前 Key 无此模型权限，或地区受限",
    404:`模型 ID (${mod}) 不存在或接口/代理地址有误`,
    429:`${mod} 额度或频率超限(429)，可切其他模型`,
    500:"接口服务端临时异常，请重试",
    502:"网关错误，请检查网络或代理地址",
    503:"模型服务繁忙，请稍后重试",
    504:"网关超时，请减少图片张数重试"
  };
  e2.hint=hints[status]||"";
  return e2;
}

/* ============ 统一错误诊断：把「连接不上」拆成能动手解决的几类 ============ */
function diagAiErr(e,ctx){
  const c=ctx||{}, mod=c.mod||"", cfgUrl=c.url||"";
  const ep=(e&&e.failedEp)||cfgUrl;
  const zhipu=isZhipuHost(cfgUrl)||isZhipuHost(ep);
  const E=(e instanceof Error)?e:new Error(String(e||"未知错误"));
  const status=Number(E.status||0);
  const txt=String((E.message||"")+" "+(E.raw||"")).slice(0,4000);
  const hasProxy=!!(String(c.aiProxy||"").trim()||String(c.aiProxyZhipu||"").trim());
  const tried=Array.isArray(c.routes)?c.routes.map(r=>r.via==="proxy"?"代理":"直连").join("→"):"";
  const set=(ko,hint,msg)=>{E.ko=ko;if(hint)E.hint=hint;if(msg)E.message=msg;return E;};

  /* 0) 超时（XHR 240s 无返回）：与跨域区分开，避免误导成 Key 问题 */
  if(/超时/.test(String(E.message||""))) return set("timeout","请求超时：多为图片太大/张数太多，或代理节点太慢。可减少图片张数、换更快的模型（glm-5.3-flash / glm-4v-plus / deepseek-flash），或换一个代理节点再试");
  /* 1) status 0：浏览器根本没拿到响应（跨域被拦 / 断网 / 代理地址写错） */
  if(!status){
    if(zhipu){
      return set("cors",
        hasProxy
          ?'代理地址可能不对，或 Worker 还没部署成功：用浏览器直接打开你填的 Worker 地址，应返回 {"ok":true,"worker":"zhipu"}；地址写成 https://xxx.workers.dev 或 https://xxx.workers.dev/?url={url} 都可以，改好再点测试'
          :"智谱必须经代理：点下面「📖 智谱中转部署指引」，把项目根目录的 worker_zhipu.js 传到 Cloudflare Worker（免费），再把得到的 https://xxx.workers.dev 填进【智谱专用代理前缀】，保存后重试",
        `${E.message} —— 智谱 open.bigmodel.cn 不带 CORS 放行头，浏览器直连必被跨域拦截（换 Key 没用）`);
    }
    return set("net",
      hasProxy?"代理不可达：确认代理域名能打开、Worker 已部署、证书正常；也可先清空代理改直连试探":"请求没到服务端：检查网络、Base URL 是否写错（少了 /v1、多了空格或斜杠），或公司网络拦截",
      `${E.message} —— 未收到任何响应${tried?"（已尝试："+tried+"）":""}`);
  }
  /* 2) 401：Key 过期 / 不对 / 与平台不匹配 */
  if(status===401||/身份验证失败|令牌已过期|token.*(expired|invalid)|unauthor|invalid.*api.*key|authentication/i.test(txt)){
    return set("key","去平台的 Key 控制台重新复制一份（智谱：bigmodel.cn → 密钥管理，形如 32位.随机串），粘到【API Key】保存后再测；同时确认 Key 与当前 Base URL 属于同一平台",
      `${E.message} —— API Key 无效、已过期或与当前平台不匹配`);
  }
  /* 3) 余额 / 额度不足（智谱 1113、OpenAI insufficient_quota 等） */
  if(/1113|1302|1303|余额|欠费|额度不足|insufficient|quota|balance|arrears|billing/i.test(txt)||status===402){
    return set("balance","账户余额或免费额度已用尽：去 bigmodel.cn 充值，或先换 glm-4.7-flash（有免费额度）/ DeepSeek / Gemini 免费版再试",
      `${E.message} —— 余额或额度不足`);
  }
  /* 4) 模型不存在 / 无权限（智谱 1211、1213） */
  if(status===404||/1211|1213|模型不存在|invalid.*model|model.*not.*(exist|found)|no such model|无.*权限访问.*模型/i.test(txt)){
    return set("model",`模型 ID「${mod}」不存在或该 Key 不能使用它：智谱识图请选 glm-5v-turbo / glm-5.4 / glm-4v-plus；并确认 Base URL 是 https://open.bigmodel.cn/api/paas/v4（不要再带 /chat/completions）`,
      `${E.message} —— 模型 ID 不存在或无权限`);
  }
  /* 5) 地区受限（代理出口在境外被拦） */
  if(status===403||/country|region|territory|地区|not available in your/i.test(txt)){
    return set("region","出口节点地区受限：常见于代理落在香港/境外节点，换 Deno Deploy 或国内节点代理，或直接改用国内模型",
      `${E.message} —— 出口地区受限或无此模型权限`);
  }
  if(status===429) return set("rate",`${mod} 触发频率限制(429)：等 10 秒再试或换模型，免费额度接口常限流`);
  if(status>=500) return set("server",`接口或代理服务端异常(HTTP ${status})：稍后重试；反复出现说明代理转发失败或上游熔断`);
  return E;
}

/* 带路由回退的 POST：按「代理→直连」或「直连→代理」顺序尝试，400 按降级档位重试，
   只有「完全没连上」（status 0 / TypeError）才换下一条路由，业务错误（401/404/429…）直接抛给诊断层 */
async function postRouted(routes,headers,mkBody,prov,mod,onUp,onWait,noRetry){
  let lastErr=null;
  for(let i=0;i<routes.length;i++){
    const rt=routes[i];
    try{
      try{return await postWithRetry(rt.ep,headers,mkBody(0),prov,mod,onUp,onWait,noRetry);}
      catch(e1){
        if(e1&&e1.status===400){
          try{return await postWithRetry(rt.ep,headers,mkBody(1),prov,mod,onUp,onWait,noRetry);}
          catch(e2){if(e2&&e2.status===400)return await postWithRetry(rt.ep,headers,mkBody(2),prov,mod,onUp,onWait,noRetry);throw e2;}
        }
        throw e1;
      }
    }catch(e){
      lastErr=e||new Error("请求失败");
      lastErr.failedVia=rt.via; lastErr.failedEp=rt.ep;
      const next=routes[i+1], netErr=!lastErr.status||lastErr.name==="TypeError";
      if(!next||!netErr) throw lastErr;
    }
  }
  throw lastErr||new Error("请求失败");
}

/* ============ 智谱中转一键入口：部署指引 + 复制 Worker 代码 ============ */
function openZpGuide(){
  let m=$("zpGuideM");
  if(!m){
    m=document.createElement("div"); m.id="zpGuideM"; m.className="mbk hidden"; m.style.zIndex="1300";
    m.innerHTML=`<div class="md" style="max-width:780px">
      <div class="mdh" style="background:linear-gradient(90deg,#7c2d12,#b45309)"><h3>🧩 智谱 GLM 中转部署指引（Cloudflare Worker · 免费 · 5 步）</h3><button class="mdc" onclick="cls('zpGuideM')">✕</button></div>
      <div class="mdb">
        <div class="mb w" style="margin-bottom:8px">实测结论：<code>open.bigmodel.cn</code> 的 POST 响应和 OPTIONS 预检都<strong>不带</strong> <code>Access-Control-Allow-Origin</code>，所以浏览器里直连一定被跨域拦截（带无效 Key 能拿到 401，说明服务端本身可达）。<strong>智谱只能经代理中转，这是唯一解法。</strong></div>
        <ol style="font-size:12.5px;line-height:1.9;padding-left:18px;margin:0">
          <li>浏览器打开 <code>https://dash.cloudflare.com</code> 注册/登录（免费账号就够）</li>
          <li>左侧 <strong>Workers &amp; Pages</strong> → <strong>Create</strong> → <strong>Worker</strong> → 起名（如 <code>glm-proxy</code>）→ <strong>Deploy</strong></li>
          <li>点 <strong>Edit code</strong>，把项目根目录 <code>worker_zhipu.js</code> 全文粘进去（下面点「📋 复制 Worker 代码」自动复制）</li>
          <li>右上 <strong>Deploy</strong> 部署 → 复制得到的地址，形如 <code>https://glm-proxy.你的账号.workers.dev</code></li>
          <li>回到【🔑 全局 AI 设置】，填进 <strong>智谱专用代理前缀</strong>（<code>https://xxx.workers.dev</code> 或 <code>https://xxx.workers.dev/?url={url}</code> 都行）→ 保存 → 测试连接</li>
        </ol>
        <div style="font-size:12px;color:#64748b;margin:8px 0;line-height:1.6">自检：浏览器直接打开 Worker 地址应返回 <code>{"ok":true,"worker":"zhipu"}</code>；返回 404 或脚本报错说明代码没粘全。免费额度约 10 万次/天，识图够用；Worker 会自动放行 CORS 并透传流式响应。</div>
        <pre id="zpGuideCode" style="max-height:220px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:8px;border-radius:6px;font-size:11px;white-space:pre-wrap;word-break:break-all">正在读取 worker_zhipu.js …</pre>
      </div>
      <div class="mdf">
        <button class="btn p" onclick="zpCopyCode()">📋 复制 Worker 代码</button>
        <button class="btn" onclick="window.open('https://dash.cloudflare.com/','_blank')">🌐 打开 Cloudflare</button>
        <button class="btn" onclick="cls('zpGuideM')">关闭</button>
      </div>
    </div>`;
    document.body.appendChild(m);
  }
  m.classList.remove("hidden");
  zpLoadCode();
}
async function zpLoadCode(){
  if(window._zhipuWorkerCode) return;
  try{const r=await fetch("./worker_zhipu.js?t="+Date.now());window._zhipuWorkerCode=await r.text();}catch(e){window._zhipuWorkerCode="";}
  const pre=$("zpGuideCode");
  if(pre) pre.textContent=window._zhipuWorkerCode||"未能自动读取（用 file:// 双击打开时浏览器禁止读取本地脚本），请打开项目根目录的 worker_zhipu.js 手动复制全文。";
}
function zpCopyCode(){
  const code=window._zhipuWorkerCode||"";
  if(!code) return toast("请先打开项目根目录的 worker_zhipu.js 手动复制全文");
  const done=()=>toast("✅ Worker 代码已复制，去 Cloudflare 粘贴部署即可");
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done).catch(()=>zpCopyFallback(code,done));
  else zpCopyFallback(code,done);
}
function zpCopyFallback(code,done){
  const ta=document.createElement("textarea"); ta.value=code; ta.style.cssText="position:fixed;left:-9999px;top:0";
  document.body.appendChild(ta); ta.select();
  try{document.execCommand("copy");done();}catch(e){toast("复制失败，请手动选择文本框内容复制");}
  ta.remove();
}

function postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait){
  return new Promise((res,rej)=>{
    const xhr=new XMLHttpRequest(), body=JSON.stringify(bodyObj), t0=Date.now();
    let upDone=false, recv=0, timer=null;
    const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
    const startWait=()=>{stop();if(typeof onWait==="function")timer=setInterval(()=>onWait(((Date.now()-t0)/1000).toFixed(1),recv),500);};
    xhr.open("POST",url,true);
    Object.entries(headers||{}).forEach(([k,v])=>xhr.setRequestHeader(k,v));
    xhr.timeout=240000;
    xhr.upload.onprogress=ev=>{if(ev.lengthComputable&&typeof onUp==="function")onUp(ev.loaded,ev.total);};
    xhr.upload.onloadend=()=>{if(!upDone){upDone=true;startWait();}};
    xhr.onprogress=ev=>{recv=ev.loaded;};
    xhr.onerror=()=>{stop();const e=new Error("网络请求失败（连接中断、被跨域拦截或代理不可达）");e.status=0;e.ep=url;e.isZhipu=isZhipuHost(url);
      e.hint=isZhipuHost(url)?"智谱接口不带 CORS 放行头，浏览器直连必被拦：请在【🔑 AI 设置 → 智谱专用代理前缀】填 Cloudflare Worker 地址（项目根目录 worker_zhipu.js 可直接部署，点「📖 部署指引」有 5 步说明）"
        :((prov==="gemini"||prov==="chatgpt")?"海外官方接口需在【🔑 AI 设置】填写云端代理（或开启系统代理），也可切 DeepSeek/智谱/百炼":"请检查网络或 Base URL；若填了代理，先确认代理域名能在浏览器直接打开");
      rej(e);};
    xhr.ontimeout=()=>{stop();const e=new Error("请求超时（240秒未返回）");e.hint="可减少图片张数或换更快模型(如 gpt-4o-mini / gemini-3.8-flash)";rej(e);};
    xhr.onload=()=>{stop();const t=xhr.responseText||"";if(xhr.status>=200&&xhr.status<300)res(t);else rej(buildHttpErr(xhr.status,t,prov,mod));};
    try{xhr.send(body);setTimeout(()=>{if(!upDone){upDone=true;startWait();}},1500);}catch(err){stop();rej(new Error("发送请求失败："+(err&&err.message||err)));}
  });
}

async function postWithRetry(url,headers,bodyObj,prov,mod,onUp,onWait,noRetry){
  try{return await postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait);}
  catch(e){
    if(noRetry||!(e&&(e.status===0||e.status===429||e.status>=500))) throw e;
    await new Promise(r=>setTimeout(r,2000));
    return postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait);
  }
}

async function callGai(prompt,imgs,opts={}){
  const {prov,mod,url,key,aiProxy,aiProxyZhipu,bucket}=opts.overrideCfg||getActiveAiCfg();
  if(!key){openAiCfg();const e=new Error(`请先填入 ${bucket} 的 API Key`);e.hint="已在上方打开【全局 AI 模型与接口中心】，填入 Key 保存后重试";throw e;}
  if(!mod) throw new Error("模型 ID 不能为空");

  const rawImgs=imgs||[], prepImgs=rawImgs.length?(await prepImgsForAi(rawImgs)):[];
  if(prepImgs.length&&/^(deepseek-v4-pro|deepseek-chat|deepseek-reasoner|glm-4-plus|qwen3\.7-max|qwen-plus|qwen-max|moonshot-v1)/i.test(mod)){
    const e=new Error(`模型 ${mod} 为纯文本模型，不支持识别图片`);
    e.hint="识图请点【🔑 切换模型】换用 gpt-4o / muse-spark-1.3 / deepseek-flash / glm-5.4 / qwen4-max / gemini-3.8-flash";
    throw e;
  }

  const onUp=(l,t)=>{if(typeof opts.onStatus==="function")opts.onStatus(Math.min(45,15+Math.round((t?l/t:1)*30)),`上传图片 ${(l/1024).toFixed(0)}/${(t/1024).toFixed(0)} KB...`);};
  const onWait=(sec,recv)=>{if(typeof opts.onStatus==="function")opts.onStatus(-1,`等待 ${mod} 响应 (${sec}s${recv?`，已收 ${(recv/1024).toFixed(1)} KB`:""})...`);};

  if(prov==="gemini"){
    const parts=[{text:prompt}];
    prepImgs.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const rawEp=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mod)}:generateContent?key=${encodeURIComponent(key)}`;
    /* 路由计划：配了代理先走代理，代理不通回落直连；没配代理先直连，跨域/网络失败自动再试一次代理 */
    const routes=planAiRoutes(rawEp,{url,aiProxy,aiProxyZhipu},prov);
    const safetySettings=[
      {category:"HARM_CATEGORY_HARASSMENT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_HATE_SPEECH",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_SEXUALLY_EXPLICIT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_DANGEROUS_CONTENT",threshold:"BLOCK_NONE"}
    ];
    const mkBody=(lvl=0)=>{
      const gc={temperature:0.1,maxOutputTokens:32768};
      if(lvl<2&&opts.expectJson) gc.responseMimeType="application/json";
      if(lvl===0&&prepImgs.length) gc.mediaResolution="MEDIA_RESOLUTION_HIGH";
      if(lvl===0&&/^gemini-(3|4)/i.test(mod)&&!/lite/i.test(mod)) gc.thinkingConfig={thinkingLevel:opts.think||"LOW"};
      const b={contents:[{parts}],generationConfig:gc};
      if(lvl<2) b.safetySettings=safetySettings;
      return b;
    };
    let respText="";
    try{respText=await postRouted(routes,{"Content-Type":"application/json"},mkBody,prov,mod,onUp,onWait,opts.noRetry);}
    catch(e0){throw diagAiErr(e0,{prov,mod,url,aiProxy,aiProxyZhipu,routes});}
    let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("Gemini 返回体不是合法 JSON");e2.raw=respText;throw e2;}
    const cand=d.candidates?.[0];
    if(!cand){
      if(d.promptFeedback?.blockReason){
        const e2=new Error("安全策略误拦截("+d.promptFeedback.blockReason+")");
        e2.hint="可切 gpt-4o / muse-spark-1.3 / deepseek-flash / glm-5.4 / qwen4-max，或裁剪只留表格";
        e2.raw=respText; throw e2;
      }
      const e2=new Error("Gemini 未返回有效候选结果");e2.raw=respText;throw e2;
    }
    if(cand.finishReason==="MAX_TOKENS"){const e2=new Error("模型输出超长被截断(MAX_TOKENS)");e2.hint="请保持逐张识别或切换模型";e2.raw=respText;throw e2;}
    return (cand.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }

  if(prov==="openai"&&!url) throw new Error("请填写兼容接口 Base URL");
  const rawEp=prov==="chatgpt"?"https://api.openai.com/v1/chat/completions":`${url}/chat/completions`;
  const routes=planAiRoutes(rawEp,{url,aiProxy,aiProxyZhipu},prov);
  const ct=prepImgs.length?[{type:"text",text:prompt},...prepImgs.map(u=>({type:"image_url",image_url:{url:u,detail:"high"}}))]:prompt;
  const hdr={"Content-Type":"application/json","Authorization":"Bearer "+key};
  const isReasoner=/deepseek-reasoner/i.test(mod);
  const mkOai=(lvl=0)=>{
    const p={model:mod,messages:[{role:"user",content:ct}]};
    const newGpt=(prov==="chatgpt")&&isOpenAiReasoning(mod);
    if(lvl===0){
      if(newGpt){p.max_completion_tokens=16384;p.reasoning_effort=opts.think==="MEDIUM"?"medium":"low";}
      else if(!isReasoner){p.temperature=0.1;p.max_tokens=16384;}
      if(opts.expectJson&&!isReasoner) p.response_format={type:"json_object"};
    }else if(lvl===1){
      if(newGpt) p.max_completion_tokens=16384; else if(!isReasoner) p.temperature=0.1;
    }
    return p;
  };
  let respText="";
  try{respText=await postRouted(routes,hdr,mkOai,prov,mod,onUp,onWait,opts.noRetry);}
  catch(e0){throw diagAiErr(e0,{prov,mod,url,aiProxy,aiProxyZhipu,routes});}
  let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("接口返回不是合法 JSON");e2.raw=respText;throw e2;}
  if(d.error){const e2=new Error(d.error.message||"接口返回错误");e2.raw=respText;throw e2;}
  const mc=d.choices?.[0]?.message?.content;
  return Array.isArray(mc)?mc.map(x=>x.text||"").join(""):String(mc||"");
}

/* 启动时尝试用云端密文恢复本机 AI 配置（本机已有配置则自动跳过） */
setTimeout(function(){ try{ restoreAiCfgFromEnc(false); }catch(e){} }, 2000);
