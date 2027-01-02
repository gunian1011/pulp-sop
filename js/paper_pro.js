
/* paper_pro.js - 🏭 造纸专业板块（12项） */
(function(){
"use strict";
var KEY="sop_paper_pro_v1";
function esc(s){return s==null?"":String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function uid(p){return (p||"pp")+"_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7);}
function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){return{};}}
function save(d){d.updatedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){} if(window.SOP_SYNC&&SOP_SYNC.touchPaper)SOP_SYNC.touchPaper();}
function D(){var d=load();["cases","handover","sops","checks","breaks","terms","shifts","stock","notes"].forEach(function(k){if(!Array.isArray(d[k]))d[k]=[];});if(!d.std)d.std={};if(!d.calc)d.calc={};return d;}
function toast2(m){if(typeof toast==="function")toast(m);}

var CASES=[
["压榨后水分偏高","大定量纸出压榨水分高、烘缸负荷大","①一压/二压/靴压线压不足或分布不均 ②毛毯堵塞/老化脱水差 ③真空箱真空度低 ④浆料打浆度过高、细小纤维多","先看各压区线压与靴压油压→摸毛毯含水、查真空表→查打浆度与配比→看网部脱水是否带水进压榨","逐步加压（防压花）、清洗/更换毛毯、疏通真空系统、适当降打浆度或调整配比","定期测毛毯透气度、记录线压-水分对应曲线"],
["冲浆泵负荷高","冲浆泵电流高、跳闸、流量不稳","①浆浓过高 ②管路/筛浆机堵塞 ③叶轮磨损或异物 ④回流量过大","看浆浓与电流对应→查筛浆机压差→听泵异响→查阀门开度","降浆浓、清理筛板、检修叶轮、调整回流阀","浆浓在线监测报警、定期清理筛浆机"],
["压缩空气压力缓慢下降","气压表缓慢掉压、气动阀动作迟缓","①管路/接头漏气 ②空压机产气不足或干燥机堵塞 ③用气量突增（吹扫/气刀） ④储气罐排水阀常开","分段关阀保压找漏点→查空压机加载率→查排水阀→核对用气设备","堵漏、保养空压机、更换干燥机滤芯、错峰用气","每班巡检气压曲线、漏点挂牌整改"],
["断纸频繁","卷取/烘缸部频繁断纸","①纸页强度低（结合力差） ②水分不均、边部干 ③纸病孔洞/边裂引发 ④张力波动","看断口形态（齐/斜/毛）→查水分横幅→查配比打浆→查张力控制","提结合力、调喷淋均水分、处理纸病源、稳张力","断纸必记原因进帕累托统计"],
["孔洞","纸面针孔/大孔洞","①浆料杂质/胶粘物 ②网部跳浆、气泡 ③喷淋堵塞滴水 ④压榨掉毛粘毯","看孔洞分布（横幅位置）→查除渣/筛浆→查喷淋→查毛毯","加强净化、消泡、通喷淋、洗毯","胶粘物控制、定期洗网洗毯"],
["压花/压痕","纸面压痕、毯印明显","①线压过高 ②毛毯接缝/异物 ③靴压压力分布不均","对照压区位置→停机查毯面→查压力分布","降线压、清理异物、校准靴压分区","换毯后低压磨合"],
["皱褶","纸页起皱、折子","①水分横幅不均 ②张力不均、辊子不平行 ③边部松紧差","测横幅水分→查各辊平行度→查引纸张力","调喷淋/蒸汽箱、校辊、调张力","横幅水分定期扫描"],
["定量波动","定量忽高忽低","①浆浓/流量波动 ②冲浆泵不稳 ③定量阀/控制回路问题","看定量曲线周期→查浆浓→查流量计","稳浆浓、修控制阀、整定PID","定量控制投自动并巡检"],
["水分不均（横幅）","两边干中间湿或反之","①喷淋/蒸汽箱分布 ②毛毯横幅透气差 ③烘缸冷凝水排放不均","横幅取样测水分→查喷淋嘴→查疏水阀","调分区喷淋、洗毯、修疏水","水分扫描仪校准"],
["掉毛掉粉","纸面掉毛、印刷掉粉","①表面强度低、施胶不足 ②细小纤维多 ③压光不足","查施胶量→查表面强度→查配比","加表面施胶/淀粉、优化配比、调压光","表面强度每班抽检"],
["施胶不良","吸水性高、渗透","①AKD/ASA用量或熟化问题 ②pH/碱度不当 ③填料吸附","查施胶剂流量与浓度→查pH→查熟化时间","调用量、控pH、查乳液质量","施胶度每班测Cobb值"],
["厚度/松厚度不足","厚度低、松厚度不达标","①压榨/压光过压 ②配比中短纤维多 ③打浆度过高","查各压区线压→查配比→查打浆度","降线压、加松厚浆种、降打浆","厚度-线压曲线存档"],
["边裂","纸边开裂、裂口","①边部水分低过干 ②切边刀钝 ③边部定量低","看裂口位置→测边部水分→查切边","边部保湿、换刀、调边部流量","切边刀定期更换"],
["结合力低（层间）","分层、层间结合差","①层间水分/喷淋不足 ②各层浆料差异大 ③压榨不足","做层间剥离→查层间喷淋淀粉→查各层浓度","加层间喷淋、调层比、加压","层间结合力抽检"],
["耐折度低","耐折次数不达标","①纤维短/配比问题 ②打浆不足或过度 ③水分过低","查配比与打浆度→查成纸水分","优化长纤维比例、调打浆、控水分","耐折与配比对应记录"],
["白度/色差波动","本色纸颜色深浅不一","①浆料白度波动（本色浆） ②配比变化 ③染料/增白剂问题","查来浆白度→查配比执行","来浆分级使用、稳配比","来浆白度每批检测"],
["浆斑/湿斑","纸面湿斑、浆块","①浆料分散不良 ②网部脱水不均 ③喷淋滴水","看斑形分布→查流浆箱→查喷淋","改善分散、调脱水元件、通喷淋","流浆箱定期清洗"],
["粘缸/粘辊","纸页粘烘缸、剥离困难","①施胶/淀粉过多 ②烘缸温度过高 ③剥离剂不足","查施胶量→查缸温曲线→查剥离剂","降施胶、调温度曲线、加剥离剂","缸面清洁周期"],
["卷取松紧不均","纸卷松边、暴筋、错层","①张力控制 ②水分横幅不均 ③卷取压力","看卷面→查张力曲线→查横幅水分","调张力/压力曲线、均水分","卷取参数按定量存档"],
["泡沫/气泡眼","纸面气泡、泡沫多","①消泡剂不足 ②浆料含气、跌落大 ③化学品相容性","查消泡剂→查白水系统跌落点","加消泡剂、减少跌落、查化学品顺序","白水系统巡检"],
["筛浆机堵塞","筛浆机压差高、跳闸","①浆渣多 ②筛板磨损/堵塞 ③浓度过高","看压差→查排渣率→停机查筛板","降浓度、调排渣、清筛板","压差趋势报警"],
["烘缸温度不均","缸温横幅差大、水分难控","①疏水阀故障 ②冷凝水积存 ③蒸汽压力波动","测缸面温度→查疏水阀→查蒸汽压力","修疏水、排冷凝水、稳汽压","疏水阀定期检测"]
];
var TERMS=[["basis weight","定量","单位面积纸重 g/m²"],["moisture","水分","纸中含水率%"],["caliper","厚度","纸厚 mm"],["bulk","松厚度","厚度/定量 cm³/g"],["freeness/CSF","游离度","浆料滤水性能 mL"],["beating degree","打浆度","°SR，越高越难滤水"],["consistency","浆浓","浆料浓度%"],["headbox","流浆箱","上浆成形关键设备"],["wire section","网部","成形脱水段"],["press section","压榨部","一压/二压/靴压脱水"],["shoe press","靴压","宽压区压榨"],["dryer section","烘缸部","蒸汽干燥段"],["size press","施胶机","表面施胶"],["calender","压光机","整饰厚度光泽"],["reel","卷取","成卷段"],["broke","损纸","回抄废纸"],["white water","白水","网部脱出水"],["retention","留着率","填料细小纤维留着"],["sizing","施胶","抗水处理 AKD/ASA"],["fold endurance","耐折度","耐折次数"],["ply bond","层间结合力","层间剥离强度"],["Cobb value","吸水性","Cobb值 g/m²"],["formation","匀度","纸页均匀程度"],["machine direction (MD)","纵向","纸机运行方向"],["cross direction (CD)","横向","幅宽方向"]];
var STD_DEFAULT={"本色纸杯纸":{"定量":"230-320 g/m²","水分":"6-8%","厚度":"按定量 松厚度≥1.3","耐折":"纵≥30次(参考)","Cobb":"≤25 g/m²(参考)","层间结合":"≥250 J/m²(参考)"},"液包原纸":{"定量":"按规格","水分":"6-8%","厚度":"按规格","耐折":"参考厂标","Cobb":"参考厂标","挺度":"参考厂标"},"化学品":{"AKD":"8-15 kg/t纸(参考)","阳离子淀粉":"5-10 kg/t","助留剂":"0.2-0.5 kg/t","消泡剂":"按泡沫量","表面淀粉":"30-60 kg/t(参考)"},"配比打浆":{"打浆度":"面/衬/芯按工艺单","游离度":"按浆线标准","层比":"面:衬:芯:底见工艺单"}};
var SOP_DEFAULT={"改定量":["通知制浆调整配比/浓度","调整冲浆泵流量与定量阀","调整车速与各压区线压","调整烘缸蒸汽压力曲线","调整施胶量与压光压力","首卷全检定量/水分/厚度","记录新参数到生产记录"],"改纸种":["确认新纸种工艺单与配比","浆塔低液位冲塔换产","清洗流浆箱与网部","更换/调整毛毯状态确认","化学品切换与管路冲洗","首卷全检+留样","记录改纸时长与损纸"],"开机":["检查网毯张力与跑偏","各辊/轴承润滑确认","蒸汽系统暖缸排水","真空系统启动查真空度","上浆引纸、逐步提速","施胶/压光投入","首卷检验合格后正常卷取"],"计划停机":["降速停浆、冲洗流浆箱","网毯清洗保湿","烘缸降温排冷凝水","化学品管路冲洗防堵","设备点检与缺陷登记","现场5S与交接记录"]};
var CHECK_DEFAULT={"网部":["成形网张力/跑偏","喷淋嘴堵塞","真空箱真空度","流浆箱唇板"],"压榨":["一压/二压线压","靴压油压/温度","毛毯状态/含水","真空系统"],"烘缸":["缸温曲线","疏水阀","蒸汽压力","缸面清洁"],"施胶":["施胶量/浓度","胶料温度","辊面状态"],"卷取":["张力","卷取压力","切边刀","纸卷外观"]};
var SAFETY=["烘缸/蒸汽：严禁带压拆卸疏水阀与法兰，停机泄压后作业","卷取/压区：手严禁伸入压区与卷取辊间，处理断纸先降速","化学品：AKD/碱液佩戴护目镜手套，泄漏先隔离再冲洗","高压水/气：吹扫时枪口不对人，气管接头防脱","吊装浆包：吊带检查、人员不站吊物下方","电气：湿手不操作配电柜，检修挂牌上锁","高空/地坑：系安全带、通风检测后进入","叉车：人车分流，纸卷堆放防倾倒"];
var TABS=[["cases","🩺 纸病案例"],["calc","🧮 工艺计算"],["quality","✅ 质量判定"],["handover","🔄 交接班"],["std","📏 参数速查"],["sop","📋 SOP检查单"],["check","🔧 设备点检"],["breaks","📉 断纸统计"],["terms","📖 术语词典"],["oee","📊 班组OEE"],["safety","⛑ 安全红线"],["stock","📦 库存提醒"]];
var cur="cases";
function ensureModal(){
  if(document.getElementById("paperProM"))return;
  var m=document.createElement("div");m.className="mbk hidden";m.id="paperProM";
  m.innerHTML='<div class="md" style="max-width:920px"><div class="mdh" style="background:linear-gradient(90deg,#7c2d12,#b45309)"><h3>🏭 造纸专业</h3><button class="mdc" onclick="cls(\'paperProM\')">✕</button></div><div class="mdb"><div id="ppTabs" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px"></div><div id="ppBody"></div></div></div>';
  document.body.appendChild(m);
}
window.openPaperPro=function(tab){ensureModal();cur=tab||cur;document.getElementById("paperProM").classList.remove("hidden");render();};
function tabsHtml(){return TABS.map(function(t){return '<button class="btn'+(cur===t[0]?" p":"")+'" onclick="ppGo(\''+t[0]+'\')">'+t[1]+'</button>';}).join("");}
window.ppGo=function(t){cur=t;render();};
function render(){document.getElementById("ppTabs").innerHTML=tabsHtml();document.getElementById("ppBody").innerHTML=VIEWS[cur]();if(AFTER[cur])AFTER[cur]();}
function inp(id,ph,val,type){return '<input class="inp" id="'+id+'" type="'+(type||"text")+'" placeholder="'+esc(ph)+'" value="'+esc(val==null?"":val)+'" style="margin:2px 0">';}
function num(id){var e=document.getElementById(id);return e?parseFloat(e.value)||0:0;}
function photoBtn(cb){return '<label class="btn" style="cursor:pointer">📷 拍照<input type="file" accept="image/*" capture="environment" style="display:none" onchange="ppPhoto(this,\''+cb+'\')"></label>';}
window.ppPhoto=function(el,cb){var f=el.files&&el.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var img=new Image();img.onload=function(){var c=document.createElement("canvas");var s=Math.min(1,800/img.width);c.width=img.width*s;c.height=img.height*s;c.getContext("2d").drawImage(img,0,0,c.width,c.height);window[cb](c.toDataURL("image/jpeg",0.7));};img.src=r.result;};r.readAsDataURL(f);};
var tmpPhoto="";
window.ppSetPhoto=function(u){tmpPhoto=u;toast2("📷 照片已附上，保存时一并存入");};

var VIEWS={},AFTER={};
/* 1 案例库 */
VIEWS.cases=function(){var d=D();var all=CASES.map(function(c,i){return{id:"seed"+i,name:c[0],sym:c[1],cause:c[2],steps:c[3],fix:c[4],prev:c[5]};}).concat(d.cases);
 return '<input class="inp" id="ppCaseQ" placeholder="搜索纸病/现象/原因..." oninput="ppCaseFilter()"> <button class="btn p" onclick="ppCaseAdd()">＋ 新增案例</button> '+photoBtn("ppSetPhoto")+'<div id="ppCaseList" style="margin-top:8px">'+all.map(caseHtml).join("")+'</div>';};
function caseHtml(c){return '<details class="ac" data-q="'+esc(c.name+c.sym+c.cause)+'"><summary><strong>'+esc(c.name)+'</strong> <span style="color:#64748b">'+esc(c.sym)+'</span></summary><div style="font-size:12.5px;line-height:1.7"><b>原因(概率序)：</b>'+esc(c.cause)+'<br><b>排查：</b>'+esc(c.steps)+'<br><b>处理：</b>'+esc(c.fix)+'<br><b>预防：</b>'+esc(c.prev)+(c.img?'<br><img src="'+c.img+'" style="max-width:100%;border-radius:8px">':"")+'</div></details>';}
window.ppCaseFilter=function(){var q=document.getElementById("ppCaseQ").value.trim();document.querySelectorAll("#ppCaseList details").forEach(function(e){e.style.display=!q||e.getAttribute("data-q").indexOf(q)>=0?"":"none";});};
window.ppCaseAdd=function(){var name=prompt("案例名称");if(!name)return;var sym=prompt("现象")||"",cause=prompt("原因(按概率排)")||"",steps=prompt("排查顺序")||"",fix=prompt("处理办法")||"",prev=prompt("预防")||"";var d=D();d.cases.unshift({id:uid("case"),name:name,sym:sym,cause:cause,steps:steps,fix:fix,prev:prev,img:tmpPhoto,ts:Date.now()});tmpPhoto="";save(d);render();toast2("✅ 案例已存");};
/* 2 计算器 */
VIEWS.calc=function(){var c=D().calc;function f(id,label,ph){return '<label style="font-size:12px">'+label+inp(id,ph,c[id],"number")+'</label>';}
 return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">'
 +f("speed","车速 m/min","如 600")+f("width","幅宽 m","如 4.2")+f("bw","定量 g/m²","如 280")+f("moist","水分 %","如 7")+f("hours","班时长 h","8")
 +f("pulp","浆耗 t","")+f("paper","成纸 t","")+f("brokeT","损纸 t","")+f("sizeKg","施胶剂 kg","")+f("steam","蒸汽 t","")+'</div>'
 +'<button class="btn p" onclick="ppCalc()" style="margin-top:8px">计算</button><div id="ppCalcOut" style="margin-top:8px;line-height:1.9;font-size:13px"></div>'
 +'<div style="color:#64748b;font-size:11.5px">公式：小时产量=车速×幅宽×定量×60/1e6(t)；绝干量=产量×(1-水分)；浆耗率=浆耗/成纸；损纸率=损纸/(成纸+损纸)；施胶量=施胶剂kg/成纸t；蒸汽单耗=蒸汽t/成纸t</div>';};
window.ppCalc=function(){var d=D();["speed","width","bw","moist","hours","pulp","paper","brokeT","sizeKg","steam"].forEach(function(k){d.calc[k]=document.getElementById(k).value;});save(d);
 var h=num("speed")*num("width")*num("bw")*60/1e6,shift=h*(num("hours")||8),dry=shift*(1-num("moist")/100);
 var o="小时产量 <b>"+h.toFixed(2)+" t/h</b>，班产量 <b>"+shift.toFixed(1)+" t</b>，绝干量 <b>"+dry.toFixed(1)+" t</b>（定量修正：绝干定量="+(num("bw")*(1-num("moist")/100)).toFixed(1)+" g/m²）";
 if(num("paper"))o+="<br>浆耗率 <b>"+(num("pulp")/num("paper")).toFixed(3)+" t/t</b>，施胶量 <b>"+(num("sizeKg")/num("paper")).toFixed(1)+" kg/t</b>，蒸汽单耗 <b>"+(num("steam")/num("paper")).toFixed(2)+" t/t</b>";
 if(num("paper")+num("brokeT"))o+="<br>损纸率 <b>"+(num("brokeT")/(num("paper")+num("brokeT"))*100).toFixed(2)+"%</b>";
 document.getElementById("ppCalcOut").innerHTML=o;};
/* 3 质量判定 */
VIEWS.quality=function(){var s=(typeof all!=="undefined"&&typeof actId!=="undefined")?all.find(function(x){return x.id===actId;}):null;
 var bw=s&&s.specs?(String(s.specs).match(/\d+/)||[])[0]:"";
 var rows=[["定量 g/m²",bw,"±3%"],["水分 %","7","±1"],["厚度 mm","","±5%"],["耐折 次","","≥标准"],["层间结合 J/m²","","≥标准"],["Cobb g/m²","","≤标准"]];
 return '<div style="font-size:12.5px;color:#475569">当前工艺单：<b>'+esc(s?s.title:"未选")+'</b>（定量标准自动带入，其余标准可改）</div>'
 +rows.map(function(r,i){return '<div style="display:grid;grid-template-columns:110px 1fr 1fr 90px;gap:5px;align-items:center;margin:4px 0"><span>'+r[0]+'</span>'+inp("qStd"+i,"标准",r[1],"number")+inp("qVal"+i,"实测","","number")+'<span id="qRes'+i+'"></span></div>';}).join("")
 +'<button class="btn p" onclick="ppQuality()">判定</button> <button class="btn" onclick="ppQualitySave()">存入生产记录备注</button><div id="ppQOut" style="margin-top:8px;line-height:1.8"></div>';};
window._ppQText="";
window.ppQuality=function(){var lines=[],bad=0;for(var i=0;i<6;i++){var std=num("qStd"+i),v=num("qVal"+i),el=document.getElementById("qRes"+i);if(!std||!v){el.textContent="";continue;}
 var dev=(v-std)/std*100,ok=Math.abs(dev)<=5;if(!ok)bad++;el.innerHTML='<b style="color:'+(ok?"#15803d":"#dc2626")+'">'+(ok?"合格":"超标")+" "+dev.toFixed(1)+"%</b>";
 lines.push(el.parentNode.firstChild.textContent+" 标准"+std+" 实测"+v+" 偏差"+dev.toFixed(1)+"%"+(ok?"":"(超标)"));}
 window._ppQText="质量判定 "+today()+"："+lines.join("；")+(bad?"，超标"+bad+"项":"，全部合格");
 document.getElementById("ppQOut").innerHTML=esc(window._ppQText);};
window.ppQualitySave=function(){if(!window._ppQText)ppQuality();var s=(typeof all!=="undefined")?all.find(function(x){return x.id===actId;}):null;
 if(!s||!(s.productionRecords||[]).length){toast2("当前工艺单还没有生产记录，先新增班次");return;}
 var r=s.productionRecords[0];r.labResults=r.labResults||{};r.labResults.shiftInsight=((r.labResults.shiftInsight||"")+" "+window._ppQText).trim();r.updatedAt=Date.now();s.updatedAt=Date.now();
 if(typeof dbPut==="function")dbPut(s);toast2("✅ 已存入最新生产记录备注");};
/* 4 交接班 */
var HO_ITEMS=["浆料配比/打浆度正常","化学品库存与流量","毛毯/网部状态","烘缸蒸汽与疏水","施胶系统","纸病/异常点","设备缺陷","安全事项"];
VIEWS.handover=function(){var d=D();var last=d.handover[0];
 return '<div style="display:flex;gap:5px;flex-wrap:wrap">'+inp("hoShift","班组 如 甲/中","")+inp("hoName","交班人","")+'</div>'
 +HO_ITEMS.map(function(t,i){return '<label style="display:block;padding:5px 0"><input type="checkbox" id="ho'+i+'"> '+t+'</label>';}).join("")
 +inp("hoAbn","异常/未完成（自动带入下班）",last&&last.abn?last.abn:"")
 +'<button class="btn p" onclick="ppHandover()">生成交班小结</button> <button class="btn" onclick="ppCopy(\'ppHoOut\')">复制小结</button>'
 +'<div id="ppHoOut" style="white-space:pre-wrap;margin-top:8px;line-height:1.8"></div>'
 +(d.handover.length?'<h4>历史交接</h4>'+d.handover.slice(0,5).map(function(h){return '<div class="ac">'+esc(h.date+" "+h.shift+" "+h.name+" 异常:"+h.abn)+'</div>';}).join(""):"");};
window.ppHandover=function(){var done=[],undone=[];HO_ITEMS.forEach(function(t,i){(document.getElementById("ho"+i).checked?done:undone).push(t);});
 var rec={id:uid("ho"),date:today(),shift:document.getElementById("hoShift").value,name:document.getElementById("hoName").value,abn:document.getElementById("hoAbn").value,done:done,undone:undone,ts:Date.now()};
 var d=D();d.handover.unshift(rec);save(d);
 document.getElementById("ppHoOut").textContent="【交接班】"+rec.date+" "+rec.shift+"班 "+rec.name+"\n已确认："+(done.join("、")||"无")+"\n未完成："+(undone.join("、")||"无")+"\n异常/注意："+(rec.abn||"无");};
window.ppCopy=function(id){var t=document.getElementById(id).textContent;if(navigator.clipboard)navigator.clipboard.writeText(t);toast2("✅ 已复制");};
/* 5 参数速查 */
VIEWS.std=function(){var d=D();var std=Object.assign({},STD_DEFAULT,d.std);
 return '<input class="inp" id="ppStdQ" placeholder="搜索参数..." oninput="ppStdFilter()"> <button class="btn" onclick="ppStdEdit()">✏️ 改厂内标准</button>'
 +Object.keys(std).map(function(g){return '<h4>'+esc(g)+'</h4>'+Object.keys(std[g]).map(function(k){return '<div class="ac" data-q="'+esc(g+k+std[g][k])+'"><b>'+esc(k)+'</b>：'+esc(std[g][k])+'</div>';}).join("");}).join("")
 +'<div style="color:#64748b;font-size:11.5px">数值为参考范围，请改成厂内标准后以厂标为准。</div>';};
window.ppStdFilter=function(){var q=document.getElementById("ppStdQ").value.trim();document.querySelectorAll("#ppBody .ac[data-q]").forEach(function(e){e.style.display=!q||e.getAttribute("data-q").indexOf(q)>=0?"":"none";});};
window.ppStdEdit=function(){var g=prompt("分组（如 本色纸杯纸）");if(!g)return;var k=prompt("参数名");if(!k)return;var v=prompt("厂内标准值");if(v==null)return;var d=D();d.std[g]=d.std[g]||{};d.std[g][k]=v;save(d);render();};
/* 6 SOP */
VIEWS.sop=function(){var d=D();var sops=Object.assign({},SOP_DEFAULT);d.sops.forEach(function(s){sops[s.name]=s.steps;});
 return Object.keys(sops).map(function(name){return '<details class="ac"><summary><strong>'+esc(name)+'SOP</strong></summary>'
  +sops[name].map(function(t){return '<label style="display:block;padding:4px 0"><input type="checkbox"> '+esc(t)+'</label>';}).join("")
  +'<button class="btn" onclick="ppSopEdit(\''+esc(name)+'\')">✏️ 编辑本套</button></details>';}).join("");};
window.ppSopEdit=function(name){var d=D();var cur=(d.sops.find(function(s){return s.name===name;})||{}).steps||SOP_DEFAULT[name]||[];
 var txt=prompt("每行一步",cur.join("\n"));if(txt==null)return;var steps=txt.split("\n").map(function(x){return x.trim();}).filter(Boolean);
 d.sops=d.sops.filter(function(s){return s.name!==name;});d.sops.push({id:uid("sop"),name:name,steps:steps,ts:Date.now()});save(d);render();};
/* 7 点检 */
VIEWS.check=function(){var d=D();var todayRec=d.checks.filter(function(c){return c.date===today();});
 var total=Object.values(CHECK_DEFAULT).flat().length,done=todayRec.filter(function(c){return c.ok;}).length;
 return '<div>今日完成率 <b>'+(total?Math.round(done/total*100):0)+'%</b>（'+done+"/"+total+'） '+photoBtn("ppSetPhoto")+'</div>'
 +Object.keys(CHECK_DEFAULT).map(function(g){return '<h4>'+g+'</h4>'+CHECK_DEFAULT[g].map(function(t){var rec=todayRec.find(function(c){return c.item===t;});
   return '<div style="display:flex;justify-content:space-between;padding:4px 0"><span>'+esc(t)+(rec?(rec.ok?' <b style="color:#15803d">正常</b>':' <b style="color:#dc2626">异常:'+esc(rec.note||"")+'</b>'):"")+'</span><span><button class="btn" onclick="ppCheck(\''+esc(t)+'\',1)">正常</button> <button class="btn" onclick="ppCheck(\''+esc(t)+'\',0)">异常</button></span></div>';}).join("");}).join("");};
window.ppCheck=function(item,ok){var note=ok?"":(prompt("异常描述")||"");var d=D();d.checks=d.checks.filter(function(c){return !(c.date===today()&&c.item===item);});
 d.checks.unshift({id:uid("chk"),date:today(),item:item,ok:!!ok,note:note,img:ok?"":tmpPhoto,ts:Date.now()});tmpPhoto="";save(d);render();};
/* 8 断纸统计 */
VIEWS.breaks=function(){var d=D();var mon=today().slice(0,7);var list=d.breaks.filter(function(b){return String(b.date).slice(0,7)===mon;});
 var by={};list.forEach(function(b){by[b.cause]=(by[b.cause]||0)+ (Number(b.mins)||0);});
 var arr=Object.keys(by).map(function(k){return[k,by[k]];}).sort(function(a,b){return b[1]-a[1];});
 var max=arr.length?arr[0][1]:1,tot=arr.reduce(function(s,x){return s+x[1];},0),cum=0;
 return '<div style="display:flex;gap:5px;flex-wrap:wrap">'+inp("brCause","原因分类 如 边裂/孔洞/强度","")+inp("brMins","停机分钟","","number")+'<button class="btn p" onclick="ppBreakAdd()">＋ 记录断纸</button></div>'
 +'<h4>'+mon+' 帕累托（按停机分钟）总计 '+tot+' 分钟</h4>'
 +(arr.length?arr.map(function(x){cum+=x[1];return '<div style="margin:5px 0"><div style="display:flex;justify-content:space-between"><span>'+esc(x[0])+'</span><span>'+x[1]+'分 累计'+Math.round(cum/tot*100)+'%</span></div><div style="height:14px;background:#e2e8f0;border-radius:4px"><div style="height:14px;width:'+Math.round(x[1]/max*100)+'%;background:#b45309;border-radius:4px"></div></div></div>';}).join(""):'<div style="color:#64748b">本月暂无记录</div>')
 +d.breaks.slice(0,8).map(function(b){return '<div class="ac">'+esc(b.date+" "+b.cause+" "+b.mins+"分钟")+'</div>';}).join("");};
window.ppBreakAdd=function(){var c=document.getElementById("brCause").value.trim();if(!c)return;var d=D();d.breaks.unshift({id:uid("br"),date:today(),cause:c,mins:num("brMins"),ts:Date.now()});save(d);render();};
/* 9 术语 */
VIEWS.terms=function(){var d=D();var all=TERMS.concat(d.terms.map(function(t){return[t.en,t.zh,t.def];}));
 return '<input class="inp" id="ppTermQ" placeholder="搜索中英文..." oninput="ppTermFilter()"> <button class="btn" onclick="ppTermAdd()">＋ 加词</button>'
 +'<div id="ppTermList">'+all.map(function(t){return '<div class="ac" data-q="'+esc(t.join(" "))+'"><b>'+esc(t[1])+'</b> '+esc(t[0])+' — '+esc(t[2])+'</div>';}).join("")+'</div>';};
window.ppTermFilter=function(){var q=document.getElementById("ppTermQ").value.trim().toLowerCase();document.querySelectorAll("#ppTermList .ac").forEach(function(e){e.style.display=!q||e.getAttribute("data-q").toLowerCase().indexOf(q)>=0?"":"none";});};
window.ppTermAdd=function(){var zh=prompt("中文");if(!zh)return;var en=prompt("英文")||"",def=prompt("一句话解释")||"";var d=D();d.terms.unshift({id:uid("term"),zh:zh,en:en,def:def,ts:Date.now()});save(d);render();};
/* 10 OEE */
VIEWS.oee=function(){var d=D();var mon=today().slice(0,7);
 var rows=d.shifts.filter(function(s){return String(s.date).slice(0,7)===mon;});
 var byShift={};rows.forEach(function(s){var b=byShift[s.shift]=byShift[s.shift]||{out:0,good:0,stop:0,n:0};b.out+=Number(s.out)||0;b.good+=Number(s.good)||0;b.stop+=Number(s.stop)||0;b.n++;});
 return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:5px">'+inp("oeShift","班组","")+inp("oeOut","产量t","","number")+inp("oeGood","合格t","","number")+inp("oeStop","停机分钟","","number")+'</div>'
 +'<button class="btn p" onclick="ppOeeAdd()">＋ 记一班</button><h4>'+mon+' 班组对比</h4>'
 +(Object.keys(byShift).length?Object.keys(byShift).map(function(k){var b=byShift[k];var q=b.out?b.good/b.out*100:0;var avail=Math.max(0,(480-b.stop)/480*100);return '<div class="ac"><b>'+esc(k)+'班</b> '+b.n+'班 产量'+b.out.toFixed(1)+'t 合格率'+q.toFixed(1)+'% 时间开动率'+avail.toFixed(1)+'% OEE≈'+(q*avail/100).toFixed(1)+'%</div>';}).join(""):'<div style="color:#64748b">本月暂无数据</div>');};
window.ppOeeAdd=function(){var sh=document.getElementById("oeShift").value.trim();if(!sh)return;var d=D();d.shifts.unshift({id:uid("oe"),date:today(),shift:sh,out:num("oeOut"),good:num("oeGood"),stop:num("oeStop"),ts:Date.now()});save(d);render();};
/* 11 安全 */
VIEWS.safety=function(){return SAFETY.map(function(t,i){return '<div class="ac" style="border-left:4px solid #dc2626"><b>红线'+(i+1)+'：</b>'+esc(t)+'</div>';}).join("")
 +'<button class="btn p" onclick="ppCopy(\'ppSafeTxt\')">复制班前会文本</button><div id="ppSafeTxt" style="display:none">'+esc("【安全红线】\n"+SAFETY.join("\n"))+'</div>';};
/* 12 库存 */
VIEWS.stock=function(){var d=D();var low=d.stock.filter(function(s){return Number(s.qty)<=Number(s.min);});
 return (low.length?'<div class="ac" style="background:#fef2f2;color:#b91c1c">⚠ 低于阈值：'+low.map(function(s){return esc(s.name);}).join("、")+'</div>':"")
 +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:5px">'+inp("stName","物料 如 AKD","")+inp("stQty","库存量","","number")+inp("stUnit","单位 kg/t","")+inp("stMin","阈值","","number")+'</div>'
 +'<button class="btn p" onclick="ppStockAdd()">＋ 新增/更新库存</button>'
 +d.stock.map(function(s){var isLow=Number(s.qty)<=Number(s.min);return '<div class="ac" style="'+(isLow?"color:#b91c1c;font-weight:700":"")+'">'+esc(s.name)+"："+esc(s.qty)+esc(s.unit)+"（阈值"+esc(s.min)+"）"+(isLow?" ⚠补货":"")+'</div>';}).join("");};
window.ppStockAdd=function(){var n=document.getElementById("stName").value.trim();if(!n)return;var d=D();d.stock=d.stock.filter(function(s){return s.name!==n;});
 d.stock.unshift({id:uid("st"),name:n,qty:num("stQty"),unit:document.getElementById("stUnit").value,min:num("stMin"),ts:Date.now()});save(d);render();};
})();
