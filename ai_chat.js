/* ai_chat.js - AI 造纸顾问(PC/手机自适应)、版本历史、全局钩子与启动入口 */

const VERSION_LOGS=[
  {v:"V16.36",d:"2026-12-31",items:[
    "修正 PWA 独立窗口的反复刷新：Service Worker 原来注册成 ./sw.js?v=版本号，地址一变浏览器就当成分一份全新注册，配上 sw.js 的 skipWaiting + clients.claim，独立窗口每次冷启动都被新 SW 抢走控制权并触发一次刷新，看上去就是闪过一下或老是刷新。现在注册地址固定成 ./sw.js，updateViaCache:\"none\" 与 scope:\"./\" 保留，版本更新交给 sw.js 内部的缓存名控制",
    "首次安装不再被强刷：controllerchange 里加了「本页原本是否已被 SW 管着」的判断 —— 第一次装好时 controller 从 null 变成有值同样会触发该事件，以前会照着刷一遍，用户第一次打开独立窗口就被硬刷；现在首次安装一律不刷",
    "「同版本只刷一次」的记录从 sessionStorage 换成 localStorage：独立窗口每次冷启动 sessionStorage 都是空的，等于每次打开都再刷一次；换成 localStorage 后真正只刷一次，正在输入框里打字时依旧不打断",
    "manifest 的 display_override 从 [\"standalone\",\"minimal-ui\",\"browser\"] 精简为 [\"standalone\"]（browser 属于兜底项，留着只会给浏览器多一个判定变量），并补 prefer_related_applications:false，明确不引导去装原生 App",
    "安装诊断面板（ⓘ）补两项：当前是否运行在独立窗口（standalone）、Service Worker 是否已 controller 接管这一页，远程看这两个就能判断「装没装上、是不是独立窗口」",
    "版本号升到 16.36，三页 manifest / 脚本引用与页首徽标同步"
  ]},
  {v:"V16.35",d:"2026-12-31",items:[
    "页面里加了「📲 安装为应用」按钮：安卓 Edge / Chrome 的菜单里经常找不到「安装应用 / 添加到主屏幕」，从此不必再翻菜单，点按钮直接弹系统安装框",
    "按钮按三种状态自动切换：浏览器派发了安装事件时可点即装；已经在独立窗口里跑时显示「✅ 已安装为应用」并置灰；浏览器不给安装事件时点开就是中文分步说明（Chrome / Edge 安卓走菜单安装、iPhone 用 Safari 分享 → 添加到主屏幕、小米 / 华为 / vivo / OPPO / 荣耀 / 夸克 / UC 等自带浏览器不支持独立窗口、建议改用 Chrome）",
    "装了 appinstalled 与 display-mode 变化监听，确认安装成功后按钮立刻切成「已安装」，不用手动刷新",
    "工具条上加了一个不起眼的「ⓘ」诊断入口，点开才发请求，显示清单是否加载成功、离线缓存是否就绪、192 / 512 / maskable192 图标是否可访问；网络失败一律显示中文状态码，页面上不出现英文报错",
    "补一张 192 的 maskable 图标（沿用「造」字纸卷图与 80% 留边比例），manifest 的 icons 从 3 条变 4 条，sw.js 预缓存同步加入 —— 有些浏览器只按 192 尺寸判断能不能装",
    "版本号升到 16.35，三页 manifest / 脚本引用与页首徽标同步"
  ]},
  {v:"V16.34",d:"2026-12-31",items:[
    "定位并修掉整页功能失效的真正根因：ai_core.js 里 testAiProxy 被写成了 async async function，重复的 async 修饰符让 node / 浏览器在解析阶段直接抛 SyntaxError，这一份 ai_core.js 整个不执行，文件里所有顶层函数（含 getAiSyncOpt / getActiveAiCfg / parseStruct / aiStructHtml / ensureDB 等）在页面上全部不存在 —— 这就是之前「缺 getAiSyncOpt」和台账列表空白的来源，不是文件版本混搭",
    "改为 async function testAiProxy，其余代码一字未动，业务逻辑与 AI 配置结构完全不变",
    "全项目排查同类重复修饰符（async async / function function / const-let-var 重复 / await await / new new / default default），确认再无第二处",
    "语法校验改用便携版 node --check 逐份严格校验：根目录 15 个 .js 全部 PASS；worker_zhipu.js 是 ES module（export default），先复制成 .mjs 再校验，避免被当成 CommonJS 误报",
    "版本号升到 16.34，三页 manifest / 脚本引用与页首徽标同步；本次增量包只需覆盖 ai_core.js 与版本相关文件即可恢复"
  ]},
  {v:"V16.33",d:"2026-12-31",items:[
    "修掉手机端「Supabase 拉取失败：getAiSyncOpt is not defined」：ai_chat.js 不再裸调 ai_core.js 的顶层函数，改走 sopAiSyncOpt() 安全取值，函数缺失时按默认值（同步开启、无 PIN）处理，行为与原来一致，也不会再抛 ReferenceError 打断整条云同步链",
    "同类跨文件裸调用一并加固：被包装的 rWs / mkBundle / applyBundle / openCl、AI 配置读取 getActiveAiCfg、图片预处理 prepImgForAi 都先判存在再用，缺模块时退化为最小可用行为",
    "新增启动版本一致性自检：页面加载后点名检查 getAiSyncOpt / AIRouter / ensureDB / initDB 等关键入口，缺失时页面顶部给中文提示「部分脚本版本不一致，请下拉刷新；仍不行就清除本站数据后重开」，不抛英文报错、不挡操作、可手动关闭",
    "Service Worker 更新可靠性提升：HTML 文档网络优先（绕开 HTTP 缓存）失败回退缓存，JS / CSS 先给缓存同时后台更新，装好即 skipWaiting 并在 activate 时 clients.claim 接管已开页面；页面收到 controllerchange 自动刷新一次（同版本仅一次，不循环），尽量不出现新旧文件混搭",
    "sw.js 注册改用 updateViaCache:\"none\"，浏览器每次都真正向服务器确认 sw.js 是否更新；mao_kb.json 与分片请求不进 SW 缓存",
    "版本号升到 16.33，三页 manifest / 脚本引用同步；打包同时给出全量包与仅含改动文件的增量包"
  ]},
  {v:"V16.32",d:"2026-12-31",items:[
    "应用图标换成「造」字纸卷图：原图是深蓝圆角方块 + 米白「造」字与纸带，外围带白底和投影，不能直接当图标用",
    "自动探测原图方块边界（147,147 到 876,876，边长 730）与圆角半径（约 155px，按左上角圆弧逐行拟合），不靠目测硬裁；底色取方块内部出现最多的深蓝 #111F39",
    "圆角外区域一律用采样出的深蓝主色填充，得到全出血方形图标 —— 安卓圆形 / 方形 / squircle 三种裁切都不会露出白边",
    "内容按用途等比缩放：any 用途（icon-192 / icon-512 / apple-touch-icon-180）主体约占画布 86%，maskable 用途（icon-maskable-512）缩到约 80%，留足系统裁切余量；缩放统一走高质量重采样，边缘不出现生硬台阶",
    "manifest 的 icons 精简为三条：any 指向 icon-192 / icon-512，maskable 指向 icon-maskable-512，尺寸与 purpose 与实际文件一一对应；sw.js 预缓存补 icon-maskable-512.png；版本升 16.32"
  ]},
  {v:"V16.31",d:"2026-12-31",items:[
    "手机加到主屏幕后每次点开都新开一个浏览器标签：原因是清单缺图标、scope、id，三个页面也没引用清单 —— 这种条件下浏览器只能当普通书签处理，不会当独立应用启动",
    "新增 root 图标三件套：icon-192.png / icon-512.png / apple-touch-icon-180.png（深蓝底 + 白色纸卷，全部图形落在中心安全区内，可直接当 maskable 用，无外部网络依赖）",
    "manifest.json 补全 icons（192/512，any + maskable）、scope、id、lang、description、display_override、orientation；start_url 保持相对路径不带版本参数",
    "index.html / reader.html / mao_method.html 三个页面 head 统一补 manifest 引用（带 ?v= 版本参数）、theme-color、apple-touch-icon、apple-mobile-web-app-capable / -title / -status-bar-style，安卓与 iOS 加主屏幕后都以独立窗口打开",
    "sw.js 预缓存清单补 manifest.json 与三个图标，离线时清单与图标照样可用；版本升 16.31"
  ]},
  {v:"V16.30",d:"2026-12-31",items:[
    "修好手机端点「拉取到本机」报「Supabase 拉取失败：Cannot read properties of null (reading 'transaction')」：根因不是云端，而是本地库 db 只在启动时初始化一次，一旦没开成功（被别的标签页占着旧版本、无痕模式、站点数据被限制、页面刚打开就点拉取），之后所有读写都在 null 上取 transaction",
    "本地库改为「用前确保就绪」：新增 ensureDB()，每次读写前先确保数据库已打开，已关闭或从未打开就重新打开，并发调用只真正打开一次，不再依赖启动时那一次初始化",
    "initDB 加固：包住 IndexedDB 不可用 / 被浏览器拒绝等同步异常；补 onblocked（被其它标签页占用）与 8 秒超时，不再一直挂着；旧库版本比当前程序新时降级为不带版本号打开，缺表时明确提示；连接被外部关闭会自动失效重连",
    "dbAll / dbPut / dbDel / dbClearAll / bkAll / bkPut / bkDel 七个读写函数全部先经 withDB(ensureDB)，使用中连接失效会自动重开一次再试；失败一律抛中文原因（存储已满 / 缺表 / 权限被拒 / 被占用…），不再把英文报错抛给用户",
    "启动时本地库起不来只在页面顶部挂一条中文提示（说明原因 + 处理建议：关掉本站其它标签页、退出无痕模式、允许站点保存数据），不中断后续渲染与事件绑定；另加全局兜底，漏网的本地库异常也不弹英文报错",
    "云端入口的提示分流：本地库没就绪与网络 / 配置问题分开说，拉取、上传、恢复、导入都不再把「本地库没开」说成「Supabase 失败」，同时状态徽标会显示「本地库未就绪」",
    "版本号升到 16.30，方法论页 ai_router.js / mao_method_ai.js 的 ?v= 参数同步；Service Worker 缓存名继续跟随 version.js 自动更新"
  ]},
  {v:"V16.29",d:"2026-12-31",items:[
    "新增根目录 ai_router.js：全项目唯一的 AI 配置与调度模块，把「通道 / 供应商 / 模型 / 角色」四层彻底解耦，页面只声明角色和消息，中转地址与 Key 不再散落在各个页面",
    "通道层：Cloudflare Worker（?url= 转发）为主通道，Supabase 与本机反代留空即自动跳过，直连只给允许直连的供应商；请求失败按备用通道自动重试，通道没填时给明确中文提示，不静默失败、不抛原始英文报错",
    "智谱 open.bigmodel.cn 的跨域问题彻底收口：不支持浏览器直连的供应商一律经 Worker 的 ?url= 形式转发，不会再撞上跨域拦截",
    "Key 改为按供应商分别存储（gemini / openai / zhipu / deepseek / qwen / kimi / siliconflow），不再一个 Key 通用兼容；旧的 sop_gai_cfg 与方法论页 mk.settings.v1 自动迁移，旧字段和已填的 Key 一个不丢，随时可回滚",
    "台账设置页升级为唯一的「AI 总控」面板：① 通道地址 → ② 各供应商 Key → ③ 角色绑定模型（识图 / 精读 / 方法论 / 台账对话 / 扫描），阅读页与方法论页不再各自保存地址和 Key",
    "方法论页只保留模型选择与通道状态显示：默认走统一配置（可在总控或本页直接换模型），原来那套独立 AI 配置降级为「备用选项」，开关切回后请求同样经统一通道转发，不会再去直连智谱",
    "台账对话、经典精读、AI 扫描、方法论四处调用全部改走统一入口，分别绑定 ledger / reader / scan / image / method 角色，行为与改造前等价可用",
    "Service Worker 离线清单补上 ./ai_router.js，版本号升到 16.29"
  ]},
  {v:"V16.28",d:"2026-12-31",items:[
    "方法论页的 AI 能力拆成独立文件 mao_method_ai.js：服务商清单、旧版加密 Key 兜底、检索与提示词、台账配置接管、代理体检、AI 请求与响应解析、错误文案全部搬出，页面本身只留界面与交互",
    "拆分后接口不变：模型 / Key / 接口地址 / 通用代理 / 智谱专用代理照旧全部由台账 sop_gai_cfg 接管，方法论页不需要单独配 Key",
    "今后维护更省事：改 AI 逻辑只动 mao_method_ai.js，改知识库内容才动 mao_kb.js / mao_kb.json，两者互不干扰"
  ]},
  {v:"V16.27",d:"2026-12-31",items:[
    "修好「Unexpected token 'O'，OK - Supab… 不是合法 JSON」：代理地址填成了 Supabase 项目地址，它不是 AI 中转，只会回一句纯文本；现在遇到这种返回直接说明原因和处理办法，不再抛裸 JSON 报错",
    "台账「🧪 测试通用代理」改为按响应内容判断：回的不是接口数据（纯文本 / HTML / Supabase）一律判为不可用，不再出现「测试通过但实际调用失败」",
    "方法论页新增「检测代理」按钮：直接 GET 代理根地址，识别是不是我们的 Worker、白名单有没有 bigmodel.cn，一眼看出智谱能不能走通",
    "方法论页顶部角标改为显示「台账 · 模型 · 通道」，明确当前实际在用台账配置，不再让人误以为还在用本页的旧设置"
  ]},
  {v:"V16.26",d:"2026-12-31",items:[
    "阅读页顶部三个图标（🧠 ⚙️ 🛠）缩小一档：38×36 → 32×30，字号 15 → 13.5，窄屏再收一档，顶部不再头重脚轻",
    "点 🛠 工具条卡顿修好：不再触发让位滚动补偿 → 不再被判定成下滑把头部藏起来再弹出；打开瞬间临时关掉过渡动画，工具条直接当场出现",
    "删掉左下角版本号徽标（阅读页与台账都不再显示），版本仍可在版本历史里查看",
    "方法论 AI 真正接管台账配置：模型 / Key / 接口 / 通用代理 / 智谱专用代理全部读台账的 sop_gai_cfg，本页不再需要单独解锁 Key；设置面板顶部显示当前生效模型",
    "方法论加载提速：去掉破坏缓存的 ?t= 时间戳，改用 mao_kb.json + JSON.parse，成功即写入 Cache Storage，第二次打开从本机缓存读，离线可用；失败自动回退原来的 mao_kb.js 脚本通道",
    "Service Worker 离线清单补上 mao_method.html 与 mao_kb.json"
  ]},
  {v:"V16.25",d:"2026-12-31",items:[
    "修复手机端点开目录 / 首次进入后整页点不动、浏览器弹「当前页面无响应」：去掉侧栏兜底里那个会观察自己 class 的 MutationObserver，它和布局互相反馈成死循环把主线程占满",
    "侧栏兜底改成显式触发（抽屉开合、旋转、resize、pageshow）＋幂等判断＋同帧合并＋800ms 反向翻转熔断，判定不出结果就保持原状，绝不再反复切换",
    "弹窗滚动锁、返回键关弹窗、自动填充压制三处 observer 统一改为每帧只算一次，减少高频 DOM 变化时的重复计算"
  ]},
  {v:"V16.24",d:"2026-12-31",items:[
    "智谱专用代理改为「切到智谱才出现、才生效」：用其它平台时该输入框隐藏，请求也不再带智谱地址",
    "去掉「强制刷新」按钮（页脚版本块与阅读页设置面板），缓存更新交给 ?v= 与 Service Worker 自动处理",
    "目录栏头部固定不动，不再随滚动收起或位移；「经典精读」入口尺寸与「插件扩展」统一",
    "台账顶部工具栏改为跟随滚动方向：向下滚收起，向上滚与浏览器工具栏一起出现",
    "记忆本卡片标题去冗余：标题里已写过的分类 / 书名 / 章节不再重复出标签",
    "阅读页工具栏：图标放大到与台账同等手感并整体靠右；上滑显示后工具条当场可点，不必滑回页面最上方",
    "方法论页 AI 真正接入程序内配置：复用台账的模型 / Key / 通用代理与智谱专用代理，不再直连被跨域拦"
  ]},
  {v:"V16.17~V16.23",d:"2026-12-30~31",items:[
    "方法论页知识库拆分为 mao_kb.js 并加加载保护、侧栏头部吸顶、云同步轻量探测、通用 AI 代理统一、模型计费标注、DeepSeek 统一走 qnaigc 网关"
  ]},
  {v:"V16.16",d:"2026-12-29",items:[
    "AI 顾问 PC/手机自适应重构：电脑端释放 1320px 宽屏视野并支持会话栏收起，手机端顶部栏自动分双组排布不挤压，结构化表格自动适应屏宽",
    "AI 配置与识图新增 Meta Muse (muse.ai / api.meta.ai/v1 / muse2api 网关)：支持 muse-spark-1.3、muse-wonder-1.0、muse-ember-1.1 与海外代理转发",
    "云同步新增「防旧盖新」版本守卫：上传前自动比对云端修订号，另一台设备改过时自动拦截并支持「智能合并两边修改后上传」"
  ]},
  {v:"V16.15",d:"2026-12-28",items:[
    "新增经典精读独立阅读器(reader.html)与双记忆本模块隔离(造纸记忆 vs 阅读记忆)；跨天制浆+纸机自动互补合并；逐项入栏排版美化；网页退出状态记忆"
  ]},
  {v:"V16.13~V16.14",d:"2026-12-28",items:[
    "三网/四网面衬归位、工艺单按品类家族排除错挂、分析卡删卡收敛、日志框加高"
  ]},
  {v:"V15.0~V16.12",d:"2026-12-24~28",items:[
    "全局AI中心与代理转发、AES加密同步、造纸学习与记忆本、Supabase/Gist双云备份、手机横滑与A4打印排版"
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

/* ============ V16.33 跨文件函数安全取值 ============
   getAiSyncOpt 定义在 ai_core.js 顶层，本文件却直接调用了它。
   手机上曾出现「Supabase 拉取失败：getAiSyncOpt is not defined」——
   旧 Service Worker 把旧 ai_core.js 缓存住，而带新 ?v= 的 ai_chat.js 从网络取了新版，
   于是调用方找不到被调用的函数，一个 ReferenceError 就把整条云同步链打断。
   这里统一走 sopAiSyncOpt()：函数存在就用真值，不存在按默认值处理（同步开启、无 PIN），
   与原行为一致，也绝不会再抛 ReferenceError。 */
function sopAiSyncOpt(){
  try{
    if(typeof getAiSyncOpt==="function"){
      var o=getAiSyncOpt();
      if(o&&typeof o==="object") return {enabled:!!o.enabled, pin:o.pin||""};
    }
  }catch(_){}
  return {enabled:true, pin:""};
}

/* ============ 钩子：统一云同步 AI Key + 更多菜单 + 整页滚动切换 ============ */
(function hookGlobalAiAndSync(){
  const origRws=window.rWs, origMk=window.mkBundle, origApply=window.applyBundle, origOpenCl=window.openCl;
  window.rWs=function(){
    const ic=(cView==="chat");
    document.documentElement.classList.toggle("in-chat",ic);
    document.body.classList.toggle("in-chat",ic);
    if(!ic) window.scrollTo(0,0);
    /* V16.33：被包装的原函数若因新旧文件混搭而缺失，不要抛 ReferenceError */
    return (typeof origRws==="function")?origRws():undefined;
  };
  const mm=$("moreMenu");
  if(mm&&!$("moreAiCfgBtn")){
    const b=document.createElement("button");
    b.id="moreAiCfgBtn"; b.textContent="🔑 全局AI模型与Key设置";
    b.onclick=function(){ if(typeof openAiCfg==="function") openAiCfg(); };
    mm.insertBefore(b,mm.children[1]||null);
  }
  window.mkBundle=function(sheets,src){
    /* V16.33：原 mkBundle 不存在时退化成最小可用结构，别让整条打包链崩掉 */
    const bd=(typeof origMk==="function")?origMk(sheets,src):{sheets:sheets||[]};
    if(sopAiSyncOpt().enabled){
      const pin=sopAiSyncOpt().pin, enc=localStorage.getItem("sop_gai_cfg_enc");
      if(pin&&enc){try{bd.aiCfgEnc=JSON.parse(enc);}catch(_){}}
      else{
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
          pin=prompt("检测到云端有加密的 AI Key 备份，请输入解密口令（点取消可跳过）：")||"";
          if(pin) localStorage.setItem("sop_ai_sync_pin",pin);
        }
        if(pin){
          try{
            if(typeof decAiCfg!=="function"||typeof mergeAiCfg!=="function") throw new Error("ai_core 未就绪");
            const dec=await decAiCfg(data.aiCfgEnc,pin);
            mergeAiCfg(dec);
          }
          catch(e){toast("⚠ AI Key 解密口令有误，可在【☁️ 云同步】重设口令",1);}
        }
      }else if(data.aiCfg&&typeof mergeAiCfg==="function") mergeAiCfg(data.aiCfg);
    }
    return res;
  };
  window.openCl=function(){
    if(typeof origOpenCl==="function") origOpenCl();
    if(typeof renderClAiSyncBox==="function") renderClAiSyncBox();
  };
})();

/* V16.33：取当前 AI 配置同样做安全取值 —— ai_core.js 缺 getActiveAiCfg（旧缓存）时，
   给一份可展示的兜底配置，页面照常渲染，不会白屏在「AI 总工」视图上 */
function safeActiveAiCfg(){
  try{
    if(typeof getActiveAiCfg==="function"){
      var c=getActiveAiCfg();
      if(c&&typeof c==="object") return c;
    }
  }catch(_){}
  return {mod:"未就绪", key:"", bucket:"ai", url:"", prov:""};
}

/* V16.33：结构解析 / 结构渲染也走安全取值 —— parseStruct 与 aiStructHtml 都定义在 ai_core.js，
   旧缓存里没有它们时退回纯文本展示，不至于整个会话视图渲染直接崩掉 */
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
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], ac=safeActiveAiCfg();
  if(chatSheetId&&!all.some(x=>x.id===chatSheetId)) chatSheetId="";
  const bindS=chatSheetId?all.find(x=>x.id===chatSheetId):null, adoptTarget=bindS||all.find(x=>x.id===actId)||null;

  const histHtml=cs.map(c=>`<div class="ch-item ${c.id===cur.id?'on':''}" onclick="selChatSess('${esc(c.id)}')"><span>💬 ${esc(c.title)}</span><button class="btn d" style="padding:0 5px;border:none" onclick="delChatSess('${esc(c.id)}',event)">✕</button></div>`).join("");
  const sessOpts=cs.map(c=>`<option value="${esc(c.id)}" ${c.id===cur.id?"selected":""}>💬 ${esc(c.title)}</option>`).join("");
  const sheetOpts=`<option value="" ${!chatSheetId?"selected":""}>— 不带工艺单 —</option>`+all.map(x=>`<option value="${esc(x.id)}" ${x.id===chatSheetId?"selected":""}>📎 ${esc(x.title)}</option>`).join("");

  let msgHtml=cur.msgs.length?cur.msgs.map((m,i)=>{
    if(m.role==="user") return `<div class="cmsg-row user"><div class="cmsg-meta">👨‍🔧 我${m.sheetTitle?` · 📎${esc(m.sheetTitle)}`:""}${m.imgCount?` · 📷${m.imgCount}`:""}</div><div class="cmsg user"><div>${esc(m.text)}</div>${(m.imgs&&m.imgs.length)?`<div class="cmsg-imgs">${m.imgs.map(u=>`<img src="${u}" />`).join("")}</div>`:""}</div></div>`;
    const body=m.struct?`${safeStructHtml(m.struct)}<span class="ai-tag">· 已结构化${m.ms?` · ${(m.ms/1000).toFixed(1)}s`:""}</span>`:`<div style="white-space:pre-wrap">${esc(m.text)}</div>`;
    return `<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai">${body}<div class="cmsg-act"><button class="btn" style="padding:3px 7px" onclick="copyChatMsg(${i})">📋 复制</button><button class="btn pu" style="padding:3px 7px" onclick="saveChatToMem(${i})">🧠 存记忆</button>${m.adopted?`<span class="bok">✅ 已写入《${esc(m.adoptedTo)}》</span>`:(m.dismissed?"":`${adoptTarget?`<button class="btn pm" style="padding:3px 7px" onclick="adoptChat(${i})">✅ 写入《${esc(adoptTarget.title)}》</button>`:""}<button class="btn" style="padding:3px 7px" onclick="dismissChat(${i})">🙈</button>`)}</div></div></div>`;
  }).join(""):`<div style="text-align:center;padding:28px 14px;color:#64748b"><h3 style="color:var(--p);margin-bottom:6px">💬 AI 造纸工艺顾问</h3><p style="font-size:12.5px;line-height:1.7">可选中上方工艺单提问，点 <strong>⚙️ 选项</strong> 切换全局模型（支持 Gemini / ChatGPT / Meta Muse / 国内接口）或开启上下文。</p></div>`;

  if(chatBusy) msgHtml+=`<div class="cmsg-row ai"><div class="cmsg-meta">🤖 AI 总工</div><div class="cmsg ai" style="background:#f0f9ff;border-color:#7dd3fc;color:#0369a1">⏳ 正在使用全局模型 <strong>${esc(ac.mod)}</strong> 分析中...</div></div>`;

  const quickChips=`<button class="qchip" onclick="quickAsk('根据当前工艺单和最近生产数据，预测下班风险并给出调机措施')">🔮 预测下班风险</button><button class="qchip" onclick="quickAsk('对比最近两班实际生产参数波动原因和调整顺序')">📊 对比两班波动</button><button class="qchip" onclick="quickAsk('整理本班交接重点与红线清单')">📝 交接要点</button><button class="qchip" onclick="quickAsk('耐折不足、表面掉粉、分层怎么按优先级调机？')">⚙️ 调机优先级</button>`;
  const showDrawer=chatOptOpen||(window.innerWidth>900&&!cur.msgs.length);

  $("ws").innerHTML=`<div class="chat-shell" id="chatDropZone">
    <div class="chat-hist ${chatHistCollapsed?"collapsed":""}" id="chatHistBox">
      <div class="chat-hist-top"><button class="btn a" style="width:100%" onclick="newChatSess()">+ 新建对话</button></div>
      <div class="chat-hist-list">${histHtml}</div>
    </div>
    <div class="chat-main">
      <div class="chat-top">
        <div class="chat-top-grp">
          <button class="btn chat-hist-tog" style="padding:4px 8px" onclick="togChatHist()" title="收起/展开左侧会话">◧</button>
          <select class="chat-sess-sel" onchange="selChatSess(this.value)">${sessOpts}</select>
          <button class="btn a" style="padding:4px 8px" onclick="newChatSess()" title="新建对话">+新</button>
          <button class="btn" style="padding:4px 8px" onclick="togChatOpt()">⚙️ 选项</button>
          <button class="btn p" id="chatAiModBtn" style="padding:4px 8px;font-size:11.5px" onclick="typeof openAiCfg==='function'&&openAiCfg()">🤖 ${esc(ac.mod)}${ac.key?"":" (未填Key)"}</button>
        </div>
        <div class="chat-top-grp grow">
          <select class="chat-sheet-sel" onchange="onChatSheetChange(this.value)">${sheetOpts}</select>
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
  const {key,bucket}=safeActiveAiCfg();
  if(!key){if(typeof openAiCfg==="function") openAiCfg();return alert(`请先配置 ${bucket} 的 API Key！`);}
  const cs=ensureChat(), cur=cs.find(x=>x.id===curChatId)||cs[0], s=chatSheetId?all.find(x=>x.id===chatSheetId):null;
  if(cur.msgs.length===0&&q) cur.title=q.slice(0,14);
  /* V16.33：prepImgForAi 缺失时退回原图地址，不整段失败 */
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
    const prompt=`这是造纸工业工程咨询对话。你是资深造纸制浆与抄纸工艺总工。请针对提问给出专业可落地建议，严格按下列 JSON 字段输出：
{"title":"本次主题(<=18字)","conclusion":"一句话总体结论","sections":[{"type":"engine|linkage|control|risk|field","title":"分块标题","items":["可执行建议1","建议2"]}],"craft":[{"item":"工艺参数名","value":"建议取值","note":"依据"}],"production":[{"item":"生产数据项","value":"目标或实测值","note":"调整方向"}]}
【要求】1 禁止 markdown、星号、井号与列表连字符；2 无依据的表格项可留空数组；3 只输出纯 JSON。${ctxStr}${histCtx}\n【本次问题】：${q}`;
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