import type { Bird } from './bird.ts';
import type { GameElement } from './main.ts';
import { buildPanel } from './panel.ts';
import { Recorder } from './recorder.ts';

/**
 * Sliders for everything that affects feel, and a recorder that saves each run to playtest/runs/ on this computer.
 * Only `npm start` has them. Add ?plain to the address to record someone without showing them any of it.
 */
export function playtest (): void {
  const game = document.querySelector<GameElement>('swamp-chook');
  if (game === null) {
    return;
  }
  const plain = new URLSearchParams(location.search).has('plain');
  const { tuning } = game;
  const recorder = new Recorder();
  let bird: Bird | undefined;
  let course = '';
  game.playtest = {
    began: (run) => {
      ({ bird, course: { name: course } } = run);
      recorder.begin(run.bird, tuning);
    },
    ended: (run, finished) => { recorder.end(run.course.name, run.bird, tuning, finished); },
    stepped: (input) => { recorder.add(input); },
    status: ({ bird: { vx, vy, y, mode, stalled }, perfect, pulls, falls }) => plain ? '' :
      `\nSpeed ${Math.hypot(vx, vy).toFixed(1)}, height ${y.toFixed(1)}, ${stalled && mode === 'fly' ? 'stalled' : mode}
Pulls ${perfect} perfect of ${pulls}, falls ${falls}${tuning.gameSpeed < 1 ? '\nSlow motion' : ''}`
  };
  window.addEventListener('pagehide', () => {
    if (bird !== undefined) {
      recorder.end(course, bird, tuning, false);
    }
  });
  if (plain) {
    tuning.showExpert = 0;
    return;
  }
  const panel = buildPanel(tuning);
  document.body.append(panel);
  const show = (shown: boolean): void => {
    panel.hidden = !shown;
    document.body.style.paddingRight = shown ? '300px' : '';
  };
  show(true);
  window.addEventListener('keydown', ({ code, ctrlKey, metaKey, altKey }) => {
    if (code === 'KeyH' && !ctrlKey && !metaKey && !altKey) {
      show(panel.hidden === true);
    }
  });
}
