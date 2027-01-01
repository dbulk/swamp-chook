import { Skeleton, type Pose, type Turns } from './model.ts';
import { POSSUM } from './possum.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(POSSUM, {
  pelvis: 'spine', chest: 'spine', neck: 'chest', head: 'neck', jaw: 'head', tail1: 'pelvis', tail2: 'tail1', tail3: 'tail2', egg: 'chest',
  arm: 'chest', fore: 'arm', paw: 'fore', thigh: 'pelvis', shin: 'thigh', foot: 'shin', eye: 'head', lid: 'head', brow: 'head', lip: 'head', ear: 'head'
});
const BOLD: Record<string, number> = { head: 1.22, eye: 1.18, lid: 1.18, ear: 1.1, paw: 1.15, foot: 1.2 };

// Pleased with himself, and not much going on behind it
const DIM: Turns = { lid: [-10, 34, 0], brow: [-6, 0, 0], jaw: [-7, 0, 0], lip: [-6, 0, 0] };
const STARTLED: Turns = { lid: [0, 0, 0], brow: [0, 0, 14], jaw: [-20, 0, 0], ear: [18, 0, 0] };
const HUG: Turns = { arm: [4, 0, 0], fore: [14, 0, 0], paw: [10, 0, 0] };
const TAIL: Turns = { tail1: [-18, 0, 0], tail2: [-22, 0, 0], tail3: [-26, 0, 0] };

/** His hop, upright with his arms full, in four: in the air, landing, squashed down, and pushing off */
const HOP: readonly Pose[] = ([
  { ...DIM, ...HUG, spine: [40, 0, 0], neck: [-6, 0, 0], head: [-30, 0, 0], tail1: [-6, 0, 0], tail2: [-14, 0, 0], tail3: [-22, 0, 0], ear: [-16, 0, 0], thighR: [-62, 0, 0], thighL: [-38, 0, 0], shinR: [-26, 0, 0], shinL: [-40, 0, 0], foot: [-26, 0, 0] },
  { ...DIM, ...HUG, spine: [50, 0, 0], neck: [-4, 0, 0], head: [-42, 0, 0], ...TAIL, thighR: [-4, 0, 0], thighL: [-16, 0, 0], shinR: [-30, 0, 0], shinL: [-26, 0, 0], foot: [-4, 0, 0], ear: [6, 0, 0] },
  { ...DIM, ...HUG, spine: [42, 0, 0], pelvis: [6, 0, 0], chest: [-10, 0, 0], neck: [-6, 0, 0], head: [-26, 0, 0], tail1: [-34, 0, 0], tail2: [-20, 0, 0], tail3: [-16, 0, 0], thighR: [-18, 0, 0], thighL: [-26, 0, 0], shin: [-34, 0, 0], foot: [4, 0, 0], ear: [14, 0, 0] },
  { ...DIM, ...HUG, spine: [46, 0, 0], neck: [-4, 0, 0], head: [-38, 0, 0], ...TAIL, thighR: [-70, 0, 0], thighL: [-56, 0, 0], shin: [14, 0, 0], foot: [4, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_POSSUM: Cast = {
  skeleton: BODY,
  long: 0.56,
  stride: Math.PI / 0.5,
  cycle: HOP,
  sizes: (bold, { egg, mouth }) => {
    const sizes = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
    return { ...sizes, egg: egg ? 1.1 : 0, lip: mouth ? 1 : 0 };
  },
  moves: {
    stand: BODY.pose({ ...DIM, ...HUG, ...TAIL, spine: [54, 0, 0], head: [-46, 0, 0], thigh: [-46, 0, 0], shin: [-8, 0, 0] }),
    glance: BODY.pose({ ...STARTLED, neck: [-40, 0, 0], head: [4, 0, -106] }),
    crouch: BODY.pose({ ...STARTLED, jaw: [-5, 0, 0], ...HUG, spine: [14, 0, 0], chest: [-8, 0, 0], head: [4, 0, 0], tail1: [8, 0, 0], tail2: [4, 0, 0], ear: [-46, 0, 0], thigh: [18, 0, 0], shin: [-58, 0, 0], foot: [26, 0, 0] }),
    leap: BODY.pose({ ...STARTLED, ...HUG, spine: [58, 0, 0], head: [-44, 0, 0], tail1: [-46, 0, 0], tail2: [-4, 0, 0], ear: [-24, 0, 0], thighR: [-84, 0, 0], thighL: [-50, 0, 0], shinR: [-20, 0, 0], shinL: [-50, 0, 0], foot: [-40, 0, 0] }),
    skid: BODY.pose({ ...STARTLED, ...HUG, spine: [76, 0, 0], head: [-62, 0, 0], tail1: [-60, 0, 0], tail2: [-20, 0, 0], thighR: [-8, 0, 0], thighL: [-26, 0, 0], shin: [14, 0, 0], foot: [6, 0, 0] }),
    cling: BODY.pose({ ...STARTLED, ...HUG, spine: [88, 0, 0], head: [-72, 0, 0], armR: [74, 0, 0], foreR: [4, 0, 0], pawR: [0, 0, 0], tail1: [-10, 0, 0], tail2: [10, 0, 0], thighR: [-26, 0, 0], thighL: [-66, 0, 0], shin: [-30, 0, 0], foot: [10, 0, 0] }),
    caught: BODY.pose({ lid: [-10, 20, 0], brow: [0, 0, 14], jaw: [-16, 0, 0], ...TAIL, spine: [58, 0, 0], pelvis: [10, 0, 0], neck: [-22, 0, 0], head: [-66, 0, -14], arm: [-12, 0, 0], fore: [44, 0, 0], paw: [30, 0, 0], earR: [-30, 0, 0], earL: [10, 0, 0], thigh: [-18, 0, 0], shin: [-44, 0, 0], foot: [10, 0, 0] })
  }
};
