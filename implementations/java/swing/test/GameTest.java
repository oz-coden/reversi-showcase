package com.github.oz_coden.reversi_game_sample;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;

public final class GameTest {
    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }

    public static void main(String[] args) {
        checkBoard();
        checkOpening();
        checkGame(TestGames.ELIMINATION, Map.of(), 13, 0, Game.Outcome.BLACK_WIN);
        checkGame(TestGames.REPEATED_PASS, Map.of(58, Cell.BLACK, 59, Cell.BLACK),
                26, 38, Game.Outcome.WHITE_WIN);
        checkGame(TestGames.DRAW, Map.of(28, Cell.BLACK, 58, Cell.WHITE),
                32, 32, Game.Outcome.DRAW);
        checkRandomGames();
    }

    private static void checkBoard() {
        Board board = new Board();
        for (Cell invalid : new Cell[] {null, Cell.EMPTY}) {
            check(!board.canPlace(2, 3, invalid), "invalid player");
            check(!board.hasValidMove(invalid), "invalid player has no moves");
            check(!board.tryPlaceAndFlip(2, 3, invalid), "invalid player cannot move");
        }
        try {
            board.placeAndFlip(8, 3, Cell.BLACK);
            throw new AssertionError("out-of-bounds move accepted");
        } catch (IllegalArgumentException expected) {
            check(board.count(Cell.EMPTY) == 60, "rejected moves preserve the board");
        }
        board.placeAndFlip(2, 3, Cell.BLACK);
        check(board.count(Cell.BLACK) == 4, "direct board move");
    }

    private static void checkOpening() {
        Game match = new Game();
        check(match.currentPlayer() == Cell.BLACK, "Black opens");
        check(match.count(Cell.BLACK) == 2 && match.count(Cell.WHITE) == 2, "initial counts");
        check(match.play(-1, 0) == Game.TurnResult.ILLEGAL, "out of bounds rejected");
        check(match.play(3, 3) == Game.TurnResult.ILLEGAL, "occupied square rejected");
        check(match.play(0, 0) == Game.TurnResult.ILLEGAL, "non-capture rejected");
        check(match.play(2, 3) == Game.TurnResult.NEXT, "legal move");
        check(match.cellAt(3, 3) == Cell.BLACK, "captured disc flipped");
        check(match.count(Cell.BLACK) == 4 && match.count(Cell.WHITE) == 1, "move counts");

        // Black's second move captures to the left and diagonally down-left.
        check(match.play(2, 4) == Game.TurnResult.NEXT, "white sets up a two-direction capture");
        check(match.cellAt(2, 4) == Cell.WHITE && match.cellAt(3, 4) == Cell.WHITE,
                "both capture targets are white before the move");
        check(match.play(2, 5) == Game.TurnResult.NEXT, "two-direction move is legal");
        check(match.cellAt(2, 4) == Cell.BLACK, "horizontal capture flipped");
        check(match.cellAt(3, 4) == Cell.BLACK, "diagonal capture flipped");
        check(match.cellAt(4, 4) == Cell.WHITE, "uncaptured white disc stays white");
    }

    private static void checkGame(List<TestGames.Move> moves, Map<Integer, Cell> passes,
                                  int black, int white, Game.Outcome expected) {
        Game match = new Game();
        for (var move : moves) {
            Cell mover = match.currentPlayer();
            check(match.canPlay(move.row(), move.col()), "legal move " + move.number());
            var result = match.play(move.row(), move.col());
            check(match.cellAt(move.row(), move.col()) == mover, "placed color " + move.number());
            check(match.count(Cell.EMPTY) == 60 - move.number(), "empty count " + move.number());
            if (move.number() == moves.size()) {
                check(result == Game.TurnResult.FINISHED, "game must end");
            } else if (passes.containsKey(move.number())) {
                check(result == Game.TurnResult.PASS, "expected pass " + move.number());
                check(mover.getOpponent() == passes.get(move.number()), "correct player passed");
                check(match.currentPlayer() == mover, "same player moves again");
            } else {
                check(result == Game.TurnResult.NEXT, "no pass " + move.number());
                check(match.currentPlayer() == mover.getOpponent(), "next player");
            }
        }
        check(match.isFinished() && match.outcome() == expected, "correct result " + expected);
        check(match.count(Cell.BLACK) == black && match.count(Cell.WHITE) == white, "score");
        for (int r = 0; r < Board.BOARD_SIZE; r++) {
            for (int c = 0; c < Board.BOARD_SIZE; c++) {
                check(!match.canPlay(r, c), "no legal moves after finish");
                check(match.play(r, c) == Game.TurnResult.ILLEGAL, "no move after finish");
            }
        }
        match.reset();
        check(match.currentPlayer() == Cell.BLACK && match.count(Cell.EMPTY) == 60, "reset");
    }

    private static void checkRandomGames() {
        Game match = new Game();
        int passes = 0;
        for (int seed = 0; seed < 32; seed++) {
            match.reset();
            var random = new Random(seed);
            int occupied = 4;
            while (!match.isFinished()) {
                var legal = new ArrayList<Integer>();
                for (int r = 0; r < 8; r++) {
                    for (int c = 0; c < 8; c++) {
                        if (match.canPlay(r, c)) legal.add(8 * r + c);
                    }
                }
                check(!legal.isEmpty(), "turn must have a legal move");
                Cell before = match.currentPlayer();
                int square = legal.get(random.nextInt(legal.size()));
                Game.TurnResult result = match.play(square / 8, square % 8);
                check(result != Game.TurnResult.ILLEGAL, "listed move must succeed");
                check(match.count(Cell.BLACK) + match.count(Cell.WHITE) == ++occupied,
                        "only one new disc per turn");
                if (result == Game.TurnResult.PASS) {
                    passes++;
                    check(match.currentPlayer() == before, "pass retains player");
                } else if (result == Game.TurnResult.NEXT) {
                    check(match.currentPlayer() == before.getOpponent(), "normal turn swaps player");
                }
            }
            check(match.play(0, 0) == Game.TurnResult.ILLEGAL, "finished match rejects moves");
        }
        check(passes > 0, "fixed seeds exercise pass");
        match.reset();
        check(!match.isFinished() && match.currentPlayer() == Cell.BLACK && match.canPlay(2, 3),
                "reset after completion");
        System.out.println("GameTest passed (3 fixed games, 32 random games, " + passes + " automatic passes)");
    }
}
