/* version.js - 全站唯一版本源（单一 APP_VERSION 常量）
   ── 改版本只改下面这一行：
      1) index.html / reader.html 里所有脚本、样式的 ?v= 缓存参数由它统一注入（不再手写，杜绝漏改）
      2) 页脚版本号、版本历史弹层标题、Service Worker 缓存名 全部跟随
      3) 页脚只显示版本号（V16.24 起去掉「强制刷新」按钮，缓存更新交给 ?v= 与 Service Worker 自动处理）
   ── 注意：本文件本身不带 ?v= 参数，保证浏览器每次都会重新校验，其余资源才由它驱动 */
const APP_VERSION = "16.32";

/* 兼容多种运行环境：普通页面用 window，Service Worker 用 self（sw.js 会 importScripts 本文件） */
(function (g) {
  g.APP_VERSION = APP_VERSION;
  g.SOP_VERSION_LABEL = "V" + APP_VERSION;
  /* 版本历史里展示用 */
  g.sopVerText = function () { return "V" + APP_VERSION; };
})(typeof window !== "undefined" ? window : self);
