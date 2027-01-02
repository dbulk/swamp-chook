import { KAHU } from './kahu.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(KAHU, {
  neck: 'spine', head: 'neck', jaw: 'head', tail: 'spine', arm: 'spine', fore: 'arm', hand: 'fore', thigh: 'spine', shin: 'thigh', foot: 'shin', egg: 'thighR', eye: 'head', lid: 'head', brow: 'head'
});
const BOLD: Record<string, number> = { head: 1.3, eye: 1.25, lid: 1.25, brow: 1.05, foot: 1.15 };

// It has all day, and she's beneath its notice
const COLD: Turns = { lid: [-14, 34, 0], brow: [0, 0, -8] };
const STERN: Turns = { lid: [-14, 48, 0], brow: [0, 0, -16] };
const ASTONISHED: Turns = { lid: [0, -20, 0], brow: [-24, 0, 6], jaw: [-16, 0, 0] };
const LEVEL: Turns = { spine: [2, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0], tail: [-2, 0, 0], thigh: [-6, 0, 0] };

/** A glide with its wings in a shallow V, rocking from side to side, and one slow beat to keep it up */
const GLIDE: readonly Pose[] = ([
  { ...COLD, ...LEVEL, spine: [2, 7, 0], arm: [0, -22, 4], fore: [0, 2, 0], hand: [0, -4, 0] },
  { ...COLD, ...LEVEL, spine: [4, 2, 0], arm: [0, -38, 4], fore: [0, 8, 0], hand: [0, 12, -6] },
  { ...COLD, ...LEVEL, spine: [4, -7, 0], arm: [4, 16, 2], fore: [0, 2, 0], hand: [0, -10, 0] },
  { ...COLD, ...LEVEL, spine: [2, -2, 0], arm: [0, -16, 2], fore: [0, 4, 4], hand: [0, 2, -8] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_KAHU: Cast = {
  skeleton: BODY,
  long: 0.5,
  stride: 11,
  cycle: GLIDE,
  sizes: (bold, { egg }) => ({ ...Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold])), egg: egg ? 1 : 0 }),
  moves: {
    stand: BODY.pose({ ...COLD, ...LEVEL, spine: [16, 0, 0], head: [-16, 0, 0], arm: [0, -34, 0], hand: [0, 8, -6] }),
    glance: BODY.pose({ ...STERN, neck: [4, 0, -30], head: [-2, 0, -58] }), // one look, to see if she's still there
    crouch: BODY.pose({ ...STERN, spine: [-8, 0, 0], neck: [-8, 0, 0], head: [6, 0, 0], arm: [0, -58, -10], fore: [0, 16, 0], hand: [0, 20, -18], thigh: [14, 0, 0] }),
    leap: BODY.pose({ ...STERN, spine: [36, 0, 0], neck: [-10, 0, 0], head: [-22, 0, 0], tail: [-16, 0, 0], arm: [10, -24, 8], fore: [0, 2, 4], hand: [0, -8, 2], thigh: [-20, 0, 0] }),
    skid: BODY.pose({ ...STERN, spine: [46, 0, 0], neck: [-16, 0, 0], head: [-28, 0, 0], tail: [-36, 0, 0], arm: [24, -32, 20], hand: [0, -8, 6], thigh: [26, 0, 0] }), // flares its tail to stop in the air
    dive: BODY.pose({ ...STERN, spine: [-32, 0, 0], neck: [-4, 0, 0], head: [18, 0, 0], arm: [0, -20, -26], fore: [0, 10, 30], hand: [0, 8, -62], thigh: [-24, 0, 0] }),
    caught: BODY.pose({ ...ASTONISHED, spine: [26, 0, 0], neck: [10, 0, -6], head: [-18, 0, -12], tail: [-26, 0, 0], armR: [10, -54, 6], armL: [0, -18, 20], foreR: [0, 20, 0], hand: [0, 16, -18], thigh: [26, 0, 0], shin: [-20, 0, 0], foot: [-30, 0, 0] })
  }
};
