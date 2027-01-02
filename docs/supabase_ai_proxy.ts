// pulp-sop AI 中转代理（Supabase Edge Function 版）
// 部署时关闭 Enforce JWT Verification；台账请求格式：https://项目ID.supabase.co/functions/v1/ai-proxy/?url=<目标接口地址>
const ALLOW = [
  "generativelanguage.googleapis.com",
  "api.openai.com",
  "open.bigmodel.cn",
  "dashscope.aliyuncs.com",
  "api.siliconflow.cn",
  "api.moonshot.cn",
  "api.qnaigc.com",
  "api.deepseek.com",
  "mp.weixin.qq.com",
];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization,x-api-key,apikey",
};
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const u = new URL(req.url);
  const target = u.searchParams.get("url");
  if (!target) return new Response(JSON.stringify({ error: "missing url param" }), { status: 400, headers: { ...CORS, "Content-Type": "application/json" } });
  let host = "";
  try { host = new URL(target).hostname; } catch { return new Response("bad url", { status: 400, headers: CORS }); }
  if (!ALLOW.includes(host)) return new Response(JSON.stringify({ error: "host not allowed: " + host }), { status: 403, headers: { ...CORS, "Content-Type": "application/json" } });
  const headers = new Headers();
  for (const k of ["content-type", "authorization", "x-api-key", "apikey"]) {
    const v = req.headers.get(k);
    if (v) headers.set(k, v);
  }
  const resp = await fetch(target, {
    method: req.method,
    headers,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer(),
  });
  const out = new Headers(resp.headers);
  for (const [k, v] of Object.entries(CORS)) out.set(k, v);
  return new Response(resp.body, { status: resp.status, headers: out });
});
