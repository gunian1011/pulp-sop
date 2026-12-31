/* ai_router.js — V16.29 全项目唯一的 AI 配置与调度模块
   ----------------------------------------------------------------------------
   把「通道 / 供应商 / 模型 / 角色」四层彻底分开：
   页面只声明「我是谁（角色）+ 要发什么（消息）」，中转地址、各供应商 Key、代理字段
   一律收在这一个文件里，页面代码不再直接出现。

   一、通道层 CHANNELS
      cf        Cloudflare Worker（主通道，必填）→ 请求形如 https://xxx.workers.dev/?url=<编码后的上游地址>
      supabase  Supabase 备用通道（可选，留空自动跳过）
      local     本机反代（可选，留空自动跳过）
      direct    直连（最后兜底，只有浏览器直连安全的供应商才允许）

   二、供应商层 PROVIDERS
      gemini / openai / zhipu / deepseek / qwen / kimi / siliconflow
      每个标注：是否允许浏览器直连（direct）、默认通道（chan）、备用通道（bak）、Key 归属（keyId）

   三、模型层 MODELS
      模型 ID → 所属供应商 → 首选通道 → 备用通道 → Key 归属；未登记的模型按前缀自动推断

   四、角色层 ROLES
      image 识图 / reader 经典精读 / method 方法论 / ledger 台账对话 / scan AI 扫描
      每个角色绑定一个模型，台账「AI 总控」里随时可换

   对外只有一个调用入口：
      AIRouter.call({ role:"ledger", prompt:"...", imgs:[], stream:true, onDelta:fn })
   失败按「主通道 → 备用通道 → 直连」依次自动重试；不支持直连的供应商（尤其智谱
   open.bigmodel.cn，实测不带 CORS 放行头）一律经 Worker 的 ?url= 形式转发；
   通道地址没填时抛中文提示，不静默失败、不冒原始英文报错。

   存储：sop_ai_router_v2  —— 本模块自己的配置
         sop_gai_cfg / mk.settings.v1 —— 只做只读迁移，原件保留不动，可随时回滚
   ---------------------------------------------------------------------------- */

/* eslint-disable no-var */
(function (g) {
  "use strict";

  var VER = "16.29";
  var LS_CFG = "sop_ai_router_v2";        /* 本模块配置 */
  var LS_GAI = "sop_gai_cfg";             /* 台账旧配置（迁移源，保留可回滚） */
  var LS_METHOD = "mk.settings.v1";       /* 方法论页旧配置（迁移源，保留可回滚） */

  /* ============================ 一、通道层 ============================ */
  /* main:true 表示主通道；url 空则跳过；direct 不是地址，只是「允许直连」的开关语义 */
  var CHANNELS = {
    cf: { id: "cf", name: "Cloudflare Worker", main: true, tip: "必填；只填根域名会自动拼成 ?url= 转发" },
    supabase: { id: "supabase", name: "Supabase 备用", main: false, tip: "可选，留空即跳过" },
    local: { id: "local", name: "本机反代", main: false, tip: "可选，留空即跳过" },
    direct: { id: "direct", name: "直连", main: false, tip: "只有允许直连的供应商才会用到" }
  };

  /* ========================= 二、供应商层 ========================= */
  /* direct: 是否允许浏览器直连（true = 官方接口带 CORS 放行头，可直连兜底）
     chan:   默认通道顺序；bak: 备用通道；keyId: Key 归属（按供应商分开存） */
  var PROVIDERS = {
    gemini: {
      id: "gemini", name: "Google Gemini", base: "https://generativelanguage.googleapis.com",
      kind: "gemini", direct: true, chan: ["cf", "supabase", "local", "direct"], bak: [],
      keyId: "gemini", host: "generativelanguage.googleapis.com", keyHint: "AIza...", free: true
    },
    openai: {
      id: "openai", name: "ChatGPT / OpenAI（含 Meta Muse）", base: "https://api.openai.com/v1",
      kind: "openai", direct: true, chan: ["cf", "supabase", "local", "direct"], bak: [],
      keyId: "openai", host: "api.openai.com", keyHint: "sk-..."
    },
    zhipu: {
      id: "zhipu", name: "智谱 GLM", base: "https://open.bigmodel.cn/api/paas/v4",
      kind: "openai", direct: false, chan: ["cf", "supabase", "local"], bak: [],
      keyId: "zhipu", host: "open.bigmodel.cn", keyHint: "32位.随机串"
    },
    deepseek: {
      id: "deepseek", name: "DeepSeek（qnaigc 网关）", base: "https://api.qnaigc.com/v1",
      kind: "openai", direct: false, chan: ["cf", "supabase", "local"], bak: [],
      keyId: "deepseek", host: "api.qnaigc.com", keyHint: "sk-..."
    },
    qwen: {
      id: "qwen", name: "阿里百炼 / 通义千问", base: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      kind: "openai", direct: false, chan: ["cf", "supabase", "local"], bak: [],
      keyId: "qwen", host: "dashscope.aliyuncs.com", keyHint: "sk-..."
    },
    kimi: {
      id: "kimi", name: "Kimi（月之暗面）", base: "https://api.moonshot.cn/v1",
      kind: "openai", direct: false, chan: ["cf", "supabase", "local"], bak: [],
      keyId: "kimi", host: "api.moonshot.cn", keyHint: "sk-..."
    },
    siliconflow: {
      id: "siliconflow", name: "硅基流动", base: "https://api.siliconflow.cn/v1",
      kind: "openai", direct: false, chan: ["cf", "supabase", "local"], bak: [],
      keyId: "siliconflow", host: "api.siliconflow.cn", keyHint: "sk-..."
    }
  };

  /* =========================== 三、模型层 ===========================
     每一行：{id 模型 ID, prov 供应商, base 自定义接口地址(可选), key Key 归属(可选),
              chan 首选通道(可选), bak 备用通道(可选), direct 是否可直连(可选)}
     未登记的模型（手填的自定义模型 ID）由 inferModel() 按前缀推断 */
  var MODELS = [
    /* ChatGPT / OpenAI 官方 */
    { id: "gpt-4o", prov: "openai" },
    { id: "gpt-4o-mini", prov: "openai" },
    { id: "gpt-4.1", prov: "openai" },
    { id: "gpt-4.1-mini", prov: "openai" },
    { id: "gpt-5-mini", prov: "openai" },
    { id: "gpt-5.2", prov: "openai" },
    { id: "gpt-6-luna", prov: "openai" },
    { id: "gpt-6.1-terra", prov: "openai" },
    { id: "gpt-6.2-sol", prov: "openai" },
    { id: "gpt-6.2-astra", prov: "openai" },
    /* Google Gemini 官方 */
    { id: "gemini-3.8-flash", prov: "gemini" },
    { id: "gemini-4-hydrogen", prov: "gemini" },
    { id: "gemini-2.5-flash", prov: "gemini" },
    { id: "gemini-3-flash-preview", prov: "gemini" },
    { id: "gemini-3.5-flash-lite", prov: "gemini" },
    /* Meta Muse（走 openai 兼容，接口在 api.meta.ai，浏览器直连常被拦 → 不排直连） */
    { id: "muse-spark-1.3", prov: "openai", base: "https://api.meta.ai/v1", direct: false },
    { id: "muse-wonder-1.0", prov: "openai", base: "https://api.meta.ai/v1", direct: false },
    { id: "muse-ember-1.1", prov: "openai", base: "https://api.meta.ai/v1", direct: false },
    { id: "muse-spark", prov: "openai", base: "https://api.meta.ai/v1", direct: false },
    /* DeepSeek（qnaigc 聚合网关，OpenAI 兼容） */
    { id: "deepseek-flash", prov: "deepseek" },
    { id: "deepseek-v4-pro", prov: "deepseek" },
    /* 智谱 GLM 官方 */
    { id: "glm-5.4", prov: "zhipu" },
    { id: "glm-5.3-flash", prov: "zhipu" },
    { id: "glm-5v-turbo", prov: "zhipu" },
    { id: "glm-4.7-flash", prov: "zhipu" },
    { id: "glm-4v-plus", prov: "zhipu" },
    /* 阿里百炼 / 通义千问 */
    { id: "qwen4-max", prov: "qwen" },
    { id: "qwen3.7-plus", prov: "qwen" },
    { id: "qwen3.8-flash", prov: "qwen" },
    { id: "qwen-vl-max", prov: "qwen" },
    /* Kimi */
    { id: "kimi-k3.1-pro", prov: "kimi" },
    { id: "kimi-k3", prov: "kimi" },
    /* 硅基流动 */
    { id: "Qwen/Qwen2.5-VL-72B-Instruct", prov: "siliconflow" },
    { id: "deepseek-ai/DeepSeek-V3", prov: "siliconflow" }
  ];

  /* =========================== 四、角色层 =========================== */
  var ROLES = {
    image: { id: "image", name: "识图", tip: "图片识别，Gemini / ChatGPT 最稳", def: "gemini-3.8-flash" },
    reader: { id: "reader", name: "经典精读", tip: "阅读页逐段精讲", def: "gemini-3.8-flash" },
    method: { id: "method", name: "方法论", tip: "方法论页拆解，默认智谱", def: "glm-5.4" },
    ledger: { id: "ledger", name: "台账对话", tip: "台账 AI 顾问对话", def: "gemini-3.8-flash" },
    scan: { id: "scan", name: "AI 扫描", tip: "表单 / 批量识别", def: "gemini-3.8-flash" }
  };

  var SAFETY = [
    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
  ];

  /* ============================ 基础工具 ============================ */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function trim(s) { return String(s == null ? "" : s).trim(); }
  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function writeRaw(key, val) {
    try { localStorage.setItem(key, typeof val === "string" ? val : JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function pickNum(v, def) {
    var n = Number(v);
    return isFinite(n) ? n : def;
  }

  /* ============================ 配置读写 ============================ */
  var _cfg = null;

  function blankCfg() {
    var keys = {};
    Object.keys(PROVIDERS).forEach(function (pid) { keys[pid] = ""; });
    var roles = {};
    Object.keys(ROLES).forEach(function (rid) { roles[rid] = ROLES[rid].def; });
    return {
      v: 2,
      channels: { cf: "", supabase: "", local: "" },
      keys: keys,
      roles: roles,
      method: { useOwn: false },              /* 方法论页：false=用统一配置，true=用本页独立配置（备用） */
      snapshots: { gai: null, method: null }, /* 迁移前的旧配置快照，供回滚 */
      migrated: { gai: false, method: false },
      savedAt: 0
    };
  }

  function cfg() {
    if (_cfg) return _cfg;
    var base = blankCfg();
    var raw = readJson(LS_CFG);
    if (raw && typeof raw === "object") {
      if (raw.channels) Object.keys(base.channels).forEach(function (k) { if (raw.channels[k] != null) base.channels[k] = String(raw.channels[k]); });
      if (raw.keys) Object.keys(base.keys).forEach(function (k) { if (raw.keys[k] != null) base.keys[k] = String(raw.keys[k]); });
      if (raw.roles) Object.keys(base.roles).forEach(function (k) { if (trim(raw.roles[k])) base.roles[k] = trim(raw.roles[k]); });
      if (raw.method) base.method.useOwn = !!raw.method.useOwn;
      if (raw.snapshots) { base.snapshots.gai = raw.snapshots.gai || null; base.snapshots.method = raw.snapshots.method || null; }
      if (raw.migrated) { base.migrated.gai = !!raw.migrated.gai; base.migrated.method = !!raw.migrated.method; }
      base.savedAt = Number(raw.savedAt || 0);
    }
    _cfg = base;
    return _cfg;
  }

  var _listeners = [];

  function save(opt) {
    var c = cfg();
    c.savedAt = Date.now();
    writeRaw(LS_CFG, c);
    mirrorLegacy();                                  /* 兼容旧页面读取的 sop_gai_cfg 字段 */
    if (!opt || opt.silent !== true) notify();
    return c;
  }

  function notify() {
    _listeners.forEach(function (fn) { try { fn(cfg()); } catch (e) { } });
    /* 页面上的角标顺手刷新（存在才刷，避免耦合） */
    try { if (typeof g.refreshAiBadges === "function") g.refreshAiBadges(); } catch (e) { }
    try { if (typeof g.renderRdLpxBar === "function") g.renderRdLpxBar(); } catch (e) { }
    try { if (typeof g.renderAcChanLine === "function") g.renderAcChanLine(); } catch (e) { }
    refreshPanel();
  }

  /* 把统一配置回写一份兼容字段到 sop_gai_cfg：
     旧页面（精读页、方法论页旧分支、云同步）仍然读 aiProxy / mod / key / keys，这里保持它们同步，
     保证「统一配置一改，旧读取路径也跟着变」，同时原件（含旧字段）一直留着，随时可回滚。 */
  function mirrorLegacy() {
    try {
      var c = readJson(LS_GAI);
      if (!c || typeof c !== "object") c = {};
      var cf = trim(cfg().channels.cf);
      if (cf) c.aiProxy = cf;
      var md = modelOf(cfg().roles.ledger);
      if (md) {
        c.mod = md.id;
        c.prov = md.prov === "gemini" ? "gemini" : (md.prov === "openai" ? "chatgpt" : "openai");
        var base = trim(md.base || (PROVIDERS[md.prov] || {}).base);
        if (base) c.url = base;
        var k = trim(cfg().keys[md.key]);
        if (k) {
          c.key = k;
          c.keys = c.keys || {};
          c.keys[bucketOf(md)] = k;
        }
      }
      writeRaw(LS_GAI, c);
    } catch (e) { }
  }

  function bucketOf(md) {
    if (!md) return "openai";
    if (md.prov === "gemini") return "gemini";
    if (md.prov === "openai") {
      var host = "";
      try { host = new URL(trim(md.base || PROVIDERS.openai.base)).host; } catch (e) { host = "api.openai.com"; }
      return host || "api.openai.com";
    }
    return (PROVIDERS[md.prov] || {}).host || md.prov;
  }

  /* ============================ 模型解析 ============================ */
  function inferModel(id) {
    var m = trim(id);
    if (/^(gpt-|o[134]-)/i.test(m)) return { id: m, prov: "openai", key: "openai" };
    if (/^gemini-/i.test(m)) return { id: m, prov: "gemini", key: "gemini" };
    if (/^muse-/i.test(m)) return { id: m, prov: "openai", base: "https://api.meta.ai/v1", key: "openai", direct: false };
    if (/^deepseek-(?!ai\/)/i.test(m)) return { id: m, prov: "deepseek", key: "deepseek" };
    if (/^glm-/i.test(m)) return { id: m, prov: "zhipu", key: "zhipu" };
    if (/^qwen/i.test(m) && !/^Qwen\//.test(m)) return { id: m, prov: "qwen", key: "qwen" };
    if (/^(kimi-|moonshot-)/i.test(m)) return { id: m, prov: "kimi", key: "kimi" };
    if (/^(Qwen\/|deepseek-ai\/|Pro\/)/.test(m)) return { id: m, prov: "siliconflow", key: "siliconflow" };
    return { id: m, prov: "openai", key: "openai" };
  }

  function modelOf(id) {
    var m = trim(id);
    var hit = null;
    for (var i = 0; i < MODELS.length; i++) { if (MODELS[i].id === m) { hit = MODELS[i]; break; } }
    var base = hit || inferModel(m);
    var p = PROVIDERS[base.prov] || PROVIDERS.openai;
    return {
      id: m,
      prov: base.prov,
      base: base.base || "",
      key: base.key || p.keyId,
      chan: base.chan || p.chan,
      bak: base.bak || p.bak,
      direct: base.direct !== undefined ? base.direct : p.direct
    };
  }

  /* 旧配置的 prov / url → 现在的供应商 id */
  function guessProv(url) {
    var u = trim(url);
    if (!u) return "";
    if (/bigmodel\.cn/i.test(u)) return "zhipu";
    if (/meta\.ai|muse\.ai/i.test(u)) return "openai";
    if (/generativelanguage\.googleapis\.com/i.test(u)) return "gemini";
    if (/api\.openai\.com/i.test(u)) return "openai";
    if (/qnaigc\.com|api\.deepseek\.com/i.test(u)) return "deepseek";
    if (/dashscope\.aliyuncs\.com/i.test(u)) return "qwen";
    if (/moonshot\.cn/i.test(u)) return "kimi";
    if (/siliconflow\.cn/i.test(u)) return "siliconflow";
    return "";
  }

  function guessProvByLegacy(prov, url) {
    var byUrl = guessProv(url);
    if (byUrl) return byUrl;
    var p = trim(prov);
    if (p === "gemini") return "gemini";
    if (p === "chatgpt") return "openai";
    return "openai";
  }

  function normRole(r) {
    var x = trim(r);
    if (ROLES[x]) return x;
    if (x === "chat" || x === "ledger_chat") return "ledger";
    if (x === "img" || x === "vision") return "image";
    if (x === "read") return "reader";
    if (x === "method_page") return "method";
    if (x === "ocr") return "scan";
    return "ledger";
  }

  /* 解析角色 → 供应商 / 模型 / Key / 接口地址 / 通道顺序 */
  function resolve(role, ov) {
    ov = ov || {};
    var rid = normRole(role);
    var modelId = trim(ov.mod) || trim(cfg().roles[rid]) || ROLES[rid].def;
    var md = modelOf(modelId);
    var p = PROVIDERS[md.prov] || PROVIDERS.openai;
    var base = trim(ov.url) || trim(md.base) || trim(p.base);
    var key = trim(ov.key) || trim(cfg().keys[md.key]) || "";
    return {
      role: rid,
      model: modelId,
      provId: md.prov,
      prov: p,
      base: base.replace(/\/+$/, ""),
      key: key,
      kind: p.kind,
      chan: md.chan,
      bak: md.bak,
      allowDirect: md.direct !== false && p.direct !== false,
      target: ""
    };
  }

  /* ============================ 通道拼装 ============================ */
  /* 5 种写法都认：根域名 / ?url= / ?url={url} / {url} / {path} / 路径式
     根域名统一拼成 ?url=<编码后的上游地址>，与 worker_zhipu.js 的约定一致 */
  function applyProxy(target, pxRaw) {
    var px = trim(pxRaw);
    if (!px) return target;
    if (px.indexOf("{url}") >= 0) return px.split("{url}").join(encodeURIComponent(target));
    var path = "/";
    var mm = String(target).match(/^https?:\/\/[^/]+(\/.*)$/);
    if (mm && mm[1]) path = mm[1];
    if (px.indexOf("{path}") >= 0) return px.replace("{path}", path.replace(/^\//, ""));
    if (/[?&]url=$/i.test(px)) return px + encodeURIComponent(target);
    var base = px.replace(/\/+$/, "");
    if (/\/api\/paas(\/v\d+)?$/i.test(base)) return base + path.replace(/^\/api\/paas(\/v\d+)?/i, "");
    if (/\/chat\/completions$/i.test(base)) return base;
    return base + "/?url=" + encodeURIComponent(target);
  }

  function viaChannel(target, id) {
    if (id === "direct") return target;
    var px = trim(cfg().channels[id]);
    if (!px) return "";
    return applyProxy(target, px);
  }

  /* 该请求可走的通道顺序：主通道 → 备用通道 → 直连（仅允许直连的供应商） */
  function chainOf(res) {
    var out = [], seen = {};
    (res.chan || []).concat(res.bak || []).forEach(function (id) {
      if (!id || seen[id]) return;
      if (id === "direct") {
        if (res.allowDirect) { out.push({ id: "direct", url: "" }); seen.direct = 1; }
        return;
      }
      if (trim(cfg().channels[id])) { out.push({ id: id, url: trim(cfg().channels[id]) }); seen[id] = 1; }
    });
    return out;
  }

  function endpointOf(res, stream) {
    if (res.kind === "gemini") {
      var b = (res.base || res.prov.base || "https://generativelanguage.googleapis.com").replace(/\/+$/, "");
      var act = stream ? "streamGenerateContent" : "generateContent";
      var q = stream ? "?alt=sse&key=" : "?key=";
      return b + "/v1beta/models/" + encodeURIComponent(res.model) + ":" + act + q + encodeURIComponent(res.key);
    }
    var base = (res.base || res.prov.base || "").replace(/\/+$/, "");
    if (/\/chat\/completions$/i.test(base)) return base;
    return base + "/chat/completions";
  }

  /* ============================ 请求体组装 ============================ */
  function geminiContents(req) {
    var contents = [];
    if (req.messages && req.messages.length) {
      req.messages.forEach(function (m) {
        var role = (m && (m.role === "assistant" || m.role === "model")) ? "model" : "user";
        contents.push({ role: role, parts: [{ text: String((m && m.content) == null ? "" : m.content) }] });
      });
      return contents;
    }
    var parts = [];
    if (req.prompt) parts.push({ text: String(req.prompt) });
    (req.imgs || []).forEach(function (u) {
      var mm = String(u || "").match(/^data:([^;]+);base64,(.+)$/);
      if (mm) parts.push({ inlineData: { mimeType: mm[1], data: mm[2] } });
    });
    contents.push({ role: "user", parts: parts });
    return contents;
  }

  function openaiContent(req) {
    var imgs = req.imgs || [];
    if (!imgs.length) return String(req.prompt || "");
    var arr = [{ type: "text", text: String(req.prompt || "") }];
    imgs.forEach(function (u) { arr.push({ type: "image_url", image_url: { url: u, detail: "high" } }); });
    return arr;
  }

  function openaiMessages(req) {
    if (req.messages && req.messages.length) {
      return req.messages.map(function (m) {
        var role = m && m.role === "assistant" ? "assistant" : (m && m.role === "system" ? "system" : "user");
        return { role: role, content: String((m && m.content) == null ? "" : m.content) };
      });
    }
    return [{ role: "user", content: openaiContent(req) }];
  }

  /* lvl 是降级级别：400 时依次去掉 responseMimeType / thinkingConfig / safetySettings 再试 */
  function bodyOf(res, req, lvl) {
    var model = res.model;
    if (res.kind === "gemini") {
      var gc = { temperature: pickNum(req.temperature, 0.1), maxOutputTokens: req.maxTokens || 32768 };
      if (lvl < 2 && req.expectJson) gc.responseMimeType = "application/json";
      if (lvl === 0 && req.imgs && req.imgs.length) gc.mediaResolution = "MEDIA_RESOLUTION_HIGH";
      if (lvl === 0 && /^gemini-(3|4)/i.test(model) && !/lite/i.test(model)) gc.thinkingConfig = { thinkingLevel: req.think || "LOW" };
      var b = { contents: geminiContents(req), generationConfig: gc };
      if (lvl < 2) b.safetySettings = SAFETY;
      return b;
    }
    var reasoning = /^(gpt-5|gpt-6|o1|o3|o4)/i.test(model);
    var reasoner = /deepseek-reasoner/i.test(model);
    var p = { model: model, messages: openaiMessages(req) };
    if (req.stream) p.stream = true;
    if (lvl === 0) {
      if (reasoning) {
        p.max_completion_tokens = 16384;
        p.reasoning_effort = req.think === "MEDIUM" ? "medium" : "low";
      } else if (!reasoner) {
        p.temperature = pickNum(req.temperature, 0.1);
        p.max_tokens = req.maxTokens || 16384;
        if (req.expectJson) p.response_format = { type: "json_object" };
      }
    } else if (lvl === 1) {
      if (reasoning) p.max_completion_tokens = 16384;
      else if (!reasoner) p.temperature = pickNum(req.temperature, 0.1);
    }
    return p;
  }

  function headersOf(res) {
    var h = { "Content-Type": "application/json" };
    if (res.kind !== "gemini") h["Authorization"] = "Bearer " + res.key;
    return h;
  }

  /* ============================ 响应解析 ============================ */
  function badBodyErr(raw) {
    var t = String(raw || "").trim();
    var why = /supabase/i.test(t)
      ? "这个地址回的是 Supabase 的纯文本，它不是 AI 中转"
      : (/^<(!doctype|html)/i.test(t) ? "返回的是网页 HTML，说明通道地址指错了地方" : "返回内容不是 JSON");
    var e = new Error("接口返回异常：" + why);
    e.ko = "proxy";
    e.status = 200;
    e.raw = t.slice(0, 600);
    return e;
  }

  function readJsonResp(text, res) {
    var raw = String(text || "");
    var d;
    try { d = JSON.parse(raw); } catch (e0) { throw badBodyErr(raw); }

    if (res.kind === "gemini") {
      var cand = d.candidates && d.candidates[0];
      if (!cand) {
        if (d.promptFeedback && d.promptFeedback.blockReason) {
          var e1 = new Error("安全策略拦截（" + d.promptFeedback.blockReason + "），可换 gpt-4o / glm-5.4 再试");
          e1.ko = "block"; e1.raw = raw.slice(0, 600); throw e1;
        }
        if (d.error) {
          var e2 = new Error("接口报错：" + (d.error.message || d.error.code || "未知原因"));
          e2.ko = "api"; e2.raw = raw.slice(0, 600); throw e2;
        }
        var e3 = new Error("模型没有返回有效结果");
        e3.ko = "empty"; e3.raw = raw.slice(0, 600); throw e3;
      }
      if (cand.finishReason === "MAX_TOKENS") {
        var e4 = new Error("输出超长被截断（MAX_TOKENS），请减半再试");
        e4.ko = "trunc"; e4.hint = "逐张识别或换更快的模型（gemini-3.8-flash / glm-5.3-flash）"; throw e4;
      }
      return (cand.content && cand.content.parts ? cand.content.parts : [])
        .filter(function (x) { return !x.thought; })
        .map(function (x) { return x.text || ""; }).join("");
    }

    if (d.error) {
      var e5 = new Error("接口报错：" + (d.error.message || d.error.code || "未知原因"));
      e5.ko = "api"; e5.status = Number(d.error.code) || 0; e5.raw = raw.slice(0, 600); throw e5;
    }
    var mc = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
    if (Array.isArray(mc)) return mc.map(function (x) { return x.text || ""; }).join("");
    return String(mc || "");
  }

  function deltaOf(j, res) {
    if (res.kind === "gemini") {
      var parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      return parts.filter(function (x) { return !x.thought; }).map(function (x) { return x.text || ""; }).join("");
    }
    var d = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
    return d ? String(d) : "";
  }

  function readStream(resp, res, req) {
    var ct = "";
    try { ct = String((resp.headers && resp.headers.get && resp.headers.get("content-type")) || ""); } catch (e) { }
    if (ct && ct.indexOf("event-stream") < 0) {
      /* 有的网关不管 stream 直接回整段 JSON，这里兜住 */
      return resp.text().then(function (t) { return readJsonResp(t, res); });
    }
    var reader = (resp.body && typeof resp.body.getReader === "function") ? resp.body.getReader() : null;
    var dec = new TextDecoder();
    var buf = "", full = "";

    function feed(chunk, done) {
      buf += chunk;
      var lines = buf.split(/\r?\n/);
      buf = done ? "" : lines.pop();
      lines.forEach(function (ln) {
        var t = ln.trim();
        if (!t || t.charAt(0) === ":") return;
        if (t.indexOf("data:") !== 0) return;
        var p = t.slice(5).trim();
        if (!p || p === "[DONE]") return;
        try {
          var j = JSON.parse(p), d = deltaOf(j, res);
          if (d) { full += d; if (typeof req.onDelta === "function") req.onDelta(full); }
        } catch (e) { }
      });
    }

    if (!reader) {
      return resp.text().then(function (all) { feed(all, true); return full; });
    }
    return (function pump() {
      return reader.read().then(function (r) {
        if (r.done) return full;
        feed(dec.decode(r.value, { stream: true }), false);
        return pump();
      });
    })();
  }

  /* ============================ 错误与诊断 ============================ */
  function keyErr(res) {
    var e = new Error("还没填 " + res.prov.name + " 的 API Key");
    e.ko = "key";
    e.hint = "去「台账 → AI 总控 → 各供应商 Key」把 " + res.prov.name + " 的 Key 填上（" + ROLES[res.role].name + " 当前用 " + res.model + "）";
    return e;
  }

  function noChannelErr(res) {
    var e = new Error("没有可用的中转通道：" + res.prov.name + " 不支持浏览器直连");
    e.ko = "channel";
    e.hint = "去「台账 → AI 总控 → ① 通道」把 Cloudflare Worker 地址填上（形如 https://xxx.workers.dev，只填根域名会自动拼成 ?url= 转发）；" + res.prov.name + " 官方接口不带跨域放行头，浏览器直连必被拦";
    return e;
  }

  function httpErr(status, text, res) {
    var msg = "";
    try {
      var j = JSON.parse(text);
      msg = (j && j.error && (j.error.message || j.error.status)) || (j && j.message) || "";
    } catch (e) { msg = String(text || "").slice(0, 200); }
    var e2 = new Error("HTTP " + status + (msg ? "：" + msg : ""));
    e2.status = status;
    e2.raw = String(text || "").slice(0, 1500);
    e2.model = res.model;
    e2.provName = res.prov.name;
    return e2;
  }

  /* 失败该不该换下一条通道：没连上、通道自己拒绝/转发失败都换；业务错误直接报 */
  function switchable(e, rt) {
    if (!e || e.name === "AbortError") return false;
    var st = Number(e.status || 0);
    if (e.ko === "channel") return true;
    if (!st) return true;                                   /* 跨域 / 断网 / 通道挂掉 */
    if (rt.id !== "direct" && (st === 403 || st === 404 || st === 405 || st === 407)) return true;  /* 通道不转发这个主机 */
    if (rt.id !== "direct" && st >= 500) return true;        /* 通道转发失败 */
    return false;
  }

  /* 统一中文诊断：每类一句结论 + 一个动作，绝不把原始英文错误丢给用户 */
  function diagnose(e, res, chain) {
    var E = (e instanceof Error) ? e : new Error(String(e || "未知错误"));
    if (E.ko === "channel" || E.ko === "key" || E.ko === "proxy") return E;
    var st = Number(E.status || 0);
    var txt = String((E.message || "") + " " + (E.raw || "")).slice(0, 3000);
    var via = (chain || []).map(function (r) { return r.id === "direct" ? "直连" : CHANNELS[r.id].name; }).join(" → ");
    var set = function (ko, msg, hint) {
      E.ko = ko;
      if (msg) E.message = msg;
      if (hint) E.hint = hint;
      return E;
    };

    if (E.name === "AbortError") return set("timeout", "已取消本次请求", "");
    if (E.ko === "timeout" || /超时/.test(String(E.message || "")))
      return set("timeout", "请求超时", "减少图片张数 / 正文长度，或换更快模型（gemini-3.8-flash / glm-5.3-flash）");

    if (!st) {
      if (!res.allowDirect)
        return set("channel", "通道没通：" + res.prov.name + " 不支持浏览器直连（已试：" + (via || "无通道") + "）",
          "确认「AI 总控」里的 Cloudflare Worker 地址能在浏览器直接打开（应返回 {ok:true,worker:...}），再点「测试通道」");
      return set("net", "请求没到服务端（已试：" + (via || "直连") + "）",
        "检查网络；Gemini / ChatGPT 可直连，其余供应商必须经通道转发");
    }

    if (st === 401 || /身份验证失败|令牌已过期|unauthor|invalid.*api.*key|authentication|invalid token/i.test(txt))
      return set("key", "Key 无效或已过期（" + res.prov.name + "）",
        "去平台重新复制 Key，粘到「AI 总控 → 各供应商 Key」；注意别把别家的 Key 填到这家");
    if (st === 402 || /1113|1302|1303|余额|欠费|额度不足|insufficient|quota|balance|arrears|billing/i.test(txt))
      return set("balance", "余额或额度不足（" + res.prov.name + "）", "充值，或换免费档（Gemini 全系 / glm-4.7-flash）");
    if (st === 404 || /1211|1213|模型不存在|invalid.*model|model.*not.*(exist|found)|no such model/i.test(txt))
      return set("model", "模型「" + res.model + "」在这家不可用",
        "到「AI 总控 → ③ 角色 → 模型」换一个，或直接手填网关支持的模型 ID（识图可用 glm-5v-turbo / glm-5.4 / gemini-3.8-flash）");
    if (st === 403 || /country|region|territory|地区|not available in your/i.test(txt))
      return set("region", "出口地区受限（" + res.prov.name + "）", "换通道节点，或改用国内模型（智谱 / 千问 / DeepSeek）");
    if (st === 429) return set("rate", "触发频率或额度限制（429）", "等 10 秒再试，或换一个模型");
    if (st >= 500) return set("server", "上游服务临时异常（" + st + "）", "稍后重试；反复出现说明通道转发失败，检查 Worker 是否可访问");

    return set("api", String(E.message || "请求失败").replace(/^Error:\s*/, ""), "换模型或稍后重试");
  }

  /* ==================== 通道短期记忆（5 分钟） ==================== */
  var MEMO_TTL = 5 * 60 * 1000;
  var _memo = {};

  function memoKey(res) {
    return (res.provId || "") + "|" + (res.model || "") + "|" + trim(cfg().channels.cf) + "|" + trim(cfg().channels.supabase);
  }
  function memoGet(k) {
    var m = _memo[k];
    if (!m) return null;
    if (Date.now() - m.ts > MEMO_TTL) { delete _memo[k]; return null; }
    return m;
  }
  function memoWin(k, via) {
    if (!k) return;
    var old = _memo[k] || {};
    _memo[k] = { via: via, ts: Date.now(), fail: 0, failVia: old.failVia || "" };
  }
  function memoFail(k, via) {
    if (!k) return;
    var m = _memo[k] || { via: "", ts: 0, fail: 0 };
    m.fail = (m.fail || 0) + 1;
    m.failVia = via;
    m.ts = Date.now();
    if (m.fail >= 2) delete _memo[k];
    else _memo[k] = m;
  }

  /* ============================ 执行内核 ============================ */
  function attempt(res, req, rt) {
    var ep = viaChannel(res.target, rt.id);
    if (!ep) return Promise.reject(noChannelErr(res));
    var lvl = 0;

    function go() {
      var body = bodyOf(res, req, lvl);
      return fetch(ep, {
        method: "POST",
        headers: headersOf(res),
        body: JSON.stringify(body),
        signal: req.signal
      }).catch(function (err) {
        if (err && err.name === "AbortError") throw err;
        /* 浏览器只给一句 Failed to fetch，这里换成能看懂的中文 */
        var e2 = new Error("请求没有收到任何响应（通道不可达，或被浏览器跨域拦截）");
        e2.status = 0;
        e2.ep = ep;
        e2.raw = String((err && err.message) || "");
        throw e2;
      }).then(function (resp) {
        if (resp.status === 400 && lvl < 2) { lvl++; return go(); }
        if (!resp.ok) {
          return resp.text().catch(function () { return ""; }).then(function (t) {
            throw httpErr(resp.status, t, res);
          });
        }
        return req.stream ? readStream(resp, res, req) : resp.text().then(function (t) { return readJsonResp(t, res); });
      });
    }
    return go();
  }

  function run(res, req) {
    var chain = chainOf(res);
    if (!chain.length) return Promise.reject(diagnose(noChannelErr(res), res, []));
    /* noRetry：测试连通时只走第一条，直接暴露真实失败原因，不换通道重试 */
    if (req.noRetry) chain = chain.slice(0, 1);
    /* 记忆里「直连更通」就先直连，避免反复撞坏通道 */
    var mk = memoKey(res), memo = memoGet(mk);
    if (memo && memo.via === "direct") {
      var dIdx = -1;
      chain.forEach(function (r, i) { if (r.id === "direct") dIdx = i; });
      if (dIdx > 0) { var d = chain.splice(dIdx, 1)[0]; chain.unshift(d); }
    }
    var lastErr = null;

    function step(i) {
      if (i >= chain.length) return Promise.reject(diagnose(lastErr || new Error("请求失败"), res, chain));
      var rt = chain[i];
      return attempt(res, req, rt).then(function (out) {
        memoWin(mk, rt.id);
        return out;
      }).catch(function (e) {
        if (e && e.name === "AbortError") throw e;
        lastErr = e || new Error("请求失败");
        lastErr.failedVia = rt.id;
        memoFail(mk, rt.id);
        if (!chain[i + 1] || !switchable(lastErr, rt)) throw diagnose(lastErr, res, chain);
        return step(i + 1);
      });
    }
    return step(0);
  }

  /* ============================ 对外调用入口 ============================ */
  /* 唯一入口：
     AIRouter.call({ role:"ledger" | "reader" | "method" | "image" | "scan",
                     prompt:"文本" 或 messages:[{role,content}],
                     imgs:[dataURL], stream:true, onDelta:fn, expectJson:true,
                     think:"LOW"|"MEDIUM", temperature, maxTokens, signal,
                     override:{ mod, url, key }  ← 只给测试用，页面业务不用传 })
     返回 Promise<string>（流式时也返回完整文本，过程中用 onDelta 拿增量） */
  function call(req) {
    req = req || {};
    var res;
    try {
      res = resolve(req.role, req.override);
      if (!res.key) throw keyErr(res);
      res.target = endpointOf(res, !!req.stream);
      if (!chainOf(res).length) throw noChannelErr(res);
    } catch (e) {
      return Promise.reject(e);
    }
    return run(res, req);
  }

  /* 备用入口：方法论页「独立配置」用。
     已有自己的接口地址与 Key，但同样必须经通道转发，不允许直连智谱。 */
  function callRaw(req) {
    req = req || {};
    var url = trim(req.url);
    if (!url) {
      var e = new Error("接口地址为空：请在方法论页「设置 → 独立配置」填好接口地址，或切回统一配置");
      e.ko = "config";
      return Promise.reject(e);
    }
    var pid = (req.prov && PROVIDERS[req.prov]) ? req.prov : (guessProv(url) || "openai");
    var p = PROVIDERS[pid] || PROVIDERS.openai;
    var res = {
      role: "method", model: trim(req.model) || "custom", provId: pid, prov: p,
      base: url, key: trim(req.key), kind: p.kind,
      chan: p.chan, bak: p.bak,
      allowDirect: p.direct === true && pid !== "zhipu",
      target: /\/chat\/completions$/i.test(url) ? url : url.replace(/\/+$/, "") + "/chat/completions"
    };
    if (!res.key) {
      var e2 = new Error("本页独立配置还没有 Key：先在下方填 Key 或解锁已保存的 Key");
      e2.ko = "key";
      return Promise.reject(e2);
    }
    if (!chainOf(res).length) return Promise.reject(noChannelErr(res));
    return run(res, req);
  }

  /* ============================ 迁移与回滚 ============================ */
  /* 把旧 localStorage 导进统一配置：旧字段、旧 Key 一个都不丢；原件一直留着 */
  function migrate() {
    var c = cfg();
    var changed = false;

    if (!c.migrated.gai) {
      var lg = readJson(LS_GAI);
      if (lg && typeof lg === "object" && Object.keys(lg).length) {
        c.snapshots.gai = lg;                                      /* 回滚快照 */
        var cfUrl = trim(lg.aiProxy) || trim(lg.aiProxyZhipu);      /* 通用代理优先，其次智谱专用 */
        if (!trim(c.channels.cf) && cfUrl) c.channels.cf = cfUrl;
        var ks = lg.keys || {};
        Object.keys(ks).forEach(function (b) {
          /* 旧桶名有两种：gemini / chatgpt 这类短名，或 open.bigmodel.cn 这类主机名 */
          var pid = "";
          if (b === "gemini") pid = "gemini";
          else if (b === "chatgpt") pid = "openai";
          else pid = guessProv(b);
          if (pid && !trim(c.keys[pid]) && trim(ks[b])) c.keys[pid] = trim(ks[b]);
        });
        var legProvId = guessProvByLegacy(lg.prov, lg.url);
        if (!trim(c.keys[legProvId]) && trim(lg.key)) c.keys[legProvId] = trim(lg.key);
        var md = trim(lg.mod);
        if (md) {
          ["image", "reader", "ledger", "scan"].forEach(function (r) { c.roles[r] = md; });
          if (/^glm-/i.test(md)) c.roles.method = md;                 /* 方法论继续用智谱 */
        }
        changed = true;
      }
      c.migrated.gai = true; changed = true;
    }

    if (!c.migrated.method) {
      var lm = readJson(LS_METHOD);
      if (lm && typeof lm === "object" && Object.keys(lm).length) {
        c.snapshots.method = lm;
        c.method.useOwn = false;                                     /* 默认走统一配置，本页旧配置留作备用 */
        changed = true;
      }
      c.migrated.method = true; changed = true;
    }

    if (changed) save({ silent: true });
    return c;
  }

  /* 回滚：按快照把 sop_gai_cfg 原样写回，再把统一配置退回「未迁移」状态重新推导 */
  function rollback() {
    var c = cfg();
    if (c.snapshots && c.snapshots.gai) writeRaw(LS_GAI, c.snapshots.gai);
    var base = blankCfg();
    base.snapshots = c.snapshots || base.snapshots;
    base.savedAt = Date.now();
    _cfg = base;
    writeRaw(LS_CFG, base);
    return migrate();
  }

  /* 台账旧面板保存后同步进来：通道 / Key / 模型三类一次对齐 */
  function applyLegacyCfg(lc) {
    lc = lc || {};
    var c = cfg();
    var cf = trim(lc.aiProxy) || trim(lc.aiProxyZhipu);
    if (cf) c.channels.cf = cf;
    var pid = guessProvByLegacy(lc.prov, lc.url);
    if (trim(lc.key)) c.keys[pid] = trim(lc.key);
    var md = trim(lc.mod);
    if (md) ["image", "reader", "ledger", "scan"].forEach(function (r) { c.roles[r] = md; });
    save({ silent: true });
    return c;
  }

  /* 给旧页面（台账/精读页的模型弹窗）用的兼容结构，字段名与 sop_gai_cfg 一致 */
  function legacyUiCfg(role) {
    var res = resolve(role || "ledger");
    return {
      prov: res.provId === "gemini" ? "gemini" : (res.provId === "openai" ? "chatgpt" : "openai"),
      provId: res.provId,
      mod: res.model,
      url: res.base || "",
      key: res.key,
      aiProxy: trim(cfg().channels.cf),
      aiProxyZhipu: "",
      aiProxyOff: false,
      bucket: res.prov.keyId
    };
  }

  /* ============================ 状态文案 ============================ */
  function statusText(role) {
    var res = resolve(role);
    var chain = chainOf(res);
    if (!chain.length) return "未配置通道（" + res.prov.name + " 需经通道）";
    return chain.map(function (r) { return r.id === "direct" ? "直连" : CHANNELS[r.id].name; }).join(" → ");
  }

  function statusHtml() {
    var c = cfg();
    var rows = [];
    Object.keys(ROLES).forEach(function (rid) {
      var res = resolve(rid);
      var miss = res.key ? "" : ' <span style="color:#b45309">（缺 ' + esc(res.prov.name) + ' 的 Key）</span>';
      rows.push(esc(ROLES[rid].name) + " → <strong>" + esc(res.model) + "</strong> ｜ 通道：" + esc(statusText(rid)) + miss);
    });
    var head = trim(c.channels.cf) ? ""
      : '<div style="color:#991b1b;margin-bottom:4px">⚠ 还没填 Cloudflare Worker 通道地址：智谱等不支持浏览器直连的供应商会直接提示「没有可用的中转通道」，Gemini / ChatGPT 仍可直连。</div>';
    return head + rows.join("<br>");
  }

  /* ============================ 总控面板 ============================ */
  function roleOptions(cur) {
    if (typeof g.buildModelOptionsHtml === "function") return g.buildModelOptionsHtml(cur);
    var byProv = {}, out = "";
    MODELS.forEach(function (m) { (byProv[m.prov] = byProv[m.prov] || []).push(m.id); });
    Object.keys(byProv).forEach(function (pid) {
      out += '<optgroup label="' + esc((PROVIDERS[pid] || {}).name || pid) + '">' +
        byProv[pid].map(function (id) {
          return '<option value="' + esc(id) + '"' + (id === cur ? " selected" : "") + '>' + esc(id) + "</option>";
        }).join("") + "</optgroup>";
    });
    return out + '<option value="">自定义模型...</option>';
  }

  function panelHtml() {
    var c = cfg(), h = [];
    h.push('<div style="background:#f0f9ff;border:1px solid #bae6fd;color:#075985;border-radius:6px;padding:9px 11px;font-size:12px;line-height:1.7;margin-bottom:8px">');
    h.push('<strong>AI 总控（全项目唯一配置）</strong><br>通道 / 供应商 Key / 角色模型 三层分开管；页面只声明角色，不再各存一份中转地址与 Key。');
    h.push("</div>");

    h.push('<div style="font-size:12.5px;font-weight:700;margin:8px 0 4px">① 通道（所有中转统一由它承担）</div>');
    h.push('<div class="fg">');
    h.push('<div class="fgr full"><label>Cloudflare Worker 主通道（必填；只填根域名会自动拼成 <code>?url=&lt;上游地址&gt;</code> 转发）</label>' +
      '<input id="air_cf" placeholder="https://xxx.workers.dev" value="' + esc(c.channels.cf) + '" /></div>');
    h.push('<div class="fgr full"><label style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>通道自检（不用 Key，只验证 Worker 是否可访问）</span><button type="button" class="btn" id="air_probe_btn" style="padding:2px 8px;font-size:11.5px">🧪 测通道</button></label><div id="air_probe_out" style="font-size:11.5px;color:#475569;margin-top:2px"></div></div>');
    h.push('<div class="fgr"><label>Supabase 备用通道（可选，留空即跳过）</label><input id="air_supabase" placeholder="留空不用" value="' + esc(c.channels.supabase) + '" /></div>');
    h.push('<div class="fgr"><label>本机反代（可选，留空即跳过）</label><input id="air_local" placeholder="留空不用" value="' + esc(c.channels.local) + '" /></div>');
    h.push("</div>");

    h.push('<div style="font-size:12.5px;font-weight:700;margin:12px 0 4px">② 各供应商 Key（按供应商分别存，不再一个 Key 通用）</div>');
    h.push('<div class="fg">');
    Object.keys(PROVIDERS).forEach(function (pid) {
      var p = PROVIDERS[pid];
      var tag = p.direct ? '<span style="color:#047857">可直连</span>' : '<span style="color:#b45309">需经通道</span>';
      h.push('<div class="fgr"><label>' + esc(p.name) + " · " + tag + "</label>" +
        '<input id="air_key_' + pid + '" type="password" placeholder="' + esc(p.keyHint) + '" value="' + esc(c.keys[pid] || "") + '" /></div>');
    });
    h.push("</div>");

    h.push('<div style="font-size:12.5px;font-weight:700;margin:12px 0 4px">③ 角色 → 模型（页面只声明角色，这里决定它用哪个模型）</div>');
    h.push('<div class="fg">');
    Object.keys(ROLES).forEach(function (rid) {
      var r = ROLES[rid];
      h.push('<div class="fgr"><label>' + esc(r.name) + ' <span style="color:#64748b;font-weight:400">· ' + esc(r.tip) + "</span></label>" +
        '<select id="air_role_' + rid + '">' + roleOptions(c.roles[rid] || r.def) + "</select></div>");
    });
    h.push("</div>");

    h.push('<div id="air_stat" style="font-size:11.5px;color:#475569;margin-top:8px;line-height:1.7">' + statusHtml() + "</div>");
    return h.join("");
  }

  function el(root, id) {
    if (!root) return null;
    if (root.getElementById) return root.getElementById(id);
    return root.querySelector ? root.querySelector("#" + id) : null;
  }

  function refreshPanel(root) {
    var box = el(root || document, "air_stat");
    if (box) box.innerHTML = statusHtml();
  }

  function bindPanel(root) {
    var r = root || document;
    ["cf", "supabase", "local"].forEach(function (id) {
      var x = el(r, "air_" + id);
      if (!x) return;
      x.oninput = function () { setChannel(id, x.value); };
    });
    Object.keys(PROVIDERS).forEach(function (pid) {
      var x = el(r, "air_key_" + pid);
      if (!x) return;
      x.oninput = function () { setKey(pid, x.value); };
    });
    Object.keys(ROLES).forEach(function (rid) {
      var x = el(r, "air_role_" + rid);
      if (!x) return;
      x.onchange = function () { setRoleModel(rid, x.value); };
    });
    var pb = el(r, "air_probe_btn");
    if (pb) pb.onclick = function () { probeChannel(r); };
    refreshPanel(r);
  }

  /* ============================ 通道自检 ============================
     只验证「Cloudflare Worker 能不能访问、是不是我们那个 Worker、白名单里有没有智谱」，
     不消耗额度、不需要 Key。漏填通道时给中文提示，不抛英文报错。 */
  function probeChannel(root) {
    var box = el(root || document, "air_probe_out");
    function out(html) { if (box) box.innerHTML = html; }
    var px = trim(cfg().channels.cf);
    if (!px) {
      out("还没填 Cloudflare Worker 地址：智谱 open.bigmodel.cn 不返回跨域放行头，浏览器直连必定失败，必须先填这个通道。");
      return Promise.resolve({ ok: false, msg: "未填通道" });
    }
    var base = String(px).split("?")[0].replace(/\/+$/, "");
    out("⏳ 正在访问通道 " + esc(base) + " …");
    return fetch(base + "/?probe=" + Date.now(), { method: "GET" })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var j = null;
        try { j = JSON.parse(txt); } catch (e) { j = null; }
        if (j && j.worker) {
          var allow = Array.isArray(j.allow) ? j.allow : [];
          var hasZp = allow.some(function (d) { return /bigmodel/i.test(String(d)); });
          out("✅ 通道可用：" + esc(String(j.worker)) + " " + esc(String(j.version || "")) +
            " ｜ 白名单 " + allow.length + " 个域名" +
            (hasZp ? "（含 bigmodel.cn）" : " ⚠ 不含 bigmodel.cn，智谱请求会被拒，请用最新的 worker_zhipu.js 重新部署"));
          return { ok: true, msg: "通道可用" };
        }
        if (/supabase/i.test(txt)) {
          out("❌ 这个地址回的是 Supabase 的纯文本，不是 AI 中转，请换成 Cloudflare Worker 地址");
          return { ok: false, msg: "不是 Worker" };
        }
        out("❌ 通道返回的不是 Worker 自检数据（" + esc(String(txt).replace(/\s+/g, " ").slice(0, 60)) + "），多半地址填错或 Worker 没部署成功");
        return { ok: false, msg: "自检失败" };
      })
      .catch(function () {
        out("❌ 连不上这个通道：检查地址是否写错、Worker 是否已部署、网络是否拦截");
        return { ok: false, msg: "连不上" };
      });
  }

  /* ============================ 配置写入接口 ============================ */
  function setChannel(id, url) {
    if (!CHANNELS[id] || id === "direct") return cfg();
    cfg().channels[id] = trim(url);
    save({ silent: true });
    return cfg();
  }
  function channelUrl(id) { return trim(cfg().channels[id]); }

  function setKey(pid, k) {
    if (!PROVIDERS[pid]) return cfg();
    cfg().keys[pid] = trim(k);
    save({ silent: true });
    return cfg();
  }
  function keyOf(pid) { return trim(cfg().keys[pid]); }

  function setRoleModel(rid, mid) {
    if (!ROLES[rid]) return cfg();
    cfg().roles[rid] = trim(mid) || ROLES[rid].def;
    save({ silent: true });
    return cfg();
  }
  function roleModel(rid) { return resolve(rid).model; }

  function methodUseOwn() { return !!cfg().method.useOwn; }
  function setMethodUseOwn(b) {
    cfg().method.useOwn = !!b;
    save({ silent: true });
    return cfg().method.useOwn;
  }

  function on(fn) {
    if (typeof fn === "function") _listeners.push(fn);
  }

  /* ============================ 连通性自测 ============================ */
  function test(role) {
    var rid = normRole(role);
    var t0 = Date.now();
    var res = resolve(rid);
    return call({ role: rid, prompt: "请只回复两个字母：OK", maxTokens: 16, temperature: 0, noRetry: true })
      .then(function (txt) {
        return { ok: true, ms: Date.now() - t0, model: res.model, via: statusText(rid), text: String(txt || "").slice(0, 40) };
      })
      .catch(function (e) {
        return { ok: false, ms: Date.now() - t0, model: res.model, via: statusText(rid), ko: e.ko || "", msg: e.message || "连接失败", hint: e.hint || "" };
      });
  }

  /* 模型下拉（方法论页等「只选模型」的地方复用）：按供应商分组，付费/免费标注原样保留 */
  function modelOptionsHtml(current) {
    var cur = trim(current);
    var out = [];
    var seen = {};
    Object.keys(PROVIDERS).forEach(function (pid) {
      var p = PROVIDERS[pid];
      var list = MODELS.filter(function (m) { return m.prov === pid; });
      if (!list.length) return;
      out.push('<optgroup label="' + esc(p.name) + '">');
      list.forEach(function (m) {
        seen[m.id] = 1;
        out.push('<option value="' + esc(m.id) + '"' + (m.id === cur ? " selected" : "") + '>' +
          esc(m.id) + '</option>');
      });
      out.push('</optgroup>');
    });
    if (cur && !seen[cur]) out.push('<option value="' + esc(cur) + '" selected>' + esc(cur) + '（当前自定义）</option>');
    return out.join("");
  }


  /* ============================ 对外暴露 ============================ */
  var API = {
    version: VER,
    /* 四层数据（只读参考） */
    CHANNELS: CHANNELS, PROVIDERS: PROVIDERS, MODELS: MODELS, ROLES: ROLES,
    /* 配置 */
    config: cfg, save: save, migrate: migrate, rollback: rollback,
    setChannel: setChannel, channelUrl: channelUrl,
    setKey: setKey, keyOf: keyOf,
    setRoleModel: setRoleModel, roleModel: roleModel,
    methodUseOwn: methodUseOwn, setMethodUseOwn: setMethodUseOwn,
    /* 解析与状态 */
    resolve: resolve, modelOf: modelOf, statusText: statusText, statusHtml: statusHtml,
    chainOf: chainOf, proxyUrl: applyProxy,
    legacyUiCfg: legacyUiCfg, applyLegacyCfg: applyLegacyCfg,
    keyIdForLegacy: guessProvByLegacy, guessProv: guessProv,
    /* 面板 */
    panelHtml: panelHtml, bindPanel: bindPanel, refreshPanel: refreshPanel,
    modelOptionsHtml: modelOptionsHtml,
    /* 请求 */
    call: call, callRaw: callRaw, test: test, probeChannel: probeChannel,
    /* 迁移快照 */
    snapshot: function () { return cfg().snapshots; },
    on: on
  };

  g.AIRouter = API;

  /* 启动即尝试迁移（幂等；旧配置原样保留，随时可回滚） */
  try { migrate(); } catch (e) { }
})(typeof window !== "undefined" ? window : self);
