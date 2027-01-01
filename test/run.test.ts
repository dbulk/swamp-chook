import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { newBird, step, type Input } from '../src/bird.ts';
import { unpack, type Recording } from '../src/recorder.ts';
import { medalFor, Run } from '../src/run.ts';
import { defaults } from '../src/tuning.ts';
import { COURSES, STRETCH } from '../src/world.ts';

const DT = 1 / 240;
const none: Input = { left: false, right: false, up: false, down: false, jump: false };

function finish (run: Run): void {
  for (let i = 0; i < 90 / DT && run.finished === undefined; i++) {
    run.step({ ...none, right: true, jump: i % 127 < 94 }, DT);
  }
}

test('a lap is timed, keeps its path as the ghost, and leads into the next', () => {
  const run = new Run(STRETCH, defaults());
  const ended: boolean[] = [];
  run.onEnd = (finished) => { ended.push(finished); };
  finish(run);
  assert.ok(run.finished !== undefined && run.finished.best);
  assert.equal(run.best?.time, run.finished.time);
  assert.ok((run.best?.dots.length ?? 0) > 60);
  assert.ok(run.time < 0.1);
  run.restart();
  assert.deepEqual(ended, [true, false]);
  assert.equal(run.bird.x, 5);
  assert.ok(run.best !== undefined);
});

test('medals go by the time', () => {
  assert.equal(medalFor(STRETCH, 20), 'gold');
  assert.equal(medalFor(STRETCH, 26), 'silver');
  assert.equal(medalFor(STRETCH, 30), 'bronze');
  assert.equal(medalFor(STRETCH, 90), undefined);
});

// If the rules or the stretch change on purpose, these runs no longer fit, and this test goes.
// Falls now start again somewhere else, and swoops give a different boost, so runs with either are left out.
test('the first runs Dave recorded without a fall or a swoop still play the same', () => {
  const folder = new URL('../playtest/dave/', import.meta.url);
  const files = readdirSync(folder);
  assert.equal(files.length, 11);
  let same = 0;
  for (const file of files) {
    const { course: name, start, inputs, tuning, end } = JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Recording;
    const course = COURSES.find((found) => found.name === name);
    const bird = { ...newBird(), ...start };
    let changed = false;
    for (const [keys, steps] of inputs) {
      for (let i = 0; i < steps; i++) {
        const events = step(bird, unpack(keys), { ...defaults(), ...tuning }, DT, course);
        changed ||= events.some((event) => ['fell', 'boost', 'mistimed'].includes(event));
      }
    }
    same += Number(!changed);
    assert.ok(changed || Math.hypot(bird.x - end.x, bird.y - end.y) < 0.001, file);
  }
  assert.equal(same, 3);
});
