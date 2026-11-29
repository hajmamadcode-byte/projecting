package com.serverbuilder.server;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.serverbuilder.utils.Logger;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.concurrent.*;
import java.util.function.Consumer;

/** Owns exactly one ngrok child. Never kills other ngrok processes on the machine. */
public final class TunnelManager implements AutoCloseable {
    private Process process;
    private ScheduledExecutorService monitor;
    private final Logger log;
    private volatile String url="";
    public TunnelManager(Logger log) {this.log=log;}
    public synchronized void start(String executable,int port,Consumer<String> changed) throws Exception {
        if(process!=null && process.isAlive()) throw new IllegalStateException("ابتدا تونل فعلی را متوقف کنید");
        int agentPort;
        try(var socket=new java.net.ServerSocket(0,1,InetAddress.getLoopbackAddress())) {agentPort=socket.getLocalPort();}
        process=new ProcessBuilder(executable,"http",Integer.toString(port),"--web-addr=127.0.0.1:"+agentPort,"--log=stdout").redirectErrorStream(true).start();
        Process child=process;
        Thread drain=new Thread(()->{try(var reader=child.inputReader()) {while(reader.readLine()!=null) { /* Drain output; it may contain secrets. */ }}catch(Exception ignored) {}},"ngrok-output"); drain.setDaemon(true);drain.start();
        var client=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
        monitor=Executors.newSingleThreadScheduledExecutor(r->{Thread t=new Thread(r,"tunnel-monitor");t.setDaemon(true);return t;});
        monitor.scheduleWithFixedDelay(()->{
            try {
                if(!child.isAlive()) { if(!url.isEmpty()) {url="";changed.accept("");} log.error("ngrok متوقف شد؛ توکن، اینترنت و تنظیمات حساب را بررسی کنید"); monitor.shutdown();return; }
                var response=client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+agentPort+"/api/tunnels")).timeout(Duration.ofSeconds(3)).build(),HttpResponse.BodyHandlers.ofString());
                for(var tunnel:new ObjectMapper().readTree(response.body()).path("tunnels")) {
                    String next=tunnel.path("public_url").asText();
                    if(next.startsWith("https://") && !next.equals(url)) {url=next;changed.accept(next);log.info("لینک عمومی تونل به‌روز شد");}
                }
            } catch(Exception ignored) { /* Agent may still be starting. */ }
        },1,4,TimeUnit.SECONDS);
        log.info("ngrok در حال اتصال است؛ احراز هویت CLI باید قبلاً انجام شده باشد");
    }
    @Override public synchronized void close() {
        if(monitor!=null) {monitor.shutdownNow();monitor=null;}
        if(process!=null) {process.destroy();try {if(!process.waitFor(2,TimeUnit.SECONDS)) process.destroyForcibly();}catch(InterruptedException e){Thread.currentThread().interrupt();}process=null;}
        url="";
    }
}
