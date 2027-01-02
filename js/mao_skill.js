/* mao_skill.js - 🔥 毛选.skill 完整页面（复刻 leezythu/maoxuan-skill README，MIT，数据存本地） */
function renderMaoSkill(){
  var el=document.getElementById("tab-mao");if(!el)return;
  var models=[
  ["矛盾分析法","找到主要矛盾，就找到了破局之道","《矛盾论》"],
  ["实践认识循环","没有调查就没有发言权。认识从实践来，回到实践去","《实践论》"],
  ["持久战略","力量不利时，以时间换空间，在持久中改变力量对比","《论持久战》"],
  ["农村包围城市","不攻最强点，先在边缘建根据地，再逐步包围中心","《星星之火，可以燎原》"],
  ["统一战线","把朋友搞得多多的，把敌人搞得少少的","《中国社会各阶级的分析》"],
  ["群众路线","从群众中来，到群众中去","《关于领导方法的若干问题》"],
  ["纸老虎论","战略上藐视敌人，战术上重视敌人","与斯特朗的谈话"]];
  var heur=["没有调查就没有发言权","抓主要矛盾——十个问题里找那一个","星星之火，可以燎原","一分为二看问题","不打无准备之仗","自力更生为主，争取外援为辅","集中优势兵力，各个歼灭","战略藐视，战术重视","团结—批评—团结","从群众中来，到群众中去"];
  var scenes=[["创业公司 vs 大厂","农村包围城市 + 持久战略 + 纸老虎论"],["资源有限时如何聚焦","矛盾分析法（找主要矛盾）"],["团队内部冲突","统一战线 + 正确处理人民内部矛盾"],["产品方向迷茫","实践认识循环（别猜，去调查）"],["面对强大对手","纸老虎论 + 农村包围城市"],["组织管理/带团队","群众路线 + 批评与自我批评"],["职业规划/转型","持久战略（三阶段） + 根据地思维"],["谈判/合作","统一战线 + 矛盾分析"]];
  function dlg(q,a){
    return '<div style="background:#0f172a;color:#e2e8f0;border-radius:12px;padding:14px;margin:10px 0;font-size:13.5px;line-height:1.8">'
      +'<div><span style="color:#38bdf8">用户 ❯</span> '+esc(q)+'</div>'
      +'<div style="margin-top:10px"><span style="color:#f87171">毛选回答 ❯</span> '+esc(a)+'</div></div>';
  }
  var h='<div class="card" style="text-align:center">'
    +'<h1 style="font-size:30px;margin:8px 0">🔥 毛选.skill</h1>'
    +'<blockquote style="color:#64748b;font-style:italic;margin:10px 0">「谁是我们的敌人？谁是我们的朋友？这个问题是革命的首要问题。」</blockquote>'
    +'<p><b>让毛选的思维框架帮你分析问题、制定策略、看透本质。</b></p>'
    +'<p class="mut">基于《毛选》五卷核心著作——《矛盾论》《实践论》《论持久战》《星星之火，可以燎原》《中国社会各阶级的分析》等。<br>不是复读语录，是用毛选认识世界和改造世界的方法论帮你分析你的问题。<br><b>7个核心心智模型 · 10条决策启发式 · 完整表达DNA</b></p></div>';
  h+='<div class="card"><h2>效果示例</h2>'
    +dlg("我们是个小创业公司，产品做得不错但没资源推广。大厂出了类似产品，用户都在往那边跑。怎么办？",
      "同志，你这个问题我太熟悉了。1927年我们几百人上井冈山，国民党几十万人围着打，情况比你难一百倍。先分析矛盾：你的主要矛盾不是「大厂做了类似产品」，而是你还没有找到一个大厂不愿意认真做、但用户又真正需要的根据地。大厂什么都要做、什么都做不深；你只管一个方向，这就是你的根据地。不要在它的主战场打阵地战，农村包围城市：先把一个小场景做到它十倍好，一个根据地站稳了，再扩展下一个。星星之火，可以燎原——前提是这把火烧得够旺，别急着铺开。")
    +dlg("团队里两个技术leader互相看不顺眼，各带一帮人，项目推不动。我是他们的上级，怎么处理？",
      "这个问题本质上是统一战线的问题。他们之间的矛盾不是主要矛盾，公司的主要矛盾是产品要活下去、赢市场；他们之间是人民内部矛盾，不是敌我矛盾。处理人民内部矛盾靠「团结——批评——团结」：先明确共同目标，再认真批评与自我批评（不是和稀泥），最后回到团结。你要做的不是当裁判，是当统一战线的组织者。把朋友搞得多多的，把敌人搞得少少的——你的敌人是市场上的竞争对手，不是自己团队的人。")
    +dlg("我想转行做AI，但AI行业人才太多了，我一个传统后端开发完全没有优势，很焦虑。",
      "同志，你只看到了敌人的强大，没有看到它的纸老虎本质。一分为二看：人多说明大部分人在做同样的事，真正深入理解业务场景的人反而很少。传统后端不是劣势，是你的根据地——你懂行业系统、数据怎么流、线上问题怎么排查。没有调查就没有发言权：先调查你行业AI落地的瓶颈，百分之八十不在模型，在工程、在数据、在业务理解。不要在算法上打阵地战，用行业经验做根据地，AI能力作增量武器——用自己的长处打别人的短处。")
    +'<p class="mut">这不是角色扮演：用「矛盾分析法」拆创业困境、「统一战线」处理团队冲突、「纸老虎论」应对职业焦虑。<b>是用他的认知框架帮你看问题，不是在复读语录。</b></p></div>';
  h+='<div class="card"><h2>🛠️ 用毛选的方式分析你的问题</h2>'
    +'<div class="row">'+["我们面临三个方向，资源只够做一个，怎么选？","团队士气很低，怎么调动积极性？","竞争对手比我们大十倍，怎么打？","我想创业但所有人都说这个方向不行"].map(function(q){
      return '<button class="btn" onclick="document.getElementById(\'maoSkillIn\').value=\''+q+'\'">'+esc(q)+'</button>';}).join("")+'</div>'
    +'<textarea id="maoSkillIn" rows="3" placeholder="输入你的问题，点上方示例可填入"></textarea>'
    +'<div class="row"><button class="btn a" onclick="maoSkillAsk()">🔥 分析</button></div>'
    +'<div id="maoSkillOut" class="fb ok hidden" style="white-space:pre-wrap"></div></div>';
  h+='<div class="card"><h2>蒸馏了什么</h2><p class="mut">毛选的核心不是具体结论，是<b>认识世界和改造世界的方法论</b>。</p>'
    +'<table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr><th style="text-align:left;padding:6px;border-bottom:1px solid #e2e8f0">心智模型</th><th style="text-align:left;padding:6px;border-bottom:1px solid #e2e8f0">一句话</th><th style="text-align:left;padding:6px;border-bottom:1px solid #e2e8f0">来源</th></tr>'
    +models.map(function(m){return '<tr><td style="padding:6px;border-bottom:1px solid #f1f5f9"><b>'+esc(m[0])+'</b></td><td style="padding:6px;border-bottom:1px solid #f1f5f9">'+esc(m[1])+'</td><td style="padding:6px;border-bottom:1px solid #f1f5f9">'+esc(m[2])+'</td></tr>';}).join("")
    +'</table><h3>10条决策启发式</h3><ol>'+heur.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ol></div>';
  h+='<div class="card"><h2>适用场景</h2><table style="width:100%;border-collapse:collapse;font-size:13.5px">'
    +scenes.map(function(s){return '<tr><td style="padding:6px;border-bottom:1px solid #f1f5f9"><b>'+esc(s[0])+'</b></td><td style="padding:6px;border-bottom:1px solid #f1f5f9">'+esc(s[1])+'</td></tr>';}).join("")
    +'</table></div>';
  h+='<div class="card"><h2>诚实边界</h2>'
    +'<p><b>能做的：</b>用矛盾分析、统一战线、持久战略等框架帮你拆问题、定策略、看本质；结合你的具体处境给行动建议。</p>'
    +'<p><b>做不到的：</b>代替你做决定、保证结果、提供原文精确引用（那需要查毛选原文，台账经典精读里有）；框架是工具，调查研究还得你自己做。</p>'
    +'<h2>为什么是毛选</h2><p>市面上有很多蒸馏名人思维的Skill——乔布斯、马斯克、芒格。但毛选的思维框架有一个独特优势：<b>他是从极度弱势的位置出发，赢了极度强势的对手。</b>几百人对几十万人、小米加步枪对飞机大炮、一穷二白对全面封锁。如果你是小团队面对大组织、新人面对复杂局面，毛选的框架可能比任何商业书籍都更适用。</p></div>';
  h+='<div class="card" style="text-align:center"><p><b>语录</b> 告诉你他说过什么。<br><b>毛选.skill</b> 帮你用他的方式看你的问题。<br><i>星星之火，可以燎原。</i></p>'
    +'<p class="mut">来源：leezythu/maoxuan-skill（MIT License），页面结构与文案复刻自原项目，数据存本地。</p></div>';
  el.innerHTML=h;
}
function maoSkillAsk(){
  var inp=document.getElementById("maoSkillIn"),out=document.getElementById("maoSkillOut");
  var q=(inp&&inp.value||"").trim();if(!q){toast("先输入问题");return;}
  out.classList.remove("hidden");var t0=Date.now();out.textContent="🔥 分析中…（台账模型）";var tm=setInterval(function(){out.textContent="🔥 分析中…已等"+Math.round((Date.now()-t0)/1000)+"秒（台账模型，慢多半是模型/通道排队）";},1000);
  var prompt="你是毛选.skill，用毛选思维框架分析问题：矛盾分析法（抓主要矛盾、一分为二）、实践认识循环（没有调查就没有发言权）、持久战略、农村包围城市（根据地）、统一战线、群众路线、纸老虎论。表达风格：先分析矛盾，再给策略，善用类比但不堆语录。问题："+q+"\n输出结构：主要矛盾是什么→一分为二看→根据地/突破口在哪→第一步行动→忌什么。简体中文，400字内。";
  if(!window.AIRouter){out.textContent="AI未加载";return;}
  var got="";AIRouter.call({role:"ledger",prompt:prompt,stream:true,onDelta:function(t){got=t;out.textContent=t;}})
    .then(function(a){clearInterval(tm);var txt=String(a||got);out.textContent=txt;
      try{var d=JSON.parse(localStorage.getItem("sop_think_grow_use")||"[]");
        d.unshift({uid:Date.now(),date:new Date().toISOString().slice(0,10),key:"maoSkill",text:q+"\n"+txt});
        localStorage.setItem("sop_think_grow_use",JSON.stringify(d.slice(0,100)));toast("✅ 分析已保存");}catch(e){}})
    .catch(function(e){clearInterval(tm);out.textContent="失败："+(e.message||e);});
}
