import assert from 'node:assert/strict';
import { test } from 'node:test';
import './browser.ts'; // for the report
import { newBird, step, type Bird, type Input } from '../src/bird.ts';
import { awards } from '../src/report.ts';
import { catchMedal, Run } from '../src/run.ts';
import { chase, newThief, type Thief } from '../src/thief.ts';
import { defaults } from '../src/tuning.ts';
import { CHASES, MAGPIE, RIVER, STOAT } from '../src/levels.ts';
import { PACES, STRIDE } from '../src/paces.ts';
import { groundAt, type Chase } from '../src/world.ts';

const DT = 1 / 240;
const none: Input = { left: false, right: false, up: false, down: false, jump: false };
const t = defaults();
const rules = STOAT.chase as Chase;

/** Sends the thief the whole way, with the bird kept some way behind it at a height */
function flee (high: number, back: number, seed = 1, t = defaults()): { thief: Thief; ways: number[]; seconds: number; steepest: number } {
  const thief = newThief(t, seed);
  const ways: number[] = [];
  let steepest = 0;
  for (let i = 1; i < 140 / DT; i++) {
    const { fork, y } = thief;
    const bird: Bird = { ...newBird(), x: thief.x - back, y: high };
    const outcome = chase(thief, bird, t, DT, STOAT, rules);
    steepest = Math.max(steepest, Math.abs(thief.y - y) / DT);
    if (thief.fork > fork) {
      ways.push(thief.way);
    }
    if (outcome === 'escaped') {
      return { thief, ways, seconds: i * DT, steepest };
    }
  }
  throw new Error('never got away');
}

test('it starts in sight', () => {
  assert.ok(newThief(t, 1).x - 5 < 12);
});

test('it runs its own race, just as fast whether the bird is on its heels, far behind or ahead', () => {
  const far = flee(60, 200).seconds;
  for (const back of [2, 8, 15, -10]) {
    assert.equal(flee(60, back).seconds, far, `${back} behind`);
  }
});

test('a dodge never gains it ground', () => {
  for (let seed = 1; seed < 12; seed++) {
    const level = { ...t, hills: 0 }; // as it may take another way, with other hills
    assert.ok(flee(0, 2, seed, level).seconds >= flee(60, 200, seed, level).seconds, String(seed));
  }
});

test('its choices differ from try to try, and the same seed makes the same ones', () => {
  const tries = Array.from({ length: 12 }, (_, seed) => flee(0, 30, seed));
  assert.ok(new Set(tries.map(({ ways }) => ways.join())).size > 5);
  assert.ok(new Set(tries.map(({ seconds }) => seconds.toFixed(1))).size > 5);
  assert.deepEqual(flee(0, 30, 3), tries[3]);
  assert.ok(tries.every(({ ways, steepest }) => ways.length === rules.forks.length && steepest < 60));
});

test('it often keeps away from where the bird has been', () => {
  const top = (high: number): number =>
    Array.from({ length: 40 }, (_, seed) => flee(high, 30, seed).ways[0]).filter((way) => way === 3).length;
  assert.ok(top(0) > top(14) + 8, `${top(0)} ${top(14)}`);
});

test('after a dodge it has to rest', () => {
  const thief = newThief(t, 1);
  let count = 0;
  for (let i = 1; i < 0.8 / DT; i++) {
    count += Number(chase(thief, { ...newBird(), x: thief.x - 2, y: 0 }, t, DT, STOAT, rules) === 'jink');
  }
  assert.equal(count, 1);
});

test('touching it wins, letting it go loses, and either way the next try is ready', () => {
  const run = new Run(STOAT, t);
  const ends: boolean[] = [];
  run.onEnd = (caught) => { ends.push(caught); };
  let again = 0;
  const go = (seconds: number): void => {
    for (let i = 0; i < seconds / DT; i++) {
      again += run.step(none, DT).filter((event) => event === 'again').length;
    }
  };
  go(1);
  assert.ok(run.thief);
  Object.assign(run.bird, { x: run.thief.x, y: run.thief.y });
  go(0.1);
  assert.equal(run.finished?.caught, true);
  assert.equal(ends[0], true);
  go(2);
  assert.equal(again, 1);
  assert.ok(run.time < 1 && run.bird.x === 5 && run.best !== undefined);
  assert.ok(run.report && run.report.moments.length > 20);
  assert.equal(run.report.marks.at(-1)?.what, 'caught');
  assert.ok(awards(run.report, true).length > 0);

  go(90);
  assert.equal(run.last?.caught, false);
  assert.equal(again, 2);
  assert.ok((run.last?.far ?? 0) >= 1);
});

test('each kind has its own ways of dodging', () => {
  const dodges = (course: typeof STOAT, x: number, over: number): string => {
    const seen = Array.from({ length: 20 }, (_, seed) => {
      const thief = { ...newThief(t, seed), x, y: 0, base: 0 };
      chase(thief, { ...newBird(), x: x - 2, y: over }, t, DT, course, course.chase as Chase);
      return thief.dodge;
    });
    return [...new Set(seen)].sort().join(' ');
  };
  assert.equal(dodges(STOAT, 30, 0), 'leap');
  assert.equal(dodges(STOAT, 30, 3), 'double skid');
  assert.equal(dodges(RIVER, 125, 0), 'sink');
  assert.equal(dodges(MAGPIE, 30, 0), 'drop soar');
});

test('she starts on the ground in every level, not in it', () => {
  for (const course of CHASES) {
    const { x, y } = newBird();
    assert.equal(groundAt(course, x)?.y, y, course.name);
  }
});

test('every level has a pace for its thief all the way to the den', () => {
  for (const course of CHASES.slice(0, 10)) {
    assert.equal(PACES[course.name]?.length, Math.ceil((course.chase as Chase).den / STRIDE), course.name);
  }
});

test('the forks of every level come before the den', () => {
  for (const course of CHASES) {
    const { den, forks } = course.chase as Chase;
    assert.ok(den < course.length && forks.every(({ from, to }) => from < to && to < den), course.name);
  }
});

test('the river carries you along, and its great fall opens your wings', () => {
  const b: Bird = { ...newBird(), x: 408, y: -6.4, mode: 'swim', wet: true };
  let low = 0;
  for (let i = 0; i < 6 / DT && b.x < 440; i++) {
    step(b, { ...none, right: true, jump: b.x > 420 }, t, DT, RIVER);
    low = b.x > 421 && b.mode === 'fly' ? Math.min(low, b.y) : low;
  }
  assert.ok(b.x >= 440 && low < -6, `${b.x} ${b.mode} ${low}`);
  const still: Bird = { ...newBird(), x: 340, y: -6.4, mode: 'swim', wet: true };
  for (let i = 0; i < 1 / DT; i++) {
    step(still, none, t, DT, RIVER);
  }
  assert.ok(still.x > 343);
});

test('rising air carries it up, and a pad gives way', () => {
  const b: Bird = { ...newBird(), x: 740, y: -30, mode: 'air' };
  for (let i = 0; i < 1 / DT; i++) {
    step(b, { ...none, jump: true }, t, DT, RIVER);
  }
  assert.ok(b.y > -29, String(b.y));
  const pad: Bird = { ...newBird(), x: 138, y: 0.4 };
  for (let i = 0; i < 1 / DT; i++) {
    step(pad, none, t, DT, RIVER);
  }
  assert.ok(pad.mode === 'swim', `${pad.mode} ${pad.x} ${pad.y}`);
});

test('catching it early is worth more', () => {
  assert.deepEqual([0.3, 0.5, 0.9].map(catchMedal), ['gold', 'silver', 'bronze']);
});
