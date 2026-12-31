export function paint(ctx: CanvasRenderingContext2D, x: number, y: number, cell: bigint,
                      hint: boolean, last: boolean, flip: number) {
  ctx.save();
  ctx.translate(x, y);
  function circle(radius: number, fill: string | CanvasGradient, dy = 0) {
    ctx.beginPath();
    ctx.arc(0, dy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (hint) {
    circle(17, "#104a3970");
    circle(12, "#ffda75");
  } else if (cell) {
    const black = cell === 1n;
    ctx.scale(Math.max(.025, Math.abs(flip)), 1);
    ctx.shadowColor = "#02231985";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 6;
    circle(47, black ? "#070e10" : "#b6b9a9", 2);
    ctx.shadowColor = "transparent";
    const face = ctx.createRadialGradient(-19, -32, 1, 0, 0, 59);
    face.addColorStop(0, black ? "#414949" : "#fffffd");
    face.addColorStop(.74, black ? "#161e20" : "#f3efdf");
    face.addColorStop(1, black ? "#0b1012" : "#dddaca");
    circle(47, face, -2);
    ctx.strokeStyle = black ? "#ffffff25" : "#ffffffa8";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (last) circle(6, black ? "#ffd46c" : "#996722");
  }
  ctx.restore();
}
