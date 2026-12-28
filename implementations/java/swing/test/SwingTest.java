package com.github.oz_coden.reversi_game_sample;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseEvent;
import java.awt.image.BufferedImage;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class SwingTest {
    private static final String BLACK = "Current Turn: ⚫ Black";
    private static final String WHITE = "Current Turn: ⚪ White";

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }

    private record View(JLabel turn, JLabel score, Container grid) {
        static View of(Container panel) {
            var layout = (BorderLayout) panel.getLayout();
            var status = (Container) layout.getLayoutComponent(BorderLayout.NORTH);
            var bar = (BorderLayout) status.getLayout();
            return new View((JLabel) bar.getLayoutComponent(BorderLayout.WEST),
                    (JLabel) bar.getLayoutComponent(BorderLayout.EAST),
                    (Container) layout.getLayoutComponent(BorderLayout.CENTER));
        }

        void status(String expectedTurn, int black, int white) {
            check(turn.getText().equals(expectedTurn), "turn: " + turn.getText());
            check(score.getText().equals("⚫ Black: " + black + "   ⚪ White: " + white),
                    "score: " + score.getText());
        }

        Component cell(int row, int col) {
            return grid.getComponent(row * Board.BOARD_SIZE + col);
        }

        void press(int row, int col, int button) {
            var target = cell(row, col);
            target.dispatchEvent(new MouseEvent(target, MouseEvent.MOUSE_PRESSED,
                    System.currentTimeMillis(), 0, 30, 30, 1, false, button));
        }

        Color center(int row, int col) {
            var target = cell(row, col);
            var image = new BufferedImage(62, 62, BufferedImage.TYPE_INT_RGB);
            var graphics = image.createGraphics();
            try {
                target.setSize(62, 62);
                target.paint(graphics);
            } finally {
                graphics.dispose();
            }
            return new Color(image.getRGB(31, 31));
        }
    }

    private final List<String> messages = new ArrayList<>();
    private final View view = View.of(new GameView(this::notice));
    private final Color background = view.cell(0, 0).getBackground();

    private void notice(String message) {
        messages.add(message);
        switch (messages.size()) {
            case 1 -> {
                view.status(WHITE, 22, 10);
                check(view.center(3, 0).getGreen() > background.getGreen(), "White hint after pass");
            }
            case 2 -> {
                view.status(BLACK, 28, 34);
                check(view.center(0, 3).getGreen() < background.getGreen(), "Black hint after pass");
            }
            case 3 -> view.status("Finished!", 32, 32);
            case 4 -> {
                view.status("Finished!", 13, 0);
                check(view.center(0, 1).equals(background), "no hint at game over");
            }
            default -> throw new AssertionError("unexpected notification: " + message);
        }
    }

    private void replay(List<TestGames.Move> moves) {
        for (var move : moves) {
            view.press(move.row(), move.col(), MouseEvent.BUTTON1);
        }
        view.status(BLACK, 2, 2);
    }

    private void exercisePanel() {
        view.status(BLACK, 2, 2);
        check(view.center(3, 3).equals(Color.WHITE), "initial white disc");
        check(view.center(2, 3).getGreen() < background.getGreen(), "opening hint");
        view.press(2, 3, MouseEvent.BUTTON3);
        view.press(2, 3, MouseEvent.BUTTON2);
        view.press(0, 0, MouseEvent.BUTTON1);
        view.press(3, 3, MouseEvent.BUTTON1);
        view.status(BLACK, 2, 2);
        replay(TestGames.DRAW);
        replay(TestGames.ELIMINATION);
        check(messages.equals(List.of(
                "Black has nowhere to place the piece, so they pass.",
                "White has nowhere to place the piece, so they pass.",
                "Finished!\nBlack: 32  White: 32\nDraw!",
                "Finished!\nBlack: 13  White: 0\nBlack Wins!")), "notifications: " + messages);
    }

    private static void exerciseWindow() {
        var window = Arrays.stream(Frame.getFrames()).filter(Main.class::isInstance)
                .map(Main.class::cast).findFirst().orElseThrow();
        try {
            check(window.isShowing(), "main should show the game");
            View view = View.of(window.getContentPane());
            view.status(BLACK, 2, 2);
            view.press(2, 3, MouseEvent.BUTTON1);
            view.status(WHITE, 4, 1);
            check(view.center(3, 3).equals(Color.BLACK), "captured disc is painted black");
        } finally {
            window.dispose();
        }
    }

    public static void main(String[] args) throws Exception {
        SwingUtilities.invokeAndWait(() -> new SwingTest().exercisePanel());
        System.out.println("Swing panel, input, rendering, notifications and restart passed");
        if (!GraphicsEnvironment.isHeadless()) {
            Main.main(new String[0]);
            SwingUtilities.invokeAndWait(SwingTest::exerciseWindow);
            System.out.println("Swing window launch and move passed");
        }
    }
}
