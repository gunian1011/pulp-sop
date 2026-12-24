/* ============ 富文本安全排版工具（供学习知识库与记忆本共用） ============ */
function fmtRichHtml(raw){
  const lines=String(raw==null?"":raw).replace(/\r/g,"").split("\n");
  let html="", inUl=false;
  const closeUl=()=>{if(inUl){html+="</ul>";inUl=false;}};
  const inlineFmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
  lines.forEach(line=>{
    const t=line.trim();
    if(!t){closeUl();return;}
    if(/^#{1,4}\s+/.test(t)||/^【[^】]+】/.test(t)){
      closeUl();
      const head=t.replace(/^#{1,4}\s+/,"");
      html+=`<div class="mem-h">${inlineFmt(head)}</div>`;
      return;
    }
    if(/^(⚠|红线|严禁|禁止|注意|关键)[：:：\s]?/.test(t)||/(严禁|红线|退货|氯丙醇|爆裂)/.test(t)&&t.length<90){
      closeUl();
      html+=`<div class="mem-warn">${inlineFmt(t.replace(/^[-•·*]+\s*/,""))}</div>`;
      return;
    }
    if(/^[-•·*]\s+/.test(t)||/^\d{1,2}[.、)）]\s+/.test(t)){
      if(!inUl){html+='<ul class="mem-ul">';inUl=true;}
      const item=t.replace(/^[-•·*]\s+/,"").replace(/^\d{1,2}[.、)）]\s+/,"");
      html+=`<li>${inlineFmt(item)}</li>`;
      return;
    }
    const kv=t.match(/^([^：:]{2,14})[：:]\s*(.+)$/);
    if(kv&&t.length<120){
      closeUl();
      html+=`<div class="mem-kv"><strong>${esc(kv[1])}：</strong><span>${inlineFmt(kv[2])}</span></div>`;
      return;
    }
    closeUl();
    html+=`<p style="margin:3px 0">${inlineFmt(t)}</p>`;
  });
  closeUl();
  return html||'<p style="color:#94a3b8">（空内容）</p>';
}

function autoFormatText(raw){
  const lines=String(raw||"").replace(/\r/g,"").split("\n").map(x=>x.trim()).filter(Boolean);
  return lines.map(t=>{
    if(/^【.+】/.test(t)||/^#{1,4}\s/.test(t)||/^[-•*]\s/.test(t)||/^\d{1,2}[.、]/.test(t)) return t;
    if(t.length<=24&&/[：:]$/.test(t)) return `【${t.replace(/[：:]$/,"")}】`;
    if(/^(严禁|注意|红线|禁止)/.test(t)) return `⚠ ${t}`;
    return `- ${t}`;
  }).join("\n");
}

/* ============ 🧪 湿部化工百科（纯框架，零内置数据 + 云同步） ============ */
const getWCD=()=>{try{return JSON.parse(localStorage.getItem("sop_wet_chem_data")||"[]");}catch(e){return [];}};
const svWCD=d=>{localStorage.setItem("sop_wet_chem_data",JSON.stringify(d));autoP();};
let wcCat="全部";
function openWC(){
  let m=$("wcM");
  if(!m){
    m=document.createElement("div"); m.id="wcM"; m.className="mbk hidden";
    m.innerHTML=`<div class="md" style="max-width:860px"><div class="mdh" style="background:var(--pm)"><h3>🧪 湿部化工百科（框架与数据分离）</h3><button class="mdc" onclick="cls('wcM')">✕</button></div><div class="mdb"><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="wcQ" class="si" style="flex:1;min-width:160px" placeholder="搜化工名、作用、过量后果..." oninput="rWC()" /><button class="btn a" onclick="$('wcImpB').classList.toggle('hidden')">📥 导入JSON</button><button class="btn pm" onclick="$('wcAddB').classList.toggle('hidden')">+ 新增化工</button><button class="btn" onclick="dlJ(getWCD(),'湿部化工数据.json')">导出(.json)</button></div><div id="wcImpB" class="cbx hidden"><div class="fpb" id="wcDrop" style="margin-bottom:6px"><button class="btn a" onclick="$('wcF').click()">📂 选/拖入 .txt/.json 文件</button><input type="file" id="wcF" accept=".txt,.json" class="hidden" onchange="loadTxtFile(this.files[0],'wcT',null,impWC);this.value=''" /><button class="btn pm" onclick="impWC()">确认导入</button></div><textarea id="wcT" rows="4" class="si" placeholder='粘贴 JSON 数组：[{"name":"","cat":"","role":"","timing":"","dosage":"","overdose":"","note":""}]'></textarea></div><div id="wcAddB" class="cbx hidden"><div class="fg"><div class="fgr"><label>化工名称</label><input id="wn" /></div><div class="fgr"><label>分类</label><input id="wc" placeholder="助留/施胶/淀粉/增强/pH/消泡" /></div><div class="fgr full"><label>主要作用</label><input id="wr" /></div><div class="fgr"><label>添加时机与加药点</label><input id="wt" /></div><div class="fgr"><label>常规加入量</label><input id="wd" /></div><div class="fgr full"><label>加入量过高/过低后果</label><textarea id="wo" rows="2"></textarea></div><div class="fgr full"><label>禁忌与注意</label><input id="wn2" /></div></div><button class="btn pm" style="margin-top:6px" onclick="addWC()">保存</button></div><div id="wcCats" style="display:flex;gap:5px;flex-wrap:wrap"></div><div id="wcList"></div></div></div>`;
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
  $("wcList").innerHTML=fl.length?fl.map(x=>{
    const memo=`分类：${x.cat||""}\n作用：${x.role||""}\n时机：${x.timing||""}\n用量：${x.dosage||""}\n⚠ 过量/不足后果：${x.overdose||""}\n注意：${x.note||""}`;
    return `<div class="ac linkage" style="margin-bottom:9px"><h4><span>🧪 ${esc(x.name)} <span class="rt">${esc(x.cat||"")}</span></span><span><button class="btn" style="padding:1px 6px;font-size:11px" onclick="quickSaveMem('${esc(x.name)}','化工要点',${esc(JSON.stringify(memo))})">🧠 存记忆</button> <button class="btn d" style="padding:1px 6px;font-size:11px" onclick="delWC(${ls.indexOf(x)})">删</button></span></h4><p><strong>核心作用：</strong>${esc(x.role)}</p><p><strong>添加时机：</strong>${esc(x.timing)}</p><p><strong>加入量：</strong><strong>${esc(x.dosage)}</strong></p><p style="color:#991b1b;background:#fef2f2;padding:4px 7px;border-radius:4px;margin:4px 0"><strong>⚠ 过高/过低后果：</strong>${esc(x.overdose)}</p><p style="color:#475569"><strong>禁忌注意：</strong>${esc(x.note||"—")}</p></div>`;
  }).join(""):`<p style="text-align:center;color:#64748b;padding:20px">暂无化工数据，请点上方【📥 导入JSON】导入数据包或【+ 新增化工】。</p>`;
}
function impWC(){try{const arr=JSON.parse(strip($("wcT").value));const ls=Array.isArray(arr)?arr:[arr];const map=new Map(getWCD().map(x=>[x.name,x]));let c=0;ls.forEach(x=>{if(x&&x.name){map.set(x.name,x);c++;}});svWCD([...map.values()]);$("wcImpB").classList.add("hidden");$("wcT").value="";rWC();toast(`✅ 已导入 ${c} 种湿部化工`);}catch(e){alert("导入失败："+e.message);}}
function addWC(){const n=$("wn").value.trim();if(!n)return alert("填名称");const d=getWCD();d.unshift({name:n,cat:$("wc").value.trim()||"其他",role:$("wr").value.trim(),timing:$("wt").value.trim(),dosage:$("wd").value.trim(),overdose:$("wo").value.trim(),note:$("wn2").value.trim()});svWCD(d);["wn","wc","wr","wt","wd","wo","wn2"].forEach(k=>$(k).value="");$("wcAddB").classList.add("hidden");rWC();toast("已保存");}
function delWC(i){if(!confirm("删除？"))return;const d=getWCD();d.splice(i,1);svWCD(d);rWC();}

/* ============ 📚 造纸学习知识库（纯框架，零内置数据 + 聚合检索 + 存记忆） ============ */
const getKBD=()=>{try{return JSON.parse(localStorage.getItem("sop_kb_data")||"[]");}catch(e){return [];}};
const svKBD=d=>{localStorage.setItem("sop_kb_data",JSON.stringify(d));autoP();};
let kbTab="kb", kbCat="全部", kbEdId=null;

function openKB(){
  let m=$("kbM");
  if(!m){
    m=document.createElement("div"); m.id="kbM"; m.className="mbk hidden";
    m.innerHTML=`<div class="md" style="max-width:900px"><div class="mdh" style="background:linear-gradient(90deg,#0f766e,#0284c7)"><h3>📚 造纸学习知识库（纯框架 · 导入/检索/一键存记忆）</h3><button class="mdc" onclick="cls('kbM')">✕</button></div><div class="mdb">
      <div class="vtg" style="overflow-x:auto;padding-bottom:2px">
        <button class="vtb on" id="kbT_kb" onclick="swKbTab('kb')">📖 工艺学习条目</button>
        <button class="vtb" id="kbT_wc" onclick="swKbTab('wc')">🧪 湿部化工</button>
        <button class="vtb" id="kbT_df" onclick="swKbTab('df')">🩺 纸病知识</button>
        <button class="vtb" id="kbT_tr" onclick="swKbTab('tr')">🚫 排产禁忌</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <input id="kbQ" class="si" style="flex:1;min-width:160px" placeholder="搜索知识点、关键词、指标原理..." oninput="rKB()" />
        <button class="btn pm" id="kbAddBtn" onclick="openKbEd(null)">+ 新增学习条</button>
        <button class="btn a" id="kbImpBtn" onclick="$('kbImpB').classList.toggle('hidden')">📥 导入JSON</button>
        <button class="btn" id="kbExpBtn" onclick="dlJ(getKBD(),'造纸学习知识库.json')">📤 导出JSON</button>
      </div>
      <div id="kbImpB" class="cbx hidden">
        <div class="fpb" id="kbDrop" style="margin-bottom:6px">
          <button class="btn a" onclick="$('kbF').click()">📂 选/拖入 .txt/.json 文件</button>
          <input type="file" id="kbF" accept=".txt,.json" class="hidden" onchange="loadTxtFile(this.files[0],'kbImpT',null,impKB);this.value=''" />
          <button class="btn pm" onclick="impKB()">确认导入</button>
          <button class="btn" onclick="cpKbTpl()">📋 复制JSON模板</button>
        </div>
        <textarea id="kbImpT" rows="4" class="si" placeholder='粘贴 JSON：[{"title":"主题","cat":"分类","tags":["标签"],"content":"内容支持【小标题】与 - 列表"}]'></textarea>
      </div>
      <div id="kbEdB" class="cbx hidden">
        <div class="fg">
          <div class="fgr"><label>知识点标题</label><input id="kbET" /></div>
          <div class="fgr"><label>分类</label><input id="kbEC" placeholder="制浆打浆 / 网部压榨 / 涂布施胶 / 物理指标 / 其他" /></div>
          <div class="fgr full"><label>标签（空格或逗号分隔）</label><input id="kbEG" placeholder="游离度 结合力 耐折" /></div>
          <div class="fgr full"><label>内容正文（支持 【小标题】、- 列表、⚠ 红线高亮）</label><textarea id="kbEB" rows="5"></textarea></div>
        </div>
        <div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap">
          <button class="btn pm" onclick="svKbEd()">💾 保存知识</button>
          <button class="btn" onclick="$('kbEB').value=autoFormatText($('kbEB').value)">✨ 自动排版</button>
          <button class="btn" onclick="$('kbEdB').classList.add('hidden')">取消</button>
        </div>
      </div>
      <div id="kbCats" style="display:flex;gap:5px;flex-wrap:wrap"></div>
      <div id="kbOut"></div>
    </div></div>`;
    document.body.appendChild(m);
    bindDrop("kbDrop",fs=>loadTxtFile(fs[0],"kbImpT",null,impKB));
  }
  kbTab="kb"; kbCat="全部"; rKB(); m.classList.remove("hidden");
}
function swKbTab(t){
  kbTab=t;
  ["kb","wc","df","tr"].forEach(k=>$("kbT_"+k)?.classList.toggle("on",k===t));
  ["kbAddBtn","kbImpBtn","kbExpBtn"].forEach(id=>$(id)?.classList.toggle("hidden",t!=="kb"));
  if(t!=="kb"){$("kbImpB")?.classList.add("hidden");$("kbEdB")?.classList.add("hidden");}
  rKB();
}
function openKbEd(id){
  kbEdId=id;
  const hit=id?getKBD().find(x=>x.id===id):null;
  $("kbET").value=hit?.title||""; $("kbEC").value=hit?.cat||"";
  $("kbEG").value=(hit?.tags||[]).join(" "); $("kbEB").value=hit?.content||"";
  $("kbEdB").classList.remove("hidden");
}
function svKbEd(){
  const title=$("kbET").value.trim(), content=$("kbEB").value.trim();
  if(!title||!content) return alert("请填写标题和内容");
  const cat=$("kbEC").value.trim()||"综合工艺", tags=$("kbEG").value.split(/[\s,，;；]+/).filter(Boolean);
  const ls=getKBD();
  const rec={id:kbEdId||("kb_"+Date.now()+"_"+Math.random().toString(36).slice(2,5)),title,cat,tags,content,updatedAt:Date.now(),createdAt:nowStr()};
  const idx=kbEdId?ls.findIndex(x=>x.id===kbEdId):-1;
  if(idx>=0) ls[idx]=rec; else ls.unshift(rec);
  svKBD(ls); $("kbEdB").classList.add("hidden"); rKB(); toast("✅ 学习条目已保存");
}
function delKB(id){if(!confirm("删除该学习条目？"))return;svKBD(getKBD().filter(x=>x.id!==id));rKB();}
function cpKbTpl(){
  const tpl=JSON.stringify([{title:"示例标题",cat:"制浆打浆",tags:["标签1","标签2"],content:"【核心机理】\n- 要点一\n- 要点二\n⚠ 红线提醒"}],null,2);
  $("kbImpT").value=tpl; toast("已填入 JSON 模板格式");
}
function impKB(){
  try{
    const raw=JSON.parse(strip($("kbImpT").value)), arr=Array.isArray(raw)?raw:[raw];
    const ls=getKBD(), byT=new Map(ls.map(x=>[x.title,x]));
    let cnt=0;
    arr.forEach(x=>{
      if(!x||typeof x!=="object") return;
      const title=String(x.title||x.name||"").trim(), content=String(x.content||x.body||x.text||"").trim();
      if(!title||!content) return;
      const rec={id:x.id||("kb_"+Date.now()+"_"+Math.random().toString(36).slice(2,6)),title,cat:String(x.cat||x.category||"综合工艺").trim(),tags:Array.isArray(x.tags)?x.tags:[],content,updatedAt:Date.now(),createdAt:x.createdAt||nowStr()};
      byT.set(title,rec); cnt++;
    });
    svKBD([...byT.values()]); $("kbImpB").classList.add("hidden"); $("kbImpT").value=""; rKB();
    toast(`✅ 已导入 ${cnt} 条学习知识`);
  }catch(e){alert("导入失败："+e.message);}
}
function rKB(){
  const q=($("kbQ").value||"").trim().toLowerCase(), catsEl=$("kbCats"), out=$("kbOut");
  if(kbTab==="kb"){
    const ls=getKBD(), cs=["全部",...new Set(ls.map(x=>x.cat||"综合工艺"))];
    if(!cs.includes(kbCat)) kbCat="全部";
    catsEl.innerHTML=cs.map(c=>`<span class="dfp ${c===kbCat?'on':''}" onclick="kbCat='${esc(c)}';rKB()">${esc(c)}</span>`).join("");
    const fl=ls.filter(x=>(kbCat==="全部"||(x.cat||"综合工艺")===kbCat)&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
    out.innerHTML=fl.length?fl.map(x=>`<div class="mem-card">
      <div class="mem-hd">
        <div><strong>📖 ${esc(x.title)}</strong> <span class="rt">${esc(x.cat||"综合")}</span> ${(x.tags||[]).map(t=>`<span class="mem-tag">#${esc(t)}</span>`).join("")}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button class="btn pu" style="padding:2px 7px;font-size:11px" onclick="quickSaveMem('${esc(x.title)}','学习笔记',${esc(JSON.stringify(x.content))})">🧠 存记忆</button>
          <button class="btn" style="padding:2px 7px;font-size:11px" onclick="openKbEd('${esc(x.id)}')">编辑</button>
          <button class="btn d" style="padding:2px 7px;font-size:11px" onclick="delKB('${esc(x.id)}')">删</button>
        </div>
      </div>
      <div class="mem-body">${fmtRichHtml(x.content)}</div>
    </div>`).join(""):`<div style="text-align:center;padding:24px;color:#64748b;font-size:12.5px">暂无学习条目（代码内不预存数据）。请点上方 <strong>【📥 导入JSON】</strong> 或 <strong>【+ 新增学习条】</strong>。</div>`;
    return;
  }
  catsEl.innerHTML="";
  if(kbTab==="wc"){
    const fl=getWCD().filter(x=>!q||JSON.stringify(x).toLowerCase().includes(q));
    out.innerHTML=fl.length?fl.map(x=>`<div class="ac linkage"><h4><span>🧪 ${esc(x.name)} <span class="rt">${esc(x.cat||"")}</span></span><button class="btn pu" style="padding:2px 7px;font-size:11px" onclick="quickSaveMem('${esc(x.name)}','化工要点',${esc(JSON.stringify('作用:'+x.role+'\n时机:'+x.timing+'\n用量:'+x.dosage+'\n过量:'+x.overdose))})">🧠 存记忆</button></h4><p><strong>作用：</strong>${esc(x.role)} ｜ <strong>用量：</strong>${esc(x.dosage)}</p><p style="color:#991b1b"><strong>过量/不足：</strong>${esc(x.overdose)}</p></div>`).join(""):`<p style="text-align:center;color:#64748b;padding:18px">湿部化工库为空，请先到【🧪 湿部化工】导入 JSON。</p>`;
    return;
  }
  if(kbTab==="df"){
    const fl=getDfs().filter(d=>!q||JSON.stringify(d).toLowerCase().includes(q));
    out.innerHTML=fl.map(d=>`<div class="ac" style="border-color:var(--pu);background:#faf5ff"><h4 style="color:var(--pu)"><span>🩺 ${esc(d.n)} (${esc(d.g)})</span><button class="btn pu" style="padding:2px 7px;font-size:11px" onclick="quickSaveMem('${esc(d.n)}','纸病笔记',${esc(JSON.stringify('成因:'+d.c+'\n改进:'+d.f))})">🧠 存记忆</button></h4><p><strong>成因：</strong>${esc(d.c)}</p><p><strong>改进：</strong>${esc(d.f)}</p></div>`).join("");
    return;
  }
  const tr=TR.filter(x=>!q||JSON.stringify(x).toLowerCase().includes(q));
  out.innerHTML=tr.map(x=>`<div class="ac risk"><h4><span>🚫 ${esc(x.f)} → ${esc(x.t)} <span class="bwn">${esc(x.w)}</span></span><button class="btn pu" style="padding:2px 7px;font-size:11px" onclick="quickSaveMem('${esc(x.f+'→'+x.t)}','易忘红线',${esc(JSON.stringify('⚠ '+x.r))})">🧠 存记忆</button></h4><p>${esc(x.r)}</p></div>`).join("");
}

/* ============ 🧠 记忆本（学习笔记与易忘要点记事本：排版 + JSON导入导出 + 云同步） ============ */
const getMems=()=>{try{return JSON.parse(localStorage.getItem("sop_memories")||"[]");}catch(e){return [];}};
const svMems=d=>{
  d.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.updatedAt||0)-(a.updatedAt||0));
  localStorage.setItem("sop_memories",JSON.stringify(d));
  autoP();
};
let memCat="全部", memEdId=null;

function openMem(){
  let m=$("memM");
  if(!m){
    m=document.createElement("div"); m.id="memM"; m.className="mbk hidden";
    m.innerHTML=`<div class="md" style="max-width:880px"><div class="mdh" style="background:linear-gradient(90deg,#5b21b6,#0369a1)"><h3>🧠 记忆本（学习内容 & 易忘红线 · 自动排版）</h3><button class="mdc" onclick="cls('memM')">✕</button></div><div class="mdb">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <input id="memQ" class="si" style="flex:1;min-width:160px" placeholder="搜标题、标签、易忘点..." oninput="rMem()" />
        <button class="btn pu" onclick="openMemEd(null)">+ 新建记忆</button>
        <button class="btn a" onclick="$('memImpB').classList.toggle('hidden')">📥 导入JSON</button>
        <button class="btn" onclick="dlJ(getMems(),'造纸记忆本_'+todayStr()+'.json')">📤 导出JSON</button>
      </div>
      <div id="memImpB" class="cbx hidden">
        <div class="fpb" id="memDrop" style="margin-bottom:6px">
          <button class="btn a" onclick="$('memF').click()">📂 选/拖入 .txt/.json 文件</button>
          <input type="file" id="memF" accept=".txt,.json" class="hidden" onchange="loadTxtFile(this.files[0],'memImpT',null,impMemFromTxt);this.value=''" />
          <button class="btn pm" onclick="impMemFromTxt()">确认导入</button>
          <button class="btn" onclick="cpMemTpl()">📋 填入JSON模板</button>
        </div>
        <textarea id="memImpT" rows="4" class="si" placeholder='粘贴 JSON：[{"title":"标题","category":"易忘红线","tags":["耐折"],"pinned":true,"content":"【小标题】\n- 要点1\n⚠ 红线"}]'></textarea>
      </div>
      <div id="memEdB" class="cbx hidden">
        <div class="fg">
          <div class="fgr"><label>标题（一句话概括要点）</label><input id="mmT" placeholder="例如：240g 防爆耐折必查点" /></div>
          <div class="fgr"><label>分类</label><input id="mmC" list="mmCatsPr" placeholder="易忘红线" /><datalist id="mmCatsPr"><option value="易忘红线"></option><option value="学习笔记"></option><option value="调机口诀"></option><option value="化工要点"></option><option value="设备保养"></option><option value="交接备忘"></option></datalist></div>
          <div class="fgr"><label>标签（空格或逗号分隔）</label><input id="mmG" placeholder="耐折 颜店 40:60" /></div>
          <div class="fgr" style="justify-content:flex-end"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;padding-top:16px"><input type="checkbox" id="mmPin" style="width:auto" /> 📌 置顶到最前</label></div>
          <div class="fgr full">
            <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <span>正文内容（支持自动排版）</span>
              <span style="display:flex;gap:4px;flex-wrap:wrap">
                <button type="button" class="btn" style="padding:2px 6px;font-size:11px" onclick="insMemFmt('【小标题】\n')">+ 小标题</button>
                <button type="button" class="btn" style="padding:2px 6px;font-size:11px" onclick="insMemFmt('- ')">+ 列表</button>
                <button type="button" class="btn" style="padding:2px 6px;font-size:11px" onclick="insMemFmt('⚠ ')">+ 红线</button>
                <button type="button" class="btn a" style="padding:2px 6px;font-size:11px" onclick="$('mmB').value=autoFormatText($('mmB').value)">✨ 自动排版</button>
              </span>
            </label>
            <textarea id="mmB" rows="6" placeholder="输入笔记或粘贴杂乱文本后点右上角【✨ 自动排版】..."></textarea>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:7px"><button class="btn pu" onclick="svMemEd()">💾 保存并排版</button><button class="btn" onclick="$('memEdB').classList.add('hidden')">取消</button></div>
      </div>
      <div id="memCats" style="display:flex;gap:5px;flex-wrap:wrap"></div>
      <div id="memList"></div>
    </div></div>`;
    document.body.appendChild(m);
    bindDrop("memDrop",fs=>loadTxtFile(fs[0],"memImpT",null,impMemFromTxt));
  }
  memCat="全部"; rMem(); m.classList.remove("hidden");
}
function insMemFmt(prefix){const el=$("mmB");if(!el)return;const s=el.selectionStart||0,v=el.value;el.value=v.slice(0,s)+(s>0&&v[s-1]!=="\n"?"\n":"")+prefix+v.slice(s);el.focus();}
function openMemEd(id){
  memEdId=id;
  const hit=id?getMems().find(x=>x.id===id):null;
  $("mmT").value=hit?.title||""; $("mmC").value=hit?.category||"易忘红线";
  $("mmG").value=(hit?.tags||[]).join(" "); $("mmPin").checked=!!hit?.pinned;
  $("mmB").value=hit?.content||"";
  $("memEdB").classList.remove("hidden");
}
function svMemEd(){
  const title=$("mmT").value.trim(), content=$("mmB").value.trim();
  if(!title||!content) return alert("请填写标题和内容");
  const category=$("mmC").value.trim()||"学习笔记";
  const tags=$("mmG").value.split(/[\s,，;；]+/).filter(Boolean);
  const pinned=!!$("mmPin").checked;
  const ls=getMems(), idx=memEdId?ls.findIndex(x=>x.id===memEdId):-1;
  const rec={id:memEdId||("mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5)),title,category,tags,pinned,content,createdAt:(idx>=0?ls[idx].createdAt:nowStr()),updatedAt:Date.now()};
  if(idx>=0) ls[idx]=rec; else ls.unshift(rec);
  svMems(ls); $("memEdB").classList.add("hidden"); rMem(); toast("✅ 已存入记忆本并云同步");
}
function togPinMem(id){svMems(getMems().map(x=>x.id===id?{...x,pinned:!x.pinned,updatedAt:Date.now()}:x));rMem();}
function delMem(id){if(!confirm("删除这条记忆？"))return;svMems(getMems().filter(x=>x.id!==id));rMem();}
function cpMemTpl(){
  $("memImpT").value=JSON.stringify([{title:"示例：易忘红线笔记",category:"易忘红线",tags:["耐折","换批"],pinned:true,content:"【操作核心】\n- 第一条要点\n- 第二条要点\n⚠ 严禁操作红线说明"}],null,2);
  toast("已填入记忆本 JSON 模板");
}
function importMemList(arr){
  const ls=getMems(), byId=new Map(ls.map(x=>[x.id,x])), byT=new Map(ls.map(x=>[x.title,x]));
  let cnt=0;
  (Array.isArray(arr)?arr:[arr]).forEach(x=>{
    if(!x||typeof x!=="object") return;
    const title=String(x.title||x.name||"").trim();
    const content=String(x.content!==undefined?x.content:(x.body!==undefined?x.body:(x.text!==undefined?x.text:(x.note||"")))).trim();
    if(!title||!content) return;
    const hit=(x.id&&byId.get(x.id))||byT.get(title);
    const id=hit?hit.id:(x.id||("mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,6)));
    const rec={id,title,category:String(x.category||x.cat||"学习笔记").trim(),tags:Array.isArray(x.tags)?x.tags:String(x.tags||"").split(/[\s,，]+/).filter(Boolean),pinned:!!x.pinned,content,createdAt:x.createdAt||hit?.createdAt||nowStr(),updatedAt:Date.now()};
    byId.set(id,rec); byT.set(title,rec); cnt++;
  });
  svMems([...byId.values()]);
  return cnt;
}
function impMemFromTxt(){
  try{
    const raw=JSON.parse(strip($("memImpT").value));
    const arr=Array.isArray(raw)?raw:(Array.isArray(raw?.memories)?raw.memories:[raw]);
    const cnt=importMemList(arr);
    $("memImpB").classList.add("hidden"); $("memImpT").value=""; rMem();
    toast(`✅ 已导入 ${cnt} 条记忆并排版`);
  }catch(e){alert("导入失败："+e.message);}
}
function quickSaveMem(title,category,content){
  const cnt=importMemList([{title:String(title||"记忆要点").slice(0,40),category:category||"学习笔记",content:String(content||""),pinned:false}]);
  if(cnt) toast(`🧠 已存到记忆本《${String(title).slice(0,16)}》`);
}
function rMem(){
  const ls=getMems(), q=($("memQ").value||"").trim().toLowerCase();
  const cs=["全部","📌置顶",...new Set(ls.map(x=>x.category||"学习笔记"))];
  if(!cs.includes(memCat)) memCat="全部";
  $("memCats").innerHTML=cs.map(c=>`<span class="dfp ${c===memCat?'on':''}" onclick="memCat='${esc(c)}';rMem()">${esc(c)}</span>`).join("");
  const fl=ls.filter(x=>{
    if(memCat==="📌置顶"&&!x.pinned) return false;
    else if(memCat!=="全部"&&memCat!=="📌置顶"&&(x.category||"学习笔记")!==memCat) return false;
    return !q||JSON.stringify(x).toLowerCase().includes(q);
  });
  $("memList").innerHTML=fl.length?fl.map(x=>`<div class="mem-card ${x.pinned?'pin':''}">
    <div class="mem-hd">
      <div>
        ${x.pinned?'<span class="bpr">📌 置顶</span> ':""}
        <strong style="font-size:14px;color:var(--p)">${esc(x.title)}</strong>
        <span class="rt">${esc(x.category||"笔记")}</span>
        <span style="font-size:11px;color:#64748b;margin-left:4px">🕒 ${esc(x.createdAt||"")}</span>
        ${(x.tags||[]).length?`<div style="margin-top:4px">${x.tags.map(t=>`<span class="mem-tag">#${esc(t)}</span>`).join("")}</div>`:""}
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        <button class="btn" style="padding:2px 7px;font-size:11px" onclick="togPinMem('${esc(x.id)}')">${x.pinned?"取消置顶":"📌 置顶"}</button>
        <button class="btn" style="padding:2px 7px;font-size:11px" onclick="openMemEd('${esc(x.id)}')">编辑</button>
        <button class="btn d" style="padding:2px 7px;font-size:11px" onclick="delMem('${esc(x.id)}')">删</button>
      </div>
    </div>
    <div class="mem-body">${fmtRichHtml(x.content)}</div>
  </div>`).join(""):`<div style="text-align:center;padding:26px;color:#64748b;font-size:12.5px">记忆本暂无内容（纯框架，无预设数据）。<br>点 <strong>【+ 新建记忆】</strong>、<strong>【📥 导入JSON】</strong>，或在 AI 顾问/知识库里点 <strong>🧠 存记忆</strong> 即可沉淀记录！</div>`;
}

/* ============ 扩展云同步包与快速导入以支持知识库 (kbData) ============ */
(function hookBundleAndQi(){
  const origMk=window.mkBundle, origApply=window.applyBundle, origDoQi=window.doQi;
  window.mkBundle=function(sheets,src){
    const bd=origMk(sheets,src);
    bd.kbData=getKBD();
    return bd;
  };
  window.applyBundle=async function(data,syncPlugins){
    if(data&&data.__bundle&&Array.isArray(data.kbData)) localStorage.setItem("sop_kb_data",JSON.stringify(data.kbData));
    return origApply(data,syncPlugins);
  };
  window.doQi=async function(){
    try{
      const raw=strip($("qiT").value);
      if(raw){
        const ps=JSON.parse(raw), ls=Array.isArray(ps)?ps:[ps];
        const isChem=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&x.name&&(x.role!==undefined||x.overdose!==undefined||x.dosage!==undefined);
        const isKb=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&(x.cat||x.tags)&&(x.content!==undefined||x.body!==undefined)&&(x.title||x.name);
        if((!Array.isArray(ps)&&Array.isArray(ps?.wetChem)&&!ps.lines)||(ls.length&&ls.every(isChem))){
          const arr=(!Array.isArray(ps)&&ps.wetChem)?ps.wetChem:ls;
          const map=new Map(getWCD().map(x=>[x.name,x]));
          arr.forEach(x=>{if(x&&x.name)map.set(x.name,x);});
          svWCD([...map.values()]); cls("qiM"); openWC(); toast(`✅ 已导入 ${arr.length} 种湿部化工`); return;
        }
        if((!Array.isArray(ps)&&Array.isArray(ps?.kbData)&&!ps.lines)||(ls.length&&ls.every(isKb))){
          const arr=(!Array.isArray(ps)&&ps.kbData)?ps.kbData:ls;
          $("kbImpT")?$("kbImpT").value=JSON.stringify(arr):null;
          const cur=getKBD(), byT=new Map(cur.map(x=>[x.title,x]));
          arr.forEach(x=>{const t=String(x.title||x.name||"").trim(),c=String(x.content||x.body||"").trim();if(t&&c)byT.set(t,{id:x.id||("kb_"+Date.now()+Math.random().toString(36).slice(2,5)),title:t,cat:x.cat||x.category||"综合",tags:Array.isArray(x.tags)?x.tags:[],content:c,updatedAt:Date.now(),createdAt:x.createdAt||nowStr()});});
          svKBD([...byT.values()]); cls("qiM"); openKB(); toast(`✅ 已导入 ${arr.length} 条学习知识`); return;
        }
      }
    }catch(e){}
    return origDoQi();
  };
})();