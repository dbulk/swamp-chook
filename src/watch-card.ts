import { CARDS } from './cards.ts';
import type { KindName } from './thief.ts';

const STYLES = `
body { display: flex; flex-direction: column; font: 15px system-ui, sans-serif; }
canvas { flex: 1; min-height: 0; width: 100%; }
nav { display: flex; gap: 12px; align-items: center; padding: 8px 12px; }
`;

/** Shows a chapter's card in place of the game, and holds it. Only `npm start` has it, at ?card=possum and so on. */
export async function lookAtCard (who: string): Promise<void> {
  const Made = await (CARDS[who as KindName] ?? CARDS.stoat)?.();
  if (!Made) {
    return;
  }
  const card = new Made();
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  const nav = document.createElement('nav');
  const again = Object.assign(document.createElement('button'), { textContent: 'Play it again' });
  let began = performance.now();
  again.addEventListener('click', () => { began = performance.now(); });
  nav.append(again, ...Object.keys(CARDS).map(name => Object.assign(document.createElement('a'), { href: `?card=${name}`, textContent: name })));
  document.body.replaceChildren(Object.assign(document.createElement('style'), { textContent: STYLES }), canvas, nav);
  const frame = (now: number): void => {
    canvas.width = Math.round(canvas.clientWidth * window.devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * window.devicePixelRatio);
    card.draw(c, canvas.width, canvas.height, (now - began) / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
