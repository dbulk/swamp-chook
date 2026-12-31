// Simulated players of different skill on the test stretch. Run with node: `node test/players.ts [runs of each] [path]`.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { defaults } from '../src/tuning.ts';
import { STRETCH } from '../src/world.ts';
import { mean, median, timing } from './measure.ts';
import { playRun, type Skill } from './player.ts';

export const PLAYERS: Record<string, Skill> = {
  'first go': { reaction: 0.35, shake: 0.12, sight: 0.6 },
  novice: { reaction: 0.3, shake: 0.08, sight: 0.8 },
  regular: { reaction: 0.25, shake: 0.05, sight: 1 },
  skilled: { reaction: 0.2, shake: 0.03, sight: 1.2 },
  expert: { reaction: 0.2, shake: 0.015, sight: 1.5 }
};
type Job = [name: string, skill: Skill, seed: number];
type Result = { name: string; finished: boolean; seconds: number; flying: number; counts: Record<string, number>; pulls: number[]; trouble: number[] };

if (!isMainThread) {
  for (const [name, skill, seed] of workerData as Job[]) {
    const { finished, measure } = playRun(skill, defaults(), STRETCH, seed);
    parentPort?.postMessage({ name, finished, ...measure });
  }
} else if (import.meta.main) {
  const each = Number(process.argv[2] ?? 12);
  // With `path`, a novice who gets better at one thing at a time, to see what matters most.
  const { novice, expert } = PLAYERS;
  const cast: Record<string, Skill> = process.argv[3] !== 'path' ? PLAYERS : {
    novice, '+ timing': { ...novice, shake: expert.shake }, '+ reaction': { ...novice, reaction: expert.reaction },
    '+ sight': { ...novice, sight: expert.sight }, expert
  };
  const jobs: Job[] = Object.entries(cast).flatMap(([name, skill]) => Array.from({ length: each }, (_, i): Job => [name, skill, i + 1]));
  const crew = Math.max(1, availableParallelism() - 1);
  const results: Result[] = [];
  await Promise.all(Array.from({ length: crew }, (_, i) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % crew === i) });
    worker.on('message', (r: Result) => results.push(r));
    worker.on('error', fail);
    worker.on('exit', done);
  })));
  for (const name of Object.keys(cast)) {
    const mine = results.filter(r => r.name === name);
    const times = mine.filter(r => r.finished).map(r => r.seconds);
    const pulls = mine.flatMap(r => r.pulls);
    const count = (event: string): number => mean(mine.map(r => r.counts[event] ?? 0));
    const spots: Record<string, number> = {};
    mine.flatMap(r => r.trouble).forEach(x => { const at = String(Math.round(x / 10) * 10); spots[at] = (spots[at] ?? 0) + 1; });
    console.log(name.padEnd(10), `finished ${times.length}/${mine.length}`, `median ${median(times).toFixed(1)}`, `best ${Math.min(...times).toFixed(1)}`,
      `falls ${count('fell').toFixed(1)}`, `hits ${count('hit').toFixed(1)}`, `flying ${(100 * mean(mine.map(r => r.flying / r.seconds))).toFixed(0)}%`,
      `pulls ${(pulls.length / mine.length).toFixed(1)}`, `perfect ${(100 * mean(mine.map(r => (r.counts.boost ?? 0) / Math.max(1, r.pulls.length)))).toFixed(0)}%`,
      `off by ${(timing(pulls) * 1000).toFixed(0)}ms`,
      'trouble at', Object.entries(spots).sort((a, z) => z[1] - a[1]).slice(0, 4).map(([x, n]) => `${x}:${n}`).join(' '));
  }
}
