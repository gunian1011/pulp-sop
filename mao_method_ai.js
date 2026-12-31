/* mao_method_ai.js — 方法论页「AI 能力」独立模块（V16.28 拆分）
   ── 从 mao_method.html 内联脚本中整块拆出：服务商清单、旧版加密 Key 兜底、检索与提示词、
      台账配置接管（sop_gai_cfg）、代理体检、AI 请求与响应解析、错误文案
   ── 页面壳（mao_method.html）只留视图与交互：今后改 AI 只改本文件，改知识库内容才改 mao_kb.js / mao_kb.json
   ── 引入方式：普通 <script>，且必须在主内联脚本之前。这里用顶层声明提供全局绑定，
      主脚本仍按原样引用 CFG / callLLM / ledgerAiCfg 等名字，不需改业务代码
   ── 唯一反向依赖：知识库读取入口（kb / kbReady），由主脚本定义后用 setKbApi() 注入，
      避免 AI 模块直接耦合知识库变量，也避免知识库没就绪时报错 */

/* ===== 运行环境（与页面壳同一套判断；主脚本内部另有局部同名常量，互不影响） ===== */
const MAO_AI_FILE = location.protocol === "file:";
const MAO_AI_HOSTED = /\.github\.io$/i.test(location.hostname);
const PROXY = (MAO_AI_FILE || MAO_AI_HOSTED) ? "" : location.origin;

/* ===== HTML 转义（独立一份：本文件不能依赖页面壳里的局部 esc） ===== */
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ===== 知识库入口注入 =====
   页面壳在定义 kb() / kbReady() 之后调用 setKbApi()；未注入时这里返回空壳，
   不会因为知识库还没到位而报 null 错误 */
let KB_API = {
  kb: function () { return { methods: [], articles: [], cases: [] }; },
  kbReady: function () { return false; }
};
function setKbApi(api) {
  if (!api || typeof api.kb !== "function" || typeof api.kbReady !== "function") return false;
  KB_API = api;
  return true;
}

/* ================= 服务商 ================= */
const PROVIDERS = [
  { id: "zhipu", name: "智谱 GLM-4-Flash", free: true, base: "https://open.bigmodel.cn/api/paas/v4/chat/completions", model: "glm-4-flash", models: ["glm-4-flash", "glm-4-air", "glm-4-plus"], note: "flash 长期免费，速度够用", keyUrl: "https://open.bigmodel.cn/usercenter/apikeys" },
  { id: "hunyuan", name: "腾讯混元 Lite", free: true, base: "https://api.hunyuan.cloud.tencent.com/v1/chat/completions", model: "hunyuan-lite", models: ["hunyuan-lite", "hunyuan-turbos-latest"], note: "lite 模型免费额度", keyUrl: "https://console.cloud.tencent.com/hunyuan/start" },
  { id: "silicon", name: "硅基流动", free: true, base: "https://api.siliconflow.cn/v1/chat/completions", model: "Qwen/Qwen2.5-7B-Instruct", models: ["Qwen/Qwen2.5-7B-Instruct", "Qwen/Qwen2.5-14B-Instruct", "deepseek-ai/DeepSeek-V3"], note: "有免费模型，也常送额度", keyUrl: "https://cloud.siliconflow.cn/account/ak" },
  { id: "ark", name: "豆包（火山方舟）", free: true, base: "https://ark.cn-beijing.volces.com/api/v3/chat/completions", model: "", models: [], note: "模型名要填控制台的“推理接入点 ID”（ep- 开头）", keyUrl: "https://console.volcengine.com/ark" },
  { id: "deepseek", name: "DeepSeek", free: false, base: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat", models: ["deepseek-chat", "deepseek-reasoner"], note: "没有免费额度，但便宜、中文稳", keyUrl: "https://platform.deepseek.com/api_keys" },
  { id: "custom", name: "自定义 OpenAI 兼容", free: false, base: "", model: "", models: [], note: "任何兼容 /chat/completions 的地址", keyUrl: "" },
];
const P = id => PROVIDERS.find(p => p.id === id) || PROVIDERS[0];

/* 免费 Key 领取教程：选到哪家，就看哪家 */
const GUIDE = {
  zhipu: {
    site: "智谱开放平台", url: "https://open.bigmodel.cn/usercenter/apikeys",
    steps: [
      "打开 <b>open.bigmodel.cn</b>，手机号注册（要个人实名，几分钟）",
      "登录后点右上角头像 →「API Keys」→「创建 API Key」",
      "复制 <code>sk-</code> 开头那一整串（只显示一次），回到这里粘进第三步",
    ],
    tip: "模型名留空就是 glm-4-flash，这个模型长期免费，不花钱。",
  },
  hunyuan: {
    site: "腾讯云混元控制台", url: "https://console.cloud.tencent.com/hunyuan/api-key",
    steps: [
      "用微信或 QQ 登录<b>腾讯云</b>，完成个人实名认证",
      "进入「腾讯混元大模型」控制台，点「开通」（lite 模型免费）",
      "在「API Key 管理」页点「创建 API Key」，复制那一串",
    ],
    tip: "模型名留空就是 hunyuan-lite，免费额度够日常用。",
  },
  silicon: {
    site: "硅基流动", url: "https://cloud.siliconflow.cn/account/ak",
    steps: [
      "打开 <b>cloud.siliconflow.cn</b>，手机号注册（新用户送额度）",
      "左侧菜单「API 密钥」→「新建 API 密钥」",
      "复制 <code>sk-</code> 开头那一整串",
    ],
    tip: "模型填 Qwen/Qwen2.5-7B-Instruct（免费），或者从下面下拉列表里挑。",
  },
  deepseek: {
    site: "DeepSeek 开放平台", url: "https://platform.deepseek.com/api_keys",
    steps: [
      "打开 <b>platform.deepseek.com</b>，注册并充值（没有免费额度，但很便宜）",
      "左侧「API keys」→「创建 API key」",
      "复制 <code>sk-</code> 开头那一整串",
    ],
    tip: "模型留空 = deepseek-chat；要看推理过程可以填 deepseek-reasoner。",
  },
};
function keyGuideHTML(p) {
  const g = GUIDE[p.id];
  if (!g) return "";
  return `<details style="margin-top:12px;border:1px solid var(--line);padding:0 14px;background:#fffdf8">
    <summary style="cursor:pointer;font-size:13.5px;padding:12px 0">不知道去哪拿 Key？<b>${esc(p.name)}</b> 免费领取步骤（3 步）</summary>
    <ol style="font-size:13.5px;line-height:1.95;color:var(--ink2);padding-left:20px;margin:6px 0 0">${g.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    <p class="hint" style="margin:10px 0">${g.tip}</p>
    <p style="margin:0 0 14px;font-size:13.5px"><a href="${g.url}" target="_blank" rel="noopener">打开 ${esc(g.site)} →</a></p>
  </details>`;
}

/* ================= 设置与加密 ================= */
const LS_KEY = "mk.settings.v1";     // 非敏感设置
const LS_SEAL = "mk.seal.v1";        // 加密后的 key
const LS_LOCK = "mk.lastquote";      // 金句记录
let CFG = loadCfg();
function loadCfg() {
  let c = {};
  let fresh = false;
  try {
    const raw = localStorage.getItem(LS_KEY);
    fresh = !raw;
    c = JSON.parse(raw || "{}");
  } catch { }
  // 用服务打开时默认借用服务器上的 Key（零配置）；本地文件打开时默认直连
  // 头一次打开默认落在免费那家，别人拿到文件不用先充钱
  /* V16.29：useOwn=false → 走台账「AI 总控」的统一配置；true → 用本页这份独立配置（备用） */
  const dft = { provider: fresh ? "zhipu" : "deepseek", model: "", base: "", proxy: location.protocol !== "file:" && !!PROXY, remember: true,
    useOwn: !!(window.AIRouter && AIRouter.methodUseOwn()) };
  const cfg = Object.assign(dft, c);
  return cfg;
}
function saveCfg() { try { localStorage.setItem(LS_KEY, JSON.stringify(CFG)); } catch { } }

const hasSubtle = !!(window.crypto && window.crypto.subtle && window.isSecureContext);
const b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const enc = new TextEncoder(), dec = new TextDecoder();

async function deriveKey(pw, salt) {
  const km = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" }, km,
    { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function sealKey(plain, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await deriveKey(pw, salt);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(plain));
  const rec = { v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
  localStorage.setItem(LS_SEAL, JSON.stringify(rec));
  return rec;
}
async function openSeal(pw) {
  const rec = JSON.parse(localStorage.getItem(LS_SEAL) || "null");
  if (!rec) throw new Error("没有保存过 Key");
  const k = await deriveKey(pw, unb64(rec.salt));
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(rec.iv) }, k, unb64(rec.ct));
  return dec.decode(pt);
}
const hasSeal = () => !!localStorage.getItem(LS_SEAL);
let memoryKey = "";   // 本次会话已解锁的 key（只在内存）

/* ================= 检索（与后端同款 bigram） ================= */
const STOP = new Set("我的你他她它是在了有不这那个就都而及与或一个上下来去说要会能可以自己人什么怎么因为所以但是如果还是已经现在时候对也被把让从到很没更多少些".split(""));
function grams(s) {
  const t = String(s || "").replace(/[^一-龥a-zA-Z0-9]/g, "");
  const g = new Set();
  for (let i = 0; i < t.length - 1; i++) {
    const x = t.slice(i, i + 2);
    if (!STOP.has(x[0]) && !STOP.has(x[1])) g.add(x);
  }
  return g;
}
function score(q, t) { const a = grams(q), b = grams(t); let n = 0; for (const x of a) if (b.has(x)) n++; return n; }
function pick(q, arr, w, n) { return arr.map(x => ({ x, s: score(q, w(x)) })).sort((p, q2) => q2.s - p.s).slice(0, n); }

/* ================= Prompt ================= */
function buildPrompt(situation) {
  /* 就绪保护：知识库没到位时先给一句人话提示，不带 null 去 map */
  if (!KB_API.kbReady()) throw new Error("知识库还在加载中，请等一两秒再点「开始拆解」；若一直停在这里，点页面上的「重新加载知识库」。");
  const idx = KB_API.kb().methods.map(m => `${m.id}|${m.name}|${m.hook}|${(m.steps || []).join("→")}`).join("\n");
  const topM = pick(situation, KB_API.kb().methods, m => [m.name, m.hook, m.fit, m.risk, m.quote, m.cat].join(""), 12).map(r => r.x);
  const cards = topM.map(m => `【${m.name}】出处：${m.src}\n原话：${m.quote || "（无原文，后人概括）"}\n适配：${m.fit}\n风险：${m.risk}`).join("\n\n");
  const topA = pick(situation, KB_API.kb().articles.filter(a => a.gist), a => [a.title, a.gist, a.situation, (a.tags || []).join("")].join(""), 5).map(r => r.x);
  const arts = topA.map(a => `《${a.title.replace(/（.*?）/g, "")}》主旨：${a.gist}；情境：${a.situation}`).join("\n");
  return `【方法论索引】（id|名称|解决什么问题|步骤）
${idx}

【可选原文卡片】
${cards}

【可参考的历史场景】
${arts}

【用户困境】
${situation}`;
}
const SYSTEM = "你是一名冷静、务实的决策顾问，唯一的知识体系是毛泽东的方法论。你不喊口号、不做政治评价、不复述宏大叙事，只做三件事：看清形势、选对方法、给出可执行动作。语气克制、具体、有分寸，像一个见过事的老参谋。";
const INSTR = `请基于上面的方法论，拆解用户的困境。只输出 JSON（不要 markdown 代码块）：
{
 "read": {
   "main": "这件事的主要矛盾是什么，一句话，必须具体到人/事/利益",
   "friends": "谁是你的同盟、谁是对手、谁是观望的中间派，各自为什么",
   "balance": "双方力量对比：你强在哪、弱在哪、时间站在谁那边",
   "trap": "你正在被拖进什么节奏，对方想让你干什么"
 },
 "methods": [
   {"id":"必须来自上面的索引 id","name":"方法名","why":"为什么这条对得上，必须引用用户的具体细节","quote":"从可选卡片里原样复制一句，没有就留空","source":"出处"}
 ],
 "plan": [
   {"title":"24小时内","action":"今晚/明天能做的具体动作，含话术或数字"},
   {"title":"这周","action":"..."},
   {"title":"长期","action":"..."}
 ],
 "counter": ["对方最可能怎么破，你怎么接；写2-4条"],
 "avoid": ["现在绝对不要做的2-3件事"],
 "line": "一句话总结，30字以内，不要模仿毛的口吻"
}
硬要求：
1. methods 选 1-3 条，不要贪多；宁可选一条真正对得上的。
2. why 和 action 里必须出现用户困境中的具体人或事，不能写通用套话。
3. quote 只能从【可选原文卡片】里逐字复制；没有合适的就留空字符串，绝不编造。
4. 不涉及阶级斗争、路线斗争等与用户场景无关的政治内容。
5. 全部简体中文。`;

/* ================= V16.24：复用台账/精读页的「AI 代理」配置 =================
   ── 原来本页只套用了台账的模型和 Key，代理字段被丢掉，于是浏览器直连
      open.bigmodel.cn 这类不带 CORS 放行头的接口一律 Failed to fetch；
   ── 现在按台账同一套规则取代理：切到智谱且填了智谱专用代理就用它，否则用通用代理，
      台账里选了「本机直连」(aiProxyOff) 就直连；
   ── 请求顺序：代理优先 → 代理不通自动回退直连，最多两条，不重复同一地址。 */
let LEDGER_PX = { global: "", zhipu: "", off: false };
function readLedgerPx() {
  try {
    const s = JSON.parse(localStorage.getItem("sop_gai_cfg") || "{}");
    LEDGER_PX.global = String(s.aiProxy || "").trim();
    LEDGER_PX.zhipu = String(s.aiProxyZhipu || "").trim();
    LEDGER_PX.off = !!s.aiProxyOff;
  } catch (e) { LEDGER_PX = { global: "", zhipu: "", off: false }; }
  return LEDGER_PX;
}
function isZpHost(u) { return /bigmodel\.cn/i.test(String(u || "")); }
function pxFor(url) {
  const px = readLedgerPx();
  if (px.off) return "";
  if (isZpHost(url) && px.zhipu) return px.zhipu;   /* 智谱专用代理只在智谱时生效 */
  return px.global;
}
/* 与台账 applyAiProxy 保持一致的 5 种写法：根域名 / ?url= / ?url={url} / {url} / {path} / 路径式 */
function applyPx(ep, pxRaw) {
  const px = String(pxRaw || "").trim();
  if (!px) return ep;
  if (px.includes("{url}")) return px.split("{url}").join(encodeURIComponent(ep));
  let tpath = "/";
  const mm = String(ep).match(/^https?:\/\/[^/]+(\/.*)$/);
  if (mm && mm[1]) tpath = mm[1];
  if (px.includes("{path}")) return px.replace("{path}", tpath.replace(/^\//, ""));
  if (/[?&]url=$/i.test(px)) return px + encodeURIComponent(ep);
  const base = px.replace(/\/+$/, "");
  if (/\/api\/paas(\/v\d+)?$/i.test(base)) return base + tpath.replace(/^\/api\/paas(\/v\d+)?/i, "");
  if (/\/chat\/completions$/i.test(base)) return base;
  return base + "/?url=" + encodeURIComponent(ep);
}

/* ================= V16.26：AI 彻底接管台账配置 =================
   ── 本页不再维护自己的一套模型 / Key：一律读 index.html 里「AI 配置」写进 localStorage 的 sop_gai_cfg
      （prov / mod / url / key / keys[host] / aiProxy / aiProxyZhipu / aiProxyOff）
   ── 只有台账完全没配置时，才退回本页旧的加密 Key 方式（保住老用户）
   ── 本页设置面板里的模型与 Key 只作为兼容保留，实际请求不再使用它们 */
function guessBaseByMod(mod) {
  const m = String(mod || "").trim();
  if (/^glm-/i.test(m)) return "https://open.bigmodel.cn/api/paas/v4";
  if (/^deepseek-(?!ai\/)/i.test(m)) return "https://api.qnaigc.com/v1";
  if (/^gemini-/i.test(m)) return "https://generativelanguage.googleapis.com/v1beta/openai";
  if (/^(gpt-|o[134]-)/i.test(m)) return "https://api.openai.com/v1";
  if (/^muse-/i.test(m)) return "https://api.meta.ai/v1";
  if (/^qwen/i.test(m) && !/^Qwen\//.test(m)) return "https://dashscope.aliyuncs.com/compatible-mode/v1";
  if (/^(kimi-|moonshot-)/i.test(m)) return "https://api.moonshot.cn/v1";
  if (/^(Qwen\/|Pro\/)/.test(m)) return "https://api.siliconflow.cn/v1";
  return "";
}
function ledgerAiCfg() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem("sop_gai_cfg") || "{}") || {}; } catch (e) { c = {}; }
  const prov = String(c.prov || "").trim();
  const mod = String(c.mod || "").trim();
  let base = String(c.url || "").trim().replace(/\/+$/, "");
  if (!base && mod) base = guessBaseByMod(mod);
  let ep = "";
  if (prov === "gemini") {
    ep = base
      ? (/\/openai\//i.test(base) ? base + "/chat/completions" : base + "/openai/chat/completions")
      : "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  } else if (base) {
    ep = /\/chat\/completions$/i.test(base) ? base : base + "/chat/completions";
  } else if (prov === "chatgpt") {
    ep = "https://api.openai.com/v1/chat/completions";
  }
  let bucket = "";
  try { bucket = new URL(ep).host; } catch (e) { bucket = ""; }
  const ks = c.keys || {};
  const key = String(ks[bucket] || ks[prov] || ks[mod] || c.key || "").trim();
  return { prov: prov, mod: mod, ep: ep, key: key, name: mod || prov || "未配置" };
}

/* ================= V16.27：代理体检 & 非 JSON 响应诊断 ================= */
function describeBadBody(raw) {
  const txt = String(raw || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const px = pxFor(endpoint().url);
  const head = "代理返回的内容不是 AI 接口数据（原始内容：" + (txt || "空") + "）";
  if (/supabase/i.test(txt)) {
    return head + " —— 你填的代理是 Supabase 项目地址，它只会回一句纯文本，不能当 AI 中转。"
      + "请把产品包里的 worker_zhipu.js 部署到 Cloudflare Workers，再把 Worker 根地址（形如 https://xxx.workers.dev）填进台账「🔑 AI 总控 → ① 通道」。"
      + (px ? "当前代理：" + px : "");
  }
  if (/<html|<!doctype/i.test(txt)) return head + " —— 这是网页 HTML，通常说明代理地址指错了地方（或该路径 404）。";
  return head + (px ? "　当前代理：" + px : "　台账里没填代理时，智谱这类接口会被浏览器跨域拦死。");
}

/* 代理体检：直接 GET 代理根地址，看它到底是不是我们那个 Worker */
async function probeProxy() {
  /* V16.29：检测的是「AI 总控 → ① 通道」里那个 Cloudflare Worker */
  const px = window.AIRouter ? AIRouter.channelUrl("cf") : pxFor(endpoint().url);
  if (!px) {
    return { ok: false, msg: "台账「🔑 AI 总控 → ① 通道」里还没填 Cloudflare Worker 地址。智谱 open.bigmodel.cn 不返回跨域放行头，浏览器直连必定失败，必须有一个中转。" };
  }
  const base = String(px).split("?")[0].replace(/\/+$/, "");
  try {
    const r = await fetch(base + "/?probe=" + Date.now(), { method: "GET" });
    const txt = await r.text();
    let j = null;
    try { j = JSON.parse(txt); } catch (e) { j = null; }
    if (j && j.worker) {
      const allow = Array.isArray(j.allow) ? j.allow : [];
      const hasZp = allow.some(function (d) { return /bigmodel/i.test(String(d)); });
      return {
        ok: hasZp,
        msg: "Worker 可访问：" + j.worker + " " + (j.version || "") +
          "，白名单 " + allow.length + " 个域名" + (hasZp ? "（含 bigmodel.cn ✓）" : "（⚠ 不含 bigmodel.cn，智谱请求会被 worker 拒掉，需要更新 worker 代码）")
      };
    }
    if (/supabase/i.test(txt)) {
      return { ok: false, msg: "这个地址是 Supabase，不是 AI 中转（它回的是：" + txt.replace(/\s+/g, " ").slice(0, 40) + "）。请改用 Cloudflare Worker 地址。" };
    }
    return { ok: false, msg: "代理返回的不是 Worker 自检数据（" + txt.replace(/\s+/g, " ").slice(0, 60) + "）。多半地址填错或 Worker 没部署成功。" };
  } catch (e) {
    return { ok: false, msg: "连不上通道：" + (e && e.message ? e.message : e) + "。检查地址是否写错、Worker 是否已部署、网络是否拦截。" };
  }
}

/* ================= 调模型（流式） ================= */
function endpoint() {
  /* V16.29：真实地址由 ai_router.js 按「通道 + 供应商 + 模型」算出来，这里只给界面展示用 */
  if (window.AIRouter) {
    const r = AIRouter.resolve("method");
    return { url: r.base || "", model: r.model || "", name: r.model || "未配置", from: "router" };
  }
  const L = ledgerAiCfg();
  if (L.ep) return { url: L.ep, model: L.mod, name: L.name, from: "ledger" };
  const p = P(CFG.provider);
  return { url: CFG.base || p.base, model: CFG.model || p.model, name: p.name, from: "local" };
}
/* ================= V16.29：统一调度 =================
   ── 默认（CFG.useOwn 为假）：走台账「AI 总控」里的 <b>method</b> 角色，模型在总控或本页都能选
   ── 打开「本页独立配置」：用本页的服务商 / 模型 / 接口 / 加密 Key，但请求同样经 ai_router.js
      的通道转发（智谱这类不支持浏览器直连的供应商不会再被直连，杜绝跨域原始英文报错）
   ── 无论哪条路线，中转地址、通道重试、错误诊断都在 ai_router.js 里，本页不再自己拼代理 */
async function callLLM({ messages, onDelta, signal, max_tokens = 2400, temperature = 0.55 }) {
  if (!window.AIRouter) {
    throw new Error("ai_router.js 没加载：页面取不到 ./ai_router.js，请确认它与 mao_method.html 在同一目录");
  }
  if (!CFG.useOwn) {
    try {
      return await AIRouter.call({
        role: "method", messages: messages, stream: true, onDelta: onDelta,
        signal: signal, maxTokens: max_tokens, temperature: temperature
      });
    } catch (e) {
      throw new Error(humanErr(e && e.message ? e.message : String(e)));
    }
  }
  /* —— 备用路线：本页独立配置（同样走通道） —— */
  const p = P(CFG.provider);
  const key = String(memoryKey || "").trim();
  if (!key) {
    throw new Error("备用配置还没解锁 Key：在本页「设置 → 第三步」粘一个 Key 并点「先这么用」，或者关掉「改用本页独立配置」回到台账 AI 总控");
  }
  const base = String(CFG.base || p.base || "").replace(/\/+$/, "");
  try {
    return await AIRouter.callRaw({
      url: base, model: String(CFG.model || p.model || "").trim(), prov: p.id, key: key,
      messages: messages, stream: true, onDelta: onDelta,
      signal: signal, maxTokens: max_tokens, temperature: temperature
    });
  } catch (e) {
    throw new Error(humanErr(e && e.message ? e.message : String(e)));
  }
}

/* ================= 解析与校验 ================= */
function parseJSON(text) {
  let s = String(text || "").trim();
  s = s.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a > 0 || b < s.length - 1) s = s.slice(a >= 0 ? a : 0, b >= 0 ? b + 1 : s.length);
  try { return JSON.parse(s); } catch { }
  // 尝试补齐被截断的 JSON
  for (let cut = s.length; cut > 20; cut -= 1) {
    const t = s.slice(0, cut).replace(/,\s*$/, "");
    for (const tail of ["}", "]}", "\"}", "\"]}", "}}"]) {
      try { return JSON.parse(t + tail); } catch { }
    }
  }
  throw new Error("模型返回的不是完整 JSON，可以重试一次");
}
function validate(out) {
  /* 就绪保护：知识库未就绪时不做 id 过滤与兜底，避免把模型已经给出的结果清空 */
  const mById = new Map(KB_API.kb().methods.map(m => [m.id, m]));
  out.read = out.read || {};
  out.methods = (out.methods || []).filter(m => m && mById.has(m.id)).slice(0, 3).map(m => {
    const k = mById.get(m.id);
    return { ...m, name: k.name, quote: (m.quote && m.quote.trim()) || k.quote || "", source: m.source || k.src || "", verified: !!k.quote_verified };
  });
  if (!out.methods.length && KB_API.kb().methods.length) {
    const cand = pick(JSON.stringify(out.read), KB_API.kb().methods, m => [m.name, m.hook, m.fit].join(""), 1)[0];
    const top = cand && cand.x;
    if (top) out.methods = [{ id: top.id, name: top.name, why: top.hook, quote: top.quote, source: top.src, verified: !!top.quote_verified }];
  }
  out.plan = Array.isArray(out.plan) ? out.plan : [];
  out.counter = Array.isArray(out.counter) ? out.counter : [];
  out.avoid = Array.isArray(out.avoid) ? out.avoid : [];
  return out;
}

/* ===== 错误文案（给人看得懂的原因） ===== */
function humanErr(msg) {
  const m = String(msg || "");
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return "网络没通：可能断网、被墙，或这家不允许网页直连。先换智谱 glm-4-flash（免费）试一次。";
  if (/401|Authentication|invalid.*key|api key|令牌/i.test(m)) return "Key 不对或失效了。去后台重新复制，整段粘贴，注意别带空格、引号、换行。";
  if (/402|余额|insufficient|quota|额度/i.test(m)) return "额度用完了，换一家免费的，或去充值。";
  if (/404|model.*not|no such model/i.test(m)) return "模型名不对。豆包要填 ep- 开头的接入点 ID；其他家先用默认值别改。";
  if (/429|rate|频繁|too many/i.test(m)) return "请求太频繁或免费额度限流，等一分钟再试。";
  return m;
}
