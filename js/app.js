// --- START OF FILE app.js ---
/* app.js - V17.43 台账核心（常量、IndexedDB 加固引擎、工艺单渲染、工具、编辑与导入导出） */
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

const DBN="PaperMillPulpSOP_DB", ST="sheets", BK="backups";
const FS=new RegExp("^\\x60{3}(?:json)?\\s*","i"), FE=new RegExp("\\x60{3}$","i");
let db=null, all=[], actId=null, sCat="全部", qF="all", cView="process", shIdx=0, edId=null, edPIdx=null, tPI="", tQI="", clT=null, gImgs=[], chatImgs=[], chatBusy=false, chatSheetId="", _cloudPendingConflict=null;

const strip=s=>String(s||"").trim().replace(FS,"").replace(FE,"").trim();
const esc=s=>s==null?"":String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const num=s=>{const m=s?String(s).match(/(\d+(?:\.\d+)?)/):null;return m?parseFloat(m[1]):null;};
function pad2(n){return String(n).padStart(2,"0");}
function nowStr(){const d=new Date();return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;}
function todayStr(){const d=new Date();return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;}

function normDate(v){
  const td=todayStr(),cy=+td.slice(0,4);
  const ok=(y,m,d)=>y>2000&&y<cy+2&&m>=1&&m<=12&&d>=1&&d<=31;
  const nums=(String(v==null?"":v).match(/\d+/g)||[]).map(Number);
  if(nums.length>=3&&nums[0]>1000){let y=nums[0];if(y!==cy)y=cy;if(ok(y,nums[1],nums[2]))return `${y}-${pad2(nums[1])}-${pad2(nums[2])}`;}
  if(nums.length>=2&&ok(cy,nums[0],nums[1]))return `${cy}-${pad2(nums[0])}-${pad2(nums[1])}`;
  if(nums.length===1){const n=String(nums[0]);if(n.length===8){const m=+n.slice(4,6),d=+n.slice(6,8);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}if(n.length===4){const m=+n.slice(0,2),d=+n.slice(2,4);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}}
  return td;
}
function normDateStrict(v){
  const td=todayStr(),cy=+td.slice(0,4);
  const ok=(y,m,d)=>y>2000&&y<cy+2&&m>=1&&m<=12&&d>=1&&d<=31;
  const nums=(String(v==null?"":v).match(/\d+/g)||[]).map(Number);
  if(nums.length>=3&&nums[0]>1000&&ok(nums[0],nums[1],nums[2]))return `${nums[0]}-${pad2(nums[1])}-${pad2(nums[2])}`;
  if(nums.length>=2&&ok(cy,nums[0],nums[1]))return `${cy}-${pad2(nums[0])}-${pad2(nums[1])}`;
  if(nums.length===1){const n=String(nums[0]);if(n.length===8){const m=+n.slice(4,6),d=+n.slice(6,8);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}if(n.length===4){const m=+n.slice(0,2),d=+n.slice(2,4);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}}
  return "";
}
function normShift(v){
  let s=String(v==null?"":v).trim().replace(/^[\-—–\s]+|[\-—–\s]+$/g,"");
  if(!s)return "班次待补";
  if(!/[\/／]/.test(s)){if(/^(白)/.test(s))return "白班";if(/^(早)/.test(s))return "早班";if(/^(中)/.test(s))return "中班";if(/^(夜|晚)/.test(s))return "夜班";}
  return s;
}
function shiftRank(v){const s=String(v||"");if(/夜|晚/.test(s))return 3;if(/中/.test(s))return 2;if(/早|白/.test(s))return 1;return 0;}
function dateKey(v){const m=String(v||"").match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?/);if(!m)return "";return `${m[1]}-${pad2(m[2])}-${pad2(m[3])} ${pad2(m[4]||0)}:${pad2(m[5]||0)}`;}
/* 归类只用工艺单缩写名（如 本色纸杯 / 白芯白卡 / 液包原纸），不用「造纸工艺标准数字化归档」这类泛称 */
function sopShortCategory(title,category){
  const cat=String(category||"").trim(), tit=String(title||"").trim();
  const generic=!cat||/数字化|归档|工艺标准|造纸工艺|标准工艺|工艺单$/.test(cat)||cat.length>8;
  if(!generic) return cat;
  const t=tit+" "+cat;
  const rules=[["本色纸杯","本色纸杯"],["咖啡杯","纸杯原纸"],["纸杯","纸杯原纸"],["白芯白卡","白芯白卡"],["手工烟","手工烟包"],["白芯","白芯烟包"],["康美","康美包"],["液包","液包原纸"],["液体包","液包原纸"],["利乐","利乐包"],["牛皮卡","牛皮卡纸"],["牛卡","牛皮卡纸"],["牛底","牛皮卡纸"],["灰底白板","灰底白板"],["重包","重包白卡"],["社会白卡","社会白卡"],["淋膜","淋膜原纸"],["烟包","白芯烟包"],["白卡","白卡"],["文化","文化用纸"]];
  for(const[k,v]of rules) if(t.includes(k)) return v;
  const short=tit.replace(/金太阳|制浆|抄纸|工艺|规程|标准|数字化|归档|与|及|的/g,"").replace(/[\s\-—_·:：()（）0-9.年月日]/g,"").trim();
  return short?short.slice(0,6):"未分类";
}
function sortSheetData(s){
  if(!s) return s;
  if(s.title) s.category=sopShortCategory(s.title,s.category);
  if(Array.isArray(s.productionRecords)) s.productionRecords.sort((a,b)=>String(b?.date||"").localeCompare(String(a?.date||""))||shiftRank(b?.shift)-shiftRank(a?.shift)||(b?.updatedAt||0)-(a?.updatedAt||0));
  if(Array.isArray(s.analysis)) s.analysis.sort((a,b)=>dateKey(b?.createdAt||b?.title).localeCompare(dateKey(a?.createdAt||a?.title))||(b?.updatedAt||0)-(a?.updatedAt||0));
  return s;
}
function sortSheets(arr){return (arr||[]).map(sortSheetData).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));}

function cleanTxt(v){
  let s=String(v==null?"":v).replace(/\r/g,"");
  s=s.replace(/\x60{3}[a-zA-Z]*/g,"").replace(/\x60/g,"").replace(/<\/?[^>]{1,40}>/g,"").replace(/\*\*|__|~~/g,"").replace(/[ \t]*#{1,6}[ \t]+/g,"");
  s=s.replace(/^[ \t]*[-–—•·*>+]+[ \t]*/gm,"").replace(/^[ \t]*\d{1,2}[.、)）][ \t]*(?!\d)/gm,"").replace(/^[ \t]*[（(]\d{1,2}[）)][ \t]*/gm,"");
  s=s.replace(/^[ \t]*[-–—_=]{3,}[ \t]*$/gm,"").replace(/[ \t]*[-–—_=]{3,}[ \t]*/g,"").replace(/[ \t]{2,}/g," ").replace(/\n{3,}/g,"\n\n").trim();
  return s;
}
function cleanList(arr){const a=Array.isArray(arr)?arr:[arr];return a.map(x=>cleanTxt(typeof x==="object"&&x?JSON.stringify(x):x)).filter(Boolean);}

const FLD_KEYS={
  speed:["网速","车速","抄速"],coat:["涂布","涂布量"],calender:["压光"],press:["压榨","线压"],
  moisture:["水分","含水"],basisWt:["定量","克重","基重"],thickness:["厚度"],dryers:["烘缸","干燥","汽压"],
  additives:["助剂","化学品","加药"],rod:["施胶棒","刮棒","棒号"],plyConc:["浓度","浆浓"],
  foldCD:["耐折cd","横向耐折","耐折(横)"],foldMD:["耐折md","纵向耐折","耐折(纵)"],
  bond:["结合力","层间结合","结合"],stiffCD:["挺度cd","横向挺度"],stiffMD:["挺度md","纵向挺度"],
  pickTop:["表强正","正面表强","表强(正)"],pickBot:["表强反","反面表强","表强(反)"],color:["色相","颜色"]
};
function fldOf(item){const k=String(item||"").toLowerCase().replace(/\s/g,"");for(const[f,ws]of Object.entries(FLD_KEYS))if(ws.some(w=>k.includes(w.toLowerCase())))return f;return "";}
function applyAiCraft(s,rows){
  if(!s)return 0;
  const cl=(Array.isArray(rows)?rows:[]).map(r=>({item:cleanTxt(r&&(r.item||r.name)),value:cleanTxt(r&&(r.value||r.val)),note:cleanTxt(r&&(r.note||r.desc))})).filter(r=>r.item||r.value);
  if(!cl.length)return 0;
  const map=new Map((s.aiCraft||[]).filter(r=>r&&r.item).map(r=>[r.item,r]));
  cl.forEach(r=>{if(r.item)map.set(r.item,{...r,updatedAt:Date.now()});});
  s.aiCraft=[...map.values()];
  const rec=(s.productionRecords||[])[0];
  if(rec){
    rec.pmSummary=rec.pmSummary||{}; rec.labResults=rec.labResults||{};
    cl.forEach(r=>{const f=fldOf(r.item);if(!f||!r.value)return;
      if(["foldCD","foldMD","bond","stiffCD","stiffMD","pickTop","pickBot","color"].includes(f))rec.labResults[f]=r.value;
      else if(f==="moisture"){rec.pmSummary.moisture=r.value;rec.labResults.moisture=r.value;}
      else rec.pmSummary[f]=r.value;});
  }
  return cl.length;
}
function extraSectionsHtml(sections,cls){
  const secs=(Array.isArray(sections)?sections:[]).map(x=>({title:cleanTxt(x&&x.title),headers:(Array.isArray(x&&x.headers)?x.headers:[]).map(cleanTxt).filter(Boolean),rows:(Array.isArray(x&&x.rows)?x.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(cleanTxt)).filter(r=>r.some(Boolean)),lines:cleanList(x&&x.lines)})).filter(x=>x.title||x.rows.length||x.lines.length);
  return secs.map(x=>{
    const head=x.headers.length?`<thead><tr>${x.headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>`:"";
    const body=x.rows.length?`<div class="tw"><table class="${cls||""}">${head}<tbody>${x.rows.map(r=>`<tr>${r.map((c,i)=>`<td${i===0?' class="cc"':""}>${i===0?`<strong>${esc(c||"—")}</strong>`:esc(c||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:"";
    const lines=x.lines.length?`<div class="nb"><ol>${x.lines.map(l=>`<li>${esc(l)}</li>`).join("")}</ol></div>`:"";
    return `${x.title?`<div class="st ${cls||""}"><span>${esc(x.title)}</span></div>`:""}${body}${lines}`;
  }).join("");
}
function physicalSpecsHtml(pm){
  const ph=pm&&pm.physicalSpecs; if(!ph) return "";
  const headers=(Array.isArray(ph.headers)?ph.headers:[]).map(cleanTxt);
  const rows=(Array.isArray(ph.rows)?ph.rows:[]).map(r=>(Array.isArray(r)?r:[r]).map(cleanTxt)).filter(r=>r.some(Boolean));
  const notes=cleanList(ph.notes);
  if(!rows.length&&!notes.length) return "";
  const head=headers.length?`<thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>`:"";
  return `<div class="st pmt"><span>${esc(cleanTxt(ph.title)||"一、物理指标")}</span></div>${rows.length?`<div class="tw"><table class="pmt">${head}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${i===0?' class="cc"':""}>${i===0?`<strong>${esc(c||"—")}</strong>`:esc(c||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}${notes.length?`<div class="nb pmb"><ol>${notes.map(n=>`<li>${esc(n)}</li>`).join("")}</ol></div>`:""}`;
}
function aiCraftHtml(s){
  const cleanVal=v=>String(v==null?"":v).replace(/\r/g,"").replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,"\n\n").trim();
  const rows=((s&&s.aiCraft)||[]).map(r=>({item:cleanVal(r&&r.item),value:cleanVal(r&&r.value),note:cleanVal(r&&r.note)})).filter(r=>(r.item||r.value)&&!(r.value==="—"&&(!r.note||r.note==="—")));
  if(!rows.length)return "";
  const shorts=[], mids=[], longs=[];
  rows.forEach(r=>{
    const hasNt=!!r.note&&r.note!=="—"&&r.note!=="-", hasNl=r.value.indexOf("\n")>=0||r.note.indexOf("\n")>=0, isAna=/分析|趋势|总结|结论|说明|原因|建议|异常|对策/.test(r.item);
    if(!hasNl&&!isAna&&!hasNt&&r.item.length<=10&&r.value.length<=18) shorts.push(r);
    else if(!hasNl&&!isAna&&r.value.length<=38&&r.note.length<=38) mids.push(r);
    else longs.push(r);
  });
  const wrapTd="white-space:normal;word-break:break-word;overflow-wrap:anywhere;vertical-align:middle;line-height:1.5";
  let tbl="";
  if(shorts.length&&!mids.length){
    const trs=[];
    for(let i=0;i<shorts.length;i+=2){
      const a=shorts[i], b=shorts[i+1];
      trs.push(b?`<tr><td class="cc" style="background:#f8fafc"><strong>${esc(a.item||"—")}</strong></td><td style="${wrapTd};font-weight:600">${esc(a.value||"—")}</td><td class="cc" style="background:#f8fafc"><strong>${esc(b.item||"—")}</strong></td><td style="${wrapTd};font-weight:600">${esc(b.value||"—")}</td></tr>`:`<tr><td class="cc" style="background:#f8fafc"><strong>${esc(a.item||"—")}</strong></td><td colspan="3" style="${wrapTd};font-weight:600">${esc(a.value||"—")}</td></tr>`);
    }
    tbl=`<div class="tw"><table class="prt" style="width:100%;table-layout:fixed"><colgroup><col style="width:18%"><col style="width:32%"><col style="width:18%"><col style="width:32%"></colgroup><thead><tr><th>项目</th><th>识别值</th><th>项目</th><th>识别值</th></tr></thead><tbody>${trs.join("")}</tbody></table></div>`;
  }else if(shorts.length||mids.length){
    const allTbl=[...shorts,...mids];
    tbl=`<div class="tw"><table class="prt" style="width:100%;table-layout:fixed"><colgroup><col style="width:18%"><col style="width:34%"><col style="width:48%"></colgroup><thead><tr><th>项目</th><th>识别值</th><th>说明与依据</th></tr></thead><tbody>${allTbl.map(r=>`<tr><td class="cc" style="${wrapTd};background:#f8fafc"><strong>${esc(r.item||"—")}</strong></td><td style="${wrapTd};font-weight:600">${esc(r.value||"—")}</td><td style="${wrapTd};color:var(--mu)">${esc(r.note||"—")}</td></tr>`).join("")}</tbody></table></div>`;
  }
  const cards=longs.map(r=>`<div class="ac field" style="margin-top:7px"><h4>📌 ${esc(r.item||"专项说明")}</h4><div style="white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;line-height:1.68">${esc(r.value||"—")}</div>${(r.note&&r.note!=="—")?`<div style="margin-top:5px;font-size:12px;color:var(--mu)">依据：${esc(r.note)}</div>`:""}</div>`).join("");
  return `<div class="st prt"><span>🤖 AI 识别工艺与生产要素（逐项入栏）</span></div>${tbl}${cards}`;
}
function prodAnalysisCards(s){
  return ((s&&s.productionRecords)||[]).map(r=>{
    const ins=cleanTxt(r&&r.labResults&&r.labResults.shiftInsight); if(!ins)return null;
    const items=ins.split(/\n|[；;]/).map(x=>cleanTxt(x)).filter(x=>x.length>1);
    return {type:"prod-cmp",title:`🏭 ${cleanTxt(r.date)} ${cleanTxt(r.shift)} 班次分析结论`,createdAt:cleanTxt(r.date),items:items.length?items:[ins]};
  }).filter(Boolean);
}
function toast(msg,err){const b=$("toastBox");b.textContent=msg;b.className="toast"+(err?" err":"");clearTimeout(b._t);b._t=setTimeout(()=>b.classList.add("hidden"),2800);}
function setFs(p){const c=Math.max(11,Math.min(22,p));document.documentElement.style.setProperty("--fs",c+"px");$("fsV").textContent=c+"px";localStorage.setItem("sop_font_size",c);}
function chFs(d){setFs(parseInt(localStorage.getItem("sop_font_size")||"13",10)+d);toast("字体 "+$("fsV").textContent);}
function togMore(e){e.stopPropagation();$("moreMenu").classList.toggle("hidden");}
window.addEventListener("click",()=>$("moreMenu").classList.add("hidden"));

function bindDrop(elId,onFiles){
  const el=$(elId); if(!el||el._bd)return; el._bd=1;
  ["dragenter","dragover"].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();el.classList.add("drag-on");}));
  ["dragleave","drop"].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();el.classList.remove("drag-on");}));
  el.addEventListener("drop",e=>{if(e.dataTransfer?.files?.length)onFiles(e.dataTransfer.files);});
}
function readImgsProg(files,targetArr,progId,barId,txtId,onDone){
  const imgs=[...files].filter(f=>f.type.startsWith("image/")); if(!imgs.length)return toast("请拖入或选择图片文件",1);
  const pw=$(progId),pb=$(barId),pt=$(txtId);
  if(pw){pw.classList.remove("hidden");pb.style.width="10%";pt.textContent=`准备加载 ${imgs.length} 张图片...`;}
  let done=0, totalKb=Math.round(imgs.reduce((a,f)=>a+f.size,0)/1024);
  imgs.forEach(f=>{
    const r=new FileReader();
    r.onprogress=ev=>{if(ev.lengthComputable&&pb&&imgs.length===1){const p=Math.round(ev.loaded/ev.total*100);pb.style.width=p+"%";pt.textContent=`读取图片 ${p}%...`;}};
    r.onload=v=>{targetArr.push(v.target.result);done++;const pct=Math.round(done/imgs.length*100);if(pb){pb.style.width=pct+"%";pt.textContent=done===imgs.length?`✅ 已就绪 ${targetArr.length} 张 (${totalKb} KB)`:`加载中 ${done}/${imgs.length}...`;}if(done===imgs.length&&onDone)onDone();};
    r.readAsDataURL(f);
  });
}

function chkMatch(s,rd,rg){
  if(!s) return {ok:1,msg:"暂无基准"};
  const is=[], sd=(s.date||"").trim(), d=(rd||"").trim();
  if(sd&&d&&/^\d{4}-\d{2}-\d{2}$/.test(sd)&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<sd) is.push(`生产日期(${d})早于工艺生效日(${sd})`);
  const gw=(rg||"").toLowerCase().match(/(\d{3}(?:\.\d+)?)\s*g/g)||[];
  if(gw.length&&s.specs){const sn=(s.specs.match(/\d{3}/g)||[]).map(Number);if(sn.length&&!gw.some(x=>sn.some(n=>Math.abs(n-parseFloat(x))<=2))) is.push(`定量(${gw.join("/")})不在工艺(${s.specs})内`);}
  return is.length?{ok:0,msg:"⚠ 匹配提醒："+is.join("；")}:{ok:1,msg:`✓ 日期与纸种匹配（生效:${sd||"不限"}｜定量:${s.specs||"通用"}）`};
}
function pvPr(){const s=all.find(x=>x.id===actId),b=$("prChk");if(!s)return;const d=$("npD").value.trim(),g=$("npG").value.trim();if(!d&&!g){b.classList.add("hidden");return;}const r=chkMatch(s,d,g);b.textContent=r.msg;b.className="mb "+(r.ok?"ok":"w");}

/* ==================== IndexedDB 本地库「用前确保就绪」 ==================== */
let _dbOpening=null, _dbLastErr=null;
function dbErr(msg,ko){const e=new Error(msg);e.ko=ko||"db";e.zh=1;return e;}
function isDbErr(e){return !!(e&&(e.zh||/^db/.test(String(e.ko||""))));}
function dbWhy(e){
  const n=String((e&&e.name)||"");
  if(n==="QuotaExceededError") return "本地存储空间已满";
  if(n==="NotFoundError") return "本地库里缺少对应的数据表";
  if(n==="InvalidStateError") return "本地库连接已失效";
  if(n==="DataCloneError") return "要写入的数据无法被本地库保存";
  if(n==="VersionError") return "本地库版本比当前程序新";
  if(n==="SecurityError") return "浏览器拒绝了本站的本地存储权限";
  if(n==="AbortError") return "本地库操作被中断";
  if(n==="UnknownError") return "浏览器底层拒绝了数据库操作（常见于无痕模式或存储被限制）";
  return "原因未明";
}
function openDbOnce(ver){
  return new Promise((res,rej)=>{
    let q;
    try{
      if(!window.indexedDB) return rej(dbErr("当前环境不允许使用本地数据库（IndexedDB 不可用）","db_off"));
      q=ver?indexedDB.open(DBN,ver):indexedDB.open(DBN);
    }catch(e){ return rej(dbErr("打不开本地数据库："+dbWhy(e),"db_open")); }
    let done=false;
    const fin=(ok,val)=>{ if(done) return; done=true; clearTimeout(tm); ok?res(val):rej(val); };
    const tm=setTimeout(()=>fin(false,dbErr("打开本地数据库超时，请关闭本站其它标签页后重试","db_timeout")),8000);
    q.onupgradeneeded=e=>{try{const d=e.target.result;if(!d.objectStoreNames.contains(ST))d.createObjectStore(ST,{keyPath:"id"});if(!d.objectStoreNames.contains(BK))d.createObjectStore(BK,{keyPath:"id"});}catch(err){}};
    q.onblocked=()=>fin(false,dbErr("本地数据库被其它标签页占用，请关闭其它标签页后重试","db_blocked"));
    q.onsuccess=e=>{const d=e.target.result;d.onversionchange=()=>{try{d.close();}catch(_){}if(db===d)db=null;};d.onclose=()=>{if(db===d)db=null;};fin(true,d);};
    q.onerror=e=>{const err=e&&e.target&&e.target.error;if(err&&err.name==="VersionError")return fin(false,dbErr("本地库版本冲突","db_version"));fin(false,dbErr("打开本地数据库失败："+dbWhy(err),"db_open"));};
  });
}
async function initDB(){
  let d=null;
  try{ d=await openDbOnce(2); }catch(e){ if(e&&e.ko==="db_version") d=await openDbOnce(null); else throw e; }
  if(!d.objectStoreNames.contains(ST)||!d.objectStoreNames.contains(BK)){
    try{d.close();}catch(_){}
    throw dbErr("本地库结构不完整，请清除本站数据后重开","db_schema");
  }
  db=d; _dbLastErr=null; return d;
}
function ensureDB(){
  if(db) return Promise.resolve(db);
  if(_dbOpening) return _dbOpening;
  _dbOpening=initDB().then(d=>{_dbOpening=null;hideDbWarn();return d;}).catch(e=>{_dbOpening=null;_dbLastErr=e;throw e;});
  return _dbOpening;
}
async function withDB(fn){
  const d=await ensureDB();
  try{ return await fn(d); }
  catch(e){
    const n=String((e&&e.name)||"");
    if(n==="InvalidStateError"||n==="TransactionInactiveError"){
      db=null; const d2=await ensureDB();
      try{ return await fn(d2); }catch(e2){ throw dbErr("本地库读写失败："+dbWhy(e2),"db_io"); }
    }
    if(isDbErr(e)) throw e;
    throw dbErr("本地库读写失败："+dbWhy(e),"db_io");
  }
}
function showDbWarn(e){
  const msg=(e&&e.message)||"本地数据库没准备好";
  let bar=document.getElementById("dbWarnBar");
  if(!bar){
    bar=document.createElement("div"); bar.id="dbWarnBar";
    bar.style.cssText="position:sticky;top:0;z-index:1300;background:#fef3c7;border-bottom:1px solid #f59e0b;color:#7c2d12;font-size:12.5px;line-height:1.7;padding:8px 12px;display:flex;gap:10px;align-items:flex-start";
    if(document.body.firstChild) document.body.insertBefore(bar,document.body.firstChild); else document.body.appendChild(bar);
  }
  bar.innerHTML=`<div style="flex:1">⚠️ <strong>本地数据库没准备好</strong>：${esc(msg)}</div><button type="button" id="dbWarnOk" style="background:#fff;border:1px solid #f59e0b;border-radius:4px;padding:2px 8px;cursor:pointer;color:#7c2d12">知道了</button>`;
  const ok=document.getElementById("dbWarnOk"); if(ok) ok.onclick=()=>hideDbWarn();
}
function hideDbWarn(){const b=document.getElementById("dbWarnBar");if(b) b.remove();}
function syncErrText(what,e){const m=(e&&e.message)||"未知原因";if(isDbErr(e))return `本地数据库没准备好，${what}没能进行。\n原因：${m}`;return `${what}失败：${m}`;}
function syncErrCls(e){return isDbErr(e)?"☁️ 本地库未就绪":"☁️ 失败";}

window.addEventListener("unhandledrejection",function(ev){
  const e=ev&&ev.reason; if(!isDbErr(e)) return;
  showDbWarn(e); try{ toast("本地数据库没准备好："+e.message,1); }catch(_){}
  if(ev.preventDefault) ev.preventDefault();
});

const dbAll=()=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(ST,"readonly").objectStore(ST).getAll();}catch(e){return rej(e);} r.onsuccess=()=>res(r.result||[]);r.onerror=e=>rej(e.target.error);}));
const dbPut=rec=>{sortSheetData(rec);return withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(ST,"readwrite").objectStore(ST).put(rec);}catch(e){return rej(e);} r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);}));};
const dbDel=id=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(ST,"readwrite").objectStore(ST).delete(id);}catch(e){return rej(e);} r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);}));
const dbClearAll=()=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(ST,"readwrite").objectStore(ST).clear();}catch(e){return rej(e);} r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);}));
const bkAll=()=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(BK,"readonly").objectStore(BK).getAll();}catch(e){return rej(e);} r.onsuccess=()=>res((r.result||[]).sort((a,b)=>(b.ts||0)-(a.ts||0)));r.onerror=e=>rej(e.target.error);}));
const bkPut=rec=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(BK,"readwrite").objectStore(BK).put(rec);}catch(e){return rej(e);} r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);}));
const bkDel=id=>withDB(d=>new Promise((res,rej)=>{let r;try{r=d.transaction(BK,"readwrite").objectStore(BK).delete(id);}catch(e){return rej(e);} r.onsuccess=()=>res();r.onerror=e=>rej(e.target.error);}));

async function clrDb(){if(!confirm("确定清空当前浏览器的全部本地工艺单数据吗？（同步备份历史会保留）"))return;await saveSyncBackup("manual","清空前备份");await dbClearAll();all=[];actId=null;rSb();rWs();toast("本地库已清空");}

async function boot(){
  setFs(parseInt(localStorage.getItem("sop_font_size")||"13",10));
  try{ await ensureDB(); }catch(e){ showDbWarn(e); }
  try{ all=sortSheets(await dbAll()); }
  catch(e){ all=[]; if(!document.getElementById("dbWarnBar")) showDbWarn(e); }
  actId=all[0]?.id||null;
  try{history.replaceState(navState(),"");}catch(e){}
  if(window.innerWidth<=900) togSb(0);
  rSb(); rWs(); runAllPlgs();
  bindDrop("gDropZone",fs=>readImgsProg(fs,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs));
  bindDrop("qiFileDrop",fs=>loadTxtFile(fs[0],"qiT","qiSt"));
  bindDrop("qiImgDrop",fs=>{const arr=[];readImgsProg(fs,arr,"qiUpProg","qiUpBar","qiUpTxt",()=>{tQI=arr[0]||"";sImg("qiP",tQI);});});
  bindDrop("edImgDrop",fs=>{const arr=[];readImgsProg(fs,arr,null,null,null,()=>{tPI=arr[0]||"";sImg("edP",tPI);toast("✅ 已载入原图");});});
  bindDrop("plgDropZone",fs=>loadTxtFile(fs[0],"plgTxt",null,addPlgTxt));
  if(hasSb()&&getSb().auto) await sbPull(1);
  if(hasCl()&&getCl().auto) await pullCl(1);
  updClBtn();
}
function loadTxtFile(f,txtId,stId,cb){if(!f)return;if(stId)$(stId).textContent=`已读取：${f.name} (${(f.size/1024).toFixed(1)} KB)`;const r=new FileReader();r.onload=v=>{$(txtId).value=v.target.result;if(cb)cb();};r.readAsText(f,"UTF-8");}

function togSb(f){const s=$("sb"),b=$("bTogSb"),mk=$("sbMask"),c=(f===0||f===false)?true:((f===1||f===true)?false:!s.classList.contains("col"));s.classList.toggle("col",c);b.textContent=c?"☰ 目录":"✕ 收起";mk.classList.toggle("on",!c&&window.innerWidth<=900);}
let _navRestoring=false;
function navState(){return {sopNav:1,view:cView,actId:actId||"",shIdx:shIdx||0};}
function navPush(){
  if(_navRestoring) return;
  try{
    const cur=history.state, nxt=navState();
    if(cur&&cur.sopNav&&cur.view===nxt.view&&cur.actId===nxt.actId&&!cur.modal) return;
    history.pushState(nxt,"");
  }catch(e){}
}
function swV(v,si){
  if(v===cView&&typeof si!=="number"){ /* 重复点当前页签 = 回顶部 */
    if(v==="chat"){const b=$("chatMsgsBox");if(b)b.scrollTop=b.scrollHeight;}
    else{$("ws").scrollTop=0;window.scrollTo(0,0);}
    return;
  }
  cView=v;if(typeof si==="number")shIdx=si;rWs();if(v!=="chat"){$("ws").scrollTop=0;window.scrollTo(0,0);}navPush();
}
/* 点开一份工艺单：始终回到标准工艺单首页 */
function openSheet(id){
  actId=id; shIdx=0; cView="process";
  if(window.innerWidth<=900)togSb(0);
  rSb(); rWs(); $("ws").scrollTop=0; window.scrollTo(0,0); navPush();
}
/* 手机返回键：先关弹窗/目录，再回上一页（工艺单/生产/分析/AI顾问之间），不再直接退出 */
window.addEventListener("popstate",e=>{
  const openModals=[...document.querySelectorAll(".mbk:not(.hidden)")];
  if(openModals.length){
    openModals[openModals.length-1].classList.add("hidden");
    try{history.pushState(navState(),"");}catch(_){}
    return;
  }
  const sb=$("sb");
  if(sb&&window.innerWidth<=900&&!sb.classList.contains("col")){
    togSb(0); try{history.pushState(navState(),"");}catch(_){}
    return;
  }
  const st=e.state;
  _navRestoring=true;
  try{
    if(st&&st.sopNav){
      if(st.actId&&all.some(x=>x.id===st.actId)) actId=st.actId;
      shIdx=st.shIdx||0;
      cView=["process","production","analysis","chat"].includes(st.view)?st.view:"process";
    }else{
      cView="process"; shIdx=0;
    }
    rSb(); rWs(); if(cView!=="chat"){$("ws").scrollTop=0;window.scrollTo(0,0);}
  }finally{_navRestoring=false;}
});
/* 弹窗打开时记一层历史，返回键先关弹窗 */
(function watchModalsForBack(){
  let lastOpen="";
  const check=()=>{
    const open=[...document.querySelectorAll(".mbk:not(.hidden)")].map(x=>x.id).join(",");
    if(open&&open!==lastOpen&&!_navRestoring){
      try{const st=navState();st.modal=open.split(",").pop();history.pushState(st,"");}catch(e){}
    }
    lastOpen=open;
  };
  const start=()=>{try{new MutationObserver(()=>setTimeout(check,30)).observe(document.body,{attributes:true,attributeFilter:["class"],childList:true,subtree:true});}catch(e){}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
function chkSums(rs){const er=[];(rs||[]).forEach(r=>{const m=(r.formula||"").match(/(\d+(?:\.\d+)?)\s*%/g);if(m&&m.length){const sum=m.reduce((a,x)=>a+parseFloat(x),0);if(Math.abs(sum-100)>.01)er.push(`${r.layer}=${sum}%`);}});return er.length?{ok:0,msg:"⚠ 配比异常:"+er.join(",")}:{ok:1,msg:"✓ 各层配比均为100%"};}

function deepAudit(s){
  if(!s) return {pulp:[],chem:[],predict:[]};
  sortSheetData(s);
  const blob=JSON.stringify({...s,imageData:""}), recs=s.productionRecords||[], latest=recs[0]||null, prev=recs[1]||null;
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
  const pBond=num(prev?.labResults?.bond), pFold=num(prev?.labResults?.foldCD);
  if(latest&&prev){
    if(lBond&&pBond&&lBond-pBond<=-20) predict.push(`🟠 <strong>【最新班次趋势下降】结合力较上一班跌 ${pBond-lBond} J/m²</strong>（${pBond}→${lBond}），立即核对喷雾淀粉与损纸功率。`);
    if(lFold&&pFold&&lFold-pFold<=-25) predict.push(`🔴 <strong>【最新班次耐折滑坡】耐折CD较上一班跌 ${pFold-lFold} 次</strong>（${pFold}→${lFold}），严查长纤配比与是否误切颜店化阔。`);
  }
  if(blob.includes("鲜浆")||blob.includes("滑石粉")||blob.includes("掉粉")||(lPick&&lPick<1.8)) predict.push(`🔴 <strong>预测【表面掉粉/掉毛】：</strong>${lPick&&lPick<1.8?`最新实测表强(${lPick})偏低，`:""}稳鲜浆CSF上限、提表胶(≥6%)、降前烘防粘缸、查复卷圆刀。`);
  if((blob.includes("涂布")&&blob.includes("损纸"))||(latest?.pulpLog?.refining?.some(r=>r.line.includes("损纸")&&num(r.power)<260))) predict.push(`🟠 <strong>预测【印刷起泡/表强波动】：</strong>损纸磨浆功率偏低时应提至300-380kW、前烘压低防起泡。`);
  if(blob.includes("270g")||blob.includes("分层")||(lBond&&lBond<155)) predict.push(`🔴 <strong>预测【底芯分层/结合低】：</strong>${lBond?`最新结合(${lBond})偏低，`:""}加大喷淋查边部喷嘴、降复合前真空留8-12%湿润度。`);
  if(lBond&&lBond>195) predict.push(`🟡 <strong>【结合虚高浪费】：</strong>最新实测结合 ${lBond} J/m²${lThick?`（厚${lThick}）`:""}，可回调干强、放高游离度降本并改善脱水。`);
  if(lFold&&lFold<85) predict.push(`🔴 <strong>【耐折偏低(${lFold})】：</strong>核查底浆 40:60、避颜店阔叶、防水分过干(<6%)。`);
  if(lMoist&&lMoist>7.8) predict.push(`🟠 <strong>【压光压黑/翘曲预警】：</strong>最新水分(${lMoist}%)逼近或超上限，控后烘、降干强助脱水或降压光线压。`);
  if(blob.includes("本色")||blob.includes("335")||blob.includes("325")||blob.includes("400g")) predict.push(`🟠 <strong>【高定量压花预警】：</strong>游离度跑上限(480-520 CSF)并降上网浓度防压榨压花。`);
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
  el.innerHTML=ls.map(s=>{const cnt=(s.productionRecords||[]).length,hp=(s.lines||[]).length>0,hm=s.paperMachine&&s.paperMachine.enabled,tb=hp&&hm?"全":(hm?"抄纸":"制浆");return `<div class="sit ${s.id===actId?'on':''}" onclick="openSheet('${esc(s.id)}')"><div class="sit-t"><span>${esc(s.title)}</span><span class="sit-c">${esc(s.category||"未分类")}</span></div><div class="sit-m"><span>${esc(s.date||"")}·${tb}${s.imageData?" 📷":""}</span><span>${cnt?`<span style="color:var(--pr);font-weight:700">●${cnt}班</span>`:""}</span></div></div>`;}).join("");
}

async function delAnaCard(idx){
  const s=all.find(x=>x.id===actId); if(!s||!Array.isArray(s.analysis)) return;
  if(!confirm("确定删除这条分析卡片吗？\n（只删这张卡片，不影响实际生产台账的班次记录）")) return;
  s.analysis.splice(idx,1); s.updatedAt=Date.now();
  await dbPut(s); rWs(); autoP(); toast("已删除该条分析");
}

function rWs(){
  const s=all.find(x=>x.id===actId), ws=$("ws");
  ws.className="ws"+(cView==="chat"?" ws-chat":"");
  $("t1").className="vtb"+(cView==="process"?" on":"");
  $("t2").className="vtb"+(cView==="production"?" on-pr":"");
  $("t3").className="vtb"+(cView==="analysis"?" on-pm":"");
  $("t4").className="vtb"+(cView==="chat"?" on-ai":"");
  $("bOrig").disabled=!(s&&s.imageData); $("bOrig").style.opacity=(s&&s.imageData)?"1":".45";
  $("stTxt").textContent=s?s.title:"纯框架模式";

  if(cView==="chat"){ renderChatView(); return; }
  if(!s){
    ws.innerHTML=`<div class="page" style="min-height:auto;text-align:center;padding:38px 18px"><h2 style="color:var(--p);margin-bottom:8px">造纸工艺云台账 V${window.APP_VERSION||"17.43"}</h2><p style="color:#64748b;margin-bottom:14px">支持拖入/导入数据包、☁️ 云端同步(Supabase/Gist)、🔑 独立 AI 配置中心、📚 知识库、🧠 双记忆本、📖 经典精读。</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ai" onclick="openGai()">🤖 AI识图</button><button class="btn p" onclick="openAiCfg('chan')">🔑 AI配置中心</button><button class="btn a" onclick="openQi()">📥 导入数据包</button><button class="btn p" onclick="openCl()">☁️ 云同步拉取</button><button class="btn pu" onclick="openMem()">🧠 打开记忆本</button><button class="btn te" onclick="location.href='reader.html'">📖 经典精读</button></div></div>`;
    return;
  }

  sortSheetData(s);
  const recs=s.productionRecords||[], da=deepAudit(s);

  if(cView==="process"){
    const hp=(s.lines&&s.lines.length)||(s.ratios&&s.ratios.length), pm=s.paperMachine||{enabled:false};
    let p1="";
    if(hp||!pm.enabled){
      const sr=chkSums(s.ratios);
      const lH=(s.lines||[]).map(l=>`<tr><td class="cc"><strong>${esc(l.name)}</strong></td><td>${l.highlight?`<span class="hlc">${esc(l.furnish)}</span>`:esc(l.furnish)}</td><td class="mn">${esc(l.csf)}</td><td>${l.highlight?`<span class="tc">${esc(l.note||"重点")}</span>`:esc(l.note||"—")}</td></tr>`).join("");
      const rH=(s.ratios||[]).map(r=>`<tr><td class="cc"><strong>${esc(r.layer)}</strong></td><td class="cc"><span class="rt">${esc(r.spec||"通用")}</span></td><td>${esc(r.formula)}</td><td style="font-size:calc(var(--fs)*.9);color:var(--mu)">${esc(r.actual||"—")}</td></tr>`).join("");
      const nH=(s.notices||[]).map((n,i)=>`<li>${i===s.highlightNoticeIndex?`<span class="hlc">${esc(n)}</span>`:esc(n)}</li>`).join("");
      const tH=(s.transitionAlerts||[]).length?`<div class="nb trb"><h3>转产清线与禁忌红线</h3><ul>${s.transitionAlerts.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:"";
      p1=`<div class="page"><header class="dh"><div><h1>${esc(s.title)}</h1><div class="dhs">${esc(s.subtitle||"")}</div>${s.certTag?`<div class="ctag">🏷 ${esc(s.certTag)}</div>`:""}</div><div class="dhm"><div>日期：<strong>${esc(s.date||"—")}</strong></div><div>定量：<strong>${esc(s.specs||"—")}</strong></div>${s.docNo?`<div>编号：<strong>${esc(s.docNo)}</strong></div>`:""}</div></header>${(s.lines||[]).length?`<div class="st"><span>一、原料及磨浆标准</span><span style="font-size:11px;color:#64748b">归类：${esc(s.category||"")}</span></div><div class="tw"><table><thead><tr><th>浆线</th><th>原料组成</th><th>游离度</th><th>备注</th></tr></thead><tbody>${lH}</tbody></table></div>`:""}${(s.ratios||[]).length?`<div class="st"><span>二、标准配比</span><span class="${sr.ok?'bok':'bwn'}">${esc(sr.msg)}</span></div><div class="tw"><table><thead><tr><th>浆层</th><th>规格</th><th>配比公式</th><th>折算/备注</th></tr></thead><tbody>${rH}</tbody></table></div>`:""}${extraSectionsHtml(s.extraSections)}${(s.notices||[]).length?`<div class="nb"><h3>三、制浆注意事项</h3><ol>${nH}</ol></div>`:""}${tH}</div>`;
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
      p2=`<div class="page"><header class="dh pmh"><div><h1>${esc(pm.title||s.title+" · 抄纸标准")}</h1><div class="dhs">${esc(pm.speed?"网速："+pm.speed+" ｜ ":"")}抄纸工艺标准</div>${(!hp&&s.certTag)?`<div class="ctag">🏷 ${esc(s.certTag)}</div>`:""}</div><div class="dhm"><div>日期：<strong>${esc(s.date||"—")}</strong></div><div>定量：<strong>${esc(s.specs||"—")}</strong></div></div></header>${physicalSpecsHtml(pm)}${cR?`<div class="st pmt"><span>物理与客户指标矩阵</span></div><div class="tw"><table class="pmt"><thead><tr><th>客户/规格</th><th>工艺</th><th>核心指标</th><th>质量红线</th></tr></thead><tbody>${cR}</tbody></table></div>`:""}${lR?`<div class="st pmt"><span>各层定量与喷淋</span></div><div class="tw"><table class="pmt"><thead><tr><th>规格</th><th>面</th><th>衬</th><th>芯</th><th>底</th><th>喷淋要求</th></tr></thead><tbody>${lR}</tbody></table></div>`:""}${wR?`<div class="st pmt"><span>湿部化学品标准</span></div><div class="tw"><table class="pmt"><thead><tr><th>助剂</th><th>用量与流量</th><th>控制要点</th></tr></thead><tbody>${wR}</tbody></table></div>`:""}${gR?`<div class="st pmt"><span>网部与涂布参数</span></div><div class="tw"><table class="pmt"><tbody>${gR}</tbody></table></div>`:""}${extraSectionsHtml(pm.extraSections,"pmt")}${pN?`<div class="nb pmb"><h3>抄纸注意事项</h3><ol>${pN}</ol></div>`:""}${nP}${tP}</div>`;
    }
    ws.innerHTML=`<div class="jc no-print"><span>🏭 ${recs.length?`已关联 <strong>${recs.length} 班</strong>生产（最新: ${esc(recs[0].date)} ${esc(recs[0].shift)}）`:`暂无生产`} ｜ 🔮 <strong>${da.predict.length} 条</strong>纸病预警</span><div style="display:flex;gap:5px;flex-wrap:wrap">${recs.length?`<button class="btn pr" onclick="swV('production',0)">实际生产 →</button>`:`<button class="btn pr" onclick="openProd(null)">+ 补录生产</button>`}<button class="btn pm" onclick="openCo()">🔄 改纸分析</button><button class="btn" style="border-color:#0369a1;color:#0369a1" onclick="openRole()">👷 岗位分析</button><button class="btn ai" onclick="swV('chat')">💬 问AI</button></div></div>${p1}${p2}`;
    return;
  }

  if(cView==="production"){
    if(!recs.length){ws.innerHTML=`<div class="jc no-print"><span>暂无实际生产台账${(s.aiCraft||[]).length?"（已有 AI 识别工艺要素）":""}。</span><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn" onclick="swV('process')">← 返回标准工艺</button><button class="btn pr" onclick="openProd(null)">+ 新增班次</button><button class="btn ai" onclick="openGai()">🤖 AI识图补录</button></div></div>${(s.aiCraft||[]).length?`<div class="page"><header class="dh prh"><div><h1>${esc(s.title)} · AI 识别要素</h1><div class="dhs">识别结果已按字段逐项入栏</div></div><div class="dhm">关联：<strong>${esc(s.title)}</strong></div></header>${aiCraftHtml(s)}</div>`:""}`;return;}
    if(shIdx>=recs.length) shIdx=0;
    const pills=`<button class="sp ${shIdx===-1?'on':''}" onclick="swV('production',-1)">📊 多班次对比(${recs.length})</button>`+recs.map((r,i)=>`<button class="sp ${shIdx===i?'on':''}" data-prod-idx="${i}" title="长按：移动/修改/复制/删除" onclick="swV('production',${i})">${i===0?"🆕 ":""}${esc(r.label||(r.date+" "+r.shift))}</button>`).join("");
    if(shIdx===-1){
      const rows=recs.filter(r=>r.pmSummary||r.labResults||r.pulpLog).map(r=>{const p=r.pmSummary||{},l=r.labResults||{};return `<tr><td><strong>${esc(r.date)} ${esc(r.shift)}</strong><br><span style="font-size:11px;color:#64748b">${esc(r.grade)}</span></td><td class="cc">${esc(p.speed||"—")}</td><td>${esc(p.calender||"—")}<br><span style="font-size:11px;color:#64748b">${esc(p.coat||"")}</span></td><td class="cc">${esc(p.moisture||l.moisture||"—")}<br>厚:${esc(p.thickness||"—")}</td><td class="cc">${esc(l.foldCD||"—")}/${esc(l.foldMD||"—")}</td><td class="cc"><strong>${esc(l.bond||"—")}</strong></td><td>正:${esc(l.pickTop||"—")}<br>反:${esc(l.pickBot||"—")}</td></tr>`;}).join("");
      ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账（已自动按最新日期班次排序）</strong><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn pr" onclick="openProd(null)">+ 新增班次</button>${recs.length>1?`<button class="btn te" onclick="openMergeProd()">🔗 合并制浆+纸机</button><button class="btn" onclick="openTrend()">📈 趋势</button><button class="btn ai" onclick="openDailyReport()">🤖 日报</button>`:""}<button class="btn" onclick="swV('process')">← 返回工艺</button><button class="btn pm" onclick="swV('analysis')">纸病预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(s.title)} · 多班次横向对比（最新在上）</h1></div><div class="dhm">对比：<strong>${recs.length} 班</strong></div></header><div class="tw wide"><table class="prt"><thead><tr><th>日期/班组</th><th>网速</th><th>压光/涂布</th><th>水分/厚度</th><th>耐折</th><th>结合</th><th>表强</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      return;
    }
    const r=recs[shIdx], mr=chkMatch(s,r.date,r.grade), p=r.pmSummary, g=r.pulpLog, l=r.labResults;
    const wrap="white-space:normal;word-break:break-word;overflow-wrap:anywhere";
    const pH=p?`<div class="st prt"><span>一、纸机运行记录</span><span class="bpr">${esc(p.speed||"")}</span></div><div class="kg"><div class="kb"><div class="kl">网速/卷曲</div><div class="kv">${esc(p.speed||"—")}</div></div><div class="kb"><div class="kl">涂布/浓度</div><div class="kv">${esc(p.coat||"—")}</div></div><div class="kb"><div class="kl">水分(原/成)</div><div class="kv">${esc(p.moisture||"—")}</div></div><div class="kb"><div class="kl">厚度(原/成)</div><div class="kv">${esc(p.thickness||"—")}</div></div></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>压光</strong></td><td style="width:34%;${wrap}">${esc(p.calender||"—")}</td><td class="cc" style="width:16%"><strong>定量</strong></td><td style="width:34%;${wrap}">${esc(p.basisWt||"—")}</td></tr><tr><td class="cc"><strong>压榨线压</strong></td><td colspan="3" style="${wrap}">${esc(p.press||"—")}</td></tr><tr><td class="cc"><strong>施胶棒</strong></td><td style="${wrap}">${esc(p.rod||"—")}</td><td class="cc"><strong>各浆浓度</strong></td><td style="${wrap}">${esc(p.plyConc||"—")}</td></tr><tr><td class="cc"><strong>助剂稀释</strong></td><td colspan="3" style="${wrap}">${esc(p.additives||"—")}</td></tr><tr><td class="cc"><strong>烘缸温压</strong></td><td colspan="3" style="${wrap}">${esc(p.dryers||"—")}</td></tr>${p.note?`<tr><td class="cc"><strong>备注</strong></td><td colspan="3" style="${wrap}">${esc(p.note)}</td></tr>`:""}</tbody></table></div>${(r.pmLayers||[]).length?`<div class="tw wide"><table class="prt"><thead><tr><th>层</th><th>配比</th><th>绝干</th><th>定量/流</th><th>浆网/头</th><th>电/频</th><th>pH</th><th>铝</th><th>PID</th><th>松香</th><th>刀口</th><th>消泡</th></tr></thead><tbody>${r.pmLayers.map(x=>`<tr><td class="cc" data-l="层"><strong>${esc(x.layer)}</strong></td><td data-l="配比">${esc(x.ratio)}</td><td class="mn" data-l="绝干">${esc(x.dry)}</td><td class="mn" data-l="定量/流">${esc(x.wtFlow)}</td><td class="mn" data-l="浆网/头">${esc(x.jwHead)}</td><td class="mn" data-l="电/频">${esc(x.currFreq)}</td><td class="cc" data-l="pH">${esc(x.ph)}</td><td class="cc" data-l="铝">${esc(x.alum)}</td><td class="mn" data-l="PID">${esc(x.pid)}</td><td class="cc" data-l="松香">${esc(x.rosin)}</td><td class="mn" data-l="刀口">${esc(x.blade)}</td><td class="cc" data-l="消泡">${esc(x.defoam)}</td></tr>`).join("")}</tbody></table></div>`:""}`:"";
    const gH=g?`<div class="st prt"><span>二、制浆记录</span></div><div class="tw wide"><table class="prt rf"><thead><tr><th>浆线</th><th>原料与切换</th><th>功率</th><th>能耗</th><th>流量</th><th>游离度</th></tr></thead><tbody>${(g.refining||[]).map(rf=>`<tr><td class="cc" data-l="浆线"><strong>${esc(rf.line)}</strong></td><td data-l="原料与切换">${esc(rf.pulp)}</td><td class="mn" data-l="功率">${esc(rf.power)}</td><td class="mn" data-l="能耗">${esc(rf.energy)}</td><td class="mn" data-l="流量">${esc(rf.flow)}</td><td class="mn" data-l="游离度">${esc(rf.csfStd)}</td></tr>`).join("")}</tbody></table></div>${(g.ratioTimeline||[]).length?`<div class="nb prb"><h3>配比调整时间轴</h3><ul>${g.ratioTimeline.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}`:"";
    const lH=l?`<div class="st prt"><span>三、物性实测与结论</span></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>耐折</strong></td><td style="width:34%;${wrap}"><strong>${esc(l.foldCD||"—")}｜${esc(l.foldMD||"—")}</strong></td><td class="cc" style="width:16%"><strong>结合力</strong></td><td style="width:34%;${wrap}"><strong>${esc(l.bond||"—")}</strong></td></tr><tr><td class="cc"><strong>挺度</strong></td><td style="${wrap}">${esc(l.stiffCD||"—")}｜${esc(l.stiffMD||"—")}</td><td class="cc"><strong>水/压</strong></td><td style="${wrap}">${esc(l.moisture||"—")}｜${esc(l.pressure||"—")}</td></tr><tr><td class="cc"><strong>表强</strong></td><td colspan="3" style="${wrap}">正:<strong>${esc(l.pickTop||"—")}</strong> ｜ 反:<strong>${esc(l.pickBot||"—")}</strong></td></tr><tr><td class="cc"><strong>色相</strong></td><td colspan="3" style="${wrap}">${esc(l.color||"—")}</td></tr></tbody></table></div>${l.shiftInsight?`<div class="ac field" style="margin-top:8px"><h4>本班分析结论</h4><ul>${cleanList(String(l.shiftInsight).split(/\n|[；;]/)).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}`:"";
    ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账（最新排最前）</strong><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn pr" onclick="openProd(null)">+ 新增</button>${recs.length>1?`<button class="btn te" onclick="openMergeProd()">🔗 合并制浆+纸机</button><button class="btn" onclick="openTrend()">📈 趋势</button><button class="btn ai" onclick="openDailyReport()">🤖 日报</button>`:""}<button class="btn" onclick="openProd(${shIdx})">编辑</button><button class="btn" onclick="openMoveProd(${shIdx})">🔀 移动</button><button class="btn d" onclick="delProd(${shIdx})">删除</button><button class="btn" onclick="swV('process')">← 工艺</button><button class="btn pm" onclick="swV('analysis')">预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(r.date)} ${esc(r.shift)} · 生产台账</h1><div class="dhs">${esc(r.grade)}</div></div><div class="dhm">关联：<strong>${esc(s.title)}</strong></div></header><div class="mb ${mr.ok?'ok':'w'}">${esc(mr.msg)}</div>${pH}${extraSectionsHtml(r.extraSections,"prt")}${aiCraftHtml(s)}${gH}${lH}</div>`;
    return;
  }

  const anaRaw=(s.analysis||[]).map((c,origIdx)=>({...c,_origIdx:origIdx}));
  const allCards=[...anaRaw,...prodAnalysisCards(s).map(c=>({...c,_origIdx:-1}))].sort((a,b)=>dateKey(b.createdAt||b.title).localeCompare(dateKey(a.createdAt||a.title)));
  const cds=allCards.map((c,i)=>{
    const tm=c.createdAt||s.date||"历史分析", cTitle=String(c.title||"").replace(/^🏭\s*\d{4}-\d{2}-\d{2}\s*/,"🏭 ");
    const delBtn=c._origIdx>=0?`<button class="btn d no-print" style="padding:1px 7px;font-size:11px" onclick="delAnaCard(${c._origIdx})">🗑️ 删除</button>`:"";
    return `<div class="ac ${esc(c.type||(i===0?"engine":(i===1?"linkage":(i===2?"control":"field"))))}"><h4><span><span class="time-tag">🕒 ${esc(tm)}</span>${esc(cTitle)}</span>${delBtn}</h4><ol class="acl">${(c.items||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`;
  }).join("");
  ws.innerHTML=`<div class="jc no-print"><span>🔍 动态引擎实时预测 + 历次分析（最新在最前）</span><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn ai" id="reanaBtn" onclick="reanalyzeSheet()">🔄 AI更新分析</button><button class="btn a" onclick="openQi()">📥 导入分析JSON</button><button class="btn" style="border-color:#0369a1;color:#0369a1" onclick="openRole()">👷 岗位分析</button><button class="btn pu" onclick="openDf()">🩺 纸病百科</button></div></div><div class="page"><header class="dh pmh"><div><h1>${esc(s.title)} · 动态分析与纸病预测</h1><div class="dhs">实时引擎趋势研判 + 按时间倒序的历史分析追踪</div></div><div class="dhm">分析卡片 <strong>${allCards.length} 项</strong></div></header><div class="ac risk"><h4><span class="time-tag">🕒 实时</span>🔮 动态纸病与趋势风险预测</h4><ul>${da.predict.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac control"><h4><span class="time-tag">🕒 实时</span>🧪 湿部化工与助剂评估</h4><ul>${da.chem.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac engine"><h4><span class="time-tag">🕒 实时</span>⚙️ 制浆配比与磨浆研判</h4><ul>${da.pulp.map(t=>`<li>${t}</li>`).join("")}</ul></div>${cds}</div>`;
}

function getDfs(){let c=[];try{c=JSON.parse(localStorage.getItem("sop_dfs")||"[]");}catch(e){}return [...c,...DF];}
function saveDfToMem(i){const d=getDfs()[i];if(!d)return;if(typeof quickSaveMem==="function")quickSaveMem(d.n,"纸病笔记",`高发：${d.g}\n成因：${d.c}\n改进：${d.f}`);}
function openDf(){const s=all.find(x=>x.id===actId),lb=$("dfLiveBox");if(s){const da=deepAudit(s);lb.innerHTML=`<h4>🔮 当前工艺单《${esc(s.title)}》实时纸病预测</h4><ul>${da.predict.map(x=>`<li>${x}</li>`).join("")}</ul>`;lb.classList.remove("hidden");}else lb.classList.add("hidden");$("dfQ").value="";rDf();$("dfM").classList.remove("hidden");}
function rDf(){const q=$("dfQ").value.trim().toLowerCase(),ls=getDfs();$("dfPills").innerHTML=ls.map(d=>`<span class="dfp ${q&&d.n.toLowerCase().includes(q)?'on':''}" onclick="$('dfQ').value='${esc(d.n.split('/')[0].trim())}';rDf()">${esc(d.n.split('/')[0].trim())}</span>`).join("");$("dfCards").innerHTML=ls.filter(d=>!q||JSON.stringify(d).toLowerCase().includes(q)).map(d=>`<div class="ac" style="border-color:var(--pu);background:#faf5ff"><h4 style="color:var(--pu)"><span>🩺 ${esc(d.n)} <span style="font-size:11px;font-weight:400;color:#64748b">(${esc(d.g)})</span></span><button class="btn" style="padding:1px 7px;font-size:11px" onclick="saveDfToMem(${ls.indexOf(d)})">🧠 存记忆</button></h4><p style="margin-bottom:4px"><strong>成因：</strong>${esc(d.c)}</p><p><strong>改进方案：</strong>${esc(d.f)}</p></div>`).join("");}
function svDf(){const n=$("ndN").value.trim(),f=$("ndF").value.trim();if(!n||!f)return alert("填名称和方案");let c=[];try{c=JSON.parse(localStorage.getItem("sop_dfs")||"[]");}catch(e){}c.unshift({n,g:$("ndG").value.trim()||"通用",c:$("ndC").value.trim()||"现场记录",f});localStorage.setItem("sop_dfs",JSON.stringify(c));["ndN","ndG","ndC","ndF"].forEach(i=>$(i).value="");$("addDf").classList.add("hidden");rDf();autoP();toast("案例已保存");}

function openCo(){if(all.length<2)return alert("至少需要2份工艺单！");const op=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)}</option>`).join("");$("coA").innerHTML=op;$("coB").innerHTML=op;if(actId)$("coA").value=actId;const ot=all.find(s=>s.id!==$("coA").value);if(ot)$("coB").value=ot.id;runCo();$("coM").classList.remove("hidden");}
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

function getPlgs(){try{return JSON.parse(localStorage.getItem("sop_plugins")||"[]");}catch(e){return [];}}
function svPlgs(l){localStorage.setItem("sop_plugins",JSON.stringify(l));}
function plgLog(name,err){try{const k="sop_plg_logs";const l=JSON.parse(localStorage.getItem(k)||"[]");l.unshift({t:new Date().toLocaleTimeString(),n:name,ok:!err,e:err?String(err.message||err).slice(0,80):""});localStorage.setItem(k,JSON.stringify(l.slice(0,40)));}catch(e){}}
function runAllPlgs(){const on=getPlgs().filter(p=>p.on!==false);if(!on.length)return;const bad=[];on.forEach(p=>{try{new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});plgLog(p.name,null);}catch(e){plgLog(p.name,e);bad.push(p.name);}});if(bad.length)toast("⚠ 插件执行出错："+bad.join("、"));}
function openPlg(){rPlgL();$("plgM").classList.remove("hidden");}
function rdPlgF(e){const f=e.target.files[0];if(!f)return;loadTxtFile(f,"plgTxt",null,addPlgTxt);e.target.value="";}
function plgUid(){return "plg_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function normPlg(p){if(!p||typeof p!=="object"||Array.isArray(p))return null;const name=String(p.name||"").trim(),code=String(p.code||"");if(!name||!code)return null;return{...p,id:String(p.id||plgUid()),name,code,on:p.on!==false,desc:String(p.desc||""),createdAt:p.createdAt||new Date().toLocaleString()};}
function addPlgTxt(){let raw;try{raw=JSON.parse(strip($("plgTxt").value));}catch(e){return alert("格式错："+e.message);}const arr=Array.isArray(raw)?raw:[raw];const ok=[],bad=[];arr.forEach(x=>{const n=normPlg(x);n?ok.push(n):bad.push(x&&x.name?String(x.name):"未命名");});if(!ok.length)return alert("格式错：插件必须包含 name 与 code 字段");const ls=getPlgs();const byId=new Map(ls.map(p=>[p.id,p])),byName=new Map(ls.map(p=>[p.name,p]));let a=0,u=0;ok.forEach(p=>{const hit=byId.get(p.id)||byName.get(p.name);if(hit){u++;const m={...hit,...p,id:hit.id,createdAt:hit.createdAt||p.createdAt,on:true};byId.set(hit.id,m);byName.delete(hit.name);byName.set(m.name,m);}else{a++;byId.set(p.id,p);byName.set(p.name,p);}});svPlgs([...byId.values()]);$("plgTxt").value="";rPlgL();runAllPlgs();try{autoP();}catch(e){}toast("✅ 插件已安装：新增 "+a+" 个"+(u?"，更新 "+u+" 个同名插件":""));}
function plgSync(){try{if((getCl().auto&&hasCl())||(getSb().auto&&hasSb()))autoP();}catch(e){}}
function togPlg(id){svPlgs(getPlgs().map(p=>p.id===id?{...p,on:p.on===false}:p));rPlgL();runAllPlgs();plgSync();const p=getPlgs().find(x=>x.id===id);toast(p?(p.on===false?"已停用《"+p.name+"》":"已启用《"+p.name+"》"):"已切换插件状态");}
function delPlg(id){const p=getPlgs().find(x=>x.id===id||x.name===id);if(!confirm("卸载"+(p?"《"+p.name+"》":"该插件")+"？"))return;svPlgs(getPlgs().filter(x=>x.id!==id&&x.name!==id));rPlgL();runAllPlgs();plgSync();toast("已卸载"+(p?"《"+p.name+"》":""));}
function rPlgL(){const ls=getPlgs();$("plgList").innerHTML=ls.length?ls.map(p=>`<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div><strong>${esc(p.name)}</strong><div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div><button class="btn" onclick="togPlg('${esc(p.id)}')">${p.on===false?"启用":"停用"}</button> <button class="btn d" onclick="delPlg('${esc(p.id)}')">卸载</button></div></div>`).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>";}

function openTr(){rTr();$("trM").classList.remove("hidden");}
function rTr(){const f=$("trF").value,t=$("trT").value,rs=TR.filter(x=>(!f||x.f.includes(f))&&(!t||x.t.includes(t)));$("trB").innerHTML=rs.length?rs.map(x=>`<tr><td><strong>${esc(x.f)}</strong></td><td><strong>${esc(x.t)}</strong></td><td class="cc"><span class="bwn">${esc(x.w)}</span></td><td>${esc(x.r)}</td></tr>`).join(""):`<tr><td colspan="4" class="cc">无冲突</td></tr>`;}
function openCalc(){$("caM").classList.remove("hidden");}
function cBk(){const t=parseFloat($("cTh").value),b=parseFloat($("cBw").value);$("cBR").textContent=(t>0&&b>0)?`松厚度=${(t/b).toFixed(3)} ｜ 紧度=${(b/t).toFixed(3)}`:"松厚度 = 厚度 ÷ 定量";}
function cFl(){const d=parseFloat($("cDt").value),k=parseFloat($("cKg").value);$("cFR").textContent=(d>0&&k>=0)?`参考流量 = ${(d*k).toFixed(2)} L/H`:"参考流量：— L/H";}
function rdQiF(e){loadTxtFile(e.target.files[0],"qiT","qiSt");e.target.value="";}
function sImg(i,u){const e=$(i);if(u){e.src=u;e.classList.remove("hidden");}else{e.src="";e.classList.add("hidden");}}
function rdImg(e,t){const arr=[];readImgsProg(e.target.files,arr,t==="q"?"qiUpProg":null,t==="q"?"qiUpBar":null,t==="q"?"qiUpTxt":null,()=>{if(t==="p"){tPI=arr[0]||"";sImg("edP",tPI);}else{tQI=arr[0]||"";sImg("qiP",tQI);}});e.target.value="";}
function openOrig(){const s=all.find(x=>x.id===actId);if(!s||!s.imageData)return toast("本单暂无原图",1);$("orF").src=s.imageData;$("orM").classList.remove("hidden");}
function openQi(){tQI="";sImg("qiP","");$("qiUpProg")?.classList.add("hidden");$("qiSt").textContent="支持选/拖放 .txt/.json 文件";$("qiT").value="";$("qiM").classList.remove("hidden");}

async function doQi(){
  try{
    const raw=strip($("qiT").value); if(!raw) return alert("请先选文件或粘贴");
    const ps=JSON.parse(raw), ls=Array.isArray(ps)?ps:[ps];
    const isCard=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&Array.isArray(x.items)&&x.title;
    const isMem=x=>x&&typeof x==="object"&&!x.lines&&!x.shift&&!Array.isArray(x.items)&&(x.content!==undefined||x.body!==undefined||x.note!==undefined)&&(x.title||x.name);

    if((!Array.isArray(ps)&&ps&&Array.isArray(ps.analysis)&&!ps.lines)||(ls.length&&ls.every(isCard))){
      const tg=all.find(x=>x.id===actId); if(!tg) throw new Error("请先在左侧选中要导入预测分析的工艺单");
      const cards=(!Array.isArray(ps)&&ps.analysis)?ps.analysis:ls, tm=nowStr();
      const existKeys=new Set((tg.analysis||[]).map(c=>`${cleanTxt(c.title)}|${(c.items||[]).join("")}`));
      let added=0;
      const cleanCards=cards.map(c=>({type:c.type||"risk",title:cleanTxt(c.title),createdAt:cleanTxt(c.createdAt)||tm,items:cleanList(c.items)})).filter(c=>{
        const k=`${c.title}|${c.items.join("")}`; if(existKeys.has(k)) return false; existKeys.add(k); added++; return true;
      });
      tg.analysis=[...cleanCards,...(tg.analysis||[])];
      tg.updatedAt=Date.now(); await dbPut(tg);
      all=sortSheets(await dbAll()); cls("qiM"); rSb(); swV("analysis"); autoP();
      toast(`✅ 已将 ${added} 块预测分析导入《${tg.title}》`); return;
    }

    if((!Array.isArray(ps)&&ps&&Array.isArray(ps.memories)&&!ps.lines)||(ls.length&&ls.every(isMem))){
      const arr=(!Array.isArray(ps)&&ps.memories)?ps.memories:ls;
      if(typeof importMemList==="function"){
        const cnt=importMemList(arr); cls("qiM"); openMem(); toast(`✅ 已导入 ${cnt} 条记录到记忆本`); return;
      }
    }

    let ip=0;
    for(let i=0;i<ls.length;i++){
      const it=ls[i];
      if(it.shift&&(it.pmSummary||it.pulpLog||it.labResults)&&!it.lines){
        const tg=all.find(x=>x.id===actId); if(!tg) throw new Error("请先选工艺单");
        const ck=chkMatch(tg,it.date,it.grade);
        if(!ck.ok&&!confirm(`${ck.msg}\n\n仍加入《${tg.title}》？`)) continue;
        tg.productionRecords=[{...it,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),updatedAt:Date.now()},...(tg.productionRecords||[])];
        tg.updatedAt=Date.now(); await dbPut(tg); ip=1;
      }else{
        await dbPut({...it,id:"sop-"+Date.now()+"-"+i+"-"+Math.random().toString(36).slice(2,6),date:it.date||todayStr(),imageData:it.imageData||(i===0?tQI:""),updatedAt:Date.now()+i});
      }
    }
    all=sortSheets(await dbAll());
    if(!ip) actId=all[0]?.id||null;
    cls("qiM"); rSb(); if(ip) swV("production",0); else rWs();
    autoP(); toast("✅ 导入完成并已自动按最新排序");
  }catch(e){alert(syncErrText("导入工艺单",e));}
}

function openEd(s){edId=s?s.id:null;$("edT").textContent=s?"编辑制浆":"新建工艺";flEd(s||{category:sCat!=="全部"?sCat:"白芯烟包",title:"",subtitle:"",date:todayStr(),specs:"",certTag:"",lines:[],ratios:[],notices:[],transitionAlerts:[],imageData:""});$("edM").classList.remove("hidden");}
function flEd(d){$("fCat").value=d.category||"";$("fTit").value=d.title||"";$("fSub").value=d.subtitle||"";$("fDt").value=d.date||"";$("fSp").value=d.specs||"";$("fCg").value=d.certTag||"";$("fLn").value=(d.lines||[]).map(l=>`${l.name||""}|${l.furnish||""}|${l.csf||""}|${l.note||""}|${l.highlight?1:0}`).join("\n");$("fRt").value=(d.ratios||[]).map(r=>`${r.layer||""}|${r.spec||""}|${r.formula||""}|${r.actual||""}`).join("\n");$("fNt").value=(d.notices||[]).join("\n");$("fTa").value=(d.transitionAlerts||[]).join("\n");if(d.imageData!==undefined){tPI=d.imageData||"";sImg("edP",tPI);}}
function edCur(){const s=all.find(x=>x.id===actId);if(s)openEd(s);}
async function svEd(){const title=$("fTit").value.trim();if(!title)return alert("填标题");const old=edId?all.find(x=>x.id===edId):null,lines=$("fLn").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",f="",c="",nt="",hl="0"]=x.split("|").map(p=>p.trim());return{name:n,furnish:f,csf:c,note:nt,highlight:hl==="1"};}),ratios=$("fRt").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[l="",sp="",fm="",ac=""]=x.split("|").map(p=>p.trim());return{layer:l,spec:sp,formula:fm,actual:ac};}),notices=$("fNt").value.split("\n").map(x=>x.trim()).filter(Boolean),transitionAlerts=$("fTa").value.split("\n").map(x=>x.trim()).filter(Boolean),rec={id:edId||("sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),category:$("fCat").value.trim()||"未分类",title,subtitle:$("fSub").value.trim(),date:$("fDt").value.trim()||todayStr(),specs:$("fSp").value.trim(),certTag:$("fCg").value.trim(),docNo:old?.docNo||"",lines,ratios,notices,transitionAlerts,highlightNoticeIndex:old?.highlightNoticeIndex,extraSections:old?.extraSections||[],paperMachine:old?.paperMachine||{enabled:false},productionRecords:old?.productionRecords||[],analysis:old?.analysis||[],imageData:tPI,updatedAt:Date.now()};await dbPut(rec);all=sortSheets(await dbAll());actId=rec.id;cls("edM");rSb();swV("analysis");autoP();toast("✅ 已保存并刷新预测");}
function openPm(){const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const pm=s.paperMachine||{};$("pmT").value=pm.title||(s.title+" · 抄纸标准");$("pmS").value=pm.speed||"";$("pmC").value=(pm.customerSpecs||[]).map(c=>`${c.customer}|${c.craft}|${c.indicators}|${c.keyPoint}`).join("\n");$("pmL").value=(pm.layerWeights||[]).map(l=>`${l.spec}|${l.top}|${l.mid}|${l.core}|${l.bot}|${l.spray}`).join("\n");$("pmW").value=(pm.wetEndChem||[]).map(w=>`${w.name}|${w.spec}|${w.note}`).join("\n");$("pmG").value=(pm.wireCoating||[]).map(w=>`${w.item}|${w.val}`).join("\n");$("pmP").value=(pm.precautions||[]).join("\n");const _ph=pm.physicalSpecs||{};$("pmPhys").value=[(_ph.headers||[]).join("|"),...(_ph.rows||[]).map(r=>(Array.isArray(r)?r:[r]).join("|")),...(_ph.notes||[]).map(n=>"注|"+n)].filter(Boolean).join("\n");$("pmM").classList.remove("hidden");}
async function svPm(){const s=all.find(x=>x.id===actId);if(!s)return;const customerSpecs=$("pmC").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[c="",cr="",ind="",k=""]=x.split("|").map(p=>p.trim());return{customer:c,craft:cr,indicators:ind,keyPoint:k};}),layerWeights=$("pmL").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[sp="",t="",m="",co="",b="",sr=""]=x.split("|").map(p=>p.trim());return{spec:sp,top:t,mid:m,core:co,bot:b,spray:sr};}),wetEndChem=$("pmW").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",sp="",nt=""]=x.split("|").map(p=>p.trim());return{name:n,spec:sp,note:nt};}),wireCoating=$("pmG").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[it="",v=""]=x.split("|").map(p=>p.trim());return{item:it,val:v};}),precautions=$("pmP").value.split("\n").map(x=>x.trim()).filter(Boolean);const _pl=$("pmPhys").value.split("\n").map(x=>x.trim()).filter(Boolean),_pnotes=_pl.filter(x=>x.startsWith("注|")).map(x=>x.slice(2)),_prows=_pl.filter(x=>!x.startsWith("注|")).map(x=>x.split("|").map(p=>p.trim()));const physicalSpecs=_prows.length>1?{title:(s.paperMachine&&s.paperMachine.physicalSpecs&&s.paperMachine.physicalSpecs.title)||"一、物理指标",headers:_prows[0],rows:_prows.slice(1),notes:_pnotes}:(_prows.length?{title:"一、物理指标",headers:[],rows:_prows,notes:_pnotes}:undefined);s.paperMachine={enabled:true,title:$("pmT").value.trim(),speed:$("pmS").value.trim(),physicalSpecs,extraSections:(s.paperMachine&&s.paperMachine.extraSections)||[],customerSpecs,layerWeights,wetEndChem,wireCoating,precautions};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();toast("✅ 抄纸与化工标准已保存");}
async function clrPm(){const s=all.find(x=>x.id===actId);if(!s||!confirm("移除抄纸页？"))return;s.paperMachine={enabled:false};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();}
function openProd(i){edPIdx=typeof i==="number"?i:null;const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const r=edPIdx!==null?s.productionRecords[edPIdx]:null;$("prT").textContent=r?`编辑:${r.date} ${r.shift}`:"+ 新增生产班次";$("npD").value=r?r.date:todayStr();$("npS").value=r?r.shift:"";$("npG").value=r?r.grade:"";$("npSp").value=r?.pmSummary?.speed||"";$("npBw").value=r?.pmSummary?.basisWt||"";$("npTh").value=r?.pmSummary?.thickness||"";$("npMo").value=r?.pmSummary?.moisture||"";$("npCo").value=r?.pmSummary?.coat||"";$("npCa").value=r?.pmSummary?.calender||"";$("npPs").value=r?.pmSummary?.press||"";$("npAd").value=r?.pmSummary?.additives||"";$("npDr").value=r?.pmSummary?.dryers||"";$("npFd").value=r?.labResults?`${r.labResults.foldCD||""}/${r.labResults.foldMD||""}`:"";$("npBd").value=r?.labResults?.bond||"";$("npSf").value=r?.labResults?`${r.labResults.stiffCD||""}/${r.labResults.stiffMD||""}`:"";$("npPk").value=r?.labResults?`正:${r.labResults.pickTop||""} 反:${r.labResults.pickBot||""}`:"";$("npNt").value=r?.labResults?.shiftInsight||r?.pmSummary?.note||"";pvPr();$("prM").classList.remove("hidden");}
async function svPr(){const s=all.find(x=>x.id===actId);if(!s)return;const d=$("npD").value.trim(),sh=$("npS").value.trim(),g=$("npG").value.trim();if(!d||!sh)return alert("填日期班组");const ck=chkMatch(s,d,g);if(!ck.ok&&!confirm(`${ck.msg}\n\n仍保存？`))return;const old=edPIdx!==null?s.productionRecords[edPIdx]:null,[fc="—",fm="—"]=$("npFd").value.split("/").map(x=>x.trim()),[sc="—",sm="—"]=$("npSf").value.split("/").map(x=>x.trim());const rec={id:old?.id||("rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),label:`${d.slice(5)} ${sh} (${g.slice(0,10)||"记录"})`,date:d,shift:sh,grade:g||s.specs,pmSummary:{speed:$("npSp").value.trim(),coat:$("npCo").value.trim(),calender:$("npCa").value.trim(),press:$("npPs").value.trim(),rod:old?.pmSummary?.rod||"—",plyConc:old?.pmSummary?.plyConc||"—",moisture:$("npMo").value.trim(),basisWt:$("npBw").value.trim(),thickness:$("npTh").value.trim(),dryers:$("npDr").value.trim(),additives:$("npAd").value.trim(),note:old?.pmSummary?.note||""},pmLayers:old?.pmLayers||[],pulpLog:old?.pulpLog||null,labResults:{pressure:old?.labResults?.pressure||"—",moisture:$("npMo").value.trim(),foldCD:fc,foldMD:fm,bond:$("npBd").value.trim(),stiffCD:sc,stiffMD:sm,pickTop:$("npPk").value.trim(),pickBot:old?.labResults?.pickBot||"—",color:old?.labResults?.color||"—",shiftInsight:$("npNt").value.trim()},updatedAt:Date.now()};s.productionRecords=s.productionRecords||[];if(edPIdx!==null)s.productionRecords[edPIdx]=rec;else s.productionRecords.unshift(rec);sortSheetData(s);const newIdx=s.productionRecords.findIndex(x=>x.id===rec.id);s.updatedAt=Date.now();await dbPut(s);cls("prM");rSb();swV("production",newIdx>=0?newIdx:0);autoP();toast("✅ 班次记录已保存并自动排好序");}
async function delProd(i){const s=all.find(x=>x.id===actId);if(!s)return;const r=s.productionRecords[i];if(!r||!confirm(`删除 ${r.date} ${r.shift}？`))return;s.productionRecords.splice(i,1);s.updatedAt=Date.now();await dbPut(s);shIdx=0;rSb();rWs();autoP();}

/* ============ 生产记录长按菜单：移动到其他工艺单 / 修改 / 复制 / 删除 ============ */
let prodMenuIdx=null, prodMoveCopy=false;
function ensureProdMenu(){
  let m=$("prodMenuM"); if(m) return m;
  m=document.createElement("div"); m.id="prodMenuM"; m.className="mbk hidden";
  m.innerHTML=`<div class="md" style="max-width:460px"><div class="mdh" style="background:var(--pr)"><h3 id="prodMenuT">生产记录</h3><button class="mdc" onclick="cls('prodMenuM')">✕</button></div><div class="mdb" id="prodMenuB"></div></div>`;
  document.body.appendChild(m); return m;
}
function openProdMenu(i){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const r=(s.productionRecords||[])[i]; if(!r) return;
  prodMenuIdx=i; ensureProdMenu();
  $("prodMenuT").textContent=`🏭 ${r.date} ${r.shift} · ${r.grade||""}`;
  $("prodMenuB").innerHTML=`<div style="font-size:12.5px;color:#64748b;margin-bottom:8px">当前在：<strong>${esc(s.title)}</strong></div>
  <div style="display:flex;flex-direction:column;gap:7px">
    <button class="btn pr" style="padding:11px" onclick="openMoveProd(${i},false)">🔀 移动到其他工艺单</button>
    <button class="btn" style="padding:11px" onclick="cls('prodMenuM');openProd(${i})">✏️ 修改这条记录</button>
    <button class="btn" style="padding:11px" onclick="openMoveProd(${i},true)">📋 复制一份到其他工艺单</button>
    <button class="btn d" style="padding:11px" onclick="cls('prodMenuM');delProd(${i})">🗑 删除这条记录</button>
  </div>`;
  $("prodMenuM").classList.remove("hidden");
}
function openMoveProd(i,copy){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const r=(s.productionRecords||[])[i]; if(!r) return;
  prodMenuIdx=i; prodMoveCopy=!!copy; ensureProdMenu();
  const others=all.filter(x=>x.id!==s.id);
  $("prodMenuT").textContent=(copy?"📋 复制到":"🔀 移动到")+"其他工艺单";
  $("prodMenuB").innerHTML=`<div style="font-size:12.5px;color:#64748b;margin-bottom:8px">${esc(r.date)} ${esc(r.shift)} · ${esc(r.grade||"")}（现属：${esc(s.title)}）<br>点下面要${copy?"复制":"移动"}到的工艺单：</div>`+
    (others.length?`<div style="display:flex;flex-direction:column;gap:7px;max-height:52vh;overflow:auto">`+others.map(x=>`<button class="btn" style="padding:10px;text-align:left" onclick="doMoveProd('${esc(x.id)}')"><strong>${esc(x.title)}</strong><br><span style="font-size:11.5px;color:#64748b">${esc(x.category||"未分类")} · ${esc(x.date||"")} · ${esc(x.specs||"")} · 已有 ${(x.productionRecords||[]).length} 班</span></button>`).join("")+`</div>`
    :`<div style="padding:14px;text-align:center;color:#64748b">没有其他工艺单可${copy?"复制":"移动"}。</div>`)+
    `<button class="btn" style="width:100%;margin-top:8px;padding:10px" onclick="cls('prodMenuM')">取消</button>`;
  $("prodMenuM").classList.remove("hidden");
}
async function doMoveProd(targetId){
  const s=all.find(x=>x.id===actId), t=all.find(x=>x.id===targetId);
  if(!s||!t||prodMenuIdx===null) return;
  const r=(s.productionRecords||[])[prodMenuIdx]; if(!r) return;
  const dup=(t.productionRecords||[]).some(x=>x.date===r.date&&x.shift===r.shift&&String(x.grade||"")===String(r.grade||""));
  if(dup&&!confirm(`「${t.title}」里已经有一条 ${r.date} ${r.shift} 的记录，仍要${prodMoveCopy?"复制":"移动"}过去吗？`)) return;
  const rec=JSON.parse(JSON.stringify(r));
  rec.updatedAt=Date.now();
  if(prodMoveCopy) rec.id="rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6);
  t.productionRecords=t.productionRecords||[];
  t.productionRecords.unshift(rec); sortSheetData(t); t.updatedAt=Date.now();
  await dbPut(t);
  if(!prodMoveCopy){ s.productionRecords.splice(prodMenuIdx,1); s.updatedAt=Date.now(); await dbPut(s); }
  cls("prodMenuM"); actId=t.id; rSb();
  const idx=t.productionRecords.findIndex(x=>x.id===rec.id);
  swV("production",idx>=0?idx:0); autoP();
  toast(prodMoveCopy?`✅ 已复制到「${t.title}」`:`✅ 已移动到「${t.title}」`);
}
/* 长按生产记录标签弹出菜单（短按仍是切换记录） */
(function bindProdLongPress(){
  let timer=null, fired=false, sx=0, sy=0;
  document.addEventListener("pointerdown",e=>{
    const b=e.target.closest&&e.target.closest("[data-prod-idx]"); if(!b) return;
    fired=false; sx=e.clientX; sy=e.clientY;
    clearTimeout(timer);
    timer=setTimeout(()=>{ fired=true; if(navigator.vibrate) navigator.vibrate(30); openProdMenu(Number(b.dataset.prodIdx)); },550);
  },true);
  ["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(timer),true));
  document.addEventListener("pointermove",e=>{ if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10) clearTimeout(timer); },true);
  document.addEventListener("click",e=>{
    if(fired&&e.target.closest&&e.target.closest("[data-prod-idx]")){ e.preventDefault(); e.stopPropagation(); fired=false; }
  },true);
  document.addEventListener("contextmenu",e=>{
    const b=e.target.closest&&e.target.closest("[data-prod-idx]"); if(!b) return;
    e.preventDefault(); openProdMenu(Number(b.dataset.prodIdx));
  },true);
})();

/* ============ 📈 趋势大屏 + 🤖 AI班长日报 ============ */
function numOf(v){
  const ms=String(v==null?"":v).match(/-?\d+(?:\.\d+)?/g);
  if(!ms||!ms.length) return null;
  const ns=ms.slice(0,2).map(Number).filter(x=>isFinite(x));
  return ns.length?ns.reduce((a,b)=>a+b,0)/ns.length:null;
}
function trendModal(){
  let m=$("trendM"); if(m) return m;
  m=document.createElement("div"); m.id="trendM"; m.className="mbk hidden";
  m.innerHTML=`<div class="md" style="max-width:860px"><div class="mdh" style="background:var(--pr)"><h3 id="trendT">📈 生产趋势</h3><button class="mdc" onclick="cls('trendM')">✕</button></div><div class="mdb" id="trendB"></div></div>`;
  document.body.appendChild(m); return m;
}
function sparkSvg(pts,color){
  const w=320,h=90,pad=8;
  const vals=pts.map(p=>p.v), mn=Math.min(...vals), mx=Math.max(...vals), rg=(mx-mn)||1;
  const X=i=>pad+(w-2*pad)*(pts.length===1?0.5:i/(pts.length-1));
  const Y=v=>h-pad-(h-2*pad)*((v-mn)/rg);
  const line=pts.map((p,i)=>`${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
  const dots=pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="3" fill="${color}"><title>${esc(p.label)}：${p.v}</title></circle>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;background:#fffdf7;border:1px solid var(--bd);border-radius:8px"><polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${dots}</svg>`;
}
function openTrend(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const recs=[...(s.productionRecords||[])].reverse();
  trendModal();
  $("trendT").textContent=`📈 ${s.title} · 生产趋势（${recs.length} 班）`;
  const metrics=[
    ["水分",r=>numOf(r.pmSummary?.moisture||r.labResults?.moisture),"#0369a1"],
    ["定量",r=>numOf(r.pmSummary?.basisWt),"#b45309"],
    ["厚度",r=>numOf(r.pmSummary?.thickness),"#7c3aed"],
    ["网速",r=>numOf(r.pmSummary?.speed),"#15803d"],
    ["耐折(纵)",r=>numOf(r.labResults?.foldCD),"#be185d"],
    ["结合力",r=>numOf(r.labResults?.bond),"#0f766e"]
  ];
  const cards=metrics.map(([name,fn,color])=>{
    const pts=recs.map(r=>({v:fn(r),label:`${r.date} ${r.shift}`})).filter(p=>p.v!==null);
    if(pts.length<2) return `<div class="cbx"><strong>${name}</strong><div style="color:#64748b;font-size:12.5px;margin-top:4px">数据不足（${pts.length} 个点），多记几班再看</div></div>`;
    const vals=pts.map(p=>p.v), avg=vals.reduce((a,b)=>a+b,0)/vals.length;
    const last=vals[vals.length-1], prev=vals[vals.length-2], diff=last-prev;
    const arrow=diff>0?"▲":(diff<0?"▼":"—");
    return `<div class="cbx"><div style="display:flex;justify-content:space-between;flex-wrap:wrap"><strong>${name}</strong><span style="font-size:12px;color:#64748b">最新 <strong style="color:${color}">${last}</strong> ${arrow}${Math.abs(diff).toFixed(2)} · 均值 ${avg.toFixed(2)} · ${Math.min(...vals)}~${Math.max(...vals)}</span></div>${sparkSvg(pts,color)}<div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8"><span>${esc(pts[0].label)}</span><span>${esc(pts[pts.length-1].label)}</span></div></div>`;
  }).join("");
  $("trendB").innerHTML=recs.length?cards:`<div style="padding:16px;text-align:center;color:#64748b">暂无生产记录，先录入几班再看趋势。</div>`;
  $("trendM").classList.remove("hidden");
}
let dailyReportText="";
function openDailyReport(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  trendModal();
  $("trendT").textContent=`🤖 AI班长日报 · ${s.title}`;
  $("trendB").innerHTML=`<div style="font-size:12.5px;color:#64748b;margin-bottom:8px">基于最近班次记录与工艺标准生成：今日概况、与标准差距、与上一班对比、明日注意事项。</div>
  <button class="btn ai" id="dailyBtn" style="width:100%;padding:11px" onclick="genDailyReport()">🤖 生成日报</button>
  <div id="dailySt" style="font-size:12px;color:#0369a1;margin-top:6px"></div>
  <div id="dailyOut" style="white-space:pre-wrap;line-height:1.8;font-size:13.5px;margin-top:8px"></div>
  <div id="dailyOps" class="hidden" style="display:flex;gap:7px;margin-top:10px">
    <button class="btn" style="flex:1;padding:10px" onclick="copyDailyReport()">📋 复制（发微信群）</button>
    <button class="btn pu" style="flex:1;padding:10px" onclick="saveDailyReport()">🧠 存入造纸记忆</button>
  </div>`;
  $("trendM").classList.remove("hidden");
}
async function genDailyReport(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const recs=s.productionRecords||[];
  if(!recs.length) return toast("暂无生产记录",1);
  const btn=$("dailyBtn"), st=$("dailySt"), out=$("dailyOut");
  btn.disabled=true; btn.textContent="⏳ 生成中..."; st.textContent="⏳ AI 正在汇总最近班次与工艺标准...";
  const slim=r=>({date:r.date,shift:r.shift,grade:r.grade,pm:r.pmSummary,lab:r.labResults,extra:r.extraSections});
  const prompt=`你是造纸厂班长，写一份简洁的班长日报。只输出纯文本，不要JSON、不要markdown符号，用【小标题】分段：\n【今日概况】纸种定量、班次、关键指标一句话\n【与标准差距】对照工艺标准，哪些达标、哪些偏离、偏多少\n【与上一班对比】变好还是变差，变化点\n【异常与原因】最值得注意的1-2个问题及可能原因\n【明日注意事项】具体盯什么、怎么调\n要求：数字必须来自下面数据，严禁编造；没有的数据写「未记录」。\n【工艺单】${JSON.stringify({title:s.title,specs:s.specs,notices:s.notices,paperMachine:s.paperMachine?{physicalSpecs:s.paperMachine.physicalSpecs,wetEndChem:s.paperMachine.wetEndChem}:null}).slice(0,6000)}\n【最近班次(新→旧)】${JSON.stringify(recs.slice(0,5).map(slim)).slice(0,9000)}`;
  try{
    let ans;
    try{ ans=await callGai(prompt,[],{role:"ledger",think:"LOW"}); }
    catch(e1){
      if(!(e1.ko==="region"||e1.ko==="channel"||e1.ko==="net"||e1.ko==="proxy")) throw e1;
      st.textContent="⚠ 当前模型通道受限，自动换识图模型重试...";
      ans=await callGai(prompt,[],{role:"image",think:"LOW"});
    }
    dailyReportText=String(ans||"").trim();
    out.textContent=dailyReportText;
    $("dailyOps").classList.remove("hidden");
    st.textContent="✅ 日报已生成";
  }catch(e){
    st.textContent="❌ 生成失败："+e.message;
  }finally{ btn.disabled=false; btn.textContent="🤖 重新生成日报"; }
}
function copyDailyReport(){
  if(!dailyReportText) return;
  if(navigator.clipboard) navigator.clipboard.writeText(dailyReportText).then(()=>toast("✅ 已复制，可粘贴到微信群"));
}
function saveDailyReport(){
  if(!dailyReportText) return;
  const s=all.find(x=>x.id===actId);
  if(typeof quickSaveMem==="function"){ quickSaveMem(`班长日报 ${todayStr()} ${s?s.title:""}`.slice(0,40),"通用经验",dailyReportText); toast("🧠 已存入造纸记忆"); }
}
async function delCur(){const s=all.find(x=>x.id===actId);if(!s||!confirm(`删除《${s.title}》？`))return;await dbDel(s.id);all=sortSheets(await dbAll());actId=all[0]?.id||null;rSb();rWs();autoP();}

function openMergeProd(){
  const s=all.find(x=>x.id===actId); if(!s||(s.productionRecords||[]).length<2) return toast("至少需要2条生产记录才能合并",1);
  let m=$("mergeProdM");
  if(!m){
    m=document.createElement("div"); m.id="mergeProdM"; m.className="mbk hidden";
    m.innerHTML=`<div class="md" style="max-width:620px"><div class="mdh" style="background:var(--pm)"><h3>🔗 合并制浆与纸机班次记录</h3><button class="mdc" onclick="cls('mergeProdM')">✕</button></div><div class="mdb"><div class="mb ok">把同一班次的“制浆记录”和“纸机记录”合为一条完整台账（只补空缺，绝不覆盖已有有效数据）</div><div class="fg"><div class="fgr full"><label>主记录（保留其日期/班组为主）</label><select id="mpBase"></select></div><div class="fgr full"><label>被合并记录（其有效数据并入主记录）</label><select id="mpAdd"></select></div></div><label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin-top:6px"><input type="checkbox" id="mpDelSrc" checked /> 合并后自动移除冗余的被合并记录</label></div><div class="mdf"><button class="btn" onclick="cls('mergeProdM')">取消</button><button class="btn pm" onclick="doMergeProd()">✅ 确认合并为一条</button></div></div>`;
    document.body.appendChild(m);
  }
  const recs=s.productionRecords, opts=recs.map((r,i)=>`<option value="${i}">[${esc(r.date)} ${esc(r.shift)}] ${esc(r.grade||"")} ${(r.pmSummary&&r.pmSummary.speed)?"·纸机":""} ${(r.pulpLog&&r.pulpLog.refining&&r.pulpLog.refining.length)?"·制浆":""}</option>`).join("");
  $("mpBase").innerHTML=opts; $("mpAdd").innerHTML=opts;
  $("mpBase").value="0"; $("mpAdd").value=recs.length>1?"1":"0";
  m.classList.remove("hidden");
}
async function doMergeProd(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const bi=+$("mpBase").value, ai=+$("mpAdd").value;
  if(bi===ai) return alert("请选择两条不同的记录！");
  const base=s.productionRecords[bi], add=s.productionRecords[ai];
  if(!base||!add) return;
  if(typeof mergeProdRec==="function") mergeProdRec(base, add);
  else{
    base.pmSummary={...(add.pmSummary||{}),...(base.pmSummary||{})};
    if(!(base.pmLayers||[]).length&&(add.pmLayers||[]).length) base.pmLayers=add.pmLayers;
    if(!base.pulpLog&&add.pulpLog) base.pulpLog=add.pulpLog;
    base.labResults={...(add.labResults||{}),...(base.labResults||{})};
  }
  base.updatedAt=Date.now();
  if($("mpDelSrc").checked) s.productionRecords.splice(ai,1);
  sortSheetData(s); s.updatedAt=Date.now(); await dbPut(s);
  all=sortSheets(await dbAll()); cls("mergeProdM"); rSb(); swV("production",0); autoP();
  toast("✅ 已合并为一条完整生产记录");
}

function cls(id){$(id).classList.add("hidden");}
function dlJ(o,fn){const b=new Blob([JSON.stringify(o,null,2)],{type:"application/json;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(u),1000);}
function sopMergeLocalArr(key,cloudArr,idKey){
  try{
    let loc=[]; try{ loc=JSON.parse(localStorage.getItem(key)||"[]"); }catch(e){ loc=[]; }
    const map=new Map();
    (loc||[]).forEach(x=>{ if(x) map.set(String(x[idKey||"id"]||""),x); });
    let changed=0;
    (cloudArr||[]).forEach(x=>{
      if(!x) return;
      const k=String(x[idKey||"id"]||""), old=map.get(k);
      if(!old){ map.set(k,x); changed++; return; }
      const a=old.updatedAt||old.ts||0, b=x.updatedAt||x.ts||0;
      if(b>a){ map.set(k,x); changed++; }
    });
    localStorage.setItem(key,JSON.stringify(Array.from(map.values())));
    return changed;
  }catch(e){ return 0; }
}

async function expAll(){
  const bd=mkBundle(await dbAll(),"export");
  bd.__full=1; bd.exportAt=nowStr(); bd.version=(window.APP_VERSION||"");
  dlJ(bd,`造纸台账全量备份_${todayStr()}_V${(window.APP_VERSION||"")}.json`);
  toast("✅ 已导出全量备份（含记忆本 / 打卡 / AI 配置 / 书签进度）");
}
function expOne(){const s=all.find(x=>x.id===actId);if(!s){toast("⚠️ 请先选中一张工艺单再导出");return;}dlJ(s,`${(s.title||"工艺").replace(/[\\/:*?"<>|]/g,"_")}_${s.date||""}.json`);}
function impBakFn(e){
  const f=e.target.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=async v=>{
    try{
      const p=JSON.parse(strip(v.target.result));
      const isFull=!!(p&&typeof p==="object"&&(p.__full||p.__bundle));
      if(isFull){
        const cnt=await applyBundle(p,true);
        const memN=(p.memories||[]).length, ckN=(p.checkins||[]).length;
        all=sortSheets(await dbAll()); actId=all[0]?.id||null; rSb(); rWs(); autoP();
        toast(`✅ 全量导入完成：${cnt} 份工艺单 / ${memN} 条记忆 / ${ckN} 条打卡`); return;
      }
      const ls=Array.isArray(p)?p:(Array.isArray(p?.sheets)?p.sheets:[p]);
      for(const it of ls) if(it&&it.title) await dbPut({...it,id:it.id||("sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),updatedAt:Date.now()});
      all=sortSheets(await dbAll()); actId=all[0]?.id||null; rSb(); rWs(); autoP();
      toast(`✅ 导入 ${ls.length} 份单据并自动排序`);
    }catch(err){ alert(syncErrText("导入文件",err)); }
  };
  r.readAsText(f,"UTF-8"); e.target.value="";
}