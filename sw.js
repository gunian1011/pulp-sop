/* sw.js - V17.41 纯静态 PWA 离线缓存（台账 + 精读页 + 方法论 + 判断力训练）
   ── 修复：
      1) SHELL 预缓存包含拆分出的 cloud_sync.js 与 pwa_ui.js
      2) 预缓存资源统一携带与 HTML 一致的 ?v= 参数，确保首屏即命中
      3) staleWhileRevalidate 兜底支持 ignoreSearch，消除因查询参数不一致导致的缓存失效
      4) cacheFirstDoc 缓存优先打开页面，减少闪屏，后台更新缓存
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
  "./think.html",
  "./version.js",
  "./manifest.json?v=" + V,
  "./css/style.css?v=" + V,
  "./js/sop_boot.js?v=" + V,
  "./js/mao_quotes.js?v=" + V,
  "./js/ai_router.js?v=" + V,
  "./js/app.js?v=" + V,
  "./js/cloud_sync.js?v=" + V,
  "./js/pwa_ui.js?v=" + V,
  "./js/kb_mem.js?v=" + V,
  "./js/ai_core.js?v=" + V,
  "./js/ai_scan.js?v=" + V,
  "./js/ai_chat.js?v=" + V,
  "./js/reader_bridge.js?v=" + V,
  "./js/paper_pro.js?v=" + V,
  "./js/search_link.js?v=" + V,
  "./js/reader.js?v=" + V,
  "./js/mao_method_ai.js?v=" + V,
  "./js/think.js?v=" + V,
  "./js/think_grow.js?v=" + V,
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-192.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon-180.png"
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
  if (url.pathname.indexOf("js/mao_kb.json") >= 0) return;

  if (req.mode === "navigate" || req.destination === "document" || /\.html?$/i.test(url.pathname)) {
    e.respondWith(cacheFirstDoc(req));
    return;
  }

  if (STATIC_RE.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
});