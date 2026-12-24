const VERSION_LOGS=[
  {v:"V14.5",d:"2026-12-24",items:[
    "自动屏蔽旧版【Gemini 全能 AI 识图 1.2.0/1.2.1】插件劫持并修复强制卸载（不影响 Supabase 等其他插件）",
    "Gemini 全面优化：2048px 高清智能压缩防超时、MEDIA_RESOLUTION_HIGH 高清读图、thinkingLevel 提速防 MAX_TOKENS 截断、HTTP 400 自动降级重试",
    "ChatGPT 全面优化：适配 GPT-6 系列参数(max_completion_tokens / reasoning_effort / 避开 temperature 400 冲突)、补充 gpt-6.2-astra、开启 image_url detail:high 高清读表与 json_object 约束",
    "一页多表制浆手写台账专项：多图逐张识别防漏、防止损纸/面/底浆错填进纸机层、优化【手工烟/黄金叶】智能匹配工艺单",
    "新增【识别预览核对 → 确认入库】：识别完先展示核对表并允许逐条改选目标工艺单，确认后再写入库并同步云端"
  ]},
  {v:"V14.4",d:"2026-12-22",items:["识图日期不再误判：图片无年份时统一按当前日期(月/日仍保留)，彻底修掉识别成 2023 年的问题","生产记录班次补全：提示词强制逐段提取早/中/夜三班，识别不足 3 条时自动二次复核补漏","AI识图弹窗新增【补充文字信息】输入框，文字与图片一并发给 AI 共同分析","AI顾问输出改为按字段逐项填充(结论/分块分析/工艺参数/生产数据)，自动清理连字符、星号、井号等格式标记","分析类内容统一进【预测分析】页面，识别出的工艺要素与实际生产数据在【实际生产】页面按表格分栏排版"]},
  {v:"V14.3",d:"2026-12-22",items:["将【🧪 湿部化工百科】直接内置进主框架(框架与数据依然分离并自动云同步)，不再怕换网址丢失","AI识图与AI顾问的模型下拉框直接平铺全部 ChatGPT / Gemini / 国内模型，选模型自动切平台，不再隐藏ChatGPT"]},
  {v:"V14.2",d:"2026-12-22",items:["全面美化【💬 AI顾问】气泡界面，取消多余勾选框，顶部工艺单默认为空(纯问答)","所有图片/文件区支持鼠标直接拖放添加，并新增读取进度条与显眼的分析进度条+3行滚动日志"]},
  {v:"V14.1",d:"2026-12-22",items:["新增 ChatGPT / OpenAI 官方接口直连与 429 额度用尽中文提醒"]},
  {v:"V14.0",d:"2026-12-22",items:["新增可点击的版本日志、生产记录多班次智能匹配、AI顾问多对话窗口、AI岗位分析及带时间前缀的【🔄 AI更新分析】"]},
  {v:"V1.0~V13.1",d:"2026-12-21",items:["HTML/CSS/JS分离、手机100dvh底部防遮挡、纯框架化、云端打包同步、纸病库与改纸分析"]}
];

/* ============ V14.5 防止旧版 1.2.0/1.2.1 识图插件劫持主体 ============ */
const isLegacyGaiPlg=p=>{
  const id=String((p&&p.id)||""), nm=String((p&&p.name)||"");
  return id==="plg_gemini_ai_pro"||/Gemini\s*全能\s*AI\s*识图/.test(nm);
};
(function protectFromLegacyPlugin(){
  const rawRunAll=window.runAllPlgs;
  window.runAllPlgs=function(){
    const oldBtn=$("btnGai"); if(oldBtn) oldBtn.remove();
    const on=(typeof getPlgs==="function"?getPlgs():[]).filter(p=>p.on!==false);
    if(!on.length) return;
    const bad=[];
    on.forEach(p=>{
      if(isLegacyGaiPlg(p)){
        if(typeof plgLog==="function") plgLog(p.name,"已由 V14.5 主程序接管(自动跳过旧版劫持)");
        return;
      }
      try{
        new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});
        if(typeof plgLog==="function") plgLog(p.name,null);
      }catch(e){
        if(typeof plgLog==="function") plgLog(p.name,e);
        bad.push(p.name);
        console.error("插件错:"+p.name,e);
      }
    });
    if(bad.length) toast("⚠ 插件执行出错："+bad.join("、"));
  };
  window.delPlg=function(idOrName){
    const ls=getPlgs();
    const hit=ls.find(x=>x.id===idOrName||x.name===idOrName);
    if(!confirm("卸载"+(hit?"《"+hit.name+"》":"该插件")+"？")) return;
    svPlgs(ls.filter(x=>x.id!==idOrName&&x.name!==idOrName&&!(hit&&x.name===hit.name)));
    const oldBtn=$("btnGai"); if(oldBtn) oldBtn.remove();
    rPlgL(); runAllPlgs(); if(typeof plgSync==="function") plgSync();
    toast("已卸载"+(hit?"《"+hit.name+"》":""));
  };
  window.purgeLegacyGaiPlg=function(){
    const ls=getPlgs().filter(p=>!isLegacyGaiPlg(p));
    svPlgs(ls);
    const oldBtn=$("btnGai"); if(oldBtn) oldBtn.remove();
    rPlgL(); runAllPlgs(); if(typeof plgSync==="function") plgSync();
    toast("✅ 已强力清理旧版 AI 识图插件");
  };
  window.rPlgL=function(){
    const ls=getPlgs();
    const hasLegacy=ls.some(isLegacyGaiPlg);
    const banner=hasLegacy?`<div class="mb w" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>检测到旧版 1.2.x 识图插件（V14.5 已自动屏蔽其劫持，建议彻底删除）</span><button class="btn d" onclick="purgeLegacyGaiPlg()">🧹 一键强制卸载</button></div>`:"";
    $("plgList").innerHTML=banner+(ls.length?ls.map(p=>{
      const leg=isLegacyGaiPlg(p), key=p.id||p.name;
      return `<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px"><div><strong>${esc(p.name)}</strong>${p.ver?` <span class="rt">v${esc(p.ver)}</span>`:""}${leg?` <span class="bwn">已由V14.5接管</span>`:""}<div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div style="flex-shrink:0">${leg?"":`<button class="btn" onclick="togPlg('${esc(key)}')">${p.on===false?"启用":"停用"}</button> `}<button class="btn d" onclick="delPlg('${esc(key)}')">卸载</button></div></div>`;
    }).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>");
  };
  // 顺手同步页面标题版本显示
  document.title="造纸工艺智能云台账 V14.5";
  document.querySelectorAll(".ver-btn").forEach(b=>b.textContent="V14.5 ▾");
})();

/* ============ V14.5 解析、图片高清压缩与规范化工具 ============ */
function parseJson(t){
  const raw=strip(t||"");
  try{return JSON.parse(raw);}catch(e){}
  const tryRepair=s=>{
    const fixed=String(s).replace(/,\s*([}\]])/g,"$1").trim();
    return JSON.parse(fixed);
  };
  const fi=raw.search(/[\{\[]/), li=Math.max(raw.lastIndexOf("}"),raw.lastIndexOf("]"));
  if(fi>=0&&li>fi){
    const sub=raw.slice(fi,li+1);
    try{return JSON.parse(sub);}catch(e){try{return tryRepair(sub);}catch(e2){}}
  }
  const mO=raw.match(/\{[\s\S]*\}/), mA=raw.match(/\[[\s\S]*\]/);
  const cand=mO?mO[0]:(mA?mA[0]:raw);
  try{return JSON.parse(cand);}catch(e){return tryRepair(cand);}
}

// 图片智能高清压缩（长边限制 2048px，保持手写小字锐利同时把体积从 5MB 压到 ~350KB 防超时）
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
      const long=Math.max(w,h), approxKb=(dataUrl.length*0.75)/1024;
      if(long<=maxEdge&&approxKb<=850){_imgPrepCache.set(ck,dataUrl);res(dataUrl);return;}
      const sc=long>maxEdge?(maxEdge/long):1;
      const cw=Math.max(1,Math.round(w*sc)), ch=Math.max(1,Math.round(h*sc));
      const cv=document.createElement("canvas"); cv.width=cw; cv.height=ch;
      const ctx=cv.getContext("2d");
      ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,cw,ch);
      ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
      ctx.drawImage(img,0,0,cw,ch);
      const out=cv.toDataURL("image/jpeg",quality);
      const finalUrl=out.length<dataUrl.length?out:dataUrl;
      _imgPrepCache.set(ck,finalUrl);
      res(finalUrl);
    };
    img.onerror=()=>res(dataUrl);
    img.src=dataUrl;
  });
}
async function prepImgsForAi(list){
  const out=[];
  for(const u of (list||[])) out.push(await prepImgForAi(u));
  return out;
}

// 生产班次记录逐字段清洗（空值不臆造、文本去符号、日期归到当前年）
function normRec(raw,tm,extra){
  const r=raw||{},cs=v=>cleanTxt(v);
  const date=normDate(r.date);
  const shift=normShift(r.shift||(String(r.label||"").match(/(早|中|夜|白|晚)班?/)||[])[0]);
  const p=r.pmSummary||{}, g=r.pulpLog||{}, l=r.labResults||{};
  const pmSummary={speed:cs(p.speed),coat:cs(p.coat),calender:cs(p.calender),press:cs(p.press),rod:cs(p.rod),plyConc:cs(p.plyConc),moisture:cs(p.moisture),basisWt:cs(p.basisWt),thickness:cs(p.thickness),dryers:cs(p.dryers),additives:cs(p.additives),note:cs(p.note)};
  // 若识别把车速(含 m/min)误填入 thickness，自动纠偏到 speed
  if(pmSummary.thickness&&/m\/min/i.test(pmSummary.thickness)&&!pmSummary.speed){
    pmSummary.speed=pmSummary.thickness; pmSummary.thickness="";
  }
  const pmLayers=(Array.isArray(r.pmLayers)?r.pmLayers:[]).filter(x=>x&&!/^(损纸|面浆|底浆|化针|化阔|机针|机阔)/.test(String(x.layer||"").trim())).map(x=>({layer:cs(x.layer),ratio:cs(x.ratio),dry:cs(x.dry),wtFlow:cs(x.wtFlow),jwHead:cs(x.jwHead),currFreq:cs(x.currFreq),ph:cs(x.ph),alum:cs(x.alum),pid:cs(x.pid),rosin:cs(x.rosin),blade:cs(x.blade),defoam:cs(x.defoam)}));
  const pulpLog={ratioTimeline:cleanList(g.ratioTimeline),refining:(Array.isArray(g.refining)?g.refining:[]).map(x=>({line:cs(x.line),pulp:cs(x.pulp),power:cs(x.power),energy:cs(x.energy),flow:cs(x.flow),csfStd:cs(x.csfStd)}))};
  const insight=cs(l.shiftInsight);
  const labResults={pressure:cs(l.pressure),moisture:cs(l.moisture),foldCD:cs(l.foldCD),foldMD:cs(l.foldMD),bond:cs(l.bond),stiffCD:cs(l.stiffCD),stiffMD:cs(l.stiffMD),pickTop:cs(l.pickTop),pickBot:cs(l.pickBot),color:cs(l.color),shiftInsight:insight};
  const grade=cs(r.grade)||cs(r.categoryHint);
  const label=cs(r.label)||`${date.slice(5)} ${shift}${grade?" ("+grade.slice(0,12)+")":""}`;
  const insightItems=insight?cleanList(insight.split(/\n|[；;]/)).filter(x=>x.length>1):[];
  return {categoryHint:cs(r.categoryHint),label,date,shift,grade,pmSummary,pmLayers,pulpLog,labResults,insightItems,userInput:extra||"",createdAt:tm};
}

// 把 AI 顾问返回的文本强制整理成"结构化字段"，避免整段堆砌
function parseStruct(txt){
  const raw=strip(txt||"");
  let o=null;
  try{o=parseJson(raw);}catch(e){}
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
  const tbl=(rows,cls,tip)=>rows&&rows.length?`<div class="ai-sec-t" style="margin-top:8px;border-radius:6px 6px 0 0;border:1px solid #e2e8f0;border-bottom:none">${tip}</div><table class="ai-fld ${cls}"><thead><tr><th>项目</th><th>内容</th><th>说明</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="k">${esc(r.item||"—")}</td><td class="v">${esc(r.value||"—")}</td><td class="n">${esc(r.note||"—")}</td></tr>`).join("")}</tbody></table>`:"";
  return `${st.conclusion?`<div class="ai-concl">${esc(st.conclusion)}</div>`:""}${secs}${tbl(st.craft,"craft","⚙️ 工艺参数（逐项填入生产页）")}${tbl(st.production,"prod","🏭 生产数据（逐项填入生产页）")}`;
}

function openVer(){
  $("verBody").innerHTML=VERSION_LOGS.map((x,i)=>`<div class="ac ${i===0?'engine':''}"><h4><span class="time-tag">${esc(x.v)}</span>更新日期：${esc(x.d)}</h4><ul>${x.items.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
  $("verM").classList.remove("hidden");
}

function addLog(boxId,msg){
  const b=$(boxId); if(!b)return; b.classList.remove("hidden");
  const t=new Date().toTimeString().slice(0,8);
  const d=document.createElement("div"); d.textContent=`[${t}] ${msg}`;
  b.appendChild(d); b.scrollTop=b.scrollHeight;
  const mb=$("gaiBody"); if(mb&&boxId==="gLogBox") mb.scrollTop=mb.scrollHeight;
}
function setRunProg(pct,txt){
  const w=$("gRunProg"),b=$("gRunBar"),t=$("gRunTxt");
  if(!w)return; w.classList.remove("hidden");
  if(pct<0){b.style.width="100%";b.style.background="repeating-linear-gradient(45deg,#0f766e 0 10px,#14b8a6 10px 20px)";}
  else{b.style.background="";b.style.width=Math.max(0,Math.min(100,pct))+"%";}
  t.textContent=txt;
}

const isOpenAiReasoning=m=>/^(gpt-5|gpt-6|o1|o3|o4)/i.test(String(m||"").trim());
function setProvQuick(p){ $("gProv").value=p; togGaiP(true); }
function onModSelChg(val){
  if(!val) return;
  $("gMod").value=val;
  if(/^(gpt-|o[134]-)/i.test(val)) $("gProv").value="chatgpt";
  else if(/^gemini-/i.test(val)) $("gProv").value="gemini";
  else $("gProv").value="openai";
  togGaiP(false);
}
function togGaiP(resetMod){
  const p=$("gProv").value;
  $("gUrlB").classList.toggle("hidden",p!=="openai");
  if(resetMod){
    const def=p==="chatgpt"?"gpt-6.1-terra":(p==="gemini"?"gemini-3.8-flash":"Qwen/Qwen2.5-VL-72B-Instruct");
    $("gMod").value=def;
  }
  const cur=$("gMod").value.trim(), sel=$("gModSel");
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:"";
}

function patchGaiUI(){
  // 修补模型下拉框（gpt-6.3-astra -> gpt-6.2-astra，同时兼容旧选择）
  const sel=$("gModSel");
  if(sel&&!sel.dataset.v145){
    sel.dataset.v145="1";
    const o63=[...sel.options].find(o=>o.value==="gpt-6.3-astra");
    if(o63){o63.value="gpt-6.2-astra";o63.textContent="gpt-6.2-astra (旗舰深度)";}
  }
  // 补充模式3：拍照诊纸病/自由提问
  const gm=$("gMode");
  if(gm&&![...gm.options].some(o=>o.value==="ask")){
    const op=document.createElement("option");
    op.value="ask"; op.textContent="🩺 拍照诊纸病 / 快速工艺分析（不改库）";
    gm.appendChild(op);
  }
  // 注入错误详情框 & 识别预览确认区
  const body=$("gaiBody");
  if(body&&!$("gErrBox")){
    const eb=document.createElement("div"); eb.id="gErrBox"; eb.className="hidden";
    eb.style.cssText="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:9px 11px;font-size:12px;color:#7f1d1d;line-height:1.6";
    body.appendChild(eb);
  }
  if(body&&!$("gPreviewBox")){
    const pb=document.createElement("div"); pb.id="gPreviewBox"; pb.className="hidden";
    pb.style.cssText="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px";
    body.appendChild(pb);
  }
}

function hideGaiErr(){const b=$("gErrBox");if(b){b.classList.add("hidden");b.innerHTML="";}}
function showGaiErr(e){
  const b=$("gErrBox"); if(!b) return;
  const msg=(e&&e.message)||String(e)||"未知错误";
  let h=`<div style="font-weight:700">❌ 识图失败：${esc(msg)}</div>`;
  if(e&&e.hint) h+=`<div style="margin-top:4px;color:#9a3412">💡 排查建议：${esc(e.hint)}</div>`;
  if(e&&e.raw) h+=`<details style="margin-top:5px"><summary style="cursor:pointer">查看接口原始返回</summary><pre style="white-space:pre-wrap;word-break:break-all;background:#fff;border:1px solid #fecaca;border-radius:4px;padding:6px;max-height:140px;overflow:auto;font-size:11px;margin-top:4px">${esc(String(e.raw).slice(0,1500))}</pre></details>`;
  h+=`<div style="margin-top:7px;display:flex;gap:6px"><button class="btn a" onclick="runGai()">🔁 立即重试</button><button class="btn" onclick="hideGaiErr()">关闭提示</button></div>`;
  b.innerHTML=h; b.classList.remove("hidden");
}

function openGai(){
  patchGaiUI();
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  $("gProv").value=c.prov||"gemini"; $("gMod").value=c.mod||"gemini-3.8-flash";
  $("gKey").value=c.key||""; $("gUrl").value=c.url||"https://api.siliconflow.cn/v1";
  const tg=$("gProdTarget");
  tg.innerHTML=`<option value="__auto__">🤖 AI逐条智能匹配对应工艺单（推荐）</option>`+all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("");
  if(actId) tg.value=actId;
  $("gProdTBox").classList.toggle("hidden",$("gMode").value!=="prod");
  $("gLogBox").innerHTML=""; $("gLogBox").classList.add("hidden");
  $("gRunProg").classList.add("hidden");
  hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null;
  if($("gText")&&!$("gText").value.trim()) $("gText").value="";
  if(!gImgs.length)$("gUpProg").classList.add("hidden");
  togGaiP(false); rGaiImgs(); $("gaiM").classList.remove("hidden");
}
function svGai(){localStorage.setItem("sop_gai_cfg",JSON.stringify({prov:$("gProv").value,mod:$("gMod").value.trim(),key:$("gKey").value.trim(),url:$("gUrl").value.trim().replace(/\/$/,"")}));toast("API 配置已保存");}
function addGaiImgs(e){readImgsProg(e.target.files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:92px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}

function buildHttpErr(status,text,prov,mod){
  let msg="",code2="";
  try{const j=JSON.parse(text);msg=(j&&j.error&&(j.error.message||j.error.status))||(j&&j.message)||"";if(j&&j.error&&j.error.status)code2=String(j.error.status);}catch(e){msg=String(text||"").slice(0,400);}
  const e2=new Error(`HTTP ${status}${code2?" "+code2:""}${msg?"："+msg:""}`);
  e2.status=status; e2.raw=String(text||"").slice(0,3000);
  const hints={
    400:`请求参数或模型名(${mod})不被接受，或 API Key 无效（${prov==="gemini"?"Gemini 对无效 Key 也常返回 400":"ChatGPT 新模型不支持部分旧参数，已内置自动兼容"}）`,
    401:"API Key 缺失、过期或复制截断，请检查密钥是否正确",
    403:"当前 Key 无此模型权限，或所在地区/网络被接口方限制",
    404:`模型 ID (${mod}) 不存在或中转 Base URL 填写有误（应以 /v1 结尾）`,
    429:`${mod} 触发免费额度或频率限制(429)！可切换 gemini-4-hydrogen / gemini-3.5-flash-lite 或切到 ChatGPT`,
    500:"接口服务端临时异常，请点重试",
    502:"代理网关错误，请检查网络或切换线路",
    503:"模型服务当前繁忙，请稍后重试",
    504:"网关响应超时，可减少单次图片张数再试"
  };
  e2.hint=hints[status]||"";
  return e2;
}

function postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait){
  return new Promise((res,rej)=>{
    const xhr=new XMLHttpRequest(), body=JSON.stringify(bodyObj), t0=Date.now();
    let upDone=false, recv=0, timer=null;
    const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
    const startWait=()=>{
      stop();
      if(typeof onWait==="function"){
        timer=setInterval(()=>onWait(((Date.now()-t0)/1000).toFixed(1),recv),500);
      }
    };
    xhr.open("POST",url,true);
    Object.entries(headers||{}).forEach(([k,v])=>xhr.setRequestHeader(k,v));
    xhr.timeout=180000;
    xhr.upload.onprogress=ev=>{if(ev.lengthComputable&&typeof onUp==="function") onUp(ev.loaded,ev.total);};
    xhr.upload.onloadend=()=>{if(!upDone){upDone=true;startWait();}};
    xhr.onprogress=ev=>{recv=ev.loaded;};
    xhr.onerror=()=>{stop();const e=new Error("网络请求失败（连接中断或跨域/代理拦截）");e.hint=prov==="gemini"?"国内直连 Google Gemini 需开启有效代理；也可切到国内视觉模型或中转站":"请检查网络或中转接口 CORS/HTTPS 配置";rej(e);};
    xhr.ontimeout=()=>{stop();const e=new Error("请求超时（180 秒未返回）");e.hint="可减少每次上传图片张数，或切换到速度更快的 gemini-4-hydrogen / gpt-6.1-terra";rej(e);};
    xhr.onload=()=>{stop();const t=xhr.responseText||"";if(xhr.status>=200&&xhr.status<300)res(t);else rej(buildHttpErr(xhr.status,t,prov,mod));};
    try{
      xhr.send(body);
      setTimeout(()=>{if(!upDone){upDone=true;startWait();}},1500);
    }catch(err){
      stop(); rej(new Error("发送请求失败："+(err&&err.message||err)));
    }
  });
}

async function callGai(prompt,imgs,opts={}){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("gProv")?.value||c.prov||"gemini";
  const mod=($("gMod")?.value||c.mod||"gemini-3.8-flash").trim();
  const key=($("gKey")?.value||c.key||"").trim();
  const url=($("gUrl")?.value||c.url||"https://api.siliconflow.cn/v1").trim().replace(/\/$/,"");
  if(!key){const e=new Error("请先填入 API Key");e.hint="在【🤖 AI识图】上方填入 Gemini Key (AIza...) 或 OpenAI/中转 Key (sk-...) 并保存";throw e;}
  if(!mod){const e=new Error("模型 ID 不能为空");throw e;}

  const rawImgs=imgs||[];
  const prepImgs=rawImgs.length?(await prepImgsForAi(rawImgs)):[];
  const onUp=(l,t)=>{if(typeof opts.onStatus==="function") opts.onStatus(Math.min(45,15+Math.round((t?l/t:1)*30)),`上传图片中 ${(l/1024).toFixed(0)}/${(t/1024).toFixed(0)} KB...`);};
  const onWait=(sec,recv)=>{if(typeof opts.onStatus==="function") opts.onStatus(-1,`等待 ${mod} 响应中 (${sec}s${recv?`，已收 ${(recv/1024).toFixed(1)} KB`:""})...`);};

  if(prov==="gemini"){
    const parts=[{text:prompt}];
    prepImgs.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const ep=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mod)}:generateContent?key=${encodeURIComponent(key)}`;
   const safetySettings=[
      {category:"HARM_CATEGORY_HARASSMENT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_HATE_SPEECH",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_SEXUALLY_EXPLICIT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_DANGEROUS_CONTENT",threshold:"BLOCK_NONE"}
    ];
    const mkBody=(useExtras=true)=>{
      const gc={temperature:0.1,maxOutputTokens:32768};
      if(opts.expectJson) gc.responseMimeType="application/json";
      if(useExtras&&prepImgs.length) gc.mediaResolution="MEDIA_RESOLUTION_HIGH";
      if(useExtras&&/^gemini-(3|4)/i.test(mod)&&!/lite/i.test(mod)) gc.thinkingConfig={thinkingLevel:opts.think||"LOW"};
      return {contents:[{parts}],safetySettings,generationConfig:gc};
    };
    let respText="";
    try{
      respText=await postJsonXhr(ep,{"Content-Type":"application/json"},mkBody(true),prov,mod,onUp,onWait);
    }catch(err){
      // 若接口因不识别 thinkingConfig / mediaResolution 返回 400，自动降级剥离扩展字段重试一次
      if(err&&err.status===400&&/thinking|mediaResolution|responseMimeType|Invalid|Unknown/i.test(err.message||"")){
        respText=await postJsonXhr(ep,{"Content-Type":"application/json"},mkBody(false),prov,mod,onUp,onWait);
      }else throw err;
    }
    let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("Gemini 返回体不是合法 JSON");e2.raw=respText;throw e2;}
    const cand=d.candidates?.[0];
    if(!cand){
      if(d.promptFeedback?.blockReason){const e2=new Error("被 Gemini 安全策略拦截："+d.promptFeedback.blockReason);e2.raw=respText;throw e2;}
      const e2=new Error("Gemini 未返回有效候选结果");e2.raw=respText;throw e2;
    }
    if(cand.finishReason==="MAX_TOKENS"){
      const e2=new Error("模型输出超长被截断(MAX_TOKENS)");
      e2.hint="图片内表格较多时请保持逐张识别，或改用 gemini-4-hydrogen / gpt-6.1-terra 重试";
      e2.raw=respText; throw e2;
    }
    return (cand.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }

  // ChatGPT 官方 / 国内 OpenAI 兼容接口
  if(prov==="openai"&&!url) throw new Error("请填写兼容/中转接口 Base URL（例如 https://api.siliconflow.cn/v1）");
  const ep=prov==="chatgpt"?"https://api.openai.com/v1/chat/completions":`${url}/chat/completions`;
  const ct=[{type:"text",text:prompt}];
  prepImgs.forEach(u=>ct.push({type:"image_url",image_url:{url:u,detail:"high"}}));
  const hdr={"Content-Type":"application/json","Authorization":"Bearer "+key};

  const buildOaiPayload=(modeLevel=0)=>{
    const p={model:mod,messages:[{role:"user",content:ct}]};
    const newGpt=(prov==="chatgpt")&&isOpenAiReasoning(mod);
    if(modeLevel===0){
      if(newGpt){
        p.max_completion_tokens=16384;
        // GPT-6 / GPT-5 / o 系列在开启推理时传 temperature 会报 400，因此改用 reasoning_effort
        p.reasoning_effort=opts.think==="MEDIUM"?"medium":"low";
      }else{
        p.temperature=0.1;
        p.max_tokens=16384;
      }
      if(opts.expectJson) p.response_format={type:"json_object"};
    }else if(modeLevel===1){
      // 降级：保留基础字段，去掉 reasoning_effort / response_format / temperature
      if(newGpt) p.max_completion_tokens=16384;
      else p.temperature=0.1;
    }
    return p;
  };

  let respText="";
  try{
    respText=await postJsonXhr(ep,hdr,buildOaiPayload(0),prov,mod,onUp,onWait);
  }catch(err){
    if(err&&err.status===400){
      try{
        respText=await postJsonXhr(ep,hdr,buildOaiPayload(1),prov,mod,onUp,onWait);
      }catch(err2){
        if(err2&&err2.status===400) respText=await postJsonXhr(ep,hdr,buildOaiPayload(2),prov,mod,onUp,onWait);
        else throw err2;
      }
    }else throw err;
  }
  let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("接口返回内容无法解析为 JSON");e2.raw=respText;throw e2;}
  if(d.error){const e2=new Error(d.error.message||"接口返回错误");e2.raw=respText;throw e2;}
  const msgContent=d.choices?.[0]?.message?.content;
  if(Array.isArray(msgContent)) return msgContent.map(x=>x.text||"").join("");
  return String(msgContent||"");
}

function smartMatchSheet(rec){
  if(!all.length) return {sheet:null,score:-1};
  let best=all[0], bestScore=-1;
  const gt=((rec.grade||"")+" "+(rec.categoryHint||"")+" "+(rec.label||"")).toLowerCase();
  const gw=(gt.match(/\d{3}/g)||[]);
  all.forEach(s=>{
    let sc=0;
    const csTxt=(s.paperMachine?.customerSpecs||[]).map(c=>`${c.customer||""} ${c.craft||""}`).join(" ");
    const st=((s.category||"")+" "+(s.title||"")+" "+(s.subtitle||"")+" "+(s.specs||"")+" "+csTxt).toLowerCase();
    ["白芯","烟包","手工烟","康美","利乐","液包","本色","纸杯","重包","白卡","本白","黄金叶","紫江","国兴海","防爆","框架"].forEach(k=>{
      if(gt.includes(k)&&st.includes(k)) sc+=(k==="手工烟"||k==="黄金叶"||k==="本白")?18:10;
    });
    gw.forEach(w=>{if(st.includes(w)) sc+=9;});
    // 软转/防爆(240g/225g)若未提手工烟，避免错匹配到 350/400g 手工烟
    if(!gt.includes("手工烟")&&st.includes("手工烟")) sc-=6;
    if(s.date&&rec.date&&rec.date>=s.date) sc+=3;
    if(sc>bestScore){bestScore=sc;best=s;}
  });
  return {sheet:best,score:bestScore};
}

function buildRefSheetsCtx(){
  if(!all.length) return "";
  return all.slice(0,12).map(s=>({
    title:s.title, category:s.category, specs:s.specs,
    lines:(s.lines||[]).map(l=>`${l.name}:${l.furnish}(${l.csf})`),
    customers:(s.paperMachine?.customerSpecs||[]).slice(0,5).map(c=>c.customer)
  })).map(x=>`《${x.title}》[${x.category}|${x.specs}] 浆线:${x.lines.slice(0,5).join(";")} 客户:${x.customers.join(",")}`).join("\n");
}

function renderGaiPreview(){
  const pb=$("gPreviewBox"), p=window._gaiPending;
  if(!pb||!p) return;
  const sheetOpts=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("");

  if(p.mode==="sop"){
    const r=p.rec;
    pb.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
      <strong style="color:var(--p)">📋 新工艺单识别预览（请核对后再入库）</strong>
      <button class="btn pm" onclick="commitGaiPending()">✅ 确认新建并同步云端</button>
    </div>
    <div class="fg" style="margin-bottom:8px">
      <div class="fgr"><label>归类</label><input id="gpSopCat" value="${esc(r.category||"")}" /></div>
      <div class="fgr"><label>标题</label><input id="gpSopTitle" value="${esc(r.title||"")}" /></div>
      <div class="fgr"><label>生效日期</label><input id="gpSopDate" value="${esc(r.date||"")}" /></div>
      <div class="fgr"><label>适用定量</label><input id="gpSopSpecs" value="${esc(r.specs||"")}" /></div>
    </div>
    <div style="font-size:12px;color:#334155;background:#fff;border:1px solid #e2e8f0;border-radius:6px;padding:8px">
      已识别：浆线 <strong>${(r.lines||[]).length}</strong> 条 ｜ 配比 <strong>${(r.ratios||[]).length}</strong> 条 ｜ 注意事项 <strong>${(r.notices||[]).length}</strong> 条 ｜ 抄纸客户指标 <strong>${(r.paperMachine?.customerSpecs||[]).length}</strong> 条 ｜ 分析模块 <strong>${(r.analysis||[]).length}</strong> 块
    </div>`;
    pb.classList.remove("hidden");
    pb.scrollIntoView({block:"nearest"});
    return;
  }

  if(p.mode==="prod"){
    const cards=p.items.map((it,idx)=>{
      const r=it.rec, rf=r.pulpLog?.refining||[], l=r.labResults||{}, pm=r.pmSummary||{};
      const ck=chkMatch(all.find(x=>x.id===it.targetId),r.date,r.grade);
      const rfTxt=rf.map(x=>`${esc(x.line)}:${esc(x.pulp||"")} 功率(${esc(x.power||"—")}) 能耗(${esc(x.energy||"—")}) 流(${esc(x.flow||"—")}) CSF(${esc(x.csfStd||"—")})`).join("<br>");
      return `<div class="cbx" style="background:#fff;margin-bottom:8px;border-color:#93c5fd">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
          <label style="font-weight:700;color:var(--p);display:flex;align-items:center;gap:5px;cursor:pointer">
            <input type="checkbox" ${it.checked?"checked":""} onchange="window._gaiPending.items[${idx}].checked=this.checked" />
            记录 #${idx+1}
          </label>
          <span class="${ck.ok?"bok":"bwn"}">${esc(ck.msg)}</span>
        </div>
        <div class="fg3" style="margin-bottom:6px">
          <div class="fgr"><label>日期</label><input value="${esc(r.date)}" oninput="window._gaiPending.items[${idx}].rec.date=this.value" /></div>
          <div class="fgr"><label>班别</label><input value="${esc(r.shift)}" oninput="window._gaiPending.items[${idx}].rec.shift=this.value" /></div>
          <div class="fgr"><label>纸种 / 改纸节点</label><input value="${esc(r.grade)}" oninput="window._gaiPending.items[${idx}].rec.grade=this.value" /></div>
          <div class="fgr full"><label>归属工艺单（可逐条切换）</label><select onchange="window._gaiPending.items[${idx}].targetId=this.value;renderGaiPreview()">${all.map(s=>`<option value="${esc(s.id)}" ${s.id===it.targetId?"selected":""}>[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("")}</select></div>
        </div>
        <div style="font-size:11.5px;line-height:1.55;color:#334155;background:#f8fafc;padding:6px 8px;border-radius:5px;border:1px solid #e2e8f0">
          ${rf.length?`<div><strong>制浆(${rf.length}线)：</strong><br>${rfTxt}</div>`:""}
          ${(r.pulpLog?.ratioTimeline||[]).length?`<div><strong>配比轴：</strong>${esc(r.pulpLog.ratioTimeline.join(" ｜ "))}</div>`:""}
          <div><strong>车速/压力/水分/绝干：</strong>${esc([pm.speed,l.pressure?"压:"+l.pressure:"",l.moisture||pm.moisture?"水:"+(l.moisture||pm.moisture):"",pm.plyConc].filter(Boolean).join(" ｜ ")||"—")}</div>
          <div><strong>物检：</strong>耐折(${esc(l.foldCD||"—")}/${esc(l.foldMD||"—")}) ｜ 结合(${esc(l.bond||"—")}) ｜ 挺度(${esc(l.stiffCD||"—")}/${esc(l.stiffMD||"—")}) ｜ 表强(正:${esc(l.pickTop||"—")} 反:${esc(l.pickBot||"—")})</div>
          ${l.color?`<div><strong>色相：</strong>${esc(l.color)}</div>`:""}
          ${l.shiftInsight?`<div style="color:#0369a1"><strong>分析：</strong>${esc(l.shiftInsight)}</div>`:""}
        </div>
      </div>`;
    }).join("");

    pb.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
      <strong style="color:var(--p)">🏭 识别到 ${p.items.length} 条记录（请快速核对数字，确认后一键入库）</strong>
      <button class="btn pm" onclick="commitGaiPending()">✅ 确认入库并云同步</button>
    </div>${cards}<div style="text-align:right"><button class="btn pm" onclick="commitGaiPending()">✅ 确认入库并云同步</button></div>`;
    pb.classList.remove("hidden");
    pb.scrollIntoView({block:"nearest"});
  }
}

async function commitGaiPending(){
  const p=window._gaiPending; if(!p) return;
  try{
    if(p.mode==="sop"){
      const rec=p.rec;
      rec.category=cleanTxt($("gpSopCat")?.value)||rec.category||"未分类";
      rec.title=cleanTxt($("gpSopTitle")?.value)||rec.title;
      rec.date=normDate($("gpSopDate")?.value||rec.date);
      rec.specs=cleanTxt($("gpSopSpecs")?.value)||rec.specs;
      await dbPut(rec);
      all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));
      actId=rec.id; window._gaiPending=null;
      $("gPreviewBox").classList.add("hidden");
      rSb(); swV("analysis"); autoP(); cls("gaiM");
      toast(`✅ 新工艺单《${rec.title}》已入库并触发云同步`);
      return;
    }
    if(p.mode==="prod"){
      const chosen=p.items.filter(x=>x.checked);
      if(!chosen.length) return alert("请至少勾选一条要写入的记录！");
      const shRank=x=>{const t=String((x&&x.shift)||"");return /早|白|丁/.test(t)?0:/中/.test(t)?1:/夜|丙/.test(t)?2:3;};
      let added=0, skipped=0, lastSheet=null;
      for(const it of chosen){
        const r=it.rec, tg=all.find(x=>x.id===it.targetId);
        if(!tg) continue;
        r.date=normDate(r.date); r.shift=normShift(r.shift);
        r.label=`${r.date.slice(5)} ${r.shift}${r.grade?" ("+r.grade.slice(0,12)+")":""}`;
        const keyOf=x=>`${x.date||""}|${x.shift||""}|${(x.grade||"").slice(0,16)}`;
        const exist=new Set((tg.productionRecords||[]).map(keyOf));
        if(exist.has(keyOf(r))&&!confirm(`《${tg.title}》中已有 ${r.date} ${r.shift}，是否仍追加写入？`)){skipped++;continue;}
        const ins=[...(r.insightItems||[])];
        const pure={...r}; delete pure.insightItems;
        tg.productionRecords=[{...pure,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)},...(tg.productionRecords||[])]
          .sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||shRank(b)-shRank(a));
        if(p.craft&&p.craft.length) applyAiCraft(tg,p.craft);
        if(ins.length) tg.analysis=[{type:"prod-cmp",title:`🏭 ${r.date} ${r.shift} 班次分析结论`,createdAt:p.tm,items:ins},...(tg.analysis||[])];
        tg.updatedAt=Date.now();
        await dbPut(tg);
        lastSheet=tg; added++;
      }
      if(lastSheet){
        actId=lastSheet.id; rSb(); swV("production",0); autoP();
      }
      window._gaiPending=null;
      $("gPreviewBox").classList.add("hidden");
      if($("gText"))$("gText").value="";
      cls("gaiM");
      toast(`✅ 已入库 ${added} 条生产记录${skipped?"（跳过"+skipped+"条）":""}并云同步`);
    }
  }catch(e){alert("写入数据库失败："+e.message);}
}

async function runGai(){
  patchGaiUI();
  const md=$("gMode").value, b=$("gRunB"), st=$("gSt"), lb="gLogBox";
  if(md!=="ask"&&!gImgs.length) return alert("请先上传、拖入或粘贴图片");
  svGai(); hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null;
  b.disabled=1; $(lb).innerHTML=""; st.textContent="分析中...";
  const extra=cleanTxt($("gText")?$("gText").value:"");
  const extraLine=extra?`\n【用户补充文字信息（与图片同等重要，冲突时以本段为准）】：${extra}`:"";

  try{
    const td=todayStr(), tm=nowStr();
    const statusCb=(pct,msg)=>{setRunProg(pct,msg);};

    if(md==="ask"){
      const cur=all.find(x=>x.id===actId)||null;
      setRunProg(25,"1/2 正在结合工艺单请求 AI 诊断...");
      addLog(lb,`自由问答/纸病诊断 · 模型 ${$("gMod").value}...`);
      const p=`你是资深造纸工艺总工。当前选中参考工艺单：${cur?JSON.stringify({title:cur.title,specs:cur.specs,lines:cur.lines,ratios:cur.ratios,notices:cur.notices}):"无"}。${extraLine}\n请给出针对性的成因排查与可执行调机方案（纯文本分段，条理清晰）。`;
      const ans=await callGai(p,gImgs,{expectJson:false,think:"LOW",onStatus:statusCb});
      setRunProg(100,"✅ 诊断完成");
      const pb=$("gPreviewBox");
      pb.innerHTML=`<strong style="color:var(--p)">🩺 AI 工艺诊断结论</strong><div style="white-space:pre-wrap;font-size:12.5px;line-height:1.65;margin-top:6px;background:#fff;padding:9px;border-radius:6px;border:1px solid #e2e8f0">${esc(cleanTxt(ans))}</div>`;
      pb.classList.remove("hidden"); st.textContent="✅ 完成";
      return;
    }

    setRunProg(12,"1/4 正在高清预处理图片...");
    addLog(lb,`已加载 ${gImgs.length} 张图片${extra?"，附带补充文字 "+extra.length+" 字":""}，模型：${$("gMod").value}`);

    if(md==="sop"){
      addLog(lb,"正在识别制浆/抄纸工艺单、绿标重点项与化工配方...");
      const p=`你是资深造纸总工。请逐张完整读取图片中的表格、绿标重点与手写标注(多张图合并为同一份工艺单)，并做全面工程解析(每块3-5条可落地建议)。
【硬性规则】
1. 只填写图片中真实可见的内容，看不清或图中没有的一律输出空字符串""，严禁猜测、编造或套用模板。
2. 图片没有标注年份时，date 必须输出 "${td}"；只有月/日也输出 "${td}"；严禁猜测往年年份(如 2023)。
3. 所有文字字段为纯文本：禁止 markdown、星号、井号、连字符列表符号与"1."式序号，多重内容用中文顿号或分号分隔。
4. 图中出现的每一项工艺参数与生产要素，逐项放入 craftFields(item 参数名、value 取值、note 出处说明)。
5. 只输出纯 JSON 对象，不要任何解释文字。${extraLine}
输出严格JSON：{"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"paperMachine":{"enabled":true,"title":"","speed":"","customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"craftFields":[{"item":"","value":"","note":""}],"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控","items":[]},{"type":"control","title":"3. 湿部化工添加时机与过量风险","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量风险","items":[]},{"type":"field","title":"5. 车间转产清线与交接班建议","items":[]}]}`;
      const txt=await callGai(p,gImgs,{expectJson:true,think:"MEDIUM",onStatus:statusCb});
      setRunProg(85,"3/4 正在解析结构并逐字段清洗...");
      addLog(lb,"模型返回成功，正在解析 JSON 并生成预览...");
      const parsed=parseJson(txt);
      parsed.date=normDate(parsed.date);
      parsed.category=cleanTxt(parsed.category); parsed.title=cleanTxt(parsed.title)||`工艺单 ${parsed.date}`;
      parsed.subtitle=cleanTxt(parsed.subtitle); parsed.specs=cleanTxt(parsed.specs); parsed.certTag=cleanTxt(parsed.certTag);
      parsed.lines=(Array.isArray(parsed.lines)?parsed.lines:[]).map(l=>({...l,name:cleanTxt(l.name),furnish:cleanTxt(l.furnish),csf:cleanTxt(l.csf),note:cleanTxt(l.note)}));
      parsed.ratios=(Array.isArray(parsed.ratios)?parsed.ratios:[]).map(r=>({...r,layer:cleanTxt(r.layer),spec:cleanTxt(r.spec),formula:cleanTxt(r.formula),actual:cleanTxt(r.actual)}));
      parsed.notices=cleanList(parsed.notices); parsed.transitionAlerts=cleanList(parsed.transitionAlerts);
      parsed.analysis=(Array.isArray(parsed.analysis)?parsed.analysis:[]).map(c=>({...c,type:c.type||"field",title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
      const craft=Array.isArray(parsed.craftFields)?parsed.craftFields:[];
      delete parsed.craftFields;
      const thumb=await prepImgForAi(gImgs[0],1600,0.85);
      const rec={...parsed,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),imageData:thumb||"",userInput:extra,updatedAt:Date.now()};
      applyAiCraft(rec,craft);
      window._gaiPending={mode:"sop",rec,tm};
      setRunProg(100,"4/4 ✅ 识别完成，请在下方核对后点确认入库");
      addLog(lb,`✅ 识别完成：《${rec.title}》，请核对预览后确认写入！`);
      st.textContent="待确认入库"; renderGaiPreview();
    }

    if(md==="prod"){
      if(!all.length) throw new Error("请先导入或创建标准工艺单");
      const refCtx=buildRefSheetsCtx();
      const selTarget=$("gProdTarget").value;
      const mkProdPrompt=(imgCountTxt)=>`你是造纸车间统计审核员。请自上而下逐张、逐段完整读取图片中的手写生产记录（${imgCountTxt}）。
【车间台账结构与关键防错规则】
1. 一页纸经常上下包含 2 个独立的记录表单（例如上半张是一个品种/改纸前，下半张是另一个品种/改纸后），也可能含早/中/夜多个班次：**必须按实际表单块逐条单独输出**，严禁合并成一条、严禁遗漏下半张表！
2. 制浆表格的浆线行（化针、化阔、机针、机阔、损纸、面浆、底浆）必须全部放入 pulpLog.refining（若有左侧浆浓%可拼进 line，如"化针(6.5%)"；若有实测CSF如"425 CSF"写入 pulp）；**严禁把损纸/面浆/底浆塞进 pmLayers**！
3. 留意手写笔迹习惯：部分记录员会把数字"9"写得像字母"P"（例如"P0/116"实为"90/116"、"P4.7"实为"94.7"、"P5.8"实为"95.8"、"P1/2P"实为"91/29"、"P8"实为"98"），请结合色相L值(约90-96)与能耗/流量数值合理辨识还原。
4. 若"厚度"格内手写了带 m/min 的车速（如"410 m/min"），应填入 pmSummary.speed，不要填进 thickness。
5. "各层绝干"填入 pmSummary.plyConc；"几点改/几点到"与"T/U/F/B"配比按顺序写入 pulpLog.ratioTimeline；"成纸色相"若有上下两行，标注"正: ... ｜ 反: ..."写入 labResults.color；表强多个数字用"/"保留完整。
6. 只填图中真实可见的数值，空白或看不清输出 ""，严禁编造或沿用上一班；无年份时 date 一律输出 "${td}"，禁止推测往年(如2023)。
7. 纯文本，禁止 markdown、星号、井号、连字符列表符号与"1."式序号；每条建议写入 labResults.shiftInsight。
8. 只输出纯 JSON 对象：{"records":[{"categoryHint":"如白芯烟包/手工烟/康美/纸杯","label":"","date":"YYYY-MM-DD","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":""}}],"craftFields":[{"item":"","value":"","note":""}]}
【本厂参考工艺单库（用于核对纸种名称与标准游离度）】：\n${refCtx}${extraLine}`;

      let rawList=[], craft=[];
      // 多张图逐张识别，避免单次合并漏掉下半页或超 token
      for(let i=0;i<gImgs.length;i++){
        setRunProg(15+Math.round((i/gImgs.length)*65),`2/4 正在逐张识别第 ${i+1}/${gImgs.length} 张图片...`);
        addLog(lb,`开始识别第 ${i+1}/${gImgs.length} 张图片...`);
        const txt=await callGai(mkProdPrompt(`当前为第 ${i+1} 张图`),[gImgs[i]],{
          expectJson:true,think:"MEDIUM",
          onStatus:(pct,msg)=>setRunProg(pct<0?-1:15+Math.round(((i+(pct/100))/gImgs.length)*65),`[第${i+1}/${gImgs.length}张] ${msg}`)
        });
        const parsed=parseJson(txt);
        const one=(Array.isArray(parsed)?parsed:(Array.isArray(parsed.records)?parsed.records:[parsed])).filter(r=>r&&(r.date||r.shift||r.label||r.grade||r.pmSummary||r.pulpLog||r.labResults));
        addLog(lb,`第 ${i+1} 张识别出 ${one.length} 条记录`);
        rawList=rawList.concat(one);
        if(Array.isArray(parsed.craftFields)) craft=craft.concat(parsed.craftFields);
      }

      if(!rawList.length) throw new Error("未识别到任何生产记录，请检查图片是否清晰正拍");
      setRunProg(88,"3/4 正在清洗字段并智能匹配工艺单...");
      const shRank=x=>{const t=String((x&&x.shift)||"");return /早|白|丁/.test(t)?0:/中/.test(t)?1:/夜|丙/.test(t)?2:3;};
      const items=rawList.map(raw=>{
        const rec=normRec(raw,tm,extra);
        const tg=selTarget==="__auto__"?smartMatchSheet(rec).sheet:all.find(x=>x.id===selTarget);
        return {checked:true,rec,targetId:tg?tg.id:(all[0]?.id||"")};
      }).sort((a,b)=>a.rec.date.localeCompare(b.rec.date)||shRank(a.rec)-shRank(b.rec));

      window._gaiPending={mode:"prod",items,craft,tm};
      setRunProg(100,`4/4 ✅ 已识别 ${items.length} 条记录，请在下方核对后点确认入库`);
      addLog(lb,`✅ 共识别 ${items.length} 条记录，请核对下方预览表格并点击「确认入库」`);
      st.textContent=`待确认 (${items.length}条)`;
      renderGaiPreview();
    }
  }catch(e){
    setRunProg(0,"❌ 识别中断");
    addLog(lb,"❌ 错误："+e.message);
    st.textContent="❌ 失败";
    showGaiErr(e);
  }finally{b.disabled=0;}
}

async function reanalyzeSheet(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const tm=nowStr(), btn=$("reanaBtn"); if(btn){btn.disabled=1;btn.textContent="⏳ 更新分析中...";}
  try{
    const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
    let newCards=[];
    if(cfg.key){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,productionRecords:(s.productionRecords||[]).slice(0,4)};
      const p=`你是造纸总工。根据最新工艺单和实际生产记录重新做综合研判，严格输出纯JSON对象:{"cards":[{"type":"prod-cmp","title":"AI重新复盘：工艺与实测偏差","items":["..."]},{"type":"risk","title":"AI重新评估：最新纸病与化工风险","items":["..."]}]}。数据：${JSON.stringify(clean)}`;
      const txt=await callGai(p,[],{expectJson:true,think:"LOW"});
      const j=parseJson(txt);
      const arr=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
      newCards=arr.map(c=>({...c,title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
    }else{
      const da=deepAudit(s);
      newCards=[{type:"risk",title:"本地重新评估：实时纸病与化工快照",createdAt:tm,items:[...da.predict,...da.chem.slice(0,2)]}];
    }
    const old=(s.analysis||[]).map(c=>({...c,createdAt:c.createdAt||(s.date||"历史分析")}));
    s.analysis=[...newCards,...old]; s.updatedAt=Date.now();
    await dbPut(s); rWs(); autoP(); toast(`✅ 已追加 ${tm} 新分析`);
  }catch(e){alert("更新分析失败："+e.message);}finally{if(btn){btn.disabled=0;btn.textContent="🔄 AI更新分析";}}
}

let tmpRoleCards=[];
function openRole(){
  if(!all.length) return alert("请先导入或新建工艺单！");
  $("roleSheetSel").innerHTML=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)}</option>`).join("");
  if(actId) $("roleSheetSel").value=actId;
  $("roleLogBox").innerHTML=""; $("roleLogBox").classList.add("hidden");
  runRoleLocal(); $("roleM").classList.remove("hidden");
}
function rRolePreview(){runRoleLocal();}
function runRoleLocal(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s)return;
  const da=deepAudit(s), recs=s.productionRecords||[], latest=recs[0];
  tmpRoleCards=[
    {type:"engine",title:"1. 碎浆与配浆工（投料选浆岗）",items:[...(s.lines||[]).slice(0,3).map(l=>`${l.name}投料：${l.furnish}（${l.note||"按单投料"}）`),...(s.ratios||[]).map(r=>`${r.layer}(${r.spec||"通用"})：${r.formula}`)]},
    {type:"control",title:"2. 磨浆工（盘磨游离度岗）",items:[...(s.lines||[]).map(l=>`${l.name}控 ${l.csf}`),...(da.pulp.slice(0,2))]},
    {type:"linkage",title:"3. 湿部化工操作工（施胶/喷淋/助剂岗）",items:da.chem},
    {type:"field",title:"4. 纸机网部、压榨、涂布与干燥岗",items:[`适用定量：${s.specs||"—"}；${s.paperMachine?.speed?"车速："+s.paperMachine.speed:"严控浆网速比波动"}`,...(s.paperMachine?.wireCoating||[]).map(w=>`${w.item}：${w.val}`),...(s.paperMachine?.precautions||[]).slice(0,3)]},
    {type:"risk",title:"5. 物检化验、复卷分切与当班班长",items:[...(latest?[`最新班次(${latest.date} ${latest.shift})实测提示：${latest.labResults?.shiftInsight||"关注物检波动"}`]:[]),...da.predict.slice(0,3)]}
  ];
  $("roleOut").innerHTML=tmpRoleCards.map(c=>`<div class="ac ${c.type}"><h4>${esc(c.title)}</h4><ul>${c.items.map(i=>`<li>${i}</li>`).join("")}</ul></div>`).join("");
}
async function runRoleAi(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s)return;
  const lb="roleLogBox", btn=$("roleAiBtn"); btn.disabled=1; $(lb).innerHTML="";
  try{
    addLog(lb,`正在汇总《${s.title}》工艺与最近生产记录...`);
    const clean={title:s.title,category:s.category,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProd:(s.productionRecords||[]).slice(0,2)};
    const p=`你是造纸厂长。请根据以下工艺单和生产记录，按车间岗位拆解具体工作内容、核心参数与防错注意方向。严格输出纯JSON对象:{"cards":[{"type":"engine","title":"1. 碎浆配浆岗","items":[]},{"type":"control","title":"2. 磨浆盘磨岗","items":[]},{"type":"linkage","title":"3. 湿部化工岗","items":[]},{"type":"field","title":"4. 网部压榨干燥涂布岗","items":[]},{"type":"risk","title":"5. 物检复卷与班长统筹岗","items":[]}]}。数据：${JSON.stringify(clean)}`;
    addLog(lb,"正在请求 AI 生成各岗位精准指导...");
    const txt=await callGai(p,[],{expectJson:true,think:"LOW"});
    const j=parseJson(txt);
    tmpRoleCards=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
    addLog(lb,"✅ 岗位分析生成完成！");
    $("roleOut").innerHTML=tmpRoleCards.map(c=>`<div class="ac ${esc(c.type||'engine')}"><h4>${esc(c.title)}</h4><ul>${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
  }catch(e){addLog(lb,"❌ 失败："+e.message); alert("AI 岗位分析失败："+e.message);}finally{btn.disabled=0;}
}
async function saveRoleToSheet(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s||!tmpRoleCards.length)return;
  const tm=nowStr();
  const cleanCards=tmpRoleCards.map(c=>({type:c.type||"field",title:`👷 ${cleanTxt(c.title)}`,createdAt:tm,items:cleanList(c.items)}));
  s.analysis=[...cleanCards,...(s.analysis||[])]; s.updatedAt=Date.now();
  await dbPut(s); actId=s.id; cls("roleM"); swV("analysis"); autoP(); toast("✅ 岗位分析(带时间)已写入并云同步");
}

// 内置《🧪 湿部化工百科》（框架与数据分离 + 同步）
const getWCD=()=>{try{return JSON.parse(localStorage.getItem("sop_wet_chem_data")||"[]");}catch(e){return [];}};
const svWCD=d=>{localStorage.setItem("sop_wet_chem_data",JSON.stringify(d));autoP();};
let wcCat="全部";
function openWC(){
  let m=$("wcM");
  if(!m){
    m=document.createElement("div"); m.id="wcM"; m.className="mbk hidden"; m.onclick=e=>{if(e.target===m)cls("wcM");};
    m.innerHTML=`<div class="md" style="max-width:860px"><div class="mdh" style="background:var(--pm)"><h3>🧪 湿部化工百科（框架与数据分离）</h3><button class="mdc" onclick="cls('wcM')">✕</button></div><div class="mdb"><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="wcQ" class="si" style="flex:1;min-width:160px" placeholder="搜化工名、作用、过量后果..." oninput="rWC()" /><button class="btn a" onclick="$('wcImpB').classList.toggle('hidden')">📥 导入化工数据</button><button class="btn pm" onclick="$('wcAddB').classList.toggle('hidden')">+ 新增化工</button><button class="btn" onclick="dlJ(getWCD(),'湿部化工数据.json')">导出(.json)</button></div><div id="wcImpB" class="cbx hidden"><div class="fpb" id="wcDrop" style="margin-bottom:6px"><button class="btn a" onclick="$('wcF').click()">📂 选/拖入 .txt/.json 文件</button><input type="file" id="wcF" accept=".txt,.json" class="hidden" onchange="loadTxtFile(this.files[0],'wcT',null,impWC);this.value=''" /><button class="btn pm" onclick="impWC()">确认导入</button></div><textarea id="wcT" rows="4" class="si" placeholder="粘贴湿部化工 JSON 数组..."></textarea></div><div id="wcAddB" class="cbx hidden"><div class="fg"><div class="fgr"><label>化工名称</label><input id="wn" /></div><div class="fgr"><label>分类</label><input id="wc" placeholder="助留/施胶/淀粉/增强/pH/消泡" /></div><div class="fgr full"><label>主要作用</label><input id="wr" /></div><div class="fgr"><label>添加时机与加药点</label><input id="wt" /></div><div class="fgr"><label>常规加入量</label><input id="wd" /></div><div class="fgr full"><label>加入量过高/过低后果</label><textarea id="wo" rows="2"></textarea></div><div class="fgr full"><label>禁忌与注意</label><input id="wn2" /></div></div><button class="btn pm" style="margin-top:6px" onclick="addWC()">保存</button></div><div id="wcCats" style="display:flex;gap:5px;flex-wrap:wrap"></div><div id="wcList"></div></div></div>`;
    document.body.appendChild(m);
    bindDrop("wcDrop",fs=>loadTxtFile(fs[0],"wcT",null,impWC));
  }
  wcCat="全部"; rWC(); m.classList.remove("hidden");
}
function rWC(){
  const ls=getWCD(),q=($("wcQ").value||"").trim().toLowerCase(),cs=["全部",...new Set(ls.map(x=>x.cat||"其他"))];
  if(!cs.includes(wcCat)) wcCat="全部";
  $("wcCats").innerHTML=cs.map(c=>`<span class="dfp ${c===wcCat?'on':''}" onclick="wcCat='${esc(c)}';rWC()">${esc(c)}</span>`).join("");
  const fl=ls.filter(x=>(wcCat==="全部"||(x.cat||"其他")===wcCat)&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
  $("wcList").innerHTML=fl.length?fl.map(x=>`<div class="ac linkage" style="margin-bottom:9px"><h4 style="display:flex;justify-content:space-between"><span>🧪 ${esc(x.name)} <span class="rt">${esc(x.cat||"")}</span></span><button class="btn d" style="padding:1px 6px;font-size:11px" onclick="delWC(${ls.indexOf(x)})">删</button></h4><p><strong>核心作用：</strong>${esc(x.role)}</p><p><strong>添加时机：</strong>${esc(x.timing)}</p><p><strong>加入量：</strong><strong>${esc(x.dosage)}</strong></p><p style="color:#991b1b;background:#fef2f2;padding:4px 7px;border-radius:4px;margin:4px 0"><strong>⚠ 加入过高/过低后果：</strong>${esc(x.overdose)}</p><p style="color:#475569"><strong>禁忌注意：</strong>${esc(x.note||"—")}</p></div>`).join(""):`<p style="text-align:center;color:#64748b;padding:20px">暂无化工数据，请点上方【📥 导入化工数据】导进数据包！</p>`;
}
function impWC(){try{const arr=JSON.parse(strip($("wcT").value));if(!Array.isArray(arr))throw new Error("需为数组");const map=new Map(getWCD().map(x=>[x.name,x]));arr.forEach(x=>{if(x&&x.name)map.set(x.name,x);});svWCD([...map.values()]);$("wcImpB").classList.add("hidden");rWC();toast(`✅ 已导入 ${arr.length} 种湿部化工`);}catch(e){alert("导入失败："+e.message);}}
function addWC(){const n=$("wn").value.trim();if(!n)return alert("填名称");const d=getWCD();d.unshift({name:n,cat:$("wc").value.trim()||"其他",role:$("wr").value.trim(),timing:$("wt").value.trim(),dosage:$("wd").value.trim(),overdose:$("wo").value.trim(),note:$("wn2").value.trim()});svWCD(d);["wn","wc","wr","wt","wd","wo","wn2"].forEach(k=>$(k).value="");$("wcAddB").classList.add("hidden");rWC();toast("已保存");}
function delWC(i){if(!confirm("删除？"))return;const d=getWCD();d.splice(i,1);svWCD(d);rWC();}

// 💬 美化版 AI 顾问（默认空工艺单 + 无复选框 + 顶部直接切模型）
function getChats(){try{return JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]");}catch(e){return [];}}
function svChats(l){localStorage.setItem("sop_chat_sessions",JSON.stringify(l));}
let curChatId=localStorage.getItem("sop_cur_chat")||"";
function ensureChat(){
  let cs=getChats();
  if(!cs.length){cs=[{id:"ch-"+Date.now(),title:"默认工艺咨询",updatedAt:Date.now(),msgs:[]}];svChats(cs);}
  if(!cs.some(x=>x.id===curChatId)){curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);}
  return cs;
}
function newChatSess(){const cs=getChats(),id="ch-"+Date.now();cs.unshift({id,title:"新对话 "+new Date().toTimeString().slice(0,5),updatedAt:Date.now(),msgs:[]});svChats(cs);curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();autoP();}
function selChatSess(id){curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();}
function delChatSess(id,e){e.stopPropagation();let cs=getChats();if(cs.length<=1)return toast("至少保留一个对话窗口",1);cs=cs.filter(x=>x.id!==id);svChats(cs);curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);rWs();autoP();}
function onChatSheetChange(val){chatSheetId=val;rWs();}
function onQuickChatMod(val){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  c.mod=val;
  if(/^(gpt-|o[134]-)/i.test(val)) c.prov="chatgpt";
  else if(/^gemini-/i.test(val)) c.prov="gemini";
  else c.prov="openai";
  localStorage.setItem("sop_gai_cfg",JSON.stringify(c));
  toast(`已切换模型：${val}`);
}
function rdChatImgs(e){readImgsProg(e.target.files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));e.target.value="";}

function renderChatView(){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  const adoptTarget=bindS||all.find(x=>x.id===actId)||null;
  const curMod=cfg.mod||"gemini-3.8-flash";

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 4px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单（纯通用造纸问答）—</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 [${esc(x.date||"")}] ${esc(x.title)}</option>`).join("");
  const modOpts=`<optgroup label="ChatGPT"><option value="gpt-6.1-terra" ${curMod==="gpt-6.1-terra"?"selected":""}>gpt-6.1-terra</option><option value="gpt-6-luna" ${curMod==="gpt-6-luna"?"selected":""}>gpt-6-luna</option><option value="gpt-6.2-sol" ${curMod==="gpt-6.2-sol"?"selected":""}>gpt-6.2-sol</option><option value="gpt-6.2-astra" ${curMod==="gpt-6.2-astra"?"selected":""}>gpt-6.2-astra</option><option value="gpt-4o" ${curMod==="gpt-4o"?"selected":""}>gpt-4o</option></optgroup><optgroup label="Gemini"><option value="gemini-3.8-flash" ${curMod==="gemini-3.8-flash"?"selected":""}>gemini-3.8-flash</option><option value="gemini-4-hydrogen" ${curMod==="gemini-4-hydrogen"?"selected":""}>gemini-4-hydrogen</option><option value="gemini-3-flash-preview" ${curMod==="gemini-3-flash-preview"?"selected":""}>gemini-3-flash-preview</option><option value="gemini-3.5-flash-lite" ${curMod==="gemini-3.5-flash-lite"?"selected":""}>gemini-3.5-flash-lite</option></optgroup><optgroup label="国内"><option value="Qwen/Qwen2.5-VL-72B-Instruct" ${curMod==="Qwen/Qwen2.5-VL-72B-Instruct"?"selected":""}>Qwen2.5-VL-72B</option><option value="qwen-vl-max" ${curMod==="qwen-vl-max"?"selected":""}>qwen-vl-max</option><option value="glm-4v-plus" ${curMod==="glm-4v-plus"?"selected":""}>glm-4v-plus</option></optgroup>`;

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我 · ${m.sheetTitle?`📎 《${esc(m.sheetTitle)}》`:"纯问答"}${m.imgCount?` · 📷${m.imgCount}张图`:""}</div><div class="cmsg user">${esc(m.text)}</div></div>`;
    const body=m.struct?`${aiStructHtml(m.struct)}<span class="ai-tag">· 已按字段结构化（结论 / 分块分析 / 工艺参数 / 生产数据）</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai">${body}<div class="cmsg-act">${m.adopted?`<span class="bok">✅ 已带时间写入《${esc(m.adoptedTo)}》并云同步</span>`:(m.dismissed?`<span style="font-size:11px;color:#94a3b8">已忽略</span>`:`${adoptTarget?`<button class="btn pm" onclick="adoptChat(${i})">✅ 采纳写入《${esc(adoptTarget.title)}》并云同步</button>`:""}<button class="btn" onclick="dismissChat(${i})">🙈 暂不使用</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:34px 16px;color:#64748b"><h3 style="color:var(--p);margin-bottom:8px">💬 AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.8">• 顶部工艺单默认为空（纯通用问答）；如需要结合某份单据分析，在上方下拉框选中即可。<br>• 每次提问<strong>仅发送本次内容，不含上文</strong>，不串台更省额度。<br>• 支持把图片<strong>直接拖进聊天框</strong>或点下方 📷 一次传多张！</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用 <strong>${esc(curMod)}</strong> 深入分析中（高清读取图片 → 结合工艺推演），请稍候...</div></div>`;

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)">${sheetOpts}</select>
        <div style="display:flex;gap:5px;align-items:center">
          <select style="padding:4px 7px;border:1px solid var(--bd);border-radius:6px;font-size:12px" onchange="onQuickChatMod(this.value)">${modOpts}</select>
          <button class="btn" style="padding:4px 8px" onclick="openGai()">🔑 Key</button>
        </div>
      </div>
      <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
      <div class="chat-in">
        <div class="prog-wrap hidden" id="chatUpProg" style="margin-top:0"><div class="prog-bar" id="chatUpBar"></div><span id="chatUpTxt">0%</span></div>
        ${chatImgs.length?`<div class="chat-imgs">${chatImgs.map((u,i)=>`<img src="${u}" style="height:46px;border:1px solid var(--bd);border-radius:6px" onclick="chatImgs.splice(${i},1);rWs()" title="点击删除" />`).join("")}</div>`:""}
        <div class="chat-composer">
          <textarea id="chatInput" rows="2" placeholder="输入造纸疑问，或拖入/粘贴现场图片（仅本次独立分析，不含上文）..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
          <div style="display:flex;gap:5px;align-items:center">
            <input type="file" id="chatImgIn" accept="image/*" multiple class="hidden" onchange="rdChatImgs(event)" />
            <button class="btn" style="padding:7px 9px" onclick="$('chatImgIn').click()" title="上传多张附图">📷${chatImgs.length?"("+chatImgs.length+")":""}</button>
            <button class="btn ai" style="padding:7px 14px" onclick="sendChat()">${chatBusy?"分析中":"发送"}</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  bindDrop("chatDropZone",fs=>readImgsProg(fs,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150)));
  const box=$("chatMsgsBox"); if(box) box.scrollTop=box.scrollHeight;
}

async function sendChat(){
  if(chatBusy)return;
  const q=$("chatInput").value.trim(); if(!q&&!chatImgs.length)return toast("请输入问题或附图",1);
  const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}"); if(!cfg.key){openGai();return alert("请先配置 API Key！");}
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  if(cur.msgs.length===0&&q) cur.title=q.slice(0,14);
  cur.msgs.push({role:"user",text:q||"（分析附图）",sheetTitle:s?.title||"",imgCount:chatImgs.length});
  cur.updatedAt=Date.now(); svChats(cs); chatBusy=true; rWs();

  try{
    let ctxStr="";
    if(s){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProduction:(s.productionRecords||[]).slice(0,2)};
      ctxStr=`\n【附带工艺与最新生产数据（不含历史对话）】：${JSON.stringify(clean)}`;
    }
    const prompt=`你是资深造纸制浆与抄纸工艺总工。请针对本次提问给出专业可落地的建议（不假设任何历史对话），并严格按下列字段逐项填写，禁止把内容堆成一段。
输出严格JSON：
{"title":"本次主题(不超过18字)","conclusion":"一句话总体结论","sections":[{"type":"engine|linkage|control|risk|field","title":"分块标题(如 配浆与游离度、网压涂干燥联动、湿部化工、纸病风险、车间执行)","items":["可直接执行的一条建议","另一条建议"]}],"craft":[{"item":"工艺参数名(如 网速/压榨线压/耐折CD)","value":"建议取值","note":"依据或适用条件"}],"production":[{"item":"生产数据项(如 定量/水分/厚度)","value":"目标值或实测值","note":"调整方向"}]}
【硬性要求】1 必须逐字段填写，sections、craft、production 分别写清，禁止整段文字；2 禁止出现 markdown、星号、井号、连字符列表符号与"1."式序号；3 items 每条只写一句话；4 提问或图中无依据的字段留空字符串，不要编造；5 只输出 JSON，不要解释文字。${ctxStr}
【本次问题】：${q}`;
    const ans=await callGai(prompt,chatImgs,{expectJson:true,think:"LOW"});
    chatImgs=[];
    const st=parseStruct(ans);
    cur.msgs.push({role:"ai",text:st.conclusion||cleanTxt(st.raw).slice(0,300),struct:st,qRef:q.slice(0,18)});
    cur.updatedAt=Date.now(); svChats(cs); autoP();
  }catch(e){
    cur.msgs.push({role:"ai",text:"❌ 请求失败："+e.message+(e.hint?"\n💡 "+e.hint:""),dismissed:true}); svChats(cs);
  }finally{chatBusy=false;rWs();}
}
async function adoptChat(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=(chatSheetId?all.find(x=>x.id===chatSheetId):null)||all.find(x=>x.id===actId), m=cur.msgs[idx];
  if(!s||!m)return;
  const tm=nowStr(), st=m.struct||parseStruct(m.text);
  const secs=(st.sections&&st.sections.length)?st.sections:[{type:"field",title:m.qRef||"工艺建议",items:cleanTxt(m.text).split("\n")}];
  const cards=secs.map(c=>({type:c.type||"field",title:`💬 AI顾问：${cleanTxt(c.title)||m.qRef||"工艺建议"}`,createdAt:tm,items:(c.items||[]).map(x=>cleanTxt(x)).filter(Boolean)}));
  if(st.conclusion) cards.unshift({type:"field",title:`💬 AI顾问结论：${m.qRef||"本次提问"}`,createdAt:tm,items:[cleanTxt(st.conclusion)]});
  s.analysis=[...cards,...(s.analysis||[])];
  const craft=[...(st.craft||[]),...(st.production||[])];
  if(craft.length) applyAiCraft(s,craft);
  s.updatedAt=Date.now(); await dbPut(s);
  m.adopted=true; m.adoptedTo=s.title; svChats(cs);
  rSb(); rWs(); autoP();
  toast(`✅ 分析 ${cards.length} 块已进预测分析页${craft.length?`；工艺/生产 ${craft.length} 项已填生产页`:""}，已云同步`);
}
function dismissChat(idx){const cs=ensureChat(),cur=cs.find(x=>x.id===curChatId)||cs[0];if(cur.msgs[idx]){cur.msgs[idx].dismissed=true;svChats(cs);rWs();}}

window.addEventListener("paste",e=>{
  const ip=!$("edM").classList.contains("hidden"),iq=!$("qiM").classList.contains("hidden"),ig=!$("gaiM").classList.contains("hidden"),ic=(cView==="chat");
  if(!ip&&!iq&&!ig&&!ic)return;
  const files=[...(e.clipboardData||e.originalEvent.clipboardData).items].filter(it=>it.type.includes("image")).map(it=>it.getAsFile());
  if(!files.length)return;
  if(ip){const arr=[];readImgsProg(files,arr,null,null,null,()=>{tPI=arr[0]||"";sImg("edP",tPI);});}
  else if(iq){const arr=[];readImgsProg(files,arr,"qiUpProg","qiUpBar","qiUpTxt",()=>{tQI=arr[0]||"";sImg("qiP",tQI);});}
  else if(ig) readImgsProg(files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);
  else readImgsProg(files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));
});

boot();