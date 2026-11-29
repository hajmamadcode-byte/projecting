package com.serverbuilder.ui;

import com.serverbuilder.AppContext;
import javafx.application.Platform;
import javafx.geometry.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.DirectoryChooser;
import javafx.stage.FileChooser;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;
import static com.serverbuilder.ui.Components.*;

/** Preferences: appearance, ports, storage and tunnel behaviour. */
public final class SettingsView extends VBox {
    public SettingsView(AppContext app) {
        TextField port = field(app.defaultPort, "پورت پیش‌فرض فایل");
        port.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        TextField chatPort = field(app.chatPort, "پورت پیش‌فرض پیام‌رسان");
        chatPort.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        TextField storage = field(app.storage, "پوشه ذخیره پیوست‌ها");
        storage.setEditable(false);
        storage.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        storage.setStyle("-fx-font-family: 'Consolas', monospace; -fx-font-size: 12px;");
        TextField ngrok = field(app.ngrok, "مسیر ngrok یا ngrok.exe");
        ngrok.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);

        ComboBox<String> theme = new ComboBox<>();
        theme.getItems().addAll("تاریک (Dark)", "روشن (Light)");
        theme.setValue("light".equals(app.theme.get()) ? "روشن (Light)" : "تاریک (Dark)");
        theme.setMaxWidth(Double.MAX_VALUE);
        theme.setOnAction(e -> app.theme.set(theme.getValue().contains("Light") ? "light" : "dark"));

        CheckBox autoTunnel = new CheckBox("ساخت خودکار لینک عمومی (ngrok) هنگام روشن کردن سرویس");
        autoTunnel.setSelected(app.autoTunnel);
        autoTunnel.getStyleClass().add("switch-check");

        Button browseStorage = button("انتخاب مسیر", FontAwesomeSolid.FOLDER_OPEN, "secondary", () -> {
            DirectoryChooser chooser = new DirectoryChooser();
            chooser.setTitle("پوشه ذخیره پیوست‌ها");
            var dir = chooser.showDialog(getScene().getWindow());
            if (dir != null) storage.setText(dir.getAbsolutePath());
        });

        Button browseNgrok = button("انتخاب فایل", FontAwesomeSolid.FILE_CODE, "secondary", () -> {
            FileChooser chooser = new FileChooser();
            chooser.setTitle("فایل اجرایی ngrok");
            var file = chooser.showOpenDialog(getScene().getWindow());
            if (file != null) ngrok.setText(file.getAbsolutePath());
        });

        Label feedback = label("", "muted");

        Button save = button("ذخیره تنظیمات", FontAwesomeSolid.SAVE, "primary", () -> {
            String defaultPort = port.getText().trim();
            String messengerPort = chatPort.getText().trim();
            String storagePath = storage.getText().trim();
            String ngrokPath = ngrok.getText().trim();
            String chosenTheme = theme.getValue().contains("Light") ? "light" : "dark";
            boolean auto = autoTunnel.isSelected();
            app.execute(() -> {
                ServerView.parsePort(defaultPort);
                ServerView.parsePort(messengerPort);
                if (defaultPort.equals(messengerPort)) throw new IllegalArgumentException("پورت سرور فایل و پیام‌رسان نباید یکی باشند");
                if (storagePath.isBlank()) throw new IllegalArgumentException("مسیر ذخیره‌سازی را انتخاب کنید");
                if (ngrokPath.isBlank()) throw new IllegalArgumentException("مسیر ngrok را وارد کنید");
                app.db.settingPut("port", defaultPort);
                app.db.settingPut("chatPort", messengerPort);
                app.db.settingPut("storage", storagePath);
                app.db.settingPut("ngrok", ngrokPath);
                app.db.settingPut("theme", chosenTheme);
                app.db.settingPut("autoTunnel", Boolean.toString(auto));
                Platform.runLater(() -> {
                    app.defaultPort = defaultPort;
                    app.chatPort = messengerPort;
                    app.storage = storagePath;
                    app.ngrok = ngrokPath;
                    app.autoTunnel = auto;
                    feedback.setText("✓ ذخیره شد");
                    app.toast.accept("تنظیمات ذخیره شد؛ در اجرای بعدی روی صفحه‌ها اعمال می‌شود");
                });
            });
        });
        save.disableProperty().bind(app.busy);

        VBox appearance = card(
                label("ظاهر برنامه", "heading"),
                label("تم رنگی", "muted"),
                theme,
                autoTunnel,
                feedback);

        VBox network = card(
                label("شبکه و پورت‌ها", "heading"),
                label("پورت پیش‌فرض سرور فایل", "muted"), port,
                label("پورت پیش‌فرض پیام‌رسان", "muted"), chatPort,
                label("مسیر اجرایی ngrok", "muted"), fieldRow(ngrok, browseNgrok),
                save);

        VBox data = card(
                label("ذخیره‌سازی", "heading"),
                label("پوشه پیوست‌های چت", "muted"), fieldRow(storage, browseStorage),
                label("پایگاه داده و تنظیمات در " + app.data + " نگهداری می‌شود. "
                        + "تغییر مسیر پیوست، فایل‌های قدیمی را جابه‌جا نمی‌کند.", "muted"));

        VBox security = card(
                label("امنیت و حریم خصوصی", "heading"),
                label("• دانلود فایل‌ها با Content-Disposition محافظت می‌شود و مسیرها canonicalize می‌شوند تا Path Traversal مسدود شود.", "muted"),
                label("• آپلود فقط با تیکت معتبر WebSocket و با محدودیت نرخ انجام می‌شود؛ نام فایل‌ها تصادفی است.", "muted"),
                label("• این ابزار رمزنگاری سرتاسری ارائه نمی‌دهد. تونل HTTPS فقط مسیر تا ارائه‌دهنده را رمز می‌کند.", "muted"),
                label("• از انتشار پوشه‌های حاوی رمز، کلید یا اسناد شخصی خودداری کنید.", "muted"));

        getChildren().add(page("PREFERENCES / تنظیمات", "به سبک خودت بساز",
                "همه تنظیمات به‌صورت محلی در SQLite ذخیره می‌شوند.",
                columns(appearance, network), data, security));
    }
}
