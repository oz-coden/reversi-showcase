# Reversi · TypeScript / Simpludify Web

Simpludify Web 0.10.0 の [Box と Circle](src/cell-view.ts) でマスと石を描き、[GridView](src/board-view.ts) でマスの配置と選択を行います。盤面が静止している間の再描画を抑えるため、`renderMode: "on-demand"` を使います。

This example uses Simpludify Web 0.10.0 with shape presets, grid picking and on-demand rendering.

[Board](src/board.ts) は Grid 0.2.0 の `tryGet` で盤外を判別し、`some` で合法手が見つかるまで探索します。

Board uses `tryGet` for bounds-safe reads and `some` to stop at the first legal move.

Node.js 24 を使い、このディレクトリで実行します。表示されたローカル URL をブラウザで開き、黄色の点をクリックまたはタップします。

Run in this directory with Node.js 24. Open the printed local URL and select a yellow dot to play.

```sh
npm ci
npm start
```

- `npm test` — ルールと共通棋譜 / Rules and shared replays (full checkout)
- `npm run build` — 型検査と静的サイト出力 / Type check and build the static site in `dist/`

[比較 / Comparison](../README.md) · [MIT](../../../LICENSE)
