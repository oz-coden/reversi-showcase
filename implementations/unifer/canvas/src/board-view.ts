import {paint} from "./cell-view.ts";

const side = 8, tile = 128, edge = 32, size = tile * side + 2 * edge;
const center = (i: number) => edge + (i + .5) * tile;
const squareName = (i: number) => "abcdefgh"[i % side] + (1 + Math.floor(i / side));

export function createBoard(canvas: HTMLCanvasElement, play: (x: number, y: number) => void) {
  const ctx = canvas.getContext("2d")!;
  const bg = document.createElement("canvas");
  bg.width = bg.height = size;
  const c = bg.getContext("2d")!;
  c.fillStyle = "#114c3c";
  c.fillRect(0, 0, size, size);
  const green = c.createLinearGradient(0, 0, size, size);
  green.addColorStop(0, "#318a70");
  green.addColorStop(1, "#1f755d");
  c.font = "600 23px system-ui";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let x = 0; x < side; x++) {
    c.fillStyle = "#c6e0cf";
    for (const margin of [edge / 2, size - edge / 2]) {
      c.fillText("abcdefgh"[x], center(x), margin - 1);
      c.fillText(String(x + 1), margin, center(x));
    }
    c.fillStyle = green;
    for (let y = 0; y < side; y++)
      c.fillRect(edge + x * tile + 1, edge + y * tile + 1, tile - 2, tile - 2);
  }
  c.fillStyle = "#114c3c";
  for (const x of [2, 6]) for (const y of [2, 6]) {
    c.beginPath();
    c.arc(edge + x * tile, edge + y * tile, 6, 0, 2 * Math.PI);
    c.fill();
  }

  let cells: readonly bigint[] = [], before = cells, moves: number[] = [];
  let last = -1, focus = -1, frame = 0, started = 0;
  const guide = document.querySelector("#guide")!;
  function draw() {
    cancelAnimationFrame(frame);
    const t = Math.min(1, (performance.now() - started) / 240);
    ctx.drawImage(bg, 0, 0);
    cells.forEach((cell, i) => {
      const x = center(i % side), y = center(Math.floor(i / side));
      const flip = t < 1 && before[i] && cell !== before[i] ? -Math.cos(Math.PI * t) : 1;
      paint(ctx, x, y, flip < 0 ? before[i] : cell, moves.includes(i), last === i, flip);
      if (focus === i) {
        ctx.strokeStyle = "#ffda75";
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 55, y - 55, 110, 110);
      }
    });
    if (t < 1) frame = requestAnimationFrame(draw);
  }
  function highlight(i: number) {
    focus = moves.includes(i) ? i : -1;
    canvas.style.cursor = focus >= 0 ? "pointer" : "default";
    guide.textContent = focus >= 0 ? squareName(focus) + " に置く" : "黄色の点に置く";
    draw();
  }
  function hit(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const pos = (n: number) => Math.floor((n * size - edge) / tile);
    const x = pos((event.clientX - rect.left) / rect.width);
    const y = pos((event.clientY - rect.top) / rect.height);
    return x >= 0 && x < side && y >= 0 && y < side ? y * side + x : -1;
  }
  canvas.onpointermove = e => { if (e.pointerType === "mouse") highlight(hit(e)); };
  canvas.onpointerleave = canvas.onblur = () => highlight(-1);
  canvas.onclick = e => {
    const i = hit(e);
    if (e.button === 0 && i >= 0) play(i % side, Math.floor(i / side));
  };
  canvas.onkeydown = e => {
    if (!moves.length) return;
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      const delta = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
      const i = moves.indexOf(focus);
      highlight(moves[i < 0 ? 0 : (i + delta + moves.length) % moves.length]);
    } else if ((e.key === "Enter" || e.key === " ") && focus >= 0) {
      e.preventDefault();
      play(focus % side, Math.floor(focus / side));
    }
  };
  return (board: readonly bigint[], legal: readonly bigint[], at: number, animate: boolean) => {
    before = cells;
    cells = board;
    moves = legal.map(Number);
    last = at;
    started = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches ? performance.now() : -Infinity;
    canvas.setAttribute("aria-label", "矢印キーで選択、Enterで着手。合法手 " + moves.map(squareName).join("、"));
    highlight(-1);
  };
}
