// --- START OF FILE ai_scan.js ---
/* ai_scan.js - V16.44 AI 全能识图、工艺单智能匹配、跨天制浆/纸机合并与岗位分析 */

/* ===== 识别类型：工艺单 / 生产记录 / 拍照诊断（按钮为唯一真源，防旧缓存/插件把下拉框改成模型列表） ===== */
const GAI_MODE_LABEL={sop:"📋 工艺单",prod:"🏭 生产记录",ask:"🩺 拍照诊断"};
function getGaiMode(){
  let saved=""; try{saved=localStorage.getItem("sop_gai_mode")||"";}catch(e){}
  if(GAI_MODE_LABEL[saved]) return saved;
  const sel=$("gMode");
  if(sel&&GAI_MODE_LABEL[sel.value]) return sel.value;
  return "sop";
}
function setGaiMode(md){
  if(!GAI_MODE_LABEL[md]) md="sop";
  const sel=$("gMode");
  if(sel){
    const vals=[...sel.options].map(o=>o.value).join(",");
    if(vals!=="sop,prod,ask") sel.innerHTML='<option value="sop">📋 识别新工艺单</option><option value="prod">🏭 识别手写生产记录</option><option value="ask">🩺 拍照诊纸病 / 快速工艺分析</option>';
    sel.value=md;
  }
  document.querySelectorAll("#gModeBtns .gai-mode").forEach(btn=>{
    const on=btn.getAttribute("data-gmode")===md;
    btn.classList.toggle("on",on); btn.setAttribute("aria-pressed",on?"true":"false");
  });
  const tb=$("gProdTBox"); if(tb) tb.classList.toggle("hidden",md!=="prod");
  const rb=$("gRunB");
  if(rb&&!rb.disabled) rb.textContent=md==="prod"?"⚡ 开始识别生产记录（先预览再入库）":(md==="ask"?"⚡ 开始拍照诊断":"⚡ 开始识别工艺单（先预览再入库）");
  try{localStorage.setItem("sop_gai_mode",md);}catch(e){}
  return md;
}

/* ===== 识图实时进度：心跳计时 + 流式返回内容，让用户明确知道 AI 在运行 ===== */
let _gaiLive=null;
function gaiElapsed(){return _gaiLive?Math.max(0,Math.round((Date.now()-_gaiLive.t0)/1000)):0;}
function gaiLiveMeta(){
  if(!_gaiLive) return "";
  return _gaiLive.chars?`已收 ${_gaiLive.chars} 字 · 用时 ${gaiElapsed()}s`:`等待首字 · 已等待 ${gaiElapsed()}s`;
}
function startGaiLive(md,mod){
  stopGaiLiveTimer();
  _gaiLive={t0:Date.now(),chars:0,stage:"准备中",active:true,timer:null,abortCtl:(typeof AbortController!=="undefined"?new AbortController():null),lastPaint:0};
  const box=$("gLiveBox"),txt=$("gLiveTxt"),title=$("gLiveTitle"),meta=$("gLiveMeta");
  if(box) box.classList.remove("hidden");
  if(title) title.textContent=`📡 AI 实时返回 · ${GAI_MODE_LABEL[md]||md} · ${mod}`;
  if(txt) txt.textContent="已发送，等待模型返回第一段内容…（下方进度条和计时会持续跳动，说明正在运行）";
  if(meta) meta.textContent=gaiLiveMeta();
  const stopB=$("gStopB"); if(stopB) stopB.classList.remove("hidden");
  _gaiLive.timer=setInterval(()=>{
    if(!_gaiLive||!_gaiLive.active) return;
    const st=$("gSt"); if(st) st.textContent=`⏳ ${_gaiLive.stage} · ${gaiElapsed()}s${_gaiLive.chars?` · 已收 ${_gaiLive.chars} 字`:""}`;
    setRunProg(-1,`⏳ ${_gaiLive.stage}（${gaiLiveMeta()}）`);
    const m=$("gLiveMeta"); if(m) m.textContent=gaiLiveMeta();
  },600);
  return _gaiLive;
}
function gaiLiveStage(stage){
  if(!_gaiLive||_gaiLive.stopped) return;
  _gaiLive.stage=String(stage||"").replace(/^⏳\s*/,"");
  setRunProg(-1,`⏳ ${_gaiLive.stage}（${gaiLiveMeta()}）`);
}
function gaiLiveDelta(full){
  if(!_gaiLive||_gaiLive.stopped) return;
  const s=String(full||"");
  if(!_gaiLive.chars&&s.length) addLog("gLogBox",`📡 模型开始返回（首字用时 ${gaiElapsed()}s）`);
  _gaiLive.chars=s.length;
  _gaiLive.stage="正在实时接收 AI 返回";
  _gaiLive.lastTxt=s;
  const paint=()=>{
    if(!_gaiLive) return;
    _gaiLive.lastPaint=Date.now(); _gaiLive.paintTimer=null;
    const t=_gaiLive.lastTxt||"",txt=$("gLiveTxt"),meta=$("gLiveMeta");
    if(txt){txt.textContent=t.length>4000?("…"+t.slice(-4000)):t;txt.scrollTop=txt.scrollHeight;}
    if(meta) meta.textContent=gaiLiveMeta();
  };
  const now=Date.now();
  if(now-_gaiLive.lastPaint<150&&s.length){
    if(!_gaiLive.paintTimer) _gaiLive.paintTimer=setTimeout(paint,160);
    return;
  }
  paint();
}
function stopGaiLiveTimer(){if(_gaiLive&&_gaiLive.timer){clearInterval(_gaiLive.timer);_gaiLive.timer=null;}}
function finishGaiLive(){
  if(_gaiLive){
    _gaiLive.active=false;
    if(_gaiLive.paintTimer){clearTimeout(_gaiLive.paintTimer);_gaiLive.paintTimer=null;}
    if(_gaiLive.lastTxt){const txt=$("gLiveTxt");if(txt){txt.textContent=_gaiLive.lastTxt.length>4000?("…"+_gaiLive.lastTxt.slice(-4000)):_gaiLive.lastTxt;txt.scrollTop=txt.scrollHeight;}}
  }
  stopGaiLiveTimer();
  const stopB=$("gStopB"); if(stopB) stopB.classList.add("hidden");
  const meta=$("gLiveMeta"); if(meta&&_gaiLive) meta.textContent=_gaiLive.stopped?"已停止":gaiLiveMeta();
}
function stopGai(){
  if(!_gaiLive||!_gaiLive.active) return;
  _gaiLive.stopped=true;
  addLog("gLogBox","⏹ 已手动停止本次识别");
  try{if(_gaiLive.abortCtl)_gaiLive.abortCtl.abort();}catch(e){}
  finishGaiLive();
  setRunProg(0,`⏹ 已停止（用时 ${gaiElapsed()}s）`);
  const st=$("gSt"); if(st) st.textContent="⏹ 已停止";
  const b=$("gRunB"); if(b){b.disabled=0;setGaiMode(getGaiMode());}
  const meta=$("gLiveMeta"); if(meta) meta.textContent="已停止";
}
function throwIfGaiStopped(){if(_gaiLive&&_gaiLive.stopped){const e=new Error("已停止");e.name="AbortError";throw e;}}

function openGai(){
  /* 隐藏任何残留的旧版内联配置块，仅保留独立精简栏 */
  const oldCbx=$("gaiBody")?.querySelector(":scope > .cbx");
  if(oldCbx) oldCbx.classList.add("hidden");
  if($("gaiBody")&&!$("gaiCfgStrip")){
    const stripDiv=document.createElement("div");
    stripDiv.id="gaiCfgStrip"; stripDiv.className="fpb"; stripDiv.style.justifyContent="space-between";
    stripDiv.innerHTML=`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%">
        <span style="font-size:12px;font-weight:700;color:var(--p)">识图模型</span>
        <button class="btn p" style="padding:4px 10px" onclick="openAiCfg('chan')">🔑 AI 配置中心</button>
      </div>
      <select id="gaiQuickMod" class="si" style="width:100%;min-width:0;min-height:36px;padding:6px 8px;font-size:12.5px" onchange="onGaiQuickMod(this.value)"></select>
      <span id="gaiCurModTxt" style="font-size:12px;width:100%"></span>`;
    $("gaiBody").prepend(stripDiv);
  }
  const qSel=$("gaiQuickMod");
  if(qSel&&window.AIRouter){
    qSel.innerHTML=AIRouter.modelOptionsHtml(AIRouter.roleModel("image"));
    qSel.value=AIRouter.roleModel("image");
  }
  refreshAiBadges();
  const tg=$("gProdTarget");
  tg.innerHTML=`<option value="__auto__">🤖 AI逐条智能匹配对应工艺单（推荐）</option>`+all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("");
  tg.value="__auto__";
  setGaiMode(getGaiMode());
  if(!(_gaiLive&&_gaiLive.active)){
    $("gLogBox").innerHTML=""; $("gLogBox").classList.add("hidden");
    $("gRunProg").classList.add("hidden");
    const lb=$("gLiveBox"); if(lb) lb.classList.add("hidden");
    const st=$("gSt"); if(st) st.textContent="";
  }
  hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null;
  if(!gImgs.length)$("gUpProg").classList.add("hidden");
  rGaiImgs(); $("gaiM").classList.remove("hidden");
}

function onGaiQuickMod(v){
  if(!window.AIRouter) return;
  if(v==="__custom__"){ openAiCfg("role"); return; }
  AIRouter.setRoleModel("image", v);
  AIRouter.save();
  refreshAiBadges();
  toast(`✅ 识图模型已切换为 ${v}（自动走对应中转）`);
}

function addGaiImgs(e){readImgsProg(e.target.files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:92px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}

function smartMatchSheet(rec){
  if(!all.length) return {sheet:null,score:-1,reason:"库里还没有工艺单"};
  const KW=[["手工烟",20],["红烟",20],["黄金叶",18],["本白",18],["防伪",16],["白芯",12],["烟包",12],["烟标",12],["康美",12],["利乐",12],["液包",12],["液体包",12],["本色",10],["纸杯",12],["咖啡杯",12],["重包",12],["白卡",12],["食品卡",12],["防爆",14],["框架",10],["紫江",14],["紫丹",12],["吉宏",10],["庞度",10],["普乐",10],["淋膜",10],["转移",10],["凹印",10],["胶印",8],["高松",10],["万国",10],["金上海",12],["金鱼",10],["颜店",8],["天成",8]];
  const FAM=[["白芯","白面","白卡","食品卡","涂布白","白底"],["牛底","牛卡","牛皮","本色","未漂","全木浆"],["液包","液体包","康美","利乐","无菌包"],["纸杯","咖啡杯","淋膜杯"],["烟包","烟标","接装纸","成型纸"],["重包","重袋"],["防爆","防爆浆"]];
  const famOf=t=>{const st=new Set();FAM.forEach((g,gi)=>{if(g.some(k=>t.includes(k)))st.add(gi);});return st;};
  const gtTxt=(((rec.grade||"")+" "+(rec.categoryHint||"")+" "+(rec.label||""))).toLowerCase();
  const gtFam=famOf(gtTxt);
  const numOf=t=>(String(t||"").replace(/\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?/g," ").replace(/\d{1,2}[-/.]\d{1,2}/g," ").match(/\d{3}(?:\.\d)?/g)||[]).map(v=>parseFloat(v)).filter(v=>v>=80&&v<=600);
  const gw=numOf(gtTxt);
  const cands=[];
  all.forEach((sh,si)=>{
    let sc=0; const why=[];
    const csTxt=(sh.paperMachine?.customerSpecs||[]).map(c=>`${c.customer||""} ${c.craft||""}`).join(" ");
    const st=(((sh.category||"")+" "+(sh.title||"")+" "+(sh.subtitle||"")+" "+(sh.specs||"")+" "+csTxt+" "+((sh.lines||[]).map(l=>l.furnish||"").join(" ")))).toLowerCase();
    const stFam=famOf(st);
    if(gtFam.size&&stFam.size&&![...gtFam].some(x=>stFam.has(x))) return;
    let kwHit=0;
    KW.forEach(([k,w])=>{ if(gtTxt.includes(k)&&st.includes(k)){ sc+=w; kwHit++; why.push(k); } });
    if(!gtTxt.includes("手工烟")&&!gtTxt.includes("红烟")&&st.includes("手工烟")) sc-=8;
    const sw=numOf(st);
    gw.forEach(g=>{
      if(sw.some(x=>Math.abs(x-g)<=5)){ sc+=kwHit?10:6; why.push(g+"g同克重"); }
      else if(sw.some(x=>Math.abs(x-g)<=15)){ sc+=kwHit?4:2; why.push("≈"+g+"g"); }
    });
    if(sh.date&&rec.date&&rec.date>=sh.date) sc+=5;
    cands.push({sh,si,sc,why});
  });
  if(!cands.length) return {sheet:null,score:0,reason:"库里有工艺单但品类不符（如白芯 vs 牛底），请手动选择"};
  const top=Math.max(...cands.map(c=>c.sc));
  const near=cands.filter(c=>c.sc>=top-3).sort((a,b)=>a.si-b.si);
  const pick=near[0];
  if(!pick||pick.sc<10) return {sheet:null,score:pick?pick.sc:0,reason:(pick&&pick.sc>0)?"纸种/克重匹配度过低，需人工确认":"未匹配到纸种或克重"};
  return {sheet:pick.sh,score:pick.sc,reason:pick.why.slice(0,4).join(" + ")};
}
function buildRefSheetsCtx(){
  if(!all.length) return "";
  return all.slice(0,12).map(s=>`《${s.title}》[${s.category}|${s.specs}] 浆线:${(s.lines||[]).slice(0,5).map(l=>`${l.name}:${l.furnish}(${l.csf})`).join(";")}`).join("\n");
}

function aiRecKey(r){
  const d=normDateStrict(r&&r.date)||String((r&&r.date)||"").slice(0,10);
  return d+"|"+normShift(r&&r.shift);
}
function findDupRecord(rec){
  const k=aiRecKey(rec); if(!k||k.charAt(0)==="|") return null;
  for(const s of all){
    const hit=(s.productionRecords||[]).find(x=>aiRecKey(x)===k);
    if(hit) return {sheet:s,rec:hit};
  }
  return null;
}

/* ===== 跨天/跨次「制浆 + 纸机」互补合并 ===== */
const isEmptyProdVal=v=>{const s=String(v==null?"":v).trim();return !s||/^[—\-–/]+$/.test(s)||/^(无|未填|空白|未测|待补)$/.test(s);};
function prodPartKind(r){
  const hasPM=!!((r.pmSummary&&Object.keys(r.pmSummary).some(k=>!isEmptyProdVal(r.pmSummary[k])))||((r.pmLayers||[]).length));
  const hasPulp=!!(r.pulpLog&&(((r.pulpLog.refining||[]).length)||((r.pulpLog.ratioTimeline||[]).length)));
  return {hasPM,hasPulp};
}
function fillBlank(dst,src){
  if(!dst) dst={};
  Object.keys(src||{}).forEach(k=>{
    if(isEmptyProdVal(src[k])) return;
    if(k==="note"||k==="shiftInsight"){
      if(isEmptyProdVal(dst[k])) dst[k]=src[k];
      else if(String(dst[k]).indexOf(String(src[k]).trim())<0) dst[k]=String(dst[k]).trim()+"\n"+String(src[k]).trim();
      return;
    }
    if(isEmptyProdVal(dst[k])) dst[k]=src[k];
  });
  return dst;
}
function prodGapInfo(ex,inc){
  const e=prodPartKind(ex), i=prodPartKind(inc);
  if(e.hasPulp&&!e.hasPM&&i.hasPM) return {canMerge:true,reason:"已有制浆，本次补全纸机"};
  if(e.hasPM&&!e.hasPulp&&i.hasPulp) return {canMerge:true,reason:"已有纸机，本次补全制浆"};
  const hasBlankFill=(objA,objB)=>Object.keys(objB||{}).some(k=>!isEmptyProdVal(objB[k])&&isEmptyProdVal((objA||{})[k]));
  if(hasBlankFill(ex.pmSummary,inc.pmSummary)||hasBlankFill(ex.labResults,inc.labResults)||(!(ex.pmLayers||[]).length&&(inc.pmLayers||[]).length)||(!((ex.pulpLog&&ex.pulpLog.refining)||[]).length&&((inc.pulpLog&&inc.pulpLog.refining)||[]).length)){
    return {canMerge:true,reason:"同班次互补空缺字段"};
  }
  return {canMerge:false,reason:""};
}
function findNearComplementary(rec,targetSheetId){
  const sh=all.find(x=>x.id===targetSheetId); if(!sh) return null;
  const rSh=normShift(rec.shift), iKind=prodPartKind(rec);
  const d1=new Date(normDate(rec.date)+"T00:00:00").getTime();
  for(const ex of (sh.productionRecords||[])){
    if(normShift(ex.shift)!==rSh) continue;
    const d2=new Date(normDate(ex.date)+"T00:00:00").getTime();
    if(Math.abs(d1-d2)>86400000*1.5) continue;
    const eKind=prodPartKind(ex);
    if((eKind.hasPulp&&!eKind.hasPM&&iKind.hasPM&&!iKind.hasPulp)||(eKind.hasPM&&!eKind.hasPulp&&iKind.hasPulp&&!iKind.hasPM)){
      return {sheet:sh,rec:ex,reason:`相邻日同班次补全(${ex.date} ${ex.shift})`};
    }
  }
  return null;
}
function mergeProdRec(base,add){
  const b=base,a=add||{};
  b.pmSummary=fillBlank(b.pmSummary||{},a.pmSummary||{});
  const bl=b.pmLayers||[], al=(a.pmLayers||[]).slice();
  if(al.length){
    if(!bl.length) b.pmLayers=al;
    else al.forEach(x=>{
      const hit=bl.find(y=>String(y.layer||"").trim()===String(x.layer||"").trim());
      if(hit) fillBlank(hit,x); else bl.push(x);
    });
  }
  b.pulpLog=b.pulpLog||{ratioTimeline:[],refining:[]};
  const br=b.pulpLog.refining||[], ar=((a.pulpLog&&a.pulpLog.refining)||[]).slice();
  ar.forEach(x=>{
    const hit=br.find(y=>String(y.line||"").trim()===String(x.line||"").trim());
    if(hit) fillBlank(hit,x); else br.push(x);
  });
  b.pulpLog.refining=br;
  const tl=(b.pulpLog.ratioTimeline||[]).slice();
  ((a.pulpLog&&a.pulpLog.ratioTimeline)||[]).forEach(t=>{ if(t&&tl.indexOf(t)<0) tl.push(t); });
  b.pulpLog.ratioTimeline=tl;
  b.labResults=fillBlank(b.labResults||{},a.labResults||{});
  const insBase=(b.insightItems||[]).slice();
  (a.insightItems||[]).forEach(x=>{ if(x&&insBase.indexOf(x)<0) insBase.push(x); });
  b.insightItems=insBase;
  if(!String(b.grade||"").trim()&&String(a.grade||"").trim()) b.grade=a.grade;
  b.updatedAt=Date.now();
  return b;
}

function renderGaiPreview(){
  const pb=$("gPreviewBox"), p=window._gaiPending; if(!pb||!p) return;
  if(p.mode==="sop"){
    const recs=p.recs||(p.rec?[p.rec]:[]);
    const cards=recs.map((r,idx)=>{
      const hasPulp=(r.lines||[]).length>0, pm=r.paperMachine||{};
      const hasPm=!!(pm.enabled&&((pm.customerSpecs||[]).length||(pm.layerWeights||[]).length||(pm.wetEndChem||[]).length||pm.speed));
      const badge=hasPulp&&hasPm?'<span class="bok">✅ 制浆+纸机完整</span>':(hasPulp?'<span class="bwn">⚠️ 缺纸机部分</span>':'<span class="bwn">⚠️ 缺制浆部分</span>');
      const dup=all.find(x=>x.title===r.title&&String(x.date||"")===String(r.date||""));
      return `<div class="cbx" style="background:#fff;margin-bottom:9px;border-color:${dup?"#fca5a5":"#93c5fd"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
          <label style="font-weight:700;color:var(--p);display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" ${r._checked!==false?"checked":""} onchange="window._gaiPending.recs[${idx}]._checked=this.checked" /> 工艺单 #${idx+1}</label>${badge}
        </div>
        ${dup?`<div class="mb w" style="margin:0 0 7px">⚠️ 库里已有同名同日期工艺单《${esc(dup.title)}》，已默认取消勾选，避免重复入库；确认要再建一份再勾上</div>`:""}
        <div class="fg" style="margin-bottom:6px">
          <div class="fgr"><label>归类（缩写名）</label><input value="${esc(r.category||"")}" oninput="window._gaiPending.recs[${idx}].category=this.value" /></div>
          <div class="fgr"><label>标题</label><input value="${esc(r.title||"")}" oninput="window._gaiPending.recs[${idx}].title=this.value" /></div>
          <div class="fgr"><label>生效日期</label><input value="${esc(r.date||"")}" oninput="window._gaiPending.recs[${idx}].date=this.value" /></div>
          <div class="fgr"><label>适用定量</label><input value="${esc(r.specs||"")}" oninput="window._gaiPending.recs[${idx}].specs=this.value" /></div>
        </div>
        <div style="font-size:12px;color:#334155">制浆浆线 <strong>${(r.lines||[]).length}</strong> ｜ 配比 <strong>${(r.ratios||[]).length}</strong> ｜ 注意 <strong>${(r.notices||[]).length}</strong> ｜ 纸机客户指标 <strong>${(pm.customerSpecs||[]).length}</strong> ｜ 湿部化工 <strong>${(pm.wetEndChem||[]).length}</strong> ｜ 分析 <strong>${(r.analysis||[]).length}</strong> 块${(r.sourceImages||[]).length?` ｜ 来源图：第 ${r.sourceImages.join("、")} 张`:""}</div>
      </div>`;
    }).join("");
    pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px"><strong style="color:var(--p)">📋 识别到 ${recs.length} 份工艺单（核对后确认入库）</strong><button class="btn pm" onclick="commitGaiPending()">✅ 确认入库并云同步</button></div>${cards}</div>`;
    pb.classList.remove("hidden"); return;
  }
  if(p.mode==="prod"){
    const LBL={speed:"网速",coat:"涂布",calender:"压光",press:"压榨线压",rod:"施胶棒",plyConc:"各层绝干",moisture:"水分",basisWt:"定量",thickness:"厚度",dryers:"烘缸温压",additives:"助剂",note:"备注"};
    const LLBL={pressure:"压榨",moisture:"水分",foldCD:"耐折CD",foldMD:"耐折MD",bond:"结合力",stiffCD:"挺度CD",stiffMD:"挺度MD",pickTop:"表强正",pickBot:"表强反",color:"色相"};
    const PLBL={layer:"层",ratio:"配比",dry:"绝干",wtFlow:"流量",jwHead:"上网浓度",currFreq:"电流",ph:"pH",alum:"硫酸铝",pid:"PID",rosin:"松香",blade:"刮刀",defoam:"消泡"};
    const RLBL={line:"浆线",pulp:"浆种",power:"功率",energy:"电耗",flow:"流量",csfStd:"CSF"};
    const kvTable=(obj,map)=>{
      const keys=Object.keys(obj||{}).filter(kk=>map[kk]&&String(obj[kk]||"").trim());
      if(!keys.length) return `<div style="font-size:11.5px;color:#b45309;padding:2px 0">原图该项未读到</div>`;
      return `<div class="tw"><table class="prt" style="width:100%;table-layout:fixed"><tbody>${keys.map(kk=>`<tr><td class="cc" style="width:36%"><strong>${esc(map[kk])}</strong></td><td style="white-space:normal;word-break:break-word">${esc(obj[kk])}</td></tr>`).join("")}</tbody></table></div>`;
    };
    const listTable=(rows,map,title)=>{
      const list=(rows||[]).filter(x=>x&&Object.keys(map).some(kk=>String(x[kk]||"").trim()));
      if(!list.length) return "";
      const keys=Object.keys(map).filter(kk=>list.some(x=>String(x[kk]||"").trim()));
      return `<div class="st prt" style="margin:9px 0 4px"><span>${title}</span></div><div class="tw"><table class="prt"><thead><tr>${keys.map(kk=>`<th>${esc(map[kk])}</th>`).join("")}</tr></thead><tbody>${list.map(x=>`<tr>${keys.map(kk=>`<td class="cc">${esc(x[kk]||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    const cards=p.items.map((it,idx)=>{
      const r=it.rec, rf=r.pulpLog?.refining||[], l=r.labResults||{}, pm=r.pmSummary||{};
      const tgt=all.find(x=>x.id===it.targetId)||null;
      const ck=tgt?chkMatch(tgt,r.date,r.grade):{ok:false,msg:"⚠️ 未匹配到工艺单，请手动选择"};
      const mtag=it.match&&it.match.auto?(it.match.reason?`（AI匹配：${esc(it.match.reason)}）`:""):"（手动指定）";
      const dupTip=it.dup?`<div class="mb w" style="margin:0 0 7px">⚠️ 该班次已存在于《${esc(it.dup.title)}》${it.dup.date?"（"+esc(it.dup.date)+"）":""}，不会重复入库：同一条记录只保留在一个工艺单中</div>`:(it.dupSame?`<div class="mb w" style="margin:0 0 7px">⚠️ 本次识别出重复班次，已自动取消勾选</div>`:"");
      const mtTip=it.mergeTarget?`<div class="mb ok" style="margin:0 0 7px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span>🔗 跨次自动合并：将与《${esc(it.mergeTarget.title)}》已有「${esc(it.mergeTarget.date)} ${esc(it.mergeTarget.shift)}」合并（${esc(it.mergeTarget.reason)}）</span><label style="font-size:11.5px;cursor:pointer"><input type="checkbox" ${it.mergeTarget.useMerge!==false?"checked":""} onchange="window._gaiPending.items[${idx}].mergeTarget.useMerge=this.checked" /> 合并补全</label></div>`:"";
      const insItems=(r.insightItems||[]).filter(x=>String(x||"").trim());
      const mgTip=(it.mergedCount>1)?`<div class="mb ok" style="margin:0 0 7px">🔗 同班次「制浆 + 纸机」共 ${it.mergedCount} 份已合并为 1 条（按原台账框架落位，结构不改）</div>`:"";
      const ins=insItems.length?`<div class="st prt" style="margin:9px 0 4px"><span>本班分析结论</span></div><ol class="acl" style="font-size:12.5px;line-height:1.68;padding-left:20px;margin:0">${insItems.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`:(String(l.shiftInsight||"").trim()?`<div style="font-size:12px;line-height:1.62;color:#0369a1;margin-top:6px"><strong>本班分析结论：</strong>${esc(l.shiftInsight)}</div>`:"");
      return `<div class="cbx" style="background:#fff;margin-bottom:9px;border-color:${it.dup?"#fca5a5":(it.mergeTarget?"#10b981":(tgt?"#93c5fd":"#f59e0b"))}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
          <label style="font-weight:700;color:var(--p);display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" ${it.checked?"checked":""} onchange="window._gaiPending.items[${idx}].checked=this.checked" /> 记录 #${idx+1}</label>
          <span class="${ck.ok?"bok":"bwn"}">${esc(ck.msg)}</span>
        </div>
        ${dupTip}${mtTip}${mgTip}
        <div class="fg3" style="margin-bottom:6px">
          <div class="fgr"><label>日期${r.dateGuessed?' <span style="color:#dc2626">⚠️原图未读到，请改</span>':""}</label><input style="${r.dateGuessed?"border-color:#dc2626;background:#fef2f2":""}" value="${esc(r.date)}" oninput="window._gaiPending.items[${idx}].rec.date=this.value;window._gaiPending.items[${idx}].rec.dateGuessed=0" /></div>
          <div class="fgr"><label>班别</label><input value="${esc(r.shift)}" oninput="window._gaiPending.items[${idx}].rec.shift=this.value" /></div>
          <div class="fgr"><label>纸种 / 节点</label><input value="${esc(r.grade)}" oninput="window._gaiPending.items[${idx}].rec.grade=this.value" /></div>
          <div class="fgr full"><label>归属工艺单 ${mtag}</label><select onchange="window._gaiPending.items[${idx}].targetId=this.value;window._gaiPending.items[${idx}].match={auto:false,reason:'手动指定'};renderGaiPreview()"><option value="" ${it.targetId?"":"selected"}>⚠️ 请选择归属工艺单（同分默认最新一张）</option>${all.map(sh=>`<option value="${esc(sh.id)}" ${sh.id===it.targetId?"selected":""}>[${esc(sh.date||"")}] ${esc(sh.title)} (${esc(sh.specs||"")})</option>`).join("")}</select></div>
        </div>
        <div class="st prt" style="margin:8px 0 4px"><span>一、纸机运行记录</span></div>
        ${kvTable(pm,LBL)}
        ${listTable(r.pmLayers,PLBL,`纸机各层（${(r.pmLayers||[]).length}）`)}
        ${listTable(rf,RLBL,`二、制浆记录（${rf.length} 线）`)}
        <div class="st prt" style="margin:9px 0 4px"><span>三、物性实测与结论</span></div>
        ${kvTable(l,LLBL)}
        ${ins}
      </div>`;
    }).join("");
    pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px"><strong style="color:var(--p)">🏭 识别到 ${p.items.length} 条记录（核对后点击确认入库）</strong><button class="btn pm" onclick="commitGaiPending()">✅ 确认入库并云同步</button></div>${cards}</div>`;
    pb.classList.remove("hidden");
  }
}

async function commitGaiPending(){
  const p=window._gaiPending; if(!p) return;
  try{
    if(p.mode==="sop"){
      const recs=(p.recs||(p.rec?[p.rec]:[])).filter(r=>r._checked!==false);
      if(!recs.length) return alert("请至少勾选一份工艺单！");
      for(const rec of recs){
        rec.title=cleanTxt(rec.title)||"工艺单";
        rec.category=sopShortCategory(rec.title,cleanTxt(rec.category));
        rec.date=normDate(rec.date); rec.specs=cleanTxt(rec.specs);
        delete rec._checked; delete rec.sourceImages;
        rec.updatedAt=Date.now();
        await dbPut(rec);
      }
      all=sortSheets(await dbAll()); actId=recs[0].id; window._gaiPending=null;
      $("gPreviewBox").classList.add("hidden"); rSb(); swV("analysis"); autoP(); cls("gaiM");
      toast(recs.length>1?`✅ ${recs.length} 份工艺单已入库`:`✅ 新工艺单《${recs[0].title}》已入库`); return;
    }
    if(p.mode==="prod"){
      const chosen=p.items.filter(x=>x.checked); if(!chosen.length) return alert("请至少勾选一条记录！");
      const noTg=chosen.filter(x=>!x.targetId||!all.some(s=>s.id===x.targetId));
      if(noTg.length) return alert(`有 ${noTg.length} 条记录还没有归属工艺单，请在预览里逐条选择后再入库（不会自动挂到最新工艺单）。`);
      const gd=chosen.filter(x=>x.rec&&x.rec.dateGuessed);
      if(gd.length&&!confirm(`有 ${gd.length} 条记录的日期在原图中未读到、当前显示的是今天。确定按此日期入库吗？（建议先在预览里改成正确日期）`)) return;
      let added=0, merged=0, skipped=0, lastSheet=null; const touched=new Map();
      for(const it of chosen){
        const r=it.rec, tg=all.find(x=>x.id===it.targetId); if(!tg) continue;
        r.date=normDateStrict(r.date)||normDate(r.date); r.dateGuessed=0; r.shift=normShift(r.shift);
        r.label=`${r.date.slice(5)} ${r.shift}${r.grade?" ("+r.grade.slice(0,12)+")":""}`;

        let mergedThis=false;
        if(it.mergeTarget&&it.mergeTarget.useMerge!==false){
          const mSh=all.find(x=>x.id===it.mergeTarget.sheetId)||tg;
          const mRec=(mSh.productionRecords||[]).find(x=>x.id===it.mergeTarget.recId)||(findDupRecord(r)?.rec);
          if(mRec){
            const pure={...r}; delete pure.insightItems;
            mergeProdRec(mRec,pure);
            if(p.craft&&p.craft.length) applyAiCraft(mSh,p.craft);
            mSh.updatedAt=Date.now(); await dbPut(mSh); lastSheet=mSh; merged++; mergedThis=true;
            const tk=touched.get(mSh.id)||{sheetId:mSh.id,recs:[]}; tk.recs.push(mRec); touched.set(mSh.id,tk);
          }
        }
        if(mergedThis) continue;

        const dupHit=findDupRecord(r);
        if(dupHit){
          const gap=prodGapInfo(dupHit.rec,r);
          if(gap.canMerge){
            const pure={...r}; delete pure.insightItems;
            mergeProdRec(dupHit.rec,pure);
            if(p.craft&&p.craft.length) applyAiCraft(dupHit.sheet,p.craft);
            dupHit.sheet.updatedAt=Date.now(); await dbPut(dupHit.sheet); lastSheet=dupHit.sheet; merged++;
            const tk=touched.get(dupHit.sheet.id)||{sheetId:dupHit.sheet.id,recs:[]}; tk.recs.push(dupHit.rec); touched.set(dupHit.sheet.id,tk);
            continue;
          }
          skipped++; continue;
        }

        const pure={...r}; delete pure.insightItems;
        tg.productionRecords=[{...pure,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),updatedAt:Date.now()},...(tg.productionRecords||[])];
        if(p.craft&&p.craft.length) applyAiCraft(tg,p.craft);
        tg.updatedAt=Date.now(); await dbPut(tg); lastSheet=tg; added++;
        const tk=touched.get(tg.id)||{sheetId:tg.id,recs:[]}; tk.recs.push(pure); touched.set(tg.id,tk);
      }
      window._gaiPending=null; $("gPreviewBox").classList.add("hidden");
      if(lastSheet){all=sortSheets(await dbAll());actId=lastSheet.id;rSb();swV("production",0);autoP();}
      let nCards=0;
      if((added||merged)&&touched.size) nCards=await prodAiBatchAnalysis([...touched.values()],p.tm);
      if($("gText"))$("gText").value="";
      if(nCards) swV("analysis");
      cls("gaiM");
      toast(`✅ 入库 ${added} 条${merged?`，合并补全 ${merged} 条`:""}${skipped?`，跳过 ${skipped} 条重复`:""}${nCards?`，已追加 ${nCards} 条综合分析`:""}`);
    }
  }catch(e){alert("写入失败："+e.message);}
}

async function prodAiBatchAnalysis(list,tm){
  const st=$("gSt"); let nCards=0;
  for(const t of (list||[])){
    const sheet=all.find(x=>x.id===t.sheetId); if(!sheet||!t.recs||!t.recs.length) continue;
    if(st) st.textContent="4/4 正在跨班次综合分析...";
    setRunProg(88,`4/4 已入库 ${t.recs.length} 个班次，正在综合分析《${sheet.title}》...`);
    let newCards=[];
    try{
      const {key}=getActiveAiCfg("scan");
      if(key){
        const brief={
          title:sheet.title,specs:sheet.specs,
          lines:(sheet.lines||[]).map(l=>({浆线:l.name,原料:l.furnish,游离度:l.csf})),
          ratios:(sheet.ratios||[]).map(r=>({层:r.layer,规格:r.spec,配比:r.formula})),
          notices:sheet.notices||[],
          pmStd:{网速:sheet.paperMachine&&sheet.paperMachine.speed,客户指标:sheet.paperMachine&&(sheet.paperMachine.customerSpecs||[]).map(c=>({客户:c.customer,指标:c.indicators,红线:c.keyPoint}))},
          shifts:t.recs.map(r=>({日期:r.date,班次:r.shift,纸种:r.grade,纸机:r.pmSummary,各层:r.pmLayers,制浆:r.pulpLog&&r.pulpLog.refining,物性:r.labResults}))
        };
        const p=`这是造纸厂生产台账的跨班次综合复盘任务。你是资深造纸工艺总工。请通读本次录入的全部班次记录，并对照工艺单标准，输出三类结论：①各班次实际遇到的问题（现象+直接原因）；②按当前趋势接下来大概率会发生的问题（含判断依据）；③实测指标中不满足工艺单标准、必须整改的项（写明指标现状、标准值、整改动作）。
【硬性规则】
1. 只依据给定数据分析，看不清或没有的数据不要编造。
2. 每条一句话，按"现象→原因→措施"写清，条间用换行分隔。
3. 纯文本禁止 markdown、星号、井号与列表符号。
4. 只输出纯 JSON 对象：{"cards":[{"type":"risk","title":"⚠️ 本次各班次遇到的问题","items":[]},{"type":"linkage","title":"🔮 后续可能发生的问题预测","items":[]},{"type":"control","title":"📏 不达工艺单标准需整改的指标","items":[]}]}
数据：${JSON.stringify(brief)}`;
        const txt=await callGai(p,[],{role:"scan",expectJson:true,think:"MEDIUM"});
        const j=parseJson(txt), arr=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
        const types=["risk","linkage","control","engine","field"];
        newCards=arr.map(c=>({type:types.indexOf(c&&c.type)>=0?c.type:"risk",title:cleanTxt(c&&c.title),items:cleanList(c&&c.items),createdAt:tm})).filter(c=>c.items.length);
      }else{
        const da=deepAudit(sheet);
        newCards=[
          {type:"risk",title:"⚠️ 本次各班次遇到的问题（本地引擎）",items:da.predict.slice(0,5),createdAt:tm},
          {type:"control",title:"📏 不达工艺单标准需整改的指标（本地引擎）",items:da.chem.slice(0,3),createdAt:tm}
        ].filter(c=>c.items.length);
      }
    }catch(e){
      try{
        const da=deepAudit(sheet);
        newCards=[{type:"risk",title:"⚠️ 本次各班次遇到的问题（本地引擎兜底）",items:da.predict.slice(0,5),createdAt:tm}].filter(c=>c.items.length);
      }catch(e2){ newCards=[]; }
    }
    if(!newCards.length) continue;
    sheet.analysis=[...newCards,...(sheet.analysis||[])];
    sheet.updatedAt=Date.now(); await dbPut(sheet); nCards+=newCards.length;
  }
  if(nCards){ all=sortSheets(await dbAll()); rSb(); try{rWs();}catch(e){} autoP(); setRunProg(100,"✅ 识别入库与综合分析全部完成"); }
  return nCards;
}

async function runGai(){
  const md=setGaiMode(getGaiMode()), b=$("gRunB"), st=$("gSt"), lb="gLogBox";
  if(_gaiLive&&_gaiLive.active) return;
  if(md!=="ask"&&!gImgs.length) return alert("请先上传、拖入或粘贴图片");
  hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null; b.disabled=1; b.textContent="⏳ AI 正在识别..."; $(lb).innerHTML=""; st.textContent="⏳ 正在启动...";
  const extra=cleanTxt($("gText")?$("gText").value:"");
  const extraLine=extra?`\n【用户补充文字信息（冲突时以本段为准）】：${extra}`:"";
  const t0=Date.now();

  try{
    const {mod}=getActiveAiCfg("image"), td=todayStr(), tm=nowStr();
    const live=startGaiLive(md,mod);
    const statusCb=(pct,msg)=>{gaiLiveStage(msg);};
    const liveOpts={stream:true,onDelta:gaiLiveDelta,signal:live.abortCtl?live.abortCtl.signal:undefined,onStatus:statusCb};
    addLog(lb,`开始${GAI_MODE_LABEL[md]}识别：${gImgs.length} 张图片，模型 ${mod}（${window.AIRouter?AIRouter.statusText("image"):""}）`);
    gaiLiveStage(`正在提交 ${gImgs.length} 张图片给 ${mod}`);
    if(md==="ask"){
      const cur=all.find(x=>x.id===actId)||null;
      const p=`这是造纸工业厂内生产工艺分析任务。你是资深造纸工艺总工。当前参考工艺单：${cur?JSON.stringify({title:cur.title,specs:cur.specs,lines:cur.lines,ratios:cur.ratios,notices:cur.notices}):"无"}。${extraLine}\n请给出针对性的成因排查与可执行调机方案（纯文本分段）。`;
      const ans=await callGai(p,gImgs,{role:"image",expectJson:false,think:"LOW",...liveOpts}); throwIfGaiStopped();
      addLog(lb,`✅ 模型返回完成，共 ${String(ans||"").length} 字，用时 ${((Date.now()-t0)/1000).toFixed(1)}s`);
      finishGaiLive();
      setRunProg(100,`✅ 诊断完成 (${((Date.now()-t0)/1000).toFixed(1)}s)`);
      const pb=$("gPreviewBox");
      pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><strong style="color:var(--p)">🩺 AI 工艺诊断结论</strong><div style="white-space:pre-wrap;font-size:12.5px;line-height:1.65;margin-top:6px;background:#fff;padding:9px;border-radius:6px;border:1px solid #e2e8f0">${esc(cleanTxt(ans))}</div></div>`;
      pb.classList.remove("hidden"); st.textContent="✅ 完成"; return;
    }

    gaiLiveStage("1/4 正在高清预处理图片");

    if(md==="sop"){
      const p=`这是造纸厂工艺单识别任务。你是资深造纸总工。本次共 ${gImgs.length} 张图片，请逐张读完表格、重点标注与手写内容，并做工程解析。
【先数清有几份完整工艺单，这是最重要的一步】
1. 一份完整工艺单通常包含制浆部分（原料/磨浆/配比）和纸机部分（抄纸/涂布/客户指标/湿部化工），可能占一张图，也可能制浆、纸机分在两张图。
2. 同一份工艺单的制浆页+纸机页合并成一条；标题、日期、纸种或定量不同的，是不同工艺单，必须分别输出，严禁合并成一份，严禁只输出第一份就停。
3. 每份工艺单都要把它的制浆和纸机两部分读全：lines/ratios/notices 来自制浆部分，paperMachine 来自纸机部分，缺哪部分就在对应字段留空，不要拿另一份的内容填。
4. sourceImages 填这份工艺单来自第几张图，如 [1,2]。
【硬性规则】
1. 只填图片中真实可见内容，看不清或没有一律输出 ""，严禁编造。
2. 无年份时 date 输出 "${td}"，禁止推测往年。
3. category 只能填工艺单缩写名，2-6 个字，如 本色纸杯、白芯白卡、白芯烟包、液包原纸、康美包、利乐包、纸杯原纸、牛皮卡纸、灰底白板、重包白卡、淋膜原纸。严禁填“造纸工艺标准数字化归档”这类泛称。
4. analysis 每块只写 2-3 条简洁结论，防止多份工艺单时输出被截断。
5. 【不要死板套固定字段，图上有什么就收什么】纸机页最上方常有「一、物理指标」表（定量/克重、厚度、水分、目标值等随克重变化的整表）和耐折等指标，必须整表逐行逐列原样填入 paperMachine.physicalSpecs（headers=表头行，rows=每一行数组，notes=表下耐折/说明条目），严禁丢弃、严禁只摘一两个数。面底浆定量、湿部化工、涂布、注意事项分别填 layerWeights/wetEndChem/wireCoating/precautions。凡是上面固定字段装不下的任何板块、表格、条目（制浆页的放 sheet.extraSections，纸机页的放 paperMachine.extraSections），按原标题整块收进去：{title:原标题,headers:表头数组,rows:行数组,lines:条目数组}，宁可多收不可漏。
6. 纯文本禁止 markdown、星号、井号、连字符列表符号。只输出纯 JSON 对象。${extraLine}
输出严格JSON：{"sheets":[{"sourceImages":[1],"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"extraSections":[{"title":"","headers":[],"rows":[[]],"lines":[]}],"paperMachine":{"enabled":true,"title":"","speed":"","physicalSpecs":{"title":"一、物理指标","headers":[],"rows":[[]],"notes":[]},"extraSections":[{"title":"","headers":[],"rows":[[]],"lines":[]}],"customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"craftFields":[{"item":"","value":"","note":""}],"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控","items":[]},{"type":"control","title":"3. 湿部化工添加时机与过量风险","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量风险","items":[]},{"type":"field","title":"5. 车间转产清线与交接班建议","items":[]}]}]}`;
      const txt=await callGai(p,gImgs,{role:"image",expectJson:true,think:"MEDIUM",maxTokens:65536,...liveOpts}); throwIfGaiStopped();
      addLog(lb,`✅ 模型返回完成，共 ${String(txt||"").length} 字，正在解析工艺单...`); gaiLiveStage("3/4 正在解析识别结果");
      const parsed=parseJson(txt);
      const rawSheets=Array.isArray(parsed)?parsed:(Array.isArray(parsed.sheets)?parsed.sheets:(Array.isArray(parsed.records)?parsed.records:[parsed]));
      const recs=[];
      for(const one of rawSheets){
        if(!one||typeof one!=="object") continue;
        const sheet={...one};
        sheet.date=normDate(sheet.date);
        sheet.title=cleanTxt(sheet.title)||`工艺单 ${sheet.date}`;
        sheet.category=sopShortCategory(sheet.title,cleanTxt(sheet.category));
        sheet.subtitle=cleanTxt(sheet.subtitle); sheet.specs=cleanTxt(sheet.specs); sheet.certTag=cleanTxt(sheet.certTag);
        sheet.lines=(Array.isArray(sheet.lines)?sheet.lines:[]).map(l=>({...l,name:cleanTxt(l.name),furnish:cleanTxt(l.furnish),csf:cleanTxt(l.csf),note:cleanTxt(l.note)}));
        sheet.ratios=(Array.isArray(sheet.ratios)?sheet.ratios:[]).map(r=>({...r,layer:cleanTxt(r.layer),spec:cleanTxt(r.spec),formula:cleanTxt(r.formula),actual:cleanTxt(r.actual)}));
        sheet.notices=cleanList(sheet.notices); sheet.transitionAlerts=cleanList(sheet.transitionAlerts);
        sheet.analysis=(Array.isArray(sheet.analysis)?sheet.analysis:[]).map(c=>({...c,type:c.type||"field",title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
        const craft=Array.isArray(sheet.craftFields)?sheet.craftFields:[]; delete sheet.craftFields;
        const normSecs=arr=>(Array.isArray(arr)?arr:[]).map(x=>({title:cleanTxt(x&&x.title),headers:(Array.isArray(x&&x.headers)?x.headers:[]).map(cleanTxt),rows:(Array.isArray(x&&x.rows)?x.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(cleanTxt)).filter(r=>r.some(Boolean)),lines:cleanList(x&&x.lines)})).filter(x=>x.title||x.rows.length||x.lines.length);
        sheet.extraSections=normSecs(sheet.extraSections);
        if(sheet.paperMachine&&typeof sheet.paperMachine==="object"){
          sheet.paperMachine.extraSections=normSecs(sheet.paperMachine.extraSections);
          const ph=sheet.paperMachine.physicalSpecs;
          if(ph&&typeof ph==="object") sheet.paperMachine.physicalSpecs={title:cleanTxt(ph.title)||"一、物理指标",headers:(Array.isArray(ph.headers)?ph.headers:[]).map(cleanTxt),rows:(Array.isArray(ph.rows)?ph.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(cleanTxt)).filter(r=>r.some(Boolean)),notes:cleanList(ph.notes)};
        }
        sheet.sourceImages=(Array.isArray(sheet.sourceImages)?sheet.sourceImages:[]).map(n=>parseInt(n,10)).filter(n=>n>=1&&n<=gImgs.length);
        if(!sheet.lines.length&&!(sheet.paperMachine&&(((sheet.paperMachine.customerSpecs||[]).length)||((sheet.paperMachine.physicalSpecs||{}).rows||[]).length||(sheet.paperMachine.wetEndChem||[]).length))&&!sheet.extraSections.length) continue;
        const srcIdx=sheet.sourceImages.length?sheet.sourceImages[0]-1:recs.length;
        const thumb=gImgs[srcIdx]?await prepImgForAi(gImgs[srcIdx],1600,0.85):"";
        const rec={...sheet,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),imageData:thumb||"",userInput:extra,updatedAt:Date.now()};
        applyAiCraft(rec,craft);
        rec._checked=!all.some(x=>x.title===rec.title&&String(x.date||"")===String(rec.date||""));
        recs.push(rec);
        const pm=rec.paperMachine||{};
        addLog(lb,`📋 第 ${recs.length} 份《${rec.title}》[${rec.category}]：制浆 ${rec.lines.length} 线，纸机物理指标 ${((pm.physicalSpecs||{}).rows||[]).length} 行、客户指标 ${(pm.customerSpecs||[]).length} 项、其他板块 ${(sheet.extraSections||[]).length+(pm.extraSections||[]).length} 个${rec.lines.length&&((pm.customerSpecs||[]).length||(pm.wetEndChem||[]).length)?"（制浆+纸机完整）":"（⚠️ 有部分未读到）"}`);
      }
      if(!recs.length) throw new Error("未识别到有效工艺单，请换更清晰的图片重试");
      window._gaiPending={mode:"sop",recs,rec:recs[0],tm};
      finishGaiLive();
      setRunProg(100,`4/4 ✅ 识别到 ${recs.length} 份工艺单 (${((Date.now()-t0)/1000).toFixed(1)}s)，请核对后确认入库`);
      st.textContent=`待确认 (${recs.length}份)`; renderGaiPreview();
    }

    if(md==="prod"){
      if(!all.length) throw new Error("请先导入或创建标准工艺单");
      const refCtx=buildRefSheetsCtx(), selTarget=$("gProdTarget").value;
      const mkProdPrompt=(idxTxt)=>`这是造纸工业厂内车间生产记录归档任务。你是造纸统计审核员，请逐张读完图片中的手写纸机或制浆生产记录（${idxTxt}）。
【关键防错规则】
1. 一次给出多张图片时必须把每张都读完、逐张逐块输出，一张都不能漏；一页纸常上下包含2个独立表单，必须逐块单独输出，严禁合并或漏掉下半张。
1.1 制浆表与纸机表是同一天同一班次的两份记录，请各自作为一条独立记录输出，不要自行合并（系统会按日期+班次自动并作一条）。
2. 制浆表的浆线(化针/化阔/机针/机阔/损纸/面浆/底浆)必须放入 pulpLog.refining；纸机表的(面/衬/芯/底)放入 pmLayers，每层给出 layer(层名)、ratio(配比)、dry(绝干)、wtFlow(流量)、currFreq(电流)、ph、rosin(松香)、blade(刮刀) 等图中真实可见字段。
2.1 【面/衬层数规则】先判断这张纸是三网还是四网：三网纸的「面」和「衬」是同一层，只输出一行 layer 写「衬」，把面上读到的东西合进这一行，不要再单列「面」；四网纸（面、衬两处各自都有配比/绝干/流量数据）才把「面」「衬」分开写两行。拿不准就看原图表格里到底有几个带数据的层行，按行数输出，不许多造行、不许合并真实存在的两层。
3. 留意手写笔迹中部分记录员把数字"9"写成近似字母"P"(如P0→90、P4.0→94.0、2P→29)，请结合上下文合理辨识。
4. 若厚度格写有 m/min 车速，填入 pmSummary.speed；"各层绝干"填入 pmSummary.plyConc；"T/U/F/B"写入 pulpLog.ratioTimeline；"成纸色相"正反两行写清。
5. 【日期铁律】只转录图片中真实出现的年月日，逐块独立判断。图中只写月/日(如 12.25、12/25、12月25日、25/12)，必须保留该月日、年份按 ${td.slice(0,4)} 年补全后输出 "YYYY-MM-DD"，严禁替换成今天；同时把图中日期原样抄进 dateRaw。只有整块表单彻底没有日期时，才令 date 与 dateRaw 都为 ""，不得猜测。
6. 【完整性铁律】pmSummary / pmLayers / pulpLog.refining / labResults 四块必须齐全输出，每个字段都要给出，图中没有的写 ""，禁止整块省略、禁止只输出部分字段；但严禁编造，空白字段不得填推测值。
6.1 【不要死板】图中固定字段装不下的任何数据（额外表格、化验项目、手写备注、异常记录等）按原标题整块填入该记录的 extraSections:[{title,headers,rows,lines}]，宁可多收不可漏。\n7. shiftInsight 写成 3-5 条，每条一行、条间用换行分隔，按"现象→原因→措施"完整表述；纯文本禁止 markdown 与列表符号。
8. 只输出纯 JSON 对象：{"records":[{"categoryHint":"","label":"","date":"YYYY-MM-DD","dateRaw":"","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[{"layer":"","ratio":"","dry":"","wtFlow":"","jwHead":"","currFreq":"","ph":"","alum":"","pid":"","rosin":"","blade":"","defoam":""}],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":""},"extraSections":[{"title":"","headers":[],"rows":[[]],"lines":[]}]}],"craftFields":[{"item":"","value":"","note":""}]}
【本厂参考工艺单】：\n${refCtx}${extraLine}`;

      let rawList=[], craft=[];
      const batchOut=[];
      const sendImgs=async(imgs,start,tagPfx)=>{
        if(!imgs.length) return;
        const tag=imgs.map((_,k)=>`第${start+k+1}张`).join("、");
        try{
          const baseTxt=batchOut.map(x=>x.txt).join("\n");
          const txt=await callGai(mkProdPrompt(`本次共 ${imgs.length} 张（${tag}），请把全部图片中的表单逐块读完并全部输出`),imgs,{role:"image",expectJson:true,think:"MEDIUM",...liveOpts,onDelta:full=>gaiLiveDelta(baseTxt?(baseTxt+"\n"+full):full),onStatus:(pct,msg)=>gaiLiveStage(`${tagPfx} ${msg}`)});
          batchOut.push({txt,tag});
        }catch(e){
          if(e&&e.name==="AbortError") throw e;
          if(imgs.length<=1) throw e;
          addLog(lb,`${tagPfx} 单次提交被接口拒绝（${e.message}），自动拆分重试`);
          const mid=Math.ceil(imgs.length/2);
          await sendImgs(imgs.slice(0,mid),start,tagPfx+"·前段");
          await sendImgs(imgs.slice(mid),start+mid,tagPfx+"·后段");
        }
      };
      gaiLiveStage(`2/4 正在同时识别 ${gImgs.length} 张生产记录图片`);
      addLog(lb,`共 ${gImgs.length} 张图片，一次性全部提交识别（不设张数上限）`);
      await sendImgs(gImgs,0,"识别中"); throwIfGaiStopped();
      gaiLiveStage("3/4 模型已返回，正在解析并匹配工艺单");
      addLog(lb,`✅ 模型返回完成，正在解析 ${batchOut.length} 批结果...`);
      batchOut.forEach(rr=>{
        try{
          const parsed=parseJson(rr.txt);
          const one=(Array.isArray(parsed)?parsed:(Array.isArray(parsed.records)?parsed.records:[parsed])).filter(r=>r&&(r.date||r.shift||r.label||r.grade||r.pmSummary||r.pulpLog||r.labResults));
          addLog(lb,`${rr.tag} 识别出 ${one.length} 条记录`);
          rawList=rawList.concat(one);
          if(Array.isArray(parsed.craftFields)) craft=craft.concat(parsed.craftFields);
        }catch(e){ addLog(lb,`${rr.tag} 结果解析失败：${e.message}`); }
      });
      if(!rawList.length) throw new Error("未识别到有效班次记录");
      const mergeMap=new Map(), mergeCnt=new Map(), mergedRecs=[];
      rawList.map(raw=>normRec(raw,tm,extra)).forEach(rec=>{
        const k=aiRecKey(rec);
        if(!k||k.charAt(0)==="|"){ mergedRecs.push(rec); return; }
        const hit=mergeMap.get(k);
        if(!hit){ mergeMap.set(k,rec); mergeCnt.set(rec,1); mergedRecs.push(rec); return; }
        mergeProdRec(hit,rec); mergeCnt.set(hit,(mergeCnt.get(hit)||1)+1);
      });
      if(mergeCnt.size) addLog(lb,`同班次两表已合并 ${[...mergeCnt.values()].filter(v=>v>1).length} 条（制浆+纸机并作一条）`);
      const items=mergedRecs.map(rec=>{
        const mm=selTarget==="__auto__"?smartMatchSheet(rec):{sheet:all.find(x=>x.id===selTarget)||null,score:999,reason:"手动指定"};
        const tg=mm.sheet||null;
        return {checked:true,rec,targetId:tg?tg.id:"",mergedCount:mergeCnt.get(rec)||1,match:{score:mm.score||0,reason:mm.reason||"",auto:selTarget==="__auto__"}};
      });
      const seenKeys=new Set();
      items.forEach(it=>{
        const dup=findDupRecord(it.rec);
        if(dup){
          const gap=prodGapInfo(dup.rec,it.rec);
          if(gap.canMerge){
            it.checked=true;
            it.mergeTarget={sheetId:dup.sheet.id,recId:dup.rec.id,title:dup.sheet.title,date:dup.rec.date,shift:dup.rec.shift,reason:gap.reason,useMerge:true};
            it.targetId=dup.sheet.id;
          }else{
            it.checked=false;
            it.dup={sheetId:dup.sheet.id,title:dup.sheet.title,date:dup.sheet.date||""};
            if(!it.targetId) it.targetId=dup.sheet.id;
          }
        }else if(it.targetId){
          const near=findNearComplementary(it.rec,it.targetId);
          if(near) it.mergeTarget={sheetId:near.sheet.id,recId:near.rec.id,title:near.sheet.title,date:near.rec.date,shift:near.rec.shift,reason:near.reason,useMerge:true};
        }
        const kk=aiRecKey(it.rec);
        if(seenKeys.has(kk)){ it.checked=false; it.dupSame=1; } else seenKeys.add(kk);
      });
      items.sort((a,b)=>b.rec.date.localeCompare(a.rec.date)||shiftRank(b.rec.shift)-shiftRank(a.rec.shift));

      window._gaiPending={mode:"prod",items,craft,tm};
      finishGaiLive();
      setRunProg(100,`4/4 ✅ 识别 ${items.length} 条 (${((Date.now()-t0)/1000).toFixed(1)}s)，请核对后确认入库`);
      st.textContent=`待确认 (${items.length}条)`; renderGaiPreview();
    }
  }catch(e){
    finishGaiLive();
    if(e&&e.name==="AbortError"){setRunProg(0,`⏹ 已停止（用时 ${((Date.now()-t0)/1000).toFixed(1)}s）`);st.textContent="⏹ 已停止";}
    else{setRunProg(0,"❌ 识别中断");addLog(lb,"❌ 错误："+e.message);st.textContent="❌ 失败";showGaiErr(e);}
  }finally{finishGaiLive();b.disabled=0;setGaiMode(md);}
}

async function reanalyzeSheet(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const tm=nowStr(), btn=$("reanaBtn"); if(btn){btn.disabled=1;btn.textContent="⏳ 更新分析中...";}
  try{
    const {key}=getActiveAiCfg("scan");
    let newCards=[];
    if(key){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,productionRecords:(s.productionRecords||[]).slice(0,4)};
      const p=`这是造纸工业工艺复盘分析。根据工艺单和最新生产记录做综合研判，严格输出纯JSON对象:{"cards":[{"type":"prod-cmp","title":"AI复盘：工艺与实测偏差","items":["..."]},{"type":"risk","title":"AI评估：纸病与化工风险","items":["..."]}]}。数据：${JSON.stringify(clean)}`;
      const txt=await callGai(p,[],{role:"scan",expectJson:true,think:"LOW"});
      const j=parseJson(txt), arr=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
      newCards=arr.map(c=>({...c,title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
    }else{
      const da=deepAudit(s);
      newCards=[{type:"risk",title:"本地重新评估：实时纸病与化工快照",createdAt:tm,items:[...da.predict,...da.chem.slice(0,2)]}];
    }
    const old=(s.analysis||[]).map(c=>({...c,createdAt:c.createdAt||(s.date||"历史分析")}));
    s.analysis=[...newCards,...old]; s.updatedAt=Date.now();
    await dbPut(s); all=sortSheets(await dbAll()); rWs(); autoP(); toast(`✅ 已追加 ${tm} 新分析`);
  }catch(e){alert("更新分析失败："+e.message);}finally{if(btn){btn.disabled=0;btn.textContent="🔄 AI更新分析";}}
}

let tmpRoleCards=[];
function openRole(){
  if(!all.length) return alert("请先导入或新建工艺单！");
  $("roleSheetSel").innerHTML=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)}</option>`).join("");
  if(actId) $("roleSheetSel").value=actId;
  $("roleLogBox").innerHTML=""; $("roleLogBox").classList.add("hidden");
  const mBody=$("roleM").querySelector(".mdb");
  if(mBody&&!$("roleCfgStrip")){
    const st=document.createElement("div"); st.id="roleCfgStrip"; st.className="fpb"; st.style.justifyContent="space-between";
    st.innerHTML=`<span id="roleCurModTxt" style="font-size:12px"></span><button class="btn p" style="padding:3px 9px" onclick="openAiCfg('role')">🔑 AI 配置中心</button>`;
    mBody.prepend(st);
  }
  refreshAiBadges(); runRoleLocal(); $("roleM").classList.remove("hidden");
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
    const {mod}=getActiveAiCfg("scan");
    addLog(lb,`汇总《${s.title}》工艺与最近生产记录（模型：${mod}）...`);
    const clean={title:s.title,category:s.category,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProd:(s.productionRecords||[]).slice(0,2)};
    const p=`你是造纸厂长。根据工艺单和生产记录拆解车间各岗位重点与防错方向。严格输出纯JSON对象:{"cards":[{"type":"engine","title":"1. 碎浆配浆岗","items":[]},{"type":"control","title":"2. 磨浆盘磨岗","items":[]},{"type":"linkage","title":"3. 湿部化工岗","items":[]},{"type":"field","title":"4. 网部压榨干燥涂布岗","items":[]},{"type":"risk","title":"5. 物检复卷与班长统筹岗","items":[]}]}。数据：${JSON.stringify(clean)}`;
    const txt=await callGai(p,[],{role:"scan",expectJson:true,think:"LOW"});
    const j=parseJson(txt); tmpRoleCards=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
    addLog(lb,"✅ 岗位分析生成完成！");
    $("roleOut").innerHTML=tmpRoleCards.map(c=>`<div class="ac ${esc(c.type||'engine')}"><h4>${esc(c.title)}</h4><ul>${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
  }catch(e){addLog(lb,"❌ 失败："+e.message); alert("AI 岗位分析失败："+e.message);}finally{btn.disabled=0;}
}
async function saveRoleToSheet(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s||!tmpRoleCards.length)return;
  const tm=nowStr();
  const cleanCards=tmpRoleCards.map(c=>({type:c.type||"field",title:`👷 ${cleanTxt(c.title)}`,createdAt:tm,items:cleanList(c.items)}));
  s.analysis=[...cleanCards,...(s.analysis||[])]; s.updatedAt=Date.now();
  await dbPut(s); all=sortSheets(await dbAll()); actId=s.id; cls("roleM"); swV("analysis"); autoP(); toast("✅ 岗位分析已写入并云同步");
}