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
}

const HOLD = 12; // steps each choice lasts in a plan
const KEYS = ['right', 'up', 'down', 'jump'] as const;
type Key = typeof KEYS[number];
const make = (keys: string): Input => ({
  left: false, right: keys.includes('r'), up: keys.includes('u'), down: keys.includes('d'), run: true, jump: keys.includes('j')
});
const CHOICES = ['r', 'rj', 'j', 'jd', 'ju', ''].map(make);

interface Node { b: Bird; first?: Node; from?: Node; input: Input }

/** The best way on from here that it can see, as one choice for each HOLD steps. */
function plan (from: Bird, t: Tuning, course: Course, turns: number, width: number): Input[] {
  let beam: Node[] = [{ b: from, input: CHOICES[0] }];
  for (let turn = 0; turn < turns; turn++) {
    const best = new Map<string, [number, Node]>();
    for (const node of beam) {
      for (const input of CHOICES) {
        const b = { ...node.b };
        let bad = false;
        for (let i = 0; i < HOLD && !bad; i++) {
          const events = step(b, input, t, DT, course);
          bad = events.includes('fell') || events.includes('hit');
        }
        if (bad) {
          continue;
        }
        const far = b.x + (b.laps - from.laps) * course.length;
        const energy = (b.vx * b.vx + b.vy * b.vy) / (2 * t.flyGravity) + b.y;
        const score = far + energy * 0.8 + b.meter * 3;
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

/** Plays a course once, and gives up after `most` seconds. */
export function playRun (skill: Skill, t: Tuning, course: Course, seed: number, most = 75): { finished: boolean; measure: Measure } {
  const random = seeded(seed);
  const shaken = (): number =>
    Math.round(skill.shake / DT * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()));
  const measure = new Measure();
  const b = newBird();
  const ahead = Math.max(HOLD, Math.round(skill.reaction / DT / HOLD) * HOLD);
  const every = HOLD * 4; // steps between looking again
  const meant: Input[] = []; // what it means to press, a step at a time
  const due: { at: number; key: Key; on: boolean }[] = []; // what its fingers will really do
  const fingers = { ...make('') };
  let settled = 0; // steps of `meant` that can't be changed any more

  for (let now = 0; now < most / DT; now++) {
    if (now % every === 0) {
      const guess = { ...b }; // where it expects to be once its fingers catch up
      for (let i = now; i < settled; i++) {
        step(guess, meant[i], t, DT, course);
      }
      const next = plan(guess, t, course, Math.round(skill.sight / DT / HOLD), 24);
      for (let i = settled; i < now + ahead + every; i++) {
        const input = next[Math.floor((i - settled) / HOLD)] ?? CHOICES[0];
        const before = meant[i - 1] ?? make('');
        meant.push(input);
        for (const key of KEYS) {
          if (input[key] !== before[key]) {
            due.push({ at: Math.max(now, i + shaken()), key, on: input[key] });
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
    if (measure.step(b, fingers, t, course).includes('lap')) {
      return { finished: true, measure };
    }
  }
  return { finished: false, measure };
}
