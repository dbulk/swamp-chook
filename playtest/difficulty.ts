// Scores how hard each level is, on the same scale as how good ten simulated people are.
// Run with node: `npm run difficulty [races for each bot and speed] [set]`
// With `set`, it changes src/paces.ts to the speeds that meet the targets. Do that after `npm run paces`, which only gets near them.
//
// The model (Rasch's, as used for exams):   log odds of winning = skill of the player - difficulty of the level
// so a player whose skill equals a level's difficulty wins half the time, one point more is 73%, two 88% and three 95%.
// A level's difficulty depends on its thief:   difficulty = D + S * (how much quicker than now, as a share)
// Skills, D and S are fitted together, to the races of every bot on every level at several speeds.
// How fast each thief goes where comes from `npm run paces`. This checks the result, and that few people win early.
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { CHASES } from '../src/levels.ts';
import { PACES } from '../src/paces.ts';
import { defaults } from '../src/tuning.ts';
import type { Chase } from '../src/world.ts';
import { allAt, attempt, TEN, type Mastery } from './people.ts';
import { TARGET } from './targets.ts';

interface Job { level: number; who: Mastery; faster: number; races: number; from: number; bot: number; skill: string }
interface Tally extends Job { won: number; far: number; early: number }
const LEVELS = 11; // the ten, and Stoat to compare them with
const FASTER = [-0.15, -0.05, 0.05, 0.15, 0.3];
const SKILLS = ['swoop', 'land', 'skip', 'dodge', 'ride', 'grab'] as const;
const logit = (p: number): number => Math.log(p / (1 - p));
const chance = (x: number): number => 1 / (1 + Math.exp(-x));
const EARLY = 0.4; // of the way
const pacesOf = (level: number): readonly number[] => PACES[CHASES[level].name] ?? [];
const speedOf = (level: number): number => pacesOf(level).length > 0 // on average, over the time it takes
  ? pacesOf(level).length / pacesOf(level).reduce((sum, v) => sum + 1 / v, 0)
  : (CHASES[level].chase as Chase).speed;

function race (job: Job): Tally {
  const t = defaults();
  let won = 0;
  let far = 0;
  let early = 0;
  const faster = 1 + job.faster;
  const paces = PACES[CHASES[job.level].name]?.map((v) => v * faster);
  for (let i = 0; i < job.races; i++) {
    const outcome = attempt(job.who, t, CHASES[job.level], job.from + i, speedOf(job.level) * faster, undefined, paces);
    won += Number(outcome.won);
    far += outcome.won ? outcome.far : 0;
    early += Number(outcome.won && outcome.far < EARLY);
  }
  return { ...job, won, far, early };
}

async function raceAll (jobs: Job[]): Promise<Tally[]> {
  const crew = Math.max(1, availableParallelism() - 1);
  const all: Tally[] = [];
  await Promise.all(Array.from({ length: crew }, (_, k) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, i) => i % crew === k) });
    worker.on('message', (tally: Tally) => all.push(tally));
    worker.on('error', fail);
    worker.on('exit', done);
  })));
  return all;
}

/** Solves a set of linear equations */
function solve (a: number[][], b: number[]): number[] {
  const m = a.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < m.length; i++) {
    const pivot = m.slice(i).reduce((best, row, k) => Math.abs(row[i]) > Math.abs(m[best][i]) ? i + k : best, i);
    [m[i], m[pivot]] = [m[pivot], m[i]];
    for (let k = 0; k < m.length; k++) {
      const by = k === i ? 0 : m[k][i] / m[i][i];
      for (let j = i; by !== 0 && j <= m.length; j++) {
        m[k][j] -= by * m[i][j];
      }
    }
  }
  return m.map((row, i) => row[m.length] / row[i]);
}

/** The skills, and each level's D and S, that make these results most likely. Newton's method, with a light pull to 0 so that a clean sweep doesn't run off to infinity. */
function fit (tallies: Tally[]): { skill: number[]; base: number[]; steep: number[]; error: number[] } {
  const size = TEN.length + LEVELS * 2;
  let at = new Array<number>(size).fill(0);
  const parts = ({ bot, level, faster }: Tally): [number, number][] => [[bot, 1], [TEN.length + level, -1], [TEN.length + LEVELS + level, -faster * 10]];
  let curve: number[][] = [];
  for (let round = 0; round < 40; round++) {
    const pull = (i: number): number => i === 0 ? 1e6 : 0.02; // the worst bot is always 0
    const slope = at.map((v, i) => -v * pull(i));
    curve = at.map((_, i) => at.map((_, j) => i === j ? pull(i) : 0));
    for (const tally of tallies) {
      const p = chance(parts(tally).reduce((sum, [i, by]) => sum + at[i] * by, 0));
      for (const [i, by] of parts(tally)) {
        slope[i] += by * (tally.won - tally.races * p);
        for (const [j, and] of parts(tally)) {
          curve[i][j] += by * and * tally.races * p * (1 - p);
        }
      }
    }
    const move = solve(curve, slope);
    at = at.map((v, i) => v + Math.max(-1, Math.min(1, move[i])));
  }
  const error = at.map((_, i) => Math.sqrt(solve(curve, at.map((_, j) => Number(i === j)))[i]));
  return {
    skill: at.slice(0, TEN.length),
    base: at.slice(TEN.length, TEN.length + LEVELS),
    steep: at.slice(TEN.length + LEVELS).map((v) => v * 10),
    error: error.slice(TEN.length, TEN.length + LEVELS)
  };
}

if (!isMainThread) {
  for (const job of workerData as Job[]) {
    parentPort?.postMessage(race(job));
  }
} else {
  const races = Number(process.argv[2] ?? 20);
  const levels = Array.from({ length: LEVELS }, (_, i) => i);
  const percent = (p: number): string => `${Math.round(100 * p)}%`.padStart(5);
  const name = (level: number): string => CHASES[level].name.padEnd(15);

  const tallies = await raceAll(levels.flatMap((level) => FASTER.flatMap((faster, k) =>
    TEN.map((who, bot) => ({ level, who, faster, races, from: 1 + k * races, bot, skill: '' })))));
  const { skill, base, steep, error } = fit(tallies);
  const off = tallies.map((r) => Math.abs(r.won / r.races - chance(skill[r.bot] - base[r.level] - steep[r.level] * r.faster)));
  console.log('Skill of each bot: ', skill.map((v) => v.toFixed(1)).join('  '));
  console.log(`The model is out by ${percent(off.reduce((a, b) => a + b) / off.length).trim()} on average. Chance alone would make it about ${percent(
    tallies.reduce((sum, r) => {
      const p = chance(skill[r.bot] - base[r.level] - steep[r.level] * r.faster);
      return sum + 0.8 * Math.sqrt(p * (1 - p) / r.races);
    }, 0) / tallies.length).trim()}`);

  const want = levels.map((level) => level > 9 ? 0 : (TARGET[level] - base[level]) / steep[level]);
  console.log('\nLevel           difficulty now   target   speed now   speed for the target');
  for (const level of levels) {
    console.log(name(level), `${base[level].toFixed(1)} ± ${error[level].toFixed(1)}`.padStart(12), level > 9 ? '' : TARGET[level].toFixed(1).padStart(10), speedOf(level).toFixed(1).padStart(10), level > 9 ? '' : (speedOf(level) * (1 + want[level])).toFixed(2).padStart(14));
  }

  if (process.argv[3] === 'set') {
    const file = new URL('../src/paces.ts', import.meta.url);
    writeFileSync(file, readFileSync(file, 'utf8').split('\n').map((line) => {
      const level = levels.slice(0, 10).find((at) => line.startsWith(`  ${CHASES[at].name}:`) || line.startsWith(`  '${CHASES[at].name}':`));
      return level === undefined ? line : line.replace(/\[.*\]/, `[${pacesOf(level).map((v) => Math.round(v * (1 + want[level]) * 10) / 10).join(', ')}]`);
    }).join('\n'));
  }

  console.log('\nRaced again at those speeds: wins for each bot, worst to best, where the middle ones catch it, and how many of them and of the best three do before 40% of the way');
  const again = await raceAll(levels.slice(0, 10).flatMap((level) => TEN.map((who, bot) => ({ level, who, faster: want[level], races: races * 2, from: 5001, bot, skill: '' }))));
  for (const level of levels.slice(0, 10)) {
    const mine = again.filter((r) => r.level === level).sort((a, b) => a.bot - b.bot);
    const middle = mine.slice(3, 7);
    console.log(name(level), mine.map((r) => percent(r.won / r.races)).join(''), '  ', percent(middle.reduce((s, r) => s + r.far, 0) / Math.max(1, middle.reduce((s, r) => s + r.won, 0))), '  ', ...[middle, mine.slice(7)].map((some) => percent(some.reduce((s, r) => s + r.early, 0) / some.reduce((s, r) => s + r.races, 0))));
  }

  console.log('\nWhat each skill is worth there: points of difficulty it takes off, for someone in the middle who masters only that');
  const half = allAt(0.5);
  const worth = await raceAll(levels.slice(0, 10).flatMap((level) => ['none', ...SKILLS].map((which, bot) =>
    ({ level, who: which === 'none' ? half : { ...half, [which]: 1 }, faster: want[level], races: races * 5, from: 9001, bot, skill: which }))));
  const points = (r?: Tally): number => r ? logit((r.won + 0.5) / (r.races + 1)) : 0;
  console.log(' '.repeat(15), SKILLS.map((which) => which.padStart(7)).join(''));
  for (const level of levels.slice(0, 10)) {
    const find = (which: string): Tally | undefined => worth.find((r) => r.level === level && r.skill === which);
    console.log(name(level), SKILLS.map((which) => (points(find(which)) - points(find('none'))).toFixed(1).padStart(7)).join(''));
  }
}
