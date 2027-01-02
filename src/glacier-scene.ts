import { seeded } from './random.ts';
import { around, Backdrop, bough, bramble, bush, clouds, fern, hill, mist, ponga, strata, tree, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, type Box, type Course, type Pool } from './world.ts';

const FACE = 612; // where the ice ends
const TUNNEL = { from: 520, to: 580, roof: -46, floor: -53 };
const FOREST = 782;
const SNOW = ['#ffffff', '#e4f2fa', '#bfe2f3', '#86c6e3', '#4f9dcb'];
const ICE = ['#c9f3ff', '#7fd3ee', '#58bce2', '#3c9bcf', '#2a78b2'];
const DIRTY = ['#b9c6cb', '#93b9c9', '#78aac2', '#5f93b3', '#477a9e'];
const ROCK = ['#b9b8b0', '#98978f', '#83827c', '#716f6b', '#5f5d5b'];
const MOSS = ['#a9c95c', '#7a9a4c', '#87857b', '#737069', '#5f5d5b'];
const GREENS = ['#9cc763', '#5f9a54', '#3d7149', '#5f4d41'] as const;

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
const part = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));

/** A rocky peak with snow on it, lit from the left */
function peak (c: CanvasRenderingContext2D, x: number, foot: number, wide: number, tall: number, [light, dark, snow, shade]: readonly [string, string, string, string], random: () => number): void {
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

/** A row of broken ice, all points and blue shadows */
function seracs (c: CanvasRenderingContext2D, wide: number, foot: number, tall: number, count: number, [light, mid, dark]: readonly [string, string, string], random: () => number): void {
  for (let i = 0; i < count; i++) {
    const [x, w, h, lean] = [wide * (i + random() * 0.7) / count, wide / count * (0.55 + random() * 0.5), tall * (0.35 + random() * 0.65), random() - 0.5];
    around(c, () => {
      const top = x + lean * w * 0.6;
      for (const [color, points] of [
        [mid, [[-1, 0], [-0.72, 0.62], [-0.2, 1], [0.24, 0.9], [0.7, 0.5], [1, 0]]],
        [light, [[-1, 0], [-0.72, 0.62], [-0.2, 1], [0, 0.62], [-0.3, 0]]],
        [dark, [[0.24, 0.9], [0.7, 0.5], [1, 0], [0.42, 0], [0.36, 0.45]]]
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [px, py] of points) {
          c.lineTo((py > 0.5 ? top : x) + px * w * 0.62, foot - py * h);
        }
        c.fill();
      }
    });
  }
}

const HEIGHTS: readonly Layer[] = [
  { far: 0.01, top: 0, high: 0.5, paint: (c, wide, high) => { clouds(c, wide, high * 1.15, seeded(801)); } },
  { far: 0.04, top: 0.08, high: 0.52, below: '#cfe6f2', paint: (c, wide, high) => {
    const random = seeded(809);
    for (let i = 0; i < 6; i++) {
      peak(c, wide * (i + random() * 0.5) / 6, high, wide * (0.14 + random() * 0.07), high * (0.55 + random() * 0.4), ['#8fa3b8', '#6f86a2', '#ffffff', '#cfe0ef'], random);
    }
    mist(c, wide, high * 0.35, high, [225, 240, 248], 0.75);
  } },
  { far: 0.1, top: 0.3, high: 0.34, below: '#d9edf6', paint: (c, wide, high) => { // the valley's walls, scraped bare by ice that used to reach higher
    const random = seeded(811);
    for (let i = 0; i < 4; i++) {
      peak(c, wide * (i + random() * 0.4) / 4, high, wide * (0.17 + random() * 0.05), high * (0.6 + random() * 0.3), ['#8d8f92', '#6d747f', '#f4fafd', '#bcd3e4'], random);
    }
    mist(c, wide, high * 0.3, high, [217, 237, 246], 0.8);
  } },
  { far: 0.2, top: 0.42, high: 0.28, below: '#bfe3f2', paint: (c, wide, high) => {
    const random = seeded(821);
    seracs(c, wide, high * 0.8, high * 0.5, 34, ['#eef9fd', '#cdeaf6', '#a3d3ea'], random);
    seracs(c, wide, high, high * 0.5, 26, ['#f7fdff', '#cbeaf6', '#93cbe7'], random);
    c.fillStyle = '#cbe9f5';
    c.fillRect(0, high * 0.97, wide, high);
    mist(c, wide, 0, high, [225, 242, 249], 0.35);
  } },
  { far: 0.36, top: 0.56, high: 0.3, below: '#8ccbe6', paint: (c, wide, high) => {
    const random = seeded(823);
    seracs(c, wide, high, high * 0.8, 17, ['#f2fbff', '#b4e0f1', '#74bfe1'], random);
    c.fillStyle = '#9fd6ec';
    c.fillRect(0, high * 0.96, wide, high);
    mist(c, wide, 0, high, [214, 238, 248], 0.35);
  } }
];

const VALLEY: readonly Layer[] = [
  { far: 0.01, top: 0, high: 0.5, paint: (c, wide, high) => { clouds(c, wide, high, seeded(827)); } },
  { far: 0.03, top: 0.04, high: 0.5, below: '#b7cbc4', paint: (c, wide, high) => { // looking back up, at where the ice comes from
    const random = seeded(829);
    for (let i = 0; i < 5; i++) {
      peak(c, wide * (i + random() * 0.4) / 5, high, wide * (0.16 + random() * 0.05), high * (0.6 + random() * 0.35), ['#8ea0ae', '#73899b', '#ffffff', '#d5e4ee'], random);
    }
    mist(c, wide, high * 0.35, high, [206, 222, 218], 0.8);
  } },
  { far: 0.09, top: 0.16, high: 0.5, below: '#7c9a7f', paint: (c, wide, high) => { // steep bush, a bare band that the ice left, and falls
    const random = seeded(839);
    for (let i = 0; i < 5; i++) {
      const [x, w, tall] = [wide * (i + random() * 0.4) / 5, wide * (0.14 + random() * 0.04), high * (0.68 + random() * 0.28)];
      hill(c, x, high, w, tall, '#6f9a66', '#55805a', random() - 0.5);
      around(c, () => {
        c.fillStyle = '#eef6f5d8'; // a fall
        c.beginPath();
        c.moveTo(x - w * 0.3, high - tall * 0.62);
        c.lineTo(x - w * 0.285, high - tall * 0.62);
        c.lineTo(x - w * 0.31, high - tall * 0.2);
        c.lineTo(x - w * 0.34, high - tall * 0.2);
        c.fill();
      });
    }
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = '#a29d90';
    c.beginPath();
    c.moveTo(0, high);
    for (let i = 0; i <= 60; i++) {
      c.lineTo(wide * i / 60, high * (0.76 - 0.05 * Math.sin(i / 60 * Math.PI * 6) - 0.02 * Math.sin(i / 60 * Math.PI * 22)));
    }
    c.lineTo(wide, high);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    mist(c, wide, high * 0.3, high, [206, 222, 210], 0.45);
  } },
  { far: 0.24, top: 0.5, high: 0.24, below: '#a9aaa2', paint: (c, wide, high) => { // gravel the river moves about, and the first trees
    const random = seeded(853);
    for (let i = 0; i < 9; i++) {
      bush(c, wide * (i + random()) / 9, high * 0.62, wide * (0.05 + random() * 0.05), high * (0.3 + random() * 0.25), i % 2 ? '#4f7f52' : '#62935a', random);
    }
    c.fillStyle = '#b5b6ad';
    c.fillRect(0, high * 0.6, wide, high);
    for (let i = 0; i < 420; i++) {
      const [x, deep] = [wide * random(), random()];
      c.fillStyle = ['#c9cac1', '#9c9d96', '#8b8d88'][i % 3];
      c.beginPath();
      c.ellipse(x, high * (0.62 + deep * 0.38), wide * 0.003 * (0.5 + deep), high * 0.012 * (0.5 + deep), 0, 0, Math.PI * 2);
      c.fill();
    }
    mist(c, wide, 0, high, [214, 224, 214], 0.35);
  } }
];

/** From the snow down the ice, through it, and out to where the rainforest begins */
export class GlacierScene implements Scene {
  readonly deep = 2.4;
  private readonly heights = new Backdrop(HEIGHTS);
  private readonly valley = new Backdrop(VALLEY);
  private readonly broke = new Map<number, number>(); // when each ledge gave way, by where it is

  water (): string {
    return '#9fc0c680';
  }

  back (place: Place): void {
    const { c, wide, high, camera } = place;
    const low = part(camera.x, 545, 575); // while she's in the tunnel
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, low < 0.5 ? '#3f8fd0' : '#6aaedb');
    sky.addColorStop(1, low < 0.5 ? '#d3ecf7' : '#e6f0e6');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const level = { ...place, camera: { x: camera.x, y: camera.y * 0.25 } }; // it goes down a long way, and the mountains shouldn't
    if (low < 1) {
      this.heights.draw(level);
    }
    this.valley.draw(level, low);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const { left, right, bird, time } = place;
    const seen = ({ x, w }: { x: number, w: number }, spare = 3): boolean => x < right + spare && x + w > left - spare;
    this.crevasses(place, course);
    this.tunnel(place);
    for (const box of boxes) { // ice that the high ledges are the tops of, set back
      if (box.h === 0.6 && box.y > -60 && seen(box)) {
        this.serac(place, box);
      }
    }
    for (const pool of course.pools ?? []) {
      if (seen(pool)) {
        this.river(place, pool);
      }
    }
    for (const piece of course.ground) {
      strata(place, piece, this.zones(course));
    }
    this.surface(place, course);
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
        } else if (!on && time - (this.broke.get(box.x) ?? time) > 1.2) {
          this.broke.delete(box.x);
        }
        this.ledge(place, box, give, this.broke.get(box.x));
      } else {
        this.box(place, box);
      }
    });
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    this.hollow(place, course);
  }

  /** Snow blowing about at the top */
  front ({ c, sx, sy, scale, left, right, camera, time }: Place): void {
    const share = 1 - part(camera.x, 120, 330);
    if (share <= 0) {
      return;
    }
    c.fillStyle = `rgb(255 255 255 / ${0.85 * share})`;
    c.beginPath();
    const wrap = (at: number, from: number, size: number): number => from + (((at - from) % size) + size) % size;
    for (let i = 0; i < 180; i++) { // in a patch of sky that repeats, so it stays put as she runs by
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

  /** Snow where there's no ice to slide on, so that what looks like ice is */
  private zones (course: Course): Zones {
    this.kinds ??= [
      [-99, SNOW],
      ...(course.ice ?? []).flatMap(([from, to]) => [[from, ICE], [to, to === FACE ? DIRTY : SNOW]] as const).slice(0, -1),
      [FACE - 24, DIRTY], // where rock from the valley has worked its way in
      [FACE, ROCK], [FOREST, MOSS]
    ];
    return this.kinds;
  }

  private kinds: Zones | undefined;

  /** What's behind the gaps: blue walls, going down into the dark */
  private crevasses (place: Place, course: Course): void {
    const { c, sx, sy, left, right, high } = place;
    course.ground.forEach((piece, i) => {
      const before = course.ground[i - 1]?.at(-1);
      if (!before || piece[0][0] > FACE || piece[0][0] < left || before[0] > right) {
        return;
      }
      const [[from, a], [to, b]] = [before, piece[0]];
      const top = Math.max(a, b);
      const deep = c.createLinearGradient(0, sy(top), 0, sy(Math.min(a, b) - 9));
      deep.addColorStop(0, '#a5e0f3');
      deep.addColorStop(0.35, '#4fa9d6');
      deep.addColorStop(1, '#123f73');
      const edge = (x: number): number => a + (b - a) * (x - from) / (to - from) - 1 - luck(x) * 1.3;
      c.fillStyle = deep;
      c.beginPath();
      c.moveTo(sx(from) - 1, high + 1);
      for (let x = from; x <= to; x += 1) {
        c.lineTo(sx(x), sy(edge(x)));
      }
      c.lineTo(sx(to) + 1, high + 1);
      c.fill();
      for (let x = from + 0.5, k = 0; x < to; x += 1.15, k++) { // folds in it
        c.fillStyle = k % 2 ? '#ffffff26' : '#0b315f38';
        c.beginPath();
        c.moveTo(sx(x), sy(edge(Math.round(x)) - 0.5));
        c.quadraticCurveTo(sx(x + 0.9), sy(top - 7), sx(x + 0.2 + luck(k)), high + 1);
        c.lineTo(sx(x + 1 + luck(k)), high + 1);
        c.quadraticCurveTo(sx(x + 1.3), sy(top - 6), sx(x), sy(edge(Math.round(x)) - 0.5));
        c.fill();
      }
    });
  }

  private tunnel ({ c, sx, sy, scale, left, right, high }: Place): void {
    const { from, to, roof, floor } = TUNNEL;
    if (from - 4 > right || to + 6 < left) {
      return;
    }
    const inside = c.createLinearGradient(sx(from), 0, sx(to), 0); // brightest by its mouths
    for (const [at, color] of [[0, '#8fe0ea'], [0.14, '#3ea9bd'], [0.5, '#1f7f9c'], [0.84, '#43aebd'], [1, '#b9f0ee']] as const) {
      inside.addColorStop(at, color);
    }
    c.fillStyle = inside;
    c.fillRect(sx(from), sy(roof + 1), (to - from) * scale, (roof - floor + 4) * scale);
    for (let row = 0; row < 4; row++) { // long folds that running water left in its walls
      for (let i = Math.floor((Math.max(from, left) - 12) / 7); i * 7 < Math.min(to, right); i++) {
        const x = i * 7 + luck(i * 7 + row) * 5;
        const long = 5 + luck(i * 3 + row) * 5;
        if (x < from + 1 || x + long > to - 1) {
          continue;
        }
        const y = roof - 1 - row * 1.5 - luck(i + row * 5) * 0.7;
        const fat = 0.5 + luck(i * 11 + row) * 0.7;
        c.fillStyle = (i + row) % 2 ? '#d8fbff26' : '#0c4f6b33';
        c.beginPath();
        c.moveTo(sx(x), sy(y - 0.4));
        c.bezierCurveTo(sx(x + long * 0.3), sy(y + fat), sx(x + long * 0.7), sy(y + fat * 0.6), sx(x + long), sy(y + 0.3));
        c.bezierCurveTo(sx(x + long * 0.7), sy(y - fat * 0.1), sx(x + long * 0.35), sy(y - fat * 0.5), sx(x), sy(y - 0.4));
        c.fill();
      }
    }
    // The ice above it, from its roof up
    const over = c.createLinearGradient(0, sy(roof + 9), 0, sy(roof));
    over.addColorStop(0, '#9bd6ec');
    over.addColorStop(0.7, '#5cb9dc');
    over.addColorStop(1, '#2f8fba');
    c.fillStyle = over;
    c.fillRect(sx(from - 2), -1, (to - from + 2) * scale, sy(roof) + 1);
    for (let i = Math.floor(Math.max(from, left) / 2.9) - 1; i * 2.9 < Math.min(to, right) + 2; i++) { // facets
      const x = i * 2.9 + luck(i) * 1.4;
      if (x < from - 1 || x + 3 > to) {
        continue;
      }
      const y = roof + 2 + luck(i * 3) * 5;
      c.fillStyle = i % 2 ? '#ffffff38' : '#1f6fa52c';
      c.beginPath();
      c.moveTo(sx(x), sy(y + 7));
      c.lineTo(sx(x + 1.8 + luck(i * 5)), sy(y + 3));
      c.lineTo(sx(x + 1.1), sy(y - 1));
      c.fill();
    }
    c.fillStyle = '#d9f7fb';
    for (let i = Math.ceil(Math.max(from, left - 2) / 1.3); i * 1.3 < Math.min(to, right + 2); i++) { // a rim along it, above her head
      const x = i * 1.3;
      c.fillRect(sx(x), sy(roof + 0.16 + 0.1 * luck(i)), Math.min(1.35, to - x) * scale, 0.14 * scale);
    }
    c.fillStyle = '#ffffff70'; // and its mouths
    c.fillRect(sx(from - 2), 0, 0.5 * scale, Math.min(high, sy(roof)));
    c.fillRect(sx(to) - 0.4 * scale, 0, 0.4 * scale, Math.min(high, sy(roof)));
  }

  private serac ({ c, sx, sy, high }: Place, { x, y, w }: Box): void {
    const middle = x + w / 2;
    for (const [color, from, to] of [['#a9d8ec', -0.34, 0.34], ['#d5eff8', -0.34, -0.04], ['#86c3e0', 0.16, 0.34]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(middle + from * w), sy(y + 0.3));
      c.lineTo(sx(middle + to * w), sy(y + 0.3));
      c.lineTo(sx(middle + to * w * 1.15 + 0.3), sy(y - 5));
      c.lineTo(sx(middle + to * w * 1.5), high + 1);
      c.lineTo(sx(middle + from * w * 1.5), high + 1);
      c.lineTo(sx(middle + from * w * 1.1 + 0.3), sy(y - 4));
      c.fill();
    }
  }

  private river ({ c, sx, sy, scale, high, time }: Place, { x, w, y }: Pool): void {
    c.fillStyle = '#87867f';
    c.fillRect(sx(x) - 1, sy(y - this.deep), w * scale + 2, high);
    const milk = c.createLinearGradient(0, sy(y), 0, sy(y - this.deep)); // rock flour makes it pale
    milk.addColorStop(0, '#bcd3d3');
    milk.addColorStop(1, '#8aa9ae');
    c.fillStyle = milk;
    c.fillRect(sx(x) - 1, sy(y), w * scale + 2, this.deep * scale);
    c.fillStyle = '#ffffff80';
    for (let i = 0; i < 7; i++) {
      const at = (luck(i) * w + time * (1.6 + luck(i * 3))) % (w - 1.4);
      c.fillRect(sx(x + at), sy(y - 0.3 - luck(i * 5) * 1.5), 1.3 * scale, 0.07 * scale);
    }
  }

  /** What shows on the ice and the snow, and the stones after them */
  private surface ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const edges = course.ground.map((piece) => [piece[0][0], piece[piece.length - 1][0]] as const);
    const room = (x: number, by: number): boolean => edges.some(([from, to]) => x - by > from && x + by < to);
    const icy = (x: number): boolean => course.ice?.some(([from, to]) => x > from && x < to) === true;
    for (let i = Math.floor(left / 2.7) - 1; i * 2.7 < right + 2; i++) { // facets in what's below
      const x = i * 2.7 + luck(i) * 1.5;
      const y = groundAt(course, x)?.y;
      if (y === undefined || x > FACE - 1.5 || !room(x, 1.6)) {
        continue;
      }
      const top = y - 1 - luck(i * 3) * 1.6;
      c.fillStyle = i % 2 ? '#ffffff4a' : '#1d6ba026';
      c.beginPath();
      c.moveTo(sx(x), sy(top));
      c.lineTo(sx(x + 1.5), sy(top - 1.6 - luck(i * 5) * 2));
      c.lineTo(sx(x + 0.5), sy(top - 4.5 - luck(i * 7) * 3));
      c.lineTo(sx(x - 1), sy(top - 2));
      c.fill();
    }
    for (let i = Math.floor(left / 1.3); i < right / 1.3; i++) {
      const x = i * 1.3 + luck(i) * 0.9;
      const at = groundAt(course, x);
      if (!at || !room(x, 0.9)) {
        continue;
      }
      if (x < FACE) {
        if (icy(x)) { // a shine along it
          const end = groundAt(course, x + 0.8)?.y ?? at.y;
          c.strokeStyle = '#ffffff';
          c.lineWidth = 0.09 * scale;
          c.beginPath();
          c.moveTo(sx(x), sy(at.y - 0.13));
          c.lineTo(sx(x + 0.8), sy(end - 0.13));
          c.stroke();
        } else if (i % 2) { // drifts
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.ellipse(sx(x), sy(at.y), (0.7 + luck(i * 3) * 0.6) * scale, 0.16 * scale, 0, Math.PI, 0);
          c.fill();
        }
      } else if (x < FOREST + 20) { // stones the river left
        const r = 0.12 + luck(i * 3) ** 2 * 0.34;
        for (const [color, size, shift] of [['#7e7d78', 1, 0], ['#c8c7be', 0.72, -0.2]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(sx(x + shift * r), sy(at.y + r * 0.2 - shift * r * 0.5), r * 1.35 * size * scale, r * 0.8 * size * scale, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    for (const [from, to] of edges) { // lips on the edges of the ice
      for (const [x, way] of [[from, 1], [to, -1]] as const) {
        const y = groundAt(course, x + way * 0.05)?.y;
        if (y !== undefined && x > 50 && x <= FACE && x > left - 2 && x < right + 2) {
          c.fillStyle = '#ffffff80';
          c.fillRect(way > 0 ? sx(x) : sx(x) - 0.28 * scale, sy(y), 0.28 * scale, 9 * scale);
        }
      }
    }
  }

  /** Ice that holds for a moment. The snow bridge is the long one. */
  private ledge ({ c, sx, sy, scale, time }: Place, { x, y, w, h }: Box, give: number, broke: number | undefined): void {
    const top = y + h;
    const long = w > 10;
    if (broke !== undefined) { // in pieces, on its way down
      const age = time - broke;
      for (let i = 0; i < w / 0.9; i++) {
        const fall = Math.max(0, age - luck(i) * 0.15);
        c.save();
        c.translate(sx(x + 0.45 + i * 0.9), sy(top - 0.4 - 15 * fall * fall));
        c.rotate((luck(i * 3) - 0.5) * 6 * fall);
        c.fillStyle = i % 2 ? '#e9f8fd' : '#9fdcf0';
        c.beginPath();
        c.moveTo(-0.45 * scale, -0.35 * scale);
        c.lineTo(0.42 * scale, -0.38 * scale);
        c.lineTo(0.3 * scale, 0.36 * scale);
        c.lineTo(-0.2 * scale, 0.44 * scale);
        c.fill();
        c.restore();
      }
      return;
    }
    const shake = give > 0 ? 0.05 * give * Math.sin(time * 70) : 0;
    const under = (at: number): number => long ? 0.55 + 1.5 * (2 * at / w - 1) ** 4 : h * (0.7 + 0.9 * luck(Math.round(at * 2) + x));
    for (const [color, deep] of [[long ? '#a9d9ed' : '#6cc4e4', 1], [long ? '#dff2fa' : '#a9e3f4', 0.6]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + shake), sy(top));
      c.lineTo(sx(x + w + shake), sy(top));
      for (let at = w; at >= 0; at -= 0.5) {
        c.lineTo(sx(x + at + shake), sy(top - under(at) * deep));
      }
      c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(sx(x + shake - 0.05), sy(top), (w + 0.1) * scale, 0.24 * scale, 0.12 * scale);
    c.fill();
    c.strokeStyle = '#2f86b4'; // cracks that were always there, and then more of them
    c.lineWidth = 0.07 * scale;
    c.beginPath();
    for (let i = 0; i < w / 1.5; i++) {
      if (i % 4 && luck(i * 5 + x) > give * 1.3) {
        continue;
      }
      const at = x + 0.3 + i * 1.5 + luck(i * 3 + x) * 0.9 + shake;
      const way = luck(i * 7 + x) > 0.5 ? 1 : -1;
      c.moveTo(sx(at), sy(top - 0.1));
      c.lineTo(sx(at + way * 0.12), sy(top - 0.24));
      c.lineTo(sx(at + way * 0.05), sy(top - 0.34));
      c.lineTo(sx(at + way * (0.2 + 0.3 * give)), sy(top - 0.46 - 0.25 * give));
    }
    c.stroke();
  }

  private box (place: Place, { x, y, w, h }: Box): void {
    const { c, sx, sy, scale, high, camera } = place;
    const top = y + h;
    if (h > 100) { // the ends
      const start = x < 0;
      const edge = start ? x + w : x;
      c.fillStyle = start ? '#d5ebf5' : '#3d7149';
      c.fillRect(start ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = Math.floor((camera.y - 14) / 1.7) * 1.7; up < camera.y + 16; up += 1.7) {
        if (start) {
          c.fillStyle = luck(up) > 0.5 ? '#ffffff' : '#b4dbec';
          c.beginPath();
          c.moveTo(sx(edge), sy(up + 1.5));
          c.lineTo(sx(edge), sy(up));
          c.lineTo(sx(edge - 2.5 - luck(up + 1) * 2), sy(up + 0.4));
          c.fill();
        } else {
          fern(c, sx(edge), sy(up), (2 + luck(up)) * scale, '#3d7149', '#8dbb62');
        }
      }
    } else if (h > 50) { // the ice over the way into the tunnel
      c.fillStyle = '#8fd2ea';
      c.fillRect(sx(x), sy(top), w * scale, h * scale);
      c.fillStyle = '#e4f8fd';
      c.fillRect(sx(x), sy(top), 0.5 * scale, h * scale);
      c.fillStyle = '#bfeaf6';
      for (const [at, long] of [[0.15, 1], [0.7, 0.6], [1.3, 0.8]]) { // icicles, out of her way
        c.beginPath();
        c.moveTo(sx(x + at), sy(y + long));
        c.lineTo(sx(x + at + 0.4), sy(y + long));
        c.lineTo(sx(x + at + 0.2), sy(y));
        c.fill();
      }
    } else if (y > -66 && y < -60) { // logs the river brought down
      bough(place, x, y, w, h);
    } else if (h === 0.6) { // the tops of the seracs
      for (const [from, tall, color] of [[0, h, '#4fb0d8'], [0, h * 0.68, '#a5e2f4'], [0, h * 0.4, '#ffffff']] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(sx(x + from), sy(top), w * scale, tall * scale, Math.min(tall, 0.2) * scale);
        c.fill();
      }
      c.fillStyle = '#a5e2f4';
      for (let at = 0.5; at < w - 0.6; at += 0.9) {
        c.beginPath();
        c.moveTo(sx(x + at), sy(y + 0.05));
        c.lineTo(sx(x + at + 0.34), sy(y + 0.05));
        c.lineTo(sx(x + at + 0.17), sy(y - 0.25 - luck(x + at) * 0.7));
        c.fill();
      }
    } else { // blocks that have come off the face
      const middle = x + w / 2;
      for (const [color, points] of [
        [DIRTY[2], [[x, top], [x + w, top], [x + w, y - 9], [x, y - 9]]],
        ['#d3edf5', [[x, top], [middle - 1, top], [x + w * 0.3, y - 1], [x, y - 2]]],
        [DIRTY[4], [[x + w * 0.72, top], [x + w, top], [x + w, y - 9], [x + w * 0.6, y - 3]]]
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [px, py] of points) {
          c.lineTo(sx(px), sy(py));
        }
        c.fill();
      }
      c.fillStyle = '#ffffff';
      c.fillRect(sx(x), sy(top), w * scale, 0.22 * scale);
    }
  }

  /** Green comes back a little at a time, the further it is from the ice */
  private growth ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const [x, tall, kind] of [[699, 2, 1], [713, 2.6, 1], [750, 3.4, 0], [762, 3, 1], [787, 6, 0], [794, 5, 1], [800, 8, 0], [812, 6, 1], [819, 9, 0], [828, 5.6, 1], [834, 8, 0], [856, 9.5, 0], [863, 6, 1], [869, 9, 0]]) {
      const floor = groundAt(course, x);
      if (floor && x > left - 8 && x < right + 8) {
        if (kind === 0) {
          tree(c, sx(x), sy(floor.y - 0.2), tall * scale, GREENS);
        } else {
          ponga(c, sx(x), sy(floor.y - 0.2), tall * scale, '#3d7149', '#8dbb62', '#5f4d41');
        }
      }
    }
    for (let i = Math.floor(Math.max(left, 660) / 1.9); i * 1.9 < right + 2; i++) {
      const x = i * 1.9 + luck(i) * 1.1;
      const floor = groundAt(course, x);
      if (floor && groundAt(course, x - 1) && groundAt(course, x + 1) && luck(i * 1.3) < part(x, 660, 800) * 0.75) {
        fern(c, sx(x), sy(floor.y), (0.7 + luck(i * 5) * 0.7) * scale, '#4f8452', '#9cc763', true);
      }
    }
  }

  /** Where it keeps its things, under the roots of a big tree. None of them were its to begin with. */
  private hollow ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = (course.chase?.den ?? 0) + 2;
    if (x < left - 12 || x > right + 8) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    c.fillStyle = '#6a5445';
    c.beginPath();
    c.moveTo(sx(x - 4.2), sy(y - 0.1));
    c.quadraticCurveTo(sx(x - 1.9), sy(y + 1), sx(x - 1.7), sy(y + 4));
    c.lineTo(sx(x - 1.5), sy(y + 30));
    c.lineTo(sx(x + 1.8), sy(y + 30));
    c.lineTo(sx(x + 2), sy(y + 4));
    c.quadraticCurveTo(sx(x + 2.2), sy(y + 1), sx(x + 4.8), sy(y - 0.1));
    c.fill();
    c.fillStyle = '#84695460';
    c.fillRect(sx(x - 1.4), sy(y + 30), 0.9 * scale, 26 * scale);
    c.fillStyle = '#7fae55';
    for (const [dx, up] of [[-1.5, 5], [1.1, 7.5], [-0.9, 9.5], [1.4, 3.8]]) {
      c.beginPath();
      c.ellipse(sx(x + dx), sy(y + up), 0.7 * scale, 0.35 * scale, 0.3, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#2a201d';
    c.beginPath();
    c.ellipse(sx(x + 0.1), sy(y), 1.5 * scale, 1.9 * scale, 0, Math.PI, 0);
    c.fill();
    const thing = (dx: number, wide: number, tall: number, color: string): void => {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(sx(x + dx), sy(y + tall), wide * scale, tall * scale, 0.1 * scale);
      c.fill();
    };
    thing(-1, 0.7, 0.45, '#d8452f'); // a boot
    thing(-1, 0.34, 0.95, '#d8452f');
    thing(-0.1, 0.5, 0.75, '#f2b531'); // a mug
    thing(0.6, 0.6, 0.3, '#3f8fd0'); // one glove
    thing(2.9, 0.16, 2.6, '#c9ced0'); // and an aerial
    c.strokeStyle = '#c9ced0';
    c.lineWidth = 0.09 * scale;
    c.beginPath();
    for (const up of [1.7, 2.1, 2.5]) {
      c.moveTo(sx(x + 2.5), sy(y + up));
      c.lineTo(sx(x + 3.5), sy(y + up));
    }
    c.stroke();
  }
}
