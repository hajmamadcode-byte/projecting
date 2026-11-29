package com.serverbuilder.ui;

import com.serverbuilder.AppContext;
import com.serverbuilder.messenger.UserManager;
import com.serverbuilder.utils.NetworkUtils;
import javafx.application.Platform;
import javafx.geometry.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;
import static com.serverbuilder.ui.Components.*;

import java.nio.file.Path;
import java.util.function.Consumer;

/** Messenger control panel: starts the chat server and hands out the link. */
public final class MessengerView extends VBox {
    private static final String[] AVATARS = {"🚀", "🌙", "💎", "🎨", "👾", "🌿"};

    public MessengerView(AppContext app, Consumer<String> openBrowser) {
        TextField port = field(app.chatPort, "پورت پیام‌رسان");
        port.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);

        Button start = button("شروع پیام‌رسان", FontAwesomeSolid.COMMENT_DOTS, "primary", () -> {
            String value = port.getText().trim();
            String storage = app.storage;
            app.execute(() -> {
                int number = ServerView.parsePort(value);
                app.messenger.start(number, Path.of(storage));
                app.db.record("چت", number, storage);
                app.db.settingPut("chatPort", String.valueOf(number));
                String local = "http://" + NetworkUtils.localIp() + ":" + number + "/chat";
                Platform.runLater(() -> {
                    app.chatPort = String.valueOf(number);
                    app.chatActive.set(true);
                    app.tunnelUrl.set("");
                    app.chatUrl.set(local);
                    app.toast.accept("پیام‌رسان آماده گفت‌وگو است؛ لینک را به دوستانت بده");
                });
                if (app.autoTunnel) ServerView.openTunnel(app, number, app.chatUrl, true);
            });
        });

        Button stop = button("توقف پیام‌رسان", FontAwesomeSolid.STOP, "danger", () -> app.execute(() -> {
            app.tunnel.close();
            app.messenger.close();
            Platform.runLater(() -> {
                app.chatActive.set(false);
                app.chatUrl.set("");
                app.tunnelUrl.set("");
            });
        }));

        Button open = button("باز کردن چت", FontAwesomeSolid.EXTERNAL_LINK_ALT, "secondary", () -> {
            String url = app.chatUrl.get();
            if (url != null && !url.isBlank()) openBrowser.accept(url);
        });

        start.disableProperty().bind(app.busy.or(app.chatActive));
        stop.disableProperty().bind(app.busy.or(app.chatActive.not()));
        open.disableProperty().bind(app.chatUrl.isEmpty());
        port.disableProperty().bind(app.chatActive);

        Label led = label("", "led");
        bindLed(led, app.chatActive, "پیام‌رسان فعال است", "پیام‌رسان خاموش است");
        Label users = label("", "stat-value accent");
        users.textProperty().bind(app.chatUsers.asString().map(Components::faDigits));
        Label usersCaption = label("کاربر آنلاین", "muted");

        VBox counter = new VBox(2, users, usersCaption);
        counter.setAlignment(Pos.CENTER);
        VBox counterTile = new VBox(6, new HBox(8, icon(FontAwesomeSolid.USER_FRIENDS, "badge", 14)), counter);
        counterTile.getStyleClass().add("tile");
        counterTile.setMinWidth(130);

        HBox topRow = new HBox(14, counterTile, grow(), led);
        topRow.setAlignment(Pos.CENTER_RIGHT);

        HBox roomChips = row(8);
        for (String room : new String[]{"# گپ عمومی", "# استودیو طراحی", "# توسعه‌دهندگان"}) roomChips.getChildren().add(chip(room));
        HBox.setHgrow(roomChips, Priority.ALWAYS);

        HBox avatarChips = row(6);
        for (String a : AVATARS) {
            Label chipAvatar = label(a, "badge");
            chipAvatar.setStyle(chipAvatar.getStyle() + " -fx-font-size: 15px;");
            avatarChips.getChildren().add(chipAvatar);
        }

        VBox controls = card(
                topRow,
                label("پورت پیام‌رسان", "heading"),
                port,
                row(10, start, stop, open),
                label("اتاق‌ها", "heading"), roomChips,
                label("آواتارهای قابل انتخاب", "heading"), avatarChips,
                label("سه اتاق آماده، تاریخچه SQLite، ارسال تصویر/فایل تا ۵ مگابایت و اعلان مرورگر. "
                        + "ورود فقط با لینک است؛ لینک را با افراد مورد اعتماد به اشتراک بگذار.", "muted"));

        VBox share = ServerView.sharePanel(app, app.chatUrl, app.chatActive, true,
                () -> ServerView.parsePort(port.getText()));

        getChildren().add(page("MESSENGER / گفت‌وگو", "فاصله‌ها را کمتر کن",
                "یک سرور چت کامل روی دستگاه خودت؛ مهمان‌ها فقط با باز کردن یک لینک وارد می‌شوند.",
                columns(controls, share),
                label("نکته امنیتی: این گفت‌وگو رمزنگاری سرتاسری ندارد و تاریخچه روی دیسک رمز نشده ذخیره می‌شود. "
                        + "برای اطلاعات حساس از آن استفاده نکنید.", "muted")));
    }
}
