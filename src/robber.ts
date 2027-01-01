import type { Bird } from './bird.ts';
import { blend, MIDDLE, Model, SPAN, type Pose } from './model.ts';
import { boundAt, GRIZZLED, MOVES, ROBBER, robberSizes, type MoveName } from './stoat-poses.ts';
import { crouching, type Thief } from './thief.ts';
import type { Tuning } from './tuning.ts';
import { groundAt, type Course } from './world.ts';

const LONG = 0.6; // metres from his nose to his rump, which the size slider sets in blocks
const HOP = Math.PI / 0.9; // blocks in one of his bounds, as in KINDS
const SNAP = 26; // how quickly he goes from one pose to the next
const GLANCES = 2.8; // seconds from one look back to the next
const GLANCE = 1; // and how long it lasts
const ease = (rate: number, elapsed: number): number => 1 - Math.exp(-rate * elapsed);

/** Poses the stoat from what the thief is doing. Nothing here changes how the game plays. */
export class Robber {
  private readonly model = new Model(ROBBER);
  private readonly pose: Pose = MOVES.stand.slice();
  private tilt = 0;
  private looking = 0; // how far round his head is, 0 to 1

  private choose (thief: Thief, caught: boolean, tuning: Tuning): MoveName | 'bound' {
    if (caught) {
      return 'caught';
    }
    if (crouching(thief, tuning)) {
      return 'crouch';
    }
    const into = thief.since - tuning.tell;
    switch (thief.dodge) {
      case 'leap': return into < 0.65 ? 'leap' : 'bound';
      case 'feint': return into < 0.3 || into > 0.55 && into < 1.2 ? 'leap' : into < 0.55 ? 'crouch' : 'bound';
      case 'skid': case 'double': return into < 0.35 ? 'skid' : 'bound';
      default: return 'bound';
    }
  }

  draw (c: CanvasRenderingContext2D, thief: Thief, bird: Bird, course: Course, tuning: Tuning, caught: boolean, old: boolean, x: number, y: number, scale: number, elapsed: number): void {
    const { pose } = this;
    const name = this.choose(thief, caught, tuning);
    const still = name === 'bound' && Math.abs(thief.speed) < 0.5;
    blend(pose, still ? MOVES.stand : name === 'bound' ? boundAt(thief.x / HOP - 0.5).pose : MOVES[name], ease(SNAP, elapsed));
    const glancing = name === 'bound' && thief.x > bird.x && thief.time % GLANCES > GLANCES - GLANCE;
    this.looking += ((glancing ? 1 : 0) - this.looking) * ease(12, elapsed);
    const shown = pose.slice();
    ROBBER.shape.bones.forEach((bone, i) => {
      if (/^(neck|head|lip)/.test(bone)) {
        for (let k = i * 3; k < i * 3 + 3; k++) {
          shown[k] += (MOVES.glance[k] - shown[k]) * this.looking;
        }
      }
    });
    const ground = groundAt(course, thief.x);
    const slope = ground && thief.y - ground.y < 1 ? ground.slope : 0;
    this.tilt += (slope - this.tilt) * ease(18, elapsed);

    const metre = tuning.thief / LONG; // blocks
    const size = SPAN * metre * scale;
    const picture = this.model.draw(shown, Math.min(1024, Math.max(64, Math.ceil(size / 32) * 32)), { sizes: robberSizes(tuning.bold, { egg: !caught, plume: old, mouth: !caught }), planted: 1, colors: old ? GRIZZLED : undefined });
    c.save();
    c.translate(x, y);
    c.rotate(-this.tilt);
    c.drawImage(picture, -size / 2, -MIDDLE * metre * scale - size / 2, size, size);
    c.restore();
  }
}
