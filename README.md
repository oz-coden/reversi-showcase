# Reversi Showcase

同じリバーシを複数の言語と GUI で実装したサンプル集です。1台の端末で2人で遊べます。黒が先手です。合法手のマスを左クリックするか、Web 版ではタップして着手します。

Compare the same two-player board game across languages and GUI frameworks. Black moves first. Left-click a highlighted square or tap it in the web examples.

| 実装 / Implementation | 起動 / Run from the implementation directory |
| --- | --- |
| [Racket · GUI](implementations/racket/gui/) | `racket main.rkt` |
| [Java · Swing](implementations/java/swing/) | `bash build.sh` → `java -jar JavaSimpleReversi.jar` |
| [TypeScript · Canvas 2D](implementations/typescript/vanilla/) | `npm ci` → `npm start` |
| [TypeScript · Simpludify](implementations/typescript/simpludify/) | `npm ci` → `npm start` |
| [Unifer · TypeScript Canvas 2D](implementations/unifer/canvas/) | `npm ci` → `npm start` |

[5実装のコード量と動作環境 / Compare all five implementations](COMPARISON.md) · [Web 版の描画と配布サイズ / Web rendering and bundle sizes](implementations/typescript/)

## コードを見比べる / Compare the code

Unifer 版のルールは .uf ファイルにあり、生成した TypeScript を画面から呼び出します。石を裏返す処理は Board、パスの判定は Game にあります。描画では Racket が1枚のキャンバスにマスを描き、Java が64個の Swing 部品を並べます。

The Unifer example compiles the rules to TypeScript for the browser. Start with Board for captures or Game for passes. Racket paints cells on a single canvas. Java arranges 64 Swing components.

| 責務 / Role | Racket | Java | Vanilla TS | Simpludify | Unifer + Canvas |
| --- | --- | --- | --- | --- | --- |
| マスの状態 / Cell state | [cell.rkt](implementations/racket/gui/cell.rkt) | [Cell.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/Cell.java) | [cell.ts](implementations/typescript/vanilla/src/cell.ts) | [cell.ts](implementations/typescript/simpludify/src/cell.ts) | [cell.uf](implementations/unifer/canvas/src/cell.uf) |
| 合法手と反転 / Legal moves and captures | [board.rkt](implementations/racket/gui/board.rkt) | [Board.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/Board.java) | [board.ts](implementations/typescript/vanilla/src/board.ts) | [board.ts](implementations/typescript/simpludify/src/board.ts) | [board.uf](implementations/unifer/canvas/src/board.uf) |
| 手番・パス・勝敗 / Turns, passes and outcome | [game.rkt](implementations/racket/gui/game.rkt) | [Game.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/Game.java) | [game.ts](implementations/typescript/vanilla/src/game.ts) | [game.ts](implementations/typescript/simpludify/src/game.ts) | [game.uf](implementations/unifer/canvas/src/game.uf) |
| 1マスの描画 / Cell rendering | [cell-view.rkt](implementations/racket/gui/cell-view.rkt) | [CellView.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/CellView.java) | [cell-view.ts](implementations/typescript/vanilla/src/cell-view.ts) | [cell-view.ts](implementations/typescript/simpludify/src/cell-view.ts) | [cell-view.ts](implementations/unifer/canvas/src/cell-view.ts) |
| 盤面表示と入力 / Board layout and input | [board-view.rkt](implementations/racket/gui/board-view.rkt) | [BoardView.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/BoardView.java) | [board-view.ts](implementations/typescript/vanilla/src/board-view.ts) | [board-view.ts](implementations/typescript/simpludify/src/board-view.ts) | [board-view.ts](implementations/unifer/canvas/src/board-view.ts) |
| 対局画面と通知 / Status and notifications | [game-view.rkt](implementations/racket/gui/game-view.rkt) | [GameView.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/GameView.java) | [game-view.ts](implementations/typescript/vanilla/src/game-view.ts) | [game-view.ts](implementations/typescript/simpludify/src/game-view.ts) | [game-view.ts](implementations/unifer/canvas/src/game-view.ts) |
| 起動 / Entry point | [main.rkt](implementations/racket/gui/main.rkt) | [Main.java](implementations/java/swing/src/com/oz_coden/reversi_game_sample/Main.java) | [main.ts](implementations/typescript/vanilla/src/main.ts) | [main.ts](implementations/typescript/simpludify/src/main.ts) | [main.ts](implementations/unifer/canvas/src/main.ts) |

[共通仕様 / Specification](SPEC.md) · [共通棋譜 / Test games](test-cases/) · [MIT](LICENSE)
