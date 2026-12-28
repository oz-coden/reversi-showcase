import { Grid } from "@simpludify/grid";
import { opposite, type Cell, type Player } from "./cell.ts";

export const size = 8;
type Point = [number, number];

export class Board {
  private grid = new Grid<Cell>(size, size, null);

  constructor() {
    this.set(3, 3, "white");
    this.set(4, 4, "white");
    this.set(3, 4, "black");
    this.set(4, 3, "black");
  }

  at(x: number, y: number) {
    return this.grid.inBounds(x, y) ? this.grid.get(x, y) : undefined;
  }

  private set(x: number, y: number, value: Cell) {
    this.grid.set(x, y, value);
  }

  captures(x: number, y: number, player: Player) {
    const flips: Point[] = [];
    if (this.at(x, y) !== null) return flips;
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        if (!dx && !dy) continue;
        const line: Point[] = [];
        let i = x + dx, j = y + dy;
        while (this.at(i, j) === opposite(player)) {
          line.push([i, j]);
          i += dx;
          j += dy;
        }
        if (this.at(i, j) === player) flips.push(...line);
      }
    }
    return flips;
  }

  place(x: number, y: number, player: Player) {
    const flips = this.captures(x, y, player);
    if (!flips.length) return false;
    this.set(x, y, player);
    for (const [i, j] of flips) this.set(i, j, player);
    return true;
  }

  hasMove(player: Player) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) if (this.captures(x, y, player).length) return true;
    }
    return false;
  }

  score() {
    const counts = {black: 0, white: 0};
    this.grid.forEach(cell => { if (cell) counts[cell]++; });
    return counts;
  }
}
