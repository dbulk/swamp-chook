import { ROTORUA, STRAIT, TAUPO, WAIKATO, WAITOMO } from './north.ts';
import { NORTHLAND } from './northland.ts';
import { AORAKI, FRANZ, MILFORD, PUNAKAIKI } from './south.ts';
import type { Box, Course, Mover, Point } from './world.ts';

const slabs = (y: number, ...spans: [from: number, to: number][]): Box[] => spans.map(([from, to]) => ({ x: from, y: y - 0.6, w: to - from, h: 0.6 }));
const brambles = (y: number, ...at: number[]): Box[] => at.map((x) => ({ x, y, w: 2, h: 1 }));
const logs = (...at: number[]): Box[] => at.map((x) => ({ x, y: -0.6, w: 3, h: 1.1 }));
const flat = (from: number, to: number, y = 0): Point[] => [[from, y], [to, y]];
/** Walls at both ends, so there's no way back and nowhere past the den */
const ends = (den: number): Box[] => [{ x: -1, y: 0, w: 2, h: 80 }, { x: den + 30, y: 0, w: 3, h: 80 }];

/** Mostly land: hills, hedges and a sunken lane, with ways up to the treetops */
export const STOAT: Course = {
  name: 'Stoat',
  length: 880,
  pit: -14,
  ground: [
    [[-30, 0], [80, 0], [105, 7], [115, 7], [130, 0], [245, 0]],
    [[257, 0], [285, 0], [305, 8], [312, 8], [330, 0]],
    [[338, 0], [400, 0], [412, -4], [475, -4], [495, 0], [660, 0]],
    [[670, 0], [700, 10], [706, 10], [730, 0], [760, 0]],
    [[785, 0], [910, 0]]
  ],
  pools: [{ x: 245, w: 12, y: -0.1 }],
  boxes: [
    ...ends(840),
    { x: 58, y: 0, w: 2, h: 1.8 },
    ...slabs(4.5, [168, 180], [188, 200], [208, 222], [230, 240]),
    ...slabs(9, [176, 190], [198, 212], [220, 234]),
    ...slabs(13.5, [186, 202], [210, 226]),
    { x: 270, y: 0, w: 2, h: 2.6 },
    ...slabs(1, [410, 424], [432, 446], [454, 470]),
    ...slabs(5.5, [418, 434], [442, 460]),
    ...slabs(10, [428, 444], [452, 468]),
    { x: 545, y: 0, w: 2, h: 2.4 },
    { x: 582, y: 0, w: 2, h: 3 }, { x: 606, y: 0, w: 2, h: 3 }, { x: 630, y: 0, w: 2, h: 3 },
    ...slabs(4.5, [566, 580], [588, 604], [612, 628], [636, 648]),
    ...slabs(9, [576, 592], [600, 618], [626, 642]),
    ...slabs(-1, [767, 772], [777, 781]),
    ...slabs(4.5, [762, 771], [776, 786]),
    ...slabs(9, [768, 780])
  ],
  spikes: [...brambles(0, 150, 192, 226, 362, 512, 594, 618, 745, 805), ...brambles(-4, 430, 456)],
  bouncers: [[35, 0], [162, 0], [352, 0], [388, 0], [530, 0], [560, 0], [665, -2], [752, 0]],
  movers: [],
  chase: {
    kind: 'stoat',
    speed: 14.4,
    den: 840,
    forks: [
      { from: 165, to: 240, ways: [0, 4.5, 9, 13.5] },
      { from: 404, to: 472, ways: [-4, 1, 5.5, 10] },
      { from: 562, to: 648, ways: [0, 4.5, 9] },
      { from: 760, to: 786, ways: [-1, 4.5, 9] }
    ]
  }
};

const pads = (y: number, seconds: number, wide: number, ...at: number[]): Box[] => at.map((x) => ({ x, y: y - 0.8, w: wide, h: 0.8, sinks: seconds }));
const duck = (x: number, y: number, phase: number): Mover => ({ x, y, w: 1.8, h: 1.1, dx: 4, dy: 0.6, period: 3.4, phase });
const TOP = -6; // the river after its first fall
const LOW = -30; // and after the great one

/**
 * A river, from a brook in a meadow to a flood. It always runs downhill, and quicker as it goes.
 * Brook, rapids, a small fall, a hollow log and reeds, a lake of ducks, the great fall, the gorge, hot mud, the flood.
 */
export const RIVER: Course = {
  name: 'River',
  length: 920,
  pit: -48,
  ground: [
    flat(-30, 58),
    [[72, 0], [84, 0], [92, 3], [97, 3], [104, 0]],
    flat(230, 330, TOP),
    [[500, LOW], [524, LOW], [538, LOW + 5], [546, LOW + 5], [560, LOW], [600, LOW]],
    flat(690, 720, LOW),
    flat(760, 776, LOW),
    flat(850, 950, LOW)
  ],
  pools: [
    { x: 58, w: 14, y: -0.1, flow: 3 },
    { x: 104, w: 66, y: -0.1, flow: 5 },
    { x: 170, w: 60, y: TOP - 0.1, flow: 6 },
    { x: 330, w: 90, y: TOP - 0.1, flow: 4 },
    { x: 420, w: 80, y: LOW - 0.1, flow: 8 },
    { x: 600, w: 90, y: LOW - 0.1, flow: 10 },
    { x: 776, w: 74, y: LOW - 0.1, flow: 12 }
  ],
  boxes: [
    { x: -1, y: -60, w: 2, h: 160 },
    { x: 890, y: -60, w: 3, h: 160 },
    ...logs(124),
    ...pads(0.4, 0.5, 4, 136, 144, 152, 160),
    ...slabs(4.5, [112, 124], [132, 146]),
    ...slabs(TOP + 4.5, [178, 192], [200, 214]),
    ...slabs(TOP + 9, [186, 206], [216, 228]),
    { x: 270, y: TOP + 3, w: 32, h: 0.8 }, // the roof of the hollow log
    { x: 364, y: TOP - 0.6, w: 3, h: 1.1 },
    { x: 398, y: TOP - 0.6, w: 3, h: 1.1 },
    ...slabs(LOW + 8, [442, 456], [464, 478]),
    ...slabs(LOW + 16, [450, 468], [476, 490]),
    ...[622, 650, 672].map((x) => ({ x, y: LOW - 0.6, w: 3, h: 1.1 })),
    ...pads(LOW + 4, 0.22, 4.4, ...Array.from({ length: 16 }, (_, i) => 604 + i * 5)), // the jetty
    ...slabs(LOW + 9, [618, 632], [642, 656], [664, 680]),
    ...pads(LOW + 0.4, 0.4, 4, 788, 798, 808, 820, 832),
    ...slabs(LOW + 5, [792, 804], [814, 826], [834, 846])
  ],
  spikes: [...brambles(TOP, 242, 318), ...brambles(LOW, 512, 574, 704, 858)],
  lifts: [
    { x: 422, y: LOW, w: 14, h: 22, up: 16 }, // spray from the great fall
    { x: 722, y: -48, w: 36, h: 36, up: 14 } // over hot mud
  ],
  covers: [
    { x: 270, y: TOP, w: 32, h: 3.8, of: 'log' },
    { x: 304, y: TOP, w: 13, h: 2.6, of: 'reeds' },
    { x: 584, y: LOW, w: 16, h: 2.6, of: 'reeds' }
  ],
  ducks: [duck(346, TOP + 1.5, 0), duck(358, TOP + 3, 0.3), duck(374, TOP + 2, 0.6), duck(388, TOP + 4, 0.15), duck(406, TOP + 2.5, 0.8),
    duck(782, LOW + 2, 0.2), duck(812, LOW + 7, 0.5), duck(838, LOW + 2.5, 0.7)],
  bouncers: [[40, 0], [256, TOP], [552, LOW + 2], [696, LOW], [768, LOW]],
  movers: [],
  chase: {
    kind: 'eel',
    den: 862,
    speed: 14.6,
    forks: [
      { from: 110, to: 166, ways: [0, 4.5] },
      { from: 174, to: 228, ways: [TOP, TOP + 4.5, TOP + 9] },
      { from: 262, to: 304, ways: [TOP, TOP + 3.8] },
      { from: 436, to: 490, ways: [LOW, LOW + 8, LOW + 16] },
      { from: 602, to: 684, ways: [LOW, LOW + 4, LOW + 9] },
      { from: 786, to: 846, ways: [LOW, LOW + 5] }
    ]
  }
};

/** Big gaps and tall trees. It comes down low now and then, but the way to it is up. */
export const MAGPIE: Course = {
  name: 'Magpie',
  length: 880,
  pit: -14,
  ground: [
    flat(-30, 95),
    [[105, 0], [140, 0], [165, 9], [172, 9]],
    [[186, 3], [235, 3]],
    flat(256, 310),
    flat(322, 360),
    [[379, 0], [420, 0], [450, 12], [458, 12]],
    flat(476, 520),
    flat(540, 590),
    [[602, 0], [640, 0], [662, 8], [670, 8]],
    flat(690, 730),
    flat(751, 910)
  ],
  boxes: [
    ...ends(840),
    { x: 60, y: 0, w: 2, h: 2 },
    ...slabs(7.5, [192, 204], [212, 226]),
    ...slabs(12, [200, 214], [222, 240]),
    ...slabs(16.5, [210, 230]),
    ...slabs(2, [241, 247], [251, 257]),
    ...slabs(4.5, [330, 342], [350, 364]),
    ...slabs(9, [338, 354], [362, 376]),
    ...slabs(13.5, [348, 366]),
    ...slabs(0, [364, 370], [374, 380]),
    ...slabs(4.5, [482, 494], [502, 516], [524, 532]),
    ...slabs(9, [490, 506], [514, 530]),
    ...slabs(13.5, [500, 520]),
    ...slabs(0, [525, 531], [535, 541]),
    ...slabs(4.5, [698, 710], [718, 732], [740, 750]),
    ...slabs(0, [735, 741], [746, 753]),
    ...slabs(9, [706, 722], [730, 746]),
    ...slabs(13.5, [716, 736])
  ],
  spikes: [...brambles(0, 122, 290, 402, 568, 624, 780, 808), ...brambles(3, 208)],
  bouncers: [[80, 0], [130, 0], [190, 3], [275, 0], [328, 0], [412, 0], [480, 0], [555, 0], [580, 0], [632, 0], [694, 0], [770, 0]],
  movers: [],
  chase: {
    kind: 'magpie',
    speed: 13.8,
    den: 840,
    forks: [
      { from: 186, to: 240, ways: [3, 7.5, 12, 16.5] },
      { from: 326, to: 376, ways: [0, 4.5, 9, 13.5] },
      { from: 478, to: 530, ways: [0, 4.5, 9, 13.5] },
      { from: 692, to: 748, ways: [0, 4.5, 9, 13.5] }
    ]
  }
};

/** The ten levels, in order, then the first tries at a chase */
export const CHASES: readonly Course[] = [NORTHLAND, WAITOMO, ROTORUA, TAUPO, WAIKATO, STRAIT, PUNAKAIKI, FRANZ, AORAKI, MILFORD, STOAT, RIVER, MAGPIE];
