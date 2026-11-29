package com.serverbuilder;

import com.serverbuilder.ui.*;
import javafx.animation.*;
import javafx.application.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.scene.text.Font;
import javafx.stage.*;
import javafx.util.Duration;
import org.kordamp.ikonli.Ikon;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;
import static com.serverbuilder.ui.Components.*;

import java.nio.file.Files;
import java.util.*;

/**
 * Application shell: sidebar navigation, page container, toast layer, tray icon
 * and the kernel of the JavaFX lifecycle.
 */
public final class Main extends Application {
    private AppContext app;
    private Stage stage;
    private StackPane content, root;
    private Toaster toastLayer;
    private HBox titleBar;
    private final Map<String, Node> pages = new LinkedHashMap<>();
    private final Map<String, Button> navButtons = new HashMap<>();
    private String current = "dashboard";
    private java.awt.TrayIcon trayIcon;

    @Override public void start(Stage stage) {
        this.stage = stage;
        try (var font = getClass().getResourceAsStream("/fonts/Vazirmatn.ttf")) {
            if (font != null) Font.loadFont(font, 14);
        } catch (Exception ignored) {}

        SplashScreen splash = new SplashScreen();
        splash.show();

        Thread init = new Thread(() -> {
            try {
                AppContext initialized = new AppContext();
                Platform.runLater(() -> {
                    app = initialized;
                    build();
                    stage.show();
                    splash.close();
                });
            } catch (Exception e) {
                Platform.runLater(() -> {
                    splash.close();
                    new Alert(Alert.AlertType.ERROR, "راه‌اندازی ناموفق: " + e.getMessage()).showAndWait();
                    Platform.exit();
                });
            }
        }, "bootstrap");
        init.setDaemon(true);
        init.start();
    }

    /* ------------------------------------------------------------- shell */

    private void build() {
        stage.setTitle("سازنده سرور • Server Builder");
        stage.setMinWidth(880);
        stage.setMinHeight(640);
        stage.getIcons().add(appIcon());

        BorderPane shell = new BorderPane();
        root = new StackPane(shell);
        root.setNodeOrientation(NodeOrientation.RIGHT_TO_LEFT);
        root.getStyleClass().addAll("app-root", app.theme.get().equals("light") ? "light" : "dark");
        app.theme.addListener((o, a, b) ->
                root.getStyleClass().setAll("app-root", "light".equals(b) ? "light" : "dark"));

        content = new StackPane();
        content.setAlignment(Pos.TOP_RIGHT);

        VBox main = new VBox();
        main.setFillWidth(true);
        titleBar = buildTitleBar();
        main.getChildren().addAll(titleBar, growV(content));
        shell.setCenter(main);
        shell.setRight(buildSidebar());

        ProgressBar progress = new ProgressBar();
        progress.setProgress(ProgressBar.INDETERMINATE_PROGRESS);
        progress.setMaxWidth(Double.MAX_VALUE);
        progress.setPrefHeight(3);
        progress.setMinHeight(3);
        progress.visibleProperty().bind(app.busy);
        progress.managedProperty().bind(app.busy);
        shell.setTop(progress);

        toastLayer = new Toaster();
        root.getChildren().add(toastLayer.node());

        Scene scene = new Scene(root, 1240, 840);
        scene.getStylesheets().add(getClass().getResource("/css/styles.css").toExternalForm());
        stage.setScene(scene);

        app.toast = this::toast;

        pages.put("dashboard", scroll(new DashboardView(app, this::navigate)));
        pages.put("server", scroll(new ServerView(app)));
        pages.put("messenger", scroll(new MessengerView(app, url -> getHostServices().showDocument(url))));
        pages.put("settings", scroll(new SettingsView(app)));
        pages.put("logs", logsPage());

        navigate("dashboard");
        installTray();
        stage.setOnCloseRequest(e -> {
            e.consume();
            stage.hide();
            new Thread(() -> {
                app.close();
                if (trayIcon != null) java.awt.SystemTray.getSystemTray().remove(trayIcon);
                Platform.runLater(Platform::exit);
            }, "shutdown").start();
        });
    }

    private VBox buildSidebar() {
        VBox nav = new VBox(8);
        nav.getStyleClass().add("sidebar");
        nav.setPrefWidth(232);
        nav.setMinWidth(232);
        nav.setPadding(new Insets(26, 18, 20, 18));

        HBox brand = new HBox(12);
        brand.setAlignment(Pos.CENTER_RIGHT);
        StackPane logo = new StackPane(new org.kordamp.ikonli.javafx.FontIcon(FontAwesomeSolid.BOLT));
        logo.getStyleClass().add("logo-tile");
        VBox names = new VBox(2, label("سازنده سرور", "heading"), label("SERVER BUILDER", "brand-sub"));
        brand.getChildren().addAll(names, logo);
        nav.getChildren().add(brand);

        nav.getChildren().add(spacer(10));
        nav.getChildren().add(label("فضای کاری", "section-label"));

        addNav(nav, "dashboard", "داشبورد", FontAwesomeSolid.TH_LARGE);
        addNav(nav, "server", "سرور فایل", FontAwesomeSolid.SERVER);
        addNav(nav, "messenger", "پیام‌رسان", FontAwesomeSolid.COMMENT_DOTS);
        nav.getChildren().add(spacer(8));
        nav.getChildren().add(label("سیستم", "section-label"));
        addNav(nav, "logs", "رویدادها", FontAwesomeSolid.TERMINAL);
        addNav(nav, "settings", "تنظیمات", FontAwesomeSolid.SLIDERS_H);
        syncNavSymbols();

        Region filler = new Region();
        VBox.setVgrow(filler, Priority.ALWAYS);
        nav.getChildren().add(filler);

        Label status = label("", "muted");
        status.textProperty().bind(
                javafx.beans.binding.Bindings.when(app.fileActive.or(app.chatActive))
                        .then("● سرور در حال اجراست").otherwise("○ همه سرویس‌ها خاموش"));
        status.setStyle("-fx-font-size: 11px;");
        app.fileActive.addListener((o, a, b) -> syncNavSymbols());
        app.chatActive.addListener((o, a, b) -> syncNavSymbols());

        Button theme = button(themeLabel(), FontAwesomeSolid.ADJUST, "ghost", this::toggleTheme);
        theme.setMaxWidth(Double.MAX_VALUE);
        themeButton = theme;
        // Keep the sidebar label truthful even if the theme is changed from the settings page.
        app.theme.addListener((o, a, b) -> Platform.runLater(() ->
                theme.setText("light".equals(b) ? "حالت تاریک" : "حالت روشن")));
        Button tray = button("اجرا در پس‌زمینه", FontAwesomeSolid.WINDOW_MINIMIZE, "ghost", this::hideToTray);
        tray.setMaxWidth(Double.MAX_VALUE);
        nav.getChildren().addAll(status, theme, tray, label("نسخه ۱.۰.۰", "version"));
        return nav;
    }

    private void addNav(VBox nav, String key, String title, Ikon glyph) {
        Button b = button(title, glyph, "nav", () -> navigate(key));
        b.setMaxWidth(Double.MAX_VALUE);
        navButtons.put(key, b);
        nav.getChildren().add(b);
    }

    private HBox buildTitleBar() {
        HBox bar = new HBox(12);
        bar.setAlignment(Pos.CENTER_RIGHT);
        bar.setPadding(new Insets(16, 26, 16, 26));
        bar.setStyle("-fx-border-color: transparent;");

        VBox titles = new VBox(2, label("", "heading"), label("", "muted"));
        titles.setId("page-titles");
        ((Label) titles.getChildren().get(0)).setId("page-title");
        ((Label) titles.getChildren().get(1)).setId("page-subtitle");
        ((Label) titles.getChildren().get(1)).setStyle("-fx-font-size: 11.5px;");

        Label filePill = pill("سرور فایل");
        Label chatPill = pill("پیام‌رسان");
        bindPill(filePill, app.fileActive, "سرور فایل");
        bindPill(chatPill, app.chatActive, "پیام‌رسان");

        Label visitors = label("", "badge");
        visitors.textProperty().bind(app.fileVisitors.asString("👁 %d"));
        visitors.visibleProperty().bind(app.fileActive);

        Region spacer = new Region();
        HBox.setHgrow(spacer, Priority.ALWAYS);

        bar.getChildren().addAll(titles, spacer, filePill, chatPill, visitors);
        return bar;
    }

    /** A live status pill whose dot, colour and border follow a boolean service flag. */
    private void bindPill(Label pill, javafx.beans.value.ObservableValue<Boolean> active, String baseName) {
        pill.textProperty().bind(javafx.beans.binding.Bindings.createStringBinding(
                () -> (active.getValue() ? "● " : "○ ") + baseName, active));
        // Toggle the "on" class instead of rewriting inline CSS so both themes stay correct
        // (looked-up colours such as -sb-muted are not resolved inside inline style strings).
        Runnable sync = () -> {
            pill.getStyleClass().removeAll("on", "off");
            pill.getStyleClass().add(active.getValue() ? "on" : "off");
        };
        sync.run();
        active.addListener((o, a, b) -> sync.run());
    }

    private static Label pill(String text) {
        Label l = new Label(text);
        l.getStyleClass().add("pill");
        return l;
    }

    /** Sidebar badge: a status dot, coloured while the service runs. */
    private void syncNavSymbols() {
        boolean any = app.fileActive.get() || app.chatActive.get();
        markNav("server", app.fileActive.get());
        markNav("messenger", app.chatActive.get());
        markNav("dashboard", any);
    }

    private void markNav(String key, boolean on) {
        Button b = navButtons.get(key);
        if (b == null) return;
        if (b.getGraphic() instanceof org.kordamp.ikonli.javafx.FontIcon icon) {
            // Only the "live" class is added/removed: setAll would wipe the icon pack's own classes.
            icon.getStyleClass().remove("nav-live");
            if (on) icon.getStyleClass().add("nav-live");
        }
    }

    private String themeLabel() { return "light".equals(app.theme.get()) ? "حالت تاریک" : "حالت روشن"; }

    private Button themeButton;

    private void toggleTheme() {
        app.theme.set("light".equals(app.theme.get()) ? "dark" : "light");
        if (themeButton != null) themeButton.setText(themeLabel());
        app.execute(() -> app.db.settingPut("theme", app.theme.get()));
    }

    /* ------------------------------------------------------- navigation */

    public void navigate(String key) {
        Node next = pages.get(key);
        if (next == null) return;
        if (key.equals(current) && next.getParent() == content) return;
        current = key;

        content.getChildren().setAll(next);
        FadeTransition fade = new FadeTransition(Duration.millis(260), next);
        fade.setFromValue(0.15);
        fade.setToValue(1);
        TranslateTransition slide = new TranslateTransition(Duration.millis(260), next);
        slide.setFromY(14);
        slide.setToY(0);
        slide.setInterpolator(Interpolator.SPLINE(0.2, 0.8, 0.2, 1));
        new ParallelTransition(fade, slide).play();
        if (next instanceof ScrollPane sp) sp.setVvalue(0);

        navButtons.forEach((k, b) -> b.getStyleClass().remove("active"));
        Button active = navButtons.get(key);
        if (active != null) active.getStyleClass().add("active");

        updateTitles(key);
    }

    private void updateTitles(String key) {
        String[][] meta = {
                {"dashboard", "داشبورد", "نمای کلی سرویس‌ها و وضعیت زنده"},
                {"server", "سرور فایل", "یک پوشه، یک کلیک، یک لینک"},
                {"messenger", "پیام‌رسان", "اتاق‌های گفت‌وگوی زنده روی دستگاه خودت"},
                {"settings", "تنظیمات", "ظاهر، پورت‌ها و مسیر ذخیره‌سازی"},
                {"logs", "رویدادها", "لاگ زنده و خروجی"},
        };
        for (String[] m : meta) {
            if (m[0].equals(key)) {
                Node t = root.lookup("#page-title");
                Node s = root.lookup("#page-subtitle");
                if (t instanceof Label l) l.setText(m[1]);
                if (s instanceof Label l) l.setText(m[2]);
                return;
            }
        }
    }

    /* ---------------------------------------------------- logs page */

    private Node logsPage() {
        VBox lines = new VBox(4);
        lines.getStyleClass().add("log-lines");
        lines.setFillWidth(true);
        app.log.subscribe(line -> Platform.runLater(() -> {
            boolean error = line.contains("[ERROR]");
            Label l = label(line.strip(), error ? "log-error" : "log-info");
            l.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
            l.setWrapText(false);
            l.setMaxWidth(Double.MAX_VALUE);
            lines.getChildren().add(l);
            if (lines.getChildren().size() > 500) lines.getChildren().remove(0);
        }));
        // Replay the buffer so the page is never mysteriously empty.
        for (String line : app.log.snapshot().split("\n")) {
            if (line.isBlank()) continue;
            Label l = label(line, line.contains("[ERROR]") ? "log-error" : "log-info");
            l.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
            l.setWrapText(false);
            lines.getChildren().add(l);
        }
        app.log.info("مرکز فرمان آماده است");

        ScrollPane output = scroll(lines);
        output.setPrefHeight(430);
        output.setMinHeight(280);
        lines.heightProperty().addListener((o, a, b) -> output.setVvalue(1));

        Button export = button("خروجی لاگ", FontAwesomeSolid.DOWNLOAD, "secondary", () -> {
            FileChooser chooser = new FileChooser();
            chooser.setInitialFileName("server-builder.log");
            chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("Log", "*.log", "*.txt"));
            var file = chooser.showSaveDialog(stage);
            if (file != null) app.execute(() -> {
                Files.writeString(file.toPath(), app.log.snapshot());
                app.notifyUi("لاگ ذخیره شد: " + file.getName());
            });
        });
        Button clear = button("پاک کردن نمایش", FontAwesomeSolid.BROOM, "ghost", () -> lines.getChildren().clear());

        return page("LIVE / رویدادها", "پشت صحنه، شفاف و روشن",
                "برای حفظ حریم خصوصی، متن پیام‌ها و توکن‌ها هرگز در لاگ ثبت نمی‌شوند.",
                row(10, export, clear), output);
    }

    /* ---------------------------------------------------------- toast */

    private void toast(String message) {
        boolean error = message != null && (message.contains("ناموفق") || message.contains("مجاز")
                || message.contains("خطا") || message.contains("استفاده است") || message.contains("صبر کنید")
                || message.contains("یافت نشد") || message.contains("معتبر نیست"));
        toastLayer.show(message, error);
    }

    /* ------------------------------------------------------------ tray */

    private void installTray() {
        if (!java.awt.SystemTray.isSupported()) return;
        try {
            var image = trayImage();

            var menu = new java.awt.PopupMenu();
            var show = new java.awt.MenuItem("باز کردن سازنده سرور");
            show.addActionListener(e -> Platform.runLater(() -> { stage.show(); stage.toFront(); }));
            menu.add(show);
            var quit = new java.awt.MenuItem("خروج");
            quit.addActionListener(e -> Platform.runLater(() ->
                    stage.fireEvent(new WindowEvent(stage, WindowEvent.WINDOW_CLOSE_REQUEST))));
            menu.add(quit);

            trayIcon = new java.awt.TrayIcon(image, "Server Builder", menu);
            trayIcon.setImageAutoSize(true);
            trayIcon.addActionListener(e -> Platform.runLater(() -> { stage.show(); stage.toFront(); }));
            java.awt.SystemTray.getSystemTray().add(trayIcon);
            Platform.setImplicitExit(false);
        } catch (Exception e) {
            app.log.error("System Tray در دسترس نیست؛ برنامه فقط در پنجره اجرا می‌شود");
        }
    }

    private void hideToTray() {
        if (trayIcon == null) { toast("System Tray در این محیط پشتیبانی نمی‌شود"); return; }
        stage.hide();
        trayIcon.displayMessage("Server Builder", "سرویس‌ها در پس‌زمینه فعال می‌مانند", java.awt.TrayIcon.MessageType.INFO);
    }

    /** Programmatic app icon (no image asset needed): gradient tile with "SB". */
    static java.awt.image.BufferedImage trayImage() {
        int size = 256;
        var image = new java.awt.image.BufferedImage(size, size, java.awt.image.BufferedImage.TYPE_INT_ARGB);
        var g = image.createGraphics();
        g.setRenderingHint(java.awt.RenderingHints.KEY_ANTIALIASING, java.awt.RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(java.awt.RenderingHints.KEY_TEXT_ANTIALIASING, java.awt.RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        var gradient = new java.awt.GradientPaint(0, 0, new java.awt.Color(95, 227, 196), size, size, new java.awt.Color(106, 167, 245));
        g.setPaint(gradient);
        g.fillRoundRect(0, 0, size, size, 74, 74);
        g.setColor(new java.awt.Color(6, 40, 33));
        g.setFont(new java.awt.Font("SansSerif", java.awt.Font.BOLD, 118));
        var metrics = g.getFontMetrics();
        int x = (size - metrics.stringWidth("SB")) / 2;
        int y = (size - metrics.getHeight()) / 2 + metrics.getAscent();
        g.drawString("SB", x, y);
        g.dispose();
        return image;
    }

    private static javafx.scene.image.Image appIcon() {
        return javafx.embed.swing.SwingFXUtils.toFXImage(trayImage(), null);
    }

    private static Region spacer(double height) {
        Region r = new Region();
        r.setMinHeight(height);
        r.setPrefHeight(height);
        return r;
    }

    private static VBox growV(Node node) {
        VBox box = new VBox(node);
        VBox.setVgrow(node, Priority.ALWAYS);
        box.setFillWidth(true);
        VBox.setVgrow(box, Priority.ALWAYS);
        return box;
    }

    public static void main(String[] args) { launch(args); }
}
