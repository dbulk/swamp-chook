import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canSkip, newBird, onWater, step, type Bird, type Happening, type Input } from '../src/bird.ts';
import { defaults } from '../src/tuning.ts';
import type { Course } from '../src/world.ts';

const DT = 1 / 240;
const none: Input = { left: false, right: false, up: false, down: false, run: false, jump: false };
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
    events.push(...step(b, { ...none, right: true, run: true, jump: jump(b, i) }, t, DT, course));
    if (b.mode === 'skim') {
      skimmed = b.x;
    }
  }
  return { b, events, skimmed: skimmed - 40, seconds: i * DT };
}
const count = (events: Happening[], what: Happening): number => events.filter(e => e === what).length;
const timed = (course: Course) => (b: Bird): boolean => !b.held && b.press > t.skipRest && b.mode === 'skim' && canSkip(b, t, course);

test('a run-up carries over a pond, but not a lake', () => {
  const pond = cross(lake(8), () => false);
  assert.ok(pond.b.vx > t.skimSpeed && pond.b.mode === 'ground');
  const far = cross(lake(50), () => false);
  assert.ok(far.skimmed < 15);
  assert.ok(far.b.x >= 90 && !far.events.includes('fell'), 'paddles the rest');
});

test('timed skips go much further, and run out', () => {
  const course = lake(200);
  const { events, skimmed, b } = cross(course, timed(course), newBird(), 15);
  assert.ok(count(events, 'skip') >= 3, `${count(events, 'skip')} skips`);
  const without = cross(course, () => false, newBird(), 15).skimmed;
  assert.ok(skimmed > without * 2 && skimmed < 100, `${skimmed} blocks, against ${without}`);
  assert.ok(Math.abs(b.vx) <= t.swimSpeed + 0.01);
});

test('holding or mashing jump does not skip', () => {
  const course = lake(50);
  const start = (): Bird => ({ ...newBird(), x: 39, vx: t.runSpeed });
  for (const every of [12, 20, 30, 48]) {
    const { events } = cross(course, (b, i) => (onWater(b) || b.wet) && i % every < every / 2, start(), 3);
    assert.ok(count(events, 'skip') <= 1, `${count(events, 'skip')} skips, pressing every ${every} steps`);
  }
  assert.equal(count(cross(course, b => b.x > 41, start(), 3).events, 'skip'), 0);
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

test('the cue to skip comes on only when a press would work', () => {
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
    assert.equal(count(events, 'skip') === 1, cued, `pressed ${early} steps in`);
  }
});
