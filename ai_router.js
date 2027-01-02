// --- START OF FILE ai_router.js ---
/* ai_router.js — V17.40 全项目独立 AI 配置中心与多中转路由调度引擎
   ----------------------------------------------------------------------------
   彻底解耦四层：
   1) 中转通道层 (channels):
      - supabase : Supabase 中转函数地址（可选填 anon key）
      - cf       : Cloudflare Worker 代理地址
      - local    : 本地反代地址
      - globalMode: "per_provider"(各供应商走各自指定中转) | "supabase"(一键全走Supabase) | "cf"(一键全走Cloudflare) | "local"(一键全走本地)
      - allowFallback: 主通道失败时是否自动尝试其它已配置中转/直连（智谱绝不走浏览器直连）
   2) 供应商层 (providers):
      - gemini / openai / zhipu / deepseek / qwen / kimi / siliconflow / custom
      - 每个供应商独立保存：key / route(走哪个中转) / base(可选自定义接口地址)
   3) 模型层 (MODELS):
      - 全站统一模型清单（含计费标注），自动映射对应供应商与通道
   4) 页面角色层 (roles):
      - image(AI识图) / scan(岗位与复盘) / ledger(台账顾问) / reader(经典精读) / method(方法论)
      - 每个场景独立选模型，互不覆盖！

   同时内置跨页面独立「🔑 AI 配置中心」弹窗 UI（AIRouter.openCenter()）：
   index.html / reader.html / mao_method.html 三页均可直接唤起同一个配置中心，数据共用 localStorage 并支持 AES 云同步。
   ---------------------------------------------------------------------------- */

/* eslint-disable no-var */
(function (g) {
  "use strict";

  var VER = "17.40";
  var LS_CFG = "sop_ai_router_v2";
  var LS_GAI = "sop_gai_cfg";
  var LS_METHOD = "mk.settings.v1";

  /* ============================ 一、通道定义 ============================ */
  var CHANNELS = {
    supabase: { id: "supabase", name: "Supabase 中转", short: "Supabase", tip: "国内连通性通常较好，需部署 Edge Function (ai-proxy)" },
    cf:       { id: "cf",       name: "Cloudflare 代理", short: "Cloudflare", tip: "边缘加速+流式稳，可代理智谱解决跨域" },
    local:    { id: "local",    name: "本地代理", short: "本地代理", tip: "本机/局域网自建反代服务" },
    relay:    { id: "relay",    name: "国内中转", short: "国内中转", tip: "单独中转（国内云函数等），智谱直走这条" },
    direct:   { id: "direct",   name: "浏览器直连", short: "直连", tip: "仅支持已放行 CORS 的接口（如 Gemini/OpenAI）" }
  };

  /* ============================ 二、供应商定义 ============================ */
  var PROVIDERS = {
    gemini: {
      id: "gemini", name: "Google Gemini", base: "https://generativelanguage.googleapis.com",
      kind: "gemini", direct: true, defRoute: "supabase",
      keyHint: "AIza...", free: true, note: "识图推荐，免费档稳定"
    },
    openai: {
      id: "openai", name: "ChatGPT / OpenAI", base: "https://api.openai.com/v1",
      kind: "openai", direct: true, defRoute: "supabase",
      keyHint: "sk-...", free: false, note: "识图/推理主力"
    },
    zhipu: {
      id: "zhipu", name: "智谱 GLM", base: "https://open.bigmodel.cn/api/paas/v4",
      kind: "openai", direct: false, defRoute: "relay",
      keyHint: "32位.随机串", free: true, note: "无CORS放行头，必须走中转代理"
    },
    deepseek: {
      id: "deepseek", name: "DeepSeek（qnaigc 网关）", base: "https://api.qnaigc.com/v1",
      kind: "openai", direct: false, defRoute: "cf",
      keyHint: "sk-...", free: false, note: "默认走 qnaigc 聚合网关"
    },
    qwen: {
      id: "qwen", name: "阿里百炼 / 通义千问", base: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      kind: "openai", direct: false, defRoute: "cf",
      keyHint: "sk-...", free: false, note: "按量计费"
    },
    kimi: {
      id: "kimi", name: "Kimi（月之暗面）", base: "https://api.moonshot.cn/v1",
      kind: "openai", direct: false, defRoute: "cf",
      keyHint: "sk-...", free: false, note: "长文与多模态"
    },
    siliconflow: {
      id: "siliconflow", name: "硅基流动", base: "https://api.siliconflow.cn/v1",
      kind: "openai", direct: false, defRoute: "cf",
      keyHint: "sk-...", free: true, note: "聚合开源模型"
    },
    custom: {
      id: "custom", name: "自定义 OpenAI 兼容网关", base: "",
      kind: "openai", direct: true, defRoute: "direct",
      keyHint: "sk-...", free: false, note: "自有 one-api / new-api 可直接走此项"
    }
  };

  /* ============================ 三、模型清单 ============================ */
  var MODELS = [
    /* ChatGPT / OpenAI */
    { id: "gpt-3.5-turbo", prov: "openai", label: "gpt-3.5-turbo (经典3.5·仅文本·便宜) · 付费" },
    { id: "gpt-4o", prov: "openai", label: "gpt-4o (经典主力·识图稳快) · 付费" },
    { id: "gpt-4o-mini", prov: "openai", label: "gpt-4o-mini (超快低价·支持识图) · 付费" },
    { id: "chatgpt-4o-latest", prov: "openai", label: "chatgpt-4o-latest (ChatGPT 同款·支持识图) · 付费" },
    { id: "gpt-4.1", prov: "openai", label: "gpt-4.1 (高精度·支持识图) · 付费" },
    { id: "gpt-4.1-nano", prov: "openai", label: "gpt-4.1-nano (极速低价·支持识图) · 付费" },
    { id: "o4-mini", prov: "openai", label: "o4-mini (推理·支持识图) · 付费" },
    { id: "gpt-4.1-mini", prov: "openai", label: "gpt-4.1-mini (轻量高性价比) · 付费" },
    { id: "gpt-5-mini", prov: "openai", label: "gpt-5-mini (GPT-5 轻量) · 付费" },
    { id: "gpt-5.2", prov: "openai", label: "gpt-5.2 (GPT-5.2 深度) · 付费" },
    { id: "gpt-6-luna", prov: "openai", label: "gpt-6-luna (GPT-6 轻量) · 付费" },
    { id: "gpt-6.1-terra", prov: "openai", label: "gpt-6.1-terra (GPT-6 视觉识图·推荐) · 付费" },
    { id: "gpt-6.2-sol", prov: "openai", label: "gpt-6.2-sol (GPT-6.2 均衡主力) · 付费" },
    { id: "gpt-6.2-astra", prov: "openai", label: "gpt-6.2-astra (GPT-6.2 旗舰深度) · 付费" },
    /* Google Gemini */
    { id: "gemini-3.8-flash", prov: "gemini", label: "gemini-3.8-flash (推荐·识图稳快) · 免费" },
    { id: "gemini-4-hydrogen", prov: "gemini", label: "gemini-4-hydrogen (Gemini4·备用档) · 免费" },
    { id: "gemini-2.5-flash", prov: "gemini", label: "gemini-2.5-flash (稳定经典版) · 免费" },
    { id: "gemini-3-flash-preview", prov: "gemini", label: "gemini-3-flash-preview (备用) · 免费" },
    { id: "gemini-3.5-flash-lite", prov: "gemini", label: "gemini-3.5-flash-lite (轻量备用) · 免费" },
    /* DeepSeek */
    { id: "deepseek-flash", prov: "deepseek", label: "deepseek-flash (V4.1 Flash·支持识图) · 付费" },
    { id: "deepseek-v4-pro", prov: "deepseek", label: "deepseek-v4-pro (V4 Pro·深度推理/仅文本) · 付费" },
    /* 智谱 GLM */
    { id: "glm-5.4", prov: "zhipu", label: "glm-5.4 (智谱旗舰·支持识图) · 付费" },
    { id: "glm-5.3-flash", prov: "zhipu", label: "glm-5.3-flash (多模态·高速高性价比) · 付费" },
    { id: "glm-5v-turbo", prov: "zhipu", label: "glm-5v-turbo (视觉专精) · 付费" },
    { id: "glm-4.7", prov: "zhipu", label: "glm-4.7 (智谱主力·文本) · 付费" },
    { id: "glm-4.7-flash", prov: "zhipu", label: "glm-4.7-flash (轻量高速) · 免费" },
    { id: "glm-4-flash", prov: "zhipu", label: "glm-4-flash (经典免费文本) · 免费" },
    { id: "glm-4v-plus", prov: "zhipu", label: "glm-4v-plus (兼容旧版视觉) · 付费" },
    { id: "glm-4v-flash", prov: "zhipu", label: "glm-4v-flash (免费视觉·识图) · 免费" },
    { id: "glm-4.6v-flash", prov: "zhipu", label: "glm-4.6v-flash (免费多模态) · 免费" },
    /* 阿里百炼 */
    { id: "qwen4-max", prov: "qwen", label: "qwen4-max (Qwen4旗舰·支持识图) · 按量计费" },
    { id: "qwen3.7-plus", prov: "qwen", label: "qwen3.7-plus (均衡主力·支持识图) · 按量计费" },
    { id: "qwen3.8-flash", prov: "qwen", label: "qwen3.8-flash (极速轻量) · 按量计费" },
    { id: "qwen-vl-max", prov: "qwen", label: "qwen-vl-max (兼容视觉) · 按量计费" },
    { id: "qwen-turbo", prov: "qwen", label: "qwen-turbo (极速文本) · 免费额度" },
    { id: "qwen2.5-vl-72b-instruct", prov: "qwen", label: "qwen2.5-vl-72b (视觉识图) · 免费额度" },
    /* Kimi & 硅基 */
    { id: "kimi-k3.1-pro", prov: "kimi", label: "kimi-k3.1-pro (Kimi旗舰·支持识图) · 按量计费" },
    { id: "kimi-k3", prov: "kimi", label: "kimi-k3 (K3多模态·支持识图) · 按量计费" },
    { id: "Qwen/Qwen2.5-VL-72B-Instruct", prov: "siliconflow", label: "硅基流动: Qwen2.5-VL-72B (视觉) · 按量计费" },
    { id: "deepseek-ai/DeepSeek-V3", prov: "siliconflow", label: "硅基流动: DeepSeek-V3 (文本) · 按量计费" },
    { id: "Qwen/Qwen2.5-7B-Instruct", prov: "siliconflow", label: "硅基流动: Qwen2.5-7B (文本) · 免费" },
    { id: "THUDM/GLM-4-9B-0414", prov: "siliconflow", label: "硅基流动: GLM-4-9B (文本) · 免费" },
    { id: "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B", prov: "siliconflow", label: "硅基流动: DeepSeek-R1-7B (推理文本) · 免费" }
  ];

  /* ============================ 四、页面角色定义 ============================ */
  var ROLES = {
    image:  { id: "image",  name: "🤖 AI 识图",       tip: "识别工艺单、手写记录、拍照诊纸病", def: "gemini-3.8-flash" },
    scan:   { id: "scan",   name: "👷 岗位与复盘分析", tip: "岗位职责分析、跨班次复盘、AI更新分析", def: "gemini-3.8-flash" },
    ledger: { id: "ledger", name: "💬 台账 AI 顾问",   tip: "台账右侧/全屏 AI 顾问对话、造纸学习提炼", def: "gemini-3.8-flash" },
    reader: { id: "reader", name: "📖 经典精读助手",   tip: "资治通鉴 / 道德经 / 毛选精读解读", def: "gemini-3.8-flash" },
    method: { id: "method", name: "🧠 毛泽东方法论",   tip: "方法论页困难拆解（如智谱 GLM）", def: "glm-4.7" }
  };

  var SAFETY = [
    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
  ];

  /* ============================ 工具函数 ============================ */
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

  /* ============================ 配置结构 & 读写 ============================ */
  var _cfg = null;

  function blankCfg() {
    var providers = {};
    var keys = {};
    Object.keys(PROVIDERS).forEach(function (pid) {
      var p = PROVIDERS[pid];
      providers[pid] = { key: "", route: p.defRoute || "cf", base: "" };
      keys[pid] = "";
    });
    var roles = {};
    Object.keys(ROLES).forEach(function (rid) { roles[rid] = ROLES[rid].def; });
    return {
      v: 3,
      channels: { supabase: "", supabaseKey: "", cf: "", local: "", relay: "" },
      globalMode: "per_provider",   /* per_provider | supabase | cf | local */
      allowFallback: true,
      providers: providers,
      keys: keys,                   /* 兼容旧字段镜像 */
      roles: roles,
      method: { useOwn: false },
      snapshots: { gai: null, method: null },
      migrated: { gai: false, method: false },
      savedAt: 0
    };
  }

  function normRouteId(r, def) {
    return (r === "supabase" || r === "cf" || r === "local" || r === "relay" || r === "direct") ? r : (def || "cf");
  }

  function hydrateCfg(raw) {
    var base = blankCfg();
    if (!raw || typeof raw !== "object") return base;
    if (raw.channels) {
      ["supabase", "supabaseKey", "cf", "local", "relay"].forEach(function (k) {
        if (raw.channels[k] != null) base.channels[k] = trim(raw.channels[k]);
      });
    }
    if (raw.globalMode === "per_provider" || raw.globalMode === "supabase" || raw.globalMode === "cf" || raw.globalMode === "local") {
      base.globalMode = raw.globalMode;
    }
    if (raw.allowFallback !== undefined) base.allowFallback = !!raw.allowFallback;

    /* 兼容 V16.29(v:2) 扁平 keys 与 V16.37(v:3) providers 结构 */
    Object.keys(PROVIDERS).forEach(function (pid) {
      var pDef = PROVIDERS[pid];
      var pv = (raw.providers && raw.providers[pid]) || {};
      var oldKey = (raw.keys && raw.keys[pid]) != null ? raw.keys[pid] : "";
      var k = trim(pv.key != null ? pv.key : oldKey);
      base.providers[pid] = {
        key: k,
        route: normRouteId(pv.route, pDef.defRoute),
        base: trim(pv.base || "")
      };
      base.keys[pid] = k;
    });

    if (raw.roles) {
      Object.keys(ROLES).forEach(function (rid) {
        if (trim(raw.roles[rid])) base.roles[rid] = trim(raw.roles[rid]);
      });
    }
    if (raw.method) base.method.useOwn = !!raw.method.useOwn;
    if (raw.snapshots) {
      base.snapshots.gai = raw.snapshots.gai || null;
      base.snapshots.method = raw.snapshots.method || null;
    }
    if (raw.migrated) {
      base.migrated.gai = !!raw.migrated.gai;
      base.migrated.method = !!raw.migrated.method;
    }
    base.savedAt = Number(raw.savedAt || 0);
    return base;
  }

  function cfg() {
    if (_cfg) return _cfg;
    _cfg = hydrateCfg(readJson(LS_CFG));
    return _cfg;
  }

  var _listeners = [];

  function save(opt) {
    var c = cfg();
    Object.keys(PROVIDERS).forEach(function (pid) {
      c.keys[pid] = trim(c.providers[pid] && c.providers[pid].key);
    });
    c.savedAt = Date.now();
    writeRaw(LS_CFG, c);
    mirrorLegacy();
    try { localStorage.setItem("sop_mem_dirty", "1"); } catch (e) {}
    if (!opt || opt.silent !== true) notify();
    return c;
  }

  function notify() {
    _listeners.forEach(function (fn) { try { fn(cfg()); } catch (e) { } });
    try { if (typeof g.refreshAiBadges === "function") g.refreshAiBadges(); } catch (e) { }
    try { if (typeof g.renderRdLpxBar === "function") g.renderRdLpxBar(); } catch (e) { }
    try { if (typeof g.renderAiMsgs === "function") g.renderAiMsgs(); } catch (e) { }
    try { if (typeof g.refreshAiCfgEncCache === "function") g.refreshAiCfgEncCache(); } catch (e) { }
    refreshPanel();
  }

  function mirrorLegacy() {
    try {
      var c = readJson(LS_GAI);
      if (!c || typeof c !== "object") c = {};
      var md = modelOf(cfg().roles.ledger);
      if (md) {
        c.mod = md.id;
        c.prov = md.prov === "gemini" ? "gemini" : (md.prov === "openai" ? "chatgpt" : "openai");
        var bUrl = trim(cfg().providers[md.prov] && cfg().providers[md.prov].base) || trim(md.base || (PROVIDERS[md.prov] || {}).base);
        if (bUrl) c.url = bUrl;
        var k = trim(keyOf(md.key));
        if (k) {
          c.key = k;
          c.keys = c.keys || {};
          c.keys[bucketOf(md)] = k;
        }
      }
      c.aiProxy = trim(cfg().channels.cf || cfg().channels.supabase || "");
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

  /* ============================ 模型与供应商推断 ============================ */
  function inferModel(id) {
    var m = trim(id);
    if (/^(gpt-|o[134]-)/i.test(m)) return { id: m, prov: "openai", key: "openai" };
    if (/^gemini-/i.test(m)) return { id: m, prov: "gemini", key: "gemini" };
    if (/^deepseek-(?!ai\/)/i.test(m)) return { id: m, prov: "deepseek", key: "deepseek" };
    if (/^glm-/i.test(m)) return { id: m, prov: "zhipu", key: "zhipu" };
    if (/^qwen/i.test(m) && !/^Qwen\//.test(m)) return { id: m, prov: "qwen", key: "qwen" };
    if (/^(kimi-|moonshot-)/i.test(m)) return { id: m, prov: "kimi", key: "kimi" };
    if (/^(Qwen\/|deepseek-ai\/|Pro\/)/.test(m)) return { id: m, prov: "siliconflow", key: "siliconflow" };
    return { id: m, prov: "custom", key: "custom" };
  }

  function modelOf(id) {
    var m = trim(id);
    var hit = null;
    for (var i = 0; i < MODELS.length; i++) { if (MODELS[i].id === m) { hit = MODELS[i]; break; } }
    var base = hit || inferModel(m);
    var p = PROVIDERS[base.prov] || PROVIDERS.custom;
    return {
      id: m,
      prov: base.prov,
      base: base.base || "",
      key: base.key || p.id,
      direct: base.direct !== undefined ? base.direct : p.direct
    };
  }

  function guessProv(url) {
    var u = trim(url);
    if (!u) return "";
    if (/bigmodel\.cn/i.test(u)) return "zhipu";
    if (/generativelanguage\.googleapis\.com/i.test(u)) return "gemini";
    if (/api\.openai\.com/i.test(u)) return "openai";
    if (/qnaigc\.com|api\.deepseek\.com/i.test(u)) return "deepseek";
    if (/dashscope\.aliyuncs\.com/i.test(u)) return "qwen";
    if (/moonshot\.cn/i.test(u)) return "kimi";
    if (/siliconflow\.cn/i.test(u)) return "siliconflow";
    return "custom";
  }

  function guessProvByLegacy(prov, url) {
    var byUrl = guessProv(url);
    if (byUrl && byUrl !== "custom") return byUrl;
    var p = trim(prov);
    if (p === "gemini") return "gemini";
    if (p === "chatgpt") return "openai";
    return byUrl || "openai";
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

  /* ============================ 解析角色与通道链 ============================ */
  function resolve(role, ov) {
    ov = ov || {};
    var rid = normRole(role);
    var modelId = trim(ov.mod) || trim(cfg().roles[rid]) || ROLES[rid].def;
    var md = modelOf(modelId);
    var provId = (ov.prov && PROVIDERS[ov.prov]) ? ov.prov : md.prov;
    var p = PROVIDERS[provId] || PROVIDERS.custom;
    var pCfg = cfg().providers[provId] || { key: "", route: p.defRoute, base: "" };
    var base = trim(ov.url) || trim(pCfg.base) || trim(md.base) || trim(p.base);
    /* 自定义 Base 填成 Supabase 中转地址会把请求绕到海外被地区拦，自动忽略回官方地址；workers.dev 专用跨域Worker作Base则保留 */
    if (/supabase\.co/i.test(base) && trim(p.base)) base = trim(p.base);
    var key = trim(ov.key) || trim(pCfg.key) || "";
    var domestic = ["zhipu", "qwen", "deepseek", "kimi", "siliconflow"].indexOf(provId) >= 0;
    var allowDirect = true; /* 直连永远进路线链兜底：国内模型直连出口为本机IP不被地区拦，海外模型不依赖中转名单 */
    var preferredRoute = (cfg().globalMode !== "per_provider") ? cfg().globalMode : normRouteId(pCfg.route, p.defRoute);

    return {
      role: rid,
      model: modelId,
      provId: provId,
      prov: p,
      base: base.replace(/\/+$/, ""),
      key: key,
      kind: p.kind,
      preferredRoute: preferredRoute,
      domestic: domestic,
      allowDirect: allowDirect,
      target: ""
    };
  }

  /* 拼装中转请求 URL */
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

  /* 按「首选通道 → 备用通道 → 直连(仅允许直连的供应商)」生成可用路线链 */
  function chainOf(res) {
    var c = cfg();
    var pref = res.preferredRoute;
    /* 国内模型：直连优先（本机国内IP，避开海外中转地区拦截），中转兜底；
       海外模型：首选通道优先，其余通道+直连依次兜底，不再全押一条中转 */
    var order = /workers\.dev/i.test(res.base || "") ? ["direct"] : res.provId === "zhipu" ? ["relay", "cf", "local"] : res.domestic ? ["relay", "direct", "cf", "local", pref, "supabase"] : [pref, "cf", "local", "supabase", "direct"];
    var out = [], seen = {};
    order.forEach(function (id) {
      if (!id || seen[id]) return;
      if (id === "direct") {
        if (res.allowDirect) { out.push({ id: "direct", url: "" }); seen.direct = 1; }
        return;
      }
      var u = trim(c.channels[id]);
      if (u) { out.push({ id: id, url: u }); seen[id] = 1; }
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
    /* 智谱专用Worker只填根域名时补官方路径，否则 /chat/completions 会405 */
    if (res.provId === "zhipu" && /workers\.dev$/i.test(base)) base += "/api/paas/v4";
    return base + "/chat/completions";
  }

  /* ============================ 请求体与请求头 ============================ */
  function geminiContents(req) {
    if (req.messages && req.messages.length) {
      return req.messages.map(function (m) {
        var role = (m && (m.role === "assistant" || m.role === "model")) ? "model" : "user";
        return { role: role, parts: [{ text: String((m && m.content) == null ? "" : m.content) }] };
      });
    }
    var parts = [];
    if (req.prompt) parts.push({ text: String(req.prompt) });
    (req.imgs || []).forEach(function (u) {
      var mm = String(u || "").match(/^data:([^;]+);base64,(.+)$/);
      if (mm) parts.push({ inlineData: { mimeType: mm[1], data: mm[2] } });
    });
    return [{ role: "user", parts: parts }];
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

  function bodyOf(res, req, lvl) {
    var model = res.model;
    if (res.kind === "gemini") {
      var gc = { maxOutputTokens: req.maxTokens || 32768 };
      if (!/^gemini-4/i.test(model)) gc.temperature = pickNum(req.temperature, 0.1);
      if (lvl < 2 && req.expectJson) gc.responseMimeType = "application/json";
      if (lvl === 0 && req.imgs && req.imgs.length) gc.mediaResolution = "MEDIA_RESOLUTION_HIGH";
      if (lvl === 0 && /^gemini-(3|4)/i.test(model) && !/lite/i.test(model)) gc.thinkingConfig = { thinkingLevel: /^gemini-4/i.test(model) ? String(req.think || "low").toLowerCase() : (req.think || "LOW") };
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
        /* 多份工艺单一次识别输出很长，16384 会截断丢掉后面的工艺单；被接口拒绝时 lvl1 自动降回 16384 */
        p.max_completion_tokens = Math.min(65536, Math.max(16384, req.maxTokens || 16384));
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

  function headersOf(res, rt) {
    var h = { "Content-Type": "application/json" };
    if (rt && rt.id === "supabase") {
      var sbk = trim(cfg().channels.supabaseKey);
      if (sbk) {
        h["apikey"] = sbk;
        h["Authorization"] = "Bearer " + sbk;
        if (res.kind !== "gemini") h["x-upstream-authorization"] = "Bearer " + res.key;
        return h;
      }
    }
    if (res.kind !== "gemini") h["Authorization"] = "Bearer " + res.key;
    return h;
  }

  /* ============================ 响应解析 ============================ */
  function badBodyErr(raw) {
    var t = String(raw || "").trim();
    var why = /supabase/i.test(t)
      ? "地址指向了 Supabase 根路径或纯文本接口，不是 Edge Function 中转（正确格式：https://xxx.supabase.co/functions/v1/ai-proxy）"
      : (/^<(!doctype|html)/i.test(t) ? "返回的是网页 HTML，说明通道地址指错了地方" : "返回内容不是合法 JSON");
    var e = new Error("接口返回异常：" + why);
    e.ko = "proxy"; e.status = 200; e.raw = t.slice(0, 600);
    return e;
  }

  /* 每日用量本地累计（官方剩余额度接口不开放，按返回 usage 记账） */
  function usageKey(){ var d=new Date(); return "ai_usage_"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function usageToday(){ try{ return JSON.parse(localStorage.getItem(usageKey())||"{}"); }catch(e){ return {}; } }
  function recordUsage(res, inp, outp){
    try{
      var u=usageToday(), k=res.provId+"/"+res.model;
      var r=u[k]||{calls:0,in:0,out:0};
      r.calls++; r.in+=Number(inp)||0; r.out+=Number(outp)||0; u[k]=r;
      localStorage.setItem(usageKey(), JSON.stringify(u));
    }catch(e){}
  }
  function usagePanelHtml(){
    var u=usageToday(), keys=Object.keys(u);
    var FREE={"gemini":"免费档约 250~1500 次/天（按模型）","zhipu":"GLM-4.7-Flash 免费","qwen":"免费额度按阿里云控制台","silicon":"免费模型不限次（限速）"};
    var rows=keys.length?keys.map(function(k){
      var r=u[k], prov=k.split("/")[0];
      return '<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #e2e8f0"><span>'+esc(k)+'</span><span>今日 '+r.calls+' 次 · 入 '+(r.in||0).toLocaleString()+' / 出 '+(r.out||0).toLocaleString()+' token'+(FREE[prov]?' · <span style="color:#64748b">'+FREE[prov]+'</span>':'')+'</span></div>';
    }).join(""):'<div style="color:#64748b">今日还没调用记录，调用一次后这里显示次数与 token。</div>';
    return '<div class="aic-box"><div style="font-size:13px;font-weight:700;color:#0f766e;margin-bottom:4px">📊 今日 AI 用量（本机累计）</div>'+rows+'<div style="font-size:11px;color:#94a3b8;margin-top:4px">官方不开放剩余额度查询，这里按每次返回的 usage 累计；免费上限为参考值，实际以各平台控制台为准。</div></div>';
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
      if (d.usageMetadata) recordUsage(res, d.usageMetadata.promptTokenCount, d.usageMetadata.candidatesTokenCount);
      return (cand.content && cand.content.parts ? cand.content.parts : [])
        .filter(function (x) { return !x.thought; })
        .map(function (x) { return x.text || ""; }).join("");
    }

    if (d.error) {
      var e5 = new Error("接口报错：" + (d.error.message || d.error.code || "未知原因"));
      e5.ko = "api"; e5.status = Number(d.error.code) || 0; e5.raw = raw.slice(0, 600); throw e5;
    }
    if (d.usage) recordUsage(res, d.usage.prompt_tokens, d.usage.completion_tokens);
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
    if (Array.isArray(d)) return d.map(function (x) { return (x && x.text) || ""; }).join("");
    return d ? String(d) : "";
  }

  function readStream(resp, res, req) {
    var ct = "";
    try { ct = String((resp.headers && resp.headers.get && resp.headers.get("content-type")) || ""); } catch (e) { }
    if (ct && ct.indexOf("event-stream") < 0) {
      /* 中转不透传流式时一次性返回 JSON：仍把全文喂给 onDelta，界面能看到已返回内容 */
      return resp.text().then(function (t) {
        var out = readJsonResp(t, res);
        if (out && typeof req.onDelta === "function") req.onDelta(out);
        return out;
      });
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
          if (j.usageMetadata) recordUsage(res, j.usageMetadata.promptTokenCount, j.usageMetadata.candidatesTokenCount);
          if (j.usage) recordUsage(res, j.usage.prompt_tokens, j.usage.completion_tokens);
          if (d) { full += d; if (typeof req.onDelta === "function") req.onDelta(full); }
        } catch (e) { }
      });
    }

    if (!reader) return resp.text().then(function (all) { feed(all, true); return full; });
    return (function pump() {
      return reader.read().then(function (r) {
        if (r.done) return full;
        feed(dec.decode(r.value, { stream: true }), false);
        return pump();
      });
    })();
  }

  /* ============================ 错误与中文诊断 ============================ */
  function keyErr(res) {
    var e = new Error("还没填 " + res.prov.name + " 的 API Key");
    e.ko = "key";
    e.hint = "点【🔑 AI配置 → 🔑 供应商与密钥】填入 " + res.prov.name + " 的 Key（" + ROLES[res.role].name + " 当前使用 " + res.model + "）";
    return e;
  }

  function noChannelErr(res) {
    var pref = CHANNELS[res.preferredRoute] ? CHANNELS[res.preferredRoute].name : "中转通道";
    var e = new Error(res.prov.name + " 指定的「" + pref + "」地址还没填，且该接口不支持浏览器直连");
    e.ko = "channel";
    e.hint = "打开【🔑 AI配置 → ① 中转通道】填写 " + pref + " 地址，或在「② 供应商与密钥」改走其它已配好的中转";
    return e;
  }

  function httpErr(status, text, res) {
    var msg = "";
    try {
      var j = JSON.parse(text);
      msg = (j && j.error && (j.error.message || j.error.status)) || (j && j.message) || "";
    } catch (e) { msg = String(text || "").slice(0, 200); }
    var e2 = new Error("HTTP " + status + (msg ? "：" + msg : ""));
    e2.status = status; e2.raw = String(text || "").slice(0, 1500);
    e2.model = res.model; e2.provName = res.prov.name;
    return e2;
  }

  function switchable(e, rt) {
    if (!e || e.name === "AbortError") return false;
    var st = Number(e.status || 0);
    if (e.ko === "channel" || e.ko === "proxy") return true;
    if (!st) return true;
    if (rt.id !== "direct" && (st === 403 || st === 404 || st === 405 || st === 407)) return true;
    if (rt.id !== "direct" && st >= 500) return true;
    return false;
  }

  function diagnose(e, res, chain) {
    var E = (e instanceof Error) ? e : new Error(String(e || "未知错误"));
    if (E.ko === "channel" || E.ko === "key" || E.ko === "proxy") return E;
    var st = Number(E.status || 0);
    var txt = String((E.message || "") + " " + (E.raw || "")).slice(0, 3000);
    var via = (chain || []).map(function (r) { return CHANNELS[r.id] ? CHANNELS[r.id].short : r.id; }).join(" → ");
    var set = function (ko, msg, hint) { E.ko = ko; if (msg) E.message = msg; if (hint) E.hint = hint; return E; };

    if (E.name === "AbortError") return set("timeout", "已取消本次请求", "");
    if (E.ko === "timeout" || /超时/.test(String(E.message || "")))
      return set("timeout", "请求超时", "减少图片张数 / 正文长度，或换更快模型");

    if (!st) {
      if (!res.allowDirect)
        return set("channel", "中转通道没通：" + res.prov.name + " 不允许浏览器直连（已试：" + (via || "无可用通道") + "）",
          "请打开【🔑 AI配置 → ① 中转通道】点击「🧪 测试」，确认你的 Cloudflare / Supabase 代理已部署并放行跨域");
      return set("net", "请求未能到达服务端（已试：" + (via || "直连") + "）",
        "检查网络环境或中转地址是否正确；可尝试切换到另一条中转通道");
    }

    if (st === 401 && /Invalid JWT|missing.*authorization/i.test(txt))
      return set("proxy", "Supabase 网关拦截了 JWT（未关闭 Verify JWT）",
        "去 Supabase 控制台关闭 ai-proxy 的 Enforce JWT Verification，或在【① 中转通道】填入 Supabase anon key");
    if (st === 401 || /身份验证失败|令牌已过期|unauthor|invalid.*api.*key|authentication|invalid token/i.test(txt))
      return set("key", "Key 无效或已过期（" + res.prov.name + "）",
        "到【🔑 AI配置 → ② 供应商与密钥】检查 " + res.prov.name + " 的 Key 是否粘贴完整");
    if (st === 402 || /1113|1302|1303|余额|欠费|额度不足|insufficient|quota|balance|arrears|billing/i.test(txt))
      return set("balance", "余额或额度不足（" + res.prov.name + "）", "充值或切换免费模型（Gemini 全系 / glm-4.7-flash）");
    if (st === 404 || /1211|1213|模型不存在|invalid.*model|model.*not.*(exist|found)|no such model/i.test(txt))
      return set("model", "模型「" + res.model + "」不可用", "到【🔑 AI配置 → ③ 页面模型分配】更换其它模型 ID");
    if (st === 403 || /country|region|territory|地区|not available in your/i.test(txt))
      return set("region", "出口地区受限（" + res.prov.name + "）", "国内模型请清空自定义 Base URL 并走直连（本机国内IP）；走海外中转会被地区拦");
    if (st === 429) return set("rate", "触发频率或额度限制（429）", "等 10 秒再试，或切换备用模型");
    if (st >= 500) return set("server", "服务端或代理转发异常（" + st + "）", "稍后重试或用【🧪 测试】检查通道状态");

    return set("api", String(E.message || "请求失败").replace(/^Error:\s*/, ""), "检查模型 ID、Key 与中转地址");
  }

  /* ============================ 请求调度内核 ============================ */
  var MEMO_TTL = 5 * 60 * 1000;
  var _memo = {};

  function memoKey(res) {
    return (res.provId || "") + "|" + (res.preferredRoute || "") + "|" + trim(cfg().channels[res.preferredRoute] || "");
  }
  function memoGet(k) {
    var m = _memo[k];
    if (!m) return null;
    if (Date.now() - m.ts > MEMO_TTL) { delete _memo[k]; return null; }
    return m;
  }
  function memoWin(k, via) {
    if (!k) return;
    _memo[k] = { via: via, ts: Date.now(), fail: 0 };
  }
  function memoFail(k, via) {
    if (!k) return;
    var m = _memo[k] || { via: "", ts: 0, fail: 0 };
    m.fail = (m.fail || 0) + 1; m.failVia = via; m.ts = Date.now();
    if (m.fail >= 2) delete _memo[k];
    else _memo[k] = m;
  }

  function attempt(res, req, rt) {
    if (!viaChannel(res.target, rt.id)) return Promise.reject(noChannelErr(res));
    var lvl = 0;

    function go() {
      var ep = viaChannel(res.target, rt.id);
      var body = bodyOf(res, req, lvl);
      return fetch(ep, {
        method: "POST",
        headers: headersOf(res, rt),
        body: JSON.stringify(body),
        signal: req.signal
      }).catch(function (err) {
        if (err && err.name === "AbortError") throw err;
        var e2 = new Error("中转或网络不可达（" + (CHANNELS[rt.id] ? CHANNELS[rt.id].short : rt.id) + "）");
        e2.status = 0; e2.ep = ep; e2.raw = String((err && err.message) || "");
        throw e2;
      }).then(function (resp) {
        if (resp.status === 400 && lvl < 2) { lvl++; return go(); }
        /* 通道/模型不支持流式：自动降级为普通请求重试一次，不让识图直接失败 */
        if (req.stream && (resp.status === 400 || resp.status === 405 || resp.status === 501 || (resp.status === 404 && res.kind === "gemini"))) {
          req.stream = false; res.target = endpointOf(res, false); lvl = 0; return go();
        }
        if (!resp.ok) {
          return resp.text().catch(function () { return ""; }).then(function (t) {
            throw httpErr(resp.status, t, res);
          });
        }
        var read = req.stream ? readStream(resp, res, req) : resp.text().then(function (t) { return readJsonResp(t, res); });
        return read.then(function (out) {
          if (req.stream && !String(out || "").trim()) {
            req.stream = false; res.target = endpointOf(res, false); lvl = 0; return go();
          }
          return out;
        });
      });
    }
    return go();
  }

  function run(res, req) {
    var chain = chainOf(res);
    if (!chain.length) return Promise.reject(diagnose(noChannelErr(res), res, []));
    if (req.noRetry) chain = chain.slice(0, 1);

    /* 若 5 分钟内记忆了某条备用通道成功且首选刚连败，优先复用已通通道；否则始终尊重用户指定的首选通道 */
    var mk = memoKey(res), memo = memoGet(mk);
    if (memo && memo.via && memo.via !== chain[0].id && memo.fail === 0) {
      var idx = -1;
      chain.forEach(function (r, i) { if (r.id === memo.via) idx = i; });
      if (idx > 0) { var pick = chain.splice(idx, 1)[0]; chain.unshift(pick); }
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
    return run(res, req).catch(function (e) {
      /* Gemini 新模型免费档常 503/429 过载：自动降级到稳定的 3.5-flash-lite 再试一次 */
      if (res.kind === "gemini" && !/lite/i.test(res.model) && e && (e.status === 503 || e.status === 429) && !req._liteFallback) {
        req._liteFallback = true;
        var r2 = Object.assign({}, res, { model: "gemini-3.5-flash-lite" });
        r2.target = endpointOf(r2, !!req.stream);
        return run(r2, req);
      }
      throw e;
    });
  }

  function callRaw(req) {
    req = req || {};
    var url = trim(req.url);
    if (!url) {
      var e = new Error("接口地址为空");
      e.ko = "config";
      return Promise.reject(e);
    }
    var pid = (req.prov && PROVIDERS[req.prov]) ? req.prov : (guessProv(url) || "openai");
    var p = PROVIDERS[pid] || PROVIDERS.openai;
    var pCfg = cfg().providers[pid] || {};
    var pref = (cfg().globalMode !== "per_provider") ? cfg().globalMode : normRouteId(pCfg.route, p.defRoute);
    var res = {
      role: "method", model: trim(req.model) || "custom", provId: pid, prov: p,
      base: url, key: trim(req.key), kind: p.kind,
      preferredRoute: pref,
      allowDirect: true,
      target: /\/chat\/completions$/i.test(url) ? url : url.replace(/\/+$/, "") + "/chat/completions"
    };
    if (!res.key) {
      var e2 = new Error("独立配置还没有 Key");
      e2.ko = "key";
      return Promise.reject(e2);
    }
    if (!chainOf(res).length) return Promise.reject(noChannelErr(res));
    return run(res, req);
  }

  /* ============================ 迁移与云同步进出口 ============================ */
  function migrate() {
    var c = cfg();
    var changed = false;

    if (!c.migrated.gai) {
      var lg = readJson(LS_GAI);
      if (lg && typeof lg === "object" && Object.keys(lg).length) {
        c.snapshots.gai = lg;
        var px = trim(lg.aiProxy) || trim(lg.aiProxyZhipu);
        if (px) {
          if (/supabase\.co/i.test(px) && !trim(c.channels.supabase)) c.channels.supabase = px;
          else if (!trim(c.channels.cf)) c.channels.cf = px;
        }
        var ks = lg.keys || {};
        Object.keys(ks).forEach(function (b) {
          var pid = (b === "gemini") ? "gemini" : (b === "chatgpt" ? "openai" : guessProv(b));
          if (pid && PROVIDERS[pid] && !trim(c.providers[pid].key) && trim(ks[b])) {
            c.providers[pid].key = trim(ks[b]);
          }
        });
        var legPid = guessProvByLegacy(lg.prov, lg.url);
        if (legPid && PROVIDERS[legPid] && !trim(c.providers[legPid].key) && trim(lg.key)) {
          c.providers[legPid].key = trim(lg.key);
        }
        var md = trim(lg.mod);
        if (md) {
          if (/^glm-/i.test(md)) c.roles.method = md;
          else ["image", "scan", "ledger", "reader"].forEach(function (r) { c.roles[r] = md; });
        }
        changed = true;
      }
      c.migrated.gai = true; changed = true;
    }

    if (!c.migrated.method) {
      var lm = readJson(LS_METHOD);
      if (lm && typeof lm === "object" && Object.keys(lm).length) {
        c.snapshots.method = lm;
        c.method.useOwn = false;
        changed = true;
      }
      c.migrated.method = true; changed = true;
    }

    if (changed) save({ silent: true });
    return c;
  }

  function exportSyncData() {
    var c = cfg();
    return {
      v: 3,
      channels: c.channels,
      globalMode: c.globalMode,
      allowFallback: c.allowFallback,
      providers: c.providers,
      roles: c.roles,
      method: c.method,
      savedAt: c.savedAt || Date.now()
    };
  }

  function importSyncData(rem) {
    if (!rem || typeof rem !== "object") return false;
    var loc = cfg();
    if (rem.channels) {
      ["supabase", "supabaseKey", "cf", "local", "relay"].forEach(function (k) {
        if (trim(rem.channels[k])) loc.channels[k] = trim(rem.channels[k]);
      });
    }
    if (rem.globalMode) loc.globalMode = rem.globalMode;
    if (rem.allowFallback !== undefined) loc.allowFallback = !!rem.allowFallback;
    if (rem.providers) {
      Object.keys(PROVIDERS).forEach(function (pid) {
        var rp = rem.providers[pid];
        if (!rp || typeof rp !== "object") return;
        if (trim(rp.key)) loc.providers[pid].key = trim(rp.key);
        if (rp.route) loc.providers[pid].route = normRouteId(rp.route, PROVIDERS[pid].defRoute);
        if (trim(rp.base)) loc.providers[pid].base = trim(rp.base);
      });
    }
    if (rem.roles) {
      Object.keys(ROLES).forEach(function (rid) {
        if (trim(rem.roles[rid])) loc.roles[rid] = trim(rem.roles[rid]);
      });
    }
    if (rem.method && rem.method.useOwn !== undefined) loc.method.useOwn = !!rem.method.useOwn;
    save({ silent: false });
    return true;
  }

  function applyLegacyCfg(lc) {
    lc = lc || {};
    var c = cfg();
    var cf = trim(lc.aiProxy) || trim(lc.aiProxyZhipu);
    if (cf) {
      if (/supabase\.co/i.test(cf)) c.channels.supabase = cf;
      else c.channels.cf = cf;
    }
    var pid = guessProvByLegacy(lc.prov, lc.url);
    if (pid && PROVIDERS[pid] && trim(lc.key)) c.providers[pid].key = trim(lc.key);
    save({ silent: true });
    return c;
  }

  function legacyUiCfg(role) {
    var res = resolve(role || "ledger");
    var rt = chainOf(res)[0];
    return {
      prov: res.provId === "gemini" ? "gemini" : (res.provId === "openai" ? "chatgpt" : "openai"),
      provId: res.provId,
      mod: res.model,
      url: res.base || "",
      key: res.key,
      aiProxy: rt && rt.id !== "direct" ? rt.url : "",
      aiProxyZhipu: "",
      aiProxyOff: false,
      bucket: res.provId
    };
  }

  /* ============================ 状态描述 ============================ */
  function statusText(role) {
    var res = resolve(role);
    var chain = chainOf(res);
    if (!chain.length) {
      var prefName = res.domestic ? "国内直连/CF优先" : (CHANNELS[res.preferredRoute] ? CHANNELS[res.preferredRoute].short : "中转");
      return "未填 " + prefName + "（" + res.prov.name + " 需中转）";
    }
    var first = chain[0];
    var label = CHANNELS[first.id] ? CHANNELS[first.id].short : first.id;
    if (cfg().globalMode !== "per_provider") label = "全站→" + label;
    return label + (chain.length > 1 ? " (有备用)" : "");
  }

  function routeBadgeHtml(role) {
    var res = resolve(role);
    var chain = chainOf(res);
    var hasK = !!res.key;
    var chOk = chain.length > 0;
    return '<span style="display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap">'
      + '<strong>' + esc(res.model) + '</strong>'
      + '<span style="font-size:11px;padding:1px 6px;border-radius:10px;' + (chOk ? 'background:#e0f2fe;color:#0369a1' : 'background:#fee2e2;color:#b91c1c') + '">🌐 ' + esc(statusText(role)) + '</span>'
      + '<span style="font-size:11px;padding:1px 6px;border-radius:10px;' + (hasK ? 'background:#dcfce7;color:#15803d' : 'background:#fee2e2;color:#b91c1c') + '">' + (hasK ? 'Key✓' : '未填Key') + '</span>'
      + '</span>';
  }

  /* ============================ 通道测试 & 连通测试 ============================ */
  function probeChannelUrl(id, root) {
    var c = cfg();
    var px = trim(c.channels[id]);
    var outEl = el(root || document, "aic_probe_" + id);
    function show(html) { if (outEl) outEl.innerHTML = html; }
    if (!px) {
      show('<span style="color:#b45309">⚠ 请先填写 ' + esc(CHANNELS[id].name) + ' 地址</span>');
      return Promise.resolve({ ok: false });
    }
    var base = px.split("?")[0].replace(/\/+$/, "");
    var hd = {};
    if (id === "supabase" && trim(c.channels.supabaseKey)) {
      hd["apikey"] = trim(c.channels.supabaseKey);
      hd["Authorization"] = "Bearer " + trim(c.channels.supabaseKey);
    }
    var t0 = Date.now();
    show('<span style="color:#0369a1">⏳ 正在检测 ' + esc(base) + ' …</span>');

    /* 第1步：GET ?probe=1；若不是自建 probe 接口，第2步发送一次轻量智谱 CORS OPTIONS/POST 探测 */
    return fetch(base + "/?probe=" + Date.now(), { method: "GET", headers: hd })
      .then(function (r) {
        return r.text().then(function (txt) {
          var ms = Date.now() - t0;
          var j = null; try { j = JSON.parse(txt); } catch (e) {}
          if (j && (j.worker || j.ok === true)) {
            var allow = Array.isArray(j.allow) ? j.allow : [];
            var hasZp = !allow.length || allow.some(function (d) { return /bigmodel/i.test(String(d)); });
            show('<span style="color:#15803d">✅ 通道可用（' + ms + ' ms · ' + esc(String(j.worker || "proxy")) + '）' + (hasZp ? ' · 已放行智谱/Gemini/OpenAI' : ' · ⚠ 白名单未包含 bigmodel.cn') + '</span>');
            return { ok: true, ms: ms };
          }
          if (/supabase/i.test(txt) && !/functions\/v1/i.test(base)) {
            show('<span style="color:#b91c1c">❌ 这是 Supabase 项目根地址，不能直接当中转。正确格式应为：<code>https://项目ID.supabase.co/functions/v1/ai-proxy</code></span>');
            return { ok: false };
          }
          /* 某些中转不响应 GET ?probe=1，直接用 POST 测试是否带 CORS 转发能力 */
          var zpEp = applyProxy("https://open.bigmodel.cn/api/paas/v4/chat/completions", px);
          var t1 = Date.now();
          return fetch(zpEp, {
            method: "POST",
            headers: Object.assign({ "Content-Type": "application/json" }, hd),
            body: JSON.stringify({ model: "glm-4.7-flash", messages: [{ role: "user", content: "hi" }], max_tokens: 1 })
          }).then(function (r2) {
            return r2.text().then(function (t2) {
              var ms2 = Date.now() - t1;
              if (/^[\[{]/.test(t2.trim())) {
                show('<span style="color:#15803d">✅ 通道支持 POST 转发与跨域（' + ms2 + ' ms · HTTP ' + r2.status + '）</span>');
                return { ok: true, ms: ms2 };
              }
              show('<span style="color:#b91c1c">❌ 返回异常（HTTP ' + r2.status + '）：' + esc(t2.slice(0, 80)) + '</span>');
              return { ok: false };
            });
          });
        });
      })
      .catch(function (err) {
        show('<span style="color:#b91c1c">❌ 无法连接或被跨域拦截：' + esc((err && err.message) || "网络不可达") + '</span>');
        return { ok: false };
      });
  }

  function testProvider(pid, root) {
    var box = el(root || document, "aic_ptest_" + pid);
    function show(html) { if (box) box.innerHTML = html; }
    var p = PROVIDERS[pid];
    var pCfg = cfg().providers[pid] || {};
    if (!trim(pCfg.key)) {
      show('<span style="color:#b45309">请先填入 API Key 再测</span>');
      return Promise.resolve({ ok: false });
    }
    /* 测速用各家免费/轻量模型，避免拿旗舰付费模型测（智谱用 glm-4.7-flash，不用 glm-5.4） */
    var TEST_MOD = { zhipu: "glm-4.7-flash", qwen: "qwen-turbo", silicon: "Qwen/Qwen2.5-7B-Instruct", gemini: "gemini-3.5-flash-lite", openai: "gpt-4o-mini", deepseek: "deepseek-chat", kimi: "moonshot-v1-8k" };
    var mod = TEST_MOD[pid] || "";
    if (!mod) for (var i = 0; i < MODELS.length; i++) {
      if (MODELS[i].prov === pid) { mod = MODELS[i].id; break; }
    }
    if (!mod) mod = pid === "custom" ? "gpt-4o-mini" : "gpt-4o";
    var t0 = Date.now();
    show('<span style="color:#0369a1">⏳ 正在测试 ' + esc(p.name) + '（模型 ' + esc(mod) + '）…</span>');
    return call({
      role: "ledger", prompt: "请只回复两个字母：OK", maxTokens: 16, temperature: 0,
      override: { prov: pid, mod: mod, url: pCfg.base, key: pCfg.key }
    }).then(function (ans) {
      var ms = Date.now() - t0;
      show('<span style="color:#15803d">✅ 通！' + ms + ' ms ｜ 回复：' + esc(String(ans || "OK").slice(0, 20)) + '</span>');
      return { ok: true, ms: ms };
    }).catch(function (e) {
      show('<span style="color:#b91c1c">❌ ' + esc(e.message || "连接失败") + (e.hint ? '<br><span style="color:#64748b">💡 ' + esc(e.hint) + '</span>' : '') + '</span>');
      return { ok: false };
    });
  }

  function test(role) {
    var rid = normRole(role);
    var t0 = Date.now();
    var res = resolve(rid);
    return call({ role: rid, prompt: "请只回复两个字母：OK", maxTokens: 16, temperature: 0 })
      .then(function (txt) {
        return { ok: true, ms: Date.now() - t0, model: res.model, via: statusText(rid), text: String(txt || "").slice(0, 40) };
      })
      .catch(function (e) {
        return { ok: false, ms: Date.now() - t0, model: res.model, via: statusText(rid), ko: e.ko || "", msg: e.message || "连接失败", hint: e.hint || "" };
      });
  }

  /* ============================ 独立「🔑 AI 配置中心」弹窗 UI（全站通用） ============================ */
  function injectCenterCss() {
    if (document.getElementById("aicCss")) return;
    var css = ''
      + '#aiCenterM{position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:9500;display:flex;align-items:center;justify-content:center;padding:10px;overscroll-behavior:contain}'
      + '#aiCenterM.hidden{display:none!important}'
      + '.aic-md{background:#fff;color:#0f172a;width:min(860px,100%);max-height:92dvh;border-radius:11px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.35);font-family:"Microsoft YaHei","PingFang SC",sans-serif}'
      + '.aic-hd{padding:11px 15px;background:linear-gradient(90deg,#1e3a5f,#0284c7);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-shrink:0}'
      + '.aic-hd h3{font-size:15px;margin:0;font-weight:700}'
      + '.aic-cls{background:rgba(255,255,255,.22);border:none;color:#fff;width:30px;height:30px;border-radius:6px;cursor:pointer;font-size:15px;font-weight:700}'
      + '.aic-tabs{display:flex;gap:5px;padding:8px 12px;background:#f8fafc;border-bottom:1px solid #cbd5e1;overflow-x:auto;flex-shrink:0}'
      + '.aic-tab{padding:6px 12px;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:7px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}'
      + '.aic-tab.on{background:#1e3a5f;color:#fff;border-color:#1e3a5f}'
      + '.aic-bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:13px 15px;display:flex;flex-direction:column;gap:10px}'
      + '.aic-box{border:1px solid #cbd5e1;border-radius:9px;padding:11px 13px;background:#f8fafc}'
      + '.aic-box.hi{border-color:#93c5fd;background:#f0f9ff}'
      + '.aic-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '.aic-row{display:flex;flex-direction:column;gap:4px}.aic-row.full{grid-column:1/-1}'
      + '.aic-row label{font-size:12px;font-weight:700;color:#1e3a5f;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}'
      + '.aic-inp{width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;background:#fff;color:#0f172a;outline:none;font-family:inherit}'
      + '.aic-inp:focus{border-color:#0284c7}'
      + '.aic-pcard{border:1px solid #cbd5e1;border-radius:9px;padding:10px 12px;background:#fff;display:flex;flex-direction:column;gap:7px}'
      + '.aic-phead{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;border-bottom:1px dashed #e2e8f0;padding-bottom:6px}'
      + '.aic-badge{font-size:11px;padding:1px 7px;border-radius:10px;font-weight:700}'
      + '.aic-badge.ok{background:#dcfce7;color:#15803d}.aic-badge.wn{background:#fef3c7;color:#92400e}'
      + '.aic-btn{padding:6px 11px;border-radius:6px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}'
      + '.aic-btn.p{background:#1e3a5f;color:#fff;border-color:#1e3a5f}'
      + '.aic-btn.a{background:#0284c7;color:#fff;border-color:#0284c7}'
      + '.aic-btn.pm{background:#0f766e;color:#fff;border-color:#0f766e}'
      + '.aic-ft{padding:9px 15px;border-top:1px solid #cbd5e1;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0}'
      + '@media(max-width:640px){.aic-grid{grid-template-columns:1fr}.aic-md{max-height:94dvh}}';
    var s = document.createElement("style"); s.id = "aicCss"; s.textContent = css;
    document.head.appendChild(s);
  }

  var _activeTab = "chan";

  function modelOptionsHtml(current) {
    var cur = trim(current);
    var out = [], seen = {};
    var groups = [
      { prov: "gemini", title: "--- ✨ Google Gemini 官方（免费）---" },
      { prov: "openai", title: "--- 🤖 ChatGPT / OpenAI ---" },
      { prov: "zhipu",  title: "--- 🇨🇳 智谱 GLM（部分免费·需代理）---" },
      { prov: "deepseek", title: "--- 🇨🇳 DeepSeek（qnaigc 网关）---" },
      { prov: "qwen",   title: "--- 🇨🇳 阿里百炼 / 通义千问 ---" },
      { prov: "kimi",   title: "--- 🇨🇳 Kimi（月之暗面）---" },
      { prov: "siliconflow", title: "--- 🇨🇳 硅基流动 ---" }
    ];
    groups.forEach(function (gr) {
      var list = MODELS.filter(function (m) { return m.prov === gr.prov; });
      if (!list.length) return;
      out.push('<optgroup label="' + esc(gr.title) + '">');
      list.forEach(function (m) {
        seen[m.id] = 1;
        out.push('<option value="' + esc(m.id) + '"' + (m.id === cur ? " selected" : "") + '>' + esc(m.label || m.id) + "</option>");
      });
      out.push("</optgroup>");
    });
    if (cur && !seen[cur]) out.push('<option value="' + esc(cur) + '" selected>' + esc(cur) + '（自定义模型）</option>');
    out.push('<option value="__custom__">✏️ 手动输入其它模型 ID...</option>');
    return out.join("");
  }

  function renderCenterBody(root) {
    var c = cfg();
    var bd = el(root, "aicBody");
    if (!bd) return;

    ["chan", "prov", "role", "guide"].forEach(function (t) {
      var btn = el(root, "aicTab_" + t);
      if (btn) btn.className = "aic-tab" + (_activeTab === t ? " on" : "");
    });

    if (_activeTab === "chan") {
      bd.innerHTML = ''
        + '<div class="aic-box hi">'
        + '  <div style="font-size:13px;font-weight:700;color:#0369a1;margin-bottom:6px">🎛️ 全站中转调度总开关</div>'
        + '  <div class="aic-grid">'
        + '    <div class="aic-row full">'
        + '      <label>路由策略（决定发请求时走哪条中转）</label>'
        + '      <select class="aic-inp" id="aic_globalMode">'
        + '        <option value="per_provider"' + (c.globalMode === "per_provider" ? " selected" : "") + '>🎯 按供应商分别走指定中转（如 Gemini/GPT→Supabase，智谱→Cloudflare）</option>'
        + '        <option value="supabase"' + (c.globalMode === "supabase" ? " selected" : "") + '>⚡ 一键全部统一走 Supabase 中转（含智谱）</option>'
        + '        <option value="cf"' + (c.globalMode === "cf" ? " selected" : "") + '>⚡ 一键全部统一走 Cloudflare 代理（含 Gemini/GPT/智谱）</option>'
        + '        <option value="local"' + (c.globalMode === "local" ? " selected" : "") + '>🏠 一键全部统一走本地代理</option>'
        + '      </select>'
        + '    </div>'
        + '  </div>'
        + '  <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;margin-top:8px;cursor:pointer">'
        + '    <input type="checkbox" id="aic_fallback"' + (c.allowFallback ? " checked" : "") + ' />'
        + '    <span>首选通道失败时自动回退备用通道（智谱绝不走浏览器直连，防止跨域错误）</span>'
        + '  </label>'
        + '</div>'

        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">'
        + '    <strong style="font-size:13px;color:#0f766e">1️⃣ Supabase 中转地址（推荐国内直连）</strong>'
        + '    <button type="button" class="aic-btn a" id="aic_probe_btn_supabase">🧪 测试 Supabase</button>'
        + '  </div>'
        + '  <div class="aic-grid">'
        + '    <div class="aic-row full"><label>Edge Function 地址（注意是 functions/v1/xxx，不是项目根地址）</label>'
        + '      <input class="aic-inp" id="aic_ch_supabase" placeholder="https://你的项目ID.supabase.co/functions/v1/ai-proxy" value="' + esc(c.channels.supabase) + '" />'
        + '    </div>'
        + '    <div class="aic-row full"><label>Supabase anon key（若 Edge Function 关闭了 JWT 验证可留空；未关闭则填这里）</label>'
        + '      <input class="aic-inp" type="text" autocomplete="off" data-lpignore="true" style="-webkit-text-security:disc" id="aic_ch_supabaseKey" placeholder="留空或填 eyJ..." value="' + esc(c.channels.supabaseKey) + '" />'
        + '    </div>'
        + '  </div>'
        + '  <div id="aic_probe_supabase" style="font-size:12px;margin-top:5px"></div>'
        + '</div>'

        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">'
        + '    <strong style="font-size:13px;color:#b45309">2️⃣ Cloudflare Worker 代理地址（解决智谱跨域）</strong>'
        + '    <button type="button" class="aic-btn a" id="aic_probe_btn_cf">🧪 测试 Cloudflare</button>'
        + '  </div>'
        + '  <div class="aic-row"><label>Worker 根域名或 ?url= 模板（只填根域名会自动补 ?url=）</label>'
        + '    <input class="aic-inp" id="aic_ch_cf" placeholder="https://glm-proxy.你的账号.workers.dev" value="' + esc(c.channels.cf) + '" />'
        + '  </div>'
        + '  <div id="aic_probe_cf" style="font-size:12px;margin-top:5px"></div>'
        + '</div>'

        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">'
        + '    <strong style="font-size:13px;color:#334155">3️⃣ 本地代理地址（可选，局域网 / 本机反代）</strong>'
        + '    <button type="button" class="aic-btn a" id="aic_probe_btn_local">🧪 测试本地代理</button>'
        + '  </div>'
        + '  <div class="aic-row">'
        + '    <input class="aic-inp" id="aic_ch_local" placeholder="http://127.0.0.1:8787" value="' + esc(c.channels.local) + '" />'
        + '  </div>'
        + '  <div id="aic_probe_local" style="font-size:12px;margin-top:5px"></div>'
        + '</div>'

        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">'
        + '    <strong style="font-size:13px;color:#7c3aed">4️⃣ 国内中转地址（单独中转，智谱直走这条）</strong>'
        + '    <button type="button" class="aic-btn a" id="aic_probe_btn_relay">🧪 测试国内中转</button>'
        + '  </div>'
        + '  <div class="aic-row"><label>国内云函数/服务器中转根地址（只填根地址会自动补 ?url=；出口须为国内IP，智谱才不拦）</label>'
        + '    <input class="aic-inp" id="aic_ch_relay" placeholder="https://你的国内中转地址" value="' + esc(c.channels.relay || "") + '" />'
        + '  </div>'
        + '  <div id="aic_probe_relay" style="font-size:12px;margin-top:5px"></div>'
        + '</div>';
    }

    if (_activeTab === "prov") {
      var cards = Object.keys(PROVIDERS).map(function (pid) {
        var p = PROVIDERS[pid], pv = c.providers[pid] || { key: "", route: p.defRoute, base: "" };
        var rOpts = [
          { id: "supabase", name: "走 Supabase 中转" },
          { id: "cf",       name: "走 Cloudflare 代理" },
          { id: "local",    name: "走 本地代理" },
          { id: "relay",    name: "走 国内中转（单独中转）" },
          { id: "direct",   name: p.direct ? "浏览器直连" : "浏览器直连（此平台会被跨域拦，不建议）" }
        ].map(function (o) {
          return '<option value="' + o.id + '"' + (pv.route === o.id ? " selected" : "") + '>' + esc(o.name) + '</option>';
        }).join("");
        return '<div class="aic-pcard">'
          + '  <div class="aic-phead">'
          + '    <div><strong>' + esc(p.name) + '</strong> <span class="aic-badge ' + (p.direct ? "ok" : "wn") + '">' + (p.direct ? "支持直连/中转" : "必须中转防跨域") + '</span>'
          + '      <div style="font-size:11.5px;color:#64748b">' + esc(p.note) + '</div></div>'
          + '    <button type="button" class="aic-btn a" data-ptest="' + pid + '">🔍 测此平台</button>'
          + '  </div>'
          + '  <div class="aic-grid">'
          + '    <div class="aic-row"><label>API Key <button type="button" class="aic-btn" style="padding:1px 6px;font-size:11px" data-eye="' + pid + '">👁️ 显示</button></label>'
          + '      <input class="aic-inp" type="text" autocomplete="off" data-lpignore="true" style="-webkit-text-security:disc" id="aic_pk_' + pid + '" autocomplete="new-password" placeholder="' + esc(p.keyHint) + '" value="' + esc(pv.key) + '" /></div>'
          + '    <div class="aic-row"><label>该平台默认走哪条中转</label>'
          + '      <select class="aic-inp" id="aic_pr_' + pid + '">' + rOpts + '</select></div>'
          + '    <div class="aic-row full"><label>自定义 Base URL（留空用官方地址：<code>' + esc(p.base || "需手填") + '</code>）</label>'
          + '      <input class="aic-inp" id="aic_pb_' + pid + '" placeholder="' + esc(p.base || "https://你的网关/v1") + '" value="' + esc(pv.base) + '" /></div>'
          + '  </div>'
          + '  <div id="aic_ptest_' + pid + '" style="font-size:12px"></div>'
          + '</div>';
      }).join("");
      bd.innerHTML = usagePanelHtml() + '<div class="aic-box hi" style="font-size:12px;color:#0369a1">这里分别为每个 AI 平台保存密钥和独立中转路线。' + (c.globalMode !== "per_provider" ? '（当前总开关设为「全站统一走 ' + esc(CHANNELS[c.globalMode].short) + '」，如需按平台分开请在【① 中转通道】切回第一项）' : '') + '</div>' + cards;
    }

    if (_activeTab === "role") {
      var rows = Object.keys(ROLES).map(function (rid) {
        var r = ROLES[rid], curMod = c.roles[rid] || r.def;
        return '<div class="aic-pcard">'
          + '  <div class="aic-phead">'
          + '    <div><strong>' + esc(r.name) + '</strong><div style="font-size:11.5px;color:#64748b">' + esc(r.tip) + '</div></div>'
          + '    <button type="button" class="aic-btn a" data-rtest="' + rid + '">⚡ 测此场景</button>'
          + '  </div>'
          + '  <div class="aic-grid">'
          + '    <div class="aic-row"><label>选择模型</label><select class="aic-inp" id="aic_rmsel_' + rid + '">' + modelOptionsHtml(curMod) + '</select></div>'
          + '    <div class="aic-row"><label>实际生效模型 ID（可直接手改）</label><input class="aic-inp" id="aic_rm_' + rid + '" value="' + esc(curMod) + '" /></div>'
          + '  </div>'
          + '  <div id="aic_rstat_' + rid + '" style="font-size:12px">实际路线：' + routeBadgeHtml(rid) + '</div>'
          + '  <div id="aic_rtest_' + rid + '" style="font-size:12px"></div>'
          + '</div>';
      }).join("");
      bd.innerHTML = '<div class="aic-box hi" style="font-size:12px;color:#0369a1">每个页面/场景独立绑定模型，使用时直接调用各自绑定的模型与中转，再也不用手动来回切换！</div>' + rows;
    }

    if (_activeTab === "guide") {
      bd.innerHTML = ''
        + '<div class="aic-box hi">'
        + '  <strong style="color:#0369a1">🤔 Supabase vs Cloudflare 怎么选？</strong>'
        + '  <ul style="font-size:12.5px;line-height:1.75;padding-left:18px;margin:6px 0 0">'
        + '    <li><strong>方案 A（分流，默认配置）</strong>：Gemini / ChatGPT 走你已有的 <strong>Supabase</strong>；智谱 GLM 走 <strong>Cloudflare</strong>。</li>'
        + '    <li><strong>方案 B（全部统一走 Supabase）</strong>：把下面 <code>supabase_ai_proxy.ts</code> 部署到 Supabase Edge Function（记得关掉 Verify JWT），它同时支持 <strong>Gemini + ChatGPT + 智谱（自带跨域放行头）</strong>，国内免梯直连很稳，一个中转管全部！</li>'
        + '    <li><strong>方案 C（全部统一走 Cloudflare）</strong>：把下面 <code>worker_zhipu.js</code> 部署到 Cloudflare Worker，同样支持全部模型与智谱跨域，流式速度极快。</li>'
        + '  </ul>'
        + '</div>'
        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">'
        + '    <strong>1) Supabase Edge Function 通用代理 (supabase_ai_proxy.ts)</strong>'
        + '    <button type="button" class="aic-btn p" id="aic_cp_sb">📋 复制代码</button>'
        + '  </div>'
        + '  <div style="font-size:12px;color:#475569;margin:5px 0;line-height:1.65">Supabase 控制台 → Edge Functions → Deploy new function (如命名为 <code>ai-proxy</code>) → 粘贴代码并关闭 <strong>Enforce JWT Verification</strong> → 把地址 <code>https://项目ID.supabase.co/functions/v1/ai-proxy</code> 填进「① 中转通道」。</div>'
        + '  <pre id="aic_code_sb" style="max-height:150px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:8px;border-radius:6px;font-size:11px;white-space:pre-wrap">点击上方按钮复制或查看项目根目录 supabase_ai_proxy.ts</pre>'
        + '</div>'
        + '<div class="aic-box">'
        + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">'
        + '    <strong>2) Cloudflare Worker 通用代理 (worker_zhipu.js)</strong>'
        + '    <button type="button" class="aic-btn p" id="aic_cp_cf">📋 复制代码</button>'
        + '  </div>'
        + '  <div style="font-size:12px;color:#475569;margin:5px 0;line-height:1.65">Cloudflare → Workers &amp; Pages → Create Worker → Edit code 粘贴 → Deploy → 把 <code>https://xxx.workers.dev</code> 填进「① 中转通道」。</div>'
        + '  <pre id="aic_code_cf" style="max-height:150px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:8px;border-radius:6px;font-size:11px;white-space:pre-wrap">点击上方按钮复制或查看项目根目录 worker_zhipu.js</pre>'
        + '</div>';
      loadFileTextInto("./supabase_ai_proxy.ts", el(root, "aic_code_sb"));
      loadFileTextInto("./worker_zhipu.js", el(root, "aic_code_cf"));
    }

    bindCenterEvents(root);
  }

  var _fileTxtCache = {};
  function loadFileTextInto(url, preEl) {
    if (!preEl) return;
    if (_fileTxtCache[url]) { preEl.textContent = _fileTxtCache[url]; return; }
    fetch(url + "?t=" + Date.now()).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
      if (t) { _fileTxtCache[url] = t; preEl.textContent = t; }
    }).catch(function () {});
  }

  function copyFromPre(preEl, okMsg) {
    var txt = (preEl && preEl.textContent) || "";
    if (!txt || txt.length < 40) return alert("未能自动读取本地脚本，请在项目根目录手动打开对应文件复制");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toastSafe(okMsg); }).catch(function () { fallbackCopy(txt, okMsg); });
    } else fallbackCopy(txt, okMsg);
  }
  function fallbackCopy(txt, okMsg) {
    var ta = document.createElement("textarea"); ta.value = txt; ta.style.cssText = "position:fixed;left:-9999px";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toastSafe(okMsg); } catch (e) { alert("复制失败，请手动选中代码复制"); }
    ta.remove();
  }
  function toastSafe(msg) {
    if (typeof g.toast === "function") { try { g.toast(msg); return; } catch (e) {} }
    alert(msg);
  }

  function bindCenterEvents(root) {
    var c = cfg();
    if (_activeTab === "chan") {
      var gm = el(root, "aic_globalMode");
      if (gm) gm.onchange = function () { c.globalMode = gm.value; save({ silent: false }); };
      var fb = el(root, "aic_fallback");
      if (fb) fb.onchange = function () { c.allowFallback = !!fb.checked; save({ silent: false }); };
      ["supabase", "supabaseKey", "cf", "local", "relay"].forEach(function (k) {
        var inp = el(root, "aic_ch_" + k);
        if (inp) inp.oninput = function () { c.channels[k] = trim(inp.value); save({ silent: true }); };
      });
      ["supabase", "cf", "local", "relay"].forEach(function (id) {
        var pb = el(root, "aic_probe_btn_" + id);
        if (pb) pb.onclick = function () { save({ silent: true }); probeChannelUrl(id, root); };
      });
    }
    if (_activeTab === "prov") {
      Object.keys(PROVIDERS).forEach(function (pid) {
        var ki = el(root, "aic_pk_" + pid), ri = el(root, "aic_pr_" + pid), bi = el(root, "aic_pb_" + pid);
        if (ki) ki.oninput = function () { c.providers[pid].key = trim(ki.value); save({ silent: true }); };
        if (ri) ri.onchange = function () { c.providers[pid].route = ri.value; save({ silent: false }); };
        if (bi) bi.oninput = function () { c.providers[pid].base = trim(bi.value); save({ silent: true }); };
      });
      root.querySelectorAll("[data-eye]").forEach(function (b) {
        b.onclick = function () {
          var inp = el(root, "aic_pk_" + b.getAttribute("data-eye"));
          if (!inp) return;
          var show = inp.style.webkitTextSecurity !== "none";
          inp.style.webkitTextSecurity = show ? "none" : "disc";
          b.textContent = show ? "🙈 隐藏" : "👁️ 显示";
        };
      });
      root.querySelectorAll("[data-ptest]").forEach(function (b) {
        b.onclick = function () { save({ silent: true }); testProvider(b.getAttribute("data-ptest"), root); };
      });
    }
    if (_activeTab === "role") {
      Object.keys(ROLES).forEach(function (rid) {
        var sel = el(root, "aic_rmsel_" + rid), inp = el(root, "aic_rm_" + rid), st = el(root, "aic_rstat_" + rid);
        function upd() { if (st) st.innerHTML = "实际路线：" + routeBadgeHtml(rid); }
        if (sel) sel.onchange = function () {
          if (sel.value === "__custom__") { if (inp) inp.focus(); return; }
          c.roles[rid] = sel.value;
          if (inp) inp.value = sel.value;
          save({ silent: false }); upd();
        };
        if (inp) inp.oninput = function () {
          var v = trim(inp.value);
          if (v) { c.roles[rid] = v; save({ silent: true }); upd(); }
        };
      });
      root.querySelectorAll("[data-rtest]").forEach(function (b) {
        b.onclick = function () {
          var rid = b.getAttribute("data-rtest"), box = el(root, "aic_rtest_" + rid);
          save({ silent: true });
          var t0 = Date.now(), _res = null; try { _res = resolve(rid); } catch (e) {} var info = { model: _res ? _res.model : rid, via: _res ? ((CHANNELS[(chainOf(_res)[0] || {}).id] || {}).short || (chainOf(_res)[0] || {}).id || "") : "" };
          var tick = function () { if (box) box.innerHTML = '<span style="color:#0369a1">⏳ 测试中… ' + esc(info.model) + ' · ' + esc(info.via) + ' · 已等 ' + Math.round((Date.now() - t0) / 1000) + ' 秒</span>'; };
          tick();
          var timer = setInterval(tick, 1000);
          test(rid).then(function (r) {
            clearInterval(timer);
            if (!box) return;
            if (r.ok) box.innerHTML = '<span style="color:#15803d">✅ 通！' + r.ms + ' ms ｜ 路线：' + esc(r.via) + '</span>';
            else box.innerHTML = '<span style="color:#b91c1c">❌ ' + esc(r.msg) + (r.hint ? '<br><span style="color:#64748b">💡 ' + esc(r.hint) + '</span>' : '') + '</span>';
          });
        };
      });
    }
    if (_activeTab === "guide") {
      var cb1 = el(root, "aic_cp_sb"), cb2 = el(root, "aic_cp_cf");
      if (cb1) cb1.onclick = function () { copyFromPre(el(root, "aic_code_sb"), "✅ 已复制 supabase_ai_proxy.ts"); };
      if (cb2) cb2.onclick = function () { copyFromPre(el(root, "aic_code_cf"), "✅ 已复制 worker_zhipu.js"); };
    }
  }

  function openCenter(tab) {
    injectCenterCss();
    if (tab) _activeTab = tab;
    var m = document.getElementById("aiCenterM");
    if (!m) {
      m = document.createElement("div");
      m.id = "aiCenterM";
      m.className = "hidden";
      m.innerHTML = ''
        + '<div class="aic-md">'
        + '  <div class="aic-hd">'
        + '    <h3>🔑 AI 配置中心（通道独立 · 按供应商分流 · 按页面选模型）</h3>'
        + '    <button type="button" class="aic-cls" id="aicCloseBtn">✕</button>'
        + '  </div>'
        + '  <div class="aic-tabs">'
        + '    <button type="button" class="aic-tab" id="aicTab_chan" data-tab="chan">① 中转通道</button>'
        + '    <button type="button" class="aic-tab" id="aicTab_prov" data-tab="prov">② 供应商与密钥</button>'
        + '    <button type="button" class="aic-tab" id="aicTab_role" data-tab="role">③ 页面模型分配</button>'
        + '    <button type="button" class="aic-tab" id="aicTab_guide" data-tab="guide">📖 代理部署指引</button>'
        + '  </div>'
        + '  <div class="aic-bd" id="aicBody"></div>'
        + '  <div class="aic-ft">'
        + '    <span style="font-size:11.5px;color:#64748b">配置全站共用，已支持 AES 云同步</span>'
        + '    <div style="display:flex;gap:7px">'
        + '      <button type="button" class="aic-btn" id="aicCancelBtn">关闭</button>'
        + '      <button type="button" class="aic-btn p" id="aicSaveBtn">💾 保存并同步云端</button>'
        + '    </div>'
        + '  </div>'
        + '</div>';
      document.body.appendChild(m);
      m.addEventListener("click", function (e) { if (e.target === m) closeCenter(); });
      el(m, "aicCloseBtn").onclick = closeCenter;
      el(m, "aicCancelBtn").onclick = closeCenter;
      el(m, "aicSaveBtn").onclick = function () {
        save({ silent: false });
        try { if (typeof g.autoP === "function") g.autoP(); } catch (e) {}
        closeCenter();
        toastSafe("✅ AI 配置已保存（全站即时生效）");
      };
      m.querySelectorAll("[data-tab]").forEach(function (b) {
        b.onclick = function () {
          save({ silent: true });
          _activeTab = b.getAttribute("data-tab");
          renderCenterBody(m);
        };
      });
    }
    m.classList.remove("hidden");
    renderCenterBody(m);
  }

  function closeCenter() {
    var m = document.getElementById("aiCenterM");
    if (m) m.classList.add("hidden");
  }

  /* ============================ 兼容旧 panelHtml / bindPanel ============================ */
  function panelHtml() {
    return '<div class="cbx" style="border-color:#0284c7;background:#f0f9ff">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">'
      + '<strong>🔑 AI 配置已升级为独立三层配置中心</strong>'
      + '<button type="button" class="btn a" onclick="AIRouter.openCenter(\'chan\')">⚙️ 打开配置中心</button>'
      + '</div>'
      + '<div id="air_stat" style="font-size:12px;line-height:1.8">' + statusHtml() + '</div>'
      + '</div>';
  }
  function statusHtml() {
    var rows = Object.keys(ROLES).map(function (rid) {
      return esc(ROLES[rid].name) + "：" + routeBadgeHtml(rid);
    });
    return rows.join("<br>");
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
  function bindPanel(root) { refreshPanel(root); }

  /* ============================ 存取快捷方法 ============================ */
  function setChannel(id, url) {
    if (id === "supabase" || id === "supabaseKey" || id === "cf" || id === "local") {
      cfg().channels[id] = trim(url); save({ silent: true });
    }
    return cfg();
  }
  function channelUrl(id) { return trim(cfg().channels[id]); }

  function setKey(pid, k) {
    if (PROVIDERS[pid]) { cfg().providers[pid].key = trim(k); save({ silent: true }); }
    return cfg();
  }
  function keyOf(pid) {
    var p = cfg().providers[pid];
    return p ? trim(p.key) : "";
  }

  function setRoleModel(rid, mid) {
    var r = normRole(rid);
    cfg().roles[r] = trim(mid) || ROLES[r].def;
    save({ silent: true });
    return cfg();
  }
  function roleModel(rid) { return resolve(rid).model; }

  function methodUseOwn() { return !!cfg().method.useOwn; }
  function setMethodUseOwn(b) { cfg().method.useOwn = !!b; save({ silent: true }); return cfg().method.useOwn; }
  function on(fn) { if (typeof fn === "function") _listeners.push(fn); }

  var API = {
    version: VER,
    CHANNELS: CHANNELS, PROVIDERS: PROVIDERS, MODELS: MODELS, ROLES: ROLES,
    config: cfg, save: save, migrate: migrate,
    exportSyncData: exportSyncData, importSyncData: importSyncData,
    setChannel: setChannel, channelUrl: channelUrl,
    setKey: setKey, keyOf: keyOf,
    setRoleModel: setRoleModel, roleModel: roleModel,
    methodUseOwn: methodUseOwn, setMethodUseOwn: setMethodUseOwn,
    resolve: resolve, modelOf: modelOf, statusText: statusText, statusHtml: statusHtml,
    routeBadgeHtml: routeBadgeHtml, chainOf: chainOf, proxyUrl: applyProxy,
    legacyUiCfg: legacyUiCfg, applyLegacyCfg: applyLegacyCfg,
    keyIdForLegacy: guessProvByLegacy, guessProv: guessProv,
    panelHtml: panelHtml, bindPanel: bindPanel, refreshPanel: refreshPanel,
    modelOptionsHtml: modelOptionsHtml,
    openCenter: openCenter, closeCenter: closeCenter,
    call: call, callRaw: callRaw, test: test, probeChannelUrl: probeChannelUrl,
    snapshot: function () { return cfg().snapshots; },
    on: on
  };

  g.AIRouter = API;
  try { migrate(); } catch (e) { }
})(typeof window !== "undefined" ? window : self);