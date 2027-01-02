import type { Tuning } from './tuning.ts';
import { beatAt, BOUNCER, boxesAt, groundAt, liftAt, lineAt, LOOP, moverAt, pitAt, poolAt, ventAt, waterAt, type Course, type Pool, type Surface } from './world.ts';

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
  'caught' | 'escaped' | 'jink' | 'again' | 'skim' | 'skip' | 'fluff' | 'splash' | 'dunk' | 'flap' | 'shark' | 'outran' | 'bite';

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
  off: number; // seconds the last pull or skip was from perfect, early being less than 0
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
  entry: 'glide' | 'plain' | 'hard' | 'none'; // how it came to the water, or none if it was already on it
  under: number; // time left under it
  carry: number; // speed of what it's on, or of the water it skipped off, on top of its own
  vent: number; // the one it last rode or was hopped by, until it's past, or -1
  on: number; // which box it stands on, or did last, or -1
  stood: number; // time it has been on that, as some sink
  laps: number;
  time: number;
  clock: number; // since this lap began, which is what the enemies move by
  streak: number; // good skips in a row
  hunted: number; // how near the shark is, from 0 to 1, when it bites. At 0 it hasn't come yet, and below 0 it has gone
  dazed: number; // time left of being knocked about, when nothing else can hit it
  safeX: number;
  safeY: number;
}

export function newBird (): Bird {
  return {
    x: 5, y: 0, vx: 0, vy: 0, facing: 1, mode: 'ground', slope: 0, meter: 0, flight: false, climbLeft: 0, angle: 0,
    diveTop: 0, pulling: false, pullLeft: 0, off: 0, ripe: -1, stalled: false, rising: false, coyote: 0, buffer: 0, held: false,
    press: 9, mash: false, wet: false, skim: 0, entry: 'none', under: 0, carry: 0, vent: -1, on: -1, stood: 0, laps: 0, time: 0, clock: 0, streak: 0, hunted: 0, dazed: 0, safeX: 5, safeY: 0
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

  vents(b, t, events, course);
  enemies(b, input, t, events, course);
  shark(b, events.find((event) => event === 'skip'), t, dt, events, course);

  if (b.y < pitAt(course, b.x)) {
    const { laps, time, clock, hunted } = b;
    const edge = beforeHole(course, b);
    const { x, y } = runUp(course, edge.x, edge.y);
    Object.assign(b, newBird(), { laps, time, clock, hunted, safeX: x, safeY: y, x, y, held: input.jump });
    events.push('fell');
  }
  if (b.x >= course.length) {
    b.x -= course.length;
    b.laps++;
    b.clock = 0;
    b.hunted = 0;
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
  leave(b);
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

/** Takes the speed of what it was on with it */
function leave (b: Bird): void {
  b.vx += b.carry;
  b.carry = 0;
}

function onGround (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const way = Number(input.right) - Number(input.left);
  const top = t.runSpeed;
  const icy = course.ice?.some(([from, to]) => b.x >= from && b.x < to) === true;
  let v = b.vx * Math.cos(b.slope) + b.vy * Math.sin(b.slope); // along the ground
  if (way !== 0 && v * way < 0) {
    v = toward(v, 0, (icy ? t.iceSkid : t.skid) * dt);
  } else if (way !== 0 && Math.abs(v) <= top) {
    v = toward(v, top * way, t.accel * dt);
  } else if (way !== 0) {
    v = toward(v, top * way, (icy ? t.iceDrag : t.overspeedDrag) * dt);
  } else {
    v = toward(v, 0, (icy ? t.iceFriction : t.friction) * dt);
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
  const { travels } = course.boxes[b.on] ?? {};
  b.carry = travels && b.clock < travels.until ? travels.speed : 0;
  b.x += (b.vx + b.carry) * dt;
  walls(b, fromX, t, course);

  b.stood += dt;
  const under = support(course, b.x, b.y + 0.15, b);
  const reach = Math.abs(b.vx) * dt * 2 + 0.05; // follow the ground down this far
  const climbs = under ? b.vx * Math.tan(under.slope) : 0;
  const pool = under ? undefined : poolAt(course, b.x);
  if (pool && b.y - waterAt(pool, b.x, b.clock).y < 0.5) {
    leave(b);
    touchWater(b, pool, t, events);
    return;
  }
  if (!under || b.y - under.y > reach || b.vy - climbs > t.crestLaunch) {
    b.mode = 'air';
    b.rising = false;
    b.flight = false;
    b.vy = Math.max(b.vy, 0);
    leave(b);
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
      steer(b, way, t, dt);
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
    steer(b, way, t, dt, b.wet && poolAt(course, b.x)?.glass === true);
  }
  move(b, input, t, dt, events, course);
}

const gravity = (b: Bird, t: Tuning): number => b.wet ? t.skipGravity : b.vy > 0 ? t.gravityUp : t.gravityDown;

function steer (b: Bird, way: number, t: Tuning, dt: number, glassy = false): void {
  const most = b.wet ? glassy ? t.glassTop : t.skipTop : t.runSpeed;
  if (Math.abs(b.vx) > most) {
    b.vx = toward(b.vx, Math.sign(b.vx) * most, t.airOverspeed * dt);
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

const SPLASH = 5; // how far above its foot a waterfall stops pushing down

/** How the air it's in moves it */
export function airAt (course: Course, x: number, y: number, clock: number): { up: number; along: number } {
  const lift = course.lifts?.find((found) => x > liftAt(found, clock) && x < liftAt(found, clock) + found.w && y > found.y && y < found.y + found.h);
  if (!lift) {
    return { up: 0, along: 0 };
  }
  const on = !lift.beat || beatAt(lift.beat, clock) !== undefined;
  return { up: on ? lift.up : y > lift.y + SPLASH ? lift.rest ?? 0 : 0, along: on ? lift.along ?? 0 : 0 };
}

function move (b: Bird, input: Input, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const fromX = b.x;
  const fromY = b.y;
  const air = airAt(course, b.x, b.y, b.clock);
  b.x += (b.vx + b.carry + air.along) * dt;
  walls(b, fromX, t, course);
  b.y += (b.vy + air.up) * dt;

  if (b.vy + air.up > 0 || course.roofs) {
    ceilings(b, fromY, t, course);
  }
  const below = b.wet ? poolAt(course, b.x) : undefined;
  if (below && b.y - below.y > 5) { // a skip over a waterfall, far enough to open its wings on the way down
    leave(b);
    b.wet = false;
    b.flight = true;
  }
  for (const [x, y] of course.bouncers) {
    if (b.vy < 0 && Math.abs(b.x - x) < BOUNCER.half + HALF && fromY >= y + BOUNCER.high * 0.4 && b.y <= y + BOUNCER.high) {
      b.y = y + BOUNCER.high;
      b.vy = Math.sqrt(2 * t.gravityUp * (input.jump || b.buffer > 0 ? t.bounceHeld : t.bounceHeight));
      b.mode = 'air';
      b.rising = false;
      b.wet = false;
      b.carry = 0;
      b.buffer = 0;
      events.push('bounce');
      return;
    }
  }
  const under = support(course, b.x, Math.max(fromY, b.y) + 0.15, b);
  if (under && b.y <= under.y && b.vy <= b.vx * Math.tan(under.slope) + 0.001) {
    land(b, under, t, events, course);
    return;
  }
  const pool = poolAt(course, b.x);
  const water = pool && waterAt(pool, b.x, b.clock);
  if (pool && water && b.vy <= water.rate + b.vx * water.steep && b.y <= water.y && fromY >= water.y - 1) {
    touchWater(b, pool, t, events);
  }
}

function standOn (b: Bird, { box = -1 }: Surface): void {
  if (box !== b.on) {
    b.on = box;
    b.stood = 0;
  }
}

function land (b: Bird, on: Surface, t: Tuning, events: Happening[], course: Course): void {
  standOn(b, on);
  const box = course.boxes[on.box ?? -1];
  if (box?.travels && b.clock < box.travels.until) {
    b.vx -= box.travels.speed;
  }
  b.carry = 0;
  const along = b.vx * Math.cos(on.slope) + b.vy * Math.sin(on.slope);
  const into = b.vx * Math.sin(on.slope) - b.vy * Math.cos(on.slope);
  // Jumping again right as you land gets you away with a bad one.
  const sloppy = b.flight && into > t.hardLanding && b.buffer <= 0;
  const kept = sloppy ? t.hardKeep : 1;
  if (sloppy && box?.brittle) {
    b.stood = 99;
  }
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
  // A skip always comes down gently
  const water = waterAt(pool, b.x, b.clock);
  b.entry = b.wet ? 'none' : water.rate + b.vx * water.steep - b.vy > t.splashHard ? 'hard' : b.mode === 'ground' ? 'plain' : 'glide';
  b.vy = 0;
  b.carry = 0;
  b.slope = 0;
  b.coyote = 0;
  b.on = -1;
  b.rising = b.flight = b.stalled = false;
  b.wet = true;
  if (Math.abs(b.vx) < t.skimSpeed) {
    if (b.entry === 'hard') {
      dunk(b, t, events);
    } else {
      b.mode = 'swim';
      events.push('splash');
    }
  } else {
    b.mode = 'skim';
    b.skim = 0;
    b.y = water.y;
    b.buffer = 0;
    if (b.press <= t.skipWindow && !b.mash) {
      skip(b, -b.press, pool, t, events);
    } else if (b.entry !== 'hard') { // that goes under, unless a press comes in time
      events.push('skim');
    }
  }
}

function dunk (b: Bird, t: Tuning, events: Happening[]): void {
  b.mode = 'under';
  b.under = t.dunkTime;
  b.vx *= t.dunkKeep;
  events.push('dunk');
}

/** What a skip that far off touching down does to the speed. Good timing keeps it going for as long as the rhythm holds. */
export function skipKeep (speed: number, off: number, t: Tuning, glass = false): number {
  const kept = (glass ? t.glassKeep : 0) + t.skipWorst + (t.skipBest - t.skipWorst) / (1 + (off / t.skipSoft) ** 2);
  return kept > 1 ? Math.max(1, Math.min(kept, (glass ? t.glassTop : t.skipTop) / speed)) : kept;
}

/** Off the water like a flat stone. `off` is the seconds from touching down, early being less than 0. */
function skip (b: Bird, off: number, pool: Pool, t: Tuning, events: Happening[]): void {
  const water = waterAt(pool, b.x, b.clock);
  const precise = 1 / (1 + (off / t.skipSoft) ** 2);
  const downhill = -water.steep * Math.sign(b.vx); // a swell's front throws it on, and its back holds it a little, unless it's well timed
  const share = Math.min(1.25, Math.abs(b.vx) / t.runSpeed);
  b.vy = Math.max(2, Math.sqrt(2 * t.skipGravity * t.skipHeight * share) + water.rate + b.vx * water.steep);
  b.carry = pool.flow ?? 0;
  b.off = off;
  const more = b.entry === 'none' ? 0 : b.entry === 'glide' ? t.skipGlide : t.skipLand;
  const push = downhill > 0 ? 6 * downhill * precise * Number(Math.abs(b.vx) < t.skipTop) : 2 * downhill * (1 - precise);
  b.vx = b.vx * skipKeep(Math.abs(b.vx), off, t, pool.glass) + Math.sign(b.vx) * (more * precise + push);
  b.mode = 'air';
  b.press = 9; // used up
  b.buffer = 0;
  events.push('skip');
}

function swim (b: Bird, input: Input, pressed: boolean, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const way = Number(input.right) - Number(input.left);
  const here = poolAt(course, b.x);
  b.meter = Math.max(0, b.meter - dt / t.runupDrain);
  if (b.mode === 'skim') {
    b.skim += dt;
    if (pressed) {
      if (b.skim <= t.skipWindow && !b.mash && here) {
        skip(b, b.skim, here, t, events);
        return;
      }
      b.vx *= t.skipMiss;
      b.buffer = 0;
      events.push('fluff');
    }
    if (b.entry === 'hard' && b.skim > t.skipWindow) {
      dunk(b, t, events);
    }
    b.vx -= b.vx * Math.min(1, t.skimDrag * dt);
    if (b.vx * way < 0) {
      b.vx = toward(b.vx, 0, t.airBrake * dt);
    }
    if (b.mode === 'skim' && Math.abs(b.vx) < t.skimSpeed) {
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
    const front = here?.swell ? -waterAt(here, b.x, b.clock).steep * Math.sign(here.swell.speed) : 0;
    if (here?.swell && front > 0.06 && way === Math.sign(here.swell.speed)) { // surfing
      b.vx = toward(b.vx, here.swell.speed, t.surf * Math.min(1, front / 0.2) * dt);
    } else {
      b.vx = toward(b.vx, t.swimSpeed * way, t.swimAccel * dt);
    }
    b.facing = way === 0 ? b.facing : way > 0 ? 1 : -1;
  }

  const fromX = b.x;
  const flow = here?.flow ?? 0;
  b.x += (b.vx + flow) * dt;
  walls(b, fromX, t, course);
  const over = groundAt(course, b.x);
  const bank = over && over.y <= b.y + BANK ? over : support(course, b.x, b.y + 0.15, b);
  const pool = poolAt(course, b.x);
  const surface = pool ? waterAt(pool, b.x, b.clock).y : 0;
  if (bank) {
    standOn(b, bank);
    b.y = bank.y;
    b.slope = bank.slope;
    b.mode = 'ground';
    b.wet = false;
  } else if (!pool || b.y - surface > 1) { // off the end of it, or over a waterfall
    b.mode = 'air';
    b.wet = false;
    b.vx += flow;
    b.press = 9;
    b.flight = pool !== undefined && b.y - surface > 5; // far enough to open its wings on the way down
    b.vy = 0;
  } else if (b.mode === 'under') {
    b.y = surface - FLOAT - DEEP * Math.sin(Math.PI * Math.min(1, b.under / Math.max(dt, t.dunkTime)));
  } else if (b.mode === 'swim') {
    b.y = pool.swell ? surface - FLOAT : toward(b.y, surface - FLOAT, 2 * dt);
  } else {
    b.y = surface;
  }
}

/** Seconds until it comes down on water in a way it could skip from. */
function untilWater (b: Bird, t: Tuning, course: Course): number | undefined {
  const pool = poolAt(course, b.x);
  if (!pool || b.mode === 'ground' || onWater(b) || b.vy >= 0 || Math.abs(b.vx) < t.skimSpeed) {
    return undefined;
  }
  const water = waterAt(pool, b.x, b.clock);
  const high = Math.max(0, b.y - water.y);
  const g = b.mode === 'fly' ? 0 : gravity(b, t);
  const fall = Math.min(0, b.vy - water.rate - b.vx * water.steep); // against the surface, which may be moving
  return g > 0 ? (Math.sqrt(fall * fall + 2 * g * high) + fall) / g : high / Math.max(0.1, -fall);
}

/** How close it is to the moment to skip, from 0 to 1, for the cues that lead up to it. */
export function skipNear (b: Bird, t: Tuning, course: Course): number {
  if (b.mode === 'skim') {
    return b.skim <= t.skipWindow ? 1 : 0;
  }
  return Math.max(0, 1 - (untilWater(b, t, course) ?? 1) / 0.3);
}

/** Whether pressing jump right now would be a good skip. */
export function canSkip (b: Bird, t: Tuning, course: Course): boolean {
  return b.mode === 'skim' ? b.skim <= t.skipSoft : (untilWater(b, t, course) ?? 9) <= t.skipSoft;
}

/** The highest thing to stand on that is no higher than `below`. */
function support (course: Course, x: number, below: number, { on, stood, clock }: Pick<Bird, 'on' | 'stood' | 'clock'>): Surface | undefined {
  let best: Surface | undefined;
  const ground = groundAt(course, x);
  if (ground && ground.y <= below) {
    best = ground;
  }
  for (const [i, box] of boxesAt(course, clock).entries()) {
    const y = box.y + box.h;
    if (x + HALF > box.x && x - HALF < box.x + box.w && y <= below && (!best || y > best.y) && !(i === on && stood > (box.sinks ?? Infinity))) {
      best = { y, slope: 0, box: i };
    }
  }
  return best;
}

function walls (b: Bird, fromX: number, t: Tuning, course: Course): void {
  const nudge = b.mode === 'ground' ? 0.12 : t.ledgeNudge;
  for (const box of boxesAt(course, b.clock)) {
    const top = box.y + box.h;
    const inside = b.x + HALF > box.x && b.x - HALF < box.x + box.w && b.y < top - 0.001 && b.y + TALL > box.y;
    const wasBeside = fromX + HALF <= box.x + 0.001 || fromX - HALF >= box.x + box.w - 0.001;
    if (inside && wasBeside) {
      const aboard = box.hull === true && (b.wet || onWater(b));
      if (aboard || top - b.y <= nudge && b.vy < 6) {
        b.y = top;
        b.vy = aboard ? 0 : Math.max(0, b.vy);
      } else if (box.soft && b.mode !== 'ground' && b.y + TALL - box.y <= t.ledgeNudge) {
        b.y = box.y - TALL;
        b.vy = Math.min(0, b.vy);
      } else {
        b.x = b.vx + b.carry > 0 ? box.x - HALF : box.x + box.w + HALF;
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
      b.carry = 0;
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

/**
 * There's one in a crossing, and it comes only for a bird that's skipping well: it's a race, and a bird to be proud of catching.
 * Each good skip gets her further from it, and each poor one lets it nearer. Out-skip it and its lunge throws up a wave that carries her on.
 */
function shark (b: Bird, last: Happening | undefined, t: Tuning, dt: number, events: Happening[], course: Course): void {
  const good = last === 'skip' && Math.abs(b.off) <= t.sharkGood;
  b.streak = last === 'skip' ? good ? b.streak + 1 : b.streak : b.mode === 'skim' || b.mode === 'air' && b.wet ? b.streak : 0;
  if (!course.sharks || b.hunted < 0) {
    return;
  }
  if (b.hunted === 0) {
    if (b.streak >= t.sharkStreak && course.sharks.some(([from, to]) => b.x > from && b.x < to)) {
      b.hunted = 0.5;
      events.push('shark');
    }
    return;
  }
  if (!b.wet) { // she's out of its reach
    b.hunted = -1;
    return;
  }
  b.hunted += dt * (onWater(b) && b.mode !== 'skim' ? 0.7 : 0.06) + (last === 'skip' ? good ? -0.22 : 0.16 : 0);
  if (b.hunted >= 1) {
    hurt(b, b.x + 1, events);
    b.vx = -t.sharkThrow;
    b.vy = 16;
    b.hunted = -1;
    events.push('bite');
  } else if (b.hunted <= 0) {
    b.hunted = -1;
    b.vx += Math.sign(b.vx) * t.sharkWave;
    events.push('outran');
  }
}

function hurt (b: Bird, from: number, events: Happening[]): void {
  b.carry = 0;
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

/** Geysers and blowholes */
function vents (b: Bird, t: Tuning, events: Happening[], course: Course): void {
  for (const [i, vent] of (course.vents ?? []).entries()) {
    if (b.x < vent.x || b.x > vent.x + vent.w) {
      b.vent = b.vent === i ? -1 : b.vent;
      continue;
    }
    const high = ventAt(vent, b.clock);
    const top = vent.y + high;
    if (high === 0 || b.y < vent.y - 1 || b.y > (vent.press ? top : vent.y + (vent.reach ?? 4)) || b.vent === i) {
      continue;
    }
    const rides = !vent.press || b.press <= t.ventPress;
    if (!rides && b.mode !== 'ground') {
      continue;
    }
    const to = rides ? Math.max(top, b.y + 3) : b.y + t.ventHop;
    leave(b);
    if (rides && vent.press) {
      b.vx += Math.sign(b.vx) * t.ventBoost / (1 + ((beatAt(vent.beat, b.clock) ?? 0) / t.ventSoft) ** 2);
      b.press = 9;
    }
    b.vy = Math.sqrt(2 * t.gravityUp * (to - b.y));
    b.vent = i;
    b.mode = 'air';
    b.flight = rides; // and its wings work, with no run-up
    b.rising = b.stalled = b.wet = false;
    b.buffer = b.coyote = 0;
    events.push('bounce');
  }
}

function ceilings (b: Bird, fromY: number, t: Tuning, course: Course): void {
  for (const line of course.roofs ?? []) {
    const roof = lineAt(line, b.x);
    if (roof && b.y + TALL > roof.y && fromY < roof.y) {
      b.y = roof.y - TALL;
      b.vy = Math.min(b.vy, roof.rise * b.vx);
      b.rising = false;
      b.mode = 'air'; // the wings open again on the way down
    }
  }
  for (const box of boxesAt(course, b.clock)) {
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
