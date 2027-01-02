// --- START OF FILE mao_method_ai.js ---
/* mao_method_ai.js — V17.43 方法论页「AI 能力」独立模块
   ── 默认全部走全站统一的 ai_router.js（role = "method"，默认智谱 GLM + Cloudflare 代理），
      可随时在「AI 配置中心」切换为走 Supabase 中转或更换方法论专属模型，不影响造纸台账与精读页
   ── 仅在用户显式勾选「本页独立备用配置」时，才启用旧版独立 Key/接口兜底，且请求仍经 ai_router.js 中转防跨域 */

const MAO_AI_FILE = location.protocol === "file:";
const MAO_AI_HOSTED = /\.github\.io$/i.test(location.hostname);
const PROXY = (MAO_AI_FILE || MAO_AI_HOSTED) ? "" : location.origin;

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let KB_API = {
  kb: function () { return { methods: [], articles: [], cases: [] }; },
  kbReady: function () { return false; }
};
function setKbApi(api) {
  if (!api || typeof api.kb !== "function" || typeof api.kbReady !== "function") return false;
  KB_API = api;
  return true;
}

/* ================= 备用服务商列表（仅独立模式使用） ================= */
const PROVIDERS = [
  { id: "zhipu", name: "智谱 GLM-4-Flash", free: true, base: "https://open.bigmodel.cn/api/paas/v4/chat/completions", model: "glm-4-flash", models: ["glm-4-flash", "glm-4-air", "glm-4-plus"], note: "flash 长期免费，速度够用", keyUrl: "https://open.bigmodel.cn/usercenter/apikeys" },
  { id: "hunyuan", name: "腾讯混元 Lite", free: true, base: "https://api.hunyuan.cloud.tencent.com/v1/chat/completions", model: "hunyuan-lite", models: ["hunyuan-lite", "hunyuan-turbos-latest"], note: "lite 模型免费额度", keyUrl: "https://console.cloud.tencent.com/hunyuan/start" },
  { id: "silicon", name: "硅基流动", free: true, base: "https://api.siliconflow.cn/v1/chat/completions", model: "Qwen/Qwen2.5-7B-Instruct", models: ["Qwen/Qwen2.5-7B-Instruct", "Qwen/Qwen2.5-14B-Instruct", "deepseek-ai/DeepSeek-V3"], note: "有免费模型，也常送额度", keyUrl: "https://cloud.siliconflow.cn/account/ak" },
  { id: "ark", name: "豆包（火山方舟）", free: true, base: "https://ark.cn-beijing.volces.com/api/v3/chat/completions", model: "", models: [], note: "模型名要填控制台的“推理接入点 ID”（ep- 开头）", keyUrl: "https://console.volcengine.com/ark" },
  { id: "deepseek", name: "DeepSeek", free: false, base: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat", models: ["deepseek-chat", "deepseek-reasoner"], note: "没有免费额度，但便宜、中文稳", keyUrl: "https://platform.deepseek.com/api_keys" },
  { id: "custom", name: "自定义 OpenAI 兼容", free: false, base: "", model: "", models: [], note: "任何兼容 /chat/completions 的地址", keyUrl: "" }
];
const P = id => PROVIDERS.find(p => p.id === id) || PROVIDERS[0];

const GUIDE = {
  zhipu: {
    site: "智谱开放平台", url: "https://open.bigmodel.cn/usercenter/apikeys",
    steps: [
      "打开 <b>open.bigmodel.cn</b>，手机号注册",
      "登录后点右上角头像 →「API Keys」→「创建 API Key」",
      "复制完整 API Key（回到【AI 配置中心 → ② 供应商与密钥 → 智谱 GLM】粘入即可）"
    ],
    tip: "glm-4-flash / glm-4.7-flash 长期免费。"
  },
  deepseek: {
    site: "DeepSeek 开放平台", url: "https://platform.deepseek.com/api_keys",
    steps: ["打开 <b>platform.deepseek.com</b> 注册充值", "创建 API key 并复制"],
    tip: "如用 qnaigc 网关请填对应网关 Key。"
  }
};
function keyGuideHTML(p) {
  const g = GUIDE[p.id];
  if (!g) return "";
  return `<details style="margin-top:12px;border:1px solid var(--line);padding:0 14px;background:#fffdf8">
    <summary style="cursor:pointer;font-size:13.5px;padding:12px 0">不知道去哪拿 Key？<b>${esc(p.name)}</b> 领取步骤</summary>
    <ol style="font-size:13.5px;line-height:1.95;color:var(--ink2);padding-left:20px;margin:6px 0 0">${g.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    <p class="hint" style="margin:10px 0">${g.tip}</p>
    <p style="margin:0 0 14px;font-size:13.5px"><a href="${g.url}" target="_blank" rel="noopener">打开 ${esc(g.site)} →</a></p>
  </details>`;
}

/* ================= 独立模式兼容设置与加密 ================= */
const LS_KEY = "mk.settings.v1";
const LS_SEAL = "mk.seal.v1";
const LS_LOCK = "mk.lastquote";
let CFG = loadCfg();
function loadCfg() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { }
  const dft = {
    provider: "zhipu", model: "", base: "",
    proxy: location.protocol !== "file:" && !!PROXY,
    remember: true,
    useOwn: !!(window.AIRouter && AIRouter.methodUseOwn())
  };
  return Object.assign(dft, c);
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
let memoryKey = "";

/* ================= 检索与提示词 ================= */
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

function buildPrompt(situation) {
  if (!KB_API.kbReady()) throw new Error("知识库还在加载中，请等一两秒再点「开始拆解」。");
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

/* ================= 统一通道探测与调用 ================= */
async function probeProxy() {
  if (!window.AIRouter) return { ok: false, msg: "js/ai_router.js 未加载" };
  const res = AIRouter.resolve("method");
  const route = res.preferredRoute;
  if (route === "direct") return { ok: true, msg: "当前设定为浏览器直连模式" };
  const url = AIRouter.channelUrl(route);
  if (!url) return { ok: false, msg: `「${AIRouter.CHANNELS[route]?.name || route}」地址还没填，请打开【AI 配置中心】填写。` };
  const r = await AIRouter.probeChannelUrl(route, null);
  return { ok: !!r.ok, msg: r.ok ? `通道可用（${r.ms} ms）` : "通道不可达或未放行跨域，请打开【AI 配置中心 → ① 中转通道】检测" };
}

function endpoint() {
  if (window.AIRouter) {
    const r = AIRouter.resolve("method");
    return { url: r.base || "", model: r.model || "", name: r.model || "未配置", from: "router" };
  }
  const p = P(CFG.provider);
  return { url: CFG.base || p.base, model: CFG.model || p.model, name: p.name, from: "local" };
}

async function callLLM({ messages, onDelta, signal, max_tokens = 2400, temperature = 0.55 }) {
  if (!window.AIRouter) {
    throw new Error("js/ai_router.js 没加载：请确认它与 mao_method.html 在同一目录");
  }
  if (!CFG.useOwn) {
    try {
      return await AIRouter.call({
        role: "method", messages: messages, stream: true, onDelta: onDelta,
        signal: signal, maxTokens: max_tokens, temperature: temperature
      });
    } catch (e) {
      throw new Error(humanErr(e && e.message ? e.message : String(e)) + (e && e.hint ? "（" + e.hint + "）" : ""));
    }
  }
  const p = P(CFG.provider);
  const key = String(memoryKey || "").trim();
  if (!key) {
    throw new Error("备用配置还没解锁 Key：请填入 Key 或切回统一配置");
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
  for (let cut = s.length; cut > 20; cut -= 1) {
    const t = s.slice(0, cut).replace(/,\s*$/, "");
    for (const tail of ["}", "]}", "\"}", "\"]}", "}}"]) {
      try { return JSON.parse(t + tail); } catch { }
    }
  }
  throw new Error("模型返回的不是完整 JSON，可以重试一次");
}
function validate(out) {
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

function humanErr(msg) {
  const m = String(msg || "");
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return "网络或中转未通：请点顶部模型按钮打开【AI 配置中心】检查中转地址与跨域测试。";
  if (/401|Authentication|invalid.*key|api key|令牌/i.test(m)) return "Key 不对或失效了，请在【AI 配置中心 → ② 供应商与密钥】核对。";
  if (/402|余额|insufficient|quota|额度/i.test(m)) return "额度用完了，换一家免费模型或充值。";
  if (/404|model.*not|no such model/i.test(m)) return "模型名不对，请在【AI 配置中心】更换模型。";
  if (/429|rate|频繁|too many/i.test(m)) return "请求太频繁或免费额度限流，等一分钟再试。";
  return m;
}