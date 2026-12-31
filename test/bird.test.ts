import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boostShare, newBird, step, type Bird, type Happening, type Input } from '../src/bird.ts';
import { defaults } from '../src/tuning.ts';
import { pack, unpack } from '../src/recorder.ts';
import { STRETCH } from '../src/world.ts';
import { LAZY, rhythm, sky } from '../playtest/sky.ts';

const DT = 1 / 240;
const none: Input = { left: false, right: false, up: false, down: false, jump: false };
const t = defaults();
type Pilot = (b: Bird, time: number) => Partial<Input>;

function play (seconds: number, pilot: Pilot, b = newBird()): { b: Bird; events: Happening[]; peak: number } {
  const events: Happening[] = [];
  let peak = b.y;
  for (let i = 0; i < seconds / DT; i++) {
    events.push(...step(b, { ...none, ...pilot(b, i * DT) }, t, DT));
    peak = Math.max(peak, b.y);
    assert.ok(Object.values(b).every(v => typeof v !== 'number' || Number.isFinite(v)), 'a number went bad');
  }
  return { b, events, peak };
}

test('a held jump reaches the height it says, and a tap much less', () => {
  const held = play(1, (_, s) => ({ jump: s < 0.6 })).peak;
  const tap = play(1, (_, s) => ({ jump: s < 0.03 })).peak;
  assert.ok(held > t.jumpHeight - 0.1 && held < t.jumpHeight + 0.8);
  assert.ok(tap < held * 0.5);
});

test('a jump pressed just before landing still counts', () => {
  const down = play(1.5, (b, s) => ({ jump: s < 0.02 || (b.vy < 0 && b.y < 0.5) }));
  assert.ok(down.events.filter(e => e === 'jump').length >= 2);
});

test('taking off needs a run-up', () => {
  assert.ok(!play(1.5, (_, s) => ({ right: true, jump: s > 0.4 })).events.includes('takeoff'));
  assert.ok(play(2.5, (_, s) => ({ right: true, jump: s > 2 })).events.includes('takeoff'));
});

test('good timing can stay up, and nothing else can', () => {
  const best = (late: number): number => Math.max(...[8, 10, 12, 14].map(slow => sky(t, rhythm(t, slow, late))));
  const timed = { good: best(0.035), early: best(-0.12), late: best(0.3) };
  const lazy = Object.fromEntries(Object.entries(LAZY).map(([name, pilot]) => [name, sky(t, pilot())]));
  assert.ok(timed.good >= 0);
  assert.ok(Math.max(timed.early, timed.late, ...Object.values(lazy)) < -0.03);
});

test('running right goes round and round, and is the same every time', () => {
  const run: Pilot = (b, s) => ({ right: true, jump: s % 0.9 < 0.5 });
  const one = play(60, run);
  const two = play(60, run);
  assert.deepEqual(one, two);
  assert.ok(one.b.laps >= 1);
});

test('a recorded run plays back the same, and a fall leaves room to run', () => {
  const b = newBird();
  const inputs: Input[] = [];
  for (let i = 0; i < 40 / DT; i++) {
    const input = { ...none, right: true, jump: i % 200 < 70 };
    inputs.push(unpack(pack(input)));
    step(b, input, t, DT, STRETCH);
  }
  const again = newBird();
  inputs.forEach(input => { step(again, input, t, DT, STRETCH); });
  assert.deepEqual(again, b);

  const fallen = { ...newBird(), x: 102, y: -13.99, vy: -20, mode: 'air' as const, safeX: 98, safeY: 0 };
  step(fallen, none, t, DT, STRETCH);
  assert.ok(fallen.x < 91 && fallen.x > 82, String(fallen.x));
});

test('falling after a long flight starts again just before the hole, clear of anything sharp', () => {
  const course = { ...STRETCH, spikes: [{ x: 137, y: 0, w: 2, h: 1 }] };
  const fallen = { ...newBird(), x: 153, y: -13.99, vy: -20, mode: 'air' as const, safeX: 30, safeY: 0 };
  assert.ok(step(fallen, none, t, DT, course).includes('fell'));
  assert.ok(fallen.x > 137 && fallen.x < 150 && fallen.y >= 0, String(fallen.x)); // the hole begins at 150
  assert.ok(fallen.x > 139.4, 'not in the brambles');
});

test('the nearer a pull is to the perfect moment, the more it gives, and the last few milliseconds most of all', () => {
  const t = defaults();
  const [spot, near, off, far] = [0, 0.012, 0.035, 0.1].map((late) => boostShare(late, t));
  assert.ok(spot === 1 && near > 0.85 && Math.abs(off - 0.5) < 0.01 && far < 0.15 && far > 0);
  assert.equal(boostShare(-0.02, t), boostShare(0.02, t));
});
