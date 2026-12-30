/* reader_bridge.js - 记忆本双模块隔离 + 云同步桥 + 全站退出页静默恢复(无提示) */
(function(){
  /* 若上次退出时停留在经典精读页，打开网站直接静默进入 reader.html，不弹提示 */
  try{
    const lp = JSON.parse(localStorage.getItem("sop_last_page_v1") || "null");
    if(lp && lp.page === "reader" && !/reader\.html/i.test(location.pathname)){
      location.replace("reader.html");
      return;
    }
  }catch(e){}

  const MEM_KEY = "sop_memories";
  const STATE_KEY = "sop_last_view_v1";
  const PAPER_CATS = ["全部","通用经验","制浆要点","抄纸参数","湿部化工","纸病笔记","AI顾问笔记","文章摘录","其他"];
  const READ_CATS  = ["全部","资治通鉴","道德经","毛泽东选集","造纸映射","生活感悟","能力提升","其他"];
  let memScope = "paper", memCat = "全部";

  function markIndexPage(){ try{ localStorage.setItem("sop_last_page_v1", JSON.stringify({page:"index", ts:Date.now()})); }catch(e){} }
  markIndexPage();

  function readMems(){ try{ return JSON.parse(localStorage.getItem(MEM_KEY)||"[]"); }catch(e){ return []; } }
  function saveMems(l){ localStorage.setItem(MEM_KEY, JSON.stringify(l)); try{ if(typeof autoP==="function") autoP(); }catch(e){} }
  function isReadMem(m){ return m && m.scope === "reading"; }
  function renderRich(txt){
    if(typeof window.fmtRichHtml === "function") return window.fmtRichHtml(txt, true);
    return `<div style="white-space:pre-wrap;line-height:1.72">${esc(txt||"")}</div>`;
  }

  function ensureMemModal(){
    let m = $("memSplitM");
    if(!m){
      m = document.createElement("div"); m.id = "memSplitM"; m.className = "mbk hidden";
      m.innerHTML = `<div class="md" style="max-width:860px">
        <div class="mdh" style="background:linear-gradient(90deg,#4c1d95,#6d28d9)">
          <h3>🧠 记忆本（造纸经验 · 经典阅读双库隔离）</h3>
          <button class="mdc" onclick="cls('memSplitM')">✕</button>
        </div>
        <div class="mdb">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;background:#f5f3ff;padding:8px 10px;border-radius:8px;border:1px solid #ddd6fe">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn" id="msTabPaper" onclick="swMemScope('paper')">🏭 造纸记忆</button>
              <button class="btn" id="msTabRead" onclick="swMemScope('reading')">📖 阅读记忆</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn te" onclick="location.href='reader.html'">📖 去读书</button>
              <button class="btn pu" onclick="$('msAddBox').classList.toggle('hidden')">+ 新增记忆</button>
            </div>
          </div>
          <div id="msAddBox" class="cbx hidden">
            <div class="fg">
              <div class="fgr"><label>标题</label><input id="msNewTit" placeholder="简明标题..." /></div>
              <div class="fgr"><label>分类</label><select id="msNewCat"></select></div>
              <div class="fgr full"><label>内容（支持分段排版）</label><textarea id="msNewBody" rows="4" placeholder="记下要点、经典金句或实战方法..."></textarea></div>
            </div>
            <button class="btn pu" style="margin-top:6px" onclick="svSplitMem()">💾 保存到当前记忆模块</button>
          </div>
          <input class="si" id="msSearch" placeholder="搜标题、书名、章节或正文..." oninput="rSplitMem()" />
          <div id="msCatPills" style="display:flex;flex-wrap:wrap;gap:5px"></div>
          <div id="msList"></div>
        </div>
      </div>`;
      document.body.appendChild(m);
    }
    return m;
  }

  window.swMemScope = function(sc){ memScope = sc === "reading" ? "reading" : "paper"; memCat = "全部"; rSplitMem(); };
  window.rSplitMem = function(){
    const listAll = readMems();
    const paperList = listAll.filter(x => !isReadMem(x));
    const readList  = listAll.filter(x => isReadMem(x));
    $("msTabPaper").className = "btn " + (memScope==="paper" ? "p" : "");
    $("msTabPaper").textContent = `🏭 造纸记忆 (${paperList.length})`;
    $("msTabRead").className = "btn " + (memScope==="reading" ? "pu" : "");
    $("msTabRead").textContent = `📖 阅读记忆 (${readList.length})`;

    const cats = memScope === "reading" ? READ_CATS : PAPER_CATS;
    if(!cats.includes(memCat)) memCat = "全部";
    $("msNewCat").innerHTML = cats.filter(c=>c!=="全部").map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
    $("msCatPills").innerHTML = cats.map(c=>`<span class="dfp ${c===memCat?"on":""}" onclick="window._setSplitMemCat('${esc(c)}')">${esc(c)}</span>`).join("");

    const q = ($("msSearch")?.value || "").trim().toLowerCase();
    const curPool = (memScope === "reading" ? readList : paperList).filter(m=>{
      const c = m.cat || m.category || "其他";
      if(memCat !== "全部" && c !== memCat) return false;
      return !q || JSON.stringify(m).toLowerCase().includes(q);
    });
    curPool.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0) || (b.updatedAt||0)-(a.updatedAt||0));

    $("msList").innerHTML = curPool.length ? curPool.map(m=>{
      const cat = m.cat || m.category || "其他";
      const subBadge = isReadMem(m) && (m.book || m.chapter) ? `<span class="mem-tag" style="background:#e0f2fe;color:#0369a1">📖 ${esc(m.book||"")} ${esc(m.chapter||"")}</span>` : "";
      const copyBtn = isReadMem(m) ? `<button class="btn" style="padding:2px 7px;font-size:11px" onclick="copyReadToPaper('${esc(m.id)}')">🏭 转存造纸经验</button>` : "";
      return `<div class="mem-card ${m.pin?"pin":""}">
        <div class="mem-hd">
          <div><strong>${m.pin?"📌 ":""}${esc(m.title||"未命名")}</strong><div style="margin-top:4px"><span class="mem-tag">${esc(cat)}</span>${subBadge}<span class="mem-tag">${esc(m.date||"")}</span></div></div>
          <div style="display:flex;gap:5px;flex-wrap:wrap">${copyBtn}<button class="btn" style="padding:2px 7px;font-size:11px" onclick="togSplitPin('${esc(m.id)}')">${m.pin?"取消置顶":"📌 置顶"}</button><button class="btn d" style="padding:2px 7px;font-size:11px" onclick="delSplitMem('${esc(m.id)}')">🗑 删</button></div>
        </div>
        <div class="mem-body">${renderRich(m.content||m.body||m.note||"")}</div>
      </div>`;
    }).join("") : `<div style="padding:24px;text-align:center;color:#64748b;font-size:13px">${memScope==="reading"?"暂无阅读记忆，点击右上「📖 去读书」随时存进来！":"暂无造纸记忆记录"}</div>`;
  };
  window._setSplitMemCat = function(c){ memCat = c; rSplitMem(); };
  window.svSplitMem = function(){
    const t = $("msNewTit").value.trim(), b = $("msNewBody").value.trim(), c = $("msNewCat").value;
    if(!t || !b) return alert("请填写标题和内容");
    const l = readMems();
    l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:memScope,title:t,cat:c,date:typeof todayStr==="function"?todayStr():new Date().toISOString().slice(0,10),pin:false,content:b,updatedAt:Date.now()});
    saveMems(l); $("msNewTit").value = ""; $("msNewBody").value = ""; $("msAddBox").classList.add("hidden");
    rSplitMem(); toast("✅ 已保存到"+(memScope==="reading"?"阅读记忆":"造纸记忆"));
  };
  window.togSplitPin = function(id){ saveMems(readMems().map(m=>m.id===id?{...m,pin:!m.pin}:m)); rSplitMem(); };
  window.delSplitMem = function(id){ if(!confirm("确定删除这条记忆吗？")) return; saveMems(readMems().filter(m=>m.id!==id)); rSplitMem(); };
  window.copyReadToPaper = function(id){
    const hit = readMems().find(m=>m.id===id); if(!hit) return;
    const l = readMems();
    l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:"paper",title:"【借镜】"+hit.title,cat:"通用经验",date:typeof todayStr==="function"?todayStr():new Date().toISOString().slice(0,10),pin:false,content:hit.content,updatedAt:Date.now()});
    saveMems(l); toast("✅ 已复制一份到「🏭 造纸记忆」");
  };

  window.openMem = function(){ ensureMemModal(); rSplitMem(); $("memSplitM").classList.remove("hidden"); };
  window.quickSaveMem = function(title, cat, content){
    const l = readMems();
    l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:"paper",title:title||"快速笔记",cat:cat||"通用经验",date:typeof todayStr==="function"?todayStr():new Date().toISOString().slice(0,10),pin:false,content:content||"",updatedAt:Date.now()});
    saveMems(l); toast("✅ 已存入「🏭 造纸记忆」");
  };
  window.importMemList = function(arr){
    const l = readMems(); let cnt = 0;
    (arr||[]).forEach(x=>{
      if(!x) return;
      l.unshift({id:x.id||("mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5)),scope:x.scope==="reading"?"reading":"paper",book:x.book||"",chapter:x.chapter||"",title:x.title||x.name||"导入记忆",cat:x.cat||x.category||"其他",date:x.date||new Date().toISOString().slice(0,10),pin:!!x.pin,content:x.content||x.body||x.note||"",updatedAt:Date.now()});
      cnt++;
    });
    saveMems(l); return cnt;
  };

  /* ============ 静默记忆与恢复上次退出页面状态（零弹窗提示） ============ */
  let stateRestored = false;
  function saveViewState(){
    if(!stateRestored) return;
    markIndexPage();
    try{
      const ws = $("ws");
      const st = {
        actId: typeof actId!=="undefined"?actId:"",
        cView: typeof cView!=="undefined"?cView:"process",
        shIdx: typeof shIdx!=="undefined"?shIdx:0,
        sCat: typeof sCat!=="undefined"?sCat:"全部",
        chatSheetId: typeof chatSheetId!=="undefined"?chatSheetId:"",
        scrollY: window.pageYOffset || document.documentElement.scrollTop || 0,
        wsTop: ws ? ws.scrollTop : 0,
        ts: Date.now()
      };
      localStorage.setItem(STATE_KEY, JSON.stringify(st));
    }catch(e){}
  }
  function tryRestoreViewState(){
    let st = null;
    try{ st = JSON.parse(localStorage.getItem(STATE_KEY)||"null"); }catch(e){}
    if(!st || !st.actId || typeof all==="undefined" || !all.length){ stateRestored = true; return; }
    try{
      if(st.sCat) sCat = st.sCat;
      if(st.chatSheetId) chatSheetId = st.chatSheetId;
      if(all.some(x=>x.id===st.actId)) actId = st.actId;
      if(typeof st.shIdx==="number") shIdx = st.shIdx;
      if(st.cView && ["process","production","analysis","chat"].includes(st.cView)) cView = st.cView;
      if(typeof rSb==="function") rSb();
      if(typeof rWs==="function") rWs();
      setTimeout(()=>{
        try{
          if(st.wsTop && $("ws")) $("ws").scrollTop = st.wsTop;
          if(st.scrollY && cView!=="chat") window.scrollTo(0, st.scrollY);
        }catch(e){}
        stateRestored = true;
      }, 120);
    }catch(e){ stateRestored = true; }
  }
  let waitCnt = 0;
  const waitBoot = setInterval(()=>{
    waitCnt++;
    if((typeof all!=="undefined" && all.length>0) || waitCnt>35){
      clearInterval(waitBoot);
      tryRestoreViewState();
    }
  }, 100);

  if(typeof window.rWs === "function"){
    const origRws2 = window.rWs;
    window.rWs = function(){ const res = origRws2.apply(this, arguments); saveViewState(); return res; };
  }
  let scT = null;
  const onSc = ()=>{ clearTimeout(scT); scT = setTimeout(saveViewState, 300); };
  window.addEventListener("scroll", onSc, {passive:true});
  if($("ws")) $("ws").addEventListener("scroll", onSc, {passive:true});
  window.addEventListener("pagehide", saveViewState);
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) saveViewState(); });

  /* 云同步桥 */
  const origMk = window.mkBundle, origAp = window.applyBundle;
  if(typeof origMk === "function"){
    window.mkBundle = function(sheets, src){
      const bd = origMk(sheets, src);
      try{
        bd.readerProgress  = JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}");
        bd.readerBookmarks = JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]");
        bd.readerCfg       = JSON.parse(localStorage.getItem("sop_reader_cfg_v1")||"{}");
      }catch(e){}
      return bd;
    };
  }
  if(typeof origAp === "function"){
    window.applyBundle = async function(data, syncPlugins){
      const res = await origAp(data, syncPlugins);
      if(data && data.__bundle){
        try{
          if(data.readerProgress){
            const loc = JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}");
            Object.keys(data.readerProgress).forEach(k=>{
              if(!loc[k] || (data.readerProgress[k].updatedAt||0) > (loc[k].updatedAt||0)) loc[k] = data.readerProgress[k];
            });
            localStorage.setItem("sop_reader_progress_v1", JSON.stringify(loc));
          }
          if(Array.isArray(data.readerBookmarks)){
            const locB = JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]");
            const map = new Map(locB.map(x=>[x.id, x]));
            data.readerBookmarks.forEach(x=>{ if(x&&x.id&&!map.has(x.id)) map.set(x.id, x); });
            localStorage.setItem("sop_reader_bookmarks_v1", JSON.stringify([...map.values()]));
          }
          if(data.readerCfg && typeof data.readerCfg === "object"){
            const cur = JSON.parse(localStorage.getItem("sop_reader_cfg_v1")||"{}");
            localStorage.setItem("sop_reader_cfg_v1", JSON.stringify({...cur, ...data.readerCfg}));
          }
        }catch(e){}
      }
      return res;
    };
  }
})();