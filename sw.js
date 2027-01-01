/* sw.js - V16.45 纯静态 PWA 离线缓存（台账 + 精读页 + 方法论）
   ── 修复：
      1) SHELL 预缓存包含拆分出的 cloud_sync.js 与 pwa_ui.js
      2) 预缓存资源统一携带与 HTML 一致的 ?v= 参数，确保首屏即命中
      3) staleWhileRevalidate 兜底支持 ignoreSearch，消除因查询参数不一致导致的缓存失效
      4) netFirstDoc 安全处理导航请求，彻底杜绝部分机型构造异常
*/
importScripts("./version.js");

var V = (self.APP_VERSION || "0");
var CACHE = "sop-shell-" + V;
var CACHE_PREFIX = "sop-shell-";

var SHELL = [
  "./",
  "./index.html",
  "./reader.html",
  "./mao_method.html",
  "./version.js",
  "./manifest.json?v=" + V,
  "./style.css?v=" + V,
  "./sop_boot.js?v=" + V,
  "./mao_quotes.js?v=" + V,
  "./ai_router.js?v=" + V,
  "./app.js?v=" + V,
  "./cloud_sync.js?v=" + V,
  "./pwa_ui.js?v=" + V,
  "./kb_mem.js?v=" + V,
  "./ai_core.js?v=" + V,
  "./ai_scan.js?v=" + V,
  "./ai_chat.js?v=" + V,
  "./reader_bridge.js?v=" + V,
  "./reader.js?v=" + V,
  "./mao_method_ai.js?v=" + V,
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon-180.png"
];

var STATIC_RE = /\.(?:js|css|json|png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf)$/i;

function buildNoCacheReq(req) {
  try {
    return new Request(req.url, {
      method: "GET",
      cache: "no-cache",
      credentials: "same-origin",
      mode: "same-origin",
      redirect: "follow"
    });
  } catch (e) {
    return req;
  }
}

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () { return null; });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
});

function timeout(ms) {
  return new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); });
}

function netFirstDoc(req) {
  return Promise.race([fetch(buildNoCacheReq(req)), timeout(4000)]).then(function (r) {
    if (r && r.ok) {
      var cp = r.clone();
      caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
      return r;
    }
    throw new Error("bad status");
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return caches.match("./index.html", { ignoreSearch: true }).then(function (h1) {
        return h1 || caches.match("./reader.html", { ignoreSearch: true });
      });
    });
  });
}

function cacheFirstDoc(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(buildNoCacheReq(req)).then(function (r) {
      if (r && r.ok) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
      }
      return r;
    }).catch(function () { return null; });
    if (hit) return hit;
    return net.then(function (r) {
      return r || caches.match("./index.html", { ignoreSearch: true });
    });
  });
}

function staleWhileRevalidate(req) {
  return caches.match(req).then(function (hit) {
    if (!hit) {
      return caches.match(req, { ignoreSearch: true }).then(function (looseHit) {
        var net = fetch(buildNoCacheReq(req)).then(function (r) {
          if (r && r.ok) {
            var cp = r.clone();
            caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
          }
          return r;
        }).catch(function () { return null; });
        if (looseHit) return looseHit;
        return net.then(function (r) { return r || Response.error(); });
      });
    }
    fetch(buildNoCacheReq(req)).then(function (r) {
      if (r && r.ok) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
      }
    }).catch(function () {});
    return hit;
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }

  if (url.origin !== self.location.origin) return;
  try { if (req.headers.get("range")) return; } catch (err) {}
  if (url.pathname.indexOf("mao_kb.json") >= 0) return;

  if (req.mode === "navigate" || req.destination === "document" || /\.html?$/i.test(url.pathname)) {
    e.respondWith(cacheFirstDoc(req));
    return;
  }

  if (STATIC_RE.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
});