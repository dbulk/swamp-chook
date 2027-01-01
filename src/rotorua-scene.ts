import { seeded } from './random.ts';
import { around, Backdrop, bramble, bush, clouds, fern, hill, mist, ponga, post, strata, tree, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, ventAt, type Box, type Course, type Vent } from './world.ts';

const WOODS = { from: 197, to: 284 };
const HILL = 728; // where the pines begin, and the view opens out
const MUD = -1.2; // how far down it is

const GRASS = ['#c3dc6c', '#7fae52', '#a98a5e', '#8c6f52', '#735a48'];
const HOT = ['#fff6dc', '#f0c566', '#dd8a47', '#b8643f', '#8e4d3a']; // sinter, sulfur and rust
const GROUND: Zones = [[-99, GRASS], [138, HOT], [190, ['#b9cc68', '#6d8a4c', '#8a6247', '#714f3e', '#5b4137']], [288, HOT], [390, GRASS], [442, HOT], [HILL, GRASS]];

/** A plume of steam, leaning with the wind */
function steam (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, alpha: number, random: () => number): void {
  const puffs = Array.from({ length: 16 }, (_, i) => [i / 16, random(), random()]);
  around(c, () => {
    c.fillStyle = `rgb(255 255 255 / ${alpha})`;
    for (const [up, side, size] of puffs) {
      c.beginPath();
      c.arc(x + tall * (0.5 * up ** 1.6 + (side - 0.5) * 0.16 * (0.3 + up)), foot - up * tall, tall * (0.05 + up * 0.13) * (0.7 + size * 0.6), 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** A dark pine, in tiers */
function pine (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, light: string, dark: string): void {
  for (const [color, from, to] of [[dark, -1, 1], [light, -1, -0.1]] as const) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const [low, wide] = [foot - tall * (0.06 + i * 0.17), tall * (0.2 - i * 0.032)];
      c.moveTo(x, low - tall * 0.3);
      c.lineTo(x + to * wide, low);
      c.lineTo(x + from * wide, low);
    }
    c.fill();
  }
}

/** A hot pool seen from a way off, with the colors that live round its edge */
function spring (c: CanvasRenderingContext2D, x: number, y: number, wide: number, water: string, shine: string): void {
  around(c, () => {
    for (const [color, grow, drop] of [['#fdf0d0', 1.28, 0.06], ['#e79a4e', 1.14, 0.02], ['#f5cf6b', 1.05, 0], [water, 0.96, -0.02], [shine, 0.6, -0.04]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y + drop * wide, wide * grow, wide * 0.17 * grow, 0, 0, Math.PI * 2);
      c.fill();
    }
  });
}

const SKY: Layer = { far: 0.015, top: 0, high: 0.6, paint: (c, wide, high) => { clouds(c, wide, high * 0.8, seeded(211)); } };
const VALLEY: readonly Layer[] = [
  SKY,
  { far: 0.05, top: 0.36, high: 0.32, below: '#9fc39a', paint: (c, wide, high) => { // the lake, and the hills across it
    const random = seeded(223);
    for (let i = 0; i < 7; i++) {
      hill(c, wide * (i + random() * 0.7) / 7, high * 0.62, wide * (0.11 + random() * 0.1), high * (0.2 + random() * 0.26), '#b7cfc6', '#9fbfc0', random() - 0.5);
    }
    c.fillStyle = '#c9e7e6';
    c.fillRect(0, high * 0.6, wide, high * 0.2);
    c.fillStyle = '#ffffffb0';
    for (let i = 0; i < 26; i++) {
      c.fillRect(random() * wide * 0.95, high * (0.62 + random() * 0.15), wide * (0.01 + random() * 0.035), high * 0.006);
    }
    c.fillStyle = '#9fc39a';
    c.fillRect(0, high * 0.79, wide, high);
    bush(c, 0, high * 0.84, wide, high * 0.13, '#9fc39a', random);
    mist(c, wide, high * 0.3, high, [250, 244, 222], 0.5);
  } },
  { far: 0.13, top: 0.42, high: 0.42, below: '#86b07c', paint: (c, wide, high) => { // bush and pines, with steam among them
    const random = seeded(227);
    for (let i = 0; i < 5; i++) {
      steam(c, wide * (i + random() * 0.7) / 5, high * 0.62, high * (0.34 + random() * 0.12), 0.5, random);
    }
    for (let i = 0; i < 34; i++) {
      const x = wide * (i + random()) / 34;
      if (Math.sin(x / wide * Math.PI * 6) > -0.35) {
        const tall = high * (0.2 + random() * 0.18);
        around(c, () => { pine(c, x, high * 0.66, tall, '#8db88c', '#719f83'); });
      }
    }
    bush(c, 0, high * 0.68, wide, high * 0.17, '#7faa7c', random);
    c.fillStyle = '#86b07c';
    c.fillRect(0, high * 0.64, wide, high);
    mist(c, wide, high * 0.2, high, [252, 246, 226], 0.55);
  } },
  { far: 0.3, top: 0.52, high: 0.7, below: '#e9cf9a', paint: (c, wide, high) => { // bare, bright ground with pools in it
    const random = seeded(229);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.6) / 6, high * 0.3, wide * (0.1 + random() * 0.07), high * (0.07 + random() * 0.1), '#f3dfb0', '#e6bd80', random() - 0.5);
    }
    c.fillStyle = '#f0dcae';
    c.fillRect(0, high * 0.27, wide, high);
    for (let i = 0; i < 20; i++) { // runs of rust and sulfur
      const [x, y, w] = [wide * random(), high * (0.3 + random() * 0.3), wide * (0.03 + random() * 0.07)];
      around(c, () => {
        c.fillStyle = ['#eab565', '#e59a5c', '#f7e6a8', '#fff3d6'][i % 4];
        c.beginPath();
        c.ellipse(x, y, w, high * 0.008, 0, 0, Math.PI * 2);
        c.fill();
      });
    }
    for (const [at, y, w, water, shine] of [[0.1, 0.335, 0.06, '#4fb9b0', '#8fdccf'], [0.44, 0.345, 0.078, '#56a98a', '#9fd6a9'], [0.77, 0.33, 0.055, '#45b3c0', '#90dfe2']] as const) {
      spring(c, wide * at, high * y, wide * w, water, shine);
      steam(c, wide * at, high * y, high * 0.3, 0.3, random);
    }
    for (const at of [0.27, 0.31, 0.6, 0.64, 0.93]) {
      bush(c, wide * at, high * 0.33, wide * 0.05, high * 0.07, '#9db56d', random);
    }
    mist(c, wide, high * 0.15, high * 0.7, [253, 246, 226], 0.35);
  } }
];

/** Tall red trunks going back into green light */
const TRUNKS: readonly Layer[] = ([[0.07, 31, 0.018, '#cfdcae', '#c0cfa4'], [0.16, 19, 0.03, '#c9a987', '#b39678'], [0.32, 10, 0.05, '#bd7f5c', '#a0684d']] as const).map(([far, count, thick, light, dark], n): Layer => ({
  far, top: -0.15, high: 1.3, below: ['#b7cd92', '#9bbb78', '#7da35e'][n], paint: (c, wide, high) => {
    const random = seeded(233 + n);
    if (n === 0) {
      const glow = c.createLinearGradient(0, 0, 0, high);
      glow.addColorStop(0, '#a8c787');
      glow.addColorStop(0.6, '#eef3cd');
      glow.addColorStop(1, '#b7cd92');
      c.fillStyle = glow;
      c.fillRect(0, 0, wide, high);
    }
    for (let i = 0; i < count; i++) {
      const [x, w] = [wide * (i + random() * 0.7) / count, high * thick * (0.7 + random() * 0.6)];
      around(c, () => {
        for (const [color, from, to] of [[dark, -1, 1], [light, -1, 0.15]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(x + from * w * 0.62, 0);
          c.lineTo(x + to * w * 0.62, 0);
          c.lineTo(x + to * w * 0.85, high * 0.72);
          c.quadraticCurveTo(x + to * w * 0.95, high * 0.82, x + to * w * 1.35, high * 0.86);
          c.lineTo(x + from * w * 1.35, high * 0.86);
          c.quadraticCurveTo(x + from * w * 0.95, high * 0.82, x + from * w * 0.85, high * 0.72);
          c.fill();
        }
      });
    }
    bush(c, 0, high * 0.86, wide, high * (0.05 + n * 0.02), ['#b7cd92', '#9bbb78', '#7da35e'][n], random);
    for (let i = 0; i < n * 9; i++) {
      fern(c, wide * (i + random()) / (n * 9), high * 0.83, high * 0.07 * n, '#86ac62', '#a9c978', true);
    }
    c.fillStyle = ['#b7cd92', '#9bbb78', '#7da35e'][n];
    c.fillRect(0, high * 0.84, wide, high);
    mist(c, wide, high * 0.3, high * 0.9, [240, 245, 210], 0.45 - n * 0.1);
  }
}));

/** From the top of the hill: a great lake, and mountains with snow on them */
const LOOKOUT: readonly Layer[] = [
  SKY,
  { far: 0.02, top: 0.3, high: 0.42, below: '#a9cfdb', paint: (c, wide, high) => {
    const random = seeded(241);
    // Made up, on purpose: the real ones across Lake Taupō are sacred, and aren't scenery
    const ranges: readonly { at: number, size: number, ridge: readonly (readonly [number, number])[], snow: number }[] = [
      { at: 0.16, size: 0.28, ridge: [[-1.2, 0], [-0.8, 0.5], [-0.6, 0.44], [-0.3, 0.86], [-0.1, 0.7], [0.15, 1], [0.4, 0.62], [0.6, 0.7], [1.2, 0]], snow: 0.62 },
      { at: 0.4, size: 0.36, ridge: [[-1.25, 0], [-0.9, 0.4], [-0.7, 0.62], [-0.52, 0.55], [-0.2, 0.92], [0, 0.74], [0.2, 0.84], [0.45, 0.6], [0.7, 0.68], [1.25, 0]], snow: 0.6 },
      { at: 0.66, size: 0.32, ridge: [[-1.2, 0], [-0.75, 0.66], [-0.55, 0.58], [-0.25, 0.8], [0.05, 0.68], [0.35, 1], [0.55, 0.78], [0.8, 0.5], [1.25, 0]], snow: 0.62 },
      { at: 0.86, size: 0.24, ridge: [[-1.2, 0], [-0.6, 0.7], [-0.3, 0.6], [0, 0.95], [0.3, 0.7], [0.6, 0.76], [1.2, 0]], snow: 0.66 }
    ];
    for (const { at, size, ridge, snow } of ranges) {
      const [x, foot, tall] = [wide * at, high * 0.69, high * size];
      const px = (share: number): number => x + share * tall * 1.25;
      const outline = (): void => {
        c.beginPath();
        ridge.forEach(([dx, up]) => { c.lineTo(px(dx), foot - up * tall); });
        c.closePath();
      };
      c.save();
      outline();
      c.clip();
      c.fillStyle = '#a9bfd6';
      c.fillRect(px(-1.3), foot - tall, tall * 3.3, tall);
      c.fillStyle = '#ffffff'; // snow, further down in the gullies
      c.beginPath();
      c.moveTo(px(-1.3), foot - tall * 1.1);
      for (let k = 0; k <= 26; k++) {
        c.lineTo(px(-1.3 + k * 0.1), foot - tall * (snow + (k % 2 ? 0.13 : -0.04) + 0.05 * Math.sin(k * 1.9)));
      }
      c.lineTo(px(1.3), foot - tall * 1.1);
      c.fill();
      c.fillStyle = '#7f9cc440'; // the side away from the sun of each peak
      c.beginPath();
      ridge.forEach(([dx, up], k) => {
        const next = ridge[k + 1];
        if (next && next[1] < up) {
          c.moveTo(px(dx), foot - up * tall);
          c.lineTo(px(next[0]), foot - next[1] * tall);
          c.lineTo(px(next[0] + 0.1), foot);
          c.lineTo(px(dx + 0.04), foot - up * tall * 0.3);
        }
      });
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 8; i++) {
      hill(c, wide * (i + random() * 0.6) / 8, high * 0.7, wide * (0.1 + random() * 0.06), high * (0.06 + random() * 0.08), '#a8c6c4', '#95b6bc', random() - 0.5);
    }
    c.fillStyle = '#8fc6d6';
    c.fillRect(0, high * 0.685, wide, high);
    c.fillStyle = '#ffffff90';
    for (let i = 0; i < 50; i++) {
      c.fillRect(random() * wide * 0.95, high * (0.7 + random() * 0.28), wide * (0.01 + random() * 0.04), high * 0.005);
    }
    mist(c, wide, high * 0.4, high, [240, 247, 244], 0.35);
  } },
  { far: 0.16, top: 0.6, high: 0.5, below: '#7fa968', paint: (c, wide, high) => {
    const random = seeded(251);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.6) / 6, high * 0.5, wide * (0.12 + random() * 0.08), high * (0.14 + random() * 0.14), '#a5c97c', '#86b06c', random() - 0.5);
    }
    for (let i = 0; i < 26; i++) {
      const [x, tall] = [wide * (i + random()) / 26, high * (0.16 + random() * 0.14)];
      around(c, () => { pine(c, x, high * 0.56, tall, '#7fac74', '#5f8f68'); });
    }
    c.fillStyle = '#8db56c';
    c.fillRect(0, high * 0.5, wide, high);
    mist(c, wide, 0, high, [240, 247, 230], 0.3);
  } }
];

const into = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));
const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
const gaps = (course: Course): { from: number, to: number, y: number }[] => course.ground.slice(1).map((piece, i) => {
  const [from, y] = course.ground[i][course.ground[i].length - 1];
  return { from, to: piece[0][0], y };
}).filter(({ from }) => !course.pools?.some(({ x }) => x === from));

/** A bright, steaming morning: a lawn, geysers, redwoods, mud, a warm stream, and a hill with a view */
export class RotoruaScene implements Scene {
  private readonly valley = new Backdrop(VALLEY);
  private readonly woods = new Backdrop(TRUNKS);
  private readonly lookout = new Backdrop(LOOKOUT);

  water (): string {
    return '#4fb9b070';
  }

  back (place: Place): void {
    const { c, sx, wide, high, camera } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, '#6fbfe0');
    sky.addColorStop(0.55, '#c4e4e4');
    sky.addColorStop(1, '#fbeecb');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const up = into(camera.x, HILL - 2, HILL + 12);
    const [from, to] = [Math.max(0, sx(WOODS.from)), Math.min(wide, sx(WOODS.to))];
    if (from > 0 || to < wide) {
      this.valley.draw(place, up < 1 ? 1 : 0);
      if (up > 0) {
        c.globalAlpha = up;
        c.fillStyle = sky;
        c.fillRect(0, 0, wide, high);
        this.lookout.draw(place, up);
      }
    }
    if (from < to) { // its edges are behind a redwood each
      c.save();
      c.beginPath();
      c.rect(from, 0, to - from, high);
      c.clip();
      this.woods.draw(place);
      c.restore();
    }
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    this.trees(place, course);
    for (const { from, to, y } of gaps(course)) {
      this.mud(place, from, to, y, false);
    }
    this.stream(place, course);
    for (const piece of course.ground) {
      strata(place, piece, GROUND);
    }
    this.small(place, course);
    for (const box of boxes) {
      if (box.x < place.right + 2 && box.x + box.w > place.left - 2) {
        this.box(place, course, box);
      }
    }
    for (const vent of course.vents ?? []) {
      if (vent.x < place.right + 12 && vent.x + vent.w > place.left - 4) {
        if (vent.press) {
          this.geyser(place, vent);
        } else {
          this.bubble(place, vent);
        }
      }
    }
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    this.den(place, course);
  }

  /** Mud closes over whatever falls in, and spray blows across in front of her */
  front (place: Place, course: Course): void {
    for (const { from, to, y } of gaps(course)) {
      this.mud(place, from, to, y, true);
    }
    const { c, sx, sy, scale, left, right, time } = place;
    for (const vent of course.vents ?? []) {
      const now = vent.press ? ventAt(vent, time) : 0;
      if (now > 0 && vent.x < right + 4 && vent.x > left - 8) {
        c.fillStyle = '#ffffff38';
        for (let i = 0; i < 12; i++) {
          const up = (time * 1.9 + luck(i + vent.x)) % 1;
          c.beginPath();
          c.arc(sx(vent.x + vent.w / 2 + (luck(i * 3) - 0.5) * vent.w * 1.1 + up * 1.2), sy(vent.y + up * now), (0.4 + up * 0.7) * scale, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
  }

  private mud ({ c, sx, sy, scale, left, right, high, time }: Place, from: number, to: number, y: number, front: boolean): void {
    if (to < left || from > right) {
      return;
    }
    const top = y + MUD - (front ? 0.45 : 0);
    c.fillStyle = front ? '#a3928a' : '#8f7f79';
    c.fillRect(sx(from) - 1, sy(top), (to - from) * scale + 2, high * 2);
    if (!front) {
      c.fillStyle = '#b98a68'; // the bank behind it
      c.fillRect(sx(from) - 1, sy(y - 0.1), (to - from) * scale + 2, (-MUD - 0.1) * scale);
      c.fillStyle = '#d9ad7c';
      c.fillRect(sx(from) - 1, sy(y - 0.1), (to - from) * scale + 2, 0.3 * scale);
      c.fillStyle = '#c4b5aa';
      c.fillRect(sx(from) - 1, sy(top), (to - from) * scale + 2, 0.14 * scale);
      return;
    }
    for (let i = 0; i < (to - from) / 2.2; i++) { // rings spreading where it has just plopped
      const age = (time * 0.55 + luck(i + from)) % 1;
      const x = from + 1.2 + (to - from - 2.4) * luck(i * 5 + from);
      c.strokeStyle = `rgb(214 200 188 / ${0.9 * (1 - age)})`;
      c.lineWidth = 0.09 * scale;
      c.beginPath();
      c.ellipse(sx(x), sy(top - 0.35 - luck(i) * 0.7), (0.2 + age * 1) * scale, (0.06 + age * 0.2) * scale, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }

  private stream ({ c, sx, sy, scale, left, right, high, time }: Place, course: Course): void {
    for (const { x, y, w } of course.pools ?? []) {
      if (x > right + 2 || x + w < left - 6) {
        continue;
      }
      const deep = c.createLinearGradient(0, sy(y), 0, sy(y - 4));
      deep.addColorStop(0, '#86dccb');
      deep.addColorStop(1, '#2d7f86');
      c.fillStyle = deep;
      c.fillRect(sx(x) - 1, sy(y), w * scale + 2, high * 2);
      for (let i = 0; i < w / 2; i++) { // it's warm, so it smokes
        const age = (time * 0.35 + luck(i + x)) % 1;
        c.fillStyle = `rgb(255 255 255 / ${0.45 * Math.sin(age * Math.PI)})`;
        c.beginPath();
        c.arc(sx(x + w * luck(i * 7 + x) + age * 1.5), sy(y + age * 2.4), (0.35 + age * 0.8) * scale, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  private geyser ({ c, sx, sy, scale, time }: Place, vent: Vent): void {
    const { x, y, w, beat } = vent;
    const middle = x + w / 2;
    const ground = y;
    const now = ventAt(vent, time);
    const until = ((beat.phase - time) % beat.period + beat.period) % beat.period;
    const since = beat.period - until;
    const swell = now > 0 ? 0 : 1 - Math.min(1, until / 0.8); // it swells before it goes
    const drift = now > 0 ? 1 : Math.max(0, 1 - (since - beat.on) / 1.4); // steam that's left behind
    for (let i = 0; i < 20; i++) {
      const age = (time * 0.5 + luck(i + x)) % 1;
      const tall = now > 0 ? now * 1.05 : 4 + drift * 6;
      c.fillStyle = `rgb(255 255 255 / ${(0.16 + 0.42 * drift) * Math.sin(age * Math.PI)})`;
      c.beginPath();
      c.arc(sx(middle + age * (2 + 3.5 * drift) + (luck(i * 3) - 0.5) * 1.4), sy(ground + age * tall), (0.4 + age * (1 + drift * 1.3)) * scale, 0, Math.PI * 2);
      c.fill();
    }
    for (const [color, wide, tall] of [['#c98049', 2.9, 0.62], ['#f2cb72', 2.5, 0.6], ['#fffaf0', 1.9, 0.56]] as const) { // what the water has built up round it
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(middle), sy(ground - 0.06), wide * scale, tall * scale, 0, Math.PI, 0);
      c.fill();
    }
    c.fillStyle = '#4d8f98';
    c.beginPath();
    c.ellipse(sx(middle), sy(ground + 0.42), 0.95 * scale, 0.16 * scale, 0, 0, Math.PI * 2);
    c.fill();
    if (now > 0) {
      const shake = (up: number, side: number): number => 0.14 * Math.sin(time * 31 + up * 2.1 + side * 2);
      for (const [color, from, to, high] of [['#a9dbe8', -1, 1, 1], ['#dff4f8', -0.9, 0.55, 0.99], ['#ffffff', -0.66, 0.2, 0.97]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(middle + from * 0.7), sy(ground + 0.3));
        for (let up = 0; up <= 1.001; up += 0.125) {
          c.lineTo(sx(middle + from * (0.7 + up * 0.75) + shake(up * 8, from)), sy(ground + 0.3 + up * now * high));
        }
        for (let up = 1; up >= -0.001; up -= 0.125) {
          c.lineTo(sx(middle + to * (0.7 + up * 0.75) + shake(up * 8, to)), sy(ground + 0.3 + up * now * high));
        }
        c.fill();
      }
      for (const [color, dx, dy, grow] of [['#a9dbe8', 0.14, -0.14, 1], ['#ffffff', 0, 0, 0.92]] as const) { // and its boiling top
        c.fillStyle = color;
        c.beginPath();
        for (let i = 0; i < 7; i++) {
          const [bx, by, r] = [(i - 3) * 0.48 + dx, Math.cos((i - 3) * 0.5) * 0.9 + 0.2 * Math.sin(time * 17 + i * 2) + dy, (0.62 + 0.14 * Math.sin(time * 23 + i)) * grow];
          c.moveTo(sx(middle + bx + r), sy(ground + now + by - 0.5));
          c.arc(sx(middle + bx), sy(ground + now + by - 0.5), r * scale, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 14; i++) { // drops thrown out of it
        const age = (time * 1.4 + luck(i * 9 + x)) % 1;
        const way = (luck(i * 4 + x) - 0.5) * 7;
        c.beginPath();
        c.arc(sx(middle + way * age), sy(ground + now + 1 + 4 * age - 9 * age * age), 0.1 * scale, 0, Math.PI * 2);
        c.fill();
      }
    } else if (swell > 0) {
      const high = swell * 1.5 + 0.12 * Math.sin(time * 40);
      for (const [color, dx, grow] of [['#a9dbe8', 0, 1], ['#ffffff', -0.14, 0.78]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(sx(middle + dx), sy(ground + 0.4), 1.05 * grow * scale, Math.max(0.05, high * grow) * scale, 0, Math.PI, 0);
        c.fill();
      }
    }
  }

  /** A blister of mud that swells and bursts, and throws whoever is on it */
  private bubble ({ c, sx, sy, scale, time }: Place, vent: Vent): void {
    const { x, w, beat } = vent;
    const middle = x + w / 2;
    const top = MUD;
    const until = ((beat.phase - time) % beat.period + beat.period) % beat.period;
    const since = beat.period - until;
    const size = since < beat.on ? 1 : 0.35 + 0.5 * Math.max(0, 1 - until / 0.7);
    for (const [color, dx, dy, grow] of [['#7d6d68', 0, 0, 1], ['#a3928a', -0.08, 0.05, 0.9], ['#d2c4b8', -0.5, 0.75, 0.24]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(middle + dx * size), sy(top + dy * size * 1.6), w * 0.56 * size * grow * scale, 2.1 * size * grow * scale, 0, dy > 0.5 ? 0 : Math.PI, dy > 0.5 ? Math.PI * 2 : 0);
      c.fill();
    }
    if (since < beat.on) {
      c.fillStyle = '#a3928a';
      for (let i = 0; i < 11; i++) {
        const way = (luck(i * 4 + x) - 0.5) * 7;
        const rise = 9 + luck(i * 7) * 6;
        c.beginPath();
        c.arc(sx(middle + way * since), sy(top + 1.8 + rise * since - 17 * since * since), (0.16 + 0.14 * luck(i)) * scale, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  private box (place: Place, course: Course, { x, y, w, h, sinks }: Box): void {
    const { c, sx, sy, scale, high } = place;
    if (h > 100) { // the ends
      const way = x < 0 ? -1 : 1;
      const edge = x < 0 ? x + w : x;
      c.fillStyle = '#3f7355';
      c.fillRect(way < 0 ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = -4; up < 50; up += 2) {
        fern(c, sx(edge), sy(up), (2.2 + luck(up)) * scale, '#3f7355', '#6a9c5d');
      }
      return;
    }
    if (sinks !== undefined) { // a crust that won't bear her for long
      const rough = Array.from({ length: 7 }, (_, i) => [x + w * i / 6, 0.14 * luck(i + Math.round(x * 2))]);
      for (const [color, down] of [['#7c6a63', 0.85], ['#c98a55', 0.46], ['#f3dca6', 0.22]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(x), sy(y + h));
        c.lineTo(sx(x + w), sy(y + h));
        for (const [px, by] of [...rough].reverse()) {
          c.lineTo(sx(px), sy(y + h - down * h - by));
        }
        c.fill();
      }
      c.strokeStyle = '#8f6a50';
      c.lineWidth = 0.07 * scale;
      c.beginPath();
      for (const share of [0.3, 0.68]) {
        c.moveTo(sx(x + w * share), sy(y + h));
        c.lineTo(sx(x + w * share + 0.14), sy(y + h - 0.2));
        c.lineTo(sx(x + w * share - 0.04), sy(y + h - 0.42));
      }
      c.stroke();
      return;
    }
    if (h === 1.3) {
      post(place, x, y, w, h);
      return;
    }
    const top = y + h; // a boardwalk
    if (x < WOODS.from || x > WOODS.to) {
      for (const share of w > 15 ? [0.12, 0.5, 0.88] : [0.15, 0.85]) {
        const foot = groundAt(course, x + w * share)?.y ?? -3;
        c.fillStyle = '#8a674c';
        c.fillRect(sx(x + w * share - 0.2), sy(y + 0.1), 0.4 * scale, (y - foot + 0.2) * scale);
        c.fillStyle = '#b58e66';
        c.fillRect(sx(x + w * share - 0.2), sy(y + 0.1), 0.15 * scale, (y - foot + 0.2) * scale);
      }
    }
    c.fillStyle = '#7d5a43';
    c.fillRect(sx(x), sy(top), w * scale, h * scale);
    c.fillStyle = '#c99b6b';
    c.fillRect(sx(x), sy(top), w * scale, 0.34 * scale);
    c.fillStyle = '#f5dfae';
    c.fillRect(sx(x), sy(top), w * scale, 0.13 * scale);
    c.fillStyle = '#7d5a43';
    for (let at = 0.9; at < w; at += 0.9) {
      c.fillRect(sx(x + at), sy(top), 0.07 * scale, 0.34 * scale);
    }
  }

  /** Small things along the ground, the same ones every time */
  private small ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 1.1); i < right / 1.1; i++) {
      const x = i * 1.1 + luck(i) * 0.7;
      const ground = groundAt(course, x);
      if (!ground || luck(i + 0.5) > 0.6 || course.vents?.some(vent => x > vent.x - 1.2 && x < vent.x + vent.w + 1.2)) {
        continue;
      }
      const hot = GROUND.filter(([from]) => from <= x).at(-1)?.[1] === HOT;
      if (x > WOODS.from && x < WOODS.to || !hot && luck(i + 0.2) > 0.75) {
        fern(c, sx(x), sy(ground.y - 0.1), (0.7 + luck(i + 0.3) * 0.7) * scale, '#55874b', '#8fb95c', true);
      } else if (hot) { // crusts of yellow and rust, lying flat
        c.fillStyle = ['#e9a552', '#f7df8c', '#d9763f'][i % 3 < 0 ? i % 3 + 3 : i % 3];
        c.save();
        c.translate(sx(x), sy(ground.y - 0.02));
        c.rotate(-ground.slope);
        c.beginPath();
        c.ellipse(0, 0, (0.4 + luck(i + 0.3) * 0.7) * scale, 0.11 * scale, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else {
        c.fillStyle = luck(i + 0.3) > 0.5 ? '#c3dc6c' : '#8dbb58';
        c.beginPath();
        for (const lean of [-0.3, 0, 0.28]) {
          c.moveTo(sx(x - 0.07), sy(ground.y - 0.1));
          c.quadraticCurveTo(sx(x + lean * 0.3), sy(ground.y + 0.25), sx(x + lean), sy(ground.y + 0.42 - Math.abs(lean) * 0.4));
          c.lineTo(sx(x + 0.09), sy(ground.y - 0.1));
        }
        c.fill();
      }
    }
  }

  private redwood ({ c, sx, sy, scale }: Place, x: number, foot: number, wide: number): void {
    for (const [color, from, to] of [['#8a4f3c', -1, 1], ['#a9644a', -1, 0.35], ['#c9835f', -1, -0.45]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + from * wide * 0.4), -10);
      c.lineTo(sx(x + to * wide * 0.4), -10);
      c.lineTo(sx(x + to * wide * 0.5), sy(foot + 2.4));
      c.quadraticCurveTo(sx(x + to * wide * 0.55), sy(foot + 0.7), sx(x + to * wide * 0.85), sy(foot));
      c.lineTo(sx(x + from * wide * 0.85), sy(foot));
      c.quadraticCurveTo(sx(x + from * wide * 0.55), sy(foot + 0.7), sx(x + from * wide * 0.5), sy(foot + 2.4));
      c.fill();
    }
    c.strokeStyle = '#8a4f3c';
    c.lineWidth = 0.07 * scale;
    c.beginPath();
    for (const [at, from] of [[-0.25, 3], [0.02, 6], [0.2, 1.5]]) { // grooves in its bark
      for (let up = foot + from; up < foot + 45; up += 7) {
        c.moveTo(sx(x + at * wide), sy(up));
        c.lineTo(sx(x + (at + 0.02) * wide), sy(up + 4.5));
      }
    }
    c.stroke();
  }

  private trees (place: Place, course: Course): void {
    const { c, sx, sy, scale, left, right } = place;
    const near = (x: number): boolean => x > left - 8 && x < right + 8;
    const foot = (x: number): number => (groundAt(course, x)?.y ?? 0) - 0.3;
    for (const [x, tall] of [[24, 8], [43, 6.5], [96, 7.5], [112, 9], [411, 6.5]]) {
      if (near(x)) {
        tree(c, sx(x), sy(foot(x)), tall * scale, ['#a9cf6b', '#7fb25c', '#5f9455', '#7d6656']);
      }
    }
    for (const x of [WOODS.from, WOODS.to]) {
      if (near(x)) {
        this.redwood(place, x, foot(x), 4.6);
      }
    }
    for (const { x, w, h } of course.boxes) { // these hold the walkway up
      if (h === 0.6 && x > WOODS.from && x < WOODS.to) {
        for (const share of [0.2, 0.82]) {
          if (near(x + w * share)) {
            this.redwood(place, x + w * share, foot(x + w * share), 2.6);
          }
        }
      }
    }
    for (const x of [206, 241, 276]) {
      if (near(x)) {
        ponga(c, sx(x), sy(foot(x)), 4.5 * scale, '#4f8452', '#7fae5a', '#6b5445');
      }
    }
    for (const [x, tall] of [[HILL + 4, 9], [738, 12], [750, 10], [767, 13], [779, 9.5], [791, 12], [806, 8], [822, 11], [858, 13], [864, 10]]) {
      if (near(x)) {
        c.fillStyle = '#7d5a43';
        c.fillRect(sx(x - 0.25), sy(foot(x) + 2), 0.5 * scale, 2.2 * scale);
        pine(c, sx(x), sy(foot(x) + 0.6), tall * scale, '#6da062', '#4b7f58');
      }
    }
  }

  /** A hollow log at the lookout */
  private den ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = course.chase?.den ?? 0;
    if (x < left - 9 || x > right + 4) {
      return;
    }
    const y = (groundAt(course, x)?.y ?? 0) + 1.25;
    for (const [color, up, tall] of [['#7a563f', 0, 2.7], ['#a67a57', 0.34, 1.8], ['#c99c70', 0.8, 0.6]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(sx(x), sy(y + up + tall / 2), 8 * scale, tall * scale, tall * 0.3 * scale);
      c.fill();
    }
    for (const [color, grow] of [['#c99c70', 1], ['#7a563f', 0.84], ['#2b2320', 0.72]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(x + 0.3), sy(y), 0.75 * grow * scale, 1.36 * grow * scale, 0, 0, Math.PI * 2);
      c.fill();
    }
    fern(c, sx(x + 3), sy(y + 1.2), 1.3 * scale, '#55874b', '#8fb95c', true);
    fern(c, sx(x + 7.6), sy(y - 1.3), 1.8 * scale, '#55874b', '#8fb95c', true);
  }
}
