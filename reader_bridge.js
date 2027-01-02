/* reader_bridge.js - 记忆本双模块隔离(造纸 vs 阅读) + 云同步桥 + 台账页状态记忆 */
(function(){
  const MEM_KEY = "sop_memories";
  const STATE_KEY = "sop_last_view_v1";
  const PAPER_CATS = ["全部","通用经验","制浆要点","抄纸参数","湿部化工","纸病笔记","AI顾问笔记","文章摘录","其他"];
  const READ_CATS  = ["全部","资治通鉴","道德经","毛泽东选集","造纸映射","生活感悟","能力提升","其他"];
  let memScope = "paper", memCat = "全部", ckOpen = false;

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
              <div class="fgr"><label>标题（可不填，自动取首句）</label><input id="msNewTit" placeholder="可不填..." /></div>
              <div class="fgr"><label>分类</label><select id="msNewCat"></select></div>
              <div class="fgr full"><label>内容（支持分段排版）</label><textarea id="msNewBody" rows="5" placeholder="粘贴复制的文字，或记下要点、经典金句、实战方法..."></textarea></div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">
              <button class="btn" onclick="pasteSplitMem()">📋 粘贴复制的文字</button>
              <button class="btn a" id="msAiSumBtn" onclick="aiSummarizeSplitMem()">🤖 AI总结后归档</button>
              <button class="btn te" id="msAiAnaBtn" onclick="aiAnalyzeSplitMem()">🔍 AI分析后归档</button>
              <button class="btn pu" onclick="svSplitMem()">💾 直接保存</button>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:7px">
              <label style="font-size:12px;color:#475569">🤖 总结模型</label>
              <select id="msAiModel" class="si" style="flex:1;min-width:180px" onchange="setMemAiModel(this.value)"></select>
            </div>
            <div id="msAiSumSt" style="font-size:11.5px;color:#0369a1;margin-top:5px">「AI总结」提炼要点；「AI分析」针对问题/现象给出判断、原因与建议。都会自动归档到当前记忆模块（原文附在下方），模型在下方选择</div>
          </div>
          <input class="si" id="msSearch" placeholder="搜标题、书名、章节或正文..." oninput="rSplitMem()" />
          <div id="msCatPills" style="display:flex;flex-wrap:wrap;gap:5px"></div>
          <div id="msCheckin" class="sop-ck" style="margin-bottom:9px"></div>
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
    fillMemAiModel();
    $("msCatPills").innerHTML = cats.map(c=>`<span class="dfp ${c===memCat?"on":""}" onclick="window._setSplitMemCat('${esc(c)}')">${esc(c)}</span>`).join("");

    const q = ($("msSearch")?.value || "").trim().toLowerCase();
    const curPool = (memScope === "reading" ? readList : paperList).filter(m=>{
      const c = m.cat || m.category || "其他";
      if(memCat !== "全部" && c !== memCat) return false;
      return !q || JSON.stringify(m).toLowerCase().includes(q);
    });
    curPool.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0) || (b.updatedAt||0)-(a.updatedAt||0));

    /* 记忆卡片化：默认只露标题/分类/时间/字数/一行摘要，点标题或「展开阅读」再展开全文 */
    $("msList").innerHTML = curPool.length ? curPool.map(m=>{
      const cat = m.cat || m.category || "其他";
      const ops = [];
      if(isReadMem(m)) ops.push({cls:"", label:"🏭 存记忆", onclick:`copyReadToPaper('${m.id}')`});
      ops.push({cls:"", label:m.pin?"取消置顶":"📌 置顶", onclick:`togSplitPin('${m.id}')`});
      ops.push({cls:"a", label:"✏️ 编辑", onclick:`SOP_MEMCARD.edit('${m.id}','${MEM_KEY}',rSplitMem)`});
      ops.push({cls:"d", label:"🗑 删除", onclick:`delSplitMem('${m.id}')`});
      const extra = (isReadMem(m) && (m.book || m.chapter))
        ? `<span class="mem-tag" style="background:#e0f2fe;color:#0369a1">📖 ${esc(m.book||"")}${m.chapter?" · "+esc(m.chapter):""}</span>` : "";
      if(window.SOP_MEMCARD) return SOP_MEMCARD.html(m, ops, extra);
      /* 兜底：SOP_MEMCARD 未就绪时保持旧版平铺，功能不中断 */
      return `<div class="mem-card ${m.pin?"pin":""}"><div class="mem-hd"><div><strong>${esc(m.title||"未命名")}</strong></div></div><div class="mem-body">${renderRich(m.content||"")}</div></div>`;
    }).join("") : `<div style="padding:24px;text-align:center;color:#64748b;font-size:13px">${memScope==="reading"?"暂无阅读记忆，点击右上「📖 去读书」随时存进来！":"暂无造纸记忆记录"}</div>`;
    /* 学以致用打卡只出现在阅读记忆，造纸页面不显示 */
    try{
      const ck=$("msCheckin");
      if(ck){
        if(memScope==="reading"&&window.SOP_CHECKIN){
          ck.style.display="";
          const wkN=(window.SOP_CHECKIN.weekCount?SOP_CHECKIN.weekCount():0);
          ck.innerHTML=`<button class="btn" style="width:100%;text-align:left" onclick="window._togCheckin()">🌱 学以致用打卡（本周 ${wkN} 条）<span style="float:right">${ckOpen?"▴ 收起":"▾ 展开"}</span></button><div id="msCheckinBody" class="${ckOpen?"":"hidden"}" style="margin-top:7px"></div>`;
          if(ckOpen) SOP_CHECKIN.render($("msCheckinBody"));
        }
        else{ ck.style.display="none"; ck.innerHTML=""; }
      }
    }catch(e){}
  };
  window._setSplitMemCat = function(c){ memCat = c; rSplitMem(); };
  window._togCheckin = function(){ ckOpen = !ckOpen; rSplitMem(); };
  window.pasteSplitMem = async function(){
    try{
      const t = await navigator.clipboard.readText();
      if(!t || !t.trim()) return toast("剪贴板里没有文字，先复制一段再点",1);
      $("msNewBody").value = t.trim();
      if(!$("msNewTit").value.trim()) $("msNewTit").value = t.trim().split(/\n/)[0].slice(0,24);
      toast("📋 已粘贴 "+t.trim().length+" 字，点「AI总结后归档」即可");
    }catch(e){ toast("读不到剪贴板，请长按内容框手动粘贴",1); $("msNewBody").focus(); }
  };
  function memAiModel(){ try{ return localStorage.getItem("sop_mem_ai_model")||""; }catch(e){ return ""; } }
  window.setMemAiModel = function(v){ try{ if(v) localStorage.setItem("sop_mem_ai_model",v); else localStorage.removeItem("sop_mem_ai_model"); }catch(e){} fillMemAiModel(); };
  function fillMemAiModel(){
    const sel=$("msAiModel"); if(!sel||!window.AIRouter) return;
    const cur=memAiModel(), ledger=AIRouter.roleModel("ledger");
    sel.innerHTML=`<option value="">跟随 AI顾问（当前：${esc(ledger)}）</option>`+AIRouter.modelOptionsHtml(cur);
    sel.value=cur;
  }
  let memAiCtrl=null, memAiTimer=null;
  function memAiStop(){ if(memAiCtrl){ try{memAiCtrl.abort();}catch(e){} } }
  async function callMemAi(prompt,st){
    if(typeof callGai!=="function") throw new Error("AI 模块未就绪");
    const R=window.AIRouter, chosen=memAiModel();
    const cand=[];
    const push=(mod,role)=>{ if(mod&&!cand.some(c=>c.mod===mod)) cand.push({mod,role}); };
    push(chosen,"ledger");
    if(R){ push(R.roleModel("image"),"image"); push(R.roleModel("ledger"),"ledger");
      /* 再补有Key的可用模型：海外优先，其次国内免费文本 */
      ["gemini-3.5-flash-lite","gpt-4.1-nano","gpt-3.5-turbo","qwen-turbo","Qwen/Qwen2.5-7B-Instruct","glm-4-flash"].forEach(m=>push(m,"ledger"));
    }
    const usable=cand.filter(c=>{ try{ return !R||!!R.resolve(c.role,{mod:c.mod}).key; }catch(e){ return true; } });
    const list=usable.length?usable:cand;
    let lastErr=null; const tried=[];
    memAiCtrl=new AbortController();
    const t0=Date.now(); let curMod=list[0]?list[0].mod:"", curIdx=0;
    const tick=()=>{ if(st) st.textContent="⏳ 正在用 "+curMod+" 处理（第"+(curIdx+1)+"/"+list.length+"个模型 · 已等 "+Math.round((Date.now()-t0)/1000)+" 秒）…再点一次按钮可停止"; };
    tick(); memAiTimer=setInterval(tick,1000);
    try{
    for(let i=0;i<list.length;i++){
      const c=list[i]; tried.push(c.mod); curMod=c.mod; curIdx=i; tick();
      if(memAiCtrl.signal.aborted) throw Object.assign(new Error("已手动停止"),{ko:"abort"});
      try{
        return await callGai(prompt,[],{role:c.role,expectJson:true,think:"LOW",signal:memAiCtrl.signal,overrideCfg:{mod:c.mod}});
      }catch(e){
        if(memAiCtrl.signal.aborted||e.name==="AbortError") throw Object.assign(new Error("已手动停止"),{ko:"abort"});
        lastErr=e;
        if(!["region","channel","net","proxy","key","model","auth","quota"].includes(e.ko)) throw e;
      }
    }
    }finally{ clearInterval(memAiTimer); memAiTimer=null; memAiCtrl=null; }
    const err=new Error((lastErr?lastErr.message:"AI 调用失败")+"（已依次试："+tried.join(" → ")+"）");
    if(lastErr){ err.ko=lastErr.ko; err.hint=lastErr.hint; }
    throw err;
  }
  window.aiAnalyzeSplitMem = async function(){
    if(memAiCtrl){ memAiStop(); return; }
    const raw = $("msNewBody").value.trim();
    if(!raw) return alert("先把问题或现象写到内容框，再点 AI分析");
    const btn=$("msAiAnaBtn"), st=$("msAiSumSt");
    const cats=(memScope==="reading"?READ_CATS:PAPER_CATS).filter(c=>c!=="全部");
    if(btn){btn.textContent="⏹ AI分析中…点此停止";}
    if(st) st.textContent="⏳ AI 正在分析判断、原因与建议，请稍等...";
    try{
      const guide=memScope==="reading"
        ? "【核心观点】\n- 这段内容到底在说什么\n【论证拆解】\n- 作者怎么论证、关键前提是什么\n【对我的启示】\n- 能用到工作/生活哪里\n【一句话记住】\n- 最值得记住的一句"
        : "【结论先行】\n- 直接回答问题：该不该、怎么做，一句话说清\n【原因分析】\n- 背后原理与影响因素，按重要性排\n【建议调整】\n- 具体怎么调：调什么、调多少、先后顺序、观察什么指标\n【风险红线】\n- 调过头会出什么问题、哪些情况不能这样做\n【验证方法】\n- 怎么确认判断对不对";
      const prompt=`你是${memScope==="reading"?"经典阅读分析助手":"资深造纸工艺工程师"}。分析下面这段内容，只输出纯JSON：{"title":"简明标题(<=24字)","category":"从这些分类里选一个：${cats.join("、")}","tags":["标签1","标签2"],"summary":"${guide}"}\n要求：结论明确不绕弯；不确定的地方标注「需现场确认」，严禁编造具体数据；summary 用【小标题】加短横线列表排版。\n【内容】\n${raw.slice(0,12000)}`;
      const ans=await callMemAi(prompt,st);
      const j=(typeof parseJson==="function")?parseJson(ans):JSON.parse(ans);
      const title=String(j.title||$("msNewTit").value||"AI分析").trim().slice(0,40);
      const cat=cats.includes(j.category)?j.category:$("msNewCat").value;
      const tags=Array.isArray(j.tags)?j.tags.filter(Boolean).slice(0,5):[];
      const summary=String(j.summary||"").trim();
      if(!summary) throw new Error("AI 未返回分析内容");
      const content="🔍 AI分析\n"+summary+(tags.length?"\n\n标签："+tags.map(t=>"#"+t).join(" "):"")+"\n\n【原文/问题】\n"+raw.slice(0,4000);
      const l=readMems();
      l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:memScope,title,cat,date:typeof todayStr==="function"?todayStr():new Date().toISOString().slice(0,10),pin:false,content,updatedAt:Date.now()});
      saveMems(l);
      $("msNewTit").value=""; $("msNewBody").value=""; $("msAddBox").classList.add("hidden");
      memCat="全部"; rSplitMem();
      toast("🔍 已AI分析并归档到"+(memScope==="reading"?"阅读记忆":"造纸记忆")+"《"+title.slice(0,16)+"》");
    }catch(e){
      if(st) st.textContent="❌ AI分析失败："+e.message+"。可改点「直接保存」，或检查 AI配置 后重试。";
      toast("AI分析失败，未归档",1);
    }finally{
      if(btn){btn.textContent="🔍 AI分析后归档";}
    }
  };
  window.aiSummarizeSplitMem = async function(){
    if(memAiCtrl){ memAiStop(); return; }
    const raw = $("msNewBody").value.trim();
    if(!raw) return alert("先把复制的文字粘贴到内容框，再点 AI总结");
    const btn=$("msAiSumBtn"), st=$("msAiSumSt");
    const cats=(memScope==="reading"?READ_CATS:PAPER_CATS).filter(c=>c!=="全部");
    const scopeTxt=memScope==="reading"?"经典阅读笔记":"造纸工艺经验";
    if(btn){btn.textContent="⏹ AI总结中…点此停止";}
    if(st) st.textContent="⏳ AI 正在提炼标题、分类与要点，请稍等...";
    try{
      if(typeof callGai!=="function") throw new Error("AI 模块未就绪");
      const prompt=`把下面这段复制来的文字总结归档为一条${scopeTxt}记忆。只输出纯JSON：{"title":"简明标题(<=24字)","category":"从这些分类里选一个：${cats.join("、")}","tags":["标签1","标签2"],"summary":"【核心要点】\n- 要点1\n- 要点2\n【关键数据/原话】\n- 保留重要数字、参数、红线或金句\n【怎么用】\n- 落地做法或感悟"}\n要求：只总结原文真实内容，严禁编造；保留关键数字与专有名词；summary 用【小标题】加短横线列表排版。\n【原文】\n${raw.slice(0,12000)}`;
      const ans=await callMemAi(prompt,st);
      const j=(typeof parseJson==="function")?parseJson(ans):JSON.parse(ans);
      const title=String(j.title||$("msNewTit").value||"AI总结").trim().slice(0,40);
      const cat=cats.includes(j.category)?j.category:$("msNewCat").value;
      const tags=Array.isArray(j.tags)?j.tags.filter(Boolean).slice(0,5):[];
      const summary=String(j.summary||"").trim();
      if(!summary) throw new Error("AI 未返回总结内容");
      const content=summary+(tags.length?"\n\n标签："+tags.map(t=>"#"+t).join(" "):"")+"\n\n【原文】\n"+raw.slice(0,4000);
      const l=readMems();
      l.unshift({id:"mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5),scope:memScope,title,cat,date:typeof todayStr==="function"?todayStr():new Date().toISOString().slice(0,10),pin:false,content,updatedAt:Date.now()});
      saveMems(l);
      $("msNewTit").value=""; $("msNewBody").value=""; $("msAddBox").classList.add("hidden");
      memCat="全部"; rSplitMem();
      toast("🤖 已AI总结并归档到"+(memScope==="reading"?"阅读记忆":"造纸记忆")+"《"+title.slice(0,16)+"》");
    }catch(e){
      if(st) st.textContent="❌ AI总结失败："+e.message+"。可改点「直接保存」，或检查 AI配置 后重试。";
      toast("AI总结失败，未归档",1);
    }finally{
      if(btn){btn.textContent="🤖 AI总结后归档";}
    }
  };
  window.svSplitMem = function(){
    const b = $("msNewBody").value.trim(), c = $("msNewCat").value;
    if(!b) return alert("请填写内容");
    const t = $("msNewTit").value.trim() || b.split(/\n/)[0].trim().slice(0,24) || "未命名记忆";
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

  /* 清理遗留的页面跳转标记，默认始终打开台账主页；并静默恢复上次在台账查看的工艺单与滚动位置 */
  try{ localStorage.removeItem("sop_last_page_v1"); }catch(e){}
  let stateRestored = false;
  function saveViewState(){
    if(!stateRestored) return;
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
      if(localStorage.getItem("sop_mem_dirty")==="1"||localStorage.getItem("sop_think_dirty")==="1"){
        localStorage.removeItem("sop_mem_dirty");
        try{ if(typeof autoP==="function") autoP(); }catch(e){}
      }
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