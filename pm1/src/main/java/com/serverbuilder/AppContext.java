package com.serverbuilder;

import com.serverbuilder.db.DatabaseManager;
import com.serverbuilder.server.*;
import com.serverbuilder.utils.Logger;
import javafx.application.Platform;
import javafx.beans.property.*;
import java.nio.file.*;
import java.util.concurrent.*;
import java.util.function.*;

/**
 * Application-scoped services + a single background command queue.
 * Everything heavy (Javalin, ngrok, SQLite) runs here, never on the JavaFX thread.
 */
public final class AppContext implements AutoCloseable {
    public final Logger log = new Logger();
    public final DatabaseManager db;
    public final HttpServerManager files = new HttpServerManager(log);
    public final WebSocketManager messenger;
    public final TunnelManager tunnel = new TunnelManager(log);

    public final Path data;

    /* Persisted preferences / live UI state (observable from every view). */
    public final StringProperty theme = new SimpleStringProperty("dark");
    public final StringProperty fileUrl = new SimpleStringProperty("");
    public final StringProperty chatUrl = new SimpleStringProperty("");
    public final StringProperty tunnelUrl = new SimpleStringProperty("");
    public final StringProperty publicIp = new SimpleStringProperty("");
    public final BooleanProperty busy = new SimpleBooleanProperty(false);
    public final BooleanProperty fileActive = new SimpleBooleanProperty(false);
    public final BooleanProperty chatActive = new SimpleBooleanProperty(false);
    public final IntegerProperty fileVisitors = new SimpleIntegerProperty();
    public final IntegerProperty chatUsers = new SimpleIntegerProperty();

    public String folder, storage, ngrok, defaultPort, chatPort;
    public boolean autoTunnel;

    public Consumer<String> toast = message -> {};

    private final ExecutorService worker = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "app-worker"); t.setDaemon(true); return t;
    });
    private final ScheduledExecutorService meter = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "metrics"); t.setDaemon(true); return t;
    });

    public AppContext() throws Exception {
        data = Path.of(System.getProperty("serverbuilder.data",
                Path.of(System.getProperty("user.home"), ".serverbuilder").toString()));
        db = new DatabaseManager(data.resolve("server-builder.db"));
        messenger = new WebSocketManager(db, log);

        theme.set(db.setting("theme", "dark"));
        folder = db.setting("folder", System.getProperty("user.home"));
        storage = db.setting("storage", data.resolve("uploads").toString());
        ngrok = db.setting("ngrok", "ngrok");
        defaultPort = db.setting("port", "8080");
        chatPort = db.setting("chatPort", "8081");
        autoTunnel = Boolean.parseBoolean(db.setting("autoTunnel", "false"));

        meter.scheduleWithFixedDelay(() -> {
            int f = files.activeVisitors(), c = messenger.users();
            Platform.runLater(() -> { fileVisitors.set(f); chatUsers.set(c); });
        }, 1, 1, TimeUnit.SECONDS);

        log.info("موتور سازنده سرور راه‌اندازی شد");
    }

    @FunctionalInterface public interface Work { void run() throws Exception; }

    /** Runs a job on the worker thread and surfaces failures as a Persian toast + log line. */
    public void execute(Work work) {
        if (busy.get()) { toast.accept("لطفاً منتظر پایان عملیات جاری بمانید"); return; }
        busy.set(true);
        worker.submit(() -> {
            try {
                work.run();
            } catch (java.net.BindException e) {
                fail("پورت انتخاب‌شده در حال استفاده است؛ پورت دیگری امتحان کنید");
            } catch (java.util.concurrent.RejectedExecutionException e) {
                log.error("درخواست پس از خاموش شدن برنامه رد شد");
            } catch (Exception e) {
                String message = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
                fail(message.isBlank() ? "عملیات ناموفق بود" : message);
            } finally {
                Platform.runLater(() -> busy.set(false));
            }
        });
    }

    private void fail(String message) {
        log.error(message);
        Platform.runLater(() -> toast.accept(message));
    }

    public void notifyUi(String text) { Platform.runLater(() -> toast.accept(text)); }

    @Override public void close() {
        meter.shutdownNow();
        worker.shutdown();
        try { if (!worker.awaitTermination(15, TimeUnit.SECONDS)) worker.shutdownNow(); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        tunnel.close(); files.close(); messenger.close();
        try { db.close(); } catch (Exception ignored) {}
    }
}
