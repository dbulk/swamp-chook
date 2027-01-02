import { choose, el, link } from '@dbulk/game-shell';
import { Shell, type Content } from '@dbulk/game-shell/shell';
import { ripeness, skipNear, type Input } from './bird.ts';
import { artFor, prepare } from './art.ts';
import { Controls } from './controls.ts';
import { Loop } from './loop.ts';
import { showReport } from './report.ts';
import { Run } from './run.ts';
import { Sound } from './sound.ts';
import styles from './styles.ts';
import { defaults } from './tuning.ts';
import { View } from './view.ts';
import { COURSES, type Course } from './world.ts';

const REPO = 'https://github.com/dbulk/swamp-chook';

const seconds = (time: number): string => `${time.toFixed(2)} s`;

/** What the tools for playtesting add. See playtest.ts. */
export interface Playtest {
  began: (run: Run) => void
  ended: (run: Run, finished: boolean) => void
  stepped: (input: Input) => void
  status: (run: Run) => string
}

export class GameElement extends Shell {
  /** What the sliders change while playtesting */
  readonly tuning = defaults();
  playtest: Playtest | undefined;
  protected readonly sound = new Sound(this.volume);
  private chosen: Course = COURSES[0];
  protected readonly choices = choose('Course', COURSES.map(({ name, title }) => [name, title ?? name] as const), this.chosen.name,
    (name) => {
      this.chosen = COURSES.find((course) => course.name === name) ?? COURSES[0];
      void prepare(this.chosen);
    });
  private run = new Run(this.chosen, this.tuning);
  private readonly controls = new Controls();
  readonly view = new View(this.tuning);
  private readonly fill = el('span');
  private readonly meter = el('span', { className: 'meter' }, this.fill);
  private readonly words = el('span');
  private readonly loop = new Loop((dt) => { this.step(dt); }, (elapsed) => { this.frame(elapsed); });
  private owed = 0; // part of a step, in slow motion

  constructor () {
    super({ name: 'Swamp Chook', prefix: 'swamp-chook:', styles, countIn: true });
    void prepare(this.chosen);
    this.page.append(el('div', { className: 'field' }, this.view.canvas, el('p', { className: 'status' }, this.meter, this.words)));
  }

  protected newGame (): void {
    this.playtest?.ended(this.run, false);
    this.run = new Run(this.chosen, this.tuning);
    this.run.onBegin = () => { this.playtest?.began(this.run); };
    this.run.onEnd = (finished) => { this.playtest?.ended(this.run, finished); };
    this.run.onBegin();
    this.view.settle(this.run);
    this.fetch();
  }

  /** This level's art, and then the next one's while this one is played */
  private fetch (): void {
    const { course } = this.run;
    const next = COURSES[COURSES.indexOf(course) + 1];
    void prepare(course).then(() => {
      if (this.run.course === course) {
        this.draw(0); // it may still be counting in
      }
      return next && prepare(next);
    });
  }

  protected setPlaying (playing: boolean): void {
    if (playing) {
      this.loop.start();
    } else {
      this.loop.stop();
      this.controls.clear();
      this.sound.blow(false, 0, 0);
    }
  }

  protected startCount (): void {
    this.draw(0);
  }

  protected helpContent (): Content {
    return ['Get to the white line, or catch the thief before it reaches its den. How you get there is up to you.',
      'Arrow keys or WASD to move, Space to jump, R to start again. Or use a gamepad.'];
  }

  protected creditsContent (): Content {
    return [el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
      '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`)),
    el('p', {}, 'The regions are real, and the landscapes in the game are made up. Rotorua’s hot springs are taonga, treasures. Te Arawa, Tūhourangi and Ngāti Wāhiao have ',
      link('lived in the region', 'https://www.sciencelearn.org.nz/resources/1386-restoring-rotorua-s-natural-geothermal-taonga'), ' for generations.')];
  }

  protected pauseContent (): Content {
    return this.helpContent();
  }

  protected keyDown (event: KeyboardEvent): void {
    if (this.controls.down(event.code, event.repeat)) {
      event.preventDefault(); // no scrolling
    } else if (event.code === 'KeyP') {
      this.pause();
    } else if (event.code === 'KeyR' && this.state === 'playing') {
      this.restart();
    }
  }

  protected listen (signal: AbortSignal): void {
    window.addEventListener('keyup', ({ code }) => { this.controls.up(code); }, { signal });
    window.addEventListener('blur', () => { this.controls.clear(); }, { signal });
  }

  private restart (): void {
    this.run.restart();
    this.view.settle(this.run);
  }

  private step (dt: number): void {
    if (!artFor(this.run.course)) {
      return; // nobody starts until there's something to see
    }
    this.owed += this.tuning.gameSpeed;
    if (this.owed < 1) {
      return;
    }
    this.owed -= 1;
    if (this.tuning.gameSpeed < 1) {
      this.run.counted = false;
    }
    const input = this.controls.read();
    this.playtest?.stepped(input);
    for (const event of this.run.step(input, dt)) {
      this.sound.play(event);
      this.view.show(event, this.run.bird);
      if (event === 'again') {
        this.view.settle(this.run);
        this.lookBack();
      }
    }
  }

  /** How the last chase went. The next has been set up, and starts when this closes. */
  private lookBack (): void {
    const { last, report } = this.run;
    if (last === undefined || report === undefined) {
      return;
    }
    const share = `${(100 * (last.far ?? 1)).toFixed(0)}% of the way`;
    const thief = report.course.chase?.kind ?? 'thief';
    this.interrupt(last.caught ? 'Got the egg!' : `The ${thief} got away`, [
      last.caught ? `${thief[0].toUpperCase()}${thief.slice(1)} caught in ${seconds(last.time)}, ${share}${last.medal === 'gold' ? '\n🥇 Gold!' : last.medal === 'silver' ? '\n🥈 Silver! Gold is by 40%' : '\n🥉 Bronze! Silver is by 60%'}${last.best ? ' Your best yet!' : ''}` : 'It reached its den, egg and all.',
      showReport(report, last.caught === true)
    ], last.caught ? 'Chase Again' : 'Try Again', { countIn: false });
  }

  private frame (elapsed: number): void {
    const { pause, restart } = this.controls.poll();
    if (pause) {
      this.pause();
    } else if (restart) {
      this.restart();
    }
    this.draw(elapsed);
    const { bird, course } = this.run;
    if (this.state === 'playing') {
      const skip = bird.mode === 'skim' ? 0 : skipNear(bird, this.tuning, course);
      this.sound.blow(bird.mode === 'fly' || skip > 0, Math.min(1, Math.hypot(bird.vx, bird.vy) / this.tuning.flyMax),
        Math.max(ripeness(bird, this.tuning), skip * 0.6));
    }
  }

  private draw (elapsed: number): void {
    const { run } = this;
    this.view.draw(run, elapsed);
    this.fill.style.transform = `scaleX(${run.bird.meter})`;
    this.meter.classList.toggle('full', run.bird.meter >= 1);
    const { finished, best, course: { medals } } = run;
    this.words.textContent = [
      artFor(run.course) ? seconds(run.time) : 'Loading…',
      medals && `Gold ${medals.gold}, silver ${medals.silver}, bronze ${medals.bronze}`,
      best && `Best ${seconds(best.time)}`,
      run.over > 0 && finished && (finished.caught ? 'Got it!' : 'It got away'),
      finished && finished.caught === undefined && `Finished in ${seconds(finished.time)}${finished.medal ? `: ${finished.medal}` : ''}`,
      this.playtest?.status(run)
    ].filter(Boolean).join('\n');
  }
}

customElements.define('swamp-chook', GameElement);

if (import.meta.env?.DEV) { // left out of the build
  void import('./playtest.ts').then(({ playtest }) => { playtest(); });
}
