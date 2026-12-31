# TypeScript · Canvas 2D vs Simpludify Web

[Canvas 2D](vanilla/) と [Simpludify](simpludify/) は同じ対局画面を使い、黄色い点をクリックまたはタップして着手します。どちらも単独でビルドし、`dist/` を静的サイトとして配信できます。

Both examples use the same rules and layout. Click or tap a yellow dot to play. Each build runs independently on a static host. [Compare all five implementations](../../COMPARISON.md).

## バージョン別の比較 / Changes by version

| 空行を除く行数 / Nonblank lines | Canvas 2D | [Simpludify 0.8.0](https://github.com/oz-coden/reversi-showcase/tree/61a77e3cb77ed13ce7c8050a99dd0031b48d90e2/implementations/typescript/simpludify) | [Simpludify 0.9.0](https://github.com/oz-coden/reversi-showcase/tree/81d7f90521b6cf956ce1c75295b657d23cb091aa/implementations/typescript/simpludify) | [Simpludify 0.10.0](https://github.com/oz-coden/reversi-showcase/tree/efdcb6c4500873e5b63bb194de29a9f3c3e57d4c/implementations/typescript/simpludify) | Simpludify 0.11.1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cell + Game + GameView + Main | 65 | 65 | 65 | 65 | 65 |
| Board | 51 | 55 | 55 | 52 | 52 |
| CellView | 10 | 21 | 11 | 11 | 11 |
| BoardView | 24 | 22 | 19 | 19 | 25 |
| **TypeScript** | **150** | **163** | **150** | **147** | **153** |
| HTML + inline CSS | 35 | 36 | 36 | 36 | 35 |
| **Total** | **185** | **199** | **186** | **183** | **188** |
| **gzip (bytes)** | **2,449** | **251,821** | **252,596** | **252,658** | **254,808** |

0.9.0 への移行で減った 13 行のうち、10 行は [CellView](simpludify/src/cell-view.ts) です。マスと石を `Box` と `Circle` で作れるようになり、図形ごとに Actor、Transform、Renderable を組み立てる関数が不要になりました。残り 3 行は [BoardView](simpludify/src/board-view.ts) で、`GridView` がマスの配置と選択を引き受けます。

[素の Canvas](vanilla/src/board-view.ts) は表示サイズから行・列を算出します。固定の正方形ならこの計算は短く、配布サイズも小さく済みます。Simpludify では `TileGeometry` を配置と入力で共有できるため、ひし形や六角形など別の盤面を作るときにも座標変換を再利用できます。石の描画や合法手のルールはゲームごとに設計する必要があります。

Of the 13 lines removed between 0.8.0 and 0.9.0, ten came from shape presets and three from the board view. Canvas handles a square board with simple arithmetic. Simpludify shares geometry between placement and picking, which can also be useful for other tile layouts. Only the square board was tested here.

0.10.0 では [Board](simpludify/src/board.ts) に Grid 0.2.0 を採用しました。`tryGet` の戻り値は盤外なら `undefined`、空きマスなら `null` です。`some` は合法手を一つ見つけた時点で探索を終えるため、二重ループと同じ終了条件を 1 行で表現できます。前版から TypeScript が 3 行減り、gzip 後の合計は 62 B 増えました。

In 0.10.0, Grid 0.2.0 distinguishes off-board reads from empty cells with `tryGet` and replaces the nested legal-move scan with `some`. This removes three lines and adds 62 bytes after gzip.

0.11.1 では [BoardView](simpludify/src/board-view.ts) をイベント駆動に変更しました。石と合法手の更新後に `requestRender()` で描画を予約します。背景色をエンジンの設定に移し、[盤面の親要素](simpludify/index.html) に `--s-min-height: 0` を指定すると、小さな画面でも盤面を正方形に保てます。0.10.0 と比べて、設定の改行やコメントを含む TypeScript は 6 行増え、HTML と CSS は合わせて 1 行減りました。gzip 後の合計は 2,150 B 増えました。

In 0.11.1, the board requests a frame after updating the discs and legal moves. The engine now sets the background color, and the parent controls the minimum height. Compared with 0.10.0, this adds six TypeScript lines including formatting and a comment, removes one HTML/CSS line and adds 2,150 bytes after gzip.

## 配布サイズ / Static assets

| ファイル | Canvas (B) | Canvas gzip (B) | Simpludify 0.11.1 (B) | Simpludify gzip (B) |
| --- | ---: | ---: | ---: | ---: |
| index.html | 1,972 | 1,081 | 1,975 | 1,088 |
| main.js | 2,834 | 1,368 | 854,413 | 252,550 |
| main.css | — | — | 3,382 | 1,170 |
| **合計 / Total** | **4,806** | **2,449** | **859,770** | **254,808** |

gzip 後の差は **252,359 B（約 246 KiB）** です。うち 251,182 B が JavaScript の差です。Simpludify 版はランタイムなどの依存コードを同梱し、Canvas 版はブラウザ内蔵の描画 API を直接使います。数値はゲーム全体の配布量で、エンジン単体のサイズや実行時メモリとは異なります。

The complete Simpludify build is about 104 times as large after gzip. Nearly all the difference is in the JavaScript bundle, which includes dependencies. These are compressed file sizes. Actual transfers depend on server compression and caching. Browser and desktop runtimes are outside this comparison.

## 入力と待機時の描画 / Input and idle rendering

[共通棋譜](../../SPEC.md) の全滅、連続パス、引き分けを使い、石数、手番、終局と再戦を確認できます。ブラウザでの確認には Chromium 158 とマウス入力、タッチエミュレーションを使いました。実機や他のブラウザは未検証です。

Canvas 版は着手時などに盤面を直接描きます。Simpludify 版では、0.10.0 の `on-demand` は静止中も変更を検査し、0.11.1 の `event-driven` はゲームの更新ループを休止します。次の表は初期表示後と黒が c4 に置いた後の、それぞれ約 3 秒間の観測例です。

| 待機中の処理 / Idle activity | 0.10.0 初期 / Opening | 0.11.1 初期 / Opening | 0.10.0 c4 後 / After c4 | 0.11.1 c4 後 / After c4 |
| --- | ---: | ---: | ---: | ---: |
| Simpludify ゲームループ / Game callbacks | 158 | 0 | 29 | 0 |
| PixiJS Ticker callbacks | 158 | 157 | 29 | 168 |
| WebGL draw calls | 0 | 0 | 0 | 0 |

前面のヘッドレス Chromium（410 × 720、ソフトウェア WebGL）で各操作から 700 ms 待ち、`requestAnimationFrame` のコールバックを登録元ごとに集計しました。描画回数には `drawArrays`、`drawElements` とそれぞれのインスタンス描画を含めています。PixiJS 側の処理は続きます。実行環境の負荷で回数は変わるため、CPU 使用率や消費電力の比較には使えません。

The [shared games](../../SPEC.md) exercise passes, final counts and restarts. Browser checks used Chromium 158 with mouse input and emulated touch. Physical devices were untested.

For each idle sample, we waited 700 ms after startup or c4, then counted animation frame callbacks by source and WebGL draws for about three seconds. Both builds skipped draws. In 0.11.1 the game loop also slept while the PixiJS ticker kept running. Counts depend on host load. This test does not measure CPU usage or power.

## 再計測 / Reproduce

Node.js 24.24.0 · TypeScript 6.0.3 · esbuild 0.28.2. このディレクトリで実行します。Run here from a full checkout.

```sh
for variant in vanilla simpludify; do
  (cd "$variant" && npm ci && npm test && npm run build) || exit 1
done
node measure.mjs
node ../../measure.mjs
```

[Web 計測](measure.mjs) は `src/*.ts` の非空行を数え、上表のファイルを個別に Node.js の gzip レベル 9 で圧縮して合算します。[全体計測](../../measure.mjs) では HTML とテストの行数も確認できます。0.8.0、0.9.0、0.10.0 は表の各リンク先のコミットで当時の Web 計測を実行した値です。

The first script counts nonblank TypeScript lines and sums the listed assets compressed separately at gzip level 9. The second includes HTML and reports tests separately. For historical columns, run the web measurement at each linked revision.
