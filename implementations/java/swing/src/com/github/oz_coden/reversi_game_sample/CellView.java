package com.github.oz_coden.reversi_game_sample;

import javax.swing.*;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.util.function.BiConsumer;

public final class CellView extends JPanel {
    private static final long serialVersionUID = 1L;
    private static final Color BOARD_GREEN = new Color(34, 139, 34);
    private static final Color BLACK_HINT = new Color(0, 0, 0, 50);
    private static final Color WHITE_HINT = new Color(255, 255, 255, 50);

    private Cell state = Cell.EMPTY;
    private Cell hint = Cell.EMPTY;

    public CellView(int row, int col, BiConsumer<Integer, Integer> onClick) {
        setBackground(BOARD_GREEN);
        setBorder(BorderFactory.createLineBorder(Color.BLACK, 1));
        addMouseListener(new MouseAdapter() {
            @Override
            public void mousePressed(MouseEvent event) {
                if (onClick != null && SwingUtilities.isLeftMouseButton(event) && !event.isPopupTrigger()) {
                    onClick.accept(row, col);
                }
            }
        });
    }

    public void setState(Cell state) {
        if (this.state == state) return;
        this.state = state;
        repaint();
    }

    public void setHighlight(boolean highlight, Cell color) {
        Cell next = highlight ? color : Cell.EMPTY;
        if (hint == next) return;
        hint = next;
        repaint();
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        if (state == Cell.EMPTY && hint == Cell.EMPTY) return;

        Graphics2D graphics = (Graphics2D) g.create();
        try {
            graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            int padding = state == Cell.EMPTY ? 20 : 6;
            graphics.setColor(switch (state) {
                case BLACK -> Color.BLACK;
                case WHITE -> Color.WHITE;
                case EMPTY -> hint == Cell.BLACK ? BLACK_HINT : WHITE_HINT;
            });
            graphics.fillOval(padding, padding, getWidth() - padding * 2, getHeight() - padding * 2);
        } finally {
            graphics.dispose();
        }
    }
}
