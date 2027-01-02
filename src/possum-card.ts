import { Card, type Box } from './card.ts';
import type { Coat } from './fur.ts';
import type { Look, Turns } from './model.ts';
import { blossom, branch, disc, ear, eye, hair, leaf, spray, type Ear, type Eye } from './paint.ts';
import { THE_POSSUM } from './possum-poses.ts';
import { seeded } from './random.ts';

const LEAF: Box = [44, 44, 330, 712];
const FLOWER: Box = [398, 44, 330, 712];
const FACE: Box = [752, 44, 804, 712];

const { skeleton: BODY, sizes } = THE_POSSUM;
const DIM: Turns = { lid: [-10, 34, 0], brow: [-4, 0, 0], lip: [-6, 0, 0] };
const SITTING: Turns = { ...DIM, spine: [64, 0, 0], pelvis: [12, 0, 0], chest: [-6, 0, 0], neck: [0, 0, 0], tail1: [2, 0, 0], tail2: [6, 0, 0], tail3: [10, 0, 0], thigh: [-14, 0, 0], shin: [-54, 0, 0], foot: [4, 0, 0] }; // on a branch, with his tail hanging down
const POSES = {
  leaf: BODY.pose({ ...SITTING, head: [-60, 0, -12], jaw: [-10, 0, 0], armR: [26, 0, 0], foreR: [30, 0, 0], armL: [14, 0, 0], foreL: [18, 0, 0], paw: [10, 0, 0] }),
  flower: BODY.pose({ ...SITTING, head: [-46, 0, -12], jaw: [-20, 0, 0], armR: [28, 0, 0], foreR: [30, 0, 0], armL: [20, 0, 0], foreL: [20, 0, 0], paw: [10, 0, 0], lid: [-10, 70, 0] }),
  face: BODY.pose({ ...DIM, lid: [-10, 24, 0], spine: [62, 0, 0], tail1: [-18, 0, 0], head: [-50, -25, -40], jaw: [-26, 0, 0] })
};
const LEAVES = [['#1f5a4a', '#3d8a5c', '#17443c'], ['#24664c', '#5aa564', '#1a4c3e'], ['#1b4f48', '#34795a', '#153d3a']] as const;
const FAR = [['#1a4353', '#21505c', '#173c4c']] as const;

const EAR: Ear = { fur: ['#a7aca9', '#868c8c', '#6f6a6b', '#c9cfce'], inside: ['#b85f62', '#ea938a', '#f7bdb0'], tufts: ['#f8e9cb', '#fffaf0', '#c9cfce'] };
const EYE: Omit<Eye, 'look' | 'shut'> = { iris: ['#a5692f', '#3a1d12'], rim: '#4a4244', lids: ['#8f9695', '#6f7474'], pupil: 0.5 };

/** Chapter 2: greedy, and a bit dim. It's night, which is when they're about. */
export class PossumCard extends Card {
  readonly chapter = 2;
  readonly title = 'The Possum';
  readonly fact = ['Eats leaves, flowers, fruit, bark, insects and eggs.', 'Then has dinner.'];
  protected override readonly cast = THE_POSSUM;
  protected override readonly coat: Coat = { colors: ['#A7ACA9', '#F8E9CB', '#6F6A6B', '#2A2326', '#868C8C'], long: 0.017, flecked: 0.5, sheen: [236, 244, 255] };
  protected readonly panels = [
    [LEAF, (wide: number, high: number) => { this.sitting(wide, high, 'leaf'); }, [130, 450]],
    [FLOWER, (wide: number, high: number) => { this.sitting(wide, high, 'flower'); }, [130, 450]],
    [FACE, (wide: number, high: number) => { this.face(wide, high); }]
  ] as const;

  /** The bush at night, with the moon behind it */
  private night (wide: number, high: number, [mx, my, r]: readonly [x: number, y: number, r: number], seed: number): void {
    const { c } = this;
    const random = seeded(seed);
    const sky = c.createLinearGradient(0, 0, 0, high);
    sky.addColorStop(0, '#15263f');
    sky.addColorStop(0.55, '#245064');
    sky.addColorStop(1, '#3f7f7c');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    for (let i = 0; i < wide * high / 9000; i++) {
      disc(c, `rgb(255 246 214 / ${0.3 + random() * 0.6})`, random() * wide, random() * high * 0.6, 0.8 + random() * 1.5);
    }
    for (const [grow, color] of [[1.5, '#fff1c016'], [1.24, '#fff1c026'], [1, '#fdeebb'], [0.9, '#fff7d8']] as const) {
      disc(c, color, mx, my, r * grow);
    }
    for (const [dx, dy, size] of [[-0.35, -0.2, 0.17], [0.2, 0.3, 0.22], [0.38, -0.3, 0.1], [-0.1, 0.5, 0.1], [-0.5, 0.25, 0.08]]) {
      disc(c, '#f3e2a8', mx + dx * r, my + dy * r, size * r, size * r * 0.9);
    }
  }

  /** On a branch, eating what's to hand. The egg is beside him, for later. */
  private sitting (wide: number, high: number, what: 'leaf' | 'flower'): void {
    const { c } = this;
    const first = what === 'leaf';
    const random = seeded(first ? 21 : 33);
    this.night(wide, high, first ? [250, 150, 74] : [84, 130, 60], first ? 3 : 8);
    for (let i = 0; i < 12; i++) { // leaves far off, along both sides
      const side = i % 2;
      spray(c, side ? wide + 10 : -10, random() * high, side ? Math.PI - 0.5 + random() * 0.8 : -0.3 + random() * 0.8, 70 + random() * 60, 44, FAR[0][2], FAR, random);
    }
    const look: Look = { close: [0, 0.14, 1.15], above: 6, ahead: 24, sizes: sizes(1, { egg: false, mouth: true }) };
    this.put(POSES[what], 140, 414, 775, look);
    branch(c, first ? [[-30, 548], [80, 540], [200, 534], [360, 512]] : [[-30, 520], [90, 532], [210, 540], [360, 560]], [36, 28], random);
    for (let i = 0; i < 9; i++) { // crumbs
      disc(c, first ? '#5aa564' : '#d93440', 226 + random() * 50, 250 + random() * 230, 2 + random() * 2.5, 1.5 + random() * 1.5, random() * 3);
    }
    this.egg(first ? 288 : 272, first ? 462 : 484, 36);
    if (first) {
      spray(c, 360, 556, Math.PI - 0.5, 130, 62, '#4b4540', LEAVES, random);
      leaf(c, 334, 306, Math.PI + 0.02, 100, 28, LEAVES[1]);
    } else {
      for (const [x, y] of [[300, 618], [250, 655], [318, 690]]) {
        spray(c, x, y, Math.PI * 0.8, 60, 56, '#4b4540', LEAVES, random);
      }
      blossom(c, 296, 610, 50, random);
      blossom(c, 236, 660, 44, random);
      c.save();
      c.translate(254, 306);
      c.rotate(0.9);
      blossom(c, 0, 0, 42, random);
      c.restore();
    }
    for (let i = 0; i < 4; i++) { // and close by, overhead
      spray(c, first ? -14 + i * 26 : wide + 14 - i * 26, -16 + (i % 2) * 20, first ? 0.15 + i * 0.3 : Math.PI - 0.15 - i * 0.3, 130 - i * 8, 66, '#3b3a38', LEAVES, random);
    }
    this.moonlight(wide, high);
  }

  private moonlight (wide: number, high: number): void {
    const { c } = this;
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = '#c3d2f2';
    c.fillRect(0, 0, wide, high);
    c.restore();
  }

  private face (wide: number, high: number): void {
    const { c } = this;
    const random = seeded(52);
    this.night(wide, high, [400, 330, 290], 12);
    for (let i = 0; i < 16; i++) {
      const side = i % 2;
      spray(c, side ? wide + 20 : -20, random() * high * 0.9, side ? Math.PI - 0.5 + random() * 0.9 : -0.4 + random() * 0.9, 110 + random() * 80, 72, FAR[0][2], FAR, random);
    }
    this.put(POSES.face, 557, 226, 1270, { close: [0.15, 0.46, 0.6], ahead: 35, above: 4, sizes: { ...sizes(1, { egg: false, mouth: false }), eye: 0, lid: 0, brow: 0 } }, { long: 0.009 });
    this.features();
  }

  /** His face, over the fur: cheeks full, and eyes that don't agree */
  private features (): void {
    const { c } = this;
    const random = seeded(64);
    ear(c, 254, 187, 112, 58, Math.PI + 0.64, EAR, random);
    ear(c, 410, 117, 88, 33, -1.5, EAR, random);
    this.cheek(300, 424, 62, random);
    this.cheek(506, 420, 34, random);
    this.socket(311, 351, 46, random);
    this.socket(500, 294, 40, random);
    eye(c, 311, 351, 40, { ...EYE, look: [-0.34, 0.16], shut: -0.36 });
    eye(c, 500, 294, 35, { ...EYE, look: [0.4, -0.22], shut: -0.5 });
    for (const [x, y, size, bend] of [[304, 292, 62, -0.25], [488, 240, 46, 0.1]]) { // brows, up in mild surprise
      for (let i = 0; i < 80; i++) {
        const t = random();
        hair(c, x + (t - 0.5) * size, y - Math.sin(t * Math.PI) * 13 + (t - 0.5) * bend * size + random() * 8, Math.PI + bend + (0.5 - t), 16 + random() * 10, 2.2, ['#5d585a', '#6f6a6b', '#4a4648'][i % 3]);
      }
    }
    const nose = c.createRadialGradient(446, 382, 4, 454, 396, 40);
    nose.addColorStop(0, '#ffc9bd');
    nose.addColorStop(0.6, '#f0998f');
    nose.addColorStop(1, '#c76a6c');
    c.fillStyle = nose;
    c.beginPath();
    c.ellipse(454, 395, 39, 34, 0.1, 0, Math.PI * 2);
    c.fill();
    disc(c, '#7d3a42', 438, 404, 7, 5, 0.5);
    disc(c, '#7d3a42', 472, 403, 7, 5, -0.5);
    disc(c, '#ffffffb0', 444, 378, 11, 5, -0.2);
    this.mouth();
    leaf(c, 418, 474, Math.PI - 0.75, 66, 16, LEAVES[1]); // what he hasn't finished
    this.egg(556, 614, 128);
    for (let i = 0; i < 16; i++) {
      disc(c, i % 2 ? '#d93440' : '#5aa564', 378 + random() * 150, 500 + random() * 60, 2.5 + random() * 3.5, 2 + random() * 2, random() * 3);
    }
    this.paw();
    c.lineCap = 'round';
    for (const [x, y, ex, ey] of [[400, 420, 190, 402], [404, 430, 186, 452], [410, 438, 206, 500], [500, 412, 662, 372], [500, 422, 676, 418], [498, 430, 660, 462]]) {
      disc(c, '#4a4648', x, y, 3);
      c.strokeStyle = '#2a2326';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - 20, ex, ey);
      c.stroke();
    }
  }

  /** The darker, shorter fur round an eye */
  private socket (x: number, y: number, size: number, random: () => number): void {
    for (let i = 0; i < 170; i++) {
      const way = random() * Math.PI * 2;
      const out = size * (0.85 + random() * 0.25);
      hair(this.c, x + Math.cos(way) * out, y + Math.sin(way) * out, way + 0.5 + (random() - 0.5) * 0.6, 9 + random() * 9, 1.9, ['#5d585a', '#6f6a6b', '#868c8c'][i % 3]);
    }
  }

  /** Wide open, with what was in it still about */
  private mouth (): void {
    const { c } = this;
    c.save();
    c.beginPath();
    c.moveTo(398, 458);
    c.quadraticCurveTo(432, 468, 458, 448);
    c.quadraticCurveTo(486, 466, 518, 450);
    c.bezierCurveTo(520, 500, 496, 536, 462, 534);
    c.bezierCurveTo(430, 530, 406, 500, 398, 458);
    c.fillStyle = '#3d1620';
    c.fill();
    c.clip();
    disc(c, '#d9566b', 466, 530, 42, 34);
    disc(c, '#ee8290', 456, 520, 20, 11, -0.2);
    c.fillStyle = '#fffaf0';
    for (const x of [442, 463]) { // two front teeth
      c.beginPath();
      c.roundRect(x, 444, 19, 34, 6);
      c.fill();
    }
    c.restore();
    c.strokeStyle = '#4a2e2c';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(372, 444);
    c.quadraticCurveTo(424, 474, 458, 446);
    c.quadraticCurveTo(490, 466, 532, 438);
    c.moveTo(457, 428);
    c.lineTo(458, 446);
    c.stroke();
  }

  /** The near paw, with its fingers round the egg */
  private paw (): void {
    const { c } = this;
    c.lineCap = 'round';
    for (const [x, y, ex, ey, wide] of [[470, 628, 552, 566, 23], [478, 642, 578, 594, 25], [480, 656, 576, 626, 25], [474, 670, 556, 656, 22]]) {
      for (const [color, more, up] of [['#a8695f', 5, 2], ['#dfa08e', 0, 0], ['#f3c4b2', -15, -4]] as const) {
        c.strokeStyle = color;
        c.lineWidth = wide + more;
        c.beginPath();
        c.moveTo(x, y + up);
        c.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - 12 + up, ex, ey + up);
        c.stroke();
      }
      hair(c, ex + 8, ey, 0.25, 24, 5, '#3c2f31');
    }
    const palm = c.createRadialGradient(456, 636, 6, 464, 648, 46);
    palm.addColorStop(0, '#f0b9a7');
    palm.addColorStop(1, '#d08f7f');
    c.fillStyle = palm;
    c.beginPath();
    c.ellipse(464, 650, 40, 33, -0.5, 0, Math.PI * 2);
    c.fill();
    const random = seeded(71);
    for (let i = 0; i < 150; i++) { // the fur of his wrist comes over it
      const t = random();
      hair(c, 404 + t * 22 + random() * 24, 612 + t * 76, -0.3 + (random() - 0.5) * 0.7, 14 + random() * 20, 1.8, ['#a7aca9', '#868c8c', '#c9cfce', '#6f6a6b'][i % 4]);
    }
  }

  /** A mouthful, lit from above */
  private cheek (x: number, y: number, size: number, random: () => number): void {
    const { c } = this;
    for (let i = 0; i < size * 14; i++) {
      const [way, out] = [random() * Math.PI * 2, Math.sqrt(random())];
      const [dx, dy] = [Math.cos(way) * out, Math.sin(way) * out];
      const light = 0.55 - dy * 0.5 - dx * 0.15 + (random() - 0.5) * 0.35;
      hair(c, x + dx * size, y + dy * size * 0.86, Math.atan2(dy + 0.9, dx - 0.5) + (random() - 0.5) * 0.5, 13 + random() * 9, 1.8,
        light > 0.85 ? '#fffaf0' : light > 0.6 ? '#f8e9cb' : light > 0.35 ? '#dfcdae' : light > 0.15 ? '#bda98f' : '#94847a');
    }
  }
}
