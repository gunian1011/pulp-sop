// --- START OF FILE version.js ---
/* version.js - 全站唯一版本源（单一 APP_VERSION 常量）
   ── 改版本只改下面这一行：
      1) index.html / reader.html / mao_method.html 里所有脚本、样式的 ?v= 缓存参数由它统一注入
      2) 页脚版本号、版本历史弹层标题、Service Worker 缓存名 全部跟随
   ── 注意：本文件本身不带 ?v= 参数，保证浏览器每次都会重新校验，其余资源才由它驱动 */
const APP_VERSION = "16.39";

(function (g) {
  g.APP_VERSION = APP_VERSION;
  g.SOP_VERSION_LABEL = "V" + APP_VERSION;
  g.sopVerText = function () { return "V" + APP_VERSION; };
})(typeof window !== "undefined" ? window : self);