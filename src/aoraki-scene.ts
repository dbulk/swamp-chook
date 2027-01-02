import { seeded } from './random.ts';
import { around, Backdrop, bush, clouds, hill, mist, peak, snowfall, strata, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { BOUNCER, groundAt, type Box, type Course, type Lift, type Point, type Pool } from './world.ts';
import type { Bird, Happening } from './bird.ts';

const ROCKY = 300; // where the tussock gives way to boulders
const SNOWY = 640; // and they to snow
const TUSSOCK = ['#f0cd6a', '#cf9f45', '#8d7a55', '#75695a', '#5f5852'];
const BOULDERS = ['#c9cbc8', '#9a9fa3', '#838a91', '#6e757e', '#5b626c'];
const SNOW = ['#ffffff', '#dcebf5', '#8c99a8', '#727f90', '#5d697a'];
const ZONES: Zones = [[-99, TUSSOCK], [ROCKY, BOULDERS], [SNOWY, SNOW]];

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;
const part = (x: number, from: number, to: number): number => Math.max(0, Math.min(1, (x - from) / (to - from)));
const between = (a: readonly number[], b: readonly number[], t: number): string => `rgb(${a.map((from, i) => Math.round(from + (b[i] - from) * t)).join(' ')})`;

// The mountain, seen from the south: how far across from his summit, and how high up, as shares of his height
const OUTLINE: readonly Point[] = [[-1.5, 0], [-1.2, 0.13], [-1.02, 0.27], [-0.86, 0.3], [-0.68, 0.47], [-0.55, 0.5], [-0.42, 0.66], [-0.28, 0.8], [-0.17, 0.93], [-0.1, 0.955], [-0.03, 1], [0.03, 0.985], [0.08, 0.9], [0.17, 0.83], [0.24, 0.7], [0.36, 0.64], [0.45, 0.5], [0.6, 0.45], [0.72, 0.31], [0.9, 0.27], [1.1, 0.12], [1.35, 0]];
const SHADED: readonly (readonly Point[])[] = [
  [...OUTLINE.slice(11), [0.1, 0], [0.2, 0.2], [0.05, 0.38], [0.14, 0.55], [0.02, 0.7], [0.06, 0.86]],
  [[-0.42, 0.66], [-0.3, 0.5], [-0.36, 0.3], [-0.2, 0.12], [-0.5, 0], [-0.62, 0.2], [-0.5, 0.42]],
  [[-0.1, 0.955], [-0.13, 0.76], [-0.05, 0.6], [-0.16, 0.42], [-0.22, 0.62], [-0.19, 0.8]],
  [[-0.86, 0.3], [-0.78, 0.18], [-0.9, 0], [-1.1, 0], [-0.98, 0.16]]
];
const BARE: readonly (readonly Point[])[] = [
  [[-1.5, 0], [-1.2, 0.1], [-1.05, 0.06], [-0.9, 0.17], [-0.74, 0.08], [-0.6, 0.24], [-0.46, 0.09], [-0.3, 0.22], [-0.16, 0.07], [0, 0.2], [0.14, 0.08], [0.3, 0.27], [0.44, 0.12], [0.62, 0.24], [0.8, 0.09], [1, 0.11], [1.35, 0]]
];

const LOW: readonly Layer[] = [
  { far: 0.1, top: 0.36, high: 0.3, below: '#b9c29a', paint: (c, wide, high) => { // the sides of the valley, with scree down them
    const random = seeded(901);
    for (let i = 0; i < 5; i++) {
      const [x, w, tall] = [wide * (i + random() * 0.4) / 5, wide * (0.13 + random() * 0.05), high * (0.5 + random() * 0.4)];
      hill(c, x, high, w, tall, '#8fa08c', '#738878', random() - 0.5);
      around(c, () => {
        c.fillStyle = '#c9ccc2b0';
        c.beginPath();
        c.moveTo(x - w * 0.16, high - tall * 0.74);
        c.lineTo(x - w * 0.5, high);
        c.lineTo(x - w * 0.22, high);
        c.fill();
      });
    }
    mist(c, wide, high * 0.2, high, [214, 222, 196], 0.75);
  } },
  { far: 0.2, top: 0.53, high: 0.2, below: '#c3c592', paint: (c, wide, high) => {
    const random = seeded(907);
    for (let i = 0; i < 7; i++) {
      hill(c, wide * (i + random() * 0.5) / 7, high, wide * (0.1 + random() * 0.06), high * (0.35 + random() * 0.4), '#cfcb95', '#b0b080', random() - 0.5);
    }
    for (let i = 0; i < 9; i++) {
      bush(c, wide * (i + random()) / 9, high, wide * (0.03 + random() * 0.04), high * (0.16 + random() * 0.14), i % 2 ? '#7d8a4c' : '#93974f', random);
    }
    mist(c, wide, 0, high, [222, 226, 190], 0.4);
  } },
  { far: 0.38, top: 0.64, high: 0.2, below: '#b9bd8c', paint: (c, wide, high) => { // tussock, all leaning one way
    const random = seeded(911);
    c.fillStyle = '#c3c592';
    c.fillRect(0, high * 0.5, wide, high);
    for (let i = 0; i < 90; i++) {
      const [x, foot, size] = [wide * (i + random()) / 90, high * (0.5 + (i * 7 % 10) * 0.045), high * (0.2 + random() * 0.16)];
      around(c, () => {
        c.fillStyle = ['#cfcf9c', '#adb07f', '#c0c08c'][i % 3];
        c.beginPath();
        for (let k = -3; k <= 3; k++) {
          c.moveTo(x - size * 0.12, foot);
          c.quadraticCurveTo(x + k * size * 0.16, foot - size * 0.7, x + k * size * 0.26 + size * 0.2, foot - size * (1 - Math.abs(k) * 0.14));
          c.quadraticCurveTo(x + k * size * 0.16 + size * 0.08, foot - size * 0.5, x + size * 0.12, foot);
        }
        c.fill();
      });
    }
  } }
];

const HIGH: readonly Layer[] = [
  { far: 0.1, top: 0.42, high: 0.3, below: '#dbe8f0', paint: (c, wide, high) => { // the tops of other ranges, out of the cloud
    const random = seeded(919);
    for (let i = 0; i < 7; i++) {
      peak(c, wide * (i + random() * 0.5) / 7, high, wide * (0.1 + random() * 0.05), high * (0.35 + random() * 0.4), ['#8ea0b3', '#71859d', '#ffffff', '#cddceb'], random);
    }
    mist(c, wide, high * 0.25, high, [226, 237, 244], 0.95);
  } },
  { far: 0.18, top: 0.6, high: 0.16, below: '#dfe9f1', paint: (c, wide, high) => { // and the cloud, from above
    const random = seeded(929);
    for (const [color, foot, size] of [['#edf3f8', 0.75, 0.5], ['#dfe9f1', 1.05, 0.5]] as const) {
      for (let i = 0; i < 22; i++) {
        const [x, r] = [wide * (i + random()) / 22, high * size * (0.6 + random() * 0.5)];
        around(c, () => {
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(x, high * foot, r * 2, r, 0, 0, Math.PI * 2);
          c.fill();
        });
      }
    }
  } },
  { far: 0.34, top: 0.66, high: 0.22, below: '#a9b9c8', paint: (c, wide, high) => { // the next ridge down
    const random = seeded(937);
    for (let i = 0; i < 6; i++) {
      peak(c, wide * (i + random() * 0.5) / 6, high, wide * (0.13 + random() * 0.05), high * (0.45 + random() * 0.35), ['#93a2b2', '#788a9e', '#ffffff', '#d3e0ec'], random);
    }
    mist(c, wide, high * 0.3, high, [196, 211, 224], 0.7);
  } }
];
const SKY: readonly Layer[] = [{ far: 0.01, top: 0, high: 0.4, paint: (c, wide, high) => { clouds(c, wide, high, seeded(941)); } }];

/** Up the range across the valley from Aoraki. He's ahead all the way, never any nearer, and nobody stands on him. */
export class AorakiScene implements Scene {
  readonly deep = 2.6;
  private readonly sky = new Backdrop(SKY);
  private readonly low = new Backdrop(LOW);
  private readonly heights = new Backdrop(HIGH);
  private bounced = { x: -99, at: -99 };

  happen (event: Happening, { x, clock }: Bird): void {
    if (event === 'bounce') {
      this.bounced = { x, at: clock };
    }
  }

  water (): string {
    return '#4f9fa870';
  }

  back (place: Place): void {
    const { c, wide, high, camera } = place;
    const dusk = part(camera.x, 690, 850);
    const sky = c.createLinearGradient(0, 0, 0, high * 0.65);
    sky.addColorStop(0, between([62, 140, 205], [112, 120, 186], dusk));
    sky.addColorStop(1, between([214, 234, 243], [255, 214, 184], dusk));
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const level = { ...place, camera: { x: camera.x, y: camera.y * 0.16 } };
    this.sky.draw(level);
    this.aoraki(place, dusk);
    const up = part(camera.x, 330, 500);
    if (up < 1) {
      this.low.draw(level);
    }
    this.heights.draw(level, up);
    if (dusk > 0) {
      c.fillStyle = `rgb(255 150 120 / ${0.16 * dusk})`;
      c.fillRect(0, high * 0.45, wide, high);
    }
  }

  /** He turns pink at the end of the day */
  private aoraki ({ c, wide, high, camera }: Place, dusk: number): void {
    const tall = high * 0.5;
    const [middle, foot] = [wide * 0.66 - camera.x / 900 * high * 0.08, high * 0.63];
    const shape = (points: readonly Point[], color: string): void => {
      c.fillStyle = color;
      c.beginPath();
      for (const [across, up] of points) {
        c.lineTo(middle + across * tall * 1.12, foot - up * tall);
      }
      c.fill();
    };
    shape(OUTLINE, between([255, 255, 255], [255, 205, 190], dusk));
    for (const points of SHADED) {
      shape(points, between([188, 210, 230], [196, 150, 184], dusk));
    }
    for (const points of BARE) {
      shape(points, between([122, 146, 172], [136, 112, 150], dusk));
    }
    const air = between([220, 234, 242], [252, 214, 194], dusk).slice(0, -1); // he stands in haze, which thins above and below
    const haze = c.createLinearGradient(0, foot - tall * 0.45, 0, foot + tall * 0.4);
    haze.addColorStop(0, `${air} / 0)`);
    haze.addColorStop(0.5, `${air} / 0.95)`);
    haze.addColorStop(1, `${air} / 0)`);
    c.fillStyle = haze;
    c.fillRect(0, foot - tall * 0.45, wide, tall * 0.85);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    const { left, right } = place;
    const seen = ({ x, w }: { x: number, w: number }, spare = 3): boolean => x < right + spare && x + w > left - spare;
    for (const lift of course.lifts ?? []) {
      if (lift.up < 0 && seen(lift, 8)) {
        this.chute(place, lift);
      }
    }
    this.gullies(place, course);
    for (const box of boxes) {
      if (box.h === 0.6 && seen(box)) {
        this.outcrop(place, box);
      }
    }
    for (const pool of course.pools ?? []) {
      if (seen(pool)) {
        this.tarn(place, pool);
      }
    }
    for (const piece of course.ground) {
      strata(place, piece, ZONES);
    }
    this.surface(place, course);
    for (const lift of course.lifts ?? []) {
      if (seen(lift)) {
        if (lift.up > 0) {
          this.rising(place, lift);
        } else {
          this.slide(place, lift);
        }
      }
    }
    for (const box of boxes) {
      if (seen(box, 6)) {
        this.box(place, box);
      }
    }
    for (const spikes of course.spikes ?? []) {
      if (seen(spikes)) {
        this.speargrass(place, spikes);
      }
    }
    this.cushions(place, course);
    this.home(place, course);
  }

  front (place: Place): void {
    snowfall(place, part(place.camera.x, 540, 720) * 0.9);
  }

  /** What's behind the gaps: the back of each gully, in shadow, and old snow in the bottom */
  private gullies ({ c, sx, sy, left, right, high }: Place, course: Course): void {
    course.ground.forEach((piece, i) => {
      const before = course.ground[i - 1]?.at(-1);
      if (!before || piece[0][0] < left || before[0] > right || course.pools?.some(({ x }) => x >= before[0] - 1 && x < piece[0][0])) {
        return;
      }
      const [[from, a], [to, b]] = [before, piece[0]];
      const edge = (x: number): number => a + (b - a) * (x - from) / (to - from) - 1 - luck(x) * (from < ROCKY - 20 ? 0.9 : 1.9);
      const shade = c.createLinearGradient(0, sy(Math.max(a, b)), 0, sy(a - 18));
      const [near, deep] = from < ROCKY - 20 ? ['#8a7860', '#46413f'] : ['#b4bec8', '#7f8c9b'];
      shade.addColorStop(0, near);
      shade.addColorStop(1, deep);
      c.fillStyle = shade;
      c.beginPath();
      c.moveTo(sx(from) - 1, high + 1);
      for (let x = from; x <= to; x += 1) {
        c.lineTo(sx(x), sy(edge(x)));
      }
      c.lineTo(sx(to) + 1, high + 1);
      c.fill();
      for (let x = from + 0.4, k = 0; x < to - 1; x += 1.7, k++) { // buttresses
        const top = edge(Math.round(x)) - 0.4;
        c.fillStyle = k % 2 ? '#ffffff1f' : '#1f2a3826';
        c.beginPath();
        c.moveTo(sx(x + 0.5), sy(top));
        c.lineTo(sx(x + 1.5), sy(top - 5 - luck(k) * 3));
        c.lineTo(sx(x + 1.1), high + 1);
        c.lineTo(sx(x - 0.3), high + 1);
        c.lineTo(sx(x), sy(top - 4));
        c.fill();
      }
      if (from > ROCKY - 20) { // snow lying on its ledges
        c.fillStyle = '#eef5fa';
        for (let k = 0; k < (to - from) / 3; k++) {
          const x = from + 0.5 + k * 3 + luck(k + from) * 1.2;
          const y = edge(Math.round(x)) - 1.5 - luck(k * 3 + from) * 6;
          c.beginPath();
          const long = 1 + luck(k * 5 + from) * 1.3;
          c.moveTo(sx(x), sy(y));
          c.quadraticCurveTo(sx(x + long * 0.35), sy(y + 0.45), sx(x + long), sy(y));
          c.lineTo(sx(x + long * 0.94), sy(y - 0.13));
          c.lineTo(sx(x + long * 0.08), sy(y - 0.13));
          c.fill();
        }
      }
    });
  }

  /** The face an avalanche comes down, and the groove it has worn */
  private chute ({ c, sx, sy, high }: Place, { x, y, w, h }: Lift): void {
    const top = y + h + 20;
    for (const [color, points] of [
      ['#a3b0bd', [[-7, -30], [-4.5, 8], [-3.4, 20], [-1.5, 34], [1, top - y], [w, top - y], [w + 2, 32], [w + 3.5, 18], [w + 5, 6], [w + 7, -30]]],
      ['#8897a7', [[w - 1.5, -30], [w - 1, 30], [w, top - y], [w + 2, 32], [w + 3.5, 18], [w + 5, 6], [w + 7, -30]]],
      ['#f4f9fc', [[1, -30], [0.6, 6], [1.6, 20], [1, top - y], [w - 1, top - y], [w - 2, 24], [w - 0.8, 8], [w - 1.4, -30]]],
      ['#d5e4ef', [[w - 4, -30], [w - 3.4, 10], [w - 4.2, 26], [w - 3, top - y], [w - 1, top - y], [w - 2, 24], [w - 0.8, 8], [w - 1.4, -30]]]
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (const [dx, up] of points) {
        c.lineTo(sx(x + dx), Math.min(high + 1, sy(y + up)));
      }
      c.fill();
    }
  }

  /** Snow coming down: a trickle to warn her, and then all of it */
  private slide ({ c, sx, sy, scale, time, camera }: Place, { x, y, w, h, beat }: Lift): void {
    if (!beat) {
      return;
    }
    const since = ((time - beat.phase) % beat.period + beat.period) % beat.period;
    const until = beat.period - since;
    const ceiling = Math.max(y + h, camera.y + 30);
    if (until < 1) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      for (let i = 0; i < 16 * (1 - until) + 3; i++) {
        const [at, fell] = [x + w * (0.25 + 0.5 * luck(i)), (luck(i * 3) * 30 + time * 26) % 30];
        const r = (0.12 + luck(i * 5) * 0.16) * scale;
        c.moveTo(sx(at) + r, sy(y + h - fell));
        c.arc(sx(at), sy(y + h - fell), r, 0, Math.PI * 2);
      }
      c.fill();
    }
    const after = since - beat.on;
    if (since >= beat.on + 0.9 && until > 0.3) {
      return;
    }
    const thin = after > 0 && until > 0.3 ? 1 - after / 0.9 : 1; // powder, hanging about afterward
    const front = until <= 0.3 ? ceiling - (ceiling - y) * (1 - until / 0.3) : y; // it gets here as the push begins
    c.save();
    c.beginPath();
    c.rect(sx(x - 1.6), sy(ceiling), (w + 3.2) * scale, (ceiling - front + 1) * scale);
    c.clip();
    c.globalAlpha = thin * (after > 0 ? 0.6 : 1);
    c.fillStyle = '#e3eef6';
    c.fillRect(sx(x + 0.4), sy(ceiling), (w - 0.8) * scale, (ceiling - y + 2) * scale);
    for (const [color, count, least, most, quick] of [['#cddeea', 80, 0.5, 1.1, 22], ['#f3f9fc', 130, 0.3, 0.85, 27], ['#ffffff', 110, 0.12, 0.4, 33]] as const) { // powder, finer the nearer it is
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < count; i++) {
        const at = x - 0.3 + (w + 0.6) * luck(i * 13 + count);
        const up = ceiling - ((luck(i * 7 + count) * 44 + time * quick) % 44);
        const r = (least + luck(i * 11) * (most - least)) * scale;
        c.moveTo(sx(at) + r, sy(up));
        c.ellipse(sx(at), sy(up), r, r * 1.25, 0, 0, Math.PI * 2);
      }
      c.fill();
    }
    c.fillStyle = '#9fb9cc90'; // how fast it's going
    for (let i = 0; i < 16; i++) {
      c.fillRect(sx(x + 0.5 + luck(i * 19) * (w - 1)), sy(ceiling - ((luck(i * 23) * 44 + time * 38) % 44)), 0.08 * scale, (1.5 + luck(i) * 2) * scale);
    }
    c.restore();
  }

  /** Air going up, with seeds on it, and higher up snow */
  private rising ({ c, sx, sy, scale, time }: Place, { x, y, w, h, up }: Lift): void {
    const glow = c.createLinearGradient(sx(x), 0, sx(x + w), 0);
    for (const [at, color] of [[0, '#ffffff00'], [0.2, '#ffffff30'], [0.8, '#ffffff30'], [1, '#ffffff00']] as const) {
      glow.addColorStop(at, color);
    }
    c.fillStyle = glow;
    c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
    c.fillStyle = '#ffffff9c';
    c.beginPath();
    for (let i = 0; i < w * h / 26; i++) { // long wisps of it, thin at both ends
      const long = 3 + luck(i * 3) * 3.5;
      const rose = (luck(i) * h + time * up * (0.5 + luck(i * 5) * 0.25)) % (h + long) - long;
      const at = x + 0.6 + luck(i * 11) * (w - 1.2) + 0.35 * Math.sin(rose * 0.35 + i);
      const [low, top] = [Math.max(0, rose), Math.min(h, rose + long)];
      const middle = (low + top) / 2;
      c.moveTo(sx(at), sy(y + low));
      c.quadraticCurveTo(sx(at + 0.45), sy(y + middle), sx(at + 0.1), sy(y + top));
      c.quadraticCurveTo(sx(at + 0.22), sy(y + middle), sx(at), sy(y + low));
    }
    c.fill();
    c.fillStyle = y < 50 ? '#fff0bd' : '#ffffff';
    c.beginPath();
    for (let i = 0; i < w; i++) {
      const rose = (luck(i * 13) * h + time * up * 0.4) % h;
      const at = x + luck(i * 17) * w;
      c.moveTo(sx(at) + 0.13 * scale, sy(y + rose));
      c.arc(sx(at), sy(y + rose), 0.13 * scale, 0, Math.PI * 2);
    }
    c.fill();
  }

  private tarn ({ c, sx, sy, scale, high }: Place, { x, w, y }: Pool): void {
    c.fillStyle = '#75695a';
    c.fillRect(sx(x) - 1, sy(y - this.deep), w * scale + 2, high);
    const cold = c.createLinearGradient(0, sy(y), 0, sy(y - this.deep));
    cold.addColorStop(0, '#a5dcdc');
    cold.addColorStop(1, '#3f8795');
    c.fillStyle = cold;
    c.fillRect(sx(x) - 1, sy(y), w * scale + 2, this.deep * scale);
    c.fillStyle = '#ffffff70';
    for (let i = 0; i < 5; i++) { // still water, with the snow opposite in it
      c.fillRect(sx(x + w * (0.1 + 0.16 * i)), sy(y - 0.25 - 0.3 * (i % 3)), w * 0.1 * scale, 0.07 * scale);
    }
  }

  /** Rock that a ledge is the top of, set back */
  private outcrop ({ c, sx, sy, high }: Place, { x, y, w }: Box): void {
    const middle = x + w / 2;
    for (const [color, from, to] of [['#b3b6b2', -0.32, 0.32], ['#cdd0ca', -0.32, -0.06], ['#9aa0a2', 0.14, 0.32]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(middle + from * w), sy(y + 0.3));
      c.lineTo(sx(middle + to * w), sy(y + 0.3));
      c.lineTo(sx(middle + to * w * 1.1 + 0.2), sy(y - 3));
      c.lineTo(sx(middle + to * w * 1.35), high + 1);
      c.lineTo(sx(middle + from * w * 1.35), high + 1);
      c.lineTo(sx(middle + from * w * 1.15), sy(y - 3.6));
      c.fill();
    }
  }

  /** Tussock and lilies, then stones, then drifts */
  private surface ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    const edges = course.ground.map((piece) => [piece[0][0], piece[piece.length - 1][0]] as const);
    const room = (x: number, by: number): boolean => edges.some(([from, to]) => x - by > from && x + by < to);
    for (let i = Math.floor(left / 3.1) - 1; i * 3.1 < right + 2; i++) { // broken rock in what's below
      const x = i * 3.1 + luck(i) * 1.7;
      const y = groundAt(course, x)?.y;
      if (y === undefined || !room(x, 1.8)) {
        continue;
      }
      const top = y - 2.2 - luck(i * 3) * 2;
      c.fillStyle = i % 2 ? '#ffffff20' : '#1f283524';
      c.beginPath();
      c.moveTo(sx(x - 1.2), sy(top - 0.5));
      c.lineTo(sx(x + 0.3), sy(top));
      c.lineTo(sx(x + 1.4), sy(top - 0.9));
      c.lineTo(sx(x + 0.9), sy(top - 2.6 - luck(i * 5)));
      c.lineTo(sx(x - 0.8), sy(top - 2.1));
      c.fill();
    }
    for (let i = Math.floor(left / 0.95) - 1; i < right / 0.95 + 1; i++) {
      const x = i * 0.95 + luck(i) * 0.7;
      const at = groundAt(course, x);
      if (!at || !room(x, 0.6)) {
        continue;
      }
      const grassy = 1 - part(x, 260, 430);
      const white = part(x, 480, 660);
      if (luck(i * 1.7) < grassy * 0.9) {
        const size = (0.5 + luck(i * 3) * 0.5) * scale;
        const [px, py, lean] = [sx(x), sy(at.y - 0.08), 0.24 + 0.07 * Math.sin(time * 1.7 + x * 0.35)];
        c.fillStyle = ['#e9c766', '#c6953f', '#d8b050'][Math.abs(i) % 3];
        c.beginPath();
        for (let k = -2; k <= 2; k++) {
          c.moveTo(px - size * 0.14, py);
          c.quadraticCurveTo(px + k * size * 0.2, py - size * 0.7, px + size * (k * 0.32 + lean), py - size * (1 - Math.abs(k) * 0.17));
          c.quadraticCurveTo(px + size * (k * 0.2 + 0.1), py - size * 0.5, px + size * 0.14, py);
        }
        c.fill();
        if (x > 190 && i % 9 === 0) { // the big white mountain buttercup
          c.fillStyle = '#4f7a45';
          c.beginPath();
          c.ellipse(px, py - 0.1 * scale, 0.42 * scale, 0.2 * scale, 0, 0, Math.PI * 2);
          c.fill();
          for (const [dx, up] of [[-0.2, 0.75], [0.25, 0.95]]) {
            c.fillStyle = '#4f7a45';
            c.fillRect(px + dx * scale - 0.03 * scale, py - up * scale, 0.06 * scale, up * scale);
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.ellipse(px + dx * scale, py - up * scale, 0.24 * scale, 0.2 * scale, 0, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#f2b531';
            c.beginPath();
            c.arc(px + dx * scale, py - up * scale, 0.08 * scale, 0, Math.PI * 2);
            c.fill();
          }
        }
      } else if (luck(i * 2.3) < white) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.ellipse(sx(x), sy(at.y - 0.02), (0.6 + luck(i * 3) * 0.7) * scale, 0.15 * scale, -Math.atan(at.slope), Math.PI, 0);
        c.fill();
      } else if (i % 2) {
        const r = 0.14 + luck(i * 3) ** 2 * 0.34;
        for (const [color, size, shift] of [['#7c838b', 1, 0], ['#d2d5d2', 0.68, -0.22]] as const) {
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(sx(x + shift * r), sy(at.y + r * 0.2 - shift * r * 0.5), r * 1.3 * size * scale, r * 0.85 * size * scale, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
  }

  /** It looks soft, and isn't */
  private speargrass ({ c, sx, sy, scale }: Place, { x, y, w, h }: Box): void {
    const [middle, foot] = [sx(x + w / 2), sy(y - 0.1)];
    for (const [color, count, long, thick] of [['#3f5136', 15, 1.25, 0.1], ['#87994f', 11, 1.05, 0.07]] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < count; i++) {
        const way = Math.PI * (0.06 + 0.88 * i / (count - 1));
        const [dx, dy] = [Math.cos(way), Math.sin(way)];
        const reach = long * (0.85 + 0.15 * (i % 2));
        c.moveTo(middle - dy * thick * scale, foot - dx * thick * scale);
        c.lineTo(middle + dx * reach * w * 0.5 * scale, foot - dy * reach * h * scale);
        c.lineTo(middle + dy * thick * scale, foot + dx * thick * scale);
      }
      c.fill();
    }
    for (const [dx, up] of [[-0.3, 1.5], [0.22, 1.75]]) { // its flowers, as sharp as the rest
      c.fillStyle = '#d8622b';
      c.beginPath();
      c.moveTo(middle + (dx - 0.13) * scale, foot - 0.5 * scale);
      c.lineTo(middle + dx * 1.2 * scale, foot - up * scale);
      c.lineTo(middle + (dx + 0.13) * scale, foot - 0.5 * scale);
      c.fill();
    }
  }

  /** Cushion plants, woolly and springy */
  private cushions ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    for (const [x, y] of course.bouncers) {
      if (x < left - 2 || x > right + 2) {
        continue;
      }
      const since = time - this.bounced.at;
      const squash = since >= 0 && since < 0.8 && Math.abs(x - this.bounced.x) < 2.5 ? 1 - 0.45 * Math.exp(-since * 6) * Math.cos(since * 20) : 1;
      c.save();
      c.translate(sx(x), sy(y - 0.05));
      c.scale(scale, scale * squash);
      for (const [color, grow, dx] of [['#8fa07c', 1, 0], ['#c3cfa8', 0.86, -0.06], ['#e6ecd0', 0.5, -0.2]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (const [bx, by, r] of [[-0.55, 0.3, 0.42], [0.55, 0.3, 0.42], [0, 0.5, 0.55], [-0.28, 0.55, 0.42], [0.3, 0.52, 0.42]]) {
          c.moveTo(bx + dx + r * grow, -by * BOUNCER.high);
          c.arc(bx + dx, -by * BOUNCER.high, r * grow, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.restore();
    }
  }

  private box ({ c, sx, sy, scale, high, camera }: Place, { x, y, w, h }: Box): void {
    const top = y + h;
    if (h > 100) { // the ends
      const start = x < 100;
      const edge = start ? x + w : x;
      const way = start ? -1 : 1;
      c.fillStyle = start ? '#a08e6c' : '#8c99a8';
      c.fillRect(start ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = Math.floor((camera.y - 16) / 2.3) * 2.3; up < camera.y + 20; up += 2.3) {
        c.fillStyle = start ? (luck(up) > 0.5 ? '#b9a67f' : '#857659') : luck(up) > 0.5 ? '#ffffff' : '#a9b6c4';
        c.beginPath();
        c.moveTo(sx(edge), sy(up + 2));
        c.lineTo(sx(edge), sy(up));
        c.lineTo(sx(edge + way * (2.4 + luck(up + 1) * 2)), sy(up + 0.5));
        c.lineTo(sx(edge + way * 1.4), sy(up + 2.1));
        c.fill();
      }
      return;
    }
    const mossy = x < ROCKY;
    c.fillStyle = '#6f767d';
    c.beginPath();
    c.moveTo(sx(x), sy(top));
    c.lineTo(sx(x + w), sy(top));
    for (let at = w; at >= 0; at -= 1) { // a broken underside
      c.lineTo(sx(x + at), sy(y - 0.05 - (at > 0.5 && at < w - 0.5 ? luck(x + at) * 0.55 : 0)));
    }
    c.fill();
    c.fillStyle = '#a3a9ad';
    c.fillRect(sx(x), sy(top), w * scale, 0.36 * scale);
    c.fillStyle = mossy ? '#e5c25f' : '#eef4f7';
    c.beginPath();
    c.roundRect(sx(x - 0.04), sy(top), (w + 0.08) * scale, 0.19 * scale, 0.09 * scale);
    c.fill();
  }

  /** A scrape under a rock, which is all the nest she makes, and the hut behind it */
  private home ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = (course.chase?.den ?? 0) + 2;
    if (x < left - 24 || x > right + 8) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    const shape = (color: string, points: readonly (readonly [number, number])[]): void => {
      c.fillStyle = color;
      c.beginPath();
      for (const [dx, up] of points) {
        c.lineTo(sx(x + dx), sy(y + up));
      }
      c.fill();
    };
    shape('#7a5540', [[6.5, 0], [6.5, 0.9], [21.5, 0.9], [21.5, 0]]); // its deck
    shape('#c8412f', [[8.5, 0.9], [8.5, 4.6], [20.5, 4.6], [20.5, 0.9]]);
    shape('#9f3226', [[17, 0.9], [17, 4.6], [20.5, 4.6], [20.5, 0.9]]);
    shape('#4d5866', [[7.7, 4.5], [9.5, 6.2], [20.1, 6.2], [21.3, 4.5]]);
    shape('#ffffff', [[8.4, 5.2], [9.5, 6.45], [20.1, 6.45], [20.8, 5.5], [16.5, 5.8], [12.5, 5.4]]);
    for (const dx of [9.5, 11.9, 14.3]) { // and somebody has the lamp on
      shape('#ffe09a', [[dx, 2], [dx, 3.7], [dx + 1.6, 3.7], [dx + 1.6, 2]]);
    }
    shape('#5d697a', [[-3.4, -0.1], [-3, 2.2], [-1.2, 4.2], [2.2, 4.7], [4.8, 3.2], [5.6, -0.1]]);
    shape('#8c99a8', [[-3.4, -0.1], [-3, 2.2], [-1.2, 4.2], [0.6, 4.4], [-0.6, 2.4], [-1.6, 1.9], [-2, -0.1]]);
    shape('#ffffff', [[-2.2, 3.1], [-1.2, 4.35], [2.2, 4.85], [4.4, 3.6], [2.4, 4], [0.6, 3.7]]);
    shape('#2c3340', [[-1.7, -0.05], [-1.3, 1.5], [0.4, 2.1], [2.4, 1.6], [3.1, -0.05]]);
    c.fillStyle = '#b39a78';
    c.beginPath();
    c.ellipse(sx(x + 0.7), sy(y), 1.5 * scale, 0.28 * scale, 0, Math.PI, 0);
    c.fill();
  }
}
