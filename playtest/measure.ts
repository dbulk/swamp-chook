import { newBird, step, type Bird, type Happening, type Input } from '../src/bird.ts';
import type { Tuning } from '../src/tuning.ts';
import type { Course } from '../src/world.ts';

export const DT = 1 / 240;

/** What a run was like, in things that change as a player gets better. */
export class Measure {
  seconds = 0;
  flying = 0; // seconds with wings out or climbing
  counts: Partial<Record<Happening, number>> = {};
  pulls: number[] = []; // seconds each pull was after the middle of its window; early is negative
  trouble: number[] = []; // where it fell or was hit

  /** Steps the bird, and notes what happened. */
  step (b: Bird, input: Input, t: Tuning, course: Course): Happening[] {
    const { x, vy, y, diveTop, ripe, mode } = b;
    const events = step(b, input, t, DT, course);
    this.seconds += DT;
    this.flying += mode === 'fly' || mode === 'climb' ? DT : 0;
    for (const event of events) {
      this.counts[event] = (this.counts[event] ?? 0) + 1;
      if (event === 'boost' || event === 'mistimed') {
        const since = ripe >= 0 ? ripe : -(t.boostDepth - (diveTop - y)) / Math.max(1, -vy);
        this.pulls.push(since - t.boostWindow / 2);
      }
      if (event === 'fell' || event === 'hit') {
        this.trouble.push(x);
      }
    }
    return events;
  }
}

/** How far out the timing is, over the pulls that were meant to hit the window. */
export const timing = (pulls: number[]): number => spread(pulls.filter(p => Math.abs(p) < 0.3));

export const mean = (all: number[]): number => all.reduce((a, b) => a + b, 0) / Math.max(1, all.length);
export const spread = (all: number[]): number => Math.sqrt(mean(all.map(v => (v - mean(all)) ** 2)));
export const median = (all: number[]): number => [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)] ?? NaN;
export { newBird };
