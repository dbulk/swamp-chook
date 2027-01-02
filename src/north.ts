import { brambles, duck, ends, fence, flat, pads, rocks, slabs } from './pieces.ts';
import type { Box, Course, Lift, Mover, Point, Vent } from './world.ts';

/** How high the floor is once you've gone down the shaft */
export const WAITOMO_LOW = -40;
const UNDER = -16; // the floor of the gold cave, once it has stepped down
/** Smooth hollows one after another, each to dive into and swoop out of */
const bowls = (from: number, to: number, count: number, rim: number, deep: number): Point[] => Array.from({ length: count * 16 + 1 }, (_, i) =>
  [from + (to - from) * i / (count * 16), rim - deep * (1 - Math.cos(i * Math.PI / 8)) / 2]);
const HOLLOWS = bowls(476, 652, 4, WAITOMO_LOW, 8);
const hollowAt = (x: number): number => WAITOMO_LOW - 4 * (1 - Math.cos((x - 476) * Math.PI / 22));
const within = (from: number, to: number): Point[] => [[from, hollowAt(from)], ...HOLLOWS.filter(([x]) => x > from && x < to), [to, hollowAt(to)]];

/** Down and down, where diving pays and running doesn't. `levels/02-waitomo.md` has the thinking behind it. */
export const WAITOMO: Course = {
  name: 'Waitomo Caves',
  length: 900,
  pit: [[-30, -12], [90, -12], [180, -28], [404, -28], [405.5, -62], [950, -62]],
  ground: [
    flat(-30, 62),
    [[72, 0], [99, 0], [112, -8], [125, -8]],
    [[130, -8], [150, -8], [156, -5], [160, -5], [178, UNDER], [196, UNDER]],
    [[208, UNDER], [226, UNDER], [237, -10], [241, -10], [251, UNDER], [268, UNDER]],
    flat(274, 291, UNDER),
    flat(296, 314, UNDER),
    flat(326, 361, UNDER),
    flat(365, 405, UNDER),
    flat(405, 412, WAITOMO_LOW),
    [[430, WAITOMO_LOW], ...within(476, 536)],
    within(548, 583),
    within(589, 624),
    [...within(636, 652), [668, WAITOMO_LOW]],
    flat(674, 690, WAITOMO_LOW),
    flat(696, 709, WAITOMO_LOW),
    flat(722, 804.5, WAITOMO_LOW),
    flat(811.5, 930, WAITOMO_LOW)
  ],
  pools: [
    { x: 62, w: 10, y: -0.1 }, // a stream, going the same way
    { x: 196, w: 12, y: UNDER - 0.1 }, { x: 314, w: 12, y: UNDER - 0.1 },
    { x: 412, w: 18, y: WAITOMO_LOW - 0.1 }, // where you come down, if you only fall
    { x: 536, w: 12, y: hollowAt(536) - 0.1 }, { x: 624, w: 12, y: hollowAt(624) - 0.1 }, // in the bottoms of two hollows
    { x: 709, w: 13, y: WAITOMO_LOW - 0.1 }, { x: 804.5, w: 7, y: WAITOMO_LOW - 0.1 }
  ],
  roofs: [
    [[90, 20], [118, 4], [150, 4], [180, -5], [340, -5], [350, -11], [376, -11], [388, -2], [470, -2]],
    [[470, -29], ...HOLLOWS.map(([x, y]): Point => [x, y + 11 - (y - WAITOMO_LOW) / 2]), [730, -30], [765, -33]]
  ],
  boxes: [
    ...ends(840),
    { x: 88, y: 20, w: 2, h: 200 }, // the cliff over the way in
    { x: 48, y: 0, w: 2, h: 1.8 },
    ...[[139, -8], [215, UNDER], [338, UNDER], [390, UNDER], [448, WAITOMO_LOW], [738, WAITOMO_LOW], [752, WAITOMO_LOW]].map(([x, y]): Box => ({ x, y, w: 1.5, h: 1.8 })),
    { x: 188, y: -10.5, w: 2, h: 6, soft: true }, { x: 330, y: -10.5, w: 2, h: 6, soft: true }, { x: 724, y: -34.5, w: 2, h: 5, soft: true },
    ...slabs(UNDER + 5, [254, 265], [279, 288], [301, 311]), // a shelf over the worst of the floor
    { x: 470, y: WAITOMO_LOW + 11, w: 2, h: 60 }, // the far wall, over its arch
    ...slabs(WAITOMO_LOW + 4.5, [678, 687], [700, 708]),
    { x: 765, y: WAITOMO_LOW + 6, w: 10, h: 120 },
    ...slabs(WAITOMO_LOW + 4.5, [790, 804], [812, 828])
  ],
  spikes: [],
  bouncers: [[38, 0], [783, WAITOMO_LOW]],
  movers: [],
  dark: [[105, 220, 0.35], [220, 340, 0.55], [340, 400, 0.7], [400, 730, 0.5], [730, 775, 0.25]],
  chase: {
    kind: 'possum',
    speed: 10.8, lead: 120, leadFor: 25,
    den: 840,
    forks: [
      { from: 252, to: 311, ways: [UNDER, UNDER + 5] },
      { from: 676, to: 708, ways: [WAITOMO_LOW, WAITOMO_LOW + 4.5] },
      { from: 788, to: 828, ways: [WAITOMO_LOW, WAITOMO_LOW + 4.5] }
    ]
  }
};

const geyser = (x: number, y: number, phase: number): Vent => ({ x: x - 2, y, w: 4, h: 18, press: true, beat: { period: 4, on: 1.6, phase } });
const bubble = (x: number, phase: number): Vent => ({ x: x - 1.5, y: -2, w: 3, h: 7, reach: 3, beat: { period: 2, on: 0.8, phase } });

/** Geysers on a beat to ride, and a first taste of skipping. `levels/03-rotorua.md` */
export const ROTORUA: Course = {
  name: 'Rotorua',
  length: 900,
  pit: -10,
  ground: [
    [[-30, 0], [195, 0], [235, 10], [241, 10], [285, 0], [292, 0]],
    flat(314, 336),
    flat(358, 392),
    flat(406, 418),
    [[438, 0], [455, 0], [500, 12], [506, 12], [545, 2], [591, 2]],
    flat(599, 631, 2),
    flat(639, 671, 2),
    flat(679, 711, 2),
    [[719, 2], [745, 2], [800, 17], [930, 17]]
  ],
  pools: [{ x: 392, w: 14, y: -0.1 }, { x: 418, w: 20, y: -0.1 }],
  boxes: [
    ...ends(840),
    fence(60, 0),
    ...slabs(13, [214, 236], [244, 268]),
    ...pads(0, 0.5, 4, 294, 301, 308, 338, 345, 352),
    ...pads(2, 0.5, 3, 593.5, 633.5, 673.5, 713.5),
    ...slabs(4.5, [290, 304], [312, 326], [334, 348]),
    ...slabs(9, [300, 318], [326, 342]),
    ...slabs(9.2, [583, 603], [623, 643], [663, 683], [703, 723])
  ],
  spikes: [...brambles(0, 372), ...brambles(2, 560)],
  vents: [
    geyser(150, 0, 9.7), geyser(166, 0, 10.77), geyser(182, 0, 11.83),
    bubble(299.5, 0), bubble(343.5, 1),
    geyser(450, 0, 1),
    ...[575, 615, 655, 695, 735].map((x, i) => geyser(x, 2, 2 + i * 1.82)),
    geyser(760, 5, 3)
  ],
  bouncers: [],
  movers: [],
  chase: {
    kind: 'hedgehog',
    speed: 12.4, lead: 120, leadFor: 25,
    den: 840,
    forks: [
      { from: 207, to: 268, ways: [0, 13] },
      { from: 290, to: 356, ways: [0, 4.5, 9] },
      { from: 580, to: 724, ways: [2, 9.2] }
    ]
  }
};

const buoys = (...at: number[]): [number, number][] => at.map((x) => [x, -0.8]);

/** Skipping pays most on the smooth water. `levels/04-taupo.md` */
export const TAUPO: Course = {
  name: 'Lake Taupō',
  length: 910,
  pit: -14,
  ground: [
    flat(-30, 70),
    [[110, 0], [122, 5], [128, 5], [140, 0]],
    flat(200, 220),
    flat(300, 324),
    flat(414, 456),
    [[606, 0], [626, 8], [632, 8], [652, 0]],
    flat(717, 737),
    flat(802, 818),
    flat(838, 940)
  ],
  pools: [
    { x: 70, w: 40, y: -0.1 },
    { x: 140, w: 60, y: -0.1, glass: true },
    { x: 220, w: 80, y: -0.1, glass: true },
    { x: 324, w: 90, y: -0.1 },
    { x: 456, w: 150, y: -0.1, glass: true },
    { x: 652, w: 35, y: -0.1 }, { x: 687, w: 30, y: -0.1, glass: true },
    { x: 737, w: 35, y: -0.1 }, { x: 772, w: 30, y: -0.1, glass: true },
    { x: 818, w: 20, y: -0.1, flow: 3 }
  ],
  boxes: [
    ...ends(848),
    { x: 54, y: 3.4, w: 24, h: 0.8 }, // the boatshed
    { x: 240, y: 3.4, w: 58, h: 0.6 }, // the jetty
    ...pads(0.3, 0.5, 5, 340, 352, 378, 396),
    ...slabs(4.5, [356, 368], [380, 394]),
    ...pads(0.3, 0.5, 4, 826)
  ],
  ducks: [duck(346, 2, 0), duck(372, 3, 0.4), duck(404, 2, 0.7), duck(668, 2.5, 0.2), duck(754, 2.5, 0.5)],
  bouncers: buoys(94, 166, 190, 246, 272, 292, 334, 362, 388, 408, 482, 508, 534, 560, 586, 678, 706, 763, 790),
  movers: [],
  chase: {
    kind: 'rat',
    speed: 11.2, lead: 120, leadFor: 25,
    den: 848,
    forks: [{ from: 238, to: 298, ways: [0, 4] }, { from: 352, to: 396, ways: [0, 4.5] }]
  }
};

const LAKE = -0.1;
const SPA = -6;
const GORGE = -30;
const DAM = -36;
const END = -42;
/** The river carries you, and a skip keeps the speed of the water it touched. `levels/05-waikato.md` */
export const WAIKATO: Course = {
  name: 'Waikato River',
  length: 905,
  pit: -60,
  ground: [
    flat(-30, 55),
    flat(125, 150, SPA),
    flat(158, 180, SPA),
    flat(235, 265, SPA),
    [[400, GORGE], [412, GORGE], [426, GORGE + 5], [432, GORGE + 5], [446, GORGE], [480, GORGE]],
    flat(590, 660, GORGE),
    flat(800, 935, END)
  ],
  pools: [
    { x: 55, w: 35, y: LAKE, flow: 2 },
    { x: 90, w: 35, y: SPA - 0.1, flow: 6 },
    { x: 150, w: 8, y: SPA - 0.1 },
    { x: 180, w: 22, y: SPA - 0.1, flow: 5 }, { x: 202, w: 7, y: SPA - 0.1, flow: -1 }, { x: 209, w: 26, y: SPA - 0.1, flow: 6 },
    { x: 265, w: 20, y: SPA - 0.1, flow: 8 }, { x: 285, w: 20, y: SPA - 0.1, flow: 12 }, { x: 305, w: 20, y: SPA - 0.1, flow: 16 },
    { x: 325, w: 30, y: GORGE - 0.1, flow: 10 }, { x: 355, w: 45, y: GORGE - 0.1, flow: 6 },
    { x: 480, w: 35, y: GORGE - 0.1, flow: 9 }, { x: 515, w: 7, y: GORGE - 0.1, flow: -1 }, { x: 522, w: 35, y: GORGE - 0.1, flow: 9 },
    { x: 557, w: 7, y: GORGE - 0.1, flow: -1 }, { x: 564, w: 26, y: GORGE - 0.1, flow: 9 },
    { x: 660, w: 20, y: GORGE - 0.1, flow: 9 },
    { x: 680, w: 32, y: DAM - 0.1, flow: 12 }, { x: 712, w: 8, y: DAM - 0.1, flow: -1 }, { x: 720, w: 32, y: DAM - 0.1, flow: 12 },
    { x: 752, w: 8, y: DAM - 0.1, flow: -1 }, { x: 760, w: 40, y: DAM - 0.1, flow: 12 }
  ],
  boxes: [
    ...ends(845),
    ...slabs(4.5, [80, 104]), // the gate bridge
    ...rocks(SPA, 3, 199),
    ...slabs(SPA + 3, [272, 288]), ...slabs(SPA + 5, [296, 322]), // a ledge, then the footbridge
    ...slabs(GORGE + 9, [436, 450], [458, 474]),
    ...pads(GORGE + 4, 0.22, 4.4, ...Array.from({ length: 16 }, (_, i) => 484 + i * 5)), // the wharf
    ...slabs(GORGE + 9, [496, 510], [522, 538], [548, 564]),
    { x: 612, y: GORGE + 3, w: 28, h: 0.8 }, // the roof of the hollow log
    ...rocks(DAM, 3, 709, 749),
    ...slabs(DAM + 5, [724, 738], [764, 778])
  ],
  spikes: [...brambles(SPA, 142), ...brambles(GORGE, 418, 600), ...brambles(END, 820)],
  lifts: [{ x: 337, y: GORGE, w: 14, h: 22, up: 16 }, { x: 452, y: GORGE, w: 12, h: 14, up: 14 }],
  covers: [{ x: 165, y: SPA, w: 15, h: 2.6, of: 'reeds' }, { x: 612, y: GORGE, w: 28, h: 3.8, of: 'log' }],
  ducks: [duck(190, SPA + 2, 0), duck(222, SPA + 3, 0.5)],
  bouncers: [[40, 0]],
  movers: [],
  chase: {
    kind: 'catfish',
    speed: 13.3, lead: 120, leadFor: 25,
    den: 845,
    forks: [
      { from: 78, to: 104, ways: [0, 4.5] },
      { from: 434, to: 474, ways: [GORGE, GORGE + 9] },
      { from: 484, to: 564, ways: [GORGE, GORGE + 4, GORGE + 9] },
      { from: 722, to: 778, ways: [DAM, DAM + 5] }
    ]
  }
};

const ferry = { speed: 2, until: 60 };
const sailing = { speed: 1.5, until: 40 };
/** Low enough to skip onto, with room to run under the sail */
const yacht = (x: number): Box[] => [
  { x, y: -1.6, w: 8, h: 1.9, hull: true, travels: sailing },
  { x: x + 2.5, y: 3.4, w: 4, h: 8, sail: true, travels: sailing }
];
/** Rain that sweeps back over the strait. Under it is safe, and in it you're blown back. */
const squalls = (...at: number[]): Lift[] => at.map((x) => ({ x, y: 5.5, w: 28, h: 80, up: 0, along: -16, travels: { speed: -3, until: 90 } }));
const gull = (x: number, y: number, phase: number): Mover => ({ x, y, w: 1.6, h: 0.9, dx: 2, dy: 1.6, period: 2.8, phase });
/** Out of Wellington, over a sea that moves, past boats and a shark. `levels/06-cook-strait.md` */
export const STRAIT: Course = {
  name: 'Cook Strait',
  length: 945,
  pit: -14,
  ground: [
    flat(-30, 44), // the wharves
    flat(52, 112),
    [[720, 0], [745, 5], [765, 5], [772, 2]],
    flat(812, 975)
  ],
  pools: [
    { x: 44, w: 8, y: -0.1 },
    { x: 112, w: 123, y: -0.1 }, // the harbor
    { x: 235, w: 165, y: -0.1, swell: { high: 1.2, long: 36, speed: 11 } },
    { x: 400, w: 190, y: -0.1, swell: { high: 0.7, long: 36, speed: 11 } },
    { x: 590, w: 130, y: -0.1, swell: { high: 1.8, long: 36, speed: 11 } },
    { x: 772, w: 40, y: -0.1 } // flat calm, in the Sounds
  ],
  boxes: [
    ...ends(830),
    { x: 24, y: 0, w: 2.5, h: 1.6 }, // crates
    { x: 34, y: 0, w: 2.5, h: 1.6 },
    { x: 66, y: 0, w: 14, h: 2.8 }, // shipping containers, in steps
    { x: 78, y: 2.8, w: 10, h: 2.8 },
    { x: 95, y: 3.4, w: 9, h: 2.8 }, // and one hanging from a crane, to go over or under
    ...yacht(132), ...yacht(158), ...yacht(188),
    { x: 322, y: -1.6, w: 26, h: 1.9, hull: true }, // a fishing boat
    { x: 340, y: 0.3, w: 5, h: 2.6 },
    { x: 410, y: -1.6, w: 62, h: 1.9, hull: true, travels: ferry }, // the ferry's car deck, low enough to skip onto
    { x: 430, y: 4.4, w: 36, h: 0.6, travels: ferry }, // its top deck
    { x: 420, y: 2.6, w: 4, h: 0.5, travels: ferry } // and the way up to it
  ],
  spikes: brambles(0, 820),
  lifts: squalls(420, 560, 700, 840),
  sharks: [[240, 320], [480, 720]],
  bouncers: [],
  movers: [gull(326, 2.6, 0), gull(333, 4.6, 0.4), gull(352, 2.8, 0.7)],
  chase: { kind: 'gull', speed: 9.8, lead: 100, den: 830, forks: [{ from: 430, to: 590, ways: [0, 5] }] }
};
