package com.github.oz_coden.reversi_game_sample;

import javax.swing.*;

public final class Main extends JFrame {
    private static final long serialVersionUID = 1L;

    public Main() {
        super("Reversi Game With Java");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setContentPane(new GameView(message -> JOptionPane.showMessageDialog(this, message)));
        setResizable(false);
        pack();
        setLocationRelativeTo(null);
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new Main().setVisible(true));
    }
}
