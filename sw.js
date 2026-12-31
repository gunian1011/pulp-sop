/* sw.js - 纯静态 PWA 离线缓存（台账 + 精读页）
   ── 缓存名随 version.js 的 APP_VERSION 走：版本一改，旧缓存整体作废，install 会整批重新拉一遍，
      这是「同一版本内的文件必然成套」的根防线
   ── 页面导航 / HTML：网络优先（限时 4 秒，且绕开 HTTP 缓存拿最新 HTML），失败或超时立刻走缓存
   ── JS / CSS 等静态资源：先给缓存（秒开）+ 后台静默更新（no-cache 校验，多半 304，省流量）
   ── 装好即 skipWaiting()，activate 时 clients.claim() 接管已开着的页面；
      页面侧收到 controllerchange 会自动刷新一次（见 sop_boot.js），尽量不留半新半旧
   ── 跨域请求（书源 CDN / AI 接口）：一律直通，不缓存、不拦截，避免破坏在线功能
   ── 安全性：每个请求最多一次网络、一次写缓存，全程没有重试循环、没有自我递归 fetch */
importScripts("./version.js");

var V = (self.APP_VERSION || "0");
var CACHE = "sop-shell-" + V;
/* V16.33：缓存名带版本号，配合下面 activate 里的清理，做到「换版本 = 换一套缓存」 */
var CACHE_PREFIX = "sop-shell-";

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
     V16.32：图标换成「造」字纸卷图，另加一份 maskable 版本（内容缩到 80%，留足裁切余量）
     V16.35：再补一张 192 的 maskable —— 部分浏览器只按 192 判断可安装性 */
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon-180.png"
];


/* 只有这些后缀的同源静态资源才进缓存；HTML 走导航分支，视频等大文件一律直通 */
var STATIC_RE = /\.(?:js|css|json|png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf)$/i;

/* Request 的 cache 模式改写在个别模式下会被规范拒绝（典型是 mode="navigate"），
   所以先按原请求改写，不行再用 URL 重建一份（同源 GET，凭证照带），都不行就退回原请求，绝不抛错 */
function withCacheMode(req, mode) {
  try { return new Request(req, { cache: mode }); } catch (e) {
    try {
      return new Request(req.url, { cache: mode, credentials: req.credentials || "same-origin", mode: "same-origin" });
    } catch (e2) { return req; }
  }
}

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* 逐个缓存，单个失败（例如某文件改名）不影响整体安装；cache:"reload" 保证不拿 HTTP 旧缓存 */
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () { return null; });
      }));
    }).then(function () {
      return self.skipWaiting();   /* 装好立刻接管，不等所有页面关掉 */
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
      return self.clients.claim();  /* 接管已经开着的页面，配合页面侧 controllerchange 刷新 */
    })
  );
});

self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
});

function timeout(ms) {
  return new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); });
}

/* 页面导航 / HTML 文档：先网络（4 秒上限），拿不到就走缓存 —— 弱网、离线都不空等 */
function netFirstDoc(req) {
  return Promise.race([fetch(withCacheMode(req, "reload")), timeout(4000)]).then(function (r) {
    if (r && r.ok) {
      var cp = r.clone();
      caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
    }
    return r;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      /* 再兜：任意一份首页 / 精读页，总比浏览器的断网页强 */
      return caches.match("./index.html").then(function (h1) {
        return h1 || caches.match("./reader.html");
      });
    });
  });
}

/* JS / CSS：有缓存先给缓存，同时后台更新；两者互不阻塞 */
function staleWhileRevalidate(req) {
  return caches.match(req).then(function (hit) {
    var net = fetch(withCacheMode(req, "no-cache")).then(function (r) {
      if (r && r.ok) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { return c.put(req, cp); }).catch(function () {});
      }
      return r;
    }).catch(function () { return null; });
    if (hit) return hit;                       /* 命中缓存 → 立即返回，后台那次更新照跑 */
    return net.then(function (r) {
      if (r) return r;
      /* 首次就没网：忽略 ?v= 再找一份旧的，能跑总比白屏强（页面自检会提示版本不一致） */
      return caches.match(req, { ignoreSearch: true }).then(function (h2) {
        return h2 || Response.error();
      });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* 跨域：直通网络，绝不拦截（书源、AI 接口、代理） */
  if (url.origin !== self.location.origin) return;

  /* 分片请求（音视频拖进度等）直通，缓存分片没意义还会拖慢 */
  try { if (req.headers.get("range")) return; } catch (err) {}

  /* mao_kb.json 有 4MB，由页面自己用 Cache Storage 存一份，SW 不再囤第二份 */
  if (url.pathname.indexOf("mao_kb.json") >= 0) return;

  /* ① 页面导航 / HTML：网络优先 + 缓存兜底 */
  if (req.mode === "navigate" || req.destination === "document" || /\.html?$/i.test(url.pathname)) {
    e.respondWith(netFirstDoc(req));
    return;
  }

  /* ② JS / CSS 等静态资源：先给缓存，同时后台更新 */
  if (STATIC_RE.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(req));
    return;
  }

  /* ③ 其余同源请求（视频、下载等）：不拦截、不缓存，避免把大文件塞进 Cache Storage */
});
