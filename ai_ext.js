const VERSION_LOGS=[
  {v:"V14.4",d:"2026-12-22",items:["识图日期不再误判：图片无年份时统一按当前日期(月/日仍保留)，彻底修掉识别成 2023 年的问题","生产记录班次补全：提示词强制逐段提取早/中/夜三班，识别不足 3 条时自动二次复核补漏","AI识图弹窗新增【补充文字信息】输入框，文字与图片一并发给 AI 共同分析","AI顾问输出改为按字段逐项填充(结论/分块分析/工艺参数/生产数据)，自动清理连字符、星号、井号等格式标记","分析类内容统一进【预测分析】页面，识别出的工艺要素与实际生产数据在【实际生产】页面按表格分栏排版"]},
  {v:"V14.3",d:"2026-12-22",items:["将【🧪 湿部化工百科】直接内置进主框架(框架与数据依然分离并自动云同步)，不再怕换网址丢失","AI识图与AI顾问的模型下拉框直接平铺全部 ChatGPT / Gemini / 国内模型，选模型自动切平台，不再隐藏ChatGPT"]},
  {v:"V14.2",d:"2026-12-22",items:["全面美化【💬 AI顾问】气泡界面，取消多余勾选框，顶部工艺单默认为空(纯问答)","所有图片/文件区支持鼠标直接拖放添加，并新增读取进度条与显眼的分析进度条+3行滚动日志"]},
  {v:"V14.1",d:"2026-12-22",items:["新增 ChatGPT / OpenAI 官方接口直连与 429 额度用尽中文提醒"]},
  {v:"V14.0",d:"2026-12-22",items:["新增可点击的版本日志、生产记录多班次智能匹配、AI顾问多对话窗口、AI岗位分析及带时间前缀的【🔄 AI更新分析】"]},
  {v:"V1.0~V13.1",d:"2026-12-21",items:["HTML/CSS/JS分离、手机100dvh底部防遮挡、纯框架化、云端打包同步、纸病库与改纸分析"]}
];

/* ============ V14.4 解析与规范化工具 ============ */
function parseJson(t){
  const raw=strip(t||"");
  const mO=raw.match(/\{[\s\S]*\}/), mA=raw.match(/\[[\s\S]*\]/);
  const cand=mO?mO[0]:(mA?mA[0]:"");
  if(cand){try{return JSON.parse(cand);}catch(e){}}
  return JSON.parse(raw);
}
// 生产班次记录逐字段清洗（空值不臆造、文本去符号、日期归到当前年）
function normRec(raw,tm,extra){
  const r=raw||{},cs=v=>cleanTxt(v);
  const date=normDate(r.date);
  const shift=normShift(r.shift||(String(r.label||"").match(/(早|中|夜|白|晚)班?/)||[])[0]);
  const p=r.pmSummary||{}, g=r.pulpLog||{}, l=r.labResults||{};
  const pmSummary={speed:cs(p.speed),coat:cs(p.coat),calender:cs(p.calender),press:cs(p.press),rod:cs(p.rod),plyConc:cs(p.plyConc),moisture:cs(p.moisture),basisWt:cs(p.basisWt),thickness:cs(p.thickness),dryers:cs(p.dryers),additives:cs(p.additives),note:cs(p.note)};
  const pmLayers=(Array.isArray(r.pmLayers)?r.pmLayers:[]).map(x=>({layer:cs(x.layer),ratio:cs(x.ratio),dry:cs(x.dry),wtFlow:cs(x.wtFlow),jwHead:cs(x.jwHead),currFreq:cs(x.currFreq),ph:cs(x.ph),alum:cs(x.alum),pid:cs(x.pid),rosin:cs(x.rosin),blade:cs(x.blade),defoam:cs(x.defoam)}));
  const pulpLog={ratioTimeline:cleanList(g.ratioTimeline),refining:(Array.isArray(g.refining)?g.refining:[]).map(x=>({line:cs(x.line),pulp:cs(x.pulp),power:cs(x.power),energy:cs(x.energy),flow:cs(x.flow),csfStd:cs(x.csfStd)}))};
  const insight=cs(l.shiftInsight);
  const labResults={pressure:cs(l.pressure),moisture:cs(l.moisture),foldCD:cs(l.foldCD),foldMD:cs(l.foldMD),bond:cs(l.bond),stiffCD:cs(l.stiffCD),stiffMD:cs(l.stiffMD),pickTop:cs(l.pickTop),pickBot:cs(l.pickBot),color:cs(l.color),shiftInsight:insight};
  const grade=cs(r.grade)||cs(r.categoryHint);
  const label=cs(r.label)||`${date.slice(5)} ${shift}${grade?" ("+grade+")":""}`;
  const insightItems=insight?cleanList(insight.split(/\n|[；;]/)).filter(x=>x.length>1):[];
  return {categoryHint:cs(r.categoryHint),label,date,shift,grade,pmSummary,pmLayers,pulpLog,labResults,insightItems,userInput:extra||"",createdAt:tm};
}

// 把 AI 顾问返回的文本强制整理成"结构化字段"，避免整段堆砌
function parseStruct(txt){
  const raw=strip(txt||"");
  let o=null; const m=raw.match(/\{[\s\S]*\}/);
  if(m){try{o=JSON.parse(m[0]);}catch(e){}}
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
  if(!w)return; w.classList.remove("hidden"); b.style.width=pct+"%"; t.textContent=txt;
}

function setProvQuick(p){ $("gProv").value=p; togGaiP(true); }
function onModSelChg(val){
  if(!val) return;
  $("gMod").value=val;
  if(val.startsWith("gpt-")) $("gProv").value="chatgpt";
  else if(val.startsWith("gemini-")) $("gProv").value="gemini";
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

function openGai(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  $("gProv").value=c.prov||"gemini"; $("gMod").value=c.mod||"gemini-3.8-flash";
  $("gKey").value=c.key||""; $("gUrl").value=c.url||"https://api.siliconflow.cn/v1";
  const tg=$("gProdTarget");
  tg.innerHTML=`<option value="__auto__">🤖 AI自动识别纸种/日期智能匹配工艺单</option>`+all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("");
  if(actId) tg.value=actId;
  $("gProdTBox").classList.toggle("hidden",$("gMode").value!=="prod");
  $("gLogBox").innerHTML=""; $("gLogBox").classList.add("hidden");
  $("gRunProg").classList.add("hidden");
  if($("gText")&&!$("gText").value.trim()) $("gText").value="";
  if(!gImgs.length)$("gUpProg").classList.add("hidden");
  togGaiP(false); rGaiImgs(); $("gaiM").classList.remove("hidden");
}
function svGai(){localStorage.setItem("sop_gai_cfg",JSON.stringify({prov:$("gProv").value,mod:$("gMod").value.trim(),key:$("gKey").value.trim(),url:$("gUrl").value.trim().replace(/\/$/,"")}));toast("API 配置已保存");}
function addGaiImgs(e){readImgsProg(e.target.files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:92px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}

async function callGai(prompt,imgs){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("gProv")?.value||c.prov||"gemini", mod=($("gMod")?.value||c.mod||"gemini-3.8-flash").trim(), key=($("gKey")?.value||c.key||"").trim(), url=($("gUrl")?.value||c.url||"https://api.siliconflow.cn/v1").trim().replace(/\/$/,"");
  if(!key)throw new Error("请先在【🤖 AI识图】或【⚙️ 换模型/Key】里填入 API Key");
  const list=imgs||[];
  if(prov==="gemini"){
    const parts=[{text:prompt}]; list.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mod}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts}],generationConfig:{temperature:.1}})});
    if(r.status===429)throw new Error(`模型 ${mod} 今日免费额度(20次)已用完！请切到 gemini-4-hydrogen / gemini-3.5-flash-lite 或改用 ChatGPT！`);
    if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());const d=await r.json();
    return(d.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }
  const ep=prov==="chatgpt"?"https://api.openai.com/v1/chat/completions":`${url}/chat/completions`;
  const ct=[{type:"text",text:prompt}]; list.forEach(u=>ct.push({type:"image_url",image_url:{url:u}}));
  const r=await fetch(ep,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify({model:mod,temperature:.1,messages:[{role:"user",content:ct}]})});
  if(r.status===429)throw new Error(`当前接口(${mod})请求超限或余额不足(429)！`);
  if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());const d=await r.json();return d.choices[0].message.content;
}

function smartMatchSheet(rec){
  if(!all.length) return null;
  let best=all[0], bestScore=-1;
  const gt=((rec.grade||"")+" "+(rec.categoryHint||"")).toLowerCase(), gw=(gt.match(/\d{3}/g)||[]);
  all.forEach(s=>{
    let sc=0; const st=((s.category||"")+" "+(s.title||"")+" "+(s.specs||"")).toLowerCase();
    ["白芯","烟包","康美","利乐","液包","本色","纸杯","重包","白卡"].forEach(k=>{if(gt.includes(k)&&st.includes(k))sc+=10;});
    gw.forEach(w=>{if(st.includes(w))sc+=8;});
    if(s.date&&rec.date&&rec.date>=s.date) sc+=3;
    if(sc>bestScore){bestScore=sc;best=s;}
  });
  return {sheet:best,score:bestScore};
}

async function runGai(){
  const md=$("gMode").value,b=$("gRunB"),st=$("gSt"),lb="gLogBox";
  if(!gImgs.length)return alert("请先上传或拖入图片");
  svGai(); b.disabled=1; $(lb).innerHTML=""; st.textContent="分析中...";
  const extra=cleanTxt($("gText")?$("gText").value:"");
  const extraLine=extra?`\n【用户补充文字信息（与图片同等重要，必须一并纳入判断；与图片内容冲突时以本段为准）】：${extra}`:"\n【用户补充文字信息】：本次无补充";
  try{
    const td=todayStr(), tm=nowStr();
    setRunProg(15,"1/4 正在编码图片...");
    addLog(lb,`已加载 ${gImgs.length} 张图片${extra?"，附带补充文字 "+extra.length+" 字":""}，连接 ${$("gMod").value}...`);
    if(md==="sop"){
      setRunProg(45,"2/4 正在请求 AI 识别工艺与生成6维分析...");
      addLog(lb,"正在识别制浆/抄纸工艺、绿标重点项与化工配方...");
      const p=`你是资深造纸总工。请逐张完整读取图片中的表格、绿标重点与手写标注(多张图合并为同一份工艺单)，并做全面工程解析(每块3-5条可落地建议)。
【硬性规则】
1. 只填写图片中真实可见的内容，看不清或图中没有的一律输出空字符串""，严禁猜测、编造或套用模板。
2. 图片没有标注年份时，date 必须输出 "${td}"(当前日期)；只有月/日也输出 "${td}"；严禁推测年份(如 2023)。
3. 所有文字字段为纯文本：禁止 markdown、星号、井号、连字符列表符号与"1."式序号，多重内容用中文顿号或分号分隔。
4. 图中出现的每一项工艺参数与生产要素，逐项放入 craftFields(item 参数名、value 取值、note 出处说明)，便于系统逐栏填入生产界面。
5. 只输出纯 JSON，不要任何解释文字与代码块标记。${extraLine}
输出严格JSON：{"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"paperMachine":{"enabled":true,"title":"","speed":"","customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"craftFields":[{"item":"","value":"","note":""}],"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控","items":[]},{"type":"control","title":"3. 湿部化工添加时机与过量风险","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量风险","items":[]},{"type":"field","title":"5. 车间转产清线与交接班建议","items":[]}]}`;
      const txt=await callGai(p,gImgs);
      setRunProg(80,"3/4 正在解析结构并逐字段清洗...");
      addLog(lb,"模型返回成功，正在解析 JSON、校准日期并清理格式标记...");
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
      const rec={...parsed,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),imageData:gImgs[0]||"",userInput:extra,updatedAt:Date.now()};
      applyAiCraft(rec,craft);
      await dbPut(rec); all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));
      actId=rec.id; setRunProg(100,"4/4 ✅ 识别分析完成并入库！");
      addLog(lb,`✅ 已新建工艺单《${rec.title}》，日期 ${rec.date}，工艺要素 ${(rec.aiCraft||[]).length} 项，分析卡片 ${(rec.analysis||[]).length} 块，触发云同步...`);
      rSb(); swV("analysis"); autoP(); st.textContent="✅ 完成"; toast("✅ 工艺单已入库");
      if($("gText"))$("gText").value="";
    }
    if(md==="prod"){
      if(!all.length)throw new Error("请先导入或创建标准工艺单");
      setRunProg(45,"2/4 正在识别手写生产记录...");
      addLog(lb,"正在识别手写纸机/制浆/物检记录(强制逐段提取早/中/夜三班)...");
      const p=`你是造纸车间统计审核员。请自上而下逐段读取图片中的手写生产记录。
【硬性规则】
1. 一页记录通常包含 早班、中班、夜班(或白班/中班/夜班、甲/乙/丙班)三段：必须逐段单独输出，records 条数必须等于图中实际班段数，严禁只输出第一段，严禁把多个班次合并成一条。
2. 每条 record 的 shift 写真实班别(早班/中班/夜班)；图中写"早/丁"这类则原样保留。
3. 只填图中真实可见的数值，空白或看不清一律输出 ""，严禁推测、编造或沿用上一班数据；单位照图中写法保留。
4. 图片没有标注年份时，每条 date 一律输出 "${td}"(当前日期)；只有月/日也输出 "${td}"，禁止推测年份(如 2023)。
5. 纯文本，禁止 markdown、星号、井号、连字符列表符号与"1."式序号。
6. 每班的偏差分析与调机建议写入对应 labResults.shiftInsight(纯文本一段，不要列表符号)。
7. 图中出现的工艺与生产要素，逐项输出到 craftFields(item 参数名、value 取值、note 说明)。${extraLine}
输出严格JSON：{"records":[{"categoryHint":"如白芯烟包/康美/纸杯","label":"如 12.18 早/丁 (240g)","date":"YYYY-MM-DD","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":""}}],"craftFields":[{"item":"","value":"","note":""}]}`;
      const txt=await callGai(p,gImgs);
      setRunProg(68,"3/4 正在校验班次数量并二次补漏...");
      const parsed=parseJson(txt);
      let list=(Array.isArray(parsed)?parsed:(Array.isArray(parsed.records)?parsed.records:[parsed])).filter(r=>r&&(r.date||r.shift||r.label||r.grade||r.pmSummary||r.labResults));
      let craft=Array.isArray(parsed.craftFields)?parsed.craftFields:[];
      addLog(lb,`首轮识别到 ${list.length} 个班次`);
      if(gImgs.length&&list.length<3){
        addLog(lb,`⚠ 仅识别到 ${list.length} 个班次(一页通常有 3 班)，正在二次逐段复核补漏...`);
        try{
          const p2=`你是造纸车间统计审核员。上一次识别只输出了 ${list.length} 条班次记录，明显存在遗漏。请重新自上而下逐段扫描图片的每一段记录，把早班、中班、夜班(或白班/中班/夜班)每一段都单独输出一条 record，不得遗漏、不得合并、不得虚构。
【硬性规则】无年份时每条 date 一律输出 "${td}"；只填图中真实可见内容，空白输出 ""；纯文本禁止 markdown 与列表符号；shift 写真实班别；每班建议写入 labResults.shiftInsight。${extraLine}
输出严格JSON：{"records":[{"label":"","date":"","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[],"pulpLog":{"ratioTimeline":[],"refining":[]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":""}}]}`;
          const txt2=await callGai(p2,gImgs);
          const j2=parseJson(txt2), more=Array.isArray(j2)?j2:(Array.isArray(j2.records)?j2.records:[]);
          const mk=r=>`${normDate(r&&r.date)}|${normShift(r&&r.shift)}|${cleanTxt(r&&r.label).slice(0,10)}`;
          const seen=new Set(list.map(mk));
          more.forEach(r=>{if(!r)return;const k=mk(r);if(seen.has(k))return;seen.add(k);list.push(r);});
          if(Array.isArray(j2.craftFields)&&j2.craftFields.length) craft=craft.concat(j2.craftFields);
          addLog(lb,`复核后共 ${list.length} 个班次`);
        }catch(e2){addLog(lb,"补漏复核失败(不影响已识别结果)："+e2.message);}
      }
      const shRank=x=>{const t=String((x&&x.shift)||"");return /早|白|丁/.test(t)?0:/中/.test(t)?1:/夜|丙/.test(t)?2:3;};
      list=list.sort((a,b)=>normDate(a&&a.date).localeCompare(normDate(b&&b.date))||shRank(a)-shRank(b));
      const selTarget=$("gProdTarget").value; let added=0, lastSheet=null;
      for(const raw of list){
        const r=normRec(raw,tm,extra);
        let tg=selTarget==="__auto__"?smartMatchSheet(r).sheet:all.find(x=>x.id===selTarget);
        if(!tg){addLog(lb,`班次 ${r.date} ${r.shift} 未匹配到工艺单，已跳过`);continue;}
        const ck=chkMatch(tg,r.date,r.grade);
        addLog(lb,`班次 ${r.date} ${r.shift} → 匹配《${tg.title}》(${ck.ok?"匹配":"待确认"})`);
        if(!ck.ok&&!confirm(`${ck.msg}\n\n是否挂入《${tg.title}》？`)) continue;
        const ins=[...(r.insightItems||[])];
        const pure={...r}; delete pure.insightItems;
        tg.productionRecords=[{...pure,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)},...(tg.productionRecords||[])];
        if(craft&&craft.length) applyAiCraft(tg,craft);
        if(ins.length) tg.analysis=[{type:"prod-cmp",title:`🏭 ${r.date} ${r.shift} 班次分析结论`,createdAt:tm,items:ins},...(tg.analysis||[])];
        tg.updatedAt=Date.now(); await dbPut(tg); lastSheet=tg; added++;
      }
      if(lastSheet){
        lastSheet.productionRecords=(lastSheet.productionRecords||[]).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||shRank(b)-shRank(a));
        await dbPut(lastSheet);
        actId=lastSheet.id; rSb(); swV("production",0); autoP();
      }
      setRunProg(100,`4/4 ✅ 已入库 ${added} 个班次！`);
      addLog(lb,`✅ 成功入库 ${added} 个生产班次并云同步！`);
      st.textContent=`✅ 入库 ${added} 班`; toast(`✅ 已入库 ${added} 个生产班次`);
      if($("gText"))$("gText").value="";
    }
  }catch(e){setRunProg(0,"❌ 识别中断");addLog(lb,"❌ 错误："+e.message); st.textContent="❌ 失败"; alert("识别出错："+e.message);}finally{b.disabled=0;}
}

async function reanalyzeSheet(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const tm=nowStr(), btn=$("reanaBtn"); if(btn){btn.disabled=1;btn.textContent="⏳ 更新分析中...";}
  try{
    const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
    let newCards=[];
    if(cfg.key){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,productionRecords:(s.productionRecords||[]).slice(0,4)};
      const p=`你是造纸总工。根据最新工艺单和实际生产记录重新做综合研判，严格输出纯JSON数组:[{"type":"prod-cmp","title":"AI重新复盘：工艺与实测偏差","items":["..."]},{"type":"risk","title":"AI重新评估：最新纸病与化工风险","items":["..."]}]。数据：${JSON.stringify(clean)}`;
      const txt=await callGai(p,[]); const mA=strip(txt).match(/\[[\s\S]*\]/);
      newCards=JSON.parse(mA?mA[0]:strip(txt)).map(c=>({...c,title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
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
    const p=`你是造纸厂长。请根据以下工艺单和生产记录，按车间岗位拆解具体工作内容、核心参数与防错注意方向。严格输出纯JSON数组:[{"type":"engine","title":"1. 碎浆配浆岗","items":[]},{"type":"control","title":"2. 磨浆盘磨岗","items":[]},{"type":"linkage","title":"3. 湿部化工岗","items":[]},{"type":"field","title":"4. 网部压榨干燥涂布岗","items":[]},{"type":"risk","title":"5. 物检复卷与班长统筹岗","items":[]}]。数据：${JSON.stringify(clean)}`;
    addLog(lb,"正在请求 AI 生成各岗位精准指导...");
    const txt=await callGai(p,[]), mA=strip(txt).match(/\[[\s\S]*\]/);
    tmpRoleCards=JSON.parse(mA?mA[0]:strip(txt));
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
  if(val.startsWith("gpt-")) c.prov="chatgpt";
  else if(val.startsWith("gemini-")) c.prov="gemini";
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
  const modOpts=`<optgroup label="ChatGPT"><option value="gpt-6.1-terra" ${curMod==="gpt-6.1-terra"?"selected":""}>gpt-6.1-terra</option><option value="gpt-6-luna" ${curMod==="gpt-6-luna"?"selected":""}>gpt-6-luna</option><option value="gpt-6.2-sol" ${curMod==="gpt-6.2-sol"?"selected":""}>gpt-6.2-sol</option><option value="gpt-6.3-astra" ${curMod==="gpt-6.3-astra"?"selected":""}>gpt-6.3-astra</option><option value="gpt-4o" ${curMod==="gpt-4o"?"selected":""}>gpt-4o</option></optgroup><optgroup label="Gemini"><option value="gemini-3.8-flash" ${curMod==="gemini-3.8-flash"?"selected":""}>gemini-3.8-flash</option><option value="gemini-4-hydrogen" ${curMod==="gemini-4-hydrogen"?"selected":""}>gemini-4-hydrogen</option><option value="gemini-3-flash-preview" ${curMod==="gemini-3-flash-preview"?"selected":""}>gemini-3-flash-preview</option><option value="gemini-3.5-flash-lite" ${curMod==="gemini-3.5-flash-lite"?"selected":""}>gemini-3.5-flash-lite</option></optgroup><optgroup label="国内"><option value="Qwen/Qwen2.5-VL-72B-Instruct" ${curMod==="Qwen/Qwen2.5-VL-72B-Instruct"?"selected":""}>Qwen2.5-VL-72B</option><option value="qwen-vl-max" ${curMod==="qwen-vl-max"?"selected":""}>qwen-vl-max</option><option value="glm-4v-plus" ${curMod==="glm-4v-plus"?"selected":""}>glm-4v-plus</option></optgroup>`;

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我 · ${m.sheetTitle?`📎 《${esc(m.sheetTitle)}》`:"纯问答"}${m.imgCount?` · 📷${m.imgCount}张图`:""}</div><div class="cmsg user">${esc(m.text)}</div></div>`;
    const body=m.struct?`${aiStructHtml(m.struct)}<span class="ai-tag">· 已按字段结构化（结论 / 分块分析 / 工艺参数 / 生产数据）</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai">${body}<div class="cmsg-act">${m.adopted?`<span class="bok">✅ 已带时间写入《${esc(m.adoptedTo)}》并云同步</span>`:(m.dismissed?`<span style="font-size:11px;color:#94a3b8">已忽略</span>`:`${adoptTarget?`<button class="btn pm" onclick="adoptChat(${i})">✅ 采纳写入《${esc(adoptTarget.title)}》并云同步</button>`:""}<button class="btn" onclick="dismissChat(${i})">🙈 暂不使用</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:34px 16px;color:#64748b"><h3 style="color:var(--p);margin-bottom:8px">💬 AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.8">• 顶部工艺单默认为空（纯通用问答）；如需要结合某份单据分析，在上方下拉框选中即可。<br>• 每次提问<strong>仅发送本次内容，不含上文</strong>，不串台更省额度。<br>• 支持把图片<strong>直接拖进聊天框</strong>或点下方 📷 一次传多张！</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用 <strong>${esc(curMod)}</strong> 深入分析中（读取图片 → 结合工艺推演），请稍候...</div></div>`;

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
    const ans=await callGai(prompt,chatImgs);
    chatImgs=[];
    const st=parseStruct(ans);
    cur.msgs.push({role:"ai",text:st.conclusion||cleanTxt(st.raw).slice(0,300),struct:st,qRef:q.slice(0,18)});
    cur.updatedAt=Date.now(); svChats(cs); autoP();
  }catch(e){
    cur.msgs.push({role:"ai",text:"❌ 请求失败："+e.message,dismissed:true}); svChats(cs);
  }finally{chatBusy=false;rWs();}
}
async function adoptChat(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=(chatSheetId?all.find(x=>x.id===chatSheetId):null)||all.find(x=>x.id===actId), m=cur.msgs[idx];
  if(!s||!m)return;
  const tm=nowStr(), st=m.struct||parseStruct(m.text);
  // ①分析类内容 → 分析页面（按块逐条，不整段）
  const secs=(st.sections&&st.sections.length)?st.sections:[{type:"field",title:m.qRef||"工艺建议",items:cleanTxt(m.text).split("\n")}];
  const cards=secs.map(c=>({type:c.type||"field",title:`💬 AI顾问：${cleanTxt(c.title)||m.qRef||"工艺建议"}`,createdAt:tm,items:(c.items||[]).map(x=>cleanTxt(x)).filter(Boolean)}));
  if(st.conclusion) cards.unshift({type:"field",title:`💬 AI顾问结论：${m.qRef||"本次提问"}`,createdAt:tm,items:[cleanTxt(st.conclusion)]});
  s.analysis=[...cards,...(s.analysis||[])];
  // ②工艺要素/实际生产数据 → 生产页面（逐项入栏）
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