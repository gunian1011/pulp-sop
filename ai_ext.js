const VERSION_LOGS=[
  {v:"V14.2",d:"2026-12-22",items:["全面美化【💬 AI顾问】对话界面，取消输入框上方多余勾选框，顶部工艺单选择默认为空(纯问答)","优化大模型平台切换：选 ChatGPT 时模型列表自动切为 gpt-6.1-terra / gpt-6-luna / gpt-6.2-sol / gpt-6.3-astra / gpt-4o","所有图片/文件区支持鼠标直接拖放添加，并新增实时读取进度条(0-100%)","AI识图新增显眼的分析进度条+自动滚屏3行日志，对话发送新增思考动画反馈"]},
  {v:"V14.1",d:"2026-12-22",items:["新增 ChatGPT / OpenAI 官方接口直连与 429 额度用尽中文提醒"]},
  {v:"V14.0",d:"2026-12-22",items:["新增可点击的版本升级历史面板、生产记录多班次识别与智能匹配、3行滚动进度屏、AI顾问多对话窗口、AI岗位分析及带时间前缀的【🔄 AI更新分析】"]},
  {v:"V13.1",d:"2026-12-22",items:["HTML/CSS/JS 分离部署，修复手机底部工具栏遮挡，新增 AI顾问独立 Tab"]},
  {v:"V13.0",d:"2026-12-22",items:["融合 Gemini/国内视觉接口进主程序，新增动态纸病与化工预测引擎，精简工具栏"]},
  {v:"V12.1",d:"2026-12-20",items:["主程序纯框架化，合入云端打包同步、插件扩展、【🩺 纸病诊断库】与【🔄 双单改纸分析】"]},
  {v:"V1.0~V11.0",d:"2026-12-19",items:["从单文件工艺单演进为工艺/实际生产分离、支持.txt/.json导入、模块化显隐、14品类目录、排产禁忌及计算器"]}
];

const MODEL_MAP={
  gemini:[
    {v:"gemini-3.8-flash",t:"gemini-3.8-flash (免费20次/天·推荐)"},
    {v:"gemini-4-hydrogen",t:"gemini-4-hydrogen (Gemini4·免费备用)"},
    {v:"gemini-3-flash-preview",t:"gemini-3-flash-preview (免费备用)"},
    {v:"gemini-3.5-flash-lite",t:"gemini-3.5-flash-lite (轻量备用)"},
    {v:"",t:"自定义模型..."}
  ],
  chatgpt:[
    {v:"gpt-6.1-terra",t:"gpt-6.1-terra (ChatGPT视觉识图·快且省)"},
    {v:"gpt-6-luna",t:"gpt-6-luna (超低价轻量版)"},
    {v:"gpt-6.2-sol",t:"gpt-6.2-sol (均衡主力版)"},
    {v:"gpt-6.3-astra",t:"gpt-6.3-astra (旗舰深度分析)"},
    {v:"gpt-4o",t:"gpt-4o (兼容旧Key)"},
    {v:"",t:"自定义模型..."}
  ],
  openai:[
    {v:"Qwen/Qwen2.5-VL-72B-Instruct",t:"硅基流动: Qwen2.5-VL-72B-Instruct"},
    {v:"qwen-vl-max",t:"阿里云百炼: qwen-vl-max"},
    {v:"glm-4v-plus",t:"智谱 BigModel: glm-4v-plus"},
    {v:"",t:"自定义模型..."}
  ]
};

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

function togGaiP(resetMod){
  const p=$("gProv").value;
  $("gUrlB").classList.toggle("hidden",p!=="openai");
  const opts=MODEL_MAP[p]||MODEL_MAP.gemini;
  $("gModSel").innerHTML=opts.map(o=>`<option value="${esc(o.v)}">${esc(o.t)}</option>`).join("");
  if(resetMod){
    $("gMod").value=opts[0].v;
    $("gModSel").value=opts[0].v;
  }else{
    const cur=$("gMod").value.trim();
    $("gModSel").value=opts.some(o=>o.v===cur)?cur:"";
  }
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
  if(!gImgs.length)$("gUpProg").classList.add("hidden");
  togGaiP(false); rGaiImgs(); $("gaiM").classList.remove("hidden");
}
function svGai(){localStorage.setItem("sop_gai_cfg",JSON.stringify({prov:$("gProv").value,mod:$("gMod").value.trim(),key:$("gKey").value.trim(),url:$("gUrl").value.trim().replace(/\/$/,"")}));toast("API 配置已保存");}
function addGaiImgs(e){readImgsProg(e.target.files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:92px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}

async function callGai(prompt,imgs){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("gProv")?.value||c.prov||"gemini", mod=($("gMod")?.value||c.mod||"gemini-3.8-flash").trim(), key=($("gKey")?.value||c.key||"").trim(), url=($("gUrl")?.value||c.url||"https://api.siliconflow.cn/v1").trim().replace(/\/$/,"");
  if(!key)throw new Error("请先在【🤖 AI识图】里填入 API Key");
  const list=imgs||[];
  if(prov==="gemini"){
    const parts=[{text:prompt}]; list.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mod}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts}],generationConfig:{temperature:.1}})});
    if(r.status===429)throw new Error(`模型 ${mod} 今日免费额度(20次)已用完！请换选 gemini-4-hydrogen / gemini-3.5-flash-lite 或改用 ChatGPT 接口！`);
    if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());const d=await r.json();
    return(d.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }
  const ep=prov==="chatgpt"?"https://api.openai.com/v1/chat/completions":`${url}/chat/completions`;
  const ct=[{type:"text",text:prompt}]; list.forEach(u=>ct.push({type:"image_url",image_url:{url:u}}));
  const r=await fetch(ep,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify({model:mod,temperature:.1,messages:[{role:"user",content:ct}]})});
  if(r.status===429)throw new Error(`当前接口(${mod})请求超限或余额不足(429)，请检查额度或切换模型！`);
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
  try{
    const td=new Date().toISOString().slice(0,10), tm=nowStr();
    setRunProg(15,"1/4 正在编码图片...");
    addLog(lb,`已加载 ${gImgs.length} 张图片，连接 ${$("gMod").value}...`);
    if(md==="sop"){
      setRunProg(45,"2/4 正在请求 AI 识别工艺与生成6维分析...");
      addLog(lb,"正在识别制浆/抄纸工艺、绿标重点项与化工配方...");
      const p=`你是资深造纸总工。完整识别所有图片(多张图合并成一份)，做全面工程解析(每块3-5条实操建议)。严格输出纯JSON(无markdown标记，日期未标用${td}):{"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"paperMachine":{"enabled":true,"title":"","speed":"","customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控","items":[]},{"type":"control","title":"3. 湿部化工添加时机与过量风险","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量风险","items":[]},{"type":"field","title":"5. 车间转产清线与交接班建议","items":[]}]}`;
      const txt=await callGai(p,gImgs);
      setRunProg(80,"3/4 正在解析结构并加时间戳...");
      addLog(lb,"模型返回成功，正在解析 JSON 并入库...");
      const mJ=strip(txt).match(/\{[\s\S]*\}/), parsed=JSON.parse(mJ?mJ[0]:strip(txt));
      parsed.analysis=(parsed.analysis||[]).map(c=>({...c,createdAt:tm}));
      const rec={...parsed,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),date:parsed.date||td,imageData:gImgs[0]||"",updatedAt:Date.now()};
      await dbPut(rec); all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));
      actId=rec.id; setRunProg(100,"4/4 ✅ 识别分析完成并入库！");
      addLog(lb,`✅ 已新建工艺单《${rec.title}》，触发云同步...`);
      rSb(); swV("analysis"); autoP(); st.textContent="✅ 完成"; toast("✅ 工艺单已入库");
    }
    if(md==="prod"){
      if(!all.length)throw new Error("请先导入或创建标准工艺单");
      setRunProg(45,"2/4 正在识别手写生产记录...");
      addLog(lb,"正在识别手写纸机/制浆/物检记录(支持单图多班次)...");
      const p=`你是造纸车间统计审核员。识别图片中全部手写生产记录(若一页有多个班次请全部提取为数组)，输出纯JSON:{"records":[{"categoryHint":"如白芯烟包/康美/纸杯","label":"如 12.18 早/丁 (240g)","date":"YYYY-MM-DD","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":"偏差分析与调机建议"}}]}`;
      const txt=await callGai(p,gImgs);
      setRunProg(80,"3/4 正在智能匹配工艺单与核对定量...");
      addLog(lb,"模型返回成功，正在匹配对应工艺单...");
      const mJ=strip(txt).match(/\{[\s\S]*\}/), parsed=JSON.parse(mJ?mJ[0]:strip(txt));
      const list=Array.isArray(parsed.records)?parsed.records:[parsed];
      const selTarget=$("gProdTarget").value; let added=0, lastSheet=null;
      for(const r of list){
        let tg=selTarget==="__auto__"?smartMatchSheet(r).sheet:all.find(x=>x.id===selTarget);
        if(!tg) continue;
        const ck=chkMatch(tg,r.date,r.grade);
        addLog(lb,`班次 ${r.date} ${r.shift} → 匹配《${tg.title}》(${ck.ok?"匹配":"待确认"})`);
        if(!ck.ok&&!confirm(`${ck.msg}\n\n是否挂入《${tg.title}》？`)) continue;
        tg.productionRecords=[{...r,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)},...(tg.productionRecords||[])];
        tg.updatedAt=Date.now(); await dbPut(tg); lastSheet=tg; added++;
      }
      if(lastSheet){actId=lastSheet.id; rSb(); swV("production",0); autoP();}
      setRunProg(100,`4/4 ✅ 已入库 ${added} 个班次！`);
      addLog(lb,`✅ 成功入库 ${added} 个生产班次并云同步！`);
      st.textContent=`✅ 入库 ${added} 班`; toast(`✅ 已入库 ${added} 个生产班次`);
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
      newCards=JSON.parse(mA?mA[0]:strip(txt)).map(c=>({...c,createdAt:tm}));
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
  const cleanCards=tmpRoleCards.map(c=>({type:c.type||"field",title:`👷 ${c.title}`,createdAt:tm,items:c.items.map(i=>String(i).replace(/<[^>]+>/g,""))}));
  s.analysis=[...cleanCards,...(s.analysis||[])]; s.updatedAt=Date.now();
  await dbPut(s); actId=s.id; cls("roleM"); swV("analysis"); autoP(); toast("✅ 岗位分析(带时间)已写入并云同步");
}

// 💬 美化版 AI 顾问（默认不选工艺单、无复选框、支持拖放多图与进度反馈）
function getChats(){try{return JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]");}catch(e){return [];}}
function svChats(l){localStorage.setItem("sop_chat_sessions",JSON.stringify(l));}
let curChatId=localStorage.getItem("sop_cur_chat")||"";
function ensureChat(){
  let cs=getChats();
  if(!cs.length){cs=[{id:"ch-"+Date.now(),title:"默认工艺咨询",updatedAt:Date.now(),msgs:[]}];svChats(cs);}
  if(!cs.some(x=>x.id===curChatId)){curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);}
  return cs;
}
function newChatSess(){
  const cs=getChats(), id="ch-"+Date.now();
  cs.unshift({id,title:"新对话 "+new Date().toTimeString().slice(0,5),updatedAt:Date.now(),msgs:[]});
  svChats(cs); curChatId=id; localStorage.setItem("sop_cur_chat",id); rWs(); autoP();
}
function selChatSess(id){curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();}
function delChatSess(id,e){
  e.stopPropagation(); let cs=getChats(); if(cs.length<=1)return toast("至少保留一个对话窗口",1);
  cs=cs.filter(x=>x.id!==id); svChats(cs); curChatId=cs[0].id; localStorage.setItem("sop_cur_chat",curChatId); rWs(); autoP();
}
function onChatSheetChange(val){chatSheetId=val; rWs();}
function rdChatImgs(e){readImgsProg(e.target.files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));e.target.value="";}

function renderChatView(){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  const adoptTarget=bindS||all.find(x=>x.id===actId)||null;

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 4px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单（纯通用造纸问答）—</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 [${esc(x.date||"")}] ${esc(x.title)}</option>`).join("");

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我 · ${m.sheetTitle?`📎 已带《${esc(m.sheetTitle)}》`:"纯问答"}${m.imgCount?` · 📷${m.imgCount}张图`:""}</div><div class="cmsg user">${esc(m.text)}</div></div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai"><div style="white-space:pre-wrap">${esc(m.text)}</div><div class="cmsg-act">${m.adopted?`<span class="bok">✅ 已带时间写入《${esc(m.adoptedTo)}》并云同步</span>`:(m.dismissed?`<span style="font-size:11px;color:#94a3b8">已忽略</span>`:`${adoptTarget?`<button class="btn pm" onclick="adoptChat(${i})">✅ 采纳写入《${esc(adoptTarget.title)}》并云同步</button>`:""}<button class="btn" onclick="dismissChat(${i})">🙈 暂不使用</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:34px 16px;color:#64748b"><h3 style="color:var(--p);margin-bottom:8px">💬 AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.8">• 上方工艺单默认为空（纯通用问答）；如需要结合某份单据分析，直接在上方下拉框选中即可。<br>• 每次提问<strong>仅发送本次内容，不含上文</strong>，不串台更省额度。<br>• 支持把图片<strong>直接拖进聊天框</strong>或点下方 📷 一次传多张！</p></div>`;

  if(chatBusy){
    msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 工艺总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在连接 <strong>${esc(cfg.mod||"gemini-3.8-flash")}</strong> 深入分析中，请稍候...</div></div>`;
  }

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)">${sheetOpts}</select>
        <span style="color:#475569">${esc(cfg.mod||"gemini-3.8-flash")} <button class="btn" style="padding:3px 8px" onclick="openGai()">⚙️ 换模型/Key</button></span>
      </div>
      <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
      <div class="chat-in">
        <div class="prog-wrap hidden" id="chatUpProg" style="margin-top:0"><div class="prog-bar" id="chatUpBar"></div><span id="chatUpTxt">0%</span></div>
        ${chatImgs.length?`<div class="chat-imgs">${chatImgs.map((u,i)=>`<img src="${u}" style="height:46px;border:1px solid var(--bd);border-radius:6px" onclick="chatImgs.splice(${i},1);rWs()" title="点击删除" />`).join("")}</div>`:""}
        <div class="chat-composer">
          <textarea id="chatInput" rows="2" placeholder="输入造纸疑问，或拖入/粘贴现场图片（仅本次分析，不含上文）..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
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
    const prompt=`你是资深造纸制浆与抄纸工艺总工。请针对本次提问给出专业可落地的分条建议（不假设任何历史对话）。${ctxStr}\n【本次问题】：${q}`;
    const ans=await callGai(prompt,chatImgs);
    chatImgs=[];
    cur.msgs.push({role:"ai",text:ans.trim(),qRef:q.slice(0,18)});
    cur.updatedAt=Date.now(); svChats(cs); autoP();
  }catch(e){
    cur.msgs.push({role:"ai",text:"❌ 请求失败："+e.message,dismissed:true}); svChats(cs);
  }finally{chatBusy=false;rWs();}
}
async function adoptChat(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=(chatSheetId?all.find(x=>x.id===chatSheetId):null)||all.find(x=>x.id===actId), m=cur.msgs[idx];
  if(!s||!m)return;
  const tm=nowStr(), items=m.text.split("\n").map(x=>x.trim()).filter(Boolean);
  s.analysis=[{type:"field",title:`💬 AI顾问：${m.qRef||"工艺建议"}`,createdAt:tm,items},...(s.analysis||[])];
  s.updatedAt=Date.now(); await dbPut(s);
  m.adopted=true; m.adoptedTo=s.title; svChats(cs);
  rSb(); rWs(); autoP(); toast(`✅ 已带时间(${tm})写入《${s.title}》并云同步`);
}
function dismissChat(idx){const cs=ensureChat(),cur=cs.find(x=>x.id===curChatId)||cs[0];if(cur.msgs[idx]){cur.msgs[idx].dismissed=true;svChats(cs);rWs();}}

window.addEventListener("paste",e=>{
  const ip=!$("edM").classList.contains("hidden"),iq=!$("qiM").classList.contains("hidden"),ig=!$("gaiM").classList.contains("hidden"),ic=(cView==="chat");
  if(!ip&&!iq&&!ig&&!ic)return;
  const files=[...(e.clipboardData||e.originalEvent.clipboardData).items].filter(it=>it.type.includes("image")).map(it=>it.getAsFile());
  if(!files.length)return;
  if(ip) readImgsProg(files,[],"",null,null,()=>{}),(()=>{const r=new FileReader();r.onload=v=>{tPI=v.target.result;sImg("edP",tPI);};r.readAsDataURL(files[0]);})();
  else if(iq){const arr=[];readImgsProg(files,arr,"qiUpProg","qiUpBar","qiUpTxt",()=>{tQI=arr[0]||"";sImg("qiP",tQI);});}
  else if(ig) readImgsProg(files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);
  else readImgsProg(files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));
});

boot();