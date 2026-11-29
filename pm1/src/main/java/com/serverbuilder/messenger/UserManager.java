package com.serverbuilder.messenger;

import io.javalin.websocket.WsContext;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public final class UserManager {
    public static final Set<String> ROOMS = Set.of("general", "design", "developers");
    public static final class User {
        public final WsContext socket;
        public String name = "مهمان", avatar = "🚀", room = "general";
        private long window = System.currentTimeMillis();
        private int count;
        public User(WsContext socket) { this.socket = socket; }
        public synchronized boolean allow() {
            long now = System.currentTimeMillis();
            if (now-window > 10000) { window=now; count=0; }
            return ++count <= 15;
        }
    }
    private final Map<String,User> users = new ConcurrentHashMap<>();
    public User add(WsContext ctx) { User u = new User(ctx); users.put(ctx.sessionId(),u); return u; }
    public User get(WsContext ctx) { return users.get(ctx.sessionId()); }
    public User remove(WsContext ctx) { return users.remove(ctx.sessionId()); }
    public Collection<User> all() { return users.values(); }
    public int count() { return users.size(); }
    public void clear() { users.clear(); }
}
