// Server-side helper that renders an HTML shell which boots the browser PHP
// runtime (php-wasm) and executes a project's PHP entry point on the visitor's
// device. No PHP server or external host is involved.

import type { PhpFile } from "@/lib/php-runtime";

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

export function phpShellHtml(files: PhpFile[], scriptPath: string): string {
  const data = safeJson({ files, scriptPath });
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>اجرای PHP</title>
<style>
  html,body{height:100%;margin:0}
  body{font-family:system-ui;background:#0b0913;color:#eee;display:grid;place-items:center}
  .box{text-align:center;max-width:640px;padding:2rem}
  h1{font-size:2rem;background:linear-gradient(90deg,#a855f7,#ec4899,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}
  .spinner{width:36px;height:36px;margin:1rem auto;border:3px solid rgba(255,255,255,.15);border-top-color:#a855f7;border-radius:50%;animation:spin 1s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  pre{text-align:left;direction:ltr;background:#11141f;padding:1rem;border-radius:12px;overflow:auto;max-height:50vh;font-size:.8rem}
  a{color:#a855f7}
</style>
</head>
<body>
<div class="box" id="boot">
  <h1>در حال اجرای PHP</h1>
  <div class="spinner"></div>
  <p>مفسر PHP در مرورگر شما بارگذاری می‌شود…</p>
</div>
<script id="php-data" type="application/json">${data}</script>
<script>
(async function () {
  var boot = document.getElementById("boot");
  function fail(err) {
    var msg = (err && (err.stack || err.message)) || String(err);
    boot.innerHTML = '<h1>خطا در اجرای PHP</h1><pre>' +
      msg.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</pre>' +
      '<p><a href="/">بازگشت</a></p>';
  }
  try {
    var mod = await import("/php/php-wasm.js");
    var payload = JSON.parse(document.getElementById("php-data").textContent);
    var files = payload.files || [];
    var scriptPath = payload.scriptPath;
    var runtime = await mod.loadWebRuntime("8.5");
    var php = new mod.PHP(runtime);
    var dirs = {};
    function ensureDir(path) {
      var parts = path.split("/");
      var acc = "/app";
      for (var i = 0; i < parts.length - 1; i++) {
        acc += "/" + parts[i];
        if (!dirs[acc]) { dirs[acc] = true; try { php.mkdir(acc); } catch (e) {} }
      }
    }
    for (var i = 0; i < files.length; i++) {
      var rel = String(files[i].path || "").replace(/^\\/+/, "");
      if (!rel) continue;
      ensureDir(rel);
      php.writeFile("/app/" + rel, files[i].content || "");
    }
    var res = await php.runStream({ scriptPath: "/app/" + String(scriptPath).replace(/^\\/+/, "") });
    var out = await res.stdoutText;
    var err = await res.stderrText;
    if (err && err.trim()) console.error(err);
    document.open();
    document.write(out || "");
    document.close();
  } catch (e) {
    fail(e);
  }
})();
</script>
</body>
</html>`;
}