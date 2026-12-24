/* ============ 记忆本富文本安全排版工具 ============ */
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
      html+=`<div class="mem-h">${inlineFmt(t.replace(/^#{1,4}\s+/,""))}</div>`;
      return;
    }
    if(/^(⚠|红线|严禁|禁止|注意|关键)[：:：\s]?/.test(t)||(/(严禁|红线|退货|氯丙醇|爆裂)/.test(t)&&t.length<90)){
      closeUl();
      html+=`<div class="mem-warn">${inlineFmt(t.replace(/^[-•·*]+\s*/,""))}</div>`;
      return;
    }
    if(/^[-•·*]\s+/.test(t)||/^\d{1,2}[.、)）]\s+/.test(t)){
      if(!inUl){html+='<ul class="mem-ul">';inUl=true;}
      html+=`<li>${inlineFmt(t.replace(/^[-•·*]\s+/,"").replace(/^\d{1,2}[.、)）]\s+/,""))}</li>`;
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
function saveWcToMem(i){
  const x=getWCD()[i]; if(!x) return;
  quickSaveMem(x.name,"化工要点",`分类：${x.cat||""}\n作用：${x.role||""}\n时机：${x.timing||""}\n用量：${x.dosage||""}\n⚠ 过高/过低后果：${x.overdose||""}\n注意：${x.note||""}`);
}
function rWC(){
  const ls=getWCD(),q=($("wcQ").value||"").trim().toLowerCase(),cs=["全部",...new Set(ls.map(x=>x.cat||"其他"))];
  if(!cs.includes(wcCat)) wcCat="全部";
  $("wcCats").innerHTML=cs.map(c=>`<span class="dfp ${c===wcCat?'on':''}" onclick="wcCat='${esc(c)}';rWC()">${esc(c)}</span>`).join("");
  const fl=ls.filter(x=>(wcCat==="全部"||(x.cat||"其他")===wcCat)&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
  $("wcList").innerHTML=fl.length?fl.map(x=>`<div class="ac linkage" style="margin-bottom:9px"><h4><span>🧪 ${esc(x.name)} <span class="rt">${esc(x.cat||"")}</span></span><span><button class="btn" style="padding:1px 6px;font-size:11px" onclick="saveWcToMem(${ls.indexOf(x)})">🧠 存记忆</button> <button class="btn d" style="padding:1px 6px;font-size:11px" onclick="delWC(${ls.indexOf(x)})">删</button></span></h4><p><strong>核心作用：</strong>${esc(x.role)}</p><p><strong>添加时机：</strong>${esc(x.timing)}</p><p><strong>加入量：</strong><strong>${esc(x.dosage)}</strong></p><p style="color:#991b1b;background:#fef2f2;padding:4px 7px;border-radius:4px;margin:4px 0"><strong>⚠ 过高/过低后果：</strong>${esc(x.overdose)}</p><p style="color:#475569"><strong>禁忌注意：</strong>${esc(x.note||"—")}</p></div>`).join(""):`<p style="text-align:center;color:#64748b;padding:20px">暂无化工数据，请点上方【📥 导入JSON】导入数据包或【+ 新增化工】。</p>`;
}
function impWC(){try{const arr=JSON.parse(strip($("wcT").value));const ls=Array.isArray(arr)?arr:[arr];const map=new Map(getWCD().map(x=>[x.name,x]));let c=0;ls.forEach(x=>{if(x&&x.name){map.set(x.name,x);c++;}});svWCD([...map.values()]);$("wcImpB").classList.add("hidden");$("wcT").value="";rWC();toast(`✅ 已导入 ${c} 种湿部化工`);}catch(e){alert("导入失败："+e.message);}}
function addWC(){const n=$("wn").value.trim();if(!n)return alert("填名称");const d=getWCD();d.unshift({name:n,cat:$("wc").value.trim()||"其他",role:$("wr").value.trim(),timing:$("wt").value.trim(),dosage:$("wd").value.trim(),overdose:$("wo").value.trim(),note:$("wn2").value.trim()});svWCD(d);["wn","wc","wr","wt","wd","wo","wn2"].forEach(k=>$(k).value="");$("wcAddB").classList.add("hidden");rWC();toast("已保存");}
function delWC(i){if(!confirm("删除？"))return;const d=getWCD();d.splice(i,1);svWCD(d);rWC();}

/* ============ 🧠 记忆本（学习内容 & 易忘点 · 自动排版 + JSON导入导出 + 云同步） ============ */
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
  </div>`).join(""):`<div style="text-align:center;padding:26px;color:#64748b;font-size:12.5px">记忆本暂无内容（纯框架，无预设数据）。<br>点 <strong>【+ 新建记忆】</strong>、<strong>【📥 导入JSON】</strong>，或在 AI 顾问/化工/纸病里点 <strong>🧠 存记忆</strong> 即可沉淀记录！</div>`;
}

/* ============ 扩展快速导入以支持湿部化工 JSON ============ */
(function hookChemQi(){
  const origDoQi=window.doQi;
  window.doQi=async function(){
    try{
      const raw=strip($("qiT").value);
      if(raw){
        const ps=JSON.parse(raw), ls=Array.isArray(ps)?ps:[ps];
        const isChem=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&x.name&&(x.role!==undefined||x.overdose!==undefined||x.dosage!==undefined);
        if((!Array.isArray(ps)&&Array.isArray(ps?.wetChem)&&!ps.lines)||(ls.length&&ls.every(isChem))){
          const arr=(!Array.isArray(ps)&&ps.wetChem)?ps.wetChem:ls;
          const map=new Map(getWCD().map(x=>[x.name,x]));
          arr.forEach(x=>{if(x&&x.name)map.set(x.name,x);});
          svWCD([...map.values()]); cls("qiM"); openWC(); toast(`✅ 已导入 ${arr.length} 种湿部化工`); return;
        }
      }
    }catch(e){}
    return origDoQi();
  };
  // 让“⚙️ 更多 ▾”菜单精准落在点击按钮正下方，不遮挡手机两行顶栏
  const origTogMore=window.togMore;
  window.togMore=function(e){
    origTogMore(e);
    const mm=$("moreMenu"), btn=e?.currentTarget;
    if(mm&&btn&&!mm.classList.contains("hidden")){
      const rc=btn.getBoundingClientRect();
      mm.style.top=Math.round(rc.bottom+4)+"px";
    }
  };
})();