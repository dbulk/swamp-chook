import { seeded } from './random.ts';
import { Grass, raupo } from './reeds.ts';
import { Backdrop, bush, cabbageTree, hill, mist, tree, type Layer } from './scene.ts';

/** Where the camera is, in metres of hers. 0 is the ground the nest is on. */
export interface Spot {
  c: CanvasRenderingContext2D;
  sx: (x: number) => number;
  sy: (y: number) => number;
  scale: number; // pixels in a metre
  wide: number; // in pixels
  high: number;
  x: number; // what's in the middle
  time: number; // for what sways
  hour: number; // 0 is evening, half is night, and 1 is morning
}
type Three = readonly [evening: string, night: string, morning: string];

const mixed = (a: string, b: string, s: number): string =>
  `rgb(${[1, 3, 5].map(i => { const from = parseInt(a.slice(i, i + 2), 16); return Math.round(from + (parseInt(b.slice(i, i + 2), 16) - from) * s); }).join(' ')})`;
const at = (hour: number, [evening, night, morning]: Three): string => hour < 0.5 ? mixed(evening, night, hour * 2) : mixed(night, morning, hour * 2 - 1);
const within = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / (to - from)));

const SKY: Three = ['#f2ac86', '#54679f', '#9fd3cf'];
const LOW: Three = ['#fde6b6', '#a9b8dc', '#fbf3d6']; // the sky, down by the hills
const BEHIND: Three = ['#ffdcb8', '#98a6d6', '#ffffff']; // the light on what's behind them
const OVER: Three = ['#fff1e0', '#c9d2f2', '#ffffff']; // and on everything

const DISTANCE: readonly Layer[] = [
  { far: 0.04, top: 0.24, high: 0.34, below: '#a9d0c8', paint: (c, wide, high) => { // ranges
    const random = seeded(3);
    for (let i = 0; i < 8; i++) {
      hill(c, wide * (i + random() * 0.6) / 8, high, wide * (0.1 + random() * 0.08), high * (0.3 + random() * 0.5), '#b9d3c6', '#a3c4bd', random() - 0.5);
    }
    for (let i = 0; i < 9; i++) {
      hill(c, wide * (i + 0.4 + random() * 0.5) / 9, high, wide * (0.07 + random() * 0.07), high * (0.12 + random() * 0.2), '#b5cb9c', '#93b795', random() - 0.5);
    }
    mist(c, wide, high * 0.3, high, [243, 240, 222], 0.55);
  } },
  { far: 0.1, top: 0.36, high: 0.64, paint: (c, wide, high) => { // the far bank, with its trees, and the water
    const random = seeded(17);
    const shore = high * 0.36;
    c.fillStyle = '#8cc0bb';
    c.fillRect(0, shore, wide, high);
    bush(c, 0, shore, wide, high * 0.11, '#8fb58c', random);
    for (let i = 0; i < 13; i++) {
      const [x, tall] = [wide * (i + random() * 0.7) / 13, high * (0.13 + random() * 0.12)];
      if (i % 3 === 1) {
        cabbageTree(c, x, shore, tall * 1.2, '#6f9d7c', '#8fb58c', '#8a8a70');
      } else {
        tree(c, x, shore, tall, ['#a5c58c', '#86ad80', '#719c7a', '#8a8a70']);
      }
    }
    c.fillStyle = '#7fa98a';
    c.fillRect(0, shore - high * 0.012, wide, high * 0.02);
    c.fillStyle = '#7ab2ae';
    for (let i = 0; i < 16; i++) { // the trees again, in the water
      c.beginPath();
      c.ellipse(wide * (i + random()) / 16, shore + high * 0.03, wide * 0.03, high * (0.02 + random() * 0.04), 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#c4e2d8';
    for (let i = 0; i < 60; i++) { // light on it
      const near = random();
      c.fillRect(random() * wide, shore + high * (0.05 + near * 0.55), wide * (0.008 + near * 0.03), high * 0.007);
    }
  } }
];

const REEDS = [-3.4, -2.95, -2.5, -2.05, -1.6, -1.22, -0.92, 0.95, 1.25, 1.95, 2.35, 2.8, 3.3]; // behind her
const NEAR = [-0.9, 0.9]; // and in front

/** The swamp the nest is in. What's drawn depends only on the spot, as the opening can go to any moment. */
export class Swamp {
  private readonly distance = new Backdrop(DISTANCE);
  private readonly grass = new Grass();

  /** All that's behind them */
  back (spot: Spot): void {
    const { c, sx, sy, scale, wide, high, x, time, hour } = spot;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, at(hour, SKY));
    sky.addColorStop(1, at(hour, LOW));
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    this.heavens(spot);
    this.distance.draw({ c, sx, sy, scale, left: 0, right: 0, wide, high, camera: { x, y: 0 }, time, thief: undefined, bird: { x: 0, y: 0, vx: 0, mode: 'ground', on: 0, stood: 0 } });
    const dawn = within(hour, 0.6, 1);
    const haze = c.createLinearGradient(0, high * 0.42, 0, sy(0));
    haze.addColorStop(0, 'rgb(255 252 236 / 0)');
    haze.addColorStop(0.5, `rgb(255 252 236 / ${0.55 * dawn})`);
    haze.addColorStop(1, 'rgb(255 252 236 / 0)');
    c.fillStyle = haze;
    c.fillRect(0, high * 0.42, wide, Math.max(0, sy(0) - high * 0.42));

    this.grass.draw(c, 'behind', sx(0), sy(0), scale, wide, high);
    REEDS.forEach((clump, i) => { raupo(c, sx(clump), sy(0.015), scale, 0.72 + 0.3 * Math.abs(Math.sin(i * 2.7)), i, time, clump); });
    this.light(spot, BEHIND);
    const over = within(hour, 0.2, 0.8);
    c.fillStyle = `rgb(255 250 228 / ${within(hour, 0.2, 0.35) - within(hour, 0.65, 0.8)})`; // the moon, which the night doesn't dull
    c.beginPath();
    c.arc(wide * (0.15 + 0.7 * over), high * (0.24 - 0.13 * Math.sin(over * Math.PI)), high * 0.045, 0, Math.PI * 2);
    c.fill();
  }

  /** The sun going down, the stars, and the sun coming up */
  private heavens ({ c, wide, high, hour }: Spot): void {
    const disc = (x: number, y: number, r: number, color: string): void => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(wide * x, high * y, high * r, 0, Math.PI * 2);
      c.fill();
    };
    const dark = within(hour, 0.2, 0.4) - within(hour, 0.6, 0.8);
    if (dark > 0) {
      c.fillStyle = `rgb(255 252 236 / ${0.8 * dark})`;
      for (let i = 0; i < 40; i++) {
        const [a, b] = [Math.abs(Math.sin(i * 127.1) * 4375) % 1, Math.abs(Math.sin(i * 311.7) * 4375) % 1];
        c.fillRect(wide * a, high * 0.4 * b, high * 0.005, high * 0.005);
      }
    }
    disc(0.2, 0.3 + 0.5 * within(hour, 0, 0.35), 0.075, '#fff3cf');
    disc(0.62, 0.75 - 0.5 * within(hour, 0.7, 1), 0.075, '#fffbe6');
  }

  /** What's in front of everyone, and then the light on it all
   * @param clear leaves out the reeds that someone would be lost behind */
  front (spot: Spot, clear: boolean): void {
    const { c, sx, sy, scale, wide, high, time } = spot;
    if (!clear) {
      NEAR.forEach((clump, i) => { raupo(c, sx(clump), sy(-0.14), scale, 0.52, i + 40, time, clump); });
    }
    this.grass.draw(c, 'before', sx(0), sy(0), scale, wide, high);
    this.light(spot, OVER);
  }

  private light ({ c, wide, high, hour }: Spot, colors: Three): void {
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = at(hour, colors);
    c.fillRect(0, 0, wide, high);
    c.restore();
  }
}
