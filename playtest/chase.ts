// Where simulated players of different skill catch the thief, and how soon a perfect one could.
// Run with node: `npm run chase [runs of each] [quick] [level ...] [slider=value ...]`: quick leaves out the clumsiest and the slow search.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { newBird, step, type Bird, type Input } from '../src/bird.ts';
import { chase, newThief, type Thief } from '../src/thief.ts';
import { defaults, type Tuning } from '../src/tuning.ts';
import { CHASES } from '../src/levels.ts';
import type { Chase, Course } from '../src/world.ts';
import { DT, mean, median } from './measure.ts';
import { PLAYERS, playRun, RUNNER, type Skill } from './player.ts';

const CAST: Record<string, Skill> = { ...PLAYERS, runner: RUNNER };
type Job = { name: string; level: number; skill?: Skill; fly?: boolean; seed: number; t: Tuning };
interface Result { name: string; level: number; caught: boolean; far: number; seconds: number; falls: number; hits: number; dodges: number; gap: number; ways: string }

function play ({ name, level, skill, seed, t }: Job & { skill: Skill }): Result {
  const course: Course = CHASES[level];
  const rules = course.chase as Chase;
  const thief = newThief(t, seed * 7919);
  const gaps: number[] = [];
  let caught = false;
  let dodges = 0;
  let ways = '';
  let seen = { x: thief.x, y: thief.y, speed: 0 }; // where it was a moment ago, as people take time to react
  const past: typeof seen[] = [];
  const { measure } = playRun(skill, t, course, seed, 110, (b) => {
    const { fork } = thief;
    const outcome = chase(thief, b, t, DT, course, rules);
    ways += thief.fork > fork ? thief.way : '';
    dodges += Number(outcome === 'jink');
    gaps.push(thief.x - b.x);
    past.push({ x: thief.x, y: thief.y, speed: thief.speed });
    seen = past.length > skill.reaction / DT ? past.shift() ?? seen : past[0];
    caught = outcome === 'caught';
    return caught || outcome === 'escaped';
  }, () => ({ ...seen, x: seen.x + seen.speed * skill.reaction }));
  const { seconds, counts } = measure;
  return { name, level, caught, far: thief.x / rules.den, seconds, falls: counts.fell ?? 0, hits: counts.hit ?? 0, dodges, gap: median(gaps), ways };
}

/** Searches for the soonest catch, against a thief that reacts to every try. It can't prove there's none sooner. */
function perfect ({ name, level, fly, t }: Job, width: number): Result {
  const course: Course = CHASES[level];
  const rules = course.chase as Chase;
  const HOLD = 12;
  const make = (keys: string): Input =>
    ({ left: false, right: keys.includes('r'), up: keys.includes('u'), down: keys.includes('d'), jump: keys.includes('j') });
  const choices = ['r', 'rj', 'j', 'jd', 'ju', ''].map(make);
  let beam: { b: Bird; thief: Thief }[] = [{ b: newBird(), thief: newThief(t, 7919) }];
  let furthest = 0;
  for (let turn = 1; beam.length > 0; turn++) {
    const best = new Map<string, [number, typeof beam[number]]>();
    for (const node of beam) {
      for (const input of choices) {
        const b = { ...node.b };
        const thief = { ...node.thief };
        let bad = false;
        for (let i = 0; i < HOLD && !bad; i++) {
          const events = step(b, input, t, DT, course);
          const outcome = chase(thief, b, t, DT, course, rules);
          if (outcome === 'caught') {
            return { name, level, caught: true, far: thief.x / rules.den, seconds: turn * HOLD * DT, falls: 0, hits: 0, dodges: 0, gap: 0, ways: '' };
          }
          bad = outcome === 'escaped' || events.includes('fell') || events.includes('hit') || (!fly && b.flight);
        }
        if (bad) {
          continue;
        }
        furthest = Math.max(furthest, thief.x);
        const energy = (b.vx * b.vx + b.vy * b.vy) / (2 * t.flyGravity) + b.y;
        const gap = thief.x - b.x;
        const score = -Math.max(gap, -gap * 3) - (Math.abs(gap) < 6 ? Math.abs(thief.y - b.y) : 0) + (fly ? energy * 0.8 : 0) + b.meter * 3;
        const key = [b.x, b.y * 2, b.vx / 3, b.vy / 4, b.meter * 3, thief.x].map(Math.round).join() + b.mode + b.held + b.pulling + b.stalled;
        const old = best.get(key);
        if (!old || score > old[0]) {
          best.set(key, [score, { b, thief }]);
        }
      }
    }
    beam = [...best.values()].sort((a, z) => z[0] - a[0]).slice(0, width).map(v => v[1]);
  }
  return { name, level, caught: false, far: furthest / rules.den, seconds: 0, falls: 0, hits: 0, dodges: 0, gap: 0, ways: '' };
}

if (!isMainThread) {
  for (const job of workerData as Job[]) {
    parentPort?.postMessage(job.skill ? play({ ...job, skill: job.skill }) : perfect(job, 250));
  }
} else {
  const t = defaults();
  for (const [key, value] of process.argv.slice(3).filter(word => word.includes('=')).map(change => change.split('='))) {
    if (!(key in t)) {
      throw new Error(`There's no slider ${key}`);
    }
    t[key as keyof Tuning] = Number(value);
  }
  const each = Number(process.argv[2] ?? 8);
  const quick = process.argv.includes('quick');
  const cast = Object.entries(CAST).filter(([name]) => !quick || name !== 'first go');
  const asked = CHASES.filter(({ name }) => process.argv.includes(name.toLowerCase()));
  const jobs: Job[] = CHASES.flatMap((course, level): Job[] => asked.length > 0 && !asked.includes(course) ? [] : [
    ...quick ? [] : [{ name: 'perfect', level, fly: true, seed: 0, t }],
    ...cast.flatMap(([name, skill]) => Array.from({ length: each }, (_, i) => ({ name, level, skill, seed: i + 1, t })))
  ]);
  const crew = Math.max(1, availableParallelism() - 1);
  const results: Result[] = [];
  await Promise.all(Array.from({ length: crew }, (_, i) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % crew === i) });
    worker.on('message', (r: Result) => results.push(r));
    worker.on('error', fail);
    worker.on('exit', done);
  })));
  const percent = (share: number): string => `${(100 * share).toFixed(0)}%`;
  for (const [level, { name: title }] of CHASES.entries()) {
    if (!jobs.some(job => job.level === level)) {
      continue;
    }
    console.log(`\n${title}`);
    for (const name of new Set(jobs.map(job => job.name))) {
      const mine = results.filter(r => r.name === name && r.level === level);
      const won = mine.filter(r => r.caught);
      console.log(' ', name.padEnd(9), `caught ${won.length}/${mine.length}, ${won.length > 0 ? `about ${(mine.length / won.length).toFixed(1)} tries` : 'no idea how many tries'}`.padEnd(38),
        won.length > 0 ? `at ${percent(median(won.map(r => r.far)))} (${won.map(r => (100 * r.far).toFixed(0)).sort().join(' ')}) after ${median(won.map(r => r.seconds)).toFixed(0)}s` : '',
        name in CAST ? `| dodged ${mean(mine.map(r => r.dodges)).toFixed(1)}, ${median(mine.map(r => r.gap)).toFixed(0)} behind, ${median(mine.map(r => r.seconds)).toFixed(0)}s, falls ${mean(mine.map(r => r.falls)).toFixed(1)}, hits ${mean(mine.map(r => r.hits)).toFixed(1)}` : '');
    }
  }
}
