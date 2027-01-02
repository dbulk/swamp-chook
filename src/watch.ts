import { Opening, SHOTS, startOf } from './opening.ts';
import { Sound } from './sound.ts';

const STYLES = `
body { display: flex; flex-direction: column; font: 15px system-ui, sans-serif; }
canvas { flex: 1; min-height: 0; width: 100%; }
nav { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 12px; }
nav input { flex: 1 1 100%; }
output { font-variant-numeric: tabular-nums; }
`;

/** Plays the opening over and over in place of the game, to judge its timing. Only `npm start` has it, at ?opening. */
export function watch (): void {
  const opening = new Opening(new URLSearchParams(location.search).has('still'));
  const sound = new Sound({ of: () => 1 });
  const bar = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: opening.length, step: 0.01 });
  const says = document.createElement('output');
  const nav = document.createElement('nav');
  let speed = 1;
  let playing = true;
  let last = performance.now();
  const go = (time: number): void => { opening.time = time; };
  const button = (text: string, act: (self: HTMLButtonElement) => void): void => {
    const made = Object.assign(document.createElement('button'), { textContent: text });
    made.addEventListener('click', () => { act(made); made.blur(); });
    nav.append(made);
  };
  const starts = [...SHOTS.map(startOf), opening.length];
  nav.append(bar);
  button('Play or pause (Space)', () => { playing = !playing; });
  SHOTS.forEach((shot, i) => { button(`${i + 1} ${shot}`, () => { go(starts[i]); }); });
  button('Full speed', (self) => {
    speed = speed === 1 ? 0.25 : 1;
    self.textContent = speed === 1 ? 'Full speed' : 'Quarter speed';
  });
  nav.append(says);
  bar.addEventListener('input', () => { playing = false; go(Number(bar.value)); });
  bar.addEventListener('change', () => { bar.blur(); });
  window.addEventListener('pointerdown', () => { sound.unlock(); });
  window.addEventListener('keydown', (event) => {
    sound.unlock(); // browsers hold sound back until a click or key
    const shot = Number(event.key) - 1;
    if (event.code === 'Space') {
      event.preventDefault();
      playing = !playing;
    } else if (shot in SHOTS) {
      go(starts[shot]);
    }
  });
  document.body.replaceChildren(Object.assign(document.createElement('style'), { textContent: STYLES }), opening.canvas, nav);

  const frame = (now: number): void => {
    const elapsed = Math.min(0.1, (now - last) / 1000) * speed;
    last = now;
    if (playing) {
      opening.play(elapsed).forEach((cue) => { sound.play(cue); });
      if (opening.done) {
        go(0);
      }
    }
    opening.draw();
    bar.value = String(opening.time);
    says.value = `${opening.time.toFixed(2)} s in all. ${opening.now ? `${opening.now.shot} ${opening.now.t.toFixed(2)}` : 'The card'}`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
