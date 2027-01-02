import { HALF, TALL, type Bird } from './bird.ts';
import { seeded } from './random.ts';
import { PACES, STRIDE } from './paces.ts';
import type { Tuning } from './tuning.ts';
import { boxesAt, groundAt, lineAt, poolAt, type Chase, type Course } from './world.ts';

export const PLAY = 6; // blocks that it stops to play for
export const THIEF = { half: 0.6, tall: 0.9 };
const CLIMB = 22; // how fast it gets up and down between ways
const QUICK = 45; // how fast it changes speed

/**
 * What it does when you're nearly on it. Each begins with a crouch, which gives it away.
 * None of them makes it faster than it was, so every one costs it ground.
 * `up` is how far it goes from its way, and `speed` what its speed is multiplied by, both by the time since the crouch.
 */
interface Dodge { seconds: number; up: (s: number) => number; speed: (s: number, slope: number) => number }
const arc = (s: number, seconds: number): number => s > 0 && s < seconds ? 4 * (s / seconds) * (1 - s / seconds) : 0;
const DODGES = {
  none: { seconds: 0, up: () => 0, speed: () => 1 },
  leap: { seconds: 0.65, up: (s) => 3.6 * arc(s, 0.65), speed: () => 0.95 }, // over you, or out of reach
  skid: { seconds: 0.9, up: () => 0, speed: (s) => s < 0.35 ? 0.15 : 1 }, // you shoot past overhead
  double: { seconds: 1, up: (s) => 0.8 * arc(s, 0.4), speed: (s) => s < 0.35 ? -0.6 : 1 }, // back under you
  sink: { seconds: 1, up: (s) => -2.4 * Math.min(1, arc(s, 1) * 2), speed: () => 0.95 }, // beneath the water
  soar: { seconds: 1.6, up: (s) => 6 * arc(s, 1.6), speed: (s) => s < 0.5 ? 0.85 : 1 },
  drop: { seconds: 0.9, up: (s) => -4 * arc(s, 0.9), speed: () => 0.95 },
  cling: { seconds: 1.3, up: (s) => 4 * Math.min(1, arc(s, 1.3) * 1.6), speed: () => 0.8 }, // up the rock, and back down
  curl: { seconds: 0.5, up: () => 0, speed: (_, slope) => slope > 0.05 ? -0.5 : slope < -0.05 ? 1 : 0.1 }, // rolls back at you uphill
  hop: { seconds: 0.5, up: (s) => 2 * arc(s, 0.5), speed: () => 0.9 },
  vault: { seconds: 0.8, up: (s) => 4.2 * arc(s, 0.8), speed: (s) => s < 0.45 ? -0.4 : 1 }, // back over your head
  feint: { seconds: 1.2, up: (s) => 1.6 * arc(s, 0.3) + 3.6 * arc(s - 0.55, 0.65), speed: (s) => s < 0.3 ? 1 : s < 0.55 ? 0.3 : 0.95 } // a small hop, then the real one
} satisfies Record<string, Dodge>;
type DodgeName = keyof typeof DODGES;

interface Kind {
  land: number; // its speed there, as a share of what it would be
  water: number;
  hover: (x: number) => number; // how high above its way it goes
  above: readonly DodgeName[]; // what it does when you come from there, in turn
  level: readonly DodgeName[];
  below: readonly DodgeName[];
  hills?: number; // how much they slow and speed it, if not as the others
  sinks?: 'always' | 'above'; // when it dives, on water
  dry?: boolean; // leaps over water, as it would a gap
}

export const KINDS = {
  stoat: { land: 1, water: 1, hover: (x) => Math.abs(Math.sin(x * 0.9)) * 0.35, above: ['skid', 'double'], level: ['leap'], below: ['leap'] },
  eel: { land: 0.91, water: 1.12, hover: () => 0, above: ['skid'], level: ['leap'], below: ['leap'], sinks: 'always' },
  magpie: { land: 1, water: 1, hover: (x) => 3.2 + 3.2 * Math.sin(x / 17), above: ['drop', 'skid'], level: ['soar', 'drop'], below: ['soar'] },
  possum: { land: 1, water: 1, dry: true, hover: (x) => Math.abs(Math.sin(x * 0.5)) * 0.5, above: ['skid'], level: ['cling'], below: ['leap'] },
  hedgehog: { land: 1, water: 0.75, hover: () => 0, above: ['curl'], level: ['curl'], below: ['hop'], hills: 0.8 },
  rat: { land: 1.03, water: 0.97, hover: () => 0, above: ['skid', 'double'], level: ['double'], below: ['leap'], sinks: 'above' },
  catfish: { land: 0.91, water: 1.12, hover: () => 0, above: ['skid'], level: ['leap'], below: ['leap'], sinks: 'always' },
  gull: { land: 1, water: 1, hover: () => 2.1, above: ['drop'], level: ['soar'], below: ['soar'] },
  kahu: { land: 1, water: 1, hover: (x) => 1.6 + 1.1 * Math.sin(x / 9), above: ['drop', 'skid'], level: ['soar', 'skid'], below: ['soar'] },
  kea: { land: 1, water: 1, hover: (x) => Math.abs(Math.sin(x * 0.45)) * 1.5, above: ['skid', 'double'], level: ['vault'], below: ['leap'] },
  falcon: { land: 1, water: 1, hover: (x) => 5 + 5 * Math.sin(x / 6), above: ['drop'], level: ['soar', 'drop'], below: ['soar'] },
  'old stoat': { land: 1, water: 1, hover: (x) => Math.abs(Math.sin(x * 0.9)) * 0.35, above: ['skid', 'double', 'feint'], level: ['leap', 'feint'], below: ['leap'] }
} satisfies Record<string, Kind>;
export type KindName = keyof typeof KINDS;

/** It races at its own pace. It watches the bird to choose where to go and when to dodge, but never goes faster because of it. */
export interface Thief {
  x: number;
  y: number;
  base: number; // its height without a dodge
  speed: number;
  fork: number; // the next one it comes to
  way: number; // the one it's on, 0 being the lowest
  watched: number; // about how high the bird has been going
  dodge: DodgeName;
  since: number; // time since that began
  dodged: number; // how many times
  puffed: number; // time left before it can dodge again
  settled: number; // time left before it can change to another way
  time: number; // since it set off
  mood: number; // what its speed is multiplied by for now
  moody: number; // time left of that
  seed: number; // decides everything it does by chance
  moods: number; // the same for its moods, kept apart so that nothing the bird does can change them
}

export function newThief (t: Tuning, seed: number): Thief {
  return { x: 5 + t.headStart, y: 0, base: 0, speed: 0, fork: 0, way: 0, watched: 0, dodge: 'none', since: 9, dodged: 0, puffed: 0, settled: 0, time: 0, mood: 1, moody: 0, seed, moods: ~seed };
}

export const crouching = (thief: Thief, t: Tuning): boolean => thief.dodge !== 'none' && thief.since < t.tell;

/** A number from 0 to 1 that only its seed decides, so that the same try can be played again */
function chance (thief: Thief, of: 'seed' | 'moods' = 'seed'): number {
  thief[of] = (thief[of] + 0x6D2B79F5) | 0;
  return seeded(thief[of])();
}

/** Its own pace, whatever the bird does. It bolts at the start, the same every time, then goes quicker and slower as the mood takes it, and slower uphill */
function pace (thief: Thief, speed: number, slope: number, hills: number, lead: number, leadFor: number, t: Tuning, dt: number): number {
  thief.moody -= dt;
  if (thief.moody <= 0) {
    thief.moody = t.moodLasts * (0.5 + chance(thief, 'moods'));
    thief.mood = 1 + t.moods * (2 * chance(thief, 'moods') - 1);
  }
  thief.time += dt;
  const bolt = 2 * lead / leadFor * Math.max(0, 1 - thief.time / leadFor);
  return bolt + speed * t.thieves * thief.mood * (1 - hills * Math.sin(slope));
}

/** The height of the way along the ground, over water, logs and gaps */
function floor (course: Course, x: number, clock: number, dry = false): number {
  const ground = groundAt(course, x) ?? (dry ? undefined : poolAt(course, x));
  let y = ground?.y ?? 0;
  if (ground === undefined) { // hop it
    const edges = course.ground.flatMap((piece) => [piece[0], piece[piece.length - 1]]);
    const [x0, y0] = edges.filter(([at]) => at <= x).reduce((a, b) => b[0] > a[0] ? b : a);
    const [x1, y1] = edges.filter(([at]) => at > x).reduce((a, b) => b[0] < a[0] ? b : a);
    const along = (x - x0) / (x1 - x0);
    y = y0 + (y1 - y0) * along + Math.min(4, (x1 - x0) * 0.25) * 4 * along * (1 - along);
  }
  for (const box of [...boxesAt(course, clock), ...course.spikes ?? []]) {
    if (box.y <= y + 0.5 && box.y + box.h > y && box.h < 20 && x > box.x - 2 && x < box.x + box.w + 1.5) {
      y = box.y + box.h; // over the top
    }
  }
  return y;
}

/** One of the ways other than the one it's on. Often it's the furthest from where the bird has been, and otherwise any. */
function choose (thief: Thief, ways: readonly number[], from: number, on: number, t: Tuning): number {
  const others = ways.map((_, i) => i).filter((i) => i !== on || ways.length === 1);
  const pick = chance(thief) < t.wary ? 0 : Math.floor(chance(thief) * others.length);
  return others.sort((a, b) => Math.abs(ways[b] - from) - Math.abs(ways[a] - from))[pick];
}

/** Moves it on by one step. Says whether it was caught, got away or dodged. */
export function chase (thief: Thief, bird: Bird, t: Tuning, dt: number, course: Course, { kind: name, forks, den, speed, plays, line, lead, leadFor }: Chase, paces = PACES[course.name]): 'caught' | 'escaped' | 'jink' | undefined {
  const kind: Kind = KINDS[name];
  thief.watched += (bird.y - thief.watched) * Math.min(1, dt / 1.2);
  thief.since += dt;
  thief.puffed = Math.max(0, thief.puffed - dt);
  thief.settled = Math.max(0, thief.settled - dt);

  const gap = thief.x - bird.x;
  const over = bird.y - thief.y;
  const ground = groundAt(course, thief.x);
  const wet = !kind.dry && ground === undefined && poolAt(course, thief.x) !== undefined;
  const fork = forks[thief.fork - 1];
  const forked = fork !== undefined && thief.x < fork.to;

  // Speed, and how the dodge it's in changes that
  const dodge: Dodge = DODGES[thief.dodge];
  const into = thief.since - t.tell;
  const dodging = thief.dodge !== 'none' && into < dodge.seconds;
  const on = wet && !(forked && thief.way > 0) ? kind.water : kind.land;
  const path = line && lineAt(line, thief.x);
  const slope = path ? Math.atan(path.rise) : ground?.slope ?? 0;
  const play = plays?.some((at) => thief.x >= at && thief.x < at + PLAY) ? 0.55 : 1;
  // Paces were worked out for the course, so hills, water and the bolt are in them already
  const want = play * (paces
    ? pace(thief, paces[Math.max(0, Math.min(paces.length - 1, Math.floor(thief.x / STRIDE)))], 0, 0, 0, 1, t, dt)
    : pace(thief, speed, forked && thief.way > 0 ? 0 : slope, kind.hills ?? t.hills, lead ?? t.bolt, leadFor ?? t.boltFor, t, dt) * on);
  thief.speed += Math.max(-QUICK * dt, Math.min(QUICK * dt, want - thief.speed));
  thief.x += thief.speed * (dodging && into > 0 ? dodge.speed(into, slope) : 1) * dt;

  // Where it goes: chosen at each fork, and changed if you get onto the same way
  if (forks[thief.fork] && thief.x >= forks[thief.fork].from) {
    thief.way = choose(thief, forks[thief.fork].ways, thief.watched, -1, t);
    thief.fork++;
    thief.settled = t.settle;
  } else if (forked && thief.settled <= 0 && gap > 0 && gap < t.spooked && Math.abs(over) < 2.5 && fork.to - thief.x > 12) {
    thief.way = choose(thief, fork.ways, bird.y, thief.way, t);
    thief.settled = t.settle;
  }
  const raised = forked && thief.way > 0;
  const low = path?.y ?? floor(course, thief.x, bird.clock, kind.dry);
  const target = (raised ? fork.ways[thief.way] : low) + kind.hover(thief.x) * (raised ? 0.4 : 1);
  thief.base += Math.max(-CLIMB * dt, Math.min(CLIMB * dt, target - thief.base));

  // It judges by how soon you'd be on it, not only by how near you are
  const closing = bird.vx - thief.speed;
  const soon = Math.abs(gap) < t.jinkNear + Math.max(0, closing) * t.jinkSoon && Math.abs(over) < 5;
  const dodges = soon && !dodging && thief.puffed <= 0;
  if (dodges) {
    const moves = over > 1.2 ? kind.above : over < -1.2 ? kind.below : kind.level;
    thief.dodge = wet && !raised && (kind.sinks === 'always' || kind.sinks === 'above' && over > 1.2) ? 'sink' : moves[Math.floor(chance(thief) * moves.length)];
    thief.dodged++;
    thief.since = 0;
    thief.puffed = t.jinkRest * (0.5 + chance(thief)); // so there's no counting on when it's next ready
  }
  const lift = thief.dodge === 'none' ? 0 : DODGES[thief.dodge].up(thief.since - t.tell);
  thief.y = Math.max(thief.dodge === 'sink' ? -99 : Math.min(low, thief.base), thief.base + lift); // no dropping into the ground

  if (Math.abs(thief.x - bird.x) < HALF + THIEF.half && bird.y < thief.y + THIEF.tall && bird.y + TALL > thief.y) {
    return 'caught';
  }
  return thief.x >= den ? 'escaped' : dodges ? 'jink' : undefined;
}
