// Searches for a near-perfect run of the test stretch, on foot and with flying. `npm run expert` writes src/expert.ts, and has to be run again when the rules or the stretch change.
import { writeFileSync } from 'node:fs';
import { newBird, step, type Bird, type Input } from '../src/bird.ts';
import { defaults, type Tuning } from '../src/tuning.ts';
import { STRETCH, type Course } from '../src/world.ts';

const make = (keys: string): Input => ({
  left: false, right: keys.includes('r'), up: keys.includes('u'), down: keys.includes('d'), run: true, jump: keys.includes('j')
});
const CHOICES = ['r', 'rj', 'j', 'jd', 'ju', ''].map(make);
const HOLD = 12; // steps each choice lasts, a twentieth of a second
const DT = 1 / 240;
interface Node { b: Bird; from?: Node; input: Input }
export interface Run { time: number; inputs: Input[] }

export function search (t: Tuning, course: Course, fly: boolean, width: number, most = 60): Run | undefined {
  let beam: Node[] = [{ b: newBird(), input: make('') }];
  for (let turn = 1; turn * HOLD * DT < most; turn++) {
    const best = new Map<string, [number, Node]>();
    for (const node of beam) {
      for (const input of CHOICES) {
        const b = { ...node.b };
        let bad = false;
        for (let i = 0; i < HOLD && !bad; i++) {
          const events = step(b, input, t, DT, course);
          if (events.includes('lap')) {
            const inputs = [input];
            for (let n: Node | undefined = node; n?.from; n = n.from) {
              inputs.unshift(n.input);
            }
            return { time: ((turn - 1) * HOLD + i + 1) * DT, inputs };
          }
          bad = events.includes('fell') || events.includes('hit') || (!fly && b.flight);
        }
        if (bad) {
          continue;
        }
        const energy = (b.vx * b.vx + b.vy * b.vy) / (2 * t.flyGravity) + b.y;
        const score = b.x + (fly ? energy * 0.8 : b.vx * 0.3) + b.meter * 3;
        const key = [b.x, b.y * 2, b.vx / 3, b.vy / 4, b.mode, b.meter * 3, Number(b.held), Number(b.pulling), Number(b.stalled)]
          .map(v => typeof v === 'number' ? Math.round(v) : v).join();
        const old = best.get(key);
        if (!old || score > old[0]) {
          best.set(key, [score, { b, from: node, input }]);
        }
      }
    }
    beam = [...best.values()].sort((a, z) => z[0] - a[0]).slice(0, width).map(v => v[1]);
    if (beam.length === 0) {
      return undefined;
    }
  }
  return undefined;
}

if (import.meta.main) {
  const t = defaults();
  const foot = search(t, STRETCH, false, 600);
  const air = search(t, STRETCH, true, 2500);
  console.log('on foot', foot?.time.toFixed(2), 'flying', air?.time.toFixed(2));
  if (air) {
    const b = newBird();
    const dots: [number, number][] = [];
    let flying = 0;
    const seen: Record<string, number> = {};
    let steps = 0;
    for (const input of air.inputs) {
      for (let i = 0; i < HOLD; i++) {
        if (steps++ % 4 === 0) {
          dots.push([Number(b.x.toFixed(2)), Number(b.y.toFixed(2))]);
          flying += b.mode === 'fly' ? 1 : 0;
        }
        const events = step(b, input, t, DT, STRETCH);
        events.forEach(e => { seen[e] = (seen[e] ?? 0) + 1; });
        if (events.includes('lap')) {
          break;
        }
      }
    }
    console.log(seen, 'highest', Math.max(...dots.map(d => d[1])), 'share flying', (flying / dots.length).toFixed(2));
    writeFileSync(new URL('../src/expert.ts', import.meta.url),
      `// Made by playtest/expert.ts. The path of a near-perfect run of the test stretch, 60 points a second.\nexport const EXPERT: readonly (readonly [x: number, y: number])[] = ${JSON.stringify(dots)};\n`);
  }
}
