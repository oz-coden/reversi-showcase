import { Game as Engine, PointerDown, TileGeometry } from "@simpludify/web";
import { Grid } from "@simpludify/grid";
import { size } from "./board.ts";
import { createCell } from "./cell-view.ts";
import type { Game } from "./game.ts";

export async function createBoard(parent: HTMLElement, move: (x: number, y: number) => void) {
  const tiles = TileGeometry.square({width: 80});
  const engine = new Engine({parent, resolution: {width: 640, height: 640}});
  const cells = Grid.generate(size, size, (x, y) => {
    const center = tiles.center(x, y);
    return createCell(engine, center.x, center.y);
  });
  engine.pointer.events.on(PointerDown, event => {
    if (!event.inside || event.button !== 0) return;
    const {x, y} = tiles.worldToTile(event.world.x, event.world.y);
    move(x, y);
  });
  await engine.run();
  return (game: Game) => {
    cells.forEach((draw, x, y) => draw(game.board.at(x, y)!, game.legal(x, y)));
  };
}
