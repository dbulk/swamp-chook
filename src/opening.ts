import { el } from '@dbulk/game-shell';
import { CASTS } from './art.ts';
import { blend, MIDDLE, Model, SPAN, type Look, type Pose, type Turns } from './model.ts';
import { Nest } from './nest.ts';
import { AUNT, auntSizes, legAt, POSES } from './poses.ts';
import { seeded } from './random.ts';
import { cycleAt, type Cast } from './robber.ts';
import { Swamp, type Spot } from './swamp-scene.ts';
import type { KindName } from './thief.ts';

/** Every time in the opening, in seconds. What's in a shot is counted from its start. Watch it at ?opening with `npm start`. */
export const TIMES = {
  handover: {
    lasts: 8.4,
    fade: 1.2, // in from black
    glances: [[0, 1.1], [3, 1.9], [1, 2.7]], // who looks about, and when
    preen: 1.5, // the third does
    shuffle: 2.2, // she settles onto the eggs
    settled: 3.5, // and from here on, they go
    parents: [ // counted from `settled`: when each gets up, if it's sitting, and for how long. Then when it leaves, and when it stops on the way
      { leave: 0.3, stop: 0.95, onward: 1.2 },
      { rise: 0.45, rising: 0.3, leave: 0.8 },
      { rise: 0.6, rising: 0.8, leave: 1.6, stop: 1.75, onward: 1.95 },
      { rise: 1.55, rising: 0.45, leave: 1.95, stop: 3.2, onward: 3.8 } // and looks back, once it's well clear of the nest
    ]
  },
  dozing: { lasts: 4, droop: 0.9, snap: 1.7, again: 2.3, sink: 2.9 },
  theft: { lasts: 4.5, eggs: [0.6, 1.35, 1.95, 2.4, 2.75, 3.05, 3.3, 3.5, 3.7] }, // when each is grabbed. The tenth is the stoat's
  wake: { lasts: 5.1, take: 0.45, away: 0.65, crunch: 1.6, back: 1.75, smirk: 2.2, close: 2.75, open: 3, down: 3.25, slide: 4.05, up: 4.4, alarm: 4.55 }, // nothing moves from looking down until `slide`, when her eye goes to him, and then her head
  takeoff: { lasts: 3.3, bolt: 0.1, burst: 0.5, fade: 2.3, black: 3.1 } // just the nest until `fade`
} as const;
export const CARD = 2.5;
const STILL = 1.5; // each, with reduced motion
const STILLS: readonly (readonly [Shot, number])[] = [['handover', 7.1], ['dozing', 4], ['theft', 2.4], ['wake', 2.6], ['wake', 3.8], ['takeoff', 0.9], ['takeoff', 2.2]];

export type Shot = keyof typeof TIMES;
export const SHOTS = Object.keys(TIMES) as Shot[];
/** When a shot starts */
export const startOf = (shot: Shot): number => SHOTS.slice(0, SHOTS.indexOf(shot)).reduce((sum, name) => sum + TIMES[name].lasts, 0);
const STORY = SHOTS.reduce((sum, name) => sum + TIMES[name].lasts, 0);

export type Cue = 'chirp' | 'reeds' | 'breathe in' | 'breathe out' | 'pinch' | 'crunch' | 'burst';
const BREATH = 1.9; // seconds, in and out

const every = (from: number, to: number, gap: number): number[] => Array.from({ length: Math.max(0, Math.ceil((to - from) / gap)) }, (_, i) => from + i * gap);
const asleep = startOf('dozing') + TIMES.dozing.sink;
const awake = startOf('wake') + TIMES.wake.open;
/** What's heard, and when. The insects stop at shot 4, and all is silent from when she wakes. */
export const CUES: readonly (readonly [number, Cue])[] = [
  ...every(0.1, startOf('wake') - 0.2, 0.62).map(at => [at, 'chirp'] as const),
  ...every(TIMES.handover.settled + TIMES.handover.parents[0].leave, TIMES.handover.lasts - 0.4, 0.21).map(at => [at, 'reeds'] as const),
  ...every(asleep, awake - BREATH / 2, BREATH).flatMap(at => [[at, 'breathe in'], [at + BREATH / 2, 'breathe out']] as const),
  ...TIMES.theft.eggs.map(at => [startOf('theft') + at, 'pinch'] as const),
  [startOf('wake') + TIMES.wake.crunch, 'crunch'],
  [startOf('takeoff') + TIMES.takeoff.burst, 'burst']
];

const share = (t: number, from: number, over: number): number => {
  const s = Math.max(0, Math.min(1, (t - from) / over));
  return s * s * (3 - 2 * s);
};
const mix = (a: number, b: number, s: number): number => a + (b - a) * s;
/** From the first pose into each of the others in turn: when it starts to, and how long it takes */
function poseAt (t: number, first: Pose, ...then: readonly (readonly [at: number, over: number, pose: Pose])[]): Pose {
  const pose = first.slice();
  for (const [at, over, to] of then) {
    blend(pose, to, share(t, at, over));
  }
  return pose;
}

// Rough poses. Her legs are hidden while she sits.
const HALF: Turns = { lid: [-20, 82, 0] };
const WIDE: Turns = { lid: [0, 10, 0] };
const SHUT: Turns = { lid: [-20, 128, 0] };
const HER = {
  proper: AUNT.pose({ ...HALF, torso: [8, 0, 0], neck1: [8, 0, 0], head: [-8, 0, 0] }),
  drooping: AUNT.pose({ ...SHUT, torso: [5, 0, 0], neck1: [-10, 0, 0], neck2: [-8, 0, 0], head: [-14, 0, 0] }),
  startled: AUNT.pose({ ...WIDE, torso: [12, 0, 0], neck1: [14, 0, 0], neck2: [4, 0, 0], head: [-10, 0, 0] }),
  asleep: AUNT.pose({ ...SHUT, torso: [-2, 0, 0], neck1: [-30, 0, 0], neck2: [-22, 0, 0], neck3: [-6, 0, 0], head: [14, 0, 0] }),
  awake: AUNT.pose({ ...WIDE, torso: [-2, 0, 0], neck1: [-30, 0, 0], neck2: [-22, 0, 0], neck3: [-6, 0, 0], head: [14, 0, 0] }),
  looking: AUNT.pose({ ...WIDE, torso: [6, 0, 0], neck1: [4, 0, 0], neck2: [-16, 0, 0], neck3: [-26, 0, 0], head: [-38, 0, 0], eye: [0, 8, 14] }), // down at the nest
  sliding: AUNT.pose({ ...WIDE, torso: [6, 0, 0], neck1: [4, 0, 0], neck2: [-16, 0, 0], neck3: [-26, 0, 0], head: [-38, 0, 0], eye: [0, -30, -38] }), // only her eye
  staring: AUNT.pose({ ...WIDE, torso: [6, 0, 0], neck1: [0, 0, 0], neck2: [-6, 0, 0], head: [2, 0, 0] }), // at the stoat
  sitting: AUNT.pose({ ...HALF, torso: [2, 0, 0], head: [2, 0, 0], thigh: [30, 0, 0], shin: [-30, 0, 0], tarsus: [78, 0, 0], toes: [-78, 0, 0] }), // a parent, with its legs folded
  glancing: AUNT.pose({ ...WIDE, torso: [2, 0, 0], neck1: [6, 0, 0], neck3: [0, 0, -18], head: [-4, 0, -30] }),
  preening: AUNT.pose({ ...HALF, torso: [2, 0, 0], neck1: [18, 0, 0], neck2: [-20, 0, 0], neck3: [-40, 0, 0], head: [-62, 0, 0] }), // its breast
  hopping: AUNT.pose({ ...HALF, torso: [8, 0, 0], neck1: [-10, 0, 0], head: [4, 0, 0], tail: [-10, 0, 0], thigh: [44, 0, 0], shin: [-16, 0, 0], tarsus: [-62, 0, 0], toes: [-24, 0, 0] }), // over the rim, legs tucked up
  peering: AUNT.pose({ ...WIDE, torso: [-4, 0, 0], neck1: [-14, 0, 0], neck3: [0, 0, -20], head: [-10, 0, -25] }), // about, before going on
  back: AUNT.pose({ ...HALF, neck1: [0, 0, 40], neck2: [0, 0, 40], neck3: [0, 0, 40], head: [0, 0, 40] }) // over her shoulder
};
const GONE: Turns = { ...WIDE, jaw: [-24, 0, 0], torso: [4, 0, 0], neck1: [-10, 0, 0], neck2: [-10, 0, 0], head: [14, 0, 0], arm: [10, -20, 4] };
const BURST = AUNT.pose(GONE);

/** Blends only the neck and head toward another pose */
function lookAbout (pose: Pose, to: Pose, much: number): void {
  AUNT.shape.bones.forEach((bone, i) => {
    if (/^(neck|head|lid)/.test(bone)) {
      for (let k = i * 3; k < i * 3 + 3; k++) {
        pose[k] += (to[k] - pose[k]) * much;
      }
    }
  });
}

/** Where the camera looks, and how many metres across. She's half a metre long. */
type Frame = readonly [x: number, y: number, across: number];
const WIDE_SHOT: Frame = [-0.45, 0.5, 3.6];
const ON_HER: Frame = [0.02, 0.34, 1.7];
const ON_NEST: Frame = [0, 0.32, 2];
const CLOSE: Frame = [0.06, 0.3, 1.3];
const BOTH: Frame = [0.72, 0.42, 2.7];
const TALL = 0.5; // of its width, what must be in the picture's height

const EGG = 0.052; // half as long as one is
const LOW = 0.1; // metres up, where the eggs in the hollow are
const HIGH = 0.172; // and those heaped on them
/** Where the eggs are, in the order they go, so that none is left with nothing under it */
const EGGS = [[-0.3, LOW], [0.3, LOW], [-0.15, HIGH], [-0.2, LOW], [0.05, HIGH], [-0.05, HIGH], [-0.1, LOW], [0.1, LOW], [0, LOW], [0.2, LOW]] as const;
/** Who takes each egg, which way they're going, and how. The stoat comes back for the last. */
const THIEVES: readonly (readonly [KindName, way: 1 | -1, how: 'runs' | 'flies' | 'leaps'])[] = [
  ['stoat', 1, 'runs'], ['possum', -1, 'runs'], ['gull', 1, 'flies'], ['hedgehog', -1, 'runs'], ['rat', 1, 'runs'],
  ['kahu', -1, 'flies'], ['catfish', 1, 'leaps'], ['kea', -1, 'flies'], ['falcon', 1, 'flies']
];
const DASH = 4; // metres a second
const PASS = 0.8; // seconds either side of the egg that a thief may be in sight
const BLOCKS = 2.8; // in a metre of hers, as the game draws her
const grown = ({ long }: Cast): number => 1.9 / BLOCKS / long; // how big a thief is beside her, as in the game
/** The parents: where in the nest, how big, how many metres a second, and how long a stride. Then what sets each apart from her:
 * `stout` is how wide for its height, `parts` are sizes beside hers, and `colors` are in place of hers. */
const PARENTS: readonly Parent[] = [
  { from: -0.34, size: 1, speed: 1.2, stride: 0.55, stout: 1, parts: { tail: 1.15 }, // a bit teal
    colors: { Blue: '#2460A8', Fore: '#3A7CC4', Ink: '#132430', Covert: '#1D3644' } },
  { from: -0.14, size: 1.04, speed: 1.75, stride: 0.72, stout: 0.92, parts: { thigh: 1.16, head: 0.92, tail: 0.9 }, // lanky
    colors: { Blue: '#4A3DB8', Fore: '#6555D2', Leg: '#E2703F', Knuckle: '#CC5C30', Beak: '#EE7F4C' } },
  { from: 0.1, size: 0.86, speed: 1.4, stride: 0.5, stout: 1.1, parts: { thigh: 0.88, head: 1.06 }, // small, stout and dull
    colors: { Blue: '#45549C', Fore: '#5C6CB0', Ink: '#2A2624', Covert: '#3B332E', Flight: '#2A2624', Shield: '#B8392F', Beak: '#C96A52', Leg: '#B5584A', Knuckle: '#9C483C' } },
  { from: 0.33, size: 1.14, speed: 1.6, stride: 0.64, stout: 1.03, parts: { head: 1.1, toes: 1.08 }, // the biggest, and dark
    colors: { Blue: '#212C8C', Fore: '#3040AC', Ink: '#0D0F1C', Covert: '#171B36', Shield: '#EE2420', Leg: '#C8402F', Knuckle: '#AE3424' } }
];
const GATHER = 0.13; // seconds to get up to speed
const HOP = 1.2; // metres in one bound of the stoat's

/** The story up to the first chase, and then the chapter's card. What's drawn depends only on `time`, so it can go to any moment. */
export class Opening {
  readonly canvas = el('canvas', { role: 'img', ariaLabel: 'A swamp hen nods off on a nest of eggs, and wakes as a stoat tiptoes away with the last one' });
  time = 0;
  private readonly still: boolean;
  private readonly story: number; // seconds until the card
  private readonly context = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  private readonly bird = new Model(AUNT); // her, and the parents
  private readonly swamp = new Swamp();
  private readonly nest = new Nest();
  private readonly thieves = new Map<KindName, { model: Model, cast: Cast }>(); // each once it's here
  private rear: Pose | undefined; // the stoat on his back legs
  private freed = false;

  /** Throws where there's no WebGL
   * @param still a few stills in place of moving pictures */
  constructor (still: boolean) {
    this.still = still;
    this.story = still ? STILLS.length * STILL : STORY;
    import('./stoat-poses.ts').then(({ REAR }) => { this.rear = REAR; }).catch(() => { });
    for (const [kind] of THIEVES) {
      CASTS[kind]?.().then((cast) => {
        if (!this.freed) {
          this.thieves.set(kind, { model: new Model(cast.skeleton), cast });
        }
      }).catch(() => { }); // its egg goes by itself
    }
  }

  get length (): number {
    return this.story + CARD;
  }

  get done (): boolean {
    return this.time >= this.length;
  }

  /** Lets go of its models, as a browser only allows so many at once. It can't be used after that. */
  free (): void {
    this.freed = true;
    this.bird.free();
    this.thieves.forEach(({ model }) => { model.free(); });
  }

  /** On to the card, or from there to the level */
  skip (): void {
    this.time = this.time < this.story ? this.story : this.length;
  }

  /** Lets time pass, and says what was heard */
  play (elapsed: number): Cue[] {
    const before = this.time;
    this.time += elapsed;
    return this.still ? [] : CUES.filter(([at]) => at >= before && at < this.time).map(([, cue]) => cue);
  }

  /** Which shot it is, and how far into it. Undefined is the card. */
  get now (): { shot: Shot, t: number } | undefined {
    if (this.time >= this.story) {
      return undefined;
    }
    if (this.still) {
      const [shot, t] = STILLS[Math.floor(this.time / STILL)];
      return { shot, t };
    }
    const shot = SHOTS.filter(name => startOf(name) <= this.time).pop() ?? SHOTS[0];
    return { shot, t: this.time - startOf(shot) };
  }

  draw (): void {
    const { canvas, context: c, now } = this;
    const ratio = window.devicePixelRatio || 1;
    const wide = Math.round(canvas.clientWidth * ratio);
    const high = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    if (now) {
      this.drawShot(now.shot, now.t, wide, high);
    } else {
      c.fillStyle = '#f6e3bd';
      c.fillRect(0, 0, wide, high);
      c.fillStyle = '#14172b';
      c.textAlign = 'center';
      const size = Math.min(wide / 9, high / 6);
      for (const [text, much, down] of [['Chapter 1', 0.45, -1], ['The Stoat', 1, 0.1], ['Northland', 0.55, 1]] as const) {
        c.font = `bold ${size * much}px sans-serif`;
        c.fillText(text, wide / 2, high / 2 + size * down);
      }
    }
  }

  private frame (shot: Shot, t: number): Frame {
    const between = (a: Frame, b: Frame, s: number): Frame => [mix(a[0], b[0], s), mix(a[1], b[1], s), mix(a[2], b[2], s)];
    switch (shot) {
      case 'handover': return WIDE_SHOT;
      case 'dozing': return between(ON_HER, CLOSE, share(t, 0, TIMES.dozing.lasts) * 0.4);
      case 'theft': return ON_NEST;
      case 'wake': return between(BOTH, CLOSE, share(t, TIMES.wake.close, 0.2) - share(t, TIMES.wake.up, 0.25));
      case 'takeoff': return BOTH;
    }
  }

  private drawShot (shot: Shot, t: number, wide: number, high: number): void {
    const { context: c } = this;
    const [x, y, across] = this.frame(shot, t);
    const scale = Math.min(wide / across, high / across / TALL);
    const sx = (at: number): number => wide / 2 + (at - x) * scale;
    const sy = (up: number): number => high / 2 - (up - y) * scale;
    const hour = shot === 'theft' ? t / TIMES.theft.lasts : SHOTS.indexOf(shot) > 2 ? 1 : 0; // evening, through the night, to morning
    const spot: Spot = { c, sx, sy, scale, wide, high, x, time: startOf(shot) + t, hour };
    this.swamp.back(spot);

    const put = (picture: HTMLCanvasElement, at: number, up: number, size: number, way = 1, tilt = 0, stout = 1): void => {
      const s = SPAN * size * scale;
      c.save();
      c.translate(sx(at), sy(up));
      c.scale(way * stout, 1 / stout);
      c.rotate(-tilt);
      c.drawImage(picture, -s / 2, -MIDDLE * size * scale - s / 2, s, s);
      c.restore();
    };
    const sharp = Math.max(64, Math.min(1024, Math.ceil(SPAN * scale / 64) * 64));

    const gone = shot === 'handover' || shot === 'dozing' ? 0 : shot === 'theft' ? TIMES.theft.eggs.filter(at => at <= t).length : shot === 'wake' && t < TIMES.wake.take ? 9 : 10;
    this.nest.draw(c, 'far', sx(0), sy(0), scale);
    for (const row of [HIGH, LOW]) {
      EGGS.forEach(([ex, ey], i) => {
        if (i >= gone && ey === row) {
          this.drawEgg(sx(ex), sy(ey), scale, i);
        }
      });
    }
    if (shot === 'handover') {
      this.drawParents(t, sharp, put);
    }
    this.drawHer(shot, t, sharp, put);
    this.nest.draw(c, 'near', sx(0), sy(0), scale);
    if (shot === 'theft') {
      this.drawThieves(t, sharp, put);
    }
    if (shot === 'wake' || shot === 'takeoff') {
      this.drawStoat(shot, t, sharp, put);
    }
    if (shot === 'takeoff') {
      this.drawFeathers(t - TIMES.takeoff.burst, sx, sy, scale);
    }
    this.swamp.front(spot, shot === 'wake' || shot === 'takeoff'); // they'd hide the stoat
    if (shot === 'handover') {
      c.fillStyle = `rgb(0 0 0 / ${1 - share(t, 0, TIMES.handover.fade)})`;
      c.fillRect(0, 0, wide, high);
    }
    if (shot === 'takeoff') {
      c.fillStyle = `rgb(0 0 0 / ${share(t, TIMES.takeoff.fade, TIMES.takeoff.black - TIMES.takeoff.fade)})`;
      c.fillRect(0, 0, wide, high);
    }
  }

  private step (pose: Pose, stride: number, much: number): void {
    for (const [side, offset] of [['R', 0], ['L', 0.5]] as const) {
      const leg = legAt(stride + offset);
      ['thigh', 'shin', 'tarsus', 'toes'].forEach((bone, i) => { AUNT.turn(pose, bone + side, leg[i] * much); });
    }
  }

  private drawParents (now: number, sharp: number, put: Put): void {
    const { parents, glances, preen, settled } = TIMES.handover;
    const t = now - settled;
    parents.forEach((times: Leaving, i) => {
      const { rise = -1, rising = 1, leave, stop = 99, onward = 99 } = times;
      const { from, size, speed, stride, stout, parts, colors } = PARENTS[i];
      const sizes = auntSizes(1, 0);
      for (const [part, much] of Object.entries(parts)) {
        sizes[part] = (sizes[part] ?? 1) * much;
      }
      const walked = (time: number): number => time <= 0 ? 0 : speed * (time - GATHER * (1 - Math.exp(-time / GATHER)));
      const gone = walked(Math.min(t, stop) - leave) + walked(t - onward);
      const walking = share(t, leave, 0.15) - share(t, stop, 0.15) + share(t, onward, 0.15);
      const first = rise < 0 ? POSES.stand : HER.sitting;
      const back = i === PARENTS.length - 1 ? HER.back : HER.peering;
      const pose = poseAt(t, first, [rise, rising, POSES.stand], [stop, 0.2, back], [onward - 0.05, 0.25, POSES.stand]);
      for (const [who, at] of glances) {
        if (who === i) {
          lookAbout(pose, HER.glancing, share(now, at, 0.25) - share(now, at + 0.7, 0.3));
        }
      }
      if (i === 2) { // its bill in its feathers, working away
        const much = share(now, preen, 0.35) - share(now, preen + 1.3, 0.35);
        lookAbout(pose, HER.preening, much);
        AUNT.turn(pose, 'head', 9 * Math.sin(now * 22) * much);
      }
      const up = rise < 0 ? 0 : share(t, rise, rising) * (1 - share(t, rise, rising)) * 4; // leaning into getting up
      AUNT.turn(pose, 'torso', -14 * up);
      AUNT.turn(pose, 'neck1', 5 * Math.sin(t * (2 + i * 0.7) + i * 2), 0, 8 * Math.sin(t * (1.3 + i * 0.4) + i * 4)); // none of them keeps quite still
      const x = from - gone;
      const over = Math.max(0, Math.min(1, (-x - 0.4) / 0.42)); // through its hop over the rim
      const tucked = Math.sin(over * Math.PI);
      const floor = 0.2 - 0.35 * x * x; // on the eggs
      this.step(pose, gone / stride + i * 0.37, 0.7 * walking * (over > 0 && over < 1 ? 1 - tucked : 1));
      blend(pose, HER.hopping, 0.85 * tucked);
      AUNT.turn(pose, 'neck2', 7 * Math.sin(gone / stride * Math.PI * 4) * walking); // nodding as they walk
      put(this.bird.draw(pose, sharp, { sizes, colors, planted: 1 }), x, Math.max(0, floor) * (1 - over) + 0.64 * over * (1 - over), size, -1, 0, stout);
    });
  }

  /** How far up the eggs hold her, which is less as they go */
  private perch (shot: Shot, t: number): number {
    const taken = (i: number): number => {
      if (shot === 'handover' || shot === 'dozing') {
        return 0;
      }
      return shot === 'theft' ? i < TIMES.theft.eggs.length ? share(t, TIMES.theft.eggs[i], 0.25) : 0 : 1;
    };
    const left = (row: number): number => {
      const all = EGGS.flatMap(([, y], i) => y === row ? [1 - taken(i)] : []);
      return all.reduce((sum, is) => sum + is, 0) / all.length;
    };
    return -0.1 + 0.01 * left(LOW) + 0.02 * left(HIGH);
  }

  private drawHer (shot: Shot, t: number, sharp: number, put: Put): void {
    const look: Look = { sizes: { ...auntSizes(1, 0), thigh: 0 }, lift: this.perch(shot, t) };
    let pose: Pose;
    let x = 0;
    let y = 0;
    switch (shot) {
      case 'handover': {
        const { shuffle } = TIMES.handover;
        const much = share(t, shuffle, 0.15) - share(t, shuffle + 0.6, 0.25);
        pose = HER.proper.slice();
        AUNT.turn(pose, 'neck1', 2.5 * Math.sin(t * 1.7));
        AUNT.turn(pose, 'torso', 5 * Math.sin((t - shuffle) * 20) * much);
        x = 0.012 * Math.sin((t - shuffle) * 20) * much;
        look.lift = (look.lift ?? 0) + 0.025 * (1 - share(t, shuffle, 0.8));
        break;
      }
      case 'dozing': {
        const { droop, snap, again, sink } = TIMES.dozing;
        pose = poseAt(t, HER.proper, [droop, 0.7, HER.drooping], [snap, 0.09, HER.startled], [snap + 0.25, 0.3, HER.proper], [again, 0.5, HER.drooping], [sink, 0.9, HER.asleep]);
        break;
      }
      case 'theft': pose = HER.asleep.slice(); break;
      case 'wake': {
        const { open, down, slide, up } = TIMES.wake;
        pose = poseAt(t, HER.asleep, [open, 0.12, HER.awake], [down, 0.25, HER.looking], [slide, 0.12, HER.sliding], [up, 0.2, HER.staring]);
        break;
      }
      case 'takeoff': {
        const since = t - TIMES.takeoff.burst;
        pose = poseAt(since, HER.staring, [0, 0.1, BURST]);
        if (since > 0) {
          const beat = since * 40;
          x = 1.2 * since + 2.2 * since * since;
          y = 0.35 * Math.sin(Math.min(1, since / 0.45) * Math.PI); // up off the nest, and down running
          this.step(pose, x / 0.45, 1.1);
          AUNT.turn(pose, 'arm', -Math.sin(beat - 0.5) * 9, -Math.sin(beat) * 52);
          AUNT.turn(pose, 'hand', 0, Math.cos(beat) * 20);
          look.sizes = auntSizes(1, 1);
          look.planted = share(since, 0, 0.15);
          look.lift = 0;
        }
      }
    }
    const sleeping = startOf(shot) + t - asleep;
    if (sleeping > 0 && startOf(shot) + t < awake) {
      const breath = (0.5 - 0.5 * Math.cos(sleeping / BREATH * Math.PI * 2)) * Math.min(1, sleeping);
      AUNT.turn(pose, 'torso', breath * 4);
      look.lift = (look.lift ?? 0) + breath * 0.012;
    }
    put(this.bird.draw(pose, sharp, look), x, y, 1);
  }

  /** Everyone, on their way through with an egg each */
  private drawThieves (t: number, sharp: number, put: Put): void {
    TIMES.theft.eggs.forEach((at, i) => {
      const since = t - at;
      const [kind, way, how] = THIEVES[i];
      const thief = this.thieves.get(kind);
      if (!thief || Math.abs(since) > PASS) {
        return;
      }
      const { model, cast } = thief;
      const size = grown(cast);
      const gone = DASH * (since - 0.07 * Math.tanh(since / 0.12)); // slower at the egg
      const reach = how === 'runs' ? 0.3 * size : 0.1; // the egg is at its mouth, more or less
      const x = EGGS[i][0] + way * (gone - reach);
      const up = how === 'flies' ? 0.05 + 1.6 * since * since : how === 'leaps' ? 0.2 - 2.4 * since * since : -0.07;
      const tilt = how === 'flies' ? Math.atan(since * 0.8) : how === 'leaps' ? -Math.atan(since * 1.6) : 0;
      const pose = how === 'leaps' ? cast.moves.leap : cycleAt(cast.cycle, gone * BLOCKS / cast.stride);
      const has = since > 0;
      put(model.draw(pose, sharp, { sizes: cast.sizes(1, { egg: has, mouth: has }), planted: how === 'runs' ? 1 : 0, colors: cast.colors }), x, up, size, way, tilt);
    });
  }

  /** He takes the last egg, tiptoes off, and looks back to see that she's still asleep. Then she isn't. */
  private drawStoat (shot: 'wake' | 'takeoff', t: number, sharp: number, put: Put): void {
    const stoat = this.thieves.get('stoat');
    const { rear } = this;
    if (!stoat || !rear) {
      return;
    }
    const { take, away, crunch, back, smirk, alarm } = TIMES.wake;
    const { bolt } = TIMES.takeoff;
    const TIPTOE = 0.85; // metres a second
    const since = shot === 'takeoff' ? Math.max(0, t - bolt) : 0;
    const crept = shot === 'wake' ? TIPTOE * (Math.max(away, Math.min(t, crunch)) - crunch) : 0;
    const x = 1.45 + crept + 1.5 * since + 5 * since * since;
    const { model, cast } = stoat;
    const { skeleton, cycle, sizes, moves } = cast;
    const turned = rear.slice(); // the same, but looking back at her
    skeleton.turn(turned, 'head', -35, -137, 14); // round on his neck, which leans
    const caught = turned.slice();
    skeleton.shape.bones.forEach((bone, i) => {
      if (/^(lid|brow|lip|ear)/.test(bone)) { // alarm, and a smirk
        caught.set(moves.crouch.subarray(i * 3, i * 3 + 3), i * 3);
        turned.set(moves.glance.subarray(i * 3, i * 3 + 3), i * 3);
      }
    });
    const pose = shot === 'wake' ? poseAt(t, rear, [back, 0.15, caught], [smirk, 0.25, turned], [alarm, 0.08, caught]) : poseAt(t, caught, [bolt, 0.12, cycleAt(cycle, x / HOP)]);
    const tiptoe = crept / TIPTOE / 0.24 * Math.PI; // he freezes with a foot up
    if (since === 0) {
      const much = shot === 'wake' ? share(t, away - 0.1, 0.1) : 1;
      skeleton.turn(pose, 'thighR', 26 * Math.cos(tiptoe) * much);
      skeleton.turn(pose, 'thighL', -26 * Math.cos(tiptoe) * much);
    }
    if (shot === 'wake' && t < away) {
      skeleton.turn(pose, 'spine', -55 * (share(t, take - 0.25, 0.25) - share(t, take, away - take))); // down for the egg, and up with it
    }
    const has = shot === 'takeoff' || t >= take;
    const up = since > 0 ? 0.05 * Math.max(0, Math.cos(x / HOP * Math.PI * 2)) : 0.02 * Math.abs(Math.sin(tiptoe));
    put(model.draw(pose, sharp, { sizes: sizes(1, { egg: has, mouth: has }), planted: 1, lift: up }), x, 0, grown(cast), shot === 'wake' && t < away ? -1 : 1);
  }

  private drawEgg (x: number, y: number, scale: number, turn: number): void {
    const { context: c } = this;
    c.save();
    c.translate(x, y);
    c.scale(EGG * scale, EGG * scale);
    c.rotate(Math.sin(turn * 5) * 0.3);
    for (const [color, left, size] of [['#b8976a', 0, 1], ['#dcc192', -0.07, 0.9], ['#eedcb4', -0.25, 0.42]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(left, left, 0.8 * size, size, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#5a3820';
    for (const [sx, sy, r] of [[-0.3, -0.5, 0.07], [0.2, -0.65, 0.06], [0.4, -0.1, 0.09], [-0.1, 0.05, 0.06], [-0.5, 0.2, 0.07], [0.15, 0.45, 0.08], [-0.2, 0.7, 0.06], [0.05, -0.3, 0.05]]) {
      c.beginPath();
      c.arc(sx, sy, r, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  private drawFeathers (since: number, sx: (x: number) => number, sy: (y: number) => number, scale: number): void {
    if (since <= 0) {
      return;
    }
    const { context: c } = this;
    const random = seeded(8);
    c.globalAlpha = 1 - share(since, 0.7, 0.9); // to leave just the nest
    for (let i = 0; i < 22; i++) {
      const [vx, vy, spin] = [random() * 2.4 - 1, 0.5 + random() * 1.5, random() * 12 - 6];
      const slowed = 1 - Math.exp(-3 * since);
      c.save();
      c.translate(sx(vx * slowed / 2), sy(0.3 + vy * slowed / 2 - 0.16 * since * since));
      c.rotate(spin * slowed);
      c.fillStyle = i % 3 ? '#2c3db5' : '#14172b';
      c.beginPath();
      c.moveTo(-0.05 * scale, 0);
      c.quadraticCurveTo(-0.01 * scale, -0.028 * scale, 0.05 * scale, -0.006 * scale);
      c.quadraticCurveTo(0.01 * scale, 0.02 * scale, -0.05 * scale, 0);
      c.fill();
      c.strokeStyle = '#8f9be8';
      c.lineWidth = 0.003 * scale;
      c.beginPath();
      c.moveTo(-0.065 * scale, 0.004 * scale);
      c.lineTo(0.035 * scale, -0.005 * scale);
      c.stroke();
      c.restore();
    }
    c.globalAlpha = 1;
  }
}

interface Parent {
  from: number, size: number, speed: number, stride: number, stout: number
  parts: Readonly<Record<string, number>>, colors: Readonly<Record<string, string>>
}
interface Leaving { rise?: number, rising?: number, leave: number, stop?: number, onward?: number }
type Put = (picture: HTMLCanvasElement, x: number, y: number, size: number, way?: number, tilt?: number, stout?: number) => void;
