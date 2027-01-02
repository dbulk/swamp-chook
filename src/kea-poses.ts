import { KEA } from './kea.ts';
import { Skeleton, type Pose, type Turns } from './model.ts';
import type { Cast } from './robber.ts';

const BODY = new Skeleton(KEA, {
  neck: 'spine', head: 'neck', jaw: 'head', tail: 'spine', arm: 'spine', fore: 'arm', hand: 'fore', thigh: 'spine', shin: 'thigh', foot: 'shin', egg: 'head', eye: 'head', lid: 'head', brow: 'head'
});
const BOLD: Record<string, number> = { head: 1.3, eye: 1.35, lid: 1.35, brow: 1.1, foot: 1.2 };

// The best game it has had all week
const GLEEFUL: Turns = { lid: [-14, 4, 0], brow: [-16, 0, 6], jaw: [-20, 0, 0] };
const CHEEKY: Turns = { lid: [-14, 30, 0], brow: [-16, 0, 6], jaw: [-20, 0, 0] };
const DELIGHTED: Turns = { lid: [0, -20, 0], brow: [-16, 0, 6], jaw: [-34, 0, 0] };
/** Half folded, and held out from its sides */
const TUCKED: Turns = { arm: [0, 8, -44], fore: [0, 4, 62], hand: [0, 6, -74] };

/** A bouncing hop, with its wings thrown open at the top so the orange shows */
const BOUNCE: readonly Pose[] = ([
  { ...GLEEFUL, spine: [14, 0, 0], neck: [2, 0, 0], head: [-14, 0, 0], tail: [-8, 0, 0], arm: [4, -50, 6], fore: [0, 6, 0], hand: [0, 10, -8], thigh: [-24, 0, 0], shin: [20, 0, 0], foot: [-28, 0, 0] },
  { ...GLEEFUL, spine: [20, 0, 0], neck: [0, 0, 0], head: [-18, 0, 0], tail: [-14, 0, 0], arm: [8, -30, 6], fore: [0, 4, 4], hand: [0, -6, 4], thighR: [34, 0, 0], thighL: [18, 0, 0], shin: [-10, 0, 0], foot: [8, 0, 0] },
  { ...GLEEFUL, spine: [12, 0, 0], neck: [6, 0, 0], head: [-12, 0, 0], tail: [6, 0, 0], ...TUCKED, thighR: [22, 0, 0], thighL: [-6, 0, 0], shin: [-16, 0, 0], foot: [6, 0, 0] },
  { ...GLEEFUL, spine: [28, 0, 0], neck: [-4, 0, 0], head: [-22, 0, 0], tail: [-4, 0, 0], arm: [0, 24, -4], fore: [0, 4, 8], hand: [0, -4, -14], thighR: [-26, 0, 0], thighL: [-40, 0, 0], shin: [10, 0, 0], foot: [-30, 0, 0] }
] satisfies Turns[]).map(turns => BODY.pose(turns));

export const THE_KEA: Cast = {
  skeleton: BODY,
  long: 0.5,
  stride: Math.PI / 0.45,
  cycle: BOUNCE,
  tumbles: true,
  sizes: (bold, { egg }) => ({ ...Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold])), egg: egg ? 1 : 0 }),
  moves: {
    stand: BODY.pose({ ...GLEEFUL, spine: [26, 0, 0], neck: [4, 0, 0], head: [-26, 14, 0], ...TUCKED, thigh: [-26, 0, 0] }),
    glance: BODY.pose({ ...CHEEKY, neck: [6, 0, -34], head: [2, 16, -60] }), // are you coming?
    crouch: BODY.pose({ ...CHEEKY, spine: [-6, 0, 0], neck: [4, 0, 0], head: [2, 12, 0], tail: [-20, 0, 0], ...TUCKED, thigh: [30, 0, 0], shin: [-46, 0, 0], foot: [20, 0, 0] }),
    leap: BODY.pose({ ...GLEEFUL, spine: [44, 0, 0], neck: [-8, 0, 0], head: [-30, 0, 0], tail: [-18, 0, 0], arm: [14, -40, 10], fore: [0, 2, 4], hand: [0, -6, 2], thigh: [-34, 0, 0], shin: [14, 0, 0], foot: [-30, 0, 0] }),
    skid: BODY.pose({ ...DELIGHTED, spine: [40, 0, 0], neck: [-4, 0, 0], head: [-26, 0, 0], tail: [-26, 0, 0], arm: [20, -34, 18], hand: [0, -8, 6], thigh: [22, 0, 0], shin: [-30, 0, 0], foot: [0, 0, 0] }), // on its heels, like a skier who can't ski
    caught: BODY.pose({ ...DELIGHTED, spine: [30, 0, 0], neck: [-2, 0, -8], head: [-26, 26, -10], tail: [-20, 0, 0], arm: [6, -56, 8], fore: [0, 10, 0], hand: [0, 12, -12], thigh: [-30, 0, 0] }) // again!
  }
};
