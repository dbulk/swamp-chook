import { CHASES } from './levels.ts';
import type { KindName } from './thief.ts';

/** Courses wrap, so running right brings you round again. Heights go up. */
export type Point = readonly [x: number, y: number];
export interface Box {
  sail?: boolean; // only drawn differently
  hull?: boolean; // a boat's, low enough that coming at it from the water always gets her aboard
  x: number;
  y: number; // the bottom
  w: number;
  h: number;
  sinks?: number; // how long it holds you up
  brittle?: boolean; // a sloppy landing breaks it at once
  soft?: boolean; // hangs down, and clipping its tip only pushes you under
  travels?: { speed: number; until: number }; // moves right from the start, for that many seconds
}

/** A moving enemy. Its place depends only on the time since the run began, so it can be learned. */
export interface Mover extends Box { dx: number; dy: number; period: number; phase: number; of?: 'sheep' }

/** Water in a gap between banks, with y its surface. The bird swims on it and can't fall through. */
export interface Pool {
  x: number;
  w: number;
  y: number;
  flow?: number; // carries the bird along, in blocks a second
  glass?: boolean; // smooth, so skips pay more
  swell?: { high: number; long: number; speed: number }; // waves moving right, or left if the speed is below 0
}
/** Goes on and off by the run's clock, so it can be learned. `phase` is when it first comes on, in seconds. */
export interface Beat { period: number; on: number; phase: number }
/** Air that carries anything flying or falling in it: up, or down if `up` is below 0, and sideways */
export interface Lift extends Box { up: number; along?: number; beat?: Beat; rest?: number } // rest is its push while it's off. One that travels is a squall
/** Throws the bird as it goes off. A blowhole throws anyone in it to the same height. A geyser sinks as it runs, throws as high as it stands, and only if jump is pressed. */
export interface Vent extends Box { beat: Beat; press?: boolean; reach?: number } // h is how high it throws, and reach how high above its foot it still catches you
/** Drawn over the bird and the thief, to hide them. Nothing else notices it. */
export interface Cover extends Box { of: 'log' | 'reeds' }

/** A thief to catch before it reaches its den. At each fork it takes one of the ways, given by height, lowest first. */
export interface Chase {
  kind: KindName;
  speed: number; // on the flat, whatever the bird does. This is how hard the level is
  den: number;
  forks: readonly { from: number; to: number; ways: readonly number[] }[];
  lead?: number; // blocks it gains by bolting at the start, if not as the others
  leadFor?: number; // seconds over which that fades, the same
  plays?: readonly number[]; // places where it stops to play, wherever you are
  line?: readonly Point[]; // what it flies along, instead of the ground
}

export interface Course {
  name: string;
  title?: string; // the place's full name, to show, if it's longer than that
  length: number;
  pit: number | readonly Point[]; // fall below this and you're put back. Points are for a level that climbs or drops
  ground: readonly (readonly Point[])[]; // stretches solid all the way down, with gaps between
  pools?: readonly Pool[];
  spikes?: readonly Box[]; // hurt from any side
  lifts?: readonly Lift[];
  vents?: readonly Vent[];
  ice?: readonly (readonly [from: number, to: number])[];
  roofs?: readonly (readonly Point[])[]; // solid upwards
  covers?: readonly Cover[];
  dark?: readonly (readonly [from: number, to: number, much: number])[]; // only drawn, from 0 to 1
  ducks?: readonly Mover[]; // to bounce off, and harmless
  sharks?: readonly (readonly [from: number, to: number])[]; // water where being slow brings one
  chase?: Chase;
  boxes: readonly Box[];
  bouncers: readonly Point[]; // the middle of the bottom
  movers: readonly Mover[];
  medals?: { gold: number; silver: number; bronze: number }; // seconds
}

export const BOUNCER = { half: 0.7, high: 1 };

export const LOOP: Course = {
  name: 'Playground',
  length: 450,
  pit: -14,
  ground: [
  [[-30, 0], [45, 0], [60, 4], [70, 4], [85, 0], [100, 0]],
  [[104, 0], [128, 0]],
  [[137, 0], [150, 0], [165, 8], [166, 8], [180, 2], [190, 0], [205, 0], [228, 14], [240, 14]],
  [[240, -6], [250, -6], [264, -4], [280, 0], [325, 0]],
  [[333, 0], [365, 0]],
  [[415, 0], [480, 0]]
],
  pools: [{ x: 325, w: 8, y: -0.1 }, { x: 365, w: 50, y: -0.1 }], // run left from the start to get here quickly
  boxes: [
  { x: 34, y: 2.4, w: 6, h: 0.6 },
  { x: 43, y: 5.4, w: 6, h: 0.6 },
  { x: 53, y: 8.4, w: 8, h: 0.6 },
  { x: 66, y: 11.4, w: 12, h: 0.6 },
  { x: 111, y: 3.2, w: 5, h: 1 },
  { x: 194, y: 0, w: 2, h: 2.6 },
  { x: 268, y: 6, w: 8, h: 0.6 },
  { x: 284, y: 10, w: 8, h: 0.6 },
  { x: 396, y: -0.6, w: 3, h: 1.1 } // a log in the lake
],
  bouncers: [[90, 0], [121, 0], [132.5, -3], [184, 1.2], [300, 0], [306, 0]],
  movers: []
};

/** A safe way along the ground and a quicker one through the air. */
export const STRETCH: Course = {
  name: 'Test stretch',
  length: 380,
  pit: -14,
  ground: [
    [[-30, 0], [62, 0]],
    [[68, 0], [100, 0]],
    [[107, 0], [125, 5], [130, 5], [145, 0], [150, 0]],
    [[175, 0], [232, 0], [250, 8], [252, 8]],
    [[258, -4], [276, -4], [296, 0], [320, 0]],
    [[335, 0], [410, 0]]
  ],
  boxes: [
    { x: 80, y: 0, w: 2, h: 2.4 },
    { x: 92, y: 0, w: 2, h: 3 },
    { x: 122, y: 8.5, w: 3, h: 2.5 }, // under it on foot, or through the slot above
    { x: 122, y: 16.5, w: 3, h: 30 },
    { x: 155, y: -1, w: 5, h: 1 },
    { x: 165, y: -1, w: 5, h: 1 },
    { x: 196, y: 4, w: 22, h: 8 }, // over the top, or land and run through
    { x: 325, y: -1, w: 5, h: 1 }
  ],
  bouncers: [[72, 0], [303, 0]],
  movers: [
    { x: 162, y: 3, w: 1.4, h: 1.4, dx: 0, dy: 3, period: 2.2, phase: 0 },
    { x: 186, y: 0, w: 1.4, h: 1.2, dx: 5, dy: 0, period: 3, phase: 0.25 },
    { x: 222, y: 0, w: 1.4, h: 1.2, dx: 5, dy: 0, period: 2.6, phase: 0.6 },
    { x: 160, y: 13, w: 1.6, h: 1.6, dx: 0, dy: 4, period: 3.2, phase: 0.3 },
    { x: 262, y: 8, w: 1.6, h: 1.6, dx: 0, dy: 4, period: 2.8, phase: 0 },
    { x: 280, y: 6, w: 1.6, h: 1.6, dx: 4, dy: 3, period: 3.4, phase: 0.5 },
    { x: 312, y: 0, w: 1.4, h: 1.2, dx: 4, dy: 0, period: 2.4, phase: 0 }
  ],
  medals: { gold: 21, silver: 27, bronze: 36 }
};

/** Nothing but flat land and water, each lake wider than the last, to learn to skip on */
export const LAKES: Course = {
  name: 'Skipping practice',
  length: 520,
  pit: -14,
  ground: [[[-30, 0], [35, 0]], [[55, 0], [85, 0]], [[120, 0], [150, 0]], [[205, 0], [235, 0]], [[325, 0], [355, 0]], [[505, 0], [550, 0]]],
  pools: [[35, 20], [85, 35], [150, 55], [235, 90], [355, 150]].map(([x, w]) => ({ x, w, y: -0.1 })),
  boxes: [],
  bouncers: [],
  movers: []
};

/** The first is the one to begin with */
export const COURSES: readonly Course[] = [...CHASES, STRETCH, LOOP, LAKES];

export function moverAt (m: Mover, clock: number): Box {
  const turn = Math.sin((clock / m.period + m.phase) * Math.PI * 2);
  return { x: m.x + m.dx * turn, y: m.y + m.dy * turn, w: m.w, h: m.h };
}

export function poolAt (course: Course, x: number): Pool | undefined {
  return course.pools?.find(pool => x >= pool.x && x < pool.x + pool.w);
}

export interface Surface { y: number; slope: number; box?: number } // slope is in radians, up to the right

export function groundAt (course: Course, x: number): Surface | undefined {
  for (const piece of course.ground) {
    for (let i = 1; i < piece.length; i++) {
      const [x0, y0] = piece[i - 1];
      const [x1, y1] = piece[i];
      if (x >= x0 && x < x1) {
        return { y: y0 + (y1 - y0) * (x - x0) / (x1 - x0), slope: Math.atan2(y1 - y0, x1 - x0) };
      }
    }
  }
  return undefined;
}

/** The height of a line at x, and how steep it is, if it reaches there */
export function lineAt (line: readonly Point[], x: number): { y: number; rise: number } | undefined {
  for (let i = 1; i < line.length; i++) {
    const [x0, y0] = line[i - 1];
    const [x1, y1] = line[i];
    if (x >= x0 && x < x1) {
      const rise = (y1 - y0) / (x1 - x0);
      return { y: y0 + rise * (x - x0), rise };
    }
  }
  return undefined;
}

export const pitAt = ({ pit }: Course, x: number): number =>
  typeof pit === 'number' ? pit : lineAt(pit, x)?.y ?? pit[x < pit[0][0] ? 0 : pit.length - 1][1];

/** Seconds since it came on, or undefined while it's off */
export function beatAt ({ period, on, phase }: Beat, clock: number): number | undefined {
  const since = ((clock - phase) % period + period) % period;
  return since < on ? since : undefined;
}

/** How high a vent throws right now, or 0 while it's off */
export function ventAt ({ h, press, beat }: Vent, clock: number): number {
  const since = beatAt(beat, clock);
  return since === undefined ? 0 : press ? h * (1 - since / beat.on * 2 / 3) : h;
}

const FADE = 10; // blocks over which a swell dies away at each bank

/** The surface of the water: its height, how steep it is along x, and how fast it's rising. */
export function waterAt ({ x: from, w, y, swell }: Pool, x: number, clock: number): { y: number; steep: number; rate: number } {
  if (!swell) {
    return { y, steep: 0, rate: 0 };
  }
  const k = Math.PI * 2 / swell.long;
  const turn = k * (x - swell.speed * clock);
  const high = swell.high * Math.max(0, Math.min(1, (x - from) / FADE, (from + w - x) / FADE));
  return { y: y + high * Math.sin(turn), steep: high * k * Math.cos(turn), rate: -high * k * swell.speed * Math.cos(turn) };
}

/** Where a lift is now */
export const liftAt = (lift: Lift, clock: number): number => lift.x + (lift.travels ? lift.travels.speed * Math.min(clock, lift.travels.until) : 0);

const moving = new WeakMap<Course, boolean>();

/** The boxes where they are now, as a few of them travel */
export function boxesAt (course: Course, clock: number): readonly Box[] {
  let any = moving.get(course);
  if (any === undefined) {
    any = course.boxes.some(({ travels }) => travels);
    moving.set(course, any);
  }
  return any ? course.boxes.map((box) => box.travels ? { ...box, x: box.x + box.travels.speed * Math.min(clock, box.travels.until) } : box) : course.boxes;
}
