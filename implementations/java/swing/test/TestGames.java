package com.github.oz_coden.reversi_game_sample;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/** Fixed games in column-row notation. A1 is the upper left corner. */
final class TestGames {
    record Move(int number, int row, int col) {}

    static final List<Move> ELIMINATION = load("elimination.txt");
    static final List<Move> REPEATED_PASS = load("repeated-pass.txt");
    static final List<Move> DRAW = load("draw.txt");

    private static List<Move> load(String file) {
        try {
            return parse(Files.readString(Path.of("../../../test-cases", file)).strip());
        } catch (IOException error) {
            throw new ExceptionInInitializerError(error);
        }
    }

    private static List<Move> parse(String notation) {
        var moves = new ArrayList<Move>();
        for (int i = 0; i < notation.length(); i += 2) {
            moves.add(new Move(i / 2 + 1, notation.charAt(i + 1) - '1', notation.charAt(i) - 'a'));
        }
        return List.copyOf(moves);
    }
}
