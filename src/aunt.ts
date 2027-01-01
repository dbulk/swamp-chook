import { ripeness, type Bird, type Happening } from './bird.ts';
import { blend, MIDDLE, Model, SPAN, type Pose } from './model.ts';
import { AUNT, auntSizes, legAt, OPEN, POSES, type PoseName } from './poses.ts';
import type { Tuning } from './tuning.ts';
import { groundAt, type Course } from './world.ts';

const LONG = 0.5; // metres from her breast to her tail, which the size slider sets in blocks
const STRIDE = 1.35; // metres in two steps at full stretch
const PIVOT = 0.27; // metres up, where she tips
const SETTLE = 16; // how quickly one pose turns into the next
const ease = (rate: number, elapsed: number): number => 1 - Math.exp(-rate * elapsed);
const between = (x: number, low: number, high: number): number => Math.min(high, Math.max(low, x));

/** Poses the aunt from what the bird is doing. Nothing here changes how the game plays. */
export class Aunt {
  private readonly model: Model;
  private readonly pose: Pose = POSES.stand.slice();
  private readonly shown: Pose = POSES.stand.slice();
  private open = 0;
  private running = 0; // how much of a run is in her legs, 0 to 1
  private flapping = 0;
  private paddling = 0;
  private planted = 1;
  private stride = 0;
  private tilt = 0;
  private brief: { name: PoseName, left: number } = { name: 'land', left: 0 }; // a pose held for a moment

  constructor () {
    this.model = new Model(AUNT);
  }

  happen (event: Happening): void {
    if (event === 'boost') {
      this.brief = { name: 'pull', left: 0.28 };
    } else if (event === 'clean') {
      this.brief = { name: 'land', left: 0.14 };
    } else if (event === 'sloppy' || event === 'hit') {
      this.brief = { name: 'crash', left: 0.4 };
    } else if (event === 'skip') {
      this.brief = { name: 'pull', left: 0.16 };
    }
  }

  private choose ({ mode, vx, vy, flight, pulling, stalled, angle, x, y }: Bird, course: Course): PoseName {
    if (this.brief.left > 0) {
      return this.brief.name;
    }
    const floor = groundAt(course, x);
    const close = floor !== undefined && vy < 0 && y - floor.y < 1.6 && y - floor.y > -0.2;
    switch (mode) {
      case 'ground': return Math.abs(vx) < 0.6 ? 'stand' : 'run';
      case 'climb': return 'flap';
      case 'skim': return 'flap';
      case 'swim': return 'swim';
      case 'under': return 'under';
      case 'air': return vy > 0 || flight ? 'leap' : 'flap';
      case 'fly': return stalled ? 'stall' : close && angle > -0.6 ? 'land' : pulling ? 'pull' : angle < -0.3 ? 'dive' : 'glide';
    }
  }

  draw (c: CanvasRenderingContext2D, bird: Bird, course: Course, tuning: Tuning, x: number, y: number, scale: number, elapsed: number, tint?: readonly [number, number, number, number]): void {
    const { mode, vx, vy } = bird;
    const { pose, shown } = this;
    this.brief.left -= elapsed;
    const name = this.choose(bird, course);
    const quick = ease(SETTLE, elapsed);
    const metre = tuning.size / LONG; // blocks
    const speed = Math.abs(vx);
    const reach = between(0.35 + speed / 15, 0, 1.1);
    const toward = (from: number, to: number): number => from + (to - from) * quick;
    blend(pose, POSES[name], quick);
    this.open = toward(this.open, OPEN.has(name) ? 1 : 0);
    this.running = toward(this.running, name === 'run' || mode === 'skim' ? reach : 0);
    this.flapping = toward(this.flapping, name === 'flap' ? mode === 'climb' ? 1 : 0.75 : 0);
    this.paddling = toward(this.paddling, mode === 'swim' ? 1 : 0);
    this.planted = toward(this.planted, mode === 'ground' ? 1 : 0);
    this.stride += speed * elapsed / (STRIDE * metre * Math.max(0.4, reach));

    shown.set(pose);
    for (const [side, offset] of [['R', 0], ['L', 0.5]] as const) {
      const leg = legAt(this.stride + offset);
      const paddle = Math.sin(bird.time * 9 + offset * Math.PI * 2) * 24 * this.paddling;
      ['thigh', 'shin', 'tarsus', 'toes'].forEach((bone, i) => AUNT.turn(shown, bone + side, leg[i] * this.running + (i === 0 || i === 2 ? paddle : 0)));
    }
    AUNT.turn(shown, 'neck1', Math.sin(this.stride * Math.PI * 4) * 3 * this.running);
    const beat = bird.time * 34;
    AUNT.turn(shown, 'arm', -Math.sin(beat - 0.5) * 9 * this.flapping, -Math.sin(beat) * 52 * this.flapping);
    AUNT.turn(shown, 'fore', 0, Math.cos(beat) * 9 * this.flapping);
    AUNT.turn(shown, 'hand', 0, Math.cos(beat) * 20 * this.flapping, (Math.sin(beat) - 1) * 8 * this.flapping);
    AUNT.turn(shown, 'hand', 0, ripeness(bird, tuning) ** 2 * Math.sin(bird.time * 130) * 14); // the sign that it's time to pull up

    const tilt = mode === 'fly' ? bird.angle : mode === 'ground' ? bird.slope * bird.facing : between(vy * 0.02, -0.4, 0.4);
    this.tilt += (tilt - this.tilt) * ease(30, elapsed);
    const size = SPAN * metre * scale;
    const picture = this.model.draw(shown, between(Math.ceil(size / 32) * 32, 64, 1024), { sizes: auntSizes(tuning.bold, this.open), planted: this.planted, tint });
    const pivot = (mode === 'ground' ? 0 : PIVOT) * metre * scale;
    c.save();
    c.translate(x, y - pivot);
    c.scale(bird.facing, 1);
    c.rotate(-this.tilt);
    c.drawImage(picture, -size / 2, pivot - MIDDLE * metre * scale - size / 2, size, size);
    c.restore();
  }
}
