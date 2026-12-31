// Height gained or lost for each block flown, in open sky, for ways of flying. Run with node.
import { isRipe, newBird, step, type Bird, type Input } from '../src/bird.ts';
import { defaults, type Tuning } from '../src/tuning.ts';

export type Pilot = (b: Bird, time: number) => Partial<Input>;

export function sky (t: Tuning, pilot: Pilot): number {
  const b = { ...newBird(), x: 5, y: 5000, vx: t.runSpeed, mode: 'fly' as const, flight: true, diveTop: 5000 };
  const dt = 1 / 240;
  let far = 0;
  for (let i = 0; i < 30 / dt; i++) {
    const x = b.x;
    step(b, { left: false, right: false, up: false, down: false, run: true, jump: true, ...pilot(b, i * dt) }, t, dt);
    far += (b.x - x + 320) % 320;
  }
  return (b.y - 5000) / far;
}

/** Dives below a speed, and pulls out some time after it turns gold, or before if `late` is negative. */
export function rhythm (t: Tuning, slow: number, late: number): Pilot {
  let diving = false;
  let gold = -1;
  return (b, time) => {
    const speed = Math.hypot(b.vx, b.vy);
    if (!diving && (b.stalled || speed < slow || (b.pullLeft <= 0 && b.pulling))) {
      diving = true;
      gold = -1;
    } else if (diving && !b.stalled) {
      const early = late < 0 && b.diveTop - b.y + -b.vy * -late >= t.boostDepth;
      if (gold < 0 && isRipe(b, t)) {
        gold = time;
      }
      if (early || (gold >= 0 && time - gold >= late)) {
        diving = false;
      }
    }
    return { down: diving, up: !diving };
  };
}

/** Ways to fly without any timing, none of which should be any good. */
export const LAZY: Record<string, () => Pilot> = {
  glide: () => () => ({}),
  'hold up': () => () => ({ up: true }),
  'hold back': () => () => ({ left: true }),
  'mash up': () => (_, s) => ({ up: s % 0.2 < 0.1 }),
  'slow taps of up': () => (_, s) => ({ up: s % 0.9 < 0.45 }),
  'blind up and down': () => (_, s) => ({ up: s % 1 < 0.5, down: s % 1 >= 0.5 }),
  'hold up, tap jump': () => (_, s) => ({ up: true, jump: s % 0.5 < 0.4 }),
  'fold to dive': () => (_, s) => ({ up: s % 1 > 0.3, jump: s % 1 > 0.25 })
};

if (import.meta.main) {
  const f = (n: number): string => n.toFixed(3).padStart(7);
  for (const pullBoost of [5, 6, 7, 8, 9, 10]) {
    const t = { ...defaults(), pullBoost };
    console.log(`boost ${pullBoost}`, [-0.15, -0.05, 0, 0.1, 0.18, 0.3].map(late =>
      `${late}s:${f(Math.max(...[7, 9, 11].map(slow => sky(t, rhythm(t, slow, late)))))}`).join('  '));
  }
  for (const [name, pilot] of Object.entries(LAZY)) {
    console.log(name.padEnd(20), f(sky(defaults(), pilot())));
  }
}
