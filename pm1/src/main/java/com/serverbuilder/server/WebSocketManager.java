package com.serverbuilder.server;

import com.serverbuilder.db.DatabaseManager;
import com.serverbuilder.messenger.ChatServer;
import com.serverbuilder.utils.*;
import io.javalin.Javalin;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** HTTP and WebSocket share one port, so ngrok exposes both securely with wss. */
public final class WebSocketManager implements AutoCloseable {
    private Javalin app;
    private final ChatServer chat;
    private final Logger log;
    private final Map<String,Long> uploads = new ConcurrentHashMap<>();
    public WebSocketManager(DatabaseManager db, Logger log) { chat=new ChatServer(db,log); this.log=log; }
    public synchronized void start(int port,Path storage) throws Exception {
        if(app!=null) throw new IllegalStateException("پیام‌رسان از قبل فعال است");
        NetworkUtils.validatePort(port); Files.createDirectories(storage);
        Path root=storage.toRealPath();
        Javalin candidate=Javalin.create(c->{
            c.showJavalinBanner=false; c.http.maxRequestSize=6_000_000L;
            c.jetty.modifyWebSocketServletFactory(factory -> factory.setMaxTextMessageSize(16_384));
        });
        candidate.before(ctx->{ ctx.header("X-Content-Type-Options","nosniff"); ctx.header("Referrer-Policy","no-referrer"); });
        candidate.get("/",ctx->ctx.redirect("/chat"));
        candidate.get("/chat",ctx->{
            try(var in=getClass().getResourceAsStream("/html/chat.html")) {
                if(in==null) throw new IllegalStateException("صفحه چت یافت نشد");
                ctx.html(new String(in.readAllBytes(),StandardCharsets.UTF_8));
            }
        });
        candidate.get("/fonts/vazirmatn.ttf",ctx->{ctx.contentType("font/ttf");ctx.result(Objects.requireNonNull(getClass().getResourceAsStream("/fonts/Vazirmatn.ttf")));});
        candidate.post("/api/upload",ctx->{
            if(!chat.validTicket(ctx.header("X-Upload-Ticket"))) {ctx.status(401).result("ابتدا به چت متصل شوید");return;}
            long now=System.currentTimeMillis();
            uploads.entrySet().removeIf(e->e.getValue()<now-60000);
            Long last=uploads.putIfAbsent(ctx.ip(),now);
            if(last!=null && now-last<3000) {ctx.status(429).result("بین بارگذاری‌ها ۳ ثانیه صبر کنید");return;}
            uploads.put(ctx.ip(),now);
            var file=ctx.uploadedFile("file");
            if(file==null || file.size()>5_000_000 || file.size()==0) {ctx.status(400).result("حجم فایل باید کمتر از ۵ مگابایت باشد");return;}
            // Random names and attachment disposition prevent executable uploads and path injection.
            String ext=file.extension().toLowerCase(Locale.ROOT).replaceFirst("^\\.", "");
            if(!Set.of("png","jpg","jpeg","gif","webp","pdf","txt","zip").contains(ext)) {ctx.status(400).result("نوع مجاز: تصویر، PDF، TXT، ZIP");return;}
            String id=UUID.randomUUID()+"."+ext;
            try(var in=file.content()) {Files.copy(in,root.resolve(id));}
            String url="/uploads/"+id; chat.attachment(url); ctx.json(Map.of("url",url));
        });
        candidate.get("/uploads/{id}",ctx->{
            String id=ctx.pathParam("id");
            if(!id.matches("[a-f0-9-]{36}\\.(png|jpg|jpeg|gif|webp|pdf|txt|zip)")) {ctx.status(404);return;}
            Path file=root.resolve(id);
            if(!Files.isRegularFile(file)) {ctx.status(404);return;}
            String ext=id.substring(id.lastIndexOf('.')+1);
            ctx.contentType(switch(ext) {case "png"->"image/png";case "jpg","jpeg"->"image/jpeg";case "gif"->"image/gif";case "webp"->"image/webp";default->"application/octet-stream";});
            if(!Set.of("png","jpg","jpeg","gif","webp").contains(ext)) ctx.header("Content-Disposition","attachment; filename=" + id);
            ctx.header("Content-Security-Policy","sandbox; default-src 'none'"); ctx.result(Files.newInputStream(file));
        });
        candidate.ws("/ws",ws->{ws.onConnect(chat::connected);ws.onMessage(chat::received);ws.onClose(chat::disconnected);ws.onError(ctx->chat.disconnected(ctx));});
        try {candidate.start("0.0.0.0",port);app=candidate;log.info("پیام‌رسان روی پورت "+port+" فعال شد");}
        catch(Exception e) {candidate.stop();throw e;}
    }
    public int users() {return chat.count();}
    public synchronized boolean running() {return app!=null;}
    @Override public synchronized void close() {if(app!=null) {chat.close();app.stop();app=null;uploads.clear();log.info("پیام‌رسان متوقف شد");}}
}
