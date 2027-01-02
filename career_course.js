/* career_course.js - 💼 职场进阶课（经作者授权原文存 courses/career/） */
var CAREER_CH=["导论","第1章 选方向","第2章 简历","第3章 面试","第4章 谈Offer","第5章 新人入职","第6章 汇报","第7章 时间管理","第8章 项目推进","第9章 技能成长","第10章 晋升","第11章 与老板相处","第12章 同事关系","第13章 职场冲突","第14章 职场边界","第15章 人脉","第16章 跳槽转型","第17章 裁员应对","第18章 副业","第19章 工作生活平衡","第20章 长线经营"];
function renderCareer(){
  var el=document.getElementById("tab-career");if(!el)return;
  var done=CAREER_CH.filter(function(_,i){return progDone(K_GROW,"career"+i);}).length;
  var h='<div class="card"><h2>💼 职场进阶课（20章）</h2><p class="mut">求职面试·做事产出·关系权益·长线经营。经作者授权原文全量引入，存仓库 courses/career/，离线可用。已学 '+done+'/21。</p>'
    +'<div class="row"><a class="btn a" href="courses/career/index.html">📖 打开完整原文课程（20章）</a></div>';
  CAREER_CH.forEach(function(t,i){
    h+='<div class="five"><b>'+(progDone(K_GROW,"career"+i)?"✅ ":"⬜ ")+esc(t)+'</b>'
      +'<div class="row"><button class="btn te" onclick="progMark(K_GROW,\'career'+i+'\');schedReview(\'grow\',\'career'+i+'\');toast(\'✅ 已学完，进复习\');renderCareer()">学完了，进复习 ✓</button></div></div>';
  });
  h+='<p class="mut">职场进阶课经作者授权引入（zhaochenyang.github.io/work），原文存本地。</p></div>';
  el.innerHTML=h;
}
