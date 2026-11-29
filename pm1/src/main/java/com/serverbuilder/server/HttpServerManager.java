package com.serverbuilder.server;

import com.serverbuilder.utils.*;
import io.javalin.Javalin;
import java.nio.file.*;
import java.util.concurrent.ConcurrentHashMap;

/** Read-only file server. Canonical paths block both traversal and symlink escapes. */
public final class HttpServerManager implements AutoCloseable {
    private Javalin app;
    private final Logger log;
    private final ConcurrentHashMap<String,Long> visitors = new ConcurrentHashMap<>();
    public HttpServerManager(Logger log) { this.log = log; }
    public static Path safePath(Path root, String requested) throws Exception {
        Path canonicalRoot = root.toRealPath();
        Path result = canonicalRoot.resolve(requested.replaceFirst("^/+", "")).normalize().toRealPath();
        if (!result.startsWith(canonicalRoot)) throw new SecurityException("دسترسی به این مسیر مجاز نیست");
        return result;
    }
    public synchronized void start(int port, Path folder) throws Exception {
        if (app != null) throw new IllegalStateException("سرور از قبل فعال است");
        NetworkUtils.validatePort(port);
        Path root = folder.toRealPath();
        if (!Files.isDirectory(root)) throw new IllegalArgumentException("پوشه معتبر انتخاب کنید");
        Javalin candidate = Javalin.create(c -> c.showJavalinBanner = false);
        io.javalin.http.Handler serve = ctx -> {
            visitors.put(ctx.ip(), System.currentTimeMillis());
            ctx.header("X-Content-Type-Options", "nosniff");
            ctx.header("Content-Security-Policy", "sandbox; default-src 'none'; style-src 'unsafe-inline'");
            try {
                Path file = safePath(root, java.net.URLDecoder.decode(ctx.path().replace("+", "%2B"), java.nio.charset.StandardCharsets.UTF_8));
                if (Files.isDirectory(file)) {
                    StringBuilder html = new StringBuilder("<!doctype html><html lang='fa' dir='rtl'><meta charset='utf-8'><title>فایل‌های اشتراکی</title><style>body{background:#101827;color:#e8eefc;font:18px sans-serif;max-width:850px;margin:60px auto;padding:20px}a{color:#71e7cd}li{padding:12px}</style><h1>فایل‌های اشتراکی</h1><ul>");
                    try (var files = Files.list(file)) {
                        files.sorted().limit(1000).forEach(p -> {
                            try {
                                if (!p.toRealPath().startsWith(root)) return;
                                String relative = root.relativize(p).toString().replace('\\','/');
                                String href = new java.net.URI(null,null,"/"+relative,null).toASCIIString();
                                html.append("<li><a href=\"").append(escape(href)).append("\">").append(escape(p.getFileName().toString())).append(Files.isDirectory(p)?" /":"").append("</a></li>");
                            } catch(Exception ignored) {}
                        });
                    }
                    ctx.html(html.append("</ul></html>").toString());
                } else if (Files.isRegularFile(file)) {
                    ctx.contentType("application/octet-stream");
                    ctx.header("Content-Disposition", "attachment; filename*=UTF-8''" + java.net.URLEncoder.encode(file.getFileName().toString(), java.nio.charset.StandardCharsets.UTF_8).replace("+","%20"));
                    ctx.result(Files.newInputStream(file));
                } else ctx.status(404);
            } catch (SecurityException e) { ctx.status(403).result("دسترسی غیرمجاز"); }
              catch (Exception e) { ctx.status(404).result("فایل پیدا نشد"); }
        };
        candidate.get("/", serve);
        candidate.get("/{path...}", serve);
        try { candidate.start("0.0.0.0",port); app = candidate; log.info("سرور فایل روی پورت " + port + " فعال شد"); }
        catch (Exception e) { candidate.stop(); throw e; }
    }
    private static String escape(String s) { return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace("\"","&quot;").replace("'","&#39;"); }
    /** HTTP is stateless: this is unique active IPs during the last 60 seconds, not sockets. */
    public int activeVisitors() { visitors.entrySet().removeIf(e -> e.getValue() < System.currentTimeMillis()-60000); return visitors.size(); }
    public synchronized boolean running() { return app != null; }
    @Override public synchronized void close() { if(app != null) { app.stop(); app = null; visitors.clear(); log.info("سرور فایل متوقف شد"); } }
}
