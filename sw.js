/* sw.js - 纯静态 PWA 离线缓存（台账 + 精读页）
   ── 缓存名随 version.js 的 APP_VERSION 自动更新：版本一改，旧缓存自动清掉
   ── 导航请求：先网络（限时 4s），失败/超时立刻走缓存 → 弱网、离线都不会空等
   ── 同源静态资源：缓存优先 + 后台静默更新（改完代码配合 version.js 换版本号即可生效）
   ── 跨域请求（书源 CDN / AI 接口）：一律直通，不缓存、不拦截，避免破坏在线功能 */
importScripts("./version.js");

var V = (self.APP_VERSION || "0");
var CACHE = "sop-shell-" + V;
var SHELL = [
  "./",
  "./index.html",
  "./reader.html",
  "./mao_method.html",
  "./mao_method_ai.js",
  /* 注意：mao_kb.json（4MB）故意不放进预缓存清单 —— 页面自己用 Cache Storage 存一份就够了，
     放进 install 会让 Service Worker 首次安装再下一遍同样的文件，白白多耗流量 */
  "./style.css",
  "./version.js",
  "./sop_boot.js",
  "./mao_quotes.js",
  "./app.js",
  "./kb_mem.js",
  "./ai_router.js",
  "./ai_core.js",
  "./ai_scan.js",
  "./ai_chat.js",
  "./reader_bridge.js",
  "./reader.js",
  "./worker_zhipu.js",
  "./manifest.json",
  /* V16.31：PWA 图标也进预缓存 —— 离线时加主屏幕 / 启动画面照样有图标
     V16.32：图标换成「造」字纸卷图，另加一份 maskable 版本（内容缩到 80%，留足裁切余量） */
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon-180.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* 逐个缓存，单个失败（例如某文件改名）不影响整体安装 */
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf("sop-shell-") === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
});

function timeout(ms) {
  return new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* 跨域：直通网络，绝不拦截（书源、AI 接口、代理） */
  if (url.origin !== self.location.origin) return;

  /* 页面导航：网络优先（4 秒上限）+ 缓存兜底 */
  if (req.mode === "navigate") {
    e.respondWith(
      Promise.race([fetch(req), timeout(4000)]).then(function (r) {
        if (r && r.ok) {
          var cp = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, cp); });
        }
        return r;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match("./index.html") || caches.match("./reader.html");
        });
      })
    );
    return;
  }

  /* 同源静态资源：缓存优先 + 后台更新 */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) {
        if (r && r.ok) {
          var cp = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, cp); });
        }
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
