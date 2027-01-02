import { seeded } from './random.ts';
import { around, Backdrop, bramble, bush, clouds, fern, hill, mist, ponga, strata, tree, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { groundAt, liftAt, moverAt, waterAt, type Box, type Course, type Pool } from './world.ts';

const WHARF = 112; // where the land stops
const STORM = [190, 290] as const; // over which the city gives way to it
const SUN = [640, 745] as const; // and it gives way to the Sounds
const CLAY = ['#b9d06a', '#7ba04f', '#c0a277', '#a58a66', '#8a7358'];
const ROCK = ['#a9c061', '#7d9150', '#a59a8c', '#877d73', '#6d655f'];
const GROUND: Zones = [[-99, ROCK], [800, CLAY]];
const GREENS = ['#a3c866', '#6c9c55', '#47754d', '#6d5848'] as const;
const BOATS = [['#f7f4ea', '#c8442f'], ['#26506b', '#f2c14e'], ['#f2ede0', '#2f7f83']] as const;
const CARGO = [['#b5482f', '#d2674a', '#8c3424'], ['#d39a35', '#ebbb59', '#a87522'], ['#2f7f83', '#4ba3a3', '#215f65']] as const;

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
const part = (x: number, [from, to]: readonly [number, number]): number => Math.max(0, Math.min(1, (x - from) / (to - from)));

const CITY: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.5, paint: (c, wide, high) => { // high thin cloud
    const random = seeded(503);
    for (let i = 0; i < 26; i++) {
      const [x, y, w, h] = [wide * random(), high * random(), wide * (0.06 + random() * 0.16), high * (0.02 + random() * 0.05)];
      around(c, () => {
        c.fillStyle = i % 2 ? '#ffffff58' : '#f3eee470';
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
        c.fill();
      });
    }
  } },
  { far: 0.05, top: 0.24, high: 0.42, below: '#8fa79a', paint: (c, wide, high) => { // steep hills, with houses all the way up
    const random = seeded(509);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.6) / 6, high, wide * (0.15 + random() * 0.08), high * (0.55 + random() * 0.35), '#9db7a2', '#8aa695', random() - 0.5);
    }
    c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      const [x, y, size] = [wide * random(), high * (0.35 + 0.6 * Math.sqrt(random())), wide * (0.0035 + random() * 0.002)];
      c.fillStyle = ['#f4efe3', '#e9dfce', '#dfe5e4'][i % 3];
      c.fillRect(x, y, size * 1.5, size);
      c.fillStyle = ['#b9684f', '#7d8a8c', '#a65a48'][i % 3];
      c.beginPath();
      c.moveTo(x - size * 0.2, y);
      c.lineTo(x + size * 0.75, y - size * 0.7);
      c.lineTo(x + size * 1.7, y);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    mist(c, wide, high * 0.1, high, [226, 228, 222], 0.55);
  } },
  { far: 0.14, top: 0.36, high: 0.36, below: '#7fa3a8', paint: (c, wide, high) => { // the city along the water
    const random = seeded(521);
    for (const [colors, tall, count] of [[['#a9b7bd', '#b8c2c4', '#9fadb5'], 0.8, 44], [['#8b9ca5', '#c9c5ba', '#7c8d98', '#b59a8c', '#a7b6b8'], 0.58, 52]] as const) {
      for (let i = 0; i < count; i++) {
        const [x, w, h] = [wide * (i + random() * 0.5) / count, wide * (0.012 + random() * 0.012), high * tall * (0.3 + random() ** 2 * 0.7)];
        const color = colors[Math.floor(random() * colors.length)];
        around(c, () => {
          c.fillStyle = color;
          c.fillRect(x, high * 0.88 - h, w, h);
          c.fillStyle = '#ffffff3c';
          c.fillRect(x, high * 0.88 - h, w * 0.3, h);
          c.fillStyle = '#4b5f6c48';
          for (let up = high * 0.03; up < h - high * 0.03; up += high * 0.035) {
            c.fillRect(x + w * 0.1, high * 0.88 - h + up, w * 0.8, high * 0.013);
          }
        });
      }
    }
    c.fillStyle = '#d8d2c2';
    c.fillRect(0, high * 0.86, wide, high * 0.04);
    c.fillStyle = '#7fa3a8';
    c.fillRect(0, high * 0.9, wide, high);
    for (let i = 0; i < 60; i++) { // masts in the marina
      const [x, h] = [wide * random(), high * (0.08 + random() * 0.12)];
      c.fillStyle = '#f4f1e8';
      c.fillRect(x, high * 0.93 - h, wide * 0.0008, h);
      c.fillRect(x - wide * 0.004, high * 0.92, wide * 0.009, high * 0.018);
    }
    mist(c, wide, 0, high, [226, 230, 226], 0.3);
  } }
];

const sea = (seed: number, colors: readonly string[], far: number, top: number, caps: number): Layer => ({
  far, top, high: 0.16, below: colors[1], paint: (c, wide, high) => { // a row of swells, running with the ones she's on
    const random = seeded(seed);
    for (const [color, drop, tall] of [[colors[0], 0.3, 0.16], [colors[1], 0.52, 0.14]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, high);
      for (let x = 0; x <= wide; x += wide / 120) {
        c.lineTo(x, high * (drop - tall * Math.sin(x / wide * Math.PI * 2 * 7 + drop * 9) - tall * 0.4 * Math.sin(x / wide * Math.PI * 2 * 17)));
      }
      c.lineTo(wide, high);
      c.fill();
    }
    for (let i = 0; i < caps; i++) {
      const [x, y, w] = [wide * random(), high * (0.4 + random() * 0.55), wide * (0.006 + random() * 0.018)];
      around(c, () => {
        c.fillStyle = '#f2f7f4c0';
        c.beginPath();
        c.ellipse(x, y, w, high * 0.022, 0, Math.PI, 0);
        c.fill();
      });
    }
  }
});

const GALE: readonly Layer[] = [
  { far: 0.02, top: -0.05, high: 0.6, paint: (c, wide, high) => { // low cloud, heavy underneath
    const random = seeded(541);
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 15; i++) {
        const [x, y, r] = [wide * (i + random()) / 15, high * (0.08 + row * 0.17 + random() * 0.08), high * (0.13 + random() * 0.12)];
        around(c, () => {
          for (const [color, up, size] of [[['#5d7080', '#6a7e8d', '#7c909c', '#93a5ad'][row], 0, 1], [['#6b7f8e', '#798d9a', '#8da0aa', '#a8b8bd'][row], 0.22, 0.8]] as const) {
            c.fillStyle = color;
            c.beginPath();
            c.ellipse(x - up * r * 0.5, y - up * r, r * 1.9 * size, r * 0.62 * size, 0, 0, Math.PI * 2);
            c.fill();
          }
        });
      }
    }
  } },
  sea(547, ['#8aa5a6', '#7b999c'], 0.1, 0.5, 30),
  sea(557, ['#6f9295', '#5f8589'], 0.24, 0.57, 50)
];

const SOUNDS: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.55, paint: (c, wide, high) => { clouds(c, wide, high * 0.9, seeded(563)); } },
  { far: 0.05, top: 0.3, high: 0.34, below: '#9cc9cd', paint: (c, wide, high) => { // ridge behind ridge, right down into the water
    const random = seeded(569);
    for (let i = 0; i < 6; i++) {
      hill(c, wide * (i + random() * 0.7) / 6, high * 0.92, wide * (0.13 + random() * 0.1), high * (0.4 + random() * 0.4), '#a9cbc6', '#98bfbd', random() - 0.5);
    }
    c.fillStyle = '#9cc9cd';
    c.fillRect(0, high * 0.91, wide, high);
    mist(c, wide, high * 0.2, high, [255, 243, 214], 0.5);
  } },
  { far: 0.13, top: 0.38, high: 0.34, below: '#6fb9bf', paint: (c, wide, high) => {
    const random = seeded(571);
    for (let i = 0; i < 4; i++) {
      const [x, w, tall] = [wide * (i + random() * 0.5) / 4, wide * (0.11 + random() * 0.06), high * (0.45 + random() * 0.35)];
      hill(c, x, high * 0.86, w, tall, '#83b580', '#679d70', random() - 0.5);
      bush(c, x - w * 0.95, high * 0.89, w * 1.9, high * 0.12, '#6fa471', random);
      around(c, () => {
        c.fillStyle = '#e6d9ac';
        c.fillRect(x - w * 0.9, high * 0.86, w * 1.8, high * 0.02);
      });
    }
    c.fillStyle = '#6fb9bf';
    c.fillRect(0, high * 0.88, wide, high);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 3 ? '#ffffff90' : '#519fa9';
      c.fillRect(wide * random(), high * (0.89 + random() * 0.1), wide * (0.01 + random() * 0.04), high * 0.008);
    }
    mist(c, wide, 0, high * 0.9, [255, 243, 214], 0.25);
  } }
];

type Shade = readonly [number, number, number];
const SKIES: readonly (readonly [Shade, Shade])[] = [[[158, 182, 197], [236, 231, 217]], [[92, 112, 128], [190, 203, 202]], [[104, 176, 214], [255, 240, 205]]];

/** From the docks of Wellington, through a storm, to the sun on the Marlborough Sounds */
export class StraitScene implements Scene {
  private readonly city = new Backdrop(CITY);
  private readonly gale = new Backdrop(GALE);
  private readonly sounds = new Backdrop(SOUNDS);

  water (x: number): string {
    return x < 200 ? '#4f8a9470' : x < 760 ? '#2f646e78' : '#3fa9b068';
  }

  back (place: Place): void {
    const { c, wide, high, camera, time } = place;
    const [storm, sun] = [part(camera.x, STORM), part(camera.x, SUN)];
    const at = (end: 0 | 1): string => `rgb(${SKIES[0][end].map((v, i) => {
      const gray = v + (SKIES[1][end][i] - v) * storm;
      return Math.round(gray + (SKIES[2][end][i] - gray) * sun);
    }).join(' ')})`;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.62);
    sky.addColorStop(0, at(0));
    sky.addColorStop(1, at(1));
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    if (storm < 1) {
      this.city.draw(place);
    }
    if (sun < 1) {
      this.gale.draw(place, storm);
    }
    this.sounds.draw(place, sun);
    const rays = Math.sin(Math.PI * part(camera.x, [610, 800])); // where it breaks through
    if (rays > 0) {
      for (let i = 0; i < 6; i++) {
        const [x, w] = [wide * (0.3 + i * 0.13), wide * (0.03 + luck(i) * 0.05)];
        c.fillStyle = `rgb(255 241 196 / ${rays * (0.16 + 0.05 * Math.sin(time * 0.6 + i))})`;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + w, 0);
        c.lineTo(x + w * 2.6 - wide * 0.24, high * 0.75);
        c.lineTo(x - wide * 0.26, high * 0.75);
        c.fill();
      }
    }
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    this.sheds(place);
    for (const pool of course.pools ?? []) {
      this.sea(place, pool);
    }
    for (const piece of course.ground) {
      if (piece[0][0] < WHARF) {
        this.wharf(place, piece[0][0], piece[piece.length - 1][0]);
      } else {
        strata(place, piece, GROUND);
      }
    }
    this.trees(place, course);
    boxes.forEach((box, i) => {
      if (box.x < place.right + 4 && box.x + box.w > place.left - 4) {
        this.box(place, box, i);
      }
    });
    for (const { x, y, w, h } of course.spikes ?? []) {
      bramble(place, x, y, w, h);
    }
    for (const mover of course.movers) {
      this.gull(place, moverAt(mover, place.time), mover.phase);
    }
    this.boatshed(place, course);
  }

  front (place: Place, course: Course): void {
    for (const lift of course.lifts ?? []) {
      this.squall(place, liftAt(lift, place.time), lift);
    }
  }

  /** What's under the surface, as the surface itself is drawn in front of her */
  private sea ({ c, sx, sy, scale, left, right, high, time }: Place, pool: Pool): void {
    const { x, w, y } = pool;
    const [from, to] = [Math.max(x, left - 1), Math.min(x + w, right + 1)];
    if (from >= to) {
      return;
    }
    const sun = part(x, [590, 770]);
    const colors = x < 200 ? ['#86b3b8', '#47808b'] : sun < 1 ? ['#6d9a9c', '#28535f'] : ['#8ad6d2', '#3a9ca9'];
    const deep = c.createLinearGradient(0, sy(y + 1.5), 0, sy(y - 9));
    deep.addColorStop(0, colors[0]);
    deep.addColorStop(1, colors[1]);
    c.fillStyle = deep;
    c.beginPath();
    c.moveTo(sx(from) - 0.5, high + 1);
    for (let at = from; at < to; at += 0.5) {
      c.lineTo(sx(at) - 0.5, sy(waterAt(pool, at, time).y));
    }
    c.lineTo(sx(to) + 0.5, sy(waterAt(pool, to, time).y));
    c.lineTo(sx(to) + 0.5, high + 1);
    c.fill();
    c.fillStyle = '#ffffff38'; // streaks that follow the swell down
    for (let i = Math.floor(from / 3); i < to / 3; i++) {
      const at = i * 3 + luck(i) * 2;
      if (at > from && at + 2 < to) {
        c.fillRect(sx(at), sy(waterAt(pool, at, time).y - 0.9 - luck(i * 3) * 4), (0.6 + luck(i * 5) * 1.6) * scale, 0.07 * scale);
      }
    }
  }

  private panel ({ c, sx, sy, scale }: Place, x: number, top: number, w: number, h: number, color: string): void {
    c.fillStyle = color;
    c.fillRect(sx(x), sy(top), w * scale, h * scale);
  }

  /** Planks on piles, with the water going on under them */
  private wharf (place: Place, from: number, to: number): void {
    const { left, right } = place;
    const [a, b] = [Math.max(from, left - 2), Math.min(to, right + 2)];
    if (a >= b) {
      return;
    }
    this.panel(place, a, 0, b - a, 30, '#3c5a64');
    this.panel(place, a, -3.2, b - a, 30, '#47808b');
    for (let i = Math.floor(a / 2.6); i * 2.6 < b; i++) {
      const x = i * 2.6 + 0.5;
      if (x > from && x + 0.8 < to) {
        this.panel(place, x, -0.9, 0.75, 30, '#5f4d42');
        this.panel(place, x, -0.9, 0.25, 30, '#8b7461');
        this.panel(place, x, -2.9, 0.75, 0.5, '#86a06a'); // weed, at the tide line
      }
    }
    this.panel(place, a, 0, b - a, 0.95, '#6d5a4c');
    this.panel(place, a, 0, b - a, 0.34, '#c9b08a');
    this.panel(place, a, 0, b - a, 0.12, '#ead7ae');
    for (let x = Math.ceil(a / 1.3) * 1.3; x < b; x += 1.3) {
      this.panel(place, x, 0, 0.07, 0.34, '#7c6654');
    }
    for (const x of [14, 30, 41.6, 54, 64, 92, 109.6]) { // bollards
      if (x > from && x < to) {
        this.panel(place, x, 0.55, 0.5, 0.6, '#d99a1f');
        this.panel(place, x - 0.14, 0.72, 0.78, 0.24, '#f6c544');
      }
    }
  }

  /** What stands along the wharf, behind her: old wooden sheds, and two cranes */
  private sheds (place: Place): void {
    const { c, sx, sy, scale, left, right } = place;
    for (const [x, w, tall, wall, light, roof] of [[-14, 17, 6.5, '#5f8f92', '#77a8a8', '#d6dcda'], [7, 12, 5, '#6b7680', '#7f8b94', '#48525c'], [25, 9, 6.8, '#d9d2c2', '#ebe5d6', '#9a6b58'], [60, 15, 5.6, '#5f8f92', '#77a8a8', '#d6dcda']] as const) {
      if (x > right + 2 || x + w < left - 2) {
        continue;
      }
      this.panel(place, x, tall, w, tall, wall);
      this.panel(place, x, tall, w * 0.35, tall, light);
      c.fillStyle = roof;
      c.beginPath();
      c.moveTo(sx(x - 0.6), sy(tall - 0.1));
      c.lineTo(sx(x + w * 0.16), sy(tall + 2.1));
      c.lineTo(sx(x + w * 0.84), sy(tall + 2.1));
      c.lineTo(sx(x + w + 0.6), sy(tall - 0.1));
      c.fill();
      for (let at = 1; at < w - 1.4; at += 2.3) {
        this.panel(place, x + at, tall * 0.72, 1.3, tall * 0.4, '#f4f1e6');
        this.panel(place, x + at + 0.14, tall * 0.72 - 0.14, 1.02, tall * 0.4 - 0.28, '#4d6671');
        this.panel(place, x + at + 0.58, tall * 0.72, 0.13, tall * 0.4, '#f4f1e6');
      }
    }
    const lattice = (points: readonly (readonly [number, number])[], wide: number, color: string): void => {
      c.strokeStyle = color;
      c.lineWidth = 0.16 * scale;
      c.beginPath();
      for (let i = 1; i < points.length; i++) {
        const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
        const long = Math.hypot(x1 - x0, y1 - y0);
        const [nx, ny] = [-(y1 - y0) / long * wide, (x1 - x0) / long * wide];
        c.moveTo(sx(x0 + nx), sy(y0 + ny));
        c.lineTo(sx(x1 + nx * 0.5), sy(y1 + ny * 0.5));
        c.moveTo(sx(x0 - nx), sy(y0 - ny));
        c.lineTo(sx(x1 - nx * 0.5), sy(y1 - ny * 0.5));
        const steps = Math.ceil(long / 1.4);
        for (let k = 0; k <= steps; k++) {
          const [t, way] = [k / steps, k % 2 ? 1 : -1];
          const size = way * (1 - t * 0.5);
          c[k ? 'lineTo' : 'moveTo'](sx(x0 + (x1 - x0) * t + nx * size), sy(y0 + (y1 - y0) * t + ny * size));
        }
      }
      c.stroke();
    };
    if (left < 56 && right > 40) { // the old black one
      this.panel(place, 45.4, 4, 0.5, 4.6, '#333b44');
      this.panel(place, 50, 4, 0.5, 4.6, '#333b44');
      this.panel(place, 45, 4.4, 6, 0.6, '#333b44');
      this.panel(place, 46.2, 7.4, 3.6, 3, '#3d4650');
      this.panel(place, 48, 6.7, 1.1, 1, '#dfe5e4');
      lattice([[47.4, 7.4], [43.6, 18]], 0.6, '#333b44');
    }
    if (left < 114 && right > 88) { // and the one with a container on its hook
      lattice([[108.5, 0], [108.5, 21]], 0.8, '#d99a1f');
      lattice([[111.5, 20], [95, 20.6]], 0.6, '#d99a1f');
      this.panel(place, 107.3, 21.6, 2.4, 2.2, '#f0b93a');
      c.strokeStyle = '#333b44';
      c.lineWidth = 0.09 * scale;
      c.beginPath();
      c.moveTo(sx(99.5), sy(20));
      c.lineTo(sx(99.5), sy(9));
      for (const x of [95.3, 103.7]) {
        c.moveTo(sx(99.5), sy(9));
        c.lineTo(sx(x), sy(6.2));
      }
      c.stroke();
      this.panel(place, 99.1, 9.5, 0.8, 0.8, '#d6452c');
    }
  }

  private box (place: Place, { x, y, w, h, sail, hull }: Box, i: number): void {
    const { c, sx, sy, scale, high } = place;
    const top = y + h;
    const panel = (at: number, up: number, across: number, down: number, color: string): void => { this.panel(place, x + at, up, across, down, color); };
    if (h > 50) { // the ends
      const edge = x < 0 ? x + w : x;
      c.fillStyle = x < 0 ? '#56636d' : '#47754d';
      c.fillRect(x < 0 ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = Math.floor(place.camera.y / 2) * 2 - 30; up < place.camera.y + 30; up += 2) {
        if (x < 0) {
          this.panel(place, edge - 30, up, 30, 0.14, '#6c7a84');
        } else {
          fern(c, sx(edge), sy(up), (2.2 + luck(up)) * scale, '#47754d', '#8dbb62');
        }
      }
    } else if (sail) {
      const [, stripe] = BOATS[(i >> 1) % 3];
      panel(w - 0.1, top + 1.2, 0.2, top + 1, '#e9e4d6'); // the mast, down to the deck
      const shape = (from: number, to: number, color: string): void => { // from and to are shares of the way up
        const back = (t: number): number => x + 0.9 * t ** 2.2;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(sx(x + w), sy(y + h * from));
        for (let t = 0; t <= 1; t += 0.25) {
          const at = from + (to - from) * t;
          c.lineTo(sx(back(at)), sy(y + h * at));
        }
        c.lineTo(sx(x + w), sy(y + h * to));
        c.fill();
      };
      shape(0, 1, '#fbf7ea');
      shape(0.62, 0.78, stripe);
      shape(0.82, 0.86, stripe);
      c.fillStyle = '#d9d8d055';
      c.fillRect(sx(x + w * 0.62), sy(top), w * 0.38 * scale, h * scale);
      panel(-0.2, y + 0.16, w + 0.3, 0.22, '#8a6a4f');
    } else if (hull && w < 10) {
      const [side, stripe] = BOATS[(i >> 1) % 3];
      this.hull(place, x, top, w, 1.3, side, stripe);
      panel(1, top + 0.5, 1.1, 0.5, '#e4ddca');
    } else if (hull && w < 30) { // out fishing
      c.strokeStyle = '#5b666e';
      c.lineWidth = 0.14 * scale;
      c.beginPath();
      for (const [x0, y0, x1, y1] of [[4, 0, 4, 7], [4, 7, -1.5, 5.2], [4, 7, 18, 3], [1.5, 0, 4, 4], [24, 0, 24, 2]]) {
        c.moveTo(sx(x + x0), sy(top + y0));
        c.lineTo(sx(x + x1), sy(top + y1));
      }
      c.stroke();
      for (const [at, color] of [[-1.2, '#ef7d3c'], [6, '#ef7d3c'], [6.8, '#f6c544'], [7.5, '#ef7d3c']] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(sx(x + at), sy(at < 0 ? top + 4.7 : top + 0.32), 0.36 * scale, 0, Math.PI * 2);
        c.fill();
      }
      this.hull(place, x, top, w, 2.2, '#2f6f8f', '#f4f1e6');
    } else if (hull) {
      this.ferry(place, x, top, w);
    } else if (y > 0.25 && y < 0.35) { // its wheelhouse
      panel(0, top, w, h, '#f4f1e6');
      panel(0, top, w, 0.3, '#d6452c');
      panel(w * 0.66, top - 0.3, w * 0.34, h - 0.3, '#d8d5c8');
      for (let at = 0.5; at < w - 0.9; at += 1.45) {
        panel(at, top - 0.6, 1.1, 0.85, '#44606c');
        panel(at, top - 0.6, 0.35, 0.85, '#7fa0a8');
      }
    } else if (h === 0.6 && y > 4) { // the ferry's top deck
      panel(0, top, w, h, '#f8f6ee');
      panel(0, y + 0.2, w, 0.2, '#2f7f83');
      c.strokeStyle = '#f8f6ee';
      c.lineWidth = 0.08 * scale;
      c.beginPath();
      for (let at = 0.3; at < w; at += 1.8) {
        c.moveTo(sx(x + at), sy(top));
        c.lineTo(sx(x + at), sy(top + 1));
      }
      for (const up of [0.55, 1]) {
        c.moveTo(sx(x + 0.3), sy(top + up));
        c.lineTo(sx(x + w - 0.3), sy(top + up));
      }
      c.stroke();
    } else if (h === 0.5) { // and the landing on the way up
      panel(0.2, top - 0.4, 0.25, 2.7, '#9aa5a8');
      panel(w - 0.45, top - 0.4, 0.25, 2.7, '#9aa5a8');
      panel(0, top, w, h, '#f6c544');
      panel(0, top, w, 0.16, '#fbe08a');
    } else if (h === 2.8) { // shipping containers
      const [side, light, dark] = CARGO[i % 3];
      panel(0, top, w, h, side);
      for (let at = 0.35; at < w - 0.3; at += 0.62) {
        panel(at, top - 0.3, 0.24, h - 0.6, dark);
      }
      panel(0, top, w, 0.26, light);
      panel(0, y + 0.22, w, 0.22, dark);
      for (const at of [0, w - 0.28]) {
        panel(at, top, 0.28, h, light);
      }
    } else { // crates
      panel(0, top, w, h, '#a97f52');
      panel(0, top, w, 0.2, '#dcb37c');
      c.strokeStyle = '#7f5c3b';
      c.lineWidth = 0.16 * scale;
      c.beginPath();
      c.moveTo(sx(x + 0.15), sy(top - 0.25));
      c.lineTo(sx(x + w - 0.15), sy(y + 0.15));
      c.rect(sx(x + 0.1), sy(top - 0.15), (w - 0.2) * scale, (h - 0.25) * scale);
      c.stroke();
    }
  }

  /** A boat's side, with its bow to the right */
  private hull (place: Place, x: number, top: number, w: number, deep: number, side: string, stripe: string): void {
    const { c, sx, sy } = place;
    for (const [color, from, to] of [[side, 0, 1], [stripe, 0.16, 0.3]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + from * 0.5), sy(top - deep * from));
      c.lineTo(sx(x + w + 0.9 * (1 - from)), sy(top - deep * from));
      c.lineTo(sx(x + w + 0.9 * (1 - to) - to * deep * 0.5), sy(top - deep * to));
      c.lineTo(sx(x + to * 0.5), sy(top - deep * to));
      c.fill();
    }
    this.panel(place, x, top, w + 0.8, 0.13, '#d9b27c');
  }

  /** Nobody's in particular. Its car deck is open at both ends, so she runs through in front of the cars. */
  private ferry (place: Place, x: number, top: number, w: number): void {
    const { c, sx, sy, scale, time } = place;
    const panel = (at: number, up: number, across: number, down: number, color: string): void => { this.panel(place, x + at, up, across, down, color); };
    // Above the top deck, and further back: cabins, the bridge, a funnel
    panel(26, 8.4, 26, 3.4, '#dfe3df');
    panel(44, 10.6, 9, 5.6, '#e9ebe5');
    panel(44.4, 9.9, 8.2, 1, '#6c8792');
    for (let at = 27; at < 43; at += 1.9) {
      panel(at, 7.5, 1.1, 0.9, '#8ba3aa');
    }
    panel(31, 12.4, 4.6, 4, '#3c8c8d');
    panel(31, 12.4, 4.6, 0.8, '#3d4650');
    for (let i = 0; i < 5; i++) {
      const age = (time * 0.3 + i / 5) % 1;
      c.fillStyle = `rgb(222 228 226 / ${0.45 * (1 - age)})`;
      c.beginPath();
      c.arc(sx(x + 33 - age * 9), sy(12.8 + age * 2.6), (0.6 + age * 1.5) * scale, 0, Math.PI * 2);
      c.fill();
    }
    panel(20, 4.5, 36, 4.3, '#52636c'); // the car deck
    panel(20, 4.5, 36, 0.9, '#3f4e57');
    for (let i = 0; i < 7; i++) {
      const [at, color] = [21.5 + i * 4.9, ['#8f5f55', '#7f8f8c', '#93804f', '#5f7f8c'][i % 4]];
      panel(at, top + 0.95, 3.3, 0.65, color);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x + at + 0.5), sy(top + 0.9));
      c.lineTo(sx(x + at + 0.95), sy(top + 1.55));
      c.lineTo(sx(x + at + 2.2), sy(top + 1.55));
      c.lineTo(sx(x + at + 2.75), sy(top + 0.9));
      c.fill();
      for (const wheel of [0.7, 2.6]) {
        c.fillStyle = '#2e3a42';
        c.beginPath();
        c.arc(sx(x + at + wheel), sy(top + 0.3), 0.3 * scale, 0, Math.PI * 2);
        c.fill();
      }
      panel(at - 0.9, 4.5, 0.4, 4.2, '#7b8b92');
    }
    c.fillStyle = '#f8f6ee';
    c.beginPath();
    c.moveTo(sx(x), sy(top));
    c.lineTo(sx(x + w + 2), sy(top));
    c.lineTo(sx(x + w - 1), sy(top - 4));
    c.lineTo(sx(x + 0.8), sy(top - 4));
    c.fill();
    panel(0.1, top - 0.45, w + 1.4, 0.4, '#2f7f83');
    panel(0.3, top - 1.5, w, 2.6, '#a8402f');
    panel(0, top, w + 1.6, 0.14, '#c9ced0');
    c.fillStyle = '#ffffffc0'; // its wake
    for (let i = 0; i < 9; i++) {
      const age = (time * 0.5 + i / 9) % 1;
      c.beginPath();
      c.ellipse(sx(x - age * 9), sy(-0.1), (0.4 + age * 1.2) * scale, (0.28 * (1 - age) + 0.05) * scale, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The thief's friends, after the catch */
  private gull ({ c, sx, sy, scale, time }: Place, { x, y, w, h }: Box, phase: number): void {
    const beat = Math.sin(time * 11 + phase * 9);
    c.save();
    c.translate(sx(x + w / 2), sy(y + h / 2));
    c.scale(scale, scale);
    for (const [color, way] of [['#4a525e', -0.16], ['#23272f', 0.1]] as const) {
      if (way > 0) {
        c.fillStyle = '#fbfaf4';
        c.beginPath();
        c.ellipse(0, 0.06, 0.62, 0.24, -0.06, 0, Math.PI * 2);
        c.ellipse(0.55, -0.1, 0.24, 0.21, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f4b52e';
        c.beginPath();
        c.moveTo(0.74, -0.2);
        c.lineTo(1.1, -0.04);
        c.lineTo(0.74, 0.02);
        c.fill();
        c.fillStyle = '#15131a';
        c.fillRect(0.6, -0.18, 0.08, 0.08);
      }
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0.28, -0.04);
      c.quadraticCurveTo(0.2 + way, -0.55 * beat - 0.1, -0.35 + way, -1.05 * beat - 0.08);
      c.quadraticCurveTo(-0.3, -0.3 * beat, -0.36, 0.04);
      c.fill();
    }
    c.restore();
  }

  /** Rain under a dark cloud, and where it's safe there's only spray */
  private squall ({ c, sx, sy, scale, left, right, time }: Place, x: number, { y, w }: Box): void {
    if (x > right + 3 || x + w < left - 3) {
      return;
    }
    const [top, tall] = [y + 15, 15];
    const fade = c.createLinearGradient(0, sy(top), 0, sy(y));
    fade.addColorStop(0, 'rgb(46 60 74 / 0.72)');
    fade.addColorStop(1, 'rgb(62 80 94 / 0.34)');
    c.fillStyle = fade;
    c.beginPath(); // leaning, as it's blown along
    c.moveTo(sx(x), 0);
    c.lineTo(sx(x + w), 0);
    c.lineTo(sx(x + w), sy(y));
    for (let i = 14; i >= 0; i--) {
      c.lineTo(sx(x + w * i / 14), sy(y + 0.35 * Math.sin(i * 2.4 + time * 5)));
    }
    c.fill();
    c.fillStyle = '#35434f';
    c.beginPath();
    for (let i = 0; i <= 9; i++) {
      const r = 2.1 + luck(i) * 1.1;
      c.moveTo(sx(x + w * i / 9) + r * scale, sy(top + 0.6));
      c.ellipse(sx(x + w * i / 9), sy(top + 0.6), r * 1.3 * scale, r * 0.8 * scale, 0, 0, Math.PI * 2);
    }
    c.fill();
    c.strokeStyle = '#e4eef2b8';
    c.lineWidth = 0.06 * scale;
    c.beginPath();
    for (let i = 0; i < w * 3; i++) {
      const down = (time * 1.7 + luck(i)) % 1;
      const [at, up] = [x + w * luck(i * 3) - down * 5 + 2.5, top - down * tall];
      if (at > x && at < x + w) {
        c.moveTo(sx(at), sy(up));
        c.lineTo(sx(at - 0.55), sy(Math.max(y, up - 1.5)));
      }
    }
    c.stroke();
    c.fillStyle = '#eef5f6a0'; // gusts along its foot, to say which way it blows
    for (let i = 0; i < 6; i++) {
      const at = x + w - (time * 15 + i * w / 6) % w;
      c.fillRect(sx(at), sy(y + 0.5 + luck(i) * 3), Math.min(3, x + w - at) * scale, 0.1 * scale);
    }
  }

  private trees ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const [x, tall, kind] of [[741, 4.6, 0], [748, 6.5, 0], [755, 4.4, 1], [762, 5.6, 0], [816, 4.8, 1], [846, 8, 0], [853, 5, 1], [859, 9, 0]]) {
      const floor = groundAt(course, x);
      if (floor && x > left - 7 && x < right + 7) {
        if (kind === 0) {
          tree(c, sx(x), sy(floor.y - 0.2), tall * scale, GREENS);
        } else {
          ponga(c, sx(x), sy(floor.y - 0.2), tall * scale, '#47754d', '#8dbb62', '#6b5445');
        }
      }
    }
    for (let i = Math.floor(Math.max(left, 722) / 1.1); i < right / 1.1; i++) {
      const x = i * 1.1 + luck(i) * 0.7;
      const ground = groundAt(course, x);
      if (!ground || !groundAt(course, x - 0.7) || !groundAt(course, x + 0.7) || luck(i + 0.5) > 0.6) {
        continue;
      }
      c.fillStyle = luck(i + 0.3) > 0.5 ? '#cfe07c' : '#8aae55';
      c.beginPath();
      for (const lean of [-0.3, 0, 0.28]) { // blown over on the headland, and not in the Sounds
        const bent = lean + (x < 780 ? 0.35 : 0);
        c.moveTo(sx(x - 0.07), sy(ground.y - 0.1));
        c.quadraticCurveTo(sx(x + bent * 0.3), sy(ground.y + 0.25), sx(x + bent), sy(ground.y + 0.42 - Math.abs(lean) * 0.4));
        c.lineTo(sx(x + 0.09), sy(ground.y - 0.1));
      }
      c.fill();
    }
  }

  /** Somebody's boatshed, which he thinks is his */
  private boatshed (place: Place, course: Course): void {
    const { c, sx, sy, left, right } = place;
    const x = course.chase?.den ?? 0;
    if (x < left - 12 || x > right + 4) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    const panel = (at: number, up: number, across: number, down: number, color: string): void => { this.panel(place, x + at, y + up, across, down, color); };
    panel(-0.5, 5, 9.5, 5, '#b5482f');
    for (let at = 0; at < 9; at += 0.9) {
      panel(at, 5, 0.1, 5, '#93381f');
    }
    panel(0, 4.2, 4.4, 4.2, '#f4f1e6');
    panel(0.3, 3.9, 3.8, 3.9, '#2b2320');
    panel(5.6, 3.7, 2.1, 1.7, '#f4f1e6');
    panel(5.8, 3.5, 1.7, 1.3, '#4d6671');
    c.fillStyle = '#e9e4d6';
    c.beginPath();
    c.moveTo(sx(x - 1.2), sy(y + 4.8));
    c.lineTo(sx(x + 4.2), sy(y + 7.6));
    c.lineTo(sx(x + 9.7), sy(y + 4.8));
    c.fill();
    c.strokeStyle = '#a88a5c'; // his nest, on the ridge
    c.lineWidth = Math.max(1, 0.1 * place.scale);
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const at = x + 3 + luck(i) * 1.7;
      c.moveTo(sx(at), sy(y + 7.1 + luck(i * 3) * 0.7));
      c.lineTo(sx(at + 1.1), sy(y + 7.2 + luck(i * 5) * 0.7));
    }
    c.stroke();
  }
}
