import type { Bird, Happening } from './bird.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bush, cabbageTree, hill, mist, tree, type Layer, type Place, type Scene } from './scene.ts';
import { groundAt, moverAt, type Box, type Course } from './world.ts';

const HAZE = [243, 236, 208] as const;
const TREE = ['#b3c67e', '#93b073', '#7ea070', '#94866a'] as const; // pale enough not to hide anyone in front of them
const SHED = { left: 114, right: 150, floor: 0.1 };
const KUMARA = { from: 2, to: 29 }; // where the beds are
const SAND = 582; // where the dunes begin

const LAYERS: readonly Layer[] = [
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
  } },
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

/** Early morning on a Northland farm, like a travel poster */
export class NorthlandScene implements Scene {
  private readonly backdrop = new Backdrop(LAYERS);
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
    this.backdrop.draw(place);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    this.rails(place, course);
    for (const piece of course.ground) {
      this.ground(place, piece);
    }
    this.shed(place, course);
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
    for (const [from, to, colors] of [[first, Math.min(last, KUMARA.to + 1), ['#4b3145', '#5d3c50', '#4b3145', '#3f2a3e', '#352438']], [Math.max(first, KUMARA.to + 1), Math.min(last, SAND), ['#a9cf57', '#5d9a4c', '#3f7d4b', '#33694a', '#2a5846']], [Math.max(first, SAND), last, ['#fff0c0', '#ecd294', '#dcbb7c', '#cba66c', '#b9925f']]] as const) {
      if (from >= to) {
        continue;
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
    }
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
      if (chance > 0.62 || floor === undefined || x < KUMARA.to + 1 || x > SHED.left - 1 && x < SHED.right + 1) {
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

  private box ({ c, sx, sy, scale, left, right, high }: Place, { x, y, w, h }: Box): void {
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
    c.fillStyle = '#6a4f43'; // a way through the bush
    c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
    c.fillStyle = '#a5805d';
    c.fillRect(sx(x), sy(y + h), w * scale, h * 0.45 * scale);
    c.fillStyle = '#5d9a4c';
    c.fillRect(sx(x), sy(y + h), w * scale, 0.1 * scale);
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
    for (const [wide, tall, color] of [[2.3, 2.5, '#b9925f'], [1.5, 1.8, '#2b2320']] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(x + 1), sy(y), wide * scale, tall * scale, 0, Math.PI, 0);
      c.fill();
    }
  }
}
