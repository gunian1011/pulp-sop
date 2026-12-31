/* sop_boot.js - 全站共用引导层（台账 index.html 与精读 reader.html 都加载）
   承担 4 件事：
   1) 页脚版本号（版本号来自 version.js 的唯一常量 APP_VERSION；V16.24 起不再有强制刷新按钮）
   2) 随机金句卡片（纯本地抽取：内嵌知识库抽句 → 记忆本摘录 → 代码内置精选集，不调模型不耗 Token）
   3) 统一云同步内核 SOP_SYNC：同步前先做内容指纹比对（一致跳过 / 仅本地改上传 / 仅云端改拉取 / 两边都改按条目 updatedAt 合并）
   4) Service Worker 离线缓存注册 + 浏览器保存密码提示的自动填充压制
*/
(function () {
  "use strict";

  var VERSION = (typeof window !== "undefined" && window.APP_VERSION) ? window.APP_VERSION : "0";
  var KEY_FP_LOCAL = "sop_fp_local";
  var KEY_FP_BASE = "sop_fp_base";
  /* 局部 patch（精读页只带记忆本/打卡/AI配置/阅读进度这几类字段）自己的基线，
     用来判断「本机这部分有没有未上传改动」；不与整包 fingerprint 混用，避免永远被判成有改动 */
  var KEY_FP_PBASE = "sop_fp_pbase";
  /* 轻量探测专用的本地基线：只存「云端版本标识」，不含任何业务数据
     sop_cl_ver = { supabase:{ver,ts}, gist:{ver,ts}, rest:{ver,ts} } */
  var KEY_CL_VER = "sop_cl_ver";
  /* Supabase 是否支持直接取 payload 里的 fp 字段（探到不支持就记 0，后续只取 updated_at，避免每次都撞 400） */
  var KEY_SB_FP_SEL = "sop_sb_fp_sel";
  /* Gist 的 ETag 缓存：条件请求命中 304 时响应体为空，等于不下载内容 */
  var KEY_GIST_ETAG = "sop_gist_etag";

  /* ---------- 通用小工具 ---------- */
  function ls(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function lsJson(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; } catch (e) { return d; }
  }
  function setJson(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function toastSafe(msg) {
    if (typeof window.toast === "function") { try { window.toast(msg); return; } catch (e) {} }
    var t = document.getElementById("toast") || document.getElementById("toastBox");
    if (!t) return;
    t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.add("hidden"); }, 2600);
  }
  function elFrom(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* ================= 1. 版本号同步（V16.26 起不再在左下角挂版本徽标） ================= */
  function mountFooter() {
    /* 用户要求删掉左下角版本号：不再插入 #sopVerFoot（模板里若残留也一并清掉），
       仅保留「版本历史弹层标题 / 侧栏版本按钮」跟随 version.js 同步 */
    var old = document.getElementById("sopVerFoot");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    /* 版本历史弹层标题、左侧栏版本按钮同步成真实版本 */
    var vt = document.getElementById("verBtn");
    if (vt) vt.textContent = "V" + VERSION + " ▾";
    var vn = document.getElementById("verTitleNum");
    if (vn) vn.textContent = "V" + VERSION;
  }

  /* ================= 2. 随机金句卡片 ================= */
  var Quote = {
    /* 数据来源优先级：① 从项目内嵌知识库拆出来的抽句库 ② 记忆本里存过的原文摘录 ③ 代码内置精选集 */
    pool: function () {
      var out = [];
      if (window.SOP_KB_QUOTES && window.SOP_KB_QUOTES.length) out = out.concat(window.SOP_KB_QUOTES);
      try {
        var mems = lsJson("sop_memories", []);
        (mems || []).forEach(function (m) {
          var c = String(m && (m.content || m.body || "") || "");
          var mt = c.match(/【原文摘录】\s*([^【]{6,60})/);
          if (mt) out.push({ t: mt[1].replace(/\s+/g, " ").trim(), b: (m.book || "记忆本") + "·" + (m.chapter || ""), local: 1 });
        });
      } catch (e) {}
      if (window.SOP_CLASSIC_QUOTES && window.SOP_CLASSIC_QUOTES.length) out = out.concat(window.SOP_CLASSIC_QUOTES);
      return out.filter(function (x) { return x && x.t && x.t.length >= 6; });
    },
    pick: function () {
      var p = this.pool();
      if (!p.length) return null;
      return p[Math.floor(Math.random() * p.length)];
    },
    /* 渲染成一张卡片；host 为容器元素，ctrl 传 true 时带「换一句」按钮 */
    render: function (host, ctrl) {
      if (!host) return null;
      var q = this.pick();
      if (!q) return null;
      var card = elFrom('<div class="sop-quote-card">' +
        '<div class="sqc-mark">每日一句 · 经典</div>' +
        '<div class="sqc-body">' + String(q.t).replace(/[<>&]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]; }) + '</div>' +
        '<div class="sqc-foot"><span class="sqc-src">—— ' + String(q.b || "经典").replace(/[<>&]/g, "") + '</span>' +
        (ctrl ? '<button type="button" class="sqc-btn">换一句</button>' : '') + '</div>' +
        '</div>');
      if (ctrl) {
        card.querySelector(".sqc-btn").addEventListener("click", function (e) {
          e.stopPropagation();
          var n = window.SOPQuote.pick();
          if (!n) return;
          card.querySelector(".sqc-body").textContent = n.t;
          card.querySelector(".sqc-src").textContent = "—— " + (n.b || "经典");
        });
      }
      host.innerHTML = "";
      host.appendChild(card);
      return card;
    }
  };
  window.SOPQuote = Quote;

  /* ================= 3. 统一云同步内核（内容指纹 + 四种情况判定） ================= */
  function stableStringify(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
    var ks = Object.keys(v).sort();
    return "{" + ks.map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
  }
  function hashStr(s) {
    /* FNV-1a 32 位，两轮不同初值降低碰撞，够做「内容指纹」用 */
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = (h1 ^ c) >>> 0; h1 = (h1 * 16777619) >>> 0;
      h2 = (h2 + c * (i + 7)) >>> 0; h2 = (h2 * 2246822519) >>> 0;
    }
    return h1.toString(36) + "-" + h2.toString(36) + "-" + s.length.toString(36);
  }

  var SYNC_FIELDS = ["sheets", "memories", "checkins", "aiCfgEnc", "readerProgress", "readerBookmarks", "readerCfg", "wetChem", "defects", "chatSessions"];

  var SOP_SYNC = {
    fp: function (obj) {
      var pick = {};
      SYNC_FIELDS.forEach(function (k) { if (obj && obj[k] !== undefined) pick[k] = obj[k]; });
      return hashStr(stableStringify(pick));
    },
    localFp: function () { return ls(KEY_FP_LOCAL, ""); },
    baseFp: function () { return ls(KEY_FP_BASE, ""); },
    markLocal: function (fp) { try { localStorage.setItem(KEY_FP_LOCAL, fp); } catch (e) {} },
    /* ---------- 局部 patch 基线：只用于 syncPatch 判断「本机这部分有没有未上传改动」 ---------- */
    patchBase: function () { return ls(KEY_FP_PBASE, ""); },
    markPatchBase: function (fp) { try { localStorage.setItem(KEY_FP_PBASE, fp || ""); } catch (e) {} },
    /* 从云端整包里挑出与 patch 同名的字段算指纹：拉取/合并后用它当新基线，下次就不会再被判成脏 */
    patchFpOf: function (keys, data) {
      var sub = {};
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (data && data[k] !== undefined) sub[k] = data[k];
      }
      return this.fp(sub);
    },
    markBase: function (fp, opt) {
      try { localStorage.setItem(KEY_FP_BASE, fp); } catch (e) {}
      /* 可选第二参数：{prov, ver} 顺手把「云端版本标识」也记成基线，下次只靠探测就能判断云端有没有变动 */
      if (opt && opt.ver) this.markVer(opt.prov || "", opt.ver);
    },

    /* ---------- 云端版本基线（轻量探测用，只存版本标识，不存数据） ---------- */
    verAll: function () { return lsJson(KEY_CL_VER, {}); },
    baseVer: function (prov) {
      var m = this.verAll(), o = prov ? m[prov] : null;
      return (o && o.ver) ? String(o.ver) : "";
    },
    markVer: function (prov, ver) {
      if (!prov || !ver) return;
      var m = this.verAll(); m[prov] = { ver: String(ver), ts: Date.now() }; setJson(KEY_CL_VER, m);
    },
    clearVer: function (prov) {
      var m = this.verAll();
      if (prov) delete m[prov]; else m = {};
      setJson(KEY_CL_VER, m);
    },

    /* ---------- 本会话拿到的「云端整包」缓存 ----------
       只放内存不放 localStorage：局部 patch 上传时必须叠在整包上，否则会冲掉不便携带的字段（如工序单）。
       同时记下它对应的云端版本 ver，只有「探测版本 == 缓存版本」时才敢当作底座用。 */
    _cache: null,
    cacheCloud: function (prov, data) {
      if (!prov || !data) return;
      this._cache = { prov: prov, data: data, ver: "", at: Date.now() };
    },
    cachedCloud: function (prov, ver) {
      var c = this._cache;
      if (!c || !c.data || c.prov !== prov) return null;
      if (!c.ver || !ver || c.ver !== ver) return null;      /* 版本对不上就不用，宁可多拉一次 */
      if (Date.now() - c.at > 30 * 60 * 1000) return null;   /* 超过半小时视为过期 */
      return c.data;
    },

    sbCfg: function () {
      var c = lsJson("sbx_cfg_v1", {});
      return { url: String(c.url || "").replace(/\/+$/, ""), key: c.key || "", table: c.table || "kv", docId: c.docId || "default", auto: !!c.auto };
    },
    gistCfg: function () {
      return {
        mode: ls("cl_m", "gist"), token: ls("cl_t", ""), gistId: ls("cl_g", ""),
        url: ls("cl_u", ""), key: ls("cl_k", ""), auto: ls("cl_a", "") === "1"
      };
    },
    hasSb: function () { var c = this.sbCfg(); return !!(c.url && c.key); },
    hasGist: function () { var c = this.gistCfg(); return !!(c.gistId || c.url); },
    sbHeaders: function (key, extra) {
      var h = { "apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json" };
      if (extra) for (var k in extra) h[k] = extra[k];
      return h;
    },

    /* ================= 轻量版本探测：只读版本标识，绝不下载全量数据 =================
       三条通道各自的探测请求：
       ① Supabase：GET /rest/v1/{table}?id=eq.{docId}&limit=1&select=updated_at,fp:payload->>fp,ts:payload->>ts
          只取 updated_at 与 payload 里的 fp/ts 两个标量字段；不支持 json 路径时自动退到 select=updated_at
       ② Gist：GET /gists/{id}/commits?per_page=1 → 只读最新提交的 version(sha) 与 committed_at，响应里没有文件内容；
          该接口不可用时退到 ETag 条件请求 GET /gists/{id}（If-None-Match），命中 304 时响应体为空 = 没下载内容
       ③ 自定义 REST(Gist 备用地址)：HEAD 请求，只看 Content-Length / ETag / Last-Modified 三个响应头
       探测失败、超时、字段缺失一律返回 ok:false，调用方自动降级为原来的全量比对逻辑 */
    fetchT: async function (url, init, ms) {
      var opt = init || {};
      var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var timer = null;
      if (ctl) {
        opt.signal = ctl.signal;
        timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 6000);
      }
      try { return await fetch(url, opt); }
      finally { if (timer) clearTimeout(timer); }
    },

    /* ① Supabase：只取版本列 */
    probeSb: async function () {
      var c = this.sbCfg();
      if (!c.url || !c.key) return null;
      var head = c.url + "/rest/v1/" + encodeURIComponent(c.table) + "?id=eq." + encodeURIComponent(c.docId) + "&limit=1&select=";
      var withFp = ls(KEY_SB_FP_SEL, "1") !== "0";
      var urls = withFp
        ? [head + "updated_at,fp:payload->>fp,ts:payload->>ts", head + "updated_at"]
        : [head + "updated_at"];
      for (var i = 0; i < urls.length; i++) {
        try {
          var r = await this.fetchT(urls[i], { headers: this.sbHeaders(c.key), cache: "no-store" }, 6000);
          if (!r.ok) {
            /* 第一次带 fp 取不到（payload 不是 jsonb 等）就记下来，以后只取 updated_at */
            if (i === 0 && withFp) { try { localStorage.setItem(KEY_SB_FP_SEL, "0"); } catch (e) {} }
            continue;
          }
          var rows = await r.json();
          if (!rows || !rows.length) return { ok: false, prov: "supabase", reason: "云端暂无该文档" };
          var row = rows[0] || {};
          var parts = [];
          if (row.fp) parts.push("fp:" + row.fp);
          if (row.ts) parts.push("ts:" + row.ts);
          if (row.updated_at) parts.push("ua:" + row.updated_at);
          if (!parts.length) return { ok: false, prov: "supabase", reason: "探测响应里没有版本字段" };
          if (i === 0 && withFp) { try { localStorage.setItem(KEY_SB_FP_SEL, "1"); } catch (e) {} }
          return { ok: true, prov: "supabase", ver: parts.join("|") };
        } catch (e) {}
      }
      return { ok: false, prov: "supabase", reason: "探测请求失败或超时" };
    },

    /* ② Gist：先读提交历史（无正文），再用 ETag 条件请求兜底 */
    probeGist: async function () {
      var g = this.gistCfg();
      if (!g.gistId) return null;
      var hdr = { "Authorization": "Bearer " + g.token };
      try {
        var rc = await this.fetchT("https://api.github.com/gists/" + g.gistId + "/commits?per_page=1", { headers: hdr, cache: "no-store" }, 6000);
        if (rc.ok) {
          var arr = await rc.json();
          if (arr && arr.length && arr[0] && (arr[0].version || arr[0].committed_at)) {
            return { ok: true, prov: "gist", ver: "cv:" + String(arr[0].version || "") + "|" + String(arr[0].committed_at || "") };
          }
        }
      } catch (e) {}
      /* 退路：ETag 条件请求。304 = 云端没变，且响应体为空，等于没下载内容 */
      try {
        var etag = (lsJson(KEY_GIST_ETAG, {})[g.gistId]) || "";
        var hd = { "Authorization": "Bearer " + g.token };
        if (etag) hd["If-None-Match"] = etag;
        var r = await this.fetchT("https://api.github.com/gists/" + g.gistId + "?t=" + Date.now(), { headers: hd, cache: "no-store" }, 8000);
        if (r.status === 304 && etag) return { ok: true, prov: "gist", ver: "etag:" + etag };
        if (r.ok) {
          var ne = r.headers.get("etag") || "";
          if (ne) { var em = lsJson(KEY_GIST_ETAG, {}); em[g.gistId] = ne; setJson(KEY_GIST_ETAG, em); }
          /* 200 说明云端确实变了，这份响应体正好就是要拉的全量包，缓存起来给调用方复用，不重复请求
             版本标识优先用 ETag：这样下次条件请求命中 304 时算出来的 ver 与本次完全一致，能直接判无变动 */
          var gj = await r.json();
          var f = gj.files && (gj.files["paper_mill_sop_db.json"] || Object.values(gj.files)[0]);
          var ver = ne ? ("etag:" + ne)
            : ("ua:" + String(gj.updated_at || "") + "|sz:" + String(f ? (f.size || (f.content || "").length) : ""));
          var data = null;
          try {
            var raw = f && f.content;
            if (f && f.truncated && f.raw_url) raw = await (await this.fetchT(f.raw_url, {}, 8000)).text();
            if (raw) data = JSON.parse(raw);
          } catch (e) {}
          return { ok: true, prov: "gist", ver: ver, data: data, etag: ne };
        }
      } catch (e) {}
      return { ok: false, prov: "gist", reason: "探测请求失败或超时" };
    },

    /* ③ 自定义 REST 地址：HEAD 只看响应头 */
    probeRest: async function () {
      var g = this.gistCfg();
      if (!g.url) return null;
      try {
        var hd = {}; if (g.key) hd["Authorization"] = "Bearer " + g.key;
        var r = await this.fetchT(g.url, { method: "HEAD", headers: hd, cache: "no-store" }, 6000);
        if (r.ok || r.status === 204) {
          var et = String(r.headers.get("etag") || "");
          var lm = String(r.headers.get("last-modified") || "");
          var cl = String(r.headers.get("content-length") || "");
          /* 只有 ETag / Last-Modified 才能代表「内容版本」；仅靠文件长度，同长度改动会漏判，
             所以没有这两项时不当作版本依据，直接降级成全量比对 */
          if (et || lm) return { ok: true, prov: "rest", ver: "h:" + et + "|" + lm + "|" + cl };
          return { ok: false, prov: "rest", reason: "HEAD 未返回 ETag/Last-Modified，不当作版本依据" };
        }
      } catch (e) {}
      return { ok: false, prov: "rest", reason: "HEAD 探测不可用" };
    },

    /* 统一探测入口：Supabase → Gist → 自定义 REST，任一成功即返回 */
    probe: async function () {
      try {
        if (this.hasSb()) {
          var a = await this.probeSb();
          if (a && a.ok) return a;
        }
        if (this.hasGist()) {
          var g = this.gistCfg();
          var b = g.gistId ? await this.probeGist() : null;
          if (b && b.ok) return b;
          var c = await this.probeRest();
          if (c && c.ok) return c;
          return b || c || { ok: false, reason: "探测不可用" };
        }
        return { ok: false, reason: "未配置云同步" };
      } catch (e) {
        return { ok: false, reason: "探测异常：" + (e && e.message ? e.message : "") };
      }
    },

    /* 同步完成后记一次云端版本基线：只做轻量探测；失败就清掉基线，下次退回全量比对，功能不中断
       knownVer：调用方已经知道云端版本（拉取/一致场景）时直接写，省掉一次探测请求 */
    settleVer: async function (provHint, knownVer) {
      try {
        if (provHint && knownVer) {
          this.markVer(provHint, knownVer);
          if (this._cache && this._cache.prov === provHint) this._cache.ver = knownVer;
          return;
        }
        var p = await this.probe();
        if (p && p.ok && p.ver) {
          this.markVer(p.prov, p.ver);
          if (this._cache && this._cache.prov === p.prov) this._cache.ver = p.ver;
        } else {
          this.clearVer(provHint || "");
        }
      } catch (e) {}
    },

    /* 拉云端整包（Supabase 优先，Gist 兜底）。只在「探测显示云端有变动」或「没有可比基线」时才走这里 */
    pull: async function () {
      var c = this.sbCfg();
      if (c.url && c.key) {
        try {
          var ep = c.url + "/rest/v1/" + encodeURIComponent(c.table) + "?id=eq." + encodeURIComponent(c.docId) + "&select=payload";
          var r = await fetch(ep, { headers: this.sbHeaders(c.key) });
          if (r.ok) {
            var rows = await r.json();
            if (rows && rows[0] && rows[0].payload) {
              this.cacheCloud("supabase", rows[0].payload);   /* 记住整包，局部 patch 上传时才有安全底座 */
              return { prov: "supabase", data: rows[0].payload };
            }
          }
        } catch (e) {}
      }
      var g = this.gistCfg();
      if (g.gistId) {
        try {
          var r2 = await fetch("https://api.github.com/gists/" + g.gistId + "?t=" + Date.now(), { headers: { "Authorization": "Bearer " + g.token } });
          if (r2.ok) {
            var gj = await r2.json();
            var f = gj.files["paper_mill_sop_db.json"] || Object.values(gj.files)[0];
            if (f) {
              var raw = f.content;
              if (f.truncated && f.raw_url) raw = await (await fetch(f.raw_url)).text();
              var d = JSON.parse(raw);
              this.cacheCloud("gist", d);
              return { prov: "gist", data: d };
            }
          }
        } catch (e) {}
      }
      if (g.url) {
        try {
          var hd = {}; if (g.key) hd["Authorization"] = "Bearer " + g.key;
          var r3 = await fetch(g.url, { headers: hd });
          if (r3.ok) {
            var d3 = await r3.json();
            this.cacheCloud("rest", d3);
            return { prov: "rest", data: d3 };
          }
        } catch (e) {}
      }
      return null;
    },

    /* 上传整包（覆盖式写同一文档，保留云端上一版） */
    push: async function (payload) {
      payload = payload || {};
      payload.__bundle = 1;
      payload.ts = Date.now();
      payload.fp = this.fp(payload);
      var c = this.sbCfg();
      if (c.url && c.key) {
        var ep = c.url + "/rest/v1/" + encodeURIComponent(c.table) + "?on_conflict=id";
        var r = await fetch(ep, {
          method: "POST",
          headers: this.sbHeaders(c.key, { "Prefer": "resolution=merge-duplicates,return=minimal" }),
          body: JSON.stringify({ id: c.docId, payload: payload, updated_at: new Date().toISOString() })
        });
        if (!r.ok) throw new Error("Supabase HTTP " + r.status);
        this.markBase(payload.fp);
        this.cacheCloud("supabase", payload);   /* 刚推上去的就是云端当前整包 */
        return { prov: "supabase", payload: payload };
      }
      var g = this.gistCfg();
      if (g.gistId) {
        var r2 = await fetch("https://api.github.com/gists/" + g.gistId, {
          method: "PATCH",
          headers: { "Authorization": "Bearer " + g.token, "Content-Type": "application/json" },
          body: JSON.stringify({ files: { "paper_mill_sop_db.json": { content: JSON.stringify(payload) } } })
        });
        if (!r2.ok) throw new Error("Gist HTTP " + r2.status);
        this.markBase(payload.fp);
        this.cacheCloud("gist", payload);
        return { prov: "gist", payload: payload };
      }
      if (g.url) {
        var hd = { "Content-Type": "application/json" }; if (g.key) hd["Authorization"] = "Bearer " + g.key;
        var r3 = await fetch(g.url, { method: "PUT", headers: hd, body: JSON.stringify(payload) });
        if (!r3.ok) throw new Error("REST HTTP " + r3.status);
        this.markBase(payload.fp);
        this.cacheCloud("rest", payload);
        return { prov: "rest", payload: payload };
      }
      throw new Error("尚未配置云同步（Supabase 或 Gist）");
    },

    /* 按条目 updatedAt 后写胜出的合并（数组类数据通用） */
    mergeArr: function (localArr, cloudArr, idKeys) {
      var keys = idKeys || ["id"];
      var map = new Map();
      function keyOf(x) {
        for (var i = 0; i < keys.length; i++) if (x && x[keys[i]]) return String(x[keys[i]]);
        return "auto_" + hashStr(stableStringify(x));
      }
      (localArr || []).forEach(function (x) { map.set(keyOf(x), x); });
      var conflict = 0, added = 0;
      (cloudArr || []).forEach(function (x) {
        var k = keyOf(x), old = map.get(k);
        if (!old) { map.set(k, x); added++; return; }
        var a = old.updatedAt || old.ts || 0, b = x.updatedAt || x.ts || 0;
        if (b > a) { map.set(k, x); conflict++; }
        else if (b < a) { conflict++; }
      });
      return { list: Array.from(map.values()), conflict: conflict, added: added };
    },

    /* 四种情况判定：一致跳过 / 仅本地改上传 / 仅云端改拉取 / 两边都改合并 */
    decide: function (localFp, baseFp, cloudFp) {
      if (cloudFp && localFp === cloudFp) return "same";
      if (!baseFp) return cloudFp ? "first" : "upload";
      if (baseFp === localFp) return cloudFp && cloudFp !== baseFp ? "pull" : "same";
      if (cloudFp && baseFp === cloudFp) return "upload";
      if (cloudFp && cloudFp !== localFp) return "merge";
      return "upload";
    },

    /* 精读页 / 任意页面调用：把 patch 里的字段同步到云端，遵守「先轻量探测 → 再比对 → 最后才动作」 */
    syncPatch: async function (patch, opt) {
      opt = opt || {};
      if (!this.hasSb() && !this.hasGist()) return { action: "none", reason: "未配置云同步" };
      var localFp = this.fp(patch);
      var pbase = this.patchBase();
      var base = this.baseFp();
      /* 本机这部分有没有未上传改动：优先用 patch 自己的基线，没有再退回整包基线 */
      var dirty = pbase ? pbase !== localFp : (base ? base !== localFp : true);
      var pk = Object.keys(patch || {});

      /* ---------- 第一步：轻量探测云端版本标识（不下载全量数据） ---------- */
      var pb = await this.probe();
      /* Gist 条件请求没命中 304 时，响应体里本来就有整包，顺手带上，避免同一份内容再请求一次 */
      var probedData = (pb && pb.ok && pb.data) ? pb.data : null;
      if (probedData) this.cacheCloud(pb.prov, probedData);

      if (pb && pb.ok && pb.ver) {
        var bv = this.baseVer(pb.prov);
        if (bv && bv === pb.ver && !probedData) {
          /* 云端版本标识与本地基线完全一致 → 云端铁定没变动 */
          if (!dirty) {
            /* 本机也没改：不发全量 GET、不写本地，静默结束 */
            this.markLocal(localFp);
            this.markPatchBase(localFp);
            return { action: "same", probeHit: true, fetched: false, prov: pb.prov, reason: "云端无变动，已跳过拉取" };
          }
          /* 本机有改动、云端没动：直接上传，同样不拉全量 */
          var baseBundle = this.cachedCloud(pb.prov, pb.ver);
          if (baseBundle || opt.fullBundle) {
            var up = Object.assign({}, baseBundle || {}, patch);
            await this.push(up);
            this.markLocal(this.fp(up));
            this.markPatchBase(localFp);
            await this.settleVer(pb.prov);
            return { action: "upload", probeHit: true, fetched: false, prov: pb.prov, reason: "探测命中·云端无变动，未拉取，已上传本机修改" };
          }
          /* 手上没有可复用的云端整包时，不能拿局部 patch 覆盖云端（会丢掉台账工艺单等字段），退回全量流程 */
        }
      }

      /* ---------- 第二步：探测不可比（无基线 / 云端有变动 / 探测失败）→ 原全量比对逻辑 ---------- */
      var cloud = probedData ? { prov: pb.prov, data: probedData } : await this.pull();
      var cloudData = cloud ? cloud.data : null;
      var cloudFp = cloudData ? (cloudData.fp || this.fp(cloudData)) : "";
      var action = this.decide(localFp, base, cloudFp);
      var knownProv = pb && pb.ok ? pb.prov : (cloud && cloud.prov);

      if (action === "same") {
        this.markLocal(localFp);
        this.markPatchBase(localFp);
        this.markBase(cloudFp);
        await this.settleVer(knownProv, (pb && pb.ok) ? pb.ver : "");
        return { action: "same", probeHit: false, fetched: !!cloudData, reason: "内容一致，已跳过" };
      }
      if (action === "pull") {
        this.markLocal(cloudFp);
        this.markBase(cloudFp);
        /* 云端已应用到本机，下次 rdSyncPatch() 生成的内容就是这个子集，用它当新基线 */
        this.markPatchBase(this.patchFpOf(pk, cloudData || {}));
        await this.settleVer(knownProv, (pb && pb.ok) ? pb.ver : "");
        return { action: "pull", data: cloudData, probeHit: false, fetched: true, reason: "仅云端有修改，已拉取" };
      }
      if (action === "merge" && cloudData && !opt.noMerge) {
        var merged = Object.assign({}, cloudData, patch);
        var conflicts = 0;
        ["memories", "checkins"].forEach(function (k) {
          if (!Array.isArray(patch[k]) && !Array.isArray(cloudData[k])) return;
          var m = SOP_SYNC.mergeArr(patch[k] || [], cloudData[k] || [], ["id"]);
          merged[k] = m.list; conflicts += m.conflict;
        });
        await this.push(merged);
        this.markLocal(this.fp(merged));
        this.markPatchBase(this.patchFpOf(pk, merged));
        await this.settleVer(knownProv);
        return { action: "merge", data: merged, conflicts: conflicts, probeHit: false, fetched: true, reason: conflicts ? "两边都有改动，已按条目更新时间合并 " + conflicts + " 处" : "两边都有改动，已合并上传" };
      }
      await this.push(Object.assign({}, cloudData || {}, patch));
      this.markLocal(localFp);
      this.markPatchBase(localFp);
      await this.settleVer(knownProv);
      return { action: "upload", probeHit: false, fetched: !!cloudData, reason: "仅本机有修改，已上传" };
    }
  };
  window.SOP_SYNC = SOP_SYNC;

  /* ================= 4. 自动填充压制（去掉浏览器「保存账号密码」提示） ================= */
  function hardenAutofill(root) {
    var scopes = root ? [root] : [document];
    scopes.forEach(function (sc) {
      var els = sc.querySelectorAll ? sc.querySelectorAll('input, textarea') : [];
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var type = (el.getAttribute("type") || "text").toLowerCase();
        if (type === "hidden" || type === "file" || type === "checkbox" || type === "radio" || type === "range") continue;
        if (type === "password") {
          el.setAttribute("autocomplete", "new-password");
        } else {
          el.setAttribute("autocomplete", el.id && /key|pwd|pass|token|user|account/i.test(el.id) ? "new-password" : "off");
        }
        el.setAttribute("autocapitalize", "off");
        el.setAttribute("autocorrect", "off");
        el.setAttribute("spellcheck", "false");
        if (!el.getAttribute("name")) el.setAttribute("name", "f_" + (el.id || Math.random().toString(36).slice(2, 8)));
      }
      var forms = sc.querySelectorAll ? sc.querySelectorAll("form") : [];
      for (var j = 0; j < forms.length; j++) forms[j].setAttribute("autocomplete", "off");
      var boxes = sc.querySelectorAll ? sc.querySelectorAll(".mbk, .mdb, .cbx") : [];
      for (var k = 0; k < boxes.length; k++) boxes[k].setAttribute("autocomplete", "off");
    });
  }
  function watchAutofill() {
    hardenAutofill();
    try {
      /* V16.25：DOM 批量插入时（渲染台账、开弹窗）原来每插一个节点就当场全量扫一次，
         改成先攒起来、每帧统一处理一次，避免一次渲染里成百上千次重复查询 */
      var pend = [], queued = false;
      function flush() {
        queued = false;
        var l = pend; pend = [];
        for (var i = 0; i < l.length; i++) { try { hardenAutofill(l[i]); } catch (e) {} }
      }
      function push(n) {
        if (!n || n.nodeType !== 1) return;
        pend.push(n);
        if (queued) return;
        queued = true;
        if (window.requestAnimationFrame) window.requestAnimationFrame(flush);
        else setTimeout(flush, 60);
      }
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var ns = muts[i].addedNodes || [];
          for (var j = 0; j < ns.length; j++) push(ns[j]);
        }
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ================= 5. 离线缓存注册 ================= */
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol === "file:") return; /* 本地双击打开 file:// 不支持 SW，直接跳过 */
    try {
      /* V16.36：
         ── 注册地址固定成 ./sw.js，不再拼 ?v= 版本号：地址里带版本号等于每换一次版本就新建一份注册，
            配合 sw.js 里的 skipWaiting + clients.claim，独立窗口冷启动时会被新 SW 抢走控制权并触发刷新，
            观感就是「闪过一次 / 老是刷新」。地址固定后浏览器按同一个 URL 认同一份注册，
            版本更新交给 sw.js 内部的缓存名去控制，不再靠脚本 URL 变化来换缓存
         ── updateViaCache:"none" 保留：每次都真的去问服务器要 sw.js，不拿 HTTP 缓存里的旧 sw.js
         ── 新 SW 装好后由 sw.js 自己 skipWaiting + clients.claim 立刻接管 */
      /* 记下本页「原本是不是已经被 SW 管着」：首次安装时为 null，换版本时非 null —— 刷新判断全靠它 */
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
        .catch(function () {});
      /* 控制权换人时是否刷新，V16.36 改成两道闸：
         ① 首次安装不刷 —— 第一次装好时 controller 从 null 变成有值同样会触发 controllerchange，
            照着刷等于用户第一次打开独立窗口就被硬刷一次；
         ② 同一版本只刷一次，记录改用 localStorage —— 独立窗口每次冷启动 sessionStorage 都是空的，
            用 sessionStorage 存等于每次打开都再刷一遍。 */
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        try {
          if (!hadController) { hadController = true; return; }   /* 首次安装：接管完不刷新 */
          var done = "";
          try { done = localStorage.getItem(SW_RELOAD_KEY) || ""; } catch (e) {}
          if (done === VERSION) return;                            /* 这个版本已经刷过，绝不循环 */
          var ae = document.activeElement;
          if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(String(ae.tagName || ""))) return; /* 正在填表就别打断 */
          try { localStorage.setItem(SW_RELOAD_KEY, VERSION); } catch (e) {}
          location.reload();
        } catch (e) {}
      });
    } catch (e) {}
  }

  /* ================= 5.1 启动版本一致性自检（V16.33） =================
     Service Worker 更新时最容易出现的不是「全旧」，而是「半新半旧」：
     调用方（如 ai_chat.js）是新的，被它调用的函数（如 ai_core.js 的 getAiSyncOpt）还是旧的，
     于是抛英文 ReferenceError，把整条云同步链打断。
     这里在页面加载完后点名检查关键全局入口，缺了就顶部给一句中文提示，
     不抛英文错、不挡任何操作（提示条自己可关闭，其余按钮照常可点）。 */
  var SW_RELOAD_KEY = "sop_sw_reload_at"; /* 记录「已经因为换 SW 自动刷新过」的版本号 */

  /* 每项：need = 依赖哪个脚本（本页没引就不查），label = 中文名，alive = 存活判断 */
  var SOP_ENTRY = [
    { need: "ai_core.js",   label: "AI 同步开关 getAiSyncOpt", alive: function () { return typeof getAiSyncOpt === "function"; } },
    { need: "ai_router.js", label: "AI 总控 AIRouter",          alive: function () { return typeof AIRouter !== "undefined" && !!AIRouter; } },
    { need: "app.js",       label: "本地库 ensureDB",           alive: function () { return typeof ensureDB === "function"; } },
    { need: "app.js",       label: "本地库 initDB",             alive: function () { return typeof initDB === "function"; } }
  ];

  /* 本页是否引用了某个脚本（?v= 参数不影响判断） */
  function hasScript(name) {
    try {
      var ss = document.getElementsByTagName("script");
      for (var i = 0; i < ss.length; i++) {
        if (String(ss[i].getAttribute("src") || "").indexOf(name) >= 0) return true;
      }
    } catch (e) {}
    return false;
  }

  /* 顶部中文提示条：只在确实缺入口时出现，可手动关掉 */
  function showVerWarn(miss) {
    try {
      if (document.getElementById("sopVerWarn")) return;
      var bar = document.createElement("div");
      bar.id = "sopVerWarn";
      bar.setAttribute("style",
        "position:fixed;left:0;right:0;top:0;z-index:99998;background:#b45309;color:#fff;"
        + "font:12.5px/1.55 inherit;padding:8px 36px 8px 12px;text-align:left;"
        + "box-shadow:0 2px 10px rgba(15,23,42,.28)");
      bar.appendChild(document.createTextNode("⚠ 部分脚本版本不一致，请下拉刷新；仍不行就清除本站数据后重开"));
      if (miss.length) {
        var sp = document.createElement("span");
        sp.setAttribute("style", "opacity:.85");
        sp.textContent = "（缺：" + miss.join("、") + "）";
        bar.appendChild(sp);
      }
      var x = document.createElement("button");
      x.type = "button";
      x.textContent = "✕";
      x.setAttribute("style",
        "position:absolute;right:6px;top:6px;width:24px;height:24px;border:none;border-radius:6px;"
        + "background:rgba(255,255,255,.2);color:#fff;font-size:13px;line-height:1;cursor:pointer");
      x.onclick = function () { if (bar.parentNode) bar.parentNode.removeChild(bar); };
      bar.appendChild(x);
      document.body.appendChild(bar);
    } catch (e) {}
  }

  function checkScriptVersion() {
    try {
      var miss = [];
      for (var i = 0; i < SOP_ENTRY.length; i++) {
        var it = SOP_ENTRY[i];
        if (!hasScript(it.need)) continue;   /* 本页根本没引这个脚本，就不是它的问题 */
        var ok = false;
        try { ok = !!it.alive(); } catch (e) { ok = false; }
        if (!ok) miss.push(it.label);
      }
      if (miss.length) showVerWarn(miss);
    } catch (e) {}
  }

  /* ================= 启动 ================= */
  function boot() {
    injectCSS();
    mountFooter();
    watchAutofill();
    registerSW();
    /* 等本轮同步脚本都执行完再点名，避免抢在 app.js / ai_core.js 之前误报 */
    try { setTimeout(checkScriptVersion, 600); } catch (e) {}
    if (document.readyState === "complete") setTimeout(checkScriptVersion, 800);
    else window.addEventListener("load", function () { setTimeout(checkScriptVersion, 300); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* ================= 6. 共用样式（两页通用：金句卡 / 记忆卡 / 打卡 / 页脚 / 目录分组） ================= */
  function injectCSS() {
    if (document.getElementById("sopBootCss")) return;
    var css = ''
      + '.sop-ver-foot{position:fixed;left:8px;bottom:calc(6px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:6px;'
      + 'background:rgba(15,23,42,.72);color:#e2e8f0;font-size:11px;padding:3px 7px;border-radius:12px;backdrop-filter:blur(4px)}'
      + '.sop-ver-foot .svf-txt{font-weight:700;letter-spacing:.3px}'
      + '@media print{.sop-ver-foot{display:none}}'
      /* 随机金句卡 */
      + '.sop-quote-card{background:linear-gradient(135deg,#fffdf7,#f5f1e8);border:1px solid #e2d9c5;border-left:4px solid #b45309;border-radius:10px;'
      + 'padding:12px 14px;margin:12px auto;max-width:620px;text-align:left;box-shadow:0 2px 10px rgba(15,23,42,.06)}'
      + '.sop-quote-card .sqc-mark{font-size:11px;color:#b45309;font-weight:700;margin-bottom:6px;letter-spacing:.5px}'
      + '.sop-quote-card .sqc-body{font-size:15px;line-height:1.8;color:#1f2937}'
      + '.sop-quote-card .sqc-foot{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px}'
      + '.sop-quote-card .sqc-src{font-size:12px;color:#64748b}'
      + '.sop-quote-card .sqc-btn{background:#fef3c7;border:1px solid #fcd34d;color:#92400e;font-size:11.5px;padding:3px 9px;border-radius:8px;cursor:pointer}'
      /* 记忆本卡片（折叠） */
      + '.mem-card{border:1px solid #cbd5e1;border-radius:9px;background:#fff;padding:9px 11px;margin-bottom:8px;box-shadow:0 1px 4px rgba(15,23,42,.04)}'
      + '.mem-card.pin{border-color:#f59e0b;background:#fffdf7}'
      + '.mem-card .mch{cursor:pointer;display:flex;flex-direction:column;gap:3px}'
      + '.mem-card .mct{font-weight:700;font-size:13.5px;color:#0f172a;display:flex;align-items:center;gap:5px}'
      + '.mem-card .mct .mcar{margin-left:auto;font-size:11px;color:#0284c7;font-weight:400;flex-shrink:0}'
      + '.mem-card .mcm{font-size:11.5px;color:#64748b;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.mem-card .mctags{display:flex;gap:4px;flex-wrap:wrap;font-size:11px}'
      + '.mem-card .mcb{display:none;border-top:1px dashed #e2e8f0;margin-top:7px;padding-top:7px;font-size:13px;line-height:1.72}'
      + '.mem-card.open .mcb{display:block}'
      + '.mem-card.open .mcm{white-space:normal}'
      + '.mem-card .mcops{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}'
      + '.mem-card .mcops .btn{padding:2px 8px;font-size:11.5px}'
      /* 学以致用打卡 */
      + '.sop-ck{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:9px;padding:9px 11px;margin-bottom:9px}'
      + '.sop-ck .ckh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;font-weight:700;color:#166534}'
      + '.sop-ck .ckn{background:#15803d;color:#fff;border-radius:10px;padding:1px 8px;font-size:11.5px}'
      + '.sop-ck .ckrow{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}'
      + '.sop-ck .ckrow input,.sop-ck .ckrow select{border:1px solid #cbd5e1;border-radius:6px;padding:4px 6px;font-size:12px;background:#fff;flex:1;min-width:100px}'
      + '.sop-ck .cklist{margin-top:7px;display:flex;flex-direction:column;gap:4px}'
      + '.sop-ck .ckitem{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#14532d;background:#fff;border:1px solid #dcfce7;border-radius:6px;padding:4px 7px}'
      + '.sop-ck .ckempty{font-size:12px;color:#4d7c0f}'
      /* 精读侧栏目录分组 */
      + '.tocv{display:flex;flex-direction:column;gap:5px}'
      + '.tocpgw{position:sticky;top:0;z-index:2;background:var(--card,#fff);padding:6px 2px 5px;border-bottom:1px solid var(--bd,#e2d9c5)}'
      + '.tocpgtxt{font-size:11.5px;color:#64748b;margin-bottom:4px}'
      + '.tocpgbar{height:5px;background:#e2e8f0;border-radius:3px;overflow:hidden}'
      + '.tocpgbar>i{display:block;height:100%;background:linear-gradient(90deg,#0284c7,#0f766e);border-radius:3px;transition:width .25s}'
      + '.tocgrp{border:1px solid var(--bd,#e2d9c5);border-radius:8px;background:var(--card,#fff);overflow:hidden;margin-bottom:5px}'
      + '.tocgrph{display:flex;align-items:center;gap:6px;padding:7px 9px;font-size:12.5px;font-weight:700;color:#1e3a5f;cursor:pointer;background:rgba(30,58,95,.05)}'
      + '.tocgrph .tg-n{font-weight:400;color:#64748b;font-size:11.5px}'
      + '.tocgrph .tg-arrow{margin-left:auto;font-size:11px;color:#64748b}'
      + '.tocgrp.closed .tocgrpb{display:none}'
      + '.tocgrpb{padding:4px 4px 6px}'
      + '.cit{display:flex;align-items:center;gap:5px}'
      + '.cit .cit-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.cit .cit-m{font-size:11px;color:#94a3b8;flex-shrink:0}'
      + '.cit.hit{background:#fef9c3;border-color:#facc15}'
      + '.cit .rd-chk{color:#15803d;font-weight:700}'
      /* 统一设置面板：移动端安全形态 —— 最顶层(9000)、宽度不超视口、最大 80vh 内部滚动、标题栏与 ✕ 常驻可见 */
      + '.rdset-mbk{position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:9000;display:flex;align-items:center;justify-content:center;padding:10px;overscroll-behavior:contain;overflow:hidden;touch-action:manipulation}'
      + '.rdset-mbk.hidden{display:none}'
      + '.rdset-md{background:#fff;color:#0f172a;width:min(560px,100%);max-width:100%;max-height:min(80vh,80dvh);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 48px rgba(2,6,23,.4)}'
      + '.rdset-hd{padding:11px 14px;background:linear-gradient(90deg,#1e3a5f,#0284c7);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;position:sticky;top:0;z-index:2}'
      + '.rdset-hd h3{font-size:14px;margin:0}'
      + '.rdset-hd button{background:rgba(255,255,255,.22);border:0;color:#fff;width:34px;height:34px;min-width:34px;min-height:34px;border-radius:7px;font-size:14px;cursor:pointer;flex-shrink:0;touch-action:manipulation}'
      + '.rdset-bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 14px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}'
      + '.rdset-sec{border:1px solid #e2e8f0;border-radius:9px;padding:9px 11px;background:#f8fafc}'
      + '.rdset-sec>b{font-size:12.5px;color:#0f172a;display:block;margin-bottom:6px}'
      + '.rdset-sec .hint{font-size:11.5px;color:#64748b;line-height:1.6}'
      + '.rdset-row{display:flex;gap:6px;flex-wrap:wrap}'
      /* 手机端：仍限 80vh（含矮屏横屏），标题栏吸顶，底部留安全区 */
      + '@media (max-width:520px){.rdset-md{max-height:min(80vh,80dvh)}.rdset-hd{padding:9px 11px}.rdset-bd{padding-bottom:calc(20px + env(safe-area-inset-bottom))}}';
    var st = document.createElement("style");
    st.id = "sopBootCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ================= 7. 记忆本卡片（两页共用渲染 + 折叠） ================= */
  function esc0(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function plain(s) {
    return String(s || "").replace(/[#*>`_~]/g, "").replace(/\s+/g, " ").trim();
  }
  var MEMCARD = {
    /* m: 记忆对象；ops: [{label, onclick, cls}]；extraTags: 追加标签 html */
    html: function (m, ops, extraTags) {
      var id = String(m.id || "");
      var body = String(m.content || m.body || m.note || "");
      var chars = plain(body).length;
      var sum = plain(body).slice(0, 58) + (chars > 58 ? "…" : "");
      /* V16.24：标题里已经写过的分类 / 书名 / 章节不再重复出标签
         （原来「毛泽东选集 · 中国社会各阶级的分析」这种标题会在标题行、分类标签、
           📖 书名标签里重复出现三遍，卡片又长又乱） */
      var tTitle = plain(m.title || "未命名");
      var tCat = String(m.cat || m.category || "其他").trim();
      var tBook = String(m.book || "").trim();
      var tCh = String(m.chapter || "").trim();
      function inTitle(x) { return !!x && tTitle.indexOf(x) >= 0; }
      var catTag = inTitle(tCat) ? "" : '<span class="mem-tag">' + esc0(tCat) + "</span>";
      var bookTag = (tBook && !(inTitle(tBook) && (!tCh || inTitle(tCh))))
        ? '<span class="mem-tag" style="background:#e0f2fe;color:#0369a1">📖 ' + esc0(tBook) + (tCh ? " · " + esc0(tCh) : "") + "</span>" : "";
      var tags = catTag
        + (extraTags || "")
        + '<span class="mem-tag">' + esc0(m.date || "") + "</span>"
        + '<span class="mem-tag">' + chars + " 字</span>"
        + bookTag;
      var opsHtml = (ops || []).map(function (o) {
        return '<button class="btn ' + (o.cls || "") + '" onclick="event.stopPropagation();' + o.onclick + '">' + o.label + "</button>";
      }).join("");
      return '<div class="mem-card' + (m.pin ? " pin" : "") + '" id="mc_' + esc0(id) + '">'
        + '<div class="mch" onclick="SOP_MEMCARD.toggle(\'' + esc0(id) + '\')">'
        + '<div class="mct">' + (m.pin ? "📌 " : "") + esc0(m.title || "未命名") + '<span class="mcar">展开 ▾</span></div>'
        + '<div class="mctags">' + tags + "</div>"
        + '<div class="mcm">' + esc0(sum) + "</div>"
        + "</div>"
        + '<div class="mcb">' + (window.fmtRichHtml ? window.fmtRichHtml(body, true) : '<div style="white-space:pre-wrap">' + esc0(body) + "</div>") + "</div>"
        + '<div class="mcops"><button class="btn a" onclick="event.stopPropagation();SOP_MEMCARD.toggle(\'' + esc0(id) + '\')">展开阅读</button>' + opsHtml + "</div>"
        + "</div>";
    },
    toggle: function (id) {
      var el = document.getElementById("mc_" + id);
      if (!el) return;
      el.classList.toggle("open");
      var arrow = el.querySelector(".mcar");
      if (arrow) arrow.textContent = el.classList.contains("open") ? "收起 ▴" : "展开 ▾";
    },
    /* 简易编辑：改标题/分类/内容，写回同一个存储键 */
    edit: function (id, key, cb) {
      var list = [];
      try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) {}
      var hit = list.find(function (x) { return String(x.id) === String(id); });
      if (!hit) return;
      var t = prompt("修改标题：", hit.title || "");
      if (t === null) return;
      var c = prompt("修改内容：", hit.content || hit.body || "");
      if (c === null) return;
      hit.title = t.trim() || hit.title;
      hit.content = c;
      hit.updatedAt = Date.now();
      try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
      if (typeof window.sopMarkMemDirty === "function") window.sopMarkMemDirty();
      cb && cb();
    }
  };
  window.SOP_MEMCARD = MEMCARD;

  /* ================= 8. 学以致用打卡（写入记忆本同一存储链，随云同步） ================= */
  var CK_KEY = "sop_checkins_v1";
  function ckLoad() { return lsJson(CK_KEY, []); }
  function ckSave(list) {
    setJson(CK_KEY, list);
    try { localStorage.setItem("sop_mem_dirty", "1"); } catch (e) {}
    if (typeof window.autoP === "function") { try { window.autoP(); } catch (e) {} }
  }
  function weekKey(d) {
    var t = new Date(d.getTime());
    t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() + 3 - (t.getDay() + 6) % 7);
    var w1 = new Date(t.getFullYear(), 0, 4);
    return t.getFullYear() + "-W" + (1 + Math.round(((t - w1) / 86400000 - 3 + (w1.getDay() + 6) % 7) / 7));
  }
  var CHECKIN = {
    key: CK_KEY,
    week: function () { return weekKey(new Date()); },
    list: ckLoad,
    weekCount: function () {
      var w = weekKey(new Date());
      return ckLoad().filter(function (x) { return x.week === w; }).reduce(function (a, b) { return a + (Number(b.count) || 1); }, 0);
    },
    add: function (o) {
      var l = ckLoad();
      l.unshift({
        id: "ck_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        week: weekKey(new Date()),
        date: new Date().toISOString().slice(0, 10),
        method: (o.method || "").trim(),
        scene: (o.scene || "").trim(),
        count: Math.max(1, Number(o.count) || 1),
        note: (o.note || "").trim(),
        updatedAt: Date.now()
      });
      ckSave(l);
      return l;
    },
    del: function (id) { ckSave(ckLoad().filter(function (x) { return x.id !== id; })); },
    /* 渲染「本周复盘」区块到指定容器 */
    render: function (host, after) {
      if (!host) return;
      var w = weekKey(new Date());
      var all = ckLoad();
      var wk = all.filter(function (x) { return x.week === w; });
      var total = wk.reduce(function (a, b) { return a + (Number(b.count) || 1); }, 0);
      var rows = wk.slice(0, 12).map(function (x) {
        return '<div class="ckitem"><span>✔️ <b>' + esc0(x.method || "读书方法") + "</b>" +
          (x.scene ? " · " + esc0(x.scene) : "") + ' <span style="color:#4d7c0f">×' + (x.count || 1) + "</span></span>" +
          '<span style="display:flex;gap:6px;align-items:center"><span style="color:#94a3b8">' + esc0(x.date || "") + "</span>" +
          '<button class="btn d" style="padding:1px 6px;font-size:11px" onclick="SOP_CHECKIN.del(\'' + esc0(x.id) + '\');SOP_CHECKIN.render(document.getElementById(\'' + host.id + '\'))">删</button></span></div>';
      }).join("");
      host.className = "sop-ck";
      host.innerHTML = '<div class="ckh">🌱 学以致用打卡（本周复盘）<span class="ckn">本周 ' + total + " 条</span>" +
        '<span style="font-weight:400;color:#4d7c0f;font-size:11.5px">' + w + " · 已纳入云同步</span></div>" +
        '<div class="ckrow">' +
        '<input id="' + host.id + '_method" placeholder="用上的读书方法（如：没有调查没有发言权）" />' +
        '<input id="' + host.id + '_scene" placeholder="用在哪个场景（车间/生活）" />' +
        '<input id="' + host.id + '_cnt" type="number" min="1" value="1" style="max-width:76px" />' +
        '<button class="btn pm" style="flex-shrink:0" onclick="SOP_CHECKIN.submit(\'' + host.id + '\')">＋ 记一条</button>' +
        "</div>" +
        '<div class="cklist">' + (rows || '<div class="ckempty">本周还没记录。读完一章，把真正用上的一条记下来。</div>') + "</div>";
      host._after = after;
    },
    submit: function (hostId) {
      var host = document.getElementById(hostId);
      if (!host) return;
      var m = (document.getElementById(hostId + "_method") || {}).value || "";
      var s = (document.getElementById(hostId + "_scene") || {}).value || "";
      var c = (document.getElementById(hostId + "_cnt") || {}).value || 1;
      if (!m.trim()) { toastSafe("请先填用上的方法"); return; }
      CHECKIN.add({ method: m, scene: s, count: c });
      CHECKIN.render(host, host._after);
      if (typeof host._after === "function") host._after();
      toastSafe("✅ 已记一条学以致用打卡（本周 " + CHECKIN.weekCount() + " 条）");
    }
  };
  window.SOP_CHECKIN = CHECKIN;

  /* 供各页显式调用：把金句卡片塞进空白欢迎区 */
  window.sopMountWelcomeQuote = function (hostIdOrEl, ctrl) {
    var host = typeof hostIdOrEl === "string" ? document.getElementById(hostIdOrEl) : hostIdOrEl;
    if (!host) return null;
    if (host.querySelector && host.querySelector(".sop-quote-card")) return null;
    return Quote.render(host, ctrl !== false);
  };
})();
