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
  if(nums.length>=3&&nums[0]>1000){
    let y=nums[0]; if(y!==cy)y=cy;
    if(ok(y,nums[1],nums[2]))return `${y}-${pad2(nums[1])}-${pad2(nums[2])}`;
  }
  if(nums.length>=2&&ok(cy,nums[0],nums[1]))return `${cy}-${pad2(nums[0])}-${pad2(nums[1])}`;
  if(nums.length===1){
    const n=String(nums[0]);
    if(n.length===8){const m=+n.slice(4,6),d=+n.slice(6,8);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}
    if(n.length===4){const m=+n.slice(0,2),d=+n.slice(2,4);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}
  }
  return td;
}
function normDateStrict(v){
  const td=todayStr(),cy=+td.slice(0,4);
  const ok=(y,m,d)=>y>2000&&y<cy+2&&m>=1&&m<=12&&d>=1&&d<=31;
  const nums=(String(v==null?"":v).match(/\d+/g)||[]).map(Number);
  if(nums.length>=3&&nums[0]>1000&&ok(nums[0],nums[1],nums[2]))return `${nums[0]}-${pad2(nums[1])}-${pad2(nums[2])}`;
  if(nums.length>=2&&ok(cy,nums[0],nums[1]))return `${cy}-${pad2(nums[0])}-${pad2(nums[1])}`;
  if(nums.length===1){
    const n=String(nums[0]);
    if(n.length===8){const m=+n.slice(4,6),d=+n.slice(6,8);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}
    if(n.length===4){const m=+n.slice(0,2),d=+n.slice(2,4);if(ok(cy,m,d))return `${cy}-${pad2(m)}-${pad2(d)}`;}
  }
  return "";
}
function normShift(v){
  let s=String(v==null?"":v).trim().replace(/^[\-—–\s]+|[\-—–\s]+$/g,"");
  if(!s)return "班次待补";
  if(!/[\/／]/.test(s)){
    if(/^(白)/.test(s))return "白班";
    if(/^(早)/.test(s))return "早班";
    if(/^(中)/.test(s))return "中班";
    if(/^(夜|晚)/.test(s))return "夜班";
  }
  return s;
}
function shiftRank(v){
  const s=String(v||"");
  if(/夜|晚/.test(s)) return 3;
  if(/中/.test(s)) return 2;
  if(/早|白/.test(s)) return 1;
  return 0;
}
function dateKey(v){
  const m=String(v||"").match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?/);
  if(!m) return "";
  return `${m[1]}-${pad2(m[2])}-${pad2(m[3])} ${pad2(m[4]||0)}:${pad2(m[5]||0)}`;
}
function sortSheetData(s){
  if(!s) return s;
  if(Array.isArray(s.productionRecords)){
    s.productionRecords.sort((a,b)=>
      String(b?.date||"").localeCompare(String(a?.date||""))||
      shiftRank(b?.shift)-shiftRank(a?.shift)||
      (b?.updatedAt||0)-(a?.updatedAt||0)
    );
  }
  if(Array.isArray(s.analysis)){
    s.analysis.sort((a,b)=>
      dateKey(b?.createdAt||b?.title).localeCompare(dateKey(a?.createdAt||a?.title))||
      (b?.updatedAt||0)-(a?.updatedAt||0)
    );
  }
  return s;
}
function sortSheets(arr){
  return (arr||[]).map(sortSheetData).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.updatedAt||0)-(a.updatedAt||0));
}

function cleanTxt(v){
  let s=String(v==null?"":v).replace(/\r/g,"");
  s=s.replace(/\x60{3}[a-zA-Z]*/g,"").replace(/\x60/g,"");
  s=s.replace(/<\/?[^>]{1,40}>/g,"");
  s=s.replace(/\*\*|__|~~/g,"");
  s=s.replace(/[ \t]*#{1,6}[ \t]+/g,"");
  s=s.replace(/^[ \t]*[-–—•·*>+]+[ \t]*/gm,"");
  s=s.replace(/^[ \t]*\d{1,2}[.、)）][ \t]*(?!\d)/gm,"");
  s=s.replace(/^[ \t]*[（(]\d{1,2}[）)][ \t]*/gm,"");
  s=s.replace(/^[ \t]*[-–—_=]{3,}[ \t]*$/gm,"");
  s=s.replace(/[ \t]*[-–—_=]{3,}[ \t]*/g,"");
  s=s.replace(/[ \t]{2,}/g," ").replace(/\n{3,}/g,"\n\n").trim();
  return s;
}
function cleanList(arr){
  const a=Array.isArray(arr)?arr:[arr];
  return a.map(x=>cleanTxt(typeof x==="object"&&x?JSON.stringify(x):x)).filter(Boolean);
}

const FLD_KEYS={
  speed:["网速","车速","抄速"],coat:["涂布","涂布量"],calender:["压光"],press:["压榨","线压"],
  moisture:["水分","含水"],basisWt:["定量","克重","基重"],thickness:["厚度"],dryers:["烘缸","干燥","汽压"],
  additives:["助剂","化学品","加药"],rod:["施胶棒","刮棒","棒号"],plyConc:["浓度","浆浓"],
  foldCD:["耐折cd","横向耐折","耐折(横)"],foldMD:["耐折md","纵向耐折","耐折(纵)"],
  bond:["结合力","层间结合","结合"],stiffCD:["挺度cd","横向挺度"],stiffMD:["挺度md","纵向挺度"],
  pickTop:["表强正","正面表强","表强(正)"],pickBot:["表强反","反面表强","表强(反)"],color:["色相","颜色"]
};
function fldOf(item){
  const k=String(item||"").toLowerCase().replace(/\s/g,"");
  for(const[f,ws]of Object.entries(FLD_KEYS))if(ws.some(w=>k.includes(w.toLowerCase())))return f;
  return "";
}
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
function aiCraftHtml(s){
  const cleanVal=v=>String(v==null?"":v).replace(/\r/g,"").replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,"\n\n").trim();
  const rows=((s&&s.aiCraft)||[]).map(r=>({item:cleanVal(r&&r.item),value:cleanVal(r&&r.value),note:cleanVal(r&&r.note)})).filter(r=>(r.item||r.value)&&!(r.value==="—"&&(!r.note||r.note==="—")));
  if(!rows.length)return "";
  const shorts=[], mids=[], longs=[];
  rows.forEach(r=>{
    const hasNt=!!r.note&&r.note!=="—"&&r.note!=="-";
    const hasNl=r.value.indexOf("\n")>=0||r.note.indexOf("\n")>=0;
    const isAna=/分析|趋势|总结|结论|说明|原因|建议|异常|对策/.test(r.item);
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
      trs.push(b
        ?`<tr><td class="cc" style="background:#f8fafc"><strong>${esc(a.item||"—")}</strong></td><td style="${wrapTd};font-weight:600">${esc(a.value||"—")}</td><td class="cc" style="background:#f8fafc"><strong>${esc(b.item||"—")}</strong></td><td style="${wrapTd};font-weight:600">${esc(b.value||"—")}</td></tr>`
        :`<tr><td class="cc" style="background:#f8fafc"><strong>${esc(a.item||"—")}</strong></td><td colspan="3" style="${wrapTd};font-weight:600">${esc(a.value||"—")}</td></tr>`);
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
    const ins=cleanTxt(r&&r.labResults&&r.labResults.shiftInsight);
    if(!ins)return null;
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
  const imgs=[...files].filter(f=>f.type.startsWith("image/"));
  if(!imgs.length)return toast("请拖入或选择图片文件",1);
  const pw=$(progId),pb=$(barId),pt=$(txtId);
  if(pw){pw.classList.remove("hidden");pb.style.width="10%";pt.textContent=`准备加载 ${imgs.length} 张图片...`;}
  let done=0, totalKb=Math.round(imgs.reduce((a,f)=>a+f.size,0)/1024);
  imgs.forEach(f=>{
    const r=new FileReader();
    r.onprogress=ev=>{if(ev.lengthComputable&&pb&&imgs.length===1){const p=Math.round(ev.loaded/ev.total*100);pb.style.width=p+"%";pt.textContent=`读取图片 ${p}%...`;}};
    r.onload=v=>{
      targetArr.push(v.target.result); done++;
      const pct=Math.round(done/imgs.length*100);
      if(pb){pb.style.width=pct+"%";pt.textContent=done===imgs.length?`✅ 已就绪 ${targetArr.length} 张 (${totalKb} KB)`:`加载中 ${done}/${imgs.length}...`;}
      if(done===imgs.length&&onDone)onDone();
    };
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

/* ==================== V16.30：本地库「用前确保就绪」====================
   旧写法只有 boot() 里的 initDB() 成功那一次才会给 db 赋值，之后 7 个读写函数直接
   db.transaction(...)。initDB 一旦没成功（被别的标签页占着旧版本、无痕模式、
   站点数据被限制、页面刚打开就点「拉取到本机」），db 恒为 null，任何读写都会抛英文的
   Cannot read properties of null (reading 'transaction')，还会被云同步的 catch
   包装成「Supabase 拉取失败」，把「本地库没开」误导成「云端出错」。
   现在改成：每次读写先 await ensureDB()，库没开就开；并发调用只真正打开一次；
   打不开时一律抛中文原因，页面据此区分「本地库」与「网络 / 配置」两类问题。 */
let _dbOpening=null;      /* 正在打开的 Promise（并发调用共享，只真正打开一次） */
let _dbLastErr=null;      /* 上一次打开失败的中文原因，供提示复用 */

/* 统一的本地库错误：中文说明 + ko 分类，页面靠 isDbErr 区分责任方 */
function dbErr(msg,ko){const e=new Error(msg);e.ko=ko||"db";e.zh=1;return e;}
function isDbErr(e){return !!(e&&(e.zh||/^db/.test(String(e.ko||""))));}

/* 浏览器原始错误 → 中文原因（不把英文原文抛给用户） */
function dbWhy(e){
  const n=String((e&&e.name)||"");
  if(n==="QuotaExceededError") return "本地存储空间已满";
  if(n==="NotFoundError") return "本地库里缺少对应的数据表";
  if(n==="InvalidStateError") return "本地库连接已失效（可能被其它标签页或浏览器回收）";
  if(n==="DataCloneError") return "要写入的数据无法被本地库保存";
  if(n==="VersionError") return "本地库版本比当前程序新（旧版本残留）";
  if(n==="SecurityError") return "浏览器拒绝了本站的本地存储权限";
  if(n==="AbortError") return "本地库操作被中断";
  if(n==="UnknownError") return "浏览器底层拒绝了这个数据库操作（常见于无痕模式或存储被限制）";
  return "原因未明";
}

/* 打开一次数据库。ver 传 null 表示不带版本号（版本冲突时降级用它） */
function openDbOnce(ver){
  return new Promise((res,rej)=>{
    let q;
    try{
      if(!window.indexedDB) return rej(dbErr("这个浏览器环境不允许本站使用本地数据库（IndexedDB 不可用，常见于无痕模式或站点数据被禁用）","db_off"));
      q=ver?indexedDB.open(DBN,ver):indexedDB.open(DBN);
    }catch(e){ return rej(dbErr("打不开本地数据库："+dbWhy(e)+"。请允许本站保存站点数据后重新打开页面","db_open")); }
    let done=false;
    const fin=(ok,val)=>{ if(done) return; done=true; clearTimeout(tm); ok?res(val):rej(val); };
    /* 被别的标签页占着旧版本时，有些浏览器 onsuccess / onerror 都不来，必须自己设超时 */
    const tm=setTimeout(()=>fin(false,dbErr("打开本地数据库超时（多半是本站其它标签页还占着旧版本）。请关掉本站其它标签页 / 窗口后重试","db_timeout")),8000);
    q.onupgradeneeded=e=>{
      try{
        const d=e.target.result;
        if(!d.objectStoreNames.contains(ST)) d.createObjectStore(ST,{keyPath:"id"});
        if(!d.objectStoreNames.contains(BK)) d.createObjectStore(BK,{keyPath:"id"});
      }catch(err){}
    };
    q.onblocked=()=>fin(false,dbErr("本地数据库被其它标签页占用（旧版本还没关闭）。请关闭本站其它标签页 / 窗口后重试","db_blocked"));
    q.onsuccess=e=>{
      const d=e.target.result;
      /* 连接被外部关闭（清站点数据 / 其它标签页升级）时清掉全局引用，下次读写会自己重开 */
      d.onversionchange=()=>{ try{d.close();}catch(_){} if(db===d) db=null; };
      d.onclose=()=>{ if(db===d) db=null; };
      fin(true,d);
    };
    q.onerror=e=>{
      const err=e&&e.target&&e.target.error;
      if(err&&err.name==="VersionError") return fin(false,dbErr("本地库版本比当前程序新（旧版本残留）","db_version"));
      fin(false,dbErr("打开本地数据库失败："+dbWhy(err)+"。请检查浏览器是否允许本站保存数据","db_open"));
    };
  });
}

/* 加固版 initDB：同步异常 / 被阻塞 / 超时 / 版本冲突 / 缺表，全部转成中文原因 */
async function initDB(){
  let d=null;
  try{ d=await openDbOnce(2); }
  catch(e){
    /* 版本冲突（旧库版本更高）：不带版本号重开，先把数据用起来，绝不清库 */
    if(e&&e.ko==="db_version") d=await openDbOnce(null);
    else throw e;
  }
  if(!d.objectStoreNames.contains(ST)||!d.objectStoreNames.contains(BK)){
    try{d.close();}catch(_){}
    throw dbErr("本地库结构不完整（缺少工艺单或备份数据表）。可在浏览器设置里清除本站数据后重新打开页面","db_schema");
  }
  db=d; _dbLastErr=null;
  return d;
}

/* 用前确保就绪：已开直接用；正在开就等同一次打开；没开就开 */
function ensureDB(){
  if(db) return Promise.resolve(db);
  if(_dbOpening) return _dbOpening;
  _dbOpening=initDB().then(d=>{_dbOpening=null;hideDbWarn();return d;})
    .catch(e=>{_dbOpening=null;_dbLastErr=e;throw e;});
  return _dbOpening;
}

/* 事务包装：连接在使用中失效（切后台 / 被清数据 / 被浏览器回收）时自动重开一次再试 */
async function withDB(fn){
  const d=await ensureDB();
  try{ return await fn(d); }
  catch(e){
    const n=String((e&&e.name)||"");
    if(n==="InvalidStateError"||n==="TransactionInactiveError"){
      db=null;
      const d2=await ensureDB();
      try{ return await fn(d2); }
      catch(e2){ throw dbErr("本地库读写失败："+dbWhy(e2),"db_io"); }
    }
    if(isDbErr(e)) throw e;
    throw dbErr("本地库读写失败："+dbWhy(e),"db_io");
  }
}

/* 本地库起不来时页面内可见提示：不弹 alert 阻塞，也不中断后面的渲染与事件绑定 */
function showDbWarn(e){
  const msg=(e&&e.message)||"本地数据库没准备好";
  let bar=document.getElementById("dbWarnBar");
  if(!bar){
    bar=document.createElement("div");
    bar.id="dbWarnBar";
    bar.style.cssText="position:sticky;top:0;z-index:1300;background:#fef3c7;border-bottom:1px solid #f59e0b;color:#7c2d12;font-size:12.5px;line-height:1.7;padding:8px 12px;display:flex;gap:10px;align-items:flex-start";
    if(document.body.firstChild) document.body.insertBefore(bar,document.body.firstChild);
    else document.body.appendChild(bar);
  }
  bar.innerHTML=`<div style="flex:1">⚠️ <strong>本地数据库没准备好</strong>，本机工艺单暂时读不出来，云端的「拉取到本机 / 上传」也会失败。<br>
    <span style="color:#92400e">原因：${esc(msg)}</span><br>
    处理建议：关闭本站其它标签页 / 窗口 → 退出无痕模式 → 在浏览器设置里允许本站保存站点数据，然后重新打开页面。</div>
    <button type="button" id="dbWarnOk" style="background:#fff;border:1px solid #f59e0b;border-radius:4px;padding:2px 8px;cursor:pointer;color:#7c2d12">知道了</button>`;
  const ok=document.getElementById("dbWarnOk");
  if(ok) ok.onclick=()=>hideDbWarn();
}
function hideDbWarn(){const b=document.getElementById("dbWarnBar");if(b) b.remove();}

/* 云同步提示分流：本地库没就绪 ≠ Supabase / 网络出错 */
function syncErrText(what,e){
  const m=(e&&e.message)||"未知原因";
  if(isDbErr(e)){
    return `本地数据库没准备好，${what}没能进行。\n\n原因：${m}\n\n处理建议：关闭本站其它标签页 / 窗口、退出无痕模式、允许本站保存站点数据后重试。`;
  }
  return `${what}失败：${m}`;
}
function syncErrCls(e){return isDbErr(e)?"☁️ 本地库未就绪":"☁️ 失败";}

/* 兜底：漏网的本地库异常不弹英文报错，统一转成中文提示 + 顶部横幅 */
window.addEventListener("unhandledrejection",function(ev){
  const e=ev&&ev.reason;
  if(!isDbErr(e)) return;
  showDbWarn(e);
  try{ toast("本地数据库没准备好："+e.message,1); }catch(_){}
  if(ev.preventDefault) ev.preventDefault();
});

/* 7 个读写函数：一律先经 withDB（内部 ensureDB），不再裸用 db */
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
  /* V16.30：本地库起不来不拦后续渲染与事件绑定 —— 顶部挂一条中文说明，页面照样能用 */
  try{ await ensureDB(); }catch(e){ showDbWarn(e); }
  try{ all=sortSheets(await dbAll()); }
  catch(e){ all=[]; if(!document.getElementById("dbWarnBar")) showDbWarn(e); }
  actId=all[0]?.id||null;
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
function loadTxtFile(f,txtId,stId,cb){
  if(!f)return; if(stId)$(stId).textContent=`已读取：${f.name} (${(f.size/1024).toFixed(1)} KB)`;
  const r=new FileReader(); r.onload=v=>{$(txtId).value=v.target.result; if(cb)cb();}; r.readAsText(f,"UTF-8");
}

function togSb(f){const s=$("sb"),b=$("bTogSb"),mk=$("sbMask"),c=typeof f==="boolean"?!f:!s.classList.contains("col");s.classList.toggle("col",c);b.textContent=c?"☰ 目录":"✕ 收起";mk.classList.toggle("on",!c&&window.innerWidth<=900);}
function swV(v,si){cView=v;if(typeof si==="number")shIdx=si;rWs();if(v!=="chat")$("ws").scrollTop=0;}
function setQf(m,b){qF=m;document.querySelectorAll(".qfb button").forEach(x=>x.classList.remove("on"));if(b)b.classList.add("on");rSb();}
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
  el.innerHTML=ls.map(s=>{const cnt=(s.productionRecords||[]).length,hp=(s.lines||[]).length>0,hm=s.paperMachine&&s.paperMachine.enabled,tb=hp&&hm?"全":(hm?"抄纸":"制浆");return `<div class="sit ${s.id===actId?'on':''}" onclick="actId='${esc(s.id)}';shIdx=0;if(window.innerWidth<=900)togSb(0);rSb();rWs()"><div class="sit-t"><span>${esc(s.title)}</span><span class="sit-c">${esc(s.category||"未分类")}</span></div><div class="sit-m"><span>${esc(s.date||"")}·${tb}${s.imageData?" 📷":""}</span><span>${cnt?`<span style="color:var(--pr);font-weight:700">●${cnt}班</span>`:""}</span></div></div>`;}).join("");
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
    ws.innerHTML=`<div class="page" style="min-height:auto;text-align:center;padding:38px 18px"><h2 style="color:var(--p);margin-bottom:8px">造纸工艺云台账 V${window.APP_VERSION||"16.33"}</h2><p style="color:#64748b;margin-bottom:14px">支持拖入/导入数据包、☁️ 云端同步(Supabase/Gist · 防旧盖新)、🤖 AI识图建单、📚 知识库、🧠 双记忆本、📖 经典精读。</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ai" onclick="openGai()">🤖 AI识图</button><button class="btn a" onclick="openQi()">📥 导入数据包</button><button class="btn p" onclick="openCl()">☁️ 云同步拉取</button><button class="btn pu" onclick="openMem()">🧠 打开记忆本</button><button class="btn te" onclick="location.href='reader.html'">📖 经典精读</button></div></div>`;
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
    ws.innerHTML=`<div class="jc no-print"><span>🏭 ${recs.length?`已关联 <strong>${recs.length} 班</strong>生产（最新: ${esc(recs[0].date)} ${esc(recs[0].shift)}）`:`暂无生产`} ｜ 🔮 <strong>${da.predict.length} 条</strong>纸病预警</span><div style="display:flex;gap:5px;flex-wrap:wrap">${recs.length?`<button class="btn pr" onclick="swV('production',0)">实际生产 →</button>`:`<button class="btn pr" onclick="openProd(null)">+ 补录生产</button>`}<button class="btn pm" onclick="openCo()">🔄 改纸分析</button><button class="btn" style="border-color:#0369a1;color:#0369a1" onclick="openRole()">👷 岗位分析</button><button class="btn ai" onclick="swV('chat')">💬 问AI</button></div></div>${p1}${p2}`;
    return;
  }

  if(cView==="production"){
    if(!recs.length){ws.innerHTML=`<div class="jc no-print"><span>暂无实际生产台账${(s.aiCraft||[]).length?"（已有 AI 识别工艺要素）":""}。</span><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn" onclick="swV('process')">← 返回标准工艺</button><button class="btn pr" onclick="openProd(null)">+ 新增班次</button><button class="btn ai" onclick="openGai()">🤖 AI识图补录</button></div></div>${(s.aiCraft||[]).length?`<div class="page"><header class="dh prh"><div><h1>${esc(s.title)} · AI 识别要素</h1><div class="dhs">识别结果已按字段逐项入栏</div></div><div class="dhm">关联：<strong>${esc(s.title)}</strong></div></header>${aiCraftHtml(s)}</div>`:""}`;return;}
    if(shIdx>=recs.length) shIdx=0;
    const pills=`<button class="sp ${shIdx===-1?'on':''}" onclick="swV('production',-1)">📊 多班次对比(${recs.length})</button>`+recs.map((r,i)=>`<button class="sp ${shIdx===i?'on':''}" onclick="swV('production',${i})">${i===0?"🆕 ":""}${esc(r.label||(r.date+" "+r.shift))}</button>`).join("");
    if(shIdx===-1){
      const rows=recs.filter(r=>r.pmSummary||r.labResults||r.pulpLog).map(r=>{const p=r.pmSummary||{},l=r.labResults||{};return `<tr><td><strong>${esc(r.date)} ${esc(r.shift)}</strong><br><span style="font-size:11px;color:#64748b">${esc(r.grade)}</span></td><td class="cc">${esc(p.speed||"—")}</td><td>${esc(p.calender||"—")}<br><span style="font-size:11px;color:#64748b">${esc(p.coat||"")}</span></td><td class="cc">${esc(p.moisture||l.moisture||"—")}<br>厚:${esc(p.thickness||"—")}</td><td class="cc">${esc(l.foldCD||"—")}/${esc(l.foldMD||"—")}</td><td class="cc"><strong>${esc(l.bond||"—")}</strong></td><td>正:${esc(l.pickTop||"—")}<br>反:${esc(l.pickBot||"—")}</td></tr>`;}).join("");
      ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账（已自动按最新日期班次排序）</strong><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn pr" onclick="openProd(null)">+ 新增班次</button>${recs.length>1?`<button class="btn te" onclick="openMergeProd()">🔗 合并制浆+纸机</button>`:""}<button class="btn" onclick="swV('process')">← 返回工艺</button><button class="btn pm" onclick="swV('analysis')">纸病预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(s.title)} · 多班次横向对比（最新在上）</h1></div><div class="dhm">对比：<strong>${recs.length} 班</strong></div></header><div class="tw wide"><table class="prt"><thead><tr><th>日期/班组</th><th>网速</th><th>压光/涂布</th><th>水分/厚度</th><th>耐折</th><th>结合</th><th>表强</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      return;
    }
    const r=recs[shIdx], mr=chkMatch(s,r.date,r.grade), p=r.pmSummary, g=r.pulpLog, l=r.labResults;
    const wrap="white-space:normal;word-break:break-word;overflow-wrap:anywhere";
    const pH=p?`<div class="st prt"><span>一、纸机运行记录</span><span class="bpr">${esc(p.speed||"")}</span></div><div class="kg"><div class="kb"><div class="kl">网速/卷曲</div><div class="kv">${esc(p.speed||"—")}</div></div><div class="kb"><div class="kl">涂布/浓度</div><div class="kv">${esc(p.coat||"—")}</div></div><div class="kb"><div class="kl">水分(原/成)</div><div class="kv">${esc(p.moisture||"—")}</div></div><div class="kb"><div class="kl">厚度(原/成)</div><div class="kv">${esc(p.thickness||"—")}</div></div></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>压光</strong></td><td style="width:34%;${wrap}">${esc(p.calender||"—")}</td><td class="cc" style="width:16%"><strong>定量</strong></td><td style="width:34%;${wrap}">${esc(p.basisWt||"—")}</td></tr><tr><td class="cc"><strong>压榨线压</strong></td><td colspan="3" style="${wrap}">${esc(p.press||"—")}</td></tr><tr><td class="cc"><strong>施胶棒</strong></td><td style="${wrap}">${esc(p.rod||"—")}</td><td class="cc"><strong>各浆浓度</strong></td><td style="${wrap}">${esc(p.plyConc||"—")}</td></tr><tr><td class="cc"><strong>助剂稀释</strong></td><td colspan="3" style="${wrap}">${esc(p.additives||"—")}</td></tr><tr><td class="cc"><strong>烘缸温压</strong></td><td colspan="3" style="${wrap}">${esc(p.dryers||"—")}</td></tr>${p.note?`<tr><td class="cc"><strong>备注</strong></td><td colspan="3" style="${wrap}">${esc(p.note)}</td></tr>`:""}</tbody></table></div>${(r.pmLayers||[]).length?`<div class="tw wide"><table class="prt"><thead><tr><th>层</th><th>配比</th><th>绝干</th><th>定量/流</th><th>浆网/头</th><th>电/频</th><th>pH</th><th>铝</th><th>PID</th><th>松香</th><th>刀口</th><th>消泡</th></tr></thead><tbody>${r.pmLayers.map(x=>`<tr><td class="cc" data-l="层"><strong>${esc(x.layer)}</strong></td><td data-l="配比">${esc(x.ratio)}</td><td class="mn" data-l="绝干">${esc(x.dry)}</td><td class="mn" data-l="定量/流">${esc(x.wtFlow)}</td><td class="mn" data-l="浆网/头">${esc(x.jwHead)}</td><td class="mn" data-l="电/频">${esc(x.currFreq)}</td><td class="cc" data-l="pH">${esc(x.ph)}</td><td class="cc" data-l="铝">${esc(x.alum)}</td><td class="mn" data-l="PID">${esc(x.pid)}</td><td class="cc" data-l="松香">${esc(x.rosin)}</td><td class="mn" data-l="刀口">${esc(x.blade)}</td><td class="cc" data-l="消泡">${esc(x.defoam)}</td></tr>`).join("")}</tbody></table></div>`:""}`:"";
    const gH=g?`<div class="st prt"><span>二、制浆记录</span></div><div class="tw wide"><table class="prt rf"><thead><tr><th>浆线</th><th>原料与切换</th><th>功率</th><th>能耗</th><th>流量</th><th>游离度</th></tr></thead><tbody>${(g.refining||[]).map(rf=>`<tr><td class="cc" data-l="浆线"><strong>${esc(rf.line)}</strong></td><td data-l="原料与切换">${esc(rf.pulp)}</td><td class="mn" data-l="功率">${esc(rf.power)}</td><td class="mn" data-l="能耗">${esc(rf.energy)}</td><td class="mn" data-l="流量">${esc(rf.flow)}</td><td class="mn" data-l="游离度">${esc(rf.csfStd)}</td></tr>`).join("")}</tbody></table></div>${(g.ratioTimeline||[]).length?`<div class="nb prb"><h3>配比调整时间轴</h3><ul>${g.ratioTimeline.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}`:"";
    const lH=l?`<div class="st prt"><span>三、物性实测与结论</span></div><div class="tw"><table class="prt"><tbody><tr><td class="cc" style="width:16%"><strong>耐折</strong></td><td style="width:34%;${wrap}"><strong>${esc(l.foldCD||"—")}｜${esc(l.foldMD||"—")}</strong></td><td class="cc" style="width:16%"><strong>结合力</strong></td><td style="width:34%;${wrap}"><strong>${esc(l.bond||"—")}</strong></td></tr><tr><td class="cc"><strong>挺度</strong></td><td style="${wrap}">${esc(l.stiffCD||"—")}｜${esc(l.stiffMD||"—")}</td><td class="cc"><strong>水/压</strong></td><td style="${wrap}">${esc(l.moisture||"—")}｜${esc(l.pressure||"—")}</td></tr><tr><td class="cc"><strong>表强</strong></td><td colspan="3" style="${wrap}">正:<strong>${esc(l.pickTop||"—")}</strong> ｜ 反:<strong>${esc(l.pickBot||"—")}</strong></td></tr><tr><td class="cc"><strong>色相</strong></td><td colspan="3" style="${wrap}">${esc(l.color||"—")}</td></tr></tbody></table></div>${l.shiftInsight?`<div class="ac field" style="margin-top:8px"><h4>本班分析结论</h4><ul>${cleanList(String(l.shiftInsight).split(/\n|[；;]/)).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}`:"";
    ws.innerHTML=`<div class="shb no-print"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><strong style="color:var(--pr)">🏭 实际生产台账（最新排最前）</strong><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn pr" onclick="openProd(null)">+ 新增</button>${recs.length>1?`<button class="btn te" onclick="openMergeProd()">🔗 合并制浆+纸机</button>`:""}<button class="btn" onclick="openProd(${shIdx})">编辑</button><button class="btn d" onclick="delProd(${shIdx})">删除</button><button class="btn" onclick="swV('process')">← 工艺</button><button class="btn pm" onclick="swV('analysis')">预测</button></div></div><div class="shp">${pills}</div></div><div class="page"><header class="dh prh"><div><h1>${esc(r.date)} ${esc(r.shift)} · 生产台账</h1><div class="dhs">${esc(r.grade)}</div></div><div class="dhm">关联：<strong>${esc(s.title)}</strong></div></header><div class="mb ${mr.ok?'ok':'w'}">${esc(mr.msg)}</div>${pH}${aiCraftHtml(s)}${gH}${lH}</div>`;
    return;
  }

  const anaRaw=(s.analysis||[]).map((c,origIdx)=>({...c,_origIdx:origIdx}));
  const allCards=[...anaRaw,...prodAnalysisCards(s).map(c=>({...c,_origIdx:-1}))].sort((a,b)=>
    dateKey(b.createdAt||b.title).localeCompare(dateKey(a.createdAt||a.title))
  );
  const cds=allCards.map((c,i)=>{
    const tm=c.createdAt||s.date||"历史分析";
    const cTitle=String(c.title||"").replace(/^🏭\s*\d{4}-\d{2}-\d{2}\s*/,"🏭 ");
    const delBtn=c._origIdx>=0?`<button class="btn d no-print" style="padding:1px 7px;font-size:11px" onclick="delAnaCard(${c._origIdx})" title="只删除这一条分析卡片，不会删除生产台账里的班次记录">🗑️ 删除</button>`:"";
    return `<div class="ac ${esc(c.type||(i===0?"engine":(i===1?"linkage":(i===2?"control":"field"))))}"><h4><span><span class="time-tag">🕒 ${esc(tm)}</span>${esc(cTitle)}</span>${delBtn}</h4><ol class="acl">${(c.items||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`;
  }).join("");
  ws.innerHTML=`<div class="jc no-print"><span>🔍 动态引擎实时预测 + 历次分析（最新在最前）</span><div style="display:flex;gap:5px;flex-wrap:wrap"><button class="btn ai" id="reanaBtn" onclick="reanalyzeSheet()">🔄 AI更新分析</button><button class="btn a" onclick="openQi()">📥 导入分析JSON</button><button class="btn" style="border-color:#0369a1;color:#0369a1" onclick="openRole()">👷 岗位分析</button><button class="btn pu" onclick="openDf()">🩺 纸病百科</button></div></div><div class="page"><header class="dh pmh"><div><h1>${esc(s.title)} · 动态分析与纸病预测</h1><div class="dhs">实时引擎趋势研判 + 按时间倒序的历史分析追踪</div></div><div class="dhm">分析卡片 <strong>${allCards.length} 项</strong></div></header><div class="ac risk"><h4><span class="time-tag">🕒 实时</span>🔮 动态纸病与趋势风险预测</h4><ul>${da.predict.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac control"><h4><span class="time-tag">🕒 实时</span>🧪 湿部化工与助剂评估</h4><ul>${da.chem.map(t=>`<li>${t}</li>`).join("")}</ul></div><div class="ac engine"><h4><span class="time-tag">🕒 实时</span>⚙️ 制浆配比与磨浆研判</h4><ul>${da.pulp.map(t=>`<li>${t}</li>`).join("")}</ul></div>${cds}</div>`;
}

// 纸病、改纸、插件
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
function runAllPlgs(){const on=getPlgs().filter(p=>p.on!==false);if(!on.length)return;const bad=[];on.forEach(p=>{try{new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});plgLog(p.name,null);}catch(e){plgLog(p.name,e);bad.push(p.name);console.error("插件错:"+p.name,e);}});if(bad.length)toast("⚠ 插件执行出错："+bad.join("、"));}
function openPlg(){rPlgL();$("plgM").classList.remove("hidden");}
function rdPlgF(e){const f=e.target.files[0];if(!f)return;loadTxtFile(f,"plgTxt",null,addPlgTxt);e.target.value="";}
function plgUid(){return "plg_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function normPlg(p){if(!p||typeof p!=="object"||Array.isArray(p))return null;const name=String(p.name||"").trim(),code=String(p.code||"");if(!name||!code)return null;return{...p,id:String(p.id||plgUid()),name,code,on:p.on!==false,desc:String(p.desc||""),createdAt:p.createdAt||new Date().toLocaleString()};}
function addPlgTxt(){let raw;try{raw=JSON.parse(strip($("plgTxt").value));}catch(e){return alert("格式错："+e.message);}const arr=Array.isArray(raw)?raw:[raw];const ok=[],bad=[];arr.forEach(x=>{const n=normPlg(x);n?ok.push(n):bad.push(x&&x.name?String(x.name):"未命名");});if(!ok.length)return alert("格式错：插件必须包含 name 与 code 字段"+(bad.length?"（问题条目："+bad.join("、")+"）":""));const ls=getPlgs();const byId=new Map(ls.map(p=>[p.id,p])),byName=new Map(ls.map(p=>[p.name,p]));let a=0,u=0;ok.forEach(p=>{const hit=byId.get(p.id)||byName.get(p.name);if(hit){u++;const m={...hit,...p,id:hit.id,createdAt:hit.createdAt||p.createdAt,on:true};byId.set(hit.id,m);byName.delete(hit.name);byName.set(m.name,m);}else{a++;byId.set(p.id,p);byName.set(p.name,p);}});svPlgs([...byId.values()]);$("plgTxt").value="";rPlgL();runAllPlgs();try{autoP();}catch(e){}toast("✅ 插件已安装：新增 "+a+" 个"+(u?"，更新 "+u+" 个同名插件":"")+(bad.length?"，跳过 "+bad.length+" 条":""));}
function plgSync(){try{if((getCl().auto&&hasCl())||(getSb().auto&&hasSb()))autoP();}catch(e){}}
function togPlg(id){svPlgs(getPlgs().map(p=>p.id===id?{...p,on:p.on===false}:p));rPlgL();runAllPlgs();plgSync();const p=getPlgs().find(x=>x.id===id);toast(p?(p.on===false?"已停用《"+p.name+"》":"已启用《"+p.name+"》"):"已切换插件状态");}
function delPlg(id){const p=getPlgs().find(x=>x.id===id||x.name===id);if(!confirm("卸载"+(p?"《"+p.name+"》":"该插件")+"？"))return;svPlgs(getPlgs().filter(x=>x.id!==id&&x.name!==id));rPlgL();runAllPlgs();plgSync();toast("已卸载"+(p?"《"+p.name+"》":""));}
function rPlgL(){const ls=getPlgs();$("plgList").innerHTML=ls.length?ls.map(p=>`<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div><strong>${esc(p.name)}</strong><div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div><button class="btn" onclick="togPlg('${esc(p.id)}')">${p.on===false?"启用":"停用"}</button> <button class="btn d" onclick="delPlg('${esc(p.id)}')">卸载</button></div></div>`).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>";}

/* ============ 统一云同步 (Supabase + Gist/REST) + 版本防覆盖守卫 & 智能合并 ============ */
function getCl(){return{mode:localStorage.getItem("cl_m")||"gist",token:localStorage.getItem("cl_t")||"",gistId:localStorage.getItem("cl_g")||"",url:localStorage.getItem("cl_u")||"",key:localStorage.getItem("cl_k")||"",auto:localStorage.getItem("cl_a")==="1"};}
function hasCl(){const c=getCl();return c.mode==="gist"?!!(c.token&&c.gistId):!!c.url;}
function getSb(){try{const c=JSON.parse(localStorage.getItem("sbx_cfg_v1")||"{}");return{url:String(c.url||"").trim(),key:String(c.key||"").trim(),table:String(c.table||"kv").trim()||"kv",docId:String(c.docId||"default").trim()||"default",auto:!!c.auto,syncPlg:!!c.syncPlg};}catch(e){return{url:"",key:"",table:"kv",docId:"default",auto:false,syncPlg:false};}}
function hasSb(){const c=getSb();return !!(c.url&&c.key);}
function sbRestBase(u){return String(u||"").trim().replace(/\/rest\/v1\/?$/i,"").replace(/\/+$/,"");}
function sbHeaders(k,extra){return {"apikey":k,"Authorization":"Bearer "+k,"Content-Type":"application/json",...(extra||{})};}

/* ==== 轻量版本探测闸门（V16.20）：先问云端「版本标识有没有变」，没变就不下载云端全量数据 ====
   返回 {hit:true,prov,ver,data}：命中，云端与本地基线一致；
   返回 null：探测不可比（无基线 / 云端有变动 / 探测失败），调用方继续走原来的全量 GET 比对，功能不中断；
   data 只在 Gist 条件请求回 200 时才有（响应体本来就要下载，顺手复用，避免同一份内容请求两次）。 */
async function cloudProbeGate(prov){
  try{
    const S=window.SOP_SYNC; if(!S||typeof S.probe!=="function") return null;
    const pb=await S.probe();
    if(!pb||!pb.ok||!pb.ver) return null;
    const bv=S.baseVer(pb.prov);
    if(!bv||bv!==pb.ver) return null;
    return {hit:true,prov:pb.prov,ver:pb.ver,data:pb.data||null};
  }catch(e){ return null; }
}
/* 记录 / 读取本次同步是「探测命中·未拉取」还是「已拉取」，供同步状态区展示，不弹 alert 打断 */
function setProbeNote(t){try{localStorage.setItem("cl_probe_last",t||"");}catch(e){}}
function getProbeNote(){try{return localStorage.getItem("cl_probe_last")||"";}catch(e){return "";}}

function getDeviceId(){
  let id=localStorage.getItem("sop_device_id");
  if(!id){id="dev_"+Math.random().toString(36).slice(2,7);localStorage.setItem("sop_device_id",id);}
  return id;
}
function getDeviceLabel(){
  const ua=navigator.userAgent||"";
  const kind=/Mobile|Android|iPhone|iPad/i.test(ua)?(/iPhone|iPad/i.test(ua)?"iOS设备":"手机端"):"电脑端";
  return `${kind}(${getDeviceId().slice(-4)})`;
}
function getCloudBase(prov){
  try{return JSON.parse(localStorage.getItem("sop_cloud_base_"+prov)||"null");}catch(e){return null;}
}
function setCloudBase(prov,bd){
  if(!bd||typeof bd!=="object") return;
  const rev=bd.rev||(bd.ts?String(bd.ts):"");
  localStorage.setItem("sop_cloud_base_"+prov,JSON.stringify({rev,ts:bd.ts||Date.now(),time:bd.timeStr||nowStr(),device:bd.device||""}));
}
function isCloudConflict(prov,cloudData){
  if(!cloudData||typeof cloudData!=="object") return false;
  const cSheets=Array.isArray(cloudData)?cloudData:(cloudData.sheets||[]);
  if(!cSheets.length&&!cloudData.ts&&!cloudData.rev) return false;
  const base=getCloudBase(prov);
  if(!base) return true; // 本机从未同步过该云端但云端已有数据：提醒确认防误覆盖
  const cRev=cloudData.rev||(cloudData.ts?String(cloudData.ts):"");
  if(cRev&&base.rev&&cRev===base.rev) return false;
  if(cloudData.ts&&base.ts&&cloudData.ts<=base.ts) return false;
  return true;
}

function smartMergeBundles(loc,cld){
  const merged={...cld,...loc,__bundle:1,ts:Date.now(),timeStr:nowStr(),device:getDeviceLabel(),rev:Date.now().toString(36)+"_"+getDeviceId()};
  /* 记忆本（含阅读记忆）与学以致用打卡：按条目 updatedAt 后写胜出合并，两边改的都不丢 */
  ["memories","checkins"].forEach(k=>{
    try{
      if(window.SOP_SYNC&&typeof SOP_SYNC.mergeArr==="function") merged[k]=SOP_SYNC.mergeArr(loc[k]||[],cld[k]||[],["id"]).list;
      else merged[k]=(loc[k]&&loc[k].length)?loc[k]:(cld[k]||merged[k]);
    }catch(e){}
  });
  const arrOf=d=>Array.isArray(d)?d:(Array.isArray(d?.sheets)?d.sheets:[]);
  const lMap=new Map(arrOf(loc).filter(x=>x&&x.id).map(x=>[x.id,x]));
  const cMap=new Map(arrOf(cld).filter(x=>x&&x.id).map(x=>[x.id,x]));
  const allIds=new Set([...lMap.keys(),...cMap.keys()]);
  const outSheets=[];
  allIds.forEach(id=>{
    const a=lMap.get(id), b=cMap.get(id);
    if(!a){outSheets.push(b);return;}
    if(!b){outSheets.push(a);return;}
    const newer=((a.updatedAt||0)>=(b.updatedAt||0))?{...a}:{...b};
    const older=((a.updatedAt||0)>=(b.updatedAt||0))?b:a;
    /* 合并两边各自录入的生产班次（按 id 或 日期|班次 去重，互补字段合并） */
    const recMap=new Map();
    const putRec=r=>{
      if(!r) return;
      const k=(typeof aiRecKey==="function"&&r.date&&r.shift)?aiRecKey(r):(r.id||Math.random().toString(36));
      const ex=recMap.get(k);
      if(!ex){recMap.set(k,{...r});return;}
      if(typeof mergeProdRec==="function"&&typeof prodGapInfo==="function"&&prodGapInfo(ex,r).canMerge){
        const base=(ex.updatedAt||0)>=(r.updatedAt||0)?ex:{...r};
        const inc=(ex.updatedAt||0)>=(r.updatedAt||0)?r:ex;
        mergeProdRec(base,inc); recMap.set(k,base);
      }else if((r.updatedAt||0)>(ex.updatedAt||0)){
        recMap.set(k,{...r});
      }
    };
    (newer.productionRecords||[]).forEach(putRec);
    (older.productionRecords||[]).forEach(putRec);
    newer.productionRecords=[...recMap.values()];
    /* 合并两边分析卡片 */
    const anaMap=new Map();
    [...(newer.analysis||[]),...(older.analysis||[])].forEach(c=>{
      if(!c) return;
      const k=(c.title||"")+"|"+(c.createdAt||"");
      if(!anaMap.has(k)) anaMap.set(k,c);
    });
    newer.analysis=[...anaMap.values()];
    /* 合并 aiCraft */
    const acMap=new Map();
    [...(older.aiCraft||[]),...(newer.aiCraft||[])].forEach(r=>{if(r&&r.item)acMap.set(r.item,r);});
    if(acMap.size) newer.aiCraft=[...acMap.values()];
    newer.updatedAt=Math.max(a.updatedAt||0,b.updatedAt||0,Date.now());
    outSheets.push(sortSheetData(newer));
  });
  merged.sheets=sortSheets(outSheets);

  const unionBy=(arr1,arr2,keyFn)=>{
    const m=new Map();
    [...(arr2||[]),...(arr1||[])].forEach(x=>{
      if(!x) return;
      const k=keyFn(x); if(!k) return;
      const ex=m.get(k);
      if(!ex||(x.updatedAt||0)>=(ex.updatedAt||0)) m.set(k,x);
    });
    return [...m.values()];
  };
  merged.memories=unionBy(loc.memories,cld.memories,x=>x.id||x.title);
  merged.wetChem=unionBy(loc.wetChem,cld.wetChem,x=>x.id||x.name);
  merged.defects=unionBy(loc.defects,cld.defects,x=>x.n||x.id);
  merged.plugins=unionBy(loc.plugins,cld.plugins,x=>x.id||x.name);
  merged.chatSessions=unionBy(loc.chatSessions,cld.chatSessions,x=>x.id);
  if(loc.kbArticles||cld.kbArticles) merged.kbArticles=unionBy(loc.kbArticles,cld.kbArticles,x=>x.id||x.title);
  if(loc.pulpWiki||cld.pulpWiki) merged.pulpWiki=unionBy(loc.pulpWiki,cld.pulpWiki,x=>x.id||x.name);
  if(loc.readerBookmarks||cld.readerBookmarks) merged.readerBookmarks=unionBy(loc.readerBookmarks,cld.readerBookmarks,x=>x.id);
  if(loc.readerProgress||cld.readerProgress){
    const rp={...(cld.readerProgress||{})};
    Object.keys(loc.readerProgress||{}).forEach(k=>{
      if(!rp[k]||(loc.readerProgress[k].updatedAt||0)>(rp[k].updatedAt||0)) rp[k]=loc.readerProgress[k];
    });
    merged.readerProgress=rp;
  }
  return merged;
}

/* 两边都有改动时的自动合并：按条目 updatedAt 后写胜出，合并结果直接上传，界面提示合并了几处 */
async function autoMergeCloud(prov,cloudData){
  const bd=mkBundle(await dbAll(),prov);
  const merged=smartMergeBundles(bd,cloudData);
  _cloudPendingConflict=null;   /* 已合并，清掉"待处理冲突"标记，避免同步中心一直挂着红条 */
  let conflict=0;
  try{
    if(window.SOP_SYNC){
      ["memories","checkins"].forEach(k=>{conflict+=SOP_SYNC.mergeArr(bd[k]||[],cloudData[k]||[],["id"]).conflict;});
    }
  }catch(e){}
  await saveSyncBackup(prov,"自动合并前本机备份",true);
  await dbClearAll();
  await applyBundle(merged,true);
  setCloudBase(prov,merged);
  if(prov==="supabase") await sbPush(0,{force:true,overrideBundle:merged});
  else await pushCl(0,{force:true,overrideBundle:merged});
  setClB("☁️ 已同步","pm");
  toast(`🤝 两边都有改动，已按条目更新时间合并${conflict?`（冲突 ${conflict} 处）`:""}并上传，两台设备都不丢` ,1);
  if(!$("clM")||!$("clM").classList.contains("hidden")) try{openCl();}catch(e){}
  return merged;
}
function openCloudConflictModal(prov,cloudData,localData){
  _cloudPendingConflict={prov,cloudData,localData};
  let m=$("clConfM");
  if(!m){
    m=document.createElement("div"); m.id="clConfM"; m.className="mbk hidden"; m.style.zIndex="1200";
    m.innerHTML=`<div class="md" style="max-width:660px">
      <div class="mdh" style="background:#b91c1c"><h3>⚠️ 检测到云端有其他设备的新版本（防旧盖新）</h3><button class="mdc" onclick="cls('clConfM')">✕</button></div>
      <div class="mdb" id="clConfBody"></div>
    </div>`;
    document.body.appendChild(m);
  }
  const cSheets=Array.isArray(cloudData)?cloudData:(cloudData?.sheets||[]);
  const lSheets=localData?.sheets||[];
  const base=getCloudBase(prov);
  const cTime=cloudData?.timeStr||(cloudData?.ts?new Date(cloudData.ts).toLocaleString():"未知时间");
  const cDev=cloudData?.device||"另一台设备";
  $("clConfBody").innerHTML=`
    <div class="mb w">为防止旧设备误覆盖最新内容，系统已拦截本次直接上传。请核对两边状态后选择处理方式：</div>
    <div class="fg">
      <div class="cbx" style="border-color:#0284c7;background:#f0f9ff">
        <strong style="color:#0369a1">☁️ 云端当前版本</strong>
        <div style="font-size:12.5px;margin-top:5px;line-height:1.7">
          来源：<strong>${esc(cDev)}</strong><br>
          时间：<strong>${esc(cTime)}</strong><br>
          工艺单：<strong>${cSheets.length} 份</strong> ｜ 记忆：<strong>${(cloudData?.memories||[]).length} 条</strong>
        </div>
      </div>
      <div class="cbx" style="border-color:#d97706;background:#fffbeb">
        <strong style="color:#92400e">📱 本机当前版本</strong>
        <div style="font-size:12.5px;margin-top:5px;line-height:1.7">
          上次基准：<strong>${esc(base?base.time:"本机尚未拉取过")}</strong><br>
          当前设备：<strong>${esc(getDeviceLabel())}</strong><br>
          工艺单：<strong>${lSheets.length} 份</strong> ｜ 记忆：<strong>${(localData?.memories||[]).length} 条</strong>
        </div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
      <button class="btn pm" style="padding:10px;font-size:13px" onclick="resolveCloudConflict('merge')">🤝 智能合并两边新增与修改，再上传（推荐 · 两台设备都不丢）</button>
      <button class="btn a" style="padding:9px" onclick="resolveCloudConflict('pull')">⬇️ 放弃本机本次改动，拉取云端最新覆盖本机（本机先存备份）</button>
      <button class="btn d" style="padding:8px" onclick="resolveCloudConflict('force')">⬆️ 确定以本机为准，强制覆盖云端（云端仍保留上一版备份）</button>
    </div>`;
  m.classList.remove("hidden");
}

async function resolveCloudConflict(action){
  const ctx=_cloudPendingConflict; if(!ctx) return;
  const {prov,cloudData,localData}=ctx;
  cls("clConfM");
  if(action==="pull"){
    await saveSyncBackup(prov,"拉取云端新版前本机保护备份",true);
    await dbClearAll();
    const cnt=await applyBundle(cloudData,prov==="supabase"?getSb().syncPlg:true);
    setCloudBase(prov,cloudData);
    _cloudPendingConflict=null;
    localStorage.setItem("cl_ls",(prov==="supabase"?"SB":"Gist")+"拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm");
    if(!$("clM").classList.contains("hidden")) openCl();
    toast(`✅ 已拉取云端最新 (${cnt}份)`);
    return;
  }
  if(action==="merge"){
    await saveSyncBackup(prov,"智能合并前本机备份",true);
    const merged=smartMergeBundles(localData,cloudData);
    await dbClearAll();
    await applyBundle(merged,true);
    _cloudPendingConflict=null;
    if(prov==="supabase") await sbPush(0,{force:true,overrideBundle:merged});
    else await pushCl(0,{force:true,overrideBundle:merged});
    if(!$("clM").classList.contains("hidden")) openCl();
    toast("✅ 已智能合并两台设备数据并上传云端");
    return;
  }
  if(action==="force"){
    _cloudPendingConflict=null;
    if(prov==="supabase") await sbPush(0,{force:true});
    else await pushCl(0,{force:true});
    if(!$("clM").classList.contains("hidden")) openCl();
  }
}

function setClB(t,cls){const b=$("bCl");if(b){b.textContent=t;if(cls)b.className="btn "+cls;}}
function updClBtn(){
  if(_cloudPendingConflict){setClB("☁️ 云端有新版","d");return;}
  if(hasSb()||hasCl()){const ls=localStorage.getItem("cl_ls");setClB(ls?"☁️ 已同步":"☁️ 云同步",ls?"pm":"p");}else setClB("☁️ 云同步","p");
}
function togCl(){const m=$("clMd").value;$("clGB").classList.toggle("hidden",m!=="gist");$("clCB").classList.toggle("hidden",m==="gist");$("bCG").classList.toggle("hidden",m!=="gist");}

function mkBundle(sheets,src){
  /* 统一数据包：台账 + 双记忆本 + 学以致用打卡 + AI 配置密文 + 阅读进度/书签/阅读设置
     注意：AI 配置只带 sop_gai_cfg_enc（AES 密文），明文 Key 永远不上云 */
  const bd={__bundle:1,__src:src||"app",ts:Date.now(),timeStr:nowStr(),device:getDeviceLabel(),rev:Date.now().toString(36)+"_"+getDeviceId(),sheets,
    plugins:getPlgs(),
    wetChem:JSON.parse(localStorage.getItem("sop_wet_chem_data")||"[]"),
    defects:JSON.parse(localStorage.getItem("sop_dfs")||"[]"),
    chatSessions:JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]"),
    memories:JSON.parse(localStorage.getItem("sop_memories")||"[]"),
    checkins:JSON.parse(localStorage.getItem("sop_checkins_v1")||"[]"),
    aiCfgEnc:localStorage.getItem("sop_gai_cfg_enc")||"",
    readerProgress:JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}"),
    readerBookmarks:JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]"),
    readerCfg:JSON.parse(localStorage.getItem("sop_reader_cfg_v1")||"{}"),
    ver:(window.APP_VERSION||"")};
  try{ bd.fp=(window.SOP_SYNC&&typeof window.SOP_SYNC.fp==="function")?window.SOP_SYNC.fp(bd):""; }catch(e){ bd.fp=""; }
  return bd;
}
async function applyBundle(data,syncPlugins=true){
  const ls=Array.isArray(data)?data:(data&&data.sheets?data.sheets:[]);
  for(const it of ls) if(it&&it.id&&it.title) await dbPut(sortSheetData(it));
  if(data&&data.__bundle){
    if(syncPlugins&&Array.isArray(data.plugins)){svPlgs(data.plugins);runAllPlgs();}
    if(Array.isArray(data.wetChem)) localStorage.setItem("sop_wet_chem_data",JSON.stringify(data.wetChem));
    if(Array.isArray(data.defects)) localStorage.setItem("sop_dfs",JSON.stringify(data.defects));
    if(Array.isArray(data.chatSessions)) localStorage.setItem("sop_chat_sessions",JSON.stringify(data.chatSessions));
    /* 记忆本（含阅读记忆）与打卡：按条目 updatedAt 后写胜出合并，两台设备都改过也不互相覆盖 */
    if(Array.isArray(data.memories)) sopMergeLocalArr("sop_memories",data.memories,"id");
    if(Array.isArray(data.checkins)) sopMergeLocalArr("sop_checkins_v1",data.checkins,"id");
    /* AI 配置：只回填密文（AES），本机已有配置时以本机为准，避免把设备专属设置覆盖掉 */
    if(typeof data.aiCfgEnc==="string"&&data.aiCfgEnc){
      try{
        if(!localStorage.getItem("sop_gai_cfg_enc")){
          localStorage.setItem("sop_gai_cfg_enc",data.aiCfgEnc);
          if(typeof refreshAiCfgEncCache==="function") refreshAiCfgEncCache();
          /* 新设备上本机还没有明文配置时，用同一个 PIN 把云端密文解密还原 */
          if(typeof restoreAiCfgFromEnc==="function"){try{restoreAiCfgFromEnc(false);}catch(e){}}
        }
      }catch(e){}
    }
    /* 精读进度 / 书签 / 阅读设置：换设备也能接着上次那一页看 */
    try{
      if(data.readerProgress&&typeof data.readerProgress==="object"){
        const cur=JSON.parse(localStorage.getItem("sop_reader_progress_v1")||"{}");
        Object.keys(data.readerProgress).forEach(k=>{
          const a=cur[k], b=data.readerProgress[k];
          if(!a || (b&&(b.updatedAt||0)>(a.updatedAt||0))) cur[k]=b;
        });
        localStorage.setItem("sop_reader_progress_v1",JSON.stringify(cur));
      }
      if(Array.isArray(data.readerBookmarks)&&data.readerBookmarks.length){
        const cur=JSON.parse(localStorage.getItem("sop_reader_bookmarks_v1")||"[]");
        const seen=new Set(cur.map(x=>x.id));
        data.readerBookmarks.forEach(b=>{ if(b&&b.id&&!seen.has(b.id)){ cur.push(b); seen.add(b.id); } });
        localStorage.setItem("sop_reader_bookmarks_v1",JSON.stringify(cur));
      }
      if(data.readerCfg&&typeof data.readerCfg==="object"&&!localStorage.getItem("sop_reader_cfg_v1")){
        localStorage.setItem("sop_reader_cfg_v1",JSON.stringify(data.readerCfg));
      }
    }catch(e){}
    /* 记录本次同步基准指纹，下次同步前用来判断「只有哪边改过」 */
    if(data.fp){ try{ localStorage.setItem("sop_fp_base",data.fp); localStorage.setItem("sop_fp_local",data.fp); }catch(e){} }
  }
  all=sortSheets(await dbAll());
  if(!all.some(x=>x.id===actId)) actId=all[0]?.id||null;
  rSb(); rWs();
  return ls.length;
}

async function saveSyncBackup(source,label,force){
  try{
    const sheets=await dbAll();
    const prevList=await bkAll(), prevBk=prevList[0];
    if(!force&&prevBk&&prevBk.source===source&&prevBk.count===sheets.length&&Date.now()-(prevBk.ts||0)<90000) return;
    const bd=mkBundle(sheets,source);
    const id="bak_"+Date.now()+"_"+Math.random().toString(36).slice(2,5);
    await bkPut({id,ts:Date.now(),time:nowStr(),source,label,count:sheets.length,memCount:(bd.memories||[]).length,bundle:bd});
    const allB=await bkAll();
    for(let i=10;i<allB.length;i++) await bkDel(allB[i].id);
    if(!$("clM").classList.contains("hidden")) rBakList();
  }catch(e){console.warn("备份记录失败:",e);}
}
async function rBakList(){
  const el=$("clBakList"); if(!el) return;
  const ls=await bkAll();
  if(!ls.length){el.innerHTML=`<div style="font-size:12px;color:#64748b">暂无本地同步备份（首次拉取/上传或点“手动备份”后自动生成）</div>`;return;}
  el.innerHTML=ls.map(b=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;border:1px solid #fcd34d;border-radius:6px;padding:6px 9px;font-size:12px">
    <div><span class="time-tag">${esc(b.time)}</span><strong>[${esc(b.source)}]</strong> ${esc(b.label)} <span style="color:#64748b">(${b.count}份工艺单${b.memCount?` / ${b.memCount}条记忆`:""})</span></div>
    <div style="display:flex;gap:5px"><button class="btn pr" style="padding:3px 8px;font-size:11.5px" onclick="rollbackBackup('${esc(b.id)}')">⏪ 回退到此版本</button><button class="btn d" style="padding:3px 7px;font-size:11.5px" onclick="delBackup('${esc(b.id)}')">删</button></div>
  </div>`).join("");
}
async function mkManualBackup(){await saveSyncBackup("manual","手动备份快照",true);toast("✅ 已创建本机快照备份");}
async function delBackup(id){if(!confirm("删除这条备份？"))return;await bkDel(id);rBakList();}
async function rollbackBackup(id){
  const ls=await bkAll(), hit=ls.find(x=>x.id===id);
  if(!hit||!hit.bundle) return alert("找不到该备份内容");
  if(!confirm(`确定回退到【${hit.time} · ${hit.label}】吗？\n\n回退前会先把当前本地数据另存一条保护备份，可随时再切回来。`)) return;
  await saveSyncBackup("rollback","回退前当前状态保护备份");
  await dbClearAll();
  const cnt=await applyBundle(hit.bundle,true);
  rBakList();
  toast(`✅ 已回退到 ${hit.time}（恢复 ${cnt} 份工艺单）`);
}

function openCl(){
  const c=getCl(), sb=getSb();
  $("sbUrl").value=sb.url; $("sbKey").value=sb.key; $("sbTbl").value=sb.table; $("sbDoc").value=sb.docId;
  $("sbAu").checked=sb.auto; $("sbPlg").checked=sb.syncPlg;
  $("sbStBadge").textContent=hasSb()?"已配置":"未配置";
  $("clMd").value=c.mode;$("clTk").value=c.token;$("clId").value=c.gistId;$("clUr").value=c.url;$("clKy").value=c.key;$("clAu").checked=c.auto;togCl();
  $("clGistBadge").textContent=hasCl()?"已配置":"备用";
  const st=$("clSt"), okAny=hasSb()||hasCl();
  if(_cloudPendingConflict){
    st.innerHTML=`⚠️ 检测到云端有其他设备的新版本，已暂停自动覆盖！ <button class="btn d" style="padding:2px 8px;margin-left:6px" onclick="openCloudConflictModal(_cloudPendingConflict.prov,_cloudPendingConflict.cloudData,_cloudPendingConflict.localData)">立即处理冲突</button>`;
    st.className="mb w";
  }else{
    st.textContent=okAny?`已配置：${hasSb()?"Supabase ":""}${hasCl()?"Gist/REST ":""}｜ 最近同步：${localStorage.getItem("cl_ls")||"尚未同步"}（已开启防旧盖新检测）`:"请配置 Supabase 或 GitHub Gist 后保存";
    /* 内容指纹状态：本机 / 上次同步基准，一眼看出要不要同步（一致就不会重复拉取） */
    try{
      if(window.SOP_SYNC&&okAny){
        const lf=SOP_SYNC.localFp()||"—", bf=SOP_SYNC.baseFp()||"—";
        const same=lf!=="—"&&lf===bf;
        st.textContent+=` ｜ 指纹 本机 ${String(lf).slice(0,6)} / 基准 ${String(bf).slice(0,6)}${same?"（一致，已跳过）":""}`;
        /* V16.20 轻量探测状态：本次是「探测命中·未拉取」还是「已拉取」，另有云端版本基线是否就绪 */
        const pn=getProbeNote();
        const vs=SOP_SYNC.verAll()||{}, provs=Object.keys(vs).filter(k=>vs[k]&&vs[k].ver);
        if(pn) st.textContent+=` ｜ 本次：${pn}`;
        st.textContent+=` ｜ 版本基线：${provs.length?provs.map(k=>k+"✓").join(" "):"未建立（下次同步时建立）"}`;
      }
    }catch(e){}
    st.className="mb "+(okAny?"ok":"w");
  }
  rBakList();
  $("clM").classList.remove("hidden");
}
function svSb(){
  const cfg={url:sbRestBase($("sbUrl").value),key:$("sbKey").value.trim(),table:$("sbTbl").value.trim()||"kv",docId:$("sbDoc").value.trim()||"default",auto:!!$("sbAu").checked,syncPlg:!!$("sbPlg").checked};
  localStorage.setItem("sbx_cfg_v1",JSON.stringify(cfg));
  $("sbStBadge").textContent=(cfg.url&&cfg.key)?"已配置":"未配置";
  updClBtn(); toast("✅ Supabase 配置已保存");
}
function svCl(){localStorage.setItem("cl_m",$("clMd").value);localStorage.setItem("cl_t",$("clTk").value.trim());localStorage.setItem("cl_g",$("clId").value.trim());localStorage.setItem("cl_u",$("clUr").value.trim());localStorage.setItem("cl_k",$("clKy").value.trim());localStorage.setItem("cl_a",$("clAu").checked?"1":"0");$("clGistBadge").textContent=hasCl()?"已配置":"备用";updClBtn();toast("Gist 配置已保存");}

async function sbTest(){
  svSb(); const c=getSb(); if(!c.url||!c.key) return alert("请先填写 Supabase URL 和 anon key");
  try{
    setClB("☁️ 测试中","a");
    const r=await fetch(`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?select=id&limit=1`,{headers:sbHeaders(c.key)});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    updClBtn(); toast("✅ Supabase 连接成功！");
  }catch(e){setClB(syncErrCls(e),"d");alert(syncErrText("Supabase 连接测试",e));}
}
async function sbPush(si,opt={}){
  if(!si&&$("sbUrl")&&!opt.force) svSb();
  const c=getSb(); if(!c.url||!c.key) return !si&&alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}`;
  try{
    setClB("☁️ 核对版本","a");
    const bd=opt.overrideBundle||mkBundle(await dbAll(),"supabase");
    const bdFp=bd.fp||(window.SOP_SYNC?SOP_SYNC.fp(bd):"");
    let cloudPayload=null;
    /* ① 先做轻量版本探测：云端版本标识与本地基线一致 = 云端没变动，这次就不下载云端整包 */
    const gate=opt.force?null:await cloudProbeGate("supabase");
    if(gate&&gate.hit){
      cloudPayload=gate.data||null;
      const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bdFp!==SOP_SYNC.baseFp():true):true;
      setProbeNote("探测命中·未拉取");
      if(!changed){
        /* 本机也没改：两边一致，既不下拉也不上传 */
        try{ SOP_SYNC.markLocal(bdFp); }catch(e){}
        setClB("☁️ 已同步·未拉取","pm");
        if(!si) toast("☁️ 云端无变动，已跳过（未拉取任何数据）");
        updClBtn();
        return;
      }
      setClB("☁️ 探测命中·未拉取","pm");
    }else{
      setProbeNote("已拉取");
      try{
        const gr=await fetch(`${ep}?id=eq.${encodeURIComponent(c.docId)}&select=payload`,{headers:sbHeaders(c.key)});
        if(gr.ok){
          const rows=await gr.json();
          if(rows&&rows[0]&&rows[0].payload) cloudPayload=rows[0].payload;
        }
      }catch(_){}
    }
    /* 同步前先比对内容指纹：两边内容完全一致就直接跳过，不再白跑一次上传 */
    try{
      if(!opt.force&&cloudPayload&&window.SOP_SYNC){
        const localFp=bd.fp||SOP_SYNC.fp(bd), cloudFp=cloudPayload.fp||SOP_SYNC.fp(cloudPayload);
        if(localFp&&localFp===cloudFp){
          SOP_SYNC.markLocal(localFp); SOP_SYNC.markBase(cloudFp);
          setClB("☁️ 已同步","pm");
          if(!si) toast("☁️ 两边内容一致，已跳过本次上传");
          return;
        }
      }
    }catch(e){}
    if(!opt.force&&cloudPayload&&isCloudConflict("supabase",cloudPayload)){
      _cloudPendingConflict={prov:"supabase",cloudData:cloudPayload,localData:bd};
      setClB("☁️ 云端有新版","d");
      if(si){
        /* 自动同步场景：两边都改 → 按条目 updatedAt 后写胜出合并，再上传，并提示已发生的冲突合并 */
        try{ await autoMergeCloud("supabase",cloudPayload); }catch(e){ toast("⚠️ "+syncErrText("自动合并（已暂停上传防覆盖）",e).replace(/\s+/g," "),1); }
      }else{
        openCloudConflictModal("supabase",cloudPayload,bd);
      }
      return;
    }
    setClB("☁️ 上传中","a");
    if(!si) await saveSyncBackup("supabase","上传前本机备份");
    if(cloudPayload){
      try{
        await fetch(`${ep}?on_conflict=id`,{method:"POST",headers:sbHeaders(c.key,{"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:c.docId+"__prev",payload:cloudPayload,updated_at:new Date().toISOString()})});
      }catch(_){}
    }
    const r=await fetch(`${ep}?on_conflict=id`,{method:"POST",headers:sbHeaders(c.key,{"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:c.docId,payload:bd,updated_at:new Date().toISOString()})});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    _cloudPendingConflict=null;
    setCloudBase("supabase",bd);
    localStorage.setItem("cl_ls","SB上传 "+new Date().toLocaleTimeString());
    setClB(gate&&gate.hit?"☁️ 探测命中·未拉取":"☁️ 已同步","pm"); toast(`☁️ Supabase 上传成功 (${bd.sheets.length}份)`);
    /* 上传完立刻把新的云端版本标识记成基线，下次同步就能纯靠探测判断 */
    try{ SOP_SYNC.markLocal(bdFp); SOP_SYNC.settleVer("supabase"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("Supabase 上传",e));else toast(syncErrText("Supabase 自动上传",e).replace(/\s+/g," "),1);}
}
async function sbPull(si){
  if(!si&&$("sbUrl")) svSb();
  const c=getSb(); if(!c.url||!c.key) return !si&&alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?id=eq.${encodeURIComponent(c.docId)}&select=payload,updated_at`;
  try{
    setClB("☁️ 拉取中","a");
    /* ① 轻量探测：云端版本与基线一致就完全不下拉全量数据 */
    const gate=await cloudProbeGate("supabase");
    if(gate&&gate.hit&&!gate.data){
      const bd=mkBundle(await dbAll(),"supabase");
      const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bd.fp!==SOP_SYNC.baseFp():false):false;
      setProbeNote("探测命中·未拉取");
      setClB("☁️ 探测命中·未拉取","pm");
      if(changed){
        if(!si) toast("☁️ 云端无变动，已跳过拉取；本机有未上传改动，请点「上传」");
        else setClB("☁️ 本机待上传","a");
      }else{
        try{ SOP_SYNC.markLocal(bd.fp); }catch(e){}
        if(!si) toast("☁️ 云端无变动，已跳过拉取");
      }
      updClBtn();
      return;
    }
    setProbeNote("已拉取");
    const r=await fetch(ep,{headers:sbHeaders(c.key)});
    if(!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
    const rows=await r.json();
    if(!rows||!rows.length||!rows[0].payload){if(!si)alert("Supabase 云端暂无该文档 ID 的数据");updClBtn();return;}
    const cnt=await applyBundle(rows[0].payload,c.syncPlg);
    _cloudPendingConflict=null;
    setCloudBase("supabase",rows[0].payload);
    localStorage.setItem("cl_ls","SB拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm"); toast(`☁️ Supabase 拉取成功 (${cnt}份)`);
    /* 拉取后把「云端版本标识」记成基线，下次靠探测就能判断云端有没有再变 */
    try{ if(window.SOP_SYNC){ SOP_SYNC.markLocal(rows[0].payload.fp||SOP_SYNC.fp(rows[0].payload)); SOP_SYNC.markBase(rows[0].payload.fp||SOP_SYNC.fp(rows[0].payload)); SOP_SYNC.settleVer("supabase"); } }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("Supabase 拉取",e));else toast(syncErrText("Supabase 自动拉取",e).replace(/\s+/g," "),1);}
}
async function sbRestorePrev(){
  const c=getSb(); if(!c.url||!c.key) return alert("请先配置 Supabase！");
  const ep=`${sbRestBase(c.url)}/rest/v1/${encodeURIComponent(c.table)}?id=eq.${encodeURIComponent(c.docId+"__prev")}&select=payload,updated_at`;
  try{
    const r=await fetch(ep,{headers:sbHeaders(c.key)});
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    const rows=await r.json();
    if(!rows||!rows.length||!rows[0].payload) return alert("云端暂无上一版本快照（上传至少两次后自动生成）");
    if(!confirm("确定从 Supabase 云端【上一版本】恢复吗？恢复前会先把本机当前数据存为本地备份。")) return;
    await saveSyncBackup("supabase","云端回退前本机保护备份");
    await dbClearAll();
    const cnt=await applyBundle(rows[0].payload,c.syncPlg);
    _cloudPendingConflict=null;
    setCloudBase("supabase",rows[0].payload);
    toast(`✅ 已从云端上一版本恢复 (${cnt}份)`);
  }catch(e){alert(syncErrText("从云端上一版本恢复",e));}
}

async function mkGist(){const tk=$("clTk").value.trim();if(!tk)return alert("请填 GitHub Token！");try{setClB("☁️ 建库中","a");const bd=mkBundle(await dbAll(),"gist"),r=await fetch("https://api.github.com/gists",{method:"POST",headers:{"Authorization":"Bearer "+tk,"Content-Type":"application/json"},body:JSON.stringify({description:"造纸工艺云台账库",public:false,files:{"paper_mill_sop_db.json":{content:JSON.stringify(bd)}}})});if(!r.ok)throw new Error("HTTP "+r.status);const res=await r.json();$("clId").value=res.id;$("clAu").checked=true;svCl();setCloudBase("gist",bd);localStorage.setItem("cl_ls","建库 "+new Date().toLocaleTimeString());setClB("☁️ 已同步","pm");alert("建库成功！Gist ID：\n"+res.id+"\n\n把同一串 Token 和 Gist ID 填到另一台设备即可同步！");}catch(e){setClB("☁️ 失败","d");alert("失败："+e.message);}}
async function pushCl(si,opt={}){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置 Gist/REST！");
  try{
    setClB("☁️ 核对版本","a");
    const bd=opt.overrideBundle||mkBundle(await dbAll(),c.mode);
    const bdFp=bd.fp||(window.SOP_SYNC?SOP_SYNC.fp(bd):"");
    if(c.mode==="gist"){
      let oldContent=null, oldData=null;
      /* ① 轻量探测：云端版本标识与基线一致就不下载 Gist 全量内容（探测响应恰好带回整包时直接复用） */
      const gate=opt.force?null:await cloudProbeGate("gist");
      if(gate&&gate.hit){
        setProbeNote("探测命中·未拉取");
        oldData=gate.data||null;
        if(!gate.data){
          const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?bdFp!==SOP_SYNC.baseFp():true):true;
          if(!changed){
            /* 本机也没改：两边一致，既不下拉也不上传 */
            try{ SOP_SYNC.markLocal(bdFp); }catch(e){}
            setClB("☁️ 已同步·未拉取","pm");
            if(!si) toast("☁️ 云端无变动，已跳过（未拉取任何数据）");
            updClBtn();
            return;
          }
          setClB("☁️ 探测命中·未拉取","pm");
        }
      }else{
        setProbeNote("已拉取");
        try{
          const gr=await fetch("https://api.github.com/gists/"+c.gistId+"?t="+Date.now(),{headers:{"Authorization":"Bearer "+c.token}});
          if(gr.ok){
            const gg=await gr.json(), oldF=gg.files["paper_mill_sop_db.json"]||Object.values(gg.files)[0];
            if(oldF){
              oldContent=oldF.content;
              if(oldF.truncated&&oldF.raw_url){const rr=await fetch(oldF.raw_url);oldContent=await rr.text();}
              if(oldContent) oldData=JSON.parse(oldContent);
            }
          }
        }catch(_){}
      }
      /* 同步前先比对内容指纹：一致直接跳过上传 */
    try{
      if(!opt.force&&oldData&&window.SOP_SYNC&&bd){
        const localFp=bd.fp||SOP_SYNC.fp(bd), cloudFp=oldData.fp||SOP_SYNC.fp(oldData);
        if(localFp&&localFp===cloudFp){
          SOP_SYNC.markLocal(localFp); SOP_SYNC.markBase(cloudFp);
          setClB("☁️ 已同步","pm");
          if(!si) toast("☁️ 两边内容一致，已跳过本次上传");
          return;
        }
      }
    }catch(e){}
    if(!opt.force&&oldData&&isCloudConflict("gist",oldData)){
        _cloudPendingConflict={prov:"gist",cloudData:oldData,localData:bd};
        setClB("☁️ 云端有新版","d");
        if(si){
          /* 自动同步场景：两边都改 → 按条目 updatedAt 后写胜出合并，再上传，并在界面提示 */
          try{ await autoMergeCloud("gist",oldData); }catch(e){ toast("⚠️ "+syncErrText("自动合并（已暂停上传防覆盖）",e).replace(/\s+/g," "),1); }
        }else{
          openCloudConflictModal("gist",oldData,bd);
        }
        return;
      }
      setClB("☁️ 上传中","a");
      if(!si) await saveSyncBackup(c.mode,"上传前本机备份");
      const files={"paper_mill_sop_db.json":{content:JSON.stringify(bd)}};
      if(oldContent&&oldContent.length<500000) files["paper_mill_sop_db_bak.json"]={content:oldContent};
      const r=await fetch("https://api.github.com/gists/"+c.gistId,{method:"PATCH",headers:{"Authorization":"Bearer "+c.token,"Content-Type":"application/json"},body:JSON.stringify({files})});
      if(!r.ok)throw new Error("HTTP "+r.status);
      setCloudBase("gist",bd);
    }else{
      setClB("☁️ 上传中","a");
      if(!si) await saveSyncBackup(c.mode,"上传前本机备份");
      const hd={"Content-Type":"application/json"};if(c.key)hd["Authorization"]="Bearer "+c.key;
      const r=await fetch(c.url,{method:"PUT",headers:hd,body:JSON.stringify(bd)});
      if(!r.ok)throw new Error("HTTP "+r.status);
      setCloudBase("gist",bd);
    }
    _cloudPendingConflict=null;
    localStorage.setItem("cl_ls","Gist上传 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm"); toast("☁️ Gist 已同步上传("+bd.sheets.length+"份)");
    /* 上传完把新的云端版本标识记成基线，下次同步纯靠探测即可判断云端有没有变 */
    try{ SOP_SYNC.markLocal(bdFp); SOP_SYNC.settleVer(c.mode==="gist"?"gist":"rest"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("云端上传",e));else toast(syncErrText("云端自动上传",e).replace(/\s+/g," "),1);}
}
async function pullCl(si){
  const c=getCl();if(!hasCl())return !si&&alert("请先配置 Gist/REST！");
  try{
    setClB("☁️ 拉取中","a");let data=null;
    /* ① 轻量探测：云端版本与基线一致就完全不下拉全量数据 */
    const gate=await cloudProbeGate(c.mode==="gist"?"gist":"rest");
    if(gate&&gate.hit&&!gate.data){
      const localBd=mkBundle(await dbAll(),"gist");
      const changed=window.SOP_SYNC?(SOP_SYNC.baseFp()?localBd.fp!==SOP_SYNC.baseFp():false):false;
      setProbeNote("探测命中·未拉取");
      setClB("☁️ 探测命中·未拉取","pm");
      if(changed){
        if(!si) toast("☁️ 云端无变动，已跳过拉取；本机有未上传改动，请点「上传」");
      }else{
        try{ SOP_SYNC.markLocal(localBd.fp); }catch(e){}
        if(!si) toast("☁️ 云端无变动，已跳过拉取");
      }
      updClBtn();
      return;
    }
    setProbeNote("已拉取");
    if(c.mode==="gist"){
      const r=await fetch("https://api.github.com/gists/"+c.gistId+"?t="+Date.now(),{headers:{"Authorization":"Bearer "+c.token}});
      if(!r.ok)throw new Error("HTTP "+r.status);
      const g=await r.json(),f=g.files["paper_mill_sop_db.json"]||Object.values(g.files)[0];
      if(!f)throw new Error("云端无文件");
      let raw=f.content;if(f.truncated&&f.raw_url){const rr=await fetch(f.raw_url);raw=await rr.text();}
      data=JSON.parse(raw);
    }else{
      const hd={};if(c.key)hd["Authorization"]="Bearer "+c.key;
      const r=await fetch(c.url,{headers:hd});if(!r.ok)throw new Error("HTTP "+r.status);data=await r.json();
    }
    /* 先比对指纹：本机与云端完全一致就跳过应用，避免反复刷界面 */
    try{
      if(window.SOP_SYNC){
        const cloudFp=data.fp||SOP_SYNC.fp(data);
        const localBd=mkBundle(await dbAll(),"gist");
        if(cloudFp&&localBd.fp===cloudFp){
          SOP_SYNC.markLocal(cloudFp); SOP_SYNC.markBase(cloudFp);
          setClB("☁️ 已同步","pm");
          if(!si) toast("☁️ 两边内容一致，已跳过拉取");
          return;
        }
      }
    }catch(e){}
    const cnt=await applyBundle(data,true);
    _cloudPendingConflict=null;
    setCloudBase("gist",data);
    localStorage.setItem("cl_ls","Gist拉取 "+new Date().toLocaleTimeString());
    setClB("☁️ 已同步","pm"); toast("☁️ Gist 已同步云端("+cnt+"份)");
    /* 拉取后把云端版本标识记成基线，下次靠探测即可判断云端有没有再变 */
    try{ SOP_SYNC.markLocal(data.fp||SOP_SYNC.fp(data)); SOP_SYNC.markBase(data.fp||SOP_SYNC.fp(data)); SOP_SYNC.settleVer(c.mode==="gist"?"gist":"rest"); }catch(e){}
  }catch(e){setClB(syncErrCls(e),"d");if(!si)alert(syncErrText("云端拉取",e));else toast(syncErrText("云端自动拉取",e).replace(/\s+/g," "),1);}
}
function autoP(){
  const doSb=hasSb()&&getSb().auto, doCl=hasCl()&&getCl().auto;
  if(!doSb&&!doCl) return;
  if(_cloudPendingConflict){setClB("☁️ 云端有新版","d");return;}
  clearTimeout(clT);
  clT=setTimeout(async()=>{
    if(doSb) await sbPush(1);
    if(doCl) await pushCl(1);
  },1200);
}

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
        const k=`${c.title}|${c.items.join("")}`;
        if(existKeys.has(k)) return false;
        existKeys.add(k); added++; return true;
      });
      tg.analysis=[...cleanCards,...(tg.analysis||[])];
      tg.updatedAt=Date.now(); await dbPut(tg);
      all=sortSheets(await dbAll()); cls("qiM"); rSb(); swV("analysis"); autoP();
      toast(`✅ 已将 ${added} 块预测分析导入《${tg.title}》`);
      return;
    }

    if((!Array.isArray(ps)&&ps&&Array.isArray(ps.memories)&&!ps.lines)||(ls.length&&ls.every(isMem))){
      const arr=(!Array.isArray(ps)&&ps.memories)?ps.memories:ls;
      if(typeof importMemList==="function"){
        const cnt=importMemList(arr);
        cls("qiM"); openMem(); toast(`✅ 已导入 ${cnt} 条记录到记忆本`); return;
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
async function svEd(){const title=$("fTit").value.trim();if(!title)return alert("填标题");const old=edId?all.find(x=>x.id===edId):null,lines=$("fLn").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",f="",c="",nt="",hl="0"]=x.split("|").map(p=>p.trim());return{name:n,furnish:f,csf:c,note:nt,highlight:hl==="1"};}),ratios=$("fRt").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[l="",sp="",fm="",ac=""]=x.split("|").map(p=>p.trim());return{layer:l,spec:sp,formula:fm,actual:ac};}),notices=$("fNt").value.split("\n").map(x=>x.trim()).filter(Boolean),transitionAlerts=$("fTa").value.split("\n").map(x=>x.trim()).filter(Boolean),rec={id:edId||("sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),category:$("fCat").value.trim()||"未分类",title,subtitle:$("fSub").value.trim(),date:$("fDt").value.trim()||todayStr(),specs:$("fSp").value.trim(),certTag:$("fCg").value.trim(),docNo:old?.docNo||"",lines,ratios,notices,transitionAlerts,highlightNoticeIndex:old?.highlightNoticeIndex,paperMachine:old?.paperMachine||{enabled:false},productionRecords:old?.productionRecords||[],analysis:old?.analysis||[],imageData:tPI,updatedAt:Date.now()};await dbPut(rec);all=sortSheets(await dbAll());actId=rec.id;cls("edM");rSb();swV("analysis");autoP();toast("✅ 已保存并刷新预测");}
function openPm(){const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const pm=s.paperMachine||{};$("pmT").value=pm.title||(s.title+" · 抄纸标准");$("pmS").value=pm.speed||"";$("pmC").value=(pm.customerSpecs||[]).map(c=>`${c.customer}|${c.craft}|${c.indicators}|${c.keyPoint}`).join("\n");$("pmL").value=(pm.layerWeights||[]).map(l=>`${l.spec}|${l.top}|${l.mid}|${l.core}|${l.bot}|${l.spray}`).join("\n");$("pmW").value=(pm.wetEndChem||[]).map(w=>`${w.name}|${w.spec}|${w.note}`).join("\n");$("pmG").value=(pm.wireCoating||[]).map(w=>`${w.item}|${w.val}`).join("\n");$("pmP").value=(pm.precautions||[]).join("\n");$("pmM").classList.remove("hidden");}
async function svPm(){const s=all.find(x=>x.id===actId);if(!s)return;const customerSpecs=$("pmC").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[c="",cr="",ind="",k=""]=x.split("|").map(p=>p.trim());return{customer:c,craft:cr,indicators:ind,keyPoint:k};}),layerWeights=$("pmL").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[sp="",t="",m="",co="",b="",sr=""]=x.split("|").map(p=>p.trim());return{spec:sp,top:t,mid:m,core:co,bot:b,spray:sr};}),wetEndChem=$("pmW").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[n="",sp="",nt=""]=x.split("|").map(p=>p.trim());return{name:n,spec:sp,note:nt};}),wireCoating=$("pmG").value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const[it="",v=""]=x.split("|").map(p=>p.trim());return{item:it,val:v};}),precautions=$("pmP").value.split("\n").map(x=>x.trim()).filter(Boolean);s.paperMachine={enabled:true,title:$("pmT").value.trim(),speed:$("pmS").value.trim(),customerSpecs,layerWeights,wetEndChem,wireCoating,precautions};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();toast("✅ 抄纸与化工标准已保存");}
async function clrPm(){const s=all.find(x=>x.id===actId);if(!s||!confirm("移除抄纸页？"))return;s.paperMachine={enabled:false};s.updatedAt=Date.now();await dbPut(s);cls("pmM");rSb();rWs();autoP();}
function openProd(i){edPIdx=typeof i==="number"?i:null;const s=all.find(x=>x.id===actId);if(!s)return alert("选工艺单");const r=edPIdx!==null?s.productionRecords[edPIdx]:null;$("prT").textContent=r?`编辑:${r.date} ${r.shift}`:"+ 新增生产班次";$("npD").value=r?r.date:todayStr();$("npS").value=r?r.shift:"";$("npG").value=r?r.grade:"";$("npSp").value=r?.pmSummary?.speed||"";$("npBw").value=r?.pmSummary?.basisWt||"";$("npTh").value=r?.pmSummary?.thickness||"";$("npMo").value=r?.pmSummary?.moisture||"";$("npCo").value=r?.pmSummary?.coat||"";$("npCa").value=r?.pmSummary?.calender||"";$("npPs").value=r?.pmSummary?.press||"";$("npAd").value=r?.pmSummary?.additives||"";$("npDr").value=r?.pmSummary?.dryers||"";$("npFd").value=r?.labResults?`${r.labResults.foldCD||""}/${r.labResults.foldMD||""}`:"";$("npBd").value=r?.labResults?.bond||"";$("npSf").value=r?.labResults?`${r.labResults.stiffCD||""}/${r.labResults.stiffMD||""}`:"";$("npPk").value=r?.labResults?`正:${r.labResults.pickTop||""} 反:${r.labResults.pickBot||""}`:"";$("npNt").value=r?.labResults?.shiftInsight||r?.pmSummary?.note||"";pvPr();$("prM").classList.remove("hidden");}
async function svPr(){const s=all.find(x=>x.id===actId);if(!s)return;const d=$("npD").value.trim(),sh=$("npS").value.trim(),g=$("npG").value.trim();if(!d||!sh)return alert("填日期班组");const ck=chkMatch(s,d,g);if(!ck.ok&&!confirm(`${ck.msg}\n\n仍保存？`))return;const old=edPIdx!==null?s.productionRecords[edPIdx]:null,[fc="—",fm="—"]=$("npFd").value.split("/").map(x=>x.trim()),[sc="—",sm="—"]=$("npSf").value.split("/").map(x=>x.trim());const rec={id:old?.id||("rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),label:`${d.slice(5)} ${sh} (${g.slice(0,10)||"记录"})`,date:d,shift:sh,grade:g||s.specs,pmSummary:{speed:$("npSp").value.trim(),coat:$("npCo").value.trim(),calender:$("npCa").value.trim(),press:$("npPs").value.trim(),rod:old?.pmSummary?.rod||"—",plyConc:old?.pmSummary?.plyConc||"—",moisture:$("npMo").value.trim(),basisWt:$("npBw").value.trim(),thickness:$("npTh").value.trim(),dryers:$("npDr").value.trim(),additives:$("npAd").value.trim(),note:old?.pmSummary?.note||""},pmLayers:old?.pmLayers||[],pulpLog:old?.pulpLog||null,labResults:{pressure:old?.labResults?.pressure||"—",moisture:$("npMo").value.trim(),foldCD:fc,foldMD:fm,bond:$("npBd").value.trim(),stiffCD:sc,stiffMD:sm,pickTop:$("npPk").value.trim(),pickBot:old?.labResults?.pickBot||"—",color:old?.labResults?.color||"—",shiftInsight:$("npNt").value.trim()},updatedAt:Date.now()};s.productionRecords=s.productionRecords||[];if(edPIdx!==null)s.productionRecords[edPIdx]=rec;else s.productionRecords.unshift(rec);sortSheetData(s);const newIdx=s.productionRecords.findIndex(x=>x.id===rec.id);s.updatedAt=Date.now();await dbPut(s);cls("prM");rSb();swV("production",newIdx>=0?newIdx:0);autoP();toast("✅ 班次记录已保存并自动排好序");}
async function delProd(i){const s=all.find(x=>x.id===actId);if(!s)return;const r=s.productionRecords[i];if(!r||!confirm(`删除 ${r.date} ${r.shift}？`))return;s.productionRecords.splice(i,1);s.updatedAt=Date.now();await dbPut(s);shIdx=0;rSb();rWs();autoP();}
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
/* 按条目 updatedAt 合并写入 localStorage（数组类数据通用：记忆本 / 打卡记录） */
function sopMergeLocalArr(key,cloudArr,idKey){
  try{
    let loc=[]; try{ loc=JSON.parse(localStorage.getItem(key)||"[]"); }catch(e){ loc=[]; }
    const map=new Map();
    (loc||[]).forEach(x=>{ if(x) map.set(String(x[idKey||"id"]||""),x); });
    let changed=0;
    (cloudArr||[]).forEach(x=>{
      if(!x) return;
      const k=String(x[idKey||"id"]||"");
      const old=map.get(k);
      if(!old){ map.set(k,x); changed++; return; }
      const a=old.updatedAt||old.ts||0, b=x.updatedAt||x.ts||0;
      if(b>a){ map.set(k,x); changed++; }
    });
    localStorage.setItem(key,JSON.stringify(Array.from(map.values())));
    return changed;
  }catch(e){ return 0; }
}

/* 全量导出：台账工艺单 + 造纸/阅读记忆 + 学以致用打卡 + AI 配置（密文） + 书签与阅读进度 */
async function expAll(){
  const bd=mkBundle(await dbAll(),"export");
  bd.__full=1; bd.exportAt=nowStr(); bd.version=(window.APP_VERSION||"");
  dlJ(bd,`造纸台账全量备份_${todayStr()}_V${(window.APP_VERSION||"")}.json`);
  toast("✅ 已导出全量备份（含记忆本 / 打卡 / AI 配置密文 / 书签进度）");
}
function expOne(){const s=all.find(x=>x.id===actId);if(!s){toast("⚠️ 请先选中一张工艺单再导出");return;}dlJ(s,`${(s.title||"工艺").replace(/[\\/:*?"<>|]/g,"_")}_${s.date||""}.json`);}
/* 全量导入：既支持老的单据数组/工艺单 JSON，也支持新的全量备份包（含记忆本 / 打卡 / AI 配置密文 / 书签进度） */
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
        toast(`✅ 全量导入完成：${cnt} 份工艺单 / ${memN} 条记忆 / ${ckN} 条打卡`);
        return;
      }
      const ls=Array.isArray(p)?p:(Array.isArray(p?.sheets)?p.sheets:[p]);
      for(const it of ls) if(it&&it.title) await dbPut({...it,id:it.id||("sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)),updatedAt:Date.now()});
      all=sortSheets(await dbAll()); actId=all[0]?.id||null; rSb(); rWs(); autoP();
      toast(`✅ 导入 ${ls.length} 份单据并自动排序`);
    }catch(err){ alert(syncErrText("导入文件",err)); }
  };
  r.readAsText(f,"UTF-8"); e.target.value="";
}

/* [滚动锁补丁 v1.0] */
(function sopScrollLock(){
  if(window.__sopScrollLock) return;
  var html=document.documentElement, body=document.body;
  var locked=false, lockY=0;
  function isPhone(){ return window.innerWidth<=900; }
  function modalOpen(){ return !!document.querySelector('.mbk:not(.hidden)'); }
  function drawerOpen(){ var mk=document.getElementById('sbMask'); return isPhone() && !!mk && mk.classList.contains('on'); }
  function moreOpen(){ var m=document.getElementById('moreMenu'); return !!m && !m.classList.contains('hidden'); }
  function need(){ return modalOpen()||drawerOpen()||moreOpen(); }
  function lock(){
    if(locked || !isPhone()) return;
    lockY = window.pageYOffset || html.scrollTop || 0;
    html.style.setProperty('--sop-lock-y', lockY+'px');
    html.classList.add('sop-scroll-lock'); body.classList.add('sop-scroll-lock'); locked=true;
  }
  function unlock(){
    if(!locked) return;
    html.classList.remove('sop-scroll-lock'); body.classList.remove('sop-scroll-lock');
    html.style.removeProperty('--sop-lock-y'); locked=false; window.scrollTo(0, lockY);
  }
  function sync(){ if(need()) lock(); else unlock(); }
  /* V16.25：所有 observer / 点击回调统一走 rAF 合并，同一帧内只算一次，
     避免高频 class 变化时反复 lock/unlock 造成主线程抖动 */
  var syncPend=false;
  function syncSoon(){
    if(syncPend) return; syncPend=true;
    var r=function(){ syncPend=false; sync(); };
    if(window.requestAnimationFrame) window.requestAnimationFrame(r); else setTimeout(r,60);
  }
  var moAttr=new MutationObserver(function(){ syncSoon(); });
  function watch(el){ if(!el || el.__sopW) return; el.__sopW=1; moAttr.observe(el,{attributes:true,attributeFilter:['class','style']}); }
  function watchAll(){ var ls=document.querySelectorAll('.mbk,.more-menu,#sbMask'); for(var i=0;i<ls.length;i++) watch(ls[i]); }
  watchAll();
  new MutationObserver(function(muts){
    var added=false;
    for(var i=0;i<muts.length;i++){
      var ns=muts[i].addedNodes||[];
      for(var j=0;j<ns.length;j++){
        var n=ns[j]; if(n.nodeType!==1) continue;
        if(n.id==='sbMask'||n.id==='moreMenu'||(n.classList&&(n.classList.contains('mbk')||n.classList.contains('more-menu')))){ watch(n); added=true; }
        else if(n.querySelectorAll){ var inner=n.querySelectorAll('.mbk,.more-menu'); if(inner.length){ for(var k=0;k<inner.length;k++) watch(inner[k]); added=true; } }
      }
    }
    if(added) syncSoon();
  }).observe(body,{childList:true,subtree:true});
  document.addEventListener('click',function(){ setTimeout(sync,60); },true);
  window.addEventListener('resize',function(){ if(!isPhone()) unlock(); else sync(); });
  window.addEventListener('orientationchange',function(){ setTimeout(sync,350); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) unlock(); });
  sync();
  window.__sopScrollLock={lock:lock,unlock:unlock,sync:sync,isLocked:function(){return locked;},y:function(){return lockY;}};
})();

/* [返回键关闭弹窗 v2.0] */
(function sopBackClose(){
  if(window.__sopBackClose) return;
  window.__sopBackClose=1;
  var stack=[], state={}, ign=0, ignAt=0;
  var scanPend=false;
  function scanSoon(){
    if(scanPend) return; scanPend=true;
    var r=function(){ scanPend=false; scan(); };
    if(window.requestAnimationFrame) window.requestAnimationFrame(r); else setTimeout(r,60);
  }
  var mo=new MutationObserver(function(){ scanSoon(); });
  function isVis(el){ return !!el && !el.classList.contains('hidden'); }
  function hasEntry(id){ for(var i=0;i<stack.length;i++) if(stack[i].id===id) return true; return false; }
  function guard(){ try{ if(!(history.state&&history.state.sopGuard)) history.pushState({sopGuard:1},''); }catch(e){} }
  function dropGuard(){
    try{
      if(history.state&&history.state.sopGuard){
        ign++; ignAt=Date.now();
        setTimeout(function(){ if(ign>0&&Date.now()-ignAt>=700) ign=0; },900);
        history.back();
      }
    }catch(e){}
  }
  function onOpen(id){ if(hasEntry(id)) return; stack.push({id:id}); guard(); }
  function onClose(id){
    var idx=-1; for(var i=stack.length-1;i>=0;i--){ if(stack[i].id===id){ idx=i; break; } }
    if(idx<0) return; stack.splice(idx,1); if(!stack.length) dropGuard();
  }
  function watch(el){ if(!el || el.__sopB) return; el.__sopB=1; mo.observe(el,{attributes:true,attributeFilter:['class','style']}); }
  function scan(){
    var es=document.querySelectorAll('.mbk');
    for(var i=0;i<es.length;i++){
      var el=es[i]; if(!el.id) continue; var v=isVis(el);
      if(state[el.id]===undefined){ state[el.id]=v; watch(el); if(v) onOpen(el.id); continue; }
      if(v===state[el.id]) continue; state[el.id]=v;
      if(v) onOpen(el.id); else onClose(el.id);
    }
  }
  for(var i=0;i<document.querySelectorAll('.mbk').length;i++) watch(document.querySelectorAll('.mbk')[i]);
  new MutationObserver(function(muts){
    var added=false;
    for(var i=0;i<muts.length;i++){
      var ns=muts[i].addedNodes||[];
      for(var j=0;j<ns.length;j++){
        var n=ns[j]; if(n.nodeType!==1) continue;
        if(n.classList && n.classList.contains('mbk')){ watch(n); added=true; }
        else if(n.querySelectorAll){ var inn=n.querySelectorAll('.mbk'); if(inn.length){ for(var k=0;k<inn.length;k++) watch(inn[k]); added=true; } }
      }
    }
    if(added) scanSoon();
  }).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('popstate',function(){
    if(ign>0){ ign--; return; }
    if(!stack.length) return;
    for(var i=stack.length-1;i>=0;i--){
      var el=document.getElementById(stack[i].id);
      if(el&&isVis(el)){ el.classList.add('hidden'); state[stack[i].id]=false; stack.splice(i,1); break; }
      stack.splice(i,1);
    }
    if(window.__sopScrollLock && window.__sopScrollLock.sync) setTimeout(window.__sopScrollLock.sync,0);
    if(stack.length) guard();
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key!=='Escape') return;
    for(var i=stack.length-1;i>=0;i--){
      var el=document.getElementById(stack[i].id);
      if(isVis(el)){ el.classList.add('hidden'); return; }
    }
  });
  scan();
  window.__sopBackClose={version:"2.0",stack:function(){return stack.slice();},open:function(){return stack.length;}};
})();

/* ============ 空白欢迎页随机金句（每次打开台账/切到空态换一句） ============
   来源：mao_quotes.js（内嵌知识库抽句 + 精选集）+ 记忆本里的原文摘录，纯本地随机，不调模型不耗 Token */
(function sopWelcomeQuote(){
  if(typeof window.rWs!=="function") return;
  const orig=window.rWs;
  window.rWs=function(){
    const res=orig.apply(this,arguments);
    try{
      const ws=$("ws");
      const s=(typeof all!=="undefined")?all.find(x=>x.id===actId):null;
      if(ws&&!s&&typeof cView!=="undefined"&&cView!=="chat"){
        let box=ws.querySelector("#welcomeQuote");
        if(!box){ box=document.createElement("div"); box.id="welcomeQuote"; ws.appendChild(box); }
        if(window.sopMountWelcomeQuote) sopMountWelcomeQuote(box,true);
      }
    }catch(e){}
    return res;
  };
})();

/* ================= V16.35 页面内「安装为应用」入口 =================
   背景：安卓 Edge / Chrome 有时菜单里压根不出现「安装应用 / 添加到主屏幕」，
        用户点了桌面上旧的网页快捷方式，还是在新标签里打开。这里在页面里
        直接给一个按钮主动触发安装，不再依赖浏览器菜单。
   三种状态：
     ready     —— 捕获到 beforeinstallprompt，点按钮立刻弹系统安装框
     installed —— 已经在独立窗口里跑（或刚装完），按钮显示「已安装」并禁用
     manual    —— 浏览器没派发安装事件（多为国产浏览器内核），
                  点按钮展开中文分步说明，不让人卡在英文菜单里
   安全性：不改任何业务逻辑；诊断只在点开面板时请求，不阻塞页面加载 */
(function () {
  var deferred = null;   // beforeinstallprompt 事件对象，只能 prompt 一次
  var installed = false; // 是否已经装好（appinstalled 或用户确认安装）

  function gid(id) { return document.getElementById(id); }
  function ua() { return navigator.userAgent || ""; }
  function isMobile() { return /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(ua()); }

  /* 独立窗口判定：安卓 / 桌面 Chromium 走 display-mode，iOS Safari 走 navigator.standalone */
  function isStandalone() {
    try {
      if (window.matchMedia) {
        if (matchMedia("(display-mode: standalone)").matches) return true;
        if (matchMedia("(display-mode: fullscreen)").matches) return true;
        if (matchMedia("(display-mode: minimal-ui)").matches) return true;
      }
    } catch (e) { }
    if (navigator.standalone === true) return true;
    return false;
  }
  function isInstalled() { return installed || isStandalone(); }

  /* 轻提示：优先用页面已有的 toast，没有就直接改提示条，不抛错 */
  function tip(msg) {
    try {
      if (typeof window.toast === "function") { window.toast(msg); return; }
    } catch (e) { }
    var box = gid("toastBox");
    if (box) {
      box.textContent = msg;
      box.classList.remove("hidden");
      setTimeout(function () { box.classList.add("hidden"); }, 2600);
    }
  }

  function render() {
    var b = gid("btnInstall"), i = gid("btnPwaInfo");
    if (!b) return;
    /* 桌面普通浏览器（既没安装事件也不是独立窗口）不占工具条位置 */
    var show = isInstalled() || !!deferred || isMobile();
    b.style.display = show ? "" : "none";
    if (i) i.style.display = show ? "" : "none";
    if (isInstalled()) {
      b.textContent = "✅ 已安装为应用";
      b.disabled = true;
      b.style.opacity = ".6";
      b.style.cursor = "default";
    } else {
      b.textContent = "📲 安装为应用";
      b.disabled = false;
      b.style.opacity = "";
      b.style.cursor = "";
    }
  }

  function showHelp() { var h = gid("pwaHelp"); if (h) h.style.display = ""; }

  function showPanel(open) {
    var p = gid("pwaDiag");
    if (!p) return;
    p.style.display = open ? "block" : "none";
    if (open) refreshDiag();
  }

  /* 只取状态码；网络失败统一按 0 处理，页面上不出现英文错误 */
  function chk(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) { return r.status; }).catch(function () { return 0; });
  }
  function mark(ok) { return ok ? "✓" : "✗"; }

  function refreshDiag() {
    var line = gid("pwaDiagLine");
    if (!line) return;
    line.textContent = "诊断：检测中…";
    var V = window.APP_VERSION || "";
    var pMf = chk("manifest.json" + (V ? ("?v=" + V) : ""));
    var p1 = chk("icon-192.png"), p2 = chk("icon-512.png"), p3 = chk("icon-maskable-192.png");
    var pSw = Promise.resolve(null);
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        pSw = navigator.serviceWorker.getRegistration().catch(function () { return null; });
      }
    } catch (e) { }
    Promise.all([pMf, p1, p2, p3, pSw]).then(function (a) {
      var st = a[0], i1 = a[1], i2 = a[2], i3 = a[3], reg = a[4];
      var swOk = !!(reg && (reg.active || reg.waiting || reg.installing));
      /* V16.36：补两项远程最想知道的 —— 到底是不是独立窗口、SW 有没有真的接管这一页 */
      var swCtl = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
      var saNow = isStandalone();
      var parts = [];
      parts.push("清单 " + mark(st === 200) + (st === 200 ? "" : "（状态 " + st + "）"));
      parts.push("离线缓存 " + mark(swOk) + (swOk ? "已就绪" : "未就绪"));
      parts.push("SW 接管 " + mark(swCtl) + (swCtl ? "已接管" : "未接管"));
      parts.push("独立窗口 " + mark(saNow) + (saNow ? "是" : "否（现在在浏览器标签里）"));
      parts.push("图标 192 " + mark(i1 === 200) + " · 512 " + mark(i2 === 200) + " · maskable192 " + mark(i3 === 200));
      var state = isInstalled() ? "已安装（当前就在独立窗口里运行）"
        : (deferred ? "可安装（点「📲 安装为应用」直接弹安装框）"
          : "浏览器没给安装入口（按下面步骤手动装）");
      line.innerHTML = "状态：<b style='color:#334155'>" + state + "</b> ｜ " + parts.join(" ｜ ");
      if (!deferred && !isInstalled()) showHelp();
    }).catch(function () {
      line.textContent = "诊断：检测失败，下拉刷新后可再试一次";
    });
  }

  /* 工具条上的 ⓘ：展开 / 收起诊断面板 */
  window.sopPwaDiag = function () {
    var p = gid("pwaDiag");
    if (!p) return;
    showPanel(p.style.display === "none" || !p.style.display);
  };

  /* 工具条上的「📲 安装为应用」 */
  window.sopInstallApp = function () {
    if (isInstalled()) { tip("已经装好了，从桌面图标进入就是独立窗口"); return; }
    if (deferred) {
      var ev = deferred;
      deferred = null;
      try {
        ev.prompt();
      } catch (e) {
        render(); showPanel(true); showHelp();
        return;
      }
      try {
        ev.userChoice.then(function (c) {
          if (c && c.outcome === "accepted") {
            installed = true;
            render();
            tip("安装已提交，稍等桌面出现图标");
          } else {
            render();
            tip("已取消安装，需要时可再点一次「📲 安装为应用」");
          }
        }).catch(function () { render(); });
      } catch (e) { render(); }
      return;
    }
    /* 没拿到安装事件：展开面板 + 分步说明，别让人对着浏览器菜单猜 */
    showPanel(true);
    showHelp();
  };

  window.addEventListener("beforeinstallprompt", function (e) {
    /* 拦下浏览器自带的横幅，改由页面按钮决定时机（不拦会一进来就弹） */
    e.preventDefault();
    deferred = e;
    render();
  });

  window.addEventListener("appinstalled", function () {
    installed = true;
    deferred = null;
    render();
    tip("已安装为应用，可以从桌面图标直接打开了");
  });

  /* 独立窗口状态变化时刷新按钮文案（浏览器里装完切到应用窗口） */
  try {
    var mq = matchMedia("(display-mode: standalone)");
    if (mq.addEventListener) mq.addEventListener("change", render);
    else if (mq.addListener) mq.addListener(render);
  } catch (e) { }

  function boot() { render(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  /* 兜底：脚本比工具条晚执行时再渲染一次（只做一次，不轮询、不观察自身） */
  setTimeout(render, 800);
})();
