// --- START OF FILE sop_boot.js ---
/* sop_boot.js - V17.37 全站共用引导层（台账 index.html 与精读 reader.html 都加载）
   承担 4 件事：
   1) 页脚与标题版本号同步（来自 version.js 的唯一常量 APP_VERSION）
   2) 随机金句卡片（纯本地抽取：内嵌知识库抽句 → 记忆本摘录 → 代码内置精选集）
   3) 统一云同步内核 SOP_SYNC（含 aiRouter 配置指纹比对 + 轻量版本探测）
   4) Service Worker 离线缓存注册 + 自动填充压制 + 启动版本一致性自检
*/
(function () {
  "use strict";

  var VERSION = (typeof window !== "undefined" && window.APP_VERSION) ? window.APP_VERSION : "0";
  var KEY_FP_LOCAL = "sop_fp_local";
  var KEY_FP_BASE = "sop_fp_base";
  var KEY_FP_PBASE = "sop_fp_pbase";
  var KEY_CL_VER = "sop_cl_ver";
  var KEY_SB_FP_SEL = "sop_sb_fp_sel";
  var KEY_GIST_ETAG = "sop_gist_etag";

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

  /* ================= 1. 版本号同步 ================= */
  function mountFooter() {
    var old = document.getElementById("sopVerFoot");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var vt = document.getElementById("verBtn");
    if (vt) vt.textContent = "V" + VERSION + " ▾";
    var vn = document.getElementById("verTitleNum");
    if (vn) vn.textContent = "V" + VERSION;
  }

  /* ================= 2. 随机金句卡片 ================= */
  var Quote = {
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

  /* ================= 3. 统一云同步内核 ================= */
  function stableStringify(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
    var ks = Object.keys(v).sort();
    return "{" + ks.map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
  }
  function hashStr(s) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = (h1 ^ c) >>> 0; h1 = (h1 * 16777619) >>> 0;
      h2 = (h2 + c * (i + 7)) >>> 0; h2 = (h2 * 2246822519) >>> 0;
    }
    return h1.toString(36) + "-" + h2.toString(36) + "-" + s.length.toString(36);
  }

  var SYNC_FIELDS = ["sheets", "memories", "checkins", "aiCfgEnc", "aiRouter", "readerProgress", "readerBookmarks", "readerCfg", "wetChem", "defects", "chatSessions", "think", "paperPro"];

  /* ---- 判断力训练 think 数据块：收集 / 合并 / 写回（台账与训练页共用） ---- */
  var THINK_ARRAY_KEYS = ["sop_think_scene_log", "sop_think_logic_log", "sop_think_express_log", "sop_think_reviews", "sop_think_dialogue_log", "sop_think_speak_log", "sop_think_review_tombstones", "sop_think_coach_log", "sop_think_week_log", "sop_think_grow_log"];
  var THINK_OBJ_KEYS = ["sop_think_lessons", "sop_think_cases", "sop_think_mistakes", "sop_think_review_sched", "sop_think_models", "sop_think_leadership", "sop_think_grow"];
  var THINK_KEYS = THINK_ARRAY_KEYS.concat(THINK_OBJ_KEYS);
  function thinkClone(v) { try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; } }
  function thinkUid(p) { return (p || "tk") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8); }
  function thinkEntryKey(key, x) {
    if (!x || typeof x !== "object") return "raw:" + stableStringify(x);
    if (x.uid) return "uid:" + x.uid;
    if (key === "sop_think_reviews" || key === "sop_think_review_tombstones") {
      if (x.id) return "id:" + x.id;
      var c = {}; Object.keys(x).forEach(function (k) { if (k !== "updatedAt") c[k] = x[k]; });
      return "lg:" + hashStr(stableStringify(c));
    }
    return "json:" + stableStringify(x);
  }
  function thinkNormReview(x) {
    if (!x || typeof x !== "object") return x;
    var y = thinkClone(x);
    if (!y.id) y.id = thinkEntryKey("sop_think_reviews", y).slice(3);
    return y;
  }
  function mergeThinkArray(key, a, b) {
    var groups = {};
    [a, b].forEach(function (arr) {
      var counts = {};
      (Array.isArray(arr) ? arr : []).forEach(function (x) {
        if (key === "sop_think_reviews") x = thinkNormReview(x);
        var k = thinkEntryKey(key, x);
        counts[k] = (counts[k] || 0) + 1;
        var g = groups[k] || (groups[k] = { item: x, max: 0 });
        var t = (x && (x.updatedAt || x.ts)) || 0, gt = (g.item && (g.item.updatedAt || g.item.ts)) || 0;
        if (t >= gt) g.item = x;
        if (counts[k] > g.max) g.max = counts[k];
      });
    });
    var out = [];
    Object.keys(groups).forEach(function (k) {
      for (var i = 0; i < groups[k].max; i++) out.push(thinkClone(groups[k].item));
    });
    out.sort(function (x, y) {
      var dx = String((x && x.date) || ""), dy = String((y && y.date) || "");
      if (dx !== dy) return dx < dy ? -1 : 1;
      return (((x && (x.ts || x.updatedAt)) || 0) - ((y && (y.ts || y.updatedAt)) || 0));
    });
    return out;
  }
  function mergeThinkObj(key, a, b) {
    var out = {};
    [a, b].forEach(function (o) {
      if (!o || typeof o !== "object" || Array.isArray(o)) return;
      Object.keys(o).forEach(function (k) {
        var v = o[k], cur = out[k];
        if (cur === undefined) { out[k] = thinkClone(v); return; }
        if (key === "sop_think_lessons" || key === "sop_think_cases" || key === "sop_think_models" || key === "sop_think_leadership") {
          if (String(v) > String(cur)) out[k] = v;
        } else {
          var t = (v && v.updatedAt) || 0, ct = (cur && cur.updatedAt) || 0;
          if (t >= ct) out[k] = thinkClone(v);
        }
      });
    });
    return out;
  }
  function mergeThink(a, b) {
    var okA = a && typeof a === "object" && a.data && typeof a.data === "object";
    var okB = b && typeof b === "object" && b.data && typeof b.data === "object";
    if (!okA && !okB) return null;
    if (!okA) return thinkClone(b);
    if (!okB) return thinkClone(a);
    var data = {};
    THINK_ARRAY_KEYS.forEach(function (k) { data[k] = mergeThinkArray(k, a.data[k], b.data[k]); });
    THINK_OBJ_KEYS.forEach(function (k) { data[k] = mergeThinkObj(k, a.data[k], b.data[k]); });
    var tombs = {};
    (data.sop_think_review_tombstones || []).forEach(function (t) {
      if (t && t.id) tombs[t.id] = Math.max(tombs[t.id] || 0, t.deletedAt || 0);
    });
    data.sop_think_reviews = (data.sop_think_reviews || []).filter(function (x) {
      var d = x && tombs[x.id];
      return !(d && d >= ((x && x.updatedAt) || 0));
    });
    return { v: 1, updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0), data: data };
  }
  function collectThink() {
    var data = {}, has = false;
    THINK_ARRAY_KEYS.forEach(function (k) { var v = lsJson(k, []); data[k] = Array.isArray(v) ? v : []; if (data[k].length) has = true; });
    THINK_OBJ_KEYS.forEach(function (k) { var v = lsJson(k, {}); data[k] = (v && typeof v === "object" && !Array.isArray(v)) ? v : {}; if (Object.keys(data[k]).length) has = true; });
    var upd = Number(ls("sop_think_updated_at", "0")) || 0;
    if (!has && !upd) return null;
    return { v: 1, updatedAt: upd, data: data };
  }
  function applyThink(block) {
    if (!block || typeof block !== "object" || !block.data) return collectThink();
    var merged = mergeThink(collectThink(), block);
    if (!merged) return null;
    THINK_KEYS.forEach(function (k) { if (merged.data[k] !== undefined) setJson(k, merged.data[k]); });
    try { localStorage.setItem("sop_think_updated_at", String(merged.updatedAt || 0)); } catch (e) {}
    return merged;
  }
  function touchThink() {
    try {
      localStorage.setItem("sop_think_updated_at", String(Date.now()));
      localStorage.setItem("sop_think_dirty", "1");
    } catch (e) {}
  }


  /* ---- 造纸专业 paperPro 数据块：收集/合并/写回 ---- */
  var PAPER_ARR=["cases","handover","sops","checks","breaks","terms","shifts","stock","notes"];
  function collectPaper(){var v=lsJson("sop_paper_pro_v1",null);return (v&&typeof v==="object")?v:null;}
  function mergePaper(a,b){
    if(!a&&!b)return null; if(!a)return thinkClone(b); if(!b)return thinkClone(a);
    var out=thinkClone((b.updatedAt||0)>(a.updatedAt||0)?b:a);
    PAPER_ARR.forEach(function(k){var seen={},arr=[];
      [].concat(a[k]||[],b[k]||[]).forEach(function(x){var key=(x&&x.id)||stableStringify(x);var prev=seen[key];
        if(!prev){seen[key]=x;arr.push(x);}else if(((x&&x.ts)||0)>((prev&&prev.ts)||0)){arr[arr.indexOf(prev)]=x;seen[key]=x;}});
      arr.sort(function(x,y){return ((y&&y.ts)||0)-((x&&x.ts)||0);});out[k]=arr;});
    out.std=Object.assign({},a.std||{},b.std||{});
    Object.keys(out.std).forEach(function(g){out.std[g]=Object.assign({},(a.std||{})[g]||{},(b.std||{})[g]||{});});
    out.updatedAt=Math.max(a.updatedAt||0,b.updatedAt||0);return out;
  }
  function applyPaper(block){if(!block)return collectPaper();var m=mergePaper(collectPaper(),block);if(m)setJson("sop_paper_pro_v1",m);return m;}
  function touchPaper(){try{localStorage.setItem("sop_paper_dirty","1");}catch(e){}}

  var SOP_SYNC = {
    THINK_KEYS: THINK_KEYS,
    thinkUid: thinkUid,
    collectThink: collectThink,
    mergeThink: mergeThink,
    applyThink: applyThink,
    touchThink: touchThink,
    collectPaper: collectPaper,
    mergePaper: mergePaper,
    applyPaper: applyPaper,
    touchPaper: touchPaper,
    fp: function (obj) {
      var pick = {};
      SYNC_FIELDS.forEach(function (k) { if (obj && obj[k] !== undefined) pick[k] = obj[k]; });
      return hashStr(stableStringify(pick));
    },
    localFp: function () { return ls(KEY_FP_LOCAL, ""); },
    baseFp: function () { return ls(KEY_FP_BASE, ""); },
    markLocal: function (fp) { try { localStorage.setItem(KEY_FP_LOCAL, fp); } catch (e) {} },
    patchBase: function () { return ls(KEY_FP_PBASE, ""); },
    markPatchBase: function (fp) { try { localStorage.setItem(KEY_FP_PBASE, fp || ""); } catch (e) {} },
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
      if (opt && opt.ver) this.markVer(opt.prov || "", opt.ver);
    },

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

    _cache: null,
    cacheCloud: function (prov, data) {
      if (!prov || !data) return;
      this._cache = { prov: prov, data: data, ver: "", at: Date.now() };
    },
    cachedCloud: function (prov, ver) {
      var c = this._cache;
      if (!c || !c.data || c.prov !== prov) return null;
      if (!c.ver || !ver || c.ver !== ver) return null;
      if (Date.now() - c.at > 30 * 60 * 1000) return null;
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
      try {
        var etag = (lsJson(KEY_GIST_ETAG, {})[g.gistId]) || "";
        var hd = { "Authorization": "Bearer " + g.token };
        if (etag) hd["If-None-Match"] = etag;
        var r = await this.fetchT("https://api.github.com/gists/" + g.gistId + "?t=" + Date.now(), { headers: hd, cache: "no-store" }, 8000);
        if (r.status === 304 && etag) return { ok: true, prov: "gist", ver: "etag:" + etag };
        if (r.ok) {
          var ne = r.headers.get("etag") || "";
          if (ne) { var em = lsJson(KEY_GIST_ETAG, {}); em[g.gistId] = ne; setJson(KEY_GIST_ETAG, em); }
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
          if (et || lm) return { ok: true, prov: "rest", ver: "h:" + et + "|" + lm + "|" + cl };
          return { ok: false, prov: "rest", reason: "HEAD 未返回 ETag/Last-Modified" };
        }
      } catch (e) {}
      return { ok: false, prov: "rest", reason: "HEAD 探测不可用" };
    },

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

    pull: async function () {
      var c = this.sbCfg();
      if (c.url && c.key) {
        try {
          var ep = c.url + "/rest/v1/" + encodeURIComponent(c.table) + "?id=eq." + encodeURIComponent(c.docId) + "&select=payload";
          var r = await fetch(ep, { headers: this.sbHeaders(c.key) });
          if (r.ok) {
            var rows = await r.json();
            if (rows && rows[0] && rows[0].payload) {
              this.cacheCloud("supabase", rows[0].payload);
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
        this.cacheCloud("supabase", payload);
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

    decide: function (localFp, baseFp, cloudFp) {
      if (cloudFp && localFp === cloudFp) return "same";
      if (!baseFp) return cloudFp ? "first" : "upload";
      if (baseFp === localFp) return cloudFp && cloudFp !== baseFp ? "pull" : "same";
      if (cloudFp && baseFp === cloudFp) return "upload";
      if (cloudFp && cloudFp !== localFp) return "merge";
      return "upload";
    },

    syncPatch: async function (patch, opt) {
      opt = opt || {};
      if (!this.hasSb() && !this.hasGist()) return { action: "none", reason: "未配置云同步" };
      var localFp = this.fp(patch);
      var pbase = this.patchBase();
      var base = this.baseFp();
      var dirty = pbase ? pbase !== localFp : (base ? base !== localFp : true);
      var pk = Object.keys(patch || {});

      var pb = await this.probe();
      var probedData = (pb && pb.ok && pb.data) ? pb.data : null;
      if (probedData) this.cacheCloud(pb.prov, probedData);

      if (pb && pb.ok && pb.ver) {
        var bv = this.baseVer(pb.prov);
        if (bv && bv === pb.ver && !probedData) {
          if (!dirty) {
            this.markLocal(localFp);
            this.markPatchBase(localFp);
            return { action: "same", probeHit: true, fetched: false, prov: pb.prov, reason: "云端无变动，已跳过拉取" };
          }
          var baseBundle = this.cachedCloud(pb.prov, pb.ver);
          if (baseBundle || opt.fullBundle) {
            var up = Object.assign({}, baseBundle || {}, patch);
            if (patch.think || (baseBundle && baseBundle.think)) up.think = mergeThink(patch.think, baseBundle && baseBundle.think);
            await this.push(up);
            this.markLocal(this.fp(up));
            this.markPatchBase(localFp);
            await this.settleVer(pb.prov);
            return { action: "upload", probeHit: true, fetched: false, prov: pb.prov, reason: "探测命中·云端无变动，已上传本机修改" };
          }
        }
      }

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
        if (patch.think || cloudData.think) merged.think = mergeThink(patch.think, cloudData.think);
        await this.push(merged);
        this.markLocal(this.fp(merged));
        this.markPatchBase(this.patchFpOf(pk, merged));
        await this.settleVer(knownProv);
        return { action: "merge", data: merged, conflicts: conflicts, probeHit: false, fetched: true, reason: conflicts ? "两边都有改动，已按条目更新时间合并 " + conflicts + " 处" : "两边都有改动，已合并上传" };
      }
      var upObj = Object.assign({}, cloudData || {}, patch);
      if (patch.think || (cloudData && cloudData.think)) upObj.think = mergeThink(patch.think, cloudData && cloudData.think);
      await this.push(upObj);
      this.markLocal(localFp);
      this.markPatchBase(localFp);
      await this.settleVer(knownProv);
      return { action: "upload", probeHit: false, fetched: !!cloudData, reason: "仅本机有修改，已上传" };
    }
  };
  window.SOP_SYNC = SOP_SYNC;

  /* ================= 4. 自动填充压制 ================= */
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
  var SW_RELOAD_KEY = "sop_sw_reload_at";
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol === "file:") return;
    try {
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
        .catch(function () {});
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        try {
          if (!hadController) { hadController = true; return; }
          var done = "";
          try { done = localStorage.getItem(SW_RELOAD_KEY) || ""; } catch (e) {}
          if (done === VERSION) return;
          var ae = document.activeElement;
          if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(String(ae.tagName || ""))) return;
          try { localStorage.setItem(SW_RELOAD_KEY, VERSION); } catch (e) {}
          location.reload();
        } catch (e) {}
      });
    } catch (e) {}
  }

  /* ================= 5.1 启动版本一致性自检 ================= */
  var SOP_ENTRY = [
    { need: "ai_core.js",   label: "AI 同步开关 getAiSyncOpt", alive: function () { return typeof getAiSyncOpt === "function"; } },
    { need: "ai_router.js", label: "AI 总控 AIRouter",          alive: function () { return typeof AIRouter !== "undefined" && !!AIRouter && typeof AIRouter.openCenter === "function"; } },
    { need: "app.js",       label: "本地库 ensureDB",           alive: function () { return typeof ensureDB === "function"; } },
    { need: "app.js",       label: "本地库 initDB",             alive: function () { return typeof initDB === "function"; } }
  ];

  function hasScript(name) {
    try {
      var ss = document.getElementsByTagName("script");
      for (var i = 0; i < ss.length; i++) {
        if (String(ss[i].getAttribute("src") || "").indexOf(name) >= 0) return true;
      }
    } catch (e) {}
    return false;
  }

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
      x.type = "button"; x.textContent = "✕";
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
        if (!hasScript(it.need)) continue;
        var ok = false;
        try { ok = !!it.alive(); } catch (e) { ok = false; }
        if (!ok) miss.push(it.label);
      }
      if (miss.length) showVerWarn(miss);
    } catch (e) {}
  }

  function boot() {
    injectCSS();
    mountFooter();
    watchAutofill();
    registerSW();
    try { setTimeout(checkScriptVersion, 600); } catch (e) {}
    if (document.readyState === "complete") setTimeout(checkScriptVersion, 800);
    else window.addEventListener("load", function () { setTimeout(checkScriptVersion, 300); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* ================= 6. 共用样式 ================= */
  function injectCSS() {
    if (document.getElementById("sopBootCss")) return;
    var css = ''
      + '.sop-quote-card{background:linear-gradient(135deg,#fffdf7,#f5f1e8);border:1px solid #e2d9c5;border-left:4px solid #b45309;border-radius:10px;'
      + 'padding:12px 14px;margin:12px auto;max-width:620px;text-align:left;box-shadow:0 2px 10px rgba(15,23,42,.06)}'
      + '.sop-quote-card .sqc-mark{font-size:11px;color:#b45309;font-weight:700;margin-bottom:6px;letter-spacing:.5px}'
      + '.sop-quote-card .sqc-body{font-size:15px;line-height:1.8;color:#1f2937}'
      + '.sop-quote-card .sqc-foot{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px}'
      + '.sop-quote-card .sqc-src{font-size:12px;color:#64748b}'
      + '.sop-quote-card .sqc-btn{background:#fef3c7;border:1px solid #fcd34d;color:#92400e;font-size:11.5px;padding:3px 9px;border-radius:8px;cursor:pointer}'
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
      + '.sop-ck{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:9px;padding:9px 11px;margin-bottom:9px}'
      + '.sop-ck .ckh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;font-weight:700;color:#166534}'
      + '.sop-ck .ckn{background:#15803d;color:#fff;border-radius:10px;padding:1px 8px;font-size:11.5px}'
      + '.sop-ck .ckrow{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}'
      + '.sop-ck .ckrow input,.sop-ck .ckrow select{border:1px solid #cbd5e1;border-radius:6px;padding:4px 6px;font-size:12px;background:#fff;flex:1;min-width:100px}'
      + '.sop-ck .cklist{margin-top:7px;display:flex;flex-direction:column;gap:4px}'
      + '.sop-ck .ckitem{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#14532d;background:#fff;border:1px solid #dcfce7;border-radius:6px;padding:4px 7px}'
      + '.sop-ck .ckempty{font-size:12px;color:#4d7c0f}'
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
      + '@media (max-width:520px){.rdset-md{max-height:min(80vh,80dvh)}.rdset-hd{padding:9px 11px}.rdset-bd{padding-bottom:calc(20px + env(safe-area-inset-bottom))}}';
    var st = document.createElement("style");
    st.id = "sopBootCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function esc0(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function plain(s) {
    return String(s || "").replace(/[#*>`_~]/g, "").replace(/\s+/g, " ").trim();
  }
  var MEMCARD = {
    html: function (m, ops, extraTags) {
      var id = String(m.id || "");
      var body = String(m.content || m.body || m.note || "");
      var chars = plain(body).length;
      var sum = plain(body).slice(0, 58) + (chars > 58 ? "…" : "");
      var tTitle = plain(m.title || "未命名");
      var tCat = String(m.cat || m.category || "其他").trim();
      var tBook = String(m.book || "").trim();
      var tCh = String(m.chapter || "").trim();
      function inTitle(x) { return !!x && tTitle.indexOf(x) >= 0; }
      var catTag = inTitle(tCat) ? "" : '<span class="mem-tag">' + esc0(tCat) + "</span>";
      var bookTag = (tBook && !(inTitle(tBook) && (!tCh || inTitle(tCh))))
        ? '<span class="mem-tag" style="background:#e0f2fe;color:#0369a1">📖 ' + esc0(tBook) + (tCh ? " · " + esc0(tCh) : "") + "</span>" : "";
      var tags = catTag + (extraTags || "") + '<span class="mem-tag">' + esc0(m.date || "") + "</span>" + '<span class="mem-tag">' + chars + " 字</span>" + bookTag;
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
        '<input id="' + host.id + '_method" placeholder="用上的读书方法" />' +
        '<input id="' + host.id + '_scene" placeholder="用在哪个场景" />' +
        '<input id="' + host.id + '_cnt" type="number" min="1" value="1" style="max-width:76px" />' +
        '<button class="btn pm" style="flex-shrink:0" onclick="SOP_CHECKIN.submit(\'' + host.id + '\')">＋ 记一条</button>' +
        "</div>" +
        '<div class="cklist">' + (rows || '<div class="ckempty">本周还没记录。</div>') + "</div>";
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

  window.sopMountWelcomeQuote = function (hostIdOrEl, ctrl) {
    var host = typeof hostIdOrEl === "string" ? document.getElementById(hostIdOrEl) : hostIdOrEl;
    if (!host) return null;
    if (host.querySelector && host.querySelector(".sop-quote-card")) return null;
    return Quote.render(host, ctrl !== false);
  };
})();