import type { Bird, Happening } from './bird.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bush, cabbageTree, fern, hill, kauri, mist, ponga, tree, type Layer, type Place, type Scene } from './scene.ts';
import { groundAt, moverAt, type Box, type Course } from './world.ts';

const HAZE = [243, 236, 208] as const;
const TREE = ['#b3c67e', '#93b073', '#7ea070', '#94866a'] as const; // pale enough not to hide anyone in front of them
const SHED = { left: 114, right: 150, floor: 0.1 };
const KUMARA = { from: 2, to: 29 }; // where the beds are
const SAND = 582; // where the dunes begin
const BUSH = { from: 336, to: 512 };
/** What the ground is made of, from where, and its bands from the top down */
const GROUND: readonly (readonly [from: number, colors: readonly string[]])[] = [
  [-99, ['#4b3145', '#5d3c50', '#4b3145', '#3f2a3e', '#352438']],
  [KUMARA.to + 1, ['#a9cf57', '#5d9a4c', '#3f7d4b', '#33694a', '#2a5846']],
  [BUSH.from, ['#c9a477', '#4d7c4b', '#3b6a48', '#305b45', '#274b3e']], // a boardwalk over the forest floor
  [BUSH.to, ['#a9cf57', '#5d9a4c', '#3f7d4b', '#33694a', '#2a5846']],
  [SAND, ['#fff0c0', '#ecd294', '#dcbb7c', '#cba66c', '#b9925f']]
];
/** How far a place has changed into the next, from 0 to 1 */
const into = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));

const SKY: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.62, paint: (c, wide, high) => { // long flat clouds, and the sun just up
    const random = seeded(5);
    c.fillStyle = '#fffbe8';
    c.beginPath();
    c.arc(wide * 0.235, high * 0.56, high * 0.105, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 9; i++) {
      const [x, y, long] = [wide * (i + random() * 0.6) / 9, high * (0.14 + 0.5 * random()), high * (0.28 + 0.35 * random())];
      around(c, () => {
        c.fillStyle = i % 3 === 0 ? '#fffdf0d0' : '#fffdf080';
        c.beginPath();
        for (let k = 0; k < 3; k++) {
          const [w, h] = [long * (1 - k * 0.24), high * 0.03];
          c.roundRect(x + long * [0, 0.16, -0.03][k], y - k * h * 0.8, w, h, h / 2);
        }
        c.fill();
      });
    }
  } }
];

const FARM: readonly Layer[] = [
  { far: 0.04, top: 0.36, high: 0.3, below: '#8fc3c0', paint: (c, wide, high) => { // ranges, then the inlet in front of them
    const random = seeded(11);
    for (let i = 0; i < 8; i++) {
      hill(c, wide * (i + random() * 0.7) / 8, high * 0.62, wide * (0.1 + random() * 0.1), high * (0.16 + random() * 0.34), '#a9cbc4', '#98bfbd', random() - 0.5);
    }
    for (let i = 0; i < 9; i++) {
      hill(c, wide * (i + 0.3 + random() * 0.6) / 9, high * 0.63, wide * (0.07 + random() * 0.09), high * (0.07 + random() * 0.14), i % 3 ? '#dccf98' : '#a3c0a0', '#86b3ae', random() - 0.5);
    }
    mist(c, wide, high * 0.35, high * 0.62, HAZE, 0.5);
    c.fillStyle = '#74b3b5';
    c.fillRect(0, high * 0.61, wide, high);
    c.fillStyle = '#a5d2cc';
    for (let i = 0; i < 46; i++) { // light on the water
      const y = random() ** 1.6;
      c.fillRect(random() * wide, high * (0.625 + y * 0.36), wide * (0.008 + y * 0.03), high * 0.008);
    }
    c.fillStyle = '#fffdf0';
    for (const at of [0.17, 0.52, 0.83]) { // yachts
      c.beginPath();
      c.moveTo(wide * at, high * 0.645);
      c.lineTo(wide * at, high * 0.56);
      c.lineTo(wide * at + high * 0.04, high * 0.645);
      c.fill();
      c.fillRect(wide * at - high * 0.02, high * 0.652, high * 0.065, high * 0.014);
    }
  } },
  { far: 0.1, top: 0.42, high: 0.34, below: '#a9bd78', paint: (c, wide, high) => { // headlands, gold where they're grazed
    const random = seeded(23);
    for (const [at, w0, h0, skew] of [[0.06, 0.13, 0.42, 0.4], [0.17, 0.1, 0.24, -0.2], [0.33, 0.15, 0.5, -0.45], [0.43, 0.12, 0.3, 0.3], [0.64, 0.1, 0.2, 0.1], [0.74, 0.16, 0.46, 0.25], [0.85, 0.11, 0.26, -0.3]]) { // with gaps for the water to show
      const [x, w, h] = [wide * at, wide * w0, high * h0];
      hill(c, x, high * 0.82, w, h, h0 > 0.28 ? '#dcc98a' : '#c9c884', '#8fb193', skew);
      if (h0 > 0.28) { // bush in the gullies, and along one shoulder
        bush(c, x + w * 0.16, high * 0.83 - h * 0.42, w * 0.5, high * 0.1, '#7ba593', random);
        bush(c, x + w * 0.3, high * 0.83 - h * 0.22, w * 0.62, high * 0.11, '#7ba593', random);
        bush(c, x - w * 0.5 * (1 - skew), high * 0.83 - h * 0.28, w * 0.3, high * 0.07, '#8fb193', random);
      } else {
        bush(c, x - w * 0.5, high * 0.82, w * 1.1, high * 0.13, '#7fa892', random);
      }
    }
    c.fillStyle = '#b6c37e';
    c.fillRect(0, high * 0.8, wide, high);
    bush(c, 0, high * 0.82, wide, high * 0.075, '#86ab89', random);
    mist(c, wide, high * 0.45, high, HAZE, 0.55);
  } },
  { far: 0.2, top: 0.5, high: 0.5, below: '#9dbb62', paint: (c, wide, high) => { // green hills, stepped by years of sheep
    const random = seeded(37);
    for (let i = 0; i < 7; i++) {
      const [x, w, h, skew] = [wide * (i + random() * 0.6) / 7, wide * (0.13 + random() * 0.1), high * (0.18 + random() * 0.26), random() * 0.8 - 0.4];
      hill(c, x, high * 0.72, w, h, '#b9cd76', '#9dbb70', skew);
      c.strokeStyle = '#a5c06d';
      c.lineWidth = high * 0.006;
      for (let k = 1; k < 6; k++) { // the steps
        c.beginPath();
        for (let t = -0.8; t <= 0.05; t += 0.05) {
          const top = 0.5 + 0.5 * Math.cos(Math.PI * t);
          c.lineTo(x + t * w * (1 - skew), high * 0.72 - h * (top ** 0.9 - k * 0.13 * top));
        }
        c.stroke();
      }
      bush(c, x + w * 0.16, high * 0.71, w * 0.55, high * 0.1, '#82a873', random);
    }
    c.fillStyle = '#a9c56c';
    c.fillRect(0, high * 0.69, wide, high);
    mist(c, wide, high * 0.4, high, HAZE, 0.4);
  } },
  { far: 0.36, top: 0.56, high: 0.62, below: '#86ab55', paint: (c, wide, high) => { // the next paddock over
    const random = seeded(41);
    const top = (x: number): number => high * (0.36 - 0.06 * Math.sin(x / wide * Math.PI * 4 + 1) - 0.035 * Math.sin(x / wide * Math.PI * 10));
    const rows = [0.03, 0.065, 0.19, 0.215, 0.245, 0.4, 0.52, 0.55, 0.69, 0.725, 0.75, 0.9].map((at, i) => ({ x: wide * at, tall: high * (0.17 + random() * 0.1), kind: i % 4 === 0 ? 0 : 1 })); // in clumps, with open paddock between
    c.fillStyle = '#98b95e';
    c.beginPath();
    c.moveTo(0, high);
    for (let x = 0; x <= wide; x += wide / 120) {
      c.lineTo(x, top(x));
    }
    c.lineTo(wide, high);
    c.fill();
    c.fillStyle = '#86aa58';
    for (const { x, tall } of rows) { // long early shadows
      around(c, () => {
        c.beginPath();
        c.ellipse(x + tall * 0.55, top(x) + tall * 0.24, tall * 0.62, tall * 0.07, 0.12, 0, Math.PI * 2);
        c.fill();
      });
    }
    c.strokeStyle = '#dfe0b4';
    for (const [up, thick] of [[0.05, 0.007], [0.032, 0.007]]) { // a fence along it
      c.lineWidth = high * thick;
      c.beginPath();
      for (let x = 0; x <= wide; x += wide / 120) {
        c.lineTo(x, top(x) + high * (0.13 - up));
      }
      c.stroke();
    }
    c.fillStyle = '#dfe0b4';
    for (let i = 0; i < 40; i++) {
      const x = wide * (i + 0.5) / 40;
      c.fillRect(x, top(x) + high * 0.068, high * 0.01, high * 0.075);
    }
    for (const { x, tall, kind } of rows) {
      if (kind < 0.3) {
        cabbageTree(c, x, top(x) + high * 0.02, tall * 1.25, '#85a66f', '#a9c07a', '#a39677');
      } else {
        tree(c, x, top(x) + high * 0.03, tall, TREE);
      }
    }
    mist(c, wide, high * 0.1, high * 0.9, HAZE, 0.3);
  } }
];

/** Kauri and tree ferns with the early sun coming through, paler the further off they are */
const FOREST: readonly Layer[] = [
  { far: 0.05, top: -0.15, high: 1.2, below: '#c5d6a4', paint: (c, wide, high) => {
    const random = seeded(61);
    const light = c.createLinearGradient(0, 0, 0, high);
    light.addColorStop(0, '#c3dcc0');
    light.addColorStop(0.55, '#f0edc6');
    light.addColorStop(1, '#c5d6a4');
    c.fillStyle = light;
    c.fillRect(0, 0, wide, high);
    for (let i = 0; i < 17; i++) {
      const [x, w] = [wide * (i + random() * 0.7) / 17, high * (0.018 + random() * 0.03)];
      around(c, () => { kauri(c, x, high * 0.8, 0, w, ['#d3dcb9', '#cbd7b3', '#c0d0ac']); });
    }
    bush(c, 0, high * 0.79, wide, high * 0.13, '#c0d2a5', random);
    bush(c, 0, high * 0.16, wide, high * 0.2, '#b5cfab', random);
    c.fillStyle = '#b5cfab';
    c.fillRect(0, 0, wide, high * 0.1);
  } },
  { far: 0.13, top: -0.15, high: 1.2, below: '#aec48b', paint: (c, wide, high) => {
    const random = seeded(67);
    for (let i = 0; i < 9; i++) {
      const [x, w] = [wide * (i + random() * 0.7) / 9, high * (0.04 + random() * 0.045)];
      around(c, () => { kauri(c, x, high * 0.84, 0, w, ['#cdcfae', '#bcc4a3', '#aab896']); });
    }
    for (let i = 0; i < 8; i++) {
      const [x, tall] = [wide * (i + 0.4 + random() * 0.5) / 8, high * (0.15 + random() * 0.13)];
      around(c, () => { ponga(c, x, high * 0.83, tall, '#9dba8a', '#b2cb91', '#a5a284'); });
    }
    bush(c, 0, high * 0.84, wide, high * 0.09, '#aec48b', random);
    bush(c, 0, high * 0.1, wide, high * 0.17, '#9cbf98', random);
    c.fillStyle = '#9cbf98';
    c.fillRect(0, 0, wide, high * 0.05);
    mist(c, wide, high * 0.35, high, HAZE, 0.3);
    for (let i = 0; i < 6; i++) { // sun between the trunks
      const [x, w] = [wide * (i + random() * 0.6) / 6, high * (0.04 + random() * 0.07)];
      around(c, () => {
        c.fillStyle = '#fffbe03a';
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + w, 0);
        c.lineTo(x + w * 2.2 + high * 0.42, high * 0.86);
        c.lineTo(x + high * 0.42, high * 0.86);
        c.fill();
      });
    }
  } },
  { far: 0.3, top: -0.15, high: 1.35, below: '#8fae6e', paint: (c, wide, high) => {
    const random = seeded(71);
    for (const [at, w] of [[0.12, 0.085], [0.47, 0.11], [0.71, 0.07]]) {
      around(c, () => { kauri(c, wide * at, high * 0.84, 0, high * w, ['#c6c1a0', '#b0b394', '#98a584']); });
    }
    for (const [at, up] of [[0.03, 0.26], [0.24, 0.2], [0.33, 0.3], [0.6, 0.23], [0.83, 0.3], [0.92, 0.19]]) {
      around(c, () => { ponga(c, wide * at, high * 0.84, high * up, '#85a874', '#a1c07e', '#96907199'); });
    }
    for (let i = 0; i < 20; i++) {
      const [x, long] = [wide * (i + random() * 0.6) / 20, high * (0.05 + random() * 0.04)];
      around(c, () => { fern(c, x, high * 0.84, long, '#8fae6e', '#a1c07e', true); });
    }
    c.fillStyle = '#8fae6e';
    c.fillRect(0, high * 0.825, wide, high);
    mist(c, wide, high * 0.5, high, HAZE, 0.25);
  } }
];

/** The open sea, after the bush and the dunes */
const SHORE: readonly Layer[] = [
  { far: 0.04, top: 0.44, high: 0.24, below: '#9fd6cb', paint: (c, wide, high) => {
    const random = seeded(83);
    hill(c, wide * 0.2, high * 0.22, wide * 0.17, high * 0.16, '#b9d3c8', '#a5c8c3', 0.5); // the far heads
    hill(c, wide * 0.33, high * 0.22, wide * 0.1, high * 0.1, '#b9d3c8', '#a5c8c3', 0.3);
    for (const [from, color] of [[0.2, '#5fa9b3'], [0.42, '#73b9ba'], [0.68, '#8acac2']] as const) {
      c.fillStyle = color;
      c.fillRect(0, high * from, wide, high);
    }
    c.fillStyle = '#ffffff90';
    for (let i = 0; i < 60; i++) {
      const y = random();
      c.fillRect(random() * wide, high * (0.24 + y * 0.7), wide * (0.006 + y * 0.03), high * 0.01);
    }
  } },
  { far: 0.1, top: 0.56, high: 0.2, below: '#efe3bb', paint: (c, wide, high) => { // breakers, rolling in along the whole beach
    const line = (y: number, size: number, times: number): void => {
      c.moveTo(0, high);
      for (let x = 0; x <= wide; x += wide / 200) {
        c.lineTo(x, y + Math.sin(x / wide * Math.PI * 2 * times) * size + Math.sin(x / wide * Math.PI * 2 * (times * 2 + 1)) * size * 0.5);
      }
      c.lineTo(wide, high);
    };
    for (const [y, size, times, color] of [[0.12, 0.03, 5, '#fffef4'], [0.24, 0.035, 5, '#8fd0c6'], [0.42, 0.04, 4, '#fffef4'], [0.56, 0.04, 4, '#a9dccd'], [0.72, 0.04, 3, '#fffef4'], [0.8, 0.045, 3, '#dfdcb9'], [0.95, 0.03, 2, '#efe3bb']] as const) {
      c.fillStyle = color;
      c.beginPath();
      line(high * y, high * size, times);
      c.fill();
    }
  } },
  { far: 0.3, top: 0.66, high: 0.4, below: '#ead6a0', paint: (c, wide, high) => { // low dunes, with grass on them
    const random = seeded(89);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.5) / 6, high * 0.46, wide * (0.1 + random() * 0.08), high * (0.12 + random() * 0.16), '#f5e6b8', '#e5d09a', random() - 0.3);
    }
    c.fillStyle = '#ead6a0';
    c.fillRect(0, high * 0.45, wide, high);
    for (let i = 0; i < 26; i++) {
      const [x, y, tall] = [wide * (i + random() * 0.8) / 26, high * (0.4 + random() * 0.14), high * (0.07 + random() * 0.06)];
      around(c, () => {
        c.strokeStyle = i % 2 ? '#bdbb7c' : '#cbc68b';
        c.lineWidth = high * 0.008;
        c.beginPath();
        for (const lean of [-0.7, -0.35, 0, 0.35, 0.7]) {
          c.moveTo(x, y);
          c.quadraticCurveTo(x + lean * tall * 0.2, y - tall * 0.7, x + lean * tall, y - tall * (1 - Math.abs(lean) * 0.35));
        }
        c.stroke();
      });
    }
    mist(c, wide, high * 0.2, high, HAZE, 0.25);
  } }
];

/** Early morning on a Northland farm, like a travel poster, then the bush and the beach */
export class NorthlandScene implements Scene {
  private readonly sky = new Backdrop(SKY);
  private readonly farm = new Backdrop(FARM);
  private readonly forest = new Backdrop(FOREST);
  private readonly shore = new Backdrop(SHORE);
  private bounced = { x: 0, at: -9 };

  happen (event: Happening, { x, clock }: Bird): void {
    if (event === 'bounce') {
      this.bounced = { x, at: clock };
    }
  }

  back (place: Place): void {
    const { c, wide, high } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, '#8ccfd0');
    sky.addColorStop(0.55, '#cfe6d3');
    sky.addColorStop(1, '#f7edcb');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    this.sky.draw(place);
    const beach = into(place.camera.x, SAND - 2, SAND + 9);
    const [from, to] = [Math.max(0, place.sx(BUSH.from)), Math.min(wide, place.sx(BUSH.to))];
    if (from > 0 || to < wide) {
      this.farm.draw(place, beach < 1 ? 1 : 0);
      this.shore.draw(place, beach);
    }
    if (from < to) { // its edges are behind a kauri each
      c.save();
      c.beginPath();
      c.rect(from, 0, to - from, high);
      c.clip();
      this.forest.draw(place);
      c.restore();
    }
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    this.rails(place, course);
    for (const piece of course.ground) {
      this.ground(place, piece);
    }
    this.shed(place, course);
    this.trunks(place, course);
    this.pohutukawa(place, course);
    this.beds(place);
    this.grass(place, course);
    for (const box of boxes) {
      this.box(place, box);
    }
    this.sheep(place, course);
    for (const { x, y, w, h } of course.spikes ?? []) {
      this.bramble(place, x, y, w, h);
    }
    this.den(place, course);
  }

  /** Bands that follow the surface, dark enough that everyone stands out against it */
  private ground ({ c, sx, sy, scale, left, right, high }: Place, piece: readonly (readonly [number, number])[]): void {
    if (piece[piece.length - 1][0] < left || piece[0][0] > right) {
      return;
    }
    const [first, last] = [piece[0][0], piece[piece.length - 1][0]];
    GROUND.forEach(([start, colors], zone) => {
      const from = Math.max(first, start);
      const to = Math.min(last, GROUND[zone + 1]?.[0] ?? last);
      if (from >= to) {
        return;
      }
      const at = (x: number): number => {
        const i = Math.max(1, piece.findIndex(([px]) => px >= x));
        const [[x0, y0], [x1, y1]] = [piece[i - 1], piece[i]];
        return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
      };
      const points = [[from, at(from)], ...piece.filter(([x]) => x > from && x < to), [to, at(to)]];
      [0, 0.32, 1.5, 3.4, 6].forEach((down, i) => {
        c.fillStyle = colors[i];
        c.beginPath();
        const slant = from > first ? 0.8 : 0; // where one kind of ground gives way to another
        const top = points[0][1];
        c.moveTo(sx(from) - slant * (high + 1 - sy(top)) - 0.5, high + 1);
        points.forEach(([x, y], n) => { c.lineTo(sx(n === 0 ? x - slant * down : x), sy(y - down)); });
        c.lineTo(sx(to) + 0.5, high + 1);
        if (sy(Math.max(...points.map(([, y]) => y)) - down) < high + scale) {
          c.fill();
        }
      });
    });
  }

  /** Rows of kūmara in their mounds */
  private beds ({ c, sx, sy, scale, left, right }: Place): void {
    const { from, to } = KUMARA;
    if (right < from || left > to) {
      return;
    }
    for (let x = from; x < to; x += 1.5) {
      c.fillStyle = '#6d4658';
      c.beginPath();
      c.ellipse(sx(x + 0.75), sy(-0.52), 0.68 * scale, 0.5 * scale, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = '#885b66';
      c.beginPath();
      c.ellipse(sx(x + 0.6), sy(-0.5), 0.42 * scale, 0.36 * scale, 0, Math.PI, 0);
      c.fill();
      for (const [dx, up, r, way, color] of [[0.2, 0.0, 0.25, -0.9, '#3f7d4b'], [1.3, 0.02, 0.25, 0.9, '#3f7d4b'], [0.5, 0.14, 0.28, -0.35, '#5d9a4c'], [1, 0.12, 0.27, 0.45, '#5d9a4c'], [0.75, 0.2, 0.22, 0, '#a9cf57']] as const) { // heart-shaped leaves
        c.save();
        c.translate(sx(x + dx), sy(up));
        c.rotate(way);
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, -r * scale);
        c.bezierCurveTo(r * 1.3 * scale, -r * 0.1 * scale, r * 0.7 * scale, r * 0.9 * scale, 0, r * 0.45 * scale);
        c.bezierCurveTo(-r * 0.7 * scale, r * 0.9 * scale, -r * 1.3 * scale, -r * 0.1 * scale, 0, -r * scale);
        c.fill();
        c.restore();
      }
    }
  }

  /** Tufts along the top, the same ones every time */
  private grass ({ c, sx, sy, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 0.9); i < right / 0.9; i++) {
      const chance = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
      const x = i * 0.9 + chance * 0.6;
      const floor = groundAt(course, x);
      if (chance > 0.62 || floor === undefined || x < KUMARA.to + 1 || x > BUSH.from && x < BUSH.to || x > SHED.left - 1 && x < SHED.right + 1) {
        continue;
      }
      const sandy = x > SAND;
      if (sandy && chance > 0.25) {
        continue;
      }
      const tall = (sandy ? 1.1 : 0.36) * (0.7 + chance);
      c.fillStyle = sandy ? '#a8a85a' : chance > 0.3 ? '#a9cf57' : '#7db652';
      c.beginPath();
      for (const [lean, size] of [[-0.55, 0.75], [-0.1, 1], [0.4, 0.85]]) {
        c.moveTo(sx(x - 0.07), sy(floor.y - 0.1));
        c.quadraticCurveTo(sx(x + lean * tall * 0.3), sy(floor.y + tall * size * 0.6), sx(x + lean * tall), sy(floor.y + tall * size));
        c.quadraticCurveTo(sx(x + lean * tall * 0.3 + 0.1), sy(floor.y + tall * size * 0.5), sx(x + 0.08), sy(floor.y - 0.1));
      }
      c.fill();
    }
  }

  /** Dug into the bank, so its roof is the way up and over */
  private shed ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const { left: from, right: to, floor } = SHED;
    if (right < from - 4 || left > to + 6) {
      return;
    }
    const roof = [from, 134, 140, 143, to].map(x => [x, groundAt(course, x)?.y ?? 0] as const);
    const under = (drop: number): void => {
      roof.forEach(([x, y]) => { c.lineTo(sx(x), sy(y - drop)); });
    };
    c.fillStyle = '#b98f68';
    c.beginPath();
    c.moveTo(sx(from + 0.8), sy(floor));
    under(0.3);
    c.lineTo(sx(to - 0.8), sy(floor));
    c.fill();
    c.save();
    c.clip();
    for (let x = from, i = 0; x < to; x += 0.8, i++) { // weathered boards
      c.fillStyle = ['#c49c74', '#ae855f', '#b98f68', '#a87e5b'][(i * 7 + i % 3) % 4];
      c.fillRect(sx(x), sy(9), 0.74 * scale, 10 * scale);
    }
    c.fillStyle = '#7b5a4880'; // the shade under its eaves
    c.beginPath();
    under(0);
    [...roof].reverse().forEach(([x, y]) => { c.lineTo(sx(x), sy(y - 1.35)); });
    c.fill();
    c.restore();
    const panel = (x: number, y: number, w: number, h: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
    };
    panel(133.2, floor, 6.6, 4.7, '#7a5646'); // the doorway, with its door slid aside
    panel(133.5, floor, 6, 4.4, '#2f2a36');
    panel(139.4, floor, 4.1, 4.5, '#8e4636');
    c.strokeStyle = '#a85a43';
    c.lineWidth = 0.28 * scale;
    c.strokeRect(sx(139.7), sy(floor + 4.2), 3.5 * scale, 3.9 * scale);
    c.beginPath();
    c.moveTo(sx(139.8), sy(floor + 0.3));
    c.lineTo(sx(143.1), sy(floor + 4.1));
    c.stroke();
    panel(133.2, 4.9, 10.6, 0.22, '#57423c');
    for (const [x, y] of [[124, 1.5], [128.4, 1.7], [145.8, 1.3]]) { // windows
      panel(x - 0.15, y - 0.15, 2.3, 1.7, '#efe2bf');
      panel(x, y, 2, 1.4, '#4d6f78');
      c.fillStyle = '#9ccbc8';
      c.beginPath();
      c.moveTo(sx(x), sy(y + 1.4));
      c.lineTo(sx(x + 1.1), sy(y + 1.4));
      c.lineTo(sx(x), sy(y + 0.3));
      c.fill();
      panel(x + 0.94, y, 0.12, 1.4, '#efe2bf');
    }
    panel(135.7, 5.8, 2.6, 1.1, '#2f2a36'); // the hay loft
    panel(135.5, 5.65, 3, 0.18, '#efe2bf');
    for (const [down, color] of [[0, '#a33f30'], [0.14, '#cf5a41']] as const) { // red iron
      c.fillStyle = color;
      c.beginPath();
      roof.forEach(([x, y], i) => { c.lineTo(sx(x + (i === 0 ? -0.9 : i === 4 ? 0.9 : 0)), sy(y + (i === 0 ? -0.26 : i === 4 ? -0.56 : 0) - (down ? 0 : 0.62))); });
      [...roof].reverse().forEach(([x, y], i) => { c.lineTo(sx(x + (i === 4 ? -0.9 : i === 0 ? 0.9 : 0)), sy(y + (i === 4 ? -0.26 : i === 0 ? -0.56 : 0) - (down ? 0.38 : 0))); });
      c.fill();
    }
    c.fillStyle = '#f0957266';
    c.beginPath();
    roof.slice(0, 2).forEach(([x, y]) => { c.lineTo(sx(x), sy(y)); });
    roof.slice(0, 2).reverse().forEach(([x, y]) => { c.lineTo(sx(x), sy(y - 0.13)); });
    c.fill();
    c.fillStyle = '#8f3427';
    for (let x = from; x < to; x += 0.9) { // its ridges, end on
      const y = groundAt(course, x)?.y ?? 0;
      c.fillRect(sx(x), sy(y - 0.3), 0.12 * scale, 0.3 * scale);
    }
    c.fillStyle = '#5d9a4c'; // the yard
    c.fillRect(sx(from + 0.6), sy(floor + 0.1), (to - from - 1.2) * scale, 0.4 * scale);
  }

  /** Farm fences going off behind each one you have to get over */
  private rails ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const { x, y, w, h } of course.boxes) {
      if (h !== 1.3 || x < left - 12 || x > right + 12) {
        continue;
      }
      for (let i = 0; i < 7; i++) { // smaller as they go
        const [near, next] = [0.86 ** i, 0.86 ** (i + 1)];
        const at = (share: number): [number, number] => [x + w / 2 + (1 - share) * 9, y + (1 - share) * 1.5];
        const [[x0, y0], [x1, y1]] = [at(near), at(next)];
        c.strokeStyle = '#e9dcb4';
        c.lineWidth = 0.11 * near * scale;
        c.beginPath();
        for (const up of [0.45, 0.8, 1.15]) {
          c.moveTo(sx(x0), sy(y0 + up * near));
          c.lineTo(sx(x1), sy(y1 + up * next));
        }
        c.stroke();
        c.fillStyle = '#c9b88c';
        c.fillRect(sx(x0 - 0.1 * near), sy(y0 + 1.35 * near), 0.2 * near * scale, 1.5 * near * scale);
      }
    }
  }

  private box (place: Place, { x, y, w, h }: Box): void {
    const { c, sx, sy, scale, left, right, high } = place;
    if (x > right + 2 || x + w < left - 24) {
      return;
    }
    if (h > 100) { // the ends, hidden by a shelterbelt
      const way = x < 0 ? -1 : 1;
      const edge = x < 0 ? x + w : x;
      c.fillStyle = '#2c5a48';
      c.fillRect(way < 0 ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (const [color, out, r] of [['#2c5a48', 0, 1.5], ['#3f7355', -1.1, 1.05], ['#5b8f59', -1.9, 0.5]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (let up = 0; up < 60; up += 1.7) {
          const px = edge + way * (1.3 - out + Math.sin(up * 2.3) * 0.5);
          c.moveTo(sx(px) + r * scale, sy(up));
          c.arc(sx(px), sy(up), r * scale, 0, Math.PI * 2);
        }
        c.fill();
      }
      return;
    }
    if (h === 1.3) { // a fence, end on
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
      return;
    }
    this.bough(place, x, y, w, h);
  }

/** The trees that hold up the ways through the bush: ferns for the lowest, kauri for the highest. And the boardwalk. */
  private trunks ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    if (right < BUSH.from - 4 || left > BUSH.to + 4) {
      return;
    }
    const floor = groundAt(course, BUSH.from)?.y ?? 0;
    for (const [edge, way] of [[BUSH.from, 1], [BUSH.to, -1]]) {
      if (edge > left - 8 && edge < right + 8) {
        fern(c, sx(edge - way * 2.4), sy(floor - 0.1), 2.2 * scale, '#5f9458', '#86b364', true);
        kauri(c, sx(edge), sy(floor - 0.05), -10, 4.6 * scale, ['#d8ccab', '#bcb192', '#998f78']);
        fern(c, sx(edge + way * 2.6), sy(floor - 0.1), 2.4 * scale, '#4d7c4b', '#6fa356', true);
      }
    }
    const ways = course.boxes.filter(({ x, w, h }) => h === 0.6 && w > 2 && x + w > left - 8 && x < right + 8);
    for (const { x, y, w } of ways.filter(({ y, h }) => y + h > floor + 11)) {
      kauri(c, sx(x + w / 2), sy(floor), Math.min(-10, sy(y + 30)), 3 * scale, ['#d8ccab', '#bcb192', '#998f78']);
    }
    for (const { x, y, w, h } of ways.filter(({ y, h }) => y + h > floor + 7 && y + h < floor + 11)) {
      kauri(c, sx(x + w * 0.28), sy(floor), sy(y + h * 0.5), 1.1 * scale, ['#b99b78', '#a08263', '#846a52']);
    }
    for (const { x, y, w } of ways.filter(({ y }) => y < floor + 7)) {
      for (const share of [0.2, 0.8]) {
        ponga(c, sx(x + w * share), sy(floor), (y - floor - 0.2) * scale, '#4f8452', '#6fa356', '#6b5445');
      }
    }
    for (let x = Math.max(BUSH.from, Math.floor(left / 2.6) * 2.6); x < Math.min(BUSH.to, right + 2); x += 2.6) { // ferns beside the boards
      const chance = Math.abs(Math.sin(x * 12.9898) * 43758.5) % 1;
      if (chance < 0.5 && groundAt(course, x - 1) && groundAt(course, x + 1)) {
        fern(c, sx(x), sy(floor - 0.1), (0.8 + chance) * scale, '#4d7c4b', '#6fa356', true);
      }
    }
    c.fillStyle = '#8a6a52';
    for (let x = Math.ceil(Math.max(BUSH.from, left - 1) / 0.7) * 0.7; x < Math.min(BUSH.to, right + 1); x += 0.7) { // gaps between the boards
      const at = groundAt(course, x);
      if (at) {
        c.fillRect(sx(x), sy(at.y), 0.07 * scale, 0.32 * scale);
      }
    }
  }

  /** In flower, as they are around Christmas, where the farm meets the sand */
  private pohutukawa ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const [x, tall] of [[571, 8], [579.5, 11], [588, 7.5]]) {
      const floor = groundAt(course, x);
      if (floor === undefined || x < left - 9 || x > right + 9) {
        continue;
      }
      c.save();
      c.translate(sx(x), sy(floor.y - 0.2));
      const size = tall * scale;
      c.strokeStyle = '#8a7566';
      c.lineCap = 'round';
      for (const [foot, lean, thick] of [[-0.06, -0.34, 0.06], [0, 0.05, 0.075], [0.07, 0.36, 0.055]]) { // several trunks, that twist
        c.lineWidth = thick * size;
        c.beginPath();
        c.moveTo(foot * size, 0);
        c.bezierCurveTo((foot + lean * 0.6) * size, -0.12 * size, lean * 0.3 * size, -0.25 * size, lean * size, -0.5 * size);
        c.stroke();
      }
      c.scale(1.5, 0.95);
      const lobes: readonly [number, number, number][] = [[-0.27, 0.5, 0.15], [-0.14, 0.62, 0.19], [0.06, 0.68, 0.2], [0.24, 0.56, 0.17], [0, 0.5, 0.2], [0.33, 0.46, 0.11], [-0.36, 0.44, 0.1]];
      for (const [color, dx, dy, grow] of [['#57835d', 0.02, -0.03, 1], ['#6f9a66', -0.01, 0.02, 0.9]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [x, up, r] of lobes) {
          c.moveTo((x + dx + r * grow) * size, -(up + dy) * size);
          c.arc((x + dx) * size, -(up + dy) * size, r * grow * size, 0, Math.PI * 2);
        }
        c.fill();
      }
      for (const [color, from, reach, r] of [['#b93a35', 0, 0.94, 0.021], ['#d9503f', 1, 0.86, 0.018], ['#f0805f', 2, 0.72, 0.012]] as const) { // flowers, thickest on top
        c.fillStyle = color;
        c.beginPath();
        lobes.slice(0, 6).forEach(([x, up, wide], lobe) => {
          for (let k = 0; k < 24; k++) {
            const way = k * 2.4 + lobe + from * 0.8;
            const out = Math.sqrt((k + 0.5) / 24) * reach * wide;
            const rise = Math.sin(way) * out + 0.03;
            if (rise > -0.25 * wide) {
              c.moveTo((x + Math.cos(way) * out + r) * size, -(up + rise) * size);
              c.arc((x + Math.cos(way) * out) * size, -(up + rise) * size, r * (0.7 + k % 3 * 0.25) * size, 0, Math.PI * 2);
            }
          }
        });
        c.fill();
      }
      c.restore();
    }
  }

  /** A mossy branch to run along, solid all the way */
  private bough ({ c, sx, sy, scale }: Place, x: number, y: number, w: number, h: number): void {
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

  private sheep ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    for (const duck of course.ducks ?? []) {
      const { x, y, w } = moverAt(duck, time);
      if (x > right + 3 || x + w < left - 3) {
        continue;
      }
      const speed = (moverAt(duck, time + 0.05).x - x) / 0.05;
      const since = time - this.bounced.at;
      const hit = since >= 0 && since < 0.7 && Math.abs(x + w / 2 - this.bounced.x) < 4;
      const squash = hit ? 1 - 0.45 * Math.exp(-since * 7) * Math.cos(since * 20) : 1;
      const step = x * 3.4;
      const grazing = !hit && Math.abs(speed) < 0.9;
      c.fillStyle = '#2a584680';
      c.beginPath();
      c.ellipse(sx(x + w / 2 + 0.4), sy(y - 0.05), w * 0.75 * scale, 0.13 * scale, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(sx(x + w / 2), sy(y));
      c.scale((speed < 0 ? -1 : 1) * scale / Math.sqrt(squash), -scale * squash);
      c.lineCap = 'round';
      c.lineWidth = 0.15;
      for (const [at, phase, color] of [[-0.42, 2, '#2a2529'], [0.38, 5, '#2a2529'], [-0.55, 0, '#423a3c'], [0.5, 3, '#423a3c']] as const) {
        const swing = Math.sin(step + phase) * 0.16 * Math.min(1, Math.abs(speed));
        c.strokeStyle = color;
        c.beginPath();
        c.moveTo(at, 0.5);
        c.lineTo(at + swing, 0.07);
        c.stroke();
      }
      for (const [color, dx, dy, grow] of [['#cdbb95', 0, 0, 1], ['#f3ead0', -0.035, 0.055, 0.9], ['#fffbe9', -0.09, 0.12, 0.5]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [bx, by, r] of [[-0.56, 0.74, 0.3], [-0.2, 0.9, 0.34], [0.22, 0.91, 0.33], [0.5, 0.76, 0.3], [-0.28, 0.6, 0.3], [0.2, 0.6, 0.3], [0, 0.75, 0.38]]) {
          c.moveTo(bx + dx + r * grow, by + dy);
          c.arc(bx + dx, by + dy, r * grow, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.translate(0.72, hit ? 1.02 : grazing ? 0.62 : 0.95);
      c.rotate(hit ? 0.35 : grazing ? -0.95 : -0.3);
      c.fillStyle = '#423a3c';
      c.beginPath();
      c.ellipse(0.14, 0, 0.27, 0.165, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(-0.09, 0.1, 0.18, 0.06, 2.7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f3ead0';
      c.beginPath();
      c.arc(-0.03, 0.14, 0.14, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(0.16, 0.055, hit ? 0.065 : 0.04, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#1b1418';
      c.beginPath();
      c.arc(0.17, 0.055, 0.025, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  private bramble ({ c, sx, sy, scale, left, right }: Place, x: number, y: number, w: number, h: number): void {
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

  private den ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = course.chase?.den ?? 0;
    if (x < left - 4 || x > right + 4) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    for (const [wide, tall, color] of [[3.6, 2.7, '#dcbb7c'], [3.1, 2.3, '#ecd294'], [1.5, 1.7, '#2b2320']] as const) { // a burrow in a heap of sand
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(x + 1), sy(y - 0.02), wide * scale, tall * scale, 0, Math.PI, 0);
      c.fill();
    }
    c.lineCap = 'round';
    for (const [x0, y0, x1, y1, thick, color] of [[-3.4, 1.1, 5.6, 2.9, 0.75, '#a59480'], [-3.4, 1.24, 5.6, 3.04, 0.4, '#cdbfa6'], [3.4, 2.5, 5, 4.4, 0.34, '#b8a88f'], [1, 2, 0.1, 3.5, 0.26, '#b8a88f']] as const) { // under driftwood
      c.strokeStyle = color;
      c.lineWidth = thick * scale;
      c.beginPath();
      c.moveTo(sx(x + x0), sy(y + y0));
      c.lineTo(sx(x + x1), sy(y + y1));
      c.stroke();
    }
  }
}
