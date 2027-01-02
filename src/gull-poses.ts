import { GULL } from './gull.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(GULL, {
  neck: 'spine', head: 'neck', jaw: 'head', tail: 'spine', arm: 'spine', fore: 'arm', hand: 'fore', thigh: 'spine', shin: 'thigh', foot: 'shin', egg: 'thighR', eye: 'head', lid: 'head', brow: 'head'
});
const BOLD: Record<string, number> = { head: 1.34, eye: 1.3, lid: 1.3, brow: 1.15, foot: 1.05 };

// Nobody asked him, and here he is anyway
const COCKY: Turns = { lid: [-14, 46, 0], brow: [0, 0, 8] };
const JEERING: Turns = { lid: [-14, 62, 0], brow: [0, 0, -14], jaw: [-34, 0, 0] };
const SPEECHLESS: Turns = { lid: [0, -20, 0], brow: [-26, 0, -6] };
const STREAMLINED: Turns = { spine: [4, 0, 0], neck: [-6, 0, 0], head: [2, 0, 0], tail: [-4, 0, 0] };

/** A deep, easy beat, and he never stops talking */
const FLAP: readonly Pose[] = ([
  { ...COCKY, ...STREAMLINED, arm: [0, -52, 4], fore: [0, 10, 0], hand: [0, 14, -8], jaw: [-4, 0, 0] },
  { ...COCKY, ...STREAMLINED, spine: [6, 0, 0], arm: [6, -4, 8], fore: [0, -4, 4], hand: [0, -14, 4], jaw: [-16, 0, 0], thigh: [-5, 0, 0] },
  { ...COCKY, ...STREAMLINED, spine: [3, 0, 0], arm: [2, 34, 0], fore: [0, 6, 0], hand: [0, 2, -6], jaw: [-20, 0, 0], thigh: [-8, 0, 0] },
  { ...COCKY, ...STREAMLINED, arm: [-6, -12, -10], fore: [0, 24, 16], hand: [0, 26, -44], jaw: [-4, 0, 0], thigh: [-3, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_GULL: Cast = {
  skeleton: BODY,
  long: 0.5,
  stride: 5,
  cycle: FLAP,
  sizes: (bold, { egg }) => ({ ...Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold])), egg: egg ? 1 : 0 }),
  moves: {
    stand: BODY.pose({ ...COCKY, ...STREAMLINED, spine: [18, 0, 0], head: [-12, 0, 0], arm: [0, -40, 0], hand: [0, 10, -10] }),
    glance: BODY.pose({ ...JEERING, neck: [6, 0, -34], head: [4, 0, -62] }), // over his shoulder, to tell her what he thinks of her
    crouch: BODY.pose({ ...COCKY, spine: [-8, 0, 0], neck: [-8, 0, 0], head: [6, 0, 0], arm: [0, -70, -10], fore: [0, 20, 0], hand: [0, 24, -20], thigh: [14, 0, 0] }),
    leap: BODY.pose({ ...JEERING, spine: [34, 0, 0], neck: [-8, 0, 0], head: [-18, 0, 0], tail: [-16, 0, 0], arm: [10, -22, 8], fore: [0, 4, 4], hand: [0, -6, 2], thigh: [-20, 0, 0] }),
    skid: BODY.pose({ ...COCKY, spine: [44, 0, 0], neck: [-14, 0, 0], head: [-26, 0, 0], tail: [-34, 0, 0], arm: [24, -34, 20], hand: [0, -8, 6], thigh: [24, 0, 0] }),
    dive: BODY.pose({ ...COCKY, spine: [-30, 0, 0], neck: [-6, 0, 0], head: [18, 0, 0], arm: [0, -18, -24], fore: [0, 10, 26], hand: [0, 10, -62], thigh: [-24, 0, 0] }),
    caught: BODY.pose({ ...SPEECHLESS, spine: [26, 0, 0], neck: [14, 0, -6], head: [-16, 0, -14], tail: [-26, 0, 0], armR: [10, -62, 6], armL: [0, -20, 20], foreR: [0, 20, 0], hand: [0, 16, -20], thigh: [26, 0, 0], shin: [-20, 0, 0], foot: [-30, 0, 0], jaw: [-9, 0, 0] })
  }
};
