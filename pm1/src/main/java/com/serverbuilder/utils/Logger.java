package com.serverbuilder.utils;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

/** Bounded, observable application log; never stores chat contents or access tokens. */
public final class Logger {
    private final StringBuilder buffer = new StringBuilder();
    private final CopyOnWriteArrayList<Consumer<String>> listeners = new CopyOnWriteArrayList<>();
    public void info(String text) { log("INFO", text); }
    public void error(String text) { log("ERROR", text); }
    private synchronized void log(String level, String text) {
        String line = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss")) + " [" + level + "] " + text.replace('\n', ' ') + "\n";
        buffer.append(line);
        if (buffer.length() > 100_000) buffer.delete(0, buffer.length() - 80_000);
        listeners.forEach(l -> l.accept(line));
    }
    public synchronized String snapshot() { return buffer.toString(); }
    public void subscribe(Consumer<String> listener) { listeners.add(listener); }
}
