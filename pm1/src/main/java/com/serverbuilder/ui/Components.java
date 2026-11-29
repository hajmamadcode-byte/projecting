package com.serverbuilder.ui;

import javafx.animation.*;

import javafx.beans.binding.Bindings;
import javafx.beans.property.BooleanProperty;
import javafx.geometry.*;
import javafx.scene.Node;
import javafx.scene.control.*;
import javafx.scene.control.ContentDisplay;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;
import javafx.util.Duration;
import org.kordamp.ikonli.Ikon;
import org.kordamp.ikonli.javafx.FontIcon;

import java.util.Locale;
import java.util.function.Consumer;

/**
 * Small, reusable JavaFX building blocks. All of them are theme-aware through the
 * style classes defined in /css/styles.css, so light and dark mode stay in sync.
 */
public final class Components {
    private Components() {}

    /* ------------------------------------------------------------ text */

    public static Label label(String text, String... styles) {
        Label l = new Label(text);
        l.getStyleClass().addAll(styles);
        l.setWrapText(true);
        return l;
    }

    public static Label heading(String text) { return label(text, "heading"); }

    public static Label icon(Ikon glyph, String styleClass, int size) {
        FontIcon icon = new FontIcon(glyph);
        icon.setIconSize(size);
        Label holder = new Label();
        holder.setGraphic(icon);
        holder.getStyleClass().add(styleClass);
        return holder;
    }

    /** Formats a number with Persian digits, e.g. {@code ۱۲}. */
    public static String fa(long value) {
        String digits = String.format(Locale.ROOT, "%d", value);
        StringBuilder out = new StringBuilder();
        for (char c : digits.toCharArray()) out.append(c >= '0' && c <= '9' ? (char) ('۰' + (c - '0')) : c);
        return out.toString();
    }

    /** Persian digits for a number formatted by JavaFX (e.g. "۱۲" from a binding). */
    public static String faDigits(String value) {
        if (value == null) return "";
        StringBuilder out = new StringBuilder();
        for (char c : value.toCharArray()) out.append(c >= '0' && c <= '9' ? (char) ('۰' + (c - '0')) : c);
        return out.toString();
    }

    /* ---------------------------------------------------------- buttons */

    public static Button button(String text, Ikon glyph, String style, Runnable action) {
        Button b = new Button(text);
        if (glyph != null) b.setGraphic(new FontIcon(glyph));
        b.getStyleClass().add(style);
        b.setContentDisplay(glyph == null ? ContentDisplay.TEXT_ONLY : ContentDisplay.LEFT);
        b.setAlignment(Pos.CENTER_RIGHT);
        b.setOnAction(e -> action.run());
        return b;
    }

    public static Button button(String text, Ikon glyph, String style, Consumer<Button> action) {
        Button b = new Button(text);
        if (glyph != null) b.setGraphic(new FontIcon(glyph));
        b.getStyleClass().add(style);
        b.setAlignment(Pos.CENTER_RIGHT);
        b.setOnAction(e -> action.accept(b));
        return b;
    }

    public static Button iconButton(Ikon glyph, String tooltip, Runnable action) {
        Button b = new Button();
        b.setGraphic(new FontIcon(glyph));
        b.getStyleClass().add("icon-button");
        b.setTooltip(new Tooltip(tooltip));
        b.setAccessibleText(tooltip);
        b.setOnAction(e -> action.run());
        return b;
    }

    /* ------------------------------------------------------------ cards */

    public static VBox card(Node... children) {
        VBox v = new VBox(14, children);
        v.getStyleClass().add("card");
        v.setFillWidth(true);
        return v;
    }

    public static VBox group(Node... children) {
        VBox v = new VBox(10, children);
        v.getStyleClass().add("card");
        VBox.setVgrow(v, Priority.NEVER);
        return v;
    }

    /** A compact metric tile: icon + big value + caption. */
    public static VBox tile(Ikon glyph, String caption, String styleName) {
        Label value = label("۰", "stat-value", styleName);
        value.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        VBox box = new VBox(4, icon(glyph, styleName.equals("blue") ? "tile blue" : "tile", 18), value, label(caption, "muted"));
        box.getStyleClass().addAll("tile", styleName);
        box.setMinWidth(150);
        HBox.setHgrow(box, Priority.ALWAYS);
        box.setUserData(value);
        return box;
    }

    /** Extracts the value label of a tile produced by {@link #tile}. */
    public static Label tileValue(VBox tile) { return (Label) tile.getUserData(); }

    /* ------------------------------------------------------- page frame */

    /** Standard page header: eyebrow, title, subtitle. */
    public static VBox header(String eyebrow, String title, String subtitle) {
        VBox v = new VBox(6, label(eyebrow, "eyebrow"), label(title, "title"));
        if (subtitle != null && !subtitle.isBlank()) v.getChildren().add(label(subtitle, "muted"));
        return v;
    }

    public static VBox page(String eyebrow, String title, String subtitle, Node... children) {
        VBox v = new VBox(20);
        v.setPadding(new Insets(30, 32, 34, 32));
        v.setMaxWidth(1080);
        v.getChildren().add(header(eyebrow, title, subtitle));
        v.getChildren().addAll(children);
        v.setFillWidth(true);
        return v;
    }

    /** Two-column responsive grid: children stack when the window is narrow. */
    public static GridPane grid(double hgap, double vgap) {
        GridPane g = new GridPane();
        g.setHgap(hgap);
        g.setVgap(vgap);
        ColumnConstraints left = new ColumnConstraints();
        left.setPercentWidth(50);
        left.setHgrow(Priority.ALWAYS);
        left.setMinWidth(320);
        ColumnConstraints right = new ColumnConstraints();
        right.setPercentWidth(50);
        right.setHgrow(Priority.ALWAYS);
        right.setMinWidth(320);
        g.getColumnConstraints().addAll(left, right);
        return g;
    }

    /**
     * Two-column layout that automatically stacks into one column on narrow windows.
     * Column 0 sits on the right because the whole app runs in RTL orientation.
     */
    public static Pane columns(Node primary, Node secondary) {
        return new Columns(primary, secondary);
    }

    public static final class Columns extends GridPane {
        private final Node first, second;
        private boolean stacked;

        Columns(Node first, Node second) {
            this.first = first;
            this.second = second;
            setHgap(18);
            setVgap(18);
            ColumnConstraints col = new ColumnConstraints();
            col.setPercentWidth(50);
            col.setFillWidth(true);
            col.setHgrow(Priority.ALWAYS);
            col.setMinWidth(10);
            getColumnConstraints().addAll(col, copy(col));
            add(first, 0, 0);
            add(second, 1, 0);
            widthProperty().addListener((o, a, b) -> relayout(b.doubleValue()));
        }

        private static ColumnConstraints copy(ColumnConstraints c) {
            ColumnConstraints n = new ColumnConstraints();
            n.setPercentWidth(c.getPercentWidth());
            n.setHgrow(c.getHgrow());
            n.setMinWidth(10);
            return n;
        }

        private void relayout(double width) {
            boolean shouldStack = width > 0 && width < 760;
            if (shouldStack == stacked) return;
            stacked = shouldStack;
            if (stacked) {
                getColumnConstraints().forEach(c -> c.setPercentWidth(100));
                add(second, 0, 1);
            } else {
                getColumnConstraints().get(1).setPercentWidth(50);
                add(second, 1, 0);
            }
        }
    }

    public static HBox row(double spacing, Node... nodes) {
        HBox r = new HBox(spacing, nodes);
        r.setAlignment(Pos.CENTER_RIGHT);
        return r;
    }

    /**
     * A row in which only the <em>first</em> child hugs the right edge and the remaining
     * children keep their natural node order (icons before text, label then toggle).
     * Mixing nodeOrientation on individual children is fragile because CSS re-applies it.
     */
    public static HBox fluidRow(double spacing, Node... nodes) {
        HBox r = new HBox(spacing, nodes);
        r.setAlignment(Pos.CENTER_LEFT);
        r.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        if (nodes.length > 0) HBox.setHgrow(nodes[0], Priority.ALWAYS);
        return r;
    }

    /** Label + icon button packed to the right, e.g. a field with a "browse" button. */
    public static HBox fieldRow(Node field, Node... actions) {
        HBox r = new HBox(8);
        r.getChildren().add(field);
        if (field instanceof javafx.scene.layout.Region region) HBox.setHgrow(region, Priority.ALWAYS);
        r.getChildren().addAll(actions);
        r.setAlignment(Pos.CENTER_LEFT);
        r.setNodeOrientation(NodeOrientation.LEFT_TO_RIGHT);
        return r;
    }

    public static VBox stack(Node... nodes) {
        VBox v = new VBox(10, nodes);
        v.setFillWidth(true);
        return v;
    }

    /* ----------------------------------------------------------- fields */

    public static TextField field(String text, String prompt) {
        TextField f = new TextField(text);
        f.setPromptText(prompt);
        f.setMaxWidth(Double.MAX_VALUE);
        return f;
    }

    public static ScrollPane scroll(Node node) {
        ScrollPane s = new ScrollPane(node);
        s.setFitToWidth(true);
        s.setHbarPolicy(ScrollPane.ScrollBarPolicy.NEVER);
        s.setVbarPolicy(ScrollPane.ScrollBarPolicy.AS_NEEDED);
        return s;
    }

    /* ------------------------------------------------------------ misc */

    public static void copy(String value) {
        var content = new javafx.scene.input.ClipboardContent();
        content.putString(value);
        javafx.scene.input.Clipboard.getSystemClipboard().setContent(content);
    }

    /** Binds a label's text to a status LED + description, driven by a boolean property. */
    public static void bindLed(Label led, BooleanProperty active, String on, String off) {
        led.textProperty().bind(Bindings.when(active).then("● " + on).otherwise("● " + off));
        Runnable sync = () -> {
            led.getStyleClass().setAll("led", "label", active.get() ? "on" : "off");
        };
        sync.run();
        active.addListener((o, a, b) -> sync.run());
    }

    public static void pulse(Node node) {
        ScaleTransition s = new ScaleTransition(Duration.millis(700), node);
        s.setFromX(0.2); s.setFromY(0.2); s.setToX(1.05); s.setToY(1.05);
        s.setInterpolator(Interpolator.SPLINE(0.15, 0.6, 0.25, 1.0));
        s.play();
    }

    public static void fadeIn(Node node, int millis) {
        FadeTransition f = new FadeTransition(Duration.millis(millis), node);
        f.setFromValue(0.2); f.setToValue(1); f.play();
    }

    /** Glass-y "value" chip used to display secondary info. */
    public static Label chip(String text) { return label(text, "badge"); }

    public static Label coloredDot(Color color) {
        Label l = new Label("●");
        l.setStyle("-fx-text-fill: " + color.toString().replace("0x", "#").substring(0, 7) + ";");
        return l;
    }



    public static Region grow() {
        Region r = new Region();
        HBox.setHgrow(r, Priority.ALWAYS);
        VBox.setVgrow(r, Priority.ALWAYS);
        return r;
    }

    /** Bottom-anchored toast stack: newest on top, click to dismiss. */
    public static final class Toaster {
        private final StackPane layer = new StackPane();
        private final VBox stack = new VBox(10);
        private static final int MAX_VISIBLE = 4;

        public Toaster() {
            layer.setPickOnBounds(false);
            stack.setPickOnBounds(false);
            stack.setAlignment(Pos.BOTTOM_CENTER);
            StackPane.setAlignment(stack, Pos.BOTTOM_CENTER);
            StackPane.setMargin(stack, new Insets(26, 26, 26, 26));
            layer.getChildren().add(stack);
            layer.setMouseTransparent(false);
        }

        public StackPane node() { return layer; }

        public void show(String message, boolean error) {
            if (message == null || message.isBlank()) return;
            Label notice = label(message, "toast");
            if (error) notice.getStyleClass().add("error");
            notice.setMaxWidth(600);
            notice.setWrapText(true);
            notice.setCursor(javafx.scene.Cursor.HAND);
            notice.setOnMouseClicked(e -> dismiss(notice));
            stack.getChildren().add(notice);
            while (stack.getChildren().size() > MAX_VISIBLE) stack.getChildren().remove(0);

            FadeTransition fadeIn = new FadeTransition(Duration.millis(220), notice);
            fadeIn.setFromValue(0);
            fadeIn.setToValue(1);
            TranslateTransition rise = new TranslateTransition(Duration.millis(280), notice);
            rise.setFromY(26);
            rise.setToY(0);
            rise.setInterpolator(Interpolator.SPLINE(0.2, 0.8, 0.2, 1));
            ScaleTransition pop = new ScaleTransition(Duration.millis(280), notice);
            pop.setFromX(0.96);
            pop.setFromY(0.96);
            pop.setToX(1);
            pop.setToY(1);
            PauseTransition hold = new PauseTransition(Duration.seconds(error ? 5.5 : 3.6));
            FadeTransition fadeOut = new FadeTransition(Duration.millis(320), notice);
            fadeOut.setToValue(0);
            fadeOut.setOnFinished(e -> stack.getChildren().remove(notice));
            SequentialTransition sequence = new SequentialTransition(
                    new ParallelTransition(fadeIn, rise, pop), hold, fadeOut);
            notice.setUserData(sequence);
            sequence.play();
        }

        private void dismiss(Label notice) {
            if (notice.getUserData() instanceof Animation a) a.stop();
            FadeTransition out = new FadeTransition(Duration.millis(200), notice);
            out.setToValue(0);
            out.setOnFinished(e -> stack.getChildren().remove(notice));
            out.play();
        }
    }
}
