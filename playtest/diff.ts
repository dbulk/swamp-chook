// Where your finished runs lose time to the expert ghost, and how you fly. Run with node, and `dave` for Dave's first ones.
import { defaults } from '../src/tuning.ts';
import { readdirSync, readFileSync } from 'node:fs';
import { EXPERT } from '../src/expert.ts';
import { unpack, type Recording } from '../src/recorder.ts';
import { STRETCH } from '../src/world.ts';
import { Measure, median, newBird } from './measure.ts';

const folder = new URL(`./${process.argv[2] ?? 'runs'}/`, import.meta.url);
const SIZE = 38;
const N = STRETCH.length / SIZE;
const f = (n: number, d = 2): string => n.toFixed(d).padStart(6);
const expert = Array.from({ length: N }, (_, i) => EXPERT.filter(d => Math.floor(d[0] / SIZE) === i).length / 60);
const all: number[][] = [];
const fly: number[][] = [];
for (const file of readdirSync(folder).sort()) {
  const run = JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Recording;
  if (!run.finished || run.course !== STRETCH.name) {
    continue;
  }
  const b = { ...newBird(), ...run.start };
  const m = new Measure();
  const spent = Array<number>(N).fill(0);
  const flown = Array<number>(N).fill(0);
  const s = { glide: 0, down: 0, up: 0, stall: 0, landSpeed: [] as number[], top: 0, walk: 0, dives: 0, depth: [] as number[], idle: 0 };
  let wasDown = false;
  let topY = 0;
  for (const [keys, steps] of run.inputs) {
    const input = unpack(keys);
    for (let i = 0; i < steps; i++) {
      const at = Math.min(N - 1, Math.floor(b.x / SIZE));
      spent[at] += 1 / 240;
      flown[at] += b.mode === 'fly' || b.mode === 'climb' ? 1 / 240 : 0;
      if (b.mode === 'fly') {
        s.stall += b.stalled ? 1 / 240 : 0;
        s.down += input.down ? 1 / 240 : 0;
        s.up += input.up || input.left ? 1 / 240 : 0;
        s.glide += !input.down && !input.up && !input.left ? 1 / 240 : 0;
        if (input.down && !wasDown) { s.dives++; topY = b.y; }
        if (!input.down && wasDown) { s.depth.push(topY - b.y); }
      }
      wasDown = input.down && b.mode === 'fly';
      s.top = Math.max(s.top, b.y);
      s.walk += b.mode === 'ground' && Math.abs(b.vx) < 14 ? 1 / 240 : 0;
      m.step(b, input, { ...defaults(), ...run.tuning }, STRETCH);
    }
  }
  all.push(spent);
  fly.push(flown);
  console.log(f(m.seconds, 1), 's  takeoffs', m.counts.takeoff ?? 0, ' jumps', m.counts.jump ?? 0, ' bounces', m.counts.bounce ?? 0, ' sloppy', m.counts.sloppy ?? 0, ' clean', m.counts.clean ?? 0,
    ' gliding', f(s.glide, 1), ' down held', f(s.down, 1), ' up held', f(s.up, 1), ' stalled', f(s.stall, 1), ' dives', s.dives, ' depth', s.depth.map(d => d.toFixed(1)).join(','),
    ' highest', f(s.top, 0), ' below run speed on ground', f(s.walk, 1), ' pulls(ms)', m.pulls.map(p => (p * 1000).toFixed(0)).join(','));
}
console.log('\nblocks       you    best  expert    lost   you fly');
for (let i = 0; i < N; i++) {
  const mine = median(all.map(r => r[i]));
  console.log(`${i * SIZE}-${(i + 1) * SIZE}`.padEnd(8), f(mine), f(Math.min(...all.map(r => r[i]))), f(expert[i]), f(mine - expert[i]), f(100 * median(fly.map((r, k) => r[i] / all[k][i])), 0) + '%');
}
console.log('best of every part added up', f(expert.reduce((sum, _, i) => sum + Math.min(...all.map(r => r[i])), 0), 1));
