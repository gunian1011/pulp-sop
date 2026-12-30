/* ============ 富文本安全排版工具 ============ */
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
    html+=`<p style="margin:4px 0">${inlineFmt(t)}</p>`;
  });
  closeUl();
  return html||'<p style="color:#94a3b8">（空内容）</p>';
}

// 造纸学习文章舒展分块排版（按【小标题】自动切分独立区块，避免文字挤成一团）
function fmtArticleHtml(raw){
  const lines=String(raw==null?"":raw).replace(/\r/g,"").split("\n");
  const secs=[];
  let cur={title:"",lines:[]};
  lines.forEach(line=>{
    const t=line.trim();
    if(!t) return;
    if(/^#{1,4}\s+/.test(t)||/^【[^】]{1,40}】$/.test(t)){
      if(cur.title||cur.lines.length) secs.push(cur);
      cur={title:t.replace(/^#{1,4}\s+/,"").replace(/^【|】$/g,""),lines:[]};
    }else cur.lines.push(line);
  });
  if(cur.title||cur.lines.length) secs.push(cur);
  if(!secs.length) return '<p style="color:#94a3b8">（空内容）</p>';
  return secs.map(s=>{
    const body=fmtRichHtml(s.lines.join("\n"));
    if(s.title) return `<div class="kb-sec"><div class="kb-sec-t">📌 ${esc(s.title)}</div><div>${body}</div></div>`;
    return `<div style="margin:6px 0">${body}</div>`;
  }).join("");
}

function autoFormatText(raw){
  const lines=String(raw||"").replace(/\r/g,"").split("\n").map(x=>x.trim()).filter(Boolean);
  return lines.map(t=>{
    if(/^【.+】/.test(t)||/^#{1,4}\s/.test(t)||/^[-•*]\s/.test(t)||/^\d{1,2}[.、]/.test(t)) return t;
    if(t.length<=26&&/[：:]$/.test(t)) return `【${t.replace(/[：:]$/,"")}】`;
    if(/^(严禁|注意|红线|禁止|关键)/.test(t)) return `⚠ ${t}`;
    return `- ${t}`;
  }).join("\n");
}

/* ============ 🧪 湿部化工百科（纯框架，零数据） ============ */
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
  $("wcList").innerHTML=fl.length?fl.map(x=>`<div class="ac linkage" style="margin-bottom:9px"><h4><span>🧪 ${esc(x.name)} <span class="rt">${esc(x.cat||"")}</span></span><span><button class="btn" style="padding:1px 6px;font-size:11px" onclick="saveWcToMem(${ls.indexOf(x)})">🧠 存记忆</button> <button class="btn d" style="padding:1px 6px;font-size:11px" onclick="delWC(${ls.indexOf(x)})">删</button></span></h4><p><strong>核心作用：</strong>${esc(x.role)}</p><p><strong>添加时机：</strong>${esc(x.timing)}</p><p><strong>加入量：</strong><strong>${esc(x.dosage)}</strong></p><p style="color:#991b1b;background:#fef2f2;padding:4px 7px;border-radius:4px;margin:4px 0"><strong>⚠ 过高/过低后果：</strong>${esc(x.overdose)}</p><p style="color:#475569"><strong>禁忌注意：</strong>${esc(x.note||"—")}</p></div>`).join(""):`<p style="text-align:center;color:#64748b;padding:20px">暂无化工数据，请点上方【📥 导入JSON】或【+ 新增化工】。</p>`;
}
function impWC(){try{const arr=JSON.parse(strip($("wcT").value));const ls=Array.isArray(arr)?arr:[arr];const map=new Map(getWCD().map(x=>[x.name,x]));let c=0;ls.forEach(x=>{if(x&&x.name){map.set(x.name,x);c++;}});svWCD([...map.values()]);$("wcImpB").classList.add("hidden");$("wcT").value="";rWC();toast(`✅ 已导入 ${c} 种湿部化工`);}catch(e){alert("导入失败："+e.message);}}
function addWC(){const n=$("wn").value.trim();if(!n)return alert("填名称");const d=getWCD();d.unshift({name:n,cat:$("wc").value.trim()||"其他",role:$("wr").value.trim(),timing:$("wt").value.trim(),dosage:$("wd").value.trim(),overdose:$("wo").value.trim(),note:$("wn2").value.trim()});svWCD(d);["wn","wc","wr","wt","wd","wo","wn2"].forEach(k=>$(k).value="");$("wcAddB").classList.add("hidden");rWC();toast("已保存");}
function delWC(i){if(!confirm("删除？"))return;const d=getWCD();d.splice(i,1);svWCD(d);rWC();}

/* ============ 📚 造纸学习（卡片归类 + 舒展分块阅读 + 微信多路抓取/剪贴板兜底） ============ */
const getKBD=()=>{try{return JSON.parse(localStorage.getItem("sop_kb_data")||"[]");}catch(e){return [];}};
const svKBD=d=>{localStorage.setItem("sop_kb_data",JSON.stringify(d));autoP();};
const KB_CATS=["制浆打浆","抄纸湿部","湿部化工","涂布施胶","纸病诊断","设备保养","网文摘录"];
let kbCat="全部", kbEdId=null, kbReadId=null;

function guessKbCat(title,text){
  const s=(title+" "+text.slice(0,800)).toLowerCase();
  if(/akd|松香|助留|助滤|湿强|pae|干强|硫酸铝|消泡|阳离子淀粉|施胶/.test(s)) return "湿部化工";
  if(/掉粉|掉毛|起泡|分层|压花|耐折|爆色|翘曲|荷叶边|压黑|纸病|尘埃|黑点/.test(s)) return "纸病诊断";
  if(/涂布|刮棒|表胶|表面施胶|压光|pps|粗糙度|光泽/.test(s)) return "涂布施胶";
  if(/游离度|csf|磨浆|打浆|碎浆|配比|疏解|损纸|叩解/.test(s)) return "制浆打浆";
  if(/流浆箱|网部|压榨|烘缸|毛毯|真空|水线|着网|抄造/.test(s)) return "抄纸湿部";
  if(/保养|维修|磨片|刮刀|圆刀|清洗|轴承|更换/.test(s)) return "设备保养";
  return "网文摘录";
}
function kbCatCls(c){
  if(/制浆/.test(c)) return "c-pulp";
  if(/化工/.test(c)) return "c-chem";
  if(/纸病/.test(c)) return "c-def";
  if(/涂布/.test(c)) return "c-coat";
  if(/抄纸/.test(c)) return "c-pm";
  return "";
}
const isBlockedArticle=t=>/环境异常|完成验证后即可继续|请在微信客户端打开|该内容已被发布者删除|此内容因违规无法查看|Just a moment/i.test(String(t||""));

function extractHtmlArticle(html,url){
  const doc=new DOMParser().parseFromString(html,"text/html");
  doc.querySelectorAll("script,style,noscript,iframe,nav,header,footer,.ad,.ads").forEach(el=>el.remove());
  const title=(doc.querySelector("#activity-name")?.textContent||doc.querySelector('meta[property="og:title"]')?.getAttribute("content")||doc.querySelector("h1")?.textContent||doc.title||"").replace(/\s+/g," ").trim();
  const root=doc.querySelector("#js_content, article, main, .article-content, .post-content, .rich_media_content, #content, .entry-content")||doc.body;
  const blocks=[];
  root?.querySelectorAll("h1,h2,h3,h4,p,li,blockquote,tr").forEach(el=>{
    const txt=el.textContent.replace(/\s+/g," ").trim();
    if(!txt||txt.length<2) return;
    if(/^H[1-4]$/.test(el.tagName)) blocks.push(`【${txt}】`);
    else if(el.tagName==="LI") blocks.push(`- ${txt}`);
    else if(el.tagName==="TR"){
      const cells=[...el.querySelectorAll("th,td")].map(c=>c.textContent.replace(/\s+/g," ").trim()).filter(Boolean);
      if(cells.length) blocks.push(cells.join(" ｜ "));
    }else blocks.push(txt);
  });
  const dedup=[]; blocks.forEach(b=>{if(dedup[dedup.length-1]!==b) dedup.push(b);});
  let content=dedup.join("\n").trim();
  if(!content&&root) content=root.textContent.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
  return {title:title||url,content};
}

function cleanJinaMarkdown(txt,url){
  const lines=String(txt||"").replace(/\r/g,"").split("\n"), body=[];
  let title="", inContent=false;
  for(const l of lines){
    if(!inContent&&/^Title:\s*/i.test(l)){title=l.replace(/^Title:\s*/i,"").trim();continue;}
    if(!inContent&&/^(URL Source|Published Time|Warning):/i.test(l)) continue;
    if(/^Markdown Content:/i.test(l)){inContent=true;continue;}
    if(!inContent&&/^={3,}$/.test(l)) continue;
    if(/^!\[.*?\]\(.*?\)$/.test(l.trim())) continue;
    body.push(l.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,"$1"));
  }
  return {title:title||url,content:body.join("\n").replace(/\n{3,}/g,"\n\n").trim()};
}

async function fetchWithTimeout(u,opts={},ms=18000){
  const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),ms);
  try{return await fetch(u,{...opts,signal:ac.signal});}finally{clearTimeout(tm);}
}

async function fetchArticleByUrl(rawUrl){
  let u=String(rawUrl||"").trim();
  if(!u) throw new Error("请输入文章链接");
  if(!/^https?:\/\//i.test(u)) u="https://"+u;
  const st=$("kbFetchSt"), customProxy=localStorage.getItem("kb_cors_proxy")||"";
  const errs=[], tries=[];
  if(customProxy){
    tries.push({name:"自建私人代理",fn:async()=>{
      const p=customProxy.includes("{url}")?customProxy.replace("{url}",encodeURIComponent(u)):customProxy+encodeURIComponent(u);
      const r=await fetchWithTimeout(p); if(!r.ok) throw new Error("HTTP "+r.status);
      const tx=await r.text(); if(isBlockedArticle(tx)) throw new Error("触发验证页");
      return /<\w+[\s>]/.test(tx)?extractHtmlArticle(tx,u):{title:u,content:tx};
    }});
  }
  tries.push({name:"CodeTabs通道",fn:async()=>{
    const r=await fetchWithTimeout("https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(u));
    if(!r.ok) throw new Error("HTTP "+r.status);
    const tx=await r.text(); if(isBlockedArticle(tx)) throw new Error("触发微信验证");
    const res=extractHtmlArticle(tx,u); if(!res.content||res.content.length<40) throw new Error("正文为空");
    return res;
  }});
  tries.push({name:"Jina正文通道",fn:async()=>{
    const r=await fetchWithTimeout("https://r.jina.ai/"+u,{headers:{"Accept":"text/plain"}});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const tx=await r.text(); if(isBlockedArticle(tx)) throw new Error("触发反爬验证");
    const res=cleanJinaMarkdown(tx,u); if(!res.content||res.content.length<40) throw new Error("正文过短");
    return res;
  }});
  tries.push({name:"AllOrigins通道",fn:async()=>{
    const r=await fetchWithTimeout("https://api.allorigins.win/get?url="+encodeURIComponent(u));
    if(!r.ok) throw new Error("HTTP "+r.status);
    const j=await r.json(); if(!j||!j.contents||isBlockedArticle(j.contents)) throw new Error("触发验证或为空");
    const res=extractHtmlArticle(j.contents,u); if(!res.content||res.content.length<30) throw new Error("未能提取正文");
    return res;
  }});
  for(let i=0;i<tries.length;i++){
    if(st) st.textContent=`⏳ 尝试 ${i+1}/${tries.length}：${tries[i].name}...`;
    try{const res=await tries[i].fn();if(res&&res.content&&res.content.length>=30)return{...res,via:tries[i].name,url:u};}
    catch(e){errs.push(`${tries[i].name}:${e.message}`);}
  }
  throw new Error("目标站拦截了公共代理（"+errs.join("；")+"）。\n\n💡 微信文章最快解决办法：在微信里点全选复制正文，回来点【📋 粘贴正文】直接自动排版入库！");
}

function openKB(){
  let m=$("kbM");
  if(!m){
    m=document.createElement("div"); m.id="kbM"; m.className="mbk hidden";
    m.innerHTML=`<div class="md" style="max-width:900px"><div class="mdh" style="background:linear-gradient(90deg,#0f766e,#0284c7)"><h3>📚 造纸学习中心（分类卡片 · 舒展阅读 · 一键排版）</h3><button class="mdc" onclick="cls('kbM')">✕</button></div><div class="mdb">
      <div class="cbx" style="border-color:#0284c7;background:#f0f9ff">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <input id="kbUrlIn" class="si" style="flex:1;min-width:190px" placeholder="粘贴文章链接 (https://...) 或先在微信复制正文点右侧【📋 粘贴正文】" />
          <button class="btn a" id="kbFetchBtn" onclick="doFetchKbUrl()">🔗 抓取链接</button>
          <button class="btn pm" onclick="pasteKbFromClip()">📋 粘贴正文</button>
          <button class="btn" onclick="cfgKbProxy()" title="填入自建代理地址">🌐 代理</button>
        </div>
        <div id="kbFetchSt" style="font-size:11.5px;color:#0369a1;margin-top:5px">支持文章链接抓取与微信复制正文一键排版，自动按内容智能归类</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <input id="kbQ" class="si" style="flex:1;min-width:150px" placeholder="搜索文章标题、分类或正文..." oninput="kbReadId=null;rKB()" />
        <button class="btn pm" onclick="openKbEd(null)">+ 新建文章</button>
        <button class="btn a" onclick="$('kbImpB').classList.toggle('hidden')">📥 导入JSON</button>
        <button class="btn" onclick="dlJ(getKBD(),'造纸学习文章库.json')">📤 导出JSON</button>
      </div>
      <div id="kbImpB" class="cbx hidden">
        <div class="fpb" id="kbDrop" style="margin-bottom:6px">
          <button class="btn a" onclick="$('kbF').click()">📂 选/拖入 .txt/.json 文件</button>
          <input type="file" id="kbF" accept=".txt,.json" class="hidden" onchange="loadTxtFile(this.files[0],'kbImpT',null,impKB);this.value=''" />
          <button class="btn pm" onclick="impKB()">确认导入</button>
        </div>
        <textarea id="kbImpT" rows="4" class="si" placeholder='粘贴 JSON：[{"title":"标题","cat":"制浆打浆","url":"链接","content":"正文"}]'></textarea>
      </div>
      <div id="kbEdB" class="cbx hidden">
        <div class="fg">
          <div class="fgr"><label>文章标题</label><input id="kbET" /></div>
          <div class="fgr"><label>归类</label><input id="kbEC" list="kbCatsPr" placeholder="制浆打浆" /><datalist id="kbCatsPr">${KB_CATS.map(c=>`<option value="${c}"></option>`).join("")}</datalist></div>
          <div class="fgr full"><label>原文链接（可选）</label><input id="kbEU" placeholder="https://..." /></div>
          <div class="fgr full"><label>正文内容（按【小标题】自动分块排版）</label><textarea id="kbEB" rows="7"></textarea></div>
        </div>
        <div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap">
          <button class="btn pm" onclick="svKbEd()">💾 保存到造纸学习</button>
          <button class="btn ai" id="kbAiBtn" onclick="aiSummarizeKb()">🤖 AI 提炼分块要点</button>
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
  kbCat="全部"; kbReadId=null; rKB(); m.classList.remove("hidden");
}
function cfgKbProxy(){
  const cur=localStorage.getItem("kb_cors_proxy")||"";
  const v=prompt("可选：填入自建 Cloudflare Worker 代理前缀（如 https://xxx.workers.dev/?url= ）：",cur);
  if(v!==null){localStorage.setItem("kb_cors_proxy",v.trim());toast("代理设置已更新");}
}
async function doFetchKbUrl(){
  const inp=$("kbUrlIn"), btn=$("kbFetchBtn"), st=$("kbFetchSt");
  const url=(inp?.value||"").trim(); if(!url) return alert("请先粘贴文章链接！");
  btn.disabled=1; btn.textContent="⏳ 获取中...";
  try{
    const res=await fetchArticleByUrl(url);
    kbEdId=null; kbReadId=null;
    $("kbET").value=res.title; $("kbEC").value=guessKbCat(res.title,res.content); $("kbEU").value=res.url;
    $("kbEB").value=autoFormatText(res.content.slice(0,18000));
    $("kbEdB").classList.remove("hidden");
    st.textContent=`✅ 已通过【${res.via}】抓取并自动归类为《${$("kbEC").value}》，可点🤖AI提炼或直接保存`;
    toast("✅ 文章获取成功");
  }catch(e){st.textContent="❌ 抓取受阻，建议点【📋 粘贴正文】";alert(e.message);}
  finally{btn.disabled=0;btn.textContent="🔗 抓取链接";}
}
async function pasteKbFromClip(){
  try{
    const tx=await navigator.clipboard.readText();
    if(!tx||!tx.trim()) return alert("剪贴板为空，请先在微信内全选复制文章内容");
    const lines=tx.trim().split("\n").map(x=>x.trim()).filter(Boolean), title=(lines[0]||"微信文章笔记").slice(0,40);
    kbEdId=null; kbReadId=null;
    $("kbET").value=title; $("kbEC").value=guessKbCat(title,tx);
    $("kbEU").value=($("kbUrlIn")?.value||"").trim();
    $("kbEB").value=autoFormatText(tx.slice(0,20000));
    $("kbEdB").classList.remove("hidden");
    $("kbFetchSt").textContent=`📋 已从剪贴板导入并自动归类为《${$("kbEC").value}》，核对后点保存即可`;
    toast("📋 已读取剪贴板并排版");
  }catch(e){
    openKbEd(null);
    toast("请长按下方【正文内容】框粘贴，再点✨自动排版");
  }
}
async function aiSummarizeKb(){
  const txt=$("kbEB").value.trim(), title=$("kbET").value.trim(), btn=$("kbAiBtn");
  if(!txt) return alert("正文为空");
  btn.disabled=1; btn.textContent="⏳ 提炼中...";
  try{
    const ans=await callGai(`你是资深造纸总工。请把下面造纸技术文章提炼为分块清晰的学习笔记，每个主题用【小标题】单独成行，下面用 - 列表项，关键禁忌用 ⚠ 开头，纯文本禁止 markdown 星号：\n标题：${title}\n正文：\n${txt.slice(0,12000)}`,[],{expectJson:false,think:"LOW"});
    $("kbEB").value=cleanTxt(ans);
    if(!$("kbEC").value) $("kbEC").value=guessKbCat(title,ans);
    toast("✅ AI 分块提炼完成");
  }catch(e){alert("AI 提炼失败："+e.message);}finally{btn.disabled=0;btn.textContent="🤖 AI 提炼分块要点";}
}
function openKbEd(id){
  kbEdId=id;
  const hit=id?getKBD().find(x=>x.id===id):null;
  $("kbET").value=hit?.title||""; $("kbEC").value=hit?.cat||"制浆打浆";
  $("kbEU").value=hit?.url||""; $("kbEB").value=hit?.content||"";
  $("kbEdB").classList.remove("hidden");
}
function svKbEd(){
  const title=$("kbET").value.trim(), content=$("kbEB").value.trim();
  if(!title||!content) return alert("请填写标题和内容");
  const cat=$("kbEC").value.trim()||guessKbCat(title,content), url=$("kbEU").value.trim();
  const ls=getKBD(), idx=kbEdId?ls.findIndex(x=>x.id===kbEdId):-1;
  const rec={id:kbEdId||("kb_"+Date.now()+"_"+Math.random().toString(36).slice(2,5)),title,cat,url,content,updatedAt:Date.now(),createdAt:idx>=0?ls[idx].createdAt:nowStr()};
  if(idx>=0) ls[idx]=rec; else ls.unshift(rec);
  svKBD(ls); $("kbEdB").classList.add("hidden"); kbReadId=rec.id; rKB(); toast("✅ 已保存并切换到阅读视图");
}
function delKB(id){if(!confirm("删除该文章？"))return;if(kbReadId===id)kbReadId=null;svKBD(getKBD().filter(x=>x.id!==id));rKB();}
function saveKbToMem(id){const x=getKBD().find(i=>i.id===id);if(x)quickSaveMem(x.title,x.cat||"学习笔记",x.content);}
function openKbRead(id){kbReadId=id;$("kbEdB")?.classList.add("hidden");rKB();}
function impKB(){
  try{
    const raw=JSON.parse(strip($("kbImpT").value)), arr=Array.isArray(raw)?raw:[raw];
    const ls=getKBD(), byT=new Map(ls.map(x=>[x.title,x]));
    let cnt=0;
    arr.forEach(x=>{
      if(!x||typeof x!=="object") return;
      const t=String(x.title||x.name||"").trim(), c=String(x.content||x.body||x.text||"").trim();
      if(!t||!c) return;
      byT.set(t,{id:x.id||("kb_"+Date.now()+"_"+Math.random().toString(36).slice(2,6)),title:t,cat:String(x.cat||x.category||guessKbCat(t,c)).trim(),url:String(x.url||""),content:c,updatedAt:Date.now(),createdAt:x.createdAt||nowStr()});
      cnt++;
    });
    svKBD([...byT.values()]); $("kbImpB").classList.add("hidden"); $("kbImpT").value=""; kbReadId=null; rKB();
    toast(`✅ 已导入 ${cnt} 篇文章`);
  }catch(e){alert("导入失败："+e.message);}
}
function rKB(){
  const ls=getKBD(), q=($("kbQ").value||"").trim().toLowerCase(), catsEl=$("kbCats"), out=$("kbOut");
  if(kbReadId){
    const hit=ls.find(x=>x.id===kbReadId);
    if(hit){
      catsEl.innerHTML="";
      out.innerHTML=`<div class="kb-reader">
        <div class="kb-reader-bar">
          <button class="btn p" onclick="kbReadId=null;rKB()">← 返回文章列表</button>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button class="btn pu" onclick="saveKbToMem('${esc(hit.id)}')">🧠 存记忆本</button>
            <button class="btn" onclick="openKbEd('${esc(hit.id)}')">✏️ 编辑/AI提炼</button>
            ${hit.url?`<a class="btn a" href="${esc(hit.url)}" target="_blank" style="text-decoration:none">🔗 原文</a>`:""}
            <button class="btn d" onclick="delKB('${esc(hit.id)}')">🗑️ 删除</button>
          </div>
        </div>
        <div class="kb-reader-title">${esc(hit.title)}</div>
        <div class="kb-meta">
          <span class="kb-cat ${kbCatCls(hit.cat)}">${esc(hit.cat||"网文摘录")}</span>
          <span>🕒 ${esc(hit.createdAt||"")}</span>
          <span>📄 约 ${String(hit.content||"").length} 字</span>
        </div>
        <div class="kb-reader-body">${fmtArticleHtml(hit.content)}</div>
      </div>`;
      return;
    }
    kbReadId=null;
  }
  const exCats=new Set(ls.map(x=>x.cat||"网文摘录"));
  const cs=["全部",...new Set([...exCats,...KB_CATS])];
  if(!cs.includes(kbCat)) kbCat="全部";
  catsEl.innerHTML=cs.map(c=>{
    const cnt=c==="全部"?ls.length:ls.filter(x=>(x.cat||"网文摘录")===c).length;
    if(c!=="全部"&&!cnt) return "";
    return `<span class="dfp ${c===kbCat?'on':''}" onclick="kbCat='${esc(c)}';rKB()">${esc(c)} (${cnt})</span>`;
  }).join("");
  const fl=ls.filter(x=>(kbCat==="全部"||(x.cat||"网文摘录")===kbCat)&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
  out.innerHTML=fl.length?fl.map(x=>{
    const cleanPrev=cleanTxt(x.content).replace(/\n+/g," ").slice(0,140);
    let host=""; try{if(x.url)host=new URL(x.url).host;}catch(_){}
    return `<div class="kb-card">
      <div class="kb-card-top">
        <div class="kb-title" onclick="openKbRead('${esc(x.id)}')">📖 ${esc(x.title)}</div>
        <span class="kb-cat ${kbCatCls(x.cat)}">${esc(x.cat||"网文摘录")}</span>
      </div>
      <div class="kb-meta"><span>🕒 ${esc(x.createdAt||"")}</span><span>📄 ${String(x.content||"").length} 字</span>${host?`<span>🌐 ${esc(host)}</span>`:""}</div>
      <div class="kb-preview">${esc(cleanPrev||"（点击展开阅读全文）")}</div>
      <div class="kb-acts">
        <button class="btn p" style="padding:4px 11px" onclick="openKbRead('${esc(x.id)}')">📖 展开阅读</button>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button class="btn pu" style="padding:4px 8px" onclick="saveKbToMem('${esc(x.id)}')">🧠 存记忆</button>
          <button class="btn" style="padding:4px 8px" onclick="openKbEd('${esc(x.id)}')">编辑</button>
          <button class="btn d" style="padding:4px 8px" onclick="delKB('${esc(x.id)}')">删</button>
        </div>
      </div>
    </div>`;
  }).join(""):`<div style="text-align:center;padding:24px;color:#64748b;font-size:12.5px">暂无文章（纯框架不预存数据）。<br>粘贴链接点 <strong>🔗 抓取链接</strong>，或在微信复制正文后点 <strong>📋 粘贴正文</strong> 即可分类排版入库！</div>`;
}

/* ============ 🧠 记忆本（学习内容 & 易忘点 · 自动排版 + JSON导入导出） ============ */
const getMems=()=>{try{return JSON.parse(localStorage.getItem("sop_memories")||"[]");}catch(e){return [];}};
const svMems=d=>{d.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.updatedAt||0)-(a.updatedAt||0));localStorage.setItem("sop_memories",JSON.stringify(d));
  /* 记忆本改动立刻标记为「本机已改」，云同步时按指纹判断要不要上传 */
  try{localStorage.setItem("sop_mem_dirty","1");}catch(e){}
  if(window.SOP_SYNC)try{SOP_SYNC.markLocal(SOP_SYNC.fp({memories:d}));}catch(e){}
  autoP();};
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
          <div class="fgr"><label>标题</label><input id="mmT" placeholder="例如：240g 防爆耐折必查点" /></div>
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
            <textarea id="mmB" rows="6" placeholder="输入笔记或粘贴文本后点右上角【✨ 自动排版】..."></textarea>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:7px"><button class="btn pu" onclick="svMemEd()">💾 保存并排版</button><button class="btn" onclick="$('memEdB').classList.add('hidden')">取消</button></div>
      </div>
      <div id="memCk" class="sop-ck" style="margin:8px 0"></div>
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
  memEdId=id; const hit=id?getMems().find(x=>x.id===id):null;
  $("mmT").value=hit?.title||""; $("mmC").value=hit?.category||"易忘红线";
  $("mmG").value=(hit?.tags||[]).join(" "); $("mmPin").checked=!!hit?.pinned;
  $("mmB").value=hit?.content||""; $("memEdB").classList.remove("hidden");
}
function svMemEd(){
  const title=$("mmT").value.trim(), content=$("mmB").value.trim();
  if(!title||!content) return alert("请填写标题和内容");
  const category=$("mmC").value.trim()||"学习笔记", tags=$("mmG").value.split(/[\s,，;；]+/).filter(Boolean), pinned=!!$("mmPin").checked;
  const ls=getMems(), idx=memEdId?ls.findIndex(x=>x.id===memEdId):-1;
  const rec={id:memEdId||("mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,5)),title,category,tags,pinned,content,createdAt:(idx>=0?ls[idx].createdAt:nowStr()),updatedAt:Date.now()};
  if(idx>=0) ls[idx]=rec; else ls.unshift(rec);
  svMems(ls); $("memEdB").classList.add("hidden"); rMem(); toast("✅ 已存入记忆本并云同步");
}
function togPinMem(id){svMems(getMems().map(x=>x.id===id?{...x,pinned:!x.pinned,updatedAt:Date.now()}:x));rMem();}
function delMem(id){if(!confirm("删除这条记忆？"))return;svMems(getMems().filter(x=>x.id!==id));rMem();}
function cpMemTpl(){$("memImpT").value=JSON.stringify([{title:"示例：易忘红线笔记",category:"易忘红线",tags:["耐折","换批"],pinned:true,content:"【操作核心】\n- 第一条要点\n- 第二条要点\n⚠ 严禁操作红线说明"}],null,2);toast("已填入记忆本 JSON 模板");}
function importMemList(arr){
  const ls=getMems(), byId=new Map(ls.map(x=>[x.id,x])), byT=new Map(ls.map(x=>[x.title,x]));
  let cnt=0;
  (Array.isArray(arr)?arr:[arr]).forEach(x=>{
    if(!x||typeof x!=="object") return;
    const title=String(x.title||x.name||"").trim();
    const content=String(x.content!==undefined?x.content:(x.body!==undefined?x.body:(x.text!==undefined?x.text:(x.note||"")))).trim();
    if(!title||!content) return;
    const hit=(x.id&&byId.get(x.id))||byT.get(title), id=hit?hit.id:(x.id||("mem_"+Date.now()+"_"+Math.random().toString(36).slice(2,6)));
    const rec={id,title,category:String(x.category||x.cat||"学习笔记").trim(),tags:Array.isArray(x.tags)?x.tags:String(x.tags||"").split(/[\s,，]+/).filter(Boolean),pinned:!!x.pinned,content,createdAt:x.createdAt||hit?.createdAt||nowStr(),updatedAt:Date.now()};
    byId.set(id,rec); byT.set(title,rec); cnt++;
  });
  svMems([...byId.values()]); return cnt;
}
function impMemFromTxt(){
  try{
    const raw=JSON.parse(strip($("memImpT").value)), arr=Array.isArray(raw)?raw:(Array.isArray(raw?.memories)?raw.memories:[raw]);
    const cnt=importMemList(arr); $("memImpB").classList.add("hidden"); $("memImpT").value=""; rMem();
    toast(`✅ 已导入 ${cnt} 条记忆并排版`);
  }catch(e){alert("导入失败："+e.message);}
}
function quickSaveMem(title,category,content){
  const cnt=importMemList([{title:String(title||"记忆要点").slice(0,40),category:category||"学习笔记",content:String(content||""),pinned:false}]);
  if(cnt) toast(`🧠 已存到记忆本《${String(title).slice(0,16)}》`);
}
function rMem(){
  const ls=getMems(), q=($("memQ").value||"").trim().toLowerCase(), cs=["全部","📌置顶",...new Set(ls.map(x=>x.category||"学习笔记"))];
  if(!cs.includes(memCat)) memCat="全部";
  $("memCats").innerHTML=cs.map(c=>`<span class="dfp ${c===memCat?'on':''}" onclick="memCat='${esc(c)}';rMem()">${esc(c)}</span>`).join("");
  const fl=ls.filter(x=>{
    if(memCat==="📌置顶"&&!x.pinned) return false;
    else if(memCat!=="全部"&&memCat!=="📌置顶"&&(x.category||"学习笔记")!==memCat) return false;
    return !q||JSON.stringify(x).toLowerCase().includes(q);
  });
  /* 记忆卡片化：默认折叠，一条只露标题 / 分类 / 时间 / 字数 / 摘要，点标题或展开才看全文 */
  $("memList").innerHTML=fl.length?fl.map(x=>{
    const norm=Object.assign({},x,{pin:!!x.pinned,cat:x.category||"学习笔记",date:x.createdAt||""});
    const extra=(x.tags||[]).map(t=>`<span class="mem-tag">#${esc(t)}</span>`).join("");
    const ops=[
      {cls:"", label:x.pinned?"取消置顶":"📌 置顶", onclick:`togPinMem('${esc(x.id)}')`},
      {cls:"a", label:"✏️ 编辑", onclick:`openMemEd('${esc(x.id)}')`},
      {cls:"d", label:"🗑 删除", onclick:`delMem('${esc(x.id)}')`}
    ];
    if(window.SOP_MEMCARD) return SOP_MEMCARD.html(norm,ops,extra);
    /* 兜底：组件未就绪时保持旧版平铺样式，功能不中断 */
    return `<div class="mem-card ${x.pinned?'pin':''}"><div class="mem-hd"><div><strong>${esc(x.title)}</strong> <span class="rt">${esc(x.category||"笔记")}</span></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap"><button class="btn" style="padding:2px 7px;font-size:11px" onclick="openMemEd('${esc(x.id)}')">编辑</button><button class="btn d" style="padding:2px 7px;font-size:11px" onclick="delMem('${esc(x.id)}')">删</button></div></div>
      <div class="mem-body">${fmtRichHtml(x.content)}</div></div>`;
  }).join(""):`<div style="text-align:center;padding:26px;color:#64748b;font-size:12.5px">记忆本暂无内容（纯框架，无预设数据）。<br>点 <strong>【+ 新建记忆】</strong>、<strong>【📥 导入JSON】</strong>，或在 AI 顾问/化工/纸病/造纸学习里点 <strong>🧠 存记忆</strong> 即可沉淀记录！</div>`;
  /* 学以致用打卡：与记忆本同一存储链，随云同步 */
  try{ if(window.SOP_CHECKIN && $("memCk")) SOP_CHECKIN.render($("memCk"), rMem); }catch(e){}
}

/* ============ 同步与导入钩子 + 修复更多菜单定位 ============ */
(function hookKbAndMore(){
  const origMk=window.mkBundle, origApply=window.applyBundle, origDoQi=window.doQi, origTogMore=window.togMore;
  window.mkBundle=function(sheets,src){const bd=origMk(sheets,src);bd.kbData=getKBD();return bd;};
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
        const isKb=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&(x.url!==undefined||x.cat)&&(x.content!==undefined||x.body!==undefined)&&(x.title||x.name);
        if((!Array.isArray(ps)&&Array.isArray(ps?.wetChem)&&!ps.lines)||(ls.length&&ls.every(isChem))){
          const arr=(!Array.isArray(ps)&&ps.wetChem)?ps.wetChem:ls, map=new Map(getWCD().map(x=>[x.name,x]));
          arr.forEach(x=>{if(x&&x.name)map.set(x.name,x);}); svWCD([...map.values()]); cls("qiM"); openWC(); toast(`✅ 已导入 ${arr.length} 种湿部化工`); return;
        }
        if((!Array.isArray(ps)&&Array.isArray(ps?.kbData)&&!ps.lines)||(ls.length&&ls.every(isKb))){
          const arr=(!Array.isArray(ps)&&ps.kbData)?ps.kbData:ls, byT=new Map(getKBD().map(x=>[x.title,x]));
          arr.forEach(x=>{const t=String(x.title||x.name||"").trim(),c=String(x.content||x.body||"").trim();if(t&&c)byT.set(t,{id:x.id||("kb_"+Date.now()+Math.random().toString(36).slice(2,5)),title:t,cat:x.cat||x.category||guessKbCat(t,c),url:x.url||"",content:c,updatedAt:Date.now(),createdAt:x.createdAt||nowStr()});});
          svKBD([...byT.values()]); cls("qiM"); openKB(); toast(`✅ 已导入 ${arr.length} 篇文章`); return;
        }
      }
    }catch(e){}
    return origDoQi();
  };
  window.togMore=function(e){
    origTogMore(e);
    const mm=$("moreMenu"), btn=e?.currentTarget;
    if(mm&&btn&&!mm.classList.contains("hidden")) mm.style.top=Math.round(btn.getBoundingClientRect().bottom+4)+"px";
  };
})();