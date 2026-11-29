package com.serverbuilder.ui;

import javafx.animation.*;
import javafx.geometry.*;
import javafx.scene.Scene;
import javafx.scene.control.Label;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;
import javafx.scene.shape.Circle;
import javafx.scene.text.Font;
import javafx.stage.*;
import javafx.util.Duration;
import org.kordamp.ikonli.fontawesome5.FontAwesomeSolid;

/** Borderless, animated splash shown while services boot on the worker thread. */
public final class SplashScreen {
    private final Stage stage = new Stage(StageStyle.TRANSPARENT);
    private final Label status = new Label("در حال آماده‌سازی موتور…");
    private final Region bar = new Region();

    public SplashScreen() {
        try (var font = getClass().getResourceAsStream("/fonts/Vazirmatn.ttf")) {
            if (font != null) Font.loadFont(font, 14);
        } catch (Exception ignored) {}

        StackPane logo = new StackPane(new org.kordamp.ikonli.javafx.FontIcon(FontAwesomeSolid.BOLT));
        logo.getStyleClass().add("logo-tile");
        ((org.kordamp.ikonli.javafx.FontIcon) logo.getChildren().get(0)).setIconSize(30);
        logo.setStyle(logo.getStyle() + " -fx-min-width:64px; -fx-min-height:64px; "
                + "-fx-max-width:64px; -fx-max-height:64px; -fx-background-radius:22px;");

        Label title = Components.label("سازنده سرور", "title");
        Label subtitle = Components.label("SERVER BUILDER", "eyebrow");
        Label tagline = Components.label("ارتباط‌های بزرگ، از همین‌جا شروع می‌شوند", "muted");
        status.getStyleClass().add("muted");
        status.setStyle("-fx-font-size: 11.5px;");

        Region track = new Region();
        track.setStyle("-fx-background-color: rgba(255,255,255,0.10); -fx-background-radius: 6;");
        track.setPrefHeight(5);
        track.setMaxWidth(Double.MAX_VALUE);
        bar.setStyle("-fx-background-color: linear-gradient(to left, #6aa7f5, #5fe3c4); -fx-background-radius: 6;");
        bar.setPrefHeight(5);
        bar.setMaxWidth(60);
        StackPane trackPane = new StackPane(bar);
        StackPane.setAlignment(bar, Pos.CENTER_RIGHT);

        // A small orbit of glowing dots behind the logo.
        StackPane art = new StackPane(orbit(120, 0.22), orbit(88, 0.16), logo);
        art.setPrefHeight(150);

        VBox content = new VBox(8, art, title, subtitle, tagline, spacer(6), trackPane, status);
        content.setAlignment(Pos.CENTER);
        content.setPadding(new Insets(30, 54, 30, 54));
        content.setNodeOrientation(NodeOrientation.RIGHT_TO_LEFT);
        content.getStyleClass().add("splash");

        Scene scene = new Scene(content, 520, 380);
        scene.setFill(Color.TRANSPARENT);
        var css = getClass().getResource("/css/styles.css");
        if (css != null) scene.getStylesheets().add(css.toExternalForm());
        stage.initStyle(StageStyle.TRANSPARENT);
        stage.setScene(scene);

        // Animated indeterminate bar: a small segment sweeps the track.
        TranslateTransition sweep = new TranslateTransition(Duration.millis(1150), bar);
        sweep.setFromX(-190);
        sweep.setToX(190);
        sweep.setInterpolator(Interpolator.EASE_BOTH);
        sweep.setCycleCount(Animation.INDEFINITE);
        sweep.play();

        FadeTransition fade = new FadeTransition(Duration.millis(500), content);
        fade.setFromValue(0);
        fade.setToValue(1);
        fade.play();
        Components.pulse(logo);
    }

    private static Pane orbit(double size, double opacity) {
        Circle c = new Circle(size / 2);
        c.setFill(Color.TRANSPARENT);
        c.setStroke(Color.web("#5fe3c4", opacity));
        c.setStrokeWidth(1.2);
        StackPane p = new StackPane(c);
        p.setMaxSize(size, size);
        RotateTransition spin = new RotateTransition(Duration.seconds(14), c);
        spin.setByAngle(360);
        spin.setCycleCount(Animation.INDEFINITE);
        spin.setInterpolator(Interpolator.LINEAR);
        spin.play();
        return p;
    }

    private static Region spacer(double h) {
        Region r = new Region();
        r.setMinHeight(h);
        return r;
    }

    public void setStatus(String text) { status.setText(text); }

    public void show() {
        stage.centerOnScreen();
        stage.show();
    }

    /** Fades out and disposes. */
    public void close() {
        FadeTransition fade = new FadeTransition(Duration.millis(240), stage.getScene().getRoot());
        fade.setToValue(0);
        fade.setOnFinished(e -> stage.close());
        fade.play();
    }
}
