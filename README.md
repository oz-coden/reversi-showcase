# Sample Reversi Racket

Japanese section is [available](#目次) in below this section.

## Table of Contents

1. [Summary](#summary)
2. [Features](#features)
3. [Installation](#installation)
4. [LICENSE](#license)

## Summary

A Simple Reversi Game made by Racket Language.  
For two players only.  

## Features

1. Automatically highlights where pieces can be placed.  
2. Automatically skips turns when no pieces can be placed.  
3. Automatic win/loss determination.  
4. Real-time display of the current turn and the number of stones for both players.

## Installation

Install Racket with GUI support, then run `racket reversi-game.rkt`, or use an existing build from Releases.

- `board.rkt`: board queries and directional capture rules.
- `game.rkt`: headless game state, moves, passes, and results.
- `reversi-game.rkt`: desktop UI and entry point.

Run the rule tests with `raco test game.rkt`. Run the GUI smoke test with `raco test gui-smoke-test.rkt` on a desktop, or prefix it with `xvfb-run -a` on headless Linux.

## LICENSE

This project is released under the MIT License.

---

# Sample Reversi Racket

## 目次

1. [概要](#概要)
2. [機能](#機能)
3. [導入方法](#導入方法)
4. [ライセンス](#ライセンス)

## 概要

Racket言語で作成された、シンプルなリバーシゲームです。  
二人での対戦にのみ対応しています。

## 機能

1. 石を置けるマスの自動ハイライト表示機能  
2. どこにも石を置けない場合の自動パス（ターンスキップ）機能  
3. ゲーム終了時の自動勝敗判定機能  
4. 現在のターンと両者の石の数のリアルタイム表示機能  

## 導入方法

GUI対応のRacketで `racket reversi-game.rkt` を実行するか、Releasesの既存ビルドを利用してください。

盤面ルールは `board.rkt`、対局進行は `game.rkt`、表示と入力は `reversi-game.rkt` に分かれています。ルールのテストは `raco test game.rkt`、GUIの確認はデスクトップ上で `raco test gui-smoke-test.rkt` を実行してください。

## 設定

特に必要な初期設定などはありません。そのまま実行して遊ぶことができます。

## ライセンス

This project is released under the MIT License.
