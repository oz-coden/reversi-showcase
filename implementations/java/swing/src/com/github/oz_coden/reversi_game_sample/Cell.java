package com.github.oz_coden.reversi_game_sample;

public enum Cell {
    EMPTY,
    BLACK,
    WHITE;

    public Cell getOpponent() {
        if (this == BLACK) { return WHITE; }
        if (this == WHITE) { return BLACK; }
        return EMPTY;
    }
}
