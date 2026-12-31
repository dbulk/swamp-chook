import type { Bird, Input } from '../src/bird.ts';
import { step } from '../src/bird.ts';
import { seeded } from '../src/random.ts';
import type { Tuning } from '../src/tuning.ts';
import type { Course } from '../src/world.ts';
import { DT, Measure, newBird } from './measure.ts';

/** The limits that make a simulated player human. Times are in seconds. */
export interface Skill {
  reaction: number; // how far ahead its fingers are already committed
  shake: number; // standard deviation of when each press and release lands
  sight: number; // how far ahead it plans
  grounded?: boolean; // never takes off
  believes?: Partial<Tuning>; // what it has wrong about the rules, such as not knowing a trick is there
}

export const PLAYERS: Record<string, Skill> = {
  'first go': { reaction: 0.35, shake: 0.12, sight: 0.6 },
  novice: { reaction: 0.3, shake: 0.08, sight: 0.8 },
  regular: { reaction: 0.25, shake: 0.05, sight: 1 },
  skilled: { reaction: 0.2, shake: 0.03, sight: 1.2 },
  expert: { reaction: 0.2, shake: 0.015, sight: 1.5 }
};
/** Equally good hands, that know different tricks */
const HANDS: Skill = { reaction: 0.2, shake: 0.02, sight: 1.3 };
const NO_SWOOP: Partial<Tuning> = { pullBoost: 0 };
const NO_LANDING: Partial<Tuning> = { hardLanding: 99, cleanMeter: 0 }; // thinks any landing is as good as another
export const TRICKS: Record<string, Skill> = {
  neither: { ...HANDS, believes: { ...NO_SWOOP, ...NO_LANDING } },
  landings: { ...HANDS, believes: NO_SWOOP },
  swoops: { ...HANDS, believes: NO_LANDING },
  both: HANDS
};
export const RUNNER: Skill = { reaction: 0.2, shake: 0.03, sight: 1.2, grounded: true };

const HOLD = 12; // steps each choice lasts in a plan
const KEYS = ['right', 'up', 'down', 'jump'] as const;
type Key = typeof KEYS[number];
const make = (keys: string): Input => ({
  left: false, right: keys.includes('r'), up: keys.includes('u'), down: keys.includes('d'), jump: keys.includes('j')
});
const CHOICES = ['r', 'rj', 'j', 'jd', 'ju', ''].map(make);

interface Node { b: Bird; first?: Node; from?: Node; input: Input }

/** Something to catch: where it is, and how fast it's going */
export interface Aim { x: number; y: number; speed: number }

/** The best way on from here that it can see, as one choice for each HOLD steps. */
function plan (from: Bird, t: Tuning, course: Course, turns: number, width: number, grounded: boolean, aim?: Aim): Input[] {
  let beam: Node[] = [{ b: from, input: CHOICES[0] }];
  for (let turn = 0; turn < turns; turn++) {
    const best = new Map<string, [number, Node]>();
    for (const node of beam) {
      for (const input of CHOICES) {
        const b = { ...node.b };
        let bad = false;
        for (let i = 0; i < HOLD && !bad; i++) {
          const events = step(b, input, t, DT, course);
          bad = events.includes('fell') || events.includes('hit') || (grounded && b.flight);
        }
        if (bad) {
          continue;
        }
        const far = b.x + (b.laps - from.laps) * course.length;
        const energy = (b.vx * b.vx + b.vy * b.vy) / (2 * t.flyGravity) + b.y;
        const away = aim ? Math.abs(aim.x + aim.speed * (turn + 1) * HOLD * DT - b.x) : 99;
        const score = far + energy * 0.8 + b.meter * 9 - (aim && away < 8 ? Math.abs(aim.y - b.y) * (8 - away) / 4 : 0);
        const key = `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.vy / 5)},${b.mode},${b.held},${b.pulling},${b.stalled}`;
        const old = best.get(key);
        if (!old || score > old[0]) {
          best.set(key, [score, { b, from: node, input }]);
        }
      }
    }
    if (best.size === 0) {
      break; // it can see trouble coming and no way out
    }
    beam = [...best.values()].sort((a, z) => z[0] - a[0]).slice(0, width).map(v => v[1]);
  }
  const inputs: Input[] = [];
  for (let n: Node | undefined = beam[0]; n?.from; n = n.from) {
    inputs.unshift(n.input);
  }
  return inputs;
}

/** Plays a course once, until `watch` says it's over, and gives up after `most` seconds. */
export function playRun (skill: Skill, t: Tuning, course: Course, seed: number, most = 75, watch?: (b: Bird) => boolean, aim?: () => Aim): { finished: boolean; measure: Measure } {
  const random = seeded(seed);
  const believed = { ...t, ...skill.believes };
  const shaken = (): number =>
    Math.round(skill.shake / DT * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()));
  const measure = new Measure();
  const b = newBird();
  const ahead = Math.max(HOLD, Math.round(skill.reaction / DT / HOLD) * HOLD);
  const every = HOLD * 4; // steps between looking again
  const meant: Input[] = []; // what it means to press, a step at a time
  const due: { at: number; key: Key; on: boolean }[] = []; // what its fingers will really do
  const fingers = { ...make('') };
  const latest: Record<Key, number> = { right: 0, up: 0, down: 0, jump: 0 };
  let settled = 0; // steps of `meant` that can't be changed any more

  for (let now = 0; now < most / DT; now++) {
    if (now % every === 0) {
      const guess = { ...b }; // where it expects to be once its fingers catch up
      for (let i = now; i < settled; i++) {
        step(guess, meant[i], believed, DT, course);
      }
      const seen = aim?.();
      const target = seen && { ...seen, x: seen.x + seen.speed * Math.max(0, settled - now) * DT }; // by the time the plan begins
      const next = plan(guess, believed, course, Math.round(skill.sight / DT / HOLD), 24, skill.grounded === true, target);
      for (let i = settled; i < now + ahead + every; i++) {
        const input = next[Math.floor((i - settled) / HOLD)] ?? CHOICES[0];
        const before = meant[i - 1] ?? make('');
        meant.push(input);
        for (const key of KEYS) {
          if (input[key] !== before[key]) {
            // In the order it meant, or a finger could stay up for good
            const at = Math.max(now, i + shaken(), latest[key] + 1);
            latest[key] = at;
            due.push({ at, key, on: input[key] });
          }
        }
      }
      settled = now + ahead + every;
    }
    for (let i = 0; i < due.length; i++) {
      if (due[i].at <= now) {
        fingers[due[i].key] = due[i].on;
        due.splice(i--, 1);
      }
    }
    if (measure.step(b, fingers, t, course).includes('lap') || watch?.(b)) {
      return { finished: true, measure };
    }
  }
  return { finished: false, measure };
}
