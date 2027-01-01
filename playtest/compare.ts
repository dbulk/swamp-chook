// Plays your recorded runs again and says how they went. `npm run runs` reads playtest/runs/, and `npm run runs dave` Dave's first ones.
import { defaults } from '../src/tuning.ts';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { unpack, type Recording } from '../src/recorder.ts';
import { COURSES, STRETCH } from '../src/world.ts';
import { mean, Measure, median, newBird, timing } from './measure.ts';

const folder = new URL(`./${process.argv[2] ?? 'runs'}/`, import.meta.url);
const files = existsSync(folder) ? readdirSync(folder).filter(f => f.endsWith('.json')).sort() : [];
const done: { run: Recording; m: Measure }[] = [];
for (const file of files) {
  const run = JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Recording;
  const course = COURSES.find(c => c.name === run.course);
  if (!course) {
    continue;
  }
  const b = { ...newBird(), ...run.start };
  const m = new Measure();
  for (const [keys, steps] of run.inputs) {
    const input = unpack(keys);
    for (let i = 0; i < steps; i++) {
      m.step(b, input, { ...defaults(), ...run.tuning }, course);
    }
  }
  const same = Math.hypot(b.x - run.end.x, b.y - run.end.y) < 0.001;
  console.log(file.slice(0, 19), run.course.padEnd(12), run.finished ? 'finished' : `quit at ${b.x.toFixed(0)}`.padEnd(8), `${m.seconds.toFixed(1)}s`,
    `falls ${m.counts.fell ?? 0}`, `hits ${m.counts.hit ?? 0}`, `flying ${(100 * m.flying / m.seconds).toFixed(0)}%`,
    `perfect ${m.counts.boost ?? 0}/${m.pulls.length}`, run.tuning.gameSpeed < 1 ? 'slow motion' : '', same ? '' : 'DID NOT REPLAY THE SAME');
  if (same && course === STRETCH && run.tuning.gameSpeed === 1) {
    done.push({ run, m });
  }
}
const pulls = done.flatMap(d => d.m.pulls);
const finished = done.filter(d => d.run.finished).map(d => d.m.seconds);
if (done.length > 0) {
  console.log(`\n${done.length} runs, ${finished.length} finished, median ${median(finished).toFixed(1)}, best ${Math.min(...finished).toFixed(1)}`);
  console.log(`pulls: ${pulls.length}, off by ${(timing(pulls) * 1000).toFixed(0)}ms, usually ${(mean(pulls.filter(p => Math.abs(p) < 0.3)) * 1000).toFixed(0)}ms from the middle (minus is early)`);
  console.log('trouble at', done.flatMap(d => d.m.trouble).map(x => x.toFixed(0)).join(' ') || 'nowhere');
} else {
  console.log('No runs of the test stretch at full speed yet');
}
