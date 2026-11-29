package com.serverbuilder;

import com.serverbuilder.db.DatabaseManager;
import com.serverbuilder.server.WebSocketManager;
import com.serverbuilder.utils.Logger;
import java.nio.file.Path;

/** Local QA fixture only. Not included in the shipped application jar. */
public final class PreviewServer {
    public static void main(String[] args) throws Exception {
        Path data=Path.of("target/preview");var db=new DatabaseManager(data.resolve("preview.db"));var chat=new WebSocketManager(db,new Logger());
        chat.start(18081,data.resolve("uploads"));Runtime.getRuntime().addShutdownHook(new Thread(()->{chat.close();try{db.close();}catch(Exception ignored){}}));
        System.out.println("Preview: http://127.0.0.1:18081/chat");new java.util.concurrent.CountDownLatch(1).await();
    }
}
