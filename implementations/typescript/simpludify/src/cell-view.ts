import { Actor, Game, Renderable, Shape, Transform } from "@simpludify/web";
import type { Cell } from "./cell.ts";

export function createCell(engine: Game, x: number, y: number) {
  function layer(shape: Shape, width: number, color: number, zIndex: number) {
    const actor = new Actor();
    actor.add(new Transform({x, y}));
    const view = actor.add(new Renderable({
      source: {kind: "shape", shape}, width, height: width, color, zIndex
    }));
    engine.add(actor);
    return view;
  }
  layer(Shape.Box, 78, 0x288269, 0);
  const disc = layer(Shape.Circle, 62, 0x112224, 1);
  disc.visible = false;
  return (cell: Cell, hint: boolean) => {
    disc.visible = !!cell || hint;
    disc.width = disc.height = cell ? 62 : 14;
    disc.color = cell === "black" ? 0x112224 : cell ? 0xfff8e7 : 0xfcd57e;
  };
}
