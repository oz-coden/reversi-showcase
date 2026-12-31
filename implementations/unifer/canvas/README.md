# Reversi · Unifer + Canvas 2D

黒と白を交互に操作する2人用のリバーシです。黄色の点をクリックまたはタップして着手します。盤面にフォーカスがあるときは矢印キーで合法手を選び、Enter またはスペースで置けます。小さな印は直前に置いた石です。終局後に結果を閉じると次の対局が始まります。

Two players share one device. Select a yellow dot or focus the board and use the arrow keys and Enter. The small mark on a disc indicates the last move. Undo restores the previous position, including its turn and legal moves.

## 起動 / Run

Node.js 24 でこのディレクトリから実行し、表示された URL を開きます。生成済みの TypeScript を収録しているので、起動に Python や Unifer は不要です。

Run here with Node.js 24 and open the printed address. The generated TypeScript is checked in.

```sh
npm ci
npm start
```

- `npm test` — 初期局面、8方向の反転と[共通棋譜](../../../test-cases/)を検査 / Run the rules and replay tests in a full checkout.
- `npm run build` — 型検査後に静的サイトを `dist/` へ出力 / Type-check and bundle the static site.

## ルール / Rules

[Cell](src/cell.uf) は左上を 0 として行方向にマスを番号付けします。黒を 1、白を −1、空きを 0 で表します。[Board](src/board.uf) の ray は1方向の相手の石をたどり、最後に自分の石を見つけた場合だけその列を返します。place は反転するマスに着手位置を加え、updatedAll で新しい盤面を作ります。

[Game](src/game.uf) の play は合法手なら新しい Game を返します。相手が打てないときは自分の合法手を調べ、両方とも空なら終局です。不正な着手では元の Game をそのまま返します。[GameView](src/game-view.ts) はこの値を履歴に保持し、snapshot で表示に必要な値をまとめて受け取ります。

The rules are written in Unifer. Board scans all eight rays and updates the captured discs and the new disc in one call to updatedAll. Game owns turns, automatic passes, scores and results. The TypeScript UI passes coordinates as bigint and keeps earlier immutable game values for undo. The view never calls another implementation.

## 再生成 / Regenerate

[Unifer の使用バージョン](https://github.com/oz-coden/Unifer/tree/044e17acc02da750b9667396a4d80ecd3ec28eaf) と Python 3.10 以上を使います。以下のパスを取得した unifer.py に合わせてください。環境変数 PYTHON で Python 実行ファイルを変更できます。

After editing the .uf sources, regenerate [rules.ts](src/rules.ts) from game.uf and its imports. Use the pinned compiler above. The second command checks the generated file without writing to it.

```sh
npm run generate -- /path/to/Unifer/unifer.py
npm run generate -- /path/to/Unifer/unifer.py --check
npm test
npm run build
```

[比較 / Comparison](../../../COMPARISON.md) · [MIT](../../../LICENSE)
