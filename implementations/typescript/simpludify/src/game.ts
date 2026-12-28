import { Board } from "./board.ts";
import { opposite, type Cell } from "./cell.ts";

export class Game {
  readonly board = new Board();
  turn: Cell = "black";
  passed: Cell = null;

  legal(x: number, y: number) {
    return !!this.turn && this.board.captures(x, y, this.turn).length > 0;
  }

  play(x: number, y: number) {
    if (!this.turn || !this.board.place(x, y, this.turn)) return false;
    const next = opposite(this.turn);
    this.passed = null;
    if (this.board.hasMove(next)) this.turn = next;
    else if (this.board.hasMove(this.turn)) this.passed = next;
    else this.turn = null;
    return true;
  }

  winner() {
    if (this.turn) return null;
    const {black, white} = this.board.score();
    return black === white ? "draw" : black > white ? "black" : "white";
  }
}
