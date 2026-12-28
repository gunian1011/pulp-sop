const VERSION_LOGS=[
  {v:"V16.15",d:"2026-12-28",items:[
    "新增经典精读独立阅读器(reader.html)：支持《资治通鉴》《道德经》《毛泽东选集》按章懒加载与离线缓存、断点续读、书签、选段/整章 AI 三模式精讲（通俗生活例 / 造纸实战映射 / 能力提升行动）",
    "记忆本拆分为「🏭 造纸记忆」与「📖 阅读记忆」两个独立模块，互不混淆，阅读进度/书签/阅读记忆同步接入云备份",
    "跨天/跨次「制浆 + 纸机」智能合并：今天只传制浆、明天传纸机（或相反）自动识别并互补合并，占位符「—」可被真实数据补全，不再当重复记录跳过；「实际生产」页新增手动「🔗 合并制浆+纸机」",
    "修复「AI 识别工艺与生产要素（逐项入栏）」撑爆模板与长单元格留白：短参数四列并排，长分析转为独立卡片，对齐 A4 纸宽与手机端"
  ]},
  {v:"V16.14",d:"2026-12-28",items:[
    "分析卡删除按钮只显示「🗑 删除」，去掉“本卡”字样，仍只删本条分析卡、不动生产台账班次",
    "AI 识图弹窗底部日志输出栏加高：固定 210px 且不再被弹窗压缩，多行识别进度滚动查看更清楚",
    "侧栏清理：去掉「+ 手动新建工艺单」按钮与「全部 / 含生产 / 重点 / 纯抄纸 / 纯制浆」筛选行，搜索框直接上移，列表更长",
    "侧栏底部「导出全库 / 导入 / 清空库」移入顶栏「📥 导入」弹窗的「全库管理」行，导入导出集中在一个入口"
  ]},
  {v:"V16.13",d:"2026-12-28",items:[
    "面/衬层按网数归位：三网纸的「面」与「衬」是同一层，识别时只出一行并统一写到「衬」；四网纸面、衬各自有配比/绝干/流量数据时才分开保留两行（识别提示词与入库前规范化双层把关）",
    "工艺单归属更稳：名称相近或简写时按列表最靠前（最新在前）的那张匹配，分数接近(3分内)不再随便跳到别的单子；品类不同直接排除，如白芯不会挂到牛底、液包不会挂到烟包",
    "分析卡删除按钮收敛：同一张卡片只保留系统自带的一个，插件重复注入的删除按钮自动移除，按钮改名为「🗑 删除本卡」并注明只删分析卡、不动生产台账班次"
  ]},
  {v:"V16.12",d:"2026-12-28",items:[
    "手机端表格内容能一行的不再折行：单元格取消自动换行，表格按内容撑宽，超出屏幕左右滑动查看",
    "跨列的长文本（压榨线压、烘缸温压、原料与切换等）仍保留折行，避免个别超长格把整表拉到过宽",
    "打印样式保持独立：打印时表格按纸宽均分、字号收窄并允许折行，所有列都收在一张纸的宽度内"
  ]},
  {v:"V16.11",d:"2026-12-28",items:[
    "手机端表格不再压缩均分：单元格内边距与字号恢复正常、宽度按内容自适应，宽表超出屏幕时左右滑动查看",
    "表头不再逐字拆行，宽表每列保证最小可读宽度；打印样式独立成块，不受手机端调整影响，打印仍按纸宽完整输出"
  ]},
  {v:"V16.10",d:"2026-12-28",items:[
    "修复打印显示不全：打印时页面宽度由固定 210mm 改为自动收进可打印区域（A4 页边距 10mm 内），右侧不再被裁掉",
    "打印时宽表按纸宽均分列宽、字号与内边距同步收窄并允许折行，12 列各层表与 6 列制浆表的所有列都能完整打出",
    "手机端表格压缩样式限定为仅屏幕生效（screen），不再串到打印排版；打印时表格行不跨页断开"
  ]},
  {v:"V16.9",d:"2026-12-28",items:[
    "生产记录识图取消张数上限：上传多少张就一次性全部提交模型识别，不再按每批 6 张分组，也不排队",
    "仅在接口明确拒绝（如超出单次图片上限）时，才自动对半拆分重试并在日志注明，属失败兜底而非主动限制"
  ]},
  {v:"V16.8",d:"2026-12-28",items:[
    "生产记录识图：同一日期班次的「制浆」「纸机」两份记录自动合并为一条，浆线与各层按名称互补填空，不再出现同学次两条",
    "生产记录识图：多张图片一次性同批送模型识别（每批最多 6 张并发），不再一张一张排队等待",
    "生产记录识图：识别结果严格按原有台账框架落位（一、纸机运行记录｜二、制浆记录｜三、物性实测与结论），不新增列、不改表格结构与尺寸",
    "全部班次处理完成后自动做跨班次综合分析：各班次遇到的问题、后续可能发生的风险预测、不达工艺单标准需整改的指标，结论写入预测分析页"
  ]},
  {v:"V16.7",d:"2026-12-28",items:[
    "手机端表格改固定布局均分列宽（table-layout:fixed+width:100%），取消最小宽度强制值，表格一律收进屏宽不再右侧截断，长串文字与表头自动换行，字号与单元格内边距同步收窄"
  ]},
  {v:"V16.6",d:"2026-12-28",items:[
    "实际生产页样式回到旧版：各层表与制浆记录表不再在手机端转成卡片，恢复表格直读形态；同时撤掉上一版追加的表格样式补丁，其余功能不动"
  ]},
  {v:"V16.5",d:"2026-12-28",items:[
    "手机竖屏宽表修复：表头不再逐字拆行、首列标签不再被挤成竖排单字、表格字号与内边距收紧，长表仍可左右滑动查看"
  ]},
  {v:"V16.4",d:"2026-12-28",items:[
    "「更多」菜单精简：移除「记忆本」「造纸学习」「湿部化工百科」「插件扩展管理」四项显示，功能入口仍在侧栏与工具区，不做删减",
    "「导出当前工艺单」并入顶栏「导入」弹窗，导入与导出合并在同一入口；未选中工艺单时给出提示"
  ]},
  {v:"V16.3",d:"2026-12-28",items:[
    "侧栏「造纸学习 / 记忆本」改为显式两列容器，固定并排各半宽，不再依赖外层网格列位，避免个别浏览器下只有一个按钮显示"
  ]},
  {v:"V16.2",d:"2026-12-28",items:[
    "侧栏布局微调：造纸学习与记忆本并排各占半宽，整体更紧凑"
  ]},
  {v:"V16.1",d:"2026-12-28",items:[
    "记忆本入口移到侧栏：位于「造纸学习」与「插件扩展」之间独立一行，移除主区顶栏的记忆本按钮（「更多」菜单内的记忆本入口保留）",
    "更多菜单字号设置：删除「重置」按钮，仅保留 A- / A+ 与当前字号显示"
  ]},
  {v:"V16.0",d:"2026-12-27",items:[
    "输入输出框统一放大：表单输入框高度 38px 起、文本域 84px 起，AI 日志框与备注框加高，手机端不再局促",
    "云同步备份降频：只在【手动/首次上传】时生成一条快照，自动同步与云端拉取不再刷备份，90 秒内同份数不重复建",
    "生产记录识图优化：提示词去掉重复编号并补齐 pmLayers 完整字段结构，识别结果按「纸机运行记录/各层/制浆记录/物性实测/班次结论」全字段展示",
    "生产记录去重：同一日期+班次只入库一个工艺单，已存在的记录自动取消勾选并在预览标红提示",
    "归属工艺单同分时默认取最新一张（按生效日期、再按更新时间）",
    "记忆本入口提到顶栏，手机端无需展开目录即可打开；返回键只关弹窗不再退出网页"
  ]},
  {v:"V15.9",d:"2026-12-27",items:[
    "修复生产记录日期被统一写成当天：识图不再用今天替换图中月/日，年份按当年补全，新增 dateRaw 原文校验，原图无日期时标红提示待补",
    "修复生产记录误挂旧工艺单：默认改为逐条智能匹配，匹配不到（纸种简写/克重对不上）不再自动落到最新单，必须人工选择后才能入库",
    "纸种简写与克重匹配增强：支持白芯/烟包/康美/利乐/本色/重包/白卡/液包等简称与 ±5g/±15g 克重容差，并显示匹配依据",
    "分析结论排版修正：条目不再重复显示日期，改为有序编号（1.2.3.）逐条列出",
    "纸机层与制浆表在手机端改为逐行卡片（字段名—数值），消除横向溢出与右侧截断",
    "识图完整度约束：各字段缺失写空值，禁止整块省略；班次结论要求 3-5 条按「现象→原因→措施」完整输出"
  ]},
  {v:"V15.8",d:"2026-12-25",items:[
    "ChatGPT 模型优化：恢复经典高性价比 gpt-4o / gpt-4o-mini / gpt-4.1 / gpt-4.1-mini 到主力位置，保留 gpt-5/6 供选",
    "新增【🔍 测试连接 & 测延迟】按钮：实时测出接口延迟(ms)与连通性，失败显示精确原因",
    "新增【🌐 海外 AI 代理转发地址】与 240s 抗超时自动重试：支持通过自建 Cloudflare / Deno 代理直连 Gemini 与 ChatGPT，无需手机挂梯子"
  ]},
  {v:"V15.7",d:"2026-12-25",items:[
    "AI 模型与各平台独立 Key 支持云端同步（含可选 AES-GCM 加密口令）"
  ]},
  {v:"V15.0~V15.6",d:"2026-12-24",items:[
    "统一全局AI中心、造纸学习分类卡片阅读、记忆本、统一云同步与备份回退"
  ]}
];

/* ============ 全站唯一模型源 ============ */
const AI_MODEL_GROUPS=[
  {label:"--- 🤖 ChatGPT / OpenAI 官方 ---",prov:"chatgpt",url:"",items:[
    {id:"gpt-4o",name:"gpt-4o (经典主力·识图稳快)"},
    {id:"gpt-4o-mini",name:"gpt-4o-mini (超快低价·支持识图)"},
    {id:"gpt-4.1",name:"gpt-4.1 (高精度·支持识图)"},
    {id:"gpt-4.1-mini",name:"gpt-4.1-mini (轻量高性价比)"},
    {id:"gpt-5-mini",name:"gpt-5-mini (GPT-5 轻量)"},
    {id:"gpt-5.2",name:"gpt-5.2 (GPT-5.2 深度)"},
    {id:"gpt-6-luna",name:"gpt-6-luna (GPT-6 轻量)"},
    {id:"gpt-6.1-terra",name:"gpt-6.1-terra (GPT-6 视觉)"}
  ]},
  {label:"--- ✨ Google Gemini 官方 ---",prov:"gemini",url:"",items:[
    {id:"gemini-3.8-flash",name:"gemini-3.8-flash (推荐·免费可用)"},
    {id:"gemini-4-hydrogen",name:"gemini-4-hydrogen (Gemini4·免费备用)"},
    {id:"gemini-2.5-flash",name:"gemini-2.5-flash (稳定经典版)"},
    {id:"gemini-3-flash-preview",name:"gemini-3-flash-preview (备用)"},
    {id:"gemini-3.5-flash-lite",name:"gemini-3.5-flash-lite (轻量备用)"}
  ]},
  {label:"--- 🇨🇳 DeepSeek 官方 (V4) ---",prov:"openai",url:"https://api.deepseek.com/v1",items:[
    {id:"deepseek-flash",name:"deepseek-flash (V4.1 Flash·支持识图+对话)"},
    {id:"deepseek-v4-pro",name:"deepseek-v4-pro (V4 Pro·深度推理/仅文本)"}
  ]},
  {label:"--- 🇨🇳 智谱 GLM 官方 (GLM-5) ---",prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4",items:[
    {id:"glm-5.4",name:"glm-5.4 (智谱旗舰·支持识图)"},
    {id:"glm-5.3-flash",name:"glm-5.3-flash (多模态·高速高性价比)"},
    {id:"glm-5v-turbo",name:"glm-5v-turbo (视觉专精)"},
    {id:"glm-4.7-flash",name:"glm-4.7-flash (免费轻量)"},
    {id:"glm-4v-plus",name:"glm-4v-plus (兼容旧版视觉)"}
  ]},
  {label:"--- 🇨🇳 阿里百炼 / 通义千问 ---",prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1",items:[
    {id:"qwen4-max",name:"qwen4-max (Qwen4旗舰·支持识图)"},
    {id:"qwen3.7-plus",name:"qwen3.7-plus (均衡主力·支持识图)"},
    {id:"qwen3.8-flash",name:"qwen3.8-flash (极速轻量)"},
    {id:"qwen-vl-max",name:"qwen-vl-max (兼容视觉)"}
  ]},
  {label:"--- 🇨🇳 Kimi / 硅基流动 ---",prov:"openai",url:"https://api.moonshot.cn/v1",items:[
    {id:"kimi-k3.1-pro",name:"kimi-k3.1-pro (Kimi旗舰·支持识图)"},
    {id:"kimi-k3",name:"kimi-k3 (K3多模态·支持识图)"},
    {id:"Qwen/Qwen2.5-VL-72B-Instruct",name:"硅基流动: Qwen2.5-VL-72B (视觉)"},
    {id:"deepseek-ai/DeepSeek-V3",name:"硅基流动: DeepSeek-V3 (文本)"}
  ]}
];

function buildModelOptionsHtml(curMod){
  return AI_MODEL_GROUPS.map(g=>`<optgroup label="${esc(g.label)}">${g.items.map(it=>`<option value="${esc(it.id)}" ${it.id===curMod?"selected":""}>${esc(it.name)}</option>`).join("")}</optgroup>`).join("")+`<option value="">自定义模型...</option>`;
}

/* ============ AI Key 云端加密与同步 ============ */
const u8ToB64=u=>{let s="";for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);};
const b64ToU8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function getAiSyncOpt(){return {enabled:localStorage.getItem("sop_ai_sync_on")!=="0",pin:localStorage.getItem("sop_ai_sync_pin")||""};}
async function derivePinKey(pin,salt){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(String(pin)),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:50000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encAiCfg(cfgObj,pin){
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const k=await derivePinKey(pin,salt), pt=new TextEncoder().encode(JSON.stringify(cfgObj));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,pt));
  return {v:1,s:u8ToB64(salt),iv:u8ToB64(iv),ct:u8ToB64(ct)};
}
async function decAiCfg(encObj,pin){
  const k=await derivePinKey(pin,b64ToU8(encObj.s));
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64ToU8(encObj.iv)},k,b64ToU8(encObj.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function refreshAiCfgEncCache(){
  const {enabled,pin}=getAiSyncOpt();
  if(!enabled||!pin||!window.crypto?.subtle){localStorage.removeItem("sop_gai_cfg_enc");return;}
  try{const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");localStorage.setItem("sop_gai_cfg_enc",JSON.stringify(await encAiCfg(cfg,pin)));}catch(e){}
}
function mergeAiCfg(rem){
  if(!rem||typeof rem!=="object") return;
  const loc=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const next={
    prov:rem.prov||loc.prov||"gemini", mod:rem.mod||loc.mod||"gemini-3.8-flash",
    url:rem.url||loc.url||"", key:rem.key||loc.key||"",
    aiProxy:rem.aiProxy!==undefined?rem.aiProxy:(loc.aiProxy||""),
    keys:{...(loc.keys||{}),...(rem.keys||{})}
  };
  localStorage.setItem("sop_gai_cfg",JSON.stringify(next));
  refreshAiCfgEncCache(); refreshAiBadges();
  if(cView==="chat") renderChatView();
}

function renderClAiSyncBox(){
  const mdb=$("clM")?.querySelector(".mdb"); if(!mdb) return;
  let box=$("clAiSyncBox");
  if(!box){
    box=document.createElement("div"); box.id="clAiSyncBox"; box.className="cbx"; box.style.cssText="border-color:#8b5cf6;background:#f5f3ff";
    box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
      <strong style="color:#5b21b6">🔑 AI 模型、代理与各平台 Key 云同步（多设备拉取即用）</strong>
      <span id="clAiEncBadge" class="rt">未设口令</span>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin-bottom:7px;cursor:pointer">
      <input type="checkbox" id="clAiSyncChk" /> 随云同步打包 AI 模型、代理地址与各平台 Key
    </label>
    <div class="fg"><div class="fgr full"><label>可选加密口令（使用 Supabase 建议填；私有 Gist 可留空）</label><input type="password" id="clAiPin" placeholder="留空不加密；填写后云端仅存密文" /></div></div>
    <div style="display:flex;gap:7px;margin-top:7px;align-items:center;flex-wrap:wrap">
      <button class="btn pu" onclick="svAiSyncOpt()">💾 保存 AI 同步设置</button>
    </div>`;
    const bakCard=$("clBakList")?.closest(".cbx");
    if(bakCard) mdb.insertBefore(box,bakCard); else mdb.appendChild(box);
  }
  const opt=getAiSyncOpt();
  $("clAiSyncChk").checked=opt.enabled; $("clAiPin").value=opt.pin;
  $("clAiEncBadge").textContent=!opt.enabled?"已关闭":(opt.pin?"AES加密同步":"明文同步");
}
async function svAiSyncOpt(){
  const on=!!$("clAiSyncChk")?.checked, pin=($("clAiPin")?.value||"").trim();
  if(pin&&!window.crypto?.subtle) return alert("当前非 HTTPS 环境，不支持加密，请清空口令");
  localStorage.setItem("sop_ai_sync_on",on?"1":"0");
  localStorage.setItem("sop_ai_sync_pin",pin);
  await refreshAiCfgEncCache(); renderClAiSyncBox(); autoP();
  toast(on?(pin?"✅ 已开启 AI Key AES加密云同步":"✅ 已开启 AI Key 云同步"):"已关闭 AI Key 云同步");
}

/* ============ 屏蔽旧版劫持插件 ============ */
const isLegacyGaiPlg=p=>String((p&&p.id)||"")==="plg_gemini_ai_pro"||/Gemini\s*全能\s*AI\s*识图/.test(String((p&&p.name)||""));
const isDupSbPlg=p=>String((p&&p.id)||"")==="supabase-sync"||/Supabase\s*云端同步/.test(String((p&&p.name)||""));
const isLegacyKbPlg=p=>/造纸学习知识库|湿部化工百科/.test(String((p&&p.name)||""));
(function protectPlugins(){
  window.runAllPlgs=function(){
    const oldBtn=$("btnGai"); if(oldBtn) oldBtn.remove();
    const on=(typeof getPlgs==="function"?getPlgs():[]).filter(p=>p.on!==false);
    if(!on.length) return;
    const bad=[];
    on.forEach(p=>{
      if(isLegacyGaiPlg(p)||isDupSbPlg(p)||isLegacyKbPlg(p)){if(typeof plgLog==="function")plgLog(p.name,"已由新版接管");return;}
      try{new Function("API",p.code)({$,all:()=>all,act:()=>all.find(x=>x.id===actId),dbPut,dbAll,rSb,rWs,cls,esc});if(typeof plgLog==="function")plgLog(p.name,null);}
      catch(e){if(typeof plgLog==="function")plgLog(p.name,e);bad.push(p.name);}
    });
    if(bad.length) toast("⚠ 插件执行出错："+bad.join("、"));
  };
  window.purgeLegacyGaiPlg=function(){svPlgs(getPlgs().filter(p=>!isLegacyGaiPlg(p)&&!isLegacyKbPlg(p)));const b=$("btnGai");if(b)b.remove();rPlgL();runAllPlgs();plgSync();toast("✅ 已清理旧版接管插件");};
  window.rPlgL=function(){
    const ls=getPlgs(), hasLeg=ls.some(p=>isLegacyGaiPlg(p)||isLegacyKbPlg(p));
    const ban=hasLeg?`<div class="mb w" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>检测到旧版识图/学习插件（已自动屏蔽防止乱版）</span><button class="btn d" onclick="purgeLegacyGaiPlg()">🧹 一键清理</button></div>`:"";
    $("plgList").innerHTML=ban+(ls.length?ls.map(p=>{
      const leg=isLegacyGaiPlg(p)||isLegacyKbPlg(p)||isDupSbPlg(p), key=p.id||p.name;
      return `<div class="cbx" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px"><div><strong>${esc(p.name)}</strong>${leg?` <span class="bwn">已内置接管</span>`:""}<div style="font-size:11px;color:#64748b">${esc(p.desc||"")}</div></div><div style="flex-shrink:0">${leg?"":`<button class="btn" onclick="togPlg('${esc(key)}')">${p.on===false?"启用":"停用"}</button> `}<button class="btn d" onclick="delPlg('${esc(key)}')">卸载</button></div></div>`;
    }).join(""):"<p style='color:#64748b;font-size:12px'>暂未安装插件</p>");
  };
})();

/* ============ 解析、图片压缩与清洗工具 ============ */
function parseJson(t){
  const raw=strip(t||"");
  try{return JSON.parse(raw);}catch(e){}
  const repair=s=>JSON.parse(String(s).replace(/,\s*([}\]])/g,"$1").trim());
  const fi=raw.search(/[\{\[]/), li=Math.max(raw.lastIndexOf("}"),raw.lastIndexOf("]"));
  if(fi>=0&&li>fi){const sub=raw.slice(fi,li+1);try{return JSON.parse(sub);}catch(e){try{return repair(sub);}catch(e2){}}}
  const mO=raw.match(/\{[\s\S]*\}/), mA=raw.match(/\[[\s\S]*\]/);
  const cand=mO?mO[0]:(mA?mA[0]:raw);
  try{return JSON.parse(cand);}catch(e){return repair(cand);}
}

const _imgPrepCache=new Map();
function prepImgForAi(dataUrl,maxEdge=2048,quality=0.88){
  if(!dataUrl||typeof dataUrl!=="string"||!dataUrl.startsWith("data:image/")) return Promise.resolve(dataUrl);
  const ck=dataUrl.length+"|"+dataUrl.slice(0,48)+"|"+dataUrl.slice(-32);
  if(_imgPrepCache.has(ck)) return Promise.resolve(_imgPrepCache.get(ck));
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{
      const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
      if(!w||!h){res(dataUrl);return;}
      const long=Math.max(w,h), kb=(dataUrl.length*0.75)/1024;
      if(long<=maxEdge&&kb<=850){_imgPrepCache.set(ck,dataUrl);res(dataUrl);return;}
      const sc=long>maxEdge?(maxEdge/long):1, cw=Math.max(1,Math.round(w*sc)), ch=Math.max(1,Math.round(h*sc));
      const cv=document.createElement("canvas"); cv.width=cw; cv.height=ch;
      const ctx=cv.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cw,ch);
      ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high"; ctx.drawImage(img,0,0,cw,ch);
      const out=cv.toDataURL("image/jpeg",quality), fin=out.length<dataUrl.length?out:dataUrl;
      _imgPrepCache.set(ck,fin); res(fin);
    };
    img.onerror=()=>res(dataUrl); img.src=dataUrl;
  });
}
async function prepImgsForAi(list){const out=[];for(const u of (list||[]))out.push(await prepImgForAi(u));return out;}

/* [V16.13] 三网纸：面层与衬层是同一样东西，统一并到「衬」一行；四网纸（面/衬/芯/底 各有实质数据）才分开保留 */
function normPmLayers(layers){
  const LK=["ratio","dry","wtFlow","jwHead","currFreq","ph","alum","pid","rosin","blade","defoam"];
  const hasData=x=>LK.some(k=>String((x&&x[k])||"").trim());
  const arr=(layers||[]).filter(x=>x&&String(x.layer||"").trim()).map(x=>({...x}));
  if(arr.length<2) return arr;
  const idxOf=nm=>arr.findIndex(x=>{const l=String(x.layer||"").replace(/\s/g,"");return l===nm||l===nm+"层";});
  const fi=idxOf("面"), ci=idxOf("衬");
  if(fi<0||ci<0||fi===ci) return arr;
  const face=arr[fi], liner=arr[ci];
  const filled=arr.filter(hasData).length;
  const isTriple=(filled<=3)||!hasData(face)||!hasData(liner);
  if(!isTriple) return arr;
  const merged={...face,...liner,layer:"衬"};
  LK.forEach(k=>{ merged[k]=String(liner[k]||"").trim()?liner[k]:(face[k]||""); });
  const res=arr.slice();
  res.splice(fi,1,merged);
  res.splice(ci,1);
  return res;
}

function normRec(raw,tm,extra){
  const r=raw||{},cs=v=>cleanTxt(v);
  const rawDate=cs(r.dateRaw), pd=normDateStrict(rawDate)||normDateStrict(r.date), tdNow=todayStr(), date=pd||tdNow;
  const dateGuessed=(pd&&(rawDate||pd!==tdNow))?"":1;
  const shift=normShift(r.shift||(String(r.label||"").match(/(早|中|夜|白|晚)班?/)||[])[0]);
  const p=r.pmSummary||{}, g=r.pulpLog||{}, l=r.labResults||{};
  const pmSummary={speed:cs(p.speed),coat:cs(p.coat),calender:cs(p.calender),press:cs(p.press),rod:cs(p.rod),plyConc:cs(p.plyConc),moisture:cs(p.moisture),basisWt:cs(p.basisWt),thickness:cs(p.thickness),dryers:cs(p.dryers),additives:cs(p.additives),note:cs(p.note)};
  if(pmSummary.thickness&&/m\/min/i.test(pmSummary.thickness)&&!pmSummary.speed){pmSummary.speed=pmSummary.thickness;pmSummary.thickness="";}
  const pmLayers=(Array.isArray(r.pmLayers)?r.pmLayers:[]).filter(x=>x&&!/^(损纸|面浆|底浆|化针|化阔|机针|机阔)/.test(String(x.layer||"").trim())).map(x=>({layer:cs(x.layer),ratio:cs(x.ratio),dry:cs(x.dry),wtFlow:cs(x.wtFlow),jwHead:cs(x.jwHead),currFreq:cs(x.currFreq),ph:cs(x.ph),alum:cs(x.alum),pid:cs(x.pid),rosin:cs(x.rosin),blade:cs(x.blade),defoam:cs(x.defoam)}));
  const pulpLog={ratioTimeline:cleanList(g.ratioTimeline),refining:(Array.isArray(g.refining)?g.refining:[]).map(x=>({line:cs(x.line),pulp:cs(x.pulp),power:cs(x.power),energy:cs(x.energy),flow:cs(x.flow),csfStd:cs(x.csfStd)}))};
  const insight=cs(l.shiftInsight);
  const labResults={pressure:cs(l.pressure),moisture:cs(l.moisture),foldCD:cs(l.foldCD),foldMD:cs(l.foldMD),bond:cs(l.bond),stiffCD:cs(l.stiffCD),stiffMD:cs(l.stiffMD),pickTop:cs(l.pickTop),pickBot:cs(l.pickBot),color:cs(l.color),shiftInsight:insight};
  const grade=cs(r.grade)||cs(r.categoryHint), label=cs(r.label)||`${date.slice(5)} ${shift}${grade?" ("+grade.slice(0,12)+")":""}`;
  const insightItems=insight?cleanList(insight.split(/\n|[；;]/)).filter(x=>x.length>1):[];
  return {categoryHint:cs(r.categoryHint),label,date,dateRaw:rawDate,dateGuessed,shift,grade,pmSummary,pmLayers:normPmLayers(pmLayers),pulpLog,labResults,insightItems,userInput:extra||"",createdAt:tm,updatedAt:Date.now()};
}

function parseStruct(txt){
  const raw=strip(txt||"");
  let o=null; try{o=parseJson(raw);}catch(e){}
  const rows=a=>(Array.isArray(a)?a:[]).map(r=>({item:cleanTxt(r&&(r.item||r.name||r.key)),value:cleanTxt(r&&(r.value||r.val||r.内容)),note:cleanTxt(r&&(r.note||r.desc||r.说明))})).filter(r=>r.item||r.value);
  if(o&&(Array.isArray(o.sections)||Array.isArray(o.craft)||Array.isArray(o.production)||o.conclusion)){
    const types=["engine","linkage","control","risk","field","prod-cmp"];
    return {title:cleanTxt(o.title||""),conclusion:cleanTxt(o.conclusion||o.summary||""),
      sections:(Array.isArray(o.sections)?o.sections:[]).map(s=>({type:types.includes(s&&s.type)?s.type:"field",title:cleanTxt(s&&s.title)||"分析",items:cleanList(s&&s.items)})).filter(s=>s.items.length||s.title),
      craft:rows(o.craft),production:rows(o.production),raw:cleanTxt(raw)};
  }
  const lines=cleanTxt(raw).split("\n").map(x=>x.trim()).filter(Boolean);
  return {title:"",conclusion:lines[0]||"",sections:lines.length?[{type:"field",title:"AI 建议（按条排列）",items:lines}]:[],craft:[],production:[],raw:cleanTxt(raw)};
}
function aiStructHtml(st){
  if(!st)return "";
  const secs=(st.sections||[]).map(s=>`<div class="ai-sec ${esc(s.type||"field")}"><div class="ai-sec-t">${esc(s.title)}</div>${s.items&&s.items.length?`<ul class="ai-ul">${s.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`:""}</div>`).join("");
  const tbl=(rows,cls,tip)=>rows&&rows.length?`<div class="ai-sec-t" style="margin-top:8px;border-radius:6px 6px 0 0;border:1px solid #e2e8f0;border-bottom:none">${tip}</div><table class="ai-fld ${cls}"><thead><tr><th>项目</th><th>内容</th><th>说明</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="k">${esc(r.item||"—")}</td><td class="v">${esc(r.value||"—")}</td><td class="n">${esc(r.note||"—")}</td></tr>`).join("")}</tbody></table>`:"";
  return `${st.conclusion?`<div class="ai-concl">${esc(st.conclusion)}</div>`:""}${secs}${tbl(st.craft,"craft","⚙️ 工艺参数")}${tbl(st.production,"prod","🏭 生产数据")}`;
}

function openVer(){
  $("verBody").innerHTML=VERSION_LOGS.map((x,i)=>`<div class="ac ${i===0?'engine':''}"><h4><span><span class="time-tag">${esc(x.v)}</span>更新日期：${esc(x.d)}</span></h4><ul>${x.items.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
  $("verM").classList.remove("hidden");
}
function addLog(boxId,msg){const b=$(boxId);if(!b)return;b.classList.remove("hidden");const t=new Date().toTimeString().slice(0,8),d=document.createElement("div");d.textContent=`[${t}] ${msg}`;b.appendChild(d);b.scrollTop=b.scrollHeight;}
function setRunProg(pct,txt){const w=$("gRunProg"),b=$("gRunBar"),t=$("gRunTxt");if(!w)return;w.classList.remove("hidden");if(pct<0){b.style.width="100%";b.style.background="repeating-linear-gradient(45deg,#0f766e 0 10px,#14b8a6 10px 20px)";}else{b.style.background="";b.style.width=Math.max(0,Math.min(100,pct))+"%";}t.textContent=txt;}

/* ============ 全站唯一 AI 模型、Key 与云端代理配置中心 ============ */
const isOpenAiReasoning=m=>/^(gpt-5|gpt-6|o1|o3|o4)/i.test(String(m||"").trim());
function inferProviderUrl(mod){
  const m=String(mod||"").trim();
  if(/^(gpt-|o[134]-)/i.test(m)) return {prov:"chatgpt",url:""};
  if(/^gemini-/i.test(m)) return {prov:"gemini",url:""};
  if(/^deepseek-(?!ai\/)/i.test(m)) return {prov:"openai",url:"https://api.deepseek.com/v1"};
  if(/^glm-/i.test(m)) return {prov:"openai",url:"https://open.bigmodel.cn/api/paas/v4"};
  if(/^qwen/i.test(m)&&!/^Qwen\//.test(m)) return {prov:"openai",url:"https://dashscope.aliyuncs.com/compatible-mode/v1"};
  if(/^(kimi-|moonshot-)/i.test(m)) return {prov:"openai",url:"https://api.moonshot.cn/v1"};
  if(/^(Qwen\/|deepseek-ai\/|Pro\/)/i.test(m)) return {prov:"openai",url:"https://api.siliconflow.cn/v1"};
  return {prov:"openai",url:""};
}
function keyBucket(prov,url){
  if(prov==="gemini") return "gemini";
  if(prov==="chatgpt") return "chatgpt";
  try{return new URL(url).host||"openai";}catch(e){return "openai";}
}
function loadBucketKey(prov,url){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const k=c.keys&&c.keys[keyBucket(prov,url)];
  if(k!==undefined) return k;
  return (c.prov===prov&&(!url||c.url===url))?(c.key||""):"";
}
function getActiveAiCfg(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=c.prov||"gemini", mod=(c.mod||"gemini-3.8-flash").trim();
  const url=(c.url||inferProviderUrl(mod).url||"https://api.deepseek.com/v1").trim().replace(/\/$/,"");
  const key=(loadBucketKey(prov,url)||c.key||"").trim();
  const aiProxy=String(c.aiProxy||"").trim();
  return {prov,mod,url,key,aiProxy,bucket:keyBucket(prov,url)};
}
function applyAiProxy(targetEp,proxyStr,prov){
  const px=String(proxyStr||"").trim();
  if(!px||(prov==="openai")) return targetEp;
  if(px.includes("{url}")) return px.replace("{url}",encodeURIComponent(targetEp));
  if(/url=$/i.test(px)) return px+encodeURIComponent(targetEp);
  const base=px.replace(/\/+$/,"");
  if(prov==="gemini") return targetEp.replace("https://generativelanguage.googleapis.com",`${base}/gemini`);
  if(prov==="chatgpt") return targetEp.replace("https://api.openai.com",`${base}/openai`);
  return `${base}/?url=${encodeURIComponent(targetEp)}`;
}
function refreshAiBadges(){
  const ac=getActiveAiCfg(), hasK=!!ac.key;
  const pxTag=ac.aiProxy&&(ac.prov!=="openai")?" · 🌐代理":"";
  const gs=$("gaiCurModTxt"); if(gs) gs.innerHTML=`<strong>${esc(ac.mod)}</strong>${pxTag} <span class="${hasK?"bok":"bwn"}">${hasK?"Key已就绪":"未填Key"}</span>`;
  const rb=$("roleCurModTxt"); if(rb) rb.innerHTML=`当前全局AI：<strong>${esc(ac.mod)}</strong>${pxTag} <span class="${hasK?"bok":"bwn"}">${hasK?"就绪":"未填Key"}</span>`;
  const cb=$("chatAiModBtn"); if(cb) cb.textContent=`🤖 ${ac.mod}${ac.key?"":" (未填Key)"}`;
}

function openAiCfg(){
  let m=$("aiCfgM");
  if(!m){
    m=document.createElement("div"); m.id="aiCfgM"; m.className="mbk hidden"; m.style.zIndex="1150";
    m.innerHTML=`<div class="md" style="max-width:780px">
      <div class="mdh" style="background:linear-gradient(90deg,#1e3a5f,#0284c7)"><h3>🔑 全局 AI 模型与接口中心（全站共用 · 测试延迟 · 云端代理）</h3><button class="mdc" onclick="cls('aiCfgM')">✕</button></div>
      <div class="mdb">
        <div class="mb ok" style="margin-bottom:2px">选好模型与 Key 保存后，<strong>全站所有 AI 功能</strong>共用此配置，并随云同步自动备份到其他设备！</div>
        <div class="cbx">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            <button class="btn p" onclick="acSetProvQuick('gemini')">✨ Google Gemini</button>
            <button class="btn pm" onclick="acSetProvQuick('chatgpt')">🤖 ChatGPT / OpenAI 官方</button>
            <button class="btn a" onclick="acSetProvQuick('openai')">🇨🇳 国内主流接口 (DeepSeek/GLM/千问/Kimi)</button>
          </div>
          <div class="fg">
            <div class="fgr"><label>当前平台</label><select id="acProv" onchange="acTogProv(true)"><option value="gemini">Google Gemini 官方</option><option value="chatgpt">ChatGPT / OpenAI 官方 (api.openai.com)</option><option value="openai">国内接口 / 兼容中转</option></select></div>
            <div class="fgr"><label>模型选择（选模型自动填平台与官方地址）</label><select id="acModSel" onchange="acOnModSel(this.value)"></select></div>
            <div class="fgr"><label>当前使用模型 ID</label><input id="acMod" /></div>
            <div class="fgr">
              <label style="display:flex;justify-content:space-between;align-items:center">
                <span>API Key（按平台独立记忆）</span>
                <button type="button" id="acKeyEye" class="btn" style="padding:1px 6px;font-size:11px" onclick="acTogEye()">👁️ 查看</button>
              </label>
              <input type="password" id="acKey" placeholder="AIza... 或 sk-..." />
            </div>
            <div class="fgr full hidden" id="acUrlB">
              <label style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">
                <span>国内/兼容接口 Base URL（点击快捷填入）</span>
                <span style="display:flex;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.deepseek.com/v1','deepseek-flash')">DeepSeek</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://open.bigmodel.cn/api/paas/v4','glm-5.4')">智谱GLM</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://dashscope.aliyuncs.com/compatible-mode/v1','qwen4-max')">阿里百炼</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.moonshot.cn/v1','kimi-k3.1-pro')">Kimi</button>
                  <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="acUrlPreset('https://api.siliconflow.cn/v1','Qwen/Qwen2.5-VL-72B-Instruct')">硅基流动</button>
                </span>
              </label>
              <input id="acUrl" placeholder="https://api.deepseek.com/v1" />
            </div>
            <div class="fgr full" id="acProxyB">
              <label>🌐 海外 AI 云端代理转发地址（可选，填自建 Cloudflare / Deno 代理如 https://你的域名/?url= ，手机免开梯子直连 Gemini/ChatGPT）</label>
              <input id="acProxy" placeholder="留空表示直连（若填 Cloudflare 建议绑定自有域名，国内直连 DeepSeek/GLM 不受此限制）" />
            </div>
          </div>
          <div id="acTestRes" class="hidden" style="margin-top:8px"></div>
        </div>
      </div>
      <div class="mdf">
        <button class="btn a" id="acTestBtn" onclick="testAiCfg()">🔍 测试连接 & 测延迟</button>
        <button class="btn" onclick="cls('aiCfgM')">取消</button>
        <button class="btn p" onclick="svAiCfg()">💾 保存并同步云端</button>
      </div>
    </div>`;
    document.body.appendChild(m);
  }
  const c=getActiveAiCfg();
  $("acModSel").innerHTML=buildModelOptionsHtml(c.mod);
  $("acProv").value=c.prov; $("acMod").value=c.mod; $("acUrl").value=c.url; $("acProxy").value=c.aiProxy;
  $("acKey").type="password"; $("acKeyEye").textContent="👁️ 查看";
  $("acTestRes").classList.add("hidden"); $("acTestRes").innerHTML="";
  acTogProv(false); m.classList.remove("hidden");
}
function acTogEye(){const i=$("acKey"),b=$("acKeyEye");if(!i)return;const s=i.type==="password";i.type=s?"text":"password";b.textContent=s?"🙈 隐藏":"👁️ 查看";}
function acSyncKey(){const p=$("acProv").value,u=$("acUrl").value.trim().replace(/\/$/,"");$("acKey").value=loadBucketKey(p,u);$("acKey").placeholder=`请填入 ${keyBucket(p,u)} 的 API Key`;}
function acSetProvQuick(p){$("acProv").value=p;acTogProv(true);}
function acUrlPreset(u,defMod){$("acProv").value="openai";$("acUrl").value=u;if(defMod)$("acMod").value=defMod;acTogProv(false);acSyncKey();toast("已填入接口地址与对应Key");}
function acOnModSel(val){if(!val)return;$("acMod").value=val;const inf=inferProviderUrl(val);$("acProv").value=inf.prov;if(inf.url)$("acUrl").value=inf.url;acTogProv(false);acSyncKey();}
function acTogProv(resetMod){
  const p=$("acProv").value;
  $("acUrlB").classList.toggle("hidden",p!=="openai");
  $("acProxyB")?.classList.toggle("hidden",p==="openai");
  if(resetMod){
    const def=p==="chatgpt"?"gpt-4o":(p==="gemini"?"gemini-3.8-flash":"deepseek-flash");
    $("acMod").value=def; const inf=inferProviderUrl(def); if(inf.url)$("acUrl").value=inf.url;
  }
  const cur=$("acMod").value.trim(), sel=$("acModSel");
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:"";
  acSyncKey();
}
async function svAiCfg(){
  const c=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
  const prov=$("acProv").value, mod=$("acMod").value.trim(), key=$("acKey").value.trim(), url=$("acUrl").value.trim().replace(/\/$/,""), aiProxy=($("acProxy")?.value||"").trim();
  if(!mod) return alert("请填写模型 ID");
  const keys=c.keys||{}; keys[keyBucket(prov,url)]=key;
  localStorage.setItem("sop_gai_cfg",JSON.stringify({prov,mod,key,url,aiProxy,keys}));
  await refreshAiCfgEncCache();
  cls("aiCfgM"); refreshAiBadges();
  if(cView==="chat") renderChatView();
  autoP();
  toast(`✅ 全局 AI 已保存为 ${mod}`);
}

async function testAiCfg(){
  const btn=$("acTestBtn"), resBox=$("acTestRes");
  const prov=$("acProv").value, mod=$("acMod").value.trim(), key=$("acKey").value.trim(), url=$("acUrl").value.trim().replace(/\/$/,""), aiProxy=($("acProxy")?.value||"").trim();
  if(!key) return alert("请先填入 API Key 再测试");
  if(!mod) return alert("请先填写模型 ID");
  btn.disabled=1; btn.textContent="⏳ 测速中...";
  resBox.className="mb ok"; resBox.textContent=`⏳ 正在测试连接 ${mod}${aiProxy&&prov!=="openai"?" (经由云端代理)":""}...`;
  resBox.classList.remove("hidden");
  const t0=Date.now();
  try{
    const ans=await callGai("请只回复两个字母：OK",[],{
      expectJson:false,think:"LOW",noRetry:true,
      overrideCfg:{prov,mod,url,key,aiProxy,bucket:keyBucket(prov,url)}
    });
    const ms=Date.now()-t0;
    resBox.className="mb ok";
    resBox.innerHTML=`✅ 连接成功！实测延迟：<strong>${ms} ms</strong>（${(ms/1000).toFixed(2)} 秒） ｜ 模型回复：<strong>${esc(cleanTxt(ans).slice(0,40)||"OK")}</strong>`;
  }catch(e){
    const ms=Date.now()-t0;
    resBox.className="mb w";
    resBox.innerHTML=`❌ 连接失败（耗时 ${ms} ms）：${esc(e.message)}${e.hint?`<br><span style="font-weight:400">💡 ${esc(e.hint)}</span>`:""}`;
  }finally{btn.disabled=0;btn.textContent="🔍 测试连接 & 测延迟";}
}

window.setProvQuick=p=>{openAiCfg();acSetProvQuick(p);};
window.setUrlPreset=(u,m)=>{openAiCfg();acUrlPreset(u,m);};
window.onModSelChg=v=>{openAiCfg();acOnModSel(v);};
window.togGaiP=r=>{openAiCfg();acTogProv(r);};
window.svGai=()=>{openAiCfg();};

function hideGaiErr(){const b=$("gErrBox");if(b){b.classList.add("hidden");b.innerHTML="";}}
function showGaiErr(e){
  const b=$("gErrBox");if(!b)return;
  const msg=(e&&e.message)||String(e)||"未知错误";
  b.innerHTML=`<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:9px 11px;font-size:12px;color:#7f1d1d"><div style="font-weight:700">❌ 请求失败：${esc(msg)}</div>${e&&e.hint?`<div style="margin-top:4px;color:#9a3412">💡 排查建议：${esc(e.hint)}</div>`:""}${e&&e.raw?`<details style="margin-top:5px"><summary style="cursor:pointer">查看原始返回</summary><pre style="white-space:pre-wrap;word-break:break-all;background:#fff;border:1px solid #fecaca;border-radius:4px;padding:6px;max-height:130px;overflow:auto;font-size:11px;margin-top:4px">${esc(String(e.raw).slice(0,1500))}</pre></details>`:""}<div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn a" onclick="runGai()">🔁 重试</button><button class="btn p" onclick="openAiCfg()">🔑 换模型/测试/配代理</button><button class="btn" onclick="hideGaiErr()">关闭</button></div></div>`;
  b.classList.remove("hidden");
}

function openGai(){
  const oldCbx=$("gaiBody")?.querySelector(":scope > .cbx");
  if(oldCbx) oldCbx.classList.add("hidden");
  if($("gaiBody")&&!$("gaiCfgStrip")){
    const stripDiv=document.createElement("div");
    stripDiv.id="gaiCfgStrip"; stripDiv.className="fpb"; stripDiv.style.justifyContent="space-between";
    stripDiv.innerHTML=`<span>当前全局 AI：<span id="gaiCurModTxt">加载中...</span></span><button class="btn p" style="padding:4px 10px" onclick="openAiCfg()">🔑 切换模型 / 测速 / 代理</button>`;
    $("gaiBody").prepend(stripDiv);
  }
  refreshAiBadges();
  const tg=$("gProdTarget");
  tg.innerHTML=`<option value="__auto__">🤖 AI逐条智能匹配对应工艺单（推荐）</option>`+all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)} (${esc(s.specs||"")})</option>`).join("");
  tg.value="__auto__";
  $("gProdTBox").classList.toggle("hidden",$("gMode").value!=="prod");
  $("gLogBox").innerHTML=""; $("gLogBox").classList.add("hidden");
  $("gRunProg").classList.add("hidden"); hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null;
  if(!gImgs.length)$("gUpProg").classList.add("hidden");
  rGaiImgs(); $("gaiM").classList.remove("hidden");
}
function addGaiImgs(e){readImgsProg(e.target.files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);e.target.value="";}
function rGaiImgs(){$("gImgPrev").innerHTML=gImgs.map((u,i)=>`<div style="position:relative"><img src="${u}" style="max-height:92px;border:1px solid #cbd5e1;border-radius:4px" /><button onclick="event.stopPropagation();gImgs.splice(${i},1);rGaiImgs()" style="position:absolute;top:2px;right:2px;background:#dc2626;color:#fff;border:none;border-radius:3px;padding:0 4px;cursor:pointer">✕</button></div>`).join("");}

function buildHttpErr(status,text,prov,mod){
  let msg="",code2="";
  try{const j=JSON.parse(text);msg=(j&&j.error&&(j.error.message||j.error.status))||(j&&j.message)||"";if(j&&j.error&&j.error.status)code2=String(j.error.status);}catch(e){msg=String(text||"").slice(0,400);}
  const e2=new Error(`HTTP ${status}${code2?" "+code2:""}${msg?"："+msg:""}`);
  e2.status=status; e2.raw=String(text||"").slice(0,3000);
  const hints={
    400:`请求参数或模型名(${mod})不被接受，或 API Key 无效`,
    401:"API Key 缺失、过期或与当前平台不匹配",
    403:/country|region|territory/i.test(msg)?"出口节点地区受限(如Cloudflare落到香港节点)，建议改用 Deno Deploy 代理或国内模型":"当前 Key 无此模型权限，或地区受限",
    404:`模型 ID (${mod}) 不存在或接口/代理地址有误`,
    429:`${mod} 额度或频率超限(429)，可切其他模型`,
    500:"接口服务端临时异常，请重试",
    502:"网关错误，请检查网络或代理地址",
    503:"模型服务繁忙，请稍后重试",
    504:"网关超时，请减少图片张数重试"
  };
  e2.hint=hints[status]||"";
  return e2;
}

function postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait){
  return new Promise((res,rej)=>{
    const xhr=new XMLHttpRequest(), body=JSON.stringify(bodyObj), t0=Date.now();
    let upDone=false, recv=0, timer=null;
    const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
    const startWait=()=>{stop();if(typeof onWait==="function")timer=setInterval(()=>onWait(((Date.now()-t0)/1000).toFixed(1),recv),500);};
    xhr.open("POST",url,true);
    Object.entries(headers||{}).forEach(([k,v])=>xhr.setRequestHeader(k,v));
    xhr.timeout=240000;
    xhr.upload.onprogress=ev=>{if(ev.lengthComputable&&typeof onUp==="function")onUp(ev.loaded,ev.total);};
    xhr.upload.onloadend=()=>{if(!upDone){upDone=true;startWait();}};
    xhr.onprogress=ev=>{recv=ev.loaded;};
    xhr.onerror=()=>{stop();const e=new Error("网络请求失败（连接中断或未配代理）");e.status=0;e.hint=prov==="gemini"||prov==="chatgpt"?"海外官方接口需在【🔑 全局AI设置】填写云端代理（或手机挂代理），也可直接切 DeepSeek/智谱/百炼":"请检查网络或 Base URL";rej(e);};
    xhr.ontimeout=()=>{stop();const e=new Error("请求超时（240秒未返回）");e.hint="可减少图片张数或换更快模型(如 gpt-4o-mini / gemini-3.8-flash)";rej(e);};
    xhr.onload=()=>{stop();const t=xhr.responseText||"";if(xhr.status>=200&&xhr.status<300)res(t);else rej(buildHttpErr(xhr.status,t,prov,mod));};
    try{xhr.send(body);setTimeout(()=>{if(!upDone){upDone=true;startWait();}},1500);}catch(err){stop();rej(new Error("发送请求失败："+(err&&err.message||err)));}
  });
}

async function postWithRetry(url,headers,bodyObj,prov,mod,onUp,onWait,noRetry){
  try{return await postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait);}
  catch(e){
    if(noRetry||!(e&&(e.status===0||e.status===429||e.status>=500))) throw e;
    await new Promise(r=>setTimeout(r,2000));
    return postJsonXhr(url,headers,bodyObj,prov,mod,onUp,onWait);
  }
}

async function callGai(prompt,imgs,opts={}){
  const {prov,mod,url,key,aiProxy,bucket}=opts.overrideCfg||getActiveAiCfg();
  if(!key){openAiCfg();const e=new Error(`请先填入 ${bucket} 的 API Key`);e.hint="已在上方打开【全局 AI 模型与接口中心】，填入 Key 保存后重试";throw e;}
  if(!mod) throw new Error("模型 ID 不能为空");

  const rawImgs=imgs||[], prepImgs=rawImgs.length?(await prepImgsForAi(rawImgs)):[];
  if(prepImgs.length&&/^(deepseek-v4-pro|deepseek-chat|deepseek-reasoner|glm-4-plus|qwen3\.7-max|qwen-plus|qwen-max|moonshot-v1)/i.test(mod)){
    const e=new Error(`模型 ${mod} 为纯文本模型，不支持识别图片`);
    e.hint="识图请点【🔑 切换模型】换用 gpt-4o / deepseek-flash / glm-5.4 / qwen4-max / gemini-3.8-flash";
    throw e;
  }

  const onUp=(l,t)=>{if(typeof opts.onStatus==="function")opts.onStatus(Math.min(45,15+Math.round((t?l/t:1)*30)),`上传图片 ${(l/1024).toFixed(0)}/${(t/1024).toFixed(0)} KB...`);};
  const onWait=(sec,recv)=>{if(typeof opts.onStatus==="function")opts.onStatus(-1,`等待 ${mod} 响应 (${sec}s${recv?`，已收 ${(recv/1024).toFixed(1)} KB`:""})...`);};

  if(prov==="gemini"){
    const parts=[{text:prompt}];
    prepImgs.forEach(u=>{const m=u.match(/^data:([^;]+);base64,(.+)$/);if(m)parts.push({inlineData:{mimeType:m[1],data:m[2]}});});
    const rawEp=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mod)}:generateContent?key=${encodeURIComponent(key)}`;
    const ep=applyAiProxy(rawEp,aiProxy,prov);
    const safetySettings=[
      {category:"HARM_CATEGORY_HARASSMENT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_HATE_SPEECH",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_SEXUALLY_EXPLICIT",threshold:"BLOCK_NONE"},
      {category:"HARM_CATEGORY_DANGEROUS_CONTENT",threshold:"BLOCK_NONE"}
    ];
    const mkBody=(lvl=0)=>{
      const gc={temperature:0.1,maxOutputTokens:32768};
      if(lvl<2&&opts.expectJson) gc.responseMimeType="application/json";
      if(lvl===0&&prepImgs.length) gc.mediaResolution="MEDIA_RESOLUTION_HIGH";
      if(lvl===0&&/^gemini-(3|4)/i.test(mod)&&!/lite/i.test(mod)) gc.thinkingConfig={thinkingLevel:opts.think||"LOW"};
      const b={contents:[{parts}],generationConfig:gc};
      if(lvl<2) b.safetySettings=safetySettings;
      return b;
    };
    let respText="";
    try{respText=await postWithRetry(ep,{"Content-Type":"application/json"},mkBody(0),prov,mod,onUp,onWait,opts.noRetry);}
    catch(e1){
      if(e1&&e1.status===400){
        try{respText=await postWithRetry(ep,{"Content-Type":"application/json"},mkBody(1),prov,mod,onUp,onWait,opts.noRetry);}
        catch(e2){if(e2&&e2.status===400)respText=await postWithRetry(ep,{"Content-Type":"application/json"},mkBody(2),prov,mod,onUp,onWait,opts.noRetry);else throw e2;}
      }else throw e1;
    }
    let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("Gemini 返回体不是合法 JSON");e2.raw=respText;throw e2;}
    const cand=d.candidates?.[0];
    if(!cand){
      if(d.promptFeedback?.blockReason){
        const e2=new Error("安全策略误拦截("+d.promptFeedback.blockReason+")");
        e2.hint="可切 gpt-4o / deepseek-flash / glm-5.4 / qwen4-max，或裁剪只留表格";
        e2.raw=respText; throw e2;
      }
      const e2=new Error("Gemini 未返回有效候选结果");e2.raw=respText;throw e2;
    }
    if(cand.finishReason==="MAX_TOKENS"){const e2=new Error("模型输出超长被截断(MAX_TOKENS)");e2.hint="请保持逐张识别或切换模型";e2.raw=respText;throw e2;}
    return (cand.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("");
  }

  if(prov==="openai"&&!url) throw new Error("请填写兼容接口 Base URL");
  const rawEp=prov==="chatgpt"?"https://api.openai.com/v1/chat/completions":`${url}/chat/completions`;
  const ep=applyAiProxy(rawEp,aiProxy,prov);
  const ct=prepImgs.length?[{type:"text",text:prompt},...prepImgs.map(u=>({type:"image_url",image_url:{url:u,detail:"high"}}))]:prompt;
  const hdr={"Content-Type":"application/json","Authorization":"Bearer "+key};
  const isReasoner=/deepseek-reasoner/i.test(mod);
  const mkOai=(lvl=0)=>{
    const p={model:mod,messages:[{role:"user",content:ct}]};
    const newGpt=(prov==="chatgpt")&&isOpenAiReasoning(mod);
    if(lvl===0){
      if(newGpt){p.max_completion_tokens=16384;p.reasoning_effort=opts.think==="MEDIUM"?"medium":"low";}
      else if(!isReasoner){p.temperature=0.1;p.max_tokens=16384;}
      if(opts.expectJson&&!isReasoner) p.response_format={type:"json_object"};
    }else if(lvl===1){
      if(newGpt) p.max_completion_tokens=16384; else if(!isReasoner) p.temperature=0.1;
    }
    return p;
  };
  let respText="";
  try{respText=await postWithRetry(ep,hdr,mkOai(0),prov,mod,onUp,onWait,opts.noRetry);}
  catch(e1){
    if(e1&&e1.status===400){
      try{respText=await postWithRetry(ep,hdr,mkOai(1),prov,mod,onUp,onWait,opts.noRetry);}
      catch(e2){if(e2&&e2.status===400)respText=await postWithRetry(ep,hdr,mkOai(2),prov,mod,onUp,onWait,opts.noRetry);else throw e2;}
    }else throw e1;
  }
  let d; try{d=JSON.parse(respText);}catch(e){const e2=new Error("接口返回不是合法 JSON");e2.raw=respText;throw e2;}
  if(d.error){const e2=new Error(d.error.message||"接口返回错误");e2.raw=respText;throw e2;}
  const mc=d.choices?.[0]?.message?.content;
  return Array.isArray(mc)?mc.map(x=>x.text||"").join(""):String(mc||"");
}

function smartMatchSheet(rec){
  if(!all.length) return {sheet:null,score:-1,reason:"库里还没有工艺单"};
  const KW=[["手工烟",20],["红烟",20],["黄金叶",18],["本白",18],["防伪",16],["白芯",12],["烟包",12],["烟标",12],["康美",12],["利乐",12],["液包",12],["液体包",12],["本色",10],["纸杯",12],["咖啡杯",12],["重包",12],["白卡",12],["食品卡",12],["防爆",14],["框架",10],["紫江",14],["紫丹",12],["吉宏",10],["庞度",10],["普乐",10],["淋膜",10],["转移",10],["凹印",10],["胶印",8],["高松",10],["万国",10],["金上海",12],["金鱼",10],["颜店",8],["天成",8]];
  const FAM=[["白芯","白面","白卡","食品卡","涂布白","白底"],["牛底","牛卡","牛皮","本色","未漂","全木浆"],["液包","液体包","康美","利乐","无菌包"],["纸杯","咖啡杯","淋膜杯"],["烟包","烟标","接装纸","成型纸"],["重包","重袋"],["防爆","防爆浆"]];
  const famOf=t=>{const st=new Set();FAM.forEach((g,gi)=>{if(g.some(k=>t.includes(k)))st.add(gi);});return st;};
  const gtTxt=(((rec.grade||"")+" "+(rec.categoryHint||"")+" "+(rec.label||""))).toLowerCase();
  const gtFam=famOf(gtTxt);
  const numOf=t=>(String(t||"").replace(/\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?/g," ").replace(/\d{1,2}[-/.]\d{1,2}/g," ").match(/\d{3}(?:\.\d)?/g)||[]).map(v=>parseFloat(v)).filter(v=>v>=80&&v<=600);
  const gw=numOf(gtTxt);
  const cands=[];
  all.forEach((sh,si)=>{
    let sc=0; const why=[];
    const csTxt=(sh.paperMachine?.customerSpecs||[]).map(c=>`${c.customer||""} ${c.craft||""}`).join(" ");
    const st=(((sh.category||"")+" "+(sh.title||"")+" "+(sh.subtitle||"")+" "+(sh.specs||"")+" "+csTxt+" "+((sh.lines||[]).map(l=>l.furnish||"").join(" ")))).toLowerCase();
    const stFam=famOf(st);
    if(gtFam.size&&stFam.size&&![...gtFam].some(x=>stFam.has(x))) return;
    let kwHit=0;
    KW.forEach(([k,w])=>{ if(gtTxt.includes(k)&&st.includes(k)){ sc+=w; kwHit++; why.push(k); } });
    if(!gtTxt.includes("手工烟")&&!gtTxt.includes("红烟")&&st.includes("手工烟")) sc-=8;
    const sw=numOf(st);
    gw.forEach(g=>{
      if(sw.some(x=>Math.abs(x-g)<=5)){ sc+=kwHit?10:6; why.push(g+"g同克重"); }
      else if(sw.some(x=>Math.abs(x-g)<=15)){ sc+=kwHit?4:2; why.push("≈"+g+"g"); }
    });
    if(sh.date&&rec.date&&rec.date>=sh.date) sc+=5;
    cands.push({sh,si,sc,why});
  });
  if(!cands.length) return {sheet:null,score:0,reason:"库里有工艺单但品类不符（如白芯 vs 牛底），请手动选择"};
  const top=Math.max(...cands.map(c=>c.sc));
  const near=cands.filter(c=>c.sc>=top-3).sort((a,b)=>a.si-b.si);
  const pick=near[0];
  if(!pick||pick.sc<10) return {sheet:null,score:pick?pick.sc:0,reason:(pick&&pick.sc>0)?"纸种/克重匹配度过低，需人工确认":"未匹配到纸种或克重"};
  return {sheet:pick.sh,score:pick.sc,reason:pick.why.slice(0,4).join(" + ")};
}
function buildRefSheetsCtx(){
  if(!all.length) return "";
  return all.slice(0,12).map(s=>`《${s.title}》[${s.category}|${s.specs}] 浆线:${(s.lines||[]).slice(0,5).map(l=>`${l.name}:${l.furnish}(${l.csf})`).join(";")}`).join("\n");
}

function aiRecKey(r){
  const d=normDateStrict(r&&r.date)||String((r&&r.date)||"").slice(0,10);
  return d+"|"+normShift(r&&r.shift);
}
function findDupRecord(rec){
  const k=aiRecKey(rec); if(!k||k.charAt(0)==="|") return null;
  for(const s of all){
    const hit=(s.productionRecords||[]).find(x=>aiRecKey(x)===k);
    if(hit) return {sheet:s,rec:hit};
  }
  return null;
}

/* ===== [V16.15] 跨天/跨次「制浆 + 纸机」互补合并（含占位符判断、相邻夜班检测） ===== */
const isEmptyProdVal=v=>{const s=String(v==null?"":v).trim();return !s||/^[—\-–/]+$/.test(s)||/^(无|未填|空白|未测|待补)$/.test(s);};
function prodPartKind(r){
  const hasPM=!!((r.pmSummary&&Object.keys(r.pmSummary).some(k=>!isEmptyProdVal(r.pmSummary[k])))||((r.pmLayers||[]).length));
  const hasPulp=!!(r.pulpLog&&(((r.pulpLog.refining||[]).length)||((r.pulpLog.ratioTimeline||[]).length)));
  return {hasPM,hasPulp};
}
function fillBlank(dst,src){
  if(!dst) dst={};
  Object.keys(src||{}).forEach(k=>{
    if(isEmptyProdVal(src[k])) return;
    if(k==="note"||k==="shiftInsight"){
      if(isEmptyProdVal(dst[k])) dst[k]=src[k];
      else if(String(dst[k]).indexOf(String(src[k]).trim())<0) dst[k]=String(dst[k]).trim()+"\n"+String(src[k]).trim();
      return;
    }
    if(isEmptyProdVal(dst[k])) dst[k]=src[k];
  });
  return dst;
}
function prodGapInfo(ex,inc){
  const e=prodPartKind(ex), i=prodPartKind(inc);
  if(e.hasPulp&&!e.hasPM&&i.hasPM) return {canMerge:true,reason:"已有制浆，本次补全纸机"};
  if(e.hasPM&&!e.hasPulp&&i.hasPulp) return {canMerge:true,reason:"已有纸机，本次补全制浆"};
  const hasBlankFill=(objA,objB)=>Object.keys(objB||{}).some(k=>!isEmptyProdVal(objB[k])&&isEmptyProdVal((objA||{})[k]));
  if(hasBlankFill(ex.pmSummary,inc.pmSummary)||hasBlankFill(ex.labResults,inc.labResults)||(!(ex.pmLayers||[]).length&&(inc.pmLayers||[]).length)||(!((ex.pulpLog&&ex.pulpLog.refining)||[]).length&&((inc.pulpLog&&inc.pulpLog.refining)||[]).length)){
    return {canMerge:true,reason:"同班次互补空缺字段"};
  }
  return {canMerge:false,reason:""};
}
function findNearComplementary(rec,targetSheetId){
  const sh=all.find(x=>x.id===targetSheetId); if(!sh) return null;
  const rSh=normShift(rec.shift), iKind=prodPartKind(rec);
  const d1=new Date(normDate(rec.date)+"T00:00:00").getTime();
  for(const ex of (sh.productionRecords||[])){
    if(normShift(ex.shift)!==rSh) continue;
    const d2=new Date(normDate(ex.date)+"T00:00:00").getTime();
    if(Math.abs(d1-d2)>86400000*1.5) continue;
    const eKind=prodPartKind(ex);
    if((eKind.hasPulp&&!eKind.hasPM&&iKind.hasPM&&!iKind.hasPulp)||(eKind.hasPM&&!eKind.hasPulp&&iKind.hasPulp&&!iKind.hasPM)){
      return {sheet:sh,rec:ex,reason:`相邻日同班次补全(${ex.date} ${ex.shift})`};
    }
  }
  return null;
}
function mergeProdRec(base,add){
  const b=base,a=add||{};
  b.pmSummary=fillBlank(b.pmSummary||{},a.pmSummary||{});
  const bl=b.pmLayers||[], al=(a.pmLayers||[]).slice();
  if(al.length){
    if(!bl.length) b.pmLayers=al;
    else al.forEach(x=>{
      const hit=bl.find(y=>String(y.layer||"").trim()===String(x.layer||"").trim());
      if(hit) fillBlank(hit,x); else bl.push(x);
    });
  }
  b.pulpLog=b.pulpLog||{ratioTimeline:[],refining:[]};
  const br=b.pulpLog.refining||[], ar=((a.pulpLog&&a.pulpLog.refining)||[]).slice();
  ar.forEach(x=>{
    const hit=br.find(y=>String(y.line||"").trim()===String(x.line||"").trim());
    if(hit) fillBlank(hit,x); else br.push(x);
  });
  b.pulpLog.refining=br;
  const tl=(b.pulpLog.ratioTimeline||[]).slice();
  ((a.pulpLog&&a.pulpLog.ratioTimeline)||[]).forEach(t=>{ if(t&&tl.indexOf(t)<0) tl.push(t); });
  b.pulpLog.ratioTimeline=tl;
  b.labResults=fillBlank(b.labResults||{},a.labResults||{});
  const insBase=(b.insightItems||[]).slice();
  (a.insightItems||[]).forEach(x=>{ if(x&&insBase.indexOf(x)<0) insBase.push(x); });
  b.insightItems=insBase;
  if(!String(b.grade||"").trim()&&String(a.grade||"").trim()) b.grade=a.grade;
  b.updatedAt=Date.now();
  return b;
}

function renderGaiPreview(){
  const pb=$("gPreviewBox"), p=window._gaiPending; if(!pb||!p) return;
  if(p.mode==="sop"){
    const r=p.rec;
    pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px"><strong style="color:var(--p)">📋 新工艺单识别预览</strong><button class="btn pm" onclick="commitGaiPending()">✅ 确认新建并云同步</button></div><div class="fg" style="margin-bottom:8px"><div class="fgr"><label>归类</label><input id="gpSopCat" value="${esc(r.category||"")}" /></div><div class="fgr"><label>标题</label><input id="gpSopTitle" value="${esc(r.title||"")}" /></div><div class="fgr"><label>生效日期</label><input id="gpSopDate" value="${esc(r.date||"")}" /></div><div class="fgr"><label>适用定量</label><input id="gpSopSpecs" value="${esc(r.specs||"")}" /></div></div><div style="font-size:12px;color:#334155">已识别：浆线 <strong>${(r.lines||[]).length}</strong> ｜ 配比 <strong>${(r.ratios||[]).length}</strong> ｜ 注意 <strong>${(r.notices||[]).length}</strong> ｜ 客户指标 <strong>${(r.paperMachine?.customerSpecs||[]).length}</strong> ｜ 分析 <strong>${(r.analysis||[]).length}</strong> 块</div></div>`;
    pb.classList.remove("hidden"); return;
  }
  if(p.mode==="prod"){
    const LBL={speed:"网速",coat:"涂布",calender:"压光",press:"压榨线压",rod:"施胶棒",plyConc:"各层绝干",moisture:"水分",basisWt:"定量",thickness:"厚度",dryers:"烘缸温压",additives:"助剂",note:"备注"};
    const LLBL={pressure:"压榨",moisture:"水分",foldCD:"耐折CD",foldMD:"耐折MD",bond:"结合力",stiffCD:"挺度CD",stiffMD:"挺度MD",pickTop:"表强正",pickBot:"表强反",color:"色相"};
    const PLBL={layer:"层",ratio:"配比",dry:"绝干",wtFlow:"流量",jwHead:"上网浓度",currFreq:"电流",ph:"pH",alum:"硫酸铝",pid:"PID",rosin:"松香",blade:"刮刀",defoam:"消泡"};
    const RLBL={line:"浆线",pulp:"浆种",power:"功率",energy:"电耗",flow:"流量",csfStd:"CSF"};
    const kvTable=(obj,map)=>{
      const keys=Object.keys(obj||{}).filter(kk=>map[kk]&&String(obj[kk]||"").trim());
      if(!keys.length) return `<div style="font-size:11.5px;color:#b45309;padding:2px 0">原图该项未读到</div>`;
      return `<div class="tw"><table class="prt" style="width:100%;table-layout:fixed"><tbody>${keys.map(kk=>`<tr><td class="cc" style="width:36%"><strong>${esc(map[kk])}</strong></td><td style="white-space:normal;word-break:break-word">${esc(obj[kk])}</td></tr>`).join("")}</tbody></table></div>`;
    };
    const listTable=(rows,map,title)=>{
      const list=(rows||[]).filter(x=>x&&Object.keys(map).some(kk=>String(x[kk]||"").trim()));
      if(!list.length) return "";
      const keys=Object.keys(map).filter(kk=>list.some(x=>String(x[kk]||"").trim()));
      return `<div class="st prt" style="margin:9px 0 4px"><span>${title}</span></div><div class="tw"><table class="prt"><thead><tr>${keys.map(kk=>`<th>${esc(map[kk])}</th>`).join("")}</tr></thead><tbody>${list.map(x=>`<tr>${keys.map(kk=>`<td class="cc">${esc(x[kk]||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    const cards=p.items.map((it,idx)=>{
      const r=it.rec, rf=r.pulpLog?.refining||[], l=r.labResults||{}, pm=r.pmSummary||{};
      const tgt=all.find(x=>x.id===it.targetId)||null;
      const ck=tgt?chkMatch(tgt,r.date,r.grade):{ok:false,msg:"⚠️ 未匹配到工艺单，请手动选择"};
      const mtag=it.match&&it.match.auto?(it.match.reason?`（AI匹配：${esc(it.match.reason)}）`:""):"（手动指定）";
      const dupTip=it.dup?`<div class="mb w" style="margin:0 0 7px">⚠️ 该班次已存在于《${esc(it.dup.title)}》${it.dup.date?"（"+esc(it.dup.date)+"）":""}，不会重复入库：同一条记录只保留在一个工艺单中</div>`:(it.dupSame?`<div class="mb w" style="margin:0 0 7px">⚠️ 本次识别出重复班次，已自动取消勾选</div>`:"");
      const mtTip=it.mergeTarget?`<div class="mb ok" style="margin:0 0 7px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span>🔗 跨次自动合并：将与《${esc(it.mergeTarget.title)}》已有「${esc(it.mergeTarget.date)} ${esc(it.mergeTarget.shift)}」合并（${esc(it.mergeTarget.reason)}）</span><label style="font-size:11.5px;cursor:pointer"><input type="checkbox" ${it.mergeTarget.useMerge!==false?"checked":""} onchange="window._gaiPending.items[${idx}].mergeTarget.useMerge=this.checked" /> 合并补全</label></div>`:"";
      const insItems=(r.insightItems||[]).filter(x=>String(x||"").trim());
      const mgTip=(it.mergedCount>1)?`<div class="mb ok" style="margin:0 0 7px">🔗 同班次「制浆 + 纸机」共 ${it.mergedCount} 份已合并为 1 条（按原台账框架落位，结构不改）</div>`:"";
      const ins=insItems.length?`<div class="st prt" style="margin:9px 0 4px"><span>本班分析结论</span></div><ol class="acl" style="font-size:12.5px;line-height:1.68;padding-left:20px;margin:0">${insItems.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`:(String(l.shiftInsight||"").trim()?`<div style="font-size:12px;line-height:1.62;color:#0369a1;margin-top:6px"><strong>本班分析结论：</strong>${esc(l.shiftInsight)}</div>`:"");
      return `<div class="cbx" style="background:#fff;margin-bottom:9px;border-color:${it.dup?"#fca5a5":(it.mergeTarget?"#10b981":(tgt?"#93c5fd":"#f59e0b"))}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
          <label style="font-weight:700;color:var(--p);display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" ${it.checked?"checked":""} onchange="window._gaiPending.items[${idx}].checked=this.checked" /> 记录 #${idx+1}</label>
          <span class="${ck.ok?"bok":"bwn"}">${esc(ck.msg)}</span>
        </div>
        ${dupTip}${mtTip}${mgTip}
        <div class="fg3" style="margin-bottom:6px">
          <div class="fgr"><label>日期${r.dateGuessed?' <span style="color:#dc2626">⚠️原图未读到，请改</span>':""}</label><input style="${r.dateGuessed?"border-color:#dc2626;background:#fef2f2":""}" value="${esc(r.date)}" oninput="window._gaiPending.items[${idx}].rec.date=this.value;window._gaiPending.items[${idx}].rec.dateGuessed=0" /></div>
          <div class="fgr"><label>班别</label><input value="${esc(r.shift)}" oninput="window._gaiPending.items[${idx}].rec.shift=this.value" /></div>
          <div class="fgr"><label>纸种 / 节点</label><input value="${esc(r.grade)}" oninput="window._gaiPending.items[${idx}].rec.grade=this.value" /></div>
          <div class="fgr full"><label>归属工艺单 ${mtag}</label><select onchange="window._gaiPending.items[${idx}].targetId=this.value;window._gaiPending.items[${idx}].match={auto:false,reason:'手动指定'};renderGaiPreview()"><option value="" ${it.targetId?"":"selected"}>⚠️ 请选择归属工艺单（同分默认最新一张）</option>${all.map(sh=>`<option value="${esc(sh.id)}" ${sh.id===it.targetId?"selected":""}>[${esc(sh.date||"")}] ${esc(sh.title)} (${esc(sh.specs||"")})</option>`).join("")}</select></div>
        </div>
        <div class="st prt" style="margin:8px 0 4px"><span>一、纸机运行记录</span></div>
        ${kvTable(pm,LBL)}
        ${listTable(r.pmLayers,PLBL,`纸机各层（${(r.pmLayers||[]).length}）`)}
        ${listTable(rf,RLBL,`二、制浆记录（${rf.length} 线）`)}
        <div class="st prt" style="margin:9px 0 4px"><span>三、物性实测与结论</span></div>
        ${kvTable(l,LLBL)}
        ${ins}
      </div>`;
    }).join("");
    pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px"><strong style="color:var(--p)">🏭 识别到 ${p.items.length} 条记录（核对后点击确认入库）</strong><button class="btn pm" onclick="commitGaiPending()">✅ 确认入库并云同步</button></div>${cards}</div>`;
    pb.classList.remove("hidden");
  }
}

async function commitGaiPending(){
  const p=window._gaiPending; if(!p) return;
  try{
    if(p.mode==="sop"){
      const rec=p.rec;
      rec.category=cleanTxt($("gpSopCat")?.value)||rec.category||"未分类";
      rec.title=cleanTxt($("gpSopTitle")?.value)||rec.title;
      rec.date=normDate($("gpSopDate")?.value||rec.date);
      rec.specs=cleanTxt($("gpSopSpecs")?.value)||rec.specs;
      await dbPut(rec); all=sortSheets(await dbAll()); actId=rec.id; window._gaiPending=null;
      $("gPreviewBox").classList.add("hidden"); rSb(); swV("analysis"); autoP(); cls("gaiM");
      toast(`✅ 新工艺单《${rec.title}》已入库`); return;
    }
    if(p.mode==="prod"){
      const chosen=p.items.filter(x=>x.checked); if(!chosen.length) return alert("请至少勾选一条记录！");
      const noTg=chosen.filter(x=>!x.targetId||!all.some(s=>s.id===x.targetId));
      if(noTg.length) return alert(`有 ${noTg.length} 条记录还没有归属工艺单，请在预览里逐条选择后再入库（不会自动挂到最新工艺单）。`);
      const gd=chosen.filter(x=>x.rec&&x.rec.dateGuessed);
      if(gd.length&&!confirm(`有 ${gd.length} 条记录的日期在原图中未读到、当前显示的是今天。确定按此日期入库吗？（建议先在预览里改成正确日期）`)) return;
      let added=0, merged=0, skipped=0, lastSheet=null; const touched=new Map();
      for(const it of chosen){
        const r=it.rec, tg=all.find(x=>x.id===it.targetId); if(!tg) continue;
        r.date=normDateStrict(r.date)||normDate(r.date); r.dateGuessed=0; r.shift=normShift(r.shift);
        r.label=`${r.date.slice(5)} ${r.shift}${r.grade?" ("+r.grade.slice(0,12)+")":""}`;

        let mergedThis=false;
        if(it.mergeTarget&&it.mergeTarget.useMerge!==false){
          const mSh=all.find(x=>x.id===it.mergeTarget.sheetId)||tg;
          const mRec=(mSh.productionRecords||[]).find(x=>x.id===it.mergeTarget.recId)||(findDupRecord(r)?.rec);
          if(mRec){
            const pure={...r}; delete pure.insightItems;
            mergeProdRec(mRec,pure);
            if(p.craft&&p.craft.length) applyAiCraft(mSh,p.craft);
            mSh.updatedAt=Date.now(); await dbPut(mSh); lastSheet=mSh; merged++; mergedThis=true;
            const tk=touched.get(mSh.id)||{sheetId:mSh.id,recs:[]}; tk.recs.push(mRec); touched.set(mSh.id,tk);
          }
        }
        if(mergedThis) continue;

        const dupHit=findDupRecord(r);
        if(dupHit){
          const gap=prodGapInfo(dupHit.rec,r);
          if(gap.canMerge){
            const pure={...r}; delete pure.insightItems;
            mergeProdRec(dupHit.rec,pure);
            if(p.craft&&p.craft.length) applyAiCraft(dupHit.sheet,p.craft);
            dupHit.sheet.updatedAt=Date.now(); await dbPut(dupHit.sheet); lastSheet=dupHit.sheet; merged++;
            const tk=touched.get(dupHit.sheet.id)||{sheetId:dupHit.sheet.id,recs:[]}; tk.recs.push(dupHit.rec); touched.set(dupHit.sheet.id,tk);
            continue;
          }
          skipped++; continue;
        }

        const pure={...r}; delete pure.insightItems;
        tg.productionRecords=[{...pure,id:"rec-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),updatedAt:Date.now()},...(tg.productionRecords||[])];
        if(p.craft&&p.craft.length) applyAiCraft(tg,p.craft);
        tg.updatedAt=Date.now(); await dbPut(tg); lastSheet=tg; added++;
        const tk=touched.get(tg.id)||{sheetId:tg.id,recs:[]}; tk.recs.push(pure); touched.set(tg.id,tk);
      }
      window._gaiPending=null; $("gPreviewBox").classList.add("hidden");
      if(lastSheet){all=sortSheets(await dbAll());actId=lastSheet.id;rSb();swV("production",0);autoP();}
      let nCards=0;
      if((added||merged)&&touched.size) nCards=await prodAiBatchAnalysis([...touched.values()],p.tm);
      if($("gText"))$("gText").value="";
      if(nCards) swV("analysis");
      cls("gaiM");
      toast(`✅ 入库 ${added} 条${merged?`，合并补全 ${merged} 条`:""}${skipped?`，跳过 ${skipped} 条重复`:""}${nCards?`，已追加 ${nCards} 条综合分析`:""}`);
    }
  }catch(e){alert("写入失败："+e.message);}
}

/* [V16.8] 全部班次处理完后：跨班次综合分析 → 追加到该工艺单的预测分析页 */
async function prodAiBatchAnalysis(list,tm){
  const st=$("gSt"); let nCards=0;
  for(const t of (list||[])){
    const sheet=all.find(x=>x.id===t.sheetId); if(!sheet||!t.recs||!t.recs.length) continue;
    if(st) st.textContent="4/4 正在跨班次综合分析...";
    setRunProg(88,`4/4 已入库 ${t.recs.length} 个班次，正在综合分析《${sheet.title}》...`);
    let newCards=[];
    try{
      const {key}=getActiveAiCfg();
      if(key){
        const brief={
          title:sheet.title,specs:sheet.specs,
          lines:(sheet.lines||[]).map(l=>({浆线:l.name,原料:l.furnish,游离度:l.csf})),
          ratios:(sheet.ratios||[]).map(r=>({层:r.layer,规格:r.spec,配比:r.formula})),
          notices:sheet.notices||[],
          pmStd:{网速:sheet.paperMachine&&sheet.paperMachine.speed,客户指标:sheet.paperMachine&&(sheet.paperMachine.customerSpecs||[]).map(c=>({客户:c.customer,指标:c.indicators,红线:c.keyPoint}))},
          shifts:t.recs.map(r=>({日期:r.date,班次:r.shift,纸种:r.grade,纸机:r.pmSummary,各层:r.pmLayers,制浆:r.pulpLog&&r.pulpLog.refining,物性:r.labResults}))
        };
        const p=`这是造纸厂生产台账的跨班次综合复盘任务。你是资深造纸工艺总工。请通读本次录入的全部班次记录，并对照工艺单标准，输出三类结论：①各班次实际遇到的问题（现象+直接原因）；②按当前趋势接下来大概率会发生的问题（含判断依据）；③实测指标中不满足工艺单标准、必须整改的项（写明指标现状、标准值、整改动作）。
【硬性规则】
1. 只依据给定数据分析，看不清或没有的数据不要编造。
2. 每条一句话，按"现象→原因→措施"写清，条间用换行分隔。
3. 纯文本禁止 markdown、星号、井号与列表符号。
4. 只输出纯 JSON 对象：{"cards":[{"type":"risk","title":"⚠️ 本次各班次遇到的问题","items":[]},{"type":"linkage","title":"🔮 后续可能发生的问题预测","items":[]},{"type":"control","title":"📏 不达工艺单标准需整改的指标","items":[]}]}
数据：${JSON.stringify(brief)}`;
        const txt=await callGai(p,[],{expectJson:true,think:"MEDIUM"});
        const j=parseJson(txt), arr=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
        const types=["risk","linkage","control","engine","field"];
        newCards=arr.map(c=>({type:types.indexOf(c&&c.type)>=0?c.type:"risk",title:cleanTxt(c&&c.title),items:cleanList(c&&c.items),createdAt:tm})).filter(c=>c.items.length);
      }else{
        const da=deepAudit(sheet);
        newCards=[
          {type:"risk",title:"⚠️ 本次各班次遇到的问题（本地引擎）",items:da.predict.slice(0,5),createdAt:tm},
          {type:"control",title:"📏 不达工艺单标准需整改的指标（本地引擎）",items:da.chem.slice(0,3),createdAt:tm}
        ].filter(c=>c.items.length);
      }
    }catch(e){
      try{
        const da=deepAudit(sheet);
        newCards=[{type:"risk",title:"⚠️ 本次各班次遇到的问题（本地引擎兜底）",items:da.predict.slice(0,5),createdAt:tm}].filter(c=>c.items.length);
      }catch(e2){ newCards=[]; }
    }
    if(!newCards.length) continue;
    sheet.analysis=[...newCards,...(sheet.analysis||[])];
    sheet.updatedAt=Date.now(); await dbPut(sheet); nCards+=newCards.length;
  }
  if(nCards){ all=sortSheets(await dbAll()); rSb(); try{rWs();}catch(e){} autoP(); setRunProg(100,"✅ 识别入库与综合分析全部完成"); }
  return nCards;
}

async function runGai(){
  const md=$("gMode").value, b=$("gRunB"), st=$("gSt"), lb="gLogBox";
  if(md!=="ask"&&!gImgs.length) return alert("请先上传、拖入或粘贴图片");
  hideGaiErr();
  if($("gPreviewBox")){$("gPreviewBox").classList.add("hidden");$("gPreviewBox").innerHTML="";}
  window._gaiPending=null; b.disabled=1; $(lb).innerHTML=""; st.textContent="分析中...";
  const extra=cleanTxt($("gText")?$("gText").value:"");
  const extraLine=extra?`\n【用户补充文字信息（冲突时以本段为准）】：${extra}`:"";
  const t0=Date.now();

  try{
    const {mod}=getActiveAiCfg(), td=todayStr(), tm=nowStr(), statusCb=(pct,msg)=>setRunProg(pct,msg);
    if(md==="ask"){
      const cur=all.find(x=>x.id===actId)||null;
      setRunProg(25,"1/2 正在分析诊断...");
      const p=`这是造纸工业厂内生产工艺分析任务。你是资深造纸工艺总工。当前参考工艺单：${cur?JSON.stringify({title:cur.title,specs:cur.specs,lines:cur.lines,ratios:cur.ratios,notices:cur.notices}):"无"}。${extraLine}\n请给出针对性的成因排查与可执行调机方案（纯文本分段）。`;
      const ans=await callGai(p,gImgs,{expectJson:false,think:"LOW",onStatus:statusCb});
      setRunProg(100,`✅ 诊断完成 (${((Date.now()-t0)/1000).toFixed(1)}s)`);
      const pb=$("gPreviewBox");
      pb.innerHTML=`<div style="border:1.5px solid #0284c7;background:#f8fafc;border-radius:8px;padding:10px"><strong style="color:var(--p)">🩺 AI 工艺诊断结论</strong><div style="white-space:pre-wrap;font-size:12.5px;line-height:1.65;margin-top:6px;background:#fff;padding:9px;border-radius:6px;border:1px solid #e2e8f0">${esc(cleanTxt(ans))}</div></div>`;
      pb.classList.remove("hidden"); st.textContent="✅ 完成"; return;
    }

    setRunProg(12,"1/4 正在高清预处理图片...");
    addLog(lb,`加载 ${gImgs.length} 张图片，全局模型：${mod}`);

    if(md==="sop"){
      const p=`这是造纸工业厂内工艺标准数字化归档任务。你是资深造纸总工。请完整读取图片中的表格、重点标注与手写内容(多张图合并为同一份工艺单)，并做工程解析。
【硬性规则】
1. 只填图片中真实可见内容，看不清或没有一律输出 ""，严禁编造。
2. 无年份时 date 输出 "${td}"，禁止推测往年。
3. 纯文本禁止 markdown、星号、井号、连字符列表符号。
4. 只输出纯 JSON 对象。${extraLine}
输出严格JSON：{"category":"","title":"","subtitle":"","date":"YYYY-MM-DD","specs":"","certTag":"","lines":[{"name":"","furnish":"","csf":"","note":"","highlight":false}],"ratios":[{"layer":"","spec":"","formula":"","actual":""}],"notices":[],"transitionAlerts":[],"paperMachine":{"enabled":true,"title":"","speed":"","customerSpecs":[{"customer":"","craft":"","indicators":"","keyPoint":""}],"layerWeights":[{"spec":"","top":"","mid":"","core":"","bot":"","spray":""}],"wetEndChem":[{"name":"","spec":"","note":""}],"wireCoating":[{"item":"","val":""}],"precautions":[]},"craftFields":[{"item":"","value":"","note":""}],"analysis":[{"type":"engine","title":"1. 配方纤维穿透与游离度验算","items":[]},{"type":"linkage","title":"2. 网部、压榨、涂布与干燥联动调控","items":[]},{"type":"control","title":"3. 湿部化工添加时机与过量风险","items":[]},{"type":"risk","title":"4. 潜在纸病预测与高危质量风险","items":[]},{"type":"field","title":"5. 车间转产清线与交接班建议","items":[]}]}`;
      const txt=await callGai(p,gImgs,{expectJson:true,think:"MEDIUM",onStatus:statusCb});
      const parsed=parseJson(txt);
      parsed.date=normDate(parsed.date);
      parsed.category=cleanTxt(parsed.category); parsed.title=cleanTxt(parsed.title)||`工艺单 ${parsed.date}`;
      parsed.subtitle=cleanTxt(parsed.subtitle); parsed.specs=cleanTxt(parsed.specs); parsed.certTag=cleanTxt(parsed.certTag);
      parsed.lines=(Array.isArray(parsed.lines)?parsed.lines:[]).map(l=>({...l,name:cleanTxt(l.name),furnish:cleanTxt(l.furnish),csf:cleanTxt(l.csf),note:cleanTxt(l.note)}));
      parsed.ratios=(Array.isArray(parsed.ratios)?parsed.ratios:[]).map(r=>({...r,layer:cleanTxt(r.layer),spec:cleanTxt(r.spec),formula:cleanTxt(r.formula),actual:cleanTxt(r.actual)}));
      parsed.notices=cleanList(parsed.notices); parsed.transitionAlerts=cleanList(parsed.transitionAlerts);
      parsed.analysis=(Array.isArray(parsed.analysis)?parsed.analysis:[]).map(c=>({...c,type:c.type||"field",title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
      const craft=Array.isArray(parsed.craftFields)?parsed.craftFields:[]; delete parsed.craftFields;
      const thumb=await prepImgForAi(gImgs[0],1600,0.85);
      const rec={...parsed,id:"sop-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),imageData:thumb||"",userInput:extra,updatedAt:Date.now()};
      applyAiCraft(rec,craft);
      window._gaiPending={mode:"sop",rec,tm};
      setRunProg(100,`4/4 ✅ 识别完成 (${((Date.now()-t0)/1000).toFixed(1)}s)，请核对后确认入库`);
      st.textContent="待确认入库"; renderGaiPreview();
    }

    if(md==="prod"){
      if(!all.length) throw new Error("请先导入或创建标准工艺单");
      const refCtx=buildRefSheetsCtx(), selTarget=$("gProdTarget").value;
      const mkProdPrompt=(idxTxt)=>`这是造纸工业厂内车间生产记录归档任务。你是造纸统计审核员，请逐张读完图片中的手写纸机或制浆生产记录（${idxTxt}）。
【关键防错规则】
1. 一次给出多张图片时必须把每张都读完、逐张逐块输出，一张都不能漏；一页纸常上下包含2个独立表单，必须逐块单独输出，严禁合并或漏掉下半张。
1.1 制浆表与纸机表是同一天同一班次的两份记录，请各自作为一条独立记录输出，不要自行合并（系统会按日期+班次自动并作一条）。
2. 制浆表的浆线(化针/化阔/机针/机阔/损纸/面浆/底浆)必须放入 pulpLog.refining；纸机表的(面/衬/芯/底)放入 pmLayers，每层给出 layer(层名)、ratio(配比)、dry(绝干)、wtFlow(流量)、currFreq(电流)、ph、rosin(松香)、blade(刮刀) 等图中真实可见字段。
2.1 【面/衬层数规则】先判断这张纸是三网还是四网：三网纸的「面」和「衬」是同一层，只输出一行 layer 写「衬」，把面上读到的东西合进这一行，不要再单列「面」；四网纸（面、衬两处各自都有配比/绝干/流量数据）才把「面」「衬」分开写两行。拿不准就看原图表格里到底有几个带数据的层行，按行数输出，不许多造行、不许合并真实存在的两层。
3. 留意手写笔迹中部分记录员把数字"9"写成近似字母"P"(如P0→90、P4.0→94.0、2P→29)，请结合上下文合理辨识。
4. 若厚度格写有 m/min 车速，填入 pmSummary.speed；"各层绝干"填入 pmSummary.plyConc；"T/U/F/B"写入 pulpLog.ratioTimeline；"成纸色相"正反两行写清。
5. 【日期铁律】只转录图片中真实出现的年月日，逐块独立判断。图中只写月/日(如 12.25、12/25、12月25日、25/12)，必须保留该月日、年份按 ${td.slice(0,4)} 年补全后输出 "YYYY-MM-DD"，严禁替换成今天；同时把图中日期原样抄进 dateRaw。只有整块表单彻底没有日期时，才令 date 与 dateRaw 都为 ""，不得猜测。
6. 【完整性铁律】pmSummary / pmLayers / pulpLog.refining / labResults 四块必须齐全输出，每个字段都要给出，图中没有的写 ""，禁止整块省略、禁止只输出部分字段；但严禁编造，空白字段不得填推测值。
7. shiftInsight 写成 3-5 条，每条一行、条间用换行分隔，按"现象→原因→措施"完整表述；纯文本禁止 markdown 与列表符号。
8. 只输出纯 JSON 对象：{"records":[{"categoryHint":"","label":"","date":"YYYY-MM-DD","dateRaw":"","shift":"","grade":"","pmSummary":{"speed":"","coat":"","calender":"","press":"","rod":"","plyConc":"","moisture":"","basisWt":"","thickness":"","dryers":"","additives":"","note":""},"pmLayers":[{"layer":"","ratio":"","dry":"","wtFlow":"","jwHead":"","currFreq":"","ph":"","alum":"","pid":"","rosin":"","blade":"","defoam":""}],"pulpLog":{"ratioTimeline":[],"refining":[{"line":"","pulp":"","power":"","energy":"","flow":"","csfStd":""}]},"labResults":{"pressure":"","moisture":"","foldCD":"","foldMD":"","bond":"","stiffCD":"","stiffMD":"","pickTop":"","pickBot":"","color":"","shiftInsight":""}}],"craftFields":[{"item":"","value":"","note":""}]}
【本厂参考工艺单】：\n${refCtx}${extraLine}`;

      let rawList=[], craft=[];
      const batchOut=[];
      const sendImgs=async(imgs,start,tagPfx)=>{
        if(!imgs.length) return;
        const tag=imgs.map((_,k)=>`第${start+k+1}张`).join("、");
        try{
          const txt=await callGai(mkProdPrompt(`本次共 ${imgs.length} 张（${tag}），请把全部图片中的表单逐块读完并全部输出`),imgs,{expectJson:true,think:"MEDIUM",onStatus:(pct,msg)=>setRunProg(pct<0?-1:18+Math.round(Math.min(1,(start+imgs.length)/gImgs.length)*62),`${tagPfx} ${msg}`)});
          batchOut.push({txt,tag});
        }catch(e){
          if(imgs.length<=1) throw e;
          addLog(lb,`${tagPfx} 单次提交被接口拒绝（${e.message}），自动拆分重试`);
          const mid=Math.ceil(imgs.length/2);
          await sendImgs(imgs.slice(0,mid),start,tagPfx+"·前段");
          await sendImgs(imgs.slice(mid),start+mid,tagPfx+"·后段");
        }
      };
      setRunProg(18,`2/4 正在同时识别 ${gImgs.length} 张图片（全部一次提交，不设张数上限）...`);
      addLog(lb,`共 ${gImgs.length} 张图片，一次性全部提交识别（不设张数上限）`);
      await sendImgs(gImgs,0,"识别中");
      batchOut.forEach(rr=>{
        try{
          const parsed=parseJson(rr.txt);
          const one=(Array.isArray(parsed)?parsed:(Array.isArray(parsed.records)?parsed.records:[parsed])).filter(r=>r&&(r.date||r.shift||r.label||r.grade||r.pmSummary||r.pulpLog||r.labResults));
          addLog(lb,`${rr.tag} 识别出 ${one.length} 条记录`);
          rawList=rawList.concat(one);
          if(Array.isArray(parsed.craftFields)) craft=craft.concat(parsed.craftFields);
        }catch(e){ addLog(lb,`${rr.tag} 结果解析失败：${e.message}`); }
      });
      if(!rawList.length) throw new Error("未识别到有效班次记录");
      const mergeMap=new Map(), mergeCnt=new Map(), mergedRecs=[];
      rawList.map(raw=>normRec(raw,tm,extra)).forEach(rec=>{
        const k=aiRecKey(rec);
        if(!k||k.charAt(0)==="|"){ mergedRecs.push(rec); return; }
        const hit=mergeMap.get(k);
        if(!hit){ mergeMap.set(k,rec); mergeCnt.set(rec,1); mergedRecs.push(rec); return; }
        mergeProdRec(hit,rec); mergeCnt.set(hit,(mergeCnt.get(hit)||1)+1);
      });
      if(mergeCnt.size) addLog(lb,`同班次两表已合并 ${[...mergeCnt.values()].filter(v=>v>1).length} 条（制浆+纸机并作一条）`);
      const items=mergedRecs.map(rec=>{
        const mm=selTarget==="__auto__"?smartMatchSheet(rec):{sheet:all.find(x=>x.id===selTarget)||null,score:999,reason:"手动指定"};
        const tg=mm.sheet||null;
        return {checked:true,rec,targetId:tg?tg.id:"",mergedCount:mergeCnt.get(rec)||1,match:{score:mm.score||0,reason:mm.reason||"",auto:selTarget==="__auto__"}};
      });
      const seenKeys=new Set();
      items.forEach(it=>{
        const dup=findDupRecord(it.rec);
        if(dup){
          const gap=prodGapInfo(dup.rec,it.rec);
          if(gap.canMerge){
            it.checked=true;
            it.mergeTarget={sheetId:dup.sheet.id,recId:dup.rec.id,title:dup.sheet.title,date:dup.rec.date,shift:dup.rec.shift,reason:gap.reason,useMerge:true};
            it.targetId=dup.sheet.id;
          }else{
            it.checked=false;
            it.dup={sheetId:dup.sheet.id,title:dup.sheet.title,date:dup.sheet.date||""};
            if(!it.targetId) it.targetId=dup.sheet.id;
          }
        }else if(it.targetId){
          const near=findNearComplementary(it.rec,it.targetId);
          if(near) it.mergeTarget={sheetId:near.sheet.id,recId:near.rec.id,title:near.sheet.title,date:near.rec.date,shift:near.rec.shift,reason:near.reason,useMerge:true};
        }
        const kk=aiRecKey(it.rec);
        if(seenKeys.has(kk)){ it.checked=false; it.dupSame=1; } else seenKeys.add(kk);
      });
      items.sort((a,b)=>b.rec.date.localeCompare(a.rec.date)||shiftRank(b.rec.shift)-shiftRank(a.rec.shift));

      window._gaiPending={mode:"prod",items,craft,tm};
      setRunProg(100,`4/4 ✅ 识别 ${items.length} 条 (${((Date.now()-t0)/1000).toFixed(1)}s)，请核对后确认入库`);
      st.textContent=`待确认 (${items.length}条)`; renderGaiPreview();
    }
  }catch(e){setRunProg(0,"❌ 识别中断");addLog(lb,"❌ 错误："+e.message);st.textContent="❌ 失败";showGaiErr(e);}finally{b.disabled=0;}
}

async function reanalyzeSheet(){
  const s=all.find(x=>x.id===actId); if(!s) return;
  const tm=nowStr(), btn=$("reanaBtn"); if(btn){btn.disabled=1;btn.textContent="⏳ 更新分析中...";}
  try{
    const {key}=getActiveAiCfg();
    let newCards=[];
    if(key){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,productionRecords:(s.productionRecords||[]).slice(0,4)};
      const p=`这是造纸工业工艺复盘分析。根据工艺单和最新生产记录做综合研判，严格输出纯JSON对象:{"cards":[{"type":"prod-cmp","title":"AI复盘：工艺与实测偏差","items":["..."]},{"type":"risk","title":"AI评估：纸病与化工风险","items":["..."]}]}。数据：${JSON.stringify(clean)}`;
      const txt=await callGai(p,[],{expectJson:true,think:"LOW"});
      const j=parseJson(txt), arr=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
      newCards=arr.map(c=>({...c,title:cleanTxt(c.title),items:cleanList(c.items),createdAt:tm}));
    }else{
      const da=deepAudit(s);
      newCards=[{type:"risk",title:"本地重新评估：实时纸病与化工快照",createdAt:tm,items:[...da.predict,...da.chem.slice(0,2)]}];
    }
    const old=(s.analysis||[]).map(c=>({...c,createdAt:c.createdAt||(s.date||"历史分析")}));
    s.analysis=[...newCards,...old]; s.updatedAt=Date.now();
    await dbPut(s); all=sortSheets(await dbAll()); rWs(); autoP(); toast(`✅ 已追加 ${tm} 新分析`);
  }catch(e){alert("更新分析失败："+e.message);}finally{if(btn){btn.disabled=0;btn.textContent="🔄 AI更新分析";}}
}

let tmpRoleCards=[];
function openRole(){
  if(!all.length) return alert("请先导入或新建工艺单！");
  $("roleSheetSel").innerHTML=all.map(s=>`<option value="${esc(s.id)}">[${esc(s.date||"")}] ${esc(s.title)}</option>`).join("");
  if(actId) $("roleSheetSel").value=actId;
  $("roleLogBox").innerHTML=""; $("roleLogBox").classList.add("hidden");
  const mBody=$("roleM").querySelector(".mdb");
  if(mBody&&!$("roleCfgStrip")){
    const st=document.createElement("div"); st.id="roleCfgStrip"; st.className="fpb"; st.style.justifyContent="space-between";
    st.innerHTML=`<span id="roleCurModTxt" style="font-size:12px"></span><button class="btn p" style="padding:3px 9px" onclick="openAiCfg()">🔑 切换模型</button>`;
    mBody.prepend(st);
  }
  refreshAiBadges(); runRoleLocal(); $("roleM").classList.remove("hidden");
}
function rRolePreview(){runRoleLocal();}
function runRoleLocal(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s)return;
  const da=deepAudit(s), recs=s.productionRecords||[], latest=recs[0];
  tmpRoleCards=[
    {type:"engine",title:"1. 碎浆与配浆工（投料选浆岗）",items:[...(s.lines||[]).slice(0,3).map(l=>`${l.name}投料：${l.furnish}（${l.note||"按单投料"}）`),...(s.ratios||[]).map(r=>`${r.layer}(${r.spec||"通用"})：${r.formula}`)]},
    {type:"control",title:"2. 磨浆工（盘磨游离度岗）",items:[...(s.lines||[]).map(l=>`${l.name}控 ${l.csf}`),...(da.pulp.slice(0,2))]},
    {type:"linkage",title:"3. 湿部化工操作工（施胶/喷淋/助剂岗）",items:da.chem},
    {type:"field",title:"4. 纸机网部、压榨、涂布与干燥岗",items:[`适用定量：${s.specs||"—"}；${s.paperMachine?.speed?"车速："+s.paperMachine.speed:"严控浆网速比波动"}`,...(s.paperMachine?.wireCoating||[]).map(w=>`${w.item}：${w.val}`),...(s.paperMachine?.precautions||[]).slice(0,3)]},
    {type:"risk",title:"5. 物检化验、复卷分切与当班班长",items:[...(latest?[`最新班次(${latest.date} ${latest.shift})实测提示：${latest.labResults?.shiftInsight||"关注物检波动"}`]:[]),...da.predict.slice(0,3)]}
  ];
  $("roleOut").innerHTML=tmpRoleCards.map(c=>`<div class="ac ${c.type}"><h4>${esc(c.title)}</h4><ul>${c.items.map(i=>`<li>${i}</li>`).join("")}</ul></div>`).join("");
}
async function runRoleAi(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s)return;
  const lb="roleLogBox", btn=$("roleAiBtn"); btn.disabled=1; $(lb).innerHTML="";
  try{
    const {mod}=getActiveAiCfg();
    addLog(lb,`汇总《${s.title}》工艺与最近生产记录（全局模型：${mod}）...`);
    const clean={title:s.title,category:s.category,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProd:(s.productionRecords||[]).slice(0,2)};
    const p=`你是造纸厂长。根据工艺单和生产记录拆解车间各岗位重点与防错方向。严格输出纯JSON对象:{"cards":[{"type":"engine","title":"1. 碎浆配浆岗","items":[]},{"type":"control","title":"2. 磨浆盘磨岗","items":[]},{"type":"linkage","title":"3. 湿部化工岗","items":[]},{"type":"field","title":"4. 网部压榨干燥涂布岗","items":[]},{"type":"risk","title":"5. 物检复卷与班长统筹岗","items":[]}]}。数据：${JSON.stringify(clean)}`;
    const txt=await callGai(p,[],{expectJson:true,think:"LOW"});
    const j=parseJson(txt); tmpRoleCards=Array.isArray(j)?j:(Array.isArray(j.cards)?j.cards:[]);
    addLog(lb,"✅ 岗位分析生成完成！");
    $("roleOut").innerHTML=tmpRoleCards.map(c=>`<div class="ac ${esc(c.type||'engine')}"><h4>${esc(c.title)}</h4><ul>${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
  }catch(e){addLog(lb,"❌ 失败："+e.message); alert("AI 岗位分析失败："+e.message);}finally{btn.disabled=0;}
}
async function saveRoleToSheet(){
  const s=all.find(x=>x.id===$("roleSheetSel").value); if(!s||!tmpRoleCards.length)return;
  const tm=nowStr();
  const cleanCards=tmpRoleCards.map(c=>({type:c.type||"field",title:`👷 ${cleanTxt(c.title)}`,createdAt:tm,items:cleanList(c.items)}));
  s.analysis=[...cleanCards,...(s.analysis||[])]; s.updatedAt=Date.now();
  await dbPut(s); all=sortSheets(await dbAll()); actId=s.id; cls("roleM"); swV("analysis"); autoP(); toast("✅ 岗位分析已写入并云同步");
}

/* ============ 💬 手机端大空间 AI 顾问 ============ */
function getChats(){try{return JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]");}catch(e){return [];}}
function svChats(l){localStorage.setItem("sop_chat_sessions",JSON.stringify(l));}
let curChatId=localStorage.getItem("sop_cur_chat")||"", chatKeepCtx=localStorage.getItem("sop_chat_ctx")==="1", chatOptOpen=false;
function ensureChat(){
  let cs=getChats();
  if(!cs.length){cs=[{id:"ch-"+Date.now(),title:"默认咨询",updatedAt:Date.now(),msgs:[]}];svChats(cs);}
  if(!cs.some(x=>x.id===curChatId)){curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);}
  return cs;
}
function newChatSess(){const cs=getChats(),id="ch-"+Date.now();cs.unshift({id,title:"对话 "+new Date().toTimeString().slice(0,5),updatedAt:Date.now(),msgs:[]});svChats(cs);curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();autoP();}
function selChatSess(id){curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();}
function delChatSess(id,e){if(e)e.stopPropagation();let cs=getChats();if(cs.length<=1)return toast("至少保留一个对话",1);cs=cs.filter(x=>x.id!==id);svChats(cs);curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",id);rWs();autoP();}
function onChatSheetChange(val){chatSheetId=val;rWs();}
function togChatCtx(v){chatKeepCtx=!!v;localStorage.setItem("sop_chat_ctx",v?"1":"0");}
function togChatOpt(){chatOptOpen=!chatOptOpen;$("chatOptDrawer")?.classList.toggle("hidden",!chatOptOpen);}
function rdChatImgs(e){readImgsProg(e.target.files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));e.target.value="";}
function quickAsk(txt){const inp=$("chatInput");if(inp){inp.value=txt;sendChat();}}
function copyChatMsg(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], m=cur.msgs[idx]; if(!m) return;
  const txt=m.struct?([m.struct.conclusion,...(m.struct.sections||[]).map(s=>`【${s.title}】\n${(s.items||[]).join("\n")}`)].filter(Boolean).join("\n\n")):m.text;
  navigator.clipboard?.writeText(txt).then(()=>toast("📋 已复制")).catch(()=>alert(txt));
}
function saveChatToMem(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], m=cur.msgs[idx]; if(!m) return;
  const txt=m.struct?([m.struct.conclusion,...(m.struct.sections||[]).map(s=>`【${s.title}】\n${(s.items||[]).map(i=>"- "+i).join("\n")}`)].filter(Boolean).join("\n\n")):m.text;
  if(typeof quickSaveMem==="function") quickSaveMem(m.qRef||"AI顾问建议","AI顾问笔记",txt);
}

/* ============ 钩子：统一云同步 AI Key + 更多菜单 + 整页滚动切换 ============ */
(function hookGlobalAiAndSync(){
  const origRws=window.rWs, origMk=window.mkBundle, origApply=window.applyBundle, origOpenCl=window.openCl;
  window.rWs=function(){
    const ic=(cView==="chat");
    document.documentElement.classList.toggle("in-chat",ic);
    document.body.classList.toggle("in-chat",ic);
    if(!ic) window.scrollTo(0,0);
    return origRws();
  };
  const mm=$("moreMenu");
  if(mm&&!$("moreAiCfgBtn")){
    const b=document.createElement("button");
    b.id="moreAiCfgBtn"; b.textContent="🔑 全局AI模型与Key设置";
    b.onclick=()=>openAiCfg();
    mm.insertBefore(b,mm.children[1]||null);
  }
  window.mkBundle=function(sheets,src){
    const bd=origMk(sheets,src);
    if(getAiSyncOpt().enabled){
      const pin=getAiSyncOpt().pin, enc=localStorage.getItem("sop_gai_cfg_enc");
      if(pin&&enc){try{bd.aiCfgEnc=JSON.parse(enc);}catch(_){}}
      else{
        const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
        if(cfg.key||(cfg.keys&&Object.keys(cfg.keys).length)||cfg.aiProxy) bd.aiCfg=cfg;
      }
    }
    return bd;
  };
  window.applyBundle=async function(data,syncPlugins){
    const res=await origApply(data,syncPlugins);
    if(data&&data.__bundle&&getAiSyncOpt().enabled){
      if(data.aiCfgEnc){
        let pin=getAiSyncOpt().pin;
        if(!pin){
          pin=prompt("检测到云端有加密的 AI Key 备份，请输入解密口令（点取消可跳过）：")||"";
          if(pin) localStorage.setItem("sop_ai_sync_pin",pin);
        }
        if(pin){
          try{const dec=await decAiCfg(data.aiCfgEnc,pin);mergeAiCfg(dec);}
          catch(e){toast("⚠ AI Key 解密口令有误，可在【☁️ 云同步】重设口令",1);}
        }
      }else if(data.aiCfg) mergeAiCfg(data.aiCfg);
    }
    return res;
  };
  window.openCl=function(){origOpenCl();renderClAiSyncBox();};
})();

function renderChatView(){
  document.documentElement.classList.add("in-chat");
  document.body.classList.add("in-chat");
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], ac=getActiveAiCfg();
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null, adoptTarget=bindS||all.find(x=>x.id===actId)||null;

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 5px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sessOpts=cs.map(c=>`<option value="${esc(c.id)}" ${c.id===cur.id?"selected":""}>💬 ${esc(c.title)}</option>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单 —</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 ${esc(x.title)}</option>`).join("");

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我${m.sheetTitle?` · 📎${esc(m.sheetTitle)}`:""}${m.imgCount?` · 📷${m.imgCount}`:""}</div><div class="cmsg user"><div>${esc(m.text)}</div>${(m.imgs&&m.imgs.length)?`<div class="cmsg-imgs">${m.imgs.map(u=>`<img src="${u}" />`).join("")}</div>`:""}</div></div>`;
    const body=m.struct?`${aiStructHtml(m.struct)}<span class="ai-tag">· 已结构化${m.ms?` · ${(m.ms/1000).toFixed(1)}s`:""}</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai">${body}<div class="cmsg-act"><button class="btn" style="padding:3px 7px" onclick="copyChatMsg(${i})">📋 复制</button><button class="btn pu" style="padding:3px 7px" onclick="saveChatToMem(${i})">🧠 存记忆</button>${m.adopted?`<span class="bok">✅ 已写入《${esc(m.adoptedTo)}》</span>`:(m.dismissed?"":`${adoptTarget?`<button class="btn pm" style="padding:3px 7px" onclick="adoptChat(${i})">✅ 写入《${esc(adoptTarget.title)}》</button>`:""}<button class="btn" style="padding:3px 7px" onclick="dismissChat(${i})">🙈</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:24px 12px;color:#64748b"><h3 style="color:var(--p);margin-bottom:6px">💬 AI 造纸工艺顾问</h3><p style="font-size:12px;line-height:1.7">顶部可选工艺单，点右上 <strong>⚙️ 选项</strong> 可切换全局模型/Key、开启3轮上下文或快捷提问。</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用全局模型 <strong>${esc(ac.mod)}</strong> 分析中...</div></div>`;

  const quickChips=`<button class="qchip" onclick="quickAsk('根据当前工艺单和最近生产数据，预测下班风险并给出调机措施')">🔮 预测下班风险</button><button class="qchip" onclick="quickAsk('对比最近两班实际生产参数波动原因和调整顺序')">📊 对比两班波动</button><button class="qchip" onclick="quickAsk('整理本班交接重点与红线清单')">📝 交接要点</button><button class="qchip" onclick="quickAsk('耐折不足、表面掉粉、分层怎么按优先级调机？')">⚙️ 调机优先级</button>`;
  const showDrawer=chatOptOpen||(window.innerWidth>900&&!cur.msgs.length);

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <select class="chat-sess-sel" onchange="selChatSess(this.value)">${sessOpts}</select>
        <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)">${sheetOpts}</select>
        <button class="btn a" style="padding:4px 8px" onclick="newChatSess()" title="新建对话">+新</button>
        <button class="btn" style="padding:4px 8px" onclick="togChatOpt()">⚙️ 选项</button>
      </div>
      <div class="chat-opt-drawer ${showDrawer?"":"hidden"}" id="chatOptDrawer">
        <div class="chat-opt-row">
          <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" ${chatKeepCtx?"checked":""} onchange="togChatCtx(this.checked)" />带上下文(3轮)</label>
          <button class="btn p" id="chatAiModBtn" style="padding:3px 8px" onclick="openAiCfg()">🤖 ${esc(ac.mod)}${ac.key?"":" (未填Key)"}</button>
          <button class="btn d" style="padding:3px 7px" onclick="delChatSess('${esc(cur.id)}')">🗑️ 删会话</button>
        </div>
        <div class="chat-quick-bar">${quickChips}</div>
      </div>
      <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
      <div class="chat-in">
        <div class="prog-wrap hidden" id="chatUpProg" style="margin-top:0"><div class="prog-bar" id="chatUpBar"></div><span id="chatUpTxt">0%</span></div>
        ${chatImgs.length?`<div class="chat-imgs">${chatImgs.map((u,i)=>`<img src="${u}" style="height:42px;border:1px solid var(--bd);border-radius:6px;flex-shrink:0" onclick="chatImgs.splice(${i},1);rWs()" title="点击删除" />`).join("")}</div>`:""}
        <div class="chat-composer">
          <textarea id="chatInput" rows="1" placeholder="输入造纸问题，或上传现场图片..." oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,84)+'px'" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0">
            <input type="file" id="chatImgIn" accept="image/*" multiple class="hidden" onchange="rdChatImgs(event)" />
            <button class="btn" style="padding:6px 8px" onclick="$('chatImgIn').click()" title="传图">📷${chatImgs.length?"("+chatImgs.length+")":""}</button>
            <button class="btn ai" style="padding:6px 12px" onclick="sendChat()">${chatBusy?"...":"发送"}</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  bindDrop("chatDropZone",fs=>readImgsProg(fs,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150)));
  const box=$("chatMsgsBox"); if(box) box.scrollTop=box.scrollHeight;
}

async function sendChat(){
  if(chatBusy)return;
  const q=$("chatInput").value.trim(); if(!q&&!chatImgs.length)return toast("请输入问题或附图",1);
  const {key,bucket}=getActiveAiCfg();
  if(!key){openAiCfg();return alert(`请先配置 ${bucket} 的 API Key！`);}
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  if(cur.msgs.length===0&&q) cur.title=q.slice(0,14);
  const thumbs=await Promise.all(chatImgs.slice(0,3).map(u=>prepImgForAi(u,480,0.7)));
  cur.msgs.push({role:"user",text:q||"（分析附图）",sheetTitle:s?.title||"",imgCount:chatImgs.length,imgs:thumbs});
  cur.updatedAt=Date.now(); svChats(cs); chatBusy=true; rWs();

  const t0=Date.now();
  try{
    let ctxStr="";
    if(s){
      const clean={title:s.title,category:s.category,date:s.date,specs:s.specs,lines:s.lines,ratios:s.ratios,notices:s.notices,paperMachine:s.paperMachine,latestProduction:(s.productionRecords||[]).slice(0,3)};
      ctxStr=`\n【附带工艺与最近3班生产数据】：${JSON.stringify(clean)}`;
    }
    let histCtx="";
    if(chatKeepCtx&&cur.msgs.length>1){
      const recent=cur.msgs.slice(-7,-1).map(m=>`${m.role==="user"?"用户":"AI"}: ${cleanTxt(m.text).slice(0,220)}`).join("\n");
      if(recent) histCtx=`\n【最近对话上下文】：\n${recent}`;
    }
    const prompt=`这是造纸工业工程咨询对话。你是资深造纸制浆与抄纸工艺总工。请针对提问给出专业可落地建议，严格按下列 JSON 字段输出：
{"title":"本次主题(<=18字)","conclusion":"一句话总体结论","sections":[{"type":"engine|linkage|control|risk|field","title":"分块标题","items":["可执行建议1","建议2"]}],"craft":[{"item":"工艺参数名","value":"建议取值","note":"依据"}],"production":[{"item":"生产数据项","value":"目标或实测值","note":"调整方向"}]}
【要求】1 禁止 markdown、星号、井号与列表连字符；2 无依据的表格项可留空数组；3 只输出纯 JSON。${ctxStr}${histCtx}\n【本次问题】：${q}`;
    const ans=await callGai(prompt,chatImgs,{expectJson:true,think:"LOW"});
    chatImgs=[];
    const st=parseStruct(ans);
    cur.msgs.push({role:"ai",text:st.conclusion||cleanTxt(st.raw).slice(0,300),struct:st,qRef:q.slice(0,18),ms:Date.now()-t0});
    cur.updatedAt=Date.now(); svChats(cs); autoP();
  }catch(e){
    cur.msgs.push({role:"ai",text:"❌ 请求失败："+e.message+(e.hint?"\n💡 "+e.hint:""),dismissed:true}); svChats(cs);
  }finally{chatBusy=false;rWs();}
}

async function adoptChat(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=(chatSheetId?all.find(x=>x.id===chatSheetId):null)||all.find(x=>x.id===actId), m=cur.msgs[idx];
  if(!s||!m)return;
  const tm=nowStr(), st=m.struct||parseStruct(m.text);
  const secs=(st.sections&&st.sections.length)?st.sections:[{type:"field",title:m.qRef||"工艺建议",items:cleanTxt(m.text).split("\n")}];
  const cards=secs.map(c=>({type:c.type||"field",title:`💬 AI顾问：${cleanTxt(c.title)||m.qRef||"工艺建议"}`,createdAt:tm,items:(c.items||[]).map(x=>cleanTxt(x)).filter(Boolean)}));
  if(st.conclusion) cards.unshift({type:"field",title:`💬 AI顾问结论：${m.qRef||"本次提问"}`,createdAt:tm,items:[cleanTxt(st.conclusion)]});
  s.analysis=[...cards,...(s.analysis||[])];
  const craft=[...(st.craft||[]),...(st.production||[])];
  if(craft.length) applyAiCraft(s,craft);
  s.updatedAt=Date.now(); await dbPut(s); all=sortSheets(await dbAll());
  m.adopted=true; m.adoptedTo=s.title; svChats(cs);
  rSb(); rWs(); autoP();
  toast(`✅ 已写入《${s.title}》预测分析与生产要素并云同步`);
}
function dismissChat(idx){const cs=ensureChat(),cur=cs.find(x=>x.id===curChatId)||cs[0];if(cur.msgs[idx]){cur.msgs[idx].dismissed=true;svChats(cs);rWs();}}

window.addEventListener("paste",e=>{
  const ip=!$("edM").classList.contains("hidden"),iq=!$("qiM").classList.contains("hidden"),ig=!$("gaiM").classList.contains("hidden"),ic=(cView==="chat");
  if(!ip&&!iq&&!ig&&!ic)return;
  const files=[...(e.clipboardData||e.originalEvent.clipboardData).items].filter(it=>it.type.includes("image")).map(it=>it.getAsFile());
  if(!files.length)return;
  if(ip){const arr=[];readImgsProg(files,arr,null,null,null,()=>{tPI=arr[0]||"";sImg("edP",tPI);});}
  else if(iq){const arr=[];readImgsProg(files,arr,"qiUpProg","qiUpBar","qiUpTxt",()=>{tQI=arr[0]||"";sImg("qiP",tQI);});}
  else if(ig) readImgsProg(files,gImgs,"gUpProg","gUpBar","gUpTxt",rGaiImgs);
  else readImgsProg(files,chatImgs,"chatUpProg","chatUpBar","chatUpTxt",()=>setTimeout(rWs,150));
});

refreshAiCfgEncCache();
boot();

/* [V16.13] 删除按钮收敛 */
(function(){
  const fix=()=>{
    const ws=document.getElementById("ws"); if(!ws) return;
    ws.querySelectorAll(".ac").forEach(card=>{
      const bs=[...card.querySelectorAll("button")].filter(b=>/删除/.test(b.textContent||""));
      if(!bs.length) return;
      const keep=bs.find(b=>/delAnaCard\(/.test(b.getAttribute("onclick")||""))||bs[0];
      bs.forEach(b=>{ if(b!==keep) b.remove(); });
      if(/delAnaCard\(/.test(keep.getAttribute("onclick")||"")){
        keep.textContent="🗑 删除";
        keep.title="只删除这一条分析卡片，不会删除生产台账里的班次记录";
      }
    });
  };
  let pend=null;
  const schedule=()=>{ if(pend) return; pend=setTimeout(()=>{pend=null;fix();},80); };
  const bootFix=()=>{
    fix();
    const t=document.getElementById("ws");
    if(t&&window.MutationObserver) new MutationObserver(schedule).observe(t,{childList:true,subtree:true});
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",bootFix); else bootFix();
})();