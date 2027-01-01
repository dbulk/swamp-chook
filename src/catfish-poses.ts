import { CATFISH } from './catfish.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(CATFISH, {
  head: 'spine', jaw: 'head', dorsal: 'spine', tail1: 'spine', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3', egg: 'head', arm: 'spine', fore: 'arm', thigh: 'tail1', shin: 'thigh',
  eye: 'head', lid: 'head', brow: 'head', lip: 'head', moA: 'head', moB: 'moA', feel: 'head'
});
const BOLD: Record<string, number> = { eye: 1.2, lid: 1.2, moB: 1.15, feel: 1.1, tail4: 1.1 };

// Quite sure that you're admiring him
const VAIN: Turns = { lid: [-10, 38, 0], brow: [0, 0, 10] };
const SHOCKED: Turns = { lid: [0, 0, 0], brow: [0, 0, 22], feel: [-20, 0, 0], moA: [0, 0, 24], jaw: [-16, 0, 0] };

/** Flat on his belly, and then bent like a banana, with his face held as level and as smooth as he can manage */
const FLOP: readonly Pose[] = ([
  { ...VAIN, spine: [6, 0, 0], head: [6, 0, 0], tail1: [-24, 0, 0], tail2: [-30, 0, 0], tail3: [-20, 0, 0], tail4: [-22, 0, 0], armR: [34, 0, 0], armL: [20, 0, 0], moB: [22, 0, 0], feel: [14, 0, 0] },
  { ...VAIN, spine: [4, 0, 0], head: [0, 0, 0], tail1: [-4, 0, 0], tail2: [-2, 0, 0], tail3: [6, 0, 0], tail4: [16, 0, 0], armR: [4, 0, 0], armL: [10, 0, 0], moB: [4, 0, 0] },
  { ...VAIN, spine: [-10, 0, 0], head: [6, 0, 0], tail1: [30, 0, 0], tail2: [24, 0, 0], tail3: [6, 0, 0], tail4: [-14, 0, 0], armR: [-34, 0, 0], armL: [-22, 0, 0], moB: [-22, 0, 0], feel: [-14, 0, 0] },
  { ...VAIN, spine: [10, 0, 0], head: [-2, 0, 0], tail1: [8, 0, 0], tail2: [-10, 0, 0], tail3: [-16, 0, 0], tail4: [-26, 0, 0], armR: [6, 0, 0], armL: [-4, 0, 0], moB: [-4, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

/** Smooth, from side to side, with his barbels streaming */
const SWIM: readonly Pose[] = [0, 1, 2, 3].map(i => {
  const wave = (lag: number, far: number): number => far * Math.cos((i - lag) * Math.PI / 2);
  return BODY.pose({ ...VAIN, spine: [5, 0, wave(0, 5)], head: [3, 0, wave(0, -7)], tail1: [0, 0, wave(0.6, 14)], tail2: [0, 0, wave(1.1, 20)], tail3: [0, 0, wave(1.6, 22)], tail4: [0, 0, wave(2, 24)], arm: [-24 + wave(1, 8), 0, 0], fore: [-10, 0, 0], thigh: [-20, 0, 0], moB: [wave(1, 9), 0, 0], feel: [-26 + wave(2, 6), 0, 0] });
});

export const THE_CATFISH: Cast = {
  skeleton: BODY,
  long: 0.5,
  stride: 3,
  cycle: FLOP,
  swim: { cycle: SWIM, low: 0.05 },
  sizes: (bold, { egg, mouth }) => {
    const sizes = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
    return { ...sizes, egg: egg ? 1 : 0, lip: mouth ? 1 : 1.1 };
  },
  moves: {
    stand: BODY.pose({ ...VAIN, spine: [4, 0, 0], tail3: [-8, 0, 0], tail4: [-16, 0, 0] }),
    glance: BODY.pose({ ...VAIN, brow: [0, 0, 20], head: [6, 0, -58] }),
    crouch: BODY.pose({ ...SHOCKED, jaw: [0, 0, 0], spine: [-6, 0, 0], head: [-4, 0, 0], tail1: [-16, 0, 0], tail2: [-30, 0, 0], tail3: [-30, 0, 0], tail4: [-30, 0, 0], arm: [20, 0, 0] }),
    leap: BODY.pose({ ...VAIN, spine: [26, 0, 0], head: [6, 0, 0], tail1: [14, 0, 0], tail2: [18, 0, 0], tail3: [-20, 0, 0], tail4: [-30, 0, 0], arm: [-40, 0, 0], moB: [-20, 0, 0] }),
    skid: BODY.pose({ ...SHOCKED, jaw: [0, 0, 0], spine: [16, 0, 0], head: [8, 0, 0], tail1: [6, 0, 0], tail2: [-10, 0, 0], tail4: [20, 0, 0], arm: [44, 0, 0], moB: [30, 0, 0] }),
    dive: BODY.pose({ ...VAIN, spine: [-22, 0, 0], head: [-4, 0, 0], tail1: [6, 0, 0], tail2: [10, 0, 0], tail3: [0, 0, 14], tail4: [0, 0, 20], arm: [-40, 0, 0], moB: [14, 0, 0], feel: [-30, 0, 0] }),
    caught: BODY.pose({ ...SHOCKED, spine: [14, 0, 0], head: [16, 0, -20], jaw: [-26, 0, 0], tail1: [-20, 0, 0], tail2: [-30, 0, 0], tail3: [-20, 0, 0], tail4: [40, 0, 0], arm: [50, 0, 0], moB: [-40, 0, 0], feel: [30, 0, 0] })
  }
};
