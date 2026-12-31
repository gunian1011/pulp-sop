/* reader.js - 经典精读核心逻辑（省流80% Token / 离线听书 / 章内搜词 / 注释弹窗 / 记忆本互通 / 代理同步） */
const $=id=>document.getElementById(id);
const esc=s=>s==null?"":String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function toast(m){const t=$("toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.add("hidden"),2600);}
function cls(id){$(id).classList.add("hidden");syncScrollLock();syncBackGuard();}

const LS_CFG="sop_reader_cfg_v1", LS_PROG="sop_reader_progress_v1", LS_BM="sop_reader_bookmarks_v1", LS_AI="sop_reader_ai_v1", LS_VISITED="sop_reader_visited_v1", MEM_KEY="sop_memories";
const BOOKS={
  zizhitongjian:{id:"zizhitongjian",title:"资治通鉴（文白对照）",short:"资治通鉴",repo:"zizhitongjian",upOwner:"JY0284",branch:"main",upBranch:"main",type:"summary",dir:"chapters",localBase:"./books/zizhitongjian/"},
  daodejing:{id:"daodejing",title:"道德经（译注全本）",short:"道德经",repo:"laozi",upOwner:"tt24h",branch:"main",upBranch:"main",type:"single_ddj",file:"index.md",fallbackFile:"纯原文.md",localBase:"./books/daodejing/"},
  maoxuan:{id:"maoxuan",title:"毛泽东选集（1-5卷）",short:"毛泽东选集",repo:"MaoZeDongAnthology",upOwner:"weiyinfu",branch:"master",upBranch:"master",type:"maoxuan",dir:"src",localBase:"./books/maoxuan/"}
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
    {name:"🧠 方法论+102职场生活案例",ownPath:"mao-knowledge/",localFile:"./mao_method.html",url:"https://btcgallon.github.io/mao-knowledge/",tip:"51张方法论卡+102职场生活案例(放进pulp-sop/mao_method.html或Fork即可自有)"},
    {name:"🖼️ 图文图解+语音版",ownPath:"MaoXuan-Annotated/",url:"https://king-jingxiang.github.io/MaoXuan-Annotated/",tip:"每篇配知识图解大图+语音朗读"},
    {name:"📖 mdBook 原版电子书",ownPath:"MaoZeDongAnthology/",url:"https://weiyinfu.github.io/MaoZeDongAnthology/",tip:"mdBook 原版电子书样式"}
  ]
};
const RD_MOD_GROUPS=[
  /* 与台账 ai_core.js 的 AI_MODEL_GROUPS 保持一致：计费标注统一放在名称末尾 */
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
  /* DeepSeek 走 qnaigc 聚合网关：https://api.qnaigc.com/v1（OpenAI 兼容） */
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
/* V16.26：点一下工具条要「直接出来」，不能先藏再现。
   原来 togToolsBar → showBar() → syncTopMetrics() 会在让位高度变化时补偿滚动位置，
   这个 scrollTo 又触发 onReadScroll，判定成「向下滚」立刻把头部藏起来，900ms 后自动 showBar 再出来，
   于是视觉上就是卡一下、工具条先消失再弹出。现在：点开期间封锁收起判定 + 让位不做滚动补偿 + 一次性量准。 */
let _hideBlockUntil=0;
function blockBarHide(ms){_hideBlockUntil=Date.now()+(ms||700);}
function togToolsBar(){
  toolsOpen=!toolsOpen;
  $("toolsBar").classList.toggle("hidden",!toolsOpen);
  if(toolsOpen){
    blockBarHide(800);
    /* 瞬时回到位：这一下不要 .22s/.18s 的过渡动画，否则看起来就是「先藏起来再慢慢出现」 */
    document.documentElement.classList.add("rd-nofx");
    document.body.classList.remove("bar-hide", "bar-idle");
    showBar();
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ document.documentElement.classList.remove("rd-nofx"); });
    });
  }
  syncTopMetrics(true);          /* true：工具条切换时不补偿滚动，避免被误判成下滑 */
}

/* ============ 滚动锁 & 手机返回键守卫 ============ */
let _rdLocked=false, _rdLockY=0, _ignPop=0;
/* 元素在不在 / 开没开（统一设置面板是动态创建的，用这两个小工具兜住判断） */
function _has(id){return !!document.getElementById(id);}
function _lay(id){const e=document.getElementById(id);return !!e&&!e.classList.contains("hidden");}
function hasOpenLayer(){
  return !$("rdMemModal").classList.contains("hidden")||!$("fnModal").classList.contains("hidden")||!$("rdAiCfgM").classList.contains("hidden")||!$("origSiteModal").classList.contains("hidden")||!$("bmModal").classList.contains("hidden")||!$("setModal").classList.contains("hidden")||!$("aiDrawer").classList.contains("hidden")||$("tocDrawer").classList.contains("open")||_lay("rdSetPanel");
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

/* ============ 手机端整页滚动：下划收起，停顿 0.9s 或上划立刻显示 ============ */
function isMobile(){return window.innerWidth<=960;}
function getScrollTop(){return isMobile()?(window.pageYOffset||document.documentElement.scrollTop||0):($("readerScroll").scrollTop||0);}
function getScrollMax(){if(isMobile())return Math.max(1,document.documentElement.scrollHeight-window.innerHeight);const sc=$("readerScroll");return Math.max(1,sc.scrollHeight-sc.clientHeight);}
function setScrollTop(y){if(isMobile())window.scrollTo(0,y);else $("readerScroll").scrollTop=y;}
/* ============ 顶部实测尺寸：头部真实高度写进 CSS 变量，工具条定位与正文让位共用一处真值 ============ */
/* 真机上头部高度会随「宽度 + 系统字体放大 + 标题换行」变化，所以不用写死的 43/44px，一律实测 */
function syncTopMetrics(skipCompensate){
  try{
    const root=document.documentElement, tb=document.getElementById("topbar"), tls=document.getElementById("toolsBar");
    if(!isMobile()){root.style.removeProperty("--topbar-h");root.style.removeProperty("--rd-top-pad");return;}
    const h=Math.round(tb?tb.getBoundingClientRect().height:0)||44;
    /* 只看工具条有没有被隐藏（.hidden）；下划收起时头部只是位移动画，高度与让位都不变，避免滚动中正文跳动 */
    const toolsOn=!!tls&&!tls.classList.contains("hidden");
    const pad=h+(toolsOn?Math.round(tls.getBoundingClientRect().height):0);
    const prev=parseFloat(root.style.getPropertyValue("--rd-top-pad"))||0;
    root.style.setProperty("--topbar-h",h+"px");
    root.style.setProperty("--rd-top-pad",pad+"px");
    /* 已经滚下去时才改让位高度会把正文整体推移，这里补偿滚动位置，视觉上不跳 */
    if(!skipCompensate&&prev&&Math.abs(pad-prev)>1){
      const y=window.pageYOffset||root.scrollTop||0;
      if(y>10)window.scrollTo(0,Math.max(0,y+(pad-prev)));
    }
  }catch(e){}
}
(function(){
  const bind=()=>{
    syncTopMetrics();
    /* 进页面先清一次可能残留的滚动锁 / 遮罩：上一轮异常退出留下的锁会把整页顶成空白 */
    try{rdClearResidue();}catch(e){}
    /* 字体放大 / 横竖屏 / 标题换行都会改头部高度，用 ResizeObserver 实时跟随 */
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
function showBar(){document.body.classList.remove("bar-hide");syncTopMetrics();/* 头部回来后重新量一次，正文让位跟着工具条是否展开走 */}
function onReadScroll(){
  clearTimeout(scrollTimer); scrollTimer=setTimeout(saveProgressNow,350);
  if(!isMobile()||_rdLocked||document.body.classList.contains("drawer-open")) return;
  /* 刚点开工具条 / 刚被叫回头部的一小段时间内不判定收起，否则会被让位补偿的滚动误伤 */
  if(Date.now()<_hideBlockUntil){ lastY=getScrollTop(); return; }
  clearTimeout(idleBarTimer);
  const y=getScrollTop();
  if(y>60&&y>lastY+6){
    document.body.classList.add("bar-hide");
    /* V16.24：工具条不再被滚动强制关掉——它跟随头部一起淡出，上滑回来即可直接点 */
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
  /* 记忆卡片化：默认折叠，只显示标题/分类/日期/字数/来源/一行摘要，点标题或「展开阅读」展开全文 */
  $("rmList").innerHTML=pool.length?pool.map(m=>{
    const cat=m.cat||m.category||"其他";
    const ops=[];
    if(m.scope==="reading") ops.push({cls:"", label:"🏭 存记忆到造纸", onclick:`copyRdMemToPaper('${esc(m.id)}')`});
    ops.push({cls:"", label:m.pin?"取消置顶":"📌 置顶", onclick:`togRdMemPin('${esc(m.id)}')`});
    ops.push({cls:"a", label:"✏️ 编辑", onclick:`SOP_MEMCARD.edit('${esc(m.id)}','${MEM_KEY}',rRdMem)`});
    ops.push({cls:"d", label:"🗑 删除", onclick:`delRdMem('${esc(m.id)}')`});
    const extra=(m.scope==="reading"&&(m.book||m.chapter))?`<span class="mem-tag" style="background:rgba(2,132,199,.14);color:#0369a1">📖 ${esc(m.book||"")}${m.chapter?" · "+esc(m.chapter):""}</span>`:"";
    if(window.SOP_MEMCARD) return SOP_MEMCARD.html(m, ops, extra);
    return `<div class="mem-card"><div class="mem-hd"><div><strong>${esc(m.title||"未命名")}</strong></div></div><div class="mem-body">${fmtMemBody(m.content||"")}</div></div>`;
  }).join(""):`<div style="padding:24px;text-align:center;color:var(--mu);font-size:13px">暂无记忆记录</div>`;
  /* 学以致用打卡：与阅读记忆同库，随云同步一起走 */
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

async function switchBook(bookId,targetChapIdx,targetScrollPct){
  stopTTS(); curBookId=bookId; cfg.lastBook=bookId; saveCfg();
  $("tab_zz").classList.toggle("on",bookId==="zizhitongjian"); $("tab_dd").classList.toggle("on",bookId==="daodejing"); $("tab_mx").classList.toggle("on",bookId==="maoxuan");
  $("styleSubGrp").style.display=(bookId==="maoxuan")?"none":"inline-flex";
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

/* ============ 章节目录：卡片化 + 卷次分组折叠 + 已读勾选 + 字数/时长 ============ */
const LS_CHARS="sop_chapter_chars_v1";   /* 读过的章节字数缓存：bookId|chapId -> 字数 */
let TOC_GRP_OPEN={};                      /* 分组展开状态（渲染期复用，避免每次重算把折叠状态弹回去） */
function loadChars(){try{return JSON.parse(localStorage.getItem(LS_CHARS)||"{}");}catch(e){return {};}}
function saveChapChars(bookId,chapId,n){
  if(!bookId||!chapId||!n)return;
  try{const m=loadChars();m[bookId+"|"+chapId]=n;localStorage.setItem(LS_CHARS,JSON.stringify(m));}catch(e){}
}
/* 按章节标题推断所属卷次：《资治通鉴》「第X卷 …」、《毛选》「第X卷/第X章」、道德经按 20 章一卷兜底 */
function tocGroupOf(c,i){
  const t=(c&&c.title||"").trim();
  const m=t.match(/^(第[一二三四五六七八九十百零〇0-9]+卷)/);
  if(m)return m[1]+(t.length>m[1].length?" …":"");
  if(curBookId==="maoxuan"){const m2=t.match(/^(第[一二三四五六七八九十]+(?:卷|编|部分|章))/);if(m2)return m2[1];}
  if(curBookId==="daodejing")return "第 "+(Math.floor(i/20)+1)+" 卷（第"+(i+1)+"-"+Math.min(curChapters.length,(Math.floor(i/20)+1)*20)+"章）";
  return "全部章节";
}
function togTocGrp(k){
  const el=document.getElementById("tg_"+k); if(!el)return;
  el.classList.toggle("closed");
  TOC_GRP_OPEN[k]=!el.classList.contains("closed");
}
/* 移动端点章节点完顺手收侧栏，用 try 兜住，避免任何一步抛错把翻页也带崩 */
function gapLoad(i){try{loadChapter(i,0);}catch(e){}try{if(isMobile())togToc(false);}catch(e){}}
function renderToc(){
  const q=($("tocSearch").value||"").trim().toLowerCase(), vis=getVisited(), chars=loadChars();
  let readCnt=0;
  curChapters.forEach(c=>{if(vis[curBookId+"|"+c.id])readCnt++;});
  const pct=curChapters.length?Math.round(readCnt*100/curChapters.length):0;
  $("tocStat").textContent=`📖 本书进度：已读 ${readCnt} / ${curChapters.length} 节（${pct}%）`;
  const bar=$("tocProgBar"); if(bar)bar.style.width=pct+"%";
  /* 先按卷次分组，保持原顺序 */
  const groups=[];const gIdx={};
  curChapters.forEach((c,i)=>{
    const g=tocGroupOf(c,i);
    if(gIdx[g]===undefined){gIdx[g]=groups.length;groups.push({name:g,items:[]});}
    groups[gIdx[g]].items.push({c,i});
  });
  /* 默认只展开「当前章所在分组」，其余折叠；用户手动开过的分组保持其状态 */
  let curGrp=""; const cc=curChapters[curChapIdx]; if(cc)curGrp=tocGroupOf(cc,curChapIdx);
  let html="", shown=0;
  groups.forEach((g,gi)=>{
    const key=curBookId+"#"+gi;
    const hitItems=g.items.filter(({c})=>!q||(c.title||"").toLowerCase().includes(q)||(c.sub||"").toLowerCase().includes(q));
    if(q&&!hitItems.length)return;                         /* 搜索时只留有命中的分组 */
    let open = TOC_GRP_OPEN[key]!==undefined ? TOC_GRP_OPEN[key] : (q?true:(g.name===curGrp||(!curGrp&&gi===0)));
    if(q)open=true;                                        /* 搜索自动展开所属分组 */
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
  $("tocList").innerHTML=shown?html:(q?`<div style="padding:14px;font-size:12px;color:var(--mu)">无匹配章节</div>`:`<div style="padding:14px;font-size:12.5px;color:var(--mu)">目录为空，可点右上「🔁 重试」</div>`);
}

/* ============ 注释提取 + 纯正文提取（大幅省Token） ============ */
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
  /* 读到正文后把字数记进本地缓存，目录里就能显示每章字数与预计时长 */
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
    _recChars(idx,text);   /* 字数落缓存，目录卡片才能显示“≈x 字 / 约 y 分钟” */
    $("chapSub").textContent=`${BOOKS[curBookId].short}${c.sub?" · "+c.sub:""} · 第 ${idx+1}/${curChapters.length} 节 · 正文 ${words} 字 · 约 ${mins} 分钟`;
    try{saveChapChars(curBookId,c.id,words);}catch(e){}
    if($("tocProgBar")){const vis=getVisited();const rd=curChapters.filter(x=>vis[curBookId+"|"+x.id]).length;$("tocProgBar").style.width=(curChapters.length?Math.round(rd*100/curChapters.length):0)+"%";}
    $("cacheBadge").textContent=cached?"📦 本机已缓存":"🌐 在线加载(已缓存)";
    $("articleBody").innerHTML=renderMarkdown(text);
    /* 真机兜底：内容取到了但渲染为空（空串 / 解码异常 / 章节本身无正文）时不能留白板，必须给提示与重试 */
    const _plain=String(text||"").replace(/\s/g,""), _html=String($("articleBody").innerHTML||"").trim();
    if(_plain.length<5||!_html){
      $("articleBody").innerHTML=`<div class="rd-empty-note">⚠️ 本章正文为空，没取到内容（${esc(c.title||"当前章节")}）。${_plain.length<5?"可能是书源该章为空或缓存残缺。":""}
        <div style="margin-top:9px;display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn p" onclick="loadChapter(${idx},0)">🔄 重新加载本章</button>
        </div></div>`;
      $("chapSub").textContent=`${BOOKS[curBookId].short} · 第 ${idx+1}/${curChapters.length} 节 · 正文为空`;
      $("cacheBadge").textContent="";
    }
    setTimeout(()=>{setScrollTop(restorePct>0?Math.round(getScrollMax()*restorePct):0);lastY=getScrollTop();showBar();saveProgressNow();},50);
  }catch(e){
    const _msg=(e&&e.message)?e.message:"未知错误";
    $("articleBody").innerHTML=`<div class="rd-empty-note" style="border-color:#fca5a5;background:#fef2f2;color:#b91c1c">❌ 加载失败：${esc(_msg)}
      <div style="margin-top:9px;display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn p" onclick="loadChapter(${idx},0)">🔄 重试</button>
      </div></div>`;
    $("chapSub").textContent=`${BOOKS[curBookId].short} · 第 ${idx+1}/${curChapters.length} 节 · 加载失败`;
  }
}
function stepChap(d){const n=curChapIdx+d;if(n>=0&&n<curChapters.length)loadChapter(n,0);}

/* ============ 免费离线语音听书（分段朗读，不耗任何 Token） ============ */
let ttsPlaying=false, ttsQueue=[], ttsIdx=0;
function stopTTS(){
  ttsPlaying=false; ttsQueue=[]; ttsIdx=0;
  try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}
  const b=$("ttsBtn"); if(b){b.textContent="🔊 听书";b.className="btn te";}
}
function speakNextChunk(){
  if(!ttsPlaying||ttsIdx>=ttsQueue.length){stopTTS();return;}
  const u=new SpeechSynthesisUtterance(ttsQueue[ttsIdx]);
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
  clean.split(/\n+/).forEach(p=>{
    const s=p.trim(); if(!s)return;
    for(let i=0;i<s.length;i+=160) segs.push(s.slice(i,i+160));
  });
  ttsQueue=segs; ttsIdx=0; ttsPlaying=true;
  $("ttsBtn").textContent="⏹ 停听"; $("ttsBtn").className="btn w";
  speakNextChunk();
}
function toggleTTS(){if(ttsPlaying)stopTTS();else startTTSFromText(getCleanBodyText(0));}
function speakSelected(){const t=getSelectedText();if(t)startTTSFromText(t);}
function cycleTtsRate(){
  const rs=[1,1.25,1.5,0.85], nxt=rs[(rs.indexOf(cfg.ttsRate||1)+1)%rs.length];
  cfg.ttsRate=nxt; saveCfg(); $("ttsRateBtn").textContent=nxt+"x";
  if(ttsPlaying){const curI=ttsIdx, q=ttsQueue.slice();stopTTS();ttsQueue=q;ttsIdx=curI;ttsPlaying=true;$("ttsBtn").textContent="⏹ 停听";$("ttsBtn").className="btn w";speakNextChunk();}
}

/* ============ 章内搜词定位 ============ */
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
    /* 本地已有页面（如 mao_method.html）直接加载，不再发请求探测 GitHub 仓库，省一次往返也不会被墙卡住 */
    if(s.localFile){s.resolvedUrl=new URL(s.localFile,location.href).href;s.isOwn=true;s.localDirect=true;}
    else if(s.ownPath&&owner){const u=`https://${owner}.github.io/${s.ownPath}`;if(await probeUrlOk(u)){s.resolvedUrl=u;s.isOwn=true;}}
  }
  if(origResolved[origCurIdx]&&origResolved[origCurIdx].isOwn)selectOrigSite(origCurIdx); else renderOrigTabs();
}
function closeOrigModal(){$("origSiteModal").classList.add("hidden");$("origFrame").src="about:blank";syncScrollLock();syncBackGuard();}
function renderOrigTabs(){const cur=origResolved[origCurIdx]||origResolved[0];$("origSiteTabs").innerHTML=origResolved.map((s,i)=>`<button class="btn ${i===origCurIdx?"am":""}" onclick="selectOrigSite(${i})">${esc(s.name)}${s.isOwn?" (自有)":""}</button>`).join("")+`<span style="font-size:11.5px;color:#92400e;margin-left:auto">${cur&&cur.isOwn?"✅ 已切到你的 GitHub 仓库":esc(cur?cur.tip:"")}</span>`;}
function selectOrigSite(i){const s=origResolved[i];if(!s)return;origCurIdx=i;$("origSiteTitle").textContent="🗺️ "+BOOKS[curBookId].short+" · "+s.name;$("origExtLink").href=s.resolvedUrl;$("origFrame").src=s.resolvedUrl;renderOrigTabs();}

/* ============ 进度记忆 & 书签 & 段落选中 ============ */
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

/* ============ AI 配置 + 与台账网络插件同步 ============ */
const OFFICIAL_LIST=['https://generativelanguage.googleapis.com','https://api.openai.com','https://api.meta.ai','https://api.deepseek.com','https://api.qnaigc.com','https://open.bigmodel.cn','https://dashscope.aliyuncs.com','https://api.moonshot.cn','https://api.siliconflow.cn'];
/* V16.23 起不再按「国内域名」强制直连：与本页通用代理保持一致 */
function isOfficialUrl(u){const x=String(u||"").trim().toLowerCase();return !x||OFFICIAL_LIST.some(o=>x.indexOf(o)===0);}
function rdInferProv(mod){const m=String(mod||"").trim();if(/^(gpt-|o[134]-)/i.test(m))return{prov:"chatgpt",url:""};if(/^gemini-/i.test(m))return{prov:"gemini",url:""};if(/^muse-/i.test(m))return{prov:"openai",url:"https://api.meta.ai/v1"};if(/^deepseek-(?!ai\/)/i.test(m))return{prov:"openai",url:"https://api.qnaigc.com/v1"};if(/^glm-/i.test(m))return{prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4"};if(/^qwen/i.test(m))return{prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1"};if(/^kimi|moonshot/i.test(m))return{prov:"openai",url:"https://api.moonshot.cn/v1"};return{prov:"openai",url:""};}
function rdBucket(prov,url){if(prov==="gemini")return"gemini";if(prov==="chatgpt")return"chatgpt";try{return new URL(url).host||"openai";}catch(e){return"openai";}}
function getAiCfg(){try{const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}"),prov=c.prov||"gemini",mod=(c.mod||"gemini-3.8-flash").trim(),url=(c.url||rdInferProv(mod).url||"").trim().replace(/\/$/,""),bucket=rdBucket(prov,url),key=((c.keys&&c.keys[bucket])||c.key||"").trim();return{prov,mod,url,key,aiProxy:String(c.aiProxy||"").trim(),aiProxyZhipu:String(c.aiProxyZhipu||"").trim(),aiProxyOff:!!c.aiProxyOff,bucket};}catch(e){return{prov:"gemini",mod:"gemini-3.8-flash",url:"",key:"",aiProxy:"",aiProxyZhipu:"",aiProxyOff:false,bucket:"gemini"};}}
/* 智谱 open.bigmodel.cn 与 Meta Muse api.meta.ai 都不适合浏览器直连：
   通用代理（沿用旧键 aiProxy，旧地址自动继承）覆盖全部供应商；aiProxyZhipu 只作智谱专用覆盖；
   aiProxyOff=1 表示用户显式选了「本机网络直连」（切网络时不再清空地址）。 */
const isZhipuHost=u=>/bigmodel\.cn/i.test(String(u||""));
const isMuseHost=u=>/meta\.ai|muse\.ai/i.test(String(u||""));
const isProxyOnlyHost=u=>isZhipuHost(u)||isMuseHost(u);
function pickRdProxy(cfg,url){const c=cfg||{},u=String(url||c.url||"");if(c.aiProxyOff)return{px:"",src:""};const zp=String(c.aiProxyZhipu||"").trim(),gp=String(c.aiProxy||"").trim();if(isZhipuHost(u)&&zp)return{px:zp,src:"zhipu"};if(gp)return{px:gp,src:"global"};return{px:"",src:""};}
/* 通道短期记忆（5 分钟）：走通就记住，连续失败 2 次或过期就重新探测 */
const RD_ROUTE_TTL=5*60*1000;
let rdRouteMemo={};
function rdRouteKey(url,cfg){const c=cfg||{},h=(()=>{try{return new URL(String(url||c.url||"")).host;}catch(e){return String(url||"").slice(0,40);}})();return h+"|"+String(c.aiProxy||"")+"|"+String(c.aiProxyZhipu||"");}
function rdMemoGet(k){const m=rdRouteMemo[k];if(!m)return null;if(Date.now()-m.ts>RD_ROUTE_TTL){delete rdRouteMemo[k];return null;}return m;}
function rdMemoWin(k,via){if(!k)return;const o=rdRouteMemo[k]||{};rdRouteMemo[k]={via:via,ts:Date.now(),fail:0,failVia:o.failVia||""};try{renderRdLpxBar();}catch(e){}}
function rdMemoFail(k,via){if(!k)return;const m=rdRouteMemo[k]||{via:"",ts:0,fail:0};m.fail=(m.fail||0)+1;m.failVia=via;m.ts=Date.now();if(m.fail>=2)delete rdRouteMemo[k];else rdRouteMemo[k]=m;try{renderRdLpxBar();}catch(e){}}
/* 状态条用：本次走哪条通道 + 上次是否通 */
function rdChanOf(cfg){const c=cfg||{},pk=pickRdProxy(c,c.url),memo=rdMemoGet(rdRouteKey(c.url,c));if(!pk.px)return{cls:isProxyOnlyHost(c.url)?"wn":"",txt:isProxyOnlyHost(c.url)?"直连（会被拦，建议填通用代理）":"直连",px:""};const ok=memo&&memo.via==="proxy",bad=memo&&memo.failVia==="proxy"&&memo.fail>0&&!ok;return{cls:bad?"wn":"",txt:(pk.src==="zhipu"?"智谱专用代理":"通用代理")+(ok?"·可达":bad?"·上次不可达":"·未测"),px:pk.px};}
function applyProxy(ep,px,prov){
  const p=String(px||"").trim();
  if(!p)return ep;
  if(p.includes("{url}"))return p.split("{url}").join(encodeURIComponent(ep));
  let tp="/";const mm=String(ep).match(/^https?:\/\/[^/]+(\/.*)$/);if(mm&&mm[1])tp=mm[1];
  if(p.includes("{path}"))return p.replace("{path}",tp.replace(/^\//,""));
  if(/[?&]url=$/i.test(p))return p+encodeURIComponent(ep);
  const b=p.replace(/\/+$/,"");
  if(/\/api\/paas(\/v\d+)?$/i.test(b))return b+tp.replace(/^\/api\/paas(\/v\d+)?/i,"");
  if(/\/chat\/completions$/i.test(b))return b;
  if(prov==="gemini")return ep.replace("https://generativelanguage.googleapis.com",b+"/gemini");
  if(prov==="chatgpt")return ep.replace("https://api.openai.com",b+"/openai");
  return b+"/?url="+encodeURIComponent(ep);
}
/* 路由计划（最多两条，不重复）：配了代理默认代理优先，不通回退直连；记住「直连更通」就先直连 */
function planRdRoutes(rawEp,cfg,prov){
  const {px,src}=pickRdProxy(cfg,rawEp);
  const proxied=px?applyProxy(rawEp,px,prov):"";
  const hasPx=!!(proxied&&proxied!==rawEp);
  const direct={ep:rawEp,via:"direct",src:""};
  if(!hasPx)return[direct];
  const pr={ep:proxied,via:"proxy",src};
  const memo=rdMemoGet(rdRouteKey(rawEp,cfg));
  if(memo&&memo.via==="direct")return[direct,pr];
  return[pr,direct];
}
/* 该不该换下一条路由：只有完全没连上、或代理自己拒绝/转发失败才换 */
function rdRouteSwitchable(e,rt){
  if(!e||e.name==="AbortError")return false;
  const st=Number(e.status||0);
  if(!st)return true;
  if(rt.via==="proxy"&&(st===403||st===404||st===405||st===407))return true;
  if(rt.via==="proxy"&&st>=500)return true;
  return false;
}
/* 把「连接失败」拆成能动手的几类：每类一句结论 + 一个动作 */
function rdDiagAiErr(e,ctx){
  const c=ctx||{},mod=c.mod||"",cfgUrl=c.url||"",ep=(e&&e.failedEp)||cfgUrl;
  const zhipu=isZhipuHost(cfgUrl)||isZhipuHost(ep);
  const muse=isMuseHost(cfgUrl)||isMuseHost(ep);
  const E=(e instanceof Error)?e:new Error(String(e||"未知错误"));
  const st=Number(E.status||0),txt=String((E.message||"")+" "+(E.raw||"")).slice(0,4000);
  const hasPx=!!pickRdProxy(c,cfgUrl).px;
  const tried=Array.isArray(c.routes)?c.routes.map(r=>r.via==="proxy"?"代理":"直连").join("→"):"";
  const set=(ko,hint,msg)=>{E.ko=ko;if(hint)E.hint=hint;if(msg)E.message=msg;return E;};
  if(E.name==="AbortError"||/超时/.test(String(E.message||"")))return set("timeout","减少正文长度或换更快模型（gemini-3.8-flash / glm-5.3-flash），也可点「🧪 测通用代理」看通道");
  if(!st){
    if(zhipu)return set("cors",hasPx?'代理没生效：浏览器直接打开代理地址应返回 {"ok":true,"worker":"universal"}':'智谱必须走代理：点「📖 部署指引」5 步部署 worker_zhipu.js，地址填进通用代理',`${E.message} —— 智谱不带 CORS 头，浏览器直连必被拦（换 Key 没用）`);
    if(muse)return set("cors",hasPx?"代理不可达：确认代理域名能在浏览器直接打开（只填根域名也行）":"Meta Muse 需要代理：填好通用代理再试（api.meta.ai 直连常被拦）",`${E.message} —— api.meta.ai 没返回任何响应`);
    return set("net",hasPx?"代理不可达：确认代理域名能打开，只填根域名也行":"请求没到服务端：检查网络与 Base URL（是否少 /v1）",`${E.message} —— 未收到响应${tried?"（已试 "+tried+"）":""}`);
  }
  if(st===401||/身份验证失败|令牌已过期|token.*(expired|invalid)|unauthor|invalid.*api.*key|authentication/i.test(txt))return set("key","去平台复制新 Key 粘贴保存（智谱 Key 形如 32位.随机串）",`${E.message} —— Key 无效/过期，或与当前 Base URL 不匹配`);
  if(/1113|1302|1303|余额|欠费|额度不足|insufficient|quota|balance|arrears|billing/i.test(txt)||st===402)return set("balance","充值，或换免费档（Gemini 全系 / glm-4.7-flash）",`${E.message} —— 余额或额度不足`);
  if(st===404||/1211|1213|模型不存在|invalid.*model|model.*not.*(exist|found)|no such model/i.test(txt))return set("model",`网关模型名可能与官方不同：可在「当前使用模型 ID」手改；智谱识图用 glm-5v-turbo / glm-5.4 / glm-4v-plus`,`${E.message} —— 模型「${mod}」不可用`);
  if(st===403||/country|region|territory|地区|not available in your/i.test(txt))return set("region","换代理节点，或改用国内模型（qnaigc 的 DeepSeek / 百炼）");
  if(st===429)return set("rate","等 10 秒再试，或换一个模型");
  if(st>=500)return set("server","稍后重试；反复出现说明代理转发失败");
  return E;
}
/* 精读页的通用代理部署指引（本页不加载 ai_core.js，这里自带一份，内容与台账一致） */
function rdZpGuide(){
  let m=$("rdZpGuideM");
  if(!m){
    m=document.createElement("div");m.id="rdZpGuideM";m.className="mbk hidden";m.style.zIndex="1300";
    m.innerHTML=`<div class="md" style="max-width:760px"><div class="mdh" style="background:linear-gradient(90deg,#7c2d12,#b45309)"><h3>🧩 通用 AI 代理部署指引（Cloudflare Worker · 5 步）</h3><button class="btn" onclick="cls('rdZpGuideM')">✕</button></div>
      <div class="mdb">
        <div class="mb w" style="margin-bottom:8px">实测：<code>open.bigmodel.cn</code> 的响应与 OPTIONS 预检都不带 <code>Access-Control-Allow-Origin</code>，浏览器直连必被跨域拦（不是 Key 问题）。智谱只能经代理中转。</div>
        <ol style="font-size:12.5px;line-height:1.9;padding-left:18px;margin:0">
          <li>打开 <code>https://dash.cloudflare.com</code> 注册/登录</li>
          <li>Workers &amp; Pages → Create → Worker → 起名（如 glm-proxy）→ Deploy</li>
          <li>Edit code，把项目根目录 <code>worker_zhipu.js</code> 全文粘进去 → Deploy</li>
          <li>复制得到的地址（形如 <code>https://glm-proxy.xxx.workers.dev</code>）</li>
          <li>填进本页「智谱专用代理前缀」→ 保存 → 测试连通</li>
        </ol>
        <div style="font-size:12px;color:#64748b;margin-top:6px">自检：浏览器打开 Worker 地址应返回 <code>{"ok":true,"worker":"universal"}</code>。免费额度约 10 万次/天，CORS 与流式都自动处理。</div>
      </div>
      <div class="mdf"><button class="btn" onclick="window.open('https://dash.cloudflare.com/','_blank')">🌐 打开 Cloudflare</button><button class="btn" onclick="cls('rdZpGuideM')">关闭</button></div></div>`;
    document.body.appendChild(m);
  }
  m.classList.remove("hidden");
}
window.openZpGuide=window.openZpGuide||rdZpGuide;
function readLpxStore(){try{return JSON.parse(localStorage.getItem("sop_lpx_v3")||"{}");}catch(e){return {};}}
function renderRdLpxBar(){
  const bar=$("rdLpxBar"),c=getAiCfg(),s=readLpxStore(),ch=rdChanOf(c),cloudOn=!!ch.px,hasCloud=!!(s.cloud&&(s.cloud.url||s.cloud.aiProxy));
  /* 直接把「本次通道 + 是否可达」摆在状态条上，不必点开弹窗 */
  bar.innerHTML=`<span style="font-weight:700;color:${ch.cls==="wn"?"#b45309":"#047857"}">${cloudOn?"☁️ ":"🛜 "}${esc(ch.txt)}</span><span style="flex:1"></span><button type="button" class="btn ${cloudOn?"":"te"}" style="padding:3px 8px;font-size:11.5px" onclick="rdSwitchNet('local')">🏠 本机网络</button>`+(hasCloud?`<button type="button" class="btn ${cloudOn?"am":""}" style="padding:3px 8px;font-size:11.5px" onclick="rdSwitchNet('cloud')">☁️ 云端接口</button>`:`<span style="font-size:11px;color:var(--mu)">（与台账共用）</span>`);
}
function rdSwitchNet(mode){
  let c={};try{c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");}catch(e){}
  const s=readLpxStore();
  if(mode==="cloud"){if(!s.cloud)return toast("台账尚未保存云端配置");c.prov=s.cloud.url&&!isOfficialUrl(s.cloud.url)?(s.cloud.prov||"openai"):(s.cloud.prov||c.prov||"gemini");c.url=s.cloud.url||"";if(s.cloud.aiProxy!==undefined)c.aiProxy=s.cloud.aiProxy;c.aiProxyOff=false;if(s.cloud.mod)c.mod=s.cloud.mod;if(s.cloud.key)c.key=s.cloud.key;}
  /* 本机网络：只关掉代理开关，地址保留，切回云端接口时不用重填 */
  else{const loc=s.local||{},mod=loc.mod||c.mod||"gemini-3.8-flash",inf=rdInferProv(mod);c.prov=loc.prov||inf.prov||"gemini";c.mod=mod;c.url=(c.prov==="openai"&&isOfficialUrl(loc.url||inf.url))?(loc.url||inf.url):"";if(loc.key!==undefined)c.key=loc.key;c.aiProxyOff=true;}
  localStorage.setItem("sop_gai_cfg",JSON.stringify(c)); openRdAiCfg(); renderAiMsgs(); toast(mode==="cloud"?"☁️ 已切到云端接口":"🏠 已切到本机网络");
}
function openRdAiCfg(){const c=getAiCfg();renderRdLpxBar();$("rdModSel").innerHTML=RD_MOD_GROUPS.map(g=>`<optgroup label="${esc(g.label)}">${g.items.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</optgroup>`).join("")+`<option value="">自定义模型...</option>`;$("rdProv").value=c.prov;$("rdMod").value=c.mod;$("rdUrl").value=c.url;$("rdProxy").value=c.aiProxy;if($("rdProxyZhipu"))$("rdProxyZhipu").value=c.aiProxyZhipu||"";$("rdTestMsg").classList.add("hidden");rdTogProv(false);$("rdAiCfgM").classList.remove("hidden");syncScrollLock();syncBackGuard();}
function rdSyncKey(){const p=$("rdProv").value,u=$("rdUrl").value.trim().replace(/\/$/,""),b=rdBucket(p,u);try{const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");$("rdKey").value=(c.keys&&c.keys[b]!==undefined)?c.keys[b]:((c.prov===p&&c.key)?c.key:"");}catch(e){}}
function rdQuickProv(p){$("rdProv").value=p;rdTogProv(true);}
function rdPresetUrl(u,m){$("rdProv").value="openai";$("rdUrl").value=u;if(m)$("rdMod").value=m;rdTogProv(false);rdSyncKey();}
function rdOnModSel(v){if(!v)return;$("rdMod").value=v;const inf=rdInferProv(v);$("rdProv").value=inf.prov;if(inf.url)$("rdUrl").value=inf.url;rdTogProv(false);rdSyncKey();}
function rdTogProv(reset){const p=$("rdProv").value;$("rdUrlBox").classList.toggle("hidden",p!=="openai");if(reset){const def=p==="chatgpt"?"gpt-4o":(p==="gemini"?"gemini-3.8-flash":"deepseek-flash");$("rdMod").value=def;const inf=rdInferProv(def);if(inf.url)$("rdUrl").value=inf.url;}$("rdProxyBox").classList.toggle("hidden",p!=="openai");/* V16.24：智谱专用代理框只在当前真的用智谱时才出现 */$("rdZhipuBox")?.classList.toggle("hidden",!(isZhipuHost($("rdUrl").value.trim())||/^glm-/i.test($("rdMod").value.trim())));const cur=$("rdMod").value.trim(),sel=$("rdModSel");sel.value=[...sel.options].some(o=>o.value===cur)?cur:"";rdSyncKey();}
function rdSaveAi(){let c={};try{c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");}catch(e){}const prov=$("rdProv").value,mod=$("rdMod").value.trim(),url=$("rdUrl").value.trim().replace(/\/$/,""),key=$("rdKey").value.trim(),aiProxy=$("rdProxy").value.trim(),aiProxyZhipu=($("rdProxyZhipu")?.value||"").trim();if(!mod)return toast("请填写模型 ID");if(isZhipuHost(url)&&!aiProxy&&!aiProxyZhipu)toast("⚠ 智谱不支持浏览器直连：通用代理与智谱专用都没填，调用必然失败");const keys=c.keys||{};keys[rdBucket(prov,url)]=key;localStorage.setItem("sop_gai_cfg",JSON.stringify({prov,mod,url,key,aiProxy,aiProxyZhipu,aiProxyOff:false,keys:keys,savedAt:Date.now()}));
  /* 密钥只在 AES 通道里加密成 sop_gai_cfg_enc 上传，明文不出本机 */
  try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
  if(typeof refreshAiCfgEncCache==="function"){try{refreshAiCfgEncCache();}catch(e){}}
  cls("rdAiCfgM");renderAiMsgs();
  toast(`✅ 已切换为 ${mod}`);
  if(window.SOP_SYNC)setTimeout(()=>rdCloudSync(false),1200);}
async function rdTestAi(){
  const m=$("rdTestMsg"),b=$("rdTestBtn"),prov=$("rdProv").value,mod=$("rdMod").value.trim(),url=$("rdUrl").value.trim().replace(/\/$/,""),key=$("rdKey").value.trim(),aiProxy=$("rdProxy").value.trim(),aiProxyZhipu=($("rdProxyZhipu")?.value||"").trim();
  if(!key)return alert("请先填入 API Key");
  const pk=pickRdProxy({url,aiProxy,aiProxyZhipu},url),via=pk.px?`经${pk.src==="zhipu"?"智谱专用代理":"通用代理"}`:"直连";
  b.disabled=true;m.className="";m.style.cssText="display:block;background:#e0f2fe;color:#0369a1;padding:7px 10px;border-radius:6px";m.textContent=`⏳ 测试连接中（${via}，12s 超时）...`;
  const t0=Date.now(),ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
  try{await callPlainOnce("回复 OK",{prov,mod,url,key,aiProxy,aiProxyZhipu},ctl.signal);clearTimeout(tm);
    m.style.cssText="display:block;background:#dcfce7;color:#166534;padding:7px 10px;border-radius:6px";
    m.innerHTML=`✅ 通！耗时 ${Date.now()-t0}ms ｜ ${esc(via)}`;}
  catch(e){clearTimeout(tm);
    const ko=e.ko||"",abort=e.name==="AbortError";
    const head={cors:"跨域被拦（不是 Key 的问题）",key:"Key 无效/过期",balance:"余额或额度不足",model:"模型 ID 不可用",region:"出口地区受限",rate:"频率限制(429)",server:"服务端异常",timeout:"超时",net:"代理/网络不可达"}[ko]||(abort?"超时（12s 未返回）":"连接失败");
    const act=(ko==="cors"||ko==="net"||abort)?`<button class="btn w" style="padding:2px 8px" onclick="rdTestProxy()">🧪 测通用代理</button>`:`<button class="btn" style="padding:2px 8px" onclick="openRdAiCfg()">🔑 改配置</button>`;
    m.style.cssText="display:block;background:#fee2e2;color:#991b1b;padding:7px 10px;border-radius:6px";
    m.innerHTML=`❌ ${head}：${esc(String(abort?"确认代理地址能在浏览器直接打开":(e.message||"")).slice(0,110))}<div style="margin-top:6px">${act}</div>`;}
  finally{b.disabled=false;try{renderRdLpxBar();}catch(e){}}
}
/* 🧪 测试通用代理：两种转发形态各测一次（?url= 与 /gemini 子路径），任一通即算可用 */
function rdProbeOne(ep,label){
  return new Promise(function(resolve){
    const t0=Date.now();
    const ctl=new AbortController(),tm=setTimeout(function(){try{ctl.abort();}catch(e){}},9000);
    fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"glm-4.7-flash",messages:[{role:"user",content:"ping"}],max_tokens:1}),signal:ctl.signal})
      .then(function(r0){clearTimeout(tm);return r0.text().then(function(t){resolve({ok:true,ms:Date.now()-t0,status:r0.status,snippet:String(t||"").slice(0,140),ep:ep,label:label});}).catch(function(){resolve({ok:true,ms:Date.now()-t0,status:r0.status,snippet:"",ep:ep,label:label});});})
      .catch(function(e1){clearTimeout(tm);
        const c2=new AbortController(),t2=setTimeout(function(){try{c2.abort();}catch(e){}},6000);
        fetch(ep,{method:"OPTIONS",signal:c2.signal})
          .then(function(r2){clearTimeout(t2);resolve({ok:true,ms:Date.now()-t0,status:r2.status,snippet:"OPTIONS 预检通过（POST 被上游拒绝，多为模型或 Key 问题）",ep:ep,label:label});})
          .catch(function(){clearTimeout(t2);resolve({ok:false,ms:Date.now()-t0,status:0,snippet:String((e1&&e1.message)||e1||"无法连接").slice(0,140),ep:ep,label:label});});
      });
  });
}
async function rdProbeProxy(px){
  if(!px) return {ok:false,ms:0,status:0,snippet:"没填代理地址"};
  const targetZ="https://open.bigmodel.cn/api/paas/v4/chat/completions";
  const targetG="https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";
  const epZ=applyProxy(targetZ,px,"openai");
  const epG=applyProxy(targetG,px,"gemini");
  const r1=await rdProbeOne(epZ,"?url= 形态");
  if(r1.ok) return r1;
  if(epG&&epG!==epZ){
    const r2=await rdProbeOne(epG,"/gemini 子路径形态");
    if(r2.ok) return r2;
  }
  return r1;
}
async function rdTestProxy(){
  const m=$("rdTestMsg"),px=($("rdProxy")?.value||"").trim();
  if(!m)return;
  if(!px){m.style.cssText="display:block;background:#fff7ed;color:#9a3412;padding:7px 10px;border-radius:6px";m.textContent="先把通用代理地址填进上面的输入框（只填根域名也行），再点测试";return;}
  m.style.cssText="display:block;background:#e0f2fe;color:#0369a1;padding:7px 10px;border-radius:6px";m.textContent="⏳ 正在经代理访问上游…";
  const r=await rdProbeProxy(px);
  if(r.ok){
    m.style.cssText="display:block;background:#dcfce7;color:#166534;padding:7px 10px;border-radius:6px";
    m.innerHTML=`✅ 代理可达 · ${r.ms} ms · HTTP ${r.status} ｜ 通的是 ${esc(r.label||"默认形态")}<div style="font-size:11px;color:#475569;margin-top:3px;word-break:break-all">${esc(String(r.ep||"").slice(0,150))}</div>`;
  }else{
    m.style.cssText="display:block;background:#fee2e2;color:#991b1b;padding:7px 10px;border-radius:6px";
    m.innerHTML=`❌ 不可达（${r.ms} ms）：${esc(r.snippet)}<div style="font-size:11px;margin-top:3px">检查：代理域名能否在浏览器直接打开、Worker 是否部署、是否只填了根域名（会自动补 <code>?url=</code>）</div>`;
  }
}
/* ============ AI 精读（智能省流 + 结构化卡片 + 深度认知） ============ */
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
  const ac=getAiCfg(), pkM=pickRdProxy(ac,ac.url), pxTag=pkM.px?("·"+(pkM.src==="zhipu"?"智谱代理":"代理")):((isZhipuHost(ac.url)?"·⚠未配代理":((ac.url&&!isOfficialUrl(ac.url))?"·中转":"")));
  $("aiModelLbl").textContent=`模型：${ac.mod}${pxTag} ${ac.key?"(已就绪)":"(未填Key)"}`;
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

async function callPlainOnce(prompt,cfgOv,extSig){
  const ac=cfgOv||getAiCfg(); if(!ac.key)throw new Error("请点右上「🔑 换模型」填好 API Key");
  const rawEp=ac.prov==="gemini"
    ?`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ac.mod)}:generateContent?key=${encodeURIComponent(ac.key)}`
    :`${ac.prov==="chatgpt"?"https://api.openai.com/v1":ac.url}/chat/completions`;
  const body=ac.prov==="gemini"
    ?{contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.35,maxOutputTokens:8192}}
    :{model:ac.mod,temperature:0.35,max_tokens:4096,messages:[{role:"user",content:prompt}]};
  const hdr={"Content-Type":"application/json"}; if(ac.prov!=="gemini")hdr["Authorization"]="Bearer "+ac.key;
  const routes=planRdRoutes(rawEp,ac,ac.prov);
  const mkey=rdRouteKey(rawEp,ac);
  /* 自身超时 90 秒：不让页面一直转圈（用户手动停止仍走外部 signal） */
  const own=!(extSig||aiAbortCtl);
  const ownCtl=own?new AbortController():null;
  const tm=own?setTimeout(function(){try{ownCtl.abort();}catch(e){}},90000):null;
  const sig=extSig||(aiAbortCtl?aiAbortCtl.signal:(ownCtl?ownCtl.signal:undefined));
  let lastErr=null;
  try{
    for(let i=0;i<routes.length;i++){
      const rt=routes[i];
      try{
        const r=await fetch(rt.ep,{method:"POST",headers:hdr,body:JSON.stringify(body),signal:sig});
        if(!r.ok){const t=await r.text().catch(()=>"");throw Object.assign(new Error(`HTTP ${r.status}${t?"："+String(t).slice(0,300):""}`),{status:r.status,raw:String(t).slice(0,3000)});}
        const d=await r.json();
        rdMemoWin(mkey,rt.via);   /* 记住走通的通道，5 分钟内优先用它 */
        return ac.prov==="gemini"?(d.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join(""):(d.choices?.[0]?.message?.content||"");
      }catch(e){
        lastErr=e; e.failedVia=rt.via; e.failedEp=rt.ep;
        rdMemoFail(mkey,rt.via);
        const next=routes[i+1];
        if(!next||!rdRouteSwitchable(e,rt)||e.name==="AbortError") throw rdDiagAiErr(e,Object.assign({},ac,{routes}));
      }
    }
    throw rdDiagAiErr(lastErr||new Error("请求失败"),Object.assign({},ac,{routes}));
  }finally{ if(tm) clearTimeout(tm); }
}
async function streamAiCall(prompt,onDelta){
  const ac=getAiCfg(); if(!ac.key)throw new Error("请点右上「🔑 换模型」填好 API Key");
  aiAbortCtl=new AbortController();
  const rawEp=ac.prov==="gemini"
    ?`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ac.mod)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(ac.key)}`
    :`${ac.prov==="chatgpt"?"https://api.openai.com/v1":ac.url}/chat/completions`;
  const routes=planRdRoutes(rawEp,ac,ac.prov);
  const mkey=rdRouteKey(rawEp,ac);
  const sendOnce=async(useJson,ep)=>{
    let body={}; const hdr={"Content-Type":"application/json"};
    if(ac.prov==="gemini"){const gc={temperature:0.35,maxOutputTokens:8192};if(useJson)gc.responseMimeType="application/json";body={contents:[{parts:[{text:prompt}]}],generationConfig:gc};}
    else{hdr["Authorization"]="Bearer "+ac.key;body={model:ac.mod,stream:true,temperature:0.35,max_tokens:4096,messages:[{role:"user",content:prompt}]};}
    const r=await fetch(ep,{method:"POST",headers:hdr,body:JSON.stringify(body),signal:aiAbortCtl.signal});
    if(!r.ok){const t=await r.text().catch(()=>"");throw Object.assign(new Error(`HTTP ${r.status}${t?"："+String(t).slice(0,200):""}`),{status:r.status,raw:String(t).slice(0,3000)});}
    const reader=r.body.getReader(),dec=new TextDecoder(); let buf="",full="";
    while(true){
      const{done,value}=await reader.read();if(done)break;
      buf+=dec.decode(value,{stream:true});const lines=buf.split(/\r?\n/);buf=lines.pop();
      for(const ln of lines){
        const t=ln.trim();if(!t.startsWith("data:"))continue;const p=t.slice(5).trim();if(!p||p==="[DONE]")continue;
        try{const j=JSON.parse(p);const d=ac.prov==="gemini"?((j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("")):(j.choices?.[0]?.delta?.content||"");if(d){full+=d;onDelta(full);}}catch(e){}
      }
    }
    return full;
  };
  let lastErr=null;
  for(let i=0;i<routes.length;i++){
    const rt=routes[i];
    try{
      try{const out0=await sendOnce(true,rt.ep);rdMemoWin(mkey,rt.via);return out0;}
      catch(eInner){
        if(eInner&&eInner.name==="AbortError")throw eInner;
        /* Gemini 不支持 responseMimeType 时退成纯文本再流一次 */
        if(eInner&&eInner.status===400&&ac.prov==="gemini"){const out1=await sendOnce(false,rt.ep);rdMemoWin(mkey,rt.via);return out1;}
        throw eInner;
      }
    }catch(e){
      lastErr=e; e.failedVia=rt.via; e.failedEp=rt.ep;
      rdMemoFail(mkey,rt.via);
      const next=routes[i+1];
      if(!next||!rdRouteSwitchable(e,rt)){
        /* 流式本身不可用时，退回一次性非流式请求（同样带路由与通道记忆）；纯网络故障则直接报诊断 */
        if(e.name==="AbortError") throw rdDiagAiErr(e,Object.assign({},ac,{routes}));
        if(Number(e.status||0)) return await callPlainOnce(prompt,ac);
        throw rdDiagAiErr(e,Object.assign({},ac,{routes}));
      }
    }
  }
  throw rdDiagAiErr(lastErr||new Error("请求失败"),Object.assign({},ac,{routes}));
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
    live.style.color="#b91c1c";live.innerHTML=e.name==="AbortError"?"⏹ 已手动停止":`❌ 请求失败：${esc(e.message)} <button class="btn a" style="padding:2px 8px;margin-left:6px" onclick="openRdAiCfg()">🔑 换模型/切云端</button>`;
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
  /* 阅读记忆原来只落本机，现统一标记为“本机已改”，由 SOP_SYNC 随台账同一通道上传 */
  try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
  if(window.SOP_SYNC) window.SOP_SYNC.markLocal(window.SOP_SYNC.fp(rdSyncPatch()));
  toast("✅ 已存入「记忆本 → 📖 阅读记忆」");
  if(window.__rdAutoSyncTimer)clearTimeout(window.__rdAutoSyncTimer);
  window.__rdAutoSyncTimer=setTimeout(()=>rdCloudSync(false),1800);
}
function saveSelectionQuote(){const txt=getSelectedText();if(!txt)return toast("请先选中段落");const book=BOOKS[curBookId].short,chap=curChapters[curChapIdx]?.title||"";writeReadingMemory(`${book}·${chap.slice(0,18)}`,book,`【原文摘录】\n${txt}`,txt);}
function saveAiToReadingMem(idx,withQuote){const m=loadAiMsgs()[idx];if(!m)return;const book=BOOKS[curBookId].short,chap=curChapters[curChapIdx]?.title||"",st=(!m.struct||hasBrokenJsonInStruct(m.struct))?parseReaderStruct(m.raw||m.text):m.struct,cleanAns=structToPlainText(st,m.text);writeReadingMemory(`${book}·${chap.slice(0,18)}`,book,(withQuote&&m.quote)?`【经典原文】\n${m.quote.slice(0,800)}\n\n${cleanAns}`:cleanAns,m.quote||"");}

/* ============ 主题 / 样式 / 设置 / 导入 ============ */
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
/* ============ 统一设置面板：书源 / 模型 / 云同步 / 数据 / 版本 ============ */
/* 旧版齿轮按钮直接开 #setModal，层级被阅读区盖住、位置也偏，这里改成独立全屏遮罩 + 内部滚动 */
function rdVersionText(){return (window.APP_VERSION?"V"+window.APP_VERSION:"V16.18");}
function rdBuildSettings(){
  let p=document.getElementById("rdSetPanel");
  if(p)return p;
  p=document.createElement("div");
  p.id="rdSetPanel";p.className="rdset-mbk hidden";
  p.innerHTML=`
  <div class="rdset-md">
    <div class="rdset-hd"><h3>⚙️ 设置 · 书源 / 模型 / 云同步</h3><button onclick="closeSettings()" aria-label="关闭">✕</button></div>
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
        <div class="hint" style="margin-top:6px">《道德经》《资治通鉴》《毛选》默认走公开仓库；方法论页已改为加载本地 mao_method.html，不再请求仓库。</div>
      </div>
      <div class="rdset-sec">
        <b>🤖 模型（AI 配置，密钥加密后云同步）</b>
        <div class="hint" id="rdSetModelNow">当前未配置模型</div>
        <div class="rdset-row" style="margin-top:7px">
          <button class="btn pm" onclick="closeSettings();openRdAiCfg()">🔑 打开模型配置</button>
          <button class="btn" onclick="rdCloudSync(true)">☁️ 立即同步</button>
        </div>
        <div class="hint" style="margin-top:6px" id="rdSetSyncState">同步状态：未检测</div>
      </div>
      <div class="rdset-sec">
        <b>💾 全量数据（台账+造纸记忆+阅读记忆+打卡+AI配置+书签进度）</b>
        <div class="rdset-row" style="margin-top:6px">
          <button class="btn p" onclick="rdExportAll()">📦 全量导出</button>
          <button class="btn a" onclick="document.getElementById('rdSetImp').click()">📥 全量导入</button>
          <input type="file" id="rdSetImp" accept=".json" style="display:none" onchange="rdImportAll(event)" />
        </div>
        <div class="hint" style="margin-top:6px" id="rdSetDataNum">—</div>
      </div>
      <div class="rdset-sec">
        <b>🏷 版本</b>
        <div class="hint">当前版本：<span id="rdSetVer">—</span>（版本号由 version.js 的 APP_VERSION 统一下发）</div>
        <div class="rdset-row" style="margin-top:7px">
          <button class="btn d" onclick="rdClearChapterCache()">🧹 清空章节缓存</button>
        </div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(p);
  /* 点遮罩空白处即可关闭（手机上没有 Esc 键），点面板本体不穿透也不关闭 */
  p.addEventListener("click",(e)=>{if(e.target===p){try{closeSettings();}catch(_){}}});
  return p;
}
/* 样式兜底：内联写一遍移动端安全形态，样式表没命中（旧缓存 / 注入失败）也照样能看能点 */
function rdApplySetPanelStyle(p){
  if(!p)return;
  p.style.cssText="position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(15,23,42,.58);overflow:hidden;touch-action:manipulation";
  const md=p.querySelector(".rdset-md");
  if(md){md.style.cssText="background:#fff;color:#0f172a;width:min(560px,100%);max-width:100%;max-height:min(80vh,80dvh);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 48px rgba(2,6,23,.35)";}
  /* 标题栏与关闭按钮永远留在可视区顶部，内容再长也不会把 ✕ 顶出去 */
  const hd=p.querySelector(".rdset-hd");
  if(hd){hd.style.flexShrink="0";hd.style.position="sticky";hd.style.top="0";hd.style.zIndex="3";}
  const cb=p.querySelector(".rdset-hd button");
  if(cb){cb.style.flexShrink="0";cb.style.minWidth="34px";cb.style.minHeight="34px";cb.style.touchAction="manipulation";}
  const bd=p.querySelector(".rdset-bd");
  if(bd){bd.style.flex="1";bd.style.minHeight="0";bd.style.overflowY="auto";bd.style.overscrollBehavior="contain";bd.style.webkitOverflowScrolling="touch";}
}
/* 上一次异常退出可能留下滚动锁 / 遮罩残留：确实没有弹层打开时才清理，避免误伤正在打开的层 */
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
  /* 移动端加固：任何一步出错都只提示，绝不让整页失去响应；面板节点缺失时由 rdBuildSettings 现场重建 */
  try{
    rdClearResidue();
    const p=rdBuildSettings();
    if(!p)throw new Error("面板节点创建失败");
    try{$("rdSetOwner").value=cfg.owner||"gunian1011";}catch(e){}
    try{$("rdSetMode").value=cfg.mode||"github";}catch(e){}
    try{$("rdSetVer").textContent=rdVersionText();}catch(e){}
    try{
      const c=getAiCfg();
      $("rdSetModelNow").textContent=c.mod?`当前模型：${c.mod}${c.url?" @ "+c.url:""}${localStorage.getItem("sop_gai_cfg_enc")?"（已加密上云）":""}`:"当前未配置模型";
      const rd=readAllMems().filter(x=>x&&x.scope==="reading").length, pp=readAllMems().length-rd, ck=(JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]")||[]).length;
      $("rdSetDataNum").textContent=`阅读记忆 ${rd} 条 · 造纸记忆 ${pp} 条 · 打卡 ${ck} 条 · 书签 ${getBms().length} 条`;
    }catch(e){}
    rdApplySetPanelStyle(p);          /* 先兜住样式：固定定位 + 最顶层 + 视口内宽度 + 限高内滚 */
    p.classList.remove("hidden");
    syncScrollLock();syncBackGuard(); /* 打开即锁背景滚动，并登记返回键守卫 */
  }catch(e){
    try{toast("设置面板打开失败，请关掉当前页重新打开");}catch(_){}
  }
}
function closeSettings(){const p=document.getElementById("rdSetPanel");if(p)p.classList.add("hidden");syncScrollLock();syncBackGuard();}
/* Esc 关闭：桌面顺手，手机外接键盘也能用；物理返回键由上面的 popstate 守卫负责 */
document.addEventListener("keydown",(e)=>{
  if(e.key!=="Escape"&&e.keyCode!==27)return;
  if(_lay("rdSetPanel")){try{closeSettings();}catch(_){}e.preventDefault();}
},true);
function rdSetSave(){
  cfg.owner=($("rdSetOwner").value||"").trim()||"gunian1011";
  cfg.mode=$("rdSetMode").value||"github";
  saveCfg();
  if(typeof saveSettings==="function"){try{saveSettings();}catch(e){}}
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

/* ============ 云同步：阅读数据 + 打卡 + AI 配置（同一通道、先比对后动作） ============ */
function rdSyncPatch(){
  const enc=(()=>{try{return localStorage.getItem("sop_gai_cfg_enc")||"";}catch(e){return "";}})();
  let ck=[];try{ck=JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]");}catch(e){}
  return {
    memories: readAllMems(),
    checkins: ck,
    aiCfgEnc: enc,
    readerProgress: getProg(),
    readerBookmarks: getBms(),
    readerCfg: cfg,
    ver: window.APP_VERSION||""
  };
}
/* 拉回来的云端数据写回本机（合并已完成，直接覆盖为最终态） */
function rdApplyCloud(d){
  if(!d||typeof d!=="object")return;
  if(Array.isArray(d.memories)){
    try{localStorage.setItem(MEM_KEY,JSON.stringify(d.memories));}catch(e){}
  }
  if(Array.isArray(d.checkins)){
    try{localStorage.setItem("sop_checkins_v1",JSON.stringify(d.checkins));}catch(e){}
  }
  if(d.aiCfgEnc){
    try{localStorage.setItem("sop_gai_cfg_enc",d.aiCfgEnc);}catch(e){}
    if(typeof refreshAiCfgEncCache==="function"){try{refreshAiCfgEncCache();}catch(e){}}
    if(typeof window.restoreAiCfgFromEnc==="function"){try{window.restoreAiCfgFromEnc(false);}catch(e){}}
  }
  if(d.readerProgress&&typeof d.readerProgress==="object"){try{setProg(d.readerProgress);}catch(e){}}
  if(Array.isArray(d.readerBookmarks)){try{setBms(d.readerBookmarks);}catch(e){}}
  if(d.readerCfg&&typeof d.readerCfg==="object"){try{localStorage.setItem(LS_CFG,JSON.stringify(d.readerCfg));}catch(e){}}
}
async function rdCloudSync(manual){
  const st=document.getElementById("rdSetSyncState");
  if(!window.SOP_SYNC){ if(st)st.textContent="同步状态：同步内核未加载"; if(manual)toast("同步内核未加载"); return null; }
  if(!SOP_SYNC.hasSb()&&!SOP_SYNC.hasGist()){ if(st)st.textContent="同步状态：未配置云端（在台账「云同步」里填 Supabase / Gist）"; if(manual)toast("请先在台账页配置云同步地址"); return null; }
  if(st)st.textContent="同步状态：探测中…";
  try{
    const r=await SOP_SYNC.syncPatch(rdSyncPatch());
    if(r.action==="same"){
      if(r.probeHit){
        /* 轻量探测命中：云端版本标识没变，一次全量数据都没下载 */
        if(st)st.textContent="同步状态：探测命中·未拉取（云端无变动）";
        if(manual)toast("☁️ 云端无变动，已跳过");
      }else{
        if(st)st.textContent="同步状态：内容一致，已跳过（不再重复拉取）";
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
      merge:r.conflicts?`两边都有改动，按条目更新时间合并（冲突 ${r.conflicts} 处）`:"两边都有改动，已合并并上传",
      none:r.reason||"未同步"
    };
    const msg=msgMap[r.action]||"已同步";
    /* 状态区标明本次是「探测命中·未拉取」还是「已拉取」，只用文字提示，不弹 alert 打断 */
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

/* ============ 全量导出 / 导入（含台账、记忆、打卡、AI 配置、书签与进度） ============ */
async function rdExportAll(){
  let bundle={};
  try{
    if(window.mkBundle&&window.dbAll) bundle=await window.mkBundle(await window.dbAll(),"export");
    else bundle={};
  }catch(e){bundle={};}
  Object.assign(bundle,{
    __full:1,
    memories:readAllMems(),
    checkins:(()=>{try{return JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]");}catch(e){return [];}})(),
    aiCfg:(()=>{try{return JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");}catch(e){return {};}})(),
    aiCfgEnc:localStorage.getItem("sop_gai_cfg_enc")||"",
    readerProgress:getProg(), readerBookmarks:getBms(), readerCfg:cfg,
    author:"经典精读", exportAt:new Date().toISOString(), version:window.APP_VERSION||"16.18"
  });
  const d=new Date(),fn=`经典精读全量备份_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}_V${window.APP_VERSION||"16.18"}.json`;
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
    if(!confirm("导入会与本机数据合并（同一条按更新时间较新者胜出），继续？"))return;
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
    if(p.aiCfgEnc){try{localStorage.setItem("sop_gai_cfg_enc",p.aiCfgEnc);}catch(e){}}
    if(p.aiCfg&&typeof p.aiCfg==="object"){try{localStorage.setItem("sop_gai_cfg",JSON.stringify(p.aiCfg));}catch(e){}}
    if(p.readerProgress){try{setProg(p.readerProgress);}catch(e){}}
    if(Array.isArray(p.readerBookmarks)){try{setBms(p.readerBookmarks);}catch(e){}}
    if(p.readerCfg){try{localStorage.setItem(LS_CFG,JSON.stringify(p.readerCfg));}catch(e){}}
    /* 台账数据（单据等）交给台账页的 applyBundle 统一落库 */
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

applyPrefs();

/* 空白欢迎页随机金句：本地知识库 + 精选短句双来源，纯本地随机，不调模型不耗 Token */
function rdWelcomeQuote(){
  try{
    if(!window.sopMountWelcomeQuote)return;
    const box=$("articleBody"); if(!box)return;
    if(String(box.innerHTML||"").trim())return;   /* 已经有内容就不打扰 */
    box.innerHTML=`<div id="rdWelcome"></div>
      <div style="margin-top:14px;color:var(--mu);font-size:12.5px;line-height:1.9">
        左侧选一章开始精读；也可以在右侧让 AI 用生活/造纸场景讲透一段。
      </div>`;
    sopMountWelcomeQuote(document.getElementById("rdWelcome"),true);
  }catch(e){}
}
switchBook(curBookId);
setTimeout(rdWelcomeQuote,60);

/* 打开精读页时按「先比对后动作」自动同步一次，换设备能自动把云端记忆/AI 配置拉回来 */
setTimeout(()=>{ if(window.SOP_SYNC&&(SOP_SYNC.hasSb()||SOP_SYNC.hasGist())) rdCloudSync(false); },2500);