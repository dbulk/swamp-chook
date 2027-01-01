import type { Bird, Happening } from './bird.ts';
import type { Box, Course } from './world.ts';

/** Where the camera is, for what's drawn in a level */
export interface Place {
  c: CanvasRenderingContext2D;
  sx: (x: number) => number;
  sy: (y: number) => number;
  scale: number; // pixels in a block
  left: number; // in blocks, what's in view
  right: number;
  wide: number; // in pixels
  high: number;
  camera: { x: number, y: number };
  time: number; // on the clock that moves things
}

/** How a level looks. Without one, it's gray boxes. */
export interface Scene {
  back: (place: Place) => void; // everything behind the course
  land: (place: Place, course: Course, boxes: readonly Box[]) => void;
  happen?: (event: Happening, bird: Bird) => void;
}

type Paint = (c: CanvasRenderingContext2D, wide: number, high: number) => void;
type Color = string;
const SIZE = 1000; // pixels high that layers are painted at, whatever the screen's
const TILE = 2.6; // how many times as wide as that, before they repeat

export interface Layer {
  paint: Paint; // on a picture that's `high` tall, and repeats across
  far: number; // how much it moves with the camera: 0 for the sky, 1 for the ground
  top: number; // where it starts, as a share of the screen's height
  high: number;
  below?: Color; // under it, down to the bottom
}

/** Layers of distance, each painted once and then slid along */
export class Backdrop {
  private readonly painted: { layer: Layer, tile: HTMLCanvasElement }[];

  constructor (layers: readonly Layer[]) {
    this.painted = layers.map(layer => {
      const tile = document.createElement('canvas');
      tile.width = SIZE * TILE;
      tile.height = Math.ceil(SIZE * layer.high);
      const c = tile.getContext('2d') as CanvasRenderingContext2D;
      layer.paint(c, tile.width, tile.height);
      return { layer, tile };
    });
  }

  draw ({ c, wide, high, camera, scale }: Place): void {
    const across = high * TILE;
    for (const { layer: { far, top, high: tall, below }, tile } of this.painted) {
      const y = Math.round(high * top + Math.max(-0.3, Math.min(0.3, camera.y * scale / high * far * 0.3)) * high);
      const start = -(((camera.x * scale * far) % across + across) % across);
      for (let x = start; x < wide; x += across) {
        c.drawImage(tile, x, y, across + 1, tall * high);
      }
      if (below !== undefined && y + tall * high < high) {
        c.fillStyle = below;
        c.fillRect(0, y + tall * high - 1, wide, high);
      }
    }
  }
}

/** Draws something so that what's cut off at one end of a layer goes on at the other */
export function around (c: CanvasRenderingContext2D, draw: () => void): void {
  for (const turn of [-1, 0, 1]) {
    c.save();
    c.translate(turn * c.canvas.width, 0);
    draw();
    c.restore();
  }
}

/** A hill with the sun on its left
 * @param skew from -1 to 1, how much longer its right side is than its left */
export function hill (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, light: Color, dark: Color, skew = 0): void {
  around(c, () => {
    const at = (t: number): [number, number] => [x + t * wide * (1 + Math.sign(t) * skew), foot - tall * (0.5 + 0.5 * Math.cos(Math.PI * t)) ** 0.9];
    c.fillStyle = light;
    c.beginPath();
    for (let t = -1; t <= 1.001; t += 0.05) {
      c.lineTo(...at(Math.min(1, t)));
    }
    c.fill();
    const lean = 0.12 + skew * 0.12;
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(x, foot - tall);
    c.bezierCurveTo(x + wide * 0.02, foot - tall * 0.72, x + wide * (lean + 0.2), foot - tall * 0.62, x + wide * lean, foot - tall * 0.34);
    c.quadraticCurveTo(x + wide * (lean - 0.06), foot - tall * 0.16, x + wide * (lean + 0.14), foot);
    for (let t = 1; t >= -0.001; t -= 0.05) {
      c.lineTo(...at(Math.max(0, t)));
    }
    c.fill();
  });
}

/** Bush seen from far off: a row of rounded tops */
export function bush (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, color: Color, random: () => number): void {
  const tops = Array.from({ length: Math.ceil(wide / (tall * 0.45)) }, () => tall * (0.38 + random() * 0.3));
  around(c, () => {
    c.fillStyle = color;
    c.beginPath();
    tops.forEach((top, i) => {
      const at = i * tall * 0.45;
      const r = top * Math.min(1, 0.5 + 2 * Math.min(at, wide - at) / wide);
      c.moveTo(x + at + r, foot - r * 0.7);
      c.ellipse(x + at, foot - r * 0.7, r, r, 0, 0, Math.PI * 2);
    });
    c.fill();
  });
}

/** A round-topped tree, lit from the left */
export function tree (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, [light, mid, dark, trunk]: readonly [Color, Color, Color, Color]): void {
  around(c, () => {
    c.fillStyle = trunk;
    c.fillRect(x - tall * 0.03, foot - tall * 0.45, tall * 0.06, tall * 0.45);
    const blobs: readonly [number, number, number][] = [[-0.22, 0.5, 0.2], [0.2, 0.48, 0.21], [0, 0.66, 0.28], [-0.1, 0.44, 0.17], [0.13, 0.75, 0.19]];
    for (const [color, dx, dy, grow] of [[dark, 0.03, -0.03, 1], [mid, -0.02, 0.02, 0.88], [light, -0.075, 0.075, 0.5]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (const [bx, by, r] of blobs) {
        c.moveTo(x + (bx + dx + r * grow) * tall, foot - (by + dy) * tall);
        c.arc(x + (bx + dx) * tall, foot - (by + dy) * tall, r * grow * tall, 0, Math.PI * 2);
      }
      c.fill();
    }
  });
}

/** A cabbage tree: bare trunks that fork, each with a ball of long leaves */
export function cabbageTree (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, leaves: Color, shine: Color, trunk: Color): void {
  around(c, () => {
    const heads: readonly [number, number, number][] = [[-0.2, 0.66, 0.19], [0.17, 0.72, 0.19], [-0.01, 0.86, 0.21]];
    c.strokeStyle = trunk;
    c.lineCap = 'round';
    for (const [dx, up] of heads) {
      c.lineWidth = tall * 0.045;
      c.beginPath();
      c.moveTo(x, foot);
      c.lineTo(x, foot - tall * 0.38);
      c.quadraticCurveTo(x + dx * tall * 0.3, foot - tall * 0.5, x + dx * tall, foot - up * tall);
      c.stroke();
    }
    for (const [dx, up, r] of heads) {
      for (const [color, from, to, size] of [[leaves, 0, 17, 1], [shine, 7, 13, 0.85]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (let i = from; i < to; i++) {
          const way = -0.45 * Math.PI + i / 17 * Math.PI * 2;
          const [px, py] = [x + dx * tall, foot - up * tall];
          const [ex, ey] = [px + Math.cos(way) * r * size * tall, py + Math.sin(way) * r * size * tall + Math.abs(Math.cos(way)) * r * 0.25 * tall];
          const [nx, ny] = [-Math.sin(way) * r * 0.13 * tall, Math.cos(way) * r * 0.13 * tall];
          c.moveTo(px + nx, py + ny);
          c.quadraticCurveTo((px + ex) / 2 + nx, (py + ey) / 2 + ny - r * 0.12 * tall, ex, ey);
          c.quadraticCurveTo((px + ex) / 2 - nx, (py + ey) / 2 - ny, px - nx, py - ny);
        }
        c.fill();
      }
    }
  });
}

/** Mist that gathers toward the bottom of a layer */
export function mist (c: CanvasRenderingContext2D, wide: number, from: number, to: number, [r, g, b]: readonly [number, number, number], most: number): void {
  const fade = c.createLinearGradient(0, from, 0, to);
  fade.addColorStop(0, `rgb(${r} ${g} ${b} / 0)`);
  fade.addColorStop(1, `rgb(${r} ${g} ${b} / ${most})`);
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = fade;
  c.fillRect(0, from, wide, to - from);
  c.restore();
}
