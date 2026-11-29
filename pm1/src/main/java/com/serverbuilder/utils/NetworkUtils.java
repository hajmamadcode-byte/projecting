package com.serverbuilder.utils;

import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.Collections;

public final class NetworkUtils {
    private NetworkUtils() {}
    public static void validatePort(int port) {
        if (port < 1024 || port > 65535) throw new IllegalArgumentException("پورت باید بین ۱۰۲۴ و ۶۵۳۵ باشد");
    }
    public static String localIp() {
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces()))
                if (ni.isUp() && !ni.isLoopback())
                    for (InetAddress ip : Collections.list(ni.getInetAddresses()))
                        if (ip instanceof Inet4Address && !ip.isLoopbackAddress()) return ip.getHostAddress();
        } catch (SocketException ignored) {}
        return "127.0.0.1";
    }
    /** Explicit user action only: querying this service discloses the host IP to ipify. */
    public static String publicIp() throws Exception {
        var response = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build().send(
            HttpRequest.newBuilder(URI.create("https://api.ipify.org")).timeout(Duration.ofSeconds(8)).GET().build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200 || !response.body().trim().matches("[0-9a-fA-F:.]{3,45}")) throw new IllegalStateException("دریافت IP عمومی ناموفق بود");
        return response.body().trim();
    }
}
