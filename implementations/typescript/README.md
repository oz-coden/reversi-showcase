# TypeScript · Canvas 2D vs Simpludify

[Canvas 2D](vanilla/) と [Simpludify Web](simpludify/) はどちらも黄色の点が合法手です。クリックまたはタップで着手します。表示と操作を揃え、盤面データ、描画、入力の実装を比較できます。

Click or tap a yellow dot to play. Both examples use the same HTML layout, score display and game rules. Each runs independently.

| 空行を除く行数 / Nonblank lines | Vanilla | Simpludify |
| --- | ---: | ---: |
| Cell + Game + GameView + Main | 65 | 65 |
| Board | 51 | 55 |
| CellView | 10 | 21 |
| BoardView | 24 | 22 |
| **TypeScript** | **150** | **163** |
| **gzip (bytes)** | **2,449** | **251,821** |

- [Canvas 2D](vanilla/src/board-view.ts) はクリック位置を表示サイズに応じて8分割し、着手時に盤面を描き直します。
- [Simpludify](simpludify/src/board-view.ts) は入力イベントのワールド座標を `worldToTile` に渡します。[CellView](simpludify/src/cell-view.ts) でマスと石を別の Actor として生成し、石の色、大きさ、表示状態を変更します。
- この実装では座標変換が簡潔になる一方、単純な円と四角を描く準備が増えます。8×8 の固定盤では盤面外への探索を止める処理も両版に必要です。

Canvas redraws the board after moves. Simpludify supplies world coordinates and tile picking but requires more setup for persistent shapes. These numbers describe these two implementations only. They do not measure development time or rendering speed.

## 再計測 / Reproduce

Node.js 24.24.0、esbuild 0.28.2、Simpludify Web 0.8.0。各版で `npm ci`、`npm run build` を実行後、このディレクトリで `node measure.mjs` を実行します。

Build both variants with `npm ci` and `npm run build`, then run `node measure.mjs` here. Lines cover nonblank lines in src/*.ts only. Sizes sum the HTML, JS and CSS files in each clean dist directory, individually compressed with Node gzip level 9, including bundled dependencies.
