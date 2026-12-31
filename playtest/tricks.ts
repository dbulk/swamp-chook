// What each trick is worth: players with equally good hands, who know about swoops, clean landings, both or neither.
// Run with node: `npm run tricks [level] [runs of each] [slider=value ...]`. Each run is raced against the thief at several speeds.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { newBird, type Bird } from '../src/bird.ts';
import { CHASES } from '../src/levels.ts';
import { chase, newThief } from '../src/thief.ts';
import { defaults, type Tuning } from '../src/tuning.ts';
import type { Chase, Course } from '../src/world.ts';
import { DT, mean, median } from './measure.ts';
import { playRun, TRICKS } from './player.ts';

interface Job { name: string; level: number; seed: number; t: Tuning }
interface Result { name: string; path: number[]; boosts: number; clean: number; sloppy: number; falls: number }
const EVERY = 24; // steps between places kept
const THIEVES = 12;

/** Where the thief is all the way through its race, with nobody after it */
function flee (course: Course, rules: Chase, t: Tuning, seed: number): number[] {
  const thief = newThief(t, seed * 7919);
  const nobody: Bird = { ...newBird(), y: 90 };
  const path: number[] = [];
  for (let i = 0; chase(thief, nobody, t, DT, course, rules) !== 'escaped'; i++) {
    if (i % EVERY === 0) {
      path.push(thief.x);
    }
  }
  return path;
}

if (!isMainThread) {
  for (const { name, level, seed, t } of workerData as Job[]) {
    const course: Course = CHASES[level];
    const path: number[] = [];
    let i = 0;
    const { measure: { counts } } = playRun(TRICKS[name], t, course, seed, 75, (b) => {
      if (i++ % EVERY === 0) {
        path.push(b.x);
      }
      return b.x >= (course.chase?.den ?? course.length);
    });
    parentPort?.postMessage({ name, path, boosts: counts.boost ?? 0, clean: counts.clean ?? 0, sloppy: counts.sloppy ?? 0, falls: counts.fell ?? 0 });
  }
} else {
  const words = process.argv.slice(2);
  const level = Math.max(0, CHASES.findIndex(({ name }) => words.includes(name.toLowerCase())));
  const each = Number(words.find(word => /^\d+$/.test(word)) ?? 8);
  const t = defaults();
  for (const [key, value] of words.filter(word => word.includes('=')).map(word => word.split('='))) {
    if (!(key in t)) {
      throw new Error(`There's no slider ${key}`);
    }
    t[key as keyof Tuning] = Number(value);
  }
  const jobs: Job[] = Array.from({ length: each }, (_, i) => Object.keys(TRICKS).map(name => ({ name, level, seed: i + 1, t }))).flat();
  const crew = Math.max(1, availableParallelism() - 1);
  const results: Result[] = [];
  await Promise.all(Array.from({ length: crew }, (_, i) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % crew === i) });
    worker.on('message', (r: Result) => results.push(r));
    worker.on('error', fail);
    worker.on('exit', done);
  })));
  const course: Course = CHASES[level];
  const rules = course.chase as Chase;
  console.log(course.name, words.filter(word => word.includes('=')).join(' '));
  for (const name of Object.keys(TRICKS)) {
    const mine = results.filter(r => r.name === name);
    const about = (what: 'boosts' | 'clean' | 'sloppy' | 'falls'): string => mean(mine.map(r => r[what])).toFixed(1);
    console.log(' ', name.padEnd(9), `${(median(mine.map(r => r.path.length)) * EVERY * DT).toFixed(0)}s, swoops ${about('boosts')}, landings ${about('clean')} clean ${about('sloppy')} rough, falls ${about('falls')}`);
  }
  for (const faster of [-0.4, 0, 0.4, 0.8, 1.2, 1.6, 2]) {
    const thieves = Array.from({ length: THIEVES }, (_, seed) => flee(course, { ...rules, speed: rules.speed + faster }, t, seed + 1));
    console.log(' ', `thief ${(rules.speed + faster).toFixed(1)}`, Object.keys(TRICKS).map((name) => {
      const races = results.filter(r => r.name === name).flatMap(({ path }) => thieves.map((thief) => {
        const level = thief.findIndex((x, i) => x - (path[i] ?? 0) < 1);
        return level < 0 ? undefined : thief[level] / rules.den;
      }));
      const level = races.filter(far => far !== undefined);
      return `${name} ${(100 * level.length / races.length).toFixed(0)}%${level.length > 0 ? ` at ${(100 * median(level)).toFixed(0)}` : ''}`.padEnd(22);
    }).join(''));
  }
}
