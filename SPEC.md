# Reversi rules and implementation guide

## ルール / Rules

- 8×8 の盤面で左上を a1 とし、右へ a–h、下へ 1–8 と数えます。初期配置は黒が e4・d5、白が d4・e5 です。黒から始めます。
- 空きマスに置いて縦・横・斜めのいずれかで相手の石を1個以上挟み、全方向の挟んだ石を裏返します。不正な操作では状態を変更しません。
- 石数、手番、合法手を表示します。相手だけが打てなければ自動パスし、両者が打てなければ空きマスがあっても終局します。石数で勝敗を決め、同数なら引き分けです。結果を閉じると次の対局が始まります。

On an 8×8 board, columns run from a to h and rows from 1 to 8, starting at the top left. Black starts on e4 and d5, White on d4 and e5. Black plays first. A legal move on an empty square brackets one or more opposing discs. Flip every bracketed line in all eight directions. Invalid input leaves the state unchanged.

Show counts, turn and legal moves. Automatically skip a player without a move. When neither player can move, compare counts, allowing a draw. Dismiss the result to restart.

## 共通テスト / Shared tests

各棋譜は初期状態からの着手を連結したものです。パスは手数に含みません。
Each file concatenates moves from the opening position. Passes do not count as moves.

| 棋譜 / Game | パスする側と直前の手数 / Pass after move | 黒 / Black | 白 / White |
| --- | --- | ---: | ---: |
| [Elimination](test-cases/elimination.txt) | — | 13 | 0 |
| [Repeated pass](test-cases/repeated-pass.txt) | Black 58, 59 | 26 | 38 |
| [Draw](test-cases/draw.txt) | Black 28, White 58 | 32 | 32 |

## 実装の追加 / Adding an implementation

`implementations/<language>/<variant>/` に起動手順とテストを含めます。[責務の対応表](README.md)に沿って命名し、データ構造や描画方法は各言語に合わせます。実行時に他の実装を参照せず、テストでは上の棋譜を使います。

Add a runnable example and tests in `implementations/<language>/<variant>/`. Match the file roles in the [comparison table](README.md), using idiomatic names and data structures. Keep runtimes independent and replay the shared test games.
