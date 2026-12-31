/* ============================================================================
   worker_zhipu.js —— V16.24 通用 AI 代理（Cloudflare Worker 反向代理，纯 JS，无需依赖）
   ----------------------------------------------------------------------------
   作用：把浏览器里「被跨域(CORS)拦住」的 AI 官方接口，改成经本 Worker 转发。
        一个地址就覆盖全部供应商，应用里只要填这一个「通用 AI 代理前缀」：
        智谱 GLM / Meta Muse / Google Gemini / OpenAI / DeepSeek(qnaigc) /
        阿里百炼 / Kimi / 硅基流动 —— 都走它。

   部署（5 步，约 2 分钟）：
     1) 浏览器打开 https://dash.cloudflare.com 注册/登录（免费套餐够用）；
     2) 左侧 Workers & Pages → Create → Worker → Deploy；
     3) 点 Edit code，把本文件内容全选粘贴覆盖默认代码 → Deploy；
     4) 复制分配的地址，形如 https://glm-proxy.你的账号.workers.dev ；
     5) 自检：浏览器直接打开这个地址，应看到 {"ok":true,"worker":"universal",...}。

   入口形态（应用会自动挑，不用手改）：
     A. /?url=<encodeURIComponent 后的上游完整地址>   ← 推荐，所有供应商统一走这个
        （应用里把通用代理写成 https://你的域名/?url={url} 即可全部走 A 形态）
     B. /gemini/v1beta/models/xxx:generateContent     ← 只填根域名时 Gemini 走这条
     C. /openai/v1/chat/completions                   ← 只填根域名时 ChatGPT 走这条
     D. /api/paas/v4/chat/completions                 ← 智谱（open.bigmodel.cn）
     E. /muse/v1/chat/completions                     ← Meta Muse（api.meta.ai）
     F. /qnaigc/v1/chat/completions                   ← DeepSeek 走 qnaigc 聚合网关
     G. 其它 /v1/chat/completions 之类的裸路径会按 ?url= 缺失报错，需带 ?url=

   安全：只允许转发到下面的白名单域名，避免被当成开放代理滥用。
   ============================================================================ */

/* 允许转发的上游域名（含子域） */
const ALLOW = [
  "bigmodel.cn",                       /* 智谱 GLM：open.bigmodel.cn */
  "meta.ai",                           /* Meta Muse：api.meta.ai */
  "generativelanguage.googleapis.com", /* Google Gemini */
  "api.openai.com",                    /* ChatGPT / OpenAI */
  "api.qnaigc.com",                    /* DeepSeek 聚合网关（OpenAI 兼容） */
  "api.deepseek.com",                  /* DeepSeek 官方（留作兼容旧配置） */
  "dashscope.aliyuncs.com",            /* 阿里百炼 / 通义千问 */
  "api.moonshot.cn",                   /* Kimi */
  "api.siliconflow.cn"                 /* 硅基流动 */
];

/* 路径前缀 → 上游根地址（顺序有意义：长前缀在前） */
const PREFIX = [
  ["/api/paas/v4", "https://open.bigmodel.cn/api/paas/v4"],
  ["/gemini", "https://generativelanguage.googleapis.com"],
  ["/openai", "https://api.openai.com"],
  ["/muse", "https://api.meta.ai"],
  ["/qnaigc", "https://api.qnaigc.com"],
  ["/deepseek", "https://api.deepseek.com"],
  ["/dashscope", "https://dashscope.aliyuncs.com"],
  ["/moonshot", "https://api.moonshot.cn"],
  ["/siliconflow", "https://api.siliconflow.cn"]
];

/* CORS 全放开：允许任意来源，带 Authorization 头，支持预检缓存 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization,content-type,accept,x-requested-with",
  "Access-Control-Allow-Methods": "POST,GET,OPTIONS",
  "Access-Control-Max-Age": "86400"
};

/* 统一构造 JSON 响应（自检、报错都用它） */
function jsonResp(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS)
  });
}

/* 域名白名单校验：等于白名单项，或它的子域 */
function hostAllowed(h) {
  h = String(h || "").toLowerCase();
  for (let i = 0; i < ALLOW.length; i++) {
    const a = ALLOW[i];
    if (h === a || h.slice(-(a.length + 1)) === "." + a) return true;
  }
  return false;
}

/* 把请求路径映射成上游完整地址；无法映射返回空串 */
function mapTarget(u) {
  /* A. ?url= 形态：最通用，直接用它 */
  const q = u.searchParams.get("url");
  if (q) return q;

  /* B~F. 路径前缀形态 */
  const p = u.pathname || "/";
  for (let i = 0; i < PREFIX.length; i++) {
    const pre = PREFIX[i][0], base = PREFIX[i][1];
    if (p === pre || p.indexOf(pre + "/") === 0) {
      const rest = p.slice(pre.length) || "/";
      return base + rest + (u.search || "");
    }
  }
  return "";
}

export default {
  /* 老式（Service Worker 风格）入口，兼容 Workers 的 fetch 语法 */
  async fetch(request) {
    const u = new URL(request.url);

    /* 1) 预检直接放行 */
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    /* 2) 根路径/自检：返回可读的 JSON，方便浏览器直接打开确认识别到的是「新版本通用代理」 */
    if (u.pathname === "/" && !u.searchParams.get("url")) {
      return jsonResp({ ok: true, worker: "universal", version: "16.27", allow: ALLOW });
    }

    /* 3) 解析上游目标 */
    let target = "";
    try { target = mapTarget(u); } catch (e) { target = ""; }
    if (!target) {
      return jsonResp({
        ok: false, error: "missing_target",
        hint: "请用 /?url=<上游完整地址>，或 /gemini/... /openai/... /api/paas/v4/... 这类前缀路径"
      }, 400);
    }

    /* 4) 只允许 http(s) + 白名单域名 */
    let t;
    try { t = new URL(target); } catch (e) {
      return jsonResp({ ok: false, error: "bad_target", target: String(target).slice(0, 200) }, 400);
    }
    if (t.protocol !== "https:" && t.protocol !== "http:") {
      return jsonResp({ ok: false, error: "bad_scheme" }, 400);
    }
    if (!hostAllowed(t.hostname)) {
      return jsonResp({ ok: false, error: "host_not_allowed", host: t.hostname, allow: ALLOW }, 403);
    }

    /* 5) 组装转发头：保留鉴权与内容类型，其余交给上游默认 */
    const hd = new Headers();
    const auth = request.headers.get("authorization");
    if (auth) hd.set("Authorization", auth);
    hd.set("Content-Type", request.headers.get("content-type") || "application/json");
    hd.set("Accept", request.headers.get("accept") || "application/json");
    const xk = request.headers.get("x-api-key");           /* 部分网关用 x-api-key */
    if (xk) hd.set("x-api-key", xk);

    /* 6) 取 body（GET/HEAD 不带） */
    let body;
    if (request.method !== "GET" && request.method !== "HEAD") {
      body = await request.arrayBuffer();
    }

    /* 7) 转发：流式响应原样透传（Gemini/智谱的 stream:true 也能逐段回来） */
    let up;
    try {
      up = await fetch(t.toString(), { method: request.method, headers: hd, body: body, redirect: "follow" });
    } catch (e) {
      return jsonResp({ ok: false, error: "upstream_unreachable", host: t.hostname, detail: String((e && e.message) || e).slice(0, 200) }, 502);
    }

    const out = new Headers();
    const ct = up.headers.get("content-type");
    if (ct) out.set("Content-Type", ct);
    const cc = up.headers.get("cache-control");
    if (cc) out.set("Cache-Control", cc);
    Object.keys(CORS).forEach(function (k) { out.set(k, CORS[k]); });

    return new Response(up.body, { status: up.status, statusText: up.statusText, headers: out });
  }
};
