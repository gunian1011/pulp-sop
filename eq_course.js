/* eq_course.js - 💬 沟通情商课（改编自《人生沟通必修课》相关章节，内容为改写摘要+车间案例，数据存本地） */
var EQ_CH=[
{id:"eq3",t:"第3章 情绪调节",lessons:[
["先降温再开口","情绪上头时大脑只剩反击，先停6秒、深呼吸、离开现场一分钟，再决定说什么。情绪是信号不是命令：愤怒提示边界被碰，焦虑提示风险未明。","夜班被临时加活，先去倒杯水再回话，避免当场吵翻。",{q:"被当众指责时第一步？",opts:["立刻反驳","停6秒降温再回应","摔门走人"],ans:1,why:"先降温，理性回来再说话。"}],
["给情绪命名","说出「我现在很烦/很委屈」能降低情绪强度。命名后问：我真正需要的是什么？","对班长说「连上两夜我有点撑不住」，比发火有效。",{q:"命名情绪的作用？",opts:["显得软弱","降低强度、看清需要","没用"],ans:1,why:"命名即降温。"}]]},
{id:"eq4",t:"第4章 倾听",lessons:[
["听完再说","不打断、不急着给建议，先复述对方要点确认听懂。多数人要的是被理解，不是被教育。","下属抱怨排班，先复述「你觉得夜班太密」，再谈方案。",{q:"倾听第一步？",opts:["给建议","复述确认","讲自己的经历"],ans:1,why:"先确认听懂。"}],
["听弦外之音","话背后的情绪和需求才是重点：抱怨累=要休息，抱怨不公=要公平。","同事说「随便吧」多半是不满，别真随便。",{q:"「随便吧」通常意味着？",opts:["真无所谓","不满但不想争","同意"],ans:1,why:"听情绪不只听字面。"}]]},
{id:"eq5",t:"第5章 非暴力沟通",lessons:[
["观察-感受-需要-请求","只说事实不贴标签，说感受不指责，说需要不命令，请求具体可执行。","「抄表栏空着（观察），我担心判断不了浆浓（感受），我需要整点数据（需要），请整点抄（请求）。」",{q:"哪句是观察？",opts:["你太粗心","抄表栏空着","你态度差"],ans:1,why:"观察=可核实的事实。"}],
["请求不是命令","请求允许对方说不，并准备替代方案；命令只会激起对抗。","「今晚能代班吗？不行我找小王」比「你必须代」好。",{q:"请求与命令区别？",opts:["语气软硬","允许拒绝","字数多少"],ans:1,why:"能拒绝的才是请求。"}]]},
{id:"eq9",t:"第9章 职场沟通",lessons:[
["向上汇报结论先行","领导时间贵：先结论、再理由、最后需要的支持。坏消息早报并带方案。","「建议降速5%，水分连超三班，需要您批准调排产。」",{q:"汇报顺序？",opts:["过程-结论","结论-理由-支持","情绪-结论"],ans:1,why:"结论先行。"}],
["横向协作留痕","跨班组事项口头+文字双确认，责任边界写清，避免扯皮。","交接异常写进交班本并当面说一遍。",{q:"跨班组事项怎么做？",opts:["口头就行","口头+文字确认","不用说"],ans:1,why:"留痕防扯皮。"}]]},
{id:"eq10",t:"第10章 谈判",lessons:[
["谈利益不谈立场","立场对立时问背后利益，常能找到双赢交换。","争代班：一方要休息一方要公平，交换班次双赢。",{q:"谈判先谈什么？",opts:["立场","利益","面子"],ans:1,why:"利益可交换。"}],
["备好退路","谈前想好谈不成的备选，退路越好越不被拿捏。","谈不拢走调度流程，心里有底不慌。",{q:"退路的作用？",opts:["吓唬对方","增加底气","没用"],ans:1,why:"有退路才敢说不。"}]]},
{id:"eq11",t:"第11章 拒绝的艺术",lessons:[
["拒绝公式","明确的「不」+一句真实原因+替代方案，不辩护、不撒谎。","「接不了，连上两夜了，小王可以我帮你问。」",{q:"拒绝三要素？",opts:["不+原因+替代","道歉+答应","沉默+拖延"],ans:0,why:"不、原因、替代。"}],
["拒绝后不内疚","拒绝的是事不是人，对方情绪是他的课题。","拒绝后对方不高兴，不必追着解释。",{q:"拒绝后对方不高兴？",opts:["赶紧改口","那是他的课题","绝交"],ans:1,why:"课题分离。"}]]},
{id:"eq12",t:"第12章 高压对话",lessons:[
["先恢复安全感","对方沉默或激动说明对话不安全，先道歉/澄清意图再谈内容。","「我不是来追责的，是想弄清水分为什么超。」",{q:"对方激动时先？",opts:["加大音量","恢复安全感","结束谈话"],ans:1,why:"安全先于内容。"}],
["事实与故事分开","我看到的事实 vs 我脑补的故事，分开说才不吵。","事实：抄表空着；故事：他故意偷懒。只谈事实。",{q:"哪句是故事？",opts:["抄表空着","他故意偷懒","两点没数据"],ans:1,why:"动机猜测是故事。"}]]},
{id:"eq18",t:"第18章 边界与自我",lessons:[
["边界是责任范围","我的事我负责，别人的事不背。边界不清，累死自己还不讨好。","同事的排班责任不该你长期兜底。",{q:"边界是什么？",opts:["自私","责任范围","冷漠"],ans:1,why:"边界=责任范围。"}],
["守边界要一致","边界时紧时松等于没有。温和而坚定，每次一致执行。","说好每月最多代2夜，第三次也拒绝。",{q:"守边界关键？",opts:["偶尔破例","一致执行","看心情"],ans:1,why:"一致才有效。"}]]}];
var EQ_PICK={};
function renderEq(){
  var el=document.getElementById("tab-eq");if(!el)return;
  var done=EQ_CH.filter(function(c){return progDone(K_GROW,c.id);}).length;
  var h='<div class="card"><h2>💬 沟通情商课（8章）</h2><p class="mut">改编自《人生沟通必修课》相关章节（改写摘要+车间案例，数据存本地离线可用）。已学 '+done+'/8 章，学完进复习队列。</p>'
    +'<div class="five"><b>🤖 沟通教练</b><div class="mut">输入场面或你想说的话，AI按倾听/非暴力沟通/边界框架改话术。</div>'
    +'<textarea id="eqCoachIn" rows="2" placeholder="例：班长又让我连代三夜，我想拒绝又怕得罪他"></textarea>'
    +'<div class="row"><button class="btn a" onclick="eqCoach()">生成话术</button></div><div id="eqCoachOut" class="fb ok hidden"></div></div>';
  EQ_CH.forEach(function(c){
    h+='<details class="five"><summary style="cursor:pointer"><b>'+(progDone(K_GROW,c.id)?"✅ ":"⬜ ")+esc(c.t)+'</b></summary>';
    c.lessons.forEach(function(L,li){
      var pick=EQ_PICK[c.id+li];
      h+='<div style="margin-top:10px"><b>'+esc(L[0])+'</b><div class="mut" style="margin-top:4px">'+esc(L[1])+'</div>'
        +'<div class="reply" style="margin-top:6px">💡 '+esc(L[2])+'</div>'
        +'<div style="margin-top:8px"><b>练习：'+esc(L[3].q)+'</b>'
        +L[3].opts.map(function(o,j){var cls="opt"+(pick===j?" sel":"")+(pick!=null?(j===L[3].ans?" good":(pick===j?" bad":"")):"");
          return '<button class="'+cls+'" onclick="EQ_PICK[\''+c.id+li+'\']='+j+';renderEq()">'+esc(o)+'</button>';}).join("")
        +(pick!=null?'<div class="fb '+(pick===L[3].ans?"ok":"no")+'">'+esc(L[3].why)+'</div>':"")
        +'</div></div>';
    });
    h+='<div class="row"><button class="btn te" onclick="progMark(K_GROW,\''+c.id+'\');schedReview(\'grow\',\''+c.id+'\');toast(\'✅ 已学完，进复习队列\');renderEq()">本章学完了，进复习 ✓</button></div></details>';
  });
  h+='<div class="card"><h3>🌿 生活情商场景练</h3>'
    +[['朋友借钱不还','先共情再谈钱：「知道你最近紧，但这笔我下月要用，咱们定个还款日？」把催债变成共同计划。'],
      ['家人催婚/催生','不硬顶：先接情绪「你们是担心我」，再给边界「这事我自己节奏，有消息第一时间说」。'],
      ['聚餐被劝酒','给台阶+替代：「我开车，以茶代酒陪你们喝尽兴。」拒绝事不拒绝人。'],
      ['邻里噪音','先善意提醒给面子：「最近装修辛苦，晚上十点后能小点声吗，孩子要睡。」'],
      ['伴侣冷战','先破冰不翻旧账：「我不想冷着，刚才我语气重了，咱们把事说清。」'],
      ['被当众开玩笑下不来台','笑着接+轻轻划线：「这个梗过啦，换个话题。」不翻脸也不硬忍。']]
      .map(function(x){return '<details class="five"><summary style="cursor:pointer"><b>'+esc(x[0])+'</b></summary><div class="reply" style="margin-top:6px">'+esc(x[1])+'</div></details>';}).join("")
    +'</div>';
  h+='<p class="mut">改编自《人生沟通必修课》（zhaochenyang.github.io/eq），仅署名，内容为改写摘要。</p></div>';
  el.innerHTML=h;
}
function eqCoach(){
  var inp=document.getElementById("eqCoachIn"),out=document.getElementById("eqCoachOut");
  var q=(inp&&inp.value||"").trim();if(!q){toast("先输入场面");return;}
  out.classList.remove("hidden");out.textContent="🤖 生成中…";
  var prompt="你是沟通教练，框架：倾听复述、非暴力沟通（观察-感受-需要-请求）、边界与课题分离、高压对话先恢复安全感。用户场面："+q+"\n请给：1)一句可直接说的话术 2)为什么这样说 3)对方追问时怎么接。简体中文，200字内。";
  if(!window.AIRouter){out.textContent="AI未加载";return;}
  var got="";AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent=t;}})
    .then(function(a){out.textContent=String(a||got);}).catch(function(e){out.textContent="失败："+(e.message||e);});
}
