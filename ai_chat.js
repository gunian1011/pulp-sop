/* ai_chat.js - AI 造纸顾问聊天室、版本历史、全局钩子与启动入口 */

const VERSION_LOGS=[
  {v:"V16.15",d:"2026-12-28",items:[
    "新增经典精读独立阅读器(reader.html)：支持《资治通鉴》《道德经》《毛泽东选集》按章懒加载与离线缓存、断点续读、书签、选段/整章 AI 三模式精讲（通俗生活例 / 造纸实战映射 / 能力提升行动）",
    "记忆本拆分为「🏭 造纸记忆」与「📖 阅读记忆」两个独立模块，互不混淆，阅读进度/书签/阅读记忆同步接入云备份",
    "跨天/跨次「制浆 + 纸机」智能合并：今天只传制浆、明天传纸机（或相反）自动识别并互补合并，占位符「—」可被真实数据补全；「实际生产」页新增手动「🔗 合并制浆+纸机」",
    "修复「AI 识别工艺与生产要素（逐项入栏）」撑爆模板与长单元格留白：短参数四列并排，长分析转为独立卡片，对齐 A4 纸宽与手机端",
    "代码模块化拆分：将原 ai_ext.js 拆分为 ai_core.js / ai_scan.js / ai_chat.js 三个精简模块，运行速度零影响、后续维护更清晰"
  ]},
  {v:"V16.14",d:"2026-12-28",items:[
    "分析卡删除按钮只显示「🗑 删除」，日志输出栏加高至 210px，侧栏搜索框上移，导入导出集中到顶栏「📥 导入」弹窗"
  ]},
  {v:"V16.13",d:"2026-12-28",items:[
    "三网纸「面/衬」统一并到「衬」，四网纸分开保留；工艺单归属同分取最新且按品类家族排除错挂；分析卡保留单个删除按钮"
  ]},
  {v:"V16.8~V16.12",d:"2026-12-28",items:[
    "手机端表格按内容单行横向滑动、打印独立按 A4 纸宽完整排版；生产记录识图取消张数上限，同班次制浆+纸机自动合并并追加跨班次综合分析"
  ]},
  {v:"V15.0~V16.7",d:"2026-12-24~27",items:[
    "统一全局 AI 中心与代理转发、AES 加密云同步、造纸学习与记忆本、Supabase/Gist 双云备份与回退、返回键防误退与滚动锁"
  ]}
];

function openVer(){
  $("verBody").innerHTML=VERSION_LOGS.map((x,i)=>`<div class="ac ${i===0?'engine':''}"><h4><span><span class="time-tag">${esc(x.v)}</span>更新日期：${esc(x.d)}</span></h4><ul>${x.items.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
  $("verM").classList.remove("hidden");
}

/* ============ 💬 手机端大空间 AI 顾问 ============ */
function getChats(){try{return JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]");}catch(e){return [];}}
function svChats(l){localStorage.setItem("sop_chat_sessions",JSON.stringify(l));}
let curChatId=localStorage.getItem("sop_cur_chat")||"", chatKeepCtx=localStorage.getItem("sop_chat_ctx")==="1", chatOptOpen=false;

function ensureChat(){
  let cs=getChats();
  if(!cs.length){cs=[{id:"ch-"+Date.now(),title:"默认咨询",updatedAt:Date.now(),msgs:[]}];svChats(cs);}
  if(!cs.some(x=>x.id===curChatId)){curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);}
  return cs;
}
function newChatSess(){const cs=getChats(),id="ch-"+Date.now();cs.unshift({id,title:"对话 "+new Date().toTimeString().slice(0,5),updatedAt:Date.now(),msgs:[]});svChats(cs);curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();autoP();}
function selChatSess(id){curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();}
function delChatSess(id,e){if(e)e.stopPropagation();let cs=getChats();if(cs.length<=1)return toast("至少保留一个对话",1);cs=cs.filter(x=>x.id!==id);svChats(cs);curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);rWs();autoP();}
function onChatSheetChange(val){chatSheetId=val;rWs();}
function togChatCtx(v){chatKeepCtx=!!v;localStorage.setItem("sop_chat_ctx",v?"1":"0");}
function togChatOpt(){chatOptOpen=!chatOptOpen;$("chatOptDrawer")?.classList.toggle("hidden",!chatOptOpen);}
function rdChatImgs(e){readImgsProg(e.target.files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));e.target.value="";}
function quickAsk(txt){const inp=$("chatInput");if(inp){inp.value=txt;sendChat();}}
function copyChatMsg(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], m=cur.msgs[idx]; if(!m) return;
  const txt=m.struct?([m.struct.conclusion,...(m.struct.sections||[]).map(s=>`【${s.title}】\n${(s.items||[]).join("\n")}`)].filter(Boolean).join("\n\n")):m.text;
  navigator.clipboard?.writeText(txt).then(()=>toast("📋 已复制")).catch(()=>alert(txt));
}
function saveChatToMem(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], m=cur.msgs[idx]; if(!m) return;
  const txt=m.struct?([m.struct.conclusion,...(m.struct.sections||[]).map(s=>`【${s.title}】\n${(s.items||[]).map(i=>"- "+i).join("\n")}`)].filter(Boolean).join("\n\n")):m.text;
  if(typeof quickSaveMem==="function") quickSaveMem(m.qRef||"AI顾问建议","AI顾问笔记",txt);
}

/* ============ 钩子：统一云同步 AI Key + 更多菜单 + 整页滚动切换 ============ */
(function hookGlobalAiAndSync(){
  const origRws=window.rWs, origMk=window.mkBundle, origApply=window.applyBundle, origOpenCl=window.openCl;
  window.rWs=function(){
    const ic=(cView==="chat");
    document.documentElement.classList.toggle("in-chat",ic);
    document.body.classList.toggle("in-chat",ic);
    if(!ic) window.scrollTo(0,0);
    return origRws();
  };
  const mm=$("moreMenu");
  if(mm&&!$("moreAiCfgBtn")){
    const b=document.createElement("button");
    b.id="moreAiCfgBtn"; b.textContent="🔑 全局AI模型与Key设置";
    b.onclick=()=>openAiCfg();
    mm.insertBefore(b,mm.children[1]||null);
  }
  window.mkBundle=function(sheets,src){
    const bd=origMk(sheets,src);
    if(getAiSyncOpt().enabled){
      const pin=getAiSyncOpt().pin, enc=localStorage.getItem("sop_gai_cfg_enc");
      if(pin&&enc){try{bd.aiCfgEnc=JSON.parse(enc);}catch(_){}}
      else{
        const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
        if(cfg.key||(cfg.keys&&Object.keys(cfg.keys).length)||cfg.aiProxy) bd.aiCfg=cfg;
      }
    }
    return bd;
  };
  window.applyBundle=async function(data,syncPlugins){
    const res=await origApply(data,syncPlugins);
    if(data&&data.__bundle&&getAiSyncOpt().enabled){
      if(data.aiCfgEnc){
        let pin=getAiSyncOpt().pin;
        if(!pin){
          pin=prompt("检测到云端有加密的 AI Key 备份，请输入解密口令（点取消可跳过）：")||"";
          if(pin) localStorage.setItem("sop_ai_sync_pin",pin);
        }
        if(pin){
          try{const dec=await decAiCfg(data.aiCfgEnc,pin);mergeAiCfg(dec);}
          catch(e){toast("⚠ AI Key 解密口令有误，可在【☁️ 云同步】重设口令",1);}
        }
      }else if(data.aiCfg) mergeAiCfg(data.aiCfg);
    }
    return res;
  };
  window.openCl=function(){origOpenCl();renderClAiSyncBox();};
})();

function renderChatView(){
  document.documentElement.classList.add("in-chat");
  document.body.classList.add("in-chat");
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], ac=getActiveAiCfg();
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null, adoptTarget=bindS||all.find(x=>x.id===actId)||null;

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 5px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sessOpts=cs.map(c=>`<option value="${esc(c.id)}" ${c.id===cur.id?"selected":""}>💬 ${esc(c.title)}</option>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单 —</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 ${esc(x.title)}</option>`).join("");

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我${m.sheetTitle?` · 📎${esc(m.sheetTitle)}`:""}${m.imgCount?` · 📷${m.imgCount}`:""}</div><div class="cmsg user"><div>${esc(m.text)}</div>${(m.imgs&&m.imgs.length)?`<div class="cmsg-imgs">${m.imgs.map(u=>`<img src="${u}" />`).join("")}</div>`:""}</div></div>`;
    const body=m.struct?`${aiStructHtml(m.struct)}<span class="ai-tag">· 已结构化${m.ms?` · ${(m.ms/1000).toFixed(1)}s`:""}</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai">${body}<div class="cmsg-act"><button class="btn" style="padding:3px 7px" onclick="copyChatMsg(${i})">📋 复制</button><button class="btn pu" style="padding:3px 7px" onclick="saveChatToMem(${i})">🧠 存记忆</button>${m.adopted?`<span class="bok">✅ 已写入《${esc(m.adoptedTo)}》</span>`:(m.dismissed?"":`${adoptTarget?`<button class="btn pm" style="padding:3px 7px" onclick="adoptChat(${i})">✅ 写入《${esc(adoptTarget.title)}》</button>`:""}<button class="btn" style="padding:3px 7px" onclick="dismissChat(${i})">🙈</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:24px 12px;color:#64748b"><h3 style="color:var(--p);margin-bottom:6px">💬 AI 造纸工艺顾问</h3><p style="font-size:12px;line-height:1.7">顶部可选工艺单，点右上 <strong>⚙️ 选项</strong> 可切换全局模型/Key、开启3轮上下文或快捷提问。</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用全局模型 <strong>${esc(ac.mod)}</strong> 分析中...</div></div>`;

  const quickChips=`<button class="qchip" onclick="quickAsk('根据当前工艺单和最近生产数据，预测下班风险并给出调机措施')">🔮 预测下班风险</button><button class="qchip" onclick="quickAsk('对比最近两班实际生产参数波动原因和调整顺序')">📊 对比两班波动</button><button class="qchip" onclick="quickAsk('整理本班交接重点与红线清单')">📝 交接要点</button><button class="qchip" onclick="quickAsk('耐折不足、表面掉粉、分层怎么按优先级调机？')">⚙️ 调机优先级</button>`;
  const showDrawer=chatOptOpen||(window.innerWidth>900&&!cur.msgs.length);

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <select class="chat-sess-sel" onchange="selChatSess(this.value)">${sessOpts}</select>
        <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)">${sheetOpts}</select>
        <button class="btn a" style="padding:4px 8px" onclick="newChatSess()" title="新建对话">+新</button>
        <button class="btn" style="padding:4px 8px" onclick="togChatOpt()">⚙️ 选项</button>
      </div>
      <div class="chat-opt-drawer ${showDrawer?"":"hidden"}" id="chatOptDrawer">
        <div class="chat-opt-row">
          <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" ${chatKeepCtx?"checked":""} onchange="togChatCtx(this.checked)" />带上下文(3轮)</label>
          <button class="btn p" id="chatAiModBtn" style="padding:3px 8px" onclick="openAiCfg()">🤖 ${esc(ac.mod)}${ac.key?"":" (未填Key)"}</button>
          <button class="btn d" style="padding:3px 7px" onclick="delChatSess('${esc(cur.id)}')">🗑️ 删会话</button>
        </div>
        <div class="chat-quick-bar">${quickChips}</div>
      </div>
      <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
      <div class="chat-in">
        <div class="prog-wrap hidden" id="chatUpProg" style="margin-top:0"><div class="prog-bar" id="chatUpBar"></div><span id="chatUpTxt">0%</span></div>
        ${chatImgs.length?`<div class="chat-imgs">${chatImgs.map((u,i)=>`<img src="${u}" style="height:42px;border:1px solid var(--bd);border-radius:6px;flex-shrink:0" onclick="chatImgs.splice(${i},1);rWs()" title="点击删除" />`).join("")}</div>`:""}
        <div class="chat-composer">
          <textarea id="chatInput" rows="1" placeholder="输入造纸问题，或上传现场图片..." oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,84)+'px'" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0">
            <input type="file" id="chatImgIn" accept="image/*" multiple class="hidden" onchange="rdChatImgs(event)" />
            <button class="btn" style="padding:6px 8px" onclick="$('chatImgIn').click()" title="传图">📷${chatImgs.length?"("+chatImgs.length+")":""}</button>
            <button class="btn ai" style="padding:6px 12px" onclick="sendChat()">${chatBusy?"...":"发送"}</button>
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
  const {key,bucket}=getActiveAiCfg();
  if(!key){openAiCfg();return alert(`请先配置 ${bucket} 的 API Key！`);}
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  if(cur.msgs.length===0&&q) cur.title=q.slice(0,14);
  const thumbs=await Promise.all(chatImgs.slice(0,3).map(u=>prepImgForAi(u,480,0.7)));
  cur.msgs.push({role:"user",text:q||"（分析附图）",sheetTitle:s?.title||"",imgCount:chatImgs.length,imgs:thumbs});
  cur.updatedAt=Date.now(); svChats(cs); chatBusy=true; rWs();

  const t0=Date.now();
  try{
    let ctxStr="";
    if(s){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProduction:(s.productionRecords||[]).slice(0,3)};
      ctxStr=`\n【附带工艺与最近3班生产数据】：${JSON.stringify(clean)}`;
    }
    let histCtx="";
    if(chatKeepCtx&&cur.msgs.length>1){
      const recent=cur.msgs.slice(-7,-1).map(m=>`${m.role==="user"?"用户":"AI"}: ${cleanTxt(m.text).slice(0,220)}`).join("\n");
      if(recent) histCtx=`\n【最近对话上下文】：\n${recent}`;
    }
    const prompt=`这是造纸工业工程咨询对话。你是资深造纸制浆与抄纸工艺总工。请针对提问给出专业可落地建议，严格按下列 JSON 字段输出：
{"title":"本次主题(<=18字)","conclusion":"一句话总体结论","sections":[{"type":"engine|linkage|control|risk|field","title":"分块标题","items":["可执行建议1","建议2"]}],"craft":[{"item":"工艺参数名","value":"建议取值","note":"依据"}],"production":[{"item":"生产数据项","value":"目标或实测值","note":"调整方向"}]}
【要求】1 禁止 markdown、星号、井号与列表连字符；2 无依据的表格项可留空数组；3 只输出纯 JSON。${ctxStr}${histCtx}\n【本次问题】：${q}`;
    const ans=await callGai(prompt,chatImgs,{expectJson:true,think:"LOW"});
    chatImgs=[];
    const st=parseStruct(ans);
    cur.msgs.push({role:"ai",text:st.conclusion||cleanTxt(st.raw).slice(0,300),struct:st,qRef:q.slice(0,18),ms:Date.now()-t0});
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
  s.updatedAt=Date.now(); await dbPut(s); all=sortSheets(await dbAll());
  m.adopted=true; m.adoptedTo=s.title; svChats(cs);
  rSb(); rWs(); autoP();
  toast(`✅ 已写入《${s.title}》预测分析与生产要素并云同步`);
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

refreshAiCfgEncCache();
boot();

/* [V16.13] 删除按钮收敛 */
(function(){
  const fix=()=>{
    const ws=document.getElementById("ws"); if(!ws) return;
    ws.querySelectorAll(".ac").forEach(card=>{
      const bs=[...card.querySelectorAll("button")].filter(b=>/删除/.test(b.textContent||""));
      if(!bs.length) return;
      const keep=bs.find(b=>/delAnaCard\(/.test(b.getAttribute("onclick")||""))||bs[0];
      bs.forEach(b=>{ if(b!==keep) b.remove(); });
      if(/delAnaCard\(/.test(keep.getAttribute("onclick")||"")){
        keep.textContent="🗑 删除";
        keep.title="只删除这一条分析卡片，不会删除生产台账里的班次记录";
      }
    });
  };
  let pend=null;
  const schedule=()=>{ if(pend) return; pend=setTimeout(()=>{pend=null;fix();},80); };
  const bootFix=()=>{
    fix();
    const t=document.getElementById("ws");
    if(t&&window.MutationObserver) new MutationObserver(schedule).observe(t,{childList:true,subtree:true});
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",bootFix); else bootFix();
})();