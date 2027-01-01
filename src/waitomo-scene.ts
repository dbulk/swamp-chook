import { WAITOMO_LOW as LOW } from './north.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bough, bush, fern, hill, kauri, mist, ponga, strata, tree, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, lineAt, type Box, type Course } from './world.ts';

const MOUTH = 90; // where the cave begins
const DEEP = { from: 345, to: 400 }; // the squeeze, where the gold light gives out
const OUT = 775;
const DROP = 405;
const HOLLOW = { from: 436, to: 447 }; // where daylight falls in from above

const GRASS = ['#bbd866', '#6ea451', '#9aa19a', '#7f8985', '#67736f']; // over limestone
const GROUND: Zones = [
  [-99, GRASS],
  [MOUTH + 8, ['#ffefc4', '#cf9f66', '#ad7b4e', '#8a5f41', '#6b4937']],
  [DEEP.to - 20, ['#c9f3e4', '#4a8f92', '#35727c', '#285a67', '#1e4755']],
  [OUT - 12, GRASS]
];
const ROOF: Zones = [
  [-99, ['#a8afa8', '#8c958f', '#78837f', '#67736f', '#57635f']],
  [MOUTH + 12, ['#e9bd7c', '#b9824f', '#996843', '#7b5239', '#604130']],
  [DEEP.to - 32, ['#3f8288', '#2c636e', '#214f5c', '#193f4c', '#13323e']]
];

/** A column, where a stalactite has met the floor, lit from the left */
function column (c: CanvasRenderingContext2D, x: number, top: number, foot: number, wide: number, [light, mid, dark]: readonly [string, string, string]): void {
  const waist = top + (foot - top) * 0.58;
  for (const [color, from, to] of [[mid, -1, 1], [dark, 0.25, 1], [light, -1, -0.5]] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + from * wide, top);
    c.bezierCurveTo(x + from * wide * 0.7, top + (waist - top) * 0.5, x + from * wide * 0.36, waist - (waist - top) * 0.3, x + from * wide * 0.34, waist);
    c.bezierCurveTo(x + from * wide * 0.4, waist + (foot - waist) * 0.5, x + from * wide * 0.9, foot - (foot - waist) * 0.2, x + from * wide * 1.15, foot);
    c.lineTo(x + to * wide * 1.15, foot);
    c.bezierCurveTo(x + to * wide * 0.9, foot - (foot - waist) * 0.2, x + to * wide * 0.4, waist + (foot - waist) * 0.5, x + to * wide * 0.34, waist);
    c.bezierCurveTo(x + to * wide * 0.36, waist - (waist - top) * 0.3, x + to * wide * 0.7, top + (waist - top) * 0.5, x + to * wide, top);
    c.fill();
  }
}

/** A row of stalactites, or of stalagmites if `way` is -1 */
function drips (c: CanvasRenderingContext2D, from: number, wide: number, y: number, long: number, color: string, random: () => number, way = 1): void {
  const all = Array.from({ length: Math.ceil(wide / (long * 0.42)) }, () => [random(), random()]);
  around(c, () => {
    c.fillStyle = color;
    c.beginPath();
    all.forEach(([much, shift], i) => {
      const x = from + (i + shift * 0.5) * long * 0.42;
      const [w, l] = [long * (0.16 + much * 0.16), long * (0.25 + much * much * 0.75)];
      c.moveTo(x - w, y - way * long * 0.1);
      c.quadraticCurveTo(x - w * 0.3, y + way * l * 0.3, x, y + way * l);
      c.quadraticCurveTo(x + w * 0.3, y + way * l * 0.3, x + w, y - way * long * 0.1);
    });
    c.fill();
  });
}

interface Light { wall: readonly string[]; glow: string; far: readonly [string, string, string]; mid: readonly [string, string, string]; near: readonly [string, string, string]; haze: readonly [number, number, number]; worms: boolean }

/** A cave going back a long way, the same shape by either light */
const cave = ({ wall, glow, far, mid, near, haze, worms }: Light): readonly Layer[] => [
  { far: 0.05, top: -0.15, high: 1.25, below: wall[3], paint: (c, wide, high) => {
    const random = seeded(101);
    const light = c.createLinearGradient(0, 0, 0, high);
    wall.forEach((color, i) => { light.addColorStop([0, 0.34, 0.66, 1][i], color); });
    c.fillStyle = light;
    c.fillRect(0, 0, wide, high);
    for (let i = 0; i < 4; i++) { // chambers further in, with light in them
      const [x, y, r] = [wide * (i + 0.2 + random() * 0.5) / 4, high * (0.5 + random() * 0.14), high * (0.2 + random() * 0.14)];
      around(c, () => {
        const shine = c.createRadialGradient(x, y, 0, x, y, r);
        shine.addColorStop(0, glow);
        shine.addColorStop(0.45, `${glow}a0`);
        shine.addColorStop(1, `${glow}00`);
        c.fillStyle = shine;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
    for (let i = 0; i < 11; i++) {
      const [x, w] = [wide * (i + random() * 0.7) / 11, high * (0.02 + random() * 0.035)];
      around(c, () => { column(c, x, high * 0.1, high * 0.8, w, far); });
    }
    c.fillStyle = far[1];
    c.fillRect(0, 0, wide, high * 0.18);
    drips(c, 0, wide, high * 0.18, high * 0.16, far[1], random);
    bush(c, 0, high * 0.82, wide, high * 0.07, far[1], random);
    if (worms) { // the roof of stars
      for (let i = 0; i < 900; i++) {
        const [x, up, r] = [random() * wide, random(), random()];
        const y = high * (0.02 + 0.44 * up ** 1.5 * (0.7 + 0.3 * Math.sin(x / wide * Math.PI * 6)));
        c.fillStyle = r > 0.9 ? '#eafffa' : r > 0.5 ? '#9af5e4' : '#5fdccf90';
        c.beginPath();
        c.arc(x, y, high * (0.0012 + r * r * 0.0026), 0, Math.PI * 2);
        c.fill();
      }
    }
  } },
  { far: 0.14, top: -0.15, high: 1.25, below: mid[1], paint: (c, wide, high) => {
    const random = seeded(103);
    for (const [at, w] of [[0.06, 0.07], [0.27, 0.045], [0.36, 0.085], [0.58, 0.05], [0.8, 0.075], [0.88, 0.04]]) {
      around(c, () => { column(c, wide * at, high * 0.05, high * 0.86, high * w, mid); });
    }
    c.fillStyle = mid[1];
    c.fillRect(0, 0, wide, high * 0.1);
    drips(c, 0, wide, high * 0.1, high * 0.22, mid[1], random);
    drips(c, 0, wide, high * 0.86, high * 0.1, mid[1], random, -1);
    c.fillRect(0, high * 0.85, wide, high);
    mist(c, wide, high * 0.4, high, haze, 0.55);
  } },
  { far: 0.3, top: -0.15, high: 1.35, below: near[1], paint: (c, wide, high) => {
    const random = seeded(107);
    for (const [at, w] of [[0.16, 0.11], [0.52, 0.075], [0.76, 0.13]]) {
      around(c, () => { column(c, wide * at, -high * 0.05, high * 0.86, high * w, near); });
    }
    for (let i = 0; i < 8; i++) { // mounds that the drips have built up
      hill(c, wide * (i + random() * 0.6) / 8, high * 0.86, high * (0.07 + random() * 0.12), high * (0.05 + random() * 0.13), near[0], near[1], random() - 0.5);
    }
    drips(c, 0, wide, high * 0.02, high * 0.2, near[1], random);
    c.fillStyle = near[1];
    c.fillRect(0, high * 0.85, wide, high);
    mist(c, wide, high * 0.35, high, haze, 0.4);
  } }
];

const GOLD = cave({ wall: ['#c98a4a', '#eebd72', '#fde6ac', '#dda55e'], glow: '#fff8dc', far: ['#f0c680', '#e6b46c', '#dba45d'], mid: ['#ebba75', '#d89f5b', '#c98d4d'], near: ['#dea566', '#c68950', '#b27643'], haze: [255, 233, 180], worms: false });
const BLUE = cave({ wall: ['#153f50', '#2c7480', '#7cc4bd', '#5aa9a8'], glow: '#c9f5e2', far: ['#4d9a9f', '#3c848d', '#33757f'], mid: ['#4f9fa2', '#3b858c', '#30737c'], near: ['#4b979a', '#377a82', '#2c6873'], haze: [150, 220, 205], worms: true });

const COUNTRY: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.6, paint: (c, wide, high) => {
    const random = seeded(109);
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
  } },
  { far: 0.06, top: 0.36, high: 0.34, below: '#a8c987', paint: (c, wide, high) => {
    const random = seeded(113);
    for (let i = 0; i < 8; i++) {
      hill(c, wide * (i + random() * 0.7) / 8, high * 0.8, wide * (0.1 + random() * 0.1), high * (0.3 + random() * 0.3), '#b4d1ae', '#9fc3a8', random() - 0.5);
    }
    for (let i = 0; i < 7; i++) {
      const [x, w, h] = [wide * (i + 0.3 + random() * 0.6) / 7, wide * (0.1 + random() * 0.08), high * (0.18 + random() * 0.22)];
      hill(c, x, high * 0.86, w, h, '#c3da86', '#a5c67b', random() - 0.5);
      bush(c, x - w * 0.1, high * 0.86 - h * 0.5, w * 0.6, high * 0.1, '#88b07f', random);
    }
    c.fillStyle = '#b3d07c';
    c.fillRect(0, high * 0.84, wide, high);
    mist(c, wide, high * 0.3, high, [238, 244, 222], 0.5);
  } },
  { far: 0.26, top: 0.48, high: 0.7, below: '#98bb60', paint: (c, wide, high) => { // gray limestone standing out of the paddocks
    const random = seeded(127);
    const foot = high * 0.44;
    for (const [at, size] of [[0.04, 0.3], [0.2, 0.2], [0.3, 0.36], [0.53, 0.26], [0.62, 0.17], [0.78, 0.38], [0.92, 0.22]]) {
      const [x, tall] = [wide * at, high * size];
      tree(c, x - tall * 0.55, foot, tall * 1.05, ['#b6c98a', '#9ab57c', '#86a374', '#9b9280']);
      const stones = Array.from({ length: 5 }, (_, i) => [x + (i - 2) * tall * 0.36 + random() * tall * 0.1, tall * (0.42 + random() * 0.42) * (1 - Math.abs(i - 2) * 0.16), tall * (0.22 + random() * 0.06)]);
      around(c, () => {
        for (const [sx, h, w] of stones) {
          for (const [color, a, b] of [['#b9beb5', -1, 1], ['#a3aaa3', 0.15, 1], ['#cdd0c4', -1, -0.55]] as const) {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(sx + a * w, foot + high * 0.01);
            c.bezierCurveTo(sx + a * w * 1.1, foot - h * 0.5, sx + a * w * 0.95, foot - h * 0.9, sx + a * w * 0.55, foot - h);
            c.lineTo(sx + b * w * 0.55, foot - h);
            c.bezierCurveTo(sx + b * w * 0.95, foot - h * 0.9, sx + b * w * 1.1, foot - h * 0.5, sx + b * w, foot + high * 0.01);
            c.fill();
          }
          c.strokeStyle = '#8f978f';
          c.lineWidth = high * 0.004;
          c.beginPath();
          for (const share of [0.28, 0.5, 0.7]) { // it's laid down in beds
            c.moveTo(sx - w * 0.95, foot - h * share);
            c.quadraticCurveTo(sx, foot - h * (share - 0.05), sx + w * 0.9, foot - h * (share + 0.02));
          }
          c.stroke();
        }
      });
      for (const [sx, h] of stones) {
        fern(c, sx, foot - h, tall * 0.16, '#86a86b', '#a5c17c', true);
      }
    }
    c.fillStyle = '#a9c96b';
    c.beginPath();
    c.moveTo(0, high);
    for (let x = 0; x <= wide; x += wide / 100) {
      c.lineTo(x, foot - high * 0.015 * Math.sin(x / wide * Math.PI * 8));
    }
    c.lineTo(wide, high);
    c.fill();
    mist(c, wide, high * 0.2, high, [238, 244, 222], 0.25);
  } }
];

const into = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));
const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;

/** In from a bright morning, by gold light and then by glowworms, and out the far side */
export class WaitomoScene implements Scene {
  private readonly country = new Backdrop(COUNTRY);
  private readonly gold = new Backdrop(GOLD);
  private readonly blue = new Backdrop(BLUE);

  back (place: Place): void {
    const { c, sx, sy, scale, wide, high, camera, thief } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, '#8cc9e2');
    sky.addColorStop(1, '#eef4df');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const [from, to] = [Math.max(0, sx(MOUTH)), Math.min(wide, sx(OUT - 5))];
    if (from > 0 || to < wide) {
      this.country.draw(place);
    }
    if (from >= to) {
      return;
    }
    c.save();
    c.beginPath();
    c.rect(from, 0, to - from, high);
    c.clip();
    const deep = into(camera.x, DEEP.from, DEEP.to);
    this.gold.draw(place, deep < 1 ? 1 : 0);
    this.blue.draw(place, deep);
    for (const [at, way] of [[MOUTH, 1], [OUT - 5, -1]]) { // daylight, coming a little way in
      const day = c.createLinearGradient(sx(at), 0, sx(at + way * 55), 0);
      day.addColorStop(0, '#fbf8e4b0');
      day.addColorStop(1, '#fbf8e400');
      c.fillStyle = day;
      c.fillRect(Math.min(sx(at), sx(at + way * 55)), 0, 55 * scale, high);
    }
    c.fillStyle = `rgb(6 26 48 / ${0.36 * into(camera.x, 500, 610) * (1 - into(camera.x, 700, 760))})`; // darker, the further in
    c.fillRect(from, 0, to - from, high);
    for (const [color, grow] of [['#f4ffee50', 1], ['#f4ffee60', 0.55]] as const) { // one shaft of it, into the drop
      const [a, b] = [HOLLOW.from + 5.5 * (1 - grow), HOLLOW.to - 5.5 * (1 - grow)];
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(a), sy(12));
      c.lineTo(sx(b), sy(12));
      c.lineTo(sx(b + 20 * grow + 3), sy(LOW));
      c.lineTo(sx(a + 9), sy(LOW));
      c.fill();
    }
    if (thief && deep > 0) { // the egg is the only warm thing down here
      const [x, y, r] = [sx(thief.x + 0.5), sy(thief.y + 0.9), 4.5 * scale];
      const warm = c.createRadialGradient(x, y, 0, x, y, r);
      warm.addColorStop(0, '#ffe6a0d0');
      warm.addColorStop(0.4, '#ffdc9070');
      warm.addColorStop(1, '#ffdc9000');
      c.fillStyle = warm;
      c.globalAlpha = deep;
      c.fillRect(x - r, y - r, r * 2, r * 2);
      c.globalAlpha = 1;
    }
    c.restore();
  }

  water (x: number): string {
    return x > DEEP.to && x < OUT ? '#2f8c9a60' : '#4fb3b060';
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const { c, sx, sy, scale, left, right, high } = place;
    course.ground.slice(1).forEach((piece, i) => { // the gaps, and the beds of the pools
      const before = course.ground[i];
      const [[from, y0], [to, y1]] = [before[before.length - 1], piece[0]];
      if (to <= from || to < left || from > right) {
        return;
      }
      const [top, wet] = [Math.min(y0, y1), course.pools?.some(pool => pool.x === from)];
      const color = wet ? from > DEEP.to && from < OUT ? '#123e52' : '#1f5f6c' : from < DEEP.to ? '#4a2f26' : '#0d2a38';
      const shallow = from > DEEP.to && from < OUT ? '#3f9fa8' : '#6cc5bd';
      const deep = c.createLinearGradient(0, sy(top - (wet ? 0 : 0.5)), 0, sy(top - 4));
      deep.addColorStop(0, wet ? shallow : `${color}60`);
      deep.addColorStop(1, color);
      c.fillStyle = deep;
      c.fillRect(sx(from) - 1, sy(top - (wet ? 0.1 : 0.5)), (to - from) * scale + 2, high * 2);
    });
    this.trees(place, course);
    for (const line of course.roofs ?? []) {
      strata(place, line, ROOF, -1);
    }
    this.bluffs(place);
    for (const piece of course.ground) {
      strata(place, piece, GROUND);
    }
    c.fillStyle = '#c9f3e4'; // the edge of the drop, so the wall is plain to see
    c.fillRect(sx(DROP - 0.3), sy(-16), 0.3 * scale, 24 * scale);
    this.floor(place, course);
    this.fringe(place, course);
    for (const box of boxes) {
      if (box.x < right + 2 && box.x + box.w > left - 2) {
        this.box(place, course, box);
      }
    }
    for (const [x, y] of course.bouncers) {
      this.mushroom(place, x, y);
    }
    this.worms(place, course);
  }

  /** The rock the cave goes into and comes out of, which you run past on the way */
  private bluffs ({ c, sx, sy, scale, left, right, high }: Place): void {
    for (const [edge, way, foot] of [[MOUTH, 1, 0], [OUT - 5, -1, LOW]]) {
      if (edge < left - 14 || edge > right + 14) {
        continue;
      }
      const steps = Array.from({ length: 24 }, (_, i) => foot - 0.2 + i * 2.7);
      const outer = steps.map((y, i) => [edge - way * (4 + 2.2 * luck(i + edge) + 3.2 * Math.exp(-i * 0.8)), y]);
      const inner = steps.map((y, i) => [edge + way * (4.6 + 1.3 * luck(i * 3 + edge) + 1.6 * Math.exp(-i * 0.9)), y]);
      const face = (): void => { // worn into ledges, each overhanging a little
        c.beginPath();
        c.moveTo(sx(outer[0][0]), sy(foot - 0.2));
        for (const [side, lean] of [[outer, -way], [[...inner].reverse(), way]] as const) {
          side.forEach(([x, y], i) => {
            const [px, py] = side[Math.max(0, i - 1)];
            c.bezierCurveTo(sx(px + lean * 0.7), sy(py + (y - py) * 0.35), sx(x + lean * 0.9), sy(py + (y - py) * 0.75), sx(x), sy(y));
          });
        }
        c.closePath();
      };
      c.save();
      c.fillStyle = '#a3aaa3';
      face();
      c.fill();
      c.clip();
      const flute = (at: number, wide: number, color: string): void => { // grooves that rain has cut down it
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(edge + way * at), high + 1);
        for (let up = foot; up <= foot + 64; up += 4) {
          c.lineTo(sx(edge + way * (at + 0.35 * Math.sin(up * 0.55 + at))), sy(up));
        }
        for (let up = foot + 64; up >= foot; up -= 4) {
          c.lineTo(sx(edge + way * (at + wide + 0.35 * Math.sin(up * 0.4 + at * 2))), sy(up));
        }
        c.lineTo(sx(edge + way * (at + wide)), high + 1);
        c.fill();
      };
      flute(-12, 7.6, '#c6cabf');
      flute(-3.1, 0.5, '#8f978f');
      flute(-1.2, 1.1, '#b6bbb1');
      flute(1.1, 12, '#858e87');
      flute(3.6, 12, '#6c7670');
      c.strokeStyle = '#7f8882';
      c.lineWidth = 0.09 * scale;
      c.beginPath();
      steps.forEach((y, i) => { // and the beds it was laid down in, broken here and there
        const from = -8 + 3.5 * luck(i + 0.3);
        c.moveTo(sx(edge + way * from), sy(y));
        c.quadraticCurveTo(sx(edge + way * (from + 3)), sy(y + 0.35), sx(edge + way * (from + 4 + 5 * luck(i + 0.6))), sy(y + 0.1));
      });
      c.stroke();
      c.restore();
      outer.forEach(([x, y], i) => {
        if (i % 3 !== 2) {
          fern(c, sx(x + way * 0.5), sy(y), (1.2 + luck(i) * 1.1) * scale, '#5f9458', '#86b364', i === 0);
        }
      });
    }
  }

  /** Small things on the ground, the same ones every time */
  private floor ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 1.1); i < right / 1.1; i++) {
      const x = i * 1.1 + luck(i) * 0.7;
      const ground = groundAt(course, x);
      if (!ground || luck(i + 0.5) > 0.55) {
        continue;
      }
      if (x < MOUTH + 8 || x > OUT - 8) {
        if (luck(i + 0.2) > 0.7) {
          fern(c, sx(x), sy(ground.y - 0.1), 0.8 * scale, '#5f9458', '#86b364', true);
          continue;
        }
        c.fillStyle = luck(i + 0.3) > 0.5 ? '#bbd866' : '#86b857';
        c.beginPath();
        for (const lean of [-0.3, 0, 0.28]) {
          c.moveTo(sx(x - 0.07), sy(ground.y - 0.1));
          c.quadraticCurveTo(sx(x + lean * 0.3), sy(ground.y + 0.25), sx(x + lean), sy(ground.y + 0.42 - Math.abs(lean) * 0.4));
          c.lineTo(sx(x + 0.09), sy(ground.y - 0.1));
        }
        c.fill();
        continue;
      }
      const size = 0.16 + luck(i + 0.7) * 0.3; // little stumps of stone, too low to matter
      c.fillStyle = x < DEEP.to - 20 ? '#e0b276' : '#5fa6a5';
      c.beginPath();
      c.moveTo(sx(x - size * 0.8), sy(ground.y - 0.05));
      c.quadraticCurveTo(sx(x - size * 0.15), sy(ground.y + size * 0.4), sx(x), sy(ground.y + size));
      c.quadraticCurveTo(sx(x + size * 0.15), sy(ground.y + size * 0.4), sx(x + size * 0.8), sy(ground.y - 0.05));
      c.fill();
    }
  }

  /** Short stalactites all along the roof. Only the long ones can be hit, so these stay short. */
  private fringe ({ c, sx, sy, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 0.8); i < right / 0.8; i++) {
      const x = i * 0.8 + luck(i) * 0.5;
      const roof = course.roofs?.map(line => lineAt(line, x)).find(found => found !== undefined);
      if (!roof || x < MOUTH + 1) {
        continue;
      }
      const [w, long] = [0.14 + luck(i + 0.4) * 0.22, 0.2 + luck(i + 0.6) ** 2 * 0.65];
      c.fillStyle = x < DEEP.to - 32 ? luck(i) > 0.5 ? '#e9bd7c' : '#cf9a5f' : luck(i) > 0.5 ? '#3f8288' : '#346f78';
      c.beginPath();
      c.moveTo(sx(x - w), sy(roof.y + 0.12));
      c.quadraticCurveTo(sx(x - w * 0.2), sy(roof.y - long * 0.3), sx(x), sy(roof.y - long));
      c.quadraticCurveTo(sx(x + w * 0.2), sy(roof.y - long * 0.3), sx(x + w), sy(roof.y + 0.12));
      c.fill();
    }
  }

  private box (place: Place, course: Course, { x, y, w, h, soft }: Box): void {
    const { c, sx, sy, scale, high } = place;
    if (h === 400) { // the ends
      const out = x < 0 ? -1 : 1;
      c.fillStyle = '#4f8a58';
      c.fillRect(out < 0 ? sx(x + w - 30) : sx(x), 0, 30 * scale, high);
      for (let up = -32; up < 40; up += 2) {
        fern(c, sx(out < 0 ? x + w : x), sy(up), (2.2 + luck(up)) * scale, '#4f8a58', '#78ab62');
      }
      return;
    }
    if (h >= 60) { // rock, which the roof and the bluffs cover
      if (x === 470) {
        const [light, mid] = ['#3f8288', '#2c636e'];
        c.fillStyle = mid;
        c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
        c.fillStyle = light;
        c.fillRect(sx(x), sy(y + h), 0.3 * scale, h * scale);
      }
      return;
    }
    if (h === 0.6) {
      if (x > MOUTH && x < OUT) {
        this.shelf(place, x, y, w, h);
      } else {
        bough(place, x, y, w, h);
      }
      return;
    }
    const colors = x < MOUTH ? ['#cdd0c4', '#a9afa6', '#868f89'] : x < DEEP.to ? ['#d79a62', '#a3683f', '#78482f'] : ['#e2fff5', '#84cdc4', '#4b9a9c'];
    const [base, tip] = soft ? [y + h + 0.3, y] : [y - 0.1, y + h];
    const at = (share: number): number => sx(x + w * (0.5 + share));
    const along = (share: number): number => sy(base + (tip - base) * share);
    c.save();
    c.beginPath(); // about as wide as what you'd hit, to a round tip
    c.moveTo(at(-0.8), along(0));
    c.bezierCurveTo(at(-0.55), along(0.25), at(-0.5), along(0.6), at(-0.34), along(0.9));
    c.bezierCurveTo(at(-0.24), along(1.03), at(0.24), along(1.03), at(0.34), along(0.9));
    c.bezierCurveTo(at(0.5), along(0.6), at(0.55), along(0.25), at(0.8), along(0));
    c.clip();
    for (const [color, near, end] of [[colors[1], -0.8, -0.8], [colors[2], 0.3, 0.06], [colors[0], -0.9, -0.9]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(at(near), along(0));
      c.lineTo(at(end), along(1.05));
      const [b, a] = color === colors[0] ? [-0.18, -0.5] : [0.9, 0.9];
      c.lineTo(at(b), along(1.05));
      c.lineTo(at(a), along(0));
      c.fill();
    }
    c.restore();
    if (soft) { // glowworms at its tip, so it's never a surprise
      for (let i = 0; i < 9; i++) {
        this.worm(place, x + w * (0.28 + 0.44 * luck(i + x)), y + 0.2 + luck(i * 3 + x) * 1.5, i);
      }
    }
  }

  /** A shelf of flowstone, with drips under it */
  private shelf ({ c, sx, sy, scale }: Place, x: number, y: number, w: number, h: number): void {
    const [rim, body, drip] = x < DEEP.to ? ['#ffefc4', '#b9824f', '#996843'] : ['#c9f3e4', '#4a8f92', '#2c636e'];
    c.fillStyle = drip;
    c.beginPath();
    for (let at = 0.6; at < w - 0.3; at += 0.75) {
      const long = (0.3 + luck(x + at) * 1.1) * Math.min(1, at, w - at);
      c.moveTo(sx(x + at - 0.4), sy(y + 0.1));
      c.quadraticCurveTo(sx(x + at - 0.05), sy(y - long * 0.3), sx(x + at), sy(y - long));
      c.quadraticCurveTo(sx(x + at + 0.05), sy(y - long * 0.3), sx(x + at + 0.4), sy(y + 0.1));
    }
    c.fill();
    c.fillStyle = body;
    c.beginPath();
    c.roundRect(sx(x), sy(y + h), w * scale, h * scale, 0.28 * scale);
    c.fill();
    c.fillStyle = rim;
    c.beginPath();
    c.roundRect(sx(x), sy(y + h), w * scale, 0.22 * scale, 0.11 * scale);
    c.fill();
  }

  private worm ({ c, sx, sy, scale, time }: Place, x: number, y: number, i: number): void {
    const shine = 0.75 + 0.25 * Math.sin(time * 1.3 + i * 2.1);
    c.fillStyle = '#6ff0d81c';
    for (const size of [0.16, 0.25, 0.36]) {
      c.beginPath();
      c.arc(sx(x), sy(y), size * shine * scale, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = i % 4 ? '#8ff7e2' : '#effffb';
    c.beginPath();
    c.arc(sx(x), sy(y), 0.085 * shine * scale, 0, Math.PI * 2);
    c.fill();
  }

  /** On the roof and nowhere else, more of them the deeper you go */
  private worms (place: Place, course: Course): void {
    const { c, sx, sy, scale, left, right } = place;
    for (let i = Math.floor(Math.max(left, 220) / 0.36); i < Math.min(right, OUT - 14) / 0.36; i++) {
      const x = i * 0.36 + luck(i) * 0.3;
      if (luck(i + 0.9) > into(x, 215, 420) * 0.9 * (1 - into(x, 725, OUT - 14))) {
        continue;
      }
      const roof = course.roofs?.map(line => lineAt(line, x)).find(found => found !== undefined);
      if (!roof) {
        continue;
      }
      const y = roof.y + 0.75 * luck(i + 0.1) - 0.3;
      if (i % 2 && x > DEEP.to) { // the sticky threads they fish with
        c.fillStyle = '#b8fff060';
        c.fillRect(sx(x) - 0.5, sy(y), Math.max(1, 0.03 * scale), (0.5 + luck(i + 0.8) * 0.9) * scale);
      }
      this.worm(place, x, y, i);
    }
  }

  /** A werewere-kōkako, which is as blue as this, though not as big or as bouncy */
  private mushroom ({ c, sx, sy, left, right }: Place, x: number, y: number): void {
    if (x < left - 2 || x > right + 2) {
      return;
    }
    c.fillStyle = '#a9c8ea';
    c.beginPath();
    c.moveTo(sx(x - 0.2), sy(y - 0.1));
    c.quadraticCurveTo(sx(x - 0.12), sy(y + 0.4), sx(x - 0.17), sy(y + 0.7));
    c.lineTo(sx(x + 0.17), sy(y + 0.7));
    c.quadraticCurveTo(sx(x + 0.12), sy(y + 0.4), sx(x + 0.24), sy(y - 0.1));
    c.fill();
    for (const [color, from, to] of [['#4f86d6', -1, 1], ['#3a68b8', 0.3, 1], ['#86b4f0', -1, -0.55]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + from * 0.95), sy(y + 0.42));
      c.quadraticCurveTo(sx(x + from * 0.75), sy(y + 0.92), sx(x + from * 0.1), sy(y + 1.08));
      c.lineTo(sx(x + to * 0.1), sy(y + 1.08));
      c.quadraticCurveTo(sx(x + to * 0.75), sy(y + 0.92), sx(x + to * 0.95), sy(y + 0.42));
      c.quadraticCurveTo(sx(x + (from + to) / 2), sy(y + 0.56), sx(x + from * 0.95), sy(y + 0.42));
      c.fill();
    }
  }

  /** In the gorge at the end: what holds up the branches, and the hollow tree he lives in */
  private trees ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    if (right < 20) {
      tree(c, sx(18), sy(-0.1), 8 * scale, ['#a9c47b', '#86aa6b', '#6f9561', '#85765f']);
    }
    for (const { x, y, w, h } of course.boxes) {
      if (h === 0.6 && (x < MOUTH || x > OUT) && x < right + 6 && x + w > left - 6) {
        for (const share of [0.2, 0.8]) {
          ponga(c, sx(x + w * share), sy(LOW - 0.1), (y - LOW - 0.2) * scale, '#4f8452', '#6fa356', '#6b5445');
        }
      }
    }
    const x = (course.chase?.den ?? 0) + 2;
    if (x < right + 6) {
      const floor = LOW - 0.1;
      kauri(c, sx(x), sy(floor), -10, 6.4 * scale, ['#c4ac89', '#a58b6b', '#846c54']);
      for (const [color, w, h] of [['#6b543f', 1.75, 3.5], ['#2b2320', 1.4, 3.1]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(x - w), sy(floor));
        c.bezierCurveTo(sx(x - w * 1.1), sy(floor + h * 0.7), sx(x - w * 0.5), sy(floor + h), sx(x), sy(floor + h));
        c.bezierCurveTo(sx(x + w * 0.5), sy(floor + h), sx(x + w * 1.1), sy(floor + h * 0.7), sx(x + w), sy(floor));
        c.fill();
      }
      fern(c, sx(x - 3.6), sy(floor), 1.8 * scale, '#5f9458', '#86b364', true);
      fern(c, sx(x + 3.7), sy(floor), 2 * scale, '#5f9458', '#86b364', true);
    }
  }
}
