import { Game as Engine, Grid, GridView, PointerDown, TileGeometry } from "@simpludify/web";
import { size } from "./board.ts";
import { createCell } from "./cell-view.ts";
import type { Game } from "./game.ts";

export async function createBoard(parent: HTMLElement, move: (x: number, y: number) => void) {
  const engine = new Engine({
    parent, renderMode: "event-driven",
    resolution: {width: size * 80, height: size * 80},
    tokens: {background: "#155342"}
  });
  const tiles = TileGeometry.square({width: 80});
  // Keep the display slots across restarts. Each new game owns a new board.
  const cells = new GridView(new Grid(size, size, null), tiles, ({x, y}) => createCell(engine, x, y));
  engine.pointer.events.on(PointerDown, event => {
    if (!event.inside || event.button !== 0) return;
    const tile = cells.pick(event.world);
    if (tile) move(tile.x, tile.y);
  });
  await engine.run();
  return (game: Game) => {
    cells.refresh((draw, _, x, y) => draw(game.board.at(x, y)!, game.legal(x, y)));
    // The initial position and dialog-driven restarts also need a frame.
    engine.requestRender();
  };
}
