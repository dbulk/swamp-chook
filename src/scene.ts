import type { Bird, Happening } from './bird.ts';
import { BOUNCER, moverAt, type Box, type Course, type Point } from './world.ts';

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
  thief: { x: number, y: number } | undefined;
  bird: Readonly<Pick<Bird, 'x' | 'y' | 'vx' | 'mode' | 'on' | 'stood'>>; // `on` is what she's standing on, and `stood` for how long
}

/** How a level looks. Without one, it's gray boxes. */
export interface Scene {
  back: (place: Place) => void; // everything behind the course
  land: (place: Place, course: Course, boxes: readonly Box[]) => void;
  happen?: (event: Happening, bird: Bird) => void;
  front?: (place: Place, course: Course) => void; // drawn over her and the thief
  water?: (x: number) => string; // what it looks like from in front, so see-through
  deep?: number; // blocks of it, and then its bed. Without one, it goes on down
  falls?: boolean; // it draws its own waterfalls, currents and logs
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

  /** @param share how much of it shows, as one gives way to another */
  draw ({ c, wide, high, camera, scale }: Place, share = 1): void {
    if (share <= 0) {
      return;
    }
    const across = Math.round(high * TILE);
    c.globalAlpha = share;
    for (const { layer: { far, top, high: tall, below }, tile } of this.painted) {
      const y = Math.round(high * top + Math.max(-0.3, Math.min(0.3, camera.y * scale / high * far * 0.3)) * high);
      const start = -Math.round(((camera.x * scale * far) % across + across) % across);
      for (let x = start; x < wide; x += across) {
        c.drawImage(tile, x, y, across, tall * high);
      }
      if (below !== undefined && y + tall * high < high) {
        c.fillStyle = below;
        c.fillRect(0, y + tall * high - 1, wide, high);
      }
    }
    c.globalAlpha = 1;
  }
}

/** Draws something so that what's cut off at one end of a layer goes on at the other */
export function around (c: CanvasRenderingContext2D, draw: () => void): void {
  for (const turn of c.canvas.isConnected ? [0] : [-1, 0, 1]) { // only a backdrop's own canvas joins up, not the one on the page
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

/** A rocky peak with snow on it, lit from the left */
export function peak (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, [light, dark, snow, shade]: readonly [string, string, string, string], random: () => number): void {
  const bumps = Array.from({ length: 12 }, () => random() - 0.5);
  const side = (way: number, t: number): [number, number] => [x + way * wide * (t + 0.05 * bumps[Math.round(t * 5) + (way > 0 ? 6 : 0)]), foot - tall * (1 - t) ** 1.15];
  around(c, () => {
    const face = (way: number, color: string, upTo: number, ragged: boolean): void => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x, foot - tall);
      for (let i = 1; i <= 5; i++) {
        if (i / 5 <= upTo) {
          c.lineTo(...side(way, i / 5));
        }
      }
      const [ex, ey] = side(way, Math.min(upTo, 1));
      if (ragged) { // snow lying down the gullies
        for (let i = 1; i <= 4; i++) {
          c.lineTo(ex + (x - ex) * (i - 0.5) / 4, ey + tall * (i % 2 ? 0.14 : -0.06) * (0.7 + bumps[i] * 0.8));
          c.lineTo(ex + (x - ex) * i / 4, ey - tall * 0.03 * i);
        }
      } else {
        c.lineTo(x + wide * 0.08, foot);
        c.quadraticCurveTo(x - wide * 0.07, foot - tall * 0.45, x, foot - tall);
      }
      c.fill();
    };
    face(-1, light, 1, false);
    face(1, dark, 1, false);
    face(-1, snow, 0.4, true);
    face(1, shade, 0.4, true);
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

/** A frond that arches out from (x, y), and droops */
function frond (c: CanvasRenderingContext2D, x: number, y: number, way: number, long: number): void {
  const [dx, rise] = [Math.cos(way) * long, Math.sin(way) * long];
  const at = (t: number): [number, number] => [x + dx * t, y - rise * t * 1.5 + long * 0.75 * t * t];
  c.moveTo(x, y);
  for (let i = 1; i <= 9; i++) { // its leaflets, like teeth along the top, then back along the bottom
    const [px, py] = at(i / 9);
    const size = long * 0.17 * Math.sin(Math.PI * Math.min(1, i / 9 * 0.85 + 0.15));
    c.lineTo(px - dx * 0.05, py - size);
    c.lineTo(px, py);
  }
  for (let i = 9; i >= 1; i--) {
    const [px, py] = at(i / 9);
    const size = long * 0.17 * Math.sin(Math.PI * Math.min(1, i / 9 * 0.85 + 0.15));
    c.lineTo(px, py + size * 0.9);
    c.lineTo(px - dx * 0.07, py);
  }
}

/** The crown of a tree fern, or a fern on the ground with only the fronds that go up */
export function fern (c: CanvasRenderingContext2D, x: number, y: number, long: number, back: Color, front: Color, low = false): void {
  for (const [color, ways] of [[back, [0.15, 0.85, 1.35, 1.8, 2.3, 3]], [front, [0.45, 1.1, 2.05, 2.7]]] as const) {
    c.fillStyle = color;
    c.beginPath();
    for (const way of ways) {
      frond(c, x, y, low ? 0.5 + way * 0.68 : way, long * (0.85 + 0.15 * Math.sin(way * 9)));
    }
    c.fill();
  }
}

/** A tree fern */
export function ponga (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, back: Color, front: Color, trunk: Color): void {
  c.fillStyle = trunk;
  c.beginPath();
  c.moveTo(x - tall * 0.045, foot);
  c.quadraticCurveTo(x - tall * 0.02, foot - tall * 0.5, x - tall * 0.025, foot - tall);
  c.lineTo(x + tall * 0.025, foot - tall);
  c.quadraticCurveTo(x + tall * 0.03, foot - tall * 0.5, x + tall * 0.05, foot);
  c.fill();
  fern(c, x, foot - tall, tall * 0.62, back, front);
}

/** A kauri's trunk, straight up with hardly a taper, and its bark coming off in flakes */
export function kauri (c: CanvasRenderingContext2D, x: number, foot: number, top: number, wide: number, [light, mid, dark]: readonly [Color, Color, Color]): void {
  const side = (way: number, share: number): void => {
    c.lineTo(x + way * wide * 0.56 * share, foot);
    c.quadraticCurveTo(x + way * wide * 0.5 * share, foot - wide * 0.5, x + way * wide * 0.48 * share, foot - wide * 1.2);
    c.lineTo(x + way * wide * 0.44 * share, top);
  };
  const half = (from: number, to: number, color: Color): void => {
    c.fillStyle = color;
    c.beginPath();
    side(from, 1);
    c.lineTo(x + to * wide * 0.44, top);
    c.lineTo(x + to * wide * 0.48, foot - wide * 1.2);
    c.quadraticCurveTo(x + to * wide * 0.5, foot - wide * 0.5, x + to * wide * 0.56, foot);
    c.fill();
  };
  half(-1, 1, mid);
  half(1, 0.3, dark);
  half(-1, -0.62, light);
  for (let i = 0, y = foot - wide * 0.7; y > top + wide * 0.2; i++, y -= wide * 0.37) {
    const chance = Math.abs(Math.sin(i * 91.7 + x * 0.013) * 9173) % 1;
    c.fillStyle = i % 2 ? light : dark;
    c.beginPath();
    c.ellipse(x + (chance - 0.5) * wide * 0.6, y, wide * (0.05 + chance * 0.07), wide * 0.03, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** What the ground is made of, from where, and the colors of its bands from the surface in */
export type Zones = readonly (readonly [from: number, colors: readonly Color[]])[];
const BANDS = [0, 0.32, 1.5, 3.4, 6]; // how far in each begins

/** Ground in bands that follow its surface, or a roof if `way` is -1 */
export function strata ({ c, sx, sy, scale, left, right, high }: Place, line: readonly Point[], zones: Zones, way = 1): void {
  const [first, last] = [line[0][0], line[line.length - 1][0]];
  if (last < left || first > right) {
    return;
  }
  const edge = way > 0 ? high + 1 : -1;
  const at = (x: number): number => {
    const i = Math.max(1, line.findIndex(([px]) => px >= x));
    const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  };
  zones.forEach(([start, colors], zone) => {
    const from = Math.max(first, start);
    const to = Math.min(last, zones[zone + 1]?.[0] ?? last);
    if (from >= to) {
      return;
    }
    const points = [[from, at(from)], ...line.filter(([x]) => x > from && x < to), [to, at(to)]];
    const nearest = way * Math.max(...points.map(([, y]) => way * y));
    BANDS.forEach((deep, i) => {
      if (way * (edge - sy(nearest - way * deep)) < -scale) {
        return;
      }
      const slant = from > first ? 0.8 : 0; // where one kind gives way to another
      c.fillStyle = colors[i];
      c.beginPath();
      c.moveTo(sx(from) - slant * way * (edge - sy(points[0][1])) - 0.5, edge);
      points.forEach(([x, y], n) => { c.lineTo(sx(n === 0 ? x - slant * deep : x), sy(y - way * deep)); });
      c.lineTo(sx(to) + 0.5, edge);
      c.fill();
    });
  });
}

/** A mossy branch to run along, solid all the way */
export function bough ({ c, sx, sy, scale }: Place, x: number, y: number, w: number, h: number): void {
  for (let at = 0.4, i = 0; at < w - 0.4; i++) { // clumps of leaves and trailing moss under it, with gaps
    const chance = Math.abs(Math.sin((x + at) * 78.2) * 4375) % 1;
    const long = 0.35 + chance * 0.9;
    if (i % 3 === 2) {
      c.fillStyle = '#5b8f55';
      for (const [dx, more] of [[0, 1.5], [0.22, 0.9], [-0.2, 0.7]]) {
        c.fillRect(sx(x + at + dx), sy(y + 0.1), 0.07 * scale, (long * more + 0.1) * scale);
      }
    } else {
      for (const [color, grow] of [['#3f6f48', 1], ['#4f8452', 0.6]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const lean of [-0.55, -0.2, 0.15, 0.5]) { // long leaves, fanning down
          c.moveTo(sx(x + at - 0.12), sy(y + 0.1));
          c.quadraticCurveTo(sx(x + at + lean * 0.5 * grow - 0.16), sy(y - long * 0.5 * grow), sx(x + at + lean * 1.3 * grow), sy(y - long * grow * (1 - Math.abs(lean) * 0.5)));
          c.quadraticCurveTo(sx(x + at + lean * 0.5 * grow + 0.16), sy(y - long * 0.4 * grow), sx(x + at + 0.12), sy(y + 0.1));
        }
        c.fill();
      }
    }
    at += 0.7 + chance * 1.3;
  }
  for (const [from, tall, color] of [[0, h, '#5a4338'], [0, h * 0.72, '#7d5e4a'], [0, h * 0.42, '#5d9a4c'], [0, h * 0.24, '#b5d85f']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(sx(x + from), sy(y + h), w * scale, tall * scale, Math.min(tall, 0.25) * scale);
    c.fill();
  }
}

/** Blackberry, which pricks */
export function bramble ({ c, sx, sy, scale, left, right }: Place, x: number, y: number, w: number, h: number): void {
  if (x > right || x + w < left) {
    return;
  }
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const [from, lean] = [x + w * (0.1 + i * 0.13), i % 2 ? 0.5 : -0.5];
    c.strokeStyle = i % 3 ? '#7a2f4d' : '#a0476a';
    c.lineWidth = 0.1 * scale;
    c.beginPath();
    c.moveTo(sx(from), sy(y - 0.05));
    c.quadraticCurveTo(sx(from), sy(y + h * 1.3), sx(from + lean), sy(y + h * (0.35 + i * 0.06)));
    c.stroke();
    c.fillStyle = '#7a2f4d';
    c.beginPath(); // thorns
    for (const [dx, up] of [[0, 0.45], [lean * 0.25, 0.8], [lean * 0.7, 0.75]]) {
      c.moveTo(sx(from + dx - 0.1), sy(y + h * up));
      c.lineTo(sx(from + dx), sy(y + h * up + 0.28));
      c.lineTo(sx(from + dx + 0.1), sy(y + h * up));
    }
    c.fill();
  }
}

/** A fence, end on */
export function post ({ c, sx, sy }: Place, x: number, y: number, w: number, h: number): void {
  for (const [from, to, color] of [[0, 1, '#8a6a52'], [0, 0.6, '#e9dcb4']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(sx(x + from * w), sy(y - 0.15));
    c.lineTo(sx(x + from * w), sy(y + h - 0.12));
    c.lineTo(sx(x + (from + to) / 2 * w), sy(y + h + 0.06));
    c.lineTo(sx(x + to * w), sy(y + h - 0.12));
    c.lineTo(sx(x + to * w), sy(y - 0.15));
    c.fill();
  }
}

/** Heaped white clouds with flat bottoms */
export function clouds (c: CanvasRenderingContext2D, wide: number, high: number, random: () => number): void {
  for (let i = 0; i < 7; i++) { // heaped white clouds
    const [x, y, r] = [wide * (i + random() * 0.6) / 7, high * (0.25 + random() * 0.5), high * (0.06 + random() * 0.06)];
    around(c, () => {
      for (const [color, drop] of [['#ffffffb0', 0.25], ['#ffffff', 0]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [dx, up, size] of [[-1.7, 0, 0.7], [-0.8, 0.05, 1.05], [0.35, 0.1, 1.5], [1.5, 0, 0.95], [2.3, 0, 0.5]]) {
          c.moveTo(x + (dx + size) * r, y - (up - drop) * r);
          c.arc(x + dx * r, y - (up - drop) * r, size * r, Math.PI, 0);
        }
        c.roundRect(x - 2.9 * r, y - r * 0.35 + drop * r, 6.1 * r, r * 0.5, r * 0.25);
        c.fill();
      }
    });
  }
}

/** When and where something last threw her up */
export interface Bounced { x: number, at: number }

/** Mooring buoys, which dip when she bounces off */
export function buoys ({ c, sx, sy, scale, left, right, time }: Place, course: Course, bounced: Bounced): void {
  for (const [x, y] of course.bouncers) {
    if (x < left - 2 || x > right + 2) {
      continue;
    }
    const since = time - bounced.at;
    const dip = since >= 0 && since < 1 && Math.abs(x - bounced.x) < 2.5 ? 0.35 * Math.exp(-since * 4) * Math.cos(since * 14) : 0;
    const r = BOUNCER.half;
    c.save();
    c.translate(sx(x), sy(y + BOUNCER.high - r - dip + 0.05 * Math.sin(time * 2 + x)));
    c.rotate(0.07 * Math.sin(time * 1.7 + x));
    c.scale(scale, scale);
    for (const [color, from, to] of [['#c23f2e', 0, Math.PI * 2], ['#f0704a', Math.PI * 0.75, Math.PI * 1.75]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, r, from, to);
      c.fill();
    }
    c.fillStyle = '#fff7e3';
    c.beginPath();
    c.ellipse(0, -r * 0.02, r, r * 0.3, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#4b3b3a';
    c.lineWidth = 0.1;
    c.beginPath();
    c.arc(0, -r - 0.08, 0.14, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
}

/** Pāpango, small and dark with a bright yellow eye */
export function papango ({ c, sx, sy, scale, left, right, time }: Place, course: Course, bounced: Bounced): void {
  for (const duck of course.ducks ?? []) {
    const { x, y, w, h } = moverAt(duck, time);
    if (x > right + 2 || x + w < left - 2) {
      continue;
    }
    const way = moverAt(duck, time + 0.05).x < x ? -1 : 1;
    const since = time - bounced.at;
    const squash = since >= 0 && since < 0.7 && Math.abs(x + w / 2 - bounced.x) < 2.5 ? 1 - 0.4 * Math.exp(-since * 7) * Math.cos(since * 20) : 1;
    c.save();
    c.translate(sx(x + w / 2), sy(y));
    c.scale(way * scale * w / 1.7, -scale * squash * h);
    const beat = Math.sin(time * 26 + duck.x);
    const wing = (color: string, lean: number): void => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0.28, 0.55);
      c.quadraticCurveTo(0.1 + lean, 0.55 + beat * 0.9, -0.35 + lean, 0.5 + beat * 1.25);
      c.quadraticCurveTo(-0.5 + lean, 0.5 + beat * 0.4, -0.42, 0.45);
      c.fill();
    };
    wing('#57495a', 0.16);
    for (const [color, px, py, rx, ry, turn] of [['#2c2630', -0.08, 0.45, 0.78, 0.27, 0.05], ['#e9dfd0', -0.12, 0.31, 0.45, 0.12, 0.04], ['#2c2630', -0.84, 0.48, 0.22, 0.09, 0.1], ['#3a3142', 0.7, 0.6, 0.27, 0.23, 0], ['#8fa9b8', 1.0, 0.55, 0.18, 0.08, -0.1], ['#ffd23f', 0.77, 0.66, 0.08, 0.08, 0], ['#1a1418', 0.79, 0.66, 0.035, 0.04, 0]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(px, py, rx, ry, turn, 0, Math.PI * 2);
      c.fill();
    }
    wing('#453a4a', 0);
    c.restore();
  }
}

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;

/** Snow on the wind, in a patch of sky that repeats, so it stays put as she runs by
 * @param share how hard it's snowing, up to 1 */
export function snowfall ({ c, sx, sy, scale, left, right, camera, time }: Place, share: number): void {
  if (share <= 0) {
    return;
  }
  const wrap = (at: number, from: number, size: number): number => from + (((at - from) % size) + size) % size;
  c.fillStyle = `rgb(255 255 255 / ${0.85 * share})`;
  c.beginPath();
  for (let i = 0; i < 180; i++) {
    const x = wrap(luck(i) * 80 + time * (3 + luck(i * 3) * 4), left - 2, 80);
    const y = wrap(luck(i * 5) * 44 - time * (1.4 + luck(i * 7)), camera.y - 20, 44);
    if (x > right + 1) {
      continue;
    }
    const r = (0.04 + luck(i * 9) * 0.06) * scale;
    c.moveTo(sx(x) + r, sy(y));
    c.arc(sx(x), sy(y), r, 0, Math.PI * 2);
  }
  c.fill();
}
