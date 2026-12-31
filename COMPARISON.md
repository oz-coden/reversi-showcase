# 5通りのリバーシ / Five ways to implement Reversi

同じ [8×8 のルール](SPEC.md) で、黒が c4 に置いて d4 の白を裏返すとき、どのコードが動くでしょうか。[ファイル対応表](README.md) から各版の BoardView → Game → Board を追うと、入力とルールの境界が見えます。

Follow the opening move c4 through BoardView, Game and Board in the [source map](README.md). All five versions flip d4 under the same rules. They differ in how they locate the clicked square, update state and present the result.

## コード量 / Source size

| 実装 / Example | ルール¹ | 画面・起動² | HTML・CSS | 合計行 / Lines | 空白を除く文字数 / Characters | テスト行 / Tests |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Racket GUI](implementations/racket/gui/) | 99 | 103 | — | 202 | 6,483 | 141 |
| [Java Swing](implementations/java/swing/) | 148 | 159 | — | 307 | 8,223 | 267 |
| [TypeScript · Canvas 2D](implementations/typescript/vanilla/) | 78 | 72 | 35 | 185 | 5,941 | 29 |
| [TypeScript · Simpludify Web 0.11.1](implementations/typescript/simpludify/) | 79 | 74 | 35 | 188 | 6,236 | 29 |
| [Unifer · TypeScript Canvas 2D](implementations/unifer/canvas/) | 62 | 183 | 56 | 301 | 11,919 | 51 |

¹ Cell + Board + Game　² CellView + BoardView + GameView + Main

TypeScript は Canvas 版が **150 行**、Simpludify 版が **153 行** です。Simpludify 版は表示・起動が 2 行、Board が 1 行長く、HTML と埋め込み CSS の行数は同じです。配布ファイルの合計は gzip 後で **2,449 B 対 254,808 B** です。[ファイル別の内訳と 0.8.0 からの変化](implementations/typescript/) も参照してください。

Canvas uses 150 lines of TypeScript and Simpludify uses 153. The three additional lines are in the UI and Board. The [web comparison](implementations/typescript/) covers bundle sizes and how event-driven rendering affects an idle board.

Unifer 版はルールを 62 行の Unifer で記述し、生成した TypeScript をブラウザ用にバンドルします。画面は座標表示、反転アニメーション、キーボード操作、履歴を使った「一手戻す」にも対応します。配布サイズは index.html が 1,920 B、main.js が 5,706 B、合計 **7,626 B** です（各ファイルを Node.js 24 の gzip レベル 9 で圧縮）。

The Unifer example has 62 nonblank lines of rules. Its TypeScript UI adds coordinates, animated flips, keyboard controls and undo. The source counts exclude generated code. The compressed build includes the generated rules and runtime helpers.

## 1手をどう扱うか / Following a move

| 実装 | 入力と表示 / Input and rendering | この版の実行環境 / Target |
| --- | --- | --- |
| Racket | [1枚のキャンバス](implementations/racket/gui/board-view.rkt) で座標を行・列に変換。合法手なら [盤面をコピー](implementations/racket/gui/board.rkt) し、着手前の状態を保持します。 | Desktop · Racket GUI |
| Java | [GridLayout](implementations/java/swing/src/com/oz_coden/reversi_game_sample/BoardView.java) に64個の部品を配置。クリックされた部品が自分の行・列を伝え、石と合法手の表示を更新します。 | Desktop · JAR + Java |
| Canvas 2D | [表示中の矩形](implementations/typescript/vanilla/src/board-view.ts) を縦横8分割してマスを求め、着手後にキャンバス全体を描き直します。 | Static web · click / tap |
| Simpludify | [GridView](implementations/typescript/simpludify/src/board-view.ts) で配置と入力に同じ座標系を使い、作成済みの円の色・大きさ・表示を更新します。 | Static web · click / tap |
| Unifer | [Game](implementations/unifer/canvas/src/game.uf) が着手後の状態を返し、[GameView](implementations/unifer/canvas/src/game-view.ts) が履歴に保持します。無効な着手では同じ状態が返ります。 | Static web · click / tap / keyboard |

デスクトップ版では Racket のほうが 105 行短く、特に Board と CellView の差が計 64 行あります。Java の CellView は描画に加えてクリックも受け取ります。ファイル名が同じでも、隣の部品との役割分担まで一致するわけではありません。

Web 版は3つとも `dist/` を静的に配信できます。Racket GUI 版と Swing 版にはブラウザ用の画面やスマートフォン向けの操作系を用意していません。これは収録したサンプルの対応範囲です。

Racket draws one canvas from a fresh game snapshot. Swing delegates clicks to 64 components. All three web builds support static hosting and touch. The desktop examples ship without browser or mobile front ends. These targets describe the examples here, not the limits of each language.

## 計測方法 / Method

リポジトリのルートで Node.js 24 を使い `node measure.mjs` を実行すると、ビルドなしで [責務別の数値](measure.mjs) を再計測できます。

- 各版の上記7ファイルと Web 版の `index.html` を集計します。コメント・括弧だけの行を含み、空行は除きます。文字数は空白を除く Unicode コードポイント数です。
- テストは別集計です。Racket の `game.rkt` 末尾の `(module+ test …)` もテスト側です。共通棋譜、ビルド処理、設定、依存先、生成物を合計に含めません。
- 書式やテスト範囲は異なります。行数や文字数から開発時間、品質、実行速度は判定できません。

Run `node measure.mjs` at the repository root with Node.js 24. Counts include nonblank lines, comments and delimiters in the seven source files plus HTML with inline CSS. Characters count non-whitespace Unicode code points. Tests, including Racket’s test submodule, are reported separately. Fixtures, tooling, dependencies and generated output are excluded. Formatting and test scope vary.
