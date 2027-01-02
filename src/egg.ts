/** One of her eggs
 * @param size half as long as it is */
export function drawEgg (c: CanvasRenderingContext2D, x: number, y: number, size: number, turn: number): void {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate(turn);
  for (const [color, left, much] of [['#b8976a', 0, 1], ['#dcc192', -0.07, 0.9], ['#eedcb4', -0.25, 0.42]] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(left, left, 0.8 * much, much, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#5a3820';
  for (const [sx, sy, r] of [[-0.3, -0.5, 0.07], [0.2, -0.65, 0.06], [0.4, -0.1, 0.09], [-0.1, 0.05, 0.06], [-0.5, 0.2, 0.07], [0.15, 0.45, 0.08], [-0.2, 0.7, 0.06], [0.05, -0.3, 0.05]]) {
    c.beginPath();
    c.arc(sx, sy, r, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
