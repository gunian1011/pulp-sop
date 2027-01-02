// --- START OF FILE ai_chat.js ---
/* ai_chat.js - V17.28 AI 造纸顾问(PC/手机自适应)、版本历史、全局钩子与启动入口 */

const VERSION_LOGS=[
  {v:"V17.28",d:"2027-01-02",items:[
    "手机顶栏六个按钮强制同一行（更多不再掉到第二行）"
  ]},
  {v:"V17.27",d:"2027-01-02",items:[
    "AI配置②页新增今日用量面板：按模型累计次数与入/出token，标注免费档参考上限"
  ]},
  {v:"V17.26",d:"2027-01-02",items:[
    "Gemini 新模型 503/429 过载时自动降级 gemini-3.5-flash-lite 重试"
  ]},
  {v:"V17.25",d:"2027-01-02",items:[
    "Gemini 4 请求适配：不发 temperature，thinkingLevel 用小写，修复4系调用失败"
  ]},
  {v:"V17.24",d:"2027-01-02",items:[
    "中转代理放行 mp.weixin.qq.com，造纸学习抓微信文章可走自建中转"
  ]},
  {v:"V17.23",d:"2027-01-02",items:[
    "智谱Base只填glm Worker根域名时自动补 /api/paas/v4 路径，修复405"
  ]},
  {v:"V17.22",d:"2027-01-02",items:[
    "恢复 workers.dev 专用跨域Worker作为自定义Base（智谱glm Worker开代理可用）；仅Supabase中转地址填Base时自动回官方"
  ]},
  {v:"V17.21",d:"2027-01-02",items:[
    "新增单独「国内中转」通道（①中转通道第4栏）；智谱优化为直走国内中转→Cloudflare→本地，不再走直连/Supabase海外中转"
  ]},
  {v:"V17.20",d:"2027-01-02",items:[
    "自定义 Base URL 若填成 workers.dev 中转地址自动忽略回官方地址，避免国内模型绕海外被地区受限"
  ]},
  {v:"V17.19",d:"2027-01-02",items:[
    "记忆本 AI总结/AI分析进行中再点一次按钮即停止；状态行实时显示当前模型、第几个/共几个、已等待秒数"
  ]},
  {v:"V17.18",d:"2027-01-02",items:[
    "平台测速改用各家免费/轻量模型（智谱 glm-4.7-flash，不再拿 glm-5.4 测）；模型库新增 glm-4.7，方法论页默认模型改 glm-4.7"
  ]},
  {v:"V17.17",d:"2027-01-02",items:[
    "补齐中转代理代码文件 supabase_ai_proxy.ts 与 worker_zhipu.js（此前部署指引引用但仓库缺失），放行 Gemini/ChatGPT/智谱/千问/硅基/Kimi/DeepSeek 接口域名"
  ]},
  {v:"V17.16",d:"2027-01-02",items:[
    "AI通道修复：直连全开兜底——国内模型（智谱/千问/硅基等）直连优先走本机国内IP避开海外中转地区拦截，海外模型（Gemini/ChatGPT）首选通道不通自动依次换其他通道与直连；连通测试也走完整路线链"
  ]},
  {v:"V17.15",d:"2027-01-02",items:[
    "记忆本：标题可不填（自动取内容首句）；学以致用打卡改折叠组件，点击才展开；AI总结/分析多模型自动切换（所选→识图→顾问→有Key的可用模型依次重试，状态行显示正在用哪个、失败列出已试模型）"
  ]},
  {v:"V17.14",d:"2027-01-01",items:[
    "判断力训练新增👔职场领导力课程：《关键对话》7节、《金字塔原理》7节、《卓有成效的管理者》7节、《非暴力沟通》5节，共26节（概念+造纸现场反面例子+正面话术逐句拆解+小练习），可标记已学、进FSRS复习、云同步",
    "新增10道👔职场场景题（领导临时加活、同事推活、批评下属、跨部门扯皮、汇报被打断、顶夜班、故障推诿、评优抢功、当众质疑、给领导提意见）并入临场判断题库",
    "新增📅每周真实任务（10个任务按周轮换，可打卡、云同步）；学习首页补齐思维模型库与GROW教练对话入口"
  ]},
  {v:"V17.13",d:"2027-01-01",items:[
    "经典精读新增「毛选七卷」（静火版1-7卷，242篇，按卷分组）",
    "判断力训练新增🧩思维模型库（79个经典模型，组织/认知/创新/战略/竞争五类，可标记已学）与🎯GROW教练对话（目标/现状/选项/意愿四步拆真实问题，可存复盘、可AI点评）",
    "复习队列升级FSRS思路：复习后自评忘了/模糊/记得/很熟，按记忆强度自动排下次间隔，旧数据自动迁移"
  ]},
  {v:"V17.12",d:"2027-01-01",items:[
    "新增📈趋势大屏（水分/定量/厚度/网速/耐折/结合力曲线+均值涨跌）、🤖AI班长日报（概况/与标准差距/与上一班对比/异常/明日注意事项，可复制发群、存记忆）、🧠AI顾问经验自动关联（提问自动检索自己的历史生产记录与记忆经验并注明出处）"
  ]},
  {v:"V17.11",d:"2027-01-01",items:[
    "ChatGPT 模型新增 gpt-3.5-turbo（经典3.5·仅文本·便宜）"
  ]},
  {v:"V17.10",d:"2027-01-01",items:[
    "模型清单调整：删除 Muse 相关模型；ChatGPT 新增 chatgpt-4o-latest/gpt-4.1-nano/o4-mini；国内免费新增智谱 glm-4v-flash/glm-4.6v-flash、千问 qwen-turbo/qwen2.5-vl-72b（免费额度）、硅基流动 Qwen2.5-7B/GLM-4-9B/DeepSeek-R1-7B（免费）"
  ]},
  {v:"V17.9",d:"2027-01-01",items:[
    "记忆本新增「🔍 AI分析后归档」：针对问题/现象给出结论、原因、建议调整、风险红线与验证方法（阅读记忆为观点/论证/启示），与 AI总结共用模型选择与自动换模型重试"
  ]},
  {v:"V17.8",d:"2027-01-01",items:[
    "记忆本 AI总结可单独选模型（默认跟随 AI顾问）；所选模型通道受限（如智谱出口地区受限）时自动换识图模型重试"
  ]},
  {v:"V17.7",d:"2027-01-01",items:[
    "实际生产记录可移动到其他工艺单：长按当天记录标签弹出菜单（移动/修改/复制/删除），工具栏也加了「🔀 移动」按钮；移动后自动跳到目标工艺单并云同步"
  ]},
  {v:"V17.6",d:"2027-01-01",items:[
    "判断力训练全面补强：🆘 临场急救卡（学习页顶部，30 秒过五问生成能说出口的回复，可 AI 润色/存复盘草稿）、对方追问多轮对话训练 8 场景×3 轮、错题本（答错自动收集、重做对了移出）+ 1/3/7 天复习队列、表达开口练 30 秒计时、每周小结",
    "基础课新增 4 节（当众催问稳情绪、跟领导说话的分寸、拒绝后修复关系、长期边界，共 16 课）；逻辑题新增 6 道（找话里漏洞、消息真假核实，共 18 道）",
    "训练数据上云：全部训练记录打包进现有云同步数据包（Supabase/Gist 同一通道），双设备按条合并、复盘删除有墓碑防复活；训练页打开自动拉取、改动防抖自动上传，顶栏可手动「立即同步」并显示状态；未配置云同步时本地照常使用"
  ]},
  {v:"V17.5",d:"2027-01-01",items:[
    "左侧目录「📖 经典精读」与「🧭 判断力训练」合并为一行双列按钮（与「造纸学习 / 记忆本」同排版），两个入口都直接显示，不再占整行"
  ]},
  {v:"V17.4",d:"2027-01-01",items:[
    "判断力训练新增「📖 学习」并设为默认页：12 节基础课（为什么当场答应、停顿话术、五问逐个讲、拒绝公式、有条件答应、先说结论、一句话抓重点、逻辑基础；每课含概念/反面例子/正面例子逐句拆解/记住一句话/小练习）+ 10 个案例拆解（代签字、改排班、供应商请吃饭、借钱、领导当众加活、担保、客户催货、家人劝辞职、同事甩活、隐瞒纸病；分步揭示套路、坑、五问与正确回应），学习页顶部「今日任务」按 1 课+1 案例+1 练习排好并显示进度；原临场判断/逻辑链/表达训练/事件复盘/话术库全部保留，学习进度只存本机"
  ]},
  {v:"V17.3",d:"2027-01-01",items:[
    "新增「🧭 判断力训练」独立页（入口在左侧目录「经典精读」下方）：临场判断训练（18 道造纸厂/生活场景，先延期确认→五问清单→结论与回复，揭晓风险分析与三种回复，可 AI 点评）、逻辑链训练（12 道，目标/已知/未知/逐步结论，推理链吸顶常显，卡住只给下一步提示）、真实事件复盘（记录与分类统计）、表达训练（10 道提炼一句话重点、8 个开口前提纲场景生成三句稿、汇报/请求/拒绝/解释模板）、话术库一键复制；训练记录只存本机，不进云同步"
  ]},
  {v:"V17.2",d:"2027-01-01",items:[
    "修复智谱 GLM 等国内模型「出口地区受限」：国内模型不再优先走海外 Supabase 中转，改为 Cloudflare/本地/直连优先，Supabase 兜底"
  ]},
  {v:"V17.1",d:"2027-01-01",items:[
    "代码优化清理（功能不变）：删除已停用的旧缓存策略、旧版单库记忆本界面与无用函数，合并重复的板块规范化代码，脚本改为标准标签顺序加载，修复版本历史条目标签被误改的问题"
  ]},
  {v:"V16.45",d:"2027-01-01",items:[
    "顶部工具栏「更多」按钮与旁边按钮等高；读书页「返回」按钮改回与「目录」一样大小"
  ]},
  {v:"V16.44",d:"2027-01-01",items:[
    "AI识图不再死板套固定字段：纸机页「物理指标」整表（定量/厚度/水分/目标值/耐折）整表收录并显示在抄纸页最上方，固定字段装不下的板块按原标题整块收录（工艺单与生产记录都一样），编辑抄纸标准可改物理指标表",
    "AI识图点「停止」立即停：计时、进度、按钮立刻恢复，迟到的返回不再入库",
    "顶部工具栏按钮靠右对齐；AI顾问顶部选项卡高度减小",
    "手机打开默认关闭目录栏（修复目录开关逻辑），页面改为缓存优先打开减少闪屏；安装为应用后全屏无浏览器栏"
  ]},
  {v:"V16.43",d:"2027-01-01",items:[
    "顶部工具栏保持原样样式与高度，仅把「安装为应用」和「ⓘ 安装诊断」移入「⚙️ 更多」下拉；打印留在顶栏"
  ]},
  {v:"V16.42",d:"2027-01-01",items:[
    "顶部工具栏恢复原样：AI识图/AI配置/云同步/导入/安装为应用/打印/更多 全部回到原来的位置与样式"
  ]},
  {v:"V16.41",d:"2027-01-01",items:[
    "撤销底部导航栏，恢复原来的顶部页签（标准工艺单/实际生产/预测分析/AI顾问）；打印按钮还回顶栏（安装应用仍在「更多」下拉里）"
  ]},
  {v:"V16.40",d:"2027-01-01",items:[
    "点开任意工艺单直接回到标准工艺单首页；手机返回键改为先关弹窗/目录、再回上一页（工艺单/生产/分析/AI顾问之间），不再从 AI 顾问直接退出",
    "重复点当前页签回顶部",
    "AI 顾问顶部重新排版：会话、新对话、选项一行，模型（只显示模型名）与带单选择一行，按钮加大不再挤压看不到",
    "学以致用打卡只出现在阅读记忆，造纸页面不再显示；新增记忆支持粘贴复制文字后 AI 总结归档（自动标题/分类/要点，原文附后）",
    "读书页面返回键放大为「← 返回」大按钮"
  ]},
  {v:"V16.39",d:"2027-01-01",items:[
    "修复 AI 识图工艺单只识别一份：一次上传多张图里有两份完整工艺单（各含制浆+纸机）时，改为逐份拆分识别、逐份预览勾选入库，不再合并成一份丢掉第二份；预览标注每份是否制浆+纸机完整，库里已有同名同日期的默认取消勾选防重复",
    "工艺单归类改用缩写名（如 本色纸杯 / 白芯白卡 / 液包原纸），不再出现「造纸工艺标准数字化归档」；已入库的旧工艺单打开即自动改成缩写名",
    "多份工艺单识别放宽输出上限，防止第二份被截断"
  ]},
  {v:"V16.38",d:"2027-01-01",items:[
    "AI 识图恢复明确的识别类型选择：📋 工艺单 / 🏭 生产记录 / 🩺 拍照诊断 三个大按钮（自动记住上次选择），生产记录时显示归属工艺单；修复旧缓存/插件把识别模式下拉框变成模型列表、导致点了没反应的问题",
    "AI 识图改为流式实时返回：下方新增进度条心跳计时（等待首字/已收字数/用时）与「📡 AI 实时返回」内容框，模型边生成边显示，不再不知道有没有在运行；新增 ⏹ 停止按钮",
    "通道不支持流式时自动降级普通请求重试；修复手机端识图模型下拉框与配置按钮重叠"
  ]},
  {v:"V16.37",d:"2026-12-31",items:[
    "独立「🔑 AI 配置中心」：将 AI 配置从识图弹窗与旧版表单中完全剥离，首页顶栏与各页均可直接打开统一配置中心",
    "多中转按供应商分流：支持分别为 Google Gemini / ChatGPT / 智谱 GLM / DeepSeek / 通义 / Kimi 等绑定不同中转通道（例如识图 Gemini & ChatGPT 走 Supabase 中转，方法论 智谱 GLM 走 Cloudflare 代理）",
    "支持一键全站统一中转：新增全局切换开关（按供应商分流 / 全站统一走 Supabase / 全站统一走 Cloudflare / 全站统一走本地代理），并附带完整的 supabase_ai_proxy.ts 与 worker_zhipu.js 服务端脚本，彻底解决智谱浏览器跨域（CORS）问题",
    "修复旧版页面模型修改会相互覆盖的 Bug：AI 识图、岗位复盘、台账顾问、经典精读、毛泽东方法论 5 个场景各自独立记忆模型，互不覆盖；完整 AI 配置纳入 AES 加密云同步与全量备份",
    "PWA 手机端专项修复：修复 sw.js 预缓存未带 ?v= 版本参数与导航请求构造异常导致离线缓存未命中的问题；新增独立美观的「安装指引与诊断弹窗」（校验图标真实像素 192×192 / 512×512 与当前浏览器内核，不再被吸顶工具栏遮挡），方法论页同步接入离线注册"
  ]},
  {v:"V16.36",d:"2026-12-31",items:[
    "修正 PWA 独立窗口的反复刷新：Service Worker 注册地址固定成 ./sw.js，首次安装不再强刷，同版本刷新记录改用 localStorage",
    "manifest 的 display_override 精简为 [\"standalone\"]，补 prefer_related_applications:false"
  ]},
  {v:"V16.35",d:"2026-12-31",items:[
    "页面增加「📲 安装为应用」按钮与安装诊断入口，补齐 192 maskable 图标"
  ]},
  {v:"V16.34",d:"2026-12-31",items:[
    "修复 ai_core.js 重复 async 语法错，恢复全站加载"
  ]},
  {v:"V16.33",d:"2026-12-31",items:[
    "跨文件函数安全取值加固，启动版本一致性自检，SW 更新可靠性提升"
  ]},
  {v:"V16.29~V16.32",d:"2026-12-31",items:[
    "引入 ai_router.js 统一调度、修好本地 IndexedDB 并发就绪、更新造字纸卷 PWA 图标"
  ]}
];

function openVer(){
  $("verBody").innerHTML=VERSION_LOGS.map((x,i)=>`<div class="ac ${i===0?'engine':''}"><h4><span><span class="time-tag">${esc(x.v)}</span>更新日期：${esc(x.d)}</span></h4><ul>${x.items.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
  $("verM").classList.remove("hidden");
}

/* ============ 💬 自适应 AI 造纸顾问 ============ */
function getChats(){try{return JSON.parse(localStorage.getItem("sop_chat_sessions")||"[]");}catch(e){return [];}}
function svChats(l){localStorage.setItem("sop_chat_sessions",JSON.stringify(l));}
let curChatId=localStorage.getItem("sop_cur_chat")||"", chatKeepCtx=localStorage.getItem("sop_chat_ctx")==="1", chatOptOpen=false, chatHistCollapsed=localStorage.getItem("sop_chat_hcol")==="1";

function ensureChat(){
  let cs=getChats();
  if(!cs.length){cs=[{id:"ch-"+Date.now(),title:"默认咨询",updatedAt:Date.now(),msgs:[]}];svChats(cs);}
  if(!cs.some(x=>x.id===curChatId)){curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);}
  return cs;
}
function newChatSess(){const cs=getChats(),id="ch-"+Date.now();cs.unshift({id,title:"对话 "+new Date().toTimeString().slice(0,5),updatedAt:Date.now(),msgs:[]});svChats(cs);curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();autoP();}
function selChatSess(id){curChatId=id;localStorage.setItem("sop_cur_chat",id);rWs();}
function delChatSess(id,e){if(e)e.stopPropagation();let cs=getChats();if(cs.length<=1)return toast("至少保留一个对话",1);cs=cs.filter(x=>x.id!==id);svChats(cs);curChatId=cs[0].id;localStorage.setItem("sop_cur_chat",curChatId);rWs();autoP();}
function onChatSheetChange(val){chatSheetId=val;rWs();}
function togChatCtx(v){chatKeepCtx=!!v;localStorage.setItem("sop_chat_ctx",v?"1":"0");}
function togChatOpt(){chatOptOpen=!chatOptOpen;$("chatOptDrawer")?.classList.toggle("hidden",!chatOptOpen);}
function togChatHist(){chatHistCollapsed=!chatHistCollapsed;localStorage.setItem("sop_chat_hcol",chatHistCollapsed?"1":"0");$("chatHistBox")?.classList.toggle("collapsed",chatHistCollapsed);}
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

function sopAiSyncOpt(){
  try{
    if(typeof getAiSyncOpt==="function"){
      var o=getAiSyncOpt();
      if(o&&typeof o==="object") return {enabled:!!o.enabled, pin:o.pin||""};
    }
  }catch(_){}
  return {enabled:true, pin:""};
}

/* ============ 钩子：统一云同步 AI 路由器配置 + 更多菜单 + 整页滚动切换 ============ */
(function hookGlobalAiAndSync(){
  const origRws=window.rWs, origMk=window.mkBundle, origApply=window.applyBundle, origOpenCl=window.openCl;
  window.rWs=function(){
    const ic=(cView==="chat");
    document.documentElement.classList.toggle("in-chat",ic);
    document.body.classList.toggle("in-chat",ic);
    if(!ic) window.scrollTo(0,0);
    return (typeof origRws==="function")?origRws():undefined;
  };
  const mm=$("moreMenu");
  if(mm&&!$("moreAiCfgBtn")){
    const b=document.createElement("button");
    b.id="moreAiCfgBtn"; b.textContent="🔑 AI 配置中心（中转/模型）";
    b.onclick=function(){ if(typeof openAiCfg==="function") openAiCfg("chan"); };
    mm.insertBefore(b,mm.children[1]||null);
  }
  window.mkBundle=function(sheets,src){
    const bd=(typeof origMk==="function")?origMk(sheets,src):{sheets:sheets||[]};
    if(sopAiSyncOpt().enabled){
      const pin=sopAiSyncOpt().pin;
      const enc=localStorage.getItem("sop_gai_cfg_enc");
      if(pin&&enc){
        try{bd.aiCfgEnc=JSON.parse(enc);}catch(_){}
      }else{
        if(window.AIRouter) bd.aiRouter=AIRouter.exportSyncData();
        const cfg=JSON.parse(localStorage.getItem("sop_gai_cfg")||"{}");
        if(cfg.key||(cfg.keys&&Object.keys(cfg.keys).length)||cfg.aiProxy||cfg.aiProxyZhipu) bd.aiCfg=cfg;
      }
    }
    return bd;
  };
  window.applyBundle=async function(data,syncPlugins){
    const res=(typeof origApply==="function")?await origApply(data,syncPlugins):undefined;
    if(data&&data.__bundle&&sopAiSyncOpt().enabled){
      if(data.aiCfgEnc){
        let pin=sopAiSyncOpt().pin;
        if(!pin){
          pin=prompt("检测到云端有加密的 AI 配置与 Key 备份，请输入解密口令（点取消可跳过）：")||"";
          if(pin) localStorage.setItem("sop_ai_sync_pin",pin);
        }
        if(pin){
          try{
            if(typeof decAiCfg!=="function"||typeof mergeAiCfg!=="function") throw new Error("ai_core 未就绪");
            const dec=await decAiCfg(data.aiCfgEnc,pin);
            mergeAiCfg(dec);
          }
          catch(e){toast("⚠ AI 配置解密口令有误，可在【☁️ 云同步】重设口令",1);}
        }
      }else{
        if(data.aiRouter&&window.AIRouter) AIRouter.importSyncData(data.aiRouter);
        if(data.aiCfg&&typeof mergeAiCfg==="function") mergeAiCfg(data.aiCfg);
      }
    }
    return res;
  };
  window.openCl=function(){
    if(typeof origOpenCl==="function") origOpenCl();
    if(typeof renderClAiSyncBox==="function") renderClAiSyncBox();
  };
})();

function safeActiveAiCfg(role){
  try{
    if(typeof getActiveAiCfg==="function"){
      var c=getActiveAiCfg(role||"ledger");
      if(c&&typeof c==="object") return c;
    }
  }catch(_){}
  return {mod:"未就绪", key:"", bucket:"ai", url:"", prov:""};
}

function safeParseStruct(text){
  try{
    if(typeof parseStruct==="function"){
      var st=parseStruct(text);
      if(st&&typeof st==="object") return st;
    }
  }catch(_){}
  return {raw:String(text==null?"":text), conclusion:"", sections:[], craft:[], production:[]};
}
function safeStructHtml(struct){
  try{ if(typeof aiStructHtml==="function") return aiStructHtml(struct); }catch(_){}
  var r=(struct&&struct.raw)?String(struct.raw):"";
  return `<div style="white-space:pre-wrap">${esc(r)}</div>`;
}

function renderChatView(){
  document.documentElement.classList.add("in-chat");
  document.body.classList.add("in-chat");
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], ac=safeActiveAiCfg("ledger");
  const via=window.AIRouter?AIRouter.statusText("ledger"):"";
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null, adoptTarget=bindS||all.find(x=>x.id===actId)||null;

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 5px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sessOpts=cs.map(c=>`<option value="${esc(c.id)}" ${c.id===cur.id?"selected":""}>💬 ${esc(c.title)}</option>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单 —</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 ${esc(x.title)}</option>`).join("");

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我${m.sheetTitle?` · 📎${esc(m.sheetTitle)}`:""}${m.imgCount?` · 📷${m.imgCount}`:""}</div><div class="cmsg user"><div>${esc(m.text)}</div>${(m.imgs&&m.imgs.length)?`<div class="cmsg-imgs">${m.imgs.map(u=>`<img src="${u}" />`).join("")}</div>`:""}</div></div>`;
    const body=m.struct?`${safeStructHtml(m.struct)}<span class="ai-tag">· 已结构化${m.ms?` · ${(m.ms/1000).toFixed(1)}s`:""}</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai">${body}<div class="cmsg-act"><button class="btn" style="padding:3px 7px" onclick="copyChatMsg(${i})">📋 复制</button><button class="btn pu" style="padding:3px 7px" onclick="saveChatToMem(${i})">🧠 存记忆</button>${m.adopted?`<span class="bok">✅ 已写入《${esc(m.adoptedTo)}》</span>`:(m.dismissed?"":`${adoptTarget?`<button class="btn pm" style="padding:3px 7px" onclick="adoptChat(${i})">✅ 写入《${esc(adoptTarget.title)}》</button>`:""}<button class="btn" style="padding:3px 7px" onclick="dismissChat(${i})">🙈</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:28px 14px;color:#64748b"><h3 style="color:var(--p);margin-bottom:6px">💬 AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.7">可选中上方工艺单提问，点上方模型按钮随时打开独立 <strong>🔑 AI 配置中心</strong> 设定中转与各场景模型。</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用 <strong>${esc(ac.mod)}</strong>（${esc(via||"直连")}）分析中...</div></div>`;

  const quickChips=`<button class="qchip" onclick="quickAsk('根据当前工艺单和最近生产数据，预测下班风险并给出调机措施')">🔮 预测下班风险</button><button class="qchip" onclick="quickAsk('对比最近两班实际生产参数波动原因和调整顺序')">📊 对比两班波动</button><button class="qchip" onclick="quickAsk('整理本班交接重点与红线清单')">📝 交接要点</button><button class="qchip" onclick="quickAsk('耐折不足、表面掉粉、分层怎么按优先级调机？')">⚙️ 调机优先级</button>`;
  const showDrawer=chatOptOpen||(window.innerWidth>900&&!cur.msgs.length);

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist ${chatHistCollapsed?"collapsed":""}" id="chatHistBox">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <div class="chat-top-row">
          <button class="btn chat-hist-tog chat-top-btn" onclick="togChatHist()" title="收起/展开左侧会话">◧</button>
          <select class="chat-sess-sel" onchange="selChatSess(this.value)" title="切换对话">${sessOpts}</select>
          <button class="btn a chat-top-btn" onclick="newChatSess()" title="新建对话">＋新对话</button>
          <button class="btn chat-top-btn" onclick="togChatOpt()">⚙️ 选项</button>
        </div>
        <div class="chat-top-row">
          <button class="btn p chat-mod-btn" id="chatAiModBtn" title="当前模型${via?"（"+esc(via)+"）":""}，点击打开 AI 配置中心" onclick="typeof openAiCfg==='function'&&openAiCfg('role')">🤖 ${esc(ac.mod)}${ac.key?"":" · 缺Key"}</button>
          <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)" title="带哪份工艺单提问">${sheetOpts}</select>
        </div>
      </div>
      <div class="chat-opt-drawer ${showDrawer?"":"hidden"}" id="chatOptDrawer">
        <div class="chat-opt-row">
          <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" ${chatKeepCtx?"checked":""} onchange="togChatCtx(this.checked)" />带上下文(3轮)</label>
          <button class="btn d" style="padding:3px 7px" onclick="delChatSess('${esc(cur.id)}')">🗑️ 删除当前会话</button>
        </div>
        <div class="chat-quick-bar">${quickChips}</div>
      </div>
      <div class="chat-msgs" id="chatMsgsBox">${msgHtml}</div>
      <div class="chat-in">
        <div class="prog-wrap hidden" id="chatUpProg" style="margin-top:0"><div class="prog-bar" id="chatUpBar"></div><span id="chatUpTxt">0%</span></div>
        ${chatImgs.length?`<div class="chat-imgs">${chatImgs.map((u,i)=>`<img src="${u}" style="height:42px;border:1px solid var(--bd);border-radius:6px;flex-shrink:0" onclick="chatImgs.splice(${i},1);rWs()" title="点击删除" />`).join("")}</div>`:""}
        <div class="chat-composer">
          <textarea id="chatInput" rows="1" placeholder="输入造纸问题，或上传/粘贴现场图片..." oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,120)+'px'" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat();}"></textarea>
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
  const {key,bucket}=safeActiveAiCfg("ledger");
  if(!key){if(typeof openAiCfg==="function") openAiCfg("prov");return alert(`请先在 AI 配置中心配置 ${bucket} 的 API Key！`);}
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  if(cur.msgs.length===0&&q) cur.title=q.slice(0,14);
  const thumbs=await Promise.all(chatImgs.slice(0,3).map(u=>(typeof prepImgForAi==="function")?prepImgForAi(u,480,0.7):u));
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
    /* 经验自动关联：从自己的工艺单/生产记录/记忆里找相关依据 */
    let expCtx="";
    try{
      const terms=["水分","耐折","厚度","定量","车速","网速","压榨","靴压","施胶","涂布","烘缸","打浆","游离度","配比","断纸","起皱","掉毛","掉粉","色相","结合","挺度","表强","松厚度","灰分","留着","助剂","淀粉","松香","铝","pH","浓度","流量","冲浆","流浆箱","毛毯","干网","刮刀","压缩空气"];
      const hit=terms.filter(t=>q.includes(t));
      if(hit.length){
        const score=txt=>hit.reduce((a,t)=>a+(String(txt||"").includes(t)?1:0),0);
        const recHits=[];
        (all||[]).forEach(sh=>(sh.productionRecords||[]).forEach(r=>{
          const txt=JSON.stringify(r);
          if(score(txt)>0) recHits.push({sc:score(txt),txt:`[${sh.title}] ${r.date} ${r.shift} ${r.grade||""} 水分:${r.pmSummary?.moisture||r.labResults?.moisture||"-"} 定量:${r.pmSummary?.basisWt||"-"} 耐折:${r.labResults?.foldCD||"-"}/${r.labResults?.foldMD||"-"} 结论:${String(r.labResults?.shiftInsight||"").slice(0,120)}`});
        }));
        recHits.sort((a,b)=>b.sc-a.sc);
        let mems=[]; try{ mems=JSON.parse(localStorage.getItem("sop_memories")||"[]"); }catch(e){}
        const memHits=mems.map(m=>({sc:score((m.title||"")+(m.content||"")),txt:`《${m.title}》${String(m.content||"").slice(0,220)}`})).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,3);
        const parts=[];
        if(recHits.length) parts.push("相关历史生产记录：\n"+recHits.slice(0,4).map(x=>x.txt).join("\n"));
        if(memHits.length) parts.push("相关记忆经验：\n"+memHits.map(x=>x.txt).join("\n"));
        if(parts.length) expCtx=`\n【用户自己的历史经验（优先引用并注明日期/出处，没有依据不要编造）】\n${parts.join("\n")}`;
      }
    }catch(e){}
    const prompt=`这是造纸工业工程咨询对话。你是资深造纸制浆与抄纸工艺总工。请针对提问给出专业可落地建议，严格按下列 JSON 字段输出：
{"title":"本次主题(<=18字)","conclusion":"一句话总体结论","sections":[{"type":"engine|linkage|control|risk|field","title":"分块标题","items":["可执行建议1","建议2"]}],"craft":[{"item":"工艺参数名","value":"建议取值","note":"依据"}],"production":[{"item":"生产数据项","value":"目标或实测值","note":"调整方向"}]}
【要求】1 禁止 markdown、星号、井号与列表连字符；2 无依据的表格项可留空数组；3 只输出纯 JSON。${ctxStr}${expCtx}${histCtx}\n【本次问题】：${q}`;
    const ans=await callGai(prompt,chatImgs,{role:"ledger",expectJson:true,think:"LOW"});
    chatImgs=[];
    const st=safeParseStruct(ans);
    cur.msgs.push({role:"ai",text:st.conclusion||cleanTxt(st.raw).slice(0,300),struct:st,qRef:q.slice(0,18),ms:Date.now()-t0});
    cur.updatedAt=Date.now(); svChats(cs); autoP();
  }catch(e){
    cur.msgs.push({role:"ai",text:"❌ 请求失败："+e.message+(e.hint?"\n💡 "+e.hint:""),dismissed:true}); svChats(cs);
  }finally{chatBusy=false;rWs();}
}

async function adoptChat(idx){
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=(chatSheetId?all.find(x=>x.id===chatSheetId):null)||all.find(x=>x.id===actId), m=cur.msgs[idx];
  if(!s||!m)return;
  const tm=nowStr(), st=m.struct||safeParseStruct(m.text);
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