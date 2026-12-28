package com.github.oz_coden.reversi_game_sample;

import javax.swing.*;
import java.awt.*;
import java.util.function.Consumer;

/** One board and status bar. The window supplies the blocking notification handler. */
@SuppressWarnings("serial") // A live panel and its callbacks are never persisted.
final class GameView extends JPanel {
    private final Game match = new Game();
    private final Consumer<String> showMessage;
    private final JLabel turnLabel = new JLabel();
    private final JLabel scoreLabel = new JLabel();
    private final BoardView grid = new BoardView(this::handleClick);

    GameView(Consumer<String> showMessage) {
        super(new BorderLayout());
        this.showMessage = showMessage;

        JPanel status = new JPanel(new BorderLayout(10, 0));
        status.setBorder(BorderFactory.createEmptyBorder(10, 20, 10, 20));
        Font font = new Font(Font.SANS_SERIF, Font.BOLD, 18);
        turnLabel.setFont(font);
        scoreLabel.setFont(font);
        status.add(turnLabel, BorderLayout.WEST);
        status.add(scoreLabel, BorderLayout.EAST);
        add(status, BorderLayout.NORTH);

        add(grid, BorderLayout.CENTER);
        render();
    }

    private void handleClick(int row, int col) {
        Game.TurnResult result = match.play(row, col);
        if (result == Game.TurnResult.ILLEGAL) return;
        render();

        if (result == Game.TurnResult.PASS) {
            String passed = match.currentPlayer().getOpponent() == Cell.BLACK ? "Black" : "White";
            showMessage.accept(passed + " has nowhere to place the piece, so they pass.");
        } else if (result == Game.TurnResult.FINISHED) {
            showMessage.accept(resultText());
            match.reset();
            render();
        }
    }

    private void render() {
        Cell turn = match.isFinished() ? Cell.EMPTY : match.currentPlayer();
        turnLabel.setText(switch (turn) {
            case BLACK -> "Current Turn: ⚫ Black";
            case WHITE -> "Current Turn: ⚪ White";
            case EMPTY -> "Finished!";
        });
        scoreLabel.setText("⚫ Black: " + match.count(Cell.BLACK)
                + "   ⚪ White: " + match.count(Cell.WHITE));

        grid.render(match, turn);
    }

    private String resultText() {
        String winner = switch (match.outcome()) {
            case BLACK_WIN -> "Black Wins!";
            case WHITE_WIN -> "White Wins!";
            case DRAW -> "Draw!";
        };
        return "Finished!\nBlack: " + match.count(Cell.BLACK)
                + "  White: " + match.count(Cell.WHITE) + "\n" + winner;
    }
}
