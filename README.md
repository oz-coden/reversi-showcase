# Sample Reversi Racket

[日本語](#日本語)

A local two-player Reversi game built with Racket's GUI toolkit. Black plays first.
Left-click a highlighted square to place a disc. The game displays the score,
skips a player who has no legal moves and ends when neither player can move,
even if some squares are empty. Dismissing the result starts another game.

## Run

Install Racket with GUI support and run `racket reversi-game.rkt` from the project directory.
[Releases](https://github.com/oz-coden/sample-reversi-racket/releases) contain previously published builds.

## Code and tests

- `board.rkt` owns the board representation, move validation and captures.
- `game.rkt` resolves turns, passes and results. A legal move returns a new game, leaving the previous one intact. An illegal move returns `#f`.
- `board-canvas.rkt` draws the board and maps clicks to squares.
- `reversi-game.rkt` creates a game per window and handles labels, dialogs and restart.

Run `raco test game.rkt` without a display. Run `raco test gui-smoke-test.rkt` on a desktop
or `xvfb-run -a raco test gui-smoke-test.rkt` on headless Linux. The GUI test sends mouse
events to the canvas and records notifications in place of blocking dialogs.

## 日本語

RacketのGUIを使った、1台のPCで2人が対戦するリバーシです。
黒が先手で、ハイライトされたマスを左クリックして石を置きます。
手番と石数は常に表示され、打てる場所がないと自動でパスします。
空きマスがあっても両者が打てなくなれば終局し、結果を閉じると次の対局が始まります。

### 起動

GUI対応のRacketをインストールし、プロジェクトのディレクトリで
`racket reversi-game.rkt` を実行します。公開済みのビルドは
[Releases](https://github.com/oz-coden/sample-reversi-racket/releases) から取得できます。

### 構成とテスト

- `board.rkt` が盤面の表現、合法手の判定、石の反転を担当します。
- `game.rkt` が手番、パス、勝敗を判定します。合法手なら元の状態を保ったまま新しい対局状態を返し、不正な着手には `#f` を返します。
- `board-canvas.rkt` が盤面を描画し、クリック位置をマスの座標に変換します。
- `reversi-game.rkt` がウィンドウごとに対局を管理し、手番と石数の表示、通知、再開を行います。

ルールは画面なしで `raco test game.rkt`、GUIはデスクトップで `raco test gui-smoke-test.rkt` を実行して確認できます。
画面のないLinuxでは `xvfb-run -a raco test gui-smoke-test.rkt` を使います。
GUIテストでは盤面にマウスイベントを送り、ダイアログに渡される内容とその時点の表示を検証します。

## License / ライセンス

[MIT](LICENSE)
