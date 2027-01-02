import { FALCON } from './falcon.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(FALCON, {
  neck: 'spine', head: 'neck', jaw: 'head', tail: 'spine', fanA: 'tail', fanB: 'tail', fanC: 'tail', fanD: 'tail', arm: 'spine', fore: 'arm', hand: 'fore', thigh: 'spine', shin: 'thigh', foot: 'shin', egg: 'thighR', eye: 'head', lid: 'head', brow: 'head'
});
const BOLD: Record<string, number> = { head: 1.3, eye: 1.25, lid: 1.25, brow: 1.05, foot: 1.15 };

// It's her egg, and she's taking it home
const SURE: Turns = { lid: [-14, 22, 0], brow: [0, 0, -4] };
const FIERCE: Turns = { lid: [-14, 36, 0], brow: [0, 0, -12] };
const PUZZLED: Turns = { lid: [0, -20, 0], brow: [-24, 0, 6], jaw: [-16, 0, 0] };
const LEVEL: Turns = { spine: [4, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0], tail: [-2, 0, 0], thigh: [-6, 0, 0] };
/** Her tail, opened this far */
const fan = (most: number): Turns => ({ fanA: [0, 0, most * 0.25], fanB: [0, 0, most * 0.5], fanC: [0, 0, most * 0.75], fanD: [0, 0, most] });
const STOOP: Turns = { ...FIERCE, spine: [-26, 0, 0], neck: [-4, 0, 0], head: [14, 0, 0], arm: [0, -14, -34], fore: [0, 8, 40], hand: [0, 6, -74], thigh: [-24, 0, 0] };
/** Wings thrown up, tail wide open and talons out, rolled over so that her back and all of the fan show */
const FLARE: Turns = { ...FIERCE, spine: [34, 52, 3], neck: [-8, -18, -2], head: [-20, -24, -2], tail: [-22, 0, 0], ...fan(60), arm: [8, -44, 14], fore: [0, -4, 6], hand: [0, -10, 4], thigh: [24, 0, 0] };
const UP: Turns = { ...SURE, ...LEVEL, spine: [16, -6, 0], head: [-16, 4, 0], ...fan(8), arm: [0, -52, 2], fore: [0, 12, 0], hand: [0, 18, -14] };
const DOWN: Turns = { ...SURE, ...LEVEL, spine: [20, -6, 0], head: [-20, 4, 0], ...fan(8), arm: [4, 30, 4], fore: [0, 2, 0], hand: [0, -12, 0] };

/** One of her waves: folded up on the way down, a flare at the bottom, where she can be caught, then hard beats back up to the top */
const WAVE: readonly Pose[] = ([
  STOOP,
  { ...STOOP, spine: [-16, -6, 0] },
  { ...SURE, ...LEVEL, spine: [10, 28, 0], neck: [-4, -10, 0], head: [-10, -12, 0], tail: [-10, 0, 0], ...fan(28), arm: [4, -24, 4], fore: [0, 2, 4], hand: [0, -4, -10], thigh: [10, 0, 0] },
  FLARE,
  { ...DOWN, spine: [20, 14, 0], ...fan(28) },
  UP,
  DOWN,
  UP,
  DOWN,
  { ...SURE, ...LEVEL, spine: [4, 8, 0], ...fan(14), arm: [0, -14, 2], hand: [0, -4, -6] },
  { ...SURE, ...LEVEL, spine: [0, 10, 0], ...fan(10), arm: [0, -18, 0], fore: [0, 4, 4], hand: [0, 2, -14] },
  { ...FIERCE, spine: [-18, 4, 0], neck: [-4, 0, 0], head: [10, 0, 0], arm: [0, -20, -20], fore: [0, 8, 26], hand: [0, 6, -50], thigh: [-16, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_FALCON: Cast = {
  skeleton: BODY,
  long: 0.5,
  stride: Math.PI * 12, // one wave, as KINDS has her fly
  cycle: WAVE,
  sizes: (bold, { egg }) => ({ ...Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold])), egg: egg ? 1 : 0 }),
  moves: {
    stand: BODY.pose({ ...SURE, ...LEVEL, spine: [16, 0, 0], head: [-16, 0, 0], ...fan(20), arm: [0, -34, 0], hand: [0, 8, -6] }),
    glance: BODY.pose({ ...FIERCE, neck: [4, 0, -30], head: [-2, 0, -58] }), // and who are you?
    crouch: BODY.pose({ ...FIERCE, spine: [-8, 0, 0], neck: [-8, 0, 0], head: [6, 0, 0], arm: [0, -58, -10], fore: [0, 16, 0], hand: [0, 20, -18], thigh: [14, 0, 0] }),
    leap: BODY.pose({ ...FIERCE, spine: [40, -10, 0], neck: [-10, 0, 0], head: [-24, 6, 0], tail: [-12, 0, 0], ...fan(24), arm: [10, -24, 8], fore: [0, 2, 4], hand: [0, -8, 2], thigh: [-20, 0, 0] }),
    skid: BODY.pose(FLARE),
    dive: BODY.pose(STOOP),
    caught: BODY.pose({ ...PUZZLED, spine: [26, -20, 0], neck: [10, 8, -6], head: [-18, 10, -12], tail: [-26, 0, 0], ...fan(44), armR: [10, -54, 6], armL: [0, -18, 20], foreR: [0, 20, 0], hand: [0, 16, -18], thigh: [26, 0, 0], shin: [-20, 0, 0], foot: [-30, 0, 0] }) // but it's hers. Isn't it?
  }
};
