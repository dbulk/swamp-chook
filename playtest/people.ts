import { HALF, newBird, onWater, step, TALL, type Bird, type Input } from '../src/bird.ts';
import { seeded } from '../src/random.ts';
import { chase, newThief } from '../src/thief.ts';
import type { Tuning } from '../src/tuning.ts';
import { boxesAt, groundAt, lineAt, poolAt, ventAt, waterAt, type Box, type Chase, type Course } from '../src/world.ts';
import { DT } from './measure.ts';

/** How well someone has mastered each skill, from 0, who has hardly heard of it, to 1, who gets it nearly every time */
export interface Mastery {
  swoop: number;
  land: number; // gently
  skip: number;
  dodge: number; // gaps, brambles and walls
  ride: number; // geysers
  grab: number; // getting onto the thief, and not past it
}
export const allAt = (m: number): Mastery => ({ swoop: m, land: m, skip: m, dodge: m, ride: m, grab: m });
/** Ten people, from someone's first go to a master */
export const TEN: readonly Mastery[] = Array.from({ length: 10 }, (_, i) => allAt(i / 9));

// How mastery turns into chances. Every attempt is rolled afresh.
/** Standard deviation of when a press lands, in seconds: 150 ms down to 6 */
const spread = (m: number): number => 0.15 * (0.006 / 0.15) ** m;
const tries = (m: number): number => Math.min(1, 0.05 + 1.2 * m); // that they go for it at all
const misses = (m: number): number => 0.5 * (1 - m) ** 1.5; // that they don't see something coming
const botches = (m: number): number => 0.95 * (1 - m); // that they drop out of the air instead of gliding down

export interface Outcome { won: boolean; far: number; seconds: number; falls: number; hits: number; boosts: number; skips: number; clean: number; sloppy: number; x: number }
interface Hazard { kind: 'gap' | 'spike' | 'wall'; x: number; away: number; high: number; wide: number }

/** What's in the way on foot, within a few blocks */
function ahead (b: Bird, course: Course, boxes: readonly Box[]): Hazard | undefined {
  let y = b.y;
  for (let away = 0.5; away <= 9; away += 0.5) {
    const x = b.x + away;
    const spike = course.spikes?.find((s) => x > s.x && x < s.x + s.w && s.y < y + TALL && s.y + s.h > y - 0.3);
    if (spike) {
      return { kind: 'spike', x: spike.x, away, high: spike.h, wide: spike.w };
    }
    const wall = boxes.find((s) => x > s.x && x < s.x + s.w && s.y < y + TALL - 0.1 && s.y + s.h > y + 0.3);
    if (wall) {
      return { kind: 'wall', x: wall.x, away, high: wall.y + wall.h - y, wide: wall.w };
    }
    const ground = groundAt(course, x)?.y;
    if (ground !== undefined && ground > y + 0.7) {
      return { kind: 'wall', x, away, high: ground - y, wide: 9 };
    }
    const top = Math.max(ground ?? -Infinity, ...boxes.filter((s) => x > s.x && x < s.x + s.w && s.y + s.h <= y + 0.3).map((s) => s.y + s.h));
    if (top > y - 1.2) {
      y = top;
      continue;
    }
    const pool = poolAt(course, x);
    if (top > -Infinity || pool) {
      return undefined; // a drop onto something
    }
    let wide = 0;
    while (wide < 40 && !groundAt(course, x + wide) && !poolAt(course, x + wide)) {
      wide++;
    }
    return { kind: 'gap', x, away, high: 0, wide };
  }
  return undefined;
}

/** What it would come down on */
function under (b: Bird, course: Course, boxes: readonly Box[], x = b.x): { y: number; water: boolean } | undefined {
  const pool = poolAt(course, x);
  const wet = pool ? waterAt(pool, x, b.clock).y : -Infinity;
  const solid = Math.max(groundAt(course, x)?.y ?? -Infinity, ...boxes.filter((s) => x + HALF > s.x && x - HALF < s.x + s.w && s.y + s.h <= b.y + 0.2).map((s) => s.y + s.h));
  const y = Math.max(wet, solid);
  return y === -Infinity ? undefined : { y, water: wet > solid };
}

/** What it would fly into within half a second, and whether the way out is up */
function inPath (b: Bird, course: Course, boxes: readonly Box[]): 'up' | 'down' | undefined {
  for (const s of [0.12, 0.24, 0.36, 0.5]) {
    const x = b.x + b.vx * s;
    const y = b.y + b.vy * s;
    for (const box of [...boxes, ...course.spikes ?? []]) {
      if (x + HALF > box.x && x - HALF < box.x + box.w && y < box.y + box.h - 0.2 && y + TALL > box.y) {
        return box.y + box.h - y < 5 ? 'up' : 'down';
      }
    }
  }
  return undefined;
}

function headroom (b: Bird, course: Course, boxes: readonly Box[]): number {
  let least = 99;
  for (const x of [b.x, b.x + 5, b.x + 10]) {
    for (const line of course.roofs ?? []) {
      least = Math.min(least, (lineAt(line, x)?.y ?? Infinity) - b.y);
    }
    for (const s of boxes) {
      least = x > s.x && x < s.x + s.w && s.y > b.y + 1 ? Math.min(least, s.y - b.y) : least;
    }
  }
  return least;
}

/** One try at a level by someone who reacts to what's in front of them, and doesn't always manage it. */
export function attempt (m: Mastery, t: Tuning, course: Course, seed: number, speed = (course.chase as Chase).speed, watch?: (b: Bird) => void, paces?: readonly number[]): Outcome {
  const random = seeded(seed * 104729 + 11);
  const off = (skill: number): number => spread(skill) * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const rules = { ...course.chase as Chase, speed };
  const thief = newThief(t, seed * 7919);
  const b = newBird();
  const count = { fell: 0, hit: 0, boost: 0, skip: 0, clean: 0, sloppy: 0 } as Record<string, number>;
  const input: Input = { left: false, right: true, up: false, down: false, jump: false };
  let hazard: Hazard | undefined;
  let looked = -1; // the step it last looked ahead on, or -1 once it has left the ground
  let seen = NaN; // the hazard it has made up its mind about
  let jumpAt = 0; // seconds before that it means to jump
  let wait = 0.3; // before it next takes off
  let diving = false;
  let pullAt = 0;
  let pulling = 0;
  let rest = 0; // before it thinks about another dive
  let botched = false;
  let holds = 9; // seconds before it lets go of its wings, as beginners do
  let goes = false; // for the thief, this time it's near
  let aim = 0; // blocks it will be out by
  let heeds = true; // sees what it's flying at, this time
  let danger: 'up' | 'down' | undefined;
  let sized = 0; // time before it thinks about that again
  let decided = false; // about this touch of the water
  let skipAt: number | undefined;
  let tap = 0; // time left of a press
  let rode = -1;
  let high = 0; // under its head, and how far to the last place it got on
  let mark = b.x;
  let stuck = 0;
  const done = (won: boolean): Outcome => ({ won, far: thief.x / rules.den, seconds: b.time, falls: count.fell, hits: count.hit, boosts: count.boost, skips: count.skip, clean: count.clean, sloppy: count.sloppy, x: b.x });

  for (let i = 0; i < Math.max(100, course.length / 9.2) / DT; i++) {
    const boxes = boxesAt(course, b.clock);
    const look = i % 6 === 0;
    input.right = true;
    input.left = input.up = input.down = false;
    rest -= DT;
    pulling -= DT;
    tap -= DT;
    const gap = thief.x - b.x;
    const over = b.y - thief.y;
    const near = Math.abs(gap) < 14;
    sized -= DT;
    holds -= DT;
    if (near && sized <= 0) {
      sized = 1.2;
      goes = random() < tries(m.grab);
      aim = off(m.grab) * 20;
    }

    looked = b.mode === 'ground' ? looked : -1;
    if (b.mode === 'ground') {
      diving = botched = decided = false;
      skipAt = undefined;
      input.jump = tap > 0;
      if (look || looked < 0) { // as it lands, too, or it would jump what it has just cleared
        looked = i;
        hazard = ahead(b, course, boxes);
        high = headroom(b, course, boxes);
      }
      const away = hazard ? hazard.away - (i - looked) * DT * b.vx : 99;
      if (hazard && !(Math.abs(hazard.x - seen) <= 1)) { // also when it has seen nothing yet
        seen = hazard.x;
        const blind = random() < misses(m.dodge);
        const early = hazard.kind === 'gap' ? 0.1 : hazard.kind === 'spike' ? 0.24 : 0.14 + Math.min(4, hazard.high) * 0.05;
        jumpAt = blind ? -9 : early + off(m.dodge) * 0.8;
      }
      const vent = course.vents?.findIndex((v) => b.x + b.vx * 0.1 > v.x && b.x < v.x + v.w && Math.abs(v.y - b.y) < 2.5) ?? -1;
      const blower = vent >= 0 ? course.vents?.[vent] : undefined;
      const lifted = course.lifts?.some((l) => l.up > 0 && b.x + 6 > l.x && b.x < l.x + l.w && b.y + 3 > l.y && b.y < l.y + l.h);
      const blocked = hazard && away < 6 && !lifted && (hazard.kind === 'gap' && hazard.wide > 11 || hazard.kind === 'wall' && hazard.high > 4.5) && b.meter < 1;
      if (blocked && blower && !blower.press) {
        input.right = b.x < blower.x + blower.w * 0.5; // waits to be thrown
        input.left = b.x > blower.x + blower.w * 0.7;
      } else if (blower?.press && rode !== vent && ventAt(blower, b.clock + 0.1) > 0) {
        rode = vent;
        if (random() < tries(m.ride) && Math.abs(off(m.ride)) < 0.12) {
          input.jump = true;
          tap = 0.3;
        }
      } else if (hazard && jumpAt > -5 && away / Math.max(4, b.vx) <= jumpAt) {
        input.jump = true;
        tap = 0.3;
      } else if (b.meter >= 1 && high > 5 && (wait -= DT) <= 0 && !(hazard && away < 4)) {
        input.jump = true;
        tap = 0.3;
        holds = random() < botches(m.land) ? 0.2 + random() * 1.5 : 99;
        wait = (1 - m.land) * 1.5 * random();
      } else if (near && goes && gap > 0 && gap + aim < 5 && over < -1.2 && tap < -0.3) {
        input.jump = true; // at the thief, overhead
        tap = 0.3;
      }
    } else if (b.mode === 'skim' || b.wet && b.mode === 'air') {
      const pool = poolAt(course, b.x);
      if (b.mode === 'air' && b.vy > 0) {
        decided = false;
      }
      input.jump = false;
      if (!decided && (b.mode === 'skim' || b.vy <= 0)) {
        decided = true;
        skipAt = random() < tries(m.skip) ? off(m.skip) : undefined;
      }
      if (pool && skipAt !== undefined && tap < -0.2) {
        const fall = b.y - waterAt(pool, b.x, b.clock).y;
        const until = b.mode === 'skim' ? -b.skim : (-Math.sqrt(b.vy * b.vy + 2 * t.skipGravity * Math.max(0, fall)) - b.vy) / -t.skipGravity;
        if (-until >= (b.mode === 'skim' ? Math.max(0, skipAt) : skipAt) && (b.mode === 'skim' || skipAt < 0)) {
          input.jump = true;
          tap = 0.02;
          skipAt = undefined;
        }
      }
      input.jump ||= tap > 0;
    } else if (onWater(b)) {
      decided = false;
      input.jump = tap > 0;
      if (tap < -0.5) {
        input.jump = true; // flaps, hoping
        tap = 0.05;
      }
    } else { // in the air off land
      const land = under(b, course, boxes);
      const h = b.y - (land ?? under(b, course, boxes, b.x + 12) ?? { y: b.y - 9 }).y;
      input.jump = true;
      if (b.mode === 'fly') {
        if (diving) {
          input.down = true;
          const when = (b.ripe >= 0 ? b.ripe : -(t.boostDepth - b.diveTop + b.y) / Math.max(1, -b.vy)) - t.boostAt;
          if (b.angle < -0.25 && when >= pullAt || h < 1) {
            diving = false;
            pulling = 0.45;
          }
        } else if (b.stalled) {
          input.down = true;
        } else if (rest <= 0 && h > 6 && pulling < -0.1) {
          rest = 0.35;
          if (random() < tries(m.swoop) * 0.9) {
            diving = true;
            pullAt = off(m.swoop);
          }
        }
        if (look) {
          const now = inPath(b, course, boxes);
          heeds = now && !danger ? random() >= misses(m.dodge) * 1.5 : heeds;
          danger = now;
        }
        if (danger && heeds && (danger === 'down' || Math.hypot(b.vx, b.vy) > 12)) {
          diving = false;
          pulling = danger === 'up' ? Math.max(pulling, 0.2) : 0;
          input.down = danger === 'down';
        }
        if (pulling > 0 && !diving) {
          input.up = true;
          input.down = false;
        }
        if (land?.water && h < 0.5) {
          input.jump = false; // folds its wings, to press again as it touches
          if (!decided) {
            decided = true;
            skipAt = random() < tries(m.skip) ? off(m.skip) : undefined;
          }
        } else if (land && h < 6 && h > 3 && !diving && pulling < 0 && !decided) {
          decided = true;
          botched = random() < botches(m.land);
        }
        if (h > 7) {
          decided = false;
        }
      }
      if (land?.water && b.mode === 'air' && b.vy < 0 && h < 2) {
        const until = h / Math.max(1, -b.vy);
        if (!decided) {
          decided = true;
          skipAt = random() < tries(m.skip) ? off(m.skip) : undefined;
        }
        input.jump = skipAt !== undefined && skipAt < 0 && until <= -skipAt;
        if (input.jump) {
          skipAt = undefined;
          tap = 0.02;
        }
      }
      if ((botched || holds <= 0) && b.flight && land && !land.water) {
        input.jump = input.up = false;
      }
      if (near && goes && land && over > 1) {
        const drop = (-Math.max(0, -b.vy) + Math.sqrt(b.vy * b.vy + 2 * t.gravityDown * over)) / t.gravityDown;
        const meet = gap + (thief.speed - b.vx) * drop + aim;
        if (meet < 1.5 && gap > -2) {
          input.jump = input.up = input.down = false; // folds its wings and drops on it
        } else if (gap > 0 && gap < 10) {
          input.up = false; // no more climbing
        }
      }
    }

    const safe = under(b, course, boxes) && under(b, course, boxes, b.x + 3);
    if (gap < -1 && near && goes && safe) {
      input.right = input.up = input.down = false; // went past it, so lets it come
      input.left = b.vx > Math.max(1, thief.speed - 4); // only slows to a little less than its pace
      input.jump = b.mode === 'ground' && over < -1.2 && gap > -5 && tap < -0.3;
      tap = input.jump ? 0.3 : tap;
    }
    stuck = b.x > mark + 1 || b.x < mark - 20 ? 0 : stuck + DT;
    mark = stuck === 0 ? b.x : mark;
    if (stuck > 2.5) {
      const phase = stuck % 2.4;
      input.right = phase > 0.8;
      input.left = phase <= 0.8;
      input.jump = phase > 1.35;
      seen = NaN;
    }

    if (b.mode === 'ground' && b.held) {
      input.jump = false; // lets go first, as only a fresh press jumps
    }
    for (const event of step(b, input, t, DT, course)) {
      if (event in count) {
        count[event]++;
      }
      if (event === 'fell') {
        mark = b.x;
        seen = NaN;
      }
      if (event === 'lap') {
        return done(false);
      }
    }
    watch?.(b);
    const outcome = chase(thief, b, t, DT, course, rules, paces);
    if (outcome === 'caught' || outcome === 'escaped') {
      return done(outcome === 'caught');
    }
  }
  return done(false);
}
