import { Skeleton, type Turn, type Turns } from './model.ts';
import { PUKEKO } from './pukeko.ts';

export const AUNT = new Skeleton(PUKEKO, {
  neck1: 'torso', neck2: 'neck1', neck3: 'neck2', head: 'neck3', jaw: 'head', tail: 'torso', pelvis: 'torso', eye: 'head', lid: 'head',
  wing: 'torso', arm: 'torso', fore: 'arm', hand: 'fore', thigh: 'torso', shin: 'thigh', tarsus: 'shin', toes: 'tarsus', toeInTip: 'toes', toeMidTip: 'toes', toeOutTip: 'toes'
});
const BOLD: Record<string, number> = { head: 1.42, eye: 1.5, lid: 1.5, thigh: 1.16, toes: 1.22, arm: 1.12 };
const UNFOLD = 0.35; // how far out her open wings take over from the folded ones

/** @param bold 0 for a real pūkeko's proportions, 1 for a bigger head, eyes, feet and wings
 * @param open how far her wings are out, from 0 to 1 */
export function auntSizes (bold: number, open: number): Record<string, number> {
  const sizes = Object.fromEntries(Object.entries(BOLD).map(([bone, size]) => [bone, 1 + (size - 1) * bold]));
  return { ...sizes, arm: open > UNFOLD ? sizes.arm * open : 0, wing: open > UNFOLD ? 0 : 1 };
}

// She is dignified, and not amused. In flight her body is level here, and the game tips all of her.
const LID: Turn = [-20, 82, 0]; // half shut
const AGHAST: Turn = [0, 10, 0];
const NECK_OUT: Turns = { neck1: [-26, 0, 0], neck2: [-22, 0, 0], neck3: [-8, 0, 0], head: [50, 0, 0] };
const TRAILING: Turns = { thigh: [-32, 0, 0], shin: [-10, 0, 0], tarsus: [-42, 0, 0], toes: [-62, 0, 0] };

export const POSES = {
  stand: AUNT.pose({ lid: LID, neck3: [4, 0, 0], head: [6, 0, 0], thighL: [8, 0, 0], toesL: [-8, 0, 0], thighR: [-6, 0, 0], toesR: [6, 0, 0] }),
  run: AUNT.pose({ lid: LID, torso: [-9, 0, 0], neck1: [-12, 0, 0], neck2: [-4, 0, 0], neck3: [6, 0, 0], head: [20, 0, 0], tail: [-8, 0, 0] }), // and RUN_LEG
  leap: AUNT.pose({ lid: LID, torso: [12, 0, 0], neck1: [-10, 0, 0], head: [2, 0, 0], tail: [-10, 0, 0], thighR: [30, 0, 0], shinR: [4, 0, 0], tarsusR: [-44, 0, 0], toesR: [-30, 0, 0], thighL: [-24, 0, 0], shinL: [-10, 0, 0], tarsusL: [-22, 0, 0], toesL: [-54, 0, 0], arm: [10, -30, -6], fore: [0, 0, -30], hand: [0, 6, -40] }),
  flap: AUNT.pose({ lid: LID, torso: [6, 6, 0], ...NECK_OUT, head: [42, 0, 0], ...TRAILING, arm: [4, -6, 2] }), // and the beat
  glide: AUNT.pose({ lid: LID, torso: [0, 22, 0], ...NECK_OUT, neck2: [-22, -10, 0], head: [50, -12, 0], tail: [6, 0, 0], ...TRAILING, arm: [2, -6, 4], fore: [0, 6, 0], hand: [0, 4, -4] }),
  dive: AUNT.pose({ lid: LID, torso: [0, 26, 0], ...NECK_OUT, neck2: [-20, -10, 0], head: [62, -14, 0], tail: [10, 0, 0], ...TRAILING, toes: [-76, 0, 0], arm: [0, -4, -8], fore: [0, 6, -16], hand: [0, 4, -52] }),
  pull: AUNT.pose({ lid: LID, torso: [16, 10, 0], ...NECK_OUT, head: [34, 0, 0], tail: [-24, 0, 0], ...TRAILING, thigh: [-10, 0, 0], arm: [18, -40, 12], fore: [0, -6, 4], hand: [0, -10, 6] }),
  stall: AUNT.pose({ lid: AGHAST, jaw: [-12, 0, 0], torso: [18, 8, 0], neck1: [6, 0, 0], head: [-6, 0, 0], tail: [-26, 0, 0], thigh: [14, 0, 0], tarsus: [-20, 0, 0], toes: [-20, 0, 0], arm: [20, -30, 10] }),
  land: AUNT.pose({ lid: LID, torso: [30, 4, 0], neck1: [-6, 0, 0], neck2: [-8, 0, 0], head: [-16, 0, 0], tail: [-24, 0, 0], thigh: [14, 0, 0], shin: [6, 0, 0], tarsus: [24, 0, 0], toes: [-14, 0, 0], arm: [28, -56, -8], fore: [0, -4, 0], hand: [0, 6, -4] }),
  crash: AUNT.pose({ lid: AGHAST, jaw: [-24, 0, 0], torso: [-52, 0, 0], neck1: [18, 0, 0], neck2: [26, 0, 0], head: [30, 0, 0], tail: [-30, 0, 0], thighR: [-20, 0, 0], tarsusR: [-60, 0, 0], toesR: [10, 0, 0], thighL: [30, 0, 0], tarsusL: [-20, 0, 0], toesL: [-40, 0, 0], armR: [0, 30, -20], armL: [0, -50, 10], handR: [0, 20, -30], handL: [0, -30, 0] }),
  swim: AUNT.pose({ lid: LID, torso: [2, 0, 0], neck3: [4, 0, 0], head: [4, 0, 0], tail: [-14, 0, 0], thigh: [0, 0, 0], tarsus: [-30, 0, 0], toes: [-20, 0, 0] }),
  under: AUNT.pose({ lid: [-20, 128, 0], torso: [-14, 0, 0], ...NECK_OUT, ...TRAILING, arm: [0, 30, -50], fore: [0, 10, -20], hand: [0, 0, -50] })
};
export type PoseName = keyof typeof POSES;
/** Those with her wings out */
export const OPEN: ReadonlySet<PoseName> = new Set(['flap', 'glide', 'dive', 'pull', 'stall', 'land', 'crash', 'under']);

/** One leg through a stride: when, then how far its thigh, shin, tarsus and toes swing. The first two fifths are on the ground. */
const LEG = [[0, 22, 16, -6, -24], [0.2, 2, 2, -4, 0], [0.4, -24, -12, -16, 26], [0.6, -8, -16, -64, -28], [0.8, 32, 2, -54, -36], [1, 22, 16, -6, -24]] as const;

export function legAt (phase: number): readonly number[] {
  const p = phase - Math.floor(phase);
  const i = Math.max(1, LEG.findIndex(([when]) => when >= p));
  const [a, b] = [LEG[i - 1], LEG[i]];
  const t = (p - a[0]) / (b[0] - a[0]);
  return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * (i === 1 || i === 2 ? t : t * t * (3 - 2 * t)));
}
