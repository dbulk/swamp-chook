import { Skeleton, type Pose, type Turns } from './model.ts';
import { RAT } from './rat.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(RAT, {
  pelvis: 'spine', chest: 'spine', neck: 'chest', head: 'neck', jaw: 'head', tail1: 'pelvis', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3', tail5: 'tail4', tail6: 'tail5', egg: 'tail4',
  arm: 'chest', fore: 'arm', paw: 'fore', thigh: 'pelvis', shin: 'thigh', foot: 'shin', eye: 'head', lid: 'head', brow: 'head', lip: 'head', whisk: 'head', ear: 'head'
});
const BOLD: Record<string, number> = { head: 1.18, eye: 1.25, lid: 1.25, ear: 1.1, paw: 1.2, foot: 1.2 };

// Sure that something is about to go wrong, above all with the egg
const WORRIED: Turns = { lid: [-10, 12, 0], brow: [0, 0, 8] };
const ALARMED: Turns = { lid: [0, 0, 0], brow: [0, 0, 20], jaw: [-20, 0, 0], ear: [-24, 0, 0], whisk: [0, 0, -14] };
/** His tail, up and round the egg. `sway` carries it forward or back */
const holding = (sway = 0): Turns => ({ tail1: [-30 + sway, 0, 0], tail2: [-36 + sway, 0, 0], tail3: [-26 + sway, 0, 0], tail4: [-10, 0, 0], tail5: [-76, 0, 0], tail6: [-62, 0, 0], egg: [102 - 3 * sway, 0, 0] });

const RUN: readonly Pose[] = ([
  { ...WORRIED, ...holding(4), spine: [-3, 0, 0], head: [4, 0, 0], armR: [62, 0, 0], armL: [44, 0, 0], foreR: [14, 0, 0], thighR: [-62, 0, 0], thighL: [-44, 0, 0], shin: [-10, 0, 0], foot: [-30, 0, 0], ear: [-10, 0, 0] },
  { ...WORRIED, ...holding(0), spine: [-6, 0, 0], head: [6, 0, 0], armR: [2, 0, 0], armL: [24, 0, 0], foreR: [8, 0, 0], thighR: [-16, 0, 0], thighL: [-4, 0, 0], shin: [-44, 0, 0] },
  { ...WORRIED, ...holding(-4), spine: [4, 0, 0], pelvis: [14, 0, 0], head: [-2, 0, 0], armR: [-50, 0, 0], armL: [-36, 0, 0], fore: [30, 0, 0], thighR: [48, 0, 0], thighL: [34, 0, 0], shin: [-22, 0, 0], ear: [6, 0, 0] },
  { ...WORRIED, ...holding(0), spine: [8, 0, 0], head: [-6, 0, 0], armR: [16, 0, 0], armL: [-8, 0, 0], foreR: [50, 0, 0], foreL: [56, 0, 0], thighR: [6, 0, 0], thighL: [18, 0, 0], shin: [-4, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

/** Nose and egg up out of the water, and his feet busy under it */
const SWIM: readonly Pose[] = [0, 1, 2, 3].map(i => {
  const beat = (lag: number): number => Math.cos((i + lag) * Math.PI / 2);
  return BODY.pose({ ...WORRIED, ...holding(-3 + 2 * beat(1)), spine: [10, 0, 3 * beat(0)], neck: [8, 0, 0], head: [-10 + 2 * beat(2), 0, 0], armR: [10 + 40 * beat(0), 0, 0], armL: [10 + 40 * beat(2), 0, 0], fore: [20, 0, 0], thighR: [-16 + 36 * beat(1), 0, 0], thighL: [-16 + 36 * beat(3), 0, 0], shin: [-20, 0, 0], foot: [-30, 0, 0] });
});

export const THE_RAT: Cast = {
  skeleton: BODY,
  long: 0.42,
  stride: 3.4,
  cycle: RUN,
  swim: { cycle: SWIM, low: 0.14 },
  sizes: (bold, { egg, mouth }) => {
    const sizes = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
    return { ...sizes, egg: egg ? 1 : 0, lip: mouth ? 1 : 0 };
  },
  moves: {
    stand: BODY.pose({ ...WORRIED, ...holding(0) }),
    glance: BODY.pose({ ...ALARMED, neck: [0, 0, -36], head: [4, 0, -84] }),
    crouch: BODY.pose({ ...ALARMED, jaw: [-5, 0, 0], ...holding(-6), spine: [-6, 0, 0], head: [-4, 0, 0], arm: [34, 0, 0], fore: [-40, 0, 0], thigh: [26, 0, 0], shin: [-44, 0, 0], foot: [18, 0, 0] }),
    leap: BODY.pose({ ...ALARMED, ...holding(5), spine: [14, 0, 0], arm: [66, 0, 0], fore: [10, 0, 0], thigh: [-66, 0, 0], shin: [4, 0, 0], foot: [-40, 0, 0] }),
    skid: BODY.pose({ ...ALARMED, ...holding(9), spine: [16, 0, 0], head: [-10, 0, 0], arm: [46, 0, 0], thigh: [38, 0, 0], shin: [6, 0, 0] }),
    dive: BODY.pose({ ...ALARMED, jaw: [0, 0, 0], tail1: [-26, 0, 0], tail2: [-22, 0, 0], tail3: [-12, 0, 0], tail4: [0, 0, 0], tail5: [-76, 0, 0], tail6: [-62, 0, 0], egg: [30, 0, 0], spine: [-24, 0, 0], arm: [-50, 0, 0], thigh: [-50, 0, 0], foot: [-40, 0, 0] }),
    caught: BODY.pose({ ...ALARMED, lid: [-10, 14, 0], spine: [56, 0, 0], neck: [-10, 0, 0], head: [-46, 0, -20], arm: [34, 0, 0], fore: [66, 0, 0], tail1: [-34, 0, 0], tail2: [-18, 0, 0], tail4: [-6, 0, 0], tail5: [-10, 0, 0], tail6: [-12, 0, 0], thigh: [-46, 0, 0], shin: [-10, 0, 0] })
  }
};
