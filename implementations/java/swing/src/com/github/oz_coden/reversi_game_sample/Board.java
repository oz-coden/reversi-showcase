package com.github.oz_coden.reversi_game_sample;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** An 8x8 board. All coordinates are zero-based, row first. */
public final class Board {
    public static final int BOARD_SIZE = 8;
    private static final int[][] DIRECTIONS = {
            {-1, -1}, {-1, 0}, {-1, 1},
            {0, -1},           {0, 1},
            {1, -1},  {1, 0},  {1, 1}
    };

    private final Cell[][] cells = new Cell[BOARD_SIZE][BOARD_SIZE];

    public Board() {
        init();
    }

    public void init() {
        for (var row : cells) Arrays.fill(row, Cell.EMPTY);
        int hi = BOARD_SIZE / 2;
        int lo = hi - 1;
        cells[lo][lo] = cells[hi][hi] = Cell.WHITE;
        cells[lo][hi] = cells[hi][lo] = Cell.BLACK;
    }

    public Cell getCell(int row, int col) {
        return cells[row][col];
    }

    public int count(Cell state) {
        int count = 0;
        for (var row : cells) {
            for (var cell : row) {
                if (cell == state) count++;
            }
        }
        return count;
    }

    public boolean canPlace(int row, int col, Cell player) {
        return !captures(row, col, player).isEmpty();
    }

    public boolean hasValidMove(Cell player) {
        for (int row = 0; row < BOARD_SIZE; row++) {
            for (int col = 0; col < BOARD_SIZE; col++) {
                if (canPlace(row, col, player)) return true;
            }
        }
        return false;
    }

    public void placeAndFlip(int row, int col, Cell player) {
        if (!tryPlaceAndFlip(row, col, player)) {
            throw new IllegalArgumentException("Illegal move");
        }
    }

    // Validate and apply the same capture list. A rejected move never writes to the grid.
    boolean tryPlaceAndFlip(int row, int col, Cell player) {
        var flips = captures(row, col, player);
        if (flips.isEmpty()) return false;
        cells[row][col] = player;
        for (Square square : flips) {
            cells[square.row()][square.col()] = player;
        }
        return true;
    }

    private List<Square> captures(int row, int col, Cell player) {
        if ((player != Cell.BLACK && player != Cell.WHITE)
                || !inside(row, col) || cells[row][col] != Cell.EMPTY) {
            return List.of();
        }

        var flips = new ArrayList<Square>();
        for (int[] direction : DIRECTIONS) {
            int dr = direction[0];
            int dc = direction[1];
            int r = row + dr;
            int c = col + dc;
            while (inside(r, c) && cells[r][c] == player.getOpponent()) {
                r += dr;
                c += dc;
            }
            if (!inside(r, c) || cells[r][c] != player) continue;

            // Walk back from the closing disc, excluding both endpoints.
            for (r -= dr, c -= dc; r != row || c != col; r -= dr, c -= dc) {
                flips.add(new Square(r, c));
            }
        }
        return flips;
    }

    private static boolean inside(int row, int col) {
        return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
    }

    private record Square(int row, int col) {}
}
