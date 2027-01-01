import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canSkip, newBird, onWater, skipKeep, step, type Bird, type Happening, type Input } from '../src/bird.ts';
import { defaults } from '../src/tuning.ts';
import { LAKES, type Course } from '../src/world.ts';

const DT = 1 / 240;
const none: Input = { left: false, right: false, up: false, down: false, jump: false };
const t = defaults();
const lake = (w: number): Course => ({
  name: 'Lake', length: 400, pit: -14, ground: [[[-30, 0], [40, 0]], [[40 + w, 0], [430, 0]]],
  pools: [{ x: 40, w, y: -0.1 }], boxes: [], bouncers: [], movers: []
});

interface Crossing { b: Bird; events: Happening[]; skimmed: number; seconds: number }

/** Holds right and run, with jump up to the pilot, until it's across or time is up */
function cross (course: Course, jump: (b: Bird, i: number) => boolean, b = newBird(), limit = 40): Crossing {
  const events: Happening[] = [];
  const far = 40 + (course.pools?.[0].w ?? 0);
  let skimmed = b.x;
  let i = 0;
  for (; i < limit / DT && b.x < far; i++) {
    events.push(...step(b, { ...none, right: true, jump: jump(b, i) }, t, DT, course));
    if (b.mode === 'skim') {
      skimmed = b.x;
    }
  }
  return { b, events, skimmed: skimmed - 40, seconds: i * DT };
}
const count = (events: Happening[], what: Happening): number => events.filter(e => e === what).length;

test('a run-up carries over a pond, but not a lake', () => {
  const pond = cross(lake(8), () => false);
  assert.ok(pond.b.vx > t.skimSpeed && pond.b.mode === 'ground');
  const far = cross(lake(50), () => false);
  assert.ok(far.skimmed < 15);
  assert.ok(far.b.x >= 90 && !far.events.includes('fell'), 'paddles the rest');
});

test('good timing keeps skips going and gains speed, and sloppy timing runs out', () => {
  const course = lake(300);
  const late = (seconds: number) => (b: Bird): boolean => !b.held && b.mode === 'skim' && b.skim >= seconds - DT / 2;
  const good = cross(course, late(0.004), newBird(), 15);
  assert.ok(good.b.vx > t.runSpeed + 2 && good.b.vx <= t.skipTop && !good.events.includes('takeoff'), String(good.b.vx));
  const sloppy = cross(course, late(0.06), newBird(), 15);
  const without = cross(course, () => false, newBird(), 15);
  assert.ok(sloppy.skimmed > without.skimmed * 2 && sloppy.skimmed < 80, `${sloppy.skimmed} blocks, against ${without.skimmed}`);
  assert.ok(sloppy.b.vx <= t.swimSpeed + 0.01);
});

test('a skip never makes you quicker than the most it can, and a perfect one never slows you', () => {
  assert.ok(skipKeep(15, 0, t) > 1 && skipKeep(15, -0.02, t) === skipKeep(15, 0.02, t));
  assert.equal(skipKeep(19.9, 0, t) * 19.9, t.skipTop);
  assert.equal(skipKeep(30, 0, t), 1);
  assert.ok(skipKeep(15, 0.08, t) < 0.9);
});

test('holding or mashing jump does not skip', () => {
  const course = lake(50);
  const start = (): Bird => ({ ...newBird(), x: 39, vx: t.runSpeed });
  for (const every of [12, 20, 30, 48]) {
    const { events } = cross(course, (b, i) => (onWater(b) || b.wet) && i % every < every / 2, start(), 3);
    assert.ok(count(events, 'skip') <= 1, `${count(events, 'skip')} skips, pressing every ${every} steps`);
  }
  assert.equal(count(cross(course, b => b.x > 42, start(), 3).events, 'skip'), 0);
});

test('a sharp landing goes under and comes up slow', () => {
  const course = lake(50);
  const b: Bird = { ...newBird(), x: 45, y: 6, vx: 15, vy: -20, mode: 'air' };
  const { events } = cross(course, () => false, b, 1.2);
  assert.ok(events.includes('dunk') && !events.includes('skim'));
  assert.ok(b.mode === 'swim' && b.vx <= t.swimSpeed);
  const soft = cross(course, () => true, { ...newBird(), x: 45, y: 1, vx: 15, vy: -3, mode: 'fly', flight: true, held: true }, 0.4);
  assert.ok(soft.events.includes('skim') && !soft.events.includes('dunk'));
});

test('a flap gets onto a log, never takes off, and is no quicker than paddling', () => {
  const course = lake(50);
  const start = (): Bird => ({ ...newBird(), x: 42, y: -0.4, mode: 'swim', wet: true, meter: 1 });
  const paddle = cross(course, () => false, start());
  const flap = cross(course, (_, i) => i % 60 < 30, start());
  assert.ok(flap.events.includes('flap') && !flap.events.includes('takeoff'));
  assert.ok(flap.seconds > paddle.seconds * 0.97);
  const log = { ...course, boxes: [{ x: 50, y: -0.6, w: 3, h: 1.1 }] };
  assert.ok(cross(log, () => false, start(), 10).b.x < 50);
  assert.ok(cross(log, (_, i) => i % 60 < 30, start(), 25).b.x > 53);
});

test('the cue to skip comes on only when a press would be a good one', () => {
  const course = lake(50);
  for (let early = 0; early < 60; early++) {
    const b: Bird = { ...newBird(), x: 45, y: 1, vx: 14, vy: 0, mode: 'air', wet: true };
    let cued = false;
    const { events } = cross(course, (now, i) => {
      if (i === early) {
        cued = canSkip(now, t, course);
      }
      return i === early;
    }, b, 0.5);
    if (Math.abs(Math.abs(b.off) - t.skipSoft) <= DT) {
      continue; // on the edge, where the cue can be a step out
    }
    assert.equal(count(events, 'skip') === 1 && Math.abs(b.off) <= t.skipSoft, cued, `pressed ${early} steps in, off by ${b.off}`);
  }
});

test('the practice lakes can be got round without a single skip, and much faster with them', () => {
  const round = (late: number): number => {
    const b = newBird();
    for (let i = 0; i < 150 / DT && b.laps === 0; i++) {
      const { clock } = b;
      const events = step(b, { ...none, right: true, jump: !b.held && b.mode === 'skim' && b.skim >= late - DT / 2 }, t, DT, LAKES);
      assert.ok(!events.includes('fell'));
      if (b.laps > 0) {
        return clock;
      }
    }
    return Infinity;
  };
  const [good, never] = [round(0.004), round(9)];
  assert.ok(good < 35 && never > good * 2 && never < 150, `${good} against ${never}`);
});

test('a press in time skips however hard it came down, and gliding in gains the most', () => {
  const course = lake(100);
  const enter = (vy: number, press: number): Crossing => { // press is in seconds from touching down
    const start = (): Bird => ({ ...newBird(), x: 45, y: 3, vx: 15, vy, mode: 'air' });
    let touch = 0;
    for (const b = start(); !b.wet; touch++) {
      step(b, { ...none, right: true }, { ...t, gravityDown: 0 }, DT, course);
    }
    const b = start();
    const events: Happening[] = [];
    for (let i = 0; i < touch + 0.2 / DT; i++) {
      const jump = i >= touch + press / DT && i < touch + press / DT + 5;
      events.push(...step(b, { ...none, right: true, jump }, { ...t, gravityDown: 0, hangGravity: 0, flutterFall: 99 }, DT, course));
      if (events.includes('skip')) {
        break;
      }
    }
    return { b, events, skimmed: 0, seconds: 0 };
  };
  for (const late of [-0.05, 0, 0.05]) {
    assert.ok(enter(-28, late).events.includes('skip') && !enter(-28, late).events.includes('dunk'), String(late));
  }
  assert.ok(enter(-28, 0.15).events.includes('dunk'));
  const [hard, glide] = [enter(-28, 0).b.vx, enter(-5, 0).b.vx];
  assert.ok(hard > 18 && glide > hard + 3, `${hard} ${glide}`);
});
