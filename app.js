const $=id=>document.getElementById(id);
const CATS=["白芯烟包","康美包","利乐包","液包原纸","本色纸杯","纸杯原纸","重包白卡","社会白卡","灰底白板","牛皮卡纸","淋膜原纸","文化用纸","试机打样","质量整改"];
const TR=[
  {f:"重包白卡(PAE 5kg/t)",t:"康美/利乐液包",w:"提前2天停湿强",r:"控制氯丙醇：湿强提前2天停，提前1天改抗水剂，严禁含湿强剂损纸！"},
  {f:"康美包",t:"白芯烟包",w:"放空冲塔",r:"放空冲洗损纸塔与白水盘，严禁混入康美 PAE/AKD/OBA！"},
  {f:"康美包",t:"咖啡杯",w:"提前3-4h调胶",r:"续用 215 上胶剂(康美 AKD)不切天成！提前3h加一半AKD、4h加松香。"},
  {f:"康美包",t:"FSC利乐液包",w:"隔绝损纸",r:"FSC 利乐只用利乐回流或当天损纸，严禁混康美损纸。"},
  {f:"本色纸杯",t:"白卡/白杯",w:"冲底隔浆",r:"本色浆塔彻底冲底隔浆，提前与抄纸核对过渡时间。"},
  {f:"低耐折(颜店)",t:"高耐折/来料",w:"芯1h/面底0.5h",r:"芯提前1h、面底提前半h加化针；来料及220g万国联邦禁用颜店！"},
  {f:"常规",t:"紫丹/吉宏/庞度/普乐",w:"切单关停",r:"严禁加芯层干强剂；紫丹不淋膜减松香胶至 100/300/100。"}
];
const DF=[
  {n:"表面掉粉 / 掉毛 / 纸毛纸屑",g:"康美/烟包/纸杯",c:"鲜浆CSF高；表胶黏度低；助留低细小纤维浮表；一二前烘过热粘缸；分切圆刀钝/刮刀积灰。",f:"稳鲜浆CSF上限；提表胶浓(5-7%/10-14%)与助留；降一二前烘温，换卷吹扫刮刀并查复卷圆刀。"},
  {n:"印刷起泡 / 表面强度低",g:"240g白芯/胶印",c:"损纸CSF过高(>380)或磨浆功率低；面混放粗；前烘热冲击过强；表施胶未封闭微孔。",f:"损纸功率提至360-380kW、面混守330-340 CSF；降一二前烘20-30℃；提表胶浓及上棒压力。"},
  {n:"底芯分层 / 结合力低(IB/Z向)",g:"270g烟包/液包/重包",c:"喷雾淀粉堵嘴(尤指边部10-15cm)；真空抽吸过猛致复合点过干(<8%)；底定量低或CSF粗；前烘过热。",f:"加大喷雾淀粉并手电筒查边部喷嘴；降复合前真空留8-12%湿润度；前烘低温起步；微降底抄前池CSF。"},
  {n:"压花 (Crushing)",g:"高定量本色杯/重包/335g",c:"游离度过低滤水慢；底/芯上网浓度高；湿纸幅带水多进高压压榨。",f:"高克重游离度跑上差(500-520 CSF)；降上网浓度、查压力筛与真空脱水；查毛毯透气度。"},
  {n:"耐折不足 / 背面折角爆裂",g:"220g万国/液包/咖啡杯",c:"底浆长纤不足(误跑10:90而非40:60)；误用颜店化阔或未提前置换；水分<6%脆化；浆网速比纵拉大。",f:"切金鱼阔叶，芯提前1h/面底0.5h加化针；底浆提长纤；稳成纸水分(≥6%/液包7.0-7.5%)，微调底浆网速比。"},
  {n:"正面爆色 / 粗糙度(PPS)偏高",g:"烟包转移/凹印液包",c:"面层长纤过多或面混打浆不足；涂布量偏低；软压光温压不足。",f:"正面走5:95高阔叶配比，面混精磨330-340 CSF；三道薄涂(≤11g/层)；控温软压光(140-150℃)。"},
  {n:"翘曲 / 对角翘 / 荷叶边",g:"三网康美/重包",c:"正反纤维定向角偏差；正反施胶/背胶吸水不对称；横幅水分不均。",f:"着网点统一离成型板1-2cm，校准唇口；匹配正反棒号与背胶浓度(重包下趴3mm)；查横幅水分。"},
  {n:"缺浆露白 / 纤维团 / 小点",g:"康美/利乐/本色杯",c:"底冲浆泵电流过低致絮聚；衬浆加067甩浆；上网浓度高或损纸未疏解。",f:"拉高冲浆泵赫兹防喷气、停衬浆067(改0.2-0.4%低浓)；加强损纸疏解，严控上网浓度。"},
  {n:"边渗超标 / 施胶失效",g:"康美/利乐/咖啡杯",c:"AKD/松香未提前3-4h加；白水塔温>45℃致AKD水解；215与天成AKD混切破乳；pH<4.5。",f:"松香提前4h、AKD提前3h加一半，咖啡杯续用215 AKD；白水≤45℃、芯pH 5.0-6.3。"},
  {n:"压黑 / 松厚度不足",g:"225g金上海/230g/高松杯",c:"水分>8.0%进压光；压光线压过大强压平整；过打浆或干强剂过量。",f:"水分≤8.0%；降压光线压(高松≤15、三压脱开)；游离度跑上限，靠喷雾淀粉补结合。"}
];

const DBN="PaperMillPulpSOP_DB", ST="sheets";
const FS=new RegExp("^\\x60{3}(?:json)?\\s*","i"), FE=new RegExp("\\x60{3}$","i");
let db=null, all=[], actId=null, sCat="全部", qF="all", cView="process", shIdx=0, edId=null, edPIdx=null, tPI="", tQI="", clT=null, gImgs=[], chatMsgs=[], chatImg="", chatBusy=false;

const strip=s=>String(s||"").trim().replace(FS,"").replace(FE,"").trim();
const esc=s=>s==null?"":String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const num=s=>{const m=s?String(s).match(/(\d+(?:\.\d+)?)/):null;return m?parseFloat(m[1]):null;};
function toast(msg,err){const b=$("toastBox");b.textContent=msg;b.className="toast"+(err?" err":"");clearTimeout(b._t);b._t=setTimeout(()=>b.classList.add("hidden"),2600);}
function setFs(p){const c=Math.max(11,Math.min(22,p));document.documentElement.style.setProperty("--fs",c+"px");$("fsV").textContent=c+"px";localStorage.setItem("sop_font_size",c);}
function chFs(d){setFs(parseInt(localStorage.getItem("sop_font_size")||"13",10)+d);toast("字体 "+$("fsV").textContent);}
function togMore(e){e.stopPropagation();$("moreMenu").classList.toggle("hidden");}
window.addEventListener("click",()=>$("moreMenu").classList.add("hidden"));

function chkMatch(s,rd,rg){
  if(!s) return {ok:1,msg:"暂无基准"};
  const is=[], sd=(s.date||"").trim(), d=(rd||"").trim();
  if(sd&&d&&/^\d{4}-\d{2}-\d{2}$/.test(sd)&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<sd) is.push(`生产日期(${d})早于工艺生效日(${sd})`);
  const gw=(rg||"").toLowerCase().match(/(\d{3}(?:\.\d+)?)\s*g/g)||[];
  if(gw.length&&s.specs){const sn=(s.specs.match(/\d{3}/g)||[]).map(Number);if(sn.length&&!gw.some(x=>sn.some(n=>Math.abs(n-parseFloat(x))<=2))) is.push(`定量(${gw.join("/")})不在工艺(${s.specs})内`);}
  return is.length?{ok:0,msg:"⚠ 匹配提醒："+is.join("；")}:{ok:1,msg:`✓ 日期与纸种匹配（生效:${sd||"不限"}｜定量:${s.specs||"通用"}）`};
}
function pvPr(){const s=all.find(x=>x.id===actId),b=$("prChk");if(!s)return;const d=$("npD").value.trim(),g=$("npG").value.trim();if(!d&&!g){b.classList.add("hidden");return;}const r=chkMatch(s,d,g);b.textContent=r.msg;b.className="mb "+(r.ok?"ok":"w");}

function initDB(){return new Promise((res,rej)=>{const q=indexedDB.open(DBN,1);q.onupgradeneeded=e=>{const d=e.target.result;if(!d.objectStoreNames.contains(ST))d.createObjectStore(ST,{keyPath:"id"});};q.onsuccess=e=>{db=e.target.result;res(db);};q.onerror=e=>rej(e.target.error);});}
const dbAll=()=>new Promise((res,rej)=>{const r=db.transaction(ST,"readonly").objectStore(ST).getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=e=>rej(e.target.error);});
const dbPut=rec=>new Promise((res,rej)=>{const r=db.transaction(ST,"readwrite").objectStore(ST).put(rec);r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);});
const dbDel=id=>new Promise((res,rej)=>{const r=db.transaction(ST,"readwrite").objectStore(ST).delete(id);r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);});

async function clrDb(){if(!confirm("确定清空当前浏览器的全部本地数据吗？"))return;const tx=db.transaction(ST,"readwrite");tx.objectStore(ST).clear();tx.oncomplete=()=>{all=[];actId=null;rSb();rWs();toast("本地库已清空");};}

async function boot(){
  setFs(parseInt(localStorage.getItem("sop_font_size")||"13",10));
  await initDB();
  all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));
  actId=all[0]?.id||null;
  if(window.innerWidth<=900) togSb(0);
  rSb(); rWs(); runAllPlgs();
  if(getCl().auto&&hasCl()) await pullCl(1);
}
function togSb(f){const s=$("sb"),b=$("bTogSb"),mk=$("sbMask"),c=typeof f==="boolean"?!f:!s.classList.contains("col");s.classList.toggle("col",c);b.textContent=c?"☰ 目录":"✕ 收起";mk.classList.toggle("on",!c&&window.innerWidth<=900);}
function swV(v,si){cView=v;if(typeof si==="number")shIdx=si;rWs();if(v!=="chat")$("ws").scrollTop=0;}
function setQf(m,b){qF=m;document.querySelectorAll(".qfb button").forEach(x=>x.classList.remove("on"));if(b)b.classList.add("on");rSb();}
function chkSums(rs){const er=[];(rs||[]).forEach(r=>{const m=(r.formula||"").match(/(\d+(?:\.\d+)?)\s*%/g);if(m&&m.length){const sum=m.reduce((a,x)=>a+parseFloat(x),0);if(Math.abs(sum-100)>.01)er.push(`${r.layer}=${sum}%`);}});return er.length?{ok:0,msg:"⚠ 配比异常:"+er.join(",")}:{ok:1,msg:"✓ 各层配比均为100%"};}

function deepAudit(s){
  if(!s) return {pulp:[],chem:[],predict:[]};
  const blob=JSON.stringify({...s,imageData:""}), recs=s.productionRecords||[], latest=recs[0]||null;
  const pulp=[], chem=[], predict=[], lm={};
  (s.lines||[]).forEach(l=>{const v=num(l.csf);if(v&&l.name)lm[l.name.replace(/（.*?）/g,"").trim()]=v;if((l.name||"").includes("阔")&&((l.furnish||"").includes("凯利普")||(l.furnish||"").includes("针")))pulp.push(`<strong>名实分离预警：</strong>【${esc(l.name)}】实投“${esc(l.furnish)}”，必须挂牌防误投纯阔叶致耐折暴跌。`);});
  (s.ratios||[]).forEach(r=>{if(!r.formula)return;let tw=0,ws=0;r.formula.split("+").forEach(p=>{const m=p.match(/(\d+(?:\.\d+)?)\s*%/);if(!m)return;const pc=parseFloat(m[1])/100;for(const[k,v]of Object.entries(lm))if(p.includes(k)){ws+=pc*v;tw+=pc;break;}});if(tw>=.95)pulp.push(`<strong>加权游离度：</strong>${esc(r.layer)}(${esc(r.spec||"通用")}) 理论 ≈ <strong>${Math.round(ws*10)/10} CSF</strong>。`);});
  if(lm["面混"]&&(lm["化针"]||lm["化阔"])&&((lm["化针"]||400)-lm["面混"]>=45)) pulp.push(`<strong>抄前精磨强控：</strong>面混(${lm["面混"]} CSF)比原料降 45+ CSF，确保平整与表强，切忌放粗。`);
  if(blob.includes("低液位")) pulp.push(`<strong>低液位稳浆：</strong>低液位须稳住打浆浓度(3.8%-4.2%)与盘磨负荷防游离度波动。`);
  if(blob.includes("颜店")) pulp.push(`<strong>浆批耐折差异：</strong>含颜店化阔（耐折低），高耐折单务必切换金鱼并提前1h/0.5h加化针置换。`);

  if(blob.includes("AKD")||blob.includes("松香")) chem.push(`<strong>双元施胶提前量：</strong>松香提前4h、AKD提前3h加一半；白水塔水温 ≤45℃ 防 AKD 水解。`);
  if(blob.includes("215")&&blob.includes("AKD")) chem.push(`<strong>AKD 牌号禁混：</strong>续用 215 康美 AKD、禁止切天成 AKD，防破乳胶黏物堵网。`);
  if(blob.includes("湿强")||blob.includes("PAE")) chem.push(`<strong>湿强剂(PAE)风险：</strong>含 PAE 损纸极难疏解；切回液包前必须提前2天停湿强、1天改抗水防氯丙醇超标。`);
  if(blob.includes("喷淋")) chem.push(`<strong>层间喷淋控制：</strong>断纸或换班必手电筒查边部10-15cm喷嘴防堵，配合复合点8-12%湿润度防分层。`);
  if(blob.includes("干强")) chem.push(`<strong>干强剂平衡：</strong>过量降松厚增压花风险；紫丹/吉宏/庞度/普乐单必关干强。`);
  if(blob.includes("067")||blob.includes("助留")) chem.push(`<strong>助留(067)甩浆管控：</strong>衬浆流速快易甩浆出纤维团，遇此优先停衬浆 067 改低浓稳匀度。`);
  if(blob.includes("硫酸铝")||blob.includes("pH")||blob.includes("PH")) chem.push(`<strong>pH 与铝盐沉积：</strong>面底 pH<5.2 易生粘性铝盐/松香沉积断纸，停机必刷洗唇口。`);
  if(blob.includes("滑石粉")) chem.push(`<strong>填料加填权衡：</strong>结合偏低或跑高松/咖啡杯时立即降填或停填。`);
  if(!chem.length) chem.push(`当前单据未录入湿部化工参数，可在【编辑抄纸】补充以获得化工风险评估。`);

  const lFold=num(latest?.labResults?.foldCD), lBond=num(latest?.labResults?.bond), lPick=num(latest?.labResults?.pickTop), lMoist=num(latest?.pmSummary?.moisture||latest?.labResults?.moisture), lThick=num(latest?.pmSummary?.thickness);
  if(blob.includes("鲜浆")||blob.includes("滑石粉")||blob.includes("掉粉")||(lPick&&lPick<1.8)) predict.push(`🔴 <strong>预测【表面掉粉/掉毛】：</strong>${lPick&&lPick<1.8?`实测表强仅${lPick}，`:""}稳鲜浆CSF上限、提表胶(≥6%)、降前烘防粘缸、查复卷圆刀。`);
  if((blob.includes("涂布")&&blob.includes("损纸"))||(latest?.pulpLog?.refining?.some(r=>r.line.includes("损纸")&&num(r.power)<280))) predict.push(`🟠 <strong>预测【印刷起泡/表强波动】：</strong>损纸磨浆提至360kW+、前烘压低至350-380℃。`);
  if(blob.includes("270g")||blob.includes("分层")||(lBond&&lBond<155)) predict.push(`🔴 <strong>预测【底芯分层/结合低】：</strong>加大喷淋查边部喷嘴、降复合前真空留8-12%湿润度。`);
  if(lBond&&lBond>185) predict.push(`🟡 <strong>【结合虚高浪费】：</strong>实测结合 ${lBond} J/m²${lThick?`（厚${lThick}）`:""}，可停干强、放高游离度并微提硬压控厚降本。`);
  if(lFold&&lFold<85) predict.push(`🔴 <strong>【耐折偏低(${lFold})】：</strong>核查底浆 40:60、避颜店阔叶、防水分过干(<6%)。`);
  if(lMoist&&lMoist>7.8) predict.push(`🟠 <strong>【压光压黑预警】：</strong>水分(${lMoist}%)逼近上限，控后烘或降压光线压。`);
  if(blob.includes("本色")||blob.includes("335")||blob.includes("325")) predict.push(`🟠 <strong>【高定量压花预警】：</strong>游离度跑上限(480-520 CSF)并降上网浓度防压榨压花。`);
  if(blob.includes("翘")||blob.includes("对角")) predict.push(`🟡 <strong>【翘曲/对角翘关注】：</strong>统一着网点 1-2cm，核查正反棒号与背胶张力。`);
  if(!predict.length) predict.push(`🟢 当前工艺与实测处于稳态，持续监控水分、游离度与喷淋均匀度。`);
  return {pulp,chem,predict};
}

function rSb(){
  const q=$("qSearch").value.trim().toLowerCase(), ex=new Set(all.map(s=>s.category||"未分类")), cl=["全部",...new Set([...ex,...CATS])];
  if(!cl.includes(sCat)) sCat="全部";
  $("catPills").innerHTML=cl.map(c=>`<span class="cp ${c===sCat?'on':''} ${(c==='全部'||ex.has(c))?'':'em'}" onclick="sCat='${esc(c)}';rSb()">${esc(c)}</span>`).join("");
  const ls=all.filter(s=>{
    if(sCat!=="全部"&&(s.category||"未分类")!==sCat) return false;
    const hp=(s.lines||[]).length>0||(s.ratios||[]).length>0, hm=s.paperMachine&&s.paperMachine.enabled;
    if(qF==="prod"&&!(s.productionRecords||[]).length) return false;
    if(qF==="hl"&&!(s.lines||[]).some(l=>l.highlight)&&typeof s.highlightNoticeIndex!=="number") return false;
    if(qF==="pm"&&!(hm&&!hp)) return false; if(qF==="pl"&&!(hp&&!hm)) return false;
    return !q||JSON.stringify({...s,imageData:""}).toLowerCase().includes(q);
  });
  const el=$("sList");
  if(!ls.length){el.innerHTML=`<div style="padding:16px;text-align:center;color:#64748b;font-size:12px">《${esc(sCat)}》暂无数据<br><button class="btn a" style="margin-top:8px" onclick="openEd(null)">+ 立即新建</button></div>`;return;}
  el.innerHTML=ls.map(s=>{const cnt=(s.productionRecords||[]).length,hp=(s.lines||[]).length>0,hm=s.paperMachine&&s.paperMachine.enabled,tb=hp&&hm?"全":(hm?"抄纸":"制浆");return `<div class="sit ${s.id===actId?'on':''}" onclick="actId='${esc(s.id)}';shIdx=0;if(window.innerWidth<=900)togSb(0);rSb();rWs()"><div class="sit-t"><span>${esc(s.title)}</span><span class="sit-c">${esc(s.category||"未分类")}</span></div><div class="sit-m"><span>${esc(s.date||"")}·${tb}${s.imageData?" 📷":""}</span><span>${cnt?`<span style="color:var(--pr);font-weight:700">●${cnt}班</span>`:""}</span></div></div>`;}).join("");
}

function rWs(){
  const s=all.find(x=>x.id===actId), ws=$("ws");
  $("t1").className="vtb"+(cView==="process"?" on":"");
  $("t2").className="vtb"+(cView==="production"?" on-pr":"");
  $("t3").className="vtb"+(cView==="analysis"?" on-pm":"");
  $("t4").className="vtb"+(cView==="chat"?" on-ai":"");
  $("bOrig").disabled=!(s&&s.imageData); $("bOrig").style.opacity=(s&&s.imageData)?"1":".45";
  $("stTxt").textContent=s?s.title:"纯框架模式";

  if(cView==="chat"){ renderChatView(s); return; }
  if(!s){
    ws.innerHTML=`<div class="page" style="min-height:auto;text-align:center;padding:38px 18px"><h2 style="color:var(--p);margin-bottom:8px">造纸工艺云台账 V13.1</h2><p style="color:#64748b;margin-bottom:14px">支持导入数据包、☁️ 云端拉取、🤖 AI识图建单，或切换到【💬 AI顾问】直接对话。</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ai" onclick="openGai()">🤖 AI识图</button><button class="btn a" onclick="openQi()">📥 导入数据包</button><button class="btn p" onclick="openCl()">☁️ 云同步拉取</button></div></div>`;
    return;
  }

  const recs=s.productionRecords||[], ac=(s.analysis||[]).length, da=deepAudit(s);

  if(cView==="process"){
    const hp=(s.lines&&s.lines.length)||(s.ratios&&s.ratios.length), pm=s.paperMachine||{enabled:false};
    let p1="";
    if(hp||!pm.enabled){
      const sr=chkSums(s.ratios);
      const lH=(s.lines||[]).map(l=>`<tr><td class="cc"><strong>${esc(l.name)}</strong></td><td>${l.highlight?`<span class="hlc">${esc(l.furnish)}</span>`:esc(l.furnish)}</td><td class="mn">${esc(l.csf)}</td><td>${l.highlight?`<span class="tc">${esc(l.note||"重点")}</span>`:esc(l.note||"—")}</td></tr>`).join("");
      const rH=(s.ratios||[]).map(r=>`<tr><td class="cc"><strong>${esc(r.layer)}</strong></td><td class="cc"><span class="rt">${esc(r.spec||"通用")}</span></td><td>${esc(r.formula)}</td><td style="font-size:calc(var(--fs)*.9);color:var(--mu)">${esc(r.actual||"—")}</td></tr>`).join("");
      const nH=(s.notices||[]).map((n,i)=>`<li>${i===s.highlightNoticeIndex?`<span class="hlc">${esc(n)}</span>`:esc(n)}</li>`).join("");
      const tH=(s.transitionAlerts||[]).length?`<div class="nb trb"><h3>转产清线与禁忌红线</h3><ul>${s.transitionAlerts.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:"";
      p1=`<div class="page"><header class="dh"><div><h1>${esc(s.title)}</h1><div class="dhs">${esc(s.subtitle||"")}</div>${s.certTag?`<div class="ctag">🏷 ${esc(s.certTag)}</div>`:""}</div><div class="dhm"><div>日期：<strong>${esc(s.date||"—")}</strong></div><div>定量：<strong>${esc(s.specs||"—")}</strong></div>${s.docNo?`<div>编号：<strong>${esc(s.docNo)}</strong></div>`:""}</div></header>${(s.lines||[]).length?`<div class="st"><span>一、原料及磨浆标准</span><span style="font-size:11px;color:#64748b">归类：${esc(s.category||"")}</span></div><div class="tw"><table><thead><tr><th>浆线</th><th>原料组成</th><th>游离度</th><th>备注</th></tr></thead><tbody>${lH}</tbody></table></div>`:""}${(s.ratios||[]).length?`<div class="st"><span>二、标准配比</span><span class="${sr.ok?'bok':'bwn'}">${esc(sr.msg)}</span></div><div class="tw"><table><thead><tr><th>浆层</th><th>规格</th><th>配比公式</th><th>折算/备注</th></tr></thead><tbody>${rH}</tbody></table></div>`:""}${(s.notices||[]).length?`<div class="nb"><h3>三、制浆注意事项</h3><ol>${nH}</ol></div>`:""}${tH}</div>`;
    }
    let p2="";
    if(pm.enabled){
      const cR=(pm.customerSpecs||[]).map(c=>`<tr><td><strong>${esc(c.customer)}</strong></td><td class="cc">${esc(c.craft)}</td><td><strong>${esc(c.indicators)}</strong></td><td>${esc(c.keyPoint)}</td></tr>`).join("");
      const lR=(pm.layerWeights||[]).map(l=>`<tr><td class="cc"><strong>${esc(l.spec)}</strong></td><td class="cc">${esc(l.top||"—")}</td><td class="cc">${esc(l.mid||"—")}</td><td class="cc">${esc(l.core||"—")}</td><td class="cc">${esc(l.bot||"—")}</td><td>${esc(l.spray||"—")}</td></tr>`).join("");
      const wR=(pm.wetEndChem||[]).map(w=>`<tr><td class="cc"><strong>${esc(w.name)}</strong></td><td>${esc(w.spec)}</td><td style="color:var(--mu)">${esc(w.note||"—")}</td></tr>`).join("");
      const gR=(pm.wireCoating||[]).map(w=>`<tr><td class="cc" style="width:24%"><strong>${esc(w.item)}</strong></td><td>${esc(w.val)}</td></tr>`).join("");
      const pN=(pm.precautions||[]).map(p=>`<li>${esc(p)}</li>`).join("");
      const tP=(!hp&&(s.transitionAlerts||[]).length)?`<div class="nb trb"><h3>转产清线与禁忌红线</h3><ul>${s.transitionAlerts.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:"";
      const nP=(!hp&&(s.notices||[]).length)?`<div class="nb"><h3>基础说明</h3><ol>${s.notices.map(n=>`<li>${esc(n)}</li>`).join("")}</ol></div>`:"";
      p2=`<div class="page"><header class="dh pmh"><div><h1>${esc(pm.title||s.title+" · 抄纸标准")}</h1><div class="dhs">${esc(pm.speed?"网速："+pm.speed+" ｜ ":"")}抄纸工艺标准</div>${(!hp&&s.certTag)?`<div class="ctag">🏷 ${esc(s.certTag)}</div>`:""}</div><div class="dhm"><div>日期：<strong>${esc(s.date||"—")}</strong></div><div>定量：<strong>${esc(s.specs||"—")}</strong></div></div></header>${cR?`<div class="st pmt"><span>物理与客户指标矩阵</span></div><div class="tw"><table class="pmt"><thead><tr><th>客户/规格</th><th>工艺</th><th>核心指标</th><th>质量红线</th></tr></thead><tbody>${cR}</tbody></table></div>`:""}${lR?`<div class="st pmt"><span>各层定量与喷淋</span></div><div class="tw"><table class="pmt"><thead><tr><th>规格</th><th>面</th><th>衬</th><th>芯</th><th>底</th><th>喷淋要求</th></tr></thead><tbody>${lR}</tbody></table></div>`:""}${wR?`<div class="st pmt"><span>湿部化学品标准</span></div><div class="tw"><table class="pmt"><thead><tr><th>助剂</th><th>用量与流量</th><th>控制要点</th></tr></thead><tbody>${wR}</tbody></table></div>`:""}${gR?`<div class="st pmt"><span>网部与涂布参数</span></div><div class="tw"><table class="pmt"><tbody>${gR}</tbody></table></div>`:""}${pN?`<div class="nb pmb"><h3>抄纸注意事项</h3><ol>${pN}</ol></div>`:""}${nP}${tP}</div>`;
    }
    ws.innerHTML=`<div class="jc no-print"><span>🏭 ${recs.length?`已关联 <strong>${recs.length} 班</strong>生产`:`暂无生产`} ｜ 🔮 <strong>${da.predict.length} 条</strong>纸病预警</span><div>${recs.length?`<button class="btn pr" onclick="swV('production',0)">实际生产 →</button>`:`<button class="btn pr" onclick="openProd(null)">+ 补录生产</button>`} <button class="btn pm" onclick="openCo()">🔄 改纸分析</button> <button class="btn ai" onclick="swV('chat')">💬 问AI顾问</button></div></div>${p1}${p2}`;
    return;
  }

  if(cView==="production"){
    if(!recs.length){ws.innerHTML=`<div class="jc no-print"><span>暂无实际生产台账。</span><div><button class="btn" onclick="swV('process')">← 返回标准工艺</button> <button class="btn pr" onclick="openProd(null)">+ 新增班次</button></div></div>`;return;}
    if(shIdx>=recs.length) shIdx=0;
    const pills=recs.map((r,i)=>`<button class="sp ${shIdx===i?'on':''}" onclick="swV('production',${i})">${esc(r.label||(r.date+" "+r.shift))}</button>`).join("")+`<button class="sp ${shIdx===-1?'on':''}" onclick="swV('production',-1)">📊 多班次对比</button>`;
    if(shIdx===-1){
      const rows=recs.filter(r=>r.pmSummary||r.labResults).map(r=>{const p=r.pmSummary||{},l=r.labResults||{};return `<tr><td><strong>${esc(r.date)} ${esc(r.shift)}</strong><br><span style="font-size:11px;color:#64748b">${esc(r.grade)}</span></td><td class="cc">${esc(p.speed||"—")}</td><td>${esc(p.calender||"—")}<br><span style="font-size:11px;color:#64748b">${esc(p.coat||"")}</span></td><td class="cc">${esc(p.moisture||l.moisture||"—")}<br>厚:${esc(p.thickness||"—")}</td><td class="cc">${esc(l.foldCD||"—")}/${esc(l.foldMD||"—")}</td><td class="cc"><strong>${esc(l.bond||"—")}</strong></td><td>正:${esc(l.pickTop||"—")}<br>反:${esc(l.pickBot||"—")}</td></tr>`;}).join("");
      ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账</strong><div><button class="btn pr" onclick="openProd(null)">+ 新增班次</button> <button class="btn" onclick="swV('process')">← 返回工艺</button> <button class="btn pm" onclick="swV('analysis')">纸病预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(s.title)} · 多班次横向对比</h1></div><div class="dhm">对比：<strong>${recs.length} 班</strong></div></header><div class="tw"><table class="prt"><thead><tr><th>日期/班组</th><th>网速</th><th>压光/涂布</th><th>水分/厚度</th><th>耐折</th><th>结合</th><th>表强</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      return;
    }
    const r=recs[shIdx], mr=chkMatch(s,r.date,r.grade), p=r.pmSummary, g=r.pulpLog, l=r.labResults;
    const pH=p?`<div class="st prt"><span>一、纸机运行记录</span><span class="bpr">${esc(p.speed||"")}</span></div><div class="kg"><div class="kb"><div class="kl">网速/卷曲</div><div class="kv">${esc(p.speed)}</div></div><div class="kb"><div class="kl">涂布/浓度</div><div class="kv">${esc(p.coat)}</div></div><div class="kb"><div class="kl">水分(原/成)</div><div class="kv">${esc(p.moisture)}</div></div><div class="kb"><div class="kl">厚度(原/成)</div><div class="kv">${esc(p.thickness)}</div></div></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>压光</strong></td><td style="width:34%">${esc(p.calender)}</td><td class="cc" style="width:16%"><strong>定量</strong></td><td style="width:34%">${esc(p.basisWt)}</td></tr><tr><td class="cc"><strong>压榨线压</strong></td><td colspan="3">${esc(p.press)}</td></tr><tr><td class="cc"><strong>施胶棒</strong></td><td>${esc(p.rod)}</td><td class="cc"><strong>各浆浓度</strong></td><td>${esc(p.plyConc)}</td></tr><tr><td class="cc"><strong>助剂稀释</strong></td><td colspan="3">${esc(p.additives)}</td></tr><tr><td class="cc"><strong>烘缸温压</strong></td><td colspan="3">${esc(p.dryers)}</td></tr>${p.note?`<tr><td class="cc"><strong>备注</strong></td><td colspan="3">${esc(p.note)}</td></tr>`:""}</tbody></table></div>${(r.pmLayers||[]).length?`<div class="tw"><table class="prt"><thead><tr><th>层</th><th>配比</th><th>绝干</th><th>定量/流</th><th>浆网/头</th><th>电/频</th><th>pH</th><th>铝</th><th>PID</th><th>松香</th><th>刀口</th><th>消泡</th></tr></thead><tbody>${r.pmLayers.map(x=>`<tr><td class="cc"><strong>${esc(x.layer)}</strong></td><td>${esc(x.ratio)}</td><td class="mn">${esc(x.dry)}</td><td class="mn">${esc(x.wtFlow)}</td><td class="mn">${esc(x.jwHead)}</td><td class="mn">${esc(x.currFreq)}</td><td class="cc">${esc(x.ph)}</td><td class="cc">${esc(x.alum)}</td><td class="mn">${esc(x.pid)}</td><td class="cc">${esc(x.rosin)}</td><td class="mn">${esc(x.blade)}</td><td class="cc">${esc(x.defoam)}</td></tr>`).join("")}</tbody></table></div>`:""}`:"";
    const gH=g?`<div class="st prt"><span>二、制浆记录</span></div><div class="tw"><table class="prt"><thead><tr><th>浆线</th><th>原料与切换</th><th>功率</th><th>能耗</th><th>流量</th><th>游离度</th></tr></thead><tbody>${(g.refining||[]).map(rf=>`<tr><td class="cc"><strong>${esc(rf.line)}</strong></td><td>${esc(rf.pulp)}</td><td class="mn">${esc(rf.power)}</td><td class="mn">${esc(rf.energy)}</td><td class="mn">${esc(rf.flow)}</td><td class="mn">${esc(rf.csfStd)}</td></tr>`).join("")}</tbody></table></div>${(g.ratioTimeline||[]).length?`<div class="nb prb"><h3>配比调整时间轴</h3><ul>${g.ratioTimeline.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}`:"";
    const lH=l?`<div class="st prt"><span>三、物性实测与结论</span></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>耐折</strong></td><td style="width:34%"><strong>${esc(l.foldCD)}｜${esc(l.foldMD)}</strong></td><td class="cc" style="width:16%"><strong>结合力</strong></td><td style="width:34%"><strong>${esc(l.bond)}</strong></td></tr><tr><td class="cc"><strong>挺度</strong></td><td>${esc(l.stiffCD)}｜${esc(l.stiffMD)}</td><td class="cc"><strong>水/压</strong></td><td>${esc(l.moisture)}｜${esc(l.pressure)}</td></tr><tr><td class="cc"><strong>表强</strong></td><td colspan="3">正:<strong>${esc(l.pickTop)}</strong> ｜ 反:<strong>${esc(l.pickBot)}</strong></td></tr><tr><td class="cc"><strong>色相</strong></td><td colspan="3">${esc(l.color)}</td></tr></tbody></table></div>${l.shiftInsight?`<div class="ac field"><h4>本班分析结论</h4><p>${esc(l.shiftInsight)}</p></div>`:""}`:"";
    ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账</strong><div><button class="btn pr" onclick="openProd(null)">+ 新增</button> <button class="btn" onclick="openProd(${shIdx})">编辑</button> <button class="btn d" onclick="delProd(${shIdx})">删除</button> <button class="btn" onclick="swV('process')">← 工艺</button> <button class="btn pm" onclick="swV('analysis')">预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(r.date)} ${esc(r.shift)} · 生产台账</h1><div class="dhs">${esc(r.grade)}</div></div><div class="dhm">关联：<strong>${esc(s.title)}</strong></div></header><div class="mb ${mr.ok?'ok':'w'}">${esc(mr.msg)}</div>${pH}${gH}${lH}</div>`;
    return;
  }

  const cds=(s.analysis||[]).map((c,i)=>`<div class="ac ${esc(c.type||(i===0?"engine":(i===1?"linkage":(i===2?"control":"field"))))}"><h4>${esc(c.title)}</h4><ul>${(c.items||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
  ws.innerHTML=`<div class="jc no-print"><span>🔍 动态引擎随工艺与生产实测自动更新</span><div><button class="btn" onclick="swV('process')">← 工艺</button> <button class="btn ai" onclick="swV('chat')">💬 问AI顾问</button> <button class="btn pu" onclick="openDf()">🩺 纸病百科</button></div></div><div class="page"><header class="dh pmh"><div><h1>${esc(s.title)} · 动态分析与纸病预测</h1><div class="dhs">随工艺、化工与生产实测实时变化</div></div><div class="dhm">固定分析 <strong>${ac} 项</strong> + <strong>3 项实时引擎</strong></div></header><div class="ac risk"><h4>🔮 实时纸病风险预测（基于工艺参数 + 最新实测）</h4><ul>${da.predict.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac control"><h4>🧪 湿部化工与助剂全维度评估</h4><ul>${da.chem.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac engine"><h4>⚙️ 制浆配比与磨浆深度研判</h4><ul>${da.pulp.map(t=>`<li>${t}</li>`).join("")}</ul></div>${cds}</div>`;
}

// ================= 第 4 Tab：AI 顾问独立对话页面（无上文 + 使用数据开关 + 采纳更新云端） =================
function renderChatView(s){
  const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const msgHtml=chatMsgs.length?chatMsgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg user"><div>${esc(m.text)}</div>${m.useData?`<div style="font-size:11px;opacity:.8;margin-top:3px">📎 已附带：《${esc(m.sheetTitle||"")}》</div>`:`<div style="font-size:11px;opacity:.8;margin-top:3px">💬 纯通用问答（未带工艺单）</div>`}</div>`;
    return `<div class="cmsg ai"><div style="white-space:pre-wrap">${esc(m.text)}</div><div class="cmsg-act">${m.adopted?`<span class="bok">✅ 已采纳写入《${esc(m.adoptedTo||"")}》并云同步</span>`:(m.dismissed?`<span style="font-size:11px;color:#94a3b8">已忽略</span>`:`${s?`<button class="btn pm" onclick="adoptChat(${i})">✅ 采纳写入《${esc(s.title)}》并更新云端</button>`:""}<button class="btn" onclick="dismissChat(${i})">🙈 暂不使用</button>`)}</div></div>`;
  }).join(""):`<div style="text-align:center;padding:30px 14px;color:#64748b"><h3 style="color:var(--p);margin-bottom:8px">💬 Gemini / AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.7">• <strong>单次独立提问（不含上文）：</strong>每次点击发送只发送本次问题，不带旧聊天记录，省额度且切换品种不串台。<br>• <strong>使用数据开关：</strong>勾选下方“使用当前工艺单数据”时，将把《${esc(s?s.title:"未选")}》的制浆/抄纸/生产数据一起交给 AI 分析。<br>• <strong>可控更新：</strong>AI 回答后由你决定是否点“✅ 采纳写入”，点采纳才会更新页面并同步到云端！</p></div>`;

  $("ws").innerHTML=`<div class="chat-wrap">
    <div class="chat-top">
      <span>模型：<strong>${esc(cfg.mod||"gemini-3.8-flash")}</strong> ${cfg.key?"(已配Key)":"(<span style='color:#dc2626'>未配Key</span>)"} <button class="btn" style="padding:2px 7px" onclick="openGai()">⚙️ 配Key/模型</button></span>
      <button class="btn" style="padding:2px 7px" onclick="chatMsgs=[];rWs()">🗑️ 清空屏幕</button>
    </div>
    <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
    <div class="chat-in">
      <div class="chat-opt">
        <label style="display:flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;color:var(--p)">
          <input type="checkbox" id="chatUseData" ${s?"checked":"disabled"} /> 使用当前工艺单数据${s?`（《${esc(s.title)}》）`:"（无选中单据）"}
        </label>
        <div style="display:flex;gap:5px;align-items:center">
          <input type="file" id="chatImgIn" accept="image/*" class="hidden" onchange="rdChatImg(event)" />
          <button class="btn" style="padding:3px 8px" onclick="$('chatImgIn').click()">📷 ${chatImg?"已选图(换)":"附图"}</button>
          ${chatImg?`<button class="btn d" style="padding:3px 6px" onclick="chatImg='';rWs()">删图</button>`:""}
        </div>
      </div>
      <div class="chat-row">
        <textarea id="chatInput" rows="2" placeholder="输入不懂的工艺问题、化工用量疑问或现场异常（仅本次提问，不含上文）..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
        <button class="btn ai" id="chatSendBtn" style="height:48px;padding:0 16px" onclick="sendChat()">${chatBusy?"思考中...":"发送"}</button>
      </div>
    </div>
  </div>`;
  const box=$("chatMsgsBox"); if(box) box.scrollTop=box.scrollHeight;
}
function rdChatImg(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=v=>{chatImg=v.target.result;rWs();};r.readAsDataURL(f);e.target.value="";}
async function sendChat(){
  if(chatBusy)return;
  const q=$("chatInput").value.trim(); if(!q&&!chatImg)return toast("请输入问题或附图",1);
  const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  if(!cfg.key){openGai();return alert("请先在弹窗中配置一次 Gemini 或国内接口的 API Key！");}
  const s=all.find(x=>x.id===actId), useData=!!($("chatUseData")?.checked&&s);
  chatMsgs.push({role:"user",text:q||"（请分析所附图片）",useData,sheetTitle:s?.title||""});
  chatBusy=true; rWs();

  try{
    let ctxStr="";
    if(useData&&s){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,certTag:s.certTag,lines:s.lines,ratios:s.ratios,notices:s.notices,transitionAlerts:s.transitionAlerts,paperMachine:s.paperMachine,latestProduction:(s.productionRecords||[]).slice(0,2)};
      ctxStr=`\n【当前参考工艺与最新生产数据（不含历史对话）】：${JSON.stringify(clean)}`;
    }
    const prompt=`你是资深造纸制浆与抄纸工艺总工。请用专业、通俗且可落地的分条建议回答用户问题（只针对本次提问，不假设上文）。${ctxStr}\n【本次问题】：${q}`;
    const imgsBackup=gImgs; gImgs=chatImg?[chatImg]:[];
    // 复用统一调用逻辑
    let ans="";
    if((cfg.prov||"gemini")==="gemini"){
      const parts=[{text:prompt}]; if(chatImg){const m=chatImg.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});}
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.mod||"gemini-3.8-flash"}:generateContent?key=${encodeURIComponent(cfg.key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts}],generationConfig:{temperature:.2}})});
      if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());
      const d=await r.json(); ans=(d.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
    }else{
      const ct=[{type:"text",text:prompt}]; if(chatImg)ct.push({type:"image_url",image_url:{url:chatImg}});
      const r=await fetch(`${cfg.url||"https://api.siliconflow.cn/v1"}/chat/completions`,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+cfg.key},body:JSON.stringify({model:cfg.mod,temperature:.2,messages:[{role:"user",content:ct}]})});
      if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());
      const d=await r.json(); ans=d.choices[0].message.content;
    }
    gImgs=imgsBackup; chatImg="";
    chatMsgs.push({role:"ai",text:ans.trim(),qRef:q.slice(0,18)});
  }catch(e){
    chatMsgs.push({role:"ai",text:"❌ 请求失败："+e.message,dismissed:true});
  }finally{chatBusy=false;rWs();}
}
async function adoptChat(idx){
  const s=all.find(x=>x.id===actId), m=chatMsgs[idx]; if(!s||!m)return;
  const items=m.text.split("\n").map(x=>x.trim()).filter(Boolean);
  s.analysis=s.analysis||[];
  s.analysis.push({type:"field",title:`💬 AI顾问解答：${m.qRef||"工艺建议"} (${new Date().toLocaleDateString()})`,items});
  s.updatedAt=Date.now();
  await dbPut(s);
  m.adopted=true; m.adoptedTo=s.title;
  rSb(); rWs(); autoP();
  toast(`✅ 已写入《${s.title}》并同步云端`);
}
function dismissChat(idx){ chatMsgs[idx].dismissed=true; rWs(); }

// 统一 AI 识图中心
function togGaiP(){$("gUrlB").classList.toggle("hidden",$("gProv").value==="gemini");}
function openGai(){const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");$("gProv").value=c.prov||"gemini";$("gMod").value=c.mod||"gemini-3.8-flash";$("gKey").value=c.key||"";$("gUrl").value=c.url||"https://api.siliconflow.cn/v1";togGaiP();rGaiImgs();$("gaiM").classList.remove("hidden");}
function svGai(){localStorage.setItem("sop_gai_cfg",JSON.stringify({prov:$("gProv").value,mod:$("gMod").value.trim(),key:$("gKey").value.trim(),url:$("gUrl").value.trim().replace(/\/$/,"")}));toast("API 配置已保存于本机");}
function addGaiImgs(e){[...e.target.files].forEach(f=>{const r=new FileReader();r.onload=v=>{gImgs.push(v.target.result);rGaiImgs();};r.readAsDataURL(f);});e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:105px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}
async function callGai(prompt){
  const c={prov:$("gProv").value,mod:$("gMod").value.trim(),key:$("gKey").value.trim(),url:$("gUrl").value.trim().replace(/\/$/,"")};
  if(!c.key)throw new Error("请先填入 API Key");
  if(c.prov==="gemini"){
    const parts=[{text:prompt}];gImgs.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${c.mod}:generateContent?key=${encodeURIComponent(c.key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts}],generationConfig:{temperature:.1}})});
    if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());const d=await r.json();
    return(d.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }
  const ct=[{type:"text",text:prompt}];gImgs.forEach(u=>ct.push({type:"image_url",image_url:{url:u}}));
  const r=await fetch(`${c.url}/chat/completions`,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+c.key},body:JSON.stringify({model:c.mod,temperature:.1,messages:[{role:"user",content:ct}]})});
  if(!r.ok)throw new Error("HTTP "+r.status+": "+await r.text());const d=await r.json();return d.choices[0].message.content;
}
async function runGai(){
  const md=$("gMode").value,b=$("gRunB"),st=$("gSt");if(!gImgs.length)return alert("请先上传或粘贴图片");
  svGai();b.disabled=1;st.textContent="⏳ AI 识别与全面分析中...";
  try{
    const td=new Date().toISOString().slice(0,10);
    if(md==="sop"){
      const p=`你是资深造纸总工。请完整识别所有图片(若含制浆+抄纸请合并)，做全面深入的工程解析与建议(每块3-5条具体实操建议)。严格输出纯JSON(日期未标用${td}，空项留空数组):{"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"paperMachine":{"enabled":true,"title":"","speed":"","customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控建议","items":[]},{"type":"control","title":"3. 湿部化工添加时机、过量风险与协同","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量/设备风险","items":[]},{"type":"field","title":"5. 车间转产清线、成本节能与交接班建议","items":[]}]}`;
      const txt=await callGai(p), mJ=strip(txt).match(/\{[\s\S]*\}/), parsed=JSON.parse(mJ?mJ[0]:strip(txt));
      const rec={...parsed,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),date:parsed.date||td,imageData:gImgs[0]||"",updatedAt:Date.now()};
      await dbPut(rec);all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));actId=rec.id;rSb();swV("analysis");autoP();cls("gaiM");toast("✅ 识别并全面分析完成");
    }
    if(md==="prod"){
      const tg=all.find(x=>x.id===actId);if(!tg)throw new Error("请先选中工艺单");
      const p=`识别手写生产记录，输出纯JSON:{"label":"如 12.18 早/丁 (240g)","date":"YYYY-MM-DD","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":"结合标准工艺给出偏差与调机建议"}}`;
      const txt=await callGai(p), mJ=strip(txt).match(/\{[\s\S]*\}/), parsed=JSON.parse(mJ?mJ[0]:strip(txt));
      const ck=chkMatch(tg,parsed.date,parsed.grade);if(!ck.ok&&!confirm(ck.msg+"\n\n仍挂入《"+tg.title+"》？")){st.textContent="已取消";return;}
      tg.productionRecords=[{...parsed,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)},...(tg.productionRecords||[])];tg.updatedAt=Date.now();
      await dbPut(tg);rSb();swV("production",0);autoP();cls("gaiM");toast("✅ 生产记录已入库");
    }
  }catch(e){st.textContent="❌ 失败";alert("识别出错："+e.message);}finally{b.disabled=0;}
}

// 纸病库（联动实时预测）
function getDfs(){let c=[];try{c=JSON.parse(localStorage.getItem("sop_dfs")||"[]");}catch(e){}return [...c,...DF];}
function openDf(){
  const s=all.find(x=>x.id===actId), lb=$("dfLiveBox");
  if(s){const da=deepAudit(s);lb.innerHTML=`<h4>🔮 当前工艺单《${esc(s.title)}》实时纸病预测</h4><ul>${da.predict.map(x=>`<li>${x}</li>`).join("")}</ul>`;lb.classList.remove("hidden");}
  else lb.classList.add("hidden");
  $("dfQ").value="";rDf();$("dfM").classList.remove("hidden");
}
function rDf(){const q=$("dfQ").value.trim().toLowerCase(),ls=getDfs();$("dfPills").innerHTML=ls.map(d=>`<span class="dfp ${q&&d.n.toLowerCase().includes(q)?'on':''}" onclick="$('dfQ').value='${esc(d.n.split('/')[0].trim())}';rDf()">${esc(d.n.split('/')[0].trim())}</span>`).join("");$("dfCards").innerHTML=ls.filter(d=>!q||JSON.stringify(d).toLowerCase().includes(q)).map(d=>`<div class="ac" style="border-color:var(--pu);background:#faf5ff"><h4 style="color:var(--pu)">🩺 ${esc(d.n)} <span style="font-size:11px;font-weight:400;color:#64748b">(${esc(d.g)})</span></h4><p style="margin-bottom:4px"><strong>成因：</strong>${esc(d.c)}</p><p><strong>改进方案：</strong>${esc(d.f)}</p></div>`).join("");}
function svDf(){const n=$("ndN").value.trim(),f=$("ndF").value.trim();if(!n||!f)return alert("填名称和方案");let c=[];try{c=JSON.parse(localStorage.getItem("sop_dfs")||"[]");}catch(e){}c.unshift({n,g:$("ndG").value.trim()||"通用",c:$("ndC").value.trim()||"现场记录",f});localStorage.setItem("sop_dfs",JSON.stringify(c));["ndN","ndG","ndC","ndF"].forEach(i=>$(i).value="");$("addDf").classList.add("hidden");rDf();autoP();toast("案例已保存");}

// 双单改纸分析
function openCo(){if(all.length<2)return alert("至少需要2份工艺单才能对比！");const op=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)}</option>`).join("");$("coA").innerHTML=op;$("coB").innerHTML=op;if(actId)$("coA").value=actId;const ot=all.find(s=>s.id!==$("coA").value);if(ot)$("coB").value=ot.id;runCo();$("coM").classList.remove("hidden");}
function runCo(){
  const a=all.find(x=>x.id===$("coA").value),b=all.find(x=>x.id===$("coB").value),out=$("coOut");if(!a||!b)return;if(a.id===b.id){out.innerHTML=`<div class="mb w">请选两份不同工艺单！</div>`;return;}
  const tA=JSON.stringify({...a,imageData:""}),tB=JSON.stringify({...b,imageData:""}),al=[];
  if(tA.includes("湿强")&&((b.category||"").includes("康美")||(b.category||"").includes("利乐")||tB.includes("氯丙醇")))al.push("【氯丙醇红线】上单含湿强，改液包提前2天停湿强、提前1天改抗水剂，严禁含湿强损纸！");
  if((a.category||"").includes("康美")&&((b.category||"").includes("烟包")||tB.includes("FSC")))al.push("【清塔红线】康美切烟包/FSC利乐必须放空冲洗损纸塔与白水盘，严防 PAE/AKD/OBA 污染！");
  if((a.category||"").includes("康美")&&tB.includes("咖啡"))al.push("【AKD锁定】康美后出咖啡杯续用 215 上胶剂(康美 AKD)不切天成！提前3h加一半AKD、4h加松香。");
  if((tA.includes("本色")||(a.category||"").includes("本色"))&&!(b.category||"").includes("本色"))al.push("【本色切白】本色浆塔彻底冲底隔浆，提前与抄纸核对过渡时间。");
  if(!tA.includes("本色")&&(tB.includes("本色")||(b.category||"").includes("本色")))al.push("【白切本色】先控芯浆色相少打白浆防浪费。");
  if(tB.includes("紫丹")||tB.includes("吉宏")||tB.includes("庞度")||tB.includes("普乐"))al.push("【助剂关停】目标单含紫丹/吉宏/庞度/普乐，切单立即关停芯干强剂！");
  (b.transitionAlerts||[]).forEach(x=>al.push("【目标单红线】"+x));
  const pRows=(b.lines||[]).map(bl=>{const aln=(a.lines||[]).find(x=>x.name.includes(bl.name.slice(0,2))),av=aln?num(aln.csf):null,bv=num(bl.csf);let dj="按目标新设";if(av&&bv){if(bv>av+10)dj=`↑ 放粗+${bv-av}CSF(降功率)`;else if(bv<av-10)dj=`↓ 拉细${bv-av}CSF(加负荷)`;else dj="基本持平";}return `<tr><td class="cc"><strong>${esc(bl.name)}</strong></td><td>${esc(aln?aln.furnish+"("+aln.csf+")":"无")}</td><td><strong>${esc(bl.furnish)}(${esc(bl.csf)})</strong></td><td>${esc(dj)}</td></tr>`;}).join("");
  const pmA=a.paperMachine||{},pmB=b.paperMachine||{},eq=[];
  if(pmB.speed&&pmB.speed!==pmA.speed)eq.push(`<strong>网速：</strong>${esc(pmA.speed||"原速")}→<strong>${esc(pmB.speed)}</strong>（同步调面底定量与冲浆泵赫兹）`);
  if((pmB.layerWeights||[]).length)eq.push(`<strong>定量喷淋：</strong>${pmB.layerWeights.map(l=>`${l.spec}:面${l.top}/底${l.bot}/喷淋${l.spray}`).join("；")}`);
  if((pmB.wetEndChem||[]).length)eq.push(`<strong>湿部化工：</strong>${pmB.wetEndChem.map(w=>w.name+":"+w.spec).join("；")}`);
  if((pmB.wireCoating||[]).length)eq.push(`<strong>网部涂布：</strong>${pmB.wireCoating.map(w=>w.item+"→"+w.val).join("；")}`);
  if(!pmB.enabled)eq.push("目标单未录抄纸参数，请按定量与游离度跟调网部脱水与烘缸。");
  out.innerHTML=`<div id="coPrt"><div class="ac risk"><h4>1. 清线禁忌与提前量（${esc(a.title)} → ${esc(b.title)}）</h4><ul>${al.length?al.map(x=>`<li>${esc(x)}</li>`).join(""):"<li>按常规低液位冲塔换产执行。</li>"}</ul></div><div class="ac engine"><h4>2. 制浆磨浆设备调整</h4>${pRows?`<div class="tw"><table><thead><tr><th>浆线</th><th>原 A</th><th>目标 B</th><th>盘磨方向</th></tr></thead><tbody>${pRows}</tbody></table></div>`:"<p>按目标游离度提前1-2h调浆。</p>"}</div><div class="ac linkage"><h4>3. 配比切换</h4><p><strong>A：</strong>${esc((a.ratios||[]).map(r=>r.layer+":"+r.formula).join("｜")||"无")}</p><p><strong>B：</strong>${esc((b.ratios||[]).map(r=>r.layer+":"+r.formula).join("｜")||"无")}</p></div><div class="ac control"><h4>4. 纸机设备调整</h4><ul>${eq.map(x=>`<li>${x}</li>`).join("")}</ul></div><div class="ac field"><h4>5. 首卷必检（${esc(b.specs||"—")}）</h4><ul>${(pmB.customerSpecs||[]).map(c=>`<li><strong>${esc(c.customer)}：</strong>${esc(c.indicators)}（${esc(c.keyPoint)}）</li>`).join("")||"<li>按目标注意事项全检。</li>"}</ul></div></div>`;
}
function prtCo(){const h=$("coPrt")?.innerHTML;if(!h)return;const w=window.open("","_blank");w.document.write(`<html><head><title>改纸指导单</title><style>body{font-family:"Microsoft YaHei",sans-serif;padding:15px;font-size:13px}table{width:100%;border-collapse:collapse;margin:6px 0}th,td{border:1px solid #334155;padding:5px}.ac{border:1px solid #475569;border-radius:6px;padding:9px;margin-bottom:9px}h4{margin:0 0 5px;border-bottom:1px solid #cbd5e1}ul{padding-left:18px;margin:0}</style></head><body><h2>双工艺单改纸设备调整指导单</h2>${h}</body></html>`);w.document.close();w.print();}

// 插件扩展
function getPlgs(){try{return JSON.parse(localStorage.getItem("sop_plugins")||"[]");}catch(e){return [];}}
function svPlgs(l){localStorage.setItem("sop_plugins",JSON.stringify(l));}
function runAllPlgs(){getPlgs().filter(p=>p.on!==false).forEach(p=>{try{new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});}catch(e){console.error("插件错:"+p.name,e);}});}
function openPlg(){rPlgL();$("plgM").classList.remove("hidden");}
function rdPlgF(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=v=>{$("plgTxt").value=v.target.result;addPlgTxt();};r.readAsText(f,"UTF-8");e.target.value="";}
function addPlgTxt(){try{const p=JSON.parse(strip($("plgTxt").value));if(!p.id||!p.name||!p.code)throw new Error("缺id/name/code");const ls=getPlgs().filter(x=>x.id!==p.id);ls.push({...p,on:true});svPlgs(ls);$("plgTxt").value="";rPlgL();runAllPlgs();autoP();toast("✅ 插件《"+p.name+"》已安装并同步");}catch(e){alert("格式错："+e.message);}}
async function togPlg(id){svPlgs(getPlgs().map(p=>p.id===id?{...p,on:p.on===false}:p));if(getCl().auto&&hasCl())await pushCl(1);location.reload();}
async function delPlg(id){if(!confirm("卸载？"))return;svPlgs(getPlgs().filter(p=>p.id!==id));if(getCl().auto&&hasCl())await pushCl(1);location.reload();}
function rPlgL(){const ls=getPlgs();$("plgList").innerHTML=ls.length?ls.map(p=>`<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div><strong>${esc(p.name)}</strong><div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div><button class="btn" onclick="togPlg('${esc(p.id)}')">${p.on===false?"启用":"停用"}</button> <button class="btn d" onclick="delPlg('${esc(p.id)}')">卸载</button></div></div>`).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>";}

// 云端同步
function getCl(){return{mode:localStorage.getItem("cl_m")||"gist",token:localStorage.getItem("cl_t")||"",gistId:localStorage.getItem("cl_g")||"",url:localStorage.getItem("cl_u")||"",key:localStorage.getItem("cl_k")||"",auto:localStorage.getItem("cl_a")==="1"};}
function hasCl(){const c=getCl();return c.mode==="gist"?!!(c.token&&c.gistId):!!c.url;}
function setClB(t,cls){const b=$("bCl");if(b){b.textContent=t;if(cls)b.className="btn "+cls;}}
function togCl(){const m=$("clMd").value;$("clGB").classList.toggle("hidden",m!=="gist");$("clCB").classList.toggle("hidden",m==="gist");$("bCG").classList.toggle("hidden",m!=="gist");}
function openCl(){const c=getCl();$("clMd").value=c.mode;$("clTk").value=c.token;$("clId").value=c.gistId;$("clUr").value=c.url;$("clKy").value=c.key;$("clAu").checked=c.auto;togCl();const st=$("clSt");st.textContent=hasCl()?("已绑定("+(localStorage.getItem("cl_ls")||"尚未同步")+")"):"未绑定，填Token后点“一键新建”";st.className="mb "+(hasCl()?"ok":"w");$("clM").classList.remove("hidden");}
function svCl(){localStorage.setItem("cl_m",$("clMd").value);localStorage.setItem("cl_t",$("clTk").value.trim());localStorage.setItem("cl_g",$("clId").value.trim());localStorage.setItem("cl_u",$("clUr").value.trim());localStorage.setItem("cl_k",$("clKy").value.trim());localStorage.setItem("cl_a",$("clAu").checked?"1":"0");cls("clM");toast("云端配置已保存");}
function mkBundle(sheets){return{__bundle:1,sheets,plugins:getPlgs(),wetChem:JSON.parse(localStorage.getItem("sop_wet_chem_data")||"[]"),defects:JSON.parse(localStorage.getItem("sop_dfs")||"[]")};}
async function mkGist(){
  const tk=$("clTk").value.trim();if(!tk)return alert("请填 GitHub Token！");
  try{setClB("☁️ 建库中","a");const bd=mkBundle(await dbAll()),r=await fetch("https://api.github.com/gists",{method:"POST",headers:{"Authorization":"Bearer "+tk,"Content-Type":"application/json"},body:JSON.stringify({description:"造纸工艺云台账库",public:false,files:{"paper_mill_sop_db.json":{content:JSON.stringify(bd)}}})});if(!r.ok)throw new Error("HTTP "+r.status);const res=await r.json();$("clId").value=res.id;$("clAu").checked=true;svCl();localStorage.setItem("cl_ls","建库 "+new Date().toLocaleTimeString());setClB("☁️ 已同步","pm");alert("建库成功！Gist ID：\n"+res.id+"\n\n把同一串 Token 和 Gist ID 填到另一台设备即可同步！");}catch(e){setClB("☁️ 失败","d");alert("失败："+e.message);}
}
async function pushCl(si){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置云端！");
  try{setClB("☁️ 上传中","a");const bd=mkBundle(await dbAll());if(c.mode==="gist"){const r=await fetch("https://api.github.com/gists/"+c.gistId,{method:"PATCH",headers:{"Authorization":"Bearer "+c.token,"Content-Type":"application/json"},body:JSON.stringify({files:{"paper_mill_sop_db.json":{content:JSON.stringify(bd)}}})});if(!r.ok)throw new Error("HTTP "+r.status);}else{const hd={"Content-Type":"application/json"};if(c.key)hd["Authorization"]="Bearer "+c.key;const r=await fetch(c.url,{method:"PUT",headers:hd,body:JSON.stringify(bd)});if(!r.ok)throw new Error("HTTP "+r.status);}localStorage.setItem("cl_ls","上传 "+new Date().toLocaleTimeString());setClB("☁️ 已同步","pm");toast("☁️ 已同步上传("+bd.sheets.length+"份)");}catch(e){setClB("☁️ 失败","d");if(!si)alert("上传失败："+e.message);else toast("云端上传失败",1);}
}
async function pullCl(si){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置云端！");
  try{setClB("☁️ 拉取中","a");let data=null;if(c.mode==="gist"){const r=await fetch("https://api.github.com/gists/"+c.gistId+"?t="+Date.now(),{headers:{"Authorization":"Bearer "+c.token}});if(!r.ok)throw new Error("HTTP "+r.status);const g=await r.json(),f=g.files["paper_mill_sop_db.json"]||Object.values(g.files)[0];if(!f)throw new Error("云端无文件");let raw=f.content;if(f.truncated&&f.raw_url){const rr=await fetch(f.raw_url);raw=await rr.text();}data=JSON.parse(raw);}else{const hd={};if(c.key)hd["Authorization"]="Bearer "+c.key;const r=await fetch(c.url,{headers:hd});if(!r.ok)throw new Error("HTTP "+r.status);data=await r.json();}
  const ls=Array.isArray(data)?data:(data.sheets||[]);for(const it of ls)if(it&&it.id&&it.title)await dbPut(it);
  if(data&&data.__bundle){if(Array.isArray(data.plugins)){svPlgs(data.plugins);runAllPlgs();}if(Array.isArray(data.wetChem))localStorage.setItem("sop_wet_chem_data",JSON.stringify(data.wetChem));if(Array.isArray(data.defects))localStorage.setItem("sop_dfs",JSON.stringify(data.defects));}
  all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));if(!all.some(x=>x.id===actId))actId=all[0]?.id||null;rSb();rWs();localStorage.setItem("cl_ls","拉取 "+new Date().toLocaleTimeString());setClB("☁️ 已同步","pm");toast("☁️ 已同步云端("+ls.length+"份)");}catch(e){setClB("☁️ 失败","d");if(!si)alert("拉取失败："+e.message);else toast("云端拉取失败",1);}
}
function autoP(){if(getCl().auto&&hasCl()){clearTimeout(clT);clT=setTimeout(()=>pushCl(1),1000);}}

// 常规 CRUD
function openTr(){rTr();$("trM").classList.remove("hidden");}
function rTr(){const f=$("trF").value,t=$("trT").value,rs=TR.filter(x=>(!f||x.f.includes(f))&&(!t||x.t.includes(t)));$("trB").innerHTML=rs.length?rs.map(x=>`<tr><td><strong>${esc(x.f)}</strong></td><td><strong>${esc(x.t)}</strong></td><td class="cc"><span class="bwn">${esc(x.w)}</span></td><td>${esc(x.r)}</td></tr>`).join(""):`<tr><td colspan="4" class="cc">无冲突</td></tr>`;}
function openCalc(){$("caM").classList.remove("hidden");}
function cBk(){const t=parseFloat($("cTh").value),b=parseFloat($("cBw").value);$("cBR").textContent=(t>0&&b>0)?`松厚度=${(t/b).toFixed(3)} ｜ 紧度=${(b/t).toFixed(3)}`:"松厚度 = 厚度 ÷ 定量";}
function cFl(){const d=parseFloat($("cDt").value),k=parseFloat($("cKg").value);$("cFR").textContent=(d>0&&k>=0)?`参考流量 = ${(d*k).toFixed(2)} L/H`:"参考流量：— L/H";}
function rdQiF(e){const f=e.target.files[0];if(!f)return;$("qiSt").textContent=`已读：${f.name}`;const r=new FileReader();r.onload=v=>{$("qiT").value=v.target.result;};r.readAsText(f,"UTF-8");e.target.value="";}
function sImg(i,u){const e=$(i);if(u){e.src=u;e.classList.remove("hidden");}else{e.src="";e.classList.add("hidden");}}
function rdImg(e,t){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=v=>{if(t==="p"){tPI=v.target.result;sImg("edP",tPI);}else{tQI=v.target.result;sImg("qiP",tQI);}};r.readAsDataURL(f);}
window.addEventListener("paste",e=>{const ip=!$("edM").classList.contains("hidden"),iq=!$("qiM").classList.contains("hidden"),ig=!$("gaiM").classList.contains("hidden");if(!ip&&!iq&&!ig)return;for(const it of(e.clipboardData||e.originalEvent.clipboardData).items)if(it.type.includes("image")){const r=new FileReader();r.onload=v=>{if(ip){tPI=v.target.result;sImg("edP",tPI);}else if(iq){tQI=v.target.result;sImg("qiP",tQI);}else{gImgs.push(v.target.result);rGaiImgs();}};r.readAsDataURL(it.getAsFile());}});
function openOrig(){const s=all.find(x=>x.id===actId);if(!s||!s.imageData)return toast("本单暂无原图",1);$("orF").src=s.imageData;$("orM").classList.remove("hidden");}
function openQi(){tQI="";sImg("qiP","");$("qiSt").textContent="选 .txt/.json 自动读取";$("qiT").value="";$("qiM").classList.remove("hidden");}
async function doQi(){try{const raw=strip($("qiT").value);if(!raw)return alert("请先选文件或粘贴");const ps=JSON.parse(raw),ls=Array.isArray(ps)?ps:[ps];let ip=0;for(let i=0;i<ls.length;i++){const it=ls[i];if(it.shift&&(it.pmSummary||it.pulpLog||it.labResults)&&!it.lines){const tg=all.find(x=>x.id===actId);if(!tg)throw new Error("请先选工艺单");const ck=chkMatch(tg,it.date,it.grade);if(!ck.ok&&!confirm(`${ck.msg}\n\n仍加入《${tg.title}》？`))continue;tg.productionRecords=[{...it,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)},...(tg.productionRecords||[])];tg.updatedAt=Date.now();await dbPut(tg);ip=1;}else{await dbPut({...it,id:"sop-"+Date.now()+"-"+i+"-"+Math.random().toString(36).slice(2,6),date:it.date||new Date().toISOString().slice(0,10),imageData:it.imageData||(i===0?tQI:""),updatedAt:Date.now()+i});}}all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));if(!ip)actId=all[0]?.id||null;cls("qiM");rSb();if(ip)swV("production",0);else rWs();autoP();toast("✅ 导入成功");}catch(e){alert("失败："+e.message);}}
function openEd(s){edId=s?s.id:null;$("edT").textContent=s?"编辑制浆":"新建工艺";flEd(s||{category:sCat!=="全部"?sCat:"白芯烟包",title:"",subtitle:"",date:new Date().toISOString().slice(0,10),specs:"",certTag:"",lines:[],ratios:[],notices:[],transitionAlerts:[],imageData:""});$("edM").classList.remove("hidden");}
function flEd(d){$("fCat").value=d.category||"";$("fTit").value=d.title||"";$("fSub").value=d.subtitle||"";$("fDt").value=d.date||"";$("fSp").value=d.specs||"";$("fCg").value=d.certTag||"";$("fLn").value=(d.lines||[]).map(l=>`${l.name||""}|${l.furnish||""}|${l.csf||""}|${l.note||""}|${l.highlight?1:0}`).join("\n");$("fRt").value=(d.ratios||[]).map(r=>`${r.layer||""}|${r.spec||""}|${r.formula||""}|${r.actual||""}`).join("\n");$("fNt").value=(d.notices||[]).join("\n");$("fTa").value=(d.transitionAlerts||[]).join("\n");if(d.imageData!==undefined){tPI=d.imageData||"";sImg("edP",tPI);}}
function edCur(){const s=all.find(x=>x.id===actId);if(s)openEd(s);}
async function svEd(){const title=$("fTit").value.trim();if(!title)return alert("填标题");const old=edId?all.find(x=>x.id===edId):null,lines=$("fLn").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",f="",c="",nt="",hl="0"]=x.split("|").map(p=>p.trim());return{name:n,furnish:f,csf:c,note:nt,highlight:hl==="1"};}),ratios=$("fRt").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[l="",sp="",fm="",ac=""]=x.split("|").map(p=>p.trim());return{layer:l,spec:sp,formula:fm,actual:ac};}),notices=$("fNt").value.split("\n").map(x=>x.trim()).filter(Boolean),transitionAlerts=$("fTa").value.split("\n").map(x=>x.trim()).filter(Boolean),rec={id:edId||("sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),category:$("fCat").value.trim()||"未分类",title,subtitle:$("fSub").value.trim(),date:$("fDt").value.trim()||new Date().toISOString().slice(0,10),specs:$("fSp").value.trim(),certTag:$("fCg").value.trim(),docNo:old?.docNo||"",lines,ratios,notices,transitionAlerts,highlightNoticeIndex:old?.highlightNoticeIndex,paperMachine:old?.paperMachine||{enabled:false},productionRecords:old?.productionRecords||[],analysis:old?.analysis||[],imageData:tPI,updatedAt:Date.now()};await dbPut(rec);all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));actId=rec.id;cls("edM");rSb();swV("analysis");autoP();toast("✅ 已保存并刷新预测");}
function openPm(){const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const pm=s.paperMachine||{};$("pmT").value=pm.title||(s.title+" · 抄纸标准");$("pmS").value=pm.speed||"";$("pmC").value=(pm.customerSpecs||[]).map(c=>`${c.customer}|${c.craft}|${c.indicators}|${c.keyPoint}`).join("\n");$("pmL").value=(pm.layerWeights||[]).map(l=>`${l.spec}|${l.top}|${l.mid}|${l.core}|${l.bot}|${l.spray}`).join("\n");$("pmW").value=(pm.wetEndChem||[]).map(w=>`${w.name}|${w.spec}|${w.note}`).join("\n");$("pmG").value=(pm.wireCoating||[]).map(w=>`${w.item}|${w.val}`).join("\n");$("pmP").value=(pm.precautions||[]).join("\n");$("pmM").classList.remove("hidden");}
async function svPm(){const s=all.find(x=>x.id===actId);if(!s)return;const customerSpecs=$("pmC").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[c="",cr="",ind="",k=""]=x.split("|").map(p=>p.trim());return{customer:c,craft:cr,indicators:ind,keyPoint:k};}),layerWeights=$("pmL").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[sp="",t="",m="",co="",b="",sr=""]=x.split("|").map(p=>p.trim());return{spec:sp,top:t,mid:m,core:co,bot:b,spray:sr};}),wetEndChem=$("pmW").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",sp="",nt=""]=x.split("|").map(p=>p.trim());return{name:n,spec:sp,note:nt};}),wireCoating=$("pmG").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[it="",v=""]=x.split("|").map(p=>p.trim());return{item:it,val:v};}),precautions=$("pmP").value.split("\n").map(x=>x.trim()).filter(Boolean);s.paperMachine={enabled:true,title:$("pmT").value.trim(),speed:$("pmS").value.trim(),customerSpecs,layerWeights,wetEndChem,wireCoating,precautions};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();toast("✅ 抄纸与化工标准已保存");}
async function clrPm(){const s=all.find(x=>x.id===actId);if(!s||!confirm("移除抄纸页？"))return;s.paperMachine={enabled:false};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();}
function openProd(i){edPIdx=typeof i==="number"?i:null;const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const r=edPIdx!==null?s.productionRecords[edPIdx]:null;$("prT").textContent=r?`编辑:${r.date} ${r.shift}`:"+ 新增生产班次";$("npD").value=r?r.date:new Date().toISOString().slice(0,10);$("npS").value=r?r.shift:"";$("npG").value=r?r.grade:"";$("npSp").value=r?.pmSummary?.speed||"";$("npBw").value=r?.pmSummary?.basisWt||"";$("npTh").value=r?.pmSummary?.thickness||"";$("npMo").value=r?.pmSummary?.moisture||"";$("npCo").value=r?.pmSummary?.coat||"";$("npCa").value=r?.pmSummary?.calender||"";$("npPs").value=r?.pmSummary?.press||"";$("npAd").value=r?.pmSummary?.additives||"";$("npDr").value=r?.pmSummary?.dryers||"";$("npFd").value=r?.labResults?`${r.labResults.foldCD||""}/${r.labResults.foldMD||""}`:"";$("npBd").value=r?.labResults?.bond||"";$("npSf").value=r?.labResults?`${r.labResults.stiffCD||""}/${r.labResults.stiffMD||""}`:"";$("npPk").value=r?.labResults?`正:${r.labResults.pickTop||""} 反:${r.labResults.pickBot||""}`:"";$("npNt").value=r?.labResults?.shiftInsight||r?.pmSummary?.note||"";pvPr();$("prM").classList.remove("hidden");}
async function svPr(){const s=all.find(x=>x.id===actId);if(!s)return;const d=$("npD").value.trim(),sh=$("npS").value.trim(),g=$("npG").value.trim();if(!d||!sh)return alert("填日期班组");const ck=chkMatch(s,d,g);if(!ck.ok&&!confirm(`${ck.msg}\n\n仍保存？`))return;const old=edPIdx!==null?s.productionRecords[edPIdx]:null,[fc="—",fm="—"]=$("npFd").value.split("/").map(x=>x.trim()),[sc="—",sm="—"]=$("npSf").value.split("/").map(x=>x.trim());const rec={id:old?.id||("rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),label:`${d.slice(5)} ${sh} (${g.slice(0,10)||"记录"})`,date:d,shift:sh,grade:g||s.specs,pmSummary:{speed:$("npSp").value.trim(),coat:$("npCo").value.trim(),calender:$("npCa").value.trim(),press:$("npPs").value.trim(),rod:old?.pmSummary?.rod||"—",plyConc:old?.pmSummary?.plyConc||"—",moisture:$("npMo").value.trim(),basisWt:$("npBw").value.trim(),thickness:$("npTh").value.trim(),dryers:$("npDr").value.trim(),additives:$("npAd").value.trim(),note:old?.pmSummary?.note||""},pmLayers:old?.pmLayers||[],pulpLog:old?.pulpLog||null,labResults:{pressure:old?.labResults?.pressure||"—",moisture:$("npMo").value.trim(),foldCD:fc,foldMD:fm,bond:$("npBd").value.trim(),stiffCD:sc,stiffMD:sm,pickTop:$("npPk").value.trim(),pickBot:old?.labResults?.pickBot||"—",color:old?.labResults?.color||"—",shiftInsight:$("npNt").value.trim()}};s.productionRecords=s.productionRecords||[];if(edPIdx!==null)s.productionRecords[edPIdx]=rec;else{s.productionRecords.unshift(rec);shIdx=0;}s.updatedAt=Date.now();await dbPut(s);cls("prM");rSb();swV("production",edPIdx!==null?edPIdx:0);autoP();toast("✅ 班次记录已保存");}
async function delProd(i){const s=all.find(x=>x.id===actId);if(!s)return;const r=s.productionRecords[i];if(!r||!confirm(`删除 ${r.date} ${r.shift}？`))return;s.productionRecords.splice(i,1);s.updatedAt=Date.now();await dbPut(s);shIdx=0;rSb();rWs();autoP();}
async function delCur(){const s=all.find(x=>x.id===actId);if(!s||!confirm(`删除《${s.title}》？`))return;await dbDel(s.id);all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));actId=all[0]?.id||null;rSb();rWs();autoP();}

function cls(id){$(id).classList.add("hidden");}
window.addEventListener("keydown",e=>{if(e.key==="Escape"){$("moreMenu").classList.add("hidden");["gaiM","dfM","coM","clM","plgM","qiM","edM","pmM","prM","trM","caM","orM"].forEach(cls);}});
function dlJ(o,fn){const b=new Blob([JSON.stringify(o,null,2)],{type:"application/json;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function expAll(){dlJ(await dbAll(),`造纸工艺全库_${new Date().toISOString().slice(0,10)}.json`);}
function expOne(){const s=all.find(x=>x.id===actId);if(s)dlJ(s,`${(s.title||"工艺").replace(/[\\/:*?"<>|]/g,"_")}_${s.date||""}.json`);}
function impBakFn(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async v=>{try{const p=JSON.parse(strip(v.target.result)),ls=Array.isArray(p)?p:[p];for(const it of ls)if(it&&it.title)await dbPut({...it,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),updatedAt:Date.now()});all=(await dbAll()).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));actId=all[0]?.id||null;rSb();rWs();autoP();toast(`✅ 导入 ${ls.length} 份单据`);}catch(err){alert("失败:"+err.message);}};r.readAsText(f,"UTF-8");e.target.value="";}
boot();