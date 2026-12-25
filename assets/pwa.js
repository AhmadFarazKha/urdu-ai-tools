// PWA: register service worker + install prompt (Android/Chrome + iPhone guidance)
(function () {
  var inTools = location.pathname.indexOf("/tools/") !== -1;
  var prefix = inTools ? "../" : "./";
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(prefix + "sw.js").catch(function () {});
    });
  }
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e; showBtn();
  });
  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  function showBtn() {
    if (isStandalone() || document.getElementById("pwaInstallBtn")) return;
    var b = document.createElement("button");
    b.id = "pwaInstallBtn"; b.type = "button";
    b.textContent = "📲 Install App — ایپ انسٹال کریں";
    b.setAttribute("style", "position:fixed;bottom:18px;inset-inline-end:18px;z-index:9999;background:linear-gradient(135deg,#047857,#0d9488);color:#fff;border:0;border-radius:999px;padding:12px 20px;font-weight:800;box-shadow:0 10px 30px rgba(4,120,87,.45);cursor:pointer;font-size:15px");
    b.onclick = function () {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; b.remove(); }); }
      else if (isIOS()) { alert("iPhone: tap Share ⎙ then 'Add to Home Screen'.\nآئی فون: Share دبائیں، پھر 'Add to Home Screen' منتخب کریں۔"); }
      else { alert("Open browser menu ⋮ and choose 'Install app' / 'Add to Home screen'.\nبراؤزر مینو سے 'Install app' منتخب کریں۔"); }
    };
    document.body.appendChild(b);
  }
  // iOS has no beforeinstallprompt: show guidance button after short delay
  if (isIOS() && !isStandalone()) setTimeout(showBtn, 2500);
  window.addEventListener("appinstalled", function () {
    var b = document.getElementById("pwaInstallBtn"); if (b) b.remove();
  });
})();
