# TypeScript · Canvas 2D vs Simpludify Web

[Canvas 2D](vanilla/) と [Simpludify](simpludify/) は同じ対局画面を使い、黄色い点をクリックまたはタップして着手します。どちらも単独でビルドし、`dist/` を静的サイトとして配信できます。

Both examples use the same rules and layout. Click or tap a yellow dot to play. Each build runs independently on a static host. [Compare all four implementations](../../COMPARISON.md).

## どこが短くなったか / Source changes

| 空行を除く行数 / Nonblank lines | Canvas 2D | [Simpludify 0.8.0](https://github.com/oz-coden/reversi-showcase/tree/61a77e3cb77ed13ce7c8050a99dd0031b48d90e2/implementations/typescript/simpludify) | [Simpludify 0.9.0](https://github.com/oz-coden/reversi-showcase/tree/81d7f90521b6cf956ce1c75295b657d23cb091aa/implementations/typescript/simpludify) | Simpludify 0.10.0 |
| --- | ---: | ---: | ---: | ---: |
| Cell + Game + GameView + Main | 65 | 65 | 65 | 65 |
| Board | 51 | 55 | 55 | 52 |
| CellView | 10 | 21 | 11 | 11 |
| BoardView | 24 | 22 | 19 | 19 |
| **TypeScript** | **150** | **163** | **150** | **147** |
| HTML + inline CSS | 35 | 36 | 36 | 36 |
| **Total** | **185** | **199** | **186** | **183** |
| **gzip (bytes)** | **2,449** | **251,821** | **252,596** | **252,658** |

0.9.0 への移行で減った 13 行のうち、10 行は [CellView](simpludify/src/cell-view.ts) です。マスと石を `Box` と `Circle` で作れるようになり、図形ごとに Actor、Transform、Renderable を組み立てる関数が不要になりました。残り 3 行は [BoardView](simpludify/src/board-view.ts) で、`GridView` がマスの配置と選択を引き受けます。

[素の Canvas](vanilla/src/board-view.ts) は表示サイズから行・列を算出します。固定の正方形ならこの計算は短く、配布サイズも小さく済みます。Simpludify では `TileGeometry` を配置と入力で共有できるため、ひし形や六角形など別の盤面を作るときにも座標変換を再利用できます。石の描画や合法手のルールはゲームごとに設計する必要があります。

Of the 13 lines removed between 0.8.0 and 0.9.0, ten came from shape presets and three from the board view. Canvas handles a square board with simple arithmetic. Simpludify shares geometry between placement and picking, which can also be useful for other tile layouts. Only the square board was tested here.

0.10.0 では [Board](simpludify/src/board.ts) に Grid 0.2.0 を採用しました。`tryGet` の戻り値は盤外なら `undefined`、空きマスなら `null` です。`some` は合法手を一つ見つけた時点で探索を終えるため、二重ループと同じ終了条件を 1 行で表現できます。前版から TypeScript が 3 行減り、gzip 後の合計は 62 B 増えました。

In 0.10.0, Grid 0.2.0 distinguishes off-board reads from empty cells with `tryGet` and replaces the nested legal-move scan with `some`. This removes three lines and adds 62 bytes after gzip.

## 配布サイズ / Static assets

| ファイル | Canvas (B) | Canvas gzip (B) | Simpludify 0.10.0 (B) | Simpludify gzip (B) |
| --- | ---: | ---: | ---: | ---: |
| index.html | 1,972 | 1,081 | 2,014 | 1,099 |
| main.js | 2,834 | 1,368 | 847,550 | 250,394 |
| main.css | — | — | 3,361 | 1,165 |
| **合計 / Total** | **4,806** | **2,449** | **852,925** | **252,658** |

gzip 後の差は **250,209 B（約 244 KiB）** です。うち 249,026 B が JavaScript の差です。Simpludify 版はランタイムなどの依存コードを同梱し、Canvas 版はブラウザ内蔵の描画 API を直接使います。数値はゲーム全体の配布量で、エンジン単体のサイズや実行時メモリとは異なります。

The complete Simpludify build is about 103 times as large after gzip. Nearly all the difference is in the JavaScript bundle, which includes dependencies. These are compressed file sizes. Actual transfers depend on server compression and caching. Browser and desktop runtimes are outside this comparison.

## 入力と待機時の描画 / Input and idle rendering

- Chromium 158 で両版の [共通棋譜3局](../../SPEC.md) をマウスとタッチエミュレーション（幅 320 / 390 CSS px）で再生し、パス、終局時の石数、再戦を確認しました。実機や他のブラウザは未検証です。
- Canvas 版は着手などのタイミングで描き直します。Simpludify 版は `renderMode: "on-demand"` を使います。ソフトウェア WebGL の Chromium で初期表示後 700 ms 待ち、約 3 秒間操作せずに計測したところ、WebGL の描画呼び出しは 0 回でした。フレーム処理や変更検出は続くため、CPU 使用率や消費電力はこの結果から判断できません。[計測対象と連続描画との比較](https://github.com/oz-coden/Simpludify/blob/main/docs/work-reports/2026-12-29-board-rendering.md#static-board-experiment)

Mouse and emulated touch replays passed in Chromium 158. Physical phones were not tested. On-demand rendering skipped WebGL draws during a short idle sample while frame callbacks continued. This observation does not measure power consumption or throughput.

## 再計測 / Reproduce

Node.js 24.24.0 · TypeScript 6.0.3 · esbuild 0.28.2. このディレクトリで実行します。Run here from a full checkout.

```sh
for variant in vanilla simpludify; do
  (cd "$variant" && npm ci && npm test && npm run build) || exit 1
done
node measure.mjs
node ../../measure.mjs
```

[Web 計測](measure.mjs) は `src/*.ts` の非空行を数え、上表のファイルを個別に Node.js の gzip レベル 9 で圧縮して合算します。[全体計測](../../measure.mjs) では HTML とテストの行数も確認できます。0.8.0 と 0.9.0 は表の各リンク先のコミットで当時の Web 計測を実行した値です。

The first script counts nonblank TypeScript lines and sums the listed assets compressed separately at gzip level 9. The second includes HTML and reports tests separately. For historical columns, run the web measurement at each linked revision.
