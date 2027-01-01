import { HEDGEHOG } from './hedgehog.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

// The ball and the egg hang from nothing, so that he can turn into the one and balance the other
const BODY = new Skeleton(HEDGEHOG, {
  pelvis: 'spine', chest: 'spine', neck: 'chest', head: 'neck', arm: 'chest', fore: 'arm', paw: 'fore', thigh: 'pelvis', shin: 'thigh', foot: 'shin',
  eye: 'head', lid: 'head', brow: 'head', lip: 'head', ear: 'head'
});
const BOLD: Record<string, number> = { head: 1.12, eye: 1.2, lid: 1.2, brow: 1.25, paw: 1.15, foot: 1.15 };

const GRUMPY: Turns = { lid: [-10, 42, 0] };
const FURIOUS: Turns = { lid: [-10, 14, 0], brow: [0, 0, -6], ear: [-26, 0, 0] };

/** A huffy trot on very short legs, each pair in step with the one across from it */
const TROT: readonly Pose[] = ([
  { ...GRUMPY, spine: [2, 0, 0], head: [-3, 0, 0], armR: [44, 0, 0], armL: [-36, 0, 0], thighR: [-38, 0, 0], thighL: [42, 0, 0], foreR: [8, 0, 0], foreL: [34, 0, 0], shinR: [-34, 0, 0], shinL: [6, 0, 0] },
  { ...GRUMPY, spine: [-1, 0, 0], head: [2, 0, 0], armR: [4, 0, 0], armL: [10, 0, 0], thighR: [14, 0, 0], thighL: [2, 0, 0], foreL: [44, 0, 0], shinR: [-46, 0, 0] },
  { ...GRUMPY, spine: [2, 0, 0], head: [-3, 0, 0], armR: [-36, 0, 0], armL: [44, 0, 0], thighR: [42, 0, 0], thighL: [-38, 0, 0], foreR: [34, 0, 0], foreL: [8, 0, 0], shinR: [6, 0, 0], shinL: [-34, 0, 0] },
  { ...GRUMPY, spine: [-1, 0, 0], head: [2, 0, 0], armR: [10, 0, 0], armL: [4, 0, 0], thighR: [2, 0, 0], thighL: [14, 0, 0], foreR: [44, 0, 0], shinL: [-46, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_HEDGEHOG: Cast = {
  skeleton: BODY,
  long: 0.37,
  stride: 2.4,
  cycle: TROT,
  ball: 0.13,
  sizes: (bold, { egg, mouth, curled = 0 }) => {
    const sizes = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
    return { ...sizes, spine: 1 - curled, ball: curled, egg: egg ? 1.05 : 0, lip: mouth ? 1 : 1.3 };
  },
  moves: {
    stand: BODY.pose(GRUMPY),
    glance: BODY.pose({ ...FURIOUS, neck: [6, 0, -30], head: [0, 0, -66] }),
    crouch: BODY.pose({ ...FURIOUS, neck: [-14, 0, 0], head: [-26, 0, 0], arm: [30, 0, 0], fore: [30, 0, 0], thigh: [34, 0, 0], shin: [-50, 0, 0], foot: [16, 0, 0] }),
    leap: BODY.pose({ ...FURIOUS, lid: [0, 0, 0], spine: [10, 0, 0], head: [4, 0, 0], arm: [62, 0, 0], fore: [10, 0, 0], thigh: [-60, 0, 0], shin: [-16, 0, 0], foot: [-30, 0, 0] }),
    skid: BODY.pose({ ...FURIOUS, spine: [12, 0, 0], head: [-14, 0, 0], arm: [50, 0, 0], thigh: [34, 0, 0], shin: [10, 0, 0] }),
    caught: BODY.pose({ ...FURIOUS, lid: [-10, 30, 0], spine: [44, 0, 0], neck: [-8, 0, 0], head: [-30, 0, -24], armR: [20, 0, 0], armL: [34, 0, 0], fore: [30, 0, 0], thigh: [26, 0, 0], shin: [-14, 0, 0], foot: [30, 0, 0] })
  }
};
