# Reversi · Racket GUI

GUI 対応の Racket をインストールし、このディレクトリで `racket main.rkt` を実行します。
Install Racket with GUI support and run `racket main.rkt` from this directory.

`play-move` は元の状態を保ち、合法手には新しい対局状態、不正な着手には `#f` を返します。
A legal move returns a new game without mutating the original. An illegal move returns `#f`.

## テスト / Tests

リポジトリの共通棋譜を使用します。GUI テストではクリック操作と通知時点の表示を確認します。
Run from a full checkout. The GUI test simulates clicks and checks the display when dialogs open.

```sh
raco test game.rkt
raco test gui-smoke-test.rkt
```

画面のない Linux / Headless Linux: `xvfb-run -a raco test gui-smoke-test.rkt`

[実装一覧 / Compare implementations](../../../README.md) · [MIT](LICENSE)
