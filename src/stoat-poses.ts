import { Skeleton, type Pose, type Turn, type Turns } from './model.ts';
import type { Cast } from './robber.ts';
import { STOAT } from './stoat.ts';

const BODY = new Skeleton(STOAT, {
  pelvis: 'spine', chest: 'spine', neck: 'chest', head: 'neck', jaw: 'head', tail1: 'pelvis', tail2: 'tail1', tail3: 'tail2', egg: 'head', plume: 'neck',
  arm: 'chest', fore: 'arm', paw: 'fore', thigh: 'pelvis', shin: 'thigh', foot: 'shin', eye: 'head', lid: 'head', brow: 'head', lip: 'head', ear: 'head'
});
const BOLD: Record<string, number> = { head: 1.3, eye: 1.3, lid: 1.3, ear: 1.1, tail1: 1.1, paw: 1.2, foot: 1.15 };
/** The old stoat's: gone gray in the face */
const GRIZZLED = { Fur: '#9A5B38', Mask: '#B9ADA3', Lid: '#8E7F76', Cream: '#EFE6DA' };

const sizes = (plume: boolean): Cast['sizes'] => (bold, { egg, mouth }) => {
  const grown = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
  return { ...grown, egg: egg ? 1 / grown.head : 0, plume: plume ? 1 : 0, lip: mouth ? 1 : 0 };
};

// He is smug, until he isn't
const SMUG: Turns = { lid: [-14, 70, 0], brow: [-10, 0, 0], lip: [-12, 0, 0] };
const ALARM: Turns = { lid: [0, 0, 0], brow: [26, 0, 0], lip: [7, 0, 0], ear: [-30, 0, 0] };
const TAIL_UP: Turns = { tail1: [-14, 0, 0], tail2: [-8, 0, 0], tail3: [6, 0, 0] };

/** His bound, in four: stretched out in the air, landing on his front feet, bunched up, and pushing off with the back ones */
const BOUND: readonly Pose[] = ([
  { ...SMUG, pelvis: [-8, 0, 0], chest: [6, 0, 0], neck: [-14, 0, 0], head: [10, 0, 0], ...TAIL_UP, arm: [58, 0, 0], fore: [22, 0, 0], paw: [-20, 0, 0], thigh: [-46, 0, 0], shin: [-34, 0, 0], foot: [-50, 0, 0] },
  { ...SMUG, pelvis: [16, 0, 0], chest: [-14, 0, 0], neck: [4, 0, 0], head: [12, 0, 0], tail1: [-30, 0, 0], tail2: [-6, 0, 0], arm: [22, 0, 0], fore: [4, 0, 0], paw: [-10, 0, 0], thigh: [-16, 0, 0], shin: [-46, 0, 0], foot: [-30, 0, 0] },
  { ...SMUG, pelvis: [50, 0, 0], chest: [-40, 0, 0], neck: [30, 0, 0], head: [16, 0, 0], tail1: [-56, 0, 0], tail2: [-10, 0, 0], tail3: [-8, 0, 0], arm: [0, 0, 0], fore: [-14, 0, 0], paw: [-40, 0, 0], thigh: [4, 0, 0], shin: [-6, 0, 0], foot: [-30, 0, 0] },
  { ...SMUG, pelvis: [18, 0, 0], chest: [10, 0, 0], neck: [-6, 0, 0], head: [4, 0, 0], tail1: [-34, 0, 0], tail2: [-10, 0, 0], arm: [34, 0, 0], fore: [-56, 0, 0], paw: [-40, 0, 0], thigh: [-34, 0, 0], shin: [-2, 0, 0], foot: [2, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

const BACK: Turn = [0, 0, -62]; // over his shoulder, on our side
const MOVES = {
  stand: BODY.pose({ ...SMUG, ...TAIL_UP, neck: [6, 0, 0], head: [-6, 0, 0] }),
  glance: BODY.pose({ ...SMUG, lip: [-20, 0, 0], ...TAIL_UP, neck: [10, 0, -44], head: BACK }),
  crouch: BODY.pose({ ...ALARM, lip: [6, 0, 0], pelvis: [10, 0, 0], chest: [-8, 0, 0], neck: [6, 0, 0], head: [2, 0, 0], tail1: [20, 0, 0], tail2: [10, 0, 0], arm: [-52, 0, 0], fore: [96, 0, 0], paw: [-40, 0, 0], thigh: [44, 0, 0], shin: [-92, 0, 0], foot: [48, 0, 0] }),
  leap: BODY.pose({ ...ALARM, lip: [0, 0, 0], spine: [16, 0, 0], pelvis: [-12, 0, 0], chest: [10, 0, 0], neck: [-6, 0, 0], head: [-10, 0, 0], tail1: [-10, 0, 0], arm: [50, 0, 0], fore: [-26, 0, 0], paw: [-20, 0, 0], thigh: [-44, 0, 0], shin: [-26, 0, 0], foot: [-50, 0, 0] }),
  skid: BODY.pose({ ...ALARM, spine: [14, 0, 0], pelvis: [26, 0, 0], chest: [6, 0, 0], neck: [-8, 0, 0], head: [-14, 0, 0], tail1: [-50, 0, 0], arm: [48, 0, 0], fore: [8, 0, 0], paw: [6, 0, 0], thigh: [34, 0, 0], shin: [-40, 0, 0], foot: [14, 0, 0] }),
  caught: BODY.pose({ ...ALARM, jaw: [-30, 0, 0], spine: [-34, 0, 0], pelvis: [-20, 20, 0], chest: [10, 0, 0], neck: [30, 0, -20], head: [22, 0, -40], tail1: [-20, 0, 0], tail2: [-30, 0, 0], armR: [80, 0, 0], armL: [20, 0, 0], foreR: [-20, 0, 0], foreL: [-60, 0, 0], thighR: [-50, 0, 0], thighL: [-10, 0, 0], shinR: [-20, 0, 0], shinL: [-60, 0, 0], foot: [-40, 0, 0] })
};

/** Standing up on his back legs, for a cutscene */
export const REAR = BODY.pose({ ...SMUG, spine: [66, 0, 0], pelvis: [-6, 0, 0], chest: [6, 0, 0], neck: [4, 0, -8], head: [-64, 0, 0], tail1: [-62, 0, 0], tail2: [20, 0, 0], tail3: [16, 0, 0], arm: [-50, 0, 0], fore: [34, 0, 0], paw: [-40, 0, 0], thigh: [-34, 0, 0], shin: [-30, 0, 0], foot: [2, 0, 0] });

export const THE_STOAT: Cast = { skeleton: BODY, long: 0.6, stride: Math.PI / 0.9, cycle: BOUND, moves: MOVES, sizes: sizes(false) };
export const THE_OLD_STOAT: Cast = { ...THE_STOAT, sizes: sizes(true), colors: GRIZZLED };
