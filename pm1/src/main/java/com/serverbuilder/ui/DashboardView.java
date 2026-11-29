package com.serverbuilder.ui;

import com.serverbuilder.AppContext;
import com.serverbuilder.utils.NetworkUtils;
import javafx.application.Platform;
import javafx.geometry.*;
import javafx.scene.Node;
import javafx.scene.control.*;
import javafx.scene.control.ContentDisplay;
import javafx.scene.input.MouseEvent;
import javafx.scene.layout.*;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;
import static com.serverbuilder.ui.Components.*;

import java.util.List;
import java.util.function.Consumer;

/**
 * Landing screen: live metrics, the two primary "choice" cards, and recent history.
 */
public final class DashboardView extends VBox {
    private final HBox choices = new HBox(18);
    private final VBox choicesBox = new VBox(18, choices);
    private boolean stacked;

    public DashboardView(AppContext app, Consumer<String> navigate) {

        /* ---- live metrics ---- */
        VBox visitors = tile(FontAwesomeSolid.EYE, "بازدیدکننده فعال", "accent");
        VBox users = tile(FontAwesomeSolid.USER_FRIENDS, "کاربر چت", "blue");
        VBox tunnels = tile(FontAwesomeSolid.GLOBE, "لینک‌های فعال", "accent");
        VBox uptime = tile(FontAwesomeSolid.BOLT, "سرویس‌های فعال", "blue");
        tileValue(visitors).textProperty().bind(app.fileVisitors.asString().map(Components::faDigits));
        tileValue(users).textProperty().bind(app.chatUsers.asString().map(Components::faDigits));
        tileValue(tunnels).textProperty().bind(app.tunnelUrl.map(u -> u == null || u.isBlank() ? "۰" : "۱"));
        tileValue(uptime).textProperty().bind(
                javafx.beans.binding.Bindings.createStringBinding(
                        () -> fa((app.fileActive.get() ? 1 : 0) + (app.chatActive.get() ? 1 : 0)) + " / ۲",
                        app.fileActive, app.chatActive));
        // On narrow windows the four metrics wrap into a 2×2 block instead of squashing.
        FlowPane metrics = new FlowPane(14, 14);
        metrics.setRowValignment(VPos.TOP);
        metrics.setAlignment(Pos.TOP_RIGHT);
        metrics.getChildren().addAll(visitors, users, tunnels, uptime);
        // Fixed-width tiles keep the value, caption and icon on one axis.
        for (VBox t : new VBox[]{visitors, users, tunnels, uptime}) {
            t.setMinWidth(160);
            t.setPrefWidth(160);
            t.setMaxWidth(160);
            t.setAlignment(Pos.TOP_RIGHT);
        }

        /* ---- hero ---- */
        Label hello = label(greeting(), "eyebrow");
        Label headline = label("ایده‌هایت را آنلاین کن.", "title");
        Label sub = label("یک مرکز فرمان کوچک برای میزبانی فایل و گفت‌وگوی زنده؛ همه‌چیز روی دستگاه خودت، "
                + "با یک لینک آماده اشتراک‌گذاری.", "muted");
        sub.setMaxWidth(620);
        HBox deviceRow = fluidRow(8,
                chip("IP محلی: " + NetworkUtils.localIp()),
                chip("مسیر داده: " + shorten(app.data.toString(), 30)));
        VBox heroText = new VBox(10, hello, headline, sub, deviceRow);
        heroText.setAlignment(Pos.TOP_RIGHT);
        heroText.setMaxWidth(Double.MAX_VALUE);
        HBox hero = new HBox(20, heroText);
        hero.getStyleClass().add("card");
        hero.getStyleClass().add("hero");
        HBox.setHgrow(heroText, Priority.ALWAYS);
        hero.setPadding(new Insets(28));

        /* ---- choice cards ---- */
        VBox serverChoice = choiceCard("01 / HOSTING", "سرور فایل بساز",
                "یک پوشه را انتخاب کن و با یک کلیک منتشر شو. QR، لینک عمومی و آمار بازدید همه در دسترس‌اند.",
                FontAwesomeSolid.SERVER, false,
                () -> navigate.accept("server"), statusFor(app.fileActive, "در حال سرو فایل", "آماده به کار"));
        VBox chatChoice = choiceCard("02 / MESSENGER", "اتاق گفت‌وگو بساز",
                "اتاق‌های زنده روی WebSocket، تاریخچه در SQLite، ارسال تصویر و فایل، بدون نصب برای مهمان‌ها.",
                FontAwesomeSolid.COMMENT_DOTS, true,
                () -> navigate.accept("messenger"), statusFor(app.chatActive, "گفت‌وگو فعال", "آماده به کار"));
        choices.setNodeOrientation(javafx.geometry.NodeOrientation.RIGHT_TO_LEFT);
        HBox.setHgrow(serverChoice, Priority.ALWAYS);
        HBox.setHgrow(chatChoice, Priority.ALWAYS);
        choices.getChildren().setAll(serverChoice, chatChoice);
        choicesBox.getChildren().setAll(choices);
        choicesBox.widthProperty().addListener((o, a, b) -> {
            boolean narrow = b.doubleValue() > 0 && b.doubleValue() < 760;
            if (narrow == stacked) return;
            stacked = narrow;
            choicesBox.getChildren().setAll(narrow ? new Node[]{serverChoice, chatChoice} : new Node[]{choices});
        });

        /* ---- history ---- */
        Label count = label("", "badge");
        VBox historyList = new VBox(8);
        Runnable reload = () -> app.execute(() -> {
            List<String> rows = app.db.history();
            Platform.runLater(() -> {
                historyList.getChildren().clear();
                count.setText(fa(rows.size()) + " اجرا");
                if (rows.isEmpty()) {
                    historyList.getChildren().add(label("هنوز سروری اجرا نشده است. اولین سرور را بساز!", "muted"));
                    return;
                }
                for (String raw : rows) historyList.getChildren().add(historyRow(raw));
            });
        });
        reload.run();

        HBox historyHead = new HBox(10, label("تاریخچه اجراها", "heading"),
                grow(), count,
                button("به‌روزرسانی", FontAwesomeSolid.SYNC_ALT, "ghost", reload));
        historyHead.setAlignment(Pos.CENTER_RIGHT);
        VBox history = new VBox(12, historyHead, historyList);
        history.getStyleClass().add("card");

        VBox body = page("YOUR LOCAL CLOUD / فضای شخصی تو", "به سازنده سرور خوش آمدی",
                "سرویس‌ها فقط تا وقتی فعال‌اند که برنامه باز باشد؛ روی هر لینک کافی است کلیک کنی.",
                hero, metrics, choicesBox, history);
        getChildren().add(body);
    }

    /* --------------------------------------------------------- helpers */

    private static javafx.beans.binding.StringBinding statusFor(
            javafx.beans.value.ObservableValue<Boolean> flag, String on, String off) {
        return javafx.beans.binding.Bindings.createStringBinding(
                () -> flag.getValue() ? "● " + on : "○ " + off, flag);
    }

    private static VBox choiceCard(String eyebrow, String title, String description,
                                   org.kordamp.ikonli.Ikon glyph, boolean blue,
                                   Runnable action, javafx.beans.binding.StringBinding status) {
        StackPane iconTile = new StackPane(new org.kordamp.ikonli.javafx.FontIcon(glyph));
        iconTile.getStyleClass().add("choice-icon");
        Label statusLabel = label("", blue ? "badge blue" : "badge");
        statusLabel.textProperty().bind(status);
        HBox top = new HBox(12, iconTile, grow(), statusLabel);
        top.setAlignment(Pos.CENTER_RIGHT);

        Label cta = label(blue ? "ورود به پیام‌رسان" : "رفتن به میزبانی", blue ? "stat-value blue" : "stat-value accent");
        cta.setStyle("-fx-font-size: 13px;");
        org.kordamp.ikonli.javafx.FontIcon arrow = new org.kordamp.ikonli.javafx.FontIcon(FontAwesomeSolid.ARROW_LEFT);
        arrow.setIconSize(13);
        cta.setGraphic(arrow);
        cta.setContentDisplay(ContentDisplay.LEFT);
        cta.setGraphicTextGap(8);
        Label titleLabel = label(title, "heading");
        titleLabel.setAlignment(Pos.CENTER_RIGHT);
        Label descLabel = label(description, "muted");
        descLabel.setAlignment(Pos.TOP_RIGHT);
        descLabel.setMaxWidth(Double.MAX_VALUE);
        HBox ctaRow = new HBox(8, cta);
        ctaRow.setAlignment(Pos.CENTER_LEFT);
        VBox card = new VBox(9, top, label(eyebrow, "eyebrow"), titleLabel, descLabel, grow(), ctaRow);
        card.getStyleClass().add("choice");
        if (blue) card.getStyleClass().add("blue");
        card.setMinWidth(300);
        card.setMinHeight(230);
        card.setOnMouseClicked((MouseEvent e) -> action.run());
        card.setCursor(javafx.scene.Cursor.HAND);
        card.setAccessibleText(title);
        return card;
    }

    private static HBox historyRow(String raw) {
        // Format: "started | kind :port  path"
        String[] parts = raw.split("\\|", 3);
        String time = parts.length > 0 ? parts[0].trim() : raw;
        String rest = parts.length > 1 ? parts[1].replace(":", " • پورت ").trim() : "";
        String path = parts.length > 2 ? parts[2].trim() : "";
        Label kindBadge = chip(rest.isEmpty() ? "اجرا" : rest);
        Label where = label(shorten(path, 60), "muted");
        where.setStyle("-fx-font-size: 11px;");
        Label when = label(time, "muted");
        when.setStyle("-fx-font-size: 11px;");
        VBox text = new VBox(2, kindBadge, where);
        HBox row = new HBox(12, when, grow(), text);
        row.setAlignment(Pos.CENTER_RIGHT);
        row.getStyleClass().add("card");
        row.getStyleClass().add("plain");
        row.setPadding(new Insets(12, 16, 12, 16));
        return row;
    }

    private static String greeting() {
        int h = java.time.LocalTime.now().getHour();
        String part = h < 5 ? "شب بخیر" : h < 12 ? "صبح بخیر" : h < 17 ? "ظهر بخیر" : h < 20 ? "عصر بخیر" : "شب بخیر";
        return part + " • " + java.time.LocalDate.now().format(
                java.time.format.DateTimeFormatter.ofPattern("d MMMM yyyy", new java.util.Locale("fa", "IR")));
    }

    private static String shorten(String value, int max) {
        if (value == null) return "—";
        return value.length() <= max ? value : "…" + value.substring(value.length() - max);
    }
}
