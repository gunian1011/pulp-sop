// --- START OF FILE worker_zhipu.js ---
/* worker_zhipu.js — Cloudflare Worker 通用 AI 跨域代理（V16.37）
   ── 部署：Cloudflare Dashboard → Workers & Pages → Create Worker → Edit code 全文粘贴 → Deploy
   ── 作用：彻底解决智谱 (open.bigmodel.cn) 等接口无 CORS 放行头导致浏览器直连报错的问题，
            同时支持 Gemini / OpenAI(ChatGPT) / Meta Muse / DeepSeek(qnaigc) / 百炼 / Kimi / 硅基流动，
            全量支持 SSE 流式输出（不缓冲）。
*/

const ALLOWED_HOSTS = [
  "open.bigmodel.cn",
  "generativelanguage.googleapis.com",
  "api.openai.com",
  "api.meta.ai",
  "api.qnaigc.com",
  "api.deepseek.com",
  "dashscope.aliyuncs.com",
  "api.moonshot.cn",
  "api.siliconflow.cn"
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Expose-Headers": "*",
  "Access-Control-Max-Age": "86400"
};

function withCors(headers) {
  const h = new Headers(headers || {});
  for (const [k, v] of Object.entries(CORS_HEADERS)) h.set(k, v);
  return h;
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: withCors({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" })
  });
}

function resolveTarget(reqUrl) {
  const u = new URL(reqUrl);
  const qTarget = u.searchParams.get("url");
  if (qTarget) return qTarget;

  const p = u.pathname || "/";
  if (p.startsWith("/gemini/")) return "https://generativelanguage.googleapis.com/" + p.slice(8) + u.search;
  if (p.startsWith("/openai/")) return "https://api.openai.com/" + p.slice(8) + u.search;
  if (p.startsWith("/zhipu/")) return "https://open.bigmodel.cn/" + p.slice(7) + u.search;
  if (p.startsWith("/api/paas/")) return "https://open.bigmodel.cn" + p + u.search;
  if (p.startsWith("/deepseek/")) return "https://api.qnaigc.com/" + p.slice(10) + u.search;
  return "";
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: withCors() });
    }

    const reqUrl = new URL(request.url);
    const targetRaw = resolveTarget(request.url);

    // 通道自检：GET / 或 GET /?probe=1
    if (!targetRaw) {
      if (request.method === "GET" && (reqUrl.pathname === "/" || reqUrl.searchParams.has("probe"))) {
        return jsonResp({
          ok: true,
          worker: "universal-cf-proxy",
          version: "16.37",
          cors: true,
          allow: ALLOWED_HOSTS
        });
      }
      return jsonResp({ error: { message: "缺少目标参数 ?url=..." } }, 400);
    }

    let target;
    try {
      target = new URL(targetRaw);
    } catch {
      return jsonResp({ error: { message: "目标 URL 格式无效" } }, 400);
    }

    if (!ALLOWED_HOSTS.includes(target.hostname.toLowerCase())) {
      return jsonResp({ error: { message: "目标域名不在允许白名单内：" + target.hostname } }, 403);
    }

    // 清洗浏览器来源头，防止上游（尤其智谱/OpenAI）校验 Host/Origin 报错
    const fwdHeaders = new Headers();
    const skip = new Set([
      "host", "origin", "referer", "connection", "content-length",
      "x-forwarded-host", "x-forwarded-proto", "x-real-ip"
    ]);
    for (const [k, v] of request.headers.entries()) {
      const kl = k.toLowerCase();
      if (skip.has(kl) || kl.startsWith("cf-") || kl.startsWith("sec-")) continue;
      fwdHeaders.set(k, v);
    }
    if (!fwdHeaders.has("accept")) fwdHeaders.set("accept", "application/json, text/event-stream");

    const init = {
      method: request.method,
      headers: fwdHeaders,
      redirect: "follow"
    };
    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
    }

    try {
      const upstream = await fetch(target.toString(), init);
      const respHeaders = withCors(upstream.headers);
      respHeaders.delete("content-security-policy");
      respHeaders.delete("x-frame-options");
      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: respHeaders
      });
    } catch (err) {
      return jsonResp({ error: { message: "代理转发上游失败：" + (err?.message || String(err)) } }, 502);
    }
  }
};