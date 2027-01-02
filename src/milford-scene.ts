import { reducedMotion } from '@dbulk/game-shell';
import type { Bird, Happening } from './bird.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bough, bramble, bush, fern, mist, ponga, post, strata, tree, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, poolAt, type Box, type Course, type Lift, type Point, type Pool } from './world.ts';

const FIORD = -14;
const ZONES: Zones = [[-99, ['#a6cf63', '#5f8f4c', '#4c5f58', '#414f54', '#36434a']], [700, ['#c3c2ba', '#98999a', '#7a7f83', '#646b71', '#535a61']],
  [828, ['#a6cf63', '#5f8f4c', '#4c5f58', '#414f54', '#36434a']], [1338, ['#aab4b2', '#7c898e', '#65737a', '#535f67', '#444f57']], [1440, ['#d3bd68', '#9a9152', '#6d7270', '#59636a', '#485259']]];
const BARE = 1336; // where the bush stops
const GREENS = ['#8fbf5f', '#4f8a50', '#2f6045', '#4a3d36'] as const;
const GUST = 6; // seconds from one to the next, half of it blowing
const SPLASH = 1.1; // seconds one lasts
/** How big a splash each thing makes */
const SPLASHES: Partial<Record<Happening, number>> = { skip: 0.95, fluff: 1.1, splash: 1.3, dunk: 2, flap: 0.6, land: 0.5, clean: 0.65, sloppy: 1, hit: 0.5 };

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
const between = (a: readonly number[], b: readonly number[], t: number): string => `rgb(${a.map((from, i) => Math.round(from + (b[i] - from) * t)).join(' ')})`;
const part = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));
const wrap = (at: number, from: number, size: number): number => from + (((at - from) % size) + size) % size;

/** How far something has gone that moves one way while it gusts, and back the other while it doesn't */
function blown (time: number, gusting: number, still: number): number {
  const cycles = Math.floor(time / GUST);
  const since = time - cycles * GUST;
  return cycles * GUST / 2 * (gusting + still) + Math.min(since, GUST / 2) * gusting + Math.max(0, since - GUST / 2) * still;
}

/** Which way the wind blows, from -1 to 1. It swings round half a second before the falls do, as a warning. */
function windAt (time: number): number {
  const since = ((time + 0.5) % GUST + GUST) % GUST;
  const half = GUST / 2;
  return since < half ? Math.min(1, since * 4 - 1) : Math.max(-1, 1 - (since - half) * 4);
}

/** A steep wall of rock with bush hanging on to it, as the ice left them */
function wall (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, [light, dark, green]: readonly [string, string, string], random: () => number): void {
  const bumps = Array.from({ length: 9 }, () => random() - 0.5);
  const at = (t: number): [number, number] => { // steep on both sides, with a blunt top
    const up = Math.min(1, 1.25 * (1 - Math.abs(t) ** 2.6));
    return [x + t * wide, foot - tall * Math.max(0, up) * (1 + 0.1 * bumps[Math.round((t + 1) * 4)])];
  };
  around(c, () => {
    c.fillStyle = light;
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      c.lineTo(...at(i / 12 - 1));
    }
    c.fill();
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(x + wide * 0.08, foot);
    c.lineTo(x + wide * 0.2, foot - tall * 0.45);
    c.lineTo(...at(0.1));
    for (let i = 14; i <= 24; i++) {
      c.lineTo(...at(i / 12 - 1));
    }
    c.fill();
    c.fillStyle = green;
    for (let i = 0; i < 7; i++) { // bush on its ledges
      const [px, py] = [x + wide * (random() * 1.3 - 0.65), foot - tall * random() * 0.6];
      c.beginPath();
      c.ellipse(px, py, wide * 0.13, tall * 0.045, 0.1, 0, Math.PI * 2);
      c.fill();
    }
  });
}

const LAYERS: readonly Layer[] = [
  { far: 0.07, top: 0.3, high: 0.34, below: '#9fa2ad', paint: (c, wide, high) => { // walls a long way off
    const random = seeded(1009);
    for (let i = 0; i < 6; i++) {
      wall(c, wide * (i + random() * 0.5) / 6, high, wide * (0.07 + random() * 0.05), high * (0.4 + random() * 0.45), ['#8b8d9c', '#7c7f90', '#838a93'], random);
    }
    mist(c, wide, high * 0.25, high, [200, 192, 200], 0.9);
  } },
  { far: 0.16, top: 0.34, high: 0.36, below: '#8d979f', paint: (c, wide, high) => { // nearer, with falls down them that weren't there yesterday
    const random = seeded(1013);
    for (let i = 0; i < 4; i++) {
      const [x, w, tall] = [wide * (i + random() * 0.4) / 4, wide * (0.1 + random() * 0.05), high * (0.6 + random() * 0.3)];
      wall(c, x, high, w, tall, ['#727d86', '#616c78', '#64786f'], random);
      around(c, () => {
        for (const dx of [-0.5, -0.18, 0.34, 0.6]) {
          const [fx, top] = [x + w * (dx + random() * 0.1), high - tall * (0.55 + random() * 0.25)];
          const thick = wide * (0.0011 + random() * 0.0016);
          c.fillStyle = '#eef3f5d0';
          c.beginPath();
          c.moveTo(fx, top);
          c.lineTo(fx + thick, top);
          c.lineTo(fx + thick * 1.5, high);
          c.lineTo(fx - thick * 0.5, high);
          c.fill();
        }
      });
    }
    mist(c, wide, high * 0.35, high, [190, 190, 200], 0.85);
  } },
  { far: 0.34, top: 0.6, high: 0.2, below: '#7f909a', paint: (c, wide, high) => { // points of bush, and then the water
    const random = seeded(1019);
    for (let i = 0; i < 6; i++) {
      bush(c, wide * (i + random()) / 6, high * 0.62, wide * (0.05 + random() * 0.09), high * (0.3 + random() * 0.25), i % 2 ? '#4d6a60' : '#587468', random);
    }
    c.fillStyle = '#8b9aa5';
    c.fillRect(0, high * 0.6, wide, high);
    for (let i = 0; i < 130; i++) {
      const [x, y] = [wide * random(), high * (0.63 + random() * 0.36)];
      c.fillStyle = i % 3 ? '#d9d3da70' : '#5d707c70';
      c.fillRect(x, y, wide * (0.006 + random() * 0.02), high * 0.012);
    }
    mist(c, wide, 0, high, [196, 198, 208], 0.35);
  } }
];
const CLOUD: readonly Layer[] = ([[0.02, -0.12, '#77738a', '#8d8799', 1031], [0.05, -0.16, '#625f75', '#75708a', 1033]] as const).map(([far, top, dark, light, seed]) => ({
  far, top, high: 0.4, paint: (c, wide, high) => { // heavy, and lit from under by the last of the light
    for (const [color, drop, size] of [[far < 0.03 ? '#a394a6' : light, 0.07, 1], [light, 0.02, 1], [dark, -0.1, 0.94]] as const) {
      const again = seeded(seed + 1);
      c.fillStyle = color;
      for (let i = 0; i < 15; i++) {
        const [x, r, low] = [wide * (i + again() * 0.8) / 15, high * (0.2 + again() * 0.2) * size, high * (0.28 + again() * 0.24 + drop)];
        around(c, () => {
          c.beginPath();
          c.ellipse(x, low, r * 1.9, r, 0, 0, Math.PI * 2);
          c.fill();
        });
      }
      c.fillRect(0, 0, wide, high * (0.3 + drop));
    }
    c.globalCompositeOperation = 'source-atop';
    const under = c.createLinearGradient(0, high * 0.3, 0, high * 0.75); // the light from under
    under.addColorStop(0, 'rgb(226 186 192 / 0)');
    under.addColorStop(1, 'rgb(226 186 192 / 0.6)');
    c.fillStyle = under;
    c.fillRect(0, 0, wide, high);
    c.globalCompositeOperation = 'source-over';
  }
}));

// Mitre Peak: how far across, and how high up, as shares of its height
const MITRE: readonly Point[] = [[-1.25, 0], [-1, 0.16], [-0.8, 0.3], [-0.62, 0.38], [-0.46, 0.55], [-0.34, 0.63], [-0.24, 0.79], [-0.14, 0.86], [-0.05, 0.98], [0.01, 1], [0.07, 0.95], [0.16, 0.77], [0.27, 0.62], [0.36, 0.45], [0.52, 0.31], [0.7, 0.14], [0.95, 0]];
const MITRE_SHADE: readonly Point[] = [[0.01, 1], ...MITRE.slice(10), [0.12, 0], [0.2, 0.18], [0.04, 0.36], [0.1, 0.55], [-0.02, 0.72], [0.04, 0.86]];
const MITRE_BUSH: readonly Point[] = [[-1.25, 0], [-1, 0.16], [-0.8, 0.3], [-0.62, 0.38], [-0.5, 0.5], [-0.38, 0.5], [-0.28, 0.4], [-0.16, 0.44], [-0.08, 0.28], [0.06, 0.24], [0.14, 0.1], [0.12, 0]];

/** The cloud from above, once she's climbed through it */
const SEA: readonly Layer[] = ([[0.1, 0.36, '#aaa5b8', '#cfc4d0', 1051], [0.22, 0.48, '#bdb6c5', '#e6dbe2', 1061]] as const).map(([far, top, dark, light, seed]) => ({
  far, top, high: 0.3, below: dark, paint: (c, wide, high) => {
    for (const [color, drop] of [[light, 0], [dark, 0.1]] as const) {
      const random = seeded(seed);
      c.fillStyle = color;
      for (let i = 0; i < 20; i++) {
        const [x, r, y] = [wide * (i + random() * 0.8) / 20, high * (0.16 + random() * 0.2), high * (0.5 + random() * 0.12 + drop)];
        around(c, () => {
          c.beginPath();
          c.ellipse(x, y, r * 1.9, r, 0, 0, Math.PI * 2);
          c.fill();
        });
      }
      c.fillRect(0, high * (0.55 + drop), wide, high);
    }
  }
}));

interface Splash { x: number, y: number, at: number, size: number, vx: number, wet: boolean } // wet is on deep water, which leaves rings

/** The last level, in a storm. It breaks when she catches him, wherever that is, and not if she doesn't. */
export class MilfordScene implements Scene {
  private readonly cloud = new Backdrop(CLOUD);
  private readonly layers = new Backdrop(LAYERS);
  private readonly still = reducedMotion();
  private readonly broke = new Map<number, number>(); // when each piece of the slide went, by where it is
  private splashes: Splash[] = [];
  private caught = -1; // when she did
  private step = 0; // where her last splashing step was
  private bound = 0; // and his
  private course: Course | undefined;
  private readonly sea = new Backdrop(SEA);

  happen (event: Happening, { x, y, vx, clock }: Bird): void {
    if (event === 'caught') {
      this.caught = clock;
    } else if (event === 'again') {
      this.caught = -1;
      this.splashes = [];
    }
    const size = SPLASHES[event];
    if (size !== undefined) {
      const pool = this.course && poolAt(this.course, x);
      const wet = pool !== undefined && y < pool.y + 1.1 && !['land', 'clean', 'sloppy', 'hit'].includes(event);
      this.splash(x, wet ? pool.y : y, clock, size, vx, wet);
    }
  }

  water (): string {
    return '#46626e78';
  }

  /** How far the storm has cleared, from 0 to 1 */
  private clear (time: number): number {
    if (time < this.caught) { // she's started again
      this.caught = -1;
    }
    const t = this.caught < 0 ? 0 : Math.min(1, (time - this.caught) / 1.2);
    return t * t * (3 - 2 * t);
  }

  private splash (x: number, y: number, at: number, size: number, vx: number, wet: boolean): void {
    this.splashes.push({ x, y, at, size, vx, wet });
    if (this.splashes.length > 40) {
      this.splashes.shift();
    }
  }

  back (place: Place): void {
    const { c, wide, high, camera, time } = place;
    const clear = this.clear(time);
    const sky = c.createLinearGradient(0, 0, 0, high * 0.62);
    sky.addColorStop(0, between([126, 121, 142], [86, 158, 210], clear));
    sky.addColorStop(0.6, between([186, 168, 182], [190, 222, 230], clear));
    sky.addColorStop(1, between([234, 208, 205], [255, 232, 190], clear));
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const level = { ...place, camera: { x: camera.x, y: camera.y < 20 ? camera.y * 0.5 : 10 + (camera.y - 20) * 0.2 } };
    if (clear > 0) {
      this.rainbow(place, clear);
    }
    this.cloud.draw({ ...level, camera: { x: level.camera.x + time * 22, y: level.camera.y } }, 1 - clear * 0.93);
    if (clear < 1) {
      this.lightning(place, 1 - clear);
    }
    this.mitre(place);
    this.layers.draw(level);
    const above = part(camera.y, 72, 96);
    this.sea.draw(level, above);
    if (clear > 0) { // the sun gets in
      c.fillStyle = `rgb(255 214 130 / ${0.09 * clear})`;
      c.fillRect(0, 0, wide, high);
      for (const [from, across] of [[0.62, 0.1], [0.78, 0.06], [0.9, 0.13]]) {
        const shaft = c.createLinearGradient(wide * from, 0, wide * (from - 0.3), high);
        shaft.addColorStop(0, `rgb(255 246 214 / ${0.42 * clear})`);
        shaft.addColorStop(1, 'rgb(255 246 214 / 0)');
        c.fillStyle = shaft;
        c.beginPath();
        c.moveTo(wide * from, 0);
        c.lineTo(wide * (from + across), 0);
        c.lineTo(wide * (from + across * 1.9 - 0.3), high);
        c.lineTo(wide * (from - 0.3), high);
        c.fill();
      }
    }
    const inside = part(camera.y, 48, 68) * (1 - part(camera.y, 78, 100)); // going up through the cloud
    if (inside > 0) {
      c.fillStyle = `rgb(206 200 212 / ${0.55 * inside * (1 - clear * 0.6)})`;
      c.fillRect(0, 0, wide, high);
    }
    for (let i = 0; i < 5; i++) { // mist lying across it all
      const span = wide * 1.9;
      const x = wrap(luck(i + 3) * span + time * (6 + i * 3) * high / 900 - camera.x * high / 900 * (4 + i), -wide * 0.45, span);
      this.fog(c, x, high * (0.44 + 0.07 * i) + Math.min(0.12, camera.y * 0.003) * high, wide * (0.3 + luck(i) * 0.14), high * 0.05, 0.62 - 0.25 * clear);
    }
  }

  private fog (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, most: number): void {
    c.save();
    c.translate(x, y);
    c.scale(1, ry / rx);
    const soft = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    soft.addColorStop(0, `rgb(232 228 234 / ${most})`);
    soft.addColorStop(0.5, `rgb(232 228 234 / ${most * 0.6})`);
    soft.addColorStop(1, 'rgb(232 228 234 / 0)');
    c.fillStyle = soft;
    c.fillRect(-rx, -rx, rx * 2, rx * 2);
    c.restore();
  }

  /** One soft flash at a time, seconds apart and only in the sky, as quick flashes can bring on a seizure. With reduced motion there's none. */
  private lightning ({ c, wide, high, time }: Place, share: number): void {
    const every = 5.5;
    const slot = Math.floor(time / every);
    const age = time - slot * every - 1 - luck(slot + 0.3) * 2.5;
    if (this.still || luck(slot + 7) < 0.25 || age < 0 || age > 0.9) {
      return;
    }
    const bright = Math.min(1, age / 0.05) * (1 - age / 0.9) ** 1.6 * share;
    const x = wide * (0.12 + 0.76 * luck(slot * 3 + 1));
    const foot = high * 0.6;
    const glow = c.createRadialGradient(x, high * 0.22, 0, x, high * 0.22, high * 0.75);
    glow.addColorStop(0, `rgb(255 222 230 / ${0.95 * bright})`);
    glow.addColorStop(0.4, `rgb(250 190 208 / ${0.5 * bright})`);
    glow.addColorStop(1, 'rgb(240 180 205 / 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, wide, high);
    const bolt = (fromX: number, fromY: number, toY: number, lean: number, seed: number, thick: number): void => {
      const points: Point[] = [[fromX, fromY]];
      const steps = Math.max(3, Math.round((toY - fromY) / high * 22));
      for (let i = 1; i <= steps; i++) {
        points.push([fromX + lean * i / steps + (luck(seed + i * 3.7) - 0.5) * high * 0.055, fromY + (toY - fromY) * i / steps]);
      }
      for (const [color, wider] of [[`rgb(255 170 200 / ${0.5 * bright})`, 3.6], [`rgb(255 250 252 / ${Math.min(1, bright * 1.5)})`, 1]] as const) {
        c.strokeStyle = color;
        c.lineWidth = thick * wider * high / 900;
        c.lineJoin = 'round';
        c.beginPath();
        points.forEach(([px, py]) => { c.lineTo(px, py); });
        c.stroke();
      }
      if (thick > 2) { // it forks
        for (const k of [0.3, 0.5, 0.68]) {
          const [px, py] = points[Math.round(steps * k)];
          const way = luck(seed + k * 50) > 0.5 ? 1 : -1;
          bolt(px, py, py + high * (0.1 + 0.1 * luck(seed + k)), way * high * (0.09 + 0.11 * luck(seed + k * 9)), seed + k * 100, 1.9);
        }
      }
    };
    bolt(x, high * 0.14, foot, high * (luck(slot * 5) - 0.5) * 0.2, slot * 31, 5);
  }

  private rainbow ({ c, wide, high }: Place, clear: number): void {
    const [x, y, r] = [wide * 0.34, high * 0.78, high * 0.62];
    ['#e0656a', '#eda45c', '#f3e07a', '#7fc08a', '#6fa6d8', '#9a86c8'].forEach((color, i) => {
      c.strokeStyle = color;
      c.globalAlpha = 0.5 * clear;
      c.lineWidth = high * 0.014;
      c.beginPath();
      c.arc(x, y, r - i * high * 0.0135, Math.PI, 0);
      c.stroke();
    });
    c.globalAlpha = 1;
  }

  private mitre ({ c, wide, high, camera, time }: Place): void {
    const near = part(camera.x, 700, 980); // it's what she's about to climb, so it grows, and then she's on it
    if (near >= 1) {
      return;
    }
    const tall = high * (0.5 + 0.35 * near);
    c.globalAlpha = 1 - part(near, 0.6, 1);
    const clear = this.clear(time);
    const [x, foot] = [wide * 0.62 - camera.x / 900 * high * 0.1, high * (0.64 + Math.max(-0.05, Math.min(0.07, camera.y * 0.003)))];
    for (const [points, color] of [
      [MITRE, between([116, 120, 138], [148, 158, 160], clear)], [MITRE_SHADE, between([97, 101, 121], [104, 120, 136], clear)], [MITRE_BUSH, between([100, 113, 121], [104, 136, 104], clear)]
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (const [across, up] of points) {
        c.lineTo(x + across * tall, foot - up * tall);
      }
      c.fill();
    }
    this.fog(c, x - tall * 0.35 + Math.sin(time * 0.12) * tall * 0.15, foot - tall * 0.58, tall * 0.75, tall * 0.07, 0.75 * (1 - clear * 0.6)); // cloud caught on its shoulder
    this.fog(c, x + tall * 0.35 - Math.sin(time * 0.1) * tall * 0.15, foot - tall * 0.36, tall * 0.8, tall * 0.08, 0.7 * (1 - clear * 0.6));
    c.globalAlpha = 1;
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const { left, right, bird, time, thief } = place;
    this.course = course;
    const seen = ({ x, w }: { x: number, w: number }, spare = 3): boolean => x < right + spare && x + w > left - spare;
    for (const lift of course.lifts ?? []) {
      if (lift.rest !== undefined && seen(lift, 9)) {
        this.face(place, lift);
      }
    }
    for (const pool of course.pools ?? []) {
      if (seen(pool)) {
        this.fiord(place, pool);
      }
    }
    for (const lift of course.lifts ?? []) {
      if (lift.rest !== undefined && seen(lift, 4)) {
        this.fall(place, lift);
      }
    }
    for (const box of boxes) {
      if (box.y > 0 && box.h > 5 && box.h < 60 && seen(box)) {
        this.cleft(place, box);
      }
    }
    for (const piece of course.ground) {
      strata(place, piece, ZONES);
    }
    this.growth(place, course);
    boxes.forEach((box, i) => {
      if (!seen(box, 6)) {
        return;
      }
      if (box.sinks !== undefined) {
        const on = bird.on === i;
        const give = on ? Math.min(1, bird.stood / box.sinks) : 0;
        if (give >= 1 && !this.broke.has(box.x)) {
          this.broke.set(box.x, time);
        } else if (!on && Math.abs(time - (this.broke.get(box.x) ?? time)) > 1.2) {
          this.broke.delete(box.x);
        }
        this.turf(place, box, give, this.broke.get(box.x));
      } else {
        this.box(place, box, course);
      }
    });
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    this.home(place, course);

    const sheltered = course.boxes.some((roof) => roof.h > 5 && roof.h < 100 && bird.x > roof.x && bird.x < roof.x + roof.w && bird.y < roof.y);
    if (bird.mode === 'ground' && !sheltered && Math.abs(bird.x - this.step) > 1.5) { // every step she takes is in a puddle
      if (Math.abs(bird.vx) > 3 && Math.abs(bird.x - this.step) < 4) {
        this.splash(bird.x - 0.2 * Math.sign(bird.vx), bird.y, time, 0.3, bird.vx * 0.6, false);
      }
      this.step = bird.x;
    } else if (bird.mode === 'skim' && Math.abs(bird.x - this.step) > 0.8) {
      this.splash(bird.x - 0.3, poolAt(course, bird.x)?.y ?? bird.y, time, 0.42, bird.vx * 0.5, true);
      this.step = bird.x;
    }
    const pool = thief && poolAt(course, thief.x);
    if (pool && thief.y < pool.y + 0.3 && Math.abs(thief.x - this.bound) > 2.4) {
      this.splash(thief.x, pool.y, time, 0.5, 5, true);
      this.bound = thief.x;
    }
  }

  front (place: Place, course: Course): void {
    const { time, left, right } = place;
    const storm = 1 - this.clear(time);
    for (const lift of course.lifts ?? []) {
      if (lift.x < right + 6 && lift.x + lift.w > left - 6) {
        if (lift.rest === undefined) {
          this.blow(place, lift);
        } else {
          this.spray(place, lift);
        }
      }
    }
    this.drips(place, course, storm);
    this.splashing(place);
    this.rain(place, course, storm);
  }

  /** Crowns of water, the drops they throw, and the rings they leave */
  private splashing ({ c, sx, sy, scale, time, left, right }: Place): void {
    this.splashes = this.splashes.filter(({ at }) => time >= at && time - at < SPLASH);
    for (const { x, y, at, size, vx, wet } of this.splashes) {
      if (x < left - 6 || x > right + 6) {
        continue;
      }
      const age = time - at;
      const drift = Math.max(-5, Math.min(5, vx * 0.28));
      if (wet && size > 0.35) {
        c.strokeStyle = `rgb(240 248 250 / ${0.75 * (1 - age / SPLASH)})`;
        for (const [late, thick] of [[0, 0.1], [0.16, 0.07]]) {
          if (age > late) {
            c.lineWidth = thick * scale;
            c.beginPath();
            c.ellipse(sx(x), sy(y), (0.4 + (age - late) * 4.2) * Math.sqrt(size) * scale, (0.06 + (age - late) * 0.5) * Math.sqrt(size) * scale, 0, 0, Math.PI * 2);
            c.stroke();
          }
        }
      }
      const life = 0.3 + 0.28 * Math.sqrt(size);
      if (size > 0.45 && age < life) { // the crown: sheets curling out on both sides, with ragged tops
        const t = age / life;
        const [tall, out] = [size * 2.3 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)), size * (0.35 + 1.15 * t)];
        for (const [color, grow] of [[`rgb(168 196 208 / ${0.8 * (1 - t * t)})`, 1], [`rgb(247 251 252 / ${0.95 * (1 - t * t)})`, 0.72]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(sx(x - out * 0.7), sy(y));
          for (let i = 0; i <= 8; i++) {
            const side = i / 4 - 1;
            const up = tall * grow * (0.45 + 0.55 * Math.abs(side)) * (0.8 + 0.4 * luck(i + at));
            const px = x + side * out * (1 + 0.35 * grow) + drift * age * 0.6;
            c.quadraticCurveTo(sx(px - out * 0.1), sy(y + up * 0.55), sx(px), sy(y + up));
            if (i < 8) {
              c.quadraticCurveTo(sx(px + out * 0.02), sy(y + up * 0.6), sx(px + out * 0.13), sy(y + up * 0.5));
            }
          }
          c.lineTo(sx(x + out * 0.7), sy(y));
          c.fill();
        }
      }
      c.fillStyle = '#f4fafc';
      c.beginPath();
      const many = Math.round(4 + size * 13);
      for (let i = 0; i < many; i++) {
        const way = Math.PI * (0.14 + 0.72 * (i + luck(i + at * 3)) / many);
        const speed = (3.2 + 4.6 * luck(i * 7 + at)) * Math.sqrt(size) * 1.25;
        const [dx, dy] = [Math.cos(way) * speed * 0.8 + drift, Math.sin(way) * speed];
        const [px, py] = [x + dx * age, y + dy * age - 11 * age * age];
        const r = (0.05 + 0.1 * luck(i * 3 + at)) * Math.min(1.5, 0.6 + size * 0.6) * (1 - age / SPLASH) * scale;
        if (py < y || r <= 0) {
          continue;
        }
        const turn = Math.atan2(-(dy - 22 * age), dx);
        c.moveTo(sx(px) + r * 1.8 * Math.cos(turn), sy(py) + r * 1.8 * Math.sin(turn));
        c.ellipse(sx(px), sy(py), r * 1.8, r, turn, 0, Math.PI * 2);
      }
      c.fill();
    }
  }

  /** Each drop that lands: rings on the fiord, and small crowns on rock */
  private drips ({ c, sx, sy, scale, time, left, right }: Place, course: Course, storm: number): void {
    if (storm <= 0) {
      return;
    }
    const tops: readonly (readonly [from: number, to: number, y: number | undefined])[] = [ // the ground's has to be looked up, as it slopes
      ...course.ground.map((piece) => [piece[0][0], piece[piece.length - 1][0], undefined] as const),
      ...course.boxes.filter(({ h, sinks }) => h < 60 && h > 0.5 && sinks === undefined).map(({ x, y, w, h }) => [x, x + w, y + h] as const)
    ];
    const roofs = course.boxes.filter(({ h }) => h > 5 && h < 100);
    c.lineWidth = 0.06 * scale;
    c.strokeStyle = `rgb(246 250 252 / ${0.75 * storm})`;
    c.beginPath();
    for (const [from, to, level] of tops) {
      for (let i = Math.floor(Math.max(from, left - 1) / 0.8); i < Math.min(to, right + 1) / 0.8; i++) {
        const turn = time * 2.6 + luck(i + (level ?? 0)) * 9;
        const age = turn % 1;
        const x = (i + luck(i * 3 + Math.floor(turn))) * 0.8;
        const y = level ?? groundAt(course, x)?.y;
        if (age > 0.4 || x < from || x > to || y === undefined || roofs.some((roof) => x > roof.x && x < roof.x + roof.w && y < roof.y)) {
          continue;
        }
        const size = 0.16 + age * 0.9;
        for (const way of [-1, 0.2, 1]) {
          c.moveTo(sx(x + way * size * 0.35), sy(y + size * 0.5));
          c.lineTo(sx(x + way * size * 0.7), sy(y + size * (way === 0.2 ? 1.2 : 0.85)));
        }
      }
    }
    c.stroke();
    for (let i = Math.floor((left - 1) / 1.1); i < (right + 1) / 1.1; i++) {
      const turn = time * 1.7 + luck(i) * 7;
      const age = turn % 1;
      const x = (i + luck(i * 5 + Math.floor(turn))) * 1.1;
      const pool = poolAt(course, x);
      if (!pool || roofs.some((roof) => x > roof.x && x < roof.x + roof.w && pool.y < roof.y)) {
        continue;
      }
      c.strokeStyle = `rgb(240 247 250 / ${0.7 * (1 - age) * storm})`;
      c.beginPath();
      c.ellipse(sx(x), sy(pool.y), (0.1 + age * 0.75) * scale, (0.03 + age * 0.13) * scale, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }

  private rain ({ c, sx, sy, scale, time, left, right, camera }: Place, course: Course, storm: number): void {
    if (storm <= 0) {
      return;
    }
    const wind = windAt(time);
    const roofs = course.boxes.filter(({ h }) => h > 5 && h < 100);
    const ride = blown(time + 0.5, 17, -6);
    for (const [count, quick, long, thick, alpha] of [[150, 30, 1.5, 0.05, 0.42], [70, 40, 2.4, 0.075, 0.5]] as const) {
      c.strokeStyle = `rgb(238 243 248 / ${alpha * storm})`;
      c.lineWidth = thick * scale;
      c.beginPath();
      for (let i = 0; i < count; i++) {
        const x = wrap(luck(i + count) * 80 + ride * (quick / 30), left - 4, 80);
        const y = wrap(luck(i * 5 + count) * 44 - time * quick, camera.y - 20, 44);
        if (x > right + 4 || roofs.some((roof) => x > roof.x - 0.5 && x < roof.x + roof.w + 0.5 && y < roof.y + roof.h)) {
          continue;
        }
        const lean = (wind > 0 ? wind * 17 : wind * 6) / 30 * long;
        c.moveTo(sx(x), sy(y));
        c.lineTo(sx(x - lean), sy(y + long));
      }
      c.stroke();
    }
  }

  /** The cliff that a fall comes down */
  private face ({ c, sx, sy }: Place, { x, y, w }: Lift): void {
    const up0 = y - FIORD; // as it's drawn for the ones on the fiord
    for (const [color, points] of [
      ['#77848c', [[-8, -30], [-7, -4], [-5.4, 6], [-6, 16], [-4, 30], [-4.4, 60], [w + 4, 60], [w + 5, 28], [w + 4, 14], [w + 6.4, 2], [w + 8, -30]]],
      ['#8996a0', [[-8, -30], [-7, -4], [-5.4, 6], [-6, 16], [-4, 30], [-4.4, 60], [-1, 60], [-2, 24], [-3.4, 8], [-3, -30]]],
      ['#66737d', [[w + 1, -30], [w + 1.8, 4], [w + 1, 20], [w + 2, 60], [w + 4, 60], [w + 5, 28], [w + 4, 14], [w + 6.4, 2], [w + 8, -30]]]
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (const [dx, up] of points) {
        c.lineTo(sx(x + dx), sy(up0 + up));
      }
      c.fill();
    }
    c.fillStyle = '#5d7d62'; // bush, holding on
    for (let i = 0; i < 9 && x < BARE - 10; i++) {
      const side = i % 2 ? w + 1 + luck(i + x) * 3.4 : -1 - luck(i + x) * 3.8;
      c.beginPath();
      c.ellipse(sx(x + side), sy(up0 - 10 + i * 4.3), sx(1.1 + luck(i)) - sx(0), (sx(1.1 + luck(i)) - sx(0)) * 0.55, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The back of the way through behind a cliff, light enough to see her against */
  private cleft ({ c, sx, sy, scale }: Place, { x, y, w }: Box): void {
    c.fillStyle = '#7d8f99';
    c.fillRect(sx(x), sy(y + 0.5), w * scale, 20 * scale);
    for (let i = 0; i < w / 3.2 - 1; i++) {
      const at = x + 0.5 + i * 3.2 + luck(i) * 1.2;
      c.fillStyle = i % 2 ? '#ffffff18' : '#1f303a22';
      c.beginPath();
      c.moveTo(sx(at), sy(y + 0.5));
      c.lineTo(sx(at + 1.5), sy(y + 0.5));
      c.lineTo(sx(at + 1.9 + luck(i * 3) * 0.6), sy(y - 19));
      c.lineTo(sx(at - 0.3), sy(y - 19));
      c.fill();
    }
  }

  private fiord ({ c, sx, sy, scale, left, right, high, time }: Place, { x, w, y }: Pool): void {
    const clear = this.clear(time);
    const [from, to] = [Math.max(x, left - 1), Math.min(x + w, right + 1)];
    const deep = c.createLinearGradient(0, sy(y), 0, sy(y - 9));
    deep.addColorStop(0, between([158, 160, 172], [132, 188, 196], clear));
    deep.addColorStop(0.3, between([104, 122, 134], [72, 142, 152], clear));
    deep.addColorStop(1, between([48, 68, 80], [36, 92, 108], clear));
    c.fillStyle = deep;
    c.fillRect(sx(from), sy(y), (to - from) * scale, high);
    c.fillStyle = '#e9dfe538'; // the sky in it
    for (let i = Math.floor(from / 2.2); i < to / 2.2; i++) {
      c.fillRect(sx(i * 2.2 + luck(i) * 1.6), sy(y - 0.5 - luck(i * 3) * 4.5), (0.7 + luck(i * 5) * 1.8) * scale, 0.07 * scale);
    }
    if (left < 150 && right > 65) { // the back of the cave under the overhang
      const dark = c.createLinearGradient(sx(65), 0, sx(150), 0);
      for (const [at, color] of [[0, '#8797a1'], [0.15, '#647783'], [0.8, '#5f7480'], [1, '#a5b3ba']] as const) {
        dark.addColorStop(at, color);
      }
      c.fillStyle = dark;
      c.fillRect(sx(65), sy(-8.5), 85 * scale, 5.6 * scale);
      for (let i = 0; i < 26; i++) {
        const at = 66.5 + i * 3.2 + luck(i) * 1.5;
        c.fillStyle = i % 2 ? '#ffffff16' : '#1f303a24';
        c.beginPath();
        c.moveTo(sx(at), sy(-8.5));
        c.lineTo(sx(at + 1.5), sy(-8.5));
        c.lineTo(sx(at + 2 + luck(i * 3)), sy(y));
        c.lineTo(sx(at - 0.5), sy(y));
        c.fill();
      }
    }
  }

  /** Down in a lull, and up in a gust */
  private fall ({ c, sx, sy, scale, high, time, camera }: Place, { x, w, up, y }: Lift): void {
    const [top, tall] = [camera.y + 26, camera.y + 26 - y];
    c.fillStyle = '#b9cbd5a8'; // thin enough to see the rock through
    c.fillRect(sx(x - 0.3), 0, (w + 0.6) * scale, Math.min(high, sy(y)));
    const bottom = Math.min(high + 1, sy(y));
    for (let i = 0, at = x - 0.5; at < x + w; i++) { // ropes of it, of all widths
      const wide = Math.min(x + w + 0.5 - at, 1.1 + luck(i * 3 + x) * 2.6);
      c.fillStyle = ['#e3ecf1d8', '#d0dfe7d0', '#f1f6f8e0'][i % 3];
      c.beginPath();
      c.moveTo(sx(at), -1);
      c.lineTo(sx(at + wide), -1);
      for (let up = Math.ceil((camera.y + 24) / 4) * 4; up > y; up -= 4) {
        c.lineTo(sx(at + wide + 0.22 * Math.sin(up + i * 2)), sy(up));
      }
      c.lineTo(sx(at + wide), bottom);
      c.lineTo(sx(at), bottom);
      for (let up = Math.ceil(y / 4) * 4 + 4; up < camera.y + 26; up += 4) {
        c.lineTo(sx(at + 0.22 * Math.sin(up * 1.3 + i)), sy(up));
      }
      c.fill();
      at += wide + 0.15 + luck(i * 7 + x) * 0.7;
    }
    const ride = blown(time, up * 0.75, -21);
    const wind = windAt(time - 0.5);
    for (const [color, count, wider, share] of [['#8faabac0', 3.4, 0.2, 0.8], ['#ffffff', 5, 0.17, 1]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < w * count; i++) {
        const long = 3 + luck(i * 3 + count) * 5;
        const at = x + 0.2 + luck(i * 7 + count) * (w - 0.4);
        const low = wrap(luck(i * 11 + count) * 70 + ride * share * (0.85 + 0.3 * luck(i)), camera.y - 24, 70);
        const [a, b] = [Math.max(y, low), Math.min(top, low + long)];
        if (b <= a) {
          continue;
        }
        const bend = 0.5 * Math.max(0, wind) * Math.sin(low * 0.3 + i); // it wavers on the way up
        const r = wider * (0.5 + luck(i * 13));
        c.moveTo(sx(at), sy(a));
        c.quadraticCurveTo(sx(at + r + bend), sy((a + b) / 2), sx(at + bend * 0.5), sy(b));
        c.quadraticCurveTo(sx(at - r + bend), sy((a + b) / 2), sx(at), sy(a));
      }
      c.fill();
    }
    if (tall > 0 && wind > 0) { // torn off to the side as it's blown
      c.fillStyle = `rgb(255 255 255 / ${0.7 * wind})`;
      c.beginPath();
      for (let i = 0; i < 46; i++) {
        const rose = wrap(luck(i * 17) * 44 + time * (up * 0.6 + luck(i) * 6), camera.y - 20, 44);
        if (rose < y) {
          continue;
        }
        const at = x + w * luck(i * 19) + 1.6 * Math.sin(rose * 0.4 + i) + (luck(i * 23) > 0.7 ? w * 0.18 : 0);
        const r = (0.07 + luck(i * 29) * 0.17) * scale;
        c.moveTo(sx(at) + r, sy(rose));
        c.arc(sx(at), sy(rose), r, 0, Math.PI * 2);
      }
      c.fill();
    }
  }

  /** Where it lands: boiling white in a lull, and nearly nothing in a gust */
  private spray ({ c, sx, sy, scale, time }: Place, { x, w, y }: Lift): void {
    const force = 0.5 - 0.5 * windAt(time - 0.5);
    this.fog(c, sx(x + w / 2), sy(y + 0.8 + force), (w * 0.72 + 2) * scale, (1.1 + 2 * force) * scale, 0.35 + 0.4 * force);
    if (force < 0.05) {
      return;
    }
    for (const [color, size, offset] of [['#c9d9e1c0', 1.15, 0.5], ['#ffffffe0', 0.85, 0]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (let at = -0.6 + offset, i = 0; at < w + 0.6; at += 0.9, i++) {
        const r = size * force * (0.45 + 0.35 * Math.abs(Math.sin(time * (5 + luck(i) * 4) + i * 2)));
        c.moveTo(sx(x + at) + r * scale, sy(y - 0.1));
        c.ellipse(sx(x + at), sy(y - 0.1), r * scale, r * 0.9 * scale, 0, Math.PI, 0);
      }
      c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < w * 1.6; i++) { // and drops thrown up from it
      const turn = time * 1.5 + luck(i * 3) * 5;
      const [age, n] = [turn % 1, Math.floor(turn)];
      const [dx, dy] = [(luck(i + n) - 0.5) * 5, 4 + luck(i * 5 + n) * 5];
      const r = (0.06 + 0.08 * luck(i)) * force * scale;
      const [px, py] = [x + luck(i * 7 + n) * w + dx * age * 0.7, y + dy * age - 9 * age * age];
      if (py > y) {
        c.moveTo(sx(px) + r, sy(py));
        c.arc(sx(px), sy(py), r, 0, Math.PI * 2);
      }
    }
    c.fill();
  }

  private box (place: Place, box: Box, course: Course): void {
    const { c, sx, sy, scale, high, camera } = place;
    const { x, y, w, h } = box;
    const top = y + h;
    if (h > 100) { // the ends
      const start = x < 100;
      const edge = start ? x + w : x;
      const way = start ? -1 : 1;
      c.fillStyle = '#3f5a50';
      c.fillRect(start ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = Math.floor((camera.y - 16) / 1.7) * 1.7; up < camera.y + 20; up += 1.7) {
        fern(c, sx(edge + way * 0.3), sy(up), (2 + luck(up)) * scale, '#2f6045', luck(up + 2) > 0.5 ? '#8fbf5f' : '#6ea257');
      }
    } else if (h === 1.3) {
      post(place, x, y, w, h);
    } else if (h === 0.6) { // trunks that came down in the last storm, and jammed
      bough(place, x, y, w, h);
    } else if (h === 1.5) {
      this.rock(place, box);
    } else {
      this.cliff(place, box, top, course);
    }
  }

  /** Worn round, black with wet, and slippery green on top */
  private rock ({ c, sx, sy, scale }: Place, { x, y, w, h }: Box): void {
    const top = y + h;
    for (const [color, from, to, drop] of [['#3a474e', 0, 1, 0], ['#5b6b73', 0, 0.5, 0.2], ['#2d383f', 0.74, 1, 0.3]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + from * w), sy(top - 0.25 - drop));
      c.lineTo(sx(x + from * w + 0.25), sy(top - drop * 0.6));
      c.lineTo(sx(x + to * w - 0.25), sy(top - drop * 0.6));
      c.lineTo(sx(x + to * w), sy(top - 0.25 - drop));
      c.lineTo(sx(x + to * w + (to === 1 ? 4.5 : -0.6)), sy(y - 16));
      c.lineTo(sx(x + from * w - (from === 0 ? 4.5 : -0.6)), sy(y - 16));
      c.fill();
    }
    const murk = c.createLinearGradient(0, sy(y), 0, sy(y - 8)); // the water takes it
    murk.addColorStop(0, 'rgb(88 106 118 / 0.15)');
    murk.addColorStop(1, 'rgb(58 78 90 / 1)');
    c.fillStyle = murk;
    c.fillRect(sx(x - 4.6), sy(y + 1), (w + 9.2) * scale, 17 * scale);
    this.moss({ c, sx, sy, scale }, x, top, w);
  }

  private moss ({ c, sx, sy, scale }: Pick<Place, 'c' | 'sx' | 'sy' | 'scale'>, x: number, top: number, w: number): void {
    for (const [color, deep, size] of [['#3f7347', 0.34, 1], ['#86b957', 0.16, 0.7]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x), sy(top));
      c.lineTo(sx(x + w), sy(top));
      for (let at = w; at > 0; at -= 0.8) {
        const drop = deep + size * 0.5 * luck(Math.round((x + at) * 10)) ** 2;
        c.quadraticCurveTo(sx(x + at - 0.1), sy(top - drop), sx(x + Math.max(0, at - 0.8)), sy(top - deep * 0.7));
      }
      c.fill();
    }
    c.fillStyle = '#f3fbf5b0'; // wet
    for (let at = 0.5; at < w - 1; at += 2.1) {
      c.fillRect(sx(x + at + luck(x + at) * 0.6), sy(top - 0.04), (0.5 + luck(at) * 0.8) * scale, 0.06 * scale);
    }
  }

  /** A shelf, or the overhang: folded rock with water running down it, and ferns along the bottom */
  private cliff ({ c, sx, sy, scale, left, right, camera, time }: Place, { x, y, w, h }: Box, top: number, course: Course): void {
    const [a, b] = [Math.max(x, left - 4), Math.min(x + w, right + 4)];
    if (a >= b) {
      return;
    }
    const ceiling = Math.min(top, camera.y + 30);
    c.fillStyle = '#52626a';
    c.fillRect(sx(a), sy(ceiling), (b - a) * scale, (ceiling - y) * scale);
    c.save();
    c.beginPath();
    c.rect(sx(a), sy(ceiling), (b - a) * scale, (ceiling - y) * scale);
    c.clip();
    for (let i = Math.floor((a - 4) / 2.4); i * 2.4 < b + 2; i++) {
      const at = i * 2.4 + luck(i) * 1.3;
      c.fillStyle = ['#63757e', '#44535b', '#5a6b73', '#3d4b53'][Math.abs(i) % 4];
      c.beginPath();
      const lean = 1.2 + luck(i * 3);
      c.moveTo(sx(at), sy(ceiling));
      c.lineTo(sx(at + 0.9 + luck(i * 5)), sy(ceiling));
      for (let up = Math.floor(ceiling / 7) * 7; up > y - 7; up -= 7) {
        c.lineTo(sx(at + 0.9 + luck(i * 5) + lean * luck(i + up)), sy(up));
      }
      c.lineTo(sx(at + 0.4), sy(y));
      for (let up = Math.ceil(y / 7) * 7; up < ceiling; up += 7) {
        c.lineTo(sx(at + lean * luck(i + up) * 0.9), sy(up));
      }
      c.fill();
    }
    for (let i = Math.floor((a - 2) / 5.3); i * 5.3 < b; i++) { // trickles
      const at = i * 5.3 + luck(i * 3) * 4;
      c.fillStyle = '#dbe8ee78';
      c.fillRect(sx(at), sy(ceiling), (0.1 + luck(i) * 0.16) * scale, (ceiling - y) * scale);
      c.fillStyle = '#ffffffc0';
      for (let k = 0; k < 5; k++) {
        c.fillRect(sx(at), sy(wrap(luck(i + k * 3) * 40 - time * 13, camera.y - 18, 40)), 0.12 * scale, 1.5 * scale);
      }
    }
    for (let i = Math.floor((a - 2) / 4.1); i * 4.1 < b; i++) { // bush on its ledges
      const [at, up] = [i * 4.1 + luck(i * 5) * 3, wrap(luck(i * 7) * 50, y + 2, Math.max(4, Math.min(top, 60) - y - 3))];
      c.fillStyle = '#3f6e4c';
      c.beginPath();
      c.ellipse(sx(at), sy(up), 1.3 * scale, 0.5 * scale, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#6a9c56';
      c.beginPath();
      c.ellipse(sx(at - 0.2), sy(up + 0.15), 0.9 * scale, 0.28 * scale, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    c.fillStyle = '#35434b';
    c.fillRect(sx(a), sy(y + 0.3), (b - a) * scale, 0.3 * scale);
    for (let i = Math.ceil((a + 0.3) / 1.5); i * 1.5 < b - 0.3; i++) { // what hangs from it, thin enough to see she can pass
      const at = i * 1.5;
      const long = 0.3 + luck(i * 9) * 0.55;
      c.fillStyle = i % 2 ? '#4f8a50' : '#7aae58';
      c.beginPath();
      c.moveTo(sx(at - 0.28), sy(y + 0.1));
      c.quadraticCurveTo(sx(at - 0.05), sy(y - long * 0.4), sx(at), sy(y - long));
      c.quadraticCurveTo(sx(at + 0.1), sy(y - long * 0.4), sx(at + 0.28), sy(y + 0.1));
      c.fill();
      if (i % 3 === 0) { // and drips off the end
        const fell = (time * 1.1 + luck(i)) % 1;
        c.fillStyle = '#eef6f9';
        c.beginPath();
        c.ellipse(sx(at), sy(y - long - fell * fell * 9), 0.06 * scale, 0.14 * scale, 0, 0, Math.PI * 2);
        if (y - long - fell * fell * 9 > (poolAt(course, at) ?? groundAt(course, at) ?? { y: y - 5 }).y) {
          c.fill();
        }
      }
    }
    if (h < 40) {
      this.moss({ c, sx, sy, scale }, x, top, w);
    }
  }

  /** Forest on its way down the cliff, in pieces */
  private turf ({ c, sx, sy, scale, time }: Place, { x, y, w, h }: Box, give: number, broke: number | undefined): void {
    const age = broke === undefined ? 0 : Math.max(0, time - broke);
    const shake = give > 0 && broke === undefined ? 0.07 * give * Math.sin(time * 60) : 0;
    c.save();
    c.translate(sx(x + w / 2 + shake), sy(y + h - 14 * age * age));
    c.rotate(age * (luck(x) - 0.3) * 1.2);
    c.scale(scale, scale);
    const small = luck(x * 3) > 0.45;
    const [dx, tall] = [(luck(x) - 0.5) * 2.6, 2.2 + luck(x * 5) * 1.8];
    if (small) {
      ponga(c, dx, 0.15, tall * 0.8, '#2f6045', '#8fbf5f', '#4a3d36');
    } else {
      tree(c, dx, 0.15, tall, GREENS);
    }
    c.fillStyle = '#4b3c33';
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.lineTo(w / 2, 0);
    for (let i = 10; i >= 0; i--) {
      c.lineTo(-w / 2 + w * i / 10, h * (0.55 + 0.75 * luck(i + x) * Math.sin(Math.PI * i / 10) + 0.1));
    }
    c.fill();
    c.strokeStyle = '#6d5646'; // roots, in the air
    c.lineWidth = 0.08;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const at = -w / 2 + 0.5 + i * 0.8;
      c.moveTo(at, 0.5);
      c.quadraticCurveTo(at + 0.1, 1.2, at + (luck(i + x) - 0.5), 1.3 + luck(i * 3 + x) * 0.8);
    }
    c.stroke();
    this.moss({ c, sx: (at) => at, sy: (up) => -up, scale: 1 }, -w / 2, 0, w);
    c.restore();
  }

  /** Wind that she can ride, along the ridge */
  private blow ({ c, sx, sy, scale, time, camera }: Place, { x, y, w, h, along = 0 }: Lift): void {
    const wind = windAt(time - 0.5);
    if (wind <= 0) {
      return;
    }
    c.strokeStyle = `rgb(250 250 252 / ${0.6 * wind})`;
    c.lineWidth = 0.09 * scale;
    c.beginPath();
    for (let i = 0; i < w * 0.7; i++) {
      const at = x + (luck(i * 3) * w + time * along * 4) % w;
      const up = wrap(luck(i * 7) * h + time * 7, Math.max(y, camera.y - 16), Math.min(h, 34));
      c.moveTo(sx(at), sy(up));
      c.quadraticCurveTo(sx(at + 0.3 * along + 0.2), sy(up + 0.3), sx(at + 0.5 * along + 0.1), sy(up + (along > 0 ? 1.2 : 2.6)));
    }
    c.stroke();
  }

  private growth ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    const clearOf = (x: number, by: number): number | undefined => { // how high the ground is, if there's room there under the sky
      const at = [x - by, x, x + by].map((near) => groundAt(course, near)?.y);
      const roofed = course.boxes.some((box) => box.h < 100 && x > box.x - by - 1 && x < box.x + box.w + by + 1 && box.y > FIORD + 3 && box.h !== 1.3);
      return roofed || at.some((y) => y === undefined) ? undefined : Math.min(...at as number[]);
    };
    for (const [x, tall, kind] of [[4, 7, 0], [10, 5, 1], [15, 8.5, 0], [22, 5.6, 1], [28, 7.5, 0], [40, 4.6, 1], [46, 6, 0]]) {
      this.plant(c, sx(x), sy(-0.2), tall * scale, kind);
    }
    for (let i = Math.floor((left - 8) / 9); i * 9 < right + 8; i++) {
      const x = i * 9 + luck(i) * 5;
      const y = x > 768 && x < BARE - 8 ? clearOf(x, 1) : undefined;
      if (y !== undefined) { // smaller, the higher up
        this.plant(c, sx(x), sy(y - 0.2), (4.2 + luck(i * 3) * 4.5) * (1 - 0.45 * part(x, 900, BARE)) * scale, luck(i * 7) > 0.5 ? 1 : 0);
      }
    }
    for (let i = Math.floor(left / 1.7); i * 1.7 < right + 2; i++) {
      const x = i * 1.7 + luck(i) * 1.1;
      const y = x > 1 && x < BARE ? groundAt(course, x)?.y : undefined;
      if (y !== undefined && groundAt(course, x + 0.8) && groundAt(course, x - 0.8) && luck(i * 3) < 0.7) {
        fern(c, sx(x), sy(y), (0.6 + luck(i * 5) * 0.7) * scale, '#3f7347', '#9ccb66', true);
      }
    }
    for (let i = Math.floor(left / 0.9); i * 0.9 < right + 1; i++) {
      const x = i * 0.9 + luck(i) * 0.6;
      const y = groundAt(course, x)?.y;
      if (y === undefined || !groundAt(course, x + 0.6) || !groundAt(course, x - 0.6)) {
        continue;
      }
      if (x > 760.5 && x < 826 || x > BARE && luck(i * 11) < 0.45 - 0.3 * part(x, 1430, 1460)) { // wet stones
        const r = (0.1 + luck(i * 3) ** 2 * (x > BARE ? 0.5 : 0.24)) * scale;
        for (const [color, size] of [['#6c7379', 1], ['#c6cacb', 0.6]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(sx(x) - (1 - size) * r * 0.5, sy(y) - r * 0.2 - (1 - size) * r * 0.4, r * 1.35 * size, r * 0.8 * size, 0, 0, Math.PI * 2);
          c.fill();
        }
      } else if (x > 1425 && luck(i * 13) < 0.75) { // tussock, laid over by each gust
        const size = (0.5 + luck(i * 5) * 0.55) * scale;
        const lean = 0.3 + 0.35 * windAt(time) + 0.07 * Math.sin(time * 6 + x);
        const [px, py] = [sx(x), sy(y - 0.08)];
        c.fillStyle = ['#d9be62', '#b39a4a', '#c8ad55'][Math.abs(i) % 3];
        c.beginPath();
        for (let k = -2; k <= 2; k++) {
          c.moveTo(px - size * 0.14, py);
          c.quadraticCurveTo(px + k * size * 0.2, py - size * 0.7, px + size * (k * 0.32 + lean), py - size * (1 - Math.abs(k) * 0.17));
          c.quadraticCurveTo(px + size * (k * 0.2 + 0.1), py - size * 0.5, px + size * 0.14, py);
        }
        c.fill();
      }
    }
  }

  private plant (c: CanvasRenderingContext2D, x: number, y: number, tall: number, kind: number): void {
    if (x < -tall || x > c.canvas.width + tall) {
      return;
    }
    if (kind === 0) {
      tree(c, x, y, tall, GREENS);
    } else {
      ponga(c, x, y, tall, '#2f6045', '#8fbf5f', '#4a3d36');
    }
  }

  /** Under boulders, on the shoulder of the mountain and well short of the top */
  private home ({ c, sx, sy, left, right }: Place, course: Course): void {
    const x = (course.chase?.den ?? 0) + 2;
    if (x < left - 8 || x > right + 8) {
      return;
    }
    const foot = groundAt(course, x)?.y ?? 0;
    const shape = (color: string, points: readonly Point[]): void => {
      c.fillStyle = color;
      c.beginPath();
      for (const [dx, up] of points) {
        c.lineTo(sx(x + dx), sy(foot + up));
      }
      c.fill();
    };
    shape('#5b6870', [[-4.4, 0], [-4.7, 1.5], [-3.5, 2.7], [-1.7, 2.3], [-1.2, 0]]);
    shape('#8b989d', [[-4.7, 1.5], [-3.5, 2.7], [-1.7, 2.3], [-2.9, 1.7]]);
    shape('#4f5b63', [[1.3, 0], [1.5, 2.2], [3.4, 2.8], [5.2, 1.6], [5, 0]]);
    shape('#7f8c92', [[1.5, 2.2], [3.4, 2.8], [5.2, 1.6], [3.1, 1.8]]);
    shape('#231d1f', [[-1.5, 0], [-1.7, 1.6], [-0.4, 2.3], [1.3, 2.2], [1.6, 0]]);
    shape('#66747b', [[-3.1, 2.3], [-2.4, 3.9], [0.6, 4.6], [3.2, 3.7], [3.6, 2.5], [1.2, 2]]);
    shape('#9aa6a9', [[-2.4, 3.9], [0.6, 4.6], [3.2, 3.7], [0.4, 3.6]]);
  }
}
