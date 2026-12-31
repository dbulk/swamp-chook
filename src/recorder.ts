import type { Bird, Input } from './bird.ts';
import type { Tuning } from './tuning.ts';

/** Everything needed to play a run again exactly. */
export interface Recording {
  course: string;
  finished: boolean;
  tuning: Tuning;
  start: Bird;
  seed?: number; // the thief's, if there was one
  inputs: [keys: number, steps: number][];
  end: { x: number; y: number };
}

const KEYS = [['left', 1], ['right', 2], ['up', 4], ['down', 8], ['jump', 32]] as const; // 16 was a run key, in older recordings
export const pack = (input: Input): number => KEYS.reduce((sum, [key, bit]) => sum + (input[key] ? bit : 0), 0);
export const unpack = (keys: number): Input =>
  Object.fromEntries(KEYS.map(([key, bit]) => [key, (keys & bit) !== 0])) as unknown as Input;

export class Recorder {
  private start: Bird | undefined;
  private seed: number | undefined;
  private tuning = '';
  private inputs: [number, number][] = [];
  private steps = 0;

  begin (bird: Bird, tuning: Tuning, seed?: number): void {
    this.seed = seed;
    this.start = { ...bird };
    this.tuning = JSON.stringify(tuning);
    this.inputs = [];
    this.steps = 0;
  }

  add (input: Input): void {
    const keys = pack(input);
    const last = this.inputs.at(-1);
    if (last?.[0] === keys) {
      last[1]++;
    } else {
      this.inputs.push([keys, 1]);
    }
    this.steps++;
  }

  /** Sends the run to be saved, unless it was very short or the sliders moved during it. */
  end (course: string, bird: Bird, tuning: Tuning, finished: boolean): void {
    if (this.start && this.steps > 3 * 240 && JSON.stringify(tuning) === this.tuning) {
      const run: Recording = {
        course, finished, tuning: { ...tuning }, start: this.start, seed: this.seed, inputs: this.inputs, end: { x: bird.x, y: bird.y }
      };
      navigator.sendBeacon('/save-run', JSON.stringify(run));
    }
    this.start = undefined;
  }
}
