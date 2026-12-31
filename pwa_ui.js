// --- START OF FILE pwa_ui.js ---
/* pwa_ui.js - V16.37 移动端体验增强与 PWA 安装诊断模块
   ── 包含：
      1) 滚动锁 (sopScrollLock)
      2) 物理/侧滑返回键关弹窗 (sopBackClose)
      3) 空白页随机金句渲染
      4) 独立居中的 PWA 安装弹窗与 4 张图标真实像素自检 (192×192 / 512×512)
*/

/* ================= 1. 滚动锁 ================= */
(function sopScrollLock(){
  if(window.__sopScrollLock) return;
  var html=document.documentElement, body=document.body;
  var locked=false, lockY=0;
  function isPhone(){ return window.innerWidth<=900; }
  function modalOpen(){ return !!document.querySelector('.mbk:not(.hidden)'); }
  function drawerOpen(){ var mk=document.getElementById('sbMask'); return isPhone() && !!mk && mk.classList.contains('on'); }
  function moreOpen(){ var m=document.getElementById('moreMenu'); return !!m && !m.classList.contains('hidden'); }
  function need(){ return modalOpen()||drawerOpen()||moreOpen(); }
  function lock(){
    if(locked || !isPhone()) return;
    lockY = window.pageYOffset || html.scrollTop || 0;
    html.style.setProperty('--sop-lock-y', lockY+'px');
    html.classList.add('sop-scroll-lock'); body.classList.add('sop-scroll-lock'); locked=true;
  }
  function unlock(){
    if(!locked) return;
    html.classList.remove('sop-scroll-lock'); body.classList.remove('sop-scroll-lock');
    html.style.removeProperty('--sop-lock-y'); locked=false; window.scrollTo(0, lockY);
  }
  function sync(){ if(need()) lock(); else unlock(); }
  var syncPend=false;
  function syncSoon(){
    if(syncPend) return; syncPend=true;
    var r=function(){ syncPend=false; sync(); };
    if(window.requestAnimationFrame) window.requestAnimationFrame(r); else setTimeout(r,60);
  }
  var moAttr=new MutationObserver(function(){ syncSoon(); });
  function watch(el){ if(!el || el.__sopW) return; el.__sopW=1; moAttr.observe(el,{attributes:true,attributeFilter:['class','style']}); }
  function watchAll(){ var ls=document.querySelectorAll('.mbk,.more-menu,#sbMask'); for(var i=0;i<ls.length;i++) watch(ls[i]); }
  watchAll();
  new MutationObserver(function(muts){
    var added=false;
    for(var i=0;i<muts.length;i++){
      var ns=muts[i].addedNodes||[];
      for(var j=0;j<ns.length;j++){
        var n=ns[j]; if(n.nodeType!==1) continue;
        if(n.id==='sbMask'||n.id==='moreMenu'||(n.classList&&(n.classList.contains('mbk')||n.classList.contains('more-menu')))){ watch(n); added=true; }
        else if(n.querySelectorAll){ var inner=n.querySelectorAll('.mbk,.more-menu'); if(inner.length){ for(var k=0;k<inner.length;k++) watch(inner[k]); added=true; } }
      }
    }
    if(added) syncSoon();
  }).observe(body,{childList:true,subtree:true});
  document.addEventListener('click',function(){ setTimeout(sync,60); },true);
  window.addEventListener('resize',function(){ if(!isPhone()) unlock(); else sync(); });
  window.addEventListener('orientationchange',function(){ setTimeout(sync,350); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) unlock(); });
  sync();
  window.__sopScrollLock={lock:lock,unlock:unlock,sync:sync,isLocked:function(){return locked;},y:function(){return lockY;}};
})();

/* ================= 2. 物理/侧滑返回键关弹窗 ================= */
(function sopBackClose(){
  if(window.__sopBackClose) return;
  window.__sopBackClose=1;
  var stack=[], state={}, ign=0, ignAt=0;
  var scanPend=false;
  function scanSoon(){
    if(scanPend) return; scanPend=true;
    var r=function(){ scanPend=false; scan(); };
    if(window.requestAnimationFrame) window.requestAnimationFrame(r); else setTimeout(r,60);
  }
  var mo=new MutationObserver(function(){ scanSoon(); });
  function isVis(el){ return !!el && !el.classList.contains('hidden'); }
  function hasEntry(id){ for(var i=0;i<stack.length;i++) if(stack[i].id===id) return true; return false; }
  function guard(){ try{ if(!(history.state&&history.state.sopGuard)) history.pushState({sopGuard:1},''); }catch(e){} }
  function dropGuard(){
    try{
      if(history.state&&history.state.sopGuard){
        ign++; ignAt=Date.now();
        setTimeout(function(){ if(ign>0&&Date.now()-ignAt>=700) ign=0; },900);
        history.back();
      }
    }catch(e){}
  }
  function onOpen(id){ if(hasEntry(id)) return; stack.push({id:id}); guard(); }
  function onClose(id){
    var idx=-1; for(var i=stack.length-1;i>=0;i--){ if(stack[i].id===id){ idx=i; break; } }
    if(idx<0) return; stack.splice(idx,1); if(!stack.length) dropGuard();
  }
  function watch(el){ if(!el || el.__sopB) return; el.__sopB=1; mo.observe(el,{attributes:true,attributeFilter:['class','style']}); }
  function scan(){
    var es=document.querySelectorAll('.mbk');
    for(var i=0;i<es.length;i++){
      var el=es[i]; if(!el.id) continue; var v=isVis(el);
      if(state[el.id]===undefined){ state[el.id]=v; watch(el); if(v) onOpen(el.id); continue; }
      if(v===state[el.id]) continue; state[el.id]=v;
      if(v) onOpen(el.id); else onClose(el.id);
    }
  }
  for(var i=0;i<document.querySelectorAll('.mbk').length;i++) watch(document.querySelectorAll('.mbk')[i]);
  new MutationObserver(function(muts){
    var added=false;
    for(var i=0;i<muts.length;i++){
      var ns=muts[i].addedNodes||[];
      for(var j=0;j<ns.length;j++){
        var n=ns[j]; if(n.nodeType!==1) continue;
        if(n.classList && n.classList.contains('mbk')){ watch(n); added=true; }
        else if(n.querySelectorAll){ var inn=n.querySelectorAll('.mbk'); if(inner.length){ for(var k=0;k<inn.length;k++) watch(inn[k]); added=true; } }
      }
    }
    if(added) scanSoon();
  }).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('popstate',function(){
    if(ign>0){ ign--; return; }
    if(!stack.length) return;
    for(var i=stack.length-1;i>=0;i--){
      var el=document.getElementById(stack[i].id);
      if(el&&isVis(el)){ el.classList.add('hidden'); state[stack[i].id]=false; stack.splice(i,1); break; }
      stack.splice(i,1);
    }
    if(window.__sopScrollLock && window.__sopScrollLock.sync) setTimeout(window.__sopScrollLock.sync,0);
    if(stack.length) guard();
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key!=='Escape') return;
    for(var i=stack.length-1;i>=0;i--){
      var el=document.getElementById(stack[i].id);
      if(isVis(el)){ el.classList.add('hidden'); return; }
    }
  });
  scan();
  window.__sopBackClose={version:"2.0",stack:function(){return stack.slice();},open:function(){return stack.length;}};
})();

/* ================= 3. 空白页随机金句 ================= */
(function sopWelcomeQuote(){
  if(typeof window.rWs!=="function") return;
  var orig=window.rWs;
  window.rWs=function(){
    var res=orig.apply(this,arguments);
    try{
      var ws=document.getElementById("ws");
      var s=(typeof all!=="undefined")?all.find(function(x){return x.id===actId;}):null;
      if(ws&&!s&&typeof cView!=="undefined"&&cView!=="chat"){
        var box=ws.querySelector("#welcomeQuote");
        if(!box){ box=document.createElement("div"); box.id="welcomeQuote"; ws.appendChild(box); }
        if(window.sopMountWelcomeQuote) sopMountWelcomeQuote(box,true);
      }
    }catch(e){}
    return res;
  };
})();

/* ================= 4. PWA 安装弹窗与真实像素自检 ================= */
(function () {
  var deferred = null;
  var installed = false;

  function gid(id) { return document.getElementById(id); }
  function esc(s) { return s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function ua() { return navigator.userAgent || ""; }
  function isMobile() { return /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(ua()); }
  function isStandalone() {
    try {
      if (window.matchMedia) {
        if (matchMedia("(display-mode: standalone)").matches) return true;
        if (matchMedia("(display-mode: fullscreen)").matches) return true;
        if (matchMedia("(display-mode: minimal-ui)").matches) return true;
      }
    } catch (e) {}
    return navigator.standalone === true;
  }
  function isInstalled() { return installed || isStandalone(); }

  function detectBrowser() {
    var u = ua();
    if (/MicroMessenger/i.test(u)) return { id: "wechat", name: "微信内置浏览器", canPwa: false, tip: "微信禁止网页安装桌面应用。请点右上角「···」→「在浏览器中打开」，再用 Chrome / Edge / Safari 打开本页。" };
    if (/\bQQ\//i.test(u)) return { id: "qq", name: "QQ 内置浏览器", canPwa: false, tip: "QQ 内置浏览器不支持 PWA。请点右上角在系统浏览器（Chrome / Edge / Safari）中打开。" };
    if (/iPhone|iPad|iPod/i.test(u)) {
      var isIosSafari = /Safari/i.test(u) && !/CriOS|FxiOS|EdgiOS/i.test(u);
      return { id: "ios", name: isIosSafari ? "iPhone Safari" : "iOS 第三方浏览器", canPwa: true, tip: isIosSafari
        ? "iPhone 请点击 Safari 底部正中「分享 ⬆️」按钮 → 向下滑选「添加到主屏幕」→ 点右上角「添加」，即可作为独立 App 打开。"
        : "iPhone 上只有系统自带的 Safari 支持添加到主屏幕独立运行，请复制网址到 Safari 打开。" };
    }
    if (/Quark|UCBrowser|MQQBrowser|Baidu|MiuiBrowser|HuaweiBrowser|HeyTapBrowser|VivoBrowser|HonorBrowser/i.test(u)) {
      return { id: "cn", name: "国产内置浏览器", canPwa: false, tip: "小米/华为/OPPO/vivo/夸克/UC 等自带浏览器不支持标准 PWA 独立窗口，添加到桌面后仍会打开浏览器标签。请点下方「📋 复制本页网址」改用 Chrome 或 Edge 打开安装。" };
    }
    if (/EdgA|Edg\//i.test(u)) return { id: "edge", name: "Microsoft Edge", canPwa: true, tip: "Edge 支持安装：若未弹出安装框，点底部/右上角「≡ / ⋮」→「添加到手机 / 应用 → 安装」即可。" };
    if (/Chrome/i.test(u)) return { id: "chrome", name: "Google Chrome", canPwa: true, tip: "Chrome 支持安装：若未自动弹框，点右上角「⋮」→「添加到主屏幕 / 安装应用」→ 选「安装」（不是“创建快捷方式”）。" };
    return { id: "other", name: "移动浏览器", canPwa: true, tip: "建议使用 Chrome / Edge（安卓）或 Safari（苹果）打开本页安装。" };
  }

  function tip(msg) {
    try { if (typeof window.toast === "function") { window.toast(msg); return; } } catch (e) {}
    var box = gid("toastBox");
    if (box) { box.textContent = msg; box.classList.remove("hidden"); setTimeout(function () { box.classList.add("hidden"); }, 2600); }
  }

  function render() {
    var b = gid("btnInstall"), i = gid("btnPwaInfo");
    if (!b) return;
    var show = isInstalled() || !!deferred || isMobile();
    b.style.display = show ? "" : "none";
    if (i) i.style.display = show ? "" : "none";
    if (isInstalled()) {
      b.textContent = "✅ 已安装为应用";
      b.disabled = true; b.style.opacity = ".65"; b.style.cursor = "default";
    } else {
      b.textContent = deferred ? "📲 一键安装应用" : "📲 安装为应用";
      b.disabled = false; b.style.opacity = ""; b.style.cursor = "";
    }
  }

  function ensureModal() {
    var m = gid("pwaDiagM");
    if (m) return m;
    m = document.createElement("div");
    m.id = "pwaDiagM"; m.className = "mbk hidden"; m.style.zIndex = "1200";
    m.innerHTML = '<div class="md" style="max-width:620px">'
      + '<div class="mdh" style="background:linear-gradient(90deg,#1e3a5f,#0f766e)">'
      + '  <h3>📲 安装为独立应用与 PWA 自检</h3>'
      + '  <button class="mdc" onclick="cls(\'pwaDiagM\')">✕</button>'
      + '</div>'
      + '<div class="mdb">'
      + '  <div id="pwaDiagLine" class="mb ok" style="line-height:1.7">正在检测环境…</div>'
      + '  <div id="pwaDiagDetails" class="cbx" style="font-size:12.5px;line-height:1.75"></div>'
      + '  <div id="pwaHelp" class="cbx" style="background:#fffbeb;border-color:#fcd34d;font-size:12.5px;line-height:1.8"></div>'
      + '  <div style="display:flex;gap:7px;flex-wrap:wrap">'
      + '    <button class="btn a" id="pwaTryBtn" onclick="sopInstallApp(true)">📲 尝试唤起安装</button>'
      + '    <button class="btn p" onclick="sopCopyPageUrl()">📋 复制本页网址</button>'
      + '    <button class="btn" onclick="sopReregisterSw()">🔄 重新注册离线引擎</button>'
      + '  </div>'
      + '</div>'
      + '</div>';
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) cls("pwaDiagM"); });
    return m;
  }

  function chkIconDim(url, expW, expH) {
    return new Promise(function (resolve) {
      var img = new Image();
      var tm = setTimeout(function () { resolve({ ok: false, msg: "超时" }); }, 5000);
      img.onload = function () {
        clearTimeout(tm);
        var w = img.naturalWidth || 0, h = img.naturalHeight || 0;
        var match = (w === expW && h === expH);
        resolve({ ok: match, w: w, h: h, msg: match ? (w + "×" + h + " ✓") : ("实际 " + w + "×" + h + "（应为 " + expW + "×" + expH + "）") });
      };
      img.onerror = function () { clearTimeout(tm); resolve({ ok: false, msg: "文件缺失或 404" }); };
      img.src = url + "?t=" + Date.now();
    });
  }

  function refreshDiag() {
    ensureModal();
    var line = gid("pwaDiagLine"), det = gid("pwaDiagDetails"), help = gid("pwaHelp"), tryBtn = gid("pwaTryBtn");
    var br = detectBrowser(), saNow = isStandalone(), sec = !!window.isSecureContext;
    if (tryBtn) tryBtn.style.display = (deferred && !saNow) ? "" : "none";
    line.className = "mb " + (saNow ? "ok" : (br.canPwa && sec ? "ok" : "w"));
    line.innerHTML = saNow
      ? "✅ 当前已在 <strong>独立应用窗口（Standalone）</strong> 中运行！"
      : (deferred
        ? "⚡ 检测到系统已就绪！点击下方「📲 尝试唤起安装」或「📲 一键安装应用」即可安装。"
        : "当前浏览器：<strong>" + esc(br.name) + "</strong>（" + (sec ? "HTTPS 安全 ✓" : "⚠ 非 HTTPS，手机不允许安装") + "）");

    help.innerHTML = "<strong>📌 手机端安装方法：</strong><br>" + esc(br.tip) + "<br><span style='color:#64748b'>提示：如果之前在桌面添加过“网页快捷方式”，请先删掉旧图标，再用本页方式重新安装。</span>";
    det.textContent = "⏳ 正在核验清单、Service Worker 与 4 张图标真实像素…";

    var V = window.APP_VERSION || "";
    var pMf = fetch("manifest.json" + (V ? "?v=" + V : ""), { cache: "no-cache" })
      .then(function(r) {
        return r.ok ? r.json().then(function(j) {
          return { ok: !!(j && j.start_url && Array.isArray(j.icons)), icons: (j.icons || []).length, st: r.status };
        }).catch(function() { return { ok: false, st: r.status }; }) : { ok: false, st: r.status };
      })
      .catch(function() { return { ok: false, st: 0 }; });

    var pSw = (navigator.serviceWorker && navigator.serviceWorker.getRegistration)
      ? navigator.serviceWorker.getRegistration().catch(function() { return null; })
      : Promise.resolve(null);

    Promise.all([
      pMf, pSw,
      chkIconDim("icon-192.png", 192, 192),
      chkIconDim("icon-512.png", 512, 512),
      chkIconDim("icon-maskable-192.png", 192, 192),
      chkIconDim("icon-maskable-512.png", 512, 512)
    ]).then(function (a) {
      var mf = a[0], reg = a[1], i1 = a[2], i2 = a[3], i3 = a[4], i4 = a[5];
      var swCtl = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
      var swReg = !!(reg && (reg.active || reg.waiting || reg.installing));
      det.innerHTML = [
        "• 安全协议 (HTTPS)：<strong>" + (sec ? "是 ✓" : "否 ✗（file:// 或 HTTP 无法安装）") + "</strong>",
        "• manifest.json：<strong>" + (mf.ok ? ("有效 ✓（含 " + mf.icons + " 个图标）") : ("异常，状态 " + mf.st)) + "</strong>",
        "• 离线引擎 (SW)：<strong>" + (swReg ? "已注册 ✓" : "未注册 ✗") + "</strong> ｜ 页面接管：<strong>" + (swCtl ? "已接管 ✓" : "首次安装中（刷新一次即可）") + "</strong>",
        "• icon-192.png：<strong>" + esc(i1.msg) + "</strong>",
        "• icon-512.png：<strong>" + esc(i2.msg) + "</strong>",
        "• icon-maskable-192.png：<strong>" + esc(i3.msg) + "</strong>",
        "• icon-maskable-512.png：<strong>" + esc(i4.msg) + "</strong>"
      ].join("<br>");
    });
  }

  window.sopCopyPageUrl = function () {
    var u = location.href.split("#")[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(u).then(function() { tip("📋 网址已复制，请粘贴到 Chrome / Edge / Safari 打开"); }).catch(function() { prompt("请长按复制网址：", u); });
    } else prompt("请长按复制网址：", u);
  };

  window.sopReregisterSw = function () {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return tip("当前环境不支持离线引擎", 1);
    navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
      .then(function (r) { try { r.update(); } catch (e) {} tip("🔄 已触发离线引擎检查更新"); setTimeout(refreshDiag, 800); })
      .catch(function () { tip("离线引擎注册失败", 1); });
  };

  window.sopPwaDiag = function () {
    var m = ensureModal();
    m.classList.remove("hidden");
    refreshDiag();
  };

  window.sopInstallApp = function (fromModal) {
    if (isInstalled()) { tip("已经装好了，当前就在独立应用窗口中"); return; }
    if (deferred) {
      var ev = deferred; deferred = null;
      try {
        ev.prompt();
        ev.userChoice.then(function (c) {
          if (c && c.outcome === "accepted") { installed = true; render(); cls("pwaDiagM"); tip("✅ 安装已提交，桌面即将出现图标"); }
          else { render(); tip("已取消安装"); }
        }).catch(function () { render(); });
      } catch (e) { render(); if (!fromModal) sopPwaDiag(); }
      return;
    }
    sopPwaDiag();
  };

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    render();
  });
  window.addEventListener("appinstalled", function () {
    installed = true; deferred = null; render();
    try { cls("pwaDiagM"); } catch (e) {}
    tip("✅ 已安装为应用，可从桌面图标独立打开");
  });
  try {
    var mq = matchMedia("(display-mode: standalone)");
    if (mq.addEventListener) mq.addEventListener("change", render);
    else if (mq.addListener) mq.addListener(render);
  } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
  setTimeout(render, 800);
})();