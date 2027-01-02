import assert from 'node:assert/strict';
import { test } from 'node:test';
import { airAt, newBird, step, TALL, type Bird, type Input } from '../src/bird.ts';
import { CHASES } from '../src/levels.ts';
import { chase, newThief } from '../src/thief.ts';
import { defaults } from '../src/tuning.ts';
import { groundAt, pitAt, waterAt, type Chase, type Course } from '../src/world.ts';

const DT = 1 / 240;
const t = defaults();
const none: Input = { left: false, right: false, up: false, down: false, jump: false };
const course = (more: Partial<Course>): Course => ({ name: 'Bench', length: 400, pit: -14, ground: [[[-30, 0], [430, 0]]], boxes: [], bouncers: [], movers: [], ...more });
const running = (more: Partial<Bird> = {}): Bird => ({ ...newBird(), x: 20, vx: 15, ...more });
function go (b: Bird, on: Course, seconds: number, input: Partial<Input> = { right: true }, each?: (b: Bird) => void): Bird {
  for (let i = 0; i < seconds / DT; i++) {
    step(b, { ...none, ...input }, t, DT, on);
    each?.(b);
  }
  return b;
}

test('a geyser throws only someone who presses, and a blowhole throws anyone', () => {
  const beat = { period: 100, on: 90, phase: 0 };
  const highest = (press: boolean, jump: boolean): number => {
    let high = 0;
    const b = running({ held: false });
    go(b, course({ vents: [{ x: 22, y: 0, w: 4, h: 18, press, beat }] }), 2, { right: true, jump }, ({ y }) => { high = Math.max(high, y); });
    return high;
  };
  assert.ok(highest(true, true) > 16);
  assert.ok(Math.abs(highest(true, false) - t.ventHop) < 0.3);
  assert.ok(Math.abs(highest(false, false) - 18) < 0.5);
});

test('a roof keeps it under, and ice keeps its speed', () => {
  const cave = course({ roofs: [[[-30, 8], [60, 8], [90, 5], [430, 5]]] });
  go(running({ meter: 1 }), cave, 4, { right: true, jump: true }, (b) => { assert.ok(b.y + TALL <= 8.01 && (b.x < 91 || b.y + TALL <= 5.01), `${b.x} ${b.y}`); });
  const after = (ice: Course['ice']): number => go(running({ vx: 25 }), course({ ice }), 0.8).vx;
  assert.ok(after([[0, 400]]) > after(undefined) + 4);
});

test('a skip keeps the speed of the river, and smooth water pays more', () => {
  const far = (flow: number, glass: boolean): Bird => {
    const river = course({ ground: [[[-30, 0], [20, 0]], [[420, 0], [430, 0]]], pools: [{ x: 20, w: 400, y: -0.1, flow, glass }] });
    const b = running({ x: 21, y: -0.1, vx: 15, mode: 'skim', wet: true });
    for (let i = 0; i < 3 / DT; i++) {
      step(b, { ...none, right: true, jump: b.mode === 'skim' && !b.held }, t, DT, river);
    }
    return b;
  };
  assert.ok(far(10, false).x > far(0, false).x + 25);
  assert.ok(far(0, true).vx > far(0, false).vx + 2);
});

test('a swell carries a paddling bird until it can skip again', () => {
  const sea = course({ ground: [[[-30, 0], [20, 0]], [[420, 0], [430, 0]]], pools: [{ x: 20, w: 400, y: -0.1, swell: { high: 1.8, long: 36, speed: 11 } }] });
  let quickest = 0;
  go(running({ x: 60, y: -2, vx: 4, mode: 'swim', wet: true }), sea, 8, { right: true }, (b) => {
    quickest = Math.max(quickest, b.vx);
    assert.ok(Math.abs(b.y - waterAt(sea.pools?.[0] as never, b.x, b.clock).y) < 1.2);
  });
  assert.ok(quickest > t.skimSpeed, String(quickest));
});

test('a ferry carries it along, and it keeps that speed on leaving', () => {
  const on = course({ boxes: [{ x: 10, y: 0, w: 40, h: 1, travels: { speed: 4, until: 60 } }] });
  const b = go({ ...newBird(), x: 20, y: 1 }, on, 1, {});
  assert.ok(Math.abs(b.x - 24) < 0.2, String(b.x));
  step(b, { ...none, jump: true }, t, DT, on);
  assert.ok(Math.abs(b.vx - 4) < 0.3, String(b.vx));
});

test('a brittle ledge breaks under a sloppy landing and not under a gentle one', () => {
  const on = course({ ground: [[[-30, 0], [10, 0]], [[40, 0], [430, 0]]], boxes: [{ x: 15, y: -1, w: 20, h: 1, sinks: 5, brittle: true }] });
  const from = (vy: number): number => go({ ...newBird(), x: 20, y: 0.5, vx: 5, vy, mode: 'air', flight: true }, on, 0.3, {}).y;
  assert.ok(from(-25) < -0.5 && from(-5) >= 0);
});

test('every thief gets home if nobody chases it, and starts and ends on solid ground', () => {
  for (const level of CHASES) {
    const rules = level.chase as Chase;
    const thief = newThief(t, 7919);
    const nobody = { ...newBird(), y: 900 };
    let seconds = 0;
    while (chase(thief, nobody, t, DT, level, rules) !== 'escaped') {
      seconds += DT;
      assert.ok(seconds < level.length / 12, level.name);
    }
    assert.ok(seconds > level.length / 26, `${level.name} ${seconds}`);
    const den = groundAt(level, rules.den);
    assert.ok(den && den.y > pitAt(level, rules.den) && groundAt(level, 5), level.name);
  }
});

test('one shark comes for someone skipping well, and good skips get away from it', () => {
  const sea = course({ length: 900, ground: [[[-30, 0], [20, 0]], [[820, 0], [930, 0]]], pools: [{ x: 20, w: 800, y: -0.1 }], sharks: [[20, 820]] });
  const seen = (stopAfter: number): string => {
    const b = running({ x: 30, y: -0.1, vx: 15, mode: 'skim', wet: true });
    const found: string[] = [];
    let skips = 0;
    for (let i = 0; i < 20 / DT; i++) {
      const happened = step(b, { ...none, right: true, jump: skips < stopAfter && b.mode === 'skim' && !b.held }, t, DT, sea);
      skips += Number(happened.includes('skip'));
      found.push(...happened.filter((event) => event === 'shark' || event === 'bite' || event === 'outran'));
    }
    return found.join(' ');
  };
  assert.equal(seen(0), '', 'not for someone slow');
  assert.equal(seen(t.sharkStreak), 'shark bite');
  assert.equal(seen(99), 'shark outran');
});

test('a boat always takes her aboard from the water', () => {
  const sea = course({ ground: [[[-30, 0], [20, 0]], [[420, 0], [430, 0]]], pools: [{ x: 20, w: 400, y: -0.1 }], boxes: [{ x: 60, y: -1.6, w: 30, h: 1.9, hull: true }] });
  for (const [y, vy] of [[-0.1, 8], [-1.1, 0], [-0.5, -3]]) {
    const b = go(running({ x: 59, y, vx: 14, vy, mode: 'air', wet: true }), sea, 0.5);
    assert.ok(b.vx > 12 && b.x > 62, `${y} ${vy} ${b.x}`);
  }
});

test('a squall moves, and blows back only what is up in it', () => {
  const windy = course({ lifts: [{ x: 60, y: 5.5, w: 28, h: 80, up: 0, along: -16, travels: { speed: -3, until: 90 } }] });
  assert.equal(airAt(windy, 70, 8, 0).along, -16);
  assert.equal(airAt(windy, 70, 3, 0).along, 0);
  assert.equal(airAt(windy, 87, 8, 10).along, 0);
  assert.equal(airAt(windy, 40, 8, 10).along, -16);
});
