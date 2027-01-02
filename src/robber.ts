import type { Bird } from './bird.ts';
import { blend, MIDDLE, Model, SPAN, type Pose, type Skeleton } from './model.ts';
import { crouching, PLAY, type Thief } from './thief.ts';
import type { Tuning } from './tuning.ts';
import { groundAt, poolAt, type Course } from './world.ts';

export type MoveName = 'stand' | 'glance' | 'crouch' | 'leap' | 'skid' | 'caught' | 'cling' | 'dive';

/** What's different from one thief to the next */
export interface Cast {
  skeleton: Skeleton;
  long: number; // metres that the size slider sets in blocks
  stride: number; // blocks from one of its hops to the next, as in KINDS
  cycle: readonly Pose[]; // that hop in four or more, from its highest
  moves: Readonly<Record<Exclude<MoveName, 'cling' | 'dive'>, Pose> & { cling?: Pose, dive?: Pose }>;
  sizes: (bold: number, shown: { egg: boolean, mouth: boolean, curled?: number }) => Record<string, number>;
  colors?: Readonly<Record<string, string>>;
  swim?: { cycle: readonly Pose[], low: number }; // how it goes in water, and how many metres deep
  tumbles?: boolean; // it turns somersaults where it stops to play
  ball?: number; // it can curl up and roll, in a `ball` this far across from its middle, in metres
}

/** Partway through a hop, smoothly through them all */
export function cycleAt (cycle: readonly Pose[], phase: number): Pose {
  const many = cycle.length;
  const at = (phase - Math.floor(phase)) * many;
  const i = Math.floor(at);
  const t = at - i;
  const share = [-0.5 * t + t * t - 0.5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, 0.5 * t + 2 * t * t - 1.5 * t ** 3, -0.5 * t * t + 0.5 * t ** 3];
  const pose = new Float32Array(cycle[0].length);
  [many - 1, 0, 1, 2].forEach((k, n) => { cycle[(i + k) % many].forEach((turn, b) => { pose[b] += turn * share[n]; }); });
  return pose;
}

const SNAP = 26; // how quickly he goes from one pose to the next
const ROLLS = 15.5; // blocks a second that are too quick for short legs
const GLANCES = 2.8; // seconds from one look back to the next
const GLANCE = 1; // and how long it lasts
const ease = (rate: number, elapsed: number): number => 1 - Math.exp(-rate * elapsed);

/** Poses a thief from what the thief is doing. Nothing here changes how the game plays. */
export class Robber {
  private readonly cast: Cast;
  private readonly model: Model;
  private readonly pose: Pose;
  private tilt = 0;
  private curled = 0; // 0 on its feet, 1 in a ball
  private spin = 0; // degrees that has rolled
  private was = 0; // where it was
  private wet = 0; // how far into the water, 0 to 1
  private looking = 0; // how far round his head is, 0 to 1

  constructor (cast: Cast) {
    this.cast = cast;
    this.model = new Model(cast.skeleton);
    this.pose = cast.moves.stand.slice();
  }

  private choose (thief: Thief, caught: boolean, tuning: Tuning): MoveName | 'bound' {
    if (caught) {
      return 'caught';
    }
    if (crouching(thief, tuning)) {
      return 'crouch';
    }
    const into = thief.since - tuning.tell;
    switch (thief.dodge) {
      case 'hop': return into < 0.5 ? 'leap' : 'bound';
      case 'leap': return into < 0.65 ? 'leap' : 'bound';
      case 'feint': return into < 0.3 || into > 0.55 && into < 1.2 ? 'leap' : into < 0.55 ? 'crouch' : 'bound';
      case 'skid': case 'double': return into < 0.35 ? 'skid' : 'bound';
      case 'vault': return into < 0.8 ? 'leap' : 'bound';
      case 'sink': return into < 0.8 ? 'dive' : 'bound';
      case 'soar': return into < 1.1 ? 'leap' : 'bound';
      case 'drop': return into < 0.6 ? 'dive' : 'bound';
      case 'cling': return into < 1.3 ? 'cling' : 'bound';
      default: return 'bound';
    }
  }

  draw (c: CanvasRenderingContext2D, thief: Thief, bird: Bird, course: Course, tuning: Tuning, caught: boolean, x: number, y: number, scale: number, elapsed: number): void {
    const { pose, cast: { skeleton, long, stride, cycle, moves, sizes, colors, ball, swim, tumbles } } = this;
    const name = this.choose(thief, caught, tuning);
    const pool = poolAt(course, thief.x);
    const afloat = swim && pool && Math.abs(thief.base - pool.y) < 0.8 ? swim : undefined;
    this.wet += ((afloat && !caught ? 1 : 0) - this.wet) * ease(16, elapsed);
    const still = name === 'bound' && Math.abs(thief.speed) < 0.5;
    blend(pose, still ? moves.stand : name === 'bound' ? cycleAt(afloat?.cycle ?? cycle, thief.x / stride - 0.5) : moves[name] ?? moves.leap, ease(SNAP, elapsed));
    const glancing = name === 'bound' && thief.x > bird.x && thief.time % GLANCES > GLANCES - GLANCE;
    this.looking += ((glancing ? 1 : 0) - this.looking) * ease(12, elapsed);
    const shown = pose.slice();
    skeleton.shape.bones.forEach((bone, i) => {
      if (/^(neck|head|lip|lid|brow|jaw)/.test(bone)) {
        for (let k = i * 3; k < i * 3 + 3; k++) {
          shown[k] += (moves.glance[k] - shown[k]) * this.looking;
        }
      }
    });
    const ground = groundAt(course, thief.x);
    const slope = ground && thief.y - ground.y < 1 ? ground.slope : 0;
    this.tilt += (slope - this.tilt) * ease(18, elapsed);

    const metre = tuning.thief / long; // blocks
    if (ball !== undefined) {
      const curls = thief.dodge === 'curl' && thief.since < tuning.tell + 0.5 || name === 'bound' && (slope < -0.05 || thief.speed > ROLLS);
      this.spin = this.curled < 0.05 ? 0 : this.spin - (thief.x - this.was) / (ball * metre) * 180 / Math.PI;
      this.was = thief.x;
      this.curled += ((curls && !caught ? 1 : 0) - this.curled) * ease(SNAP, elapsed);
      shown[skeleton.shape.bones.indexOf('ball') * 3] = this.spin;
    }
    const size = SPAN * metre * scale;
    const picture = this.model.draw(shown, Math.min(1024, Math.max(64, Math.ceil(size / 32) * 32)), { sizes: sizes(tuning.bold, { egg: !caught, mouth: !caught, curled: this.curled }), planted: this.curled > 0.5 ? 0 : 1, colors });
    c.save();
    c.translate(x, y + this.wet * (swim?.low ?? 0) * metre * scale);
    c.rotate(-this.tilt);
    const play = tumbles && !caught ? course.chase?.plays?.find((at) => thief.x >= at && thief.x < at + PLAY) : undefined;
    if (play !== undefined) { // head over heels backward, and up clear of the ground
      const t = (thief.x - play) / PLAY;
      c.translate(0, -(MIDDLE * metre + 0.9 * Math.sin(t * Math.PI)) * scale);
      c.rotate(-Math.PI * 2 * t * t * (3 - 2 * t));
      c.translate(0, MIDDLE * metre * scale);
    }
    c.drawImage(picture, -size / 2, -MIDDLE * metre * scale - size / 2, size, size);
    c.restore();
  }
}
