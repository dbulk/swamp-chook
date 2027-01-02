import { brambles, ends, fence, flat, pads, rocks, slabs } from './pieces.ts';
import type { Box, Course, Lift, Point, Vent } from './world.ts';

/** The swell comes up the coast at running speed, and sets off each one as it passes */
const hole = (x: number, y: number, h: number, reach: number, w = 4): Vent => ({ x, y, w, h, reach, beat: { period: 2.4, on: 1, phase: x / 15 - 0.35 } });
const shelf = (from: number, to: number): Box => ({ x: from, y: -12, w: to - from, h: 4 });

/** Blowholes throw you from stack to stack. `levels/07-punakaiki.md` */
export const PUNAKAIKI: Course = {
  name: 'Punakaiki',
  length: 910,
  pit: -14,
  ground: [
    flat(-30, 110), flat(120, 150), flat(161, 205), flat(229, 262),
    flat(274, 286), flat(298, 310),
    [[320, 0], [342, 5], [350, 5]],
    flat(376, 470), flat(494, 510), flat(534, 550), flat(570, 586),
    flat(612, 660), flat(720, 760), flat(800, 940)
  ],
  boxes: [
    ...ends(850),
    shelf(110, 120), shelf(150, 161), shelf(211, 229), shelf(262, 274), shelf(286, 298), shelf(310, 320), shelf(356, 376),
    shelf(474, 494), shelf(514, 534), shelf(702, 720),
    ...slabs(6, [264, 276], [284, 296]), ...slabs(11, [272, 288], [298, 312]),
    ...slabs(5, [410, 424], [432, 446])
  ],
  spikes: brambles(0, 395, 640, 822),
  vents: [
    hole(62, 0, 11, 4), hole(200, 0, 11, 4), hole(345, 5, 11, 4), hole(465, 0, 11, 4),
    hole(505, 0, 11, 4), hole(545, 0, 11, 4), hole(581, 0, 11, 4), hole(655, 0, 11, 4),
    ...[116, 157, 225, 270, 294, 316, 372, 490, 530, 716].map((x) => hole(x, -8, 12, 9)),
    hole(677, -14, 26, 18, 5), hole(776, -14, 26, 18, 5)
  ],
  bouncers: [],
  movers: [],
  chase: {
    kind: 'kahu',
    speed: 15.6, lead: 60, leadFor: 12,
    den: 850,
    forks: [
      { from: 205, to: 229, ways: [0, 8] },
      { from: 262, to: 318, ways: [0, 6, 11] },
      { from: 350, to: 376, ways: [2, 11] },
      { from: 470, to: 612, ways: [1, 7, 13] },
      { from: 660, to: 720, ways: [2, 10] },
      { from: 760, to: 800, ways: [1, 9] }
    ]
  }
};

const ledges = (y: number, seconds: number, wide: number, ...at: number[]): Box[] => pads(y, seconds, wide, ...at).map((box) => ({ ...box, brittle: true }));

/** Ice keeps whatever speed you bring to it. `levels/08-franz-josef.md` */
export const FRANZ: Course = {
  name: 'Franz Josef',
  title: 'Franz Josef Glacier\nKā Roimata o Hine Hukatere',
  length: 905,
  pit: [[0, -15], [100, -22], [170, -33], [270, -34], [340, -48], [420, -60], [520, -66], [612, -70], [640, -84], [940, -84]],
  ground: [
    [[-30, 0], [40, 0], [60, -8], [100, -8]],
    [[110, -8], [118, -8], [140, -19], [152, -19]],
    flat(164, 230, -19),
    [[254, -19], [274, -19], [300, -34], [308, -34]],
    flat(318, 352, -34),
    flat(360, 376, -38),
    flat(384, 400, -42),
    flat(408, 455, -46),
    [[465, -46], [500, -46], [516, -53], [590, -53], [600, -51], [612, -51]],
    flat(636, 720, -70),
    flat(730, 770, -70),
    flat(780, 940, -70)
  ],
  pools: [{ x: 720, w: 10, y: -70.1, flow: 2 }, { x: 770, w: 10, y: -70.1, flow: 2 }],
  ice: [[40, 100], [116, 152], [180, 230], [274, 308], [318, 455], [465, 612]],
  roofs: [[[520, -46], [580, -46]]],
  boxes: [
    ...ends(845),
    { x: 518, y: -46, w: 2, h: 60 }, // the ice over the way into the tunnel
    ...ledges(-20, 0.4, 6, 155),
    ...ledges(-19, 0.9, 24, 230), // the long bridge
    ...slabs(-13, [284, 294], [302, 312], [320, 330]),
    ...ledges(-35, 0.4, 4, 311),
    ...ledges(-37, 0.4, 3, 354.5), ...ledges(-41, 0.4, 3, 378.5), ...ledges(-45, 0.4, 3, 402.5),
    ...slabs(-41.5, [428, 442], [468, 480]), ...slabs(-37, [436, 452], [460, 476]),
    { x: 618, y: -66, w: 14, h: 4 },
    ...slabs(-65, [706, 720], [728, 742])
  ],
  spikes: brambles(-70, 690, 805),
  bouncers: [],
  movers: [],
  chase: {
    kind: 'kea',
    speed: 16, lead: 120, leadFor: 25,
    den: 845,
    plays: [80, 196, 412, 590, 744],
    forks: [
      { from: 276, to: 330, ways: [-19, -13] },
      { from: 424, to: 480, ways: [-46, -41.5, -37] },
      { from: 702, to: 742, ways: [-70, -65] }
    ]
  }
};

const air = (x: number, y: number, w: number, h: number, up = 21): Lift => ({ x, y, w, h, up });
const slide = (x: number, y: number, phase: number): Lift => ({ x, y, w: 10, h: 26, up: -14, beat: { period: 5, on: 1.5, phase } });
const CLIMB: Point[] = [[-30, 0], [70, 2], [112, 2], [205, 38], [290, 38], [318, 50], [516, 80], [600, 106], [640, 106], [668, 130], [690, 130], [718, 156], [745, 170], [775, 162], [790, 162], [806, 172], [940, 172]];

/** Always up, and rising air is the cheapest way. It's the range opposite, and never goes near the summit. `levels/09-aoraki.md` */
export const AORAKI: Course = {
  name: 'Aoraki',
  length: 910,
  pit: CLIMB.map(([x, y]) => [x, y - 26]),
  ground: [
    [[-30, 0], [12, 0], [66, 2]],
    [[76, 2], [112, 2], [139, 14], [145, 14], [172, 26], [178, 26], [205, 38], [226, 38]],
    flat(238, 252, 38),
    flat(266, 290, 38),
    [[318, 50], [340, 50], [360, 58], [372, 54], [395, 64], [405, 62]],
    [[425, 66], [450, 72], [465, 68], [495, 80], [516, 80]],
    [[536, 86], [560, 94]],
    [[580, 98], [600, 106], [640, 106]],
    flat(668, 690, 130),
    [[718, 156], [745, 170], [775, 162], [790, 162]],
    flat(806, 940, 172)
  ],
  pools: [{ x: 226, w: 12, y: 37.9 }, { x: 252, w: 14, y: 37.9 }],
  boxes: [
    ...ends(850),
    ...slabs(42.5, [222, 236], [246, 260], [270, 284]), ...slabs(47, [230, 248], [258, 274]),
    ...slabs(62.5, [344, 356]), ...slabs(70, [366, 380]), ...slabs(78, [440, 454], [462, 476])
  ],
  spikes: [...brambles(14, 141), ...brambles(26, 174), ...brambles(106, 618), ...brambles(130, 678)],
  lifts: [
    air(290, 22, 28, 42), air(405, 46, 20, 32),
    slide(516, 70, 0), air(526, 62, 10, 38), slide(560, 84, 2.5), air(570, 74, 10, 40),
    air(640, 84, 28, 58, 24), air(690, 108, 28, 60, 24), air(790, 140, 16, 42)
  ],
  bouncers: [[330, 50], [610, 106]],
  movers: [],
  chase: {
    kind: 'falcon',
    speed: 16,
    den: 850,
    line: CLIMB,
    forks: [{ from: 222, to: 284, ways: [38, 42.5, 47] }]
  }
};

const FIORD = -14;
/** Turned upwards by each gust, all on one clock */
const fall = (x: number, w: number, h: number, up: number): Lift => ({ x, y: FIORD, w, h, up, rest: -10, beat: { period: 6, on: 3, phase: 0 } });
const shelfAt = (from: number, to: number, y: number, under = -7): Box => ({ x: from, y: under, w: to - from, h: y - under });
/** The same falls up in the gorges, where a lull only slows you down */
const spout = (x: number, y: number, w: number, h: number, up = 22): Lift => ({ ...fall(x, w, h, up), y, rest: -2 });
const gust = (x: number, y: number, w: number, h: number, up: number, along: number): Lift => ({ x, y, w, h, up, along, beat: { period: 6, on: 3, phase: 0 } });

/** Shelves in the cliffs and the fiord below, joined by waterfalls that the wind turns upwards, and then up the side of Mitre Peak by the same wind. `levels/10-milford-sound.md` */
export const MILFORD: Course = {
  name: 'Milford Sound',
  title: 'Milford Sound\nPiopiotahi',
  length: 1750,
  pit: [[0, -40], [812, -40], [918, -20], [1000, 0], [1110, 10], [1235, 30], [1330, 45], [1450, 65], [1600, 80], [1780, 85]],
  ground: [
    flat(-30, 50),
    [[760, FIORD], [815, FIORD], [872, 8], [896, 8]], // the shore, and up into the bush
    [[908, 4], [922, 14], [946, 14], [985, 36], [1010, 36]],
    flat(1050, 1076, 36), // past the hanging lake
    [[1096, 30], [1112, 40], [1175, 44], [1212, 64], [1235, 64]], // the cleft behind the cliff
    [[1235, 56], [1280, 60], [1300, 74], [1332, 74]], // under the slide
    [[1343, 75], [1370, 84]],
    [[1381, 85], [1412, 96]],
    [[1424, 97], [1452, 108], [1474, 103], [1500, 115], [1520, 110], [1546, 122], [1560, 122]], // the ridge
    [[1560, 108], [1572, 108], [1600, 122], [1780, 122]] // a notch in it, and the shoulder
  ],
  pools: [
    { x: 50, w: 710, y: FIORD - 0.1 },
    { x: 896, w: 12, y: 3.9 }, { x: 1010, w: 40, y: 35.9 }, { x: 1076, w: 20, y: 29.9 }
  ],
  boxes: [
    ...ends(1690),
    fence(35, 0),
    ...rocks(FIORD, 8, 84, 110, 136, 164, 250, 278, 306, 334, 372, 396, 450, 476, 520, 546, 572, 640, 666, 694, 730),
    { x: 65, y: -9, w: 85, h: 70 }, // the overhang
    shelfAt(232, 320, 16), // the cliff top, over the biggest fall
    ...slabs(-6, [366, 378], [384, 398]),
    ...Array.from({ length: 16 }, (_, i): Box => ({ x: 424 + i * 5, y: -i * 0.4 - 1, w: 5, h: 1, sinks: 0.45 })), // the forest slide
    shelfAt(624, 712, 0), // the hanging valley
    ...slabs(13, [874, 886]), ...slabs(20, [930, 944]), ...slabs(25, [948, 962]), // trunks, one above the other
    ...rocks(35.9, 8, 1026),
    shelfAt(1116, 1190, 66, 52), // the cliff top, over the cleft
    ...Array.from({ length: 9 }, (_, i): Box => ({ x: 1235 + i * 5, y: 63.4 + i * 0.8, w: 5, h: 1, sinks: 0.45 })) // more forest, going the other way
  ],
  spikes: [...brambles(16, 280), ...brambles(0, 666), ...brambles(FIORD, 800), ...brambles(8, 884), ...brambles(66, 1160), ...brambles(74, 1318), ...brambles(122, 1636)],
  lifts: [
    fall(200, 32, 36, 28), fall(345, 20, 32, 20), fall(400, 24, 32, 20), fall(600, 24, 18, 20),
    spout(896, 4, 12, 26), spout(1076, 30, 20, 48, 28), spout(1332, 54, 11, 38), spout(1370, 64, 11, 40), spout(1412, 75, 12, 42),
    gust(1452, 104, 94, 40, 12, 5), gust(1560, 108, 30, 30, 22, 0)
  ],
  bouncers: [],
  movers: [],
  chase: {
    kind: 'old stoat',
    speed: 13.1,
    lead: 45,
    den: 1690,
    forks: [
      { from: 200, to: 320, ways: [FIORD, 16] },
      { from: 364, to: 500, ways: [FIORD, -4] },
      { from: 600, to: 712, ways: [FIORD, 0] },
      { from: 1080, to: 1190, ways: [40, 66] },
      { from: 1232, to: 1282, ways: [56, 68] }
    ]
  }
};
