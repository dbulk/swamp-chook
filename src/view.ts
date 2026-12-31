import { el, reducedMotion } from '@dbulk/game-shell';
import { canSkip, HALF, isRipe, onWater, ripeness, skipNear, TALL, type Bird, type Happening } from './bird.ts';
import { EXPERT } from './expert.ts';
import { SAMPLE, type Dot, type Run } from './run.ts';
import type { Tuning } from './tuning.ts';
import { BOUNCER, moverAt, poolAt, STRETCH, type Course } from './world.ts';

const TRAILS: Record<Bird['mode'], string> = { ground: '#777', air: '#3c78b4', climb: '#c07800', fly: '#1d9a5b', skim: '#00a5b8', swim: '#2f6f9f', under: '#1b3f66' };
const SPRAY: Partial<Record<Happening, number>> = { skim: 4, skip: 8, fluff: 5, splash: 4, dunk: 14, flap: 4 }; // drops
const PUFF = 0.45; // seconds one lasts

/** Draws a run in gray boxes, on a canvas that fills its place */
export class View {
  readonly canvas = el('canvas', { role: 'img', ariaLabel: 'A swamp hen running through a course of gaps, ledges and moving blocks' });
  private readonly context = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  private readonly tuning: Tuning;
  private readonly camera = { x: 5, y: 4, across: 30 };
  private birdX = 0; // in the last frame
  private stride = 0;
  private snap = 0; // time left of the wings snapping open
  private kick = 0;
  private drops: { x: number, y: number, vx: number, vy: number, age: number }[] = [];
  private puffs: { x: number, y: number, vx: number, vy: number, age: number }[] = [];

  constructor (tuning: Tuning) {
    this.tuning = tuning;
  }

  /** Goes straight to the bird, for a new run */
  settle (run: Run): void {
    this.camera.x = this.birdX = run.bird.x;
    this.camera.y = run.bird.y + 3;
    this.puffs = [];
    this.drops = [];
  }

  show (event: Happening, { x, y, vx }: Bird): void {
    const drops = SPRAY[event] ?? 0;
    for (let i = 0; i < drops; i++) {
      const across = i / Math.max(1, drops - 1) - 0.5;
      this.drops.push({ x, y, vx: vx * 0.3 + across * 6, vy: (event === 'dunk' ? 9 : 5) * (1 - Math.abs(across)), age: 0 });
    }
    if (event === 'boost') {
      this.snap = 0.25;
      this.kick = reducedMotion() ? 0 : 1;
      for (let i = 0; i < 12; i++) {
        this.puffs.push({ x, y: y + 0.5, vx: -vx * 0.15 + (i % 4 - 1.5) * 1.6, vy: (i - 5.5) * 0.7, age: 0 });
      }
    }
  }

  draw (run: Run, elapsed: number): void {
    const { context: c, canvas, camera, tuning } = this;
    const { bird, course } = run;
    const ratio = window.devicePixelRatio || 1;
    const wide = Math.round(canvas.clientWidth * ratio);
    const high = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    this.follow(run, elapsed);
    this.kick = Math.max(0, this.kick - elapsed * 5);
    this.snap = Math.max(0, this.snap - elapsed);

    const scale = wide / camera.across * (1 + this.kick * 0.025);
    const sx = (x: number): number => wide / 2 + (x - camera.x) * scale;
    const sy = (y: number): number => high * 0.55 - (y - camera.y) * scale;
    const left = camera.x - wide / 2 / scale;
    const right = camera.x + wide / 2 / scale;
    c.fillStyle = '#d9dcdf';
    c.fillRect(0, 0, wide, high);
    this.drawGrid(sx, sy, left, right, wide, high);

    for (const turn of [-course.length, 0, course.length]) { // it wraps, so the ends show each other
      if (turn + course.length + 40 >= left && turn - 40 <= right) {
        this.drawCourse(run, (x) => sx(x + turn), sy, scale, high);
        this.drawTrail(run.lastTrail, 0.35, (x) => sx(x + turn), sy, wide, ratio);
        this.drawTrail(run.trail, 0.8, (x) => sx(x + turn), sy, wide, ratio);
      }
    }

    const at = Math.floor(run.steps / SAMPLE);
    if (run.counted) {
      this.drawGhost(run.best?.dots[at], '#0003', sx, sy, scale);
    }
    if (course === STRETCH && tuning.showExpert > 0) {
      this.drawGhost(EXPERT[at], '#7a3cc088', sx, sy, scale);
    }
    this.puffs = this.puffs.filter((puff) => (puff.age += elapsed) < PUFF);
    for (const { x, y, vx, vy, age } of this.puffs) {
      c.fillStyle = `rgb(255 255 255 / ${0.8 * (1 - age / PUFF)})`;
      c.beginPath();
      c.arc(sx(x + vx * age), sy(y + vy * age), scale * (0.12 + age * 0.6), 0, Math.PI * 2);
      c.fill();
    }
    this.drawBird(bird, course, sx(bird.x), sy(bird.y), scale, elapsed);
    this.drawWater(run, sx, sy, scale, high, elapsed);
  }

  private follow ({ bird, course }: Run, elapsed: number): void {
    const { camera, tuning } = this;
    const jump = bird.x - this.birdX;
    if (Math.abs(jump) > course.length / 2) { // it went round, so go with it
      camera.x += Math.sign(jump) * course.length;
    }
    this.birdX = bird.x;
    const ease = (rate: number): number => 1 - Math.exp(-rate * elapsed);
    const speed = Math.hypot(bird.vx, bird.vy);
    camera.across += (tuning.zoom + tuning.zoomSpeed * Math.max(0, speed - tuning.walkSpeed) - camera.across) * ease(1.5);
    camera.x += (bird.x + bird.vx * tuning.lookAhead - camera.x) * ease(tuning.camX);
    const up = bird.mode === 'ground' || onWater(bird) ? 3 : 1 + Math.max(-4, bird.vy * 0.15);
    camera.y += (bird.y + up - camera.y) * ease(tuning.camY);
  }

  /** Something to see speed against in the air */
  private drawGrid (sx: (x: number) => number, sy: (y: number) => number, left: number, right: number, wide: number, high: number): void {
    const { context: c } = this;
    c.lineWidth = 1;
    c.strokeStyle = '#cdd1d4';
    c.beginPath();
    for (let x = Math.ceil(left / 5) * 5; x < right; x += 5) {
      c.moveTo(sx(x), 0);
      c.lineTo(sx(x), high);
    }
    const lines = Math.ceil(high / Math.max(1, sy(0) - sy(5))) + 1;
    const top = Math.floor(this.camera.y / 5) + lines;
    for (let i = 0; i <= lines * 2; i++) {
      c.moveTo(0, sy((top - i) * 5));
      c.lineTo(wide, sy((top - i) * 5));
    }
    c.stroke();
  }

  private drawCourse ({ bird, course }: Run, sx: (x: number) => number, sy: (y: number) => number, scale: number, high: number): void {
    const { context: c } = this;
    c.fillStyle = '#8d9499';
    for (const piece of course.ground) {
      // The first and last stretches overlap where it wraps, so cut them there
      const points = piece.map(([x, y]) => [Math.max(0, Math.min(course.length, x)), y] as const);
      c.beginPath();
      c.moveTo(sx(points[0][0]) - 0.5, high + 1);
      points.forEach(([x, y]) => { c.lineTo(sx(x), sy(y)); });
      c.lineTo(sx(points[points.length - 1][0]) + 0.5, high + 1);
      c.fill();
    }
    c.fillStyle = '#6d757b';
    for (const { x, y, w, h } of course.boxes) {
      c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
    }
    c.fillStyle = '#f4f4f4';
    c.strokeStyle = '#555';
    for (const [x, y] of course.bouncers) {
      c.beginPath();
      c.roundRect(sx(x - BOUNCER.half), sy(y + BOUNCER.high), BOUNCER.half * 2 * scale, BOUNCER.high * scale, scale * 0.4);
      c.fill();
      c.stroke();
    }
    c.fillStyle = '#a8432f';
    for (const mover of course.movers) {
      const { x, y, w, h } = moverAt(mover, bird.clock);
      c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
    }
    c.strokeStyle = '#fff'; // the finish line
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(sx(0), sy(0));
    c.lineTo(sx(0), sy(9));
    c.stroke();
  }

  /** Over the bird, so it sits in it. A ripple closes in under the bird as the moment to skip comes. */
  private drawWater ({ bird, course }: Run, sx: (x: number) => number, sy: (y: number) => number, scale: number, high: number, elapsed: number): void {
    const { context: c, tuning } = this;
    c.fillStyle = '#4f93b080';
    for (const { x, w, y } of course.pools ?? []) {
      for (const turn of [-course.length, 0, course.length]) {
        c.fillRect(sx(x + turn), sy(y), w * scale, Math.max(0, high - sy(y)));
      }
    }
    const pool = poolAt(course, bird.x);
    const near = skipNear(bird, tuning, course);
    if (pool && near > 0) {
      c.strokeStyle = `rgb(255 255 255 / ${near * 0.8})`;
      c.lineWidth = scale * 0.06;
      c.beginPath();
      c.ellipse(sx(bird.x), sy(pool.y), scale * (0.3 + (1 - near) * 1.5), scale * 0.12, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#eaf6fb';
    this.drops = this.drops.filter((drop) => (drop.age += elapsed) < PUFF);
    for (const { x, y, vx, vy, age } of this.drops) {
      c.fillRect(sx(x + vx * age), sy(y + vy * age - 12 * age * age), scale * 0.12, scale * 0.12);
    }
  }

  private drawTrail (dots: Dot[], alpha: number, sx: (x: number) => number, sy: (y: number) => number, wide: number, ratio: number): void {
    const { context: c } = this;
    c.globalAlpha = alpha;
    c.lineWidth = 2 * ratio;
    for (let i = 1; i < dots.length; i++) {
      const [x0, y0] = dots[i - 1];
      const [x1, y1, mode] = dots[i];
      if (sx(x1) < -20 || sx(x1) > wide + 20 || Math.abs(x1 - x0) > 2) {
        continue; // out of sight, or put back after a fall
      }
      c.strokeStyle = TRAILS[mode];
      c.beginPath();
      c.moveTo(sx(x0), sy(y0 + 0.5));
      c.lineTo(sx(x1), sy(y1 + 0.5));
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  private drawGhost (dot: readonly [number, number, ...unknown[]] | undefined, color: string, sx: (x: number) => number, sy: (y: number) => number, scale: number): void {
    if (dot !== undefined) {
      this.context.fillStyle = color;
      this.context.fillRect(sx(dot[0] - HALF), sy(dot[1] + TALL), HALF * 2 * scale, TALL * scale);
    }
  }

  private drawBird (bird: Bird, course: Course, x: number, y: number, scale: number, elapsed: number): void {
    const { context: c, tuning, snap } = this;
    const { mode, vx, vy } = bird;
    const flying = mode === 'fly';
    this.stride += Math.abs(vx) * elapsed * 1.6;
    c.save();
    c.translate(x, y - scale * 0.5);
    c.scale(bird.facing, 1);
    c.rotate(-(flying ? bird.angle : mode === 'ground' ? bird.slope * bird.facing : Math.max(-0.4, Math.min(0.4, vy * 0.02))));
    c.lineCap = 'round';
    c.lineWidth = scale * 0.1;
    c.strokeStyle = '#b5563c';
    c.beginPath();
    for (const leg of [0, Math.PI]) {
      const swing = mode === 'ground' || mode === 'skim' ? Math.sin(this.stride + leg) * Math.min(0.45, Math.abs(vx) * 0.08) : -0.5 - leg * 0.05;
      c.moveTo(-0.05 * scale, 0);
      c.lineTo((swing - 0.05) * scale, (flying ? 0.25 : 0.5) * scale);
    }
    c.stroke();
    c.fillStyle = tuning.showGold > 0 && (isRipe(bird, tuning) || canSkip(bird, tuning, course)) ? '#ffc400' : flying && bird.stalled ? '#999' : '#3a4a78';
    c.fillRect(-0.45 * scale, -0.45 * scale, 0.9 * scale, 0.5 * scale);
    c.fillRect(0.2 * scale, -0.8 * scale, 0.28 * scale, 0.5 * scale);
    c.fillStyle = '#c8452f';
    c.fillRect(0.46 * scale, -0.72 * scale, 0.2 * scale, 0.14 * scale);
    const flapping = mode === 'climb' || mode === 'skim' || (mode === 'air' && vy < 0 && !bird.flight);
    if (flying || flapping) {
      const tremble = ripeness(bird, tuning) ** 2 * Math.sin(bird.time * 130) * 0.22;
      const beat = flapping ? Math.sin(bird.time * 45) * 0.5 : snap > 0 ? 0.7 : -0.15 + tremble;
      c.strokeStyle = '#25325a';
      c.lineWidth = scale * 0.16;
      c.beginPath();
      c.moveTo(0.1 * scale, -0.3 * scale);
      c.lineTo(-0.5 * scale, (-0.35 + beat) * scale);
      c.stroke();
    }
    c.restore();
  }
}
