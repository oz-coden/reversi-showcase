import { size } from "./board.ts";
import { paint } from "./cell-view.ts";
import type { Game } from "./game.ts";

export async function createBoard(parent: HTMLElement, move: (x: number, y: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * 80;
  parent.append(canvas);
  const ctx = canvas.getContext("2d")!;
  canvas.onpointerdown = event => {
    if (event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    move(Math.floor((event.clientX - rect.left) * size / rect.width),
         Math.floor((event.clientY - rect.top) * size / rect.height));
  };
  return (game: Game) => {
    ctx.fillStyle = "#155342";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        paint(ctx, x * 80 + 40, y * 80 + 40, game.board.at(x, y)!, game.legal(x, y));
      }
    }
  };
}
