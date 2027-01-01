// --- START OF FILE think.js ---
/* think.js - V17.3 判断力训练（临场判断 / 逻辑链 / 事件复盘 / 话术库）
   独立页面逻辑，记录只存 localStorage，不进云同步。
   AI 点评复用 ai_router.js 的 AIRouter.call（role=ledger，与台账顾问共用配置），失败不影响本地参考。 */
"use strict";

/* ================= 通用工具 ================= */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function todayStr(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function dayIndex(){var n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000);}

/* ================= 临场判断题库 =================
   opts: kind=delay 为争取时间的正确第一反应；yes=立即答应（错误项）；no=当场硬拒（不稳妥项）
   five: 五问参考分析；replies: refuse 婉拒 / cond 有条件答应 / delay 延期确认 */
var SCENES=[
{id:"sign",title:"同事让你代签字",who:"同班同事",
 scene:"夜班快交班了，同事拿着巡检记录表跑过来：「我刚才忘了签，你帮我把名字签上吧，反正设备都正常，班长马上要收了。」你并没有亲自巡检过那台设备。",
 opts:[
  {t:"「行，我帮你签，你下次注意点。」",kind:"yes",fb:"立即答应最危险：签的是你的名字，出了事责任算你的，「设备都正常」只是他一句话。"},
  {t:"「等一下，我先看一眼这张表，确认完再回你。」",kind:"delay",fb:"对。先停十秒看清签的是什么、责任归谁，再决定也不迟——对方再急，也急不过这一分钟。"},
  {t:"「不行，别找我。」扭头就走。",kind:"no",fb:"结论没错，但当场硬拒容易结怨。先确认再给理由和替代办法，拒绝也能不伤人。"}],
 five:{who:"巡检是他的岗位职责，签字本该他本人完成。",deadline:"交班在即看似紧急，但补签走正规流程并不耽误多久。",cost:"你代签=你担责：设备真有异常，你就是记录上的责任人。",risk:"代签巡检记录属于造假，查出来是纪律问题，严重时牵连事故追责。",alt:"他本人补签并注明补签时间，或向班长说明情况请班长处理。"},
 risk:"最大的坑是「只是签个名」——在记录上，你的签名等于你亲眼确认过。事后真出设备事故，第一个被问的就是签名的人，对方一句「我没让他签」你就百口莫辩。",
 recommend:"拒绝",
 replies:{refuse:"「这个名我真不能代签——签了就等于我确认巡检过，出了事责任在我。你本人补签、注明补签时间，或者直接跟班长说明，班长一般不会为难。」",
  cond:"「我可以陪你去现场快速复核一遍，确认正常后你本人签字，我在旁边作见证，这样对你对我都稳妥。」",
  delay:"「你先别急，我看一下这张表的内容和时间，确认完马上回你。」"}},

{id:"data",title:"让你把生产数据改好看一点",who:"班组长",
 scene:"班组长私下跟你说：「今天断纸次数报上去不好看，你把记录里改成 2 次吧，反正上面也不会下来查。大家都这么干。」实际断纸是 5 次。",
 opts:[
  {t:"「好，我这就改。」",kind:"yes",fb:"立即答应=把造假的把柄亲手递出去。数据对不上能耗/产量时，改记录的人最先被查。"},
  {t:"「我先核对一下原始记录，看看口径怎么算，晚点回你。」",kind:"delay",fb:"对。先争取时间想清楚：这是口头要求、没有书面依据，真出事他可以不认。"},
  {t:"「你这是让我造假，我不干！」当场顶回去。",kind:"no",fb:"立场对，但当面扣帽子会把关系弄僵。留出缓冲，用事实和替代方案拒绝更安全。"}],
 five:{who:"记录是你经手的，改了就是你的责任；他只是口头一说。",deadline:"上报有时间窗，但如实上报并不需要额外时间。",cost:"短期保住班组面子，长期你背着造假记录，换班长、审计时都是雷。",risk:"生产数据造假是红线；断纸次数与停机时间、产量互相印证，很容易对不上。",alt:"如实记录，同时附上断纸原因分析（浆料波动/设备状态），把问题变成改进项。"},
 risk:"「大家都这么干」是最常见的裹挟话术。口头要求没有留痕，出了事责任全在改记录的人身上；而且假数据会误导后面的工艺调整，最后还是你们班吃亏。",
 recommend:"拒绝",
 replies:{refuse:"「次数我没法改，停机时间和产量都对得上，改了反而对不上账。要不我把每次断纸的原因写清楚附在后面，上面看了也知道是浆料波动，不是操作问题。」",
  cond:"「数据我按实际报，原因分析我写详细一点，再附上我们采取的措施，这样汇报时也好解释。」",
  delay:"「我先把今天的原始记录核对一遍，确认口径后回你。」"}},

{id:"shift",title:"同事临时让你替班",who:"同事",
 scene:"下午同事发微信：「今晚我有点事，你帮我顶个夜班吧，明天请你吃饭。」你今天已经上了一天班，明天还要早起，身体有点吃不消，但不好意思开口拒绝。",
 opts:[
  {t:"「行吧，你去忙。」",kind:"yes",fb:"没确认调班手续、休息间隔就答应，累出问题或出安全事故，责任说不清。"},
  {t:"「我看一下我这周的排班和明天的安排，十分钟内回你。」",kind:"delay",fb:"对。替班牵涉休息、考勤、交接，先核对再答复，既不失礼也不被动。"},
  {t:"「不去。」直接回两个字。",kind:"no",fb:"拒绝本身没问题，但太生硬。给个事实理由+替代建议，关系还能处。"}],
 five:{who:"他的班次本该他自己协调，你是帮忙不是义务。",deadline:"今晚的班，确实要尽快定，但十分钟确认不耽误他找别人。",cost:"连轴转伤身体，夜班疲劳操作在造纸车间是安全隐患；考勤和加班费归属也要说清。",risk:"未经批准私下换班，出事故时工伤认定和责任划分都会很麻烦。",alt:"他先向班长报备调班；或找休息更充分的人；或你只顶前半夜。"},
 risk:"替班最怕「人情债」：答应一次，对方下次还找你；而且疲劳上夜班，断纸、伤手都是分分钟的事。先确认手续和自己的状态，再谈人情。",
 recommend:"有条件答应",
 replies:{refuse:"「今晚我真顶不了，今天已经连轴转了，明天还要早班，疲劳上夜班不安全。你问问休息的那组，我帮你一起问。」",
  cond:"「我可以顶，但得先跟班长报备调班，考勤算谁的也说清；另外我明天早班，今晚最多到两点，剩下你得安排人接。」",
  delay:"「我确认一下排班和身体状态，十分钟内给你准信，不耽误你找别人。」"}},

{id:"account",title:"借你的系统账号用一下",who:"新来的同事",
 scene:"新同事说：「我的账号还没开通，借你的登录一下系统查个工艺参数，五分钟就好。」你的账号有修改权限，登录日志会记在你名下。",
 opts:[
  {t:"「拿去吧，密码是……」",kind:"yes",fb:"账号借出=你的权限和日志全归他用，改了什么、删了什么都算你的。"},
  {t:"「你查什么参数？我帮你查，或者等我确认下借账号的规矩。」",kind:"delay",fb:"对。先问清需求，能代查就代查，不用把账号交出去。"},
  {t:"「想都别想。」",kind:"no",fb:"方向对，但话太冲。说明日志归属的事实，对方一般能理解。"}],
 five:{who:"账号开通是 IT/主管的事，不是你的责任。",deadline:"查参数不急在五分钟，代查同样快。",cost:"他误改参数、误删记录，日志显示是你操作的，你解释不清。",risk:"共用账号违反信息安全规定，工艺参数被改可能直接影响生产质量。",alt:"你登录帮他查、截图给他；或催主管开通他的账号。"},
 risk:"「就用五分钟」是借账号的经典开场。真正的风险不在这五分钟，而在日志：以后任何异常操作，系统里都是你的名字。",
 recommend:"拒绝",
 replies:{refuse:"「账号我没法借，登录日志都记在我名下，出了问题说不清。你要查哪个参数告诉我，我马上帮你查出来发你。」",
  cond:"「我登录帮你查，你在旁边看，需要什么我导出给你；账号开通的事我帮你催一下主管。」",
  delay:"「你先把要查的参数发我，我确认一下怎么查最快。」"}},

{id:"dinner",title:"供应商请吃饭送礼",who:"化工助剂供应商",
 scene:"助剂供应商业务员约你：「晚上一起吃个饭，顺便带了点土特产给你。以后用量上还请你多关照。」你正好参与助剂用量和效果评估。",
 opts:[
  {t:"「好啊，晚上见。」",kind:"yes",fb:"饭和礼一旦收下，下次评估时你就欠了人情，甚至被拿捏。"},
  {t:"「我看一下今晚安排，回头答复你。」",kind:"delay",fb:"对。先冷静想想自己的岗位敏感性，再决定怎么回绝得体。"},
  {t:"「别来这套，我不吃这一套。」",kind:"no",fb:"立场没问题，但撕破脸没必要。公事公办的说法更专业。"}],
 five:{who:"供应商维护关系是他的工作，但接受与否的后果由你承担。",deadline:"饭局不急，完全可以拖到想清楚再回。",cost:"一顿饭换来的是评估时的心理负担，以及被举报时的被动。",risk:"参与用量/效果评估的人私下接受宴请礼品，涉嫌利益输送，公司纪律通常明令禁止。",alt:"工作交流放在厂里、走正式渠道；样品和技术资料可以收，私下宴请免了。"},
 risk:"供应商的饭从来不是白吃的：今天收了礼，明天用量评估、换品牌时你就很难公正，甚至对方会把送礼当把柄。岗位越敏感，越要把界限划在前面。",
 recommend:"拒绝",
 replies:{refuse:"「饭就不吃了，礼也别带，我们公司对这块管得严，我参与评估更得避嫌。技术上有新方案，你带资料来厂里我们正式交流。」",
  cond:"「私下吃饭不方便。你们的新产品如果想试用，走正规流程提申请，我按效果数据说话，对你们也公平。」",
  delay:"「今晚我有安排了。工作的事咱们上班时间在厂里谈，你看明天上午方便吗？」"}},

{id:"overtime",title:"领导下班前临时加活",who:"直属领导",
 scene:"临下班领导说：「这个报表今晚必须出来，你加个班弄完再走。」你今晚家里有事，而且这报表按正常排期是明天下午才交。",
 opts:[
  {t:"「好的，我加班弄。」什么都不问。",kind:"yes",fb:"不问清优先级和期限就接，家里事泡汤不说，还养成了「临时活都找你」的习惯。"},
  {t:"「我确认一下：是今晚几点前要？和明天那个排期冲突的话先保哪个？」",kind:"delay",fb:"对。先问清真实期限和优先级，很多「今晚必须」其实是「明天上午也行」。"},
  {t:"「我今晚有事，做不了。」直接拒绝。",kind:"no",fb:"对领导直接拒绝且不给方案，容易被记一笔。先澄清再谈条件更稳妥。"}],
 five:{who:"领导派活是职权内，但排期冲突需要他来定优先级。",deadline:"要问清：是今晚开会要用，还是习惯性催？真实节点可能在明早。",cost:"你的家庭安排、休息，以及长期被临时活占满的预期。",risk:"合规风险低，但不确认就加班，报表口径错了还要返工。",alt:"今晚先出关键数据版，完整版明早补；或请同事分担一部分。"},
 risk:"对领导的活，关键不是拒不拒，而是把「期限、优先级、口径」问清楚。问清了，要么发现没那么急，要么加班也加得明明白白，还显得你靠谱。",
 recommend:"有条件答应",
 replies:{refuse:"「今晚我家里确实有安排走不开。报表我明早一上班就做，九点前给您，耽误不了上午的会，您看行吗？」",
  cond:"「可以，我今晚先把核心数据出出来发您，完整版明早补齐。另外明天那个排期可能要顺延半天，您确认下先保哪个。」",
  delay:"「我先看一下数据齐不齐、要多久，十分钟内回您准确时间。」"}},

{id:"dump",title:"同事把自己的活甩给你",who:"平级同事",
 scene:"同事说：「这个月度汇总你顺手帮我做了吧，你做得快，我手头还有别的事。」这本是他的分工，你自己的活也排满了，他已经是第三次这样找你。",
 opts:[
  {t:"「好吧，发我吧。」",kind:"yes",fb:"第三次了还立即答应，对方会默认这是你的活，你的本职反而被耽误。"},
  {t:"「我看一下我这周的排期，确认完回你。」",kind:"delay",fb:"对。先盘点自己的工作量，再决定帮不帮、帮到什么程度。"},
  {t:"「自己的活自己干。」",kind:"no",fb:"话糙理不糙，但容易把同事关系搞僵。摆事实+给边界效果更好。"}],
 five:{who:"月度汇总是他的分工，你没有义务长期代劳。",deadline:"月度汇总有节点，但不是今天必须由你做。",cost:"你的本职被挤占；做错了责任算谁的也说不清。",risk:"无合规风险，但长期代劳会让分工失衡，领导还以为他做得不错。",alt:"教他模板方法一次；或他先做初稿你帮忙核对；或请领导重新分工。"},
 risk:"甩活的本质是试探边界：你接一次，他就多省一份力。拒绝的重点不是这次，而是让对方知道「这不是我的活」这个事实，同时留个台阶。",
 recommend:"拒绝",
 replies:{refuse:"「这个汇总我这次帮不了，我自己的报表也排满了，而且这是你的分工，我长期代做对你也不好。模板我发你，卡在哪一步随时问我。」",
  cond:"「我可以帮你核对一遍，但初稿得你自己做；或者咱们跟领导提一下，重新分一下工。」",
  delay:"「我先盘一下我这周的活，确认有没有空档再回你。」"}},

{id:"borrow",title:"朋友开口借钱",who:"多年朋友",
 scene:"朋友打电话：「最近周转不开，借我两万，下个月发了工资就还你。」你手头有这笔钱，但那是准备给家里用的；他之前借的钱拖了很久才还。",
 opts:[
  {t:"「行，我转给你。」",kind:"yes",fb:"没想清用途、还款能力和自己的底线就转，钱和朋友可能一起失去。"},
  {t:"「我看一下家里这笔钱的安排，今晚回你。」",kind:"delay",fb:"对。借钱最忌当场答应，给自己一晚想清能借多少、能不能承受不还。"},
  {t:"「没钱。」直接挂断。",kind:"no",fb:"多年朋友这样回太伤人。想清底线后，用事实理由拒绝或小额帮忙都行。"}],
 five:{who:"他的周转问题本该他自己解决，你帮忙是情分。",deadline:"他说急，但你的钱也不是今晚不借就出大事，先确认再说。",cost:"两万是家里预留款；他有拖欠前科，不还的概率不低。",risk:"无借条、无转账备注，真闹僵了追讨无门。",alt:"只借能承受损失的小额；或帮他想其他周转办法；借则写借条、转账备注借款。"},
 risk:"借钱的判断标准只有一条：这笔钱如果永远不还，你能不能接受、还当不当他是朋友。想不清就先拖一晚，冲动借出的钱最难收回。",
 recommend:"有条件答应",
 replies:{refuse:"「这笔钱我真拿不出来，家里已经安排好用途了。周转的事我帮你一起想想办法，比如先跟银行问问短期额度。」",
  cond:"「两万我拿不出，最多借你五千，这是我能周转的上限；咱们写个借条、定好还款日，我转账备注借款，你看行不行。」",
  delay:"「我确认一下家里这笔钱的安排，今晚给你准信。」"}},

{id:"hide",title:"帮忙隐瞒纸病异常",who:"当班同事",
 scene:"这批纸出现了明显纸病，同事说：「先别上报，咱们调一调工艺说不定就好了，报上去这个月奖金就没了。」你负责当班质量记录。",
 opts:[
  {t:"「行，先不报，看看再说。」",kind:"yes",fb:"隐瞒异常=质量事故的共犯。纸发到客户手里，追溯到当班记录，你跑不掉。"},
  {t:"「等一下，我先确认这批纸的影响范围和检测数据。」",kind:"delay",fb:"对。先把事实搞清：范围多大、指标偏多少，再决定上报口径。"},
  {t:"「我要去举报你。」",kind:"no",fb:"上报是对的，但先威胁同事只会激化矛盾。按流程上报、就事论事更有效。"}],
 five:{who:"质量记录是你的职责，如实上报是你的本分。",deadline:"越早隔离问题纸越好，拖延只会扩大损失。",cost:"奖金是一时的；客户索赔、整批退货时，当班人员都要担责。",risk:"隐瞒质量异常是严重违规，问题纸流出厂外可能造成客户停机索赔。",alt:"立即隔离问题纸、如实上报并附处理建议，主动上报通常从轻。"},
 risk:"「先别上报」是车间里最危险的一句话。异常纸只要还没出厂，损失可控；一旦流出，追溯系统能查到班次和记录人，隐瞒比异常本身罚得重得多。",
 recommend:"拒绝",
 replies:{refuse:"「这个不能瞒。纸还没出厂，咱们现在隔离、上报，损失最小；真流到客户那儿，你我都得担责。奖金的事，主动上报总比被查出来强。」",
  cond:"「我先把问题纸隔离、把检测数据整理好，咱们一起去跟班长汇报，把原因和处理办法都说清。」",
  delay:"「我先确认影响范围和指标数据，十分钟后咱们商量怎么上报。」"}}
];

SCENES.push(
{id:"car",title:"同事借你的车",who:"同事",
 scene:"同事说：「周末借你车用一下，搬点东西，晚上就还你。」你的车保险只保车主本人驾驶，他开车技术一般，之前借别人的车还刮过。",
 opts:[
  {t:"「钥匙给你，开慢点。」",kind:"yes",fb:"没确认保险和责任就借车，出事故时车主连带责任跑不掉。"},
  {t:"「我看一下周末用不用车，确认完回你。」",kind:"delay",fb:"对。先想清保险条款和自己的底线，再答复不迟。"},
  {t:"「我的车不外借。」冷冷一句。",kind:"no",fb:"结论可以，但给个事实理由（保险只保本人）对方更容易接受。"}],
 five:{who:"搬东西是他的事，借车是情分不是义务。",deadline:"周末的事，有足够时间想清楚。",cost:"刮擦、违章、事故都可能牵连车主；保险只保本人时更麻烦。",risk:"借车出事故，车主可能承担连带赔偿；违章处理也要你跑。",alt:"帮他叫货拉拉/租车；或你开车帮他搬一趟，车不离手。"},
 risk:"借车和借钱一样：出事前是人情，出事后是责任。保险条款、驾驶资格、违章处理，任何一项没说清，最后都是车主买单。",
 recommend:"拒绝",
 replies:{refuse:"「车我没法借，我的保险只保我本人开，出了事保险不赔、责任还牵连我。你叫个货拉拉吧，搬东西还更方便。」",
  cond:"「车不能外借，不过周六上午我有空，可以开车帮你搬一趟，油费你出就行。」",
  delay:"「我确认一下周末的安排和保险条款，今晚回你。」"}},

{id:"guarantee",title:"亲戚让你做贷款担保",who:"亲戚",
 scene:"亲戚找上门：「我做生意要贷款，银行要个担保人，你有稳定工作，签个字就行，不用你出钱。」金额不小，他生意最近不太景气。",
 opts:[
  {t:"「都是一家人，我签。」",kind:"yes",fb:"担保签字=他还不上时你替他还，金额可能远超你的承受力。"},
  {t:"「我得先看贷款合同和金额，考虑两天再回你。」",kind:"delay",fb:"对。担保是重大财务决定，绝不能当场答应，先看清条款。"},
  {t:"「别找我，我不管。」",kind:"no",fb:"亲戚之间这样回伤感情。看清条款后用事实底线拒绝更稳妥。"}],
 five:{who:"贷款是他的经营行为，担保等于把他的风险转到你身上。",deadline:"银行流程有时间，考虑两天完全来得及。",cost:"他逾期时银行直接找你还款，还影响你的征信和后续贷款。",risk:"连带责任担保下，债权人可直接要求你全额偿还，不需要先追他。",alt:"帮他问银行其他增信方式；或只在你能承受的小额范围内考虑。"},
 risk:"「签个字就行」是担保最危险的说法。连带担保意味着他还不上，银行可以直接扣你的钱、冻你的账户。先问自己：这笔钱全赔掉，我家能不能承受？",
 recommend:"拒绝",
 replies:{refuse:"「担保我真做不了，我家房贷还没还完，一旦要替还，我们家就垮了。生意周转的事，我陪你去银行问问有没有别的办法。」",
  cond:"「大额担保我承担不起。如果金额在我能承受的范围内、期限明确，我可以考虑；超过这个数，我只能帮你想其他办法。」",
  delay:"「这事不小，我得看清合同金额和期限，跟家里商量后两天内回你。」"}},

{id:"reschedule",title:"临时改排产插单",who:"销售同事",
 scene:"销售打电话：「客户催得急，能不能把今晚的排产换成他们的单子先做？」今晚原计划是另一个客户的单，换单意味着多一次改机、损耗增加，原客户交期也要延后。",
 opts:[
  {t:"「行，我这就通知车间改。」",kind:"yes",fb:"没确认改机损耗、原客户交期和审批就答应，烂摊子最后是生产端收。"},
  {t:"「我先核对今晚排产和改机影响，半小时内回你能不能插。」",kind:"delay",fb:"对。插单牵一发动全身，先算清代价再答复。"},
  {t:"「排产定了就不能改。」",kind:"no",fb:"一口回绝可能耽误真急单。核对后给条件和代价，让销售自己权衡。"}],
 five:{who:"排产协调是生产计划的职责，销售负责确认客户真实交期。",deadline:"客户催得急，但半小时核对不影响大局。",cost:"多一次改机损耗、原客户延期、夜班人员重新安排。",risk:"未经审批私自改排产，原客户投诉时责任在你。",alt:"插单但明确加急费用/损耗由谁承担；或原单做完一半再切换。"},
 risk:"插单的代价往往被低估：改机损耗、原客户延期、质量波动。把代价摆到台面上，让提出的人一起承担决策，而不是你一个人扛。",
 recommend:"有条件答应",
 replies:{refuse:"「今晚换不了，原单是重点客户、交期也是今晚，改机损耗还大。他们的单我排到明早第一单，保证中午前出货。」",
  cond:"「可以插，但要走审批：改机损耗和原客户延期的责任需要销售确认签字，客户那边也要接受加急安排。」",
  delay:"「我核对一下今晚排产、改机时间和原客户交期，半小时内给你准信。」"}},

{id:"photo",title:"让你拍车间照片发外部群",who:"朋友（外单位）",
 scene:"朋友说：「拍几张你们车间新设备的照片发我看看，我们单位想参考一下。」车间有保密规定，新设备是公司刚引进的，未对外公开。",
 opts:[
  {t:"「等我去拍几张发你。」",kind:"yes",fb:"随手一拍可能泄露工艺布局和设备参数，照片一旦转发就失控。"},
  {t:"「我确认一下哪些能拍、哪些不能外发，再回你。」",kind:"delay",fb:"对。先核对保密规定，再决定能提供什么。"},
  {t:"「想都别想。」",kind:"no",fb:"方向对，但朋友之间说明规定即可，不必翻脸。"}],
 five:{who:"参观学习应走正式渠道，不是你私下拍照的义务。",deadline:"完全不急，有时间核对规定。",cost:"照片外流可能泄露工艺机密，追责到拍摄者。",risk:"违反保密规定可能面临处分，严重时涉及商业秘密。",alt:"建议他单位走正式参观申请；公开宣传资料可以发他。"},
 risk:"照片的危险在于失控：你发给一个人，他可能转发一群人。设备铭牌、工艺参数、布局都可能成为同行参考，责任却只追到你。",
 recommend:"拒绝",
 replies:{refuse:"「车间照片我没法拍，公司有保密规定，新设备还没对外公开。你们想参考，可以走正式参观申请，或者我把公开的宣传资料发你。」",
  cond:"「内部照片不行。公司公众号上有公开的设备介绍，我转发给你，够你们先了解个大概。」",
  delay:"「我确认一下保密规定里哪些能对外，再回你。」"}},

{id:"cover",title:"让你替他向领导撒谎请假",who:"同事",
 scene:"同事说：「我今天其实是去办私事，你跟班长说我家里有急事，帮我圆一下。」班长很可能回头向你核实细节。",
 opts:[
  {t:"「行，我帮你说。」",kind:"yes",fb:"替人撒谎等于把自己的信誉押上，被拆穿时你和他一起受罚。"},
  {t:"「你先想想怎么跟班长说，我确认下情况再回你。」",kind:"delay",fb:"对。先争取时间想清：这谎圆不圆得住、代价谁担。"},
  {t:"「我去告诉班长你骗假。」",kind:"no",fb:"不必主动告发，但也不能参与。划清界限即可。"}],
 five:{who:"请假是他自己的事，理由也该他自己说。",deadline:"班长核实随时可能发生，谎话需要不断维护。",cost:"被拆穿时你的诚信受损，以后你请假领导都不信。",risk:"协助骗假属于违纪，可能连带处分。",alt:"他按事假正常请；或调班解决；你只说「他让我转告请假」不编理由。"},
 risk:"替人撒谎的代价是你的信誉。领导记住的不是他请假，而是你说了假话。一次失信，要用很久才能补回来。",
 recommend:"拒绝",
 replies:{refuse:"「假话我没法替你说，班长回头问我细节我圆不住，咱俩都麻烦。你按事假正常请，或者调个班，我可以帮你顶半天。」",
  cond:"「我可以帮你转告『今天请假』，但理由你自己跟班长说，我不编。」",
  delay:"「你先想想怎么跟班长开口，我这边确认下排班再回你。」"}},

{id:"weekend",title:"周末被拉去做与工作无关的事",who:"部门同事",
 scene:"同事说：「周末部门搞活动，你来帮忙布置场地吧，就你最靠谱。」你周末已安排陪家人，而且这活动与你的工作无关，之前几次都是你去。",
 opts:[
  {t:"「好吧，我去。」",kind:"yes",fb:"每次都答应，家人时间被占，还形成「苦活都找你」的惯例。"},
  {t:"「我看一下周末家里的安排，今晚回你。」",kind:"delay",fb:"对。先确认自己的安排和意愿，再答复。"},
  {t:"「不去，别找我。」",kind:"no",fb:"拒绝可以，但给个理由和轮换建议更不伤和气。"}],
 five:{who:"活动布置是组织者的事，你是被「靠谱」绑架的。",deadline:"周末的事，今天确认完全来得及。",cost:"陪家人的时间、休息，以及被默认成固定苦力。",risk:"无合规风险，主要是边界问题。",alt:"建议轮换制；或你只帮忙一小部分；或提前把物料准备好。"},
 risk:"「就你最靠谱」是最好听的绑架。靠谱不等于随叫随到，边界要靠一次次明确表达建立，而不是等别人自觉。",
 recommend:"拒绝",
 replies:{refuse:"「这周末我陪家人，提前安排好的，去不了。之前几次都是我，这次轮换一下其他人吧，我把布置清单发群里，谁接手都方便。」",
  cond:"「周六上午我可以帮一小时把物料搬到位，剩下的布置得靠大家了。」",
  delay:"「我确认一下家里周末的安排，今晚回你。」"}},

{id:"price",title:"让你透露客户报价",who:"同行朋友",
 scene:"在同行公司工作的朋友问：「你们给某某客户的纸价是多少？我们想参考一下，不会说是你说的。」报价是公司机密，你恰好知道。",
 opts:[
  {t:"「大概是这个数……」",kind:"yes",fb:"「不会说是你说的」毫无保障，报价泄露直接损害公司利益。"},
  {t:"「这个我得确认下能不能说，回头答复你。」",kind:"delay",fb:"对。先冷静，机密信息绝不能当场开口。"},
  {t:"「你这是打听商业机密。」",kind:"no",fb:"事实如此，但朋友之间说明立场即可，不必扣帽子。"}],
 five:{who:"报价是公司机密，不是你个人可以分享的信息。",deadline:"完全不急，拖多久都行。",cost:"公司丢单、价格被压，你面临处分甚至法律责任。",risk:"泄露商业秘密可能承担民事甚至刑事责任。",alt:"聊公开的市场行情区间；行业公开信息可以交流。"},
 risk:"同行打听报价是典型的利益试探。你说了，他得利；查出来，你担责。「参考一下」四个字，背后是真金白银的订单。",
 recommend:"拒绝",
 replies:{refuse:"「具体报价我不能说，这是公司机密，查出来我饭碗都保不住。公开的市场行情咱们可以聊聊。」",
  cond:"「客户价不行。行业里公开的纸价指数我发你，你们做参考足够了。」",
  delay:"「这个我得确认下口径，回头再说。」"}},

{id:"report",title:"让你替写工作总结",who:"下属/徒弟",
 scene:"徒弟说：「师傅，我的月度总结你帮我写一下吧，你写得好，我实在不会写。」他已经工作一年，总结里要写他本人的工作和问题。",
 opts:[
  {t:"「发我，我帮你写。」",kind:"yes",fb:"代写让他永远学不会，总结里的承诺和问题也不是他自己的认识。"},
  {t:"「你先列个提纲我看看，确认完再说怎么帮。」",kind:"delay",fb:"对。先看他卡在哪，帮方法不帮代笔。"},
  {t:"「自己的总结自己写。」",kind:"no",fb:"理对但太冷。给框架、帮修改，既立边界又尽师傅责任。"}],
 five:{who:"总结是他本人的职责，代写对他成长有害。",deadline:"月度总结有节点，但列提纲花不了多久。",cost:"你的时间，以及他长期依赖、能力停滞。",risk:"总结内容与实际不符时，责任说不清。",alt:"给模板和提纲，帮他改一遍；教他用数据说话。"},
 risk:"帮忙分两种：帮他过关，还是帮他成长。代写是前者，教方法是后者。边界划在「我改你写的，不写你该写的」。",
 recommend:"有条件答应",
 replies:{refuse:"「代写不行，总结得写你自己的工作和问题。你先按『做了什么/数据如何/问题在哪/下月计划』列提纲，我帮你改。」",
  cond:"「你写初稿，我帮你润色和补数据口径；写不出的地方列出来，咱们一起想。」",
  delay:"「你先把这个月做的主要工作列个清单发我，我看完告诉你怎么写。」"}},

{id:"rush",title:"客户催货让你承诺交期",who:"客户",
 scene:"客户电话催：「这批纸后天必须到，你给我个准话！」你还没确认排产和物流，其实心里没底，但怕客户不高兴。",
 opts:[
  {t:"「没问题，后天准到！」",kind:"yes",fb:"没核实就承诺，做不到时信誉损失比晚答复大得多。"},
  {t:"「我马上核对排产和物流，半小时内给您准信。」",kind:"delay",fb:"对。客户要的是准话，不是快话。核实后再承诺才靠谱。"},
  {t:"「催也没用，排到哪天算哪天。」",kind:"no",fb:"态度伤客户。说明核实流程和回复时间，客户反而安心。"}],
 five:{who:"交期承诺需要排产、仓储、物流共同确认，不是你一个人能拍板。",deadline:"客户急，但半小时核实换来的是可信承诺。",cost:"承诺落空可能面临索赔和丢客户。",risk:"口头承诺在纠纷中可能被当作依据。",alt:"先发部分现货应急，余量随后；或确认后给两个可选方案。"},
 risk:"对客户最忌「先答应再想办法」。承诺一旦落空，客户记住的是你说话不算数；核实后给的准话，哪怕晚一点，也显得专业可靠。",
 recommend:"有条件答应",
 replies:{refuse:"「后天全量到我不敢保证，排产已经满了。我能保证的是明天先发一半应急，剩下的大后天到，您看这样行不行。」",
  cond:"「我核对完排产和车次，半小时内给您确切时间；如果后天全量有困难，我同时给您分批发货的方案。」",
  delay:"「您稍等，我马上核对排产和物流，半小时内回您准话，绝不耽误您安排。」"}},

{id:"inspect",title:"让你跳过检验直接放行",who:"生产班长",
 scene:"班长说：「这批纸赶着发货，检验就别等了，先放行吧，指标肯定没问题。」检验结果还没出来，你是当班检验相关人员。",
 opts:[
  {t:"「行，先发吧。」",kind:"yes",fb:"未检放行是质量大忌，不合格纸出厂，责任链上你跑不掉。"},
  {t:"「我先看检验进度到哪了，确认完再说。」",kind:"delay",fb:"对。先搞清还差哪项、要多久，再谈能不能加急。"},
  {t:"「没检验谁也别想发。」",kind:"no",fb:"立场对，但可以给加急检验的方案，而不是只堵不疏。"}],
 five:{who:"检验放行有明确流程，班长无权口头跳过。",deadline:"发货急，但加急检验通常能压缩时间。",cost:"不合格品出厂面临退货索赔，你是放行责任人。",risk:"跳过检验违反质量体系，审计和客户验厂都查这个。",alt:"加急送检关键指标，先检先发；或分批放行已检部分。"},
 risk:"「指标肯定没问题」是猜测，不是数据。检验存在的意义就是拦住「肯定没问题」的那一次。赶货的压力是暂时的，质量事故的责任是长期的。",
 recommend:"拒绝",
 replies:{refuse:"「没出结果我不能放行，这是流程红线。我帮你催实验室加急，关键指标先出，合格了马上发，耽误不了多久。」",
  cond:"「已检合格的那部分先发，待检的加急出结果后补发，这样既赶进度又不违规。」",
  delay:"「我确认下检验到哪一步了，五分钟回你准确时间。」"}},

{id:"family",title:"家人让你辞职去帮忙做生意",who:"家人",
 scene:"家人说：「家里生意缺人，你把厂里工作辞了回来帮忙吧，自己家的事更靠谱。」你现在工作稳定，家里生意前景并不明朗，你心里不想辞。",
 opts:[
  {t:"「好吧，我去辞职。」",kind:"yes",fb:"重大人生决定在饭桌上当场答应，退路全无。"},
  {t:"「这事不小，我得算算两边的收入和风险，一周后咱们再谈。」",kind:"delay",fb:"对。辞职是不可逆决定，必须给自己冷静期和数据。"},
  {t:"「我才不去。」摔门而去。",kind:"no",fb:"家人之间更需要把账算清、把话说透，而不是情绪对抗。"}],
 five:{who:"你的职业道路由你负责，家人是建议不是命令。",deadline:"生意缺人不是今晚定生死，一周考虑完全可以。",cost:"稳定收入、社保、工龄，以及辞职后回不去的风险。",risk:"家庭生意账目不清、角色不清，矛盾往往比外人更难处理。",alt:"业余时间先帮忙试一个月；或帮家里招人、理账，不辞职。"},
 risk:"家人请求最难拒绝，因为裹着亲情。但辞职这种不可逆决定，越是亲近的人越要算清账：收入对比、生意前景、退出机制，谈清了再决定，对全家都负责。",
 recommend:"拒绝",
 replies:{refuse:"「辞职我暂时不考虑，厂里工作稳定、社保齐全，家里生意前景还不明朗，两个都押上风险太大。周末和业余时间我可以帮忙，招人的事我也帮着张罗。」",
  cond:"「我先业余时间帮一个月，看看生意实际流水和缺口，如果确实需要全职、收入也能覆盖，我再认真考虑。」",
  delay:"「这事关系我后半辈子，我算算两边的账，一周后咱们坐下来好好谈。」"}}
);

/* ================= 逻辑链题库 ================= */
var LOGIC=[
{id:"l1",type:"排班推理",title:"夜班谁来顶",
 q:"甲、乙、丙三人排夜班：甲说「我周五不能来」，乙说「我只跟丙搭班」，丙说「我周五可以，但周六不行」。周五和周六各需要 2 人。已知周六甲、乙都来了。问：周五哪两个人来？",
 hints:["先写周六：甲、乙已定，还差不差人？丙周六不行，所以周六就是甲+乙。","再看周五：甲不能来，剩下的人选只有乙和丙。","检查乙的条件「只跟丙搭班」：周五乙和丙搭，满足。"],
 chain:["目标：定出周五的 2 人。","已知：周六甲、乙来，丙周六不行 → 周六=甲+乙，满足 2 人。","周五甲不能来 → 人选只剩乙、丙。","乙要求只跟丙搭班，周五乙+丙正好满足。","结论：周五乙和丙来。"],
 answer:"周五乙和丙。"},
{id:"l2",type:"定量计算",title:"定量偏差算克重",
 q:"目标定量 200g/m²，实测平均 206g/m²，幅宽 2.8m，车速 600m/min。问：每小时多消耗多少绝干浆（kg）？",
 hints:["先算每平方米多多少克：206-200=6g/m²。","每分钟出纸面积=幅宽×车速=2.8×600=1680m²/min。","每分钟多耗=6×1680=10080g=10.08kg，再乘 60 分钟。"],
 chain:["目标：每小时多耗绝干浆 kg。","已知：定量偏差 6g/m²，幅宽 2.8m，车速 600m/min。","每分钟面积=2.8×600=1680m²。","每分钟多耗=6g×1680=10080g≈10.08kg。","每小时=10.08×60≈604.8kg。","结论：每小时多耗约 605kg 绝干浆，定量控制差 6 克就是真金白银。"],
 answer:"约 605kg/小时。"},
{id:"l3",type:"故障因果",title:"断纸突然增多找原因",
 q:"纸机断纸从每天 2 次涨到 8 次。同期变化：①换了新批次废纸浆；②车速从 580 提到 610；③压榨部毛布已用 45 天（正常寿命约 40 天）。断口多在压榨部之后、纸页水分偏高。最先排查哪个？为什么？",
 hints:["先定位：断口在压榨部之后+水分偏高，指向压榨脱水环节。","三个变量里，哪个与「水分偏高」直接相关？毛布老化脱水能力下降。","车速提高会放大脱水不足，但根源更像毛布；浆料批次影响强度，断口位置会更分散。"],
 chain:["目标：排序排查顺序。","已知：断口集中在压榨后、水分偏高。","水分偏高说明压榨脱水不足。","毛布超寿命（45>40天）→ 脱水能力下降，与症状直接对应。","车速提升放大了脱水不足，是加重因素。","结论：先查/换毛布，再评估车速，最后看浆料批次。"],
 answer:"先排查毛布（超寿命导致脱水不足），车速是放大因素。"},
{id:"l4",type:"真假推理",title:"谁动了参数",
 q:"工艺参数被改动，甲、乙、丙三人中一人所为。甲说：「不是我。」乙说：「是甲。」丙说：「不是我。」已知三人中只有一人说真话。问：谁改的？",
 hints:["逐个假设：如果甲说真话（不是甲），则乙说假（不是甲改的，与甲真话一致？再看丙）。","用排除法：假设改动者分别是甲/乙/丙，数真话个数。","注意：只有一人说真话，其余两人说假。"],
 chain:["目标：找出改动者。","假设是甲：甲说假、乙说真、丙说真 → 2 人真话，不符。","假设是乙：甲说真、乙说假、丙说真 → 2 人真话，不符。","假设是丙：甲说真、乙说假、丙说假 → 1 人真话，符合。","结论：丙改的。"],
 answer:"丙。"},
{id:"l5",type:"先后顺序",title:"改机顺序排一排",
 q:"从本色纸杯纸改产液包原纸，需要：A 清洗流浆箱、B 换网、C 调整浆料配比、D 升温烘缸、E 上浆试抄。约束：换网前必须清洗；配比调整后才能试抄；烘缸升温可在清洗时同步进行；试抄必须在换网和升温都完成后。给出一个可行顺序并说明关键路径。",
 hints:["先找没有前置的：清洗和升温可以先行且并行。","换网在清洗后；试抄在最后。","配比调整只要在试抄前完成即可。"],
 chain:["目标：可行顺序。","已知约束：清洗→换网；配比→试抄；换网+升温→试抄。","清洗与升温并行先做。","清洗完换网；同时调整配比。","换网、升温、配比都完成后再上浆试抄。","结论：A+D 并行 → B、C → E。"],
 answer:"清洗与升温并行 → 换网、调配比 → 试抄。"},
{id:"l6",type:"产量计算",title:"一班能出多少吨",
 q:"车速 650m/min，幅宽 3.0m，定量 180g/m²，一个班 8 小时，综合效率 92%。问：本班产量约多少吨？",
 hints:["每分钟面积=3.0×650=1950m²。","每分钟重量=1950×180g=351kg。","乘 480 分钟再乘 0.92。"],
 chain:["目标：本班吨数。","每分钟面积=3.0×650=1950m²。","每分钟出纸=1950×0.18kg=351kg。","8 小时=480 分钟，理论产量=351×480=168480kg≈168.5t。","乘效率 0.92 ≈155t。","结论：约 155 吨。"],
 answer:"约 155 吨。"},
{id:"l7",type:"利弊决策",title:"要不要提前换毛布",
 q:"毛布已用 38 天，寿命约 40 天。提前换：停机 3 小时，损失产量约 45 吨。拖到计划检修（5 天后）：可能断纸增多，每天多断 4 次，每次处理 20 分钟、废纸约 1.5 吨。只从损失角度，怎么选？",
 hints:["算拖的代价：5 天×4 次=20 次断纸。","每次损失：废纸 1.5 吨 + 停机 20 分钟的产量（用每小时约 15 吨估）。","把两种方案的总损失放在一起比。"],
 chain:["目标：比较两种方案损失。","提前换：停机损失约 45 吨，一次性。","拖 5 天：多断 20 次，废纸 20×1.5=30 吨。","断纸停机共 20×20 分钟≈6.7 小时，产量损失约 100 吨。","拖的总损失约 130 吨，远大于 45 吨。","结论：提前换更划算，何况还没算质量波动和客户风险。"],
 answer:"提前换毛布损失更小。"},
{id:"l8",type:"因果链",title:"水分忽高忽低",
 q:"纸页水分在 6%~9% 之间波动。已知：蒸汽压力稳定；浆料浓度检测显示波动；定量也跟着波动；烘缸温度正常。水分波动最可能源头在哪？推理链怎么写？",
 hints:["水分跟定量一起波动，说明进烘缸的「水+浆」总量在变。","蒸汽和烘缸正常，排除烘干部。","浓度波动→定量波动→水分波动，源头在供浆浓度。"],
 chain:["目标：定位波动源头。","已知：蒸汽稳、烘缸正常 → 烘干部基本排除。","定量与水分同步波动 → 进纸量在变。","浓度检测波动 → 供浆浓度不稳导致定量波动。","结论：源头在浆料浓度控制（稀释水/浓度调节），先查浓度变送器和调节阀。"],
 answer:"源头在供浆浓度不稳。"},
{id:"l9",type:"真假推理",title:"三句话一句真",
 q:"关于停机原因：甲说「是电气故障」，乙说「不是电气，是机械」，丙说「乙说得对」。已知只有一句真话。停机到底是什么原因？",
 hints:["乙和丙的话互相绑定：丙说乙对，两人同真同假。","只有一句真话，所以乙、丙不可能同真。","若乙丙同假，则甲为真。"],
 chain:["目标：判断停机原因。","丙的话真假与乙相同。","只有一句真话 → 乙、丙不能同真。","若乙真则丙真，出现两句真话，矛盾。","所以乙、丙都假，甲为真。","结论：是电气故障。"],
 answer:"电气故障。"},
{id:"l10",type:"顺序推理",title:"五个人排队",
 q:"甲比乙高，丙比甲高，丁比乙矮，戊比丙高。五人从高到低排序，并说明每一步依据。",
 hints:["先把关系写成链：戊>丙，丙>甲，甲>乙。","丁比乙矮，放在最后。","串起来检查有没有矛盾。"],
 chain:["目标：从高到低排序。","已知：戊>丙，丙>甲，甲>乙，乙>丁。","串联：戊>丙>甲>乙>丁。","结论：戊、丙、甲、乙、丁。"],
 answer:"戊 > 丙 > 甲 > 乙 > 丁。"},
{id:"l11",type:"成本计算",title:"助剂多加了多少钱",
 q:"某助剂单价 8000 元/吨，目标添加量 2kg/吨纸，实际加了 2.6kg/吨。本月产量 9000 吨。问：多花了多少钱？",
 hints:["每吨纸多加 0.6kg。","9000 吨共多加 0.6×9000=5400kg=5.4 吨。","乘单价 8000 元/吨。"],
 chain:["目标：多花的钱。","每吨多加=2.6-2=0.6kg。","全月多加=0.6×9000=5400kg=5.4t。","多花=5.4×8000=43200 元。","结论：多花约 4.32 万元，添加量控制就是利润。"],
 answer:"约 4.32 万元。"},
{id:"l12",type:"决策推理",title:"两个方案选哪个",
 q:"方案A：改造烘缸，投资 80 万，每年省蒸汽 25 万，寿命 10 年。方案B：换高效毛布+优化压榨，投资 30 万，每年省 12 万，寿命 5 年。只看回收期和总收益，分别怎么选？",
 hints:["回收期=投资÷年省。","总收益=年省×寿命-投资。","两个指标可能给出不同答案，说明取舍理由。"],
 chain:["目标：比较 A、B。","A 回收期=80÷25=3.2 年；总收益=25×10-80=170 万。","B 回收期=30÷12=2.5 年；总收益=12×5-30=30 万。","只看回收速度选 B；看长期总收益选 A。","结论：资金紧张选 B，长期降本选 A；汇报时把两个指标都摆出来让领导决策。"],
 answer:"回收期 B 快，总收益 A 高。"}
];

/* ================= 话术库 ================= */
var PHRASES=[
{cat:"延期确认",items:[
 "我先确认一下手头的安排，十分钟内回你准信，不耽误你的事。",
 "这事我得核对一下数据/排期，确认完马上答复你。",
 "你先把细节发我，我看完再回你能不能接、什么时候能完成。",
 "我现在手头正忙着一个节点，半小时后咱们再定这个事。",
 "我跟家里/班长确认一下，今晚给你答复。",
 "先别急，我把情况摸清再回你，免得答应了做不到。"]},
{cat:"婉拒",items:[
 "这个我真接不了，原因是……（事实），不是不帮你。你可以试试……（替代办法）。",
 "我这边已经排满了，再接会影响本职，这次只能说抱歉。",
 "这事超出我的权限/职责，我没法答应；走正规流程的话我配合。",
 "签了字责任就在我，我承担不起，所以不能代签/担保。",
 "我理解你急，但我确实走不开/做不到，帮你一起想想别的办法。",
 "这次帮不了，下次提前跟我说，我能安排的尽量安排。"]},
{cat:"有条件答应",items:[
 "我可以做，但需要先……（条件），确认后我马上开始。",
 "我能帮到这一步：……，剩下的需要你/其他人接上。",
 "时间上我只能保证……之前，完整版要到……，你看行不行。",
 "答应可以，但责任和口径咱们先说清：……",
 "我顶前半段，后半段你安排人接，这样我明天还能正常上班。",
 "走审批流程我没问题，私下操作我不能做。"]},
{cat:"反问澄清",items:[
 "先确认一下：这件事最晚什么时候要？是硬期限还是尽量提前？",
 "这个活的优先级排第几？和我手头的……冲突时先保哪个？",
 "责任归属怎么算？出了问题谁签字谁负责？",
 "有没有替代方案/其他人能做？我这边确实排满了。",
 "你说的「简单处理」具体指什么口径？咱们对齐一下再动手。",
 "需要我做到什么程度？初稿还是终稿，标准是什么？"]}
];

/* ================= 表达训练题库 =================
   提炼重点：rambling 啰嗦原话 / key 参考一句话重点 / three 改写三句版 */
var EXPRESS=[
{id:"e1",title:"汇报纸机异常",rambling:"领导，那个……今天夜班的时候，纸机好像有点不对劲，就是断纸比平时多，好像是三点多开始的，毛布也用了挺久了，车速还提了，我也不确定到底是哪个原因，反正现在还在断，您看怎么办？",
 key:"夜班断纸从 2 次涨到 8 次，疑似毛布超寿命，需决定是否提前更换。",
 three:"结论：夜班断纸涨到 8 次（平时 2 次），需要您决定是否提前换毛布。原因：毛布已用 45 天超寿命，断口集中在压榨后、水分偏高。下一步：我建议今晚停机 3 小时更换，请您确认。"},
{id:"e2",title:"请假",rambling:"班长，我想请个假，就是家里有点事，我妈身体不太好要去医院，我得陪着去，大概就一天吧，也可能两天，不太确定，班次我还没找人换，您看行不行？",
 key:"因陪母亲就医申请请假 1 天，班次已协调同事代班。",
 three:"结论：我申请明天请假 1 天。原因：陪母亲去医院复查，时间已定。安排：夜班已与小王调换，交接事项我今晚列清单，请您批准。"},
{id:"e3",title:"提需求要备件",rambling:"那个备件，就是上次说的那个轴承，好像快不行了，声音有点大，库房好像也没有了，要不买一个吧，不然坏了就麻烦了，什么时候买都行，尽快吧。",
 key:"压榨部轴承异响且库房无备件，需本周内采购 1 套备用。",
 three:"结论：需要采购压榨部轴承 1 套，本周内到货。原因：现轴承异响明显，库房零库存，损坏将停机至少 8 小时。请求：请您批准采购单，我今天提交。"},
{id:"e4",title:"解释生产记录差错",rambling:"那个记录，就是昨天的产量，我写的时候看错了，把数字写反了，后来发现了，但是已经交上去了，我也不是故意的，要不要改一下？改了会不会有问题？",
 key:"昨日产量记录数字写反（实际 152 吨误写 125 吨），申请更正并注明原因。",
 three:"结论：昨日产量记录有误，申请更正。事实：实际 152 吨，我误写为 125 吨，原始计量单可核对。下一步：请您签字确认更正，我在记录上注明原因和时间。"},
{id:"e5",title:"催进度",rambling:"那个报表，你弄得怎么样了？领导在问，我也不知道怎么回，你尽快吧，越快越好，弄好了发我一下就行。",
 key:"月度报表领导明早要用，请今晚 9 点前发我初稿。",
 three:"结论：月度报表请今晚 9 点前给我初稿。原因：领导明早 8 点开会要用。需要你：数据口径按上月模板，有缺项先标注，不要等齐了再发。"},
{id:"e6",title:"拒绝加活",rambling:"那个……你让我做的那个汇总，我可能做不了，我手头还有好多事，家里也有事，而且那个本来也不是我的活，我做也不太熟，怕做错了，要不你找别人吧？",
 key:"月度汇总我接不了：本职已排满且非我分工，可提供模板协助。",
 three:"结论：这个汇总我接不了。原因：我本职报表排到周五，且汇总属你的分工，我代做易出错。替代：模板和上月样例我发你，卡住的步骤随时问我。"},
{id:"e7",title:"提改进建议",rambling:"我觉得那个助剂添加，就是量好像有点大，效果也没见多好，要不减一点试试？减多少我也不知道，反正现在有点浪费，长期下来不少钱呢。",
 key:"助剂实际添加 2.6kg/吨超目标 30%，建议试降至 2.2 并跟踪指标一周。",
 three:"结论：建议助剂添加量从 2.6 降到 2.2kg/吨试运行一周。依据：超目标 30%，月多耗约 4.3 万元，强度指标有富余。下一步：请批准试运行，我每天跟踪耐折和表强，异常立即恢复。"},
{id:"e8",title:"汇报交期风险",rambling:"客户那个单子，好像有点赶，排产排满了，物流也不知道能不能订到车，我尽量吧，实在不行就晚一天，客户应该能理解吧？",
 key:"客户单后天全量交付有风险，建议明天先发一半、余量大后天到。",
 three:"结论：后天全量交付有风险，建议分批发货。原因：排产已满且车次未订，明天可先发一半现货。需要你：请与客户确认分批方案，我同步订车。"},
{id:"e9",title:"解释纸病原因",rambling:"这批纸有点问题，就是表面有斑点，可能是浆的问题，也可能是网子脏了，或者助剂的事，反正不太好说，我先挑一挑吧，能发的发，不能发的再说。",
 key:"本批纸表面斑点超标，已隔离待检，初步怀疑浆料批次问题。",
 three:"结论：本批纸斑点超标，我已整批隔离，未放行。初步判断：换浆批次后出现，怀疑浆料洁净度问题，检测结果下午出。下一步：结果出来我立即汇报，再定降级或回抄。"},
{id:"e10",title:"申请调班",rambling:"我想调个班，就是下周三我有点事，想跟人换一下，不知道谁有空，你帮我问问呗，换哪天都行，我都可以配合的。",
 key:"申请下周三与小李调班，已征得本人同意，请批准。",
 three:"结论：申请下周三与小李互换班次。原因：我当天需处理家庭事务。安排：小李已同意，交接内容不变，请您批准后我更新排班表。"}
];

/* 开口前提纲场景 */
var OUTLINE=[
{id:"o1",title:"向领导汇报纸机异常",scene:"夜班断纸增多，你要向车间主任汇报并请示处理办法。"},
{id:"o2",title:"向班长请假",scene:"家里有事需要请假一天，要说明安排并请求批准。"},
{id:"o3",title:"拒绝同事甩活",scene:"同事第三次让你代做他的月度汇总，你决定拒绝但不伤和气。"},
{id:"o4",title:"提改进建议",scene:"你发现助剂添加量偏高，想向领导建议试降并说明收益。"},
{id:"o5",title:"催同事进度",scene:"同事的报表拖了两天，领导明早要用，你需要催出初稿。"},
{id:"o6",title:"解释生产记录差错",scene:"你昨天的产量记录写错了，要向班长说明并申请更正。"},
{id:"o7",title:"向客户说明交期",scene:"客户催货，但全量交付有风险，你要说明分批方案。"},
{id:"o8",title:"申请提前换毛布",scene:"毛布超寿命，你要说服领导今晚停机更换。"}
];

/* 表达模板骨架 */
var TEMPLATES=[
{cat:"汇报型",items:[
 "结论是……。原因是……。下一步我打算……，需要您确认……。",
 "目前进展……，卡点在……，预计……完成，风险是……。",
 "数据是……，和目标差……，主要原因是……，改进措施是……。"]},
{cat:"请求型",items:[
 "我想申请……，原因是……，安排已经……，请您批准。",
 "需要你帮我……，期限是……，做到……程度即可，卡住随时告诉我。",
 "为了……，需要……资源/时间/人手，收益是……，请确认。"]},
{cat:"拒绝型",items:[
 "这个我接不了，原因是……（事实）。替代办法是……。",
 "我理解你急，但……（限制）决定了我做不到；我能帮的是……。",
 "私下这样做不符合规定，我不能做；走……流程我全力配合。"]},
{cat:"解释型",items:[
 "事实是……，原因是……，影响范围……，我已经采取……。",
 "差错出在……环节，正确数据是……，今后我用……避免再犯。",
 "初步判断是……，依据是……，确认结果……时间出，届时再定……。"]}
];

/* ================= 页面逻辑（浏览器） ================= */
var K_SCENE="sop_think_scene_log",K_LOGIC="sop_think_logic_log",K_REVIEW="sop_think_reviews",K_EXPRESS="sop_think_express_log";
var FIVE_Q=[
 {k:"who",q:"① 谁的事？",opts:["主要是我的职责","主要是对方的事","说不清"]},
 {k:"deadline",q:"② 期限真急吗？",opts:["真紧急","可以商量","不急"]},
 {k:"cost",q:"③ 代价与责任谁担？",opts:["主要我担","主要对方担","共同承担"]},
 {k:"risk",q:"④ 有合规/安全风险吗？",opts:["有风险","无风险","不确定"]},
 {k:"alt",q:"⑤ 有替代办法吗？",opts:["有替代","没有替代","需要确认"]}
];
var S={tab:"scene",
 sceneIdx:0,sceneDaily:true,step1:null,five:{},concl:"",reply:"",revealed:false,recorded:false,
 logicIdx:0,logicDaily:true,goal:"",known:"",unknown:"",steps:["","",""],hints:0,logicShown:false,logicRated:false,
 expIdx:0,expDaily:true,expInput:"",expShown:false,
 outIdx:0,out:{c:"",r:"",i:"",n:""},outScript:""};

function $(id){return document.getElementById(id);}
function toast(msg){var t=$("toast");if(!t)return;t.textContent=msg;t.classList.remove("hidden");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.add("hidden");},2600);}
function copyText(txt){
 function fallback(){
   try{var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();
     var ok=document.execCommand&&document.execCommand("copy");document.body.removeChild(ta);
     if(ok){toast("已复制");return;}
   }catch(e){}
   window.prompt("自动复制失败，请长按/全选手动复制：",txt);
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(txt).then(function(){toast("已复制");},fallback);
 }else fallback();
}
function streak(log){
 var days={};(log||[]).forEach(function(x){if(x&&x.date)days[x.date]=1;});
 var d=new Date(),n=0;
 if(!days[todayStr(d)])d.setDate(d.getDate()-1);
 while(days[todayStr(d)]){n++;d.setDate(d.getDate()-1);}
 return n;
}
function dailyIdx(len){return ((dayIndex()%len)+len)%len;}
function randIdx(len,cur){if(len<2)return 0;var i;do{i=Math.floor(Math.random()*len);}while(i===cur);return i;}

/* ---------- 临场判断 ---------- */
function resetScene(idx,daily){S.sceneIdx=idx;S.sceneDaily=!!daily;S.step1=null;S.five={};S.concl="";S.reply="";S.revealed=false;S.recorded=false;renderScene();}
function sceneOpts(sc){var rot=0;for(var i=0;i<sc.id.length;i++)rot+=sc.id.charCodeAt(i);rot=rot%sc.opts.length;return sc.opts.slice(rot).concat(sc.opts.slice(0,rot));}
function renderScene(){
 var log=lsGet(K_SCENE,[]);if(!Array.isArray(log))log=[];
 var sc=SCENES[S.sceneIdx],opts=sceneOpts(sc);
 var h='<div class="stat"><div><b>'+streak(log)+'</b><span>连续训练天数</span></div><div><b>'+log.length+'</b><span>累计完成场景</span></div><div><b>'+log.filter(function(x){return x&&x.delayed;}).length+'</b><span>先延期确认次数</span></div></div>';
 h+='<div class="card"><h2>🎯 '+(S.sceneDaily?"今日场景":"随机场景")+'：'+esc(sc.title)+'</h2><p class="mut">对方：'+esc(sc.who)+'。记住顺序：先争取时间 → 五问判断 → 再给结论。</p>';
 h+='<div class="scene" style="margin-top:10px">'+esc(sc.scene)+'</div>';
 h+='<div class="step">第一步 · 你的第一句话（先别答应）</div>';
 opts.forEach(function(o,i){
   var cls="opt"+(S.step1===o.kind?" sel":"")+(S.step1?(o.kind==="delay"?" good":(S.step1===o.kind?" bad":"")):"");
   h+='<button class="'+cls+'" '+(S.revealed?"disabled":"")+' onclick="pickStep1(\''+o.kind+'\')">'+esc(o.t)+'</button>';
 });
 if(S.step1){var chosen=sc.opts.filter(function(o){return o.kind===S.step1;})[0];
   h+='<div class="fb '+(S.step1==="delay"?"ok":"no")+'">'+(S.step1==="delay"?"✅ ":"⚠️ ")+esc(chosen?chosen.fb:"")+'</div>';}
 h+='<div class="step">第二步 · 五问清单（逐项选）</div>';
 FIVE_Q.forEach(function(f){
   h+='<div class="five"><b>'+esc(f.q)+'</b><div class="choices">';
   f.opts.forEach(function(o){h+='<button class="chip'+(S.five[f.k]===o?" sel":"")+'" '+(S.revealed?"disabled":"")+' onclick="pickFive(\''+f.k+'\',\''+esc(o)+'\')">'+esc(o)+'</button>';});
   h+='</div></div>';
 });
 h+='<div class="step">第三步 · 你的结论和回复</div><div class="choices" style="display:flex;gap:6px;flex-wrap:wrap">';
 ["答应","有条件答应","拒绝"].forEach(function(c){h+='<button class="chip'+(S.concl===c?" sel":"")+'" '+(S.revealed?"disabled":"")+' onclick="pickConcl(\''+c+'\')">'+c+'</button>';});
 h+='</div><label class="fl">你会怎么回复对方？（写完才能看参考）</label>';
 h+='<textarea id="sceneReply" rows="3" '+(S.revealed?"disabled":"")+' placeholder="先写你自己的版本，不用完美" oninput="S.reply=this.value;sceneGate()">'+esc(S.reply)+'</textarea>';
 if(!S.revealed)h+='<div class="row"><button class="btn p" id="revealBtn" onclick="revealScene()">揭晓参考分析</button><span class="mut" id="gateTip"></span></div>';
 if(S.revealed){
   h+='<h3>🔍 风险分析</h3><p style="font-size:13.5px;line-height:1.75">'+esc(sc.risk)+'</p>';
   h+='<p style="margin-top:8px;font-size:13.5px">推荐结论：<span class="tag">'+esc(sc.recommend)+'</span> 你的结论：<span class="tag">'+esc(S.concl)+'</span>'+(S.concl===sc.recommend?" ✅ 一致":"（不一致也没关系，看下面的理由再判断）")+'</p>';
   h+='<h3>五问参考</h3>';
   FIVE_Q.forEach(function(f){h+='<p style="font-size:13.5px;line-height:1.7"><b>'+esc(f.q)+'</b> '+esc(sc.five[f.k])+'</p>';});
   h+='<h3>三种回复版本（点复制可用）</h3>';
   [["婉拒版",sc.replies.refuse],["有条件答应版",sc.replies.cond],["延期确认版",sc.replies.delay]].forEach(function(r){
     h+='<div class="reply"><b>'+r[0]+'：</b>'+esc(r[1])+' <button class="btn" onclick="copyText('+JSON.stringify(r[1]).replace(/"/g,"&quot;")+')">复制</button></div>';
   });
   h+='<div class="row"><button class="btn a" id="aiBtn" onclick="aiComment(\'scene\')">🤖 AI 点评我的回复</button><span class="mut">复用台账 AI 配置，失败不影响上面的参考</span></div><div id="aiOut" class="fb ok hidden" style="white-space:pre-wrap"></div>';
 }
 h+='<div class="row"><button class="btn" onclick="resetScene(dailyIdx(SCENES.length),true)">📌 回到今日题</button><button class="btn te" onclick="resetScene(randIdx(SCENES.length,S.sceneIdx),false)">🔀 换一题</button></div>';
 h+='</div>';
 $("tab-scene").innerHTML=h;sceneGate();
}
function sceneGate(){
 var b=$("revealBtn");if(!b)return;
 var missing=[];
 if(!S.step1)missing.push("选第一句话");
 if(Object.keys(S.five).length<5)missing.push("五问选完");
 if(!S.concl)missing.push("选结论");
 if(String(S.reply||"").trim().length<4)missing.push("写你的回复");
 b.disabled=missing.length>0;
 var tip=$("gateTip");if(tip)tip.textContent=missing.length?("还差："+missing.join("、")):"可以揭晓了";
}
function pickStep1(k){S.step1=k;renderScene();}
function pickFive(k,v){S.five[k]=v;renderScene();}
function pickConcl(c){S.concl=c;renderScene();}
function revealScene(){
 S.reply=($("sceneReply")||{}).value||S.reply;S.revealed=true;
 if(!S.recorded){S.recorded=true;var log=lsGet(K_SCENE,[]);if(!Array.isArray(log))log=[];
   log.push({date:todayStr(),id:SCENES[S.sceneIdx].id,concl:S.concl,delayed:S.step1==="delay"});lsSet(K_SCENE,log);}
 renderScene();
}

/* ---------- 逻辑链 ---------- */
function resetLogic(idx,daily){S.logicIdx=idx;S.logicDaily=!!daily;S.goal="";S.known="";S.unknown="";S.steps=["","",""];S.hints=0;S.logicShown=false;S.logicRated=false;renderLogic();}
function chainHtml(){
 var items=[];
 if(S.goal.trim())items.push("目标："+S.goal.trim());
 if(S.known.trim())items.push("已知："+S.known.trim());
 if(S.unknown.trim())items.push("未知："+S.unknown.trim());
 S.steps.forEach(function(s,i){if(s.trim())items.push("第"+(i+1)+"步："+s.trim());});
 if(!items.length)return '<b>🔗 你的推理链（吸顶常显，忘不了前文）</b><br><span class="mut">先填目标和已知，链条会一直显示在这里。</span>';
 return '<b>🔗 你的推理链</b><ol>'+items.map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+"</ol>";
}
function syncChain(){var c=$("chainBar");if(c)c.innerHTML=chainHtml();}
function renderLogic(){
 var log=lsGet(K_LOGIC,[]);if(!Array.isArray(log))log=[];
 var q=LOGIC[S.logicIdx];
 var h='<div class="stat"><div><b>'+streak(log)+'</b><span>连续训练天数</span></div><div><b>'+log.length+'</b><span>累计完成逻辑题</span></div><div><b>'+log.filter(function(x){return x&&x.rate==="做对";}).length+'</b><span>自评做对</span></div></div>';
 h+='<div class="chainbar" id="chainBar">'+chainHtml()+'</div>';
 h+='<div class="card"><h2>🔗 '+(S.logicDaily?"今日逻辑题":"随机逻辑题")+' · '+esc(q.type)+'：'+esc(q.title)+'</h2>';
 h+='<div class="scene" style="margin-top:10px">'+esc(q.q)+'</div>';
 h+='<label class="fl">目标（最后要回答什么）</label><input type="text" value="'+esc(S.goal)+'" oninput="S.goal=this.value;syncChain()" placeholder="一句话写清目标">';
 h+='<label class="fl">已知（题目给了什么）</label><textarea rows="2" oninput="S.known=this.value;syncChain()" placeholder="把条件逐条列出来">'+esc(S.known)+'</textarea>';
 h+='<label class="fl">未知（还缺什么/要算什么）</label><input type="text" value="'+esc(S.unknown)+'" oninput="S.unknown=this.value;syncChain()" placeholder="中间量或待判断项">';
 h+='<div class="step">逐步结论（一步只推一个结论）</div><div id="stepBox">';
 S.steps.forEach(function(s,i){
   h+='<div class="stepin"><span class="no">'+(i+1)+'</span><textarea rows="2" oninput="S.steps['+i+']=this.value;syncChain()" placeholder="第 '+(i+1)+' 步结论">'+esc(s)+'</textarea>'+(S.steps.length>1?'<button class="btn" onclick="delStep('+i+')">删</button>':"")+'</div>';
 });
 h+='</div><div class="row"><button class="btn" onclick="addStep()">＋ 加一步</button>';
 h+='<button class="btn a" onclick="showHint()" '+(S.hints>=q.hints.length?"disabled":"")+'>💡 卡住了，给下一步提示（'+S.hints+"/"+q.hints.length+'）</button></div>';
 for(var i=0;i<S.hints&&i<q.hints.length;i++)h+='<div class="fb no">提示 '+(i+1)+'：'+esc(q.hints[i])+'</div>';
 if(!S.logicShown)h+='<div class="row"><button class="btn p" onclick="submitLogic()">提交，看参考解题链</button></div>';
 if(S.logicShown){
   h+='<h3>📖 参考解题链</h3><div class="reply"><ol style="padding-left:20px">'+q.chain.map(function(c){return "<li>"+esc(c)+"</li>";}).join("")+'</ol><b>答案：</b>'+esc(q.answer)+'</div>';
   if(!S.logicRated){h+='<p class="mut">对照你的链条，断点在哪一步？给自己评一下：</p><div class="row">'
     +["做对","部分做对","没做对"].map(function(r){return '<button class="btn te" onclick="rateLogic(\''+r+'\')">'+r+'</button>';}).join("")+'</div>';}
   else h+='<p class="mut">已记录自评。记住断点位置，下次先把那一步写出来。</p>';
 }
 h+='<div class="row"><button class="btn" onclick="resetLogic(dailyIdx(LOGIC.length),true)">📌 回到今日题</button><button class="btn te" onclick="resetLogic(randIdx(LOGIC.length,S.logicIdx),false)">🔀 换一题</button></div></div>';
 $("tab-logic").innerHTML=h;
}
function addStep(){S.steps.push("");renderLogic();}
function delStep(i){S.steps.splice(i,1);if(!S.steps.length)S.steps=[""];renderLogic();}
function showHint(){S.hints++;renderLogic();}
function submitLogic(){
 if(!S.goal.trim()||S.steps.filter(function(s){return s.trim();}).length<2){toast("先填目标，并至少写 2 步结论");return;}
 S.logicShown=true;renderLogic();
}
function rateLogic(r){
 var log=lsGet(K_LOGIC,[]);if(!Array.isArray(log))log=[];
 log.push({date:todayStr(),id:LOGIC[S.logicIdx].id,rate:r,hints:S.hints});lsSet(K_LOGIC,log);
 S.logicRated=true;renderLogic();
}

/* ---------- 事件复盘 ---------- */
var REVIEW_CATS=["立即答应","延期确认后答应","有条件答应","拒绝"];
function renderReview(){
 var list=lsGet(K_REVIEW,[]);if(!Array.isArray(list))list=[];
 var counts={};REVIEW_CATS.forEach(function(c){counts[c]=0;});
 list.forEach(function(x){if(x&&counts[x.cat]!=null)counts[x.cat]++;});
 var h='<div class="stat">'+REVIEW_CATS.map(function(c){return "<div><b>"+counts[c]+"</b><span>"+esc(c)+"</span></div>";}).join("")+'</div>';
 h+='<div class="card"><h2>📝 记录一次真实事件</h2><p class="mut">事后回想最有价值：把当时没想到的，写下来变成下次的提前量。</p>';
 h+='<label class="fl">日期</label><input type="date" id="rvDate" value="'+todayStr()+'">';
 h+='<label class="fl">对方让你做什么？</label><textarea id="rvAsk" rows="2" placeholder="谁、什么事、期限"></textarea>';
 h+='<label class="fl">你当时怎么答的？</label><textarea id="rvSaid" rows="2" placeholder="原话或大意"></textarea>';
 h+='<label class="fl">事后发现的问题</label><textarea id="rvProb" rows="2" placeholder="对自己不利的地方、没想到的代价"></textarea>';
 h+='<label class="fl">重来一次会怎么说？</label><textarea id="rvRedo" rows="2" placeholder="用延期确认/有条件答应/婉拒的说法写一遍"></textarea>';
 h+='<label class="fl">结果分类</label><select id="rvCat">'+REVIEW_CATS.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("")+'</select>';
 h+='<div class="row"><button class="btn p" onclick="saveReview()">保存复盘</button></div></div>';
 h+='<div class="card"><h2>最近记录（'+list.length+'）</h2>';
 if(!list.length)h+='<p class="mut">还没有记录。下次有人让你做事、你事后回想时，来这里记一笔。</p>';
 list.slice().reverse().forEach(function(x){
   var idx=list.indexOf(x);
   h+='<div class="rev"><span class="tag">'+esc(x.cat||"")+'</span> <span class="mut">'+esc(x.date||"")+'</span>'
     +'<br><b>对方要求：</b>'+esc(x.ask||"")
     +(x.said?'<br><b>当时回答：</b>'+esc(x.said):"")
     +(x.prob?'<br><b>事后问题：</b>'+esc(x.prob):"")
     +(x.redo?'<br><b>重来会说：</b>'+esc(x.redo):"")
     +'<div class="row"><button class="btn" onclick="delReview('+idx+')">删除</button></div></div>';
 });
 h+='</div>';
 $("tab-review").innerHTML=h;
}
function saveReview(){
 var ask=($("rvAsk").value||"").trim();
 if(!ask){toast("先写对方让你做什么");return;}
 var list=lsGet(K_REVIEW,[]);if(!Array.isArray(list))list=[];
 list.push({date:$("rvDate").value||todayStr(),ask:ask,said:($("rvSaid").value||"").trim(),
   prob:($("rvProb").value||"").trim(),redo:($("rvRedo").value||"").trim(),cat:$("rvCat").value});
 lsSet(K_REVIEW,list);toast("已保存");renderReview();
}
function delReview(i){
 if(!window.confirm("确定删除这条复盘记录吗？"))return;
 var list=lsGet(K_REVIEW,[]);if(!Array.isArray(list))return;
 list.splice(i,1);lsSet(K_REVIEW,list);renderReview();
}

/* ---------- 话术库 ---------- */
function renderPhrase(){
 var h='<div class="card"><h2>💬 话术库</h2><p class="mut">临场想不起来时直接照着说。先说延期确认，争取到的几分钟就是判断时间。</p>';
 PHRASES.forEach(function(g){
   h+='<h3>'+esc(g.cat)+'</h3>';
   g.items.forEach(function(t){h+='<div class="phrase"><span>'+esc(t)+'</span><button class="btn" onclick="copyText('+JSON.stringify(t).replace(/"/g,"&quot;")+')">复制</button></div>';});
 });
 h+='</div>';
 $("tab-phrase").innerHTML=h;
}

/* ---------- 表达训练 ---------- */
function resetExpress(idx,daily){S.expIdx=idx;S.expDaily=!!daily;S.expInput="";S.expShown=false;renderExpress();}
function renderExpress(){
 var log=lsGet(K_EXPRESS,[]);if(!Array.isArray(log))log=[];
 var e=EXPRESS[S.expIdx],o=OUTLINE[S.outIdx];
 var h='<div class="stat"><div><b>'+log.length+'</b><span>提纲练习完成次数</span></div><div><b>'+EXPRESS.length+'</b><span>提炼重点题</span></div><div><b>'+OUTLINE.length+'</b><span>提纲场景</span></div></div>';
 h+='<div class="card"><h2>🗣️ 提炼重点：先说结论，一句话说清</h2><p class="mut">方法：结论 → 理由 → 下一步/请求。第一句就是重点，后面都是补充。</p>';
 h+='<h3>'+(S.expDaily?"今日题":"随机题")+'：'+esc(e.title)+'</h3><div class="scene">「'+esc(e.rambling)+'」</div>';
 h+='<label class="fl">你的一句话重点（写完才能看参考）</label><textarea id="expInput" rows="2" '+(S.expShown?"disabled":"")+' placeholder="一句话：什么事 + 要什么结果" oninput="S.expInput=this.value">'+esc(S.expInput)+'</textarea>';
 if(!S.expShown)h+='<div class="row"><button class="btn p" onclick="revealExpress()">看参考提炼</button></div>';
 if(S.expShown){
   h+='<h3>参考一句话重点</h3><div class="reply">'+esc(e.key)+'</div>';
   h+='<h3>改写三句版（结论→理由→下一步）</h3><div class="reply">'+esc(e.three)+' <button class="btn" onclick="copyText('+JSON.stringify(e.three).replace(/"/g,"&quot;")+')">复制</button></div>';
   h+='<h3>自检清单</h3>'+["第一句是结论吗？","有没有重复说同一件事？","有没有数字和期限？","对方听完知道要做什么吗？"].map(function(c){
     return '<label style="display:block;font-size:13.5px;line-height:2"><input type="checkbox"> '+esc(c)+'</label>';}).join("");
   h+='<div class="row"><button class="btn a" id="aiBtn2" onclick="aiComment(\'express\')">🤖 AI 点评我的一句话</button></div><div id="aiOut2" class="fb ok hidden" style="white-space:pre-wrap"></div>';
 }
 h+='<div class="row"><button class="btn" onclick="resetExpress(dailyIdx(EXPRESS.length),true)">📌 回到今日题</button><button class="btn te" onclick="resetExpress(randIdx(EXPRESS.length,S.expIdx),false)">🔀 换一题</button></div></div>';

 h+='<div class="card"><h2>🧾 开口前提纲：四格填完再开口</h2><p class="mut">选场景，按「结论 / 原因 / 影响 / 我需要什么」填，生成可照着说的三句稿。</p>';
 h+='<label class="fl">场景</label><select onchange="S.outIdx=Number(this.value);S.outScript=\'\';renderExpress()">'
   +OUTLINE.map(function(x,i){return '<option value="'+i+'"'+(i===S.outIdx?" selected":"")+'>'+esc(x.title)+'</option>';}).join("")+'</select>';
 h+='<div class="scene" style="margin-top:10px">'+esc(o.scene)+'</div>';
 [["c","结论（第一句先说这个）","例：我申请明天请假一天"],["r","原因（为什么）","例：陪母亲去医院复查"],["i","影响（不做/做了会怎样）","例：班次已调换，不影响生产"],["n","我需要什么（请求/下一步）","例：请您批准，我今晚交接清单"]].forEach(function(f){
   h+='<label class="fl">'+esc(f[1])+'</label><input type="text" value="'+esc(S.out[f[0]])+'" placeholder="'+esc(f[2])+'" oninput="S.out.'+f[0]+'=this.value">';
 });
 h+='<div class="row"><button class="btn p" onclick="genOutline()">生成三句稿</button></div>';
 if(S.outScript)h+='<div class="reply" style="margin-top:10px">'+esc(S.outScript)+' <button class="btn" onclick="copyText(S.outScript)">复制</button></div>';
 h+='</div>';

 h+='<div class="card"><h2>🧩 表达模板骨架</h2><p class="mut">把空填上就是一段有逻辑的话：结论是…，原因是…，需要你…。</p>';
 TEMPLATES.forEach(function(g){
   h+='<h3>'+esc(g.cat)+'</h3>';
   g.items.forEach(function(t){h+='<div class="phrase"><span>'+esc(t)+'</span><button class="btn" onclick="copyText('+JSON.stringify(t).replace(/"/g,"&quot;")+')">复制</button></div>';});
 });
 h+='</div>';
 $("tab-express").innerHTML=h;
}
function revealExpress(){
 S.expInput=($("expInput")||{}).value||S.expInput;
 if(String(S.expInput).trim().length<4){toast("先写你的一句话重点");return;}
 S.expShown=true;renderExpress();
}
function sentence(s){s=String(s||"").trim().replace(/[。；;]+$/,"");return s?s+"。":"";}
function genOutline(){
 var o=S.out;
 if(!o.c.trim()||!o.r.trim()||!o.n.trim()){toast("结论、原因、我需要什么至少填三格");return;}
 S.outScript=sentence("结论是"+o.c.trim().replace(/^结论是/,""))+sentence("原因是"+o.r.trim().replace(/^原因是/,""))
   +(o.i.trim()?sentence("影响是"+o.i.trim().replace(/^影响是/,"")):"")+sentence(o.n.trim());
 var log=lsGet(K_EXPRESS,[]);if(!Array.isArray(log))log=[];
 log.push({date:todayStr(),id:OUTLINE[S.outIdx].id});lsSet(K_EXPRESS,log);
 renderExpress();
}

/* ---------- AI 点评（复用 ai_router，失败不影响本地参考） ---------- */
function aiComment(kind){
 var btn=$(kind==="scene"?"aiBtn":"aiBtn2"),out=$(kind==="scene"?"aiOut":"aiOut2");
 if(!out)return;
 var prompt;
 if(kind==="scene"){var sc=SCENES[S.sceneIdx];
   prompt="你是沟通教练。场景："+sc.scene+"\n学员的结论："+S.concl+"\n学员的回复：「"+S.reply+"」\n请用简体中文点评，控制在200字内：1)是否先争取时间再判断 2)结论是否明确 3)是否伤人/留台阶 4)给一版改进说法。不要客套。";
 }else{var e=EXPRESS[S.expIdx];
   prompt="你是表达教练。原话：「"+e.rambling+"」\n学员提炼的一句话重点：「"+S.expInput+"」\n请用简体中文点评，控制在150字内：1)重点抓准没有 2)是否一句话说清、有无数字期限 3)给一版更利落的一句话。不要客套。";
 }
 out.classList.remove("hidden");out.textContent="🤖 AI 点评中…";
 if(btn)btn.disabled=true;
 if(!window.AIRouter||typeof AIRouter.call!=="function"){
   out.textContent="AI 未加载（ai_router.js 没找到），本地参考答案不受影响。";if(btn)btn.disabled=false;return;
 }
 var got="";
 AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent="🤖 AI 点评中…已收 "+t.length+" 字\n"+t;}})
 .then(function(ans){out.textContent=String(ans||got||"AI 没有返回内容，请稍后再试。");})
 .catch(function(err){
   out.textContent="AI 点评失败："+(err&&err.message?err.message:String(err))+"。本地参考答案不受影响，可检查台账「🔑 AI配置」后重试。";
 })
 .finally(function(){if(btn)btn.disabled=false;});
}

/* ---------- 初始化 ---------- */
function switchTab(tab){
 S.tab=tab;
 ["scene","logic","review","express","phrase"].forEach(function(t){
   var el=$("tab-"+t);if(el)el.classList.toggle("hidden",t!==tab);
 });
 var tabs=document.querySelectorAll("#tabs .tab");
 tabs.forEach(function(b){b.classList.toggle("on",b.getAttribute("data-tab")===tab);});
 if(tab==="scene")renderScene();
 if(tab==="logic")renderLogic();
 if(tab==="review")renderReview();
 if(tab==="express")renderExpress();
 if(tab==="phrase")renderPhrase();
}
function initThink(){
 var v=$("verTxt");if(v)v.textContent=window.APP_VERSION?("V"+window.APP_VERSION):"";
 S.sceneIdx=dailyIdx(SCENES.length);
 S.logicIdx=dailyIdx(LOGIC.length);
 S.expIdx=dailyIdx(EXPRESS.length);
 var tabs=document.querySelectorAll("#tabs .tab");
 tabs.forEach(function(b){b.addEventListener("click",function(){switchTab(b.getAttribute("data-tab"));});});
 switchTab("scene");
 if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
   navigator.serviceWorker.register("./sw.js").catch(function(){});
 }
}
if(typeof document!=="undefined"){
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initThink);
 else initThink();
}
if(typeof module!=="undefined"&&module.exports){
 module.exports={SCENES:SCENES,LOGIC:LOGIC,PHRASES:PHRASES,EXPRESS:EXPRESS,OUTLINE:OUTLINE,TEMPLATES:TEMPLATES};
}
