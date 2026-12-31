import type { Tuning } from './tuning.ts';
import { BOUNCER, groundAt, LOOP, moverAt, poolAt, type Course, type Pool, type Surface } from './world.ts';

export const HALF = 0.4; // half the bird's width
export const TALL = 1.3;

export interface Input {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
}

export type Mode = 'ground' | 'air' | 'climb' | 'fly' | 'skim' | 'swim' | 'under';
export type Happening = 'jump' | 'takeoff' | 'land' | 'clean' | 'sloppy' | 'boost' | 'mistimed' | 'bounce' | 'fell' | 'hit' | 'lap' |
  'caught' | 'escaped' | 'jink' | 'again' | 'skim' | 'skip' | 'fluff' | 'splash' | 'dunk' | 'flap';

export interface Bird {
  x: number; // from 0 to course.length
  y: number; // the feet
  vx: number;
  vy: number;
  facing: 1 | -1;
  mode: Mode;
  slope: number; // of the ground it's on
  meter: number; // the run-up, 0 to 1
  flight: boolean; // took off with a full meter, so its wings work until it lands
  climbLeft: number;
  angle: number; // while flying, up from level, in radians
  diveTop: number; // height where the dive began
  pulling: boolean;
  pullLeft: number; // of this press of up
  off: number; // seconds the last pull was from perfect, early being less than 0
  ripe: number; // time since the dive got deep enough for a full boost, or -1 before that
  stalled: boolean; // too slow to fly, so it drops until the player dives out of it
  rising: boolean; // in a jump that letting go would cut short
  coyote: number;
  buffer: number;
  held: boolean; // jump, on the last step
  press: number; // time since jump was last pressed
  mash: boolean; // that press came too soon after the one before
  wet: boolean; // on water, or in the air off it, where it can't gain speed
  skim: number; // time since it touched down on the water
  under: number; // time left under it
  on: number; // which box it stands on, or did last, or -1
  stood: number; // time it has been on that, as some sink
  laps: number;
  time: number;
  clock: number; // since this lap began, which is what the enemies move by
  dazed: number; // time left of being knocked about, when nothing else can hit it
  safeX: number;
  safeY: number;
}

export function newBird (): Bird {
  return {
    x: 5, y: 0, vx: 0, vy: 0, facing: 1, mode: 'ground', slope: 0, meter: 0, flight: false, climbLeft: 0, angle: 0,
    diveTop: 0, pulling: false, pullLeft: 0, off: 0, ripe: -1, stalled: false, rising: false, coyote: 0, buffer: 0, held: false,
    press: 9, mash: false, wet: false, skim: 0, under: 0, on: -1, stood: 0, laps: 0, time: 0, clock: 0, dazed: 0, safeX: 5, safeY: 0
  };
}

const RAD = Math.PI / 180;
const toward = (from: number, to: number, by: number): number =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by);

/** Moves the bird on by one step. Nothing here reads the clock, the screen or chance. */
export function step (b: Bird, input: Input, t: Tuning, dt: number, course: Course = LOOP): Happening[] {
  const events: Happening[] = [];
  const pressed = input.jump && !b.held;
  b.held = input.jump;
  b.time += dt;
  b.clock += dt;
  b.dazed = Math.max(0, b.dazed - dt);
  b.mash = pressed ? b.press < t.skipRest : b.mash;
  b.press = pressed ? 0 : b.press + dt;
  b.buffer = pressed ? t.buffer + dt : Math.max(0, b.buffer - dt);
  b.coyote = b.mode === 'ground' ? t.coyote : Math.max(0, b.coyote - dt);

  if (b.buffer > 0 && (b.mode === 'ground' || b.coyote > 0)) {
    jump(b, t, events);
  }
  if (b.mode === 'ground') {
    onGround(b, input, t, dt, events, course);
  } else if (onWater(b)) {
    swim(b, input, pressed, t, dt, events, course);
  } else {
    inAir(b, input, t, dt, events, course);
  }

  enemies(b, input, t, events, course);

  if (b.y < course.pit) {
    const { laps, time, clock } = b;
    const edge = beforeHole(course, b);
    const { x, y } = runUp(course, edge.x, edge.y);
    Object.assign(b, newBird(), { laps, time, clock, safeX: x, safeY: y, x, y, held: input.jump });
    events.push('fell');
  }
  if (b.x >= course.length) {
    b.x -= course.length;
    b.laps++;
    b.clock = 0;
    events.push('lap');
  } else if (b.x < 0) {
    b.x += course.length;
    b.laps--;
  }
  return events;
}

/** The near side of the hole it fell in, however far back it last stood, as it may have flown a long way to get there. */
function beforeHole (course: Course, { x, safeX, safeY }: Bird): { x: number; y: number } {
  const cameBack = safeX > x && safeX - x < 40; // it was going left
  for (let at = x; at > 0 && !cameBack; at -= 0.5) {
    const ground = groundAt(course, at);
    if (ground) {
      return at - safeX > 3 || at < safeX ? { x: at, y: ground.y } : { x: safeX, y: safeY };
    }
  }
  return { x: safeX, y: safeY };
}

/** Back from there, to leave room to run at the gap again. */
function runUp (course: Course, x: number, y: number): { x: number; y: number } {
  let place = { x, y };
  for (let back = 0.5; back <= 12 && x - back > 1; back += 0.5) {
    const ground = groundAt(course, x - back);
    if (!ground) {
      break;
    }
    const at = { x: x - back, y: ground.y };
    if (course.spikes?.some(({ x: from, w }) => at.x + 1 > from && at.x - 1 < from + w)) {
      break; // this side of anything sharp
    }
    if (!course.boxes.some(box => at.x + HALF > box.x && at.x - HALF < box.x + box.w && at.y < box.y + box.h && at.y + TALL > box.y)) {
      place = at;
    }
  }
  return place;
}

function jump (b: Bird, t: Tuning, events: Happening[]): void {
  const share = Math.min(1, Math.abs(b.vx) / t.runSpeed);
  const height = t.jumpHeight + t.speedJump * share;
  b.vy = Math.sqrt(2 * t.gravityUp * height) + Math.max(0, b.mode === 'ground' ? b.vy * 0.5 : 0);
  b.buffer = 0;
  b.coyote = 0;
  b.rising = true;
  b.flight = b.meter >= 1;
  b.mode = b.flight ? 'climb' : 'air';
  b.climbLeft = t.climbTime;
  b.meter = b.flight ? 0 : b.meter;
  b.stalled = false;
  b.wet = false;
  events.push(b.flight ? 'takeoff' : 'jump');
}

function onGround (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const way = Number(input.right) - Number(input.left);
  const top = t.runSpeed;
  let v = b.vx * Math.cos(b.slope) + b.vy * Math.sin(b.slope); // along the ground
  if (way !== 0 && v * way < 0) {
    v = toward(v, 0, t.skid * dt);
  } else if (way !== 0 && Math.abs(v) <= top) {
    v = toward(v, top * way, t.accel * dt);
  } else if (way !== 0) {
    v = toward(v, top * way, t.overspeedDrag * dt);
  } else {
    v = toward(v, 0, t.friction * dt);
  }
  if (way !== 0) {
    b.facing = way > 0 ? 1 : -1;
  }
  if (way !== 0 || Math.abs(v) > 0.5) {
    v -= t.slopePull * Math.sin(b.slope) * dt;
  }
  const quick = Math.abs(v) >= t.runSpeed * t.runupShare;
  b.meter = Math.max(0, Math.min(1, b.meter + (quick ? dt / Math.max(dt, t.runupTime) : -dt / t.runupDrain)));

  b.vx = v * Math.cos(b.slope);
  b.vy = v * Math.sin(b.slope);
  const fromX = b.x;
  b.x += b.vx * dt;
  walls(b, fromX, t, course);

  b.stood += dt;
  const under = support(course, b.x, b.y + 0.15, b);
  const reach = Math.abs(b.vx) * dt * 2 + 0.05; // follow the ground down this far
  const climbs = under ? b.vx * Math.tan(under.slope) : 0;
  const pool = under ? undefined : poolAt(course, b.x);
  if (pool && b.y - pool.y < 0.5) {
    touchWater(b, pool, t, events);
    return;
  }
  if (!under || b.y - under.y > reach || b.vy - climbs > t.crestLaunch) {
    b.mode = 'air';
    b.rising = false;
    b.flight = false;
    b.vy = Math.max(b.vy, 0);
    return;
  }
  standOn(b, under);
  b.y = under.y;
  if (under.slope !== b.slope) {
    b.slope = under.slope;
    b.vx = v * Math.cos(b.slope);
    b.vy = v * Math.sin(b.slope);
  }
  const ahead = groundAt(course, b.x + 2);
  const behind = groundAt(course, b.x - 2);
  if (ahead && behind && Math.abs(ahead.y - b.y) < 2 && Math.abs(behind.y - b.y) < 2) {
    b.safeX = b.x;
    b.safeY = b.y;
  }
}

function inAir (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const way = Number(input.right) - Number(input.left);
  if (b.mode === 'climb') {
    b.climbLeft -= dt;
    if (!input.jump) {
      b.mode = 'air';
    } else if (b.climbLeft <= 0) {
      spread(b, t);
    } else {
      b.vy = toward(b.vy, t.climbSpeed, t.gravityUp * dt);
      steer(b, way, input, t, dt);
    }
  } else if (b.mode === 'fly' && !input.jump) {
    b.mode = 'air';
    b.rising = false;
  } else if (b.mode === 'air' && b.flight && input.jump && b.vy <= 0 && b.vx * b.facing > 1) {
    spread(b, t);
  }

  if (b.mode === 'fly') {
    fly(b, input, t, dt, events);
  } else if (b.mode === 'air') {
    if (b.rising && !input.jump && b.vy > 0) {
      b.vy *= t.jumpCut;
      b.rising = false;
    }
    const hanging = input.jump && !b.wet && Math.abs(b.vy) < t.hangSpeed;
    b.vy -= gravity(b, t) * (hanging ? t.hangGravity : 1) * dt;
    const fastest = input.jump && !b.flight ? Math.min(t.flutterFall, t.maxFall) : t.maxFall;
    if (b.vy < -fastest) {
      b.vy = toward(b.vy, -fastest, t.gravityDown * 1.5 * dt);
    }
    steer(b, way, input, t, dt);
  }
  move(b, input, t, dt, events, course);
}

const gravity = (b: Bird, t: Tuning): number => b.wet ? t.skipGravity : b.vy > 0 ? t.gravityUp : t.gravityDown;

function steer (b: Bird, way: number, input: Input, t: Tuning, dt: number): void {
  if (Math.abs(b.vx) > t.runSpeed) {
    b.vx = toward(b.vx, Math.sign(b.vx) * t.runSpeed, t.airOverspeed * dt);
  }
  if (way === 0) {
    return;
  }
  const top = b.wet ? t.swimSpeed : t.runSpeed;
  if (b.vx * way < 0) {
    b.vx = toward(b.vx, 0, t.airBrake * dt);
  } else if (Math.abs(b.vx) < top) {
    b.vx = toward(b.vx, top * way, t.airAccel * dt);
  }
  if (b.vx * way >= 0) {
    b.facing = way > 0 ? 1 : -1;
  }
}

function spread (b: Bird, t: Tuning): void {
  b.mode = 'fly';
  b.rising = false;
  // Falling with wings folded is quicker, so without this it would be the best way to dive.
  b.vy *= b.vy < 0 ? Math.min(1, Math.sqrt(t.flyGravity / t.gravityDown)) : 1;
  b.angle = Math.atan2(b.vy, Math.max(0.1, b.vx * b.facing));
  b.diveTop = b.y;
  b.ripe = -1;
  b.pulling = true; // up has to be pressed again
  b.pullLeft = 0;
}

/** How far a dive is towards being ripe, from 0 to 1, for the cues that lead up to it. */
export function ripeness (b: Bird, t: Tuning): number {
  if (b.mode !== 'fly' || b.stalled || b.ripe > t.boostAt + t.boostSoft) {
    return 0;
  }
  return Math.max(0, Math.min(1, (b.diveTop - b.y) / t.boostDepth));
}

/** Seconds from the perfect moment to pull up: less than 0 is early. */
const offPerfect = (b: Bird, t: Tuning): number =>
  (b.ripe >= 0 ? b.ripe : -(t.boostDepth - b.diveTop + b.y) / Math.max(1, -b.vy)) - t.boostAt;

/** The share of the boost for being that far off. It falls away quickly at first, so the last few milliseconds matter most. */
export const boostShare = (off: number, t: Tuning): number => 1 / (1 + (off / t.boostSoft) ** 2);

/** Whether pulling up right now would get at least half the boost. */
export function isRipe (b: Bird, t: Tuning): boolean {
  return b.mode === 'fly' && !b.stalled && b.angle < -12 * RAD && Math.abs(offPerfect(b, t)) <= t.boostSoft;
}

/** Wings out. Height turns into speed and back, and pulling out of a dive at the right moment gives more. */
function fly (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[]): void {
  let speed = Math.hypot(b.vx, b.vy);
  const back = b.facing > 0 ? input.left : input.right;
  const pull = (input.up || back) && !input.down;

  const depth = b.diveTop - b.y;
  if (b.angle >= -12 * RAD) {
    b.diveTop = b.y;
    b.ripe = -1;
  } else if (depth >= t.boostDepth) {
    b.ripe = b.ripe < 0 ? 0 : b.ripe + dt;
  }
  if (pull && !b.pulling && !b.stalled) {
    b.pullLeft = t.pullTime;
    if (b.angle < -12 * RAD) {
      b.off = offPerfect(b, t);
      const share = boostShare(b.off, t);
      speed += t.pullBoost * share;
      events.push(share > 0.3 ? 'boost' : 'mistimed');
    }
  }
  b.pulling = pull;
  b.pullLeft = pull ? Math.max(0, b.pullLeft - dt) : 0;

  if (speed < t.stallSpeed) {
    b.stalled = true;
  } else if (b.stalled && input.down && speed >= t.stallEnd) {
    b.stalled = false;
    b.diveTop = b.y; // a stall isn't a free dive
    b.ripe = -1;
  }
  const lifting = b.pullLeft > 0 && !b.stalled;
  const target = (input.down || b.stalled ? -t.diveAngle : lifting ? t.pullAngle : -t.glideAngle) * RAD;
  b.angle = toward(b.angle, target, (target > b.angle ? t.pullTurn : t.diveTurn) * RAD * dt);
  const drag = t.flyDrag + (lifting ? t.pullDrag : 0);
  speed += (-t.flyGravity * Math.sin(b.angle) - drag * speed * speed) * dt;
  speed = Math.max(1, Math.min(t.flyMax, speed));
  b.vx = Math.cos(b.angle) * speed * b.facing;
  b.vy = Math.sin(b.angle) * speed;
}

const rising = ({ x, y }: Bird, course: Course): number =>
  course.lifts?.find((lift) => x > lift.x && x < lift.x + lift.w && y > lift.y && y < lift.y + lift.h)?.up ?? 0;

function move (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const fromX = b.x;
  const fromY = b.y;
  b.x += b.vx * dt;
  walls(b, fromX, t, course);
  b.y += (b.vy + rising(b, course)) * dt;

  if (b.vy > 0) {
    ceilings(b, fromY, t, course);
  }
  for (const [x, y] of course.bouncers) {
    if (b.vy < 0 && Math.abs(b.x - x) < BOUNCER.half + HALF && fromY >= y + BOUNCER.high * 0.4 && b.y <= y + BOUNCER.high) {
      b.y = y + BOUNCER.high;
      b.vy = Math.sqrt(2 * t.gravityUp * (input.jump || b.buffer > 0 ? t.bounceHeld : t.bounceHeight));
      b.mode = 'air';
      b.rising = false;
      b.wet = false;
      b.buffer = 0;
      events.push('bounce');
      return;
    }
  }
  const under = support(course, b.x, Math.max(fromY, b.y) + 0.15, b);
  if (under && b.y <= under.y && b.vy <= b.vx * Math.tan(under.slope) + 0.001) {
    land(b, under, t, events);
    return;
  }
  const pool = poolAt(course, b.x);
  if (pool && b.vy <= 0 && b.y <= pool.y && fromY >= pool.y - 1) {
    touchWater(b, pool, t, events);
  }
}

function standOn (b: Bird, { box = -1 }: Surface): void {
  if (box !== b.on) {
    b.on = box;
    b.stood = 0;
  }
}

function land (b: Bird, on: Surface, t: Tuning, events: Happening[]): void {
  standOn(b, on);
  const along = b.vx * Math.cos(on.slope) + b.vy * Math.sin(on.slope);
  const into = b.vx * Math.sin(on.slope) - b.vy * Math.cos(on.slope);
  // Jumping again right as you land gets you away with a bad one.
  const sloppy = b.flight && into > t.hardLanding && b.buffer <= 0;
  const kept = sloppy ? t.hardKeep : 1;
  if (b.flight) {
    b.meter = sloppy ? 0 : t.cleanMeter;
  }
  events.push(b.flight ? sloppy ? 'sloppy' : 'clean' : 'land');
  // Only a slope or real flying turns a fall into speed.
  b.vx = along * Math.cos(on.slope) * kept;
  b.vy = along * Math.sin(on.slope) * kept;
  b.y = on.y;
  b.slope = on.slope;
  b.mode = 'ground';
  b.flight = false;
  b.rising = false;
  b.wet = false;
}

const BANK = 0.8; // the highest bank it can climb out onto
const FLOAT = 0.55; // how deep the feet hang while paddling
const DEEP = 1.1; // how much deeper a dunk goes

export const onWater = ({ mode }: Bird): boolean => mode === 'skim' || mode === 'swim' || mode === 'under';

/** Comes down on water, or runs onto it: too hard and it goes under, quick and it skims, slow and it paddles. */
function touchWater (b: Bird, pool: Pool, t: Tuning, events: Happening[]): void {
  const hard = !b.wet && -b.vy > t.splashHard; // a skip always comes down gently
  b.vy = 0;
  b.slope = 0;
  b.coyote = 0;
  b.on = -1;
  b.rising = b.flight = b.stalled = false;
  b.wet = true;
  if (hard) {
    b.mode = 'under';
    b.under = t.dunkTime;
    b.vx *= t.dunkKeep;
    events.push('dunk');
  } else if (Math.abs(b.vx) < t.skimSpeed) {
    b.mode = 'swim';
    events.push('splash');
  } else {
    b.mode = 'skim';
    b.skim = 0;
    b.y = pool.y;
    b.buffer = 0;
    if (b.press <= t.skipWindow && !b.mash) {
      skip(b, t, events);
    } else {
      events.push('skim');
    }
  }
}

/** Off the water like a flat stone. Each is lower and slower than the last. */
function skip (b: Bird, t: Tuning, events: Happening[]): void {
  const share = Math.min(1.25, Math.abs(b.vx) / t.runSpeed);
  b.vy = Math.sqrt(2 * t.skipGravity * t.skipHeight * share);
  b.vx *= t.skipKeep;
  b.mode = 'air';
  b.press = 9; // used up
  b.buffer = 0;
  events.push('skip');
}

function swim (b: Bird, input: Input, pressed: boolean, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const way = Number(input.right) - Number(input.left);
  b.meter = Math.max(0, b.meter - dt / t.runupDrain);
  if (b.mode === 'skim') {
    b.skim += dt;
    if (pressed) {
      if (b.skim <= t.skipWindow && !b.mash) {
        skip(b, t, events);
        return;
      }
      b.vx *= t.skipMiss;
      b.buffer = 0;
      events.push('fluff');
    }
    b.vx -= b.vx * Math.min(1, t.skimDrag * dt);
    if (b.vx * way < 0) {
      b.vx = toward(b.vx, 0, t.airBrake * dt);
    }
    if (Math.abs(b.vx) < t.skimSpeed) {
      b.mode = 'swim';
    }
  } else if (b.mode === 'under') {
    b.under -= dt;
    b.buffer = 0;
    b.vx = toward(b.vx, 0, t.swimAccel * dt);
    if (b.under <= 0) {
      b.mode = 'swim';
    }
  } else if (b.buffer > 0) {
    b.vy = Math.sqrt(2 * t.skipGravity * t.flapHeight);
    b.mode = 'air';
    b.buffer = 0;
    events.push('flap');
    return;
  } else {
    b.vx = toward(b.vx, t.swimSpeed * way, t.swimAccel * dt);
    b.facing = way === 0 ? b.facing : way > 0 ? 1 : -1;
  }

  const fromX = b.x;
  const flow = poolAt(course, fromX)?.flow ?? 0;
  b.x += (b.vx + flow) * dt;
  walls(b, fromX, t, course);
  const over = groundAt(course, b.x);
  const bank = over && over.y <= b.y + BANK ? over : support(course, b.x, b.y + 0.15, b);
  const pool = poolAt(course, b.x);
  if (bank) {
    b.y = bank.y;
    b.slope = bank.slope;
    b.mode = 'ground';
    b.wet = false;
  } else if (!pool || b.y - pool.y > 1) { // off the end of it, or over a waterfall
    b.mode = 'air';
    b.wet = false;
    b.vx += flow;
    b.press = 9;
    b.flight = pool !== undefined && b.y - pool.y > 5; // far enough to open its wings on the way down
    b.vy = 0;
  } else if (b.mode === 'under') {
    b.y = pool.y - FLOAT - DEEP * Math.sin(Math.PI * Math.min(1, b.under / Math.max(dt, t.dunkTime)));
  } else if (b.mode === 'swim') {
    b.y = toward(b.y, pool.y - FLOAT, 2 * dt);
  }
}

/** Seconds until it comes down on water in a way it could skip from. */
function untilWater (b: Bird, t: Tuning, course: Course): number | undefined {
  const pool = poolAt(course, b.x);
  if (!pool || b.mode === 'ground' || onWater(b) || b.vy >= 0 || Math.abs(b.vx) < t.skimSpeed) {
    return undefined;
  }
  const high = Math.max(0, b.y - pool.y);
  const g = b.mode === 'fly' ? 0 : gravity(b, t);
  const down = Math.sqrt(b.vy * b.vy + 2 * g * high);
  return !b.wet && down > t.splashHard ? undefined : g > 0 ? (down + b.vy) / g : high / -b.vy;
}

/** How close it is to the moment to skip, from 0 to 1, for the cues that lead up to it. */
export function skipNear (b: Bird, t: Tuning, course: Course): number {
  if (b.mode === 'skim') {
    return b.skim <= t.skipWindow ? 1 : 0;
  }
  return Math.max(0, 1 - (untilWater(b, t, course) ?? 1) / 0.3);
}

/** Whether pressing jump right now would skip. */
export function canSkip (b: Bird, t: Tuning, course: Course): boolean {
  return b.mode === 'skim' ? b.skim <= t.skipWindow : (untilWater(b, t, course) ?? 9) <= t.skipWindow;
}

/** The highest thing to stand on that is no higher than `below`. */
function support (course: Course, x: number, below: number, { on, stood }: Pick<Bird, 'on' | 'stood'>): Surface | undefined {
  let best: Surface | undefined;
  const ground = groundAt(course, x);
  if (ground && ground.y <= below) {
    best = ground;
  }
  for (const [i, box] of course.boxes.entries()) {
    const y = box.y + box.h;
    if (x + HALF > box.x && x - HALF < box.x + box.w && y <= below && (!best || y > best.y) && !(i === on && stood > (box.sinks ?? Infinity))) {
      best = { y, slope: 0, box: i };
    }
  }
  return best;
}

function walls (b: Bird, fromX: number, t: Tuning, course: Course): void {
  const nudge = b.mode === 'ground' ? 0.12 : t.ledgeNudge;
  for (const box of course.boxes) {
    const top = box.y + box.h;
    const inside = b.x + HALF > box.x && b.x - HALF < box.x + box.w && b.y < top - 0.001 && b.y + TALL > box.y;
    const wasBeside = fromX + HALF <= box.x + 0.001 || fromX - HALF >= box.x + box.w - 0.001;
    if (inside && wasBeside) {
      if (top - b.y <= nudge && b.vy < 6) {
        b.y = top;
        b.vy = Math.max(0, b.vy);
      } else {
        b.x = b.vx > 0 ? box.x - HALF : box.x + box.w + HALF;
        stop(b);
      }
    }
  }
  const pool = poolAt(course, b.x);
  if (pool && b.y < pool.y - 2 && poolAt(course, fromX) !== pool) { // from below a waterfall
    b.x = fromX;
    stop(b);
  }
  // The ends of the ground are walls to anything lower than them.
  const ground = groundAt(course, b.x);
  const before = groundAt(course, fromX);
  const step = onWater(b) ? BANK : nudge;
  if (ground && b.y < ground.y - 0.2 && (!before || Math.abs(before.y - ground.y) > 1)) {
    if (ground.y - b.y <= step) {
      b.y = ground.y;
      b.vy = Math.max(0, b.vy);
    } else {
      b.x = fromX;
      stop(b);
    }
  }
}

/** Land on one and it's a bounce. Touch it any other way and it knocks you out of the air. */
function enemies (b: Bird, input: Input, t: Tuning, events: Happening[], course: Course): void {
  if (b.dazed > 0) {
    return;
  }
  for (const duck of course.ducks ?? []) {
    const at = moverAt(duck, b.clock);
    if (b.vy < 0 && !onWater(b) && b.mode !== 'ground' && b.x + HALF > at.x && b.x - HALF < at.x + at.w && b.y < at.y + at.h && b.y > at.y - 0.3) {
      b.y = at.y + at.h;
      b.vy = Math.sqrt(2 * t.gravityUp * (input.jump ? t.bounceHeld : t.bounceHeight));
      b.mode = 'air';
      b.rising = false;
      b.wet = false;
      events.push('bounce');
      return;
    }
  }
  for (const { x, y, w, h } of course.spikes ?? []) {
    if (b.x + HALF * 0.8 > x && b.x - HALF * 0.8 < x + w && b.y < y + h && b.y + TALL * 0.9 > y) {
      hurt(b, x + w / 2, events);
      return;
    }
  }
  for (const mover of course.movers) {
    const at = moverAt(mover, b.clock);
    if (b.x + HALF * 0.8 > at.x && b.x - HALF * 0.8 < at.x + at.w && b.y < at.y + at.h && b.y + TALL * 0.9 > at.y) {
      if (b.mode !== 'ground' && b.vy < 0 && b.y > at.y + at.h * 0.35) {
        b.y = at.y + at.h;
        b.vy = Math.sqrt(2 * t.gravityUp * (input.jump ? t.bounceHeld : t.bounceHeight));
        events.push('bounce');
      } else {
        hurt(b, at.x + at.w / 2, events);
      }
      b.mode = 'air';
      b.rising = false;
      b.wet = false;
      return;
    }
  }
}

function hurt (b: Bird, from: number, events: Happening[]): void {
  b.vx = b.x < from ? -5 : 5;
  b.vy = 9;
  b.meter = 0;
  b.flight = false;
  b.dazed = 1;
  b.mode = 'air';
  b.rising = false;
  b.wet = false;
  events.push('hit');
}

function stop (b: Bird): void {
  b.vx = 0;
  if (b.mode === 'ground') {
    b.vy = 0;
  } else if (b.mode === 'fly' || b.mode === 'climb') {
    b.mode = 'air';
    b.flight = false;
    b.meter = 0;
  }
}

function ceilings (b: Bird, fromY: number, t: Tuning, course: Course): void {
  for (const box of course.boxes) {
    const across = b.x + HALF > box.x && b.x - HALF < box.x + box.w;
    if (across && fromY + TALL <= box.y + 0.001 && b.y + TALL > box.y) {
      const fromLeft = b.x + HALF - box.x;
      const fromRight = box.x + box.w - (b.x - HALF);
      if (fromLeft <= t.cornerNudge && b.vx <= 1) {
        b.x = box.x - HALF;
      } else if (fromRight <= t.cornerNudge && b.vx >= -1) {
        b.x = box.x + box.w + HALF;
      } else {
        b.y = box.y - TALL;
        b.vy = 0;
        b.rising = false;
        if (b.mode !== 'air') {
          b.mode = 'air';
        }
      }
    }
  }
}
