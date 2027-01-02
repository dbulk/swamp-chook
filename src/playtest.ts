import type { Bird } from './bird.ts';
import type { GameElement } from './main.ts';
import { buildPanel } from './panel.ts';
import { Recorder } from './recorder.ts';
import { lookAtCard } from './watch-card.ts';
import { watch } from './watch.ts';

/**
 * Sliders for everything that affects feel, and a recorder that saves each run to playtest/runs/ on this computer.
 * Only `npm start` has them. Add ?plain to the address to record someone without showing them any of it, ?opening to watch the opening, or ?card=possum to look at a chapter's card.
 */
export function playtest (): void {
  const game = document.querySelector<GameElement>('swamp-chook');
  if (game === null) {
    return;
  }
  const who = new URLSearchParams(location.search).get('card');
  if (who !== null) {
    void lookAtCard(who);
    return;
  }
  if (new URLSearchParams(location.search).has('opening')) {
    watch();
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
      recorder.begin(run.bird, tuning, run.thief?.seed);
    },
    ended: (run, finished) => { recorder.end(run.course.name, run.bird, tuning, finished); },
    stepped: (input) => { recorder.add(input); },
    status: ({ thief, bird: { x, off, vx, vy, y, mode, stalled }, perfect, pulls, falls }) => plain ? '' :
      `\nSpeed ${Math.hypot(vx, vy).toFixed(1)}, height ${y.toFixed(1)}, ${stalled && mode === 'fly' ? 'stalled' : mode}
Pulls ${perfect} perfect of ${pulls}${pulls > 0 ? `, last ${Math.abs(1000 * off).toFixed(0)} ms ${off < 0 ? 'early' : 'late'}` : ''}, falls ${falls}${thief ? `\nThief ${(thief.x - x).toFixed(0)} ahead, speed ${thief.speed.toFixed(1)}` : ''}${tuning.gameSpeed < 1 ? '\nSlow motion' : ''}`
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
  game.view.debug = true;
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
