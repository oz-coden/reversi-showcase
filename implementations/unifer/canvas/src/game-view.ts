import {createProgram} from "./rules.ts";
import {createBoard} from "./board-view.ts";

export function start() {
  const rules = createProgram();
  const dialog = document.querySelector("dialog")!;
  const undo = document.querySelector<HTMLButtonElement>("#undo")!;
  const reset = document.querySelector<HTMLButtonElement>("#reset")!;
  const fresh = () => ({game: rules.opening(), last: -1});
  const history = [fresh()];
  const current = () => history.at(-1)!;
  const side = (n: bigint) => n === 1n ? "黒" : "白";
  const draw = createBoard(document.querySelector("canvas")!, (x, y) => {
    if (dialog.open) return;
    const game = rules.play(current().game, BigInt(x), BigInt(y));
    if (game === current().game) return;
    history.push({game, last: y * 8 + x});
    render(true);
  });

  function notice(title: string, detail: string, action: string, confirm = false) {
    dialog.querySelector("h2")!.textContent = title;
    dialog.querySelector("p")!.textContent = detail;
    dialog.querySelector("button")!.hidden = !confirm;
    dialog.querySelector(".primary")!.textContent = action;
    dialog.returnValue = "";
    dialog.onclose = () => {
      if (confirm ? dialog.returnValue === "ok" : !rules.snapshot(current().game)[2]) {
        history.splice(0, history.length, fresh());
        render();
      }
    };
    dialog.showModal();
  }

  function render(animate = false) {
    const {game, last} = current();
    const [cells, moves, turn, passed, black, white, winner] = rules.snapshot(game);
    for (const [id, count, player] of [["black", black, 1n], ["white", white, -1n]] as const) {
      const label = document.getElementById(id)!;
      label.textContent = String(count);
      label.setAttribute("aria-label", side(player) + " " + count);
      label.classList.toggle("active", turn === player);
    }
    document.getElementById("turn")!.textContent = turn ? side(turn) + "の手番" : "終局";
    undo.disabled = reset.disabled = history.length === 1;
    draw(cells, moves, last, animate);
    if (winner) {
      const title = winner === "draw" ? "引き分け" : (winner === "black" ? "黒" : "白") + "の勝ち";
      notice(title, "黒 " + black + " – " + white + " 白", "もう一局");
    } else if (animate && passed) {
      notice(side(passed) + "はパス", "置ける場所がないため、" + side(turn) + "が続けて打ちます。", "続ける");
    }
  }
  undo.onclick = () => { if (history.length > 1) { history.pop(); render(); } };
  reset.onclick = () => notice("最初から始めますか？", "現在の対局は終了します。", "最初から", true);
  render();
}
