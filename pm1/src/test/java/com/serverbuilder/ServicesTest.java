package com.serverbuilder;

import com.fasterxml.jackson.databind.*;
import com.serverbuilder.db.DatabaseManager;
import com.serverbuilder.messenger.*;
import com.serverbuilder.server.*;
import com.serverbuilder.utils.Logger;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;

class ServicesTest {
    @TempDir Path temp;
    private static final ObjectMapper JSON=new ObjectMapper();
    private static int port() throws Exception {try(var s=new java.net.ServerSocket(0)){return s.getLocalPort();}}
    @Test void traversalAndSymlinksAreBlocked() throws Exception {
        Path root=Files.createDirectory(temp.resolve("public"));Files.writeString(root.resolve("ok.txt"),"hello");Files.writeString(temp.resolve("secret"),"secret");
        assertEquals(root.resolve("ok.txt"),HttpServerManager.safePath(root,"ok.txt"));
        assertThrows(SecurityException.class,()->HttpServerManager.safePath(root,"../secret"));
        try {Files.createSymbolicLink(root.resolve("escape"),temp.resolve("secret"));assertThrows(SecurityException.class,()->HttpServerManager.safePath(root,"escape"));}catch(UnsupportedOperationException|java.nio.file.FileSystemException ignored){}
    }
    @Test void databasePersistsAndIsolatesRooms() throws Exception {
        Path path=temp.resolve("test.db");
        try(var db=new DatabaseManager(path)) {db.settingPut("theme","light");db.save(new ChatMessage("id","general","آزمایش","🚀","سلام <script>","text",1));db.record("فایل",8080,"public");assertTrue(db.messages("design").isEmpty());}
        try(var db=new DatabaseManager(path)) {assertEquals("light",db.setting("theme","dark"));assertEquals("سلام <script>",db.messages("general").get(0).text());assertEquals(1,db.history().size());}
    }
    @Test void fileServerServesRootAndDownloads() throws Exception {
        Files.writeString(temp.resolve("hello.txt"),"hello");int p=port();
        try(var server=new HttpServerManager(new Logger())) {
            server.start(p,temp);var client=HttpClient.newHttpClient();
            var listing=client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/")).build(),HttpResponse.BodyHandlers.ofString());
            assertEquals(200,listing.statusCode());assertTrue(listing.body().contains("hello.txt"));
            var download=client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/hello.txt")).build(),HttpResponse.BodyHandlers.ofString());
            assertEquals("hello",download.body());assertTrue(download.headers().firstValue("Content-Disposition").orElse("").startsWith("attachment"));assertEquals(1,server.activeVisitors());
            assertEquals(404,client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/missing")).build(),HttpResponse.BodyHandlers.ofString()).statusCode());
        }
    }
    private static final class Client implements WebSocket.Listener,AutoCloseable {
        final BlockingQueue<JsonNode> events=new LinkedBlockingQueue<>();final StringBuilder text=new StringBuilder();WebSocket socket;
        Client(int p) {socket=HttpClient.newHttpClient().newWebSocketBuilder().buildAsync(URI.create("ws://localhost:"+p+"/ws"),this).join();}
        @Override public void onOpen(WebSocket ws){ws.request(1);}
        @Override public CompletionStage<?> onText(WebSocket ws,CharSequence data,boolean last){text.append(data);if(last){try{events.add(JSON.readTree(text.toString()));}catch(Exception e){throw new RuntimeException(e);}text.setLength(0);}ws.request(1);return null;}
        void send(String text){socket.sendText(text,true).join();}
        JsonNode event(String type) throws Exception {long end=System.nanoTime()+TimeUnit.SECONDS.toNanos(6);while(System.nanoTime()<end){var n=events.poll(200,TimeUnit.MILLISECONDS);if(n!=null&&n.path("type").asText().equals(type))return n;}throw new AssertionError("Missing event: "+type);}
        void join(String room) throws Exception {send(JSON.writeValueAsString(java.util.Map.of("type","join","room",room,"username","آزمایش","avatar","🚀")));}
        public void close(){socket.sendClose(1000,"test").join();}
    }
    @Test void websocketHistoryRoomsUploadsAndRateLimit() throws Exception {
        int p=port();
        try(var db=new DatabaseManager(temp.resolve("chat.db"));var server=new WebSocketManager(db,new Logger())) {
            server.start(p,temp.resolve("uploads"));
            var http=HttpClient.newHttpClient();
            assertEquals(200,http.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/chat")).build(),HttpResponse.BodyHandlers.ofString()).statusCode());
            assertEquals(401,http.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/api/upload")).POST(HttpRequest.BodyPublishers.noBody()).build(),HttpResponse.BodyHandlers.ofString()).statusCode());
            try(var a=new Client(p);var b=new Client(p)) {
                String ticket=a.event("welcome").path("ticket").asText();b.event("welcome");a.join("general");a.event("history");b.join("design");b.event("history");
                a.send("{\"type\":\"message\",\"text\":\"سلام دنیا\"}");assertEquals("سلام دنیا",a.event("message").path("message").path("text").asText());
                assertEquals(1,db.messages("general").size());assertTrue(db.messages("design").isEmpty());
                assertFalse(b.events.stream().anyMatch(e->e.path("type").asText().equals("message")));
                String boundary="SBTestBoundary";String body="--"+boundary+"\r\nContent-Disposition: form-data; name=\"file\"; filename=\"sample.txt\"\r\nContent-Type: text/plain\r\n\r\nattachment test\r\n--"+boundary+"--\r\n";
                var upload=http.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+"/api/upload")).header("X-Upload-Ticket",ticket).header("Content-Type","multipart/form-data; boundary="+boundary).POST(HttpRequest.BodyPublishers.ofString(body)).build(),HttpResponse.BodyHandlers.ofString());
                assertEquals(200,upload.statusCode(),upload.body());String url=JSON.readTree(upload.body()).path("url").asText();
                a.send(JSON.writeValueAsString(java.util.Map.of("type","message","kind","file","text",url)));assertEquals("file",a.event("message").path("message").path("kind").asText());
                var file=http.send(HttpRequest.newBuilder(URI.create("http://localhost:"+p+url)).build(),HttpResponse.BodyHandlers.ofString());assertEquals("attachment test",file.body());
                for(int i=0;i<20;i++)a.send("{\"type\":\"message\",\"text\":\"rate test\"}");assertTrue(a.event("error").path("message").asText().contains("۱۵"));
            }
        }
    }
}
