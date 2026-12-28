package com.github.oz_coden.reversi_game_sample;

/** Owns the board, turn resolution and scoring for one local two-player game. */
final class Game {
    enum TurnResult { ILLEGAL, NEXT, PASS, FINISHED }
    enum Outcome { BLACK_WIN, WHITE_WIN, DRAW }

    private final Board board = new Board();
    private Cell currentPlayer = Cell.BLACK;

    boolean isFinished() {
        return currentPlayer == null;
    }

    Cell currentPlayer() {
        if (isFinished()) throw new IllegalStateException("No turn after the game ends");
        return currentPlayer;
    }

    Outcome outcome() {
        if (!isFinished()) throw new IllegalStateException("The game is still active");
        int margin = count(Cell.BLACK) - count(Cell.WHITE);
        if (margin > 0) return Outcome.BLACK_WIN;
        if (margin < 0) return Outcome.WHITE_WIN;
        return Outcome.DRAW;
    }

    Cell cellAt(int row, int col) {
        return board.getCell(row, col);
    }

    int count(Cell cell) {
        return board.count(cell);
    }

    boolean canPlay(int row, int col) {
        return !isFinished() && board.canPlace(row, col, currentPlayer);
    }

    TurnResult play(int row, int col) {
        if (isFinished() || !board.tryPlaceAndFlip(row, col, currentPlayer)) {
            return TurnResult.ILLEGAL;
        }

        Cell opponent = currentPlayer.getOpponent();
        if (board.hasValidMove(opponent)) {
            currentPlayer = opponent;
            return TurnResult.NEXT;
        }
        if (board.hasValidMove(currentPlayer)) return TurnResult.PASS;

        currentPlayer = null;
        return TurnResult.FINISHED;
    }

    void reset() {
        board.init();
        currentPlayer = Cell.BLACK;
    }
}
