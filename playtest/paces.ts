// Works out how fast each thief goes at each point of its level, and writes src/paces.ts. Run it again whenever a course changes: `npm run paces`, or `npm run paces 8` for only the ninth level
//
// What's chosen is the chance that someone has caught it by each point: next to nothing early on, climbing steeply to the end.
// Simulated people race each course alone, and the thief is put just far enough ahead at each point for that many of them to have caught it.
// So slow and quick stretches are allowed for. Then real races against it set how much it tires, for the difficulty the level should have.
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, Worker, workerData, parentPort } from 'node:worker_threads';
import { CHASES } from '../src/levels.ts';
import { PACES, STRIDE } from '../src/paces.ts';
import { defaults } from '../src/tuning.ts';
import type { Chase, Course } from '../src/world.ts';
import { attempt, TEN } from './people.ts';
import { TARGET } from './targets.ts';

const BOTS = [4, 5, 6, 7]; // the middle and the good, whose chances matter most
const SKILL = [0, 0, 1, 2.2, 3.5, 4.7, 6.2, 7.3, 8.1, 8.3]; // how good each bot is, as difficulty.ts measured them
const STEEP = 5; // how sharply the chance climbs
const ALONE = 40;
const QUICK = 27; // the fastest it ever goes, and the slowest, in blocks a second
const SLOW = 7;
const SPARE = 2.5; // seconds more it's ahead at the start, as each dodge costs it ground
const START = 14; // where it sets off from
const chance = (x: number): number => 1 / (1 + Math.exp(-x));
const goal = (level: number): number => BOTS.reduce((sum, bot) => sum + chance(SKILL[bot] - TARGET[level]), 0) / BOTS.length;

/** When each of them gets to each point, with nobody to chase */
function alone (course: Course): number[][] {
  const empty = { ...course, chase: { ...course.chase as Chase, line: [[-1e6, 500], [1e9, 500]] as const, den: 1e9, forks: [] } };
  return BOTS.flatMap((bot) => Array.from({ length: ALONE }, (_, i) => {
    const at: number[] = [];
    attempt(TEN[bot], defaults(), { ...empty, name: '' }, 20000 + i, 300, (b) => {
      while (b.laps === 0 && at.length <= b.x / STRIDE) {
        at.push(b.time);
      }
    });
    return at;
  }));
}

function work (level: number): { level: number; tired: number; paces: number[]; won: number; early: number } {
  const course = CHASES[level];
  const chase = course.chase as Chase;
  const win = goal(level);
  const end = Math.ceil(chase.den / STRIDE);
  const everyone = alone(course);
  const due = (g: number): number => win * everyone.length * (Math.exp(STEEP * g / end) - 1) / (Math.exp(STEEP) - 1);
  const times = [0];
  let left = everyone;
  for (let g = 1; g <= end; g++) {
    const caught = everyone.length - left.length;
    const arrive = left.map((at) => at[g] ?? 999).sort((a, b) => a - b);
    const more = Math.max(0, Math.floor(due(g) - caught));
    const ready = (more === 0 ? arrive[0] - 0.3 : (arrive[more - 1] + arrive[more]) / 2) - SPARE * (1 - g / end) ** 1.5;
    const far = g === 1 ? STRIDE - START : STRIDE;
    times.push(Math.max(times[g - 1] + far / QUICK, Math.min(times[g - 1] + far / SLOW, ready)));
    left = left.filter((at) => (at[g] ?? 999) > times[g]);
  }
  /** With so many seconds lost by the end, nearly all of them late on */
  const paced = (tired: number): number[] => {
    const speeds = times.slice(1).map((time, i) => {
      const far = i === 0 ? STRIDE - START : STRIDE;
      return Math.max(SLOW, Math.min(QUICK, far / Math.max(0.1, time - times[i] + tired * (((i + 1) / end) ** 3 - (i / end) ** 3))));
    });
    return speeds.map((v, i) => Math.round((2 * v + (speeds[i - 1] ?? v) + (speeds[i + 1] ?? v)) / 4 * 10) / 10);
  };
  const races = (tired: number, from: number, count: number): { won: number; early: number } => {
    const paces = paced(tired);
    let won = 0;
    let early = 0;
    for (const bot of BOTS) {
      for (let i = 0; i < count; i++) {
        const outcome = attempt(TEN[bot], defaults(), { ...course, name: 'paced' }, from + i, undefined, undefined, paces);
        won += Number(outcome.won);
        early += Number(outcome.won && outcome.far < 0.4);
      }
    }
    return { won: won / count / BOTS.length, early: early / count / BOTS.length };
  };
  let [low, high] = [-15, 25];
  for (let i = 0; i < 6; i++) {
    const middle = (low + high) / 2;
    [low, high] = races(middle, 1, 14).won > win ? [low, middle] : [middle, high];
  }
  const tired = (low + high) / 2;
  return { level, tired, paces: paced(tired), ...races(tired, 9000, 25) };
}

if (!isMainThread) {
  for (const level of workerData as number[]) {
    parentPort?.postMessage(work(level));
  }
} else {
  const levels = process.argv[2] ? process.argv[2].split(',').map(Number) : CHASES.slice(0, 10).map((_, i) => i);
  const crew = Math.max(1, availableParallelism() - 1);
  const done: ReturnType<typeof work>[] = [];
  await Promise.all(Array.from({ length: crew }, (_, k) => new Promise((ready, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: levels.filter((_, i) => i % crew === k) });
    worker.on('message', (result: ReturnType<typeof work>) => done.push(result));
    worker.on('error', fail);
    worker.on('exit', ready);
  })));
  done.sort((a, b) => a.level - b.level);
  for (const { level, tired, paces, won, early } of done) {
    console.log(CHASES[level].name.padEnd(15), `wins ${(100 * won).toFixed(0)}% for ${(100 * goal(level)).toFixed(0)}%, before 40% of the way ${(100 * early).toFixed(0)}%, ${tired.toFixed(1)}s to tire, paces ${paces.map((p) => p.toFixed(0)).join(' ')}`);
  }
  const file = new URL('../src/paces.ts', import.meta.url);
  const text = readFileSync(file, 'utf8');
  const rows = CHASES.slice(0, 10).map(({ name }, i) => `  ${/^\w+$/.test(name) ? name : `'${name}'`}: [${(done.find(({ level }) => level === i)?.paces ?? PACES[name] ?? []).join(', ')}]`);
  writeFileSync(file, `${text.slice(0, text.indexOf('= {') + 3)}\n${rows.join(',\n')}\n};\n`);
}
