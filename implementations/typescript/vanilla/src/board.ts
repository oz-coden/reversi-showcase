import { opposite, type Cell, type Player } from "./cell.ts";

export const size = 8;
type Point = [number, number];

export class Board {
  private rows = Array.from({length: size}, () => Array<Cell>(size).fill(null));

  constructor() {
    this.set(3, 3, "white");
    this.set(4, 4, "white");
    this.set(3, 4, "black");
    this.set(4, 3, "black");
  }

  at(x: number, y: number) {
    return this.rows[y]?.[x];
  }

  private set(x: number, y: number, value: Cell) {
    this.rows[y][x] = value;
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
    return this.rows.some((row, y) => row.some((_, x) => this.captures(x, y, player).length));
  }

  score() {
    const counts = {black: 0, white: 0};
    for (const cell of this.rows.flat()) if (cell) counts[cell]++;
    return counts;
  }
}
