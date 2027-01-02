import { Card, type Box } from './card.ts';
import { disc, ear, eye, hair, type Ear, type Eye } from './paint.ts';
import { seeded } from './random.ts';

const BALL: Box = [44, 44, 560, 712];
const FACE: Box = [628, 44, 928, 712];

const FUR = ['#a87c55', '#cfa77c', '#dcb98e', '#ebd5ac'];
const MASK = ['#5e4032', '#73513f', '#8b6650', '#9c7760'];
const EAR: Ear = { fur: ['#6e4e3f', '#8b6650', '#54392d'], inside: ['#4a3029', '#80574a', '#a87c6a'], tufts: ['#cfa77c', '#ebd5ac', '#a87c55'] };
const EYE: Omit<Eye, 'look' | 'slant'> = { iris: ['#5b3320', '#1c0f0c'], rim: '#33211b', lids: ['#a9835f', '#8b6650'], pupil: 0.6, shut: -0.12 };
const QUILL = [[0, 0.42, '#3a2820'], [0.38, 0.6, '#c9ac7c'], [0.56, 0.8, '#4b342a'], [0.76, 1, '#fbf0d2']] as const; // its bands, from the skin out

/** Chapter 3: grumpy. He's painted by hand, as his model's prickles are too few to look at this closely. */
export class HedgehogCard extends Card {
  readonly chapter = 3;
  readonly title = 'The Hedgehog';
  readonly fact = ['Homesick Brits had hedgehogs shipped to New Zealand.', 'Nobody asked the hedgehog.'];
  protected readonly panels = [
    [BALL, (wide: number, high: number) => { this.ball(wide, high); }, [90, 560]],
    [FACE, (wide: number, high: number) => { this.face(wide, high); }]
  ] as const;

  /** A cold morning, with steam among the pines */
  private morning (wide: number, high: number, foot: number, seed: number): void {
    const { c } = this;
    const random = seeded(seed);
    const sky = c.createLinearGradient(0, 0, 0, foot);
    sky.addColorStop(0, '#8fb9c4');
    sky.addColorStop(0.6, '#d9dcc6');
    sky.addColorStop(1, '#f5dca6');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    disc(c, '#fff3cf60', wide * 0.24, foot * 0.5, 92);
    disc(c, '#fff8e2', wide * 0.24, foot * 0.5, 66);
    for (const [color, size, drop] of [['#a9c3bd', 170, 60], ['#7fa39d', 230, 30], ['#4f7a74', 300, 0]] as const) {
      for (let x = -40 + random() * 40; x < wide + 60; x += size * (0.24 + random() * 0.2)) {
        this.pine(x, foot + 30, size * (0.75 + random() * 0.5) + drop, color, random);
      }
      for (let i = 0; i < 9; i++) { // steam lies between each row and the next
        const [x, y, r] = [random() * wide, foot - 10 - random() * 70, 70 + random() * 90];
        const puff = c.createRadialGradient(x, y, 0, x, y, r);
        puff.addColorStop(0, 'rgb(255 248 228 / 0.42)');
        puff.addColorStop(1, 'rgb(255 248 228 / 0)');
        c.fillStyle = puff;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
  }

  private pine (x: number, foot: number, high: number, color: string, random: () => number): void {
    const { c } = this;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, foot - high);
    const steps = 8;
    for (const side of [1, -1]) {
      for (let k = 1; k <= steps; k++) {
        const i = side > 0 ? k : steps + 1 - k;
        const out = high * 0.2 * i / steps * (0.85 + random() * 0.3);
        const y = foot - high + high * 0.95 * i / steps;
        c.lineTo(x + side * out, y);
        c.lineTo(x + side * out * 0.55, side > 0 ? y - high * 0.025 : y - high * 0.1);
      }
    }
    c.fill();
  }

  /** Prickles all over a ball, each pointing away from a place low on its front, so that those near there are seen end on
   * @param bare whether there are none at a place, from -1 to 1 across the ball and down it */
  private prickles (x: number, y: number, r: number, count: number, random: () => number, bare: (x: number, y: number) => boolean = () => false): void {
    const { c } = this;
    disc(c, '#2e201a', x, y, r * 0.95);
    const all = Array.from({ length: count }, () => {
      const [around, far] = [random() * Math.PI * 2, Math.sqrt(random())];
      const [dx, dy] = [Math.cos(around) * far, Math.sin(around) * far];
      return { dx, dy, way: Math.atan2(dy - 0.34, dx), out: Math.min(1, Math.hypot(dx, dy - 0.34)), bend: (random() - 0.5) * 0.45, long: 0.8 + random() * 0.45, dull: random() };
    }).sort((a, b) => b.out - a.out); // the furthest back first
    for (const { dx, dy, way, out, bend, long, dull } of all) {
      if (bare(dx, dy)) {
        continue;
      }
      const length = r * 0.4 * long * (0.3 + 0.7 * out);
      const half = r * 0.017;
      const [px, py] = [x + dx * r * 0.93, y + dy * r * 0.93];
      c.save();
      c.translate(px, py);
      c.rotate(way + bend);
      for (const [from, to, color] of QUILL) { // it tapers to nothing at the tip
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(from * length, -half * (1 - from ** 2));
        c.lineTo(to * length, -half * (1 - to ** 2));
        c.lineTo(to * length, half * (1 - to ** 2));
        c.lineTo(from * length, half * (1 - from ** 2));
        c.fill();
      }
      c.fillStyle = `rgb(46 26 24 / ${0.05 + dull * 0.3})`; // each its own shade, and darker underneath
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(length * 0.9, 0);
      c.lineTo(0, half);
      c.fill();
      c.restore();
    }
    const shade = c.createRadialGradient(x - r * 0.35, y - r * 0.5, r * 0.2, x, y, r * 1.3); // lit from the top left
    shade.addColorStop(0, 'rgb(255 236 190 / 0.2)');
    shade.addColorStop(0.5, 'rgb(255 236 190 / 0)');
    shade.addColorStop(1, 'rgb(30 18 30 / 0.55)');
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = shade;
    c.beginPath();
    c.arc(x, y, r * 0.97, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /** A few prickles over the foot of the egg, which is stuck on them */
  private stuck (x: number, y: number, size: number, random: () => number): void {
    for (let i = 0; i < 44; i++) {
      const t = random() * 2 - 1;
      const [px, way, long] = [x + t * size * 0.8, -Math.PI / 2 + t * 0.7, size * (0.45 + random() * 0.35)];
      hair(this.c, px, y + Math.abs(t) * size * 0.12, way, long, size * 0.045, i % 3 ? '#e6d3a8' : '#4b342a');
    }
  }

  private ball (wide: number, high: number): void {
    const { c } = this;
    const random = seeded(31);
    this.morning(wide, high, 560, 5);
    const ground = c.createLinearGradient(0, 560, 0, high);
    ground.addColorStop(0, '#9aa75a');
    ground.addColorStop(1, '#55713c');
    c.fillStyle = ground;
    c.fillRect(0, 560, wide, high);
    this.grass.draw(c, 'behind', 90, 600, 300, wide, high);
    disc(c, 'rgb(28 40 32 / 0.45)', 292, 628, 180, 26);
    this.prickles(284, 448, 184, 1150, random);
    this.egg(286, 184, 74);
    this.stuck(282, 272, 74, random);
    this.grass.draw(c, 'before', 40, 606, 300, wide, high);
    this.blades(wide, high + 4, 90, 60, random);
  }

  /** Grass close by, across the bottom */
  private blades (wide: number, foot: number, count: number, tall: number, random: () => number): void {
    for (let i = 0; i < count; i++) {
      hair(this.c, random() * wide, foot, -Math.PI / 2 + (random() - 0.5) * 0.7, tall * (0.5 + random() * 0.8), 5, ['#3f6a38', '#5f8c42', '#86ab52', '#a9c267'][i % 4]);
    }
  }

  private face (wide: number, high: number): void {
    const { c } = this;
    const random = seeded(77);
    const rays = c.createRadialGradient(464, 430, 60, 464, 430, 620);
    rays.addColorStop(0, '#f2c879');
    rays.addColorStop(1, '#c9694a');
    c.fillStyle = rays;
    c.fillRect(0, 0, wide, high);
    c.fillStyle = '#ffdf9a38';
    for (let i = 0; i < 18; i++) { // he is not pleased
      const way = i / 18 * Math.PI * 2;
      c.beginPath();
      c.moveTo(464, 430);
      c.lineTo(464 + Math.cos(way) * 900, 430 + Math.sin(way) * 900);
      c.lineTo(464 + Math.cos(way + 0.17) * 900, 430 + Math.sin(way + 0.17) * 900);
      c.fill();
    }
    this.prickles(464, 452, 318, 1700, random, (x, y) => (x / 0.6) ** 2 + ((y - 0.14) / 0.54) ** 2 < 1);
    this.egg(470, 90, 78);
    this.stuck(466, 184, 78, random);
    ear(c, 292, 366, 50, 42, -2.3, EAR, random);
    ear(c, 636, 366, 50, 42, -0.84, EAR, random);
    this.head(464, 500, random);
    this.scowl(random);
    this.blades(wide, high + 4, 130, 70, random);
  }

  /** The fur of his face, which grows away from his nose: pale round the edge, with a dark mask */
  private head (x: number, y: number, random: () => number): void {
    const { c } = this;
    disc(c, '#a87c55', x, y, 180, 160);
    const hairs = Array.from({ length: 5200 }, () => ({ way: random() * Math.PI * 2, out: Math.sqrt(random()) })).sort((a, b) => b.out - a.out);
    for (const { way, out } of hairs) {
      const [dx, dy] = [Math.cos(way) * out, Math.sin(way) * out];
      const mask = (dx / 0.5) ** 2 + ((dy - 0.02) / 0.56) ** 2 + (random() - 0.5) * 0.35 < 1;
      const tone = 2.3 - dy * 1.5 - dx * 0.5 + (random() - 0.5) * 1.6;
      hair(c, x + dx * 184, y + dy * 164, way + (random() - 0.5) * 0.5, 16 + out * 26 * (0.6 + random() * 0.6), 2, (mask ? MASK : FUR)[Math.max(0, Math.min(3, Math.round(tone)))]);
    }
  }

  private scowl (random: () => number): void {
    const { c } = this;
    for (const side of [-1, 1]) {
      eye(c, 464 + side * 82, 462, 37, { ...EYE, look: [-side * 0.16, 0.12], slant: side * -0.42 });
      for (let i = 0; i < 150; i++) { // a brow like a shelf
        const t = random();
        hair(c, 464 + side * (26 + t * 112), 446 - t * 52 + random() * 17, side > 0 ? -0.5 + random() * 0.3 : Math.PI + 0.5 - random() * 0.3, 20 + random() * 16, 2.8, ['#33221b', '#4b342a', '#5b4234'][i % 3]);
      }
      c.strokeStyle = '#3e2822';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath(); // the creases between them
      c.moveTo(464 + side * 9, 408);
      c.quadraticCurveTo(464 + side * 15, 428, 464 + side * 8, 446);
      c.stroke();
    }
    const nose = c.createRadialGradient(452, 524, 3, 464, 538, 46);
    nose.addColorStop(0, '#6a5a60');
    nose.addColorStop(0.4, '#2a2024');
    nose.addColorStop(1, '#0e090b');
    c.fillStyle = nose;
    c.beginPath();
    c.ellipse(464, 538, 42, 32, 0, 0, Math.PI * 2);
    c.fill();
    disc(c, '#ffffffb0', 450, 522, 12, 5, -0.2);
    disc(c, '#000000', 446, 546, 8, 6, 0.4);
    disc(c, '#000000', 482, 546, 8, 6, -0.4);
    c.strokeStyle = '#24140f';
    c.lineWidth = 6;
    c.beginPath(); // his mouth, as far down as it goes
    c.moveTo(464, 568);
    c.lineTo(464, 582);
    c.moveTo(398, 616);
    c.quadraticCurveTo(464, 554, 530, 616);
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = '#f3e6c8';
    for (const side of [-1, 1]) {
      for (const [y, ex, ey] of [[558, 190, 530], [568, 200, 572], [578, 180, 616]]) {
        c.beginPath();
        c.moveTo(464 + side * 52, y);
        c.quadraticCurveTo(464 + side * 120, (y + ey) / 2 - 18, 464 + side * ex, ey);
        c.stroke();
      }
      for (let i = 0; i < 4; i++) { // and his paws, still tucked in
        const [px, py] = [464 + side * (54 + i * 21), 676 - i * 7];
        disc(c, '#7c5845', px, py, 13, 21, side * 0.2);
        disc(c, '#a87c62', px - 1, py - 3, 10, 17, side * 0.2);
        hair(c, px, py - 14, -Math.PI / 2 - side * 0.3, 20, 4, '#2e201a');
      }
    }
  }
}
