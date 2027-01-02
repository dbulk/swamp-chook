import { seeded } from './random.ts';

/** A point in metres: along, toward us, and up. The middle of the nest's foot is at 0. */
type Point = readonly [x: number, near: number, up: number];

const ABOVE = 14 * Math.PI / 180; // as far over it as the camera is over the characters, in model.ts
const SIN = Math.sin(ABOVE);
const COS = Math.cos(ABOVE);
const FINE = 1000; // pixels in a metre
const WIDE = 1.6; // metres across the pictures
const TOP = 0.42; // and how far up and down they go
const FOOT = -0.22;
const LIGHT: Point = [-0.5, 0.35, 0.79]; // from the left, as in the levels
const OUTSIDE = ['#6f5330', '#8b6d3c', '#a98849', '#c9a866', '#e2c98a'];
const INSIDE = ['#33271b', '#3f3022', '#55422b', '#735a36', '#95773f'];

/** The bowl cut through: how far out and up, from its foot, round the rim, and down to the hollow */
const PROFILE = [[0.3, 0], [0.42, 0.03], [0.5, 0.08], [0.55, 0.135], [0.56, 0.175], [0.525, 0.2], [0.48, 0.185], [0.44, 0.14], [0.36, 0.085], [0.22, 0.055], [0, 0.045]] as const;
const RIM = 5; // which of those is the top

/** Somewhere on the bowl
 * @param s along the profile
 * @param turn round it
 * @param off how far out from the surface */
function on (s: number, turn: number, off = 0): { at: Point, normal: Point } {
  const i = Math.min(PROFILE.length - 2, Math.max(0, Math.floor(s)));
  const [[r0, z0], [r1, z1]] = [PROFILE[i], PROFILE[i + 1]];
  const t = s - i;
  const long = Math.hypot(r1 - r0, z1 - z0);
  const [out, up] = [(z1 - z0) / long, (r0 - r1) / long];
  const [r, z] = [r0 + (r1 - r0) * t + out * off, z0 + (z1 - z0) * t + up * off];
  const [c, n] = [Math.cos(turn), Math.sin(turn)];
  return { at: [r * c, r * n, z], normal: [out * c, out * n, up] };
}

const facing = ([, near, up]: Point): number => near * COS + up * SIN; // more than 0 can be seen
const px = ([x]: Point): number => (x + WIDE / 2) * FINE;
const py = ([, near, up]: Point): number => (TOP - (up * COS - near * SIN)) * FINE;
const shadeOf = ([x, near, up]: Point): number => Math.max(0, x * LIGHT[0] + near * LIGHT[1] + up * LIGHT[2]);

/** A bowl of straw in three dimensions, drawn once from where the camera is. What sits in it goes between its two pictures. */
export class Nest {
  private readonly far = this.picture(false);
  private readonly near = this.picture(true);

  private picture (near: boolean): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = WIDE * FINE;
    canvas.height = (TOP - FOOT) * FINE;
    const c = canvas.getContext('2d') as CanvasRenderingContext2D;
    const random = seeded(29);
    c.lineCap = c.lineJoin = 'round';
    /** The near picture has the outside and the near half of the rim, and the far one has the rest */
    const here = (s: number, turn: number): boolean => s < RIM - 1 || (s < RIM + 1 && Math.sin(turn) >= 0) ? near : !near;
    const tone = (s: number, normal: Point, much: number): string => {
      const colors = s > RIM + 0.9 ? INSIDE : OUTSIDE;
      const low = s < RIM ? Math.min(1, 0.45 + s / RIM * 0.6) : 1; // darker under its swell
      return colors[Math.max(0, Math.min(4, Math.round((shadeOf(normal) * low + much) * 4.2)))];
    };

    for (let s = 0; s < PROFILE.length - 1; s += 0.5) { // solid underneath, so that nothing shows through
      for (let k = 0; k < 72; k++) {
        const [a, b] = [k / 72 * Math.PI * 2, (k + 1) / 72 * Math.PI * 2];
        const { normal } = on(s + 0.25, (a + b) / 2);
        if (facing(normal) < -0.05 || !here(s + 0.25, (a + b) / 2)) {
          continue;
        }
        c.fillStyle = c.strokeStyle = tone(s + 0.25, normal, -0.2);
        c.lineWidth = 2;
        c.beginPath();
        for (const [ps, turn] of [[s, a], [s, b], [s + 0.5, b], [s + 0.5, a]]) {
          const { at } = on(ps, turn);
          c.lineTo(px(at), py(at));
        }
        c.closePath();
        c.fill();
        c.stroke();
      }
    }

    const pieces: { depth: number, points: Point[], color: string, thick: number }[] = [];
    for (let i = 0; i < 1500; i++) { // straws laid round it, each a little askew
      const [start, turn, long, askew, off, much] = [random() * 9.4, random() * Math.PI * 2, 0.25 + random() * 0.6, (random() - 0.5) * 1.3, 0.002 + random() * 0.012, (random() - 0.5) * 0.4];
      const thick = 0.006 + random() * 0.006;
      const STEPS = 8;
      for (let k = 0; k < STEPS; k++) {
        const along = (t: number): [number, number] => [Math.max(0, Math.min(9.9, start + askew * (t - 0.5))), turn + long * t];
        const [s, at] = along((k + 0.5) / STEPS);
        const { normal } = on(s, at);
        if (facing(normal) < 0 || !here(s, at)) {
          continue;
        }
        const points = [k, k + 1].map(n => { const [ps, pt] = along(n / STEPS); return on(ps, pt, off + 0.006 * Math.sin(n / STEPS * Math.PI)).at; });
        pieces.push({ points, color: tone(s, normal, much), thick, depth: points[0][1] * COS + points[0][2] * SIN + off });
      }
    }
    for (let i = 0; i < 70; i++) { // ends that stick out of the rim
      const [turn, s, long, lift, round] = [random() * Math.PI * 2, RIM - 1.6 + random() * 1.8, 0.05 + random() * 0.1, random() * 0.07 - 0.02, (random() - 0.5) * 0.5];
      const { at, normal } = on(s, turn);
      if (Math.sin(turn) >= 0 !== near) { // those at the back go behind her, whichever side of the rim they're from
        continue;
      }
      const points: Point[] = [0, 0.5, 1].map(t => {
        const [c0, s0] = [Math.cos(turn + round * t), Math.sin(turn + round * t)];
        const r = Math.hypot(at[0], at[1]) + long * t;
        return [r * c0, r * s0, at[2] + lift * t - 0.03 * t * t];
      });
      pieces.push({ points, color: tone(s, normal, 0.15), thick: 0.006, depth: points[1][1] * COS + points[1][2] * SIN });
    }
    pieces.sort((a, b) => a.depth - b.depth);
    for (const { points, color, thick } of pieces) {
      c.strokeStyle = color;
      c.lineWidth = thick * FINE;
      c.beginPath();
      points.forEach(point => { c.lineTo(px(point), py(point)); });
      c.stroke();
    }
    return canvas;
  }

  /** @param x where its middle is on the screen
   * @param y and the ground under that
   * @param scale pixels in a metre */
  draw (c: CanvasRenderingContext2D, which: 'far' | 'near', x: number, y: number, scale: number): void {
    if (which === 'far') { // its shadow, away from the light
      c.fillStyle = 'rgb(20 50 45 / 0.3)';
      c.beginPath();
      c.ellipse(x + 0.06 * scale, y, 0.47 * scale, 0.43 * SIN * scale, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.drawImage(this[which], x - WIDE / 2 * scale, y - TOP * scale, WIDE * scale, (TOP - FOOT) * scale);
  }
}
