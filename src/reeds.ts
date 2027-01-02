import { seeded } from './random.ts';

/** What's near in the opening's swamp: grass that goes back in depth, and bulrushes. What's far is flat, as in the game. */
type Context = CanvasRenderingContext2D;
type Point = readonly [x: number, y: number];

const SLOPE = Math.sin(14 * Math.PI / 180); // how far down the screen a metre nearer is, as in model.ts
const TILE = 4; // metres of grass, before it repeats
const FINE = 800; // pixels in a metre
const TOP = 0.2; // metres up and down that its pictures go
const FOOT = -1;
const BACK = -0.12; // metres nearer than the nest's middle, where the bank begins
const FRONT = 0.44; // where grass is nearer than anyone's feet
const LAST = 3.6;
const TURF = [[0, '#86ad4c'], [0.12, '#6a9a47'], [0.35, '#4a8145'], [0.7, '#33673f'], [1, '#285641']] as const;
const BLADES = [['#b9d565', '#94bd52', '#76a849', '#cfe07c'], ['#8dbb55', '#6a9e4a', '#4d8547', '#a9cf62'], ['#5d9550', '#457d48', '#346844', '#79ab57']] as const; // far, and nearer

/** Grass, drawn once */
export class Grass {
  private readonly behind = this.picture(BACK, FRONT, 2600);
  private readonly before = this.picture(FRONT, LAST, 3000);

  private picture (from: number, to: number, many: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = TILE * FINE;
    canvas.height = (TOP - FOOT) * FINE;
    const c = canvas.getContext('2d') as Context;
    const random = seeded(Math.round(from * 100) + 61);
    c.scale(FINE, FINE);
    c.translate(0, TOP);
    if (from === BACK) { // the turf itself is all behind them
      const turf = c.createLinearGradient(0, -BACK * -SLOPE, 0, -FOOT);
      TURF.forEach(([at, color]) => { turf.addColorStop(at, color); });
      c.fillStyle = turf;
      c.fillRect(0, BACK * SLOPE, TILE, TILE);
    }
    const tufts = Array.from({ length: many }, () => ({ x: random() * TILE, near: from + (to - from) * random() ** 0.85 })).sort((a, b) => a.near - b.near);
    for (const { x, near } of tufts) {
      const y = near * SLOPE;
      const tall = (0.035 + random() * 0.045) * (1 + Math.max(0, near) * 0.5) * (random() < 0.08 ? 1.6 : 1);
      const colors = BLADES[near < 0.3 ? 0 : near < 1.1 ? 1 : 2];
      const blades = 3 + Math.floor(random() * 3);
      const flower = near > 0 && random() < 0.006;
      for (let k = 0; k < blades; k++) {
        const [from, lean, up, color] = [x + (random() - 0.5) * 0.03, (random() - 0.42) * 0.9, tall * (0.6 + random() * 0.5), colors[Math.floor(random() * 4)]];
        const half = 0.0035 + up * 0.025;
        for (const turn of from < 0.2 ? [0, TILE] : from > TILE - 0.2 ? [0, -TILE] : [0]) { // so that its ends meet
          const at = from + turn;
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(at - half, y);
          c.quadraticCurveTo(at - half + lean * up * 0.2, y - up * 0.7, at + lean * up, y - up);
          c.quadraticCurveTo(at + half + lean * up * 0.3, y - up * 0.6, at + half, y);
          c.fill();
        }
      }
      if (flower && x > 0.1 && x < TILE - 0.1) { // clover
        const [r, up] = [0.006 + near * 0.002, y - tall * 0.9];
        for (const [color, dx, dy, size] of [['#c3d3a4', 0.3, 0.4, 1], ['#eef0dc', -0.2, -0.2, 0.8]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.arc(x + dx * r, up + dy * r, r * size, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    return canvas;
  }

  /** @param zero where the nest's middle is on the screen
   * @param ground and the ground there
   * @param scale pixels in a metre */
  draw (c: Context, which: 'behind' | 'before', zero: number, ground: number, scale: number, wide: number, high: number): void {
    const across = TILE * scale;
    const top = ground - TOP * scale;
    const bottom = top + (TOP - FOOT) * scale;
    for (let x = (zero % across + across) % across - across; x < wide; x += across) {
      c.drawImage(this[which], x, top, across + 1, bottom - top);
    }
    if (which === 'behind' && bottom < high) {
      c.fillStyle = TURF[TURF.length - 1][1];
      c.fillRect(0, bottom - 1, wide, high);
    }
  }
}

/** From the shaded side of a leaf to the one in the light, for leaves at the back, in the middle and at the front */
const LEAVES = [['#35604a', '#4a7a50'], ['#427249', '#659852'], ['#4f8449', '#8ab75c'], ['#5b9150', '#a5c968']] as const;
const DRY = ['#8f7f4b', '#c2ac68'] as const;

/** A leaf with a fold down its middle, so that one half is lit */
function leaf (c: Context, points: readonly Point[], half: number, [shade, lit]: readonly [string, string]): void {
  const last = points.length - 1;
  const sides = points.map(([x, y], i) => {
    const [[x0, y0], [x1, y1]] = [points[Math.max(0, i - 1)], points[Math.min(last, i + 1)]];
    const long = Math.hypot(x1 - x0, y1 - y0) || 1;
    const width = half * (0.65 + 0.7 * Math.sin(Math.PI * Math.min(1, i / last + 0.15))) * (1 - (i / last) ** 3);
    return [-(y1 - y0) / long * width, (x1 - x0) / long * width, x, y];
  });
  for (const [way, color] of [[1, shade], [-1, lit]] as const) {
    c.fillStyle = color;
    c.beginPath();
    sides.forEach(([nx, ny, x, y]) => { c.lineTo(x + nx * way * -1, y + ny * way * -1); });
    sides.slice().reverse().forEach(([nx, ny, x, y]) => { c.lineTo(x + nx * way * -0.1, y + ny * way * -0.1); });
    c.fill();
  }
}

/** A clump of raupō, in metres from its foot
 * @param x where its foot is on the screen
 * @param y and how far down
 * @param tall in metres
 * @param where along the bank, so that they don't all sway as one */
export function raupo (c: Context, x: number, y: number, scale: number, tall: number, seed: number, time: number, where: number): void {
  const random = seeded(seed + 1);
  const MANY = 19;
  c.save();
  c.translate(x, y);
  c.scale(scale, -scale);
  c.fillStyle = 'rgb(20 50 45 / 0.14)'; // its shadow
  c.beginPath();
  c.ellipse(0.05, 0, 0.24, 0.045, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < MANY; i++) { // from the back to the front
    const front = i / (MANY - 1);
    const foot = 0.03 - front * 0.06;
    const from = (random() - 0.5) * 0.26 * (1 - Math.abs(front - 0.5) * 0.6);
    const [lean, up, chance] = [from * 1.1 + (random() - 0.5) * 0.24, tall * (0.55 + random() * 0.5), random()];
    const gust = Math.sin(time * 1.2 + where * 3 + i * 0.35) + 0.4 * Math.sin(time * 2.7 + i);
    const sway = 0.02 * up * gust;
    if (i % 6 === 3) {
      stalk(c, from, foot, from + lean * 0.3 * up + sway * 0.8, up * 1.02, chance);
      continue;
    }
    const bent = i % 5 === 1; // some have folded over
    const points: Point[] = [];
    const STEPS = 10;
    for (let k = 0; k <= STEPS; k++) {
      const t = k / STEPS;
      const over = bent ? Math.max(0, t - 0.66) : 0;
      const side = Math.sign(lean) || 1;
      points.push([from + lean * up * t * t * 1.3 + sway * t * t + side * over * up * 0.75, foot + up * (t - over * 1.75) * (1 - 0.06 * t * Math.abs(lean))]);
    }
    leaf(c, points, 0.0115 + chance * 0.004, i % 9 === 4 ? DRY : LEAVES[Math.min(3, Math.floor(front * 4))]);
  }
  c.restore();
}

/** A stalk with its brown head, rounded by the light */
function stalk (c: Context, x: number, foot: number, top: number, up: number, chance: number): void {
  const at = (t: number): Point => [x + (top - x) * t * t, foot + up * t];
  const line = (from: number, to: number, thick: number, color: string, aside = 0): void => {
    c.strokeStyle = color;
    c.lineWidth = thick;
    c.beginPath();
    for (let k = 0; k <= 6; k++) {
      const [px, py] = at(from + (to - from) * k / 6);
      c.lineTo(px + aside, py);
    }
    c.stroke();
  };
  c.lineCap = 'round';
  line(0, 1, 0.011, '#4f7a46');
  line(0, 1, 0.004, '#94b765', -0.003);
  line(1, 1.09, 0.005, '#b59a5a'); // what's left of its flowers
  const low = 0.76 + chance * 0.05;
  for (const [thick, color, aside] of [[0.042, '#4a2a1c', 0], [0.032, '#6b3e27', -0.003], [0.02, '#8a5533', -0.007], [0.007, '#b57c4c', -0.011]] as const) {
    line(low, 0.95, thick, color, aside);
  }
}
