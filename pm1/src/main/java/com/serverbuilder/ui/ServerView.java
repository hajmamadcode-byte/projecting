package com.serverbuilder.ui;

import com.serverbuilder.AppContext;
import com.serverbuilder.server.QRCodeGenerator;
import com.serverbuilder.utils.NetworkUtils;
import javafx.application.Platform;
import javafx.beans.binding.Bindings;
import javafx.beans.property.BooleanProperty;
import javafx.beans.property.StringProperty;
import javafx.geometry.*;
import javafx.scene.control.*;
import javafx.scene.image.ImageView;
import javafx.scene.layout.*;
import javafx.stage.DirectoryChooser;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;
import static com.serverbuilder.ui.Components.*;

import java.nio.file.Path;
import java.util.function.Consumer;

/** File hosting: pick a folder, start, and share the link as text, QR or public tunnel. */
public final class ServerView extends VBox {
    public ServerView(AppContext app) {
        TextField port = field(app.defaultPort, "پورت");
        port.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        TextField folder = field(app.folder, "پوشه اشتراکی");
        folder.setEditable(false);
        folder.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        folder.setStyle("-fx-font-family: 'Consolas', monospace; -fx-font-size: 12px;");

        Button browse = button("انتخاب پوشه", FontAwesomeSolid.FOLDER_OPEN, "secondary", () -> {
            DirectoryChooser chooser = new DirectoryChooser();
            chooser.setTitle("پوشه عمومی را انتخاب کنید");
            var picked = chooser.showDialog(getScene().getWindow());
            if (picked != null) {
                folder.setText(picked.getAbsolutePath());
                app.folder = picked.getAbsolutePath();
                app.execute(() -> app.db.settingPut("folder", picked.getAbsolutePath()));
            }
        });

        Button start = button("شروع سرور", FontAwesomeSolid.PLAY, "primary", () -> {
            String portText = port.getText().trim(), dir = folder.getText();
            app.execute(() -> {
                int number = parsePort(portText);
                if (dir == null || dir.isBlank()) throw new IllegalArgumentException("اول یک پوشه انتخاب کنید");
                app.files.start(number, Path.of(dir));
                app.db.record("فایل", number, dir);
                app.db.settingPut("folder", dir);
                String local = "http://" + NetworkUtils.localIp() + ":" + number + "/";
                Platform.runLater(() -> {
                    app.folder = dir;
                    app.fileActive.set(true);
                    app.tunnelUrl.set("");
                    app.fileUrl.set(local);
                    app.toast.accept("سرور آماده است؛ فقط پوشه انتخابی منتشر شده است");
                });
                if (app.autoTunnel) openTunnel(app, number, app.fileUrl, false);
            });
        });

        Button stop = button("توقف سرور", FontAwesomeSolid.STOP, "danger", () -> app.execute(() -> {
            app.tunnel.close();
            app.files.close();
            Platform.runLater(() -> {
                app.fileActive.set(false);
                app.fileUrl.set("");
                app.tunnelUrl.set("");
            });
        }));

        start.disableProperty().bind(app.busy.or(app.fileActive));
        stop.disableProperty().bind(app.busy.or(app.fileActive.not()));
        browse.disableProperty().bind(app.fileActive);
        port.disableProperty().bind(app.fileActive);

        Label led = label("", "led");
        bindLed(led, app.fileActive, "سرور فعال است", "سرور خاموش است");
        Label visitors = label("", "muted");
        visitors.textProperty().bind(app.fileVisitors.asString("بازدیدکننده در ۶۰ ثانیه اخیر: %d"));

        VBox controls = card(
                new HBox(10, led, grow(), visitors),
                label("پوشه اشتراکی", "heading"),
                fieldRow(folder, browse),
                label("پورت شبکه", "heading"),
                port,
                fluidRow(10, start, stop),
                label("تمام فایل‌های این پوشه بدون رمز در دسترس بازدیدکننده‌ها هستند. پوشه‌های حاوی رمز یا اسناد شخصی را به اشتراک نگذارید.", "muted"));

        getChildren().add(page("HOSTING / میزبانی", "قدرت یک سرور، روی میز تو",
                "یک پوشه انتخاب کن، پورت را تعیین کن و لینک را با دیگران به اشتراک بگذار.",
                columns(controls, sharePanel(app, app.fileUrl, app.fileActive, false, () -> parsePort(port.getText())))));
    }

    static int parsePort(String value) {
        try {
            int port = Integer.parseInt(value.trim());
            NetworkUtils.validatePort(port);
            return port;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("پورت باید یک عدد بین ۱۰۲۴ و ۶۵۵۳۵ باشد");
        }
    }

    /** Starts an ngrok tunnel and keeps the displayed URL in sync with the agent. */
    static void openTunnel(AppContext app, int port, StringProperty display, boolean chat) throws Exception {
        app.tunnel.start(app.ngrok, port, next -> Platform.runLater(() -> {
            if (next == null || next.isBlank()) {
                app.tunnelUrl.set("");
                display.set("http://" + NetworkUtils.localIp() + ":" + port + (chat ? "/chat" : ""));
            } else {
                app.tunnelUrl.set(next);
                display.set(next + (chat ? "/chat" : "/"));
            }
        }));
    }

    /**
     * The share card used by both the hosting and messenger pages.
     *
     * @param display the property holding the link currently shown to the user
     * @param portSupplier the port the user typed, read at click time
     */
    static VBox sharePanel(AppContext app, StringProperty display, BooleanProperty active, boolean chat,
                           java.util.function.Supplier<Integer> portSupplier) {
        TextField link = field("", "لینک پس از شروع نمایش داده می‌شود");
        link.setEditable(false);
        link.textProperty().bind(display);
        link.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        link.setStyle("-fx-font-family: 'Consolas', monospace; -fx-font-size: 12.5px;");

        ImageView qr = new ImageView();
        qr.setFitWidth(150);
        qr.setFitHeight(150);
        qr.setSmooth(false);
        StackPane qrFrame = new StackPane(qr);
        qrFrame.getStyleClass().add("qr-frame");
        qrFrame.setMaxSize(Region.USE_PREF_SIZE, Region.USE_PREF_SIZE);
        qrFrame.setMinSize(166, 166);
        qrFrame.setPrefSize(166, 166);
        Label qrHint = label("QR آماده اسکن", "muted");
        qrHint.setStyle("-fx-font-size: 11px;");

        Runnable refreshQr = () -> {
            String value = display.get();
            try {
                qr.setImage(value == null || value.isBlank() ? null : QRCodeGenerator.generate(value, 180));
                qrHint.setText(value == null || value.isBlank() ? "برای دیدن QR سرور را روشن کنید" : "با دوربین گوشی اسکن کن");
            } catch (Exception e) {
                app.log.error("ساخت QR ناموفق بود");
            }
        };
        display.addListener((o, a, b) -> refreshQr.run());
        refreshQr.run();

        Button copy = button("کپی لینک", FontAwesomeSolid.COPY, "primary", () -> {
            copy(display.get());
            app.toast.accept("لینک کپی شد؛ آماده ارسال است");
        });
        copy.disableProperty().bind(display.isEmpty());

        Button open = button("باز کردن", FontAwesomeSolid.EXTERNAL_LINK_ALT, "secondary", () -> {
            try {
                java.awt.Desktop.getDesktop().browse(java.net.URI.create(display.get()));
            } catch (Exception e) {
                app.toast.accept("باز کردن مرورگر ناموفق بود؛ لینک را دستی باز کنید");
            }
        });
        open.disableProperty().bind(display.isEmpty());

        Button tunnel = button("لینک عمومی (ngrok)", FontAwesomeSolid.GLOBE, "secondary", () ->
                app.execute(() -> openTunnel(app, portSupplier.get(), display, chat)));
        tunnel.disableProperty().bind(app.busy.or(active.not()));

        Button closeTunnel = button("قطع تونل", FontAwesomeSolid.UNLINK, "ghost", () -> app.execute(() -> {
            app.tunnel.close();
            int port = portSupplier.get();
            Platform.runLater(() -> {
                app.tunnelUrl.set("");
                display.set("http://" + NetworkUtils.localIp() + ":" + port + (chat ? "/chat" : ""));
            });
        }));
        closeTunnel.disableProperty().bind(app.busy.or(active.not()));

        Label ip = label("", "muted");
        ip.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        Runnable refreshIp = () -> ip.setText("IP محلی: " + NetworkUtils.localIp()
                + (app.publicIp.get().isBlank() ? "" : "   |   عمومی: " + app.publicIp.get()));
        app.publicIp.addListener((o, a, b) -> refreshIp.run());
        refreshIp.run();

        Button publicIp = button("استعلام IP عمومی", FontAwesomeSolid.NETWORK_WIRED, "ghost", () ->
                app.execute(() -> {
                    String value = NetworkUtils.publicIp();
                    Platform.runLater(() -> app.publicIp.set(value));
                }));

        VBox right = new VBox(12, link, fluidRow(10, copy, open), fluidRow(10, tunnel, closeTunnel), ip, publicIp);
        HBox.setHgrow(right, Priority.ALWAYS);

        VBox qrColumn = new VBox(8, qrFrame, qrHint);
        qrColumn.setAlignment(Pos.TOP_CENTER);

        HBox body = new HBox(18, qrColumn, right);
        body.setAlignment(Pos.TOP_RIGHT);

        return card(
                new HBox(10, label("یک لینک، هزار ارتباط", "heading"), grow(),
                        chip(chat ? "CHAT" : "FILES")),
                body,
                label("برای لینک عمومی باید ngrok نصب و توکن آن یک‌بار ثبت شده باشد. "
                        + "IP عمومی به‌تنهایی به معنی دسترسی از اینترنت نیست.", "muted"));
    }
}
