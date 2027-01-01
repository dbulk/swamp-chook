import { brambles, ends, fence, sheep, slabs } from './pieces.ts';
import type { Course } from './world.ts';

const LOW = -11; // the valley and the bush
const BEACH = -17;

/**
 * The first level. A kūmara patch, a stopbank, a woolshed roof into a long hill, kauri bush and dunes to the sea.
 * The steep slopes are all 32 degrees, which makes a clean landing out of any dive. `levels/01-northland.md` says why.
 */
export const NORTHLAND: Course = {
  name: 'Northland',
  length: 900,
  pit: -28,
  ground: [
    [
      [-30, 0], [30, 0], [49, 5], [53, 5], [77, 0], [106, 0], // the stopbank
      [134, 8], [140, 8], [143, 7.1], [172, LOW], // the woolshed
      [196, LOW], [217, -5], [221, -5], [224, -5.9], [232, LOW],
      [268, LOW], [289, -5], [293, -5], [296, -5.9], [304, LOW], [430, LOW]
    ],
    [
      [439, LOW], [560, LOW],
      [588, -4], [591, -4], [594, -4.9], [604, LOW], [608, LOW], // the dunes
      [638, -3.5], [641, -3.5], [644, -4.4], [654.5, LOW], [660, LOW],
      [691, -3], [694, -3], [697, -3.9], [718, BEACH], [930, BEACH]
    ]
  ],
  boxes: [
    ...ends(840),
    fence(92, 0), fence(184, LOW), fence(250, LOW),
    ...slabs(LOW + 4.5, [346, 360], [368, 382], [390, 404], [412, 427]),
    ...slabs(LOW + 9, [354, 372], [380, 398], [406, 424]),
    ...slabs(LOW + 13.5, [364, 384], [394, 416]),
    ...slabs(LOW + 4.5, [446, 460], [468, 482], [490, 504]),
    ...slabs(LOW + 9, [454, 472], [480, 498]),
    ...slabs(LOW + 13.5, [462, 490])
  ],
  spikes: [...brambles(LOW, 376, 402, 464, 486), ...brambles(BEACH, 776)],
  ducks: [sheep(100, 0, 0), sheep(190, LOW, 0.3), sheep(242, LOW, 0.6), sheep(260, LOW, 0.1), sheep(522, LOW, 0), sheep(540, LOW, 0.5)],
  bouncers: [],
  movers: [],
  chase: {
    kind: 'stoat',
    speed: 11.5, lead: 140, leadFor: 25,
    den: 840,
    forks: [
      { from: 342, to: 428, ways: [LOW, LOW + 4.5, LOW + 9, LOW + 13.5] },
      { from: 443, to: 504, ways: [LOW, LOW + 4.5, LOW + 9, LOW + 13.5] }
    ]
  }
};
