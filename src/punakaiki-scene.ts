import { seeded } from './random.ts';
import { around, Backdrop, bramble, bush, fern, hill, mist, type Layer, type Place, type Scene } from './scene.ts';
import { groundAt, ventAt, type Box, type Course, type Point, type Vent } from './world.ts';

const SEA = -12.3; // how high the water is between the stacks
const SWELL = { speed: 15, long: 36 }; // it goes by just as each blowhole goes off
const PANCAKE = 0.46; // how thick each layer of rock is
const GREENS = ['#c5d765', '#8fb04c', '#5d8746'] as const;
const FLAX = ['#4e7a4a', '#7ea451', '#b7bb63'] as const;

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
/** Where the swell lifts the sea, from 0 to 1 */
const crest = (x: number, time: number): number => (0.5 + 0.5 * Math.cos((x - SWELL.speed * (time - 0.15)) / SWELL.long * Math.PI * 2)) ** 3;

/** A stack of thin layers seen from far off, with its foot in the sea */
function stack (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, [light, dark, line, green]: readonly [string, string, string, string], random: () => number): void {
  const columns = Array.from({ length: Math.max(2, Math.round(wide / tall * 2.4)) }, () => 0.72 + random() * 0.28);
  const each = wide / columns.length;
  around(c, () => {
    columns.forEach((share, i) => {
      const [at, top] = [x + i * each, foot - tall * share];
      c.fillStyle = light;
      c.beginPath();
      c.moveTo(at - each * 0.1, foot);
      c.lineTo(at + each * 0.04, top + each * 0.12);
      c.lineTo(at + each * 0.16, top);
      c.lineTo(at + each * 0.86, top);
      c.lineTo(at + each, top + each * 0.14);
      c.lineTo(at + each * 1.1, foot);
      c.fill();
      c.fillStyle = dark;
      c.beginPath();
      c.moveTo(at + each * 0.7, top);
      c.lineTo(at + each, top + each * 0.14);
      c.lineTo(at + each * 1.1, foot);
      c.lineTo(at + each * 0.78, foot);
      c.fill();
      c.fillStyle = line;
      for (let y = top + tall * 0.05; y < foot; y += tall * 0.055) {
        c.fillRect(at, y, each, tall * 0.011);
      }
      c.fillStyle = green;
      c.beginPath();
      c.ellipse(at + each / 2, top + tall * 0.01, each * 0.42, tall * 0.045, 0, Math.PI, 0);
      c.fill();
    });
  });
}

const surf = (c: CanvasRenderingContext2D, wide: number, from: number, to: number, count: number, random: () => number): void => {
  for (let i = 0; i < count; i++) {
    const deep = random();
    const [x, y, w] = [wide * random(), from + (to - from) * deep, wide * (0.01 + 0.05 * random()) * (0.4 + deep)];
    around(c, () => {
      c.fillStyle = i % 4 ? '#ffffffa0' : '#2f8192';
      c.beginPath();
      c.ellipse(x, y, w, (to - from) * 0.012 * (0.5 + deep), 0, 0, Math.PI * 2);
      c.fill();
    });
  }
};

const COAST: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.5, paint: (c, wide, high) => { // long cloud, lit from under by a low sun
    const random = seeded(701);
    for (let i = 0; i < 34; i++) {
      const [x, y, w, h] = [wide * random(), high * (0.05 + random() * 0.85), wide * (0.05 + random() * 0.13), high * (0.018 + random() * 0.04)];
      around(c, () => {
        for (const [color, drop] of [['#ffe3b8', h * 0.5], ['#fffaf0', 0]] as const) {
          c.fillStyle = color;
          c.globalAlpha = 0.72;
          c.beginPath();
          c.ellipse(x, y + drop, w, h, 0, 0, Math.PI * 2);
          c.ellipse(x + w * 0.3, y - h * 0.7 + drop, w * 0.45, h * 0.9, 0, 0, Math.PI * 2);
          c.fill();
        }
      });
    }
  } },
  { far: 0.04, top: 0.27, high: 0.3, below: '#3f97a5', paint: (c, wide, high) => { // the coast going away north, under bush and sea mist
    const random = seeded(709);
    for (const [row, [light, dark]] of [['#a9c3bd', '#98b5b2'], ['#7fa596', '#6c9386'], ['#5f8d72', '#4f7b64']].entries()) {
      for (let i = 0; i < 4; i++) {
        hill(c, wide * (i + random() * 0.5 + row * 0.3) / 4.4, high * 0.72, wide * (0.16 - row * 0.02), high * (0.66 - row * 0.15) * (0.75 + random() * 0.25), light, dark, 0.5);
      }
      mist(c, wide, high * 0.2, high * 0.74, [255, 240, 214], 0.45);
    }
    const sea = c.createLinearGradient(0, high * 0.7, 0, high);
    sea.addColorStop(0, '#8fc7c8');
    sea.addColorStop(1, '#3f97a5');
    c.fillStyle = sea;
    c.fillRect(0, high * 0.7, wide, high);
    surf(c, wide, high * 0.72, high, 90, random);
  } },
  { far: 0.13, top: 0.4, high: 0.3, below: '#348a9a', paint: (c, wide, high) => { // stacks out in the surf
    const random = seeded(719);
    for (let i = 0; i < 7; i++) {
      const [x, w] = [wide * (i + random() * 0.55) / 7, wide * (0.035 + random() * 0.05)];
      stack(c, x, high * 0.8, w, high * (0.3 + random() * 0.38), ['#b3bab2', '#929c98', '#7f8b8a70', '#7fa467'], random);
      around(c, () => {
        c.fillStyle = '#ffffffd0';
        c.beginPath();
        c.ellipse(x + w / 2, high * 0.81, w * 0.72, high * 0.022, 0, 0, Math.PI * 2);
        c.fill();
      });
    }
    c.globalCompositeOperation = 'destination-over';
    const sea = c.createLinearGradient(0, high * 0.6, 0, high);
    sea.addColorStop(0, '#3f97a500');
    sea.addColorStop(0.3, '#3f97a5');
    sea.addColorStop(1, '#348a9a');
    c.fillStyle = sea;
    c.fillRect(0, high * 0.6, wide, high);
    c.globalCompositeOperation = 'source-over';
    surf(c, wide, high * 0.84, high, 50, random);
    mist(c, wide, high * 0.3, high, [235, 240, 226], 0.3);
  } },
  { far: 0.3, top: 0.52, high: 0.34, below: '#2f7f8e', paint: (c, wide, high) => { // and a wall of them close by, with green on top
    const random = seeded(727);
    for (let x = 0, i = 0; x < wide * 0.97; i++) {
      const w = wide * (0.05 + random() * 0.07);
      const tall = high * (0.42 + random() * 0.36);
      stack(c, x, high * 0.86, w, tall * 0.86, ['#a5aaa0', '#868f8a', '#6d777560', '#86a95c'], random);
      if (i % 2) {
        bush(c, x + w * 0.1, high * 0.86 - tall * 0.77, w * 0.7, high * 0.11, '#7ba05a', random);
      }
      x += w * (i % 3 === 2 ? 1.5 : 0.95);
    }
    c.fillStyle = '#2f7f8e';
    c.fillRect(0, high * 0.86, wide, high);
    for (let i = 0; i < 90; i++) { // surf at their feet
      const [x, deep] = [wide * random(), random() ** 2];
      around(c, () => {
        c.fillStyle = '#f4fbf8';
        c.beginPath();
        c.ellipse(x, high * (0.865 + deep * 0.13), wide * (0.008 + 0.02 * random()), high * (0.018 - deep * 0.01), 0, 0, Math.PI * 2);
        c.fill();
      });
    }
    mist(c, wide, 0, high * 0.86, [214, 226, 220], 0.45);
  } }
];

interface Perched { x: number; big: boolean }

/** Late sun on the Pancake Rocks, with the sea going off like cannon underneath */
export class PunakaikiScene implements Scene {
  private readonly coast = new Backdrop(COAST);
  private readonly up = new Map<number, number>(); // when each gull took off

  back (place: Place): void {
    const { c, wide, high } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.55);
    sky.addColorStop(0, '#6fb4d8');
    sky.addColorStop(0.6, '#c9e2dc');
    sky.addColorStop(1, '#ffe9bf');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    this.coast.draw(place);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const { left, right } = place;
    const seen = ({ x, w }: { x: number, w: number }, spare = 4): boolean => x < right + spare && x + w > left - spare;
    for (const { x, y, w, h } of boxes) { // what holds the high ledges up, set back and hazy so it isn't taken for a wall
      if (h === 0.6 && seen({ x, w })) {
        this.pillar(place, x + w / 2, y + 0.3, Math.min(5, w * 0.36));
      }
    }
    this.sea(place);
    for (const vent of course.vents ?? []) {
      if (seen(vent, 8) && !groundAt(course, vent.x + vent.w / 2)) {
        this.spout(place, vent);
      }
    }
    for (const box of boxes) {
      if (box.h === 4 && seen(box)) {
        this.rock(place, [[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], true);
      }
    }
    for (const piece of course.ground) {
      this.rock(place, piece, false);
    }
    this.growth(place, course);
    for (const vent of course.vents ?? []) {
      if (seen(vent, 8)) {
        if (groundAt(course, vent.x + vent.w / 2)) {
          this.spout(place, vent);
        }
        if (vent.y > -12) {
          this.mouth(place, vent);
        }
      }
    }
    for (const box of boxes) {
      if (box.h === 0.6 && seen(box)) {
        this.ledge(place, box);
      } else if (box.h > 50 && seen(box, 1)) {
        this.end(place, box);
      }
    }
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    this.gulls(place, course);
    this.nest(place, course);
  }

  /** Spray drifting over, thin enough to see every edge through */
  front ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    c.fillStyle = '#ffffff30';
    for (const vent of course.vents ?? []) {
      const since = ((time - vent.beat.phase) % vent.beat.period + vent.beat.period) % vent.beat.period;
      if (vent.x > right + 6 || vent.x + vent.w < left - 8 || since > 1.9) {
        continue;
      }
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const fall = Math.max(0, since - 0.3 - luck(i + vent.x) * 0.3);
        const [x, y, r] = [vent.x + vent.w * luck(i * 3 + vent.x) + since * 1.6, vent.y + vent.h * (0.35 + luck(i * 7) * 0.6) - fall * fall * 7, 0.25 + luck(i * 5) * 0.5];
        if (y > vent.y && fall > 0) {
          c.moveTo(sx(x) + r * scale, sy(y));
          c.arc(sx(x), sy(y), r * scale, 0, Math.PI * 2);
        }
      }
      c.fill();
    }
  }

  private sea ({ c, sx, sy, scale, left, right, high, time }: Place): void {
    const top = (x: number): number => SEA + 2.1 * crest(x, time) + 0.12 * Math.sin(x * 1.3 + time * 2);
    if (sy(SEA + 2.4) > high) {
      return;
    }
    const deep = c.createLinearGradient(0, sy(SEA + 2), 0, sy(SEA - 5));
    deep.addColorStop(0, '#58b3b3');
    deep.addColorStop(1, '#1d5c6b');
    for (const [color, up] of [['#ffffff', 0.34], [deep, 0]] as const) { // the white shows most on the crest
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(left - 1), high + 1);
      for (let x = left - 1; x <= right + 1; x += 0.5) {
        c.lineTo(sx(x), sy(top(x) + up * (0.25 + crest(x, time))));
      }
      c.lineTo(sx(right + 1), high + 1);
      c.fill();
    }
    c.fillStyle = '#ffffff58';
    for (let i = Math.floor(left / 2); i < right / 2; i++) {
      const x = i * 2 + luck(i) * 1.6;
      c.fillRect(sx(x), sy(top(x) - 0.5 - luck(i * 3) * 2), (0.5 + luck(i * 5)) * scale, 0.08 * scale);
    }
  }

  /** Rock in thin layers, its top as the ground goes and its sides straight down */
  private rock ({ c, sx, sy, scale, left, right, high }: Place, line: readonly Point[], wet: boolean): void {
    const [first, last] = [line[0][0], line[line.length - 1][0]];
    const [from, to] = [Math.max(first, left - 1), Math.min(last, right + 1)];
    if (from >= to) {
      return;
    }
    const at = (x: number): number => {
      const i = Math.max(1, line.findIndex(([px]) => px >= x));
      const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    };
    const bottom = sy(0) + 15 * scale;
    const stone = c.createLinearGradient(0, sy(0), 0, bottom);
    for (const [share, color] of [[0, '#c9c6b8'], [0.3, '#aeaba0'], [0.52, '#a08a6a'], [0.72, '#7b5f44'], [1, '#4a3d36']] as const) { // browner down where the sea gets to it
      stone.addColorStop(share, color);
    }
    const shape = new Path2D();
    shape.moveTo(sx(from), high + 2);
    shape.lineTo(sx(from), sy(at(from)));
    for (const [x, y] of line) {
      if (x > from && x < to) {
        shape.lineTo(sx(x), sy(y));
      }
    }
    shape.lineTo(sx(to), sy(at(to)));
    shape.lineTo(sx(to), high + 2);
    c.save();
    c.clip(shape);
    c.fillStyle = stone;
    c.fillRect(sx(from), 0, sx(to) - sx(from), high + 2);
    const low = Math.floor((sy(0) - high) / scale); // the lowest in view
    const highest = Math.max(...line.map(([, y]) => y));
    const wave = (x: number, k: number): number => k * PANCAKE + 0.2 * Math.sin(x * 0.31 + k * 0.13) + 0.1 * Math.sin(x * 0.83 + k * 0.35) + 0.05 * Math.sin(x * 2.3 + k * 1.9);
    const layers = (drop: number): void => { // long wavy ones, that run on from column to column
      c.beginPath();
      for (let k = Math.ceil((low - 1) / PANCAKE); k * PANCAKE < highest; k++) {
        let on = false;
        for (let x = Math.floor(from / 0.75) * 0.75; x <= to + 0.75; x += 0.75) {
          const y = wave(x, k) - drop;
          const shown = y < at(Math.max(from, Math.min(to, x))) - 0.35 && luck(Math.floor(x / 2.5) * 13 + k * 7) < 0.93;
          if (shown) {
            c[on ? 'lineTo' : 'moveTo'](sx(x), sy(y));
          }
          on = shown;
        }
      }
      c.stroke();
    };
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#fffbea66';
    c.lineWidth = 0.1 * scale;
    layers(0.12);
    c.strokeStyle = '#57534f8c';
    c.lineWidth = 0.085 * scale;
    layers(0);
    for (let i = Math.floor(from / 4.3) - 1; i * 4.3 < to + 3; i++) { // clefts between the columns, each with its left side in shade and its right in the sun
      const x = i * 4.3 + luck(i) * 2.6;
      const top = at(Math.max(from, Math.min(to, x))) - 0.5 - luck(i * 5) * 1.3;
      const bend = (y: number): number => x + 0.22 * Math.sin(y * 0.9 + i) + 0.12 * Math.sin(y * 2.7 + i * 3);
      const open = 0.14 + luck(i * 3) * 0.3;
      for (const [color, one, two] of [['#4a474a38', -1.15, 0], ['#fff8e040', 0, 0.75], ['#35323a', -open, open * 0.4]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(bend(top)), sy(top));
        for (let y = Math.ceil(top * 2) / 2 - 0.5; y > low - 1; y -= 0.5) {
          c.lineTo(sx(bend(y) + one * Math.min(1, (top - y) / 2.5)), sy(y));
        }
        for (let y = low - 1; y < top; y += 0.5) {
          c.lineTo(sx(bend(y) + two * Math.min(1, (top - y) / 2.5)), sy(y));
        }
        c.fill();
      }
    }
    if (first > left - 1) {
      c.fillStyle = '#fff6dc50';
      c.fillRect(sx(first), 0, 0.35 * scale, high);
    }
    if (last < right + 1) {
      c.fillStyle = '#35323a50';
      c.fillRect(sx(last - 0.6), 0, 0.6 * scale, high);
    }
    for (const [deep, color] of wet ? [[0.5, '#4f6b43'], [0.2, '#8aa152']] as const : [[0.62, GREENS[2]], [0.44, GREENS[1]], [0.2, GREENS[0]]] as const) { // turf on top, or weed
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(from), sy(at(from) + 1));
      c.lineTo(sx(to), sy(at(to) + 1));
      for (let i = Math.ceil(to / 0.45); i * 0.45 > from - 0.45; i--) { // at the same places wherever the camera is, or it would jiggle
        const x = Math.max(first, Math.min(last, i * 0.45));
        c.lineTo(sx(x), sy(at(x) - deep * (0.65 + 0.7 * luck(i))));
      }
      c.lineTo(sx(from), sy(at(from) - deep));
      c.fill();
    }
    c.restore();
  }

  /** A pile of pancakes, set back */
  private pillar ({ c, sx, sy, scale, high }: Place, x: number, top: number, wide: number): void {
    for (const [color, from, to, thick] of [['#a3ada7', -0.5, 0.5, 0.62], ['#bcc3b8', -0.5, 0.2, 0.44]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (let y = top, i = 0; sy(y) < high + scale; y -= 0.58, i++) {
        const grow = wide * (0.72 + 0.16 * Math.sin(i * 0.47 + x) + 0.16 * luck(i + x) + Math.min(0.5, i * 0.022));
        const middle = x + 0.35 * Math.sin(i * 0.31 + x);
        c.roundRect(sx(middle + from * grow), sy(y), (to - from) * grow * scale, thick * scale, 0.2 * scale);
      }
      c.fill();
    }
  }

  private ledge ({ c, sx, sy, scale }: Place, { x, y, w, h }: Box): void {
    for (const [from, tall, color] of [[0, h, '#6f6a64'], [0, h * 0.72, '#b3ae9f'], [0, h * 0.5, '#77726a'], [0, h * 0.42, GREENS[1]], [0, h * 0.22, GREENS[0]]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(sx(x + from), sy(y + h), w * scale, tall * scale, Math.min(tall, 0.2) * scale);
      c.fill();
    }
    c.fillStyle = '#8f8a7e';
    for (let at = 0.8; at < w - 1.4; at += 1.9) { // broken layers under it
      c.fillRect(sx(x + at), sy(y + 0.04), (0.7 + luck(x + at)) * scale, 0.24 * scale);
    }
  }

  /** The crack it comes out of. The water sucks down just before. */
  private mouth ({ c, sx, sy, scale, time }: Place, { x, y, w, beat }: Vent): void {
    const until = ((beat.phase - time) % beat.period + beat.period) % beat.period;
    const gulp = until < 0.6 ? until / 0.6 : 1;
    const ellipse = (color: string, wide: number, tall: number, down: number): void => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(sx(x + w / 2), sy(y - down), wide * scale, tall * scale, 0, 0, Math.PI * 2);
      c.fill();
    };
    ellipse('#e9e4d2', w * 0.56, 0.36, 0.08);
    ellipse('#8b7355', w * 0.5, 0.28, 0.1);
    ellipse('#2b2a30', w * 0.43, 0.21, 0.12);
    ellipse('#bfe5e6', w * 0.36 * gulp, 0.1 * gulp, 0.14);
  }

  /** A burst of spray as wide as what it throws you from, and as high as it throws */
  private spout ({ c, sx, sy, scale, time }: Place, vent: Vent): void {
    const { x, y, w, beat } = vent;
    const middle = x + w / 2;
    const now = ventAt(vent, time);
    const since = ((time - beat.phase) % beat.period + beat.period) % beat.period;
    if (since > beat.on + 0.7) {
      const until = beat.period - since;
      c.fillStyle = '#ffffff90'; // a wisp, to say it's next
      c.beginPath();
      c.ellipse(sx(middle), sy(y + 0.5), w * 0.3 * scale, Math.max(0, 0.7 - until) * 1.6 * scale, 0, 0, Math.PI * 2);
      c.fill();
      return;
    }
    const high = vent.h * (1 - (1 - Math.min(1, since / 0.16)) ** 2);
    const left = now > 0 ? 1 : 1 - (since - beat.on) / 0.7;
    const sink = now > 0 ? 0 : (1 - left) ** 2 * vent.h * 0.5;
    for (const [color, wide, tall] of [['#b9dde2', 1.12, 1], ['#e6f5f5', 0.9, 0.95], ['#ffffff', 0.62, 0.86]] as const) {
      c.globalAlpha = left * 0.88;
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 15; i++) {
        const t = i / 14;
        const r = w * wide * (0.16 + 0.2 * t + 0.07 * luck(i + x)) * (1 + 0.14 * Math.sin(time * 23 + i * 2));
        const px = middle + (luck(i * 3 + x) - 0.5) * w * wide * (0.25 + 0.5 * t) + t * (1 - left) * 1.5;
        const py = y + Math.max(0, high * tall * t - sink);
        c.moveTo(sx(px) + r * scale, sy(py));
        c.arc(sx(px), sy(py), r * scale, 0, Math.PI * 2);
      }
      c.moveTo(sx(middle - w * 0.3 * wide), sy(y));
      c.lineTo(sx(middle - w * 0.2 * wide), sy(y + Math.max(0, high * tall * 0.9 - sink)));
      c.lineTo(sx(middle + w * 0.2 * wide), sy(y + Math.max(0, high * tall * 0.9 - sink)));
      c.lineTo(sx(middle + w * 0.3 * wide), sy(y));
      c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 22; i++) { // drops thrown clear
      const t = since - luck(i) * 0.3;
      if (t > 0) {
        const px = middle + (luck(i * 3) - 0.5) * (w * 0.7 + t * 9);
        const py = y + Math.sqrt(2 * 24 * vent.h * 1.12) * (0.75 + 0.25 * luck(i * 7)) * t - 12 * t * t;
        c.moveTo(sx(px) + 0.13 * scale, sy(py));
        c.arc(sx(px), sy(Math.max(y, py)), (0.07 + luck(i * 9) * 0.1) * scale, 0, Math.PI * 2);
      }
    }
    c.fill();
    c.globalAlpha = 1;
  }

  private flax ({ c, sx, sy }: Place, x: number, y: number, size: number, flowers: boolean): void {
    for (const [color, from, grow] of [[FLAX[0], 0, 1], [FLAX[1], 1, 0.94], [FLAX[2], 2, 0.72]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = from; i < 13; i += 3) {
        const lean = (i - 6) / 6 + (luck(i + x) - 0.5) * 0.2;
        const tall = size * grow * (1 - 0.38 * lean * lean);
        c.moveTo(sx(x + lean * size * 0.14 - size * 0.045), sy(y - 0.15));
        c.quadraticCurveTo(sx(x + lean * size * 0.34 - size * 0.05), sy(y + tall * 0.7), sx(x + lean * size * 0.86), sy(y + tall * (1 - Math.abs(lean) * 0.18)));
        c.quadraticCurveTo(sx(x + lean * size * 0.34 + size * 0.06), sy(y + tall * 0.55), sx(x + lean * size * 0.14 + size * 0.045), sy(y - 0.15));
      }
      c.fill();
    }
    if (flowers) {
      c.strokeStyle = '#6b3a3a';
      c.lineWidth = Math.max(1, size * 0.03 * (sx(1) - sx(0)));
      c.beginPath();
      c.moveTo(sx(x), sy(y));
      c.quadraticCurveTo(sx(x + size * 0.05), sy(y + size), sx(x + size * 0.3), sy(y + size * 1.65));
      for (const up of [1.05, 1.22, 1.38, 1.52]) {
        c.moveTo(sx(x + size * (0.06 + (up - 1) * 0.33)), sy(y + size * up));
        c.lineTo(sx(x + size * (0.22 + (up - 1) * 0.3)), sy(y + size * (up + 0.14)));
      }
      c.stroke();
    }
  }

  private palm ({ c, sx, sy, scale }: Place, x: number, y: number, tall: number): void {
    c.fillStyle = '#8f8a72';
    c.fillRect(sx(x - 0.2), sy(y + tall), 0.4 * scale, (tall + 0.2) * scale);
    c.fillStyle = '#6b6a58';
    for (let up = 0.4; up < tall - 1; up += 0.55) {
      c.fillRect(sx(x - 0.2), sy(y + up), 0.4 * scale, 0.1 * scale);
    }
    c.fillStyle = '#9fc05c'; // the swollen green part under its crown
    c.beginPath();
    c.ellipse(sx(x), sy(y + tall), 0.34 * scale, 0.85 * scale, 0, 0, Math.PI * 2);
    c.fill();
    for (const [color, ways] of [['#4f7f4a', [0.5, 1.05, 1.6, 2.1, 2.65]], ['#86b057', [0.8, 1.35, 1.85, 2.4]]] as const) { // like a shaving brush
      c.fillStyle = color;
      c.beginPath();
      for (const way of ways) {
        const [dx, dy] = [Math.cos(way) * 3.3, Math.sin(way) * 3.3];
        c.moveTo(sx(x - 0.12), sy(y + tall + 0.6));
        c.quadraticCurveTo(sx(x + dx * 0.45 - dy * 0.1), sy(y + tall + 0.6 + dy * 0.75), sx(x + dx), sy(y + tall + 0.5 + dy * 0.8));
        c.quadraticCurveTo(sx(x + dx * 0.5 + dy * 0.12), sy(y + tall + 0.4 + dy * 0.42), sx(x + 0.12), sy(y + tall + 0.6));
      }
      c.fill();
    }
  }

  private growth (place: Place, course: Course): void {
    const { c, sx, sy, left, right, scale } = place;
    const clear = (x: number, by: number): boolean => groundAt(course, x - by) !== undefined && groundAt(course, x + by) !== undefined
      && !course.vents?.some((v) => v.y > -2 && x > v.x - by - 0.8 && x < v.x + v.w + by + 0.8);
    for (const [from, to] of [[24, 46], [126, 144], [388, 406], [730, 752]]) { // the railing along the walk
      if (to > left && from < right) {
        c.fillStyle = '#efe9d6';
        for (const up of [1.5, 0.95]) {
          c.fillRect(sx(from), sy(up), (to - from) * scale, 0.14 * scale);
        }
        for (let x = from; x <= to; x += 2) {
          c.fillRect(sx(x), sy(1.66), 0.2 * scale, 1.75 * scale);
        }
      }
    }
    for (const x of [9, 18, 53, 76, 84, 138, 174, 181, 404, 424, 438, 808, 814, 836, 871, 877]) {
      if (x > left - 5 && x < right + 5) {
        this.palm(place, x, groundAt(course, x)?.y ?? 0, 5 + luck(x) * 3.5);
      }
    }
    for (let i = Math.floor(left / 3.4) - 1; i * 3.4 < right + 3; i++) {
      const x = i * 3.4 + luck(i) * 2.4;
      const y = groundAt(course, x)?.y;
      if (y !== undefined && luck(i * 1.7) < 0.55 && clear(x, 1.2)) {
        this.flax(place, x, y, 1.1 + luck(i * 5) * 0.9, luck(i * 11) < 0.4);
      }
    }
    c.fillStyle = GREENS[0];
    c.beginPath();
    for (let i = Math.floor(left); i < right; i++) {
      const x = i + luck(i) * 0.7;
      const y = groundAt(course, x)?.y;
      if (y !== undefined && luck(i + 0.5) < 0.5 && clear(x, 0.3)) {
        for (const lean of [-0.24, 0.05, 0.3]) {
          c.moveTo(sx(x - 0.07), sy(y - 0.1));
          c.lineTo(sx(x + lean), sy(y + 0.38 - Math.abs(lean) * 0.4));
          c.lineTo(sx(x + 0.08), sy(y - 0.1));
        }
      }
    }
    c.fill();
  }

  /** Red-billed gulls and black-backed ones, which get out of her way. They're only for show. */
  private gulls ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    const her = left + (right - left) * 0.34;
    for (const { x, big } of ([[14, 0], [48, 0], [50.5, 0], [88, 1], [132, 0], [168, 0], [171, 0], [186, 1], [240, 0], [243, 0], [306, 0], [384, 1], [416, 0], [449, 0], [451.5, 0], [504, 1], [541, 0], [576, 0], [622, 0], [625, 0], [648, 1], [728, 0], [748, 1], [812, 0], [832, 0]] as const).map(([at, size]): Perched => ({ x: at, big: size === 1 }))) {
      if (her < x - 16) {
        this.up.delete(x);
      } else if (her > x - 7 && !this.up.has(x)) {
        this.up.set(x, time);
      }
      const away = this.up.has(x) ? Math.max(0, time - (this.up.get(x) ?? 0)) : 0;
      const at = x + away * 9 + away * away * 2;
      if (at < left - 2 || at > right + 2 || away > 5) {
        continue;
      }
      const size = big ? 0.95 : 0.68;
      const y = (groundAt(course, x)?.y ?? 0) + (away > 0 ? away * 5.5 : 0);
      const back = big ? '#2a2d35' : '#a9b2bd';
      const legs = big ? '#dfb63c' : '#d2392e';
      c.save();
      c.translate(sx(at), sy(y));
      c.scale(scale * size, scale * size);
      if (away === 0) {
        c.fillStyle = legs;
        c.fillRect(-0.1, -0.34, 0.07, 0.36);
        c.fillRect(0.08, -0.34, 0.07, 0.36);
      }
      c.fillStyle = '#fdfcf6';
      c.beginPath();
      c.ellipse(0, -0.56, 0.52, 0.25, away > 0 ? -0.15 : -0.28, 0, Math.PI * 2);
      c.ellipse(0.42, -0.94, 0.19, 0.18, 0, 0, Math.PI * 2);
      c.ellipse(0.34, -0.76, 0.17, 0.24, 0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = big ? '#f2b531' : '#c9302b';
      c.beginPath();
      c.moveTo(0.58, -1);
      c.lineTo(0.88, -0.88);
      c.lineTo(0.57, -0.85);
      c.fill();
      c.fillStyle = '#1b1a20';
      c.fillRect(0.46, -1, 0.06, 0.06);
      const beat = Math.sin(time * (big ? 15 : 19) + x);
      c.fillStyle = back;
      c.beginPath();
      if (away > 0) {
        c.moveTo(0.26, -0.66);
        c.quadraticCurveTo(0.1, -0.7 - beat * 0.5, -0.25, -0.68 - beat * 1.05);
        c.quadraticCurveTo(-0.3, -0.6 - beat * 0.3, -0.34, -0.56);
      } else {
        c.ellipse(-0.14, -0.6, 0.42, 0.18, -0.3, 0, Math.PI * 2);
      }
      c.fill();
      c.fillStyle = '#1b1a20';
      c.beginPath(); // black tips
      if (away > 0) {
        c.arc(-0.25, -0.68 - beat * 0.98, 0.07, 0, Math.PI * 2);
      } else {
        c.moveTo(-0.42, -0.56);
        c.lineTo(-0.82, -0.36);
        c.lineTo(-0.44, -0.42);
      }
      c.fill();
      c.restore();
    }
  }

  private end ({ c, sx, sy, scale, high, camera }: Place, { x, w }: Box): void {
    const near = x < 0;
    const edge = near ? x + w : x;
    c.fillStyle = '#8d8a80';
    c.fillRect(near ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
    for (let k = Math.floor((camera.y - 30) / PANCAKE); k * PANCAKE < camera.y + 30; k++) {
      c.fillStyle = k % 2 ? '#6f6c66' : '#aaa698';
      c.fillRect(near ? sx(edge - 30) : sx(edge), sy(k * PANCAKE), 30 * scale, 0.12 * scale);
      if (k % 5 === 0) {
        fern(c, sx(edge), sy(k * PANCAKE), (1.6 + luck(k)) * scale, '#4f7f4a', '#8fb04c');
      }
    }
  }

  /** On the ground in the flax, as theirs are */
  private nest (place: Place, course: Course): void {
    const x = course.chase?.den ?? 0;
    const { c, sx, sy, left, right } = place;
    if (x < left - 8 || x > right + 8) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    for (const [dx, size] of [[-1.2, 2.6], [1.2, 3.3], [3.4, 3.1], [5.4, 2.5]] as const) {
      this.flax(place, x + dx, y, size, dx > 0 && dx < 4);
    }
    c.fillStyle = '#7d6240';
    c.beginPath();
    c.ellipse(sx(x + 2.2), sy(y + 0.1), sx(2.1) - sx(0), sx(0.62) - sx(0), 0, Math.PI, 0);
    c.fill();
    c.strokeStyle = '#d3b377';
    c.lineWidth = Math.max(1, 0.1 * place.scale);
    c.beginPath();
    for (let i = 0; i < 18; i++) {
      const at = x + 0.1 + luck(i) * 3.2;
      c.moveTo(sx(at), sy(y + 0.1 + luck(i * 3) * 0.5));
      c.lineTo(sx(at + 1.1), sy(y + 0.1 + luck(i * 5) * 0.55));
    }
    c.stroke();
  }
}
