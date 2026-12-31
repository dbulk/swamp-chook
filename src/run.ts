import { newBird, step, type Bird, type Happening, type Input } from './bird.ts';
import type { Random } from './random.ts';
import type { Tuning } from './tuning.ts';
import { chase, newThief, type Thief } from './thief.ts';
import type { Course } from './world.ts';

export type Dot = readonly [x: number, y: number, mode: Bird['mode']];
export type Medal = 'gold' | 'silver' | 'bronze';

export const SAMPLE = 4; // steps between dots on a trail
export const PERFECT = 0.012; // seconds off that a pull can be
const PAUSE = 1.6; // seconds to take in how a chase ended before the next try
const SHORTEST = 60; // dots in a trail worth keeping

export interface Finish {
  caught?: boolean; // in a chase
  far?: number; // how much of the way the thief had got, from 0 to 1
  time: number;
  medal: Medal | undefined;
  best: boolean;
}

/** For how far the thief had got when it was caught, from 0 to 1 */
export const catchMedal = (far: number): Medal => far <= 0.4 ? 'gold' : far <= 0.6 ? 'silver' : 'bronze';

export interface Moment { time: number; x: number; y: number; speed: number; thiefX: number; thiefY: number; thiefSpeed: number }

/** A chase from start to end, to look back on */
export interface Report {
  course: Course;
  moments: Moment[];
  marks: { what: Happening; moment: number; x: number; y: number }[]; // what happened, and in which moment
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
  last: Finish | undefined; // the same for a chase, kept into the next try
  finished: Finish | undefined; // how the last lap went
  thief: Thief | undefined;
  report: Report | undefined; // of the last chase that ended
  private now: Report;
  over = 0; // time left of a chase that has ended
  counted = true; // false for a lap that wasn't run properly from its start
  perfect = 0; // pulls timed right this lap, out of all of them
  pulls = 0;
  falls = 0;
  /** Called as a lap ends, or is given up. The next one may begin with a running start. */
  onEnd: ((finished: boolean) => void) | undefined;
  onBegin: (() => void) | undefined;
  readonly course: Course;
  private readonly tuning: Tuning;
  private readonly random: Random;

  constructor (course: Course, tuning: Tuning, random: Random = Math.random) {
    this.random = random;
    this.course = course;
    this.now = { course, moments: [], marks: [] };
    this.tuning = tuning;
    this.thief = course.chase && newThief(tuning, this.seed());
  }

  private seed (): number {
    return Math.floor(this.random() * 2 ** 31);
  }

  get time (): number {
    return this.bird.clock;
  }

  restart (): void {
    this.onEnd?.(false);
    this.bird = newBird();
    this.finished = undefined;
    this.over = 0;
    this.thief = this.course.chase && newThief(this.tuning, this.seed());
    this.beginLap();
  }

  step (input: Input, dt: number): Happening[] {
    const { x: from, y: high, clock } = this.bird;
    const events = step(this.bird, input, this.tuning, dt, this.course);
    for (const event of events) {
      if (event === 'boost' && Math.abs(this.bird.off) <= PERFECT) {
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
    if (this.over > 0) {
      this.over -= dt;
      if (this.over <= 0) {
        this.restart();
        return [...events, 'again'];
      }
    } else if (this.course.chase && this.thief) {
      const outcome = chase(this.thief, this.bird, this.tuning, dt, this.course, this.course.chase);
      if (outcome) {
        events.push(outcome);
      }
      for (const what of events) {
        this.now.marks.push({ what, moment: this.now.moments.length, x: from, y: high });
      }
      const ended = outcome === 'caught' || outcome === 'escaped';
      if (ended || this.steps % (SAMPLE * 2) === 0) {
        const { x, y, vx, vy } = this.bird;
        this.now.moments.push({
          time: this.time, x, y, speed: Math.hypot(vx, vy), thiefX: this.thief.x, thiefY: this.thief.y, thiefSpeed: this.thief.speed
        });
      }
      if (ended) {
        this.endChase(outcome === 'caught', this.thief.x / this.course.chase.den);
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

  private endChase (caught: boolean, far: number): void {
    const { time } = this;
    const best = caught && this.counted && (!this.best || time < this.best.time);
    if (best) {
      this.best = { time, dots: this.trail };
    }
    this.finished = this.last = { time, medal: caught ? catchMedal(far) : undefined, best, caught, far };
    this.report = this.now;
    this.over = PAUSE;
    this.onEnd?.(caught);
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
    this.now = { course: this.course, moments: [], marks: [] };
    this.steps = this.perfect = this.pulls = this.falls = 0;
    this.counted = true;
    this.onBegin?.();
  }
}
