// --- START OF FILE reader.js ---
/* reader.js - V17.37 经典精读核心逻辑（省流80% Token / 离线听书 / 章内搜词 / 注释弹窗 / 记忆本互通 / 统一AI调度） */
const $=id=>document.getElementById(id);
const esc=s=>s==null?"":String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function toast(m){const t=$("toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.add("hidden"),2600);}
function cls(id){$(id).classList.add("hidden");syncScrollLock();syncBackGuard();}

const LS_CFG="sop_reader_cfg_v1", LS_PROG="sop_reader_progress_v1", LS_BM="sop_reader_bookmarks_v1", LS_AI="sop_reader_ai_v1", LS_VISITED="sop_reader_visited_v1", MEM_KEY="sop_memories";
const BOOKS={
  zizhitongjian:{id:"zizhitongjian",title:"资治通鉴（文白对照）",short:"资治通鉴",repo:"zizhitongjian",upOwner:"JY0284",branch:"main",upBranch:"main",type:"summary",dir:"chapters",localBase:"./books/zizhitongjian/"},
  daodejing:{id:"daodejing",title:"道德经（译注全本）",short:"道德经",repo:"laozi",upOwner:"tt24h",branch:"main",upBranch:"main",type:"single_ddj",file:"index.md",fallbackFile:"纯原文.md",localBase:"./books/daodejing/"},
  maoxuan:{id:"maoxuan",title:"毛泽东选集（1-5卷）",short:"毛泽东选集",repo:"MaoZeDongAnthology",upOwner:"weiyinfu",branch:"master",upBranch:"master",type:"maoxuan",dir:"src",localBase:"./books/maoxuan/"},
  maoxuan7:{id:"maoxuan7",title:"毛泽东选集（静火版1-7卷）",short:"毛选七卷",repo:"Selected-Works-of-Mao-Zedong-JingHuo-version",upOwner:"lindaye6",branch:"main",upBranch:"main",type:"maoxuan7",localBase:"./books/maoxuan7/"}
};
const BOOK_SITES={
  zizhitongjian:[
    {name:"🗺️ 人物与时间轴探索",ownPath:"zizhitongjian/explore/",url:"https://jy0284.github.io/zizhitongjian/explore/",tip:"前五卷 React+D3 人物关系图、时间轴与历史地图"},
    {name:"📖 mdBook 文白阅读站",ownPath:"zizhitongjian/",url:"https://jy0284.github.io/zizhitongjian/",tip:"mdBook 在线电子书样式"}
  ],
  daodejing:[
    {name:"🌿 静雅老子(引文问道)",ownPath:"laozi-app/",url:"https://ohhhqz-star.github.io/laozi/",tip:"纯静态水墨风格，81章检索+引经据典对话(Fork命名为laozi-app开Pages即可自有)"},
    {name:"📚 多版本+概念图谱",ownPath:"",url:"https://daodejing.vercel.app",tip:"王弼/帛书/楚简三版本并列+概念图谱"},
    {name:"🎨 573张漫画读本",ownPath:"",url:"https://daodejing.qiaomu.ai",tip:"573张漫画卡片"},
    {name:"📜 校勘古籍原文",ownPath:"laozi/",url:"https://tt24h.github.io/laozi/",tip:"tt24h 单页译注样式"}
  ],
  maoxuan:[
    {name:"🧠 方法论+102职场生活案例",ownPath:"mao-knowledge/",localFile:"./mao_method.html",url:"https://btcgallon.github.io/mao-knowledge/",tip:"51张方法论卡+102职场生活案例"},
    {name:"🖼️ 图文图解+语音版",ownPath:"MaoXuan-Annotated/",url:"https://king-jingxiang.github.io/MaoXuan-Annotated/",tip:"每篇配知识图解大图+语音朗读"},
    {name:"📖 mdBook 原版电子书",ownPath:"MaoZeDongAnthology/",url:"https://weiyinfu.github.io/MaoZeDongAnthology/",tip:"mdBook 原版电子书样式"}
  ],
  maoxuan7:[
    {name:"📚 静火版七卷原仓库",ownPath:"",url:"https://github.com/lindaye6/Selected-Works-of-Mao-Zedong-JingHuo-version",tip:"毛泽东选集静火版1-7卷数据源（GitHub）"}
  ]
};
let cfg=loadCfg(), curBookId=cfg.lastBook||"zizhitongjian", curChapters=[], curChapIdx=0, curChapText="";
let selParaIdxs=new Set(), selCustomText="", activeQuoteText="", activeQuoteMode="chap", aiAbortCtl=null, scrollTimer=null, quoteExpanded=false;
let curFootnotes={}, curFnKeys=[], curFnKey="", toolsOpen=false, findCursor=-1, findLastQ="";

function loadCfg(){try{return Object.assign({owner:"gunian1011",mode:"github",fs:17,theme:"warm",readStyle:"card",ttsRate:1,lastBook:"zizhitongjian"},JSON.parse(localStorage.getItem(LS_CFG)||"{}"));}catch(e){return {owner:"gunian1011",mode:"github",fs:17,theme:"warm",readStyle:"card",ttsRate:1,lastBook:"zizhitongjian"};}}
function saveCfg(){try{localStorage.setItem(LS_CFG,JSON.stringify(cfg));}catch(e){}}
function getProg(){try{return JSON.parse(localStorage.getItem(LS_PROG)||"{}");}catch(e){return {};}}
function setProg(p){try{localStorage.setItem(LS_PROG,JSON.stringify(p));}catch(e){}}
function getBms(){try{return JSON.parse(localStorage.getItem(LS_BM)||"[]");}catch(e){return [];}}
function setBms(l){try{localStorage.setItem(LS_BM,JSON.stringify(l));}catch(e){}}
function getVisited(){try{return JSON.parse(localStorage.getItem(LS_VISITED)||"{}");}catch(e){return {};}}
function markVisited(bookId,chapId){try{const v=getVisited();v[bookId+"|"+chapId]=1;localStorage.setItem(LS_VISITED,JSON.stringify(v));}catch(e){}}

function goBackToMain(){ stopTTS(); location.href="index.html"; }
let _hideBlockUntil=0;
function blockBarHide(ms){_hideBlockUntil=Date.now()+(ms||700);}
function togToolsBar(){
  toolsOpen=!toolsOpen;
  $("toolsBar").classList.toggle("hidden",!toolsOpen);
  if(toolsOpen){
    blockBarHide(800);
    document.documentElement.classList.add("rd-nofx");
    document.body.classList.remove("bar-hide", "bar-idle");
    showBar();
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ document.documentElement.classList.remove("rd-nofx"); });
    });
  }
  syncTopMetrics(true);
}

/* ============ 滚动锁 & 手机返回键守卫 ============ */
let _rdLocked=false, _rdLockY=0, _ignPop=0;
function _lay(id){const e=document.getElementById(id);return !!e&&!e.classList.contains("hidden");}
function hasOpenLayer(){
  return !$("rdMemModal").classList.contains("hidden")||!$("fnModal").classList.contains("hidden")||!$("rdAiCfgM").classList.contains("hidden")||!$("origSiteModal").classList.contains("hidden")||!$("bmModal").classList.contains("hidden")||!$("setModal").classList.contains("hidden")||!$("aiDrawer").classList.contains("hidden")||$("tocDrawer").classList.contains("open")||_lay("rdSetPanel")||_lay("aiCenterM");
}
function syncScrollLock(){
  const need=hasOpenLayer(), html=document.documentElement;
  if(need&&!_rdLocked){
    _rdLockY=isMobile()?(window.pageYOffset||html.scrollTop||0):0;
    html.style.setProperty("--rd-lock-y",_rdLockY+"px"); html.classList.add("rd-lock"); _rdLocked=true;
  }else if(!need&&_rdLocked){
    html.classList.remove("rd-lock"); html.style.removeProperty("--rd-lock-y"); _rdLocked=false;
    if(isMobile())window.scrollTo(0,_rdLockY);
  }
}
function syncBackGuard(){
  try{
    const open=hasOpenLayer(), hasGuard=!!(history.state&&history.state.rdGuard);
    if(open&&!hasGuard) history.pushState({rdGuard:1},"");
    else if(!open&&hasGuard){ _ignPop++; setTimeout(()=>{if(_ignPop>0)_ignPop--;},600); history.back(); }
  }catch(e){}
}
window.addEventListener("popstate",()=>{
  if(_ignPop>0){_ignPop--;return;}
  if(_lay("aiCenterM")&&window.AIRouter){ AIRouter.closeCenter(); syncScrollLock(); return; }
  if(!$("rdMemModal").classList.contains("hidden")){ cls("rdMemModal"); return; }
  if(!$("fnModal").classList.contains("hidden")){ cls("fnModal"); return; }
  if(!$("rdAiCfgM").classList.contains("hidden")){ cls("rdAiCfgM"); return; }
  if(!$("origSiteModal").classList.contains("hidden")){ closeOrigModal(); return; }
  if(!$("bmModal").classList.contains("hidden")){ cls("bmModal"); return; }
  if(!$("setModal").classList.contains("hidden")){ cls("setModal"); return; }
  if(_lay("rdSetPanel")){ closeSettings(); return; }
  if(!$("aiDrawer").classList.contains("hidden")){ togAiDrawer(false); return; }
  if($("tocDrawer").classList.contains("open")){ togToc(false); return; }
});

/* ============ 手机端整页滚动 ============ */
function isMobile(){return window.innerWidth<=960;}
function getScrollTop(){return isMobile()?(window.pageYOffset||document.documentElement.scrollTop||0):($("readerScroll").scrollTop||0);}
function getScrollMax(){if(isMobile())return Math.max(1,document.documentElement.scrollHeight-window.innerHeight);const sc=$("readerScroll");return Math.max(1,sc.scrollHeight-sc.clientHeight);}
function setScrollTop(y){if(isMobile())window.scrollTo(0,y);else $("readerScroll").scrollTop=y;}
function syncTopMetrics(skipCompensate){
  try{
    const root=document.documentElement, tb=document.getElementById("topbar"), tls=document.getElementById("toolsBar");
    if(!isMobile()){root.style.removeProperty("--topbar-h");root.style.removeProperty("--rd-top-pad");return;}
    const h=Math.round(tb?tb.getBoundingClientRect().height:0)||44;
    const toolsOn=!!tls&&!tls.classList.contains("hidden");
    const pad=h+(toolsOn?Math.round(tls.getBoundingClientRect().height):0);
    const prev=parseFloat(root.style.getPropertyValue("--rd-top-pad"))||0;
    root.style.setProperty("--topbar-h",h+"px");
    root.style.setProperty("--rd-top-pad",pad+"px");
    if(!skipCompensate&&prev&&Math.abs(pad-prev)>1){
      const y=window.pageYOffset||root.scrollTop||0;
      if(y>10)window.scrollTo(0,Math.max(0,y+(pad-prev)));
    }
  }catch(e){}
}
(function(){
  const bind=()=>{
    syncTopMetrics();
    try{rdClearResidue();}catch(e){}
    if(window.ResizeObserver){
      try{
        const ro=new ResizeObserver(()=>syncTopMetrics());
        const tb=document.getElementById("topbar"), tls=document.getElementById("toolsBar");
        if(tb)ro.observe(tb);
        if(tls)ro.observe(tls);
        window.__rdTopRO=ro;
      }catch(e){}
    }
    setTimeout(syncTopMetrics,180);
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();
  window.addEventListener("resize",()=>syncTopMetrics(),{passive:true});
  window.addEventListener("orientationchange",()=>setTimeout(syncTopMetrics,200),{passive:true});
})();
let lastY=0, idleBarTimer=null;
function showBar(){document.body.classList.remove("bar-hide");syncTopMetrics();}
function onReadScroll(){
  clearTimeout(scrollTimer); scrollTimer=setTimeout(saveProgressNow,350);
  if(!isMobile()||_rdLocked||document.body.classList.contains("drawer-open")) return;
  if(Date.now()<_hideBlockUntil){ lastY=getScrollTop(); return; }
  clearTimeout(idleBarTimer);
  const y=getScrollTop();
  if(y>60&&y>lastY+6){
    document.body.classList.add("bar-hide");
    idleBarTimer=setTimeout(showBar,900);
  }else if(y<lastY-4||y<40){showBar();}
  lastY=y;
}
window.addEventListener("scroll",()=>{if(isMobile())onReadScroll();},{passive:true});
$("readerScroll").addEventListener("scroll",()=>{if(!isMobile())onReadScroll();},{passive:true});

/* ============ 记忆本（与台账 sop_memories 实时互通） ============ */
const RD_MEM_READ_CATS=["全部","资治通鉴","道德经","毛泽东选集","造纸映射","生活感悟","能力提升","其他"];
const RD_MEM_PAPER_CATS=["全部","通用经验","制浆要点","抄纸参数","湿部化工","纸病笔记","AI顾问笔记","文章摘录","其他"];
let rdMemScope="reading", rdMemCat="全部";
function readAllMems(){try{return JSON.parse(localStorage.getItem(MEM_KEY)||"[]");}catch(e){return [];}}
function saveAllMems(l){localStorage.setItem(MEM_KEY,JSON.stringify(l));}
function fmtMemBody(txt){return String(txt||"").replace(/\r/g,"").split("\n").map(l=>{const t=l.trim();if(!t)return "";return /^【.+】/.test(t)?`<div class="mem-h">${esc(t)}</div>`:`<div style="margin:2px 0">${esc(t)}</div>`;}).join("");}
function openRdMem(scope){rdMemScope=scope==="paper"?"paper":"reading";rdMemCat="全部";rRdMem();$("rdMemModal").classList.remove("hidden");syncScrollLock();syncBackGuard();}
function swRdMemScope(sc){rdMemScope=sc==="paper"?"paper":"reading";rdMemCat="全部";rRdMem();}
function setRdMemCat(c){rdMemCat=c;rRdMem();}
function rRdMem(){
  const allM=readAllMems(), readList=allM.filter(x=>x&&x.scope==="reading"), paperList=allM.filter(x=>!x||x.scope!=="reading");
  $("rmTabRead").className="btn "+(rdMemScope==="reading"?"pu":""); $("rmTabRead").textContent=`📖 阅读记忆 (${readList.length})`;
  $("rmTabPaper").className="btn "+(rdMemScope==="paper"?"p":""); $("rmTabPaper").textContent=`🏭 造纸记忆 (${paperList.length})`;
  const cats=rdMemScope==="reading"?RD_MEM_READ_CATS:RD_MEM_PAPER_CATS; if(!cats.includes(rdMemCat))rdMemCat="全部";
  $("rmNewCat").innerHTML=cats.filter(c=>c!=="全部").map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  $("rmCatPills").innerHTML=cats.map(c=>`<span class="dfp ${c===rdMemCat?"on":""}" onclick="setRdMemCat('${esc(c)}')">${esc(c)}</span>`).join("");
  const q=($("rmSearch").value||"").trim().toLowerCase();
  const pool=(rdMemScope==="reading"?readList:paperList).filter(m=>(rdMemCat==="全部"||(m.cat||m.category||"其他")===rdMemCat)&&(!q||JSON.stringify(m).toLowerCase().includes(q)));
  pool.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||(b.updatedAt||0)-(a.updatedAt||0));
  $("rmList").innerHTML=pool.length?pool.map(m=>{
    const ops=[];
    if(m.scope==="reading") ops.push({cls:"", label:"🏭 存记忆到造纸", onclick:`copyRdMemToPaper('${esc(m.id)}')`});
    ops.push({cls:"", label:m.pin?"取消置顶":"📌 置顶", onclick:`togRdMemPin('${esc(m.id)}')`});
    ops.push({cls:"a", label:"✏️ 编辑", onclick:`SOP_MEMCARD.edit('${esc(m.id)}','${MEM_KEY}',rRdMem)`});
    ops.push({cls:"d", label:"🗑 删除", onclick:`delRdMem('${esc(m.id)}')`});
    const extra=(m.scope==="reading"&&(m.book||m.chapter))?`<span class="mem-tag" style="background:rgba(2,132,199,.14);color:#0369a1">📖 ${esc(m.book||"")}${m.chapter?" · "+esc(m.chapter):""}</span>`:"";
    if(window.SOP_MEMCARD) return SOP_MEMCARD.html(m, ops, extra);
    return `<div class="mem-card"><div class="mem-hd"><div><strong>${esc(m.title||"未命名")}</strong></div></div><div class="mem-body">${fmtMemBody(m.content||"")}</div></div>`;
  }).join(""):`<div style="padding:24px;text-align:center;color:var(--mu);font-size:13px">暂无记忆记录</div>`;
  try{ if(window.SOP_CHECKIN && $("rmCheckin")) SOP_CHECKIN.render($("rmCheckin"), rRdMem); }catch(e){}
}
function svRdMem(){
  const t=$("rmNewTit").value.trim(), b=$("rmNewBody").value.trim(), c=$("rmNewCat").value; if(!t||!b)return alert("请填写标题和内容");
  const d=new Date(), dt=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`, l=readAllMems();
  l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:rdMemScope,book:rdMemScope==="reading"?BOOKS[curBookId].short:"",chapter:rdMemScope==="reading"?(curChapters[curChapIdx]?.title||""):"",title:t,cat:c,date:dt,pin:false,content:b,updatedAt:Date.now()});
  saveAllMems(l); $("rmNewTit").value=""; $("rmNewBody").value=""; $("rmAddBox").classList.add("hidden"); rRdMem(); toast("✅ 已保存（与台账实时同步）");
}
function togRdMemPin(id){saveAllMems(readAllMems().map(m=>m.id===id?{...m,pin:!m.pin}:m));rRdMem();}
function delRdMem(id){if(!confirm("确定删除这条记忆吗？"))return;saveAllMems(readAllMems().filter(m=>m.id!==id));rRdMem();}
function copyRdMemToPaper(id){
  const hit=readAllMems().find(m=>m.id===id); if(!hit)return;
  const d=new Date(), dt=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`, l=readAllMems();
  l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:"paper",title:"【借镜】"+hit.title,cat:"通用经验",date:dt,pin:false,content:hit.content,updatedAt:Date.now()});
  saveAllMems(l); toast("✅ 已复制一份到「🏭 造纸记忆」");
}

/* ============ 离线章节缓存 & 多源抓取 ============ */
let rdb=null;
function initRDB(){return new Promise((res,rej)=>{if(rdb)return res(rdb);const q=indexedDB.open("PaperMillReader_DB",1);q.onupgradeneeded=e=>{const d=e.target.result;if(!d.objectStoreNames.contains("cache"))d.createObjectStore("cache",{keyPath:"key"});if(!d.objectStoreNames.contains("localBooks"))d.createObjectStore("localBooks",{keyPath:"id"});};q.onsuccess=e=>{rdb=e.target.result;res(rdb);};q.onerror=e=>rej(e.target.error);});}
async function cacheGet(key){await initRDB();return new Promise(res=>{const r=rdb.transaction("cache","readonly").objectStore("cache").get(key);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null);});}
async function cachePut(key,val){await initRDB();return new Promise(res=>{const r=rdb.transaction("cache","readwrite").objectStore("cache").put({key,val,ts:Date.now()});r.onsuccess=()=>res();r.onerror=()=>res();});}
async function clearBookCache(){await initRDB();await new Promise(res=>{const r=rdb.transaction("cache","readwrite").objectStore("cache").clear();r.onsuccess=()=>res();});toast("已清空章节离线缓存");}

function encPath(p){return String(p||"").split("/").filter(Boolean).map(s=>{try{return encodeURIComponent(decodeURIComponent(s));}catch(e){return encodeURIComponent(s);}}).join("/");}
function candidateUrls(book,relPath){
  const p=encPath(relPath), cdn=[], raw=[], pairs=[], co=(cfg.owner||"").trim();
  if(cfg.mode==="local") cdn.push(book.localBase+p);
  if(co&&co!==book.upOwner) pairs.push({o:co,b:book.branch});
  pairs.push({o:book.upOwner,b:book.upBranch},{o:book.upOwner,b:book.upBranch==="main"?"master":"main"});
  const seen=new Set();
  pairs.forEach(({o,b})=>{
    const u1=`https://cdn.jsdelivr.net/gh/${o}/${book.repo}@${b}/${p}`, u2=`https://raw.githubusercontent.com/${o}/${book.repo}/${b}/${p}`;
    if(!seen.has(u1)){seen.add(u1);cdn.push(u1);} if(!seen.has(u2)){seen.add(u2);raw.push(u2);}
  });
  return [...cdn,...raw];
}
async function fetchTextSmart(book,relPath,cacheKey){
  if(cacheKey){const hit=await cacheGet(cacheKey);if(hit&&hit.val)return {text:hit.val,cached:true};}
  let lastErr="无法连接书源";
  for(const u of candidateUrls(book,relPath)){
    try{
      const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),9000);
      const r=await fetch(u,{signal:ctl.signal}); clearTimeout(tm);
      if(r.ok){const txt=await r.text();if(txt&&txt.trim().length>10){if(cacheKey)await cachePut(cacheKey,txt);return {text:txt,cached:false};}}
      lastErr=`HTTP ${r.status}`;
    }catch(e){lastErr=e.name==="AbortError"?"请求超时":(e.message||"网络受阻");}
  }
  throw new Error(lastErr);
}
async function fetchDirViaGitHubApi(book,dir){
  const owners=[], co=(cfg.owner||"").trim(); if(co&&co!==book.upOwner)owners.push(co); owners.push(book.upOwner);
  for(const o of owners){
    try{
      const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),9000);
      const r=await fetch(`https://api.github.com/repos/${o}/${book.repo}/contents/${dir}`,{signal:ctl.signal}); clearTimeout(tm);
      if(!r.ok)continue;
      const arr=await r.json();
      if(Array.isArray(arr)&&arr.length){
        const files=arr.filter(x=>x&&x.type==="file"&&/\.md$/i.test(x.name)&&!/目录|README|SUMMARY/i.test(x.name)).sort((a,b)=>a.name.localeCompare(b.name,"zh-CN"));
        return files.map(x=>({id:x.path,title:x.name.replace(/\.md$/i,"").replace(/^\d+[_-]/,""),path:x.path}));
      }
    }catch(e){}
  }
  return [];
}

async function fetchTreeViaGitHubApi(book){
  const owners=[], co=(cfg.owner||"").trim(); if(co&&co!==book.upOwner)owners.push(co); owners.push(book.upOwner);
  const branches=[book.upBranch,book.upBranch==="main"?"master":"main"];
  for(const o of owners)for(const b of branches){
    try{
      const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),12000);
      const r=await fetch(`https://api.github.com/repos/${o}/${book.repo}/git/trees/${b}?recursive=1`,{signal:ctl.signal}); clearTimeout(tm);
      if(!r.ok)continue;
      const d=await r.json();
      if(!d||!Array.isArray(d.tree))continue;
      const files=d.tree.filter(x=>x&&x.type==="blob"&&/\.md$/i.test(x.path)&&!/^(README|目录|SUMMARY)\.md$/i.test(x.path.split("/").pop()))
        .sort((a,b2)=>a.path.localeCompare(b2.path,"zh-CN",{numeric:true}));
      if(files.length)return files.map(x=>{
        const seg=x.path.split("/"), vol=seg[0].replace(/^\d+[-_]/,""), name=seg[seg.length-1].replace(/\.md$/i,"").replace(/^\d+[-_]/,"");
        return {id:x.path,title:name,sub:vol,path:x.path};
      });
    }catch(e){}
  }
  return [];
}
function parseZztjSummary(md){const out=[],re=/\[([^\]]+)\]\(([^\n<>]*?\.md)\)/g;let m;while((m=re.exec(md))!==null){const title=m[1].trim(),path=m[2].replace(/^\.\//,"").trim();if(path.includes("chapters/")||/第.*卷/.test(title))out.push({id:path,title,path});}return out;}
function parseMaoToc(md){const out=[];let vol="";md.split(/\r?\n/).forEach(line=>{const vh=line.match(/^#{1,3}\s+(.+)/);if(vh&&!/目录/.test(vh[1])){vol=vh[1].replace(/[#*]/g,"").trim();return;}const m=line.match(/\[([^\]]+)\]\(([^\n<>]*?\.md)\)/);if(m){let path=m[2].replace(/^\.\//,"").trim();if(!path.startsWith("src/"))path="src/"+path;if(!/(?:目录|SUMMARY)\.md$/i.test(path))out.push({id:path,title:m[1].trim(),sub:vol,path});}});return out;}
function splitDaoDeJing(md){
  let clean=String(md||"").replace(/\r/g,"").replace(/^---[\s\S]*?---\n*/,"");
  const p1=clean.indexOf("第1遍"), p2=clean.indexOf("第2遍"); if(p1>=0&&p2>p1) clean=clean.slice(p1,p2);
  const lines=clean.split("\n"), out=[]; let curTitle="", buf=[];
  const isChap=l=>/^(?:#{1,4}\s*)?(?:第?[一二三四五六七八九十百零〇0-9]+章|\d{1,2}\s*[、.．])(?:\s|$)/.test(l.trim());
  for(const l of lines){if(isChap(l)){if(curTitle&&buf.join("\n").trim())out.push({id:"ddj_"+out.length,title:curTitle,content:buf.join("\n").trim()});curTitle=l.replace(/^#+\s*/,"").trim();buf=[];}else if(curTitle)buf.push(l);}
  if(curTitle&&buf.join("\n").trim()) out.push({id:"ddj_"+out.length,title:curTitle,content:buf.join("\n").trim()});
  return out.length<10?[{id:"ddj_all",title:"道德经全本",content:clean}]:out;
}


/* ============ 书架网格（由 BOOKS 动态生成，新增书自动排整齐） ============ */
const LS_TOTALS="sop_reader_book_totals_v1";
function getBookTotals(){try{return JSON.parse(localStorage.getItem(LS_TOTALS)||"{}");}catch(e){return {};}}
function saveBookTotal(bookId,n){if(!bookId||!n)return;try{const t=getBookTotals();if(t[bookId]!==n){t[bookId]=n;localStorage.setItem(LS_TOTALS,JSON.stringify(t));}}catch(e){}}
function renderBooks(){
  const box=$("booksTabs"); if(!box)return;
  const vis=getVisited(), totals=getBookTotals();
  box.innerHTML=Object.values(BOOKS).map(b=>{
    const total=b.id===curBookId&&curChapters.length?curChapters.length:(totals[b.id]||0);
    let read=0; Object.keys(vis).forEach(k=>{if(k.indexOf(b.id+"|")===0)read++;});
    const pct=total?Math.min(100,Math.round(read*100/total)):0;
    const sub=(b.title.match(/[（(]([^）)]+)[）)]/)||[])[1]||"";
    const prog=total?`已读 ${read}/${total} 节 · ${pct}%`:(read?`已读 ${read} 节`:"未开始");
    return `<button type="button" class="bcard ${b.id===curBookId?"on":""}" onclick="switchBook('${b.id}')">`
      +`<span class="bc-t">📖 ${esc(b.short)}</span>`
      +(sub?`<span class="bc-s">${esc(sub)}</span>`:"")
      +`<span class="bc-p">${prog}</span>`
      +`<span class="bc-bar"><i style="width:${pct}%"></i></span></button>`;
  }).join("");
}

async function switchBook(bookId,targetChapIdx,targetScrollPct){
  stopTTS(); curBookId=bookId; cfg.lastBook=bookId; saveCfg();
  renderBooks();
  $("styleSubGrp").style.display=(bookId==="maoxuan"||bookId==="maoxuan7")?"none":"inline-flex";
  const book=BOOKS[bookId]; $("curBookTitle").textContent=book.title;
  $("tocList").innerHTML=`<div style="padding:16px;font-size:12.5px;color:var(--mu)">⏳ 正在加载《${esc(book.short)}》目录...</div>`;
  try{
    curChapters=[];
    if(book.type==="summary"){
      try{curChapters=parseZztjSummary((await fetchTextSmart(book,"SUMMARY.md",`toc_v2_${book.id}`)).text);}catch(e){}
      if(!curChapters.length){const ca=await cacheGet(`toc_api_v2_${book.id}`);if(ca&&ca.val&&ca.val.length)curChapters=ca.val;else{curChapters=await fetchDirViaGitHubApi(book,book.dir||"chapters");if(curChapters.length)await cachePut(`toc_api_v2_${book.id}`,curChapters);}}
      if(!curChapters.length)throw new Error("未解析到《资治通鉴》目录");
    }else if(book.type==="maoxuan"){
      for(const tf of ["src/SUMMARY.md","README.md","src/目录.md"]){try{const p=parseMaoToc((await fetchTextSmart(book,tf,`toc_v3_${book.id}_${tf}`)).text);if(p.length>=10){curChapters=p;break;}}catch(e){}}
      if(!curChapters.length){const ca=await cacheGet(`toc_api_v2_${book.id}`);if(ca&&ca.val&&ca.val.length)curChapters=ca.val;else{curChapters=await fetchDirViaGitHubApi(book,book.dir||"src");if(curChapters.length)await cachePut(`toc_api_v2_${book.id}`,curChapters);}}
      if(!curChapters.length)throw new Error("未解析到《毛选》目录");
    }else if(book.type==="maoxuan7"){
      const ca=await cacheGet(`toc_tree_v1_${book.id}`);
      if(ca&&ca.val&&ca.val.length)curChapters=ca.val;
      else{curChapters=await fetchTreeViaGitHubApi(book);if(curChapters.length)await cachePut(`toc_tree_v1_${book.id}`,curChapters);}
      if(!curChapters.length)throw new Error("未解析到《毛选七卷》目录");
    }else{
      let res; try{res=await fetchTextSmart(book,book.file,`book_v2_${book.id}`);}catch(e){res=await fetchTextSmart(book,book.fallbackFile,`book_v2_${book.id}_raw`);}
      curChapters=splitDaoDeJing(res.text);
    }
    const prog=getProg()[bookId], idx=typeof targetChapIdx==="number"?targetChapIdx:(prog&&typeof prog.chapIdx==="number"?prog.chapIdx:0), pct=typeof targetScrollPct==="number"?targetScrollPct:(prog&&typeof prog.scrollPct==="number"?prog.scrollPct:0);
    renderToc();
    await loadChapter(Math.max(0,Math.min(curChapters.length-1,idx)),pct);
  }catch(e){
    $("tocList").innerHTML=`<div style="padding:14px;font-size:12.5px;color:#b91c1c">❌ 加载失败：${esc(e.message)}<br><br><button class="btn p" onclick="switchBook('${bookId}')">🔁 重试</button></div>`;
  }
}

/* ============ 章节目录 ============ */
const LS_CHARS="sop_chapter_chars_v1";
let TOC_GRP_OPEN={};
function loadChars(){try{return JSON.parse(localStorage.getItem(LS_CHARS)||"{}");}catch(e){return {};}}
function saveChapChars(bookId,chapId,n){
  if(!bookId||!chapId||!n)return;
  try{const m=loadChars();m[bookId+"|"+chapId]=n;localStorage.setItem(LS_CHARS,JSON.stringify(m));}catch(e){}
}
function tocGroupOf(c,i){
  if(c&&(c.group||c.volume))return String(c.group||c.volume);
  const t=(c&&c.title||"").trim();
  const m=t.match(/^(第[一二三四五六七八九十百零〇0-9]+卷)/);
  if(m)return m[1]+(t.length>m[1].length?" …":"");
  if(c&&c.sub)return c.sub;
  if(curBookId==="maoxuan"){const m2=t.match(/^(第[一二三四五六七八九十]+(?:卷|编|部分|章))/);if(m2)return m2[1];}
  const per=curBookId==="daodejing"?20:50;
  return "第 "+(Math.floor(i/per)+1)+" 组（第"+(i+1)+"-"+Math.min(curChapters.length,(Math.floor(i/per)+1)*per)+"节）";
}
function togTocGrp(k){
  const el=document.getElementById("tg_"+k); if(!el)return;
  el.classList.toggle("closed");
  TOC_GRP_OPEN[k]=!el.classList.contains("closed");
}
function gapLoad(i){try{loadChapter(i,0);}catch(e){}try{if(isMobile())togToc(false);}catch(e){}}
function renderToc(){
  const q=($("tocSearch").value||"").trim().toLowerCase(), vis=getVisited(), chars=loadChars();
  let readCnt=0;
  curChapters.forEach(c=>{if(vis[curBookId+"|"+c.id])readCnt++;});
  const pct=curChapters.length?Math.round(readCnt*100/curChapters.length):0;
  $("tocStat").textContent=`📖 本书进度：已读 ${readCnt} / ${curChapters.length} 节（${pct}%）`;
  const bar=$("tocProgBar"); if(bar)bar.style.width=pct+"%";
  saveBookTotal(curBookId,curChapters.length); renderBooks();
  const groups=[], gIdx={};
  curChapters.forEach((c,i)=>{
    const g=tocGroupOf(c,i);
    if(gIdx[g]===undefined){gIdx[g]=groups.length;groups.push({name:g,items:[]});}
    groups[gIdx[g]].items.push({c,i});
  });
  let curGrp=""; const cc=curChapters[curChapIdx]; if(cc)curGrp=tocGroupOf(cc,curChapIdx);
  let html="", shown=0;
  groups.forEach((g,gi)=>{
    const key=curBookId+"#"+gi;
    const hitItems=g.items.filter(({c})=>!q||(c.title||"").toLowerCase().includes(q)||(c.sub||"").toLowerCase().includes(q));
    if(q&&!hitItems.length)return;
    let open = TOC_GRP_OPEN[key]!==undefined ? TOC_GRP_OPEN[key] : (q?true:(g.name===curGrp||(!curGrp&&gi===0)));
    if(q)open=true;
    const gRead=g.items.filter(({c})=>vis[curBookId+"|"+c.id]).length;
    const items=(q?hitItems:g.items).map(({c,i})=>{
      const isCur=i===curChapIdx, isRead=!!vis[curBookId+"|"+c.id];
      const n=chars[curBookId+"|"+c.id];
      const meta=n?`≈${(n/1000).toFixed(1)}k字`:"";
      const sub=c.sub&&!n?esc(c.sub.slice(0,6)):"";
      shown++;
      return `<div class="cit ${isCur?"on":""}${q?" hit":""}" onclick="gapLoad(${i})">`
        +`<span style="flex-shrink:0;width:14px">${isRead?'<span class="rd-chk">✓</span>':""}</span>`
        +`<span class="cit-t">${esc(c.title)}</span>`
        +(meta?`<span class="cit-m">${meta}</span>`:sub?`<span class="cit-m">${sub}</span>`:"")
        +(isCur?'<span class="cit-m" style="color:#0284c7;font-weight:700">在读</span>':"")
        +`</div>`;
    }).join("");
    html+=`<div class="tocgrp ${open?"":"closed"}" id="tg_${gi}">`
      +`<div class="tocgrph" onclick="togTocGrp(${gi})"><span>${esc(g.name)}</span>`
      +`<span class="tg-n">${gRead}/${g.items.length}</span><span class="tg-arrow">▾</span></div>`
      +`<div class="tocgrpb">${items}</div></div>`;
  });
  $("tocList").innerHTML=shown?html:(q?`<div style="padding:14px;font-size:12px;color:var(--mu)">无匹配章节</div>`:`<div style="padding:14px;font-size:12.5px;color:var(--mu)">目录为空</div>`);
}

/* ============ 注释提取 + 正文渲染 ============ */
const CIRCLED_NUMS="⑴⑵⑶⑷⑸⑹⑺⑻⑼⑽⑾⑿⒀⒁⒂⒃⒄⒅⒆⒇";
function normCircledDigit(ch){const idx=CIRCLED_NUMS.indexOf(ch);return idx>=0?String(idx+1):"";}
function extractFootnotes(lines){
  const map={}, keys=[]; let noteStart=-1, firstInlineRest="";
  for(let i=0;i<lines.length;i++){
    const mSame=lines[i].trim().match(/^(?:#{1,4}\s*)?(?:\*{1,2})?(?:注\s*释|脚注|尾注)(?:\*{1,2})?\s*[：:]?\s*(.*)$/);
    if(mSame){const rest=mSame[1].trim();if(!rest){noteStart=i+1;break;}if(/^(?:\(|（|\[|〔|【)?1(?:\)|）|\]|〕|】)/.test(rest)||/^[⑴①]/.test(rest)){noteStart=i;firstInlineRest=rest;break;}}
  }
  if(noteStart<0){for(let i=Math.floor(lines.length*0.2);i<lines.length;i++){const t=lines[i].trim();if(/^(?:\(|（|\[|〔|【)1(?:\)|）|\]|〕|】)\s*\S/.test(t)||/^[⑴①]\s*\S/.test(t)){noteStart=i;break;}}}
  if(noteStart<0)return {map:{},keys:[],noteStart:-1};
  let curNo="";
  const fnB=/^(?:\(|（|\[|〔|【)(\d{1,3})(?:\)|）|\]|〕|】)\s*(.*)$/, fnBare=/^(\d{1,3})(?:\.|、)\s+(.+)$/;
  for(let i=noteStart;i<lines.length;i++){
    let t=(i===noteStart&&firstInlineRest)?firstInlineRest:lines[i].trim(); if(!t)continue;
    if(i>noteStart&&/^#{1,4}\s+/.test(t)&&!/注\s*释/.test(t))break;
    let m=t.match(fnB);
    if(m){curNo=m[1];if(!map[curNo]){map[curNo]=m[2].trim();keys.push(curNo);}else if(m[2].trim())map[curNo]+="\n"+m[2].trim();continue;}
    const c1=normCircledDigit(t.charAt(0));
    if(c1){curNo=c1;const body=t.slice(1).trim();if(!map[curNo]){map[curNo]=body;keys.push(curNo);}else if(body)map[curNo]+="\n"+body;continue;}
    m=t.match(fnBare);
    if(m&&Number(m[1])===keys.length+1){curNo=m[1];map[curNo]=m[2].trim();keys.push(curNo);continue;}
    if(curNo)map[curNo]+="\n"+t;
  }
  return {map,keys,noteStart};
}
function getCleanBodyText(maxChars){
  const lines=String(curChapText||"").replace(/\r/g,"").replace(/<!--[\s\S]*?-->/g,"").split("\n");
  const fn=extractFootnotes(lines);
  const body=(fn.noteStart>=0?lines.slice(0,fn.noteStart):lines).join("\n").replace(/\n{3,}/g,"\n\n").trim();
  return maxChars?body.slice(0,maxChars):body;
}
function openFootnote(no){
  if(!curFootnotes[no])return;
  curFnKey=String(no); const idx=curFnKeys.indexOf(curFnKey);
  $("fnTitle").textContent=`📌 原文注释 (${no})`; $("fnBody").textContent=curFootnotes[no];
  $("fnPrevBtn").disabled=(idx<=0); $("fnNextBtn").disabled=(idx<0||idx>=curFnKeys.length-1);
  $("fnModal").classList.remove("hidden"); syncScrollLock(); syncBackGuard();
}
function stepFootnote(d){const idx=curFnKeys.indexOf(curFnKey)+d;if(idx>=0&&idx<curFnKeys.length)openFootnote(curFnKeys[idx]);}

function inlineMd(s,allowFn){
  let clean=String(s||"").replace(/<!--[\s\S]*?-->/g,"").replace(/<sup>\s*\[?(\d{1,3})\]?\s*<\/sup>/gi,"($1)");
  let h=esc(clean).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>").replace(/`([^`]+)`/g,"<code>$1</code>");
  if(allowFn&&curFnKeys.length){
    h=h.replace(/(?:\(|（|\[|〔|【)(\d{1,3})(?:\)|）|\]|〕|】)/g,(all,n)=>curFootnotes[n]?`<button type="button" class="fn-ref" onclick="event.stopPropagation();openFootnote('${n}')">${all}</button>`:all);
    h=h.replace(/[\u2474-\u2487]/g,ch=>{const n=normCircledDigit(ch);return (n&&curFootnotes[n])?`<button type="button" class="fn-ref" onclick="event.stopPropagation();openFootnote('${n}')">${ch}</button>`:ch;});
  }
  return h;
}
function isZzYearLine(t){return t.length<=45&&(/^[起终]/.test(t)||/^(?:周|秦|汉|魏|晋|宋|齐|梁|陈|隋|唐|后梁|后唐|后晋|后汉|后周|公元前)/.test(t)&&/(?:年|纪|元年)/.test(t));}
function looksModernZh(t){return ((t.match(/(?:的|了|着|在|把|被|他们|于是|因此|所以|自己|如果|因为|但是|然后|时候)/g)||[]).length>=2)||/^译[：:]/.test(t);}
function renderMarkdown(md){
  const lines=String(md||"").replace(/\r/g,"").replace(/<!--[\s\S]*?-->/g,"").replace(/<br\s*\/?>/gi,"\n").split("\n");
  const fn=extractFootnotes(lines); curFootnotes=fn.map; curFnKeys=fn.keys;
  const noteStart=fn.noteStart, useCard=(cfg.readStyle!=="plain")&&(curBookId==="zizhitongjian"||curBookId==="daodejing");
  let html="", pIdx=0, inList=false, zzExpectTrans=false, fnHeaderAdded=false;
  const closeList=()=>{if(inList){html+="</ul>";inList=false;}};
  for(let i=0;i<lines.length;i++){
    const t=lines[i].trim(); if(!t){closeList();continue;}
    if(noteStart>=0&&i>=noteStart){
      closeList();
      if(!fnHeaderAdded){html+=`<div class="fn-sec-hd">📌 篇末注释对照（正文内点击蓝标数字可直接弹出）</div>`;fnHeaderAdded=true;}
      html+=`<div class="fn-bottom-item">${inlineMd(t,false)}</div>`; continue;
    }
    if(/^#{1,4}\s+/.test(t)){closeList();zzExpectTrans=false;const lv=Math.min(4,(t.match(/^#+/)||["#"])[0].length+1);html+=`<h${lv}>${inlineMd(t.replace(/^#+\s+/,""),true)}</h${lv}>`;}
    else if(/^>\s?/.test(t)){closeList();let qLines=[t.replace(/^>\s?/,"")];while(i+1<lines.length&&/^>\s?/.test(lines[i+1].trim())){i++;qLines.push(lines[i].trim().replace(/^>\s?/,""));}html+=`<blockquote class="rd-p${useCard?" zz-orig":""}" data-pidx="${pIdx++}">${qLines.map(x=>inlineMd(x,true)).join("<br>")}</blockquote>`;zzExpectTrans=true;}
    else if(/^[-*•]\s+/.test(t)){if(!inList){html+="<ul>";inList=true;}html+=`<li class="rd-p" data-pidx="${pIdx++}">${inlineMd(t.replace(/^[-*•]\s+/,""),true)}</li>`;}
    else if(/^---+$/.test(t)){closeList();zzExpectTrans=false;html+=`<hr style="border:none;border-top:1px dashed var(--bd);margin:14px 0">`;}
    else{
      closeList(); let clsExtra="";
      if(useCard&&curBookId==="zizhitongjian"){
        if(isZzYearLine(t)&&!zzExpectTrans){html+=`<div class="zz-year rd-p" data-pidx="${pIdx++}">📅 ${inlineMd(t,true)}</div>`;continue;}
        if(zzExpectTrans||looksModernZh(t)){clsExtra=" zz-trans";zzExpectTrans=false;}else{clsExtra=" zz-orig";zzExpectTrans=true;}
      }else if(useCard&&curBookId==="daodejing"){if(/^译[：:]|^译文[：:]/.test(t))clsExtra=" zz-trans";else if(/^原文[：:]/.test(t))clsExtra=" zz-orig";}
      html+=`<p class="rd-p${clsExtra}" data-pidx="${pIdx++}">${inlineMd(t,true)}</p>`;
    }
  }
  closeList(); return html;
}

async function loadChapter(idx,restorePct){
  const _recChars=(i,txt)=>{try{const c=curChapters[i];if(c&&txt)saveChapChars(curBookId,c.id,String(txt).replace(/\s/g,"").length);}catch(e){}};
  stopTTS(); const c=curChapters[idx]; if(!c)return;
  curChapIdx=idx; findCursor=-1; clearSelection();
  markVisited(curBookId,c.id); renderToc();
  $("chapTitle").textContent=c.title;
  $("chapSub").textContent=`${BOOKS[curBookId].short} · 正在加载...`;
  $("articleBody").innerHTML=`<p style="color:var(--mu)">⏳ 正在读取章节内容...</p>`;
  $("prevChapBtn").disabled=(idx<=0); $("nextChapBtn").disabled=(idx>=curChapters.length-1);
  try{
    let text="", cached=false;
    if(c.content!==undefined){text=c.content;cached=true;}
    else{const r=await fetchTextSmart(BOOKS[curBookId],c.path,`chap_v2_${curBookId}_${c.path}`);text=r.text;cached=r.cached;}
    curChapText=text;
    const pureBody=getCleanBodyText(0), words=pureBody.replace(/\s/g,"").length, mins=Math.max(1,Math.round(words/380));
    _recChars(idx,text);
    $("chapSub").textContent=`${BOOKS[curBookId].short}${c.sub?" · "+c.sub:""} · 第 ${idx+1}/${curChapters.length} 节 · 正文 ${words} 字 · 约 ${mins} 分钟`;
    try{saveChapChars(curBookId,c.id,words);}catch(e){}
    if($("tocProgBar")){const vis=getVisited();const rd=curChapters.filter(x=>vis[curBookId+"|"+x.id]).length;$("tocProgBar").style.width=(curChapters.length?Math.round(rd*100/curChapters.length):0)+"%";}
    $("cacheBadge").textContent=cached?"📦 本机已缓存":"🌐 在线加载(已缓存)";
    $("articleBody").innerHTML=renderMarkdown(text);
    const _plain=String(text||"").replace(/\s/g,""), _html=String($("articleBody").innerHTML||"").trim();
    if(_plain.length<5||!_html){
      $("articleBody").innerHTML=`<div class="rd-empty-note">⚠️ 本章正文为空（${esc(c.title||"当前章节")}）。
        <div style="margin-top:9px"><button class="btn p" onclick="loadChapter(${idx},0)">🔄 重新加载本章</button></div></div>`;
      $("chapSub").textContent=`${BOOKS[curBookId].short} · 第 ${idx+1}/${curChapters.length} 节 · 正文为空`;
      $("cacheBadge").textContent="";
    }
    setTimeout(()=>{setScrollTop(restorePct>0?Math.round(getScrollMax()*restorePct):0);lastY=getScrollTop();showBar();saveProgressNow();},50);
  }catch(e){
    const _msg=(e&&e.message)?e.message:"未知错误";
    $("articleBody").innerHTML=`<div class="rd-empty-note" style="border-color:#fca5a5;background:#fef2f2;color:#b91c1c">❌ 加载失败：${esc(_msg)}
      <div style="margin-top:9px"><button class="btn p" onclick="loadChapter(${idx},0)">🔄 重试</button></div></div>`;
    $("chapSub").textContent=`${BOOKS[curBookId].short} · 第 ${idx+1}/${curChapters.length} 节 · 加载失败`;
  }
}
function stepChap(d){const n=curChapIdx+d;if(n>=0&&n<curChapters.length)loadChapter(n,0);}

/* ============ 语音听书 & 搜词 ============ */
let ttsPlaying=false, ttsQueue=[], ttsIdx=0;
function stopTTS(){
  ttsPlaying=false; ttsQueue=[]; ttsIdx=0;
  document.querySelectorAll(".rd-p.tts-now").forEach(el=>el.classList.remove("tts-now"));
  try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}
  const b=$("ttsBtn"); if(b){b.textContent="🔊 听书";b.className="btn te";}
}
function speakNextChunk(){
  if(!ttsPlaying||ttsIdx>=ttsQueue.length){stopTTS();return;}
  const item=ttsQueue[ttsIdx], u=new SpeechSynthesisUtterance(typeof item==="string"?item:item.text);
  document.querySelectorAll(".rd-p.tts-now").forEach(el=>el.classList.remove("tts-now"));
  if(item&&item.pidx!=null){const el=$("articleBody").querySelector(`.rd-p[data-pidx="${item.pidx}"]`);if(el){el.classList.add("tts-now");el.scrollIntoView({behavior:"smooth",block:"center"});}}
  u.lang="zh-CN"; u.rate=cfg.ttsRate||1;
  u.onend=()=>{if(ttsPlaying){ttsIdx++;speakNextChunk();}};
  u.onerror=()=>{stopTTS();};
  window.speechSynthesis.speak(u);
}
function startTTSFromText(txt){
  if(!window.speechSynthesis)return toast("当前浏览器不支持语音朗读");
  stopTTS();
  const clean=String(txt||"").replace(/[#>*`]/g," ").trim(); if(!clean)return toast("暂无可朗读文本");
  const segs=[];
  clean.split(/\n+/).forEach(p=>{const s=p.trim(); if(!s)return; for(let i=0;i<s.length;i+=160) segs.push(s.slice(i,i+160));});
  ttsQueue=segs; ttsIdx=0; ttsPlaying=true;
  $("ttsBtn").textContent="⏹ 停听"; $("ttsBtn").className="btn w";
  speakNextChunk();
}
function startTTSParas(paras){
  if(!window.speechSynthesis)return toast("当前浏览器不支持语音朗读");
  stopTTS(); const q=[];
  paras.forEach(x=>{const t=String(x.text||"").replace(/[#>*`]/g," ").trim();for(let i=0;i<t.length;i+=160)q.push({text:t.slice(i,i+160),pidx:x.pidx});});
  if(!q.length)return toast("暂无可朗读文本");
  ttsQueue=q;ttsIdx=0;ttsPlaying=true;$("ttsBtn").textContent="⏹ 停听";$("ttsBtn").className="btn w";speakNextChunk();
}
function paraList(selOnly){
  return [...$("articleBody").querySelectorAll(".rd-p")].filter(el=>!selOnly||selParaIdxs.has(Number(el.getAttribute("data-pidx")))).map(el=>({pidx:Number(el.getAttribute("data-pidx")),text:el.textContent.replace(/^(原文|白话)\s*/,"").trim()})).filter(x=>x.text);
}
function toggleTTS(){if(ttsPlaying)stopTTS();else{const ps=paraList(false);if(ps.length)startTTSParas(ps);else startTTSFromText(getCleanBodyText(0));}}
function speakSelected(){const ps=paraList(true);if(ps.length&&!selCustomText)startTTSParas(ps);else{const t=getSelectedText();if(t)startTTSFromText(t);}}
function cycleTtsRate(){
  const rs=[1,1.25,1.5,0.85], nxt=rs[(rs.indexOf(cfg.ttsRate||1)+1)%rs.length];
  cfg.ttsRate=nxt; saveCfg(); $("ttsRateBtn").textContent=nxt+"x";
  if(ttsPlaying){const curI=ttsIdx, q=ttsQueue.slice();stopTTS();ttsQueue=q;ttsIdx=curI;ttsPlaying=true;$("ttsBtn").textContent="⏹ 停听";$("ttsBtn").className="btn w";speakNextChunk();}
}

function findInChapter(dir){
  const q=($("rdFindInp").value||"").trim().toLowerCase(); if(!q)return toast("请输入要搜的词");
  const ps=[...$("articleBody").querySelectorAll(".rd-p")];
  ps.forEach(p=>p.classList.remove("find-hit"));
  const hits=ps.filter(p=>(p.textContent||"").toLowerCase().includes(q));
  if(!hits.length)return toast(`本章未找到「${q}」`);
  if(q!==findLastQ){findCursor=-1;findLastQ=q;}
  findCursor=(findCursor+(dir||1)+hits.length)%hits.length;
  const target=hits[findCursor];
  target.classList.add("find-hit");
  target.scrollIntoView({behavior:"smooth",block:"center"});
  toast(`第 ${findCursor+1}/${hits.length} 处匹配`);
}

/* ============ 原版交互站 ============ */
let origCurIdx=0, origResolved=[];
async function probeUrlOk(u){try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),3500);const r=await fetch(u,{method:"HEAD",signal:ctl.signal});clearTimeout(tm);return r.ok;}catch(e){return false;}}
async function openOrigSite(){
  const sites=BOOK_SITES[curBookId]||[]; if(!sites.length)return toast("暂无预设外部站");
  const owner=(cfg.owner||"gunian1011").trim();
  origResolved=sites.map(s=>({...s,resolvedUrl:s.url,isOwn:false})); origCurIdx=0; selectOrigSite(0);
  $("origSiteModal").classList.remove("hidden"); syncScrollLock(); syncBackGuard();
  for(let i=0;i<origResolved.length;i++){
    const s=origResolved[i];
    if(s.localFile){s.resolvedUrl=new URL(s.localFile,location.href).href;s.isOwn=true;s.localDirect=true;}
    else if(s.ownPath&&owner){const u=`https://${owner}.github.io/${s.ownPath}`;if(await probeUrlOk(u)){s.resolvedUrl=u;s.isOwn=true;}}
  }
  if(origResolved[origCurIdx]&&origResolved[origCurIdx].isOwn)selectOrigSite(origCurIdx); else renderOrigTabs();
}
function closeOrigModal(){$("origSiteModal").classList.add("hidden");$("origFrame").src="about:blank";syncScrollLock();syncBackGuard();}
function renderOrigTabs(){const cur=origResolved[origCurIdx]||origResolved[0];$("origSiteTabs").innerHTML=origResolved.map((s,i)=>`<button class="btn ${i===origCurIdx?"am":""}" onclick="selectOrigSite(${i})">${esc(s.name)}${s.isOwn?" (自有)":""}</button>`).join("")+`<span style="font-size:11.5px;color:#92400e;margin-left:auto">${cur&&cur.isOwn?"✅ 已切到你的 GitHub 仓库":esc(cur?cur.tip:"")}</span>`;}
function selectOrigSite(i){const s=origResolved[i];if(!s)return;origCurIdx=i;$("origSiteTitle").textContent="🗺️ "+BOOKS[curBookId].short+" · "+s.name;$("origExtLink").href=s.resolvedUrl;$("origFrame").src=s.resolvedUrl;renderOrigTabs();}

/* ============ 进度 / 书签 / 划段 ============ */
function saveProgressNow(){const c=curChapters[curChapIdx];if(!c)return;const p=getProg();p[curBookId]={bookId:curBookId,chapIdx:curChapIdx,chapTitle:c.title,scrollPct:Math.max(0,Math.min(1,getScrollTop()/getScrollMax())),updatedAt:Date.now()};setProg(p);}
function resumeLast(){const entries=Object.values(getProg()).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));if(!entries.length)return toast("暂无阅读进度记录");const top=entries[0];switchBook(top.bookId,top.chapIdx,top.scrollPct);if(isMobile())togToc(false);}
function addBookmarkHere(){const c=curChapters[curChapIdx];if(!c)return;const pct=Math.max(0,Math.min(1,getScrollTop()/getScrollMax())),ex=getSelectedText().slice(0,90)||c.title,note=prompt("书签备注：",ex);if(note===null)return;const l=getBms();l.unshift({id:"bm_"+Date.now(),bookId:curBookId,bookTitle:BOOKS[curBookId].short,chapIdx:curChapIdx,chapTitle:c.title,scrollPct:pct,excerpt:note||ex,createdAt:new Date().toLocaleString()});setBms(l);toast("🔖 书签已保存");}
function openBookmarks(){const l=getBms();$("bmList").innerHTML=l.length?l.map((b,i)=>`<div style="border:1px solid var(--bd);border-radius:8px;padding:9px 11px;display:flex;justify-content:space-between;gap:8px;align-items:center"><div style="cursor:pointer;flex:1" onclick="cls('bmModal');switchBook('${esc(b.bookId)}',${b.chapIdx},${b.scrollPct||0})"><strong>📖 ${esc(b.bookTitle)} · ${esc(b.chapTitle)}</strong><div style="font-size:12px;color:var(--mu);margin-top:3px">${esc(b.excerpt)} · ${Math.round((b.scrollPct||0)*100)}% · ${esc(b.createdAt||"")}</div></div><button class="btn w" onclick="delBm(${i})">删</button></div>`).join(""):`<div style="color:var(--mu);font-size:13px">暂无书签</div>`;$("bmModal").classList.remove("hidden");syncScrollLock();syncBackGuard();}
function delBm(i){const l=getBms();l.splice(i,1);setBms(l);openBookmarks();}

function getSelectedText(){if(selCustomText)return selCustomText;return [...selParaIdxs].sort((a,b)=>a-b).map(idx=>{const el=$("articleBody").querySelector(`.rd-p[data-pidx="${idx}"]`);return el?el.textContent.replace(/^(原文|白话)\s*/,"").trim():"";}).filter(Boolean).join("\n");}
function updateSelBar(){const t=getSelectedText(),bar=$("selBar");if(!t){bar.classList.add("hidden");return;}$("selCountTxt").textContent=`已选 ${t.length} 字`;bar.classList.remove("hidden");}
function clearSelection(){selParaIdxs.clear();selCustomText="";document.querySelectorAll(".rd-p.sel").forEach(el=>el.classList.remove("sel"));try{window.getSelection().removeAllRanges();}catch(e){}updateSelBar();}
$("articleBody").addEventListener("click",e=>{
  if(e.target.closest(".fn-ref"))return;
  const winSel=String(window.getSelection?window.getSelection():"").trim();if(winSel.length>=4){selCustomText=winSel;updateSelBar();return;}
  const p=e.target.closest(".rd-p");if(!p)return; selCustomText="";
  const idx=Number(p.getAttribute("data-pidx"));
  if(selParaIdxs.has(idx)){selParaIdxs.delete(idx);p.classList.remove("sel");}else{selParaIdxs.add(idx);p.classList.add("sel");}
  updateSelBar();
});
document.addEventListener("mouseup",()=>{const w=String(window.getSelection?window.getSelection():"").trim();if(w.length>=4){selCustomText=w;updateSelBar();}});

/* ============ 统一 AI 读取与配置 ============ */
function rdField(id){const e=document.getElementById(id);return e&&e.value!=null?String(e.value).trim():"";}
function getAiCfg(){
  if(window.AIRouter) return AIRouter.legacyUiCfg("reader");
  return {prov:"gemini",mod:"gemini-3.8-flash",url:"",key:"",aiProxy:""};
}
function renderRdLpxBar(){
  const bar=$("rdLpxBar"); if(!bar) return;
  const c=getAiCfg();
  const stat=window.AIRouter?AIRouter.statusText("reader"):"直连";
  bar.innerHTML=`经典精读当前路线：<strong>${esc(c.mod)}</strong> ｜ 中转：<strong>${esc(stat)}</strong> ｜ Key：${c.key?"<span style='color:#15803d'>已就绪 ✓</span>":"<span style='color:#b91c1c'>未填Key</span>"}`;
}
function openRdAiCfg(){
  const c=getAiCfg();
  renderRdLpxBar();
  const sel=$("rdModSel");
  if(sel&&window.AIRouter){
    sel.innerHTML=AIRouter.modelOptionsHtml(c.mod);
    sel.value=[...sel.options].some(o=>o.value===c.mod)?c.mod:"";
  }
  if($("rdMod")) $("rdMod").value=c.mod;
  const tm=$("rdTestMsg"); if(tm){ tm.classList.add("hidden"); tm.textContent=""; }
  const m=$("rdAiCfgM"); if(m) m.classList.remove("hidden");
  syncScrollLock(); syncBackGuard();
}
function rdOnModSel(v){
  if(!v) return;
  if(v==="__custom__"){ if($("rdMod"))$("rdMod").focus(); return; }
  const mod=String(v).trim();
  if($("rdMod")) $("rdMod").value=mod;
  if(window.AIRouter){ AIRouter.setRoleModel("reader",mod); AIRouter.save(); }
  renderRdLpxBar();
}
function rdSaveAi(){
  const mod=rdField("rdMod");
  if(!mod) return alert("请选择或填写模型 ID");
  if(window.AIRouter){ AIRouter.setRoleModel("reader",mod); AIRouter.save(); }
  try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
  cls("rdAiCfgM");
  if(typeof renderAiMsgs==="function") renderAiMsgs();
  renderRdLpxBar();
  toast(`✅ 经典精读已切换为 ${mod}`);
  if(window.SOP_SYNC)setTimeout(()=>rdCloudSync(false),1200);
}
async function rdTestAi(){
  if(!window.AIRouter) return alert("ai_router.js 未加载，无法测试");
  const m=$("rdTestMsg"), b=$("rdTestBtn");
  if(b) b.disabled=true;
  if(m){
    m.className=""; m.style.cssText="display:block;background:#e0f2fe;color:#0369a1;padding:7px 10px;border-radius:6px";
    m.textContent="⏳ 测试连接中...";
  }
  try{
    const r=await AIRouter.test("reader");
    if(m){
      if(r&&r.ok){
        m.style.background="#dcfce7"; m.style.color="#166534";
        m.textContent=`✅ 通了（${r.ms}ms）｜通道：${r.via}｜模型：${r.model}`;
      }else{
        m.style.background="#fee2e2"; m.style.color="#991b1b";
        m.textContent="❌ "+((r&&(r.msg||r.hint))||"测试失败");
      }
    }
  }catch(e){
    if(m){ m.style.background="#fee2e2"; m.style.color="#991b1b"; m.style.display="block";
      m.textContent="❌ "+((e&&e.message)||"测试失败"); }
  }finally{ if(b) b.disabled=false; }
}
if(window.AIRouter) AIRouter.on(()=>{ try{ renderRdLpxBar(); renderAiMsgs(); }catch(e){} });

/* ============ AI 精读（智能省流 + 结构化卡片） ============ */
function inferSecType(t){t=String(t||"");if(/深度|认知|延伸|洞察|思考|本质|规律/.test(t))return"deep";if(/原文|背景|直译|释义|核心/.test(t))return"orig";if(/造纸|车间|工艺|现场|工厂|班组/.test(t))return"paper";if(/生活|例子|职场|案例|对照|故事/.test(t))return"life";if(/怎么|行动|建议|步骤|落地|执行|提升/.test(t))return"act";if(/误区|风险|坑|注意|警惕|防/.test(t))return"warn";return"orig";}
function cleanItemLine(s){return String(s||"").replace(/\\n/g,"\n").replace(/\\"/g,'"').replace(/\r/g,"").replace(/^[\s•·*+\-]+/,"").replace(/^\d{1,2}[.、)）]\s*/,"").replace(/#{1,6}\s*/g,"").trim();}
function formatInlineBold(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,"<code>$1</code>");}
function unescJsonStr(s){return String(s||"").replace(/\\"/g,'"').replace(/\\n/g,"\n").replace(/\\t/g," ").replace(/\\\\/g,"\\");}
function hasBrokenJsonInStruct(st){return !!(st&&Array.isArray(st.sections)&&st.sections.some(s=>(s.items||[]).some(it=>/^"(?:sections|title|type|items|conclusion)"\s*:|^[\{\}\[\],]+$/.test(String(it||"").trim()))));}
function extractPartialJsonStruct(raw){
  let conclusion=""; const cm=raw.match(/"conclusion"\s*:\s*"((?:[^"\\]|\\.)*)"/); if(cm)conclusion=cleanItemLine(unescJsonStr(cm[1]));
  const sections=[], secSplit=raw.split(/\{\s*(?="(?:type|title|items)"\s*:)/);
  for(let i=1;i<secSplit.length;i++){
    const blk=secSplit[i], tm=blk.match(/"title"\s*:\s*"((?:[^"\\]|\\.)*)"/), tpm=blk.match(/"type"\s*:\s*"([^"]*)"/), im=blk.match(/"items"\s*:\s*\[([\s\S]*?)(?:\]|$)/), title=tm?cleanItemLine(unescJsonStr(tm[1])):"", items=[];
    if(im){const re=/\"((?:[^\"\\]|\\.)*)\"/g;let m;while((m=re.exec(im[1]))!==null){const v=cleanItemLine(unescJsonStr(m[1]));if(v)items.push(v);}}
    if(title&&items.length){const vt=["orig","life","paper","act","deep","warn"];sections.push({type:(tpm&&vt.includes(tpm[1]))?tpm[1]:inferSecType(title),title,items});}
  }
  return (conclusion||sections.length)?{title:"",conclusion,sections}:null;
}
function parseReaderStruct(rawTxt){
  const raw=String(rawTxt||"").replace(/\r/g,"").replace(/^```(?:json|markdown)?\s*/i,"").replace(/```$/i,"").trim();
  const tryJson=s=>{try{return JSON.parse(s);}catch(e){}const fi=s.search(/\{/),li=s.lastIndexOf("}");if(fi>=0&&li>fi){try{return JSON.parse(s.slice(fi,li+1).replace(/,\s*([}\]])/g,"$1"));}catch(e){}}return null;};
  const obj=tryJson(raw);
  if(obj&&(obj.conclusion||Array.isArray(obj.sections))){
    const vt=["orig","life","paper","act","deep","warn"];
    return{title:cleanItemLine(obj.title||""),conclusion:cleanItemLine(obj.conclusion||obj.summary||""),sections:(Array.isArray(obj.sections)?obj.sections:[]).map(sec=>{const st=cleanItemLine(sec&&sec.title)||"要点";return{type:vt.includes(sec&&sec.type)?sec.type:inferSecType(st),title:st,items:(Array.isArray(sec&&sec.items)?sec.items:[]).map(cleanItemLine).filter(Boolean)};}).filter(s=>s.items.length)};
  }
  if(/^\s*[\{\[]|"(?:sections|conclusion|items|title|type)"\s*:/m.test(raw)){const ext=extractPartialJsonStruct(raw);if(ext)return ext;}
  const lines=raw.split("\n").map(x=>x.trim()).filter(Boolean).filter(x=>!/^"(?:sections|title|type|items|conclusion)"\s*:|^[\{\}\[\],]+$/.test(x));
  let conclusion="", sections=[], curSec=null;
  const pushSec=t=>{curSec={type:inferSecType(t),title:cleanItemLine(t).replace(/\*\*/g,"")||"精读要点",items:[]};sections.push(curSec);};
  for(const ln of lines){
    if(/^#{1,6}\s+/.test(ln)||/^(?:[一二三四五六七八九十]+[、.]|\d+[.、])\s*\*\*[^*]+\*\*[:：]?$/.test(ln)){pushSec(ln);continue;}
    const clean=cleanItemLine(ln);if(!clean)continue;
    if(!curSec&&!conclusion&&lines.length>2){conclusion=clean.replace(/\*\*/g,"");continue;}
    if(!curSec)pushSec("精读要点"); curSec.items.push(clean);
  }
  return {title:"",conclusion,sections:sections.filter(s=>s.items.length)};
}
function renderAiStructHtml(st){
  if(!st)return "";
  return (st.conclusion?`<div class="ai-concl">💡 ${formatInlineBold(st.conclusion)}</div>`:"")+(st.sections||[]).map(s=>`<div class="ai-sec ${esc(s.type||"orig")}"><div class="ai-sec-t">${esc(s.title)}</div><ul class="ai-ul">${s.items.map(it=>`<li>${formatInlineBold(it)}</li>`).join("")}</ul></div>`).join("");
}
function structToPlainText(st,fb){
  if(!st||(!st.conclusion&&!(st.sections||[]).length))return String(fb||"").replace(/\*\*/g,"");
  const out=[]; if(st.conclusion)out.push("【核心结论】\n"+st.conclusion.replace(/\*\*/g,""));
  (st.sections||[]).forEach(s=>out.push(`【${s.title}】\n`+s.items.map((x,i)=>`${i+1}. ${x.replace(/\*\*/g,"")}`).join("\n")));
  return out.join("\n\n");
}

function getAiHistKey(){const c=curChapters[curChapIdx];return `${curBookId}|${c?c.id:"0"}`;}
function loadAiMsgs(){try{const all=JSON.parse(localStorage.getItem(LS_AI)||"{}");return all[getAiHistKey()]||[];}catch(e){return [];}}
function saveAiMsgs(list){try{const all=JSON.parse(localStorage.getItem(LS_AI)||"{}");all[getAiHistKey()]=list.slice(-24);localStorage.setItem(LS_AI,JSON.stringify(all));}catch(e){}}
function clearAiMsgs(){saveAiMsgs([]);renderAiMsgs();}

function renderAiMsgs(){
  const ac=getAiCfg();
  const via=window.AIRouter?AIRouter.statusText("reader"):"";
  $("aiModelLbl").textContent=`模型：${ac.mod}${via?" · "+via:""} ${ac.key?"(就绪)":"(未填Key)"}`;
  const list=loadAiMsgs(), box=$("aiMsgs");
  if(!list.length){box.innerHTML=`<div class="amsg" style="color:var(--mu)">点击上方模式即可解析（自动去注释省流）。追问时自动承接上轮要点，不再重复传全文！</div>`;return;}
  box.innerHTML=list.map((m,i)=>{
    if(m.role==="user")return `<div class="amsg user">${esc(m.text)}</div>`;
    let st=m.struct; if(!st||hasBrokenJsonInStruct(st))st=parseReaderStruct(m.raw||m.text);
    const body=(st&&(st.conclusion||(st.sections&&st.sections.length)))?renderAiStructHtml(st):`<div style="white-space:pre-wrap">${esc(String(m.text||"").replace(/\*\*/g,""))}</div>`;
    return `<div class="amsg">${body}<div class="amsg-act"><button class="btn" style="padding:3px 7px" onclick="copyAiMsg(${i})">📋 复制</button><button class="btn p" style="padding:3px 8px" onclick="saveAiToReadingMem(${i},1)">💾 原文+解析存记忆</button><button class="btn te" style="padding:3px 8px" onclick="saveAiToReadingMem(${i},0)">💾 仅存解析</button></div></div>`;
  }).join("");
  box.scrollTop=box.scrollHeight;
}
function copyAiMsg(idx){const m=loadAiMsgs()[idx];if(!m)return;const st=(!m.struct||hasBrokenJsonInStruct(m.struct))?parseReaderStruct(m.raw||m.text):m.struct;const txt=structToPlainText(st,m.text);navigator.clipboard?.writeText(txt).then(()=>toast("📋 已复制")).catch(()=>alert(txt));}
function togAiDrawer(force){const d=$("aiDrawer"),show=typeof force==="boolean"?force:d.classList.contains("hidden");d.classList.toggle("hidden",!show);document.documentElement.classList.toggle("drawer-open",show);document.body.classList.toggle("drawer-open",show);if(show)renderAiMsgs();syncScrollLock();syncBackGuard();}
function setQuote(txt,mode){
  activeQuoteText=String(txt||"").trim(); activeQuoteMode=mode||"chap";
  const qb=$("aiQuoteBox"), qt=$("aiQuoteTxt");
  if(activeQuoteText){
    quoteExpanded=false;
    $("aiQuoteHead").textContent=activeQuoteMode==="sel"?`📌 已选片段（${activeQuoteText.length}字）`:`📌 本章正文（${activeQuoteText.length}字 · 已去注释 · 追问省流）`;
    $("aiQuoteArrow").textContent="展开原文 ▾"; qt.textContent=activeQuoteText.slice(0,900)+(activeQuoteText.length>900?"...":"");
    qt.classList.add("hidden"); qb.classList.remove("hidden");
  }else qb.classList.add("hidden");
}
function togQuoteExpand(){quoteExpanded=!quoteExpanded;$("aiQuoteTxt").classList.toggle("hidden",!quoteExpanded);$("aiQuoteArrow").textContent=quoteExpanded?"收起 ▲":"展开原文 ▾";}
function openAiWithChapter(){setQuote(getCleanBodyText(2600),"chap");togAiDrawer(true);runAiMode("growth");}
function askAiSelection(mode){const txt=getSelectedText();if(!txt)return toast("请先选择一段文字");setQuote(txt,"sel");togAiDrawer(true);runAiMode(mode);}

function buildPrompt(mode,userFollow){
  const book=BOOKS[curBookId].short, chap=curChapters[curChapIdx]?.title||"";
  const srcText=activeQuoteText||getCleanBodyText(2600);
  const jsonRule=`\n只输出纯JSON对象(字符串内用中文引号“”):{"title":"主题","conclusion":"一句话核心","sections":[{"type":"orig|life|paper|act|deep|warn","title":"标题","items":["条1","条2"]}]}`;
  if(userFollow){
    const hist=loadAiMsgs().filter(x=>x.role==="ai");
    const lastAi=hist.length?hist[hist.length-1]:null;
    if(lastAi&&(activeQuoteMode==="chap"||srcText.length>500)){
      return `陪读《${book}·${chap}》。上轮精读要点：\n${String(lastAi.text||"").slice(0,550)}\n追问：${userFollow}\n请精炼回答并含deep深度洞察。${jsonRule}`;
    }
    return `陪读《${book}·${chap}》。原文：\n"""\n${srcText.slice(0,1200)}\n"""\n追问：${userFollow}\n请精炼回答并含deep深度洞察。${jsonRule}`;
  }
  if(mode==="life") return `用大白话精讲《${book}·${chap}》(纯生活智慧不提造纸)：1.orig直译背景 2.life生活例子 3.warn易踩误区 4.deep AI深度认知(底层规律与人性本质)。${jsonRule}\n原文：\n"""\n${srcText}\n"""`;
  if(mode==="paper") return `你是造纸厂工艺总工兼经典老师，把《${book}·${chap}》映射到造纸实战：1.orig精义 2.paper车间真实场景 3.act可落地管理/工艺动作 4.warn忌讳 5.deep AI深度认知(系统与博弈本质)。${jsonRule}\n原文：\n"""\n${srcText}\n"""`;
  return `把《${book}·${chap}》转化为实战能力：1.orig底层逻辑 2.life生活例子 3.paper造纸/职场例子 4.act今后怎么做(3条具体动作) 5.warn误区 6.deep AI深度认知与历史现实延伸。${jsonRule}\n原文：\n"""\n${srcText}\n"""`;
}

async function streamAiCall(prompt,onDelta){
  if(!window.AIRouter) throw new Error("ai_router.js 未加载，无法调用 AI");
  aiAbortCtl=new AbortController();
  return AIRouter.call({role:"reader",prompt:prompt,stream:true,onDelta:onDelta,signal:aiAbortCtl.signal});
}
function abortAi(){if(aiAbortCtl){try{aiAbortCtl.abort();}catch(e){}}}
async function executeAi(label,prompt,quoteSnap){
  const list=loadAiMsgs();list.push({role:"user",text:label});saveAiMsgs(list);renderAiMsgs();
  const box=$("aiMsgs"),live=document.createElement("div");live.className="amsg";live.textContent="⏳ 正在思考...";box.appendChild(live);box.scrollTop=box.scrollHeight;
  $("aiSendBtn").disabled=true;$("aiStopBtn").classList.remove("hidden");
  try{
    const ans=await streamAiCall(prompt,txt=>{const st=parseReaderStruct(txt);if(st&&(st.conclusion||(st.sections&&st.sections.length)))live.innerHTML=renderAiStructHtml(st);else live.innerHTML=`<div style="color:var(--mu);font-size:12.5px">⏳ 正在生成结构化卡片...（已收 ${txt.length} 字）</div>`;box.scrollTop=box.scrollHeight;});
    const st=parseReaderStruct(ans), next=loadAiMsgs();
    next.push({role:"ai",text:structToPlainText(st,ans),raw:ans,struct:st,quote:quoteSnap||""});saveAiMsgs(next);renderAiMsgs();
  }catch(e){
    live.style.color="#b91c1c";live.innerHTML=e.name==="AbortError"?"⏹ 已手动停止":`❌ 请求失败：${esc(e.message)} <button class="btn a" style="padding:2px 8px;margin-left:6px" onclick="openRdAiCfg()">🔑 换模型/设中转</button>`;
  }finally{aiAbortCtl=null;$("aiSendBtn").disabled=false;$("aiStopBtn").classList.add("hidden");}
}
function runAiMode(mode){if(!activeQuoteText&&!curChapText)return toast("请先打开一章");if(!activeQuoteText)setQuote(getCleanBodyText(2600),"chap");const labels={life:"🌱 请用生活例子通俗精讲这段内容",paper:"🏭 请映射到造纸工艺与现场管理",growth:"🚀 请总结道理并给出能力提升行动建议"};executeAi(labels[mode],buildPrompt(mode,""),activeQuoteText);}
function sendAiFollowup(){const q=$("aiInput").value.trim();if(!q)return;$("aiInput").value="";executeAi(q,buildPrompt("follow",q),activeQuoteText);}
function quickFollow(q){if(!activeQuoteText&&!curChapText)return toast("请先打开一章");if(!activeQuoteText)setQuote(getCleanBodyText(2600),"chap");executeAi(q,buildPrompt("follow",q),activeQuoteText);}

function writeReadingMemory(title,cat,content,quote){
  let list=[];try{list=JSON.parse(localStorage.getItem(MEM_KEY)||"[]");}catch(e){}
  const d=new Date(),dt=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  list.unshift({id:"rmem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:"reading",book:BOOKS[curBookId].short,chapter:curChapters[curChapIdx]?.title||"",title,cat,date:dt,pin:false,quote:quote||"",content,updatedAt:Date.now()});
  localStorage.setItem(MEM_KEY,JSON.stringify(list));
  try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
  if(window.SOP_SYNC) window.SOP_SYNC.markLocal(window.SOP_SYNC.fp(rdSyncPatch()));
  toast("✅ 已存入「记忆本 → 📖 阅读记忆」");
  if(window.__rdAutoSyncTimer)clearTimeout(window.__rdAutoSyncTimer);
  window.__rdAutoSyncTimer=setTimeout(()=>rdCloudSync(false),1800);
}
function saveSelectionQuote(){const txt=getSelectedText();if(!txt)return toast("请先选中段落");const book=BOOKS[curBookId].short,chap=curChapters[curChapIdx]?.title||"";writeReadingMemory(`${book}·${chap.slice(0,18)}`,book,`【原文摘录】\n${txt}`,txt);}
function saveAiToReadingMem(idx,withQuote){const m=loadAiMsgs()[idx];if(!m)return;const book=BOOKS[curBookId].short,chap=curChapters[curChapIdx]?.title||"",st=(!m.struct||hasBrokenJsonInStruct(m.struct))?parseReaderStruct(m.raw||m.text):m.struct,cleanAns=structToPlainText(st,m.text);writeReadingMemory(`${book}·${chap.slice(0,18)}`,book,(withQuote&&m.quote)?`【经典原文】\n${m.quote.slice(0,800)}\n\n${cleanAns}`:cleanAns,m.quote||"");}

/* ============ 阅读工具：记忆卡/举例/三问/金句墙/人物卡/一句话总结 ============ */
const LS_ENTITY="sop_reader_entity_v1";
function openTool(title,html){$("toolTitle").textContent=title;$("toolBody").innerHTML=html;$("toolModal").classList.remove("hidden");syncScrollLock();syncBackGuard();}
function toolLoading(msg){openTool("⏳ "+(msg||"AI 生成中"),'<div style="padding:18px;text-align:center;color:var(--mu)">⏳ AI 正在生成，请稍候…</div>');}
function toolErr(e){openTool("❌ 生成失败",`<div style="color:#b91c1c;padding:10px">❌ ${esc(e&&e.message||e||"未知错误")}<br><span style="color:var(--mu);font-size:12px">请检查 AI 配置（模型/Key/中转）后重试。</span></div>`);}
async function aiPlain(prompt){if(!window.AIRouter)throw new Error("ai_router.js 未加载，无法调用 AI");return AIRouter.call({role:"reader",prompt:prompt});}
function bookCat(){const b=BOOKS[curBookId].short;return RD_MEM_READ_CATS.includes(b)?b:(b.includes("毛")?"毛泽东选集":"其他");}
async function saveMemCard(){
  const txt=getSelectedText();if(!txt)return toast("请先选中一段文字");
  toolLoading("生成记忆卡");
  try{
    const ans=await aiPlain(`为下面《${BOOKS[curBookId].short}·${curChapters[curChapIdx]?.title||""}》的选段做一张记忆卡，输出三部分：【白话解释】一两句大白话；【工作/生活例子】用造纸车间或班组管理场景举例；【记住一句话】提炼口诀。\n选段：\n${txt.slice(0,1200)}`);
    writeReadingMemory(`${BOOKS[curBookId].short}·记忆卡`,bookCat(),`【原文】\n${txt}\n\n${ans}`,txt);
    openTool("🃏 记忆卡已存入记忆本",`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(ans)}</div>`);
  }catch(e){toolErr(e);}
}
async function openExample(){
  const txt=getSelectedText()||getCleanBodyText(1200);if(!txt)return toast("请先打开一章或选中段落");
  toolLoading("举例说明");
  try{
    const ans=await aiPlain(`用造纸车间/班组管理的真实场景，给下面这段《${BOOKS[curBookId].short}》内容举例说明：先一句话讲清道理，再给一个车间场景例子，最后说现场怎么做。\n内容：\n${txt.slice(0,1200)}`);
    window._lastExample={txt,ans};
    openTool("🏭 车间举例",`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(ans)}</div><div style="margin-top:10px"><button class="btn p" onclick="saveExample()">💾 存入记忆本</button></div>`);
  }catch(e){toolErr(e);}
}
function saveExample(){const d=window._lastExample;if(!d)return;writeReadingMemory(`${BOOKS[curBookId].short}·车间举例`,bookCat(),`【原文】\n${d.txt.slice(0,600)}\n\n【举例】\n${d.ans}`,d.txt);cls('toolModal');}
let quizQs=[];
async function openQuiz(){
  const txt=getCleanBodyText(2600);if(!txt)return toast("请先打开一章");
  toolLoading("本章三问");
  try{
    const ans=await aiPlain(`基于下面《${BOOKS[curBookId].short}·${curChapters[curChapIdx]?.title||""}》出3道思考题，每题一行，依次是：1.主旨题 2.关键句题 3.应用题（联系工作生活）。只输出3行题目，不要答案。\n正文：\n${txt}`);
    quizQs=ans.split("\n").map(x=>x.trim()).filter(x=>x.length>4).slice(0,3);
    if(!quizQs.length)throw new Error("AI 未返回题目，请重试");
    openTool("❓ 本章三问",quizQs.map((q,i)=>`<div style="margin-bottom:12px"><strong>${esc(q)}</strong><textarea class="inp" id="quizA${i}" rows="2" style="width:100%;margin-top:5px" placeholder="写下你的回答…"></textarea></div>`).join("")+`<button class="btn p" onclick="submitQuiz()">✅ 提交 AI 点评</button><div id="quizResult" style="margin-top:10px"></div>`);
  }catch(e){toolErr(e);}
}
async function submitQuiz(){
  const as=quizQs.map((q,i)=>`题${i+1}：${q}\n答：${($("quizA"+i)?.value||"").trim()||"（未答）"}`).join("\n\n");
  $("quizResult").innerHTML="⏳ AI 点评中…";
  try{
    const ans=await aiPlain(`你是陪读老师。针对下面3题及回答逐题点评并打分（每题10分），指出答对与不足，最后给总分和一句鼓励。\n${as}\n参考正文：\n${getCleanBodyText(1800)}`);
    $("quizResult").innerHTML=`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7;border-top:1px dashed var(--bd);padding-top:8px">${esc(ans)}</div><button class="btn p" style="margin-top:8px" onclick="saveQuiz()">💾 存入记忆本</button>`;
    window._lastQuiz=as+"\n\n【AI点评】\n"+ans;
  }catch(e){$("quizResult").innerHTML=`<span style="color:#b91c1c">❌ ${esc(e.message||e)}</span>`;}
}
function saveQuiz(){if(!window._lastQuiz)return;writeReadingMemory(`${BOOKS[curBookId].short}·本章三问`,bookCat(),window._lastQuiz,"");cls('toolModal');}
function quoteList(){
  const fromMem=readAllMems().filter(m=>m&&m.scope==="reading"&&(m.quote||/【原文/.test(m.content||""))).map(m=>({text:(m.quote||"").trim()||String(m.content).split("\n").slice(1,3).join(""),src:`${m.book||""} ${m.chapter||""}`.trim()}));
  const fromBm=getBms().map(b=>({text:b.excerpt||"",src:`${b.bookTitle||""} ${b.chapTitle||""}`.trim()}));
  const seen=new Set();return [...fromMem,...fromBm].filter(q=>q.text&&q.text.length>=4&&!seen.has(q.text)&&seen.add(q.text));
}
function openQuoteWall(){
  const list=quoteList();
  if(!list.length)return openTool("✨ 金句摘抄墙",'<div style="padding:16px;color:var(--mu)">暂无摘抄。选中文字点「💾 存原文」或「🃏 存记忆卡」后，这里会自动汇总。</div>');
  const today=list[new Date().getDate()%list.length];
  window._quoteList=list;
  openTool("✨ 金句摘抄墙",`<div style="background:rgba(2,132,199,.1);border-radius:8px;padding:12px;margin-bottom:12px"><div style="font-size:12px;color:#0369a1;font-weight:700">🌅 今日金句</div><div style="font-size:15px;line-height:1.7;margin-top:4px">${esc(today.text)}</div><div style="font-size:12px;color:var(--mu)">${esc(today.src)}</div></div>`+list.map((q,i)=>`<div style="border-bottom:1px dashed var(--bd);padding:9px 0"><div style="line-height:1.7">${esc(q.text)}</div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:var(--mu)">${esc(q.src)}</span><button class="btn" style="padding:2px 8px;font-size:11px" onclick="copyQuote(${i})">📋 复制</button></div></div>`).join(""));
}
function copyQuote(i){const q=(window._quoteList||[])[i];if(!q)return;navigator.clipboard?.writeText(q.text+(q.src?`\n——${q.src}`:"")).then(()=>toast("📋 已复制")).catch(()=>alert(q.text));}
async function openEntityCard(){
  let word=(getSelectedText()||"").trim();
  if(!word||word.length>30){word=(prompt("输入人名或概念（如：韩信、矛盾论）：",word.slice(0,10))||"").trim();}
  if(!word)return;
  let cache={};try{cache=JSON.parse(localStorage.getItem(LS_ENTITY)||"{}");}catch(e){}
  if(cache[word])return openTool("👤 "+word,`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(cache[word])}</div><div style="font-size:11px;color:var(--mu);margin-top:6px">本地缓存</div>`);
  toolLoading("人物/概念卡片");
  try{
    const ans=await aiPlain(`简述「${word}」（结合《${BOOKS[curBookId].short}》语境）：【是谁/是什么】一两句；【关键事迹/核心含义】3条；【关联人物/概念】列出并简述关系。`);
    cache[word]=ans;try{localStorage.setItem(LS_ENTITY,JSON.stringify(cache));}catch(e){}
    openTool("👤 "+word,`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(ans)}</div>`);
  }catch(e){toolErr(e);}
}
function openOneLine(){
  openTool("✍️ 读后一句话总结",`<div style="font-size:13px;color:var(--mu);margin-bottom:8px">《${esc(BOOKS[curBookId].short)}·${esc(curChapters[curChapIdx]?.title||"")}》读完，用一句话写下收获：</div><textarea class="inp" id="oneLineInp" rows="3" style="width:100%" placeholder="例如：先分清主要矛盾，改纸先抓最影响质量的那一个问题。"></textarea><div style="margin-top:10px;display:flex;gap:6px"><button class="btn p" onclick="submitOneLine()">✨ AI 润色并保存</button><button class="btn" onclick="openMonthSummary()">📅 本月总结</button></div>`);
}
async function submitOneLine(){
  const v=($("oneLineInp")?.value||"").trim();if(!v)return toast("先写一句话");
  toolLoading("润色总结");
  try{
    const ans=await aiPlain(`把这句读书收获润色成一句有力、好记的话（只输出润色后的一句，不要解释）：${v}`);
    writeReadingMemory(`${BOOKS[curBookId].short}·一句话总结`,bookCat(),`【我的原话】${v}\n【润色】${ans.trim()}`,"");
    openTool("✍️ 已保存",`<div style="font-size:15px;line-height:1.8">${esc(ans.trim())}</div><div style="font-size:12px;color:var(--mu);margin-top:6px">已存入记忆本，可在「📅 本月总结」查看。</div>`);
  }catch(e){toolErr(e);}
}
function openMonthSummary(){
  const now=new Date(),ym=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
  const list=readAllMems().filter(m=>m&&m.scope==="reading"&&/一句话总结/.test(m.title||"")&&String(m.date||"").startsWith(ym));
  openTool("📅 本月一句话总结",list.length?list.map(m=>`<div style="border-bottom:1px dashed var(--bd);padding:9px 0"><div style="font-size:12px;color:var(--mu)">${esc(m.date||"")} · ${esc(m.book||"")} ${esc(m.chapter||"")}</div><div style="white-space:pre-wrap;line-height:1.7">${esc(m.content||"")}</div></div>`).join(""):'<div style="padding:16px;color:var(--mu)">本月还没有一句话总结，读完一章点「✍️ 一句话总结」写第一条。</div>');
}

/* ============ 主题 / 样式 / 统一设置 ============ */
function setReadStyle(st){cfg.readStyle=st;saveCfg();applyPrefs();if(curChapText)$("articleBody").innerHTML=renderMarkdown(curChapText);}
function applyPrefs(){
  document.documentElement.style.setProperty("--fs",cfg.fs+"px");
  const c=[]; if(cfg.theme==="night")c.push("th-night");else if(cfg.theme==="day")c.push("th-day");
  if(cfg.readStyle==="orig")c.push("zz-only-orig");else if(cfg.readStyle==="trans")c.push("zz-only-trans");
  if(document.documentElement.classList.contains("drawer-open"))c.push("drawer-open");
  document.body.className=c.join(" ");
  $("thBtn").textContent=cfg.theme==="night"?"🌙 夜间":(cfg.theme==="day"?"☀️ 日间":"📜 护眼");
  $("ttsRateBtn").textContent=(cfg.ttsRate||1)+"x";
  ["card","orig","trans","plain"].forEach(k=>{const b=$("st_"+k);if(b)b.className="btn "+(cfg.readStyle===k?"p":"");});
}
function chgFs(d){cfg.fs=Math.max(14,Math.min(24,(cfg.fs||17)+d));saveCfg();applyPrefs();}
function cycleTheme(){const arr=["warm","day","night"];cfg.theme=arr[(arr.indexOf(cfg.theme)+1)%arr.length];saveCfg();applyPrefs();}
function togToc(f){const el=$("tocDrawer"),mk=$("mask"),on=typeof f==="boolean"?f:!el.classList.contains("open");el.classList.toggle("open",on);mk.classList.toggle("on",on);syncScrollLock();syncBackGuard();}

function rdVersionText(){return (window.APP_VERSION?"V"+window.APP_VERSION:"V17.37");}
function rdBuildSettings(){
  let p=document.getElementById("rdSetPanel");
  if(p)return p;
  p=document.createElement("div");
  p.id="rdSetPanel";p.className="rdset-mbk hidden";
  p.innerHTML=`
  <div class="rdset-md">
    <div class="rdset-hd"><h3>⚙️ 设置 · 书源 / AI配置 / 云同步</h3><button onclick="closeSettings()" aria-label="关闭">✕</button></div>
    <div class="rdset-bd">
      <div class="rdset-sec">
        <b>📚 书源仓库</b>
        <div class="rdset-row">
          <input class="inp" id="rdSetOwner" name="rd_cfg_owner" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github 用户名" style="flex:1;min-width:130px" />
          <select class="inp" id="rdSetMode" style="max-width:130px">
            <option value="github">GitHub 源</option><option value="local">仅本地</option>
          </select>
        </div>
        <div class="rdset-row" style="margin-top:7px">
          <button class="btn p" onclick="rdSetSave()">保存并重新加载</button>
          <button class="btn" onclick="document.getElementById('rdSetBook').click()">📂 导入本地书</button>
          <input type="file" id="rdSetBook" accept=".md,.txt" style="display:none" onchange="importLocalBook(event)" />
        </div>
      </div>
      <div class="rdset-sec">
        <b>🤖 AI 配置中心（精读模型 + 中转通道）</b>
        <div class="hint" id="rdSetModelNow">读取中...</div>
        <div class="rdset-row" style="margin-top:7px">
          <button class="btn pm" onclick="closeSettings();if(window.AIRouter)AIRouter.openCenter('chan')">🔑 打开 AI 配置中心</button>
          <button class="btn a" onclick="closeSettings();openRdAiCfg()">🔄 切换精读模型</button>
          <button class="btn" onclick="rdCloudSync(true)">☁️ 立即同步</button>
        </div>
        <div class="hint" style="margin-top:6px" id="rdSetSyncState">同步状态：未检测</div>
      </div>
      <div class="rdset-sec">
        <b>💾 全量数据（含记忆本、打卡、AI 配置与进度）</b>
        <div class="rdset-row" style="margin-top:6px">
          <button class="btn p" onclick="rdExportAll()">📦 全量导出</button>
          <button class="btn a" onclick="document.getElementById('rdSetImp').click()">📥 全量导入</button>
          <input type="file" id="rdSetImp" accept=".json" style="display:none" onchange="rdImportAll(event)" />
        </div>
        <div class="hint" style="margin-top:6px" id="rdSetDataNum">—</div>
      </div>
      <div class="rdset-sec">
        <b>🏷 版本</b>
        <div class="hint">当前版本：<span id="rdSetVer">—</span></div>
        <div class="rdset-row" style="margin-top:7px">
          <button class="btn d" onclick="rdClearChapterCache()">🧹 清空章节缓存</button>
        </div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(p);
  p.addEventListener("click",(e)=>{if(e.target===p){try{closeSettings();}catch(_){}}});
  return p;
}
function rdApplySetPanelStyle(p){
  if(!p)return;
  p.style.cssText="position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(15,23,42,.58);overflow:hidden;touch-action:manipulation";
  const md=p.querySelector(".rdset-md");
  if(md){md.style.cssText="background:#fff;color:#0f172a;width:min(560px,100%);max-width:100%;max-height:min(80vh,80dvh);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 48px rgba(2,6,23,.35)";}
  const hd=p.querySelector(".rdset-hd");
  if(hd){hd.style.flexShrink="0";hd.style.position="sticky";hd.style.top="0";hd.style.zIndex="3";}
  const cb=p.querySelector(".rdset-hd button");
  if(cb){cb.style.flexShrink="0";cb.style.minWidth="34px";cb.style.minHeight="34px";cb.style.touchAction="manipulation";}
  const bd=p.querySelector(".rdset-bd");
  if(bd){bd.style.flex="1";bd.style.minHeight="0";bd.style.overflowY="auto";bd.style.overscrollBehavior="contain";bd.style.webkitOverflowScrolling="touch";}
}
function rdClearResidue(){
  try{
    const tocOpen=$("tocDrawer")&&$("tocDrawer").classList.contains("open");
    if(!tocOpen){const mk=$("mask");if(mk)mk.classList.remove("on");}
    if(!hasOpenLayer()){
      document.documentElement.classList.remove("rd-lock");
      document.documentElement.style.removeProperty("--rd-lock-y");
      _rdLocked=false;
    }
    document.body.classList.remove("bar-hide");
  }catch(e){}
}
function openSettings(){
  try{
    rdClearResidue();
    const p=rdBuildSettings();
    if(!p)throw new Error("面板节点创建失败");
    try{$("rdSetOwner").value=cfg.owner||"gunian1011";}catch(e){}
    try{$("rdSetMode").value=cfg.mode||"github";}catch(e){}
    try{$("rdSetVer").textContent=rdVersionText();}catch(e){}
    try{
      const c=getAiCfg(), via=window.AIRouter?AIRouter.statusText("reader"):"直连";
      $("rdSetModelNow").textContent=`精读模型：${c.mod} ｜ 通道：${via} ｜ ${c.key?"Key✓":"未填Key"}`;
      const rd=readAllMems().filter(x=>x&&x.scope==="reading").length, pp=readAllMems().length-rd, ck=(JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]")||[]).length;
      $("rdSetDataNum").textContent=`阅读记忆 ${rd} 条 · 造纸记忆 ${pp} 条 · 打卡 ${ck} 条 · 书签 ${getBms().length} 条`;
    }catch(e){}
    rdApplySetPanelStyle(p);
    p.classList.remove("hidden");
    syncScrollLock();syncBackGuard();
  }catch(e){
    try{toast("设置面板打开失败");}catch(_){}
  }
}
function closeSettings(){const p=document.getElementById("rdSetPanel");if(p)p.classList.add("hidden");syncScrollLock();syncBackGuard();}
document.addEventListener("keydown",(e)=>{
  if(e.key!=="Escape"&&e.keyCode!==27)return;
  if(_lay("rdSetPanel")){try{closeSettings();}catch(_){}e.preventDefault();}
},true);
function rdSetSave(){
  cfg.owner=($("rdSetOwner").value||"").trim()||"gunian1011";
  cfg.mode=$("rdSetMode").value||"github";
  saveCfg();
  closeSettings();
  toast("✅ 书源已保存，正在重新加载");
  switchBook(curBookId);
}
async function rdClearChapterCache(){
  if(!confirm("清空本地章节缓存？下次打开重新从仓库拉取。"))return;
  try{const db=await initRDB();if(db)db.close();indexedDB.deleteDatabase("PaperMillReader_DB");}catch(e){}
  toast("🧹 已清空章节缓存，正在重载");
  setTimeout(()=>location.reload(),500);
}

/* ============ 云同步 ============ */
function rdSyncPatch(){
  const enc=(()=>{try{return localStorage.getItem("sop_gai_cfg_enc")||"";}catch(e){return "";}})();
  let ck=[];try{ck=JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]");}catch(e){}
  const pin=(()=>{try{return localStorage.getItem("sop_ai_sync_pin")||"";}catch(e){return "";}})();
  return {
    memories: readAllMems(),
    checkins: ck,
    aiCfgEnc: enc,
    aiRouter: (!pin&&window.AIRouter)?AIRouter.exportSyncData():undefined,
    readerProgress: getProg(),
    readerBookmarks: getBms(),
    readerCfg: cfg,
    ver: window.APP_VERSION||""
  };
}
function rdApplyCloud(d){
  if(!d||typeof d!=="object")return;
  if(Array.isArray(d.memories)){try{localStorage.setItem(MEM_KEY,JSON.stringify(d.memories));}catch(e){}}
  if(Array.isArray(d.checkins)){try{localStorage.setItem("sop_checkins_v1",JSON.stringify(d.checkins));}catch(e){}}
  if(d.aiRouter&&window.AIRouter){try{AIRouter.importSyncData(d.aiRouter);}catch(e){}}
  if(d.aiCfgEnc){try{localStorage.setItem("sop_gai_cfg_enc",d.aiCfgEnc);}catch(e){}}
  if(d.readerProgress&&typeof d.readerProgress==="object"){try{setProg(d.readerProgress);}catch(e){}}
  if(Array.isArray(d.readerBookmarks)){try{setBms(d.readerBookmarks);}catch(e){}}
  if(d.readerCfg&&typeof d.readerCfg==="object"){try{localStorage.setItem(LS_CFG,JSON.stringify(d.readerCfg));}catch(e){}}
}
async function rdCloudSync(manual){
  const st=document.getElementById("rdSetSyncState");
  if(!window.SOP_SYNC){ if(st)st.textContent="同步状态：同步内核未加载"; if(manual)toast("同步内核未加载"); return null; }
  if(!SOP_SYNC.hasSb()&&!SOP_SYNC.hasGist()){ if(st)st.textContent="同步状态：未配置云端"; if(manual)toast("请先在台账页配置云同步地址"); return null; }
  if(st)st.textContent="同步状态：探测中…";
  try{
    const r=await SOP_SYNC.syncPatch(rdSyncPatch());
    if(r.action==="same"){
      if(r.probeHit){
        if(st)st.textContent="同步状态：探测命中·未拉取（云端无变动）";
        if(manual)toast("☁️ 云端无变动，已跳过");
      }else{
        if(st)st.textContent="同步状态：内容一致，已跳过";
        if(manual)toast("☁️ 两边一致，无需同步");
      }
      return r;
    }
    if(r.action==="pull"||r.action==="merge"){
      rdApplyCloud(r.data||{});
      renderToc(); rRdMem(); if(typeof renderAiMsgs==="function")renderAiMsgs();
    }
    const msgMap={
      upload:"仅本机有改动，已上传云端",
      pull:"仅云端有改动，已拉取到本机",
      merge:r.conflicts?`两边都有改动，按条目合并（冲突 ${r.conflicts} 处）`:"两边都有改动，已合并并上传",
      none:r.reason||"未同步"
    };
    const msg=msgMap[r.action]||"已同步";
    const tag=r.probeHit?"探测命中·未拉取":(r.fetched?"已拉取":"未拉取");
    if(st)st.textContent="同步状态："+tag+" · "+msg+" · "+new Date().toLocaleTimeString();
    if(manual||r.action==="merge")toast("☁️ "+msg);
    return r;
  }catch(e){
    if(st)st.textContent="同步状态：失败 "+(e.message||"");
    if(manual)toast("同步失败："+(e.message||"网络异常"));
    return null;
  }
}

async function rdExportAll(){
  let bundle={};
  try{
    if(window.mkBundle&&window.dbAll) bundle=await window.mkBundle(await window.dbAll(),"export");
  }catch(e){bundle={};}
  Object.assign(bundle,{
    __full:1,
    memories:readAllMems(),
    checkins:(()=>{try{return JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]");}catch(e){return [];}})(),
    aiRouter:window.AIRouter?AIRouter.exportSyncData():undefined,
    aiCfg:(()=>{try{return JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");}catch(e){return {};}})(),
    aiCfgEnc:localStorage.getItem("sop_gai_cfg_enc")||"",
    readerProgress:getProg(), readerBookmarks:getBms(), readerCfg:cfg,
    author:"经典精读", exportAt:new Date().toISOString(), version:window.APP_VERSION||"17.37"
  });
  const d=new Date(),fn=`经典精读全量备份_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}_V${window.APP_VERSION||"17.37"}.json`;
  const blob=new Blob([JSON.stringify(bundle,null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("📦 全量备份已导出："+fn);
}
function rdImportAll(ev){
  const f=ev.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=async v=>{
    let p={};try{p=JSON.parse(String(v.target.result||"{}"));}catch(e){toast("❌ 文件不是合法 JSON");return;}
    const isFull=p.__full||p.__bundle||Array.isArray(p.memories)||Array.isArray(p.checkins);
    if(!isFull){toast("❌ 不是全量备份文件");return;}
    if(!confirm("导入会与本机数据合并，继续？"))return;
    if(Array.isArray(p.memories)&&window.SOP_SYNC){
      const mg=SOP_SYNC.mergeArr(readAllMems(),p.memories,["id"]);
      localStorage.setItem(MEM_KEY,JSON.stringify(mg.list));
    }else if(Array.isArray(p.memories)){
      localStorage.setItem(MEM_KEY,JSON.stringify(p.memories));
    }
    if(Array.isArray(p.checkins)){
      let local=[];try{local=JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]");}catch(e){}
      const mg=window.SOP_SYNC?SOP_SYNC.mergeArr(local,p.checkins,["id"]):{list:p.checkins.concat(local)};
      localStorage.setItem("sop_checkins_v1",JSON.stringify(mg.list));
    }
    if(p.aiRouter&&window.AIRouter){try{AIRouter.importSyncData(p.aiRouter);}catch(e){}}
    if(p.aiCfgEnc){try{localStorage.setItem("sop_gai_cfg_enc",p.aiCfgEnc);}catch(e){}}
    if(p.aiCfg&&typeof p.aiCfg==="object"){try{localStorage.setItem("sop_gai_cfg",JSON.stringify(p.aiCfg));}catch(e){}}
    if(p.readerProgress){try{setProg(p.readerProgress);}catch(e){}}
    if(Array.isArray(p.readerBookmarks)){try{setBms(p.readerBookmarks);}catch(e){}}
    if(p.readerCfg){try{localStorage.setItem(LS_CFG,JSON.stringify(p.readerCfg));}catch(e){}}
    if((p.docs||p.sheets||p.__bundle)&&typeof window.applyBundle==="function"){
      try{await window.applyBundle(p,true);}catch(e){}
    }
    try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
    closeSettings();
    toast("📥 全量数据已导入，正在刷新");
    setTimeout(()=>location.reload(),600);
  };
  r.readAsText(f,"UTF-8");ev.target.value="";
}
function saveSettings(){cfg.owner=$("cfgOwner").value.trim()||"gunian1011";cfg.mode=$("cfgMode").value;saveCfg();cls("setModal");switchBook(curBookId);}
function importLocalBook(e){
  const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=v=>{const txt=String(v.target.result||"");curChapters=splitDaoDeJing(txt);if(curChapters.length===1&&curChapters[0].id==="ddj_all")curChapters=[{id:"loc_"+Date.now(),title:f.name.replace(/\.(md|txt)$/i,""),content:txt}];$("curBookTitle").textContent="本地导入："+f.name;renderToc();loadChapter(0,0);cls("setModal");toast("已导入并打开本地书籍");};
  r.readAsText(f,"UTF-8");e.target.value="";
}

/* ============ 阅读工具二：注释/导图/跨书/复习/统计/批注/陪读 ============ */
const LS_GLOSS="sop_reader_gloss_v1",LS_REVIEW="sop_reader_review_v1",LS_STATS="sop_reader_stats_v1",LS_NOTES="sop_reader_notes_v1";
function lsJson(k,d){try{return JSON.parse(localStorage.getItem(k)||"")||d;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function dayStr(d){d=d||new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function addDays(ds,n){const d=new Date(ds+"T12:00:00");d.setDate(d.getDate()+n);return dayStr(d);}

/* 1 生词/典故注释 */
async function openGloss(){
  let word=(getSelectedText()||"").trim();
  if(!word||word.length>40){word=(prompt("输入要注释的词/典故：",word.slice(0,12))||"").trim();}
  if(!word)return;
  const cache=lsJson(LS_GLOSS,{});
  if(cache[word])return openTool("📖 "+word,`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(cache[word])}</div><div style="font-size:11px;color:var(--mu);margin-top:6px">本地缓存</div>`);
  toolLoading("注释生成");
  try{
    const ans=await aiPlain(`注释「${word}」（结合《${BOOKS[curBookId].short}》语境）：【释义】大白话讲清；【出处】典故/原文出处，不确定就说不确定；【例句】一个古文或现代例句并简译。`);
    cache[word]=ans;lsSet(LS_GLOSS,cache);
    openTool("📖 "+word,`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(ans)}</div>`);
  }catch(e){toolErr(e);}
}

/* 3 章节思维导图 */
async function openMindMap(){
  const txt=getCleanBodyText(3000);if(!txt)return toast("请先打开一章");
  toolLoading("生成思维导图");
  try{
    const ans=await aiPlain(`把下面《${BOOKS[curBookId].short}·${curChapters[curChapIdx]?.title||""}》拆成思维导图式的树形文本：第一行是中心论点，下面用缩进和 ├─ └─ 分支展开论据/分论点，最后单列【结论】。只输出树形文本，不要解释。\n正文：\n${txt}`);
    window._lastMap=ans;
    openTool("🧠 本章思维导图",`<pre style="white-space:pre-wrap;font-size:13px;line-height:1.7;font-family:inherit">${esc(ans)}</pre><button class="btn p" onclick="saveMindMap()">💾 存入记忆本</button>`);
  }catch(e){toolErr(e);}
}
function saveMindMap(){if(!window._lastMap)return;writeReadingMemory(`${BOOKS[curBookId].short}·思维导图`,bookCat(),window._lastMap,"");cls('toolModal');}

/* 4 跨书对照 */
function openCrossBook(){
  openTool("🔀 跨书对照",`<div style="font-size:13px;color:var(--mu);margin-bottom:8px">输入一个主题，AI 并排讲三本书各自的观点与异同：</div><input class="inp" id="crossInp" style="width:100%" placeholder="例如：用人、矛盾、顺势、修身" onkeydown="if(event.key==='Enter')submitCross()"><div style="margin-top:10px"><button class="btn p" onclick="submitCross()">🔀 开始对照</button></div><div id="crossResult" style="margin-top:12px"></div>`);
}
async function submitCross(){
  const v=($("crossInp")?.value||"").trim();if(!v)return toast("先输入主题");
  $("crossResult").innerHTML="⏳ AI 对照中…";
  try{
    const ans=await aiPlain(`围绕主题「${v}」，并排讲三本书的观点：【毛泽东选集】核心观点+代表说法；【资治通鉴】核心观点+代表事例；【道德经】核心观点+代表原文；最后【异同】三者相同与不同之处，各一两句。`);
    window._lastCross={v,ans};
    $("crossResult").innerHTML=`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(ans)}</div><button class="btn p" style="margin-top:10px" onclick="saveCross()">💾 存入记忆本</button>`;
  }catch(e){$("crossResult").innerHTML=`<span style="color:#b91c1c">❌ ${esc(e.message||e)}，请检查 AI 配置后重试。</span>`;}
}
function saveCross(){const d=window._lastCross;if(!d)return;writeReadingMemory(`跨书对照·${d.v}`,"其他",d.ans,"");cls('toolModal');}

/* 5 复习提醒（遗忘曲线 1/3/7/15 天） */
const REVIEW_GAPS=[1,3,7,15];
function reviewCards(){
  const sched=lsJson(LS_REVIEW,{}),today=dayStr();
  const cards=readAllMems().filter(m=>m&&m.scope==="reading"&&/记忆卡/.test(m.title||""));
  let dirty=false;
  cards.forEach(m=>{if(!sched[m.id]){sched[m.id]={stage:0,next:addDays(m.date||today,1)};dirty=true;}});
  if(dirty)lsSet(LS_REVIEW,sched);
  return {sched,due:cards.filter(m=>sched[m.id].next<=today)};
}
function refreshReviewBanner(){
  const b=$("reviewBanner");if(!b)return;
  const n=reviewCards().due.length;
  b.classList.toggle("hidden",!n);
  if(n)b.textContent=`🔁 今日待复习 ${n} 张记忆卡，点这里开始复习`;
}
let reviewQueue=[],reviewIdx=0,reviewShow=false;
function openReview(){
  reviewQueue=reviewCards().due;reviewIdx=0;reviewShow=false;
  if(!reviewQueue.length)return openTool("🔁 复习",'<div style="padding:16px;color:var(--mu)">🎉 今日没有到期的记忆卡。存新的记忆卡后，会按 1/3/7/15 天提醒复习。</div>');
  renderReviewCard();
}
function renderReviewCard(){
  const m=reviewQueue[reviewIdx];
  if(!m){refreshReviewBanner();return openTool("🔁 复习完成",'<div style="padding:16px">🎉 本轮复习完成！记住的卡片已按遗忘曲线排到下个周期。</div>');}
  const parts=String(m.content||"").split(/\n{2,}/);
  openTool(`🔁 复习 ${reviewIdx+1}/${reviewQueue.length}`,`<div style="font-size:12px;color:var(--mu)">${esc(m.book||"")} ${esc(m.chapter||"")} · ${esc(m.date||"")}</div><div style="white-space:pre-wrap;font-size:14px;line-height:1.8;margin:10px 0">${esc(m.quote||parts[0]||"")}</div>`+(reviewShow?`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.7;border-top:1px dashed var(--bd);padding-top:10px">${esc(parts.slice(1).join("\n\n")||m.content||"")}</div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn p" style="flex:1" onclick="gradeReview(true)">✅ 记住了</button><button class="btn w" style="flex:1" onclick="gradeReview(false)">😵 忘了</button></div>`:`<button class="btn p" onclick="reviewShow=true;renderReviewCard()">👀 看答案</button>`));
}
function gradeReview(ok){
  const m=reviewQueue[reviewIdx];if(!m)return;
  const sched=lsJson(LS_REVIEW,{}),s=sched[m.id]||{stage:0};
  if(ok){s.stage=Math.min(REVIEW_GAPS.length-1,s.stage+1);s.next=addDays(dayStr(),REVIEW_GAPS[s.stage]);}
  else{s.stage=0;s.next=addDays(dayStr(),1);}
  sched[m.id]=s;lsSet(LS_REVIEW,sched);
  reviewIdx++;reviewShow=false;renderReviewCard();
}

/* 6 阅读时长统计 */
let _statChapKey="";
function statTick(){
  if(document.hidden)return;
  const stats=lsJson(LS_STATS,{}),today=dayStr();
  const d=stats[today]||{sec:0,words:0};
  d.sec+=10;
  const key=curBookId+"|"+curChapIdx+"|"+(curChapText||"").length;
  if(curChapText&&key!==_statChapKey){_statChapKey=key;d.words+=getCleanBodyText(0).replace(/\s/g,"").length;}
  stats[today]=d;lsSet(LS_STATS,stats);
}
setInterval(statTick,10000);
function openReadStats(){
  const stats=lsJson(LS_STATS,{}),today=dayStr();
  const fmt=s=>s>=3600?`${Math.floor(s/3600)}小时${Math.round(s%3600/60)}分`:`${Math.round(s/60)}分钟`;
  let wSec=0,wWords=0;
  for(let i=0;i<7;i++){const d=stats[addDays(today,-i)];if(d){wSec+=d.sec||0;wWords+=d.words||0;}}
  let streak=0;for(let i=0;;i++){const d=stats[addDays(today,-i)];if(d&&(d.sec>0||d.words>0))streak++;else if(i===0)continue;else break;}
  const t=stats[today]||{sec:0,words:0};
  openTool("⏱ 阅读统计",`<div style="font-size:14px;line-height:2">📅 今日：${fmt(t.sec||0)} · ${t.words||0} 字<br>🗓 近7天：${fmt(wSec)} · ${wWords} 字<br>🔥 连续打卡：${streak} 天</div><div style="font-size:11px;color:var(--mu);margin-top:6px">时长按阅读页停留累计，字数按打开章节正文累计。</div>`);
}

/* 7 批注 */
function openNote(){
  const txt=getSelectedText();if(!txt)return toast("请先选中一段文字");
  window._noteQuote=txt;
  openTool("✏️ 批注",`<div style="white-space:pre-wrap;font-size:13px;line-height:1.7;background:rgba(2,132,199,.08);border-radius:8px;padding:10px">${esc(txt.slice(0,500))}</div><textarea class="inp" id="noteInp" rows="3" style="width:100%;margin-top:10px" placeholder="写下你的想法…"></textarea><div style="margin-top:10px"><button class="btn p" onclick="saveNote()">💾 保存批注</button></div>`);
}
function saveNote(){
  const v=($("noteInp")?.value||"").trim();if(!v)return toast("先写批注内容");
  const quote=window._noteQuote||"";
  const notes=lsJson(LS_NOTES,[]);
  notes.unshift({id:"note_"+Date.now(),bookId:curBookId,chapIdx:curChapIdx,quote,note:v,date:dayStr()});
  lsSet(LS_NOTES,notes);
  writeReadingMemory(`${BOOKS[curBookId].short}·批注`,bookCat(),`【原文】\n${quote}\n\n【我的批注】\n${v}`,quote);
  cls('toolModal');injectNoteMarks();
}
function injectNoteMarks(){
  const notes=lsJson(LS_NOTES,[]).filter(n=>n.bookId===curBookId&&n.chapIdx===curChapIdx);
  if(!notes.length)return;
  [...$("articleBody").querySelectorAll(".rd-p")].forEach(el=>{
    if(el.querySelector(".note-mark"))return;
    const head=notes.find(n=>n.quote&&el.textContent.includes(n.quote.slice(0,20)));
    if(head){const m=document.createElement("span");m.className="note-mark";m.textContent="✏️ 批注";m.onclick=e=>{e.stopPropagation();openTool("✏️ 我的批注",`<div style="white-space:pre-wrap;font-size:13px;line-height:1.7;background:rgba(2,132,199,.08);border-radius:8px;padding:10px">${esc(head.quote)}</div><div style="white-space:pre-wrap;font-size:14px;line-height:1.8;margin-top:10px">${esc(head.note)}</div><div style="font-size:11px;color:var(--mu)">${esc(head.date||"")}</div>`);};el.appendChild(m);}
  });
}
new MutationObserver(()=>{clearTimeout(window._noteTm);window._noteTm=setTimeout(injectNoteMarks,300);}).observe($("articleBody"),{childList:true});

/* 8 AI 陪读提问 */
let companionHist=[];
function openCompanion(){
  if(!curChapText)return toast("请先打开一章");
  openTool("💬 AI 陪读",`<div style="font-size:12px;color:var(--mu)">围绕《${esc(BOOKS[curBookId].short)}·${esc(curChapters[curChapIdx]?.title||"")}》提问，可连续追问。</div><div id="compMsgs" style="margin:10px 0;display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow-y:auto"></div><div style="display:flex;gap:6px"><input class="inp" id="compInp" style="flex:1" placeholder="这句什么意思？为什么这么说？" onkeydown="if(event.key==='Enter')sendCompanion()"><button class="btn p" onclick="sendCompanion()">发送</button></div>`);
  renderCompanion();
}
function renderCompanion(){
  const box=$("compMsgs");if(!box)return;
  box.innerHTML=companionHist.map(m=>`<div style="align-self:${m.role==="user"?"flex-end":"flex-start"};max-width:88%;background:${m.role==="user"?"#dbeafe":"rgba(2,132,199,.08)"};border-radius:10px;padding:8px 11px;white-space:pre-wrap;font-size:13.5px;line-height:1.7">${esc(m.text)}</div>`).join("");
  box.scrollTop=box.scrollHeight;
}
async function sendCompanion(){
  const inp=$("compInp"),q=(inp?.value||"").trim();if(!q)return;
  inp.value="";companionHist.push({role:"user",text:q},{role:"ai",text:"⏳ 思考中…"});renderCompanion();
  try{
    const hist=companionHist.slice(0,-2).slice(-6).map(m=>(m.role==="user"?"问：":"答：")+m.text).join("\n");
    const ans=await aiPlain(`你是陪读老师，结合本章内容回答问题，讲清道理并联系工作生活，简洁有重点。\n《${BOOKS[curBookId].short}·${curChapters[curChapIdx]?.title||""}》正文节选：\n${getCleanBodyText(2200)}\n${hist?("此前对话：\n"+hist+"\n"):""}问题：${q}`);
    companionHist[companionHist.length-1]={role:"ai",text:ans};
  }catch(e){companionHist[companionHist.length-1]={role:"ai",text:"❌ "+(e.message||e)+"，请检查 AI 配置后重试。"};}
  renderCompanion();
}
setTimeout(refreshReviewBanner,800);


/* ============ 阅读工具三：背景/关键句/辩论/关系/注音 ============ */
const LS_BG="sop_reader_bg_v1",LS_PINYIN="sop_reader_pinyin_v1";
function chapKey(){return curBookId+"|"+(curChapters[curChapIdx]?.id||curChapters[curChapIdx]?.title||curChapIdx);}
function chapName(){return `《${BOOKS[curBookId].short}·${curChapters[curChapIdx]?.title||""}》`;}

/* 1 时代背景卡 */
async function openBackground(){
  if(!curChapText)return toast("请先打开一章");
  const cache=lsJson(LS_BG,{}),k=chapKey();
  const show=(ans,cached)=>{window._lastBg=ans;openTool("🏛 时代背景",`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.8">${esc(ans)}</div>${cached?'<div style="font-size:11px;color:var(--mu);margin-top:6px">本地缓存</div>':""}<div style="margin-top:10px"><button class="btn p" onclick="saveBackground()">💾 存入记忆本</button></div>`);};
  if(cache[k])return show(cache[k],true);
  toolLoading("生成时代背景");
  try{
    const ans=await aiPlain(`讲${chapName()}的时代背景，帮读者读前懂语境，分三部分：【当时局势】写作/事件发生时的社会与政治形势；【针对什么问题】作者写这一章要解决什么问题、批驳什么错误；【作者处境】作者当时的位置、经历与心境。不确定的细节说明不确定，不要编造。\n本章正文节选：\n${getCleanBodyText(1500)}`);
    cache[k]=ans;lsSet(LS_BG,cache);show(ans,false);
  }catch(e){toolErr(e);}
}
function saveBackground(){if(!window._lastBg)return;writeReadingMemory(`${BOOKS[curBookId].short}·时代背景`,bookCat(),window._lastBg,"");cls('toolModal');}

/* 2 关键句标黄 */
async function openKeySentences(){
  const txt=getCleanBodyText(3500);if(!txt)return toast("请先打开一章");
  toolLoading("挑关键句");
  try{
    const ans=await aiPlain(`从下面${chapName()}正文中挑出最重要3-5句，必须逐字摘录原文原句（不要改写、不要加引号），每句一行，只输出原句本身。\n正文：\n${txt}`);
    const sents=ans.split("\n").map(x=>x.replace(/^[\d\.\、\-\*\s]+/,"").replace(/^[「『"“]|["」』”]$/g,"").trim()).filter(x=>x.length>=6).slice(0,5);
    if(!sents.length)throw new Error("AI 未返回关键句，请重试");
    window._keySents=sents;
    let hit=0;
    document.querySelectorAll("#articleBody .rd-p").forEach(p=>{
      sents.forEach(s=>{
        if(p.innerHTML.includes("key-hl"))return;
        const idx=p.textContent.indexOf(s.slice(0,Math.min(30,s.length)));
        if(idx<0)return;
        /* 在文本节点中定位并包裹 mark */
        const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let node;
        while(node=walker.nextNode()){
          const i=node.nodeValue.indexOf(s.slice(0,Math.min(30,s.length)));
          if(i<0)continue;
          const full=node.nodeValue.indexOf(s)>=0?s:node.nodeValue.slice(i);
          const mark=document.createElement("mark");mark.className="key-hl";mark.style.cssText="background:#fde68a;color:inherit;border-radius:3px;padding:0 2px";
          const after=node.splitText(i);after.nodeValue=after.nodeValue.slice(full.length);
          mark.textContent=full;p.insertBefore(mark,after);hit++;break;
        }
      });
    });
    openTool("🖍 本章关键句",`<div style="font-size:12px;color:var(--mu);margin-bottom:8px">已在正文中标黄 ${hit} 处${hit<sents.length?"（其余未匹配到原文，列在下方）":""}，关闭弹窗即可查看。</div>`+sents.map(s=>`<div style="background:#fef9c3;border-radius:8px;padding:9px 11px;margin-bottom:8px;line-height:1.7">${esc(s)}</div>`).join("")+`<div style="display:flex;gap:6px;margin-top:6px"><button class="btn p" onclick="saveKeySents()">🃏 全部存记忆卡</button><button class="btn" onclick="clearKeyHl()">清除标黄</button></div>`);
    const first=document.querySelector("#articleBody .key-hl");if(first)setTimeout(()=>first.scrollIntoView({behavior:"smooth",block:"center"}),300);
  }catch(e){toolErr(e);}
}
function clearKeyHl(){document.querySelectorAll("#articleBody .key-hl").forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));toast("已清除标黄");}
function saveKeySents(){const s=window._keySents||[];if(!s.length)return;s.forEach(x=>writeReadingMemory(`${BOOKS[curBookId].short}·关键句记忆卡`,bookCat(),`【原文】\n${x}\n\n【出处】${chapName()}`,x));cls('toolModal');toast(`🃏 ${s.length} 句已存记忆卡`);}

/* 3 辩论模式 */
let debateHist=[],debateTopic="";
function openDebate(){
  const def=(getSelectedText()||"").trim().slice(0,200);
  debateHist=[];debateTopic="";
  openTool("⚔️ 辩论模式",`<div style="font-size:13px;color:var(--mu);margin-bottom:8px">写下你的观点，AI 持反方跟你辩论，练逻辑与表达。结合${esc(chapName())}。</div><textarea class="inp" id="debateInp" rows="3" style="width:100%" placeholder="例如：我认为先抓主要矛盾不适用于所有情况…">${esc(def)}</textarea><div style="margin-top:10px"><button class="btn p" onclick="startDebate()">⚔️ 开始辩论</button></div><div id="debateBox" style="margin-top:12px"></div>`);
}
function renderDebate(){
  const box=$("debateBox");if(!box)return;
  box.innerHTML=debateHist.map(m=>`<div style="display:flex;justify-content:${m.role==="user"?"flex-end":"flex-start"};margin-bottom:8px"><div style="max-width:88%;padding:9px 12px;border-radius:12px;line-height:1.7;font-size:13.5px;white-space:pre-wrap;${m.role==="user"?"background:#dbeafe":"background:rgba(2,132,199,.09)"}"><strong>${m.role==="user"?"🙋 我":"⚔️ 反方"}</strong>\n${esc(m.text)}</div></div>`).join("")
    +`<div style="display:flex;gap:6px;margin-top:6px"><input class="inp" id="debateReply" style="flex:1" placeholder="回应反方…" onkeydown="if(event.key==='Enter')sendDebate()"><button class="btn p" onclick="sendDebate()">回应</button><button class="btn" onclick="sumDebate()">🏁 总结</button></div><div id="debateSum" style="margin-top:10px"></div>`;
  box.scrollIntoView({block:"end"});
}
async function debateTurn(userText){
  debateHist.push({role:"user",text:userText},{role:"ai",text:"⏳ 反方思考中…"});renderDebate();
  try{
    const hist=debateHist.slice(0,-2).slice(-8).map(m=>(m.role==="user"?"正方：":"反方：")+m.text).join("\n");
    const ans=await aiPlain(`你是辩论反方，针对正方观点提出有力反驳：先指出其逻辑漏洞或前提问题，再给出反例或另一面，最后抛一个问题逼正方回应。语气犀利但不人身攻击，200字内。背景${chapName()}正文节选：\n${getCleanBodyText(1200)}\n${hist?("此前辩论：\n"+hist+"\n"):""}正方最新观点：${userText}`);
    debateHist[debateHist.length-1]={role:"ai",text:ans};
  }catch(e){debateHist[debateHist.length-1]={role:"ai",text:"❌ "+(e.message||e)+"，请检查 AI 配置后重试。"};}
  renderDebate();
}
function startDebate(){const v=($("debateInp")?.value||"").trim();if(!v)return toast("先写下你的观点");debateTopic=v;debateTurn(v);}
function sendDebate(){const inp=$("debateReply"),v=(inp?.value||"").trim();if(!v)return;debateTurn(v);}
async function sumDebate(){
  if(debateHist.length<2)return toast("先辩论一轮");
  const box=$("debateSum");box.innerHTML="⏳ AI 复盘中…";
  try{
    const hist=debateHist.map(m=>(m.role==="user"?"正方：":"反方：")+m.text).join("\n");
    const ans=await aiPlain(`复盘下面这场辩论：【正方逻辑漏洞】逐条指出；【反方逻辑漏洞】逐条指出；【谁更有说服力】及原因；【改进建议】给正方2条表达/逻辑改进。\n${hist}`);
    window._lastDebate=`【辩题】${debateTopic}\n\n${hist}\n\n【AI复盘】\n${ans}`;
    box.innerHTML=`<div style="white-space:pre-wrap;font-size:13.5px;line-height:1.8;border-top:1px dashed var(--bd);padding-top:10px">${esc(ans)}</div><button class="btn p" style="margin-top:8px" onclick="saveDebate()">💾 存入记忆本</button>`;
  }catch(e){box.innerHTML=`<span style="color:#b91c1c">❌ ${esc(e.message||e)}</span>`;}
}
function saveDebate(){if(!window._lastDebate)return;writeReadingMemory(`${BOOKS[curBookId].short}·辩论复盘`,bookCat(),window._lastDebate,"");cls('toolModal');}

/* 5 章节关系图 */
async function openRelations(){
  if(!curChapText)return toast("请先打开一章");
  const prev=curChapters[curChapIdx-1]?.title||"（无）",next=curChapters[curChapIdx+1]?.title||"（无）";
  toolLoading("梳理章节关系");
  try{
    const ans=await aiPlain(`梳理${chapName()}的关系网络，用树形文本（缩进+├─ └─）展示：中心是本章核心思想，分支包括【与上一章「${prev}」的承接】【与下一章「${next}」的铺垫】【与本书其他篇章的呼应】【与其他经典（毛选/资治通鉴/道德经中非本书者）的关联】，每条一句话说清关联。只输出树形文本。\n本章正文节选：\n${getCleanBodyText(1800)}`);
    window._lastRel=ans;
    openTool("🕸 章节关系图",`<pre style="white-space:pre-wrap;font-size:13px;line-height:1.8;font-family:inherit">${esc(ans)}</pre><button class="btn p" onclick="saveRelations()">💾 存入记忆本</button>`);
  }catch(e){toolErr(e);}
}
function saveRelations(){if(!window._lastRel)return;writeReadingMemory(`${BOOKS[curBookId].short}·章节关系`,bookCat(),window._lastRel,"");cls('toolModal');}

/* 8 生僻字拼音注音 */
async function openPinyin(){
  let word=(getSelectedText()||"").trim();
  const cache=lsJson(LS_PINYIN,{});
  if(word&&word.length<=60){
    if(cache[word])return openTool("🔤 注音",`<div style="white-space:pre-wrap;font-size:14px;line-height:1.9">${esc(cache[word])}</div><div style="font-size:11px;color:var(--mu);margin-top:6px">本地缓存</div>`);
    toolLoading("注音中");
    try{
      const ans=await aiPlain(`给下面文字中的生僻字/多音字注音：逐字列出「字（拼音）— 释义」，常见字不用列；若整句有难懂处附一句白话。\n文字：${word}`);
      cache[word]=ans;lsSet(LS_PINYIN,cache);
      openTool("🔤 注音",`<div style="white-space:pre-wrap;font-size:14px;line-height:1.9">${esc(ans)}</div>`);
    }catch(e){toolErr(e);}
    return;
  }
  /* 无选段：本章生僻字批量注音 */
  if(!curChapText)return toast("请先选中文字或打开一章");
  const k="chap|"+chapKey();
  if(cache[k])return openTool("🔤 本章生僻字注音",`<div style="white-space:pre-wrap;font-size:14px;line-height:1.9">${esc(cache[k])}</div><div style="font-size:11px;color:var(--mu);margin-top:6px">本地缓存</div>`);
  toolLoading("扫描本章生僻字");
  try{
    const ans=await aiPlain(`从下面${chapName()}正文中挑出生僻字和易读错的多音字（最多20个），逐行列出「字（拼音）— 本章中的释义」，只输出列表。\n正文：\n${getCleanBodyText(3000)}`);
    cache[k]=ans;lsSet(LS_PINYIN,cache);
    openTool("🔤 本章生僻字注音",`<div style="white-space:pre-wrap;font-size:14px;line-height:1.9">${esc(ans)}</div>`);
  }catch(e){toolErr(e);}
}


applyPrefs();

function rdWelcomeQuote(){
  try{
    if(!window.sopMountWelcomeQuote)return;
    const box=$("articleBody"); if(!box)return;
    if(String(box.innerHTML||"").trim())return;
    box.innerHTML=`<div id="rdWelcome"></div>
      <div style="margin-top:14px;color:var(--mu);font-size:12.5px;line-height:1.9">
        左侧选一章开始精读；也可以在右侧让 AI 用生活/造纸场景讲透一段。
      </div>`;
    sopMountWelcomeQuote(document.getElementById("rdWelcome"),true);
  }catch(e){}
}
switchBook(curBookId);
setTimeout(rdWelcomeQuote,60);
setTimeout(()=>{ if(window.SOP_SYNC&&(SOP_SYNC.hasSb()||SOP_SYNC.hasGist())) rdCloudSync(false); },2500);