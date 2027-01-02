// --- START OF FILE version.js ---
/* version.js - 全站唯一版本源（单一 APP_VERSION 常量）
   ── 改版本时同步更新：
      1) 本行 APP_VERSION，以及 index.html / reader.html / mao_method.html 里脚本、样式的 ?v= 缓存参数（与本行一致）
      2) 页脚版本号、版本历史弹层标题、Service Worker 缓存名 全部跟随
   ── 注意：本文件本身不带 ?v= 参数，保证浏览器每次都会重新校验，其余资源才由它驱动 */
const APP_VERSION = "17.56";

(function (g) {
  g.APP_VERSION = APP_VERSION;
  g.SOP_VERSION_LABEL = "V" + APP_VERSION;
  g.sopVerText = function () { return "V" + APP_VERSION; };
})(typeof window !== "undefined" ? window : self);