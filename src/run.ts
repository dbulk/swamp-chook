import { newBird, step, type Bird, type Happening, type Input } from './bird.ts';
import type { Tuning } from './tuning.ts';
import type { Course } from './world.ts';

export type Dot = readonly [x: number, y: number, mode: Bird['mode']];
export type Medal = 'gold' | 'silver' | 'bronze';

export const SAMPLE = 4; // steps between dots on a trail
const SHORTEST = 60; // dots in a trail worth keeping

export interface Finish {
  time: number;
  medal: Medal | undefined;
  best: boolean;
}

export function medalFor (course: Course, time: number): Medal | undefined {
  const { medals } = course;
  return medals && (['gold', 'silver', 'bronze'] as const).find(medal => time <= medals[medal]);
}

/** One player on one course, lap after lap: the clock, how it's going, and the paths it has left. */
export class Run {
  bird = newBird();
  steps = 0; // of this lap
  trail: Dot[] = [];
  lastTrail: Dot[] = [];
  best: { time: number; dots: Dot[] } | undefined; // the ghost
  finished: Finish | undefined; // how the last lap went
  counted = true; // false for a lap that wasn't run properly from its start
  perfect = 0; // pulls timed right this lap, out of all of them
  pulls = 0;
  falls = 0;
  /** Called as a lap ends, or is given up. The next one may begin with a running start. */
  onEnd: ((finished: boolean) => void) | undefined;
  onBegin: (() => void) | undefined;
  readonly course: Course;
  private readonly tuning: Tuning;

  constructor (course: Course, tuning: Tuning) {
    this.course = course;
    this.tuning = tuning;
  }

  get time (): number {
    return this.bird.clock;
  }

  restart (): void {
    this.onEnd?.(false);
    this.bird = newBird();
    this.finished = undefined;
    this.beginLap();
  }

  step (input: Input, dt: number): Happening[] {
    const { x: from, clock } = this.bird;
    const events = step(this.bird, input, this.tuning, dt, this.course);
    for (const event of events) {
      if (event === 'boost') {
        this.perfect++;
      }
      if (event === 'boost' || event === 'mistimed') {
        this.pulls++;
      }
      if (event === 'fell') {
        this.falls++;
      }
      if (event === 'lap') {
        this.endLap(clock + dt);
      }
    }
    if (this.bird.x - from > this.course.length / 2) { // round the wrong way
      this.counted = false;
      this.trail = [];
    }
    if (this.steps++ % SAMPLE === 0) {
      this.trail.push([this.bird.x, this.bird.y, this.bird.mode]);
    }
    return events;
  }

  private endLap (time: number): void {
    if (this.counted && this.bird.laps > 0) {
      const best = !this.best || time < this.best.time;
      if (best) {
        this.best = { time, dots: this.trail };
      }
      this.finished = { time, medal: medalFor(this.course, time), best };
    }
    this.onEnd?.(true);
    this.beginLap();
  }

  private beginLap (): void {
    if (this.trail.length > SHORTEST) {
      this.lastTrail = this.trail;
    }
    this.trail = [];
    this.steps = this.perfect = this.pulls = this.falls = 0;
    this.counted = true;
    this.onBegin?.();
  }
}
