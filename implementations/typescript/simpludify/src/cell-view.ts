import { Box, Circle, type Game } from "@simpludify/web";
import type { Cell } from "./cell.ts";

export function createCell(engine: Game, x: number, y: number) {
  engine.add(Box({x, y, width: 78, height: 78, color: 0x288269}));
  const disc = engine.add(Circle({x, y, radius: 31, zIndex: 1, visible: false})).visual;
  return (cell: Cell, hint: boolean) => {
    disc.visible = !!cell || hint;
    disc.width = disc.height = cell ? 62 : 14;
    disc.color = cell === "black" ? 0x112224 : cell ? 0xfff8e7 : 0xfcd57e;
  };
}
