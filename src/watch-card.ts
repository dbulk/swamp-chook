import { Card } from './card.ts';
import { Grass } from './reeds.ts';

const STYLES = `
body { display: flex; flex-direction: column; font: 15px system-ui, sans-serif; }
canvas { flex: 1; min-height: 0; width: 100%; }
nav { padding: 8px 12px; }
`;

/** Shows a chapter's card in place of the game, and holds it. Only `npm start` has it, at ?card. */
export function lookAtCard (): void {
  const card = new Card(new Grass());
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  const nav = document.createElement('nav');
  const again = Object.assign(document.createElement('button'), { textContent: 'Play it again' });
  let began = performance.now();
  again.addEventListener('click', () => { began = performance.now(); });
  nav.append(again);
  document.body.replaceChildren(Object.assign(document.createElement('style'), { textContent: STYLES }), canvas, nav);
  const frame = (now: number): void => {
    canvas.width = Math.round(canvas.clientWidth * window.devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * window.devicePixelRatio);
    card.draw(c, canvas.width, canvas.height, (now - began) / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
