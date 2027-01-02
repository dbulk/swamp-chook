import assert from 'node:assert/strict';
import { test } from 'node:test';
import { audioState, isRunning, look, press, wait } from './browser.ts';
import type { Run } from '../src/run.ts';

await import('../src/main.ts'); // once there's a browser for it
const { prepare } = await import('../src/art.ts');
const { COURSES } = await import('../src/world.ts');
await Promise.all(COURSES.map(prepare));

type Chook = HTMLElement & { run: Run, state: string };

const skip = (): void => { press('Enter'); };

function play (): Chook {
  const element = document.createElement('swamp-chook') as Chook;
  document.body.replaceChildren(element);
  wait(1);
  look(element).click('Play');
  skip();
  skip();
  wait(0.02); // past the opening and the card
  return element;
}

const key = (type: string, code: string): void => {
  document.body.dispatchEvent(new KeyboardEvent(type, { key: code, code, bubbles: true, composed: true, cancelable: true }));
};

test('held keys run, and letting go stops', () => {
  const element = play();
  key('keydown', 'ArrowRight');
  wait(1);
  const { x, vx } = element.run.bird;
  assert.ok(x > 10 && vx > 10);
  key('keyup', 'ArrowRight');
  wait(2);
  assert.equal(element.run.bird.vx, 0);
});

test('pausing stops the bird and lets go of the keys', () => {
  const element = play();
  key('keydown', 'ArrowRight');
  wait(0.5);
  press('Escape');
  assert.equal(isRunning(), false);
  const { x, vx } = element.run.bird;
  wait(1);
  look(element).click('Resume');
  wait(3.5); // the count
  assert.equal(element.state, 'playing');
  assert.ok(element.run.bird.x - x < vx, 'it only coasts');
});

test('a key held through the count works from the start', () => {
  const element = play();
  press('Escape');
  wait(1);
  look(element).click('Resume');
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', code: 'KeyD', repeat: true, bubbles: true, composed: true }));
  wait(4);
  assert.ok(element.run.bird.vx > 1);
  key('keyup', 'KeyD');
});

test('the opening and its card play through to the level', () => {
  const element = document.createElement('swamp-chook') as Chook;
  document.body.replaceChildren(element);
  look(element).click('Play');
  const told = (): boolean => element.shadowRoot?.querySelector('.telling') === null;
  wait(10);
  assert.equal(element.run.time, 0);
  assert.equal(told(), false);
  wait(30);
  assert.ok(told() && element.run.time > 0);
});

test('a key skips the opening to its card, and another to the level', () => {
  const element = document.createElement('swamp-chook') as Chook;
  document.body.replaceChildren(element);
  look(element).click('Play');
  wait(1);
  skip();
  wait(0.5);
  assert.equal(element.run.time, 0);
  skip();
  wait(0.5);
  assert.ok(element.run.time > 0);
});

test('the opening can be paused, and carries on without a count', () => {
  const element = document.createElement('swamp-chook') as Chook;
  document.body.replaceChildren(element);
  look(element).click('Play');
  wait(1);
  press('Escape');
  assert.equal(isRunning(), false);
  wait(1);
  look(element).click('Resume');
  assert.equal(element.state, 'playing');
  assert.ok(element.shadowRoot?.querySelector('.telling'));
});

test('R starts the run again', () => {
  const element = play();
  key('keydown', 'ArrowRight');
  wait(1);
  key('keyup', 'ArrowRight');
  press('r', 'KeyR');
  wait(0.05);
  assert.ok(element.run.bird.x < 6 && element.run.time < 0.1);
});

test('the help gives nothing away', () => {
  const element = document.createElement('swamp-chook');
  document.body.replaceChildren(element);
  look(element).click('How to Play');
  assert.doesNotMatch(look(element).text, /div(e|ing)|fly|pull|boost/i);
});

test('its audio stops when it leaves the page', () => {
  const element = play();
  assert.equal(audioState(), 'running');
  element.remove();
  assert.equal(audioState(), 'closed');
});
