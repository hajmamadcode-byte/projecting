package com.serverbuilder.db;

import com.serverbuilder.messenger.ChatMessage;
import java.nio.file.*;
import java.sql.*;
import java.util.*;

/** Single synchronized connection: JDBC operations never run on the JavaFX thread. */
public final class DatabaseManager implements AutoCloseable {
    private final Connection connection;
    public DatabaseManager(Path path) throws Exception {
        Files.createDirectories(path.toAbsolutePath().getParent());
        connection = DriverManager.getConnection("jdbc:sqlite:" + path.toAbsolutePath());
        try (Statement s = connection.createStatement()) {
            s.execute("PRAGMA journal_mode=WAL"); s.execute("PRAGMA busy_timeout=5000");
            s.execute("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
            s.execute("CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, room TEXT NOT NULL, username TEXT NOT NULL, avatar TEXT NOT NULL, text TEXT NOT NULL, kind TEXT NOT NULL, time INTEGER NOT NULL)");
            s.execute("CREATE INDEX IF NOT EXISTS message_room_time ON messages(room,time)");
            s.execute("CREATE TABLE IF NOT EXISTS sessions (id INTEGER PRIMARY KEY, kind TEXT, port INTEGER, path TEXT, started TEXT DEFAULT CURRENT_TIMESTAMP)");
        }
    }
    public synchronized String setting(String key, String fallback) throws SQLException {
        try (var s = connection.prepareStatement("SELECT value FROM settings WHERE key=?")) {
            s.setString(1,key); try (var r = s.executeQuery()) { return r.next() ? r.getString(1) : fallback; }
        }
    }
    public synchronized void settingPut(String key, String value) throws SQLException {
        try (var s = connection.prepareStatement("INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")) {
            s.setString(1,key); s.setString(2,value); s.executeUpdate();
        }
    }
    public synchronized void save(ChatMessage m) throws SQLException {
        try (var s = connection.prepareStatement("INSERT INTO messages VALUES (?,?,?,?,?,?,?)")) {
            s.setString(1,m.id()); s.setString(2,m.room()); s.setString(3,m.username()); s.setString(4,m.avatar()); s.setString(5,m.text()); s.setString(6,m.kind()); s.setLong(7,m.time()); s.executeUpdate();
        }
    }
    public synchronized List<ChatMessage> messages(String room) throws SQLException {
        List<ChatMessage> list = new ArrayList<>();
        try (var s = connection.prepareStatement("SELECT * FROM (SELECT * FROM messages WHERE room=? ORDER BY time DESC LIMIT 100) ORDER BY time")) {
            s.setString(1,room); try (var r = s.executeQuery()) { while(r.next()) list.add(new ChatMessage(r.getString("id"),r.getString("room"),r.getString("username"),r.getString("avatar"),r.getString("text"),r.getString("kind"),r.getLong("time"))); }
        }
        return list;
    }
    public synchronized void record(String kind, int port, String path) throws SQLException {
        try (var s = connection.prepareStatement("INSERT INTO sessions(kind,port,path) VALUES (?,?,?)")) {
            s.setString(1,kind); s.setInt(2,port); s.setString(3,path); s.executeUpdate();
        }
    }
    public synchronized List<String> history() throws SQLException {
        List<String> rows = new ArrayList<>();
        try (var s = connection.createStatement(); var r = s.executeQuery("SELECT * FROM sessions ORDER BY id DESC LIMIT 50")) {
            while(r.next()) rows.add(r.getString("started") + "  |  " + r.getString("kind") + "  :" + r.getInt("port") + "  " + r.getString("path"));
        }
        return rows;
    }
    @Override public synchronized void close() throws SQLException { connection.close(); }
}
