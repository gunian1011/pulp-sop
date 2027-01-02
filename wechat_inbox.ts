// wechat-inbox Edge Function：微信测试号收件箱
// GET 校验 signature 返回 echostr；POST 解析 XML 提取链接存入队列并被动回复
const TOKEN = "pulp2027wx";
const SUPA_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPA_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";

async function sha1(s: string) {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function xml(tag: string, body: string) {
  const m = body.match(new RegExp("<" + tag + ">(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</" + tag + ">"));
  return m ? m[1].trim() : "";
}
function reply(to: string, from: string, text: string) {
  const ts = Math.floor(Date.now() / 1000);
  return `<xml><ToUserName><![CDATA[${to}]]></ToUserName><FromUserName><![CDATA[${from}]]></FromUserName><CreateTime>${ts}</CreateTime><MsgType><![CDATA[text]]></MsgType><Content><![CDATA[${text}]]></Content></xml>`;
}
async function queue(url: string, openid: string) {
  if (!SUPA_URL || !SUPA_KEY) return;
  // 去重：同链接 pending 不重复
  const q = await fetch(`${SUPA_URL}/rest/v1/wechat_inbox?url=eq.${encodeURIComponent(url)}&status=eq.pending&select=id`, {
    headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` },
  });
  const rows = await q.json().catch(() => []);
  if (Array.isArray(rows) && rows.length) return;
  await fetch(`${SUPA_URL}/rest/v1/wechat_inbox`, {
    method: "POST",
    headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ url, openid, status: "pending" }),
  });
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const sig = u.searchParams.get("signature") || "";
  const ts = u.searchParams.get("timestamp") || "";
  const nonce = u.searchParams.get("nonce") || "";
  const sorted = [TOKEN, ts, nonce].sort().join("");
  const ok = (await sha1(sorted)) === sig;
  if (req.method === "GET") {
    if (ok) return new Response(u.searchParams.get("echostr") || "", { headers: { "Content-Type": "text/plain" } });
    return new Response("invalid signature", { status: 403 });
  }
  if (req.method === "POST") {
    const body = await req.text();
    const from = xml("FromUserName", body);
    const to = xml("ToUserName", body);
    const type = xml("MsgType", body);
    let content = xml("Content", body);
    if (type === "link") content = xml("Url", body) || content;
    const m = content.match(/https?:\/\/[^\s<>"']+/);
    if (!m) {
      return new Response(reply(from, to, "把文章链接转发/发送给我，我会存入台账，打开台账自动分析归档到造纸学习。"), {
        headers: { "Content-Type": "application/xml" },
      });
    }
    try { await queue(m[0], from); } catch (_) {}
    return new Response(reply(from, to, "已收到，打开台账自动归档到造纸学习。"), {
      headers: { "Content-Type": "application/xml" },
    });
  }
  return new Response("method not allowed", { status: 405 });
});
