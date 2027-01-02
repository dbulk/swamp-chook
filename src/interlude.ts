import { el } from '@dbulk/game-shell';
import type { Card } from './card.ts';
import { CARDS } from './cards.ts';
import type { KindName } from './thief.ts';

const LASTS = 6; // seconds, which is time to read it

/** A chapter's card by itself, before its level. The first chapter's comes at the end of the opening. */
export class Interlude {
  readonly canvas = el('canvas', { role: 'img', ariaLabel: 'Loading' });
  private card: Card | undefined; // once it's here
  private time = 0;
  private readonly still: boolean;
  private freed = false;

  /** @param still shows all of it at once */
  constructor (kind: KindName, still: boolean) {
    this.still = still;
    CARDS[kind]?.().then((Made) => {
      if (!this.freed) {
        this.card = new Made();
        this.canvas.ariaLabel = this.card.words;
      }
    }).catch(() => { this.skip(); }); // on with the level
  }

  get done (): boolean {
    return this.time >= LASTS;
  }

  skip (): void {
    this.time = LASTS;
  }

  free (): void {
    this.freed = true;
    this.card?.free();
  }

  /** Lets time pass, once it's painted. It makes no sound. */
  play (elapsed: number): [] {
    if (this.card?.ready) {
      this.time += elapsed;
    }
    return [];
  }

  draw (): void {
    const { canvas, card } = this;
    const c = canvas.getContext('2d') as CanvasRenderingContext2D;
    const ratio = window.devicePixelRatio || 1;
    const [wide, high] = [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)];
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    try {
      card?.prepare(wide, high);
    } catch {
      this.skip(); // no WebGL to paint it with
      return;
    }
    if (card?.ready) {
      card.draw(c, wide, high, this.still ? LASTS : this.time);
    } else {
      c.fillStyle = '#f6e3bd';
      c.fillRect(0, 0, wide, high);
    }
  }
}
