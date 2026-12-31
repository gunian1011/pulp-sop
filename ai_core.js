/* ai_core.js - 全局 AI 模型配置(含Meta Muse)、AES同步、插件兼容、图片/数据清洗与底层请求引擎 */

/* ============ 全站唯一模型源 ============ */
const AI_MODEL_GROUPS=[
  /* 计费标注统一格式：名称末尾「· 免费 / · 付费 / · 按量计费 / · 需额度」，一轮不删任何模型 */
  {label:"--- 🤖 ChatGPT / OpenAI 官方（付费）---",prov:"chatgpt",url:"",items:[
    {id:"gpt-4o",name:"gpt-4o (经典主力·识图稳快) · 付费"},
    {id:"gpt-4o-mini",name:"gpt-4o-mini (超快低价·支持识图) · 付费"},
    {id:"gpt-4.1",name:"gpt-4.1 (高精度·支持识图) · 付费"},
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
  {label:"--- 🌀 Meta Muse（api.meta.ai · 需额度）---",prov:"openai",url:"https://api.meta.ai/v1",items:[
    {id:"muse-spark-1.3",name:"muse-spark-1.3 (Muse主力·识图+1M长文) · 需额度"},
    {id:"muse-wonder-1.0",name:"muse-wonder-1.0 (Muse旗舰·深度推理+识图) · 需额度"},
    {id:"muse-ember-1.1",name:"muse-ember-1.1 (Muse轻量高速) · 需额度"},
    {id:"muse-spark",name:"muse-spark (muse2api/中转兼容名) · 需额度"}
  ]},
  /* DeepSeek 走 qnaigc 聚合网关：Base URL = https://api.qnaigc.com/v1（OpenAI 兼容），模型名如与网关不同可直接手改「当前使用模型 ID」 */
  {label:"--- 🇨🇳 DeepSeek（qnaigc 网关 · 按量计费）---",prov:"openai",url:"https://api.qnaigc.com/v1",items:[
    {id:"deepseek-flash",name:"deepseek-flash (V4.1 Flash·支持识图) · 付费"},
    {id:"deepseek-v4-pro",name:"deepseek-v4-pro (V4 Pro·深度推理/仅文本) · 付费"}
  ]},
  {label:"--- 🇨🇳 智谱 GLM 官方（部分免费）---",prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4",items:[
    {id:"glm-5.4",name:"glm-5.4 (智谱旗舰·支持识图) · 付费"},
    {id:"glm-5.3-flash",name:"glm-5.3-flash (多模态·高速高性价比) · 付费"},
    {id:"glm-5v-turbo",name:"glm-5v-turbo (视觉专精) · 付费"},
    {id:"glm-4.7-flash",name:"glm-4.7-flash (轻量高速) · 免费"},
    {id:"glm-4v-plus",name:"glm-4v-plus (兼容旧版视觉) · 付费"}
  ]},
  {label:"--- 🇨🇳 阿里百炼 / 通义千问（按量计费）---",prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1",items:[
    {id:"qwen4-max",name:"qwen4-max (Qwen4旗舰·支持识图) · 按量计费"},
    {id:"qwen3.7-plus",name:"qwen3.7-plus (均衡主力·支持识图) · 按量计费"},
    {id:"qwen3.8-flash",name:"qwen3.8-flash (极速轻量) · 按量计费"},
    {id:"qwen-vl-max",name:"qwen-vl-max (兼容视觉) · 按量计费"}
  ]},
  {label:"--- 🇨🇳 Kimi / 硅基流动（按量计费）---",prov:"openai",url:"https://api.moonshot.cn/v1",items:[
    {id:"kimi-k3.1-pro",name:"kimi-k3.1-pro (Kimi旗舰·支持识图) · 按量计费"},
    {id:"kimi-k3",name:"kimi-k3 (K3多模态·支持识图) · 按量计费"},
    {id:"Qwen/Qwen2.5-VL-72B-Instruct",name:"硅基流动: Qwen2.5-VL-72B (视觉) · 按量计费"},
    {id:"deepseek-ai/DeepSeek-V3",name:"硅基流动: DeepSeek-V3 (文本) · 按量计费"}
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
    /* 通用代理地址随云同步一起恢复；aiProxyOff 只是「本机/云端」网络切换开关，也一起带上 */
    aiProxyOff:rem.aiProxyOff!==undefined?!!rem.aiProxyOff:!!loc.aiProxyOff,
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
/* V16.23 起不再按「国内域名」强制直连：一个通用代理覆盖全部供应商，国内接口同样可以走代理 */
/* 智谱 open.bigmodel.cn 实测：POST 响应与 OPTIONS 预检都不带 Access-Control-Allow-* 头，
   浏览器直连必然被跨域拦截（带无效 Key 能拿到 401，说明服务端可达、只是浏览器不放行）。
   所以智谱可单独给一个「专用代理前缀」字段作为覆盖，留空就沿用通用代理 */
const isZhipuHost=u=>/bigmodel\.cn/i.test(String(u||""));
/* Meta Muse 官方接口 api.meta.ai：与智谱一样，浏览器直连常被拦，统一走通用代理 */
const isMuseHost=u=>/meta\.ai|muse\.ai/i.test(String(u||""));
/* 这类主机未配代理时必然失败，状态条与诊断要直说，而不是干等超时 */
const isProxyOnlyHost=u=>isZhipuHost(u)||isMuseHost(u);
/* 选本次请求该用的代理：
   ── 通用代理沿用旧键 aiProxy（Gemini / ChatGPT / Meta Muse / 智谱 / DeepSeek 及所有 openai 兼容接口共用），
      用户之前填在这个键里的地址自动继承，不需要重新填写；
   ── aiProxyZhipu 只作智谱专用覆盖，留空就回落到通用代理；
   ── aiProxyOff=1 表示用户显式选了「本机网络直连」（切网络时不再清空地址，避免丢配置）。 */
function pickAiProxy(cfg,url){
  const c=cfg||{}, u=String(url||c.url||"");
  if(c.aiProxyOff) return {px:"",src:""};
  const zp=String(c.aiProxyZhipu||"").trim(), gp=String(c.aiProxy||"").trim();
  if(isZhipuHost(u)&&zp) return {px:zp,src:"zhipu"};
  if(gp) return {px:gp,src:"global"};
  return {px:"",src:""};
}
/* ---- 通道短期记忆（5 分钟）：记住上一轮真正走通的通道，避免每次调用都先撞一次坏通道 ----
   · 走通就记住 via（proxy / direct），下次优先用它；
   · 同一条通道连续失败 2 次就丢掉记忆，重新按「代理优先」探测；
   · 记忆过期（>5 分钟）自动失效，等同于重新探测。 */
const AI_ROUTE_TTL=5*60*1000;
var aiRouteMemo={};
function aiRouteKey(url,cfg){
  const c=cfg||{},h=(function(){try{return new URL(String(url||c.url||"")).host;}catch(e){return String(url||"").slice(0,40);}})();
  return h+"|"+String(c.aiProxy||"")+"|"+String(c.aiProxyZhipu||"");
}
function aiMemoGet(k){
  const m=aiRouteMemo[k];
  if(!m) return null;
  if(Date.now()-m.ts>AI_ROUTE_TTL){delete aiRouteMemo[k];return null;}
  return m;
}
function aiMemoWin(k,via){
  if(!k) return;
  const old=aiRouteMemo[k]||{};
  aiRouteMemo[k]={via:via,ts:Date.now(),fail:0,failVia:old.failVia||""};
  refreshAiBadges();
}
function aiMemoFail(k,via){
  if(!k) return;
  const m=aiRouteMemo[k]||{via:"",ts:0,fail:0};
  m.fail=(m.fail||0)+1; m.failVia=via; m.ts=Date.now();
  if(m.fail>=2){delete aiRouteMemo[k];}     /* 连续两次失败：清掉记忆，下次重新探测 */
  else aiRouteMemo[k]=m;
  refreshAiBadges();
}
/* 状态条用的一句话：本次会走哪条通道 + 上一次是否通（不用点开弹窗就能看见） */
function aiChanOf(cfg){
  const c=cfg||{},pk=pickAiProxy(c,c.url),memo=aiMemoGet(aiRouteKey(c.url,c));
  if(!pk.px) return {cls:isProxyOnlyHost(c.url)?"wn":"ok",txt:isProxyOnlyHost(c.url)?"直连（此接口直连会被拦，建议填通用代理）":"直连",px:""};
  const ok=memo&&memo.via==="proxy",bad=memo&&memo.failVia==="proxy"&&memo.fail>0&&!ok;
  return {cls:bad?"wn":"ok",txt:(pk.src==="zhipu"?"智谱专用代理":"通用代理")+(ok?"·可达":bad?"·上次不可达":"·未测"),px:pk.px};
}
function inferProviderUrl(mod){
  const m=String(mod||"").trim();
  if(/^(gpt-|o[134]-)/i.test(m)) return {prov:"chatgpt",url:""};
  if(/^gemini-/i.test(m)) return {prov:"gemini",url:""};
  if(/^muse-/i.test(m)) return {prov:"openai",url:"https://api.meta.ai/v1"};
  /* DeepSeek 统一走 qnaigc 的 OpenAI 兼容聚合网关（api.qnaigc.com/v1） */
  if(/^deepseek-(?!ai\/)/i.test(m)) return {prov:"openai",url:"https://api.qnaigc.com/v1"};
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
  const url=(c.url||inferProviderUrl(mod).url||"https://api.qnaigc.com/v1").trim().replace(/\/$/,"");
  const key=(loadBucketKey(prov,url)||c.key||"").trim();
  const aiProxy=String(c.aiProxy||"").trim();
  /* 智谱专用代理：智谱不支持浏览器跨域，填了就一定走它（优先于全局代理） */
  const aiProxyZhipu=String(c.aiProxyZhipu||"").trim();
  /* aiProxyOff：切到「本机网络」时置 1，地址保留不清空 */
  return {prov,mod,url,key,aiProxy,aiProxyZhipu,aiProxyOff:!!c.aiProxyOff,bucket:keyBucket(prov,url)};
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
/* 路由计划（最多两条，不重复同一地址）：
   ── 配了通用/智谱代理：默认「代理优先」，代理不通自动回退直连；
   ── 5 分钟内记住了「直连走通」，就先直连，避免反复撞代理；
   ── 没配代理：只有直连一条，智谱/Muse 会由诊断层直说必须填代理。 */
function planAiRoutes(rawEp,cfg,prov){
  const {px,src}=pickAiProxy(cfg,rawEp);
  const proxied=px?applyAiProxy(rawEp,px,prov):"";
  const hasProxy=!!(proxied&&proxied!==rawEp);
  const direct={ep:rawEp,via:"direct",src:""};
  if(!hasProxy) return [direct];
  const proxyRt={ep:proxied,via:"proxy",src};
  const memo=aiMemoGet(aiRouteKey(rawEp,cfg));
  if(memo&&memo.via==="direct") return [direct,proxyRt];
  return [proxyRt,direct];
}
function refreshAiBadges(){
  const ac=getActiveAiCfg(), hasK=!!ac.key, ch=aiChanOf(ac);
  const tag=` · <span class="${ch.cls}">🌐 ${esc(ch.txt)}</span>`;
  const gs=$("gaiCurModTxt"); if(gs) gs.innerHTML=`<strong>${esc(ac.mod)}</strong>${tag} <span class="${hasK?"bok":"bwn"}">${hasK?"Key已就绪":"未填Key"}</span>`;
  const rb=$("roleCurModTxt"); if(rb) rb.innerHTML=`当前全局AI：<strong>${esc(ac.mod)}</strong>${tag} <span class="${hasK?"bok":"bwn"}">${hasK?"就绪":"未填Key"}</span>`;
  const cb=$("chatAiModBtn"); if(cb) cb.textContent=`🤖 ${ac.mod}${ac.key?"":" (未填Key)"}`;
  renderAcChanLine();
}
/* 模型配置区顶部那行「本次通道」：通用代理 / 智谱专用代理 / 直连 + 是否可达 */
function renderAcChanLine(){
  const el=$("acChanLine"); if(!el) return;
  const ac=getActiveAiCfg(), ch=aiChanOf(ac), pk=pickAiProxy(ac,ac.url);
  el.className="mb "+(ch.cls==="wn"?"w":"ok");
  el.style.fontSize="12px"; el.style.marginBottom="6px";
  el.innerHTML=`本次通道：<strong>${esc(ch.txt)}</strong>${pk.px?`（${pk.src==="zhipu"?"智谱专用覆盖":"通用代理"}）`:""} ｜ 通用代理：<code>${esc(String(ac.aiProxy||"").trim()||"未填")}</code>`;
}
function openAiCfg(){
  let m=$("aiCfgM");
  if(!m){
    m=document.createElement("div"); m.id="aiCfgM"; m.className="mbk hidden"; m.style.zIndex="1150";
    m.innerHTML=`<div class="md" style="max-width:780px">
      <div class="mdh" style="background:linear-gradient(90deg,#1e3a5f,#0284c7)"><h3>🔑 全局 AI 模型与接口中心（全站共用 · 测试延迟 · 云端代理）</h3><button class="mdc" onclick="cls('aiCfgM')">✕</button></div>
      <div class="mdb">
        <div class="mb ok" style="margin-bottom:2px">选好模型与 Key 保存后，<strong>全站所有 AI 功能</strong>（含阅读器）共用此配置，并随云同步自动备份！</div>
        <div id="acChanLine" class="mb ok" style="font-size:12px;margin-bottom:6px">本次通道：读取中…</div>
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
                <span>接口 Base URL（DeepSeek 走 qnaigc 网关 / Meta Muse / 各家兼容接口）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.meta.ai/v1','muse-spark-1.3')">Meta Muse</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.qnaigc.com/v1','deepseek-flash')">DeepSeek(qnaigc)</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://open.bigmodel.cn/api/paas/v4','glm-5.4')">智谱GLM</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://dashscope.aliyuncs.com/compatible-mode/v1','qwen4-max')">阿里百炼</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.moonshot.cn/v1','kimi-k3.1-pro')">Kimi</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.siliconflow.cn/v1','Qwen/Qwen2.5-VL-72B-Instruct')">硅基流动</button>
                </span>
              </label>
              <input id="acUrl" placeholder="https://api.qnaigc.com/v1  或  https://api.meta.ai/v1  或你的中转网关/v1" />
            </div>
            <div class="fgr full" id="acProxyB">
              <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span>🌐 通用 AI 代理前缀（<b>Gemini / ChatGPT / Meta Muse / 智谱 / DeepSeek 及所有兼容接口都走它</b>；留空=直连）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" id="acProxyTestBtn" class="btn a" style="padding:1px 7px;font-size:11px" onclick="testAiProxy()">🧪 测试通用代理</button>
                </span>
              </label>
              <input id="acProxy" placeholder="https://你的代理域名   （只填根域名也行）" />
              <div id="acProxyRes" style="font-size:11.5px;color:#475569;margin-top:3px;line-height:1.5">支持 5 种写法：根域名 / <code>?url=</code> / <code>?url={url}</code> / <code>{url}</code> / 路径式（前缀已带 <code>/api/paas/v4</code>）。只填根域名时，Gemini 走 <code>/gemini</code>、ChatGPT 走 <code>/openai</code>、其余走 <code>?url=</code>；想让全部供应商统一同一个形态，就写成 <code>https://你的域名/?url={url}</code>。原来填在这里的地址会自动继承，不用重填。</div>
            </div>
            <div class="fgr full" id="acZpB">
              <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span>🇨🇳 智谱 GLM 专用代理前缀（<b>可选覆盖</b>；留空就用上面的通用代理）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn w" style="padding:1px 7px;font-size:11px" onclick="openZpGuide()">📖 部署指引 / 复制 Worker 代码</button>
                </span>
              </label>
              <input id="acProxyZhipu" placeholder="留空即可（用通用代理）；确有独立智谱 Worker 时才填" />
              <div style="font-size:11.5px;color:#9a3412;margin-top:3px;line-height:1.55">智谱官方接口 <code>open.bigmodel.cn</code> 不带 CORS 放行头，浏览器直连必被拦（<b>不是 Key 的问题</b>）：只要上面的通用代理可用，这里留空就行。若通用代理不支持转发智谱，再点「部署指引」按 5 步把 <code>worker_zhipu.js</code> 传到 Cloudflare，把地址填这里作为覆盖。</div>
            </div>
          </div>
          <div style="font-size:11.5px;color:#64748b;margin-top:6px;line-height:1.6">
            💡 <strong>通道：</strong>配了「通用代理」后，Gemini / ChatGPT / Meta Muse / 智谱 / DeepSeek 全部默认走它；代理不通会自动回退直连，直连不通也会回退代理，最多两条、不重复同一地址。走通的通道会记 5 分钟，避免每次都先撞坏通道。<br>
            💡 <strong>Meta Muse：</strong>官方 Key（dev.meta.ai）选 <code>Meta Muse</code>；用开源 <code>muse2api</code> 反代则把网关地址填进 Base URL 并选 <code>muse-spark</code>。<br>
            💡 <strong>DeepSeek：</strong>Base URL 统一为 <code>https://api.qnaigc.com/v1</code>（OpenAI 兼容聚合网关），模型名若与网关不同，直接在「当前使用模型 ID」手改。<br>
            💡 <strong>计费标注：</strong>模型名末尾的「· 免费 / · 付费 / · 按量计费 / · 需额度」表示计费方式，便于一眼分辨。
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
  if($("acProxyRes")) $("acProxyRes").innerHTML='支持 5 种写法：根域名 / <code>?url=</code> / <code>?url={url}</code> / <code>{url}</code> / 路径式（前缀已带 <code>/api/paas/v4</code>）。只填根域名时，Gemini 走 <code>/gemini</code>、ChatGPT 走 <code>/openai</code>、其余走 <code>?url=</code>；想让全部供应商统一同一个形态，就写成 <code>https://你的域名/?url={url}</code>。原来填在这里的地址会自动继承，不用重填。';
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
  $("acProxyB")?.classList.remove("hidden");   /* 通用代理对所有供应商生效，不再按平台隐藏 */
  /* V16.24：智谱专用代理框只在「当前真的用智谱」时出现，选别的平台就收起来，
     也不再参与请求（pickAiProxy 里本来就只对智谱主机生效） */
  const zpOn=isZhipuHost(curUrl)||/^glm-/i.test($("acMod").value.trim());
  $("acZpB")?.classList.toggle("hidden",!zpOn);
  const cur=$("acMod").value.trim(), sel=$("acModSel");
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:"";
  acSyncKey();
}
async function svAiCfg(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("acProv").value, mod=$("acMod").value.trim(), key=$("acKey").value.trim(), url=$("acUrl").value.trim().replace(/\/$/,""), aiProxy=($("acProxy")?.value||"").trim(), aiProxyZhipu=($("acProxyZhipu")?.value||"").trim();
  if(!mod) return alert("请填写模型 ID");
  if(isZhipuHost(url)&&!aiProxy&&!aiProxyZhipu) toast("⚠ 智谱不支持浏览器直连：通用代理与智谱专用代理都没填，调用必然失败");
  const keys=c.keys||{}; keys[keyBucket(prov,url)]=key;
  /* aiProxyOff 归零：手工保存配置即视为「走代理」；通用代理地址与 Key 一起进 AES 密文随云同步 */
  localStorage.setItem("sop_gai_cfg",JSON.stringify({prov,mod,key,url,aiProxy,aiProxyZhipu,aiProxyOff:false,keys}));
  await refreshAiCfgEncCache();
  cls("aiCfgM"); refreshAiBadges();
  if(cView==="chat"&&typeof renderChatView==="function") renderChatView();
  autoP();
  toast(`✅ 已保存 ${mod}${aiProxy?" · 共用通用代理":" · 未配代理(直连)"}`);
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
  const viaTxt=pkTest.px?`经${pkTest.src==="zhipu"?"智谱专用代理":"通用代理"}`:"直连";
  btn.disabled=1; btn.textContent="⏳ 测速中...";
  resBox.className="mb ok"; resBox.textContent=`⏳ 正在测试 ${mod}（${viaTxt}）...`;
  resBox.classList.remove("hidden");
  const t0=Date.now();
  try{
    const ans=await callGai("请只回复两个字母：OK",[],{
      expectJson:false,think:"LOW",noRetry:true,
      overrideCfg:{prov,mod,url,key,aiProxy,aiProxyZhipu,bucket:keyBucket(prov,url)}
    });
    const ms=Date.now()-t0;
    resBox.className="mb ok";
    resBox.innerHTML=`✅ 通！${ms} ms ｜ ${viaTxt} ｜ 回复：${esc(cleanTxt(ans).slice(0,30)||"OK")}`;
  }catch(e){
    const ko=e.ko||"";
    const head={cors:"跨域被拦（不是 Key 的问题）",key:"Key 无效/过期",balance:"余额或额度不足",model:"模型 ID 不可用",region:"出口地区受限",rate:"频率限制(429)",server:"服务端异常",timeout:"超时",net:"代理/网络不可达"}[ko]||"连接失败";
    const act=(ko==="cors"||ko==="net")
      ? `<button class="btn w" style="padding:2px 8px" onclick="testAiProxy()">🧪 测通用代理</button>`
      : `<button class="btn p" style="padding:2px 8px" onclick="openAiCfg()">🔑 改配置</button>`;
    resBox.className="mb w";
    resBox.innerHTML=`❌ ${head}：${esc(String(e.message||"").slice(0,110))}<div style="margin-top:6px">${act}</div>`;
  }finally{btn.disabled=0;btn.textContent="🔍 测试连接 & 测延迟"; renderAcChanLine();}
}

/* 🧪 测试通用代理：返回是否可达、耗时、HTTP 状态、返回是否正常
   —— 会测两种转发形态：① ?url= 形态（其它供应商走这个）② /gemini 子路径形态（只填根域名时 Gemini 走这个），
      任一能拿到上游响应就说明代理可用，并告诉用户通的是哪一种。 */
function probeOne(ep,label){
  return new Promise(function(resolve){
    const t0=Date.now();
    const ctl=new AbortController(), tm=setTimeout(function(){try{ctl.abort();}catch(e){}},9000);
    fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"glm-4.7-flash",messages:[{role:"user",content:"ping"}],max_tokens:1}),signal:ctl.signal})
      .then(function(r){clearTimeout(tm);return r.text().then(function(t){
        /* V16.27：以前只要「能拿到响应」就算通过，于是把 Supabase 项目地址填成代理也会显示 ✅ 可达，
           实际调用却报 Unexpected token 'O'（它回的是纯文本 OK - Supabase…）。现在按内容判断。 */
        const raw=String(t||"");
        const sniff=raw.trim();
        const looksJson=/^[\[{]/.test(sniff)&&/"(choices|candidates|error|message|detail|code)"/.test(sniff);
        if(!looksJson){
          const why=/supabase/i.test(raw)
            ? "这个地址是 Supabase，不是 AI 中转（它回的是："+sniff.slice(0,40)+"）"
            : (/<html|<!doctype/i.test(sniff) ? "代理返回的是网页 HTML，说明地址指错了地方" : "代理返回的不是接口数据："+sniff.slice(0,60));
          resolve({ok:false,ms:Date.now()-t0,status:r.status,snippet:why,ep:ep,label:label,notJson:true});
          return;
        }
        resolve({ok:true,ms:Date.now()-t0,status:r.status,snippet:raw.slice(0,140),ep:ep,label:label});
      }).catch(function(){resolve({ok:true,ms:Date.now()-t0,status:r.status,snippet:"",ep:ep,label:label});});})
      .catch(function(e1){clearTimeout(tm);
        const c2=new AbortController(), t2=setTimeout(function(){try{c2.abort();}catch(e){}},6000);
        fetch(ep,{method:"OPTIONS",signal:c2.signal})
          .then(function(r2){clearTimeout(t2);resolve({ok:true,ms:Date.now()-t0,status:r2.status,snippet:"OPTIONS 预检通过（POST 被上游拒绝，多为模型或 Key 问题）",ep:ep,label:label});})
          .catch(function(){clearTimeout(t2);resolve({ok:false,ms:Date.now()-t0,status:0,snippet:String((e1&&e1.message)||e1||"无法连接").slice(0,140),ep:ep,label:label});});
      });
  });
}
async function probeProxy(px){
  if(!px) return {ok:false,ms:0,status:0,snippet:"没填代理地址"};
  const targetZ="https://open.bigmodel.cn/api/paas/v4/chat/completions";
  const targetG="https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";
  const epZ=applyAiProxy(targetZ,px,"openai");
  const epG=applyAiProxy(targetG,px,"gemini");
  const r1=await probeOne(epZ,"?url= 形态");
  if(r1.ok) return r1;
  if(epG&&epG!==epZ){
    const r2=await probeOne(epG,"/gemini 子路径形态");
    if(r2.ok) return r2;
  }
  return r1;
}
async function testAiProxy(){
  const el=$("acProxyRes"), btn=$("acProxyTestBtn");
  const px=($("acProxy")?.value||"").trim();
  if(!px){ if(el){el.style.color="#9a3412";el.textContent="先把通用代理地址填进上面的输入框（只填根域名也行），再点测试";} return; }
  if(btn){btn.disabled=1;btn.textContent="⏳ 测试中...";}
  if(el){el.style.color="#0369a1";el.textContent="⏳ 正在经代理访问上游…";}
  const r=await probeProxy(px);
  if(el){
    if(r.ok){
      el.style.color="#166534";
      el.innerHTML=`✅ 代理可达 · 耗时 <strong>${r.ms} ms</strong> · HTTP ${r.status} ｜ 通的是 ${esc(r.label||"默认形态")}<br><span style="color:#64748b">转发地址：<code>${esc(String(r.ep||"").slice(0,140))}</code></span>`;
    }else{
      el.style.color="#991b1b";
      el.innerHTML=`❌ 不可达（${r.ms} ms）：${esc(r.snippet)}<br><span style="color:#64748b">检查：代理域名是否能在浏览器直接打开、Worker 是否已部署、是否只填了根域名（会自动补 <code>?url=</code>）</span>`;
    }
  }
  if(btn){btn.disabled=0;btn.textContent="🧪 测试通用代理";}
  renderAcChanLine();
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

/* ============ 统一错误诊断：每类只给一句结论 + 一个动作，不再长篇 ============ */
function diagAiErr(e,ctx){
  const c=ctx||{}, mod=c.mod||"", cfgUrl=c.url||"";
  const ep=(e&&e.failedEp)||cfgUrl;
  const zhipu=isZhipuHost(cfgUrl)||isZhipuHost(ep);
  const muse=isMuseHost(cfgUrl)||isMuseHost(ep);
  const E=(e instanceof Error)?e:new Error(String(e||"未知错误"));
  const status=Number(E.status||0);
  const txt=String((E.message||"")+" "+(E.raw||"")).slice(0,4000);
  const hasProxy=!!pickAiProxy(c,cfgUrl).px;
  const tried=Array.isArray(c.routes)?c.routes.map(r=>r.via==="proxy"?"代理":"直连").join("→"):"";
  const set=(ko,hint,msg)=>{E.ko=ko;if(hint)E.hint=hint;if(msg)E.message=msg;return E;};

  /* 0) 超时 / 被取消：与跨域区分开 */
  if(E.name==="AbortError"||/超时/.test(String(E.message||""))) return set("timeout","减少图片张数或换更快模型（glm-5.3-flash / gemini-3.8-flash），也可再点一次「🧪 测通用代理」看通道");
  /* 1) status 0：浏览器根本没拿到响应（跨域被拦 / 断网 / 代理地址写错） */
  if(!status){
    if(zhipu) return set("cors",hasProxy?'代理没生效：浏览器直接打开代理地址应返回 {"ok":true,"worker":"universal"}':'智谱必须走代理：点「部署指引」5 步部署 worker_zhipu.js，把地址填进通用代理'
      ,`${E.message} —— 智谱不带 CORS 头，浏览器直连必被拦（换 Key 没用）`);
    if(muse) return set("cors",hasProxy?"代理不可达：确认代理域名能在浏览器直接打开（只填根域名也行）":"Meta Muse 需要代理：填好通用代理再试（api.meta.ai 直连常被拦）"
      ,`${E.message} —— api.meta.ai 没返回任何响应`);
    return set("net",hasProxy?"代理不可达：确认代理域名能打开；只填根域名也行":"请求没到服务端：检查网络与 Base URL（是否少 /v1）"
      ,`${E.message} —— 未收到响应${tried?"（已试 "+tried+"）":""}`);
  }
  /* 1.5) 代理地址根本不是 AI 中转：返回纯文本（典型是 Supabase 的 "OK - Supabase…"） */
  if(/supabase/i.test(txt)||/(is not valid JSON|Unexpected token)/i.test(txt))
    return set("proxy",hasProxy?"去 Cloudflare Workers 部署产品包里的 worker_zhipu.js，把 Worker 根地址（https://xxx.workers.dev）填进「通用代理」；Supabase 项目地址、网盘/图床地址都不能当中转":"填一个可用的通用代理（Cloudflare Worker），智谱不带 CORS 头，浏览器直连必失败"
      ,`${E.message} —— 代理回的不是接口数据，说明这个地址不是 AI 中转`);
  /* 2) 401：Key 过期 / 不对 / 与平台不匹配 */
  if(status===401||/身份验证失败|令牌已过期|token.*(expired|invalid)|unauthor|invalid.*api.*key|authentication/i.test(txt))
    return set("key","去平台复制新 Key 粘贴保存（智谱 Key 形如 32位.随机串）",`${E.message} —— Key 无效/过期，或与当前 Base URL 不匹配`);
  /* 3) 余额 / 额度不足 */
  if(/1113|1302|1303|余额|欠费|额度不足|insufficient|quota|balance|arrears|billing/i.test(txt)||status===402)
    return set("balance","充值，或换免费档（Gemini 全系 / glm-4.7-flash）",`${E.message} —— 余额或额度不足`);
  /* 4) 模型不存在 / 无权限 */
  if(status===404||/1211|1213|模型不存在|invalid.*model|model.*not.*(exist|found)|no such model/i.test(txt))
    return set("model",`网关模型名可能与官方不同：可在「当前使用模型 ID」手改，智谱识图用 glm-5v-turbo / glm-5.4 / glm-4v-plus`,`${E.message} —— 模型「${mod}」不可用`);
  /* 5) 地区受限 */
  if(status===403||/country|region|territory|地区|not available in your/i.test(txt))
    return set("region","换代理节点，或改用国内模型（qnaigc 的 DeepSeek / 百炼）");
  if(status===429) return set("rate","等 10 秒再试，或换一个模型");
  if(status>=500) return set("server","稍后重试；反复出现说明代理转发失败");
  return E;
}

/* 该不该换下一条路由：只有「完全没连上」或「代理自己拒绝/转发失败」才换，业务错误直接抛给诊断层 */
function routeSwitchable(e,rt){
  if(!e||e.name==="AbortError") return false;
  const st=Number(e.status||0);
  if(!st) return true;                                     /* 跨域/断网/代理挂掉 */
  if(rt.via==="proxy"&&(st===403||st===404||st===405||st===407)) return true;  /* 代理不转发这个主机 */
  if(rt.via==="proxy"&&st>=500) return true;                /* 代理转发失败 */
  return false;
}
async function postRouted(routes,headers,mkBody,prov,mod,onUp,onWait,noRetry,memoKey){
  let lastErr=null;
  for(let i=0;i<routes.length;i++){
    const rt=routes[i];
    try{
      let out=null;
      try{out=await postWithRetry(rt.ep,headers,mkBody(0),prov,mod,onUp,onWait,noRetry);}
      catch(e1){
        if(e1&&e1.status===400){
          try{out=await postWithRetry(rt.ep,headers,mkBody(1),prov,mod,onUp,onWait,noRetry);}
          catch(e2){
            if(e2&&e2.status===400) out=await postWithRetry(rt.ep,headers,mkBody(2),prov,mod,onUp,onWait,noRetry);
            else throw e2;
          }
        }else throw e1;
      }
      if(memoKey) aiMemoWin(memoKey,rt.via);     /* 记住走通的通道，5 分钟内优先用它 */
      return out;
    }catch(e){
      lastErr=e||new Error("请求失败");
      lastErr.failedVia=rt.via; lastErr.failedEp=rt.ep;
      if(memoKey) aiMemoFail(memoKey,rt.via);
      const next=routes[i+1];
      if(!next||!routeSwitchable(lastErr,rt)) throw lastErr;
    }
  }
  throw lastErr||new Error("请求失败");
}

/* ============ 通用代理一键入口：部署指引 + 复制 Worker 代码 ============ */
function openZpGuide(){
  let m=$("zpGuideM");
  if(!m){
    m=document.createElement("div"); m.id="zpGuideM"; m.className="mbk hidden"; m.style.zIndex="1300";
    m.innerHTML=`<div class="md" style="max-width:780px">
      <div class="mdh" style="background:linear-gradient(90deg,#7c2d12,#b45309)"><h3>🧩 通用 AI 代理部署指引（Cloudflare Worker · 免费 · 5 步）</h3><button class="mdc" onclick="cls('zpGuideM')">✕</button></div>
      <div class="mdb">
        <div class="mb w" style="margin-bottom:8px">实测结论：<code>open.bigmodel.cn</code> 的 POST 响应和 OPTIONS 预检都<strong>不带</strong> <code>Access-Control-Allow-Origin</code>，所以浏览器里直连一定被跨域拦截（带无效 Key 能拿到 401，说明服务端本身可达）。<strong>智谱只能经代理中转，这是唯一解法；本 Worker 同时放行 Meta Muse / Gemini / OpenAI / DeepSeek(qnaigc) / 百炼 / Kimi / 硅基流动，一个地址就够用。</strong></div>
        <ol style="font-size:12.5px;line-height:1.9;padding-left:18px;margin:0">
          <li>浏览器打开 <code>https://dash.cloudflare.com</code> 注册/登录（免费账号就够）</li>
          <li>左侧 <strong>Workers &amp; Pages</strong> → <strong>Create</strong> → <strong>Worker</strong> → 起名（如 <code>glm-proxy</code>）→ <strong>Deploy</strong></li>
          <li>点 <strong>Edit code</strong>，把项目根目录 <code>worker_zhipu.js</code> 全文粘进去（下面点「📋 复制 Worker 代码」自动复制）</li>
          <li>右上 <strong>Deploy</strong> 部署 → 复制得到的地址，形如 <code>https://glm-proxy.你的账号.workers.dev</code></li>
          <li>回到【🔑 全局 AI 设置】，填进 <strong>通用 AI 代理前缀</strong>（建议写 <code>https://xxx.workers.dev/?url={url}</code>，全部供应商统一走同一种转发形态；只写根域名也行）→ 保存 → 点「🧪 测试通用代理」</li>
        </ol>
        <div style="font-size:12px;color:#64748b;margin:8px 0;line-height:1.6">自检：浏览器直接打开 Worker 地址应返回 <code>{"ok":true,"worker":"universal"}</code>；返回 404 或脚本报错说明代码没粘全。免费额度约 10 万次/天，识图够用；Worker 会自动放行 CORS 并透传流式响应。</div>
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
    xhr.timeout=120000;   /* 单次请求最多等 2 分钟，避免长时间卡住 */
    xhr.upload.onprogress=ev=>{if(ev.lengthComputable&&typeof onUp==="function")onUp(ev.loaded,ev.total);};
    xhr.upload.onloadend=()=>{if(!upDone){upDone=true;startWait();}};
    xhr.onprogress=ev=>{recv=ev.loaded;};
    xhr.onerror=()=>{stop();const e=new Error("网络请求失败（连接中断、被跨域拦截或代理不可达）");e.status=0;e.ep=url;e.isZhipu=isZhipuHost(url);
      /* 一句话提示，不再长篇：智谱/Muse 直说必须走代理，其它只说查代理域名或 Base URL */
      e.hint=isZhipuHost(url)?"智谱必须走代理：把 Cloudflare Worker 地址填进【通用代理】（项目根目录 worker_zhipu.js 可直接部署）"
        :(isMuseHost(url)?"Meta Muse 建议走通用代理：填好代理地址（只填根域名也行）再试"
        :"检查网络或 Base URL；若填了代理，先在浏览器直接打开代理域名确认可达");
      rej(e);};
    xhr.ontimeout=()=>{stop();const e=new Error("请求超时（120秒未返回）");e.hint="减少图片张数，或换更快模型（gemini-3.8-flash / glm-5.3-flash）";rej(e);};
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
  const {prov,mod,url,key,aiProxy,aiProxyZhipu,aiProxyOff,bucket}=opts.overrideCfg||getActiveAiCfg();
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
    const routes=planAiRoutes(rawEp,{url,aiProxy,aiProxyZhipu,aiProxyOff},prov);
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
    try{respText=await postRouted(routes,{"Content-Type":"application/json"},mkBody,prov,mod,onUp,onWait,opts.noRetry,aiRouteKey(rawEp,{aiProxy,aiProxyZhipu,aiProxyOff}));}
    catch(e0){throw diagAiErr(e0,{prov,mod,url,aiProxy,aiProxyZhipu,aiProxyOff,routes});}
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
  const routes=planAiRoutes(rawEp,{url,aiProxy,aiProxyZhipu,aiProxyOff},prov);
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
  try{respText=await postRouted(routes,hdr,mkOai,prov,mod,onUp,onWait,opts.noRetry,aiRouteKey(rawEp,{aiProxy,aiProxyZhipu,aiProxyOff}));}
  catch(e0){throw diagAiErr(e0,{prov,mod,url,aiProxy,aiProxyZhipu,aiProxyOff,routes});}
  let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("接口返回不是合法 JSON");e2.raw=respText;throw e2;}
  if(d.error){const e2=new Error(d.error.message||"接口返回错误");e2.raw=respText;throw e2;}
  const mc=d.choices?.[0]?.message?.content;
  return Array.isArray(mc)?mc.map(x=>x.text||"").join(""):String(mc||"");
}

/* 启动时尝试用云端密文恢复本机 AI 配置（本机已有配置则自动跳过） */
setTimeout(function(){ try{ restoreAiCfgFromEnc(false); }catch(e){} }, 2000);
