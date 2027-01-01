import type { Bird, Happening } from './bird.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bramble, buoys, bush, cabbageTree, clouds, fern, hill, mist, papango, ponga, strata, tree, type Bounced, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, poolAt, type Box, type Course, type Pool } from './world.ts';

const BED = 3.4; // blocks of water, and then rock
const FAST = 8; // where the river starts to break up
const ROCK = ['#d9cdb4', '#b5a68f', '#918271', '#74675d', '#5c524d'];
const BANK = ['#a8c95a', '#6f9c4c', '#9a7f5f', '#7d6650', '#655244'];
const GROUND: Zones = [[-99, BANK]];
const GREENS = ['#9cc763', '#6f9f55', '#4f7d50', '#6d5848'] as const;

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;

const LAYERS: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.6, paint: (c, wide, high) => { // heaped up and pink, as they get toward evening
    clouds(c, wide, high * 0.95, seeded(401));
    c.globalCompositeOperation = 'source-atop';
    const glow = c.createLinearGradient(0, 0, 0, high);
    glow.addColorStop(0, '#fff3ee');
    glow.addColorStop(1, '#f7bfb4');
    c.fillStyle = glow;
    c.fillRect(0, 0, wide, high);
    c.globalCompositeOperation = 'source-over';
  } },
  { far: 0.05, top: 0.3, high: 0.4, below: '#a3c3a4', paint: (c, wide, high) => {
    const random = seeded(409);
    for (let i = 0; i < 7; i++) {
      hill(c, wide * (i + random() * 0.7) / 7, high * 0.8, wide * (0.12 + random() * 0.08), high * (0.3 + random() * 0.32), '#b4cdb8', '#9dbcae', random() - 0.5);
    }
    bush(c, 0, high * 0.82, wide, high * 0.16, '#a3c3a4', random);
    c.fillStyle = '#a3c3a4';
    c.fillRect(0, high * 0.78, wide, high);
    mist(c, wide, high * 0.3, high, [253, 232, 214], 0.5);
  } },
  { far: 0.14, top: 0.4, high: 0.5, below: '#7fae8c', paint: (c, wide, high) => { // bush, steep, in heaps
    const random = seeded(419);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.6) / 6, high * 0.72, wide * (0.12 + random() * 0.07), high * (0.26 + random() * 0.24), '#92bd88', '#79a67f', random() - 0.5);
    }
    for (let row = 0; row < 4; row++) {
      bush(c, 0, high * (0.56 + row * 0.11), wide, high * 0.13, ['#8fba86', '#85b181', '#7ba87c', '#7fae8c'][row], random);
    }
    c.fillStyle = '#7fae8c';
    c.fillRect(0, high * 0.86, wide, high);
    mist(c, wide, 0, high, [253, 232, 214], 0.36);
  } },
  { far: 0.32, top: 0.56, high: 0.5, below: '#8fd3cf', paint: (c, wide, high) => { // the other bank: pale rock under the bush, and the river at its foot
    const random = seeded(421);
    bush(c, 0, high * 0.34, wide, high * 0.3, '#79a86c', random);
    c.fillStyle = '#79a86c';
    c.fillRect(0, high * 0.26, wide, high * 0.2);
    c.fillStyle = '#d8ccb2';
    c.fillRect(0, high * 0.4, wide, high * 0.22);
    for (let i = 0; i < 44; i++) { // joints in the rock
      const [x, w, drop] = [wide * (i + random()) / 44, wide * 0.011 * (0.5 + random()), high * (0.4 + random() * 0.05)];
      around(c, () => {
        c.fillStyle = i % 3 ? '#c4b69c' : '#e8dec7';
        c.fillRect(x, drop, w, high * 0.62 - drop);
      });
    }
    bush(c, 0, high * 0.46, wide, high * 0.13, '#8fbb74', random);
    for (let i = 0; i < 12; i++) { // ferns hanging over it
      const [x, y, long] = [wide * (i + random()) / 12, high * 0.43, high * (0.06 + random() * 0.05)];
      around(c, () => { fern(c, x, y, long, '#6d9c62', '#a4cb7e'); });
    }
    c.fillStyle = '#8fd3cf';
    c.fillRect(0, high * 0.6, wide, high);
    for (let i = 0; i < 60; i++) {
      const [x, y, w] = [wide * random(), high * (0.61 + random() * 0.36), wide * (0.015 + random() * 0.05)];
      around(c, () => {
        c.fillStyle = i % 3 ? '#ffffffa0' : '#62bcbd';
        c.fillRect(x, y, w, high * 0.007);
      });
    }
    mist(c, wide, 0, high * 0.7, [253, 236, 220], 0.3);
  } }
];

/** Clear and blue-green, and white where it's in a hurry: out of the lake, through a cleft, over the falls and down the rapids */
export class WaikatoScene implements Scene {
  readonly deep = BED;
  readonly falls = true;
  private readonly view = new Backdrop(LAYERS);
  private flows: ReadonlyMap<number, number> = new Map(); // how fast each pool is, by where it begins
  private bounced: Bounced = { x: 0, at: -9 };

  happen (event: Happening, { x, clock }: Bird): void {
    if (event === 'bounce') {
      this.bounced = { x, at: clock };
    }
  }

  water (x: number): string {
    const flow = this.flows.get(x) ?? 0;
    return flow <= 0 ? '#9fe3da70' : flow < FAST ? '#1f92a090' : '#0f7c9098';
  }

  back (place: Place): void {
    const { c, wide, high } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, '#93b9df');
    sky.addColorStop(0.55, '#e3d3dd');
    sky.addColorStop(1, '#fde0bf');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    this.view.draw(place);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const pools = course.pools ?? [];
    this.flows = new Map(pools.map(({ x, flow = 0 }) => [x, flow]));
    this.walls(place);
    this.trees(place, course);
    this.gates(place, 90, -6, 9);
    this.gates(place, 680, -36, 14);
    for (const pool of pools) {
      this.river(place, pool);
    }
    for (const piece of course.ground) {
      strata(place, piece, GROUND);
    }
    for (const pool of pools) {
      const above = poolAt(course, pool.x - 0.5);
      if (above && above.y > pool.y + 1) {
        this.fall(place, pool.x, above.y, pool.y);
      }
    }
    this.fall(place, 800, -36.1, -41.8);
    this.small(place, course);
    for (const box of boxes) {
      if (box.x < place.right + 2 && box.x + box.w > place.left - 2) {
        this.box(place, course, box);
      }
    }
    for (const { x, y, w, h } of course.lifts ?? []) {
      this.spray(place, x, y, w, h);
    }
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    buoys(place, course, this.bounced);
    papango(place, course, this.bounced);
    this.den(place, course);
  }

  front (place: Place, course: Course): void {
    for (const pool of course.pools ?? []) {
      if (pool.x < place.right && pool.x + pool.w > place.left) {
        this.surface(place, pool);
      }
    }
    for (const [x, y, size] of [[90, -6.1, 1], [325, -30.1, 2.6], [680, -36.1, 1.3], [800, -41.9, 1]]) {
      this.foam(place, x, y, size);
    }
    for (const { x, y, w, h, of } of course.covers ?? []) {
      if (of === 'log') {
        this.log(place, x, y, w, h);
      }
    }
  }

  private river ({ c, sx, sy, scale, left, right, high }: Place, { x, y, w, flow = 0 }: Pool): void {
    if (x > right + 1 || x + w < left - 1) {
      return;
    }
    ROCK.slice(2).forEach((color, i) => { // its bed
      c.fillStyle = color;
      c.fillRect(sx(x) - 0.5, sy(y - BED - [0, 1.2, 3.4][i]), w * scale + 1, high * 3);
    });
    for (let i = Math.ceil(Math.max(x, left - 2) / 1.7); i * 1.7 + 1.6 < Math.min(x + w, right + 2); i++) {
      const top = y - BED - 0.6 - luck(i) * 3;
      c.fillStyle = ['#a39483', '#7d7065', '#6a5f57', '#8d7f71'][Math.floor(luck(i * 3) * 4)];
      c.fillRect(sx(i * 1.7), sy(top), (0.5 + luck(i * 5)) * scale, (5 + luck(i * 7) * 18) * scale);
    }
    const deep = c.createLinearGradient(0, sy(y), 0, sy(y - BED));
    deep.addColorStop(0, flow <= 0 ? '#c5efe4' : flow < FAST ? '#5cc3c1' : '#39a9b4');
    deep.addColorStop(1, flow <= 0 ? '#7fcfc6' : '#1c7f92');
    c.fillStyle = deep;
    c.fillRect(sx(x) - 0.5, sy(y), w * scale + 1, BED * scale + 1);
  }

  /** The current: long streaks where it's quick, slow rings where it turns back on itself, and white water above a certain speed */
  private surface ({ c, sx, sy, scale, left, right, time }: Place, { x, y, w, flow = 0 }: Pool): void {
    const [from, to] = [Math.max(x, left - 4), Math.min(x + w, right + 1)];
    if (flow <= 0) {
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 0.08 * scale;
      c.beginPath();
      for (let i = 0; flow < 0 && i < 3; i++) {
        const turn = time * 1.6 + i * 2.1;
        c.moveTo(sx(x + w / 2) + (0.8 + i * 0.95) * Math.cos(turn) * scale, sy(y - 0.9) + (0.2 + i * 0.22) * Math.sin(turn) * scale);
        c.ellipse(sx(x + w / 2), sy(y - 0.9), (0.8 + i * 0.95) * scale, (0.2 + i * 0.22) * scale, 0, turn, turn + 4.4);
      }
      c.stroke();
      for (let i = 0; flow === 0 && i < 9; i++) { // warm enough to steam
        const age = (time * 0.35 + luck(i + x)) % 1;
        c.fillStyle = `rgb(255 255 255 / ${0.3 * Math.sin(age * Math.PI)})`;
        c.beginPath();
        c.arc(sx(x + w * luck(i * 7) + age * 1.4), sy(y + age * 3), (0.35 + age * 0.9) * scale, 0, Math.PI * 2);
        c.fill();
      }
      return;
    }
    const long = 0.7 + flow * 0.17;
    c.fillStyle = flow < FAST ? '#eafffa80' : '#f4fffcb8';
    for (let i = 0; i < w / (flow < FAST ? 2.2 : 1.2); i++) {
      const at = x + (i * (flow < FAST ? 2.2 : 1.2) + luck(i) * 2 + time * flow) % w;
      if (at > from - long && at < to) {
        const size = long * (0.5 + luck(i * 3 + 1));
        c.fillRect(sx(at), sy(y - 0.3 - luck(i * 5) * 2.4), Math.min(size, x + w - at) * scale, 0.09 * scale);
      }
    }
    if (flow < FAST) {
      return;
    }
    const tall = Math.min(0.26, 0.1 + flow * 0.01); // white along the top, as high as it can go and not hide her feet
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(sx(from), sy(y - 0.16));
    for (let at = from; at <= to; at += 0.3) {
      c.lineTo(sx(at), sy(y - 0.02 + tall * Math.abs(Math.sin((at - time * flow) * 0.9)) * (0.45 + 0.55 * Math.abs(Math.sin((at - time * flow * 0.8) * 0.31)))));
    }
    c.lineTo(sx(to), sy(y - 0.16));
    for (let at = to; at >= from; at -= 0.6) {
      c.lineTo(sx(at), sy(y - 0.16 - 0.26 * Math.abs(Math.sin((at - time * flow) * 0.55 + 1))));
    }
    c.fill();
  }

  private fall ({ c, sx, sy, scale, left, right, time }: Place, x: number, top: number, foot: number): void {
    if (x > right + 2 || x < left - 12) {
      return;
    }
    const tall = top - foot;
    const wide = 1.8 + tall * 0.17;
    const out = (down: number): number => (0.6 + tall * 0.11) * Math.sqrt(down); // it jumps clear of the lip
    for (const [color, from, to] of [['#3fb0b6', 0, 1], ['#8fdcd6', 0.02, 0.97], ['#e6fbf6', 0.14, 0.92], ['#ffffff', 0.3, 0.8]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x), sy(top));
      for (let i = 0; i <= 10; i++) {
        c.lineTo(sx(x + out(i / 10) + to * wide * (0.25 + 0.75 * i / 10)), sy(top - tall * i / 10));
      }
      for (let i = 10; i >= 1; i--) {
        c.lineTo(sx(x + out(i / 10) * 0.55 + from * wide * (0.25 + 0.75 * i / 10)), sy(top - tall * i / 10));
      }
      c.fill();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 16 + tall * 1.2; i++) { // and it pours
      const down = (time * (1.4 - tall * 0.025) + luck(i + x)) % 1;
      const next = Math.min(1, down + 0.12);
      const side = luck(i * 3 + x) * wide * 0.9;
      c.strokeStyle = i % 2 ? '#ffffff' : '#a6e4de';
      c.lineWidth = 0.16 * scale;
      c.beginPath();
      c.moveTo(sx(x + out(down) * 0.8 + side * (0.25 + 0.75 * down)), sy(top - tall * down ** 1.4));
      c.lineTo(sx(x + out(next) * 0.8 + side * (0.25 + 0.75 * next)), sy(top - tall * next ** 1.4));
      c.stroke();
    }
  }

  /** What's thrown up at the foot of a fall, thin enough to see through */
  private foam ({ c, sx, sy, scale, left, right, time }: Place, x: number, y: number, size: number): void {
    if (x > right + 4 || x < left - 16 * size) {
      return;
    }
    for (let i = 0; i < 26; i++) {
      const age = (time * (0.9 / Math.sqrt(size)) + luck(i * 3 + x)) % 1;
      const way = (luck(i * 7 + x) - 0.3) * 6 * size;
      c.fillStyle = `rgb(255 255 255 / ${0.36 * (1 - age)})`;
      c.beginPath();
      c.arc(sx(x + 1.6 * size + way * (0.3 + age * 0.7)), sy(y + age * (1.1 + luck(i) * 1.9) * size), (0.35 + age * 0.75) * size * 0.8 * scale, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const [at, r] = [x + 0.3 + i * 0.62 * size, (0.3 + 0.13 * Math.sin(time * 11 + i * 2.4)) * Math.sqrt(size)];
      c.moveTo(sx(at) + r * scale, sy(y));
      c.arc(sx(at), sy(y), r * scale, Math.PI, 0);
    }
    c.fill();
  }

  /** Spray, or steam, that carries her up */
  private spray ({ c, sx, sy, scale, left, right, time }: Place, x: number, y: number, w: number, h: number): void {
    if (x > right + 2 || x + w < left - 2) {
      return;
    }
    for (let i = 0; i < 34; i++) {
      const age = (time * 0.42 + luck(i * 3 + x)) % 1;
      c.fillStyle = `rgb(255 255 255 / ${0.34 * Math.sin(age * Math.PI)})`;
      c.beginPath();
      c.arc(sx(x + w * (0.1 + 0.8 * luck(i * 7 + x)) + Math.sin(time + i) * 0.5), sy(y + age * h), (0.8 + age * 1.3) * scale, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffffffd0';
    for (let i = 0; i < 22; i++) { // drops going up, to say which way it pushes
      const age = (time * 0.8 + luck(i * 11 + x)) % 1;
      c.fillRect(sx(x + w * luck(i * 5 + x)), sy(y + age * h), 0.09 * scale, (0.5 + luck(i) * 0.7) * scale);
    }
  }

  /** Rock faces that the river has cut, behind everything, with the bush along their tops */
  private walls ({ c, sx, sy, scale, left, right }: Place): void {
    for (const [from, to, foot, tall] of [[262, 327, -6, 10.5], [428, 592, -30, 14], [702, 802, -36, 10]]) {
      if (from > right + 6 || to < left - 6) {
        continue;
      }
      const top = (x: number): number => foot + tall * Math.min(1, 0.35 + (x - from) / 14, 0.35 + (to - x) / 14) + 1.1 * Math.sin(x * 0.31) + 0.6 * Math.sin(x * 0.83);
      const [a, b] = [Math.max(from, Math.floor(left / 2) * 2 - 2), Math.min(to, right + 2)];
      c.fillStyle = '#cfc2a8';
      c.beginPath();
      c.moveTo(sx(a), sy(foot - 2));
      for (let x = a; x <= b; x += 1) {
        c.lineTo(sx(x), sy(top(x)));
      }
      c.lineTo(sx(b), sy(top(b)));
      c.lineTo(sx(b), sy(foot - 2));
      c.fill();
      for (let i = Math.floor(a / 2.1); i < b / 2.1; i++) { // columns, and shadows between
        const x = i * 2.1 + luck(i) * 0.9;
        if (x < from + 0.5 || x > to - 2) {
          continue;
        }
        const high = top(x) - 0.5 - luck(i * 3) * tall * 0.3;
        c.fillStyle = ['#bfb197', '#dfd4bc', '#b6a78e'][Math.floor(luck(i * 5) * 3)];
        c.fillRect(sx(x), sy(high), (0.5 + luck(i * 7) * 0.9) * scale, (high - foot + 2) * scale);
      }
      for (const [color, r, up] of [['#5d8f54', 1.5, 0.1], ['#86b763', 1.05, 0.55]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (let i = Math.floor(a / 1.5); i < b / 1.5; i++) {
          const [x, size] = [i * 1.5, r * (0.7 + luck(i) * 0.6)];
          if (x > from && x < to) {
            c.moveTo(sx(x) + size * scale, sy(top(x) + up));
            c.arc(sx(x), sy(top(x) + up), size * scale, 0, Math.PI * 2);
          }
        }
        c.fill();
      }
      for (let i = Math.floor(a / 6); i < b / 6; i++) {
        const x = i * 6 + luck(i) * 4;
        if (x > from + 2 && x < to - 2) {
          fern(c, sx(x), sy(top(x) - 0.4), (1 + luck(i * 3)) * scale, '#4f7d50', '#9cc763');
        }
      }
    }
  }

  /** Concrete gates with the river let out under them. She goes through in front. */
  private gates ({ c, sx, sy, scale, left, right }: Place, x: number, foot: number, tall: number): void {
    if (x < left - 10 || x > right + 10) {
      return;
    }
    const panel = (at: number, up: number, w: number, h: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(x + at), sy(foot + up), w * scale, h * scale);
    };
    panel(-8, tall, 14, tall + 3, '#b9b4ac');
    for (const at of [-5.4, 0.6]) {
      panel(at, tall - 1, 4.2, tall - 0.5, '#8d8b88');
      panel(at, tall - 1, 4.2, (tall - 1) * 0.42, '#dcd6c8'); // the gate, wound up
      for (let i = 1; i < 4; i++) {
        panel(at, tall - 1 - (tall - 1) * 0.105 * i, 4.2, 0.1, '#a8a296');
      }
      panel(at + 0.2, tall * 0.53, 3.8, tall * 0.53, '#e6fbf6'); // and what it lets through
      for (let i = 0; i < 4; i++) {
        panel(at + 0.45 + i * 0.95, tall * 0.53, 0.3, tall * 0.53, '#9fdfda');
      }
    }
    for (const at of [-8, -1.2, 4.8]) {
      panel(at, tall + 0.9, 1.8, tall + 3.9, '#cdc8be');
      panel(at, tall + 0.9, 0.55, tall + 3.9, '#e6e1d6');
    }
    panel(-8.6, tall + 1.5, 15.6, 0.7, '#a09b93');
    panel(-8.6, tall + 1.5, 15.6, 0.22, '#eeeadf');
  }

  private box (place: Place, course: Course, { x, y, w, h, sinks }: Box): void {
    const { c, sx, sy, scale, high } = place;
    const top = y + h;
    const panel = (at: number, up: number, across: number, down: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(at), sy(up), across * scale, down * scale);
    };
    if (h > 50) { // the ends
      const way = x < 0 ? -1 : 1;
      const edge = x < 0 ? x + w : x;
      c.fillStyle = '#4f7d50';
      c.fillRect(way < 0 ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = Math.floor(place.camera.y / 2) * 2 - 30; up < place.camera.y + 30; up += 2) {
        fern(c, sx(edge), sy(up), (2.2 + luck(up)) * scale, '#4f7d50', '#86b763');
      }
      return;
    }
    if (sinks !== undefined) { // the old wharf, which won't hold her long
      const over = groundAt(course, x + w / 2)?.y ?? poolAt(course, x + w / 2)?.y ?? y - 4;
      panel(x + w / 2 - 0.2, top - 0.3, 0.4, top - over + 2, '#6f5a4c');
      panel(x + w / 2 - 0.2, top - 0.3, 0.14, top - over + 2, '#a08a74');
      panel(x + 0.1, top, w - 0.2, 0.42, '#8a725d');
      panel(x + 0.1, top, w - 0.2, 0.14, '#e3cfa6');
      for (let at = 0.9; at < w - 0.3; at += 0.9) {
        panel(x + at, top, 0.1, 0.42, '#5d4a40');
      }
      return;
    }
    if (h === 1.5) { // a rock in the river
      for (const [color, from, to] of [['#6c625b', 0, 1], ['#9c8f7f', 0, 0.72], ['#cfc2a8', 0.04, 0.4]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(x + w * from - 0.15), sy(y - 0.9));
        c.lineTo(sx(x + w * (from + 0.02)), sy(top - 0.3));
        c.lineTo(sx(x + w * (from + (to - from) * 0.12)), sy(top));
        c.lineTo(sx(x + w * to - w * 0.08), sy(top - 0.06));
        c.lineTo(sx(x + w * to), sy(top - h * 0.45));
        c.lineTo(sx(x + w * to + 0.1), sy(y - 0.9));
        c.fill();
      }
      c.fillStyle = '#ffffff'; // white where the river meets it, which shows from a long way off
      c.beginPath();
      for (let i = 0; i < 7; i++) {
        const [at, r] = [x - 1.5 + i * 0.36, (0.2 + i * 0.07) * (0.85 + 0.15 * Math.sin(place.time * 13 + i * 2))];
        c.moveTo(sx(at) + r * scale, sy(y + 0.9));
        c.arc(sx(at), sy(y + 0.9), r * scale, 0, Math.PI * 2);
      }
      c.fill();
      return;
    }
    if (x === 612) { // the log's back, over its hollow
      panel(x, y, w, 3, '#c9ab8a');
      panel(x, top, w, h, '#7d6250');
      panel(x, top, w, 0.36, '#6f9c4c');
      panel(x, top, w, 0.14, '#b5d85f');
      return;
    }
    if (x === 80 || x === 296) { // bridges
      c.strokeStyle = '#8f8a83';
      c.lineWidth = 0.12 * scale;
      c.beginPath();
      for (let at = 0.3; at < w; at += 2.1) {
        c.moveTo(sx(x + at), sy(top));
        c.lineTo(sx(x + at), sy(top + 1.5));
      }
      c.moveTo(sx(x), sy(top + 1.5));
      c.lineTo(sx(x + w), sy(top + 1.5));
      c.moveTo(sx(x), sy(top + 0.8));
      c.lineTo(sx(x + w), sy(top + 0.8));
      c.stroke();
      panel(x, top, w, h, '#6d6a68');
      panel(x, top, w, 0.16, '#f3eee0');
      for (let at = 1; at < w - 1; at += 2.1) {
        panel(x + at, y + 0.34, 1.5, 0.2, '#98938b');
      }
      return;
    }
    c.fillStyle = '#85786a'; // a ledge of rock, which goes back into the wall
    c.beginPath();
    c.moveTo(sx(x), sy(top - 0.1));
    for (let at = 0; at < w; at += 1.4) {
      c.lineTo(sx(x + at), sy(y - 0.1 - luck(at + x) * 0.75 * Math.sin(Math.PI * at / w)));
    }
    c.lineTo(sx(x + w), sy(top - 0.1));
    c.fill();
    panel(x, top, w, h, '#b5a68f');
    panel(x, top, w, 0.3, '#6f9c4c');
    panel(x, top, w, 0.14, '#b5d85f');
    for (let at = 1; at < w - 0.6; at += 2.4) {
      panel(x + at + luck(at + x), top - 0.3, 0.1, 0.3, '#85786a');
    }
  }

  private log ({ c, sx, sy, scale, left, right }: Place, x: number, y: number, w: number, h: number): void {
    if (x > right + 2 || x + w < left - 2) {
      return;
    }
    const panel = (at: number, up: number, across: number, down: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(x + at), sy(y + up), across * scale, down * scale);
    };
    c.globalAlpha = 0.6; // thin enough to make out who's inside
    panel(0, h, w, h, '#7d6250');
    c.globalAlpha = 1;
    panel(0, h, w, h * 0.16, '#9b7d64');
    panel(0, h * 0.1, w, h * 0.1, '#654e42');
    for (let i = 0; i < 26; i++) { // bark
      const [at, up] = [luck(i + 0.3) * (w - 3), 0.2 + luck(i * 3) * (h - 0.6)];
      panel(at, up, 1 + luck(i * 5) * 2, 0.08, i % 2 ? '#5b463b' : '#b3947a');
    }
    for (const at of [0, w]) { // its broken ends
      c.fillStyle = '#c6a684';
      c.beginPath();
      c.ellipse(sx(x + at), sy(y + h / 2), 0.55 * scale, h * 0.52 * scale, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2d211d';
      c.beginPath();
      c.ellipse(sx(x + at), sy(y + h / 2), 0.4 * scale, h * 0.43 * scale, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  private trees ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const [x, tall, kind] of [[8, 9, 0], [20, 5, 2], [32, 7.5, 1], [47, 8, 0], [132, 8, 0], [146, 4.6, 2], [162, 7, 1], [176, 8.5, 0], [240, 5, 2], [247, 9, 0], [258, 7, 1], [405, 4.6, 2], [412, 8, 0], [597, 8.5, 0], [605, 4.8, 2], [645, 7.5, 1], [653, 9, 0], [813, 8, 0], [830, 7.5, 1], [858, 9, 0], [868, 8, 0]]) {
      const floor = groundAt(course, x);
      if (!floor || x < left - 7 || x > right + 7) {
        continue;
      }
      const [at, foot] = [sx(x), sy(floor.y - 0.2)];
      if (kind === 0) {
        tree(c, at, foot, tall * scale, GREENS);
      } else if (kind === 1) {
        cabbageTree(c, at, foot, tall * scale, '#5f8f55', '#a9cf6b', '#8a7462');
      } else {
        ponga(c, at, foot, tall * scale, '#4f7d50', '#86b763', '#6b5445');
      }
    }
  }

  private small ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 1.1); i < right / 1.1; i++) {
      const x = i * 1.1 + luck(i) * 0.7;
      const ground = groundAt(course, x);
      if (!ground || !groundAt(course, x - 0.7) || !groundAt(course, x + 0.7) || luck(i + 0.5) > 0.6) {
        continue;
      }
      if (luck(i + 0.2) > 0.5) {
        fern(c, sx(x), sy(ground.y - 0.1), (0.7 + luck(i + 0.3) * 0.7) * scale, '#4f7d50', '#8fbb5c', true);
      } else {
        c.fillStyle = luck(i + 0.3) > 0.5 ? '#c3dc6c' : '#7fae52';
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

  /** A hollow under the roots of a big old tree */
  private den ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = course.chase?.den ?? 0;
    if (x < left - 12 || x > right + 6) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    tree(c, sx(x + 4), sy(y + 2), 12 * scale, GREENS);
    c.fillStyle = '#7d6250';
    c.beginPath();
    c.moveTo(sx(x - 1.6), sy(y));
    c.quadraticCurveTo(sx(x + 2.6), sy(y + 2), sx(x + 3), sy(y + 6));
    c.lineTo(sx(x + 5), sy(y + 6));
    c.quadraticCurveTo(sx(x + 5.6), sy(y + 2), sx(x + 9.6), sy(y));
    c.fill();
    c.fillStyle = '#2b2320';
    c.beginPath();
    c.ellipse(sx(x + 2.5), sy(y), 2.5 * scale, 2 * scale, 0, Math.PI, 0);
    c.fill();
    c.strokeStyle = '#9b7d64';
    c.lineCap = 'round';
    c.lineWidth = 0.3 * scale;
    c.beginPath();
    for (const [foot, lean] of [[-0.6, 2.4], [5.6, 4.2], [7.8, 4.8]]) { // roots, either side of it
      c.moveTo(sx(x + foot), sy(y + 0.1));
      c.quadraticCurveTo(sx(x + foot + (lean - foot) * 0.6), sy(y + 1.6), sx(x + lean), sy(y + 3.6));
    }
    c.stroke();
  }
}
