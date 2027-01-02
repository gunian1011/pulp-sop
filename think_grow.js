/* think_grow.js - 🌱 个人提升14项（判断拒绝/逻辑/表达+领导力），复用训练进度与云同步 */
var K_GROW="sop_think_grow",K_GROW_LOG="sop_think_grow_log";
S.growView="home";S.growId="";S.growPick={};S.growCheck={};S.growCalc={gain:5,cost:3,prob:60,worst:4,rev:"yes"};

/* ---------- 11. 真FSRS（FSRS-4.5参数，保留四自评，旧队列迁移） ---------- */
var FSRS_W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
function fsrsInitD(g){return Math.min(10,Math.max(1,FSRS_W[4]-(g-3)*FSRS_W[5]));}
function fsrsMigrate(it){
  if(!it||it.fsrs)return it;
  var iv=Math.max(1,Number(it.interval)||1);
  it.stability=iv; /* 旧间隔≈稳定性 */
  it.difficulty=Math.min(10,Math.max(1,11-(Number(it.ease)||2.5)*2.6));
  it.reps=(it.stage||0)+1;it.lapses=it.lastGrade===0?1:0;it.fsrs=1;
  if(!it.due)it.due=it.next||todayStr();it.next=it.due;
  return it;
}
function fsrsNext(it,grade){ /* grade 0忘了1模糊2记得3很熟 -> FSRS 1..4 */
  var g=grade+1,w=FSRS_W;
  if(!it||!it.fsrs||!it.stability){return Math.max(1,Math.round(w[g-1]));}
  var S0=Math.max(0.1,it.stability),D=Math.min(10,Math.max(1,it.difficulty||5));
  var R=Math.pow(1+(19/81)*(Math.max(1,it.interval||S0)/S0),-0.5); /* 可提取性 */
  var Dn=Math.min(10,Math.max(1,D-w[6]*(g-3)));
  Dn=w[7]*fsrsInitD(3)+(1-w[7])*Dn;
  var Sn;
  if(g===1){Sn=w[11]*Math.pow(Dn,-w[12])*(Math.pow(S0+1,w[13])-1)*Math.exp(w[14]*(1-R));}
  else{var hard=g===2?w[15]:1,easy=g===4?w[16]:1;
    Sn=S0*(1+Math.exp(w[8])*(11-Dn)*Math.pow(S0,-w[9])*(Math.exp(w[10]*(1-R))-1)*hard*easy);}
  Sn=Math.min(36500,Math.max(0.1,Sn));
  var iv=Math.round(Sn/ (19/81) * (Math.pow(0.9,-2)-1)); /* 目标保持率90% */
  return Math.min(180,Math.max(1,iv||1));
}
function nextInterval(it,grade){fsrsMigrate(it);return fsrsNext(it,grade);}
function finishReviewItem(type,id,grade){
  var s=schedGet(),k=type+":"+id,it=s[k];if(!it)return;
  fsrsMigrate(it);if(grade==null)grade=2;
  it.interval=fsrsNext(it,grade);it.stability=it.interval;
  it.difficulty=Math.min(10,Math.max(1,(it.difficulty||5)-FSRS_W[6]*((grade+1)-3)));
  it.reps=(it.reps||0)+1;if(grade===0)it.lapses=(it.lapses||0)+1;
  it.stage=Math.min((it.stage||0)+1,10);
  it.due=addDaysStr(todayStr(),it.interval);it.next=it.due;
  it.lastGrade=grade;it.updatedAt=Date.now();s[k]=it;lsSet(K_SCHED,s);
  toast("复习完成，"+it.interval+" 天后（"+it.due+"）再见（FSRS）");
  renderLearn();
}

/* ---------- 13. 思维模型扩充20个（补进79库，标失效条件） ---------- */
var MODELS_EXTRA=[
["认知","期望值思维","先算概率×收益，再决定值不值得","接活/投入前","接代班前算：加班费×拿到概率 vs 熬夜后第二天出错代价","概率纯属拍脑袋、或最坏结果承受不起时"],
["认知","基础概率","先看大盘比例，再看个案细节","被个案吓住时","听说某浆料出过事，先看它全年合格率再决定换不换","样本环境已根本改变、旧比例不再适用时"],
["认知","回归均值","极端表现后大概率回到平均","奖惩归因时","某班产量冲新高，别急着照搬做法，下班多半回落","背后有真实结构性改变而非随机波动时"],
["认知","事前验尸","假设已失败，倒推死因并提前堵","大决定拍板前","新工艺上机前先想：若三个月后叫停，最可能是哪三条","团队不敢说真话、只走过场时"],
["认知","钢人论证","先把对方观点补到最强再反驳","争论僵持时","反对换浆前，先承认对方省成本的理由成立到哪一步","对方根本不讲理、只想拖延时"],
["认知","可证伪性","说不清什么证据能推翻它，就不是判断","听经验之谈时","「这浆就是不行」要问：什么数据出现你就改口","纯价值选择、无对错之分时"],
["组织","帕金森定律","工作会膨胀到占满可用时间","排期拖沓时","检修给一天就干一天，给半天反而干完","任务本身不可压缩、硬压只会降质量时"],
["组织","布鲁克斯定律","向延期项目加人只会更延期","赶工加人时","大修已延期，再塞新人要老人带教反而更慢","任务可完全并行拆分、无需沟通时"],
["组织","康威定律","组织结构决定产品结构","跨部门扯皮时","浆、抄、整三段各管一段，纸病就卡在交界处","小团队一人多岗、结构不分时"],
["组织","古德哈特定律","指标一旦成目标就不再是好指标","考核变形时","只考核产量，班组就牺牲质量冲产量","指标与真实目标高度一致且难作弊时"],
["战略","不对称下注","下行有限、上行很大的事值得多试","选机会时","花两小时试新配比，失败损失小、成了长期省钱","下行被低估、连环爆雷时"],
["战略","路径依赖","早期选择锁死后续选项","选设备/供应商时","选了某家DCS系统，十年备件都得跟它走","转换成本低、可随时切换时"],
["战略","临界点","积累到某点后变化突然加速","坚持没效果时","质量记录攒够半年，规律才突然看得清","系统是线性的、没有阈值时"],
["战略","红皇后效应","原地踏步等于相对落后","行业在进步时","同行都在降汽耗，你不降报价就没竞争力","市场静止、无竞争时"],
["竞争","比较优势","做自己相对最擅长的，其余交换","分工安排时","你调浆强、他算账强，各干所长总产出更高","交换成本高、没人接另一半时"],
["竞争","囚徒困境破解","重复博弈+透明惩罚促成合作","班组抢资源时","各班抢好浆的账公开贴出，抢的代价看得见","只打一次交道、无未来约束时"],
["创新","奥卡姆与反奥卡姆","简单优先，但别简单到漏掉关键","排查故障时","先查常见原因，但查完没有就别硬套","系统本身复杂、多因耦合时"],
["创新","限制性信念","先分清是真限制还是习惯假设","方案被否时","「夜班不能调浆」是规定还是老习惯，查文件","涉及安全红线、真规定时"],
["认知","注意力预算","注意力是有限资源，要花在刀刃上","信息过载时","报警太多就分级，只让真异常响铃","关键信号稀少、漏报代价极大时"],
["认知","二阶思维","多想一步：然后呢","做决定时","降车速提质量，然后呢？订单交期会不会爆","事情简单直接、无连锁反应时"]
];
MODELS_EXTRA.forEach(function(m){MODELS.push(m);});

/* ---------- 内容数据 ---------- */
var GROW_ITEMS=[
{id:"g1",icon:"🚧",title:"1. 拒绝边界包",tag:"判断拒绝",remember:"拒绝公式：明确的「不」＋一句真实原因＋一个替代方案；对方追问就升一级。"},
{id:"g2",icon:"❓",title:"2. 判断前置四问",tag:"判断拒绝",remember:"答应前过四问：可逆吗、机会成本、二阶后果、退路。"},
{id:"g3",icon:"🧠",title:"3. 认知偏差12条",tag:"逻辑",remember:"先怀疑自己的第一反应：我中了哪条偏差？"},
{id:"g4",icon:"🔍",title:"4. 批判性提问12维",tag:"逻辑",remember:"听任何结论先扫12维：论点、理由、证据、假设……"},
{id:"g5",icon:"🪤",title:"5. 逻辑谬误28种＋识别题",tag:"逻辑",remember:"话说得响不等于对，先看推理结构错在哪。"},
{id:"g6",icon:"🗣️",title:"6. 表达三框架 PREP/SCQA/STAR",tag:"表达",remember:"说观点用PREP、做提案用SCQA、讲案例用STAR。"},
{id:"g7",icon:"💬",title:"7. 反馈 SBI / COIN",tag:"领导力",remember:"反馈只谈情境-行为-影响，不给人贴标签。"},
{id:"g8",icon:"🤝",title:"8. 谈判六战术",tag:"领导力",remember:"谈判先备退路（BATNA），交换不让步。"},
{id:"g9",icon:"👷",title:"9. 带班组清单",tag:"领导力",remember:"授权四要素：目标、边界、资源、检查点，缺一不可。"},
{id:"g10",icon:"📕",title:"10. 毛选思维框架卡",tag:"逻辑",remember:"读毛选对照7模型：这篇在用哪个？"},
{id:"g11",icon:"🔁",title:"11. 真FSRS复习算法",tag:"学习系统",remember:"四自评不变，间隔由稳定性/难度/保持率算。"},
{id:"g12",icon:"🧮",title:"12. 决策量化工具",tag:"判断拒绝",remember:"接不接先算期望值，再看最坏情况扛不扛得住。"},
{id:"g13",icon:"🧩",title:"13. 思维模型扩充20个",tag:"逻辑",remember:"模型库已扩到99个，每个新模型标了失效条件。"},
{id:"g14",icon:"📚",title:"14. 个人提升书单",tag:"学习系统",remember:"判断/逻辑/表达/领导力各5本，按目标挑着读。"}
];
function growDone(id){return progDone(K_GROW,id);}
function growFinish(id){progMark(K_GROW,id);schedReview("grow",id);
  var log=lsGet(K_GROW_LOG,[]);if(!Array.isArray(log))log=[];
  log.push({uid:thinkUid("gr"),ts:Date.now(),date:todayStr(),id:id});lsSet(K_GROW_LOG,log);
  toast("✅ 已完成，已进复习队列");renderGrow();}
function openGrow(id){S.growView="item";S.growId=id;S.growPick={};S.growCheck={};renderGrow();window.scrollTo(0,0);}
function backGrow(){S.growView="home";renderGrow();window.scrollTo(0,0);}
function growHead(it){return '<div class="card"><div class="row" style="margin-top:0"><button class="btn" onclick="backGrow()">← 个人提升</button><span class="tag">'+esc(it.tag)+'</span>'+(growDone(it.id)?'<span class="tag">✅ 已学</span>':'')+'</div><h2 style="margin-top:12px">'+it.icon+' '+esc(it.title)+'</h2>';}
function growFoot(it){return '<div class="fb ok">📌 '+esc(it.remember)+'</div><div class="row">'+(growDone(it.id)?'<button class="btn te" onclick="growFinish(\''+it.id+'\')">再学一遍，刷新复习</button>':'<button class="btn te" onclick="growFinish(\''+it.id+'\')">学完了，进复习队列 ✓</button>')+'</div></div>';}
function cardList(rows){return rows.map(function(r){return '<div class="five"><b>'+esc(r[0])+'</b><div class="mut" style="margin-top:4px">'+esc(r[1])+'</div>'+(r[2]?'<div class="reply" style="margin-top:6px">'+esc(r[2])+'</div>':'')+'</div>';}).join("");}
function quizHtml(qs,prefix){
  return qs.map(function(q,i){
    var pick=S.growPick[prefix+i];
    var h='<div class="five"><b>题'+(i+1)+'：'+esc(q.q)+'</b><div style="margin-top:8px">';
    q.opts.forEach(function(o,j){
      var cls="opt"+(pick===j?" sel":"")+(pick!=null?(j===q.ans?" good":(pick===j?" bad":"")):"");
      h+='<button class="'+cls+'" onclick="growQuiz(\''+prefix+'\','+i+','+j+')">'+esc(o)+'</button>';
    });
    if(pick!=null)h+='<div class="fb '+(pick===q.ans?"ok":"no")+'">'+esc(q.why)+'</div>';
    return h+'</div></div>';
  }).join("");
}
function growQuiz(prefix,i,j){S.growPick[prefix+i]=j;renderGrow();}
function checkHtml(items,prefix){
  return items.map(function(t,i){
    var on=!!S.growCheck[prefix+i];
    return '<button class="opt'+(on?" sel":"")+'" onclick="growCheck(\''+prefix+'\','+i+')">'+(on?"✅ ":"⬜ ")+esc(t)+'</button>';
  }).join("");
}
function growCheck(prefix,i){S.growCheck[prefix+i]=!S.growCheck[prefix+i];try{localStorage.setItem("sop_think_grow_check",JSON.stringify(S.growCheck));}catch(e){}renderGrow();}
try{S.growCheck=JSON.parse(localStorage.getItem("sop_think_grow_check")||"{}");}catch(e){}
function growSaveDraft(k,v){try{var d=JSON.parse(localStorage.getItem("sop_think_grow_draft")||"{}");d[k]=v;localStorage.setItem("sop_think_grow_draft",JSON.stringify(d));}catch(e){}}
function growDraft(k){try{return (JSON.parse(localStorage.getItem("sop_think_grow_draft")||"{}"))[k]||"";}catch(e){return "";}}
var BOOK_DETAIL={
"《界限》":[["界限是我的责任范围，不是自私","说不之前先分清：这是谁的事","拒绝时给理由但不辩护，辩护=给对方谈判筹码"],"同事临时甩活：这是他的排班责任，你帮是情分不是本分。","写下最近一次想拒绝却答应的事，标出责任本该是谁的。"],
"《关键对话》":[["先分清事实与故事：我看到的 vs 我猜的","对方沉默或激动=对话已不安全，先恢复安全感","先问对方看法再亮自己观点"],"和班长谈排班：先摆事实（连上两夜），别猜他针对你。","选一件憋着没说的事，用事实-感受-请求写三句。"],
"《谈判力》":[["谈利益不谈立场：对方要的背后是什么","BATNA决定底气，谈前先备退路","用客观标准（制度/数据）定分歧"],"争代班：对方要的是休息，你要的是公平，交换班次两全。","下次谈条件前，写下你的退路和对方的真实需求。"],
"《被讨厌的勇气》":[["课题分离：别人的评价是别人的课题","不寻求认可，人生才开始","共同体感觉：贡献感代替被表扬"],"拒绝后对方不高兴，那是他的情绪课题，不必你来背。","记录一次因怕被讨厌而答应的事，写下课题归谁。"],
"《原则》":[["把反复出现的判断写成原则，下次直接套","极度求真：先看事实再看面子","痛苦+反思=进步，复盘要留痕"],"代班原则写死：每月最多2夜、连夜不接，临场不用纠结。","写下你的3条拒绝原则，贴进事件复盘。"],
"《学会提问》":[["论点与理由分开看","证据质量决定结论可信度","警惕歧义与隐藏假设"],"供应商说浆料好：问证据（检测数据）还是只给结论。","拿一段广告/汇报，用12维扫一遍。"],
"《思考，快与慢》":[["系统1快而偏，系统2慢而准","锚定、框架、损失厌恶天天在影响你","重要决定强制启动系统2：写下来算"],"报价谈判先独立估价，不被对方第一个数锚住。","回想一次冲动决定，标出中了哪条偏差。"],
"《逻辑学导论》":[["论证=前提+结论，查前提真假与推理有效性","谬误多是结构错误而非观点错误","定义先行，词义不清争论无意义"],"开会争论先定义「质量达标」到底指哪个指标。","做本板块谬误识别题10道，错题进复习。"],
"《毛泽东选集》":[["矛盾分析抓主要矛盾","没有调查就没有发言权","实事求是、群众路线"],"纸病攻关先定主要矛盾，别十个问题一起打。","在经典精读读一篇，标出它用的模型。"],
"《穷查理宝典》":[["多元思维模型格栅，单模型必盲","逆向思考：先想怎么失败","能力圈：不懂的不下注"],"改工艺前逆向想：怎样改会出大事故，逐条堵。","从模型库挑一个模型，用到本周一件事上。"],
"《金字塔原理》":[["结论先行，听众先知道你要说什么","归类分组，每组不超过7条","逻辑顺序：时间/结构/重要性"],"向领导汇报先说结论：建议降速，再给三条理由。","把上次汇报改写成结论+三理由。"],
"《非暴力沟通》":[["观察不评判：说事实不贴标签","感受背后是未满足的需要","请求要具体、可执行"],"对下属：不说「你粗心」，说「抄表栏空着，我需要数据」。","用观察-感受-需要-请求写一句反馈。"],
"《演讲的力量》":[["演讲是给听众的礼物，先想他们带走什么","结构：钩子-主体-落点","讲故事胜过堆数据"],"班前会讲安全：一个真实事故故事胜过十条规定。","准备一个90秒发言：观点+故事+落点。"],
"《沟通的艺术》":[["听比说难：复述确认再回应","非语言信号占大半信息","冲突先对事不对人"],"交接班复述对方要点，确认无误再接。","今天一次对话只复述不反驳，记效果。"],
"《文案的基本修养》":[["先想清对谁说、要他做什么","短句、动词、删形容词","一句话只装一个意思"],"写通知：删掉一半字，意思不变才合格。","把一条群通知改短一半。"],
"《卓有成效的管理者》":[["时间是最稀缺资源，先记录再管理","要事优先，砍掉低价值事务","用人之长，不求全才"],"班长一天先定一件要事，其余排后。","记录今天时间去向，标出可砍项。"],
"《领导梯队》":[["从管事到管人，技能要换挡","授权不是放手不管，要设检查点","培养下属是领导的本职"],"骨干能独立调浆后，你只看关键节点。","列一件可授权的事，写目标/边界/检查点。"],
"《赋能》":[["信任先行，控制后置","信息透明，决策下沉","容错但不容隐瞒"],"让操作工自己决定小调整，异常必须上报。","选一件小事完全授权，只复盘不干预。"],
"《团队协作的五大障碍》":[["缺乏信任是根，怕冲突、缺承诺、逃责任、漠视结果层层叠","建设性冲突是好事","集体结果高于个人面子"],"班组会上鼓励说真问题，不秋后算账。","下次班会主动问：谁对方案有不同意见？"],
"《奈飞文化手册》":[["坦诚反馈当面说，不背后说","自由与责任并行","只招成年人：自律者"],"反馈当天给，不攒到考核时算总账。","今天给一位同事一条具体反馈。"]};
function bookHtml(){
  var h='<p class="mut">点任意一本展开精读卡：核心观点、车间应用、一道小练习。练完点下方「学完了」进复习。</p>';
  BOOKLIST.forEach(function(g){
    h+='<h3>'+esc(g[0])+'类（5本）</h3>';
    g[1].forEach(function(b){
      var d=BOOK_DETAIL[b[0]]||[[b[1]],"对应目标："+b[2],"挑一个观点本周用一次。"];
      h+='<details class="five"><summary style="cursor:pointer"><b>'+esc(b[0])+'</b> <span class="mut">'+esc(b[1])+'｜对应：'+esc(b[2])+'</span></summary>'
        +'<div style="margin-top:8px">'+d[0].map(function(x){return '<div>• '+esc(x)+'</div>';}).join("")
        +'<div class="reply" style="margin-top:6px">🏭 车间应用：'+esc(d[1])+'</div>'
        +'<div class="fb ok" style="margin-top:6px">✏️ 小练习：'+esc(d[2])+'</div></div></details>';
    });
  });
  return h;
}
function fsrsDemo(){
  var it={fsrs:1,stability:3,difficulty:5,interval:3};
  var names=["忘了","模糊","记得","很熟"];
  return '<h3>试一试：同一条记录（稳定性3天）四种自评的下次间隔</h3><div class="row">'
    +names.map(function(n,g){return '<button class="btn" onclick="toast(\'自评「'+n+'」→ '+fsrsNext(it,g)+' 天后复习\')">'+n+' → '+fsrsNext(it,g)+'天</button>';}).join("")
    +'</div><p class="mut">点按钮看间隔：忘了最短、很熟最长，这就是FSRS在替你排期。</p>';
}

/* ---------- 1 拒绝边界包 ---------- */
var REFUSE7=[
["① 直接拒绝","关系近、事情明确时用，不绕弯。","「这个班我接不了，今晚家里有事。」"],
["② 缓冲拒绝","先肯定对方，再说不。","「你找我是信任我，但这活我真排不开。」"],
["③ 延迟拒绝","不当场答应，先争取时间判断。","「我先看一下排班，半小时后回你。」"],
["④ 替代拒绝","不接原事，给替代方案。","「我去不了，但小王刚培训完，他可以，我帮你打招呼。」"],
["⑤ 规则拒绝","搬出制度/排班表，不针对人。","「连上两个夜班违反排班规定，我不能破例。」"],
["⑥ 感受拒绝","说自己的感受，不指责对方。","「连续代班我身体吃不消，再接怕出安全事故。」"],
["⑦ 后果拒绝","点明答应的后果，让对方自己权衡。","「我接了，明天大修没人盯，出了事咱俩都担责。」"]];
var BOUND3=[
["一级·温和提醒","第一次越界，笑着提醒。","「这活儿本来是你们班的吧？这次我帮你，下次记得提前排。」"],
["二级·明确表达","再犯，严肃说清边界。","「我上次说过，临时甩活我不接了，这次请你找班长协调。」"],
["三级·后果声明","还来，声明后果并执行。","「再这样我就按流程上报调度，让上面重新分工。」"]];
var PEOPLE_PLEASE=["别人一开口我先答应，事后才后悔","怕拒绝后对方不高兴，宁可自己累","被夸两句就不好意思说不","答应了做不到，又拖着不敢说","总觉得不帮就是不合群","自己的事排最后，别人的事排最前"];
/* ---------- 2 四问 ---------- */
var FOUR_Q=[
["① 可逆吗？","错了能反悔吗？可逆就快试，不可逆（辞职、签字、放行不合格品）就慢、就多查。","例：答应代班可逆；签字放行一车不合格纸不可逆。"],
["② 机会成本？","答应它要放弃什么？时间、休息、陪家人、自己的计划，写出来再比。","例：接周末加班=放弃陪孩子+下周精力打折。"],
["③ 二阶后果？","一周后会变成什么？这次答应了，下次是不是默认找你？","例：这次帮顶班，以后排班表上你就是默认替补。"],
["④ 退路（BATNA）？","不答应最坏怎样？多数时候最坏只是对方失望一会儿。","例：拒绝后对方自己找班长协调，天塌不下来。"]];
/* ---------- 3 偏差12 ---------- */
var BIASES=[
["沉没成本","已投入的收不回，还继续加码。","旧泵修了三次还坏，舍不得换新。","破解问句：如果今天从零开始，我还会选它吗？"],
["确认偏差","只找支持自己观点的证据。","认定浆料有问题，只看支持的数据。","破解：主动找一条反证，找不到才可信。"],
["锚定效应","被第一个数字绑架。","对方先报高价，还价总下不来。","破解：先独立估一个数，再听对方报价。"],
["损失厌恶","怕失去比想得到更强烈。","宁可守着低效老办法，不敢试新工艺。","破解：把「不改变的损失」也写出来比。"],
["过度自信","高估自己的判断准确率。","凭经验断定故障点，不查仪表。","破解：给判断标把握度，低于八成就验证。"],
["从众效应","大家都这么做，我也跟着。","全班都省步骤，我也跟着省。","破解：问一句——依据是什么，还是只是习惯？"],
["权威偏差","领导/专家说的就全信。","供应商说没问题，就不做入厂检验。","破解：权威也要看数据，问他的依据。"],
["框架效应","换个说法感受全变。","合格率98%听着好，废品率2%听着差，其实一样。","破解：把两种说法都换算成绝对数。"],
["现状偏差","默认维持现状最安全。","排班明明不合理，年年照旧。","破解：如果现在是另一个方案，我会换回来吗？"],
["可得性偏差","印象深的事被高估概率。","刚出过断纸事故，就觉得天天会断。","破解：查台账统计，别凭记忆估概率。"],
["事后诸葛","事后觉得「早知道」。","出事后说我早就看出来了。","破解：事前把判断写下来，事后对照。"],
["规划谬误","总低估所需时间和成本。","检修计划半天，实际干了一天半。","破解：按上次实际耗时×1.5排计划。"]];
/* ---------- 4 批判12维 ---------- */
var CRIT12=["论点是什么（结论一句话）","理由是什么（凭什么）","关键词有没有歧义","藏了什么价值假设","藏了什么描述性假设","推理有没有谬误","证据质量如何（来源/样本）","有没有替代解释","数据有没有被挑过（只报有利的）","类比是否恰当","结论有没有夸大（以偏概全）","利益相关方是谁（谁受益）"];
/* ---------- 5 谬误28 ---------- */
var FALLACY_FAM=[
["人身攻击族",[["人身攻击","不驳观点，攻击说话的人。"],["稻草人","歪曲对方观点再打倒歪曲版。"],["诉诸动机","说对方动机不纯，所以观点错。"],["你也一样","你自己也犯过，所以你没资格说。"],["贴标签","扣帽子代替论证。"]]],
["转移焦点族",[["红鲱鱼","抛出无关话题带偏讨论。"],["滑坡谬误","说一步就会滑到灾难，无中间证据。"],["虚假二分","只有两个选择，其实还有别的。"],["诉诸无知","没人证明它错，所以它对。"],["循环论证","用结论证明结论。"]]],
["权威情感族",[["诉诸权威","专家说的所以对，不看证据。"],["诉诸大众","大家都这么认为所以对。"],["诉诸情感","用同情/愤怒代替理由。"],["诉诸传统","一直这么做所以对。"],["诉诸新潮","新的就是好的。"]]],
["因果统计族",[["假因果","先后发生就当因果。"],["以偏概全","几个例子推全体。"],["样本偏差","样本不代表整体。"],["平均数陷阱","用平均掩盖分布。"],["幸存者偏差","只看活下来的样本。"],["相关当因果","相关不等于因果。"]]],
["语言结构族",[["偷换概念","同一个词前后两个意思。"],["歧义谬误","利用一词多义。"],["合成谬误","部分成立推整体成立。"],["分解谬误","整体成立推部分成立。"],["诉诸自然","天然的就是好的。"],["赌徒谬误","连输多次下次该赢了。"],["起源谬误","因来源不好就否定内容。"]]]];
var FALLACY_QUIZ=[
{q:"「你连大学都没上，凭什么谈工艺改进？」错在哪？",opts:["人身攻击","滑坡谬误","假因果"],ans:0,why:"不看方案本身，攻击说话的人。"},
{q:"「今天让一步，明天他们就会骑到头上，最后班组就散了。」",opts:["稻草人","滑坡谬误","诉诸大众"],ans:1,why:"无证据地一路滑到灾难。"},
{q:"「要么全盘接受新排班，要么就别干了。」",opts:["虚假二分","循环论证","贴标签"],ans:0,why:"明明还有协商、试点等中间选项。"},
{q:"「这浆料大家都在用，肯定没问题。」",opts:["诉诸权威","诉诸大众","假因果"],ans:1,why:"用的人多不等于质量好。"},
{q:"「换了新浆料后断纸少了，肯定是新浆料的功劳。」（同时也降了车速）",opts:["假因果","红鲱鱼","歧义"],ans:0,why:"多个变量同时变，不能只归因一个。"},
{q:"「他提议降车速，他就是想偷懒，他的建议不用听。」",opts:["诉诸动机","以偏概全","合成谬误"],ans:0,why:"攻击动机代替评估建议。"},
{q:"「我们班三个人都说这表没用，所以全厂都觉得没用。」",opts:["以偏概全","诉诸传统","赌徒谬误"],ans:0,why:"小样本推全体。"},
{q:"「老祖宗传下来的抄纸法，改什么改。」",opts:["诉诸传统","诉诸自然","红鲱鱼"],ans:0,why:"久≠对，要看效果数据。"},
{q:"「连续五批都合格，下一批肯定出问题，得加严检验。」",opts:["赌徒谬误","滑坡","偷换概念"],ans:0,why:"独立事件没有记忆。"},
{q:"「供应商工程师说这参数没问题，那就不用测了。」",opts:["诉诸权威","从众","框架效应"],ans:0,why:"权威也要数据验证，尤其对方有利益。"}];
/* ---------- 6-9 ---------- */
var FRAME3=[
["PREP 说观点","Point观点→Reason理由→Example例子→Point重申。汇报、表态用。","「我建议降车速5%（观点），因为水分超标已连续三班（理由），昨天夜班因此废了两卷（例子），先降速保质量（重申）。」"],
["SCQA 做提案","Situation背景→Complication冲突→Question问题→Answer方案。提建议、要资源用。","「订单排满（背景），但烘干段成瓶颈（冲突），怎么保交期（问题）？建议大修时换一组烘缸（方案）。」"],
["STAR 讲案例","Situation情境→Task任务→Action行动→Result结果。述职、面试、复盘用。","「去年旺季断纸频发（情境），我负责攻关（任务），改了压榨压力曲线（行动），断纸降六成（结果）。」"]];
var FEEDBACK2=[
["SBI 模型","Situation情境→Behavior行为→Impact影响。只描述可观察行为，不贴标签。","「昨晚交接时（情境）你没报水分超标（行为），接班按正常参数开，废了一卷（影响）。下次超标请当面说清。」"],
["COIN 模型","Context背景→Observation观察→Impact影响→Next下一步。比SBI多一步共同定行动。","表扬也可用：「这次改纸（背景）你提前备好浆料（观察），停机少了40分钟（影响），以后改纸都按这个清单备（下一步）。」"]];
var NEGO6=[
["锚定","先报出对自己有利但合理的数字/条件，后续谈判围着它转。","谈排班先提出「我每月最多代2个夜班」，再谈。"],
["镜像复述","重复对方最后几个词，促使他多说、暴露真实需求。","对方：「这活非你不可。」你：「非我不可？」对方多半会说出真因。"],
["战术沉默","说完条件就停，沉默的压力让对方先让步。","报完条件别急着解释补充，数五秒。"],
["BATNA退路","谈之前想好谈不成的备选，退路越好底气越足。","谈不拢就走调度流程，你有退路就不怕僵。"],
["交换不让步","每次让步都要换回东西：我可以X，但你要Y。","「我可以代周六，但下周三的夜班你替我。」"],
["最后通牒（慎用）","亮明底线和后果，只在真底线时用，用了要执行。","「连上三夜违反安全规定，这条我不能破，破了我就上报。」"]];
var NEGO_QUIZ=[
{q:"领导让你连代三个夜班，你第一步该做？",opts:["先答应再想办法","先想退路和底线，再谈交换条件","直接翻脸拒绝"],ans:1,why:"先备BATNA和底线，谈交换不让步。"},
{q:"同事说「这活非你不可」，镜像复述怎么回？",opts:["「非我不可？」然后沉默等他说","「好吧我接」","「你找别人去」"],ans:0,why:"镜像+沉默，逼出真实原因。"},
{q:"谈分工时对方先说「你多担一点」，你怎么锚定？",opts:["等他分配","先报自己的合理方案：我负责A，你负责B","抱怨不公平"],ans:1,why:"先报方案锚定讨论框架。"},
{q:"你让步代了周六班，正确做法是？",opts:["默默代了","交换：下周三夜班对方替你","事后抱怨"],ans:1,why:"交换不让步，让步要有对价。"},
{q:"最后通牒什么时候用？",opts:["每次谈判开头","真底线（安全/合规）且说到做到时","吓唬对方时"],ans:1,why:"滥用通牒会失去信用。"},
{q:"谈判中对方沉默施压，你该？",opts:["赶紧降条件","也沉默，数五秒再开口","发火"],ans:1,why:"战术沉默对沉默，别先自降。"}];
var TEAM_LIST=["交班一对一：昨班最大异常是什么？","交班一对一：今天最担心哪件事？","交班一对一：需要我帮你协调什么？","授权前：目标说清了吗（做到什么程度）","授权前：边界说清了吗（哪些不能碰）","授权前：资源给足了吗（人/料/权限）","授权前：检查点定了么（何时回看）","反馈：好行为当场表扬（具体到行为）","反馈：问题当天私下谈（SBI）","每周：和骨干聊一次近况与困难"];
/* ---------- 10 毛选框架 ---------- */
var MAO_MODELS=[
["矛盾分析","抓主要矛盾，其他问题迎刃而解。","断纸、汽耗、质量一堆问题，先定哪个是主要矛盾。"],
["调查研究","没有调查就没有发言权，先摸清情况再决策。","改工艺前先蹲点三班看真实数据。"],
["实事求是","从实际出发，不从本本/经验出发。","参数按本机台本浆料实测，不照抄别厂。"],
["群众路线","从群众中来，到群众中去。","排班方案先听操作工意见再定。"],
["集中优势兵力","伤其十指不如断其一指。","攻关只打一个纸病，打透再打下一个。"],
["持久战/阶段论","分阶段看清形势，不急于速胜。","降本分三阶段，不指望一月见效。"],
["统一战线","团结一切可以团结的力量。","推进改革先争取班长和骨干支持。"]];
var MAO_HEUR=["战略上藐视，战术上重视","先打分散孤立之敌（先易后难）","打得赢就打，打不赢就走（止损）","集中兵力打歼灭战（不打消耗战）","不打无准备之仗","敌进我退、敌驻我扰（灵活机动）","星星之火可以燎原（小试点）","惩前毖后、治病救人（对人不对事）","抓两头带中间（先进后进一起抓）","弹钢琴（十个指头都动，有主有次）"];
/* ---------- 14 书单 ---------- */
var BOOKLIST=[
["判断拒绝",[["《界限》","学会说不的底层逻辑","拒绝不伤人"],["《关键对话》","高风险对话不翻车","拒绝/谈条件"],["《谈判力》","BATNA与利益谈判","谈条件"],["《被讨厌的勇气》","课题分离，不背别人的情绪","讨好型自查"],["《原则》","把判断写成原则清单","决策前置"]]],
["逻辑思维",[["《学会提问》","批判性提问12维出处","逻辑链"],["《思考，快与慢》","认知偏差全景","偏差自查"],["《逻辑学导论》","谬误与论证基础","谬误识别"],["《毛泽东选集》","矛盾分析与调查研究","框架卡"],["《穷查理宝典》","多元思维模型","模型库"]]],
["表达沟通",[["《金字塔原理》","结论先行、归类分组","汇报"],["《非暴力沟通》","观察-感受-需要-请求","反馈"],["《演讲的力量》","结构化表达","开口练"],["《沟通的艺术》","听与说的完整框架","日常沟通"],["《文案的基本修养》","把话说准说短","书面表达"]]],
["领导力",[["《卓有成效的管理者》","时间与要事优先","带班组"],["《领导梯队》","从管事到管人","角色转变"],["《赋能》","授权与信任","授权四要素"],["《团队协作的五大障碍》","信任与冲突","班组协作"],["《奈飞文化手册》","坦诚反馈文化","反馈频率"]]]];

/* ---------- 渲染 ---------- */
function renderGrow(){
  var el=$("tab-grow");if(!el)return;
  if(S.growView==="item")return renderGrowItem();
  var done=GROW_ITEMS.filter(function(x){return growDone(x.id);}).length;
  var log=lsGet(K_GROW_LOG,[]);if(!Array.isArray(log))log=[];
  var h='<div class="stat"><div><b>'+done+'/'+GROW_ITEMS.length+'</b><span>已完成项目</span></div><div><b>'+streak(log)+'</b><span>连续学习天数</span></div><div><b>'+MODELS.length+'</b><span>思维模型总数</span></div></div>';
  h+='<div class="card"><h2>🌱 个人提升（14项）</h2><p class="mut">贴着三个目标：判断拒绝、逻辑、表达，外加领导力与学习系统。学完一项自动进复习队列（真FSRS调度）。</p>'+progBar(done,GROW_ITEMS.length)+'<div style="margin-top:10px">';
  GROW_ITEMS.forEach(function(x){
    h+='<button class="opt" onclick="openGrow(\''+x.id+'\')">'+(growDone(x.id)?"✅ ":"⬜ ")+x.icon+' '+esc(x.title)+'<br><span class="mut">'+esc(x.remember)+'</span></button>';
  });
  h+='</div></div>';
  el.innerHTML=h;
}
function renderGrowItem(){
  var el=$("tab-grow"),it=GROW_ITEMS.filter(function(x){return x.id===S.growId;})[0];
  if(!el||!it){backGrow();return;}
  var h=growHead(it);
  if(it.id==="g1"){
    h+='<h3>七种拒绝句式（点复制，跟读一遍）</h3>'+REFUSE7.map(function(r){
      return '<div class="five"><b>'+esc(r[0])+'</b><div class="mut">'+esc(r[1])+'</div><div class="phrase" style="margin-top:6px"><span>'+esc(r[2])+'</span><button class="btn" onclick="copyText(\''+esc(r[2])+'\')">复制</button></div></div>';}).join("");
    h+='<h3>设边界三级阶梯（对方追问就升一级）</h3>'+cardList(BOUND3);
    h+='<div class="fb ok">拒绝公式：明确的「不」＋一句真实原因＋一个替代方案。例：「这个班我接不了（不），连上两夜身体扛不住（原因），小王可以，我帮你问（替代）。」</div>';
    h+='<h3>讨好型模式自查（勾中≥3条要警惕）</h3>'+checkHtml(PEOPLE_PLEASE,"pp");
  }
  if(it.id==="g2"){
    h+='<p class="mut">答应任何请求前，先在心里过这四问。临场判断答题前也先过一遍。</p>'+cardList(FOUR_Q);
    h+='<h3>现在就练：想一件别人最近让你做的事，逐问勾选</h3>'+checkHtml(["可逆吗——想清楚了","机会成本——放弃什么写出来了","二阶后果——一周后会变成什么想过了","退路——不答应最坏怎样想过了"],"fq");
    h+='<div class="row"><button class="btn a" onclick="switchTab(\'scene\')">🎯 去临场判断实战</button></div>';
  }
  if(it.id==="g3"){
    h+=cardList(BIASES);
    h+='<h3>复盘勾选：最近一件事，我中了哪条？（勾完去事件复盘写下来）</h3>'+checkHtml(BIASES.map(function(b){return b[0];}),"bias");
    h+='<div class="row"><button class="btn a" onclick="switchTab(\'review\')">📝 去事件复盘</button></div>';
  }
  if(it.id==="g4"){
    h+='<p class="mut">拿到任何一段话/结论，用12维逐项扫。逻辑链页已接入：点「🤖 AI按批判性提问12维点评」即按此标准点评你的链条。</p>';
    h+=checkHtml(CRIT12.map(function(c,i){return (i+1)+". "+c;}),"crit");
    h+='<div class="row"><button class="btn a" onclick="switchTab(\'logic\')">🔗 去逻辑链用12维自查</button></div>';
  }
  if(it.id==="g5"){
    var total=0;FALLACY_FAM.forEach(function(f){total+=f[1].length;});
    h+='<p class="mut">速查卡共'+total+'种（五大家族）。先看卡，再做10道识别题。</p>';
    FALLACY_FAM.forEach(function(f){h+='<h3>'+esc(f[0])+'</h3>'+cardList(f[1]);});
    h+='<h3>识别题：这句话错在哪？</h3>'+quizHtml(FALLACY_QUIZ,"fal");
  }
  if(it.id==="g6"){
    h+=cardList(FRAME3);
    h+='<h3>对比练习：同一题目「建议降车速保质量」用三框架各写一句</h3>'
      +'<label class="fl">PREP版</label><textarea rows="2" placeholder="观点→理由→例子→重申" oninput="growSaveDraft(\'prep\',this.value)">'+esc(growDraft("prep"))+'</textarea>'
      +'<label class="fl">SCQA版</label><textarea rows="2" placeholder="背景→冲突→问题→方案" oninput="growSaveDraft(\'scqa\',this.value)">'+esc(growDraft("scqa"))+'</textarea>'
      +'<label class="fl">STAR版</label><textarea rows="2" placeholder="情境→任务→行动→结果" oninput="growSaveDraft(\'star\',this.value)">'+esc(growDraft("star"))+'</textarea>';
  }
  if(it.id==="g7"){
    h+=cardList(FEEDBACK2);
    h+='<h3>场景题</h3>'+quizHtml([
      {q:"下属又漏抄表，哪句是SBI反馈？",opts:["「你太粗心了，态度有问题」","「昨晚两点抄表栏空着（行为），今早没法判断浆浓走势（影响），下次请整点抄」","「再漏就扣钱」"],ans:1,why:"只谈情境-行为-影响，不贴标签。"},
      {q:"表扬骨干处理断纸快，哪句最好？",opts:["「你真棒」","「刚才断纸你3分钟接上（行为），少废两卷（影响），这个手法教一下新人」","「比夜班强多了」"],ans:1,why:"具体行为+影响+下一步（COIN）。"}], "fb");
  }
  if(it.id==="g8"){
    h+=cardList(NEGO6);
    h+='<h3>场景题（排班/分工）</h3>'+quizHtml(NEGO_QUIZ,"nego");
  }
  if(it.id==="g9"){
    h+='<p class="mut">带班组每周过一遍，勾完清零重来（刷新页面重置勾选）。</p>'+checkHtml(TEAM_LIST,"team");
    h+='<div class="fb ok">授权四要素：目标（做到什么程度）＋边界（哪些不能碰）＋资源（人/料/权限）＋检查点（何时回看）。</div>';
  }
  if(it.id==="g10"){
    h+='<h3>7个核心心智模型</h3>'+cardList(MAO_MODELS);
    h+='<h3>10条决策启发式</h3>'+checkHtml(MAO_HEUR,"mao");
    h+='<h3>毛选.skill 七模型（来源 leezythu/maoxuan-skill，MIT）</h3>'+cardList([["矛盾分析法","抓主要矛盾，一分为二看问题。","例：断纸与汽耗先定主要矛盾。"],["实践认识循环","实践→认识→再实践，认识随实践深化。","例：试新配比→看数据→再调整。"],["持久战略","分阶段、不速胜，积小胜为大胜。","例：降本分三阶段推进。"],["农村包围城市","先占薄弱环节，积蓄力量再攻坚。","例：先攻最易纸病建立信心。"],["统一战线","团结一切可团结力量。","例：改革先争取班长骨干。"],["群众路线","从群众中来，到群众中去。","例：排班先听操作工意见。"],["纸老虎论","战略藐视、战术重视。","例：大检修不怕，但每步认真。"]]);
    h+='<div class="five"><b>🤖 毛选思维分析</b><div class="mut">输入你的问题，AI按主要矛盾/一分为二/根据地拆解。</div><textarea id="maoIn" rows="2" placeholder="例：班组总抢好浆，怎么破"></textarea><div class="row"><button class="btn a" onclick="maoThink()">分析</button></div><div id="maoOut" class="fb ok hidden"></div></div>';
    h+='<p class="mut">读毛选原文时对照：这篇在用哪个模型？在经典精读里选段存记忆卡时写上模型名。</p>';
  }
  if(it.id==="g11"){
    var s=schedGet(),n=Object.keys(s).length;
    h+='<p class="mut">复习调度已升级为真FSRS（FSRS-4.5参数）：每条记录维护稳定性（记忆能撑多久）、难度（1-10）、可提取性（现在还记得的概率），按目标保持率90%算下次间隔。四自评按钮不变：忘了/模糊/记得/很熟。旧队列自动迁移（旧间隔≈稳定性、旧ease换算难度），当前队列共 '+n+' 条。</p>';
    h+='<div class="fb ok">效果：记得牢的间隔拉得更长，难记的排得更密，不再一刀切。</div>';
    h+=fsrsDemo();h+='<div class="row"><button class="btn a" onclick="switchTab(\'learn\')">🔁 去学习页看待复习</button></div>';
  }
  if(it.id==="g12"){
    var c=S.growCalc;
    h+='<p class="mut">接不接这个活：填收益、代价、成功概率、最坏情况，算期望值。凯利公式只作参考，不直接套人生决策。</p>'
      +'<label class="fl">收益（1-10分：钱/人情/成长）</label><input type="text" inputmode="decimal" value="'+c.gain+'" oninput="S.growCalc.gain=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">代价（1-10分：时间/精力/风险）</label><input type="text" inputmode="decimal" value="'+c.cost+'" oninput="S.growCalc.cost=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">成功概率（%）</label><input type="text" inputmode="decimal" value="'+c.prob+'" oninput="S.growCalc.prob=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">最坏情况损失（1-10分）</label><input type="text" inputmode="decimal" value="'+c.worst+'" oninput="S.growCalc.worst=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">可逆吗？</label><select onchange="S.growCalc.rev=this.value;growCalcOut()"><option value="yes"'+(c.rev==="yes"?" selected":"")+'>可逆（错了能反悔）</option><option value="no"'+(c.rev==="no"?" selected":"")+'>不可逆</option></select>'
      +'<div id="growCalcOut" style="margin-top:12px"></div>';
  }
  if(it.id==="g13"){
    h+='<p class="mut">已补进思维模型库，现共 '+MODELS.length+' 个（原79＋新20），每个新模型标了失效条件。先看这20个：</p>'+cardList(MODELS_EXTRA.map(function(m){return [m[1]+"（"+m[0]+"类）",m[2]+"｜何时用："+m[3],"例："+m[4]+"｜失效："+m[5]];}));
    h+='<div class="row"><button class="btn a" onclick="switchTab(\'learn\');S.learnView=\'models\';renderLearn()">🧩 打开思维模型库</button></div>';
  }
  if(it.id==="g14"){h+=bookHtml();}
  h+=growFoot(it);
  el.innerHTML=h;
  if(it.id==="g12")growCalcOut();
}
function growCalcOut(){
  var o=$("growCalcOut");if(!o)return;var c=S.growCalc;
  var p=Math.min(100,Math.max(0,c.prob))/100;
  var ev=p*c.gain-(1-p)*c.worst-c.cost*0.5;
  var kelly=c.worst>0?Math.max(0,(p*c.gain-(1-p)*c.worst)/(c.gain+c.worst)):0;
  var verdict,cls;
  if(c.worst>=8&&c.rev==="no"){verdict="拒：最坏情况太重且不可逆，期望值再高也不接。";cls="no";}
  else if(ev>=2){verdict="接：期望值为正且可观。";cls="ok";}
  else if(ev>=0){verdict="缓：期望值勉强为正，先谈条件（交换/减代价）再定。";cls="no";}
  else{verdict="拒：期望值为负，礼貌拒绝并给替代方案。";cls="no";}
  o.innerHTML='<div class="fb '+cls+'"><b>期望值 '+ev.toFixed(2)+'</b>（概率×收益－失败概率×最坏损失－代价一半）<br>'+esc(verdict)+'<br><span class="mut">凯利参考仓位 '+(kelly*100).toFixed(0)+'%（只作参考，人生决策不直接套）</span></div>';
}
/* ---------- 4. 逻辑链AI点评（12维标准） ---------- */
function aiLogicCrit(){
  var out=$("aiLogicOut");if(!out)return;
  var q=LOGIC[S.logicIdx];
  var prompt="你是逻辑教练。题目："+q.q+"\n学员目标："+S.goal+"\n已知："+S.known+"\n未知："+S.unknown+"\n学员解题链：\n"+S.steps.map(function(s,i){return (i+1)+". "+s;}).join("\n")
    +"\n请按批判性提问12维（"+CRIT12.join("、")+"）逐项简评学员链条，只指出有问题的维度（没问题写「无」），最后指出链条断点在哪一步、给一版修正链。简体中文，300字内，不要客套。";
  out.classList.remove("hidden");out.textContent="🤖 AI按12维点评中…";
  if(!window.AIRouter||typeof AIRouter.call!=="function"){out.textContent="AI 未加载，本地参考链不受影响。";return;}
  var got="";
  AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent="🤖 AI点评中…已收 "+t.length+" 字\n"+t;}})
  .then(function(ans){out.textContent=String(ans||got||"AI 没有返回内容，请稍后再试。");})
  .catch(function(err){out.textContent="AI 点评失败："+(err&&err.message?err.message:String(err))+"。本地参考链不受影响。";});
}

function maoThink(){
  var inp=document.getElementById("maoIn"),out=document.getElementById("maoOut");
  var q=(inp&&inp.value||"").trim();if(!q){toast("先输入问题");return;}
  out.classList.remove("hidden");out.textContent="🤖 分析中…";
  var prompt="用毛选思维框架分析：主要矛盾、一分为二、调查研究、根据地/薄弱环节、统一战线、持久战阶段。问题："+q+"\n输出：主要矛盾是什么、次要矛盾、第一步打哪里、忌什么。简体中文300字内，可引用毛选篇目名对照。";
  if(!window.AIRouter){out.textContent="AI未加载";return;}
  var got="";AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent=t;}})
    .then(function(a){out.textContent=String(a||got);}).catch(function(e){out.textContent="失败："+(e.message||e);});
}
