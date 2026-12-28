import type { Cell } from "./cell.ts";

export function paint(ctx: CanvasRenderingContext2D, x: number, y: number, cell: Cell, hint: boolean) {
  ctx.fillStyle = "#288269";
  ctx.fillRect(x - 39, y - 39, 78, 78);
  if (!cell && !hint) return;
  ctx.beginPath();
  ctx.arc(x, y, cell ? 31 : 7, 0, Math.PI * 2);
  ctx.fillStyle = cell === "black" ? "#112224" : cell ? "#fff8e7" : "#fcd57e";
  ctx.fill();
}
