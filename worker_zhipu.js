/* worker_zhipu.js —— 智谱 GLM（open.bigmodel.cn）反向代理，Cloudflare Worker 版，可直接部署
   ────────────────────────────────────────────────────────────────────────────────
   为什么要它：智谱官方接口 https://open.bigmodel.cn/api/paas/v4 的响应里不带任何
   Access-Control-Allow-* 头，OPTIONS 预检返回 200 也不带放行头，所以浏览器里直连
   一定被跨域拦截（用无效 Key 能拿到 401，说明服务端可达，纯粹是浏览器不让用）。
   结论：智谱必须经代理中转，这个 Worker 就是那个代理。

   部署步骤（免费账号即可，约 3 分钟）：
     1. 浏览器打开 https://dash.cloudflare.com 注册 / 登录；
     2. 左侧 Workers & Pages → Create → Worker → 起个名字（如 glm-proxy）→ Deploy；
     3. 点 Edit code，把本文件全文粘贴进去（清空模板代码再粘）；
     4. 右上角 Deploy 部署，复制得到的地址，形如 https://glm-proxy.你的账号.workers.dev；
     5. 把这个地址填进应用【AI 设置 → 智谱专用代理前缀】（写 https://xxx.workers.dev
        或 https://xxx.workers.dev/?url={url} 都可以），保存 → 测试连接。
   自检：浏览器直接打开 Worker 地址应看到 {"ok":true,"worker":"zhipu"}；
        返回 404 或脚本报错说明代码没粘全，回第 3 步重来。

   支持的两种请求形态（应用侧都兼容）：
     A. https://<你的worker域名>/?url=<encodeURIComponent 后的智谱完整地址>
     B. https://<你的worker域名>/api/paas/v4/chat/completions   ← 路径原样转发到智谱
   其它：保留 Authorization 与 Content-Type 请求头；返回 CORS 放行头；
        OPTIONS 预检直接 204；stream:true 的流式响应（SSE）原样透传，不缓冲。
   ──────────────────────────────────────────────────────────────────────────────── */

/* 上游固定为智谱开放平台，任何请求最终都只会打到这个域名 */
const UPSTREAM = "https://open.bigmodel.cn";

/* 统一放行头：Access-Control-Allow-Headers 用小写，与浏览器预检请求的 header 名逐字对应 */
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization,content-type",
  "Access-Control-Allow-Methods": "POST,GET,OPTIONS",
  "Access-Control-Max-Age": "86400"
};

/* 小工具：返回一段 JSON（用于自检、参数错误、上游不可达） */
function jsonResp(obj, status) {
  const body = JSON.stringify(obj);
  const headers = Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS_HEADERS);
  return new Response(body, { status: status || 200, headers: headers });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    /* 1) 预检：直接 204，不带上游请求，也不带正文 */
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    /* 2) 解析目标地址：优先 ?url= 参数，其次按 /api/paas/v4/* 路径拼到上游 */
    let target = url.searchParams.get("url") || "";
    let targetUrl;
    if (target) {
      try {
        targetUrl = new URL(target);
      } catch (e) {
        return jsonResp({ ok: false, error: "url 参数不是合法地址", got: target }, 400);
      }
    } else if (url.pathname && url.pathname !== "/") {
      /* 路径式：/api/paas/v4/chat/completions → https://open.bigmodel.cn/api/paas/v4/chat/completions */
      targetUrl = new URL(UPSTREAM + url.pathname + url.search);
    } else {
      /* 根路径且没有 url 参数：当作自检页面，方便浏览器验证 Worker 是否部署成功 */
      return jsonResp({
        ok: true,
        worker: "zhipu",
        upstream: UPSTREAM,
        usage: "POST https://<你的worker域名>/?url=<编码后的智谱地址>，或 POST https://<你的worker域名>/api/paas/v4/chat/completions"
      });
    }

    /* 3) 只允许转发到智谱域名，避免被人当成开放代理 */
    if (!/(^|\.)bigmodel\.cn$/i.test(targetUrl.hostname)) {
      return jsonResp({ ok: false, error: "只允许转发到 open.bigmodel.cn", host: targetUrl.hostname }, 403);
    }

    /* 4) 组装转发请求：保留 Authorization（Key）与 Content-Type，其余头不传，避免污染上游 */
    const headers = new Headers();
    const auth = request.headers.get("authorization");
    if (auth) headers.set("Authorization", auth);
    headers.set("Content-Type", request.headers.get("content-type") || "application/json");
    /* 浏览器要 stream:true 时会带 text/event-stream，透传过去上游才按 SSE 回包 */
    headers.set("Accept", request.headers.get("accept") || "application/json");

    const init = { method: request.method, headers: headers, redirect: "follow" };
    if (request.method !== "GET" && request.method !== "HEAD") {
      /* 用 arrayBuffer 取原始正文，JSON 与 multipart 都能原样转发 */
      init.body = await request.arrayBuffer();
    }

    /* 5) 转发并透传：resp.body 是 ReadableStream，直接交给浏览器即为流式透传，不做缓冲 */
    let resp;
    try {
      resp = await fetch(targetUrl.toString(), init);
    } catch (e) {
      return jsonResp({ ok: false, error: "上游连接失败：" + (e && e.message ? e.message : e) }, 502);
    }

    /* 6) 响应头：保留上游的 Content-Type 等，同时补上 CORS 放行头 */
    const outHeaders = new Headers();
    /* 只搬 content-type / cache-control：content-length 与 content-encoding 交给运行时按实际流重算，
       否则压缩响应被解码后会因长度/编码不一致而报错 */
    const keep = ["content-type", "cache-control"];
    keep.forEach(function (k) {
      const v = resp.headers.get(k);
      if (v) outHeaders.set(k, v);
    });
    Object.keys(CORS_HEADERS).forEach(function (k) { outHeaders.set(k, CORS_HEADERS[k]); });

    return new Response(resp.body, {
      status: resp.status,
      statusText: resp.statusText,
      headers: outHeaders
    });
  }
};
