/* بوابة التطبيق: المنصة تفتح جوه التطبيق بس، وأي متصفح يروح لصفحة التحميل */
(function () {
  var ua = navigator.userAgent || "";
  var appToken = /OnlineExamsApp/i.test(ua);
  var webview = /;\s*wv\)/i.test(ua);
  var inAppBrowser = /Telegram|FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|WhatsApp|MicroMessenger/i.test(ua);
  var app = appToken || (webview && !inAppBrowser);
  window.__oeIsApp = app;
  var file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var isDownload = (file === "" || file === "index.html" || file === "download.html");
  if (file === "admin.html") return;
  if (app && isDownload) { location.replace("5-student.html"); return; }
  if (!app && !isDownload) { location.replace("index.html"); }
})();
