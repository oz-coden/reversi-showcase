import { createBoard } from "./board-view.ts";
import { Game } from "./game.ts";

export async function start() {
  const dialog = document.querySelector("dialog")!;
  const status = document.querySelector("#turn")!;
  const names = {black: "黒", white: "白"};
  let game = new Game();
  const draw = await createBoard(document.querySelector("#board")!, (x, y) => {
    if (dialog.open || !game.play(x, y)) return;
    render();
    const winner = game.winner();
    if (!winner && !game.passed) return;
    dialog.querySelector("h2")!.textContent = winner
      ? winner === "draw" ? "引き分け" : names[winner] + "の勝ち"
      : names[game.passed!] + "はパス";
    const {black, white} = game.board.score();
    dialog.querySelector("p")!.textContent = winner ? "黒 " + black + " – " + white + " 白" : "置ける場所がありません。";
    dialog.querySelector("button")!.textContent = winner ? "もう一局" : "続ける";
    dialog.showModal();
  });

  function render() {
    const score = game.board.score();
    for (const side of ["black", "white"] as const) {
      const label = document.getElementById(side)!;
      label.textContent = String(score[side]);
      label.classList.toggle("active", game.turn === side);
    }
    status.textContent = game.turn ? names[game.turn] + "の手番" : "終局";
    draw(game);
  }

  dialog.onclose = () => {
    if (!game.turn) game = new Game();
    render();
  };
  render();
}
