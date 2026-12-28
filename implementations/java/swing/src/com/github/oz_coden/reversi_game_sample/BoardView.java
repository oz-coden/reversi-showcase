package com.github.oz_coden.reversi_game_sample;

import javax.swing.*;
import java.awt.*;
import java.util.function.BiConsumer;

@SuppressWarnings("serial")
final class BoardView extends JPanel {
    private final CellView[][] cells = new CellView[Board.BOARD_SIZE][Board.BOARD_SIZE];

    BoardView(BiConsumer<Integer, Integer> onClick) {
        super(new GridLayout(Board.BOARD_SIZE, Board.BOARD_SIZE));
        setPreferredSize(new Dimension(500, 500));
        setBackground(Color.BLACK);
        for (int row = 0; row < cells.length; row++) {
            for (int col = 0; col < cells[row].length; col++) {
                cells[row][col] = new CellView(row, col, onClick);
                add(cells[row][col]);
            }
        }
    }

    void render(Game match, Cell turn) {
        for (int row = 0; row < cells.length; row++) {
            for (int col = 0; col < cells[row].length; col++) {
                CellView cell = cells[row][col];
                cell.setState(match.cellAt(row, col));
                cell.setHighlight(match.canPlay(row, col), turn);
            }
        }
    }
}
