/* grow_deep.js - 个人提升做深：学(原理+案例拆解)/练(判分+错题)/用(输入真实事件生成并保存) */
var DEEP_PICK={};
function deepQuiz(qs,prefix,itemId){
  return qs.map(function(q,i){
    var pick=DEEP_PICK[prefix+i];
    var h='<div class="five"><b>题'+(i+1)+'：'+esc(q.q)+'</b><div style="margin-top:8px">';
    q.opts.forEach(function(o,j){
      var cls="opt"+(pick===j?" sel":"")+(pick!=null?(j===q.ans?" good":(pick===j?" bad":"")):"");
      h+='<button class="'+cls+'" onclick="deepAnswer(\''+prefix+'\','+i+','+j+','+q.ans+',\''+itemId+'\',\''+esc(q.q).replace(/'/g,"")+'\')">'+esc(o)+'</button>';
    });
    if(pick!=null)h+='<div class="fb '+(pick===q.ans?"ok":"no")+'">'+(pick===q.ans?"✅ 答对。":"❌ 答错，已进错题本。")+esc(q.why)+'</div>';
    return h+'</div></div>';
  }).join("");
}
function deepAnswer(prefix,i,j,ans,itemId,title){
  DEEP_PICK[prefix+i]=j;
  if(j!==ans&&typeof addMistake==="function")addMistake("grow",itemId+"_"+prefix+i,title);
  if(j===ans&&typeof resolveMistake==="function")resolveMistake("grow",itemId+"_"+prefix+i);
  renderGrow();
}
function deepSave(key,text){
  try{var d=JSON.parse(localStorage.getItem("sop_think_grow_use")||"[]");
    d.unshift({uid:Date.now(),date:new Date().toISOString().slice(0,10),key:key,text:text});
    localStorage.setItem("sop_think_grow_use",JSON.stringify(d.slice(0,100)));
    toast("✅ 已保存，可在事件复盘引用");}catch(e){}
}
function deepUse(key,placeholder,btn,genFn){
  return '<div class="five"><b>🛠️ 用：输入你的真实事件</b>'
    +'<textarea id="deepIn_'+key+'" rows="2" placeholder="'+esc(placeholder)+'"></textarea>'
    +'<div class="row"><button class="btn a" onclick="'+genFn+'()">'+esc(btn)+'</button></div>'
    +'<div id="deepOut_'+key+'" class="fb ok hidden"></div></div>';
}
function deepAI(key,prompt){
  var out=document.getElementById("deepOut_"+key);out.classList.remove("hidden");out.textContent="🤖 生成中…";
  if(!window.AIRouter){out.textContent="AI未加载";return;}
  var got="";AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent=t;}})
    .then(function(a){out.textContent=String(a||got);deepSave(key,String(a||got));})
    .catch(function(e){out.textContent="失败："+(e.message||e);});
}
function learnBlock(title,principle,caseText){
  return '<details class="five"><summary style="cursor:pointer"><b>'+esc(title)+'</b></summary>'
    +'<div class="mut" style="margin-top:6px">'+esc(principle)+'</div>'
    +'<div class="reply" style="margin-top:6px">💡 案例拆解：'+esc(caseText)+'</div></details>';
}
/* 第一批内容 */
var DEEP1={
g1:{learn:[
["直接拒绝","关系近、事情明确时绕弯反而伤人。直接说不+一句真实原因，对方反而清楚。怕伤感情多半是自己脑补。","发生：同事让你代夜班。错法：支支吾吾答应后抱怨。正确：「今晚接不了，家里有事。」干净利落。"],
["缓冲/延迟拒绝","不当场答应是核心：先争取判断时间。缓冲先肯定再说不，延迟用「我看下排班半小时后回你」买时间。","发生：班长临下班加活。错法：当场点头。正确：先延迟，回家想清再回。"],
["替代/规则拒绝","给替代方案或搬制度，把拒绝从针对人变成针对事。规则拒绝尤其适合安全红线。","发生：让你连上三夜。正确：「连上三夜违反排班规定，小王可代，我帮你问。」"]],
quiz:[
{q:"班长临下班让你加班，你还没想清，最好回？",opts:["好吧","我看下安排，半小时后回你","不行！"],ans:1,why:"延迟拒绝买判断时间。"},
{q:"让你签字放行不合格品，怎么拒？",opts:["规则拒绝：制度不允许","答应吧","装没听见"],ans:0,why:"安全/合规红线用规则拒绝。"},
{q:"拒绝公式三要素？",opts:["道歉+答应+抱怨","不+原因+替代","沉默+拖延+消失"],ans:1,why:"明确不、真实原因、替代方案。"},
{q:"对方追问不休，边界升几级？",opts:["继续温和","升一级明确表达","翻脸"],ans:1,why:"三级阶梯逐级升级。"}],
use:["g1","例：同事让我周六代班，我连上两夜了，想拒绝","生成拒绝话术","deepUseG1"]},
g2:{learn:[
["可逆吗","可逆的决定快试错，不可逆的（签字、放行、辞职）慢决策多核查。多数日常请求可逆，别用不可逆的纠结对待。","代班可逆；签字放行一车不合格纸不可逆，后者必须停。"],
["机会成本","答应=放弃别的东西。把放弃项写出来：休息、陪家人、自己的计划，写出来才看得见代价。","接周末加班=放弃陪孩子+下周精力打折，写出来再比加班费。"],
["二阶后果与退路","这次答应下次默认找你，是二阶后果；不答应最坏多半只是对方失望，是退路。两问一起过，恐惧就缩小。","这次顶班后排班表默认你替补；拒绝后对方找班长协调，天没塌。"]],
quiz:[
{q:"哪个是不可逆决定？",opts:["代一个班","签字放行不合格品","换班次"],ans:1,why:"放行后追不回。"},
{q:"机会成本指什么？",opts:["花的钱","答应它放弃的东西","机会大小"],ans:1,why:"放弃项即成本。"},
{q:"二阶后果例子？",opts:["这次帮了以后默认找你","当场累","对方感谢"],ans:0,why:" precedent 形成默认。"},
{q:"退路问的是？",opts:["怎么逃跑","不答应最坏怎样","对方退路"],ans:1,why:"看清最坏情况。"}],
use:["g2","例：领导让我接一个新项目，为期一月","过四问分析","deepUseG2"]},
g3:{learn:[
["沉没成本/损失厌恶","已投入收不回还加码、怕失去强于想得到，都会让人守着烂方案。破解：问「今天从零开始还会选吗」。","旧泵修三次还坏，舍不得换新——已花的维修费不是继续修的理由。"],
["确认偏差/锚定","只找支持自己的证据、被第一个数字绑架。破解：主动找反证、先独立估数再听报价。","认定浆料有问题只看支持数据；对方先报高价还价下不来。"],
["从众/权威/现状偏差","大家都做、领导说的、一直这样，都不是对的证据。破解：问依据是什么。","全班省步骤你也省；供应商说没问题就不检验。"]],
quiz:[
{q:"旧设备修了三次还坏，继续修因为舍不得已花的钱，是？",opts:["沉没成本","锚定","从众"],ans:0,why:"已投入不该决定未来。"},
{q:"只看支持自己判断的数据，是？",opts:["确认偏差","框架效应","规划谬误"],ans:0,why:"只找支持证据。"},
{q:"对方先报高价，你还价总下不来，是？",opts:["损失厌恶","锚定效应","事后诸葛"],ans:1,why:"被第一个数字绑架。"},
{q:"检修计划半天实际一天半，是？",opts:["规划谬误","可得性","权威偏差"],ans:0,why:"低估时间成本。"},
{q:"刚出断纸事故就觉得天天会断，是？",opts:["可得性偏差","现状偏差","从众"],ans:0,why:"印象深高估概率。"},
{q:"合格率98%听着比废品率2%好，是？",opts:["框架效应","锚定","确认偏差"],ans:0,why:"说法改变感受。"}],
use:["g3","例：我认定新浆料不行，但数据有好有坏","偏差自查分析","deepUseG3"]},
g6:{learn:[
["PREP说观点","观点→理由→例子→重申。先亮结论，听众才知道往哪听；例子让理由落地。","「建议降速5%（观点），水分连超三班（理由），昨夜废两卷（例子），先降速保质量（重申）。」"],
["SCQA做提案","背景→冲突→问题→方案。先让对方感到问题，再给方案，接受度更高。","订单排满但烘干成瓶颈，怎么保交期？大修换烘缸组。"],
["STAR讲案例","情境→任务→行动→结果。述职面试用，结果要量化。","断纸频发，我负责攻关，改压榨曲线，断纸降六成。"]],
quiz:[
{q:"汇报建议降速，哪句是PREP开头？",opts:["昨天夜班水分又超了……","我建议降车速5%","大家辛苦了"],ans:1,why:"观点先行。"},
{q:"要资源做提案用哪个框架？",opts:["STAR","SCQA","PREP"],ans:1,why:"背景冲突问题方案。"},
{q:"述职讲攻关经历用？",opts:["STAR","SCQA","PREP"],ans:0,why:"情境任务行动结果。"}],
use:["g6","例：要点：降速5%、水分超标、废两卷","生成PREP发言稿","deepUseG6"]},
g12:{learn:[
["期望值","期望值=概率×收益－失败概率×最坏损失－代价一半。为正可考虑，为负拒绝，接近零先谈条件。","代班：加班费收益6、拿到概率90%、最坏损失（出错）5、代价4 → 期望约2.7，可接但谈交换。"],
["最坏情况优先","最坏损失≥8且不可逆，期望值再高也不接。先保命再谈收益。","签字放行：收益人情3，最坏丢工作10且不可逆——直接拒。"]],
quiz:[
{q:"收益10概率50%最坏损失10失败50%代价0，期望值？",opts:["5","0","-5"],ans:1,why:"0.5×10-0.5×10=0。"},
{q:"最坏损失9且不可逆，期望值为正，接吗？",opts:["接","拒","看心情"],ans:1,why:"最坏优先原则。"},
{q:"期望值接近0时？",opts:["直接接","先谈条件再定","直接拒"],ans:1,why:"缓：谈交换减代价。"}],
use:null}
};
function deepUseG1(){var q=document.getElementById("deepIn_g1").value.trim();if(!q)return toast("先输入场面");deepAI("g1","用拒绝公式（明确不+真实原因+替代方案）和边界三级阶梯，为这个场面生成拒绝话术："+q+"。给一句可直接说的+对方追问怎么接。150字内。");}
function deepUseG2(){var q=document.getElementById("deepIn_g2").value.trim();if(!q)return toast("先输入请求");deepAI("g2","用判断前置四问（可逆吗/机会成本/二阶后果/退路）分析这个请求："+q+"。逐问一句，最后给接/缓/拒建议。200字内。");}
function deepUseG3(){var q=document.getElementById("deepIn_g3").value.trim();if(!q)return toast("先输入事件");deepAI("g3","用认知偏差12条（沉没成本/确认/锚定/损失厌恶/过度自信/从众/权威/框架/现状/可得性/事后诸葛/规划谬误）分析："+q+"。指出最可能中的1-2条和破解动作。150字内。");}
function deepUseG6(){var q=document.getElementById("deepIn_g6").value.trim();if(!q)return toast("先输入要点");deepAI("g6","把这些要点写成PREP发言稿（观点-理由-例子-重申），口语化可直接念："+q+"。150字内。");}
var _origRenderGrowItem=renderGrowItem;
renderGrowItem=function(){
  var it=GROW_ITEMS.filter(function(x){return x.id===S.growId;})[0];
  if(!it||!DEEP1[it.id])return _origRenderGrowItem();
  var el=document.getElementById("tab-grow"),d=DEEP1[it.id],h=growHead(it);
  h+='<h3>📖 学：原理+案例拆解</h3>'+d.learn.map(function(L){return learnBlock(L[0],L[1],L[2]);}).join("");
  h+='<h3>✏️ 练：判分练习（错题进错题本）</h3>'+deepQuiz(d.quiz,it.id,it.id);
  if(d.use)h+='<h3>🛠️ 用</h3>'+deepUse(d.use[0],d.use[1],d.use[2],d.use[3]);
  if(it.id==="g12"){
    var c=S.growCalc;
    h+='<h3>🛠️ 用：决策量化工具</h3>'
      +'<label class="fl">收益1-10</label><input type="text" inputmode="decimal" value="'+c.gain+'" oninput="S.growCalc.gain=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">代价1-10</label><input type="text" inputmode="decimal" value="'+c.cost+'" oninput="S.growCalc.cost=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">成功概率%</label><input type="text" inputmode="decimal" value="'+c.prob+'" oninput="S.growCalc.prob=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">最坏损失1-10</label><input type="text" inputmode="decimal" value="'+c.worst+'" oninput="S.growCalc.worst=parseFloat(this.value)||0;growCalcOut()">'
      +'<label class="fl">可逆吗</label><select onchange="S.growCalc.rev=this.value;growCalcOut()"><option value="yes"'+(c.rev==="yes"?" selected":"")+'>可逆</option><option value="no"'+(c.rev==="no"?" selected":"")+'>不可逆</option></select>'
      +'<div id="growCalcOut" style="margin-top:12px"></div>'
      +'<div class="row"><button class="btn" onclick="deepSave(\'g12\',document.getElementById(\'growCalcOut\').textContent)">保存本次决策记录</button></div>';
  }
  h+=growFoot(it);el.innerHTML=h;
  if(it.id==="g12")growCalcOut();
};

/* 第二批 */
Object.assign(DEEP1,{
g4:{learn:[
["论点与理由","先分清结论和支撑它的理由。很多话只有结论没有理由，或理由撑不起结论。","供应商：「这浆最好（结论），因为大厂都在用（理由弱）」。追问检测数据。"],
["证据与假设","证据看来源和样本；隐藏假设是没说出口的前提，往往是漏洞所在。","「降速必提质量」假设了质量问题源于车速，可能源于浆料。"],
["替代解释","同一现象常有多个解释，先列替代解释再下结论，防假因果。","断纸少了：新浆料？降车速？换了操作工？逐一排除。"]],
quiz:[
{q:"「这浆最好，因为大厂都在用」漏洞是？",opts:["证据弱/诉诸大众","论点不清","歧义"],ans:0,why:"理由撑不起结论。"},
{q:"「降速必提质量」的隐藏假设？",opts:["质量问题源于车速","车速可调","质量重要"],ans:0,why:"未验证的前提。"},
{q:"换浆后断纸少，同时降了车速，结论应？",opts:["新浆功劳","先排除替代解释","车速功劳"],ans:1,why:"多变量先排除。"}],
use:["g4","粘贴一段你要判断的话/结论","12维自查分析","deepUseG4"]},
g5:{learn:[
["人身攻击族","不驳观点攻击人：人身攻击、稻草人、诉诸动机、贴标签。识别：话里在谈人还是谈事。","「你没上过大学凭什么谈工艺」——谈人，谬误。"],
["转移焦点族","红鲱鱼、滑坡、虚假二分、循环论证。识别：话题被换了或选项被砍了。","「要么全盘接受要么别干」——砍掉中间选项。"],
["因果统计族","假因果、以偏概全、样本偏差、幸存者偏差。识别：证据够不够、样本全不全。","三个人说表没用推全厂——样本太小。"]],
quiz:FALLACY_QUIZ.concat([
{q:"「他提议降速是想偷懒，不用听。」",opts:["诉诸动机","滑坡","假因果"],ans:0,why:"攻击动机。"},
{q:"「没人证明这参数错，所以它对。」",opts:["诉诸无知","循环论证","红鲱鱼"],ans:0,why:"无反证≠正确。"},
{q:"「天然浆料就是好。」",opts:["诉诸自然","诉诸传统","贴标签"],ans:0,why:"天然≠好。"},
{q:"「平均水分合格，所以每卷都合格。」",opts:["平均数陷阱","以偏概全","歧义"],ans:0,why:"平均掩盖分布。"}]),
use:["g5","粘贴一句你怀疑有谬误的话","识别谬误","deepUseG5"]},
g7:{learn:[
["SBI","情境-行为-影响，只谈可观察行为。贴标签（粗心/态度差）只会激起防御。","错：「你太粗心。」对：「两点抄表空着，今早判断不了浆浓走势。」"],
["COIN","比SBI多一步共同定下一步，表扬也适用：具体行为+影响+推广。","「断纸3分钟接上，少废两卷，这个手法教一下新人。」"]],
quiz:[
{q:"哪句是SBI？",opts:["你态度有问题","两点抄表空着，影响判断走势","再漏扣钱"],ans:1,why:"行为+影响。"},
{q:"表扬最好哪句？",opts:["你真棒","3分钟接上断纸少废两卷，教一下新人","比夜班强"],ans:1,why:"具体+影响+下一步。"}],
use:["g7","例：下属又漏抄表，想批评又怕伤人","生成反馈话术","deepUseG7"]},
g8:{learn:[
["锚定与镜像","先报合理方案锚定框架；镜像复述对方末尾词+沉默，逼出真实需求。","对方「非你不可」→你「非我不可？」沉默等他说真因。"],
["交换与退路","让步必换对价；谈前备退路。最后通牒只用于真底线且说到做到。","代周六换对方替周三夜班；连上三夜是安全底线。"]],
quiz:NEGO_QUIZ,
use:["g8","例：要和班长谈每月最多代2夜","生成谈判准备清单","deepUseG8"]},
g9:{learn:[
["授权四要素","目标、边界、资源、检查点缺一不可。只给目标不给边界叫甩锅，只给边界不给资源叫为难。","让骨干独立调浆：目标水分6.5±0.3，边界不超压榨上限，资源可调浆料，检查点每2小时报一次。"],
["一对一与反馈","交班三问（最大异常/最担心/需协调）+好行为当场表扬+问题当天私下谈。","每周和骨干聊近况，问题不攒到考核。"]],
quiz:[
{q:"授权缺检查点会怎样？",opts:["更自由","失控才发现","效率高"],ans:1,why:"无回看节点。"},
{q:"交班三问不包括？",opts:["最大异常","最担心什么","谁的错"],ans:2,why:"对事不对人。"}],
use:null}
});
function deepUseG4(){var q=document.getElementById("deepIn_g4").value.trim();if(!q)return toast("先粘贴文本");deepAI("g4","按批判性提问12维（论点/理由/歧义/价值假设/描述假设/谬误/证据/替代解释/数据挑选/类比/夸大/利益方）分析这段话，只指出有问题的维度："+q+"。200字内。");}
function deepUseG5(){var q=document.getElementById("deepIn_g5").value.trim();if(!q)return toast("先粘贴话");deepAI("g5","识别这句话的逻辑谬误（28种范围内），指出名称、错在哪、怎么回应："+q+"。120字内。");}
function deepUseG7(){var q=document.getElementById("deepIn_g7").value.trim();if(!q)return toast("先输入事件");deepAI("g7","用SBI/COIN为这个事件生成反馈话术（可直接说）+注意事项："+q+"。150字内。");}
function deepUseG8(){var q=document.getElementById("deepIn_g8").value.trim();if(!q)return toast("先输入谈判事项");deepAI("g8","为这场谈判生成准备清单：我的底线/退路BATNA/锚定方案/可交换项/对方真实需求猜测："+q+"。200字内。");}
/* g9 每日打卡 */
var _deepRender2=renderGrowItem;
renderGrowItem=function(){
  var it=GROW_ITEMS.filter(function(x){return x.id===S.growId;})[0];
  _deepRender2();
  if(it&&it.id==="g9"){
    var el=document.getElementById("tab-grow");
    var today=new Date().toISOString().slice(0,10);
    var log={};try{log=JSON.parse(localStorage.getItem("sop_think_team_log")||"{}");}catch(e){}
    var days=Object.keys(log).filter(function(d){return (Date.now()-new Date(d))/864e5<7;});
    var rate=days.length?Math.round(days.reduce(function(a,d){return a+(log[d]||0);},0)/(days.length*TEAM_LIST.length)*100):0;
    var div=document.createElement("div");div.className="card";
    div.innerHTML='<h3>✅ 今日带班组打卡（'+today+'）</h3>'+checkHtml(TEAM_LIST,"team")
      +'<div class="row"><button class="btn te" onclick="teamSave()">保存今日打卡</button></div>'
      +'<p class="mut">近7天打卡 '+days.length+' 天，平均完成率 '+rate+'%</p>';
    el.appendChild(div);
  }
};
function teamSave(){
  var n=TEAM_LIST.filter(function(_,i){return S.growCheck["team"+i];}).length;
  try{var log=JSON.parse(localStorage.getItem("sop_think_team_log")||"{}");
    log[new Date().toISOString().slice(0,10)]=n;
    localStorage.setItem("sop_think_team_log",JSON.stringify(log));}catch(e){}
  toast("✅ 今日打卡 "+n+"/"+TEAM_LIST.length+" 已保存");renderGrow();
}

/* 第三批 */
Object.assign(DEEP1,{
g10:{learn:[
["矛盾分析法","抓主要矛盾，一分为二。问题一堆时先定哪个是主要矛盾，集中力量解决它，次要矛盾随之缓解。","断纸、汽耗、质量一堆问题，先查数据定主要矛盾，别平均用力。"],
["实践认识循环/调查研究","没有调查就没有发言权；实践→认识→再实践，认识在实践中深化。","改工艺前蹲点三班看真实数据，试一版再调整。"],
["持久战略/根据地","分阶段积小胜为大胜；先占薄弱环节建根据地，再攻坚。","降本分三阶段；先攻最易纸病建立信心和数据。"],
["统一战线/群众路线","团结一切可团结力量；从群众中来、到群众中去。","改革先争取班长骨干；排班先听操作工意见再定。"]],
quiz:[
{q:"问题一堆时第一步？",opts:["平均用力","定主要矛盾","先做最难的"],ans:1,why:"抓主要矛盾。"},
{q:"改工艺前先蹲点三班，是？",opts:["调查研究","统一战线","纸老虎论"],ans:0,why:"没有调查没有发言权。"},
{q:"先攻最易纸病建信心，是？",opts:["根据地思路","速胜论","平均用力"],ans:0,why:"薄弱环节建根据地。"}],
use:["g10","例：班组总抢好浆，怎么破","毛选思维分析","deepUseG10"]},
g13:{learn:MODELS_EXTRA.slice(0,6).map(function(m){return [m[1],m[2]+"。何时用："+m[3]+"。失效条件："+m[5]+"。","例："+m[4]];}),
quiz:[
{q:"接活前算概率×收益，是哪个模型？",opts:["期望值思维","基础概率","回归均值"],ans:0,why:"期望值。"},
{q:"某班产量冲新高别急照搬，是？",opts:["回归均值","临界点","路径依赖"],ans:0,why:"极端后回平均。"},
{q:"指标成目标就变形，是？",opts:["古德哈特定律","帕金森定律","康威定律"],ans:0,why:"古德哈特。"},
{q:"延期项目再加人更延期，是？",opts:["布鲁克斯定律","帕金森定律","红皇后"],ans:0,why:"布鲁克斯。"}],
use:["g13","例：要不要换浆料供应商","选模型分析","deepUseG13"]},
g14:{learn:[
["判断拒绝类","《界限》课题分离、《关键对话》先恢复安全感、《谈判力》BATNA、《被讨厌的勇气》不背别人情绪、《原则》把判断写成原则。共同点：拒绝是责任划分，不是伤人。","同事甩活：这是他的排班责任，你帮是情分。写下每月最多代2夜的原则。"],
["逻辑类","《学会提问》12维、《思考快与慢》偏差、《逻辑学导论》谬误、《毛选》矛盾分析、《穷查理宝典》多元模型。共同点：先怀疑自己的第一反应。","供应商说浆好：问证据，不看结论。"],
["表达领导力类","《金字塔原理》结论先行、《非暴力沟通》观察感受需要请求、《卓有成效的管理者》要事优先、《领导梯队》管事到管人。共同点：先想对方需要什么。","汇报先结论；反馈谈行为不贴标签。"]],
quiz:[
{q:"《界限》核心？",opts:["课题分离","讨好所有人","忍耐"],ans:0,why:"分清谁的责任。"},
{q:"《金字塔原理》核心？",opts:["结论先行","细节先行","情绪先行"],ans:0,why:"结论先行。"},
{q:"《思考，快与慢》讲什么？",opts:["认知偏差","演讲技巧","谈判"],ans:0,why:"系统1与2、偏差。"},
{q:"《卓有成效的管理者》核心？",opts:["要事优先","事必躬亲","加班"],ans:0,why:"时间与要事。"}],
use:["g14","例：我最想先改拒绝难开口","推荐先读哪本+读法","deepUseG14"]}
});
function deepUseG10(){var q=document.getElementById("deepIn_g10").value.trim();if(!q)return toast("先输入问题");deepAI("g10","用毛选思维（主要矛盾/一分为二/调查研究/根据地/统一战线/持久战）分析："+q+"。输出主要矛盾、第一步打哪里、忌什么。250字内。");}
function deepUseG13(){var q=document.getElementById("deepIn_g13").value.trim();if(!q)return toast("先输入问题");deepAI("g13","从思维模型（期望值/基础概率/回归均值/事前验尸/二阶思维/古德哈特等）选2-3个分析："+q+"，注明失效条件。200字内。");}
function deepUseG14(){var q=document.getElementById("deepIn_g14").value.trim();if(!q)return toast("先输入目标");deepAI("g14","根据目标从书单（界限/关键对话/谈判力/被讨厌的勇气/原则/学会提问/思考快与慢/金字塔原理/非暴力沟通/卓有成效的管理者等）推荐先读1本，给7天读法和练习："+q+"。200字内。");}
/* g11 队列总览 */
var _deepRender3=renderGrowItem;
renderGrowItem=function(){
  var it=GROW_ITEMS.filter(function(x){return x.id===S.growId;})[0];
  _deepRender3();
  if(it&&it.id==="g11"){
    var el=document.getElementById("tab-grow"),s=schedGet(),today=todayStr();
    var due=0,next7=[0,0,0,0,0,0,0];
    Object.keys(s).forEach(function(k){var d=s[k].due||s[k].next||today;
      var diff=Math.round((new Date(d)-new Date(today))/864e5);
      if(diff<=0)due++;else if(diff<7)next7[diff]++;});
    var div=document.createElement("div");div.className="card";
    div.innerHTML='<h3>📊 复习队列总览</h3><p>今日到期 <b>'+due+'</b> 条，队列共 '+Object.keys(s).length+' 条。</p>'
      +'<p class="mut">未来7天分布：'+next7.map(function(n,i){return (i+1)+'天后 '+n;}).join('｜')+'</p>';
    el.appendChild(div);
  }
};
