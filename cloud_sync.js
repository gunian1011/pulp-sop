/* cloud_sync.js - V17.37 统一云同步 (Supabase + GitHub Gist/REST)、轻量版本探测、防旧盖新合并与快照回退 */

function getCl(){return{mode:localStorage.getItem("cl_m")||"gist",token:localStorage.getItem("cl_t")||"",gistId:localStorage.getItem("cl_g")||"",url:localStorage.getItem("cl_u")||"",key:localStorage.getItem("cl_k")||"",auto:localStorage.getItem("cl_a")==="1"};}
function hasCl(){const c=getCl();return c.mode==="gist"?!!(c.token&&c.gistId):!!c.url;}
function getSb(){try{const c=JSON.parse(localStorage.getItem("sbx_cfg_v1")||"{}");return{url:String(c.url||"").trim(),key:String(c.key||"").trim(),table:String(c.table||"kv").trim()||"kv",docId:String(c.docId||"default").trim()||"default",auto:!!c.auto,syncPlg:!!c.syncPlg};}catch(e){return{url:"",key:"",table:"kv",docId:"default",auto:false,syncPlg:false};}}
function hasSb(){const c=getSb();return !!(c.url&&c.key);}
function sbRestBase(u){return String(u||"").trim().replace(/\/rest\/v1\/?$/i,"").replace(/\/+$/,"");}
function sbHeaders(k,extra){return {"apikey":k,"Authorization":"Bearer "+k,"Content-Type":"application/json",...(extra||{})};}

async function cloudProbeGate(prov){
  try{
    const S=window.SOP_SYNC; if(!S||typeof S.probe!=="function") return null;
    const pb=await S.probe();
    if(!pb||!pb.ok||!pb.ver) return null;
    const bv=S.baseVer(pb.prov);
    if(!bv||bv!==pb.ver) return null;
    return {hit:true,prov:pb.prov,ver:pb.ver,data:pb.data||null};
  }catch(e){ return null; }
}
function setProbeNote(t){try{localStorage.setItem("cl_probe_last",t||"");}catch(e){}}
function getProbeNote(){try{return localStorage.getItem("cl_probe_last")||"";}catch(e){return "";}}

function getDeviceId(){
  let id=localStorage.getItem("sop_device_id");
  if(!id){id="dev_"+Math.random().toString(36).slice(2,7);localStorage.setItem("sop_device_id",id);}
  return id;
}
function getDeviceLabel(){
  const ua=navigator.userAgent||"";
  const kind=/Mobile|Android|iPhone|iPad/i.test(ua)?(/iPhone|iPad/i.test(ua)?"iOS设备":"手机端"):"电脑端";
  return `${kind}(${getDeviceId().slice(-4)})`;
}
function getCloudBase(prov){try{return JSON.parse(localStorage.getItem("sop_cloud_base_"+prov)||"null");}catch(e){return null;}}
function setCloudBase(prov,bd){
  if(!bd||typeof bd!=="object") return;
  const rev=bd.rev||(bd.ts?String(bd.ts):"");
  localStorage.setItem("sop_cloud_base_"+prov,JSON.stringify({rev,ts:bd.ts||Date.now(),time:bd.timeStr||nowStr(),device:bd.device||""}));
}
function isCloudConflict(prov,cloudData){
  if(!cloudData||typeof cloudData!=="object") return false;
  const cSheets=Array.isArray(cloudData)?cloudData:(cloudData?.sheets||[]);
  if(!cSheets.length&&!cloudData.ts&&!cloudData.rev) return false;
  const base=getCloudBase(prov);
  if(!base) return true;
  const cRev=cloudData.rev||(cloudData.ts?String(cloudData.ts):"");
  if(cRev&&base.rev&&cRev===base.rev) return false;
  if(cloudData.ts&&base.ts&&cloudData.ts<=base.ts) return false;
  return true;
}

function smartMergeBundles(loc,cld){
  const merged={...cld,...loc,__bundle:1,ts:Date.now(),timeStr:nowStr(),device:getDeviceLabel(),rev:Date.now().toString(36)+"_"+getDeviceId()};
  ["memories","checkins"].forEach(k=>{
    try{
      if(window.SOP_SYNC&&typeof SOP_SYNC.mergeArr==="function") merged[k]=SOP_SYNC.mergeArr(loc[k]||[],cld[k]||[],["id"]).list;
      else merged[k]=(loc[k]&&loc[k].length)?loc[k]:(cld[k]||merged[k]);
    }catch(e){}
  });
  const arrOf=d=>Array.isArray(d)?d:(Array.isArray(d?.sheets)?d.sheets:[]);
  const lMap=new Map(arrOf(loc).filter(x=>x&&x.id).map(x=>[x.id,x]));
  const cMap=new Map(arrOf(cld).filter(x=>x&&x.id).map(x=>[x.id,x]));
  const allIds=new Set([...lMap.keys(),...cMap.keys()]);
  const outSheets=[];
  allIds.forEach(id=>{
    const a=lMap.get(id), b=cMap.get(id);
    if(!a){outSheets.push(b);return;}
    if(!b){outSheets.push(a);return;}
    const newer=((a.updatedAt||0)>=(b.updatedAt||0))?{...a}:{...b};
    const older=((a.updatedAt||0)>=(b.updatedAt||0))?b:a;
    const recMap=new Map();
    const putRec=r=>{
      if(!r) return;
      const k=(typeof aiRecKey==="function"&&r.date&&r.shift)?aiRecKey(r):(r.id||Math.random().toString(36));
      const ex=recMap.get(k);
      if(!ex){recMap.set(k,{...r});return;}
      if(typeof mergeProdRec==="function"&&typeof prodGapInfo==="function"&&prodGapInfo(ex,r).canMerge){
        const base=(ex.updatedAt||0)>=(r.updatedAt||0)?ex:{...r};
        const inc=(ex.updatedAt||0)>=(r.updatedAt||0)?r:ex;
        mergeProdRec(base,inc); recMap.set(k,base);
      }else if((r.updatedAt||0)>(ex.updatedAt||0)){ recMap.set(k,{...r}); }
    };
    (newer.productionRecords||[]).forEach(putRec);
    (older.productionRecords||[]).forEach(putRec);
    newer.productionRecords=[...recMap.values()];
    const anaMap=new Map();
    [...(newer.analysis||[]),...(older.analysis||[])].forEach(c=>{if(!c)return;const k=(c.title||"")+"|"+(c.createdAt||"");if(!anaMap.has(k))anaMap.set(k,c);});
    newer.analysis=[...anaMap.values()];
    const acMap=new Map();
    [...(older.aiCraft||[]),...(newer.aiCraft||[])].forEach(r=>{if(r&&r.item)acMap.set(r.item,r);});
    if(acMap.size) newer.aiCraft=[...acMap.values()];
    newer.updatedAt=Math.max(a.updatedAt||0,b.updatedAt||0,Date.now());
    outSheets.push(sortSheetData(newer));
  });
  merged.sheets=sortSheets(outSheets);

  const unionBy=(arr1,arr2,keyFn)=>{
    const m=new Map();
    [...(arr2||[]),...(arr1||[])].forEach(x=>{if(!x)return;const k=keyFn(x);if(!k)return;const ex=m.get(k);if(!ex||(x.updatedAt||0)>=(ex.updatedAt||0))m.set(k,x);});
    return [...m.values()];
  };
  merged.memories=unionBy(loc.memories,cld.memories,x=>x.id||x.title);
  merged.wetChem=unionBy(loc.wetChem,cld.wetChem,x=>x.id||x.name);
  merged.defects=unionBy(loc.defects,cld.defects,x=>x.n||x.id);
  merged.plugins=unionBy(loc.plugins,cld.plugins,x=>x.id||x.name);
  merged.chatSessions=unionBy(loc.chatSessions,cld.chatSessions,x=>x.id);
  if(loc.readerBookmarks||cld.readerBookmarks) merged.readerBookmarks=unionBy(loc.readerBookmarks,cld.readerBookmarks,x=>x.id);
  if(loc.readerProgress||cld.readerProgress){
    const rp={...(cld.readerProgress||{})};
    Object.keys(loc.readerProgress||{}).forEach(k=>{if(!rp[k]||(loc.readerProgress[k].updatedAt||0)>(rp[k].updatedAt||0))rp[k]=loc.readerProgress[k];});
    merged.readerProgress=rp;
  }
  try{
    if(window.SOP_SYNC&&typeof SOP_SYNC.mergeThink==="function"){
      const mt=SOP_SYNC.mergeThink(loc.think,cld.think);
      if(mt) merged.think=mt; else delete merged.think;
    }
    if(window.SOP_SYNC&&typeof SOP_SYNC.mergePaper==="function"){
      const mp=SOP_SYNC.mergePaper(loc.paperPro,cld.paperPro);
      if(mp) merged.paperPro=mp; else delete merged.paperPro;
    }
  }catch(e){}
  return merged;
}

async function autoMergeCloud(prov,cloudData){
  const bd=mkBundle(await dbAll(),prov);
  const merged=smartMergeBundles(bd,cloudData);
  _cloudPendingConflict=null;
  let conflict=0;
  try{if(window.SOP_SYNC)["memories","checkins"].forEach(k=>{conflict+=SOP_SYNC.mergeArr(bd[k]||[],cloudData[k]||[],["id"]).conflict;});}catch(e){}
  await saveSyncBackup(prov,"自动合并前本机备份",true);
  await dbClearAll();
  await applyBundle(merged,true);
  setCloudBase(prov,merged);
  if(prov==="supabase") await sbPush(0,{force:true,overrideBundle:merged});
  else await pushCl(0,{force:true,overrideBundle:merged});
  setClB("☁️ 已同步","pm");
  toast(`🤝 两边都有改动，已合并${conflict?`（冲突 ${conflict} 处）`:""}并上传`,1);
  if(!$("clM")||!$("clM").classList.contains("hidden")) try{openCl();}catch(e){}
  return merged;
}
function openCloudConflictModal(prov,cloudData,localData){
  _cloudPendingConflict={prov,cloudData,localData};
  let m=$("clConfM");
  if(!m){
    m=document.createElement("div"); m.id="clConfM"; m.className="mbk hidden"; m.style.zIndex="1200";
    m.innerHTML=`<div class="md" style="max-width:660px">
      <div class="mdh" style="background:#b91c1c"><h3>⚠️ 检测到云端有其他设备的新版本（防旧盖新）</h3><button class="mdc" onclick="cls('clConfM')">✕</button></div>
      <div class="mdb" id="clConfBody"></div>
    </div>`;
    document.body.appendChild(m);
  }
  const cSheets=Array.isArray(cloudData)?cloudData:(cloudData?.sheets||[]);
  const lSheets=localData?.sheets||[];
  const base=getCloudBase(prov);
  const cTime=cloudData?.timeStr||(cloudData?.ts?new Date(cloudData.ts).toLocaleString():"未知时间");
  const cDev=cloudData?.device||"另一台设备";
  $("clConfBody").innerHTML=`
    <div class="mb w">为防止旧设备误覆盖最新内容，系统已拦截本次直接上传。请核对两边状态后选择处理方式：</div>
    <div class="fg">
      <div class="cbx" style="border-color:#0284c7;background:#f0f9ff"><strong style="color:#0369a1">☁️ 云端当前版本</strong><div style="font-size:12.5px;margin-top:5px;line-height:1.7">来源：<strong>${esc(cDev)}</strong><br>时间：<strong>${esc(cTime)}</strong><br>工艺单：<strong>${cSheets.length} 份</strong> ｜ 记忆：<strong>${(cloudData?.memories||[]).length} 条</strong></div></div>
      <div class="cbx" style="border-color:#d97706;background:#fffbeb"><strong style="color:#92400e">📱 本机当前版本</strong><div style="font-size:12.5px;margin-top:5px;line-height:1.7">上次基准：<strong>${esc(base?base.time:"本机尚未拉取过")}</strong><br>当前设备：<strong>${esc(getDeviceLabel())}</strong><br>工艺单：<strong>${lSheets.length} 份</strong> ｜ 记忆：<strong>${(localData?.memories||[]).length} 条</strong></div></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
      <button class="btn pm" style="padding:10px;font-size:13px" onclick="resolveCloudConflict('merge')">🤝 智能合并两边新增与修改，再上传（推荐）</button>
      <button class="btn a" style="padding:9px" onclick="resolveCloudConflict('pull')">⬇️ 放弃本机本次改动，拉取云端最新覆盖本机</button>
      <button class="btn d" style="padding:8px" onclick="resolveCloudConflict('force')">⬆️ 确定以本机为准，强制覆盖云端</button>
    </div>`;
  m.classList.remove("hidden");
}

async function resolveCloudConflict(action){
  const ctx=_cloudPendingConflict; if(!ctx) return;
  const {prov,cloudData,localData}=ctx;
  cls("clConfM");
  if(action==="pull"){
    await saveSyncBackup(prov,"拉取云端新版前本机保护备份",true);
    await dbClearAll();
    const cnt=await applyBundle(cloudData,prov==="supabase"?getSb().syncPlg:true);
    setCloudBase(prov,cloudData);
    _cloudPendingConflict=null;
    localStorage.setItem("cl_ls",(prov==="supabase"?"SB":"Gist")+"拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm");
    if(!$("clM").classList.contains("hidden")) openCl();
    toast(`✅ 已拉取云端最新 (${cnt}份)`); return;
  }
  if(action==="merge"){
    await saveSyncBackup(prov,"智能合并前本机备份",true);
    const merged=smartMergeBundles(localData,cloudData);
    await dbClearAll();
    await applyBundle(merged,true);
    _cloudPendingConflict=null;
    if(prov==="supabase") await sbPush(0,{force:true,overrideBundle:merged});
    else await pushCl(0,{force:true,overrideBundle:merged});
    if(!$("clM").classList.contains("hidden")) openCl();
    toast("✅ 已智能合并两台设备数据并上传云端"); return;
  }
  if(action==="force"){
    _cloudPendingConflict=null;
    if(prov==="supabase") await sbPush(0,{force:true});
    else await pushCl(0,{force:true});
    if(!$("clM").classList.contains("hidden")) openCl();
  }
}

function setClB(t,cls){const b=$("bCl");if(b){b.textContent=t;if(cls)b.className="btn "+cls;}}
function updClBtn(){
  if(_cloudPendingConflict){setClB("☁️ 云端有新版","d");return;}
  if(hasSb()||hasCl()){const ls=localStorage.getItem("cl_ls");setClB(ls?"☁️ 已同步":"☁️ 云同步",ls?"pm":"p");}else setClB("☁️ 云同步","p");
}
function togCl(){const m=$("clMd").value;$("clGB").classList.toggle("hidden",m!=="gist");$("clCB").classList.toggle("hidden",m==="gist");$("bCG").classList.toggle("hidden",m!=="gist");}

function mkBundle(sheets,src){
  const bd={__bundle:1,__src:src||"app",ts:Date.now(),timeStr:nowStr(),device:getDeviceLabel(),rev:Date.now().toString(36)+"_"+getDeviceId(),sheets,
    plugins:getPlgs(),
    wetChem:JSON.parse(localStorage.getItem("sop_wet_chem_data")||"[]"),
    defects:JSON.parse(localStorage.getItem("sop_dfs")||"[]"),
    chatSessions:JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]"),
    memories:JSON.parse(localStorage.getItem("sop_memories")||"[]"),
    checkins:JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]"),
    aiCfgEnc:localStorage.getItem("sop_gai_cfg_enc")||"",
    readerProgress:JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}"),
    readerBookmarks:JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]"),
    readerCfg:JSON.parse(localStorage.getItem("sop_reader_cfg_v1")||"{}"),
    ver:(window.APP_VERSION||"")};
  try{ if(window.SOP_SYNC&&typeof SOP_SYNC.collectThink==="function"){ const th=SOP_SYNC.collectThink(); if(th) bd.think=th; } }catch(e){}
  try{ if(window.SOP_SYNC&&typeof SOP_SYNC.collectPaper==="function"){ const pp=SOP_SYNC.collectPaper(); if(pp) bd.paperPro=pp; } }catch(e){}
  try{ bd.fp=(window.SOP_SYNC&&typeof window.SOP_SYNC.fp==="function")?window.SOP_SYNC.fp(bd):""; }catch(e){ bd.fp=""; }
  return bd;
}
async function applyBundle(data,syncPlugins=true){
  const ls=Array.isArray(data)?data:(data&&data.sheets?data.sheets:[]);
  for(const it of ls) if(it&&it.id&&it.title) await dbPut(sortSheetData(it));
  if(data&&data.__bundle){
    if(syncPlugins&&Array.isArray(data.plugins)){svPlgs(data.plugins);runAllPlgs();}
    if(Array.isArray(data.wetChem)) localStorage.setItem("sop_wet_chem_data",JSON.stringify(data.wetChem));
    if(Array.isArray(data.defects)) localStorage.setItem("sop_dfs",JSON.stringify(data.defects));
    if(Array.isArray(data.chatSessions)) localStorage.setItem("sop_chat_sessions",JSON.stringify(data.chatSessions));
    if(Array.isArray(data.memories)) sopMergeLocalArr("sop_memories",data.memories,"id");
    if(Array.isArray(data.checkins)) sopMergeLocalArr("sop_checkins_v1",data.checkins,"id");
    if(typeof data.aiCfgEnc==="string"&&data.aiCfgEnc){
      try{
        if(!localStorage.getItem("sop_gai_cfg_enc")){
          localStorage.setItem("sop_gai_cfg_enc",data.aiCfgEnc);
          if(typeof refreshAiCfgEncCache==="function") refreshAiCfgEncCache();
          if(typeof restoreAiCfgFromEnc==="function"){try{restoreAiCfgFromEnc(false);}catch(e){}}
        }
      }catch(e){}
    }
    try{
      if(data.readerProgress&&typeof data.readerProgress==="object"){
        const cur=JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}");
        Object.keys(data.readerProgress).forEach(k=>{const a=cur[k],b=data.readerProgress[k];if(!a||(b&&(b.updatedAt||0)>(a.updatedAt||0)))cur[k]=b;});
        localStorage.setItem("sop_reader_progress_v1",JSON.stringify(cur));
      }
      if(Array.isArray(data.readerBookmarks)&&data.readerBookmarks.length){
        const cur=JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]"), seen=new Set(cur.map(x=>x.id));
        data.readerBookmarks.forEach(b=>{if(b&&b.id&&!seen.has(b.id)){cur.push(b);seen.add(b.id);}});
        localStorage.setItem("sop_reader_bookmarks_v1",JSON.stringify(cur));
      }
      if(data.readerCfg&&typeof data.readerCfg==="object"&&!localStorage.getItem("sop_reader_cfg_v1")) localStorage.setItem("sop_reader_cfg_v1",JSON.stringify(data.readerCfg));
    }catch(e){}
    try{ if(data.think&&window.SOP_SYNC&&typeof SOP_SYNC.applyThink==="function") SOP_SYNC.applyThink(data.think); }catch(e){}
    try{ if(data.paperPro&&window.SOP_SYNC&&typeof SOP_SYNC.applyPaper==="function") SOP_SYNC.applyPaper(data.paperPro); }catch(e){}
    if(data.fp){ try{ localStorage.setItem("sop_fp_base",data.fp); localStorage.setItem("sop_fp_local",data.fp); }catch(e){} }
  }
  all=sortSheets(await dbAll());
  if(!all.some(x=>x.id===actId)) actId=all[0]?.id||null;
  rSb(); rWs();
  return ls.length;
}

async function saveSyncBackup(source,label,force){
  try{
    const sheets=await dbAll(), prevList=await bkAll(), prevBk=prevList[0];
    if(!force&&prevBk&&prevBk.source===source&&prevBk.count===sheets.length&&Date.now()-(prevBk.ts||0)<90000) return;
    const bd=mkBundle(sheets,source), id="bak_"+Date.now()+"_"+Math.random().toString(36).slice(2,5);
    await bkPut({id,ts:Date.now(),time:nowStr(),source,label,count:sheets.length,memCount:(bd.memories||[]).length,bundle:bd});
    const allB=await bkAll();
    for(let i=10;i<allB.length;i++) await bkDel(allB[i].id);
    if(!$("clM").classList.contains("hidden")) rBakList();
  }catch(e){}
}
async function rBakList(){
  const el=$("clBakList"); if(!el) return;
  const ls=await bkAll();
  if(!ls.length){el.innerHTML=`<div style="font-size:12px;color:#64748b">暂无本地同步备份</div>`;return;}
  el.innerHTML=ls.map(b=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;border:1px solid #fcd34d;border-radius:6px;padding:6px 9px;font-size:12px">
    <div><span class="time-tag">${esc(b.time)}</span><strong>[${esc(b.source)}]</strong> ${esc(b.label)} <span style="color:#64748b">(${b.count}份工艺单${b.memCount?` / ${b.memCount}条记忆`:""})</span></div>
    <div style="display:flex;gap:5px"><button class="btn pr" style="padding:3px 8px;font-size:11.5px" onclick="rollbackBackup('${esc(b.id)}')">⏪ 回退到此版本</button><button class="btn d" style="padding:3px 7px;font-size:11.5px" onclick="delBackup('${esc(b.id)}')">删</button></div>
  </div>`).join("");
}
async function mkManualBackup(){await saveSyncBackup("manual","手动备份快照",true);toast("✅ 已创建本机快照备份");}
async function delBackup(id){if(!confirm("删除这条备份？"))return;await bkDel(id);rBakList();}
async function rollbackBackup(id){
  const ls=await bkAll(), hit=ls.find(x=>x.id===id);
  if(!hit||!hit.bundle) return alert("找不到该备份内容");
  if(!confirm(`确定回退到【${hit.time} · ${hit.label}】吗？`)) return;
  await saveSyncBackup("rollback","回退前保护备份");
  await dbClearAll();
  const cnt=await applyBundle(hit.bundle,true);
  rBakList();
  toast(`✅ 已回退到 ${hit.time}（恢复 ${cnt} 份工艺单）`);
}

function openCl(){
  const c=getCl(), sb=getSb();
  $("sbUrl").value=sb.url; $("sbKey").value=sb.key; $("sbTbl").value=sb.table; $("sbDoc").value=sb.docId;
  $("sbAu").checked=sb.auto; $("sbPlg").checked=sb.syncPlg;
  $("sbStBadge").textContent=hasSb()?"已配置":"未配置";
  $("clMd").value=c.mode;$("clTk").value=c.token;$("clId").value=c.gistId;$("clUr").value=c.url;$("clKy").value=c.key;$("clAu").checked=c.auto;togCl();
  $("clGistBadge").textContent=hasCl()?"已配置":"备用";
  const st=$("clSt"), okAny=hasSb()||hasCl();
  if(_cloudPendingConflict){
    st.innerHTML=`⚠️ 检测到云端有其他设备的新版本！ <button class="btn d" style="padding:2px 8px;margin-left:6px" onclick="openCloudConflictModal(_cloudPendingConflict.prov,_cloudPendingConflict.cloudData,_cloudPendingConflict.localData)">立即处理冲突</button>`;
    st.className="mb w";
  }else{
    st.textContent=okAny?`已配置：${hasSb()?"Supabase ":""}${hasCl()?"Gist/REST ":""}｜ 最近同步：${localStorage.getItem("cl_ls")||"尚未同步"}`:"请配置 Supabase 或 GitHub Gist 后保存";
    try{
      if(window.SOP_SYNC&&okAny){
        const lf=SOP_SYNC.localFp()||"—", bf=SOP_SYNC.baseFp()||"—", same=lf!=="—"&&lf===bf;
        st.textContent+=` ｜ 指纹 ${String(lf).slice(0,6)} / ${String(bf).slice(0,6)}${same?"（一致）":""}`;
        const pn=getProbeNote(); if(pn) st.textContent+=` ｜ ${pn}`;
      }
    }catch(e){}
    st.className="mb "+(okAny?"ok":"w");
  }
  rBakList();
  $("clM").classList.remove("hidden");
}
function svSb(){
  const cfg={url:sbRestBase($("sbUrl").value),key:$("sbKey").value.trim(),table:$("sbTbl").value.trim()||"kv",docId:$("sbDoc").value.trim()||"default",auto:!!$("sbAu").checked,syncPlg:!!$("sbPlg").checked};
  localStorage.setItem("sbx_cfg_v1",JSON.stringify(cfg));
  $("sbStBadge").textContent=(cfg.url&&cfg.key)?"已配置":"未配置";
  updClBtn(); toast("✅ Supabase 配置已保存");
}
function svCl(){localStorage.setItem("cl_m",$("clMd").value);localStorage.setItem("cl_t",$("clTk").value.trim());localStorage.setItem("cl_g",$("clId").value.trim());localStorage.setItem("cl_u",$("clUr").value.trim());localStorage.setItem("cl_k",$("clKy").value.trim());localStorage.setItem("cl_a",$("clAu").checked?"1":"0");$("clGistBadge").textContent=hasCl()?"已配置":"备用";updClBtn();toast("Gist 配置已保存");}

async function sbTest(){
  svSb(); const c=getSb(); if(!c.url||!c.key) return alert("请先填写 Supabase URL 和 anon key");
  try{
    setClB("☁️ 测试中","a");
    const r=await fetch(`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?select=id&limit=1`,{headers:sbHeaders(c.key)});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    updClBtn(); toast("✅ Supabase 连接成功！");
  }catch(e){setClB(syncErrCls(e),"d");alert(syncErrText("Supabase 连接测试",e));}
}
async function sbPush(si,opt={}){
  if(!si&&$("sbUrl")&&!opt.force) svSb();
  const c=getSb(); if(!c.url||!c.key) return !si&&alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}`;
  try{
    setClB("☁️ 核对版本","a");
    const bd=opt.overrideBundle||mkBundle(await dbAll(),"supabase");
    let bdFp=bd.fp||(window.SOP_SYNC?SOP_SYNC.fp(bd):"");
    let cloudPayload=null;
    const gate=opt.force?null:await cloudProbeGate("supabase");
    if(gate&&gate.hit){
      cloudPayload=gate.data||null;
      const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bdFp!==SOP_SYNC.baseFp():true):true;
      setProbeNote("探测命中·未拉取");
      if(!changed){try{SOP_SYNC.markLocal(bdFp);}catch(e){}setClB("☁️ 已同步·未拉取","pm");if(!si)toast("☁️ 云端无变动，已跳过");updClBtn();return;}
      setClB("☁️ 探测命中·未拉取","pm");
    }else{
      setProbeNote("已拉取");
      try{const gr=await fetch(`${ep}?id=eq.${encodeURIComponent(c.docId)}&select=payload`,{headers:sbHeaders(c.key)});if(gr.ok){const rows=await gr.json();if(rows&&rows[0]&&rows[0].payload)cloudPayload=rows[0].payload;}}catch(_){}
    }
    try{
      if(!opt.force&&cloudPayload&&window.SOP_SYNC){
        const localFp=bd.fp||SOP_SYNC.fp(bd), cloudFp=cloudPayload.fp||SOP_SYNC.fp(cloudPayload);
        if(localFp&&localFp===cloudFp){SOP_SYNC.markLocal(localFp);SOP_SYNC.markBase(cloudFp);setClB("☁️ 已同步","pm");if(!si)toast("☁️ 两边内容一致，已跳过");return;}
      }
    }catch(e){}
    if(!opt.force&&cloudPayload&&isCloudConflict("supabase",cloudPayload)){
      _cloudPendingConflict={prov:"supabase",cloudData:cloudPayload,localData:bd}; setClB("☁️ 云端有新版","d");
      if(si){try{await autoMergeCloud("supabase",cloudPayload);}catch(e){toast("⚠️ "+syncErrText("自动合并",e).replace(/\s+/g," "),1);}}
      else openCloudConflictModal("supabase",cloudPayload,bd);
      return;
    }
    try{ if(cloudPayload&&cloudPayload.think&&window.SOP_SYNC&&typeof SOP_SYNC.mergeThink==="function"){ bd.think=SOP_SYNC.mergeThink(bd.think,cloudPayload.think); if(SOP_SYNC.mergePaper)bd.paperPro=SOP_SYNC.mergePaper(bd.paperPro,cloudPayload.paperPro); bd.fp=SOP_SYNC.fp(bd); bdFp=bd.fp; } }catch(e){}
    setClB("☁️ 上传中","a");
    if(!si) await saveSyncBackup("supabase","上传前本机备份");
    if(cloudPayload){
      try{await fetch(`${ep}?on_conflict=id`,{method:"POST",headers:sbHeaders(c.key,{"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:c.docId+"__prev",payload:cloudPayload,updated_at:new Date().toISOString()})});}catch(_){}
    }
    const r=await fetch(`${ep}?on_conflict=id`,{method:"POST",headers:sbHeaders(c.key,{"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:c.docId,payload:bd,updated_at:new Date().toISOString()})});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    _cloudPendingConflict=null;
    setCloudBase("supabase",bd);
    localStorage.setItem("cl_ls","SB上传 "+new Date().toLocaleTimeString()); try{localStorage.removeItem("sop_think_dirty");}catch(e){}
    setClB(gate&&gate.hit?"☁️ 探测命中·未拉取":"☁️ 已同步","pm"); toast(`☁️ Supabase 上传成功 (${bd.sheets.length}份)`);
    try{ SOP_SYNC.markLocal(bdFp); SOP_SYNC.settleVer("supabase"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("Supabase 上传",e));else toast(syncErrText("Supabase 自动上传",e).replace(/\s+/g," "),1);}
}
async function sbPull(si){
  if(!si&&$("sbUrl")) svSb();
  const c=getSb(); if(!c.url||!c.key) return !si&&alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?id=eq.${encodeURIComponent(c.docId)}&select=payload,updated_at`;
  try{
    setClB("☁️ 拉取中","a");
    const gate=await cloudProbeGate("supabase");
    if(gate&&gate.hit&&!gate.data){
      const bd=mkBundle(await dbAll(),"supabase"), changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bd.fp!==SOP_SYNC.baseFp():false):false;
      setProbeNote("探测命中·未拉取"); setClB("☁️ 探测命中·未拉取","pm");
      if(changed){if(!si)toast("☁️ 云端无变动，本机有未上传改动，请点「上传」");else setClB("☁️ 本机待上传","a");}
      else{try{SOP_SYNC.markLocal(bd.fp);}catch(e){}if(!si)toast("☁️ 云端无变动，已跳过拉取");}
      updClBtn(); return;
    }
    setProbeNote("已拉取");
    const r=await fetch(ep,{headers:sbHeaders(c.key)});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    const rows=await r.json();
    if(!rows||!rows.length||!rows[0].payload){if(!si)alert("Supabase 云端暂无该文档 ID 的数据");updClBtn();return;}
    const cnt=await applyBundle(rows[0].payload,c.syncPlg);
    _cloudPendingConflict=null; setCloudBase("supabase",rows[0].payload);
    localStorage.setItem("cl_ls","SB拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm"); toast(`☁️ Supabase 拉取成功 (${cnt}份)`);
    try{ if(window.SOP_SYNC){ SOP_SYNC.markLocal(rows[0].payload.fp||SOP_SYNC.fp(rows[0].payload)); SOP_SYNC.markBase(rows[0].payload.fp||SOP_SYNC.fp(rows[0].payload)); SOP_SYNC.settleVer("supabase"); } }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("Supabase 拉取",e));else toast(syncErrText("Supabase 自动拉取",e).replace(/\s+/g," "),1);}
}
async function sbRestorePrev(){
  const c=getSb(); if(!c.url||!c.key) return alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?id=eq.${encodeURIComponent(c.docId+"__prev")}&select=payload,updated_at`;
  try{
    const r=await fetch(ep,{headers:sbHeaders(c.key)}); if(!r.ok) throw new Error(`HTTP ${r.status}`);
    const rows=await r.json(); if(!rows||!rows.length||!rows[0].payload) return alert("云端暂无上一版本快照");
    if(!confirm("确定从 Supabase 云端【上一版本】恢复吗？")) return;
    await saveSyncBackup("supabase","云端回退前本机保护备份");
    await dbClearAll();
    const cnt=await applyBundle(rows[0].payload,c.syncPlg);
    _cloudPendingConflict=null; setCloudBase("supabase",rows[0].payload);
    toast(`✅ 已从云端上一版本恢复 (${cnt}份)`);
  }catch(e){alert(syncErrText("从云端上一版本恢复",e));}
}

async function mkGist(){const tk=$("clTk").value.trim();if(!tk)return alert("请填 GitHub Token！");try{setClB("☁️ 建库中","a");const bd=mkBundle(await dbAll(),"gist"),r=await fetch("https://api.github.com/gists",{method:"POST",headers:{"Authorization":"Bearer "+tk,"Content-Type":"application/json"},body:JSON.stringify({description:"造纸工艺云台账库",public:false,files:{"paper_mill_sop_db.json":{content:JSON.stringify(bd)}}})});if(!r.ok)throw new Error("HTTP "+r.status);const res=await r.json();$("clId").value=res.id;$("clAu").checked=true;svCl();setCloudBase("gist",bd);localStorage.setItem("cl_ls","建库 "+new Date().toLocaleTimeString());setClB("☁️ 已同步","pm");alert("建库成功！Gist ID：\n"+res.id);}catch(e){setClB("☁️ 失败","d");alert("失败："+e.message);}}
async function pushCl(si,opt={}){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置 Gist/REST！");
  try{
    setClB("☁️ 核对版本","a");
    const bd=opt.overrideBundle||mkBundle(await dbAll(),c.mode);
    let bdFp=bd.fp||(window.SOP_SYNC?SOP_SYNC.fp(bd):"");
    if(c.mode==="gist"){
      let oldContent=null, oldData=null;
      const gate=opt.force?null:await cloudProbeGate("gist");
      if(gate&&gate.hit){
        setProbeNote("探测命中·未拉取"); oldData=gate.data||null;
        if(!gate.data){
          const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bdFp!==SOP_SYNC.baseFp():true):true;
          if(!changed){try{SOP_SYNC.markLocal(bdFp);}catch(e){}setClB("☁️ 已同步·未拉取","pm");if(!si)toast("☁️ 云端无变动，已跳过");updClBtn();return;}
          setClB("☁️ 探测命中·未拉取","pm");
        }
      }else{
        setProbeNote("已拉取");
        try{
          const gr=await fetch("https://api.github.com/gists/"+c.gistId+"?t="+Date.now(),{headers:{"Authorization":"Bearer "+c.token}});
          if(gr.ok){const gg=await gr.json(),oldF=gg.files["paper_mill_sop_db.json"]||Object.values(gg.files)[0];if(oldF){oldContent=oldF.content;if(oldF.truncated&&oldF.raw_url){const rr=await fetch(oldF.raw_url);oldContent=await rr.text();}if(oldContent)oldData=JSON.parse(oldContent);}}
        }catch(_){}
      }
      try{
        if(!opt.force&&oldData&&window.SOP_SYNC&&bd){
          const localFp=bd.fp||SOP_SYNC.fp(bd), cloudFp=oldData.fp||SOP_SYNC.fp(oldData);
          if(localFp&&localFp===cloudFp){SOP_SYNC.markLocal(localFp);SOP_SYNC.markBase(cloudFp);setClB("☁️ 已同步","pm");if(!si)toast("☁️ 两边内容一致，已跳过");return;}
        }
      }catch(e){}
      if(!opt.force&&oldData&&isCloudConflict("gist",oldData)){
        _cloudPendingConflict={prov:"gist",cloudData:oldData,localData:bd}; setClB("☁️ 云端有新版","d");
        if(si){try{await autoMergeCloud("gist",oldData);}catch(e){toast("⚠️ "+syncErrText("自动合并",e).replace(/\s+/g," "),1);}}
        else openCloudConflictModal("gist",oldData,bd);
        return;
      }
      try{ if(oldData&&oldData.think&&window.SOP_SYNC&&typeof SOP_SYNC.mergeThink==="function"){ bd.think=SOP_SYNC.mergeThink(bd.think,oldData.think); if(SOP_SYNC.mergePaper)bd.paperPro=SOP_SYNC.mergePaper(bd.paperPro,oldData.paperPro); bd.fp=SOP_SYNC.fp(bd); bdFp=bd.fp; } }catch(e){}
      setClB("☁️ 上传中","a");
      if(!si) await saveSyncBackup(c.mode,"上传前本机备份");
      const files={"paper_mill_sop_db.json":{content:JSON.stringify(bd)}};
      if(oldContent&&oldContent.length<500000) files["paper_mill_sop_db_bak.json"]={content:oldContent};
      const r=await fetch("https://api.github.com/gists/"+c.gistId,{method:"PATCH",headers:{"Authorization":"Bearer "+c.token,"Content-Type":"application/json"},body:JSON.stringify({files})});
      if(!r.ok)throw new Error("HTTP "+r.status);
      setCloudBase("gist",bd);
    }else{
      setClB("☁️ 上传中","a");
      if(!si) await saveSyncBackup(c.mode,"上传前本机备份");
      const hd={"Content-Type":"application/json"};if(c.key)hd["Authorization"]="Bearer "+c.key;
      try{ const gr=await fetch(c.url,{headers:hd}); if(gr.ok){ const oldData=await gr.json(); if(oldData&&oldData.think&&window.SOP_SYNC&&typeof SOP_SYNC.mergeThink==="function"){ bd.think=SOP_SYNC.mergeThink(bd.think,oldData.think); if(SOP_SYNC.mergePaper)bd.paperPro=SOP_SYNC.mergePaper(bd.paperPro,oldData.paperPro); bd.fp=SOP_SYNC.fp(bd); bdFp=bd.fp; } } }catch(_){}
      const r=await fetch(c.url,{method:"PUT",headers:hd,body:JSON.stringify(bd)});
      if(!r.ok)throw new Error("HTTP "+r.status);
      setCloudBase("gist",bd);
    }
    _cloudPendingConflict=null;
    localStorage.setItem("cl_ls","Gist上传 "+new Date().toLocaleTimeString()); try{localStorage.removeItem("sop_think_dirty");}catch(e){}
    setClB("☁️ 已同步","pm"); toast("☁️ Gist 已同步上传("+bd.sheets.length+"份)");
    try{ SOP_SYNC.markLocal(bdFp); SOP_SYNC.settleVer(c.mode==="gist"?"gist":"rest"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("云端上传",e));else toast(syncErrText("云端自动上传",e).replace(/\s+/g," "),1);}
}
async function pullCl(si){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置 Gist/REST！");
  try{
    setClB("☁️ 拉取中","a");let data=null;
    const gate=await cloudProbeGate(c.mode==="gist"?"gist":"rest");
    if(gate&&gate.hit&&!gate.data){
      const localBd=mkBundle(await dbAll(),"gist"), changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?localBd.fp!==SOP_SYNC.baseFp():false):false;
      setProbeNote("探测命中·未拉取"); setClB("☁️ 探测命中·未拉取","pm");
      if(changed){if(!si)toast("☁️ 云端无变动，本机有未上传改动，请点「上传」");}
      else{try{SOP_SYNC.markLocal(bd.fp);}catch(e){}if(!si)toast("☁️ 云端无变动，已跳过拉取");}
      updClBtn(); return;
    }
    setProbeNote("已拉取");
    if(c.mode==="gist"){
      const r=await fetch("https://api.github.com/gists/"+c.gistId+"?t="+Date.now(),{headers:{"Authorization":"Bearer "+c.token}});
      if(!r.ok)throw new Error("HTTP "+r.status);
      const g=await r.json(),f=g.files["paper_mill_sop_db.json"]||Object.values(g.files)[0];
      if(!f)throw new Error("云端无文件");
      let raw=f.content;if(f.truncated&&f.raw_url){const rr=await fetch(f.raw_url);raw=await rr.text();}
      data=JSON.parse(raw);
    }else{
      const hd={};if(c.key)hd["Authorization"]="Bearer "+c.key;
      const r=await fetch(c.url,{headers:hd});if(!r.ok)throw new Error("HTTP "+r.status);data=await r.json();
    }
    try{
      if(window.SOP_SYNC){
        const cloudFp=data.fp||SOP_SYNC.fp(data), localBd=mkBundle(await dbAll(),"gist");
        if(cloudFp&&localBd.fp===cloudFp){SOP_SYNC.markLocal(cloudFp);SOP_SYNC.markBase(cloudFp);setClB("☁️ 已同步","pm");if(!si)toast("☁️ 两边内容一致，已跳过拉取");return;}
      }
    }catch(e){}
    const cnt=await applyBundle(data,true);
    _cloudPendingConflict=null; setCloudBase("gist",data);
    localStorage.setItem("cl_ls","Gist拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm"); toast("☁️ Gist 已同步云端("+cnt+"份)");
    try{ SOP_SYNC.markLocal(data.fp||SOP_SYNC.fp(data)); SOP_SYNC.markBase(data.fp||SOP_SYNC.fp(data)); SOP_SYNC.settleVer(c.mode==="gist"?"gist":"rest"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("云端拉取",e));else toast(syncErrText("云端自动拉取",e).replace(/\s+/g," "),1);}
}
function autoP(){
  const doSb=hasSb()&&getSb().auto, doCl=hasCl()&&getCl().auto;
  if(!doSb&&!doCl) return;
  if(_cloudPendingConflict){setClB("☁️ 云端有新版","d");return;}
  clearTimeout(clT);
  clT=setTimeout(async()=>{if(doSb)await sbPush(1);if(doCl)await pushCl(1);},1200);
}