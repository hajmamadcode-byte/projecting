package com.serverbuilder.messenger;

import com.fasterxml.jackson.databind.*;
import com.serverbuilder.db.DatabaseManager;
import com.serverbuilder.utils.Logger;
import io.javalin.websocket.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** Server-authoritative identity, room membership, payload validation and rate limits. */
public final class ChatServer {
    private final DatabaseManager db;
    private final Logger log;
    private final UserManager users = new UserManager();
    private final ObjectMapper json = new ObjectMapper();
    private final Set<String> attachments = ConcurrentHashMap.newKeySet();
    private final Map<String,Long> tickets = new ConcurrentHashMap<>();
    public ChatServer(DatabaseManager db, Logger log) { this.db=db; this.log=log; }
    public int count() { return users.count(); }
    public boolean validTicket(String ticket) { if (ticket == null) return false; Long expiry=tickets.get(ticket); return expiry!=null && expiry>System.currentTimeMillis(); }
    public void attachment(String path) { attachments.add(path); }
    public void connected(WsConnectContext ctx) {
        if(users.count()>=200) { ctx.closeSession(1013,"ظرفیت تکمیل است"); return; }
        users.add(ctx);
        tickets.entrySet().removeIf(e -> e.getValue()<System.currentTimeMillis());
        String ticket=UUID.randomUUID().toString(); tickets.put(ticket,System.currentTimeMillis()+86400000);
        send(ctx,Map.of("type","welcome","ticket",ticket));
        log.info("کاربر جدید به پیام‌رسان متصل شد");
    }
    public synchronized void received(WsMessageContext ctx) {
        var u=users.get(ctx);
        if(u==null) return;
        if(!u.allow()) { send(ctx,Map.of("type","error","message","کمی آهسته‌تر؛ حداکثر ۱۵ درخواست در ۱۰ ثانیه")); return; }
        try {
            if(ctx.message().length()>6000) throw new IllegalArgumentException("پیام بیش از حد طولانی است");
            JsonNode n=json.readTree(ctx.message());
            String type=n.path("type").asText();
            if(type.equals("join")) {
                String room=n.path("room").asText("general"), name=n.path("username").asText("مهمان").strip();
                String avatar=n.path("avatar").asText("🚀");
                if(!UserManager.ROOMS.contains(room) || name.isBlank() || name.length()>32 || !List.of("🚀","🌙","💎","🎨","👾","🌿").contains(avatar)) throw new IllegalArgumentException("نام یا اتاق معتبر نیست");
                u.room=room; u.name=name; u.avatar=avatar;
                send(ctx,Map.of("type","history","messages",db.messages(room),"room",room)); presence();
            } else if(type.equals("message")) {
                String text=n.path("text").asText("").strip(), kind=n.path("kind").asText("text");
                if(text.isEmpty() || text.length()>4000) throw new IllegalArgumentException("متن باید بین ۱ و ۴۰۰۰ نویسه باشد");
                if(!kind.equals("text") && !(kind.equals("file") && attachments.contains(text))) throw new IllegalArgumentException("پیوست معتبر نیست؛ دوباره بارگذاری کنید");
                ChatMessage m=new ChatMessage(UUID.randomUUID().toString(),u.room,u.name,u.avatar,text,kind,System.currentTimeMillis());
                db.save(m); broadcast(u.room,Map.of("type","message","message",m));
            } else throw new IllegalArgumentException("درخواست ناشناخته");
        } catch(IllegalArgumentException e) { send(ctx,Map.of("type","error","message",e.getMessage())); }
          catch(Exception e) { log.error("خطا در ذخیره پیام"); send(ctx,Map.of("type","error","message","ارسال پیام ناموفق بود")); }
    }
    public synchronized void disconnected(WsContext ctx) { users.remove(ctx); presence(); }
    private void presence() {
        for(String room:UserManager.ROOMS) broadcast(room,Map.of("type","users","users",users.all().stream().filter(u->u.room.equals(room)).map(u->Map.of("name",u.name,"avatar",u.avatar)).toList()));
    }
    private void broadcast(String room,Object event) { for(var u:users.all()) if(u.room.equals(room)) send(u.socket,event); }
    private void send(WsContext ctx,Object event) { try { ctx.send(json.writeValueAsString(event)); } catch(Exception ignored) {} }
    public void close() { for(var u:users.all()) u.socket.closeSession(1001,"سرور متوقف شد"); users.clear(); tickets.clear(); attachments.clear(); }
}
