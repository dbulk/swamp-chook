import { Card, type Box } from './card.ts';
import type { Coat } from './fur.ts';
import type { Turns } from './model.ts';
import { disc, fill, hair } from './paint.ts';
import { seeded } from './random.ts';
import { raupo } from './reeds.ts';
import { bush, cabbageTree, hill, tree } from './scene.ts';
import { THE_STOAT } from './stoat-poses.ts';

const STROLL: Box = [44, 44, 560, 344];
const PUDDLE: Box = [44, 412, 560, 344];
const FACE: Box = [628, 44, 928, 712];

const { skeleton: BODY, sizes } = THE_STOAT;
const SMUG: Turns = { lid: [-14, 74, 0], brow: [-10, 0, 0], lip: [-20, 0, 0] };
const POSES = {
  stroll: BODY.pose({ ...SMUG, lid: [-14, 105, 0], chest: [8, 0, 0], neck: [26, 0, 0], head: [2, 0, 0], tail1: [-34, 0, 0], tail2: [-22, 0, 0], tail3: [-14, 0, 0],
    armR: [52, 0, 0], foreR: [-34, 0, 0], pawR: [-40, 0, 0], armL: [-16, 0, 0], thighR: [-24, 0, 0], shinR: [-8, 0, 0], thighL: [24, 0, 0] }),
  puddle: BODY.pose({ ...SMUG, pelvis: [4, 0, 0], chest: [-6, 0, 0], neck: [16, 0, 0], head: [-34, 0, 0], tail1: [-16, 0, 0], tail2: [-16, 0, 0], tail3: [-20, 0, 0], arm: [-4, 0, 0] }),
  face: BODY.pose({ lid: [0, 78, 0], lip: [-24, 0, 0], browR: [-10, 0, 0], browL: [20, 0, 0], chest: [10, 0, 0], neck: [18, 0, -8], head: [-12, 0, -25] })
};

/** Chapter 1: smug */
export class StoatCard extends Card {
  readonly chapter = 1;
  readonly title = 'The Stoat';
  readonly fact = ['Brought to New Zealand to catch rabbits.', 'Also likes eggs.'];
  protected override readonly cast = THE_STOAT;
  protected override readonly coat: Coat = { colors: ['#C4652A', '#FFF1D6', '#7E3A1C', '#1B1418'], long: 0.014 };
  protected readonly panels = [
    [STROLL, (wide: number, high: number) => { this.stroll(wide, high); }],
    [PUDDLE, (wide: number, high: number) => { this.puddle(wide, high); }],
    [FACE, (wide: number, high: number) => { this.face(wide, high); }]
  ] as const;

  /** The sky, and Northland behind him
   * @param foot where the grass begins */
  private land (wide: number, foot: number, seed: number): void {
    const { c } = this;
    const random = seeded(seed);
    const sky = c.createLinearGradient(0, 0, 0, foot);
    sky.addColorStop(0, '#9fd3cf');
    sky.addColorStop(0.7, '#fbf0cb');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, foot + 90);
    disc(c, '#fffbe8', wide * 0.75, foot * 0.36, 50);
    for (const [x, y, long] of [[0.1, 0.2, 130], [0.16, 0.25, 90], [0.52, 0.13, 150], [0.9, 0.52, 110]]) {
      c.fillStyle = '#fffdf0b0';
      c.beginPath();
      c.roundRect(wide * x - 40, foot * y, long, 9, 5);
      c.fill();
    }
    for (let i = 0; i < 5; i++) {
      hill(c, wide * (i + random()) / 5, foot, 110 + random() * 70, 50 + random() * 70, '#b3d0c6', '#9dc1bd', random() - 0.5);
    }
    for (let i = 0; i < 4; i++) {
      hill(c, wide * (i + random()) / 4, foot, 100 + random() * 80, 30 + random() * 40, '#c8d490', '#9dbf85', random() - 0.5);
    }
    const haze = c.createLinearGradient(0, foot - 90, 0, foot);
    haze.addColorStop(0, 'rgb(255 248 220 / 0)');
    haze.addColorStop(1, 'rgb(255 248 220 / 0.6)');
    c.fillStyle = haze;
    c.fillRect(0, foot - 90, wide, 90);
    bush(c, 0, foot, wide, 38, '#8db382', random);
    for (let i = 0; i < 6; i++) {
      const x = wide * (i + 0.2 + random() * 0.6) / 6;
      if (i % 3 === 1) {
        cabbageTree(c, x, foot + 4, 92, '#6f9d6c', '#9cbf78', '#96886a');
      } else {
        tree(c, x, foot + 4, 56 + random() * 26, ['#b3cf7e', '#8db36c', '#6f9d63', '#8a7d60']);
      }
    }
  }

  /** In no hurry at all, nose in the air */
  private stroll (wide: number, high: number): void {
    const { c } = this;
    this.land(wide, 244, 4);
    this.grass.draw(c, 'behind', 300, 272, 300, wide, high);
    disc(c, '#2f6a3c70', 275, 304, 185, 9);
    this.put(POSES.stroll, 280, 184, 560, { close: [0, 0.2, 0.95] });
    this.grass.draw(c, 'before', 120, 272, 260, wide, high);
  }

  /** Stopping to admire himself */
  private puddle (wide: number, high: number): void {
    const { c } = this;
    const WATER = 226; // where his feet are, and their reflection begins
    const him = (): void => { this.put(POSES.puddle, 232, WATER - 86, 430, { close: [0, 0.2, 0.95], above: 0 }); };
    this.land(wide, 176, 15);
    this.grass.draw(c, 'behind', 90, 190, 260, wide, high);
    [[500, 0.62, 3], [548, 0.72, 5], [20, 0.56, 8]].forEach(([x, tall, seed]) => { raupo(c, x, 212, 260, tall, seed, 0, x); });
    const pool = (grow: number): void => { // not quite round
      c.beginPath();
      for (let i = 0; i <= 80; i++) {
        const way = i / 80 * Math.PI * 2;
        const wobble = 1 + 0.035 * Math.sin(way * 5 + 1) + 0.02 * Math.sin(way * 9);
        c.lineTo(350 + Math.cos(way) * (290 * wobble + grow), WATER + 52 + Math.sin(way) * (60 * wobble + grow));
      }
    };
    this.grass.draw(c, 'before', 10, 176, 250, wide, high);
    for (const [grow, color] of [[10, '#3f6b3c'], [5, '#7a5f3e']] as const) { // a muddy edge
      c.fillStyle = color;
      pool(grow);
      c.fill();
    }
    c.save();
    pool(0);
    c.clip();
    const water = c.createLinearGradient(0, WATER - 10, 0, WATER + 110);
    water.addColorStop(0, '#f4efd0');
    water.addColorStop(1, '#8cc7c8');
    c.fillStyle = water;
    c.fillRect(0, 0, wide, high);
    c.save();
    c.translate(0, 2 * WATER);
    c.scale(1, -1);
    c.globalAlpha *= 0.72;
    him();
    c.restore();
    const random = seeded(31);
    for (let i = 0; i < 26; i++) { // light on the water
      fill(c, '#ffffff80', random() * wide, WATER + random() * 108, 12 + random() * 44, 1.6);
    }
    c.restore();
    him();
    this.grass.draw(c, 'before', 40, 288, 250, wide, high);
  }

  /** Looking straight at you, with the sun for a halo */
  private face (wide: number, high: number): void {
    const { c } = this;
    const [x, y] = [464, 330];
    const SIZE = 1000;
    fill(c, '#2f8f94', 0, 0, wide, high);
    c.fillStyle = '#43a3a2';
    for (let i = 0; i < 18; i++) {
      const way = i / 18 * Math.PI * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 1400 * Math.cos(way), y + 1400 * Math.sin(way));
      c.lineTo(x + 1400 * Math.cos(way + 0.17), y + 1400 * Math.sin(way + 0.17));
      c.fill();
    }
    for (const [color, r] of [['#ffe9ac40', 345], ['#ffe9ac', 300], ['#fff3cb', 262]] as const) {
      disc(c, color, x, y, r);
    }
    const left = 440 - SIZE / 2;
    const top = 240 - SIZE / 2;
    this.put(POSES.face, 440, 240, SIZE, { close: [0.25, 0.3, 0.36], ahead: 15, above: 4, sizes: sizes(1, { egg: false, mouth: true }) },
      { long: 0.0085, bare: (px, py) => Math.hypot(left + px * SIZE - 624, top + py * SIZE - 336) < 46 }); // his nose
    this.features();
    this.whiskers();
    this.egg(790, 600, 138);
    this.grass.draw(c, 'before', 420, 600, 700, wide, high);
  }

  /** What a model this size is too plain for: his ear, his eye and his smile, over the fur */
  private features (): void {
    const { c } = this;
    const random = seeded(77);
    const [ex, ey] = [268, 284]; // his ear
    for (let i = 0; i < 260; i++) { // its rim
      const way = random() * Math.PI * 2;
      const out = 58 + random() * 14;
      hair(c, ex + Math.cos(way) * out, ey + Math.sin(way) * out, way + 0.5 + random() * 0.5, 14 + random() * 10, 2.4, ['#fff1d6', '#f2d9ae', '#d98a4e', '#c4652a'][Math.floor(random() * 4)]);
    }
    const inside = c.createRadialGradient(ex + 14, ey + 14, 6, ex, ey, 66);
    inside.addColorStop(0, '#c9735f');
    inside.addColorStop(0.55, '#eba88c');
    inside.addColorStop(1, '#f7cbb0');
    c.fillStyle = inside;
    c.beginPath();
    c.ellipse(ex, ey, 60, 64, 0.2, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 70; i++) { // and the tufts in front of it
      hair(c, ex + 52 - random() * 26, ey + 50 - random() * 84, Math.PI * (1.08 + random() * 0.22), 26 + random() * 34, 2.2, ['#fff1d6', '#ffe2b8', '#e9bd8c'][Math.floor(random() * 3)]);
    }

    const [x, y, r] = [416, 356, 46]; // his eye
    c.save();
    c.beginPath();
    c.ellipse(x, y, r + 6, r + 2, 0.1, 0, Math.PI * 2);
    c.fillStyle = '#5a2712';
    c.fill();
    c.beginPath();
    c.ellipse(x, y, r, r - 4, 0.1, 0, Math.PI * 2);
    c.clip();
    const ball = c.createRadialGradient(x + 8, y + 24, 4, x, y, r);
    ball.addColorStop(0, '#7a4520');
    ball.addColorStop(0.5, '#351a10');
    ball.addColorStop(1, '#0e090c');
    c.fillStyle = ball;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    disc(c, '#0b070a', x + 10, y + 8, 23);
    disc(c, '#ffffff', x + 20, y + 4, 8);
    disc(c, '#ffffffa0', x - 8, y + 24, 4.5);
    const lid = (down: number, color: string): void => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x - 80, y - 80);
      c.lineTo(x + 80, y - 80);
      c.lineTo(x + 80, y + down + 4);
      c.quadraticCurveTo(x, y + down - 10, x - 80, y + down + 6);
      c.fill();
    };
    lid(2, '#1b0d0a');
    lid(-4, '#a9532a');
    lid(-18, '#bd6230');
    lid(-32, '#8f421e');
    c.restore();

    for (let i = 0; i < 130; i++) { // a brow, and it's raised
      const t = random();
      hair(c, 360 + t * 112, 300 - Math.sin(t * 2.5 + 0.35) * 34 + random() * 13, -0.35 + t * 0.8 + Math.PI, 20 + random() * 12, 2.6, ['#5f2912', '#7e3a1c', '#6d3116'][Math.floor(random() * 3)]);
    }

    c.fillStyle = '#3a1712'; // a smile that goes up into his cheek
    c.beginPath();
    c.moveTo(338, 372);
    c.bezierCurveTo(372, 424, 470, 436, 616, 416);
    c.bezierCurveTo(470, 424, 384, 410, 338, 372);
    c.fill();
    c.strokeStyle = '#3a1712';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(328, 384);
    c.quadraticCurveTo(334, 370, 350, 364);
    c.stroke();
    disc(c, '#ffffff70', 620, 328, 11, 5); // his nose is wet
  }

  private whiskers (): void {
    const { c } = this;
    c.lineCap = 'round';
    for (const [x, y, ex, ey] of [[560, 372, 420, 452], [568, 382, 452, 500], [578, 388, 492, 530], [552, 360, 400, 404], [652, 366, 752, 352], [650, 376, 760, 392], [646, 384, 742, 428]]) {
      c.fillStyle = '#4a2413';
      c.beginPath();
      c.arc(x, y, 3.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#fffaf0';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - 22, ex, ey);
      c.stroke();
    }
  }
}
