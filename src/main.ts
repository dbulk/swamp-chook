import { el, link, reducedMotion } from '@dbulk/game-shell';
import { Shell, type Content } from '@dbulk/game-shell/shell';
import { COUNT, Game } from './game.ts';
import { seeded } from './random.ts';
import { Sound } from './sound.ts';
import styles from './styles.ts';

const formatScore = (score: number): string => score.toLocaleString();
const formatTime = (seconds: number): string => `${seconds.toFixed(1)} s`;

const REPO = 'https://github.com/dbulk/game-template';

const credits = (): Content => [
  el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
    '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`))
];

class GameElement extends Shell {
  protected readonly sound = new Sound(this.volume);
  private game = new Game(seeded(Date.now()));
  private request = 0; // the next frame, while it's playing
  private lastFrame = 0;
  private readonly time = el('p', { className: 'time' });
  private readonly board = el('div', { className: 'board' });

  constructor () {
    super({
      name: 'Game Template',
      prefix: 'game-template:',
      styles,
      scores: { board: 'main', format: formatScore }
    });
    this.page.append(this.time, this.board);
    this.drawBoard();
  }

  protected newGame (): void {
    this.game = new Game(seeded(Date.now()));
    this.drawBoard();
  }

  protected setPlaying (playing: boolean): void {
    this.board.classList.toggle('covered', !playing); // no planning ahead while the clock is stopped
    cancelAnimationFrame(this.request);
    if (playing) {
      this.lastFrame = performance.now();
      this.request = requestAnimationFrame(this.frame);
    }
  }

  protected helpContent (): Content {
    return [`Tap 1 to ${COUNT} in order, as fast as you can.`];
  }

  protected creditsContent (): Content {
    return credits();
  }

  protected pauseContent (): Content {
    return [];
  }

  private drawBoard (): void {
    this.board.replaceChildren(...this.game.numbers.map((number) => {
      const button = this.button(String(number), () => { this.tap(number, button); });
      return button;
    }));
    this.showTime();
  }

  private readonly frame = (now: number): void => {
    this.game.step(Math.max(0, now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.showTime();
    this.request = requestAnimationFrame(this.frame);
  };

  private tap (number: number, button: HTMLButtonElement): void {
    this.sound.unlock();
    const event = this.game.tap(number);
    if (event === null) {
      return;
    }
    this.sound.play(event);
    if (event === 'wrong') {
      if (!reducedMotion()) {
        button.animate({ translate: ['0', '-6px', '6px', '0'] }, 150);
      }
      return;
    }
    button.ariaDisabled = 'true';
    if (event === 'won') {
      const { score, time } = this.game;
      this.finish(`You scored ${formatScore(score)}`, { score, note: `In ${formatTime(time)}.` });
    }
  }

  private showTime (): void {
    this.time.textContent = formatTime(this.game.time);
  }
}

customElements.define('template-game', GameElement);
