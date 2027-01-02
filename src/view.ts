import { el, reducedMotion } from '@dbulk/game-shell';
import { artFor, type Art } from './art.ts';
import { Aunt } from './aunt.ts';
import { canSkip, HALF, isRipe, onWater, ripeness, skipNear, TALL, type Bird, type Happening } from './bird.ts';
import { EXPERT } from './expert.ts';
import { Robber } from './robber.ts';
import { SAMPLE, type Dot, type Run, PERFECT } from './run.ts';
import type { Scene } from './scene.ts';
import { crouching, type KindName } from './thief.ts';
import type { Tuning } from './tuning.ts';
import { beatAt, BOUNCER, boxesAt, groundAt, liftAt, lineAt, moverAt, poolAt, STRETCH, ventAt, waterAt, type Course } from './world.ts';

const TRAILS: Record<Bird['mode'], string> = { ground: '#777', air: '#3c78b4', climb: '#c07800', fly: '#1d9a5b', skim: '#00a5b8', swim: '#2f6f9f', under: '#1b3f66' };
const SPRAY: Partial<Record<Happening, number>> = { skim: 4, skip: 8, fluff: 5, splash: 4, dunk: 14, flap: 4 }; // drops
const PUFF = 0.45; // seconds one lasts
const FURRY: Partial<Record<KindName, readonly [back: string, head: string, tail: number]>> = { possum: ['#7d7468', '#a39a8c', 1.1], hedgehog: ['#5b4634', '#a98e6c', 0], rat: ['#6a5a4c', '#85725f', 1.2] };
const FEATHERED: Partial<Record<KindName, readonly [wing: string, body: string, head: string]>> = {
  gull: ['#23262b', '#ffffff', '#ffffff'], kahu: ['#5a3d26', '#8a6138', '#5a3d26'], kea: ['#4f6b2c', '#6f8a3a', '#55702f'], falcon: ['#4a3a30', '#c9a77c', '#3d3029']
};

/** Draws a run on a canvas that fills its place */
export class View {
  readonly canvas = el('canvas', { role: 'img', ariaLabel: 'A swamp hen running through a course of gaps, ledges and moving blocks' });
  private readonly context = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  debug = false; // shows how far ahead the thief is
  private readonly tuning: Tuning;
  private readonly camera = { x: 5, y: 4, across: 30 };
  private birdX = 0; // in the last frame
  private birdY = 0;
  private aunt: Aunt | undefined; // or a few boxes, where WebGL isn't to be had
  private robber: { kind: KindName, robber: Robber | undefined } | undefined; // the same
  private scene: { art: Art | undefined, scene: Scene | undefined } = { art: undefined, scene: undefined };
  private stride = 0;
  private snap = 0; // time left of the wings snapping open
  private kick = 0;
  private drops: { x: number, y: number, vx: number, vy: number, age: number }[] = [];
  private word: { text: string, x: number, y: number, age: number } | undefined; // how the last pull or skip was timed
  private puffs: { x: number, y: number, vx: number, vy: number, age: number }[] = [];

  constructor (tuning: Tuning) {
    this.tuning = tuning;
    try {
      this.aunt = new Aunt();
    } catch {
      this.aunt = undefined;
    }
  }

  /** Goes straight to the bird, for a new run */
  settle (run: Run): void {
    this.dress(run);
    this.camera.x = this.birdX = run.bird.x;
    this.birdY = run.bird.y;
    this.camera.y = run.bird.y + 3;
    this.puffs = [];
    this.drops = [];
  }

  /** Puts on a level's art, if it's here and isn't on already */
  private dress ({ course }: Run): void {
    const art = artFor(course);
    if (!art || this.scene.art === art) {
      return;
    }
    const { cast, Scene } = art;
    if (this.aunt && course.chase) {
      this.robber = { kind: course.chase.kind, robber: cast && new Robber(cast) };
    }
    this.scene = { art, scene: Scene && new Scene() };
  }

  show (event: Happening, bird: Bird): void {
    const { x, y, vx, off, entry } = bird;
    this.aunt?.happen(event);
    this.scene.scene?.happen?.(event, bird);
    if (event === 'boost' || event === 'mistimed' || event === 'skip') {
      const timed = Math.abs(off) <= PERFECT ? 'Perfect!' : off < 0 ? 'early' : 'late';
      this.word = { text: event === 'skip' && entry === 'glide' ? `Glide! ${timed}` : timed, x, y, age: 0 };
    }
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
    if (!artFor(course)) { // on its way, and better blank than in boxes for a moment
      c.fillStyle = '#cfe3e6';
      c.fillRect(0, 0, wide, high);
      return;
    }
    this.dress(run);
    this.follow(run, elapsed);
    this.kick = Math.max(0, this.kick - elapsed * 5);
    this.snap = Math.max(0, this.snap - elapsed);

    const scale = wide / camera.across * (1 + this.kick * 0.025);
    const sx = (x: number): number => wide / 2 + (x - camera.x) * scale;
    const sy = (y: number): number => high * 0.55 - (y - camera.y) * scale;
    const left = camera.x - wide / 2 / scale;
    const right = camera.x + wide / 2 / scale;
    const { scene } = this.scene;
    if (scene) {
      const place = { c, sx, sy, scale, left, right, wide, high, camera, time: bird.clock, thief: run.thief, bird };
      scene.back(place);
      scene.land(place, course, boxesAt(course, bird.clock));
    } else {
      c.fillStyle = '#d9dcdf';
      c.fillRect(0, 0, wide, high);
      this.drawGrid(sx, sy, left, right, wide, high);
    }

    for (const turn of [-course.length, 0, course.length]) { // it wraps, so the ends show each other
      if (turn + course.length + 40 >= left && turn - 40 <= right) {
        if (!scene) {
          this.drawCourse(run, (x) => sx(x + turn), sy, scale, high);
        }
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
    if (this.word && (this.word.age += elapsed) < 0.9) {
      const { text, x, y, age } = this.word;
      c.save();
      c.globalAlpha = Math.min(1, (0.9 - age) * 4);
      const perfect = text.endsWith('Perfect!');
      c.fillStyle = perfect ? '#b87900' : '#4a5560';
      c.font = `bold ${(perfect ? 1.3 : 0.9) * scale}px sans-serif`;
      c.textAlign = 'center';
      c.fillText(text, sx(x), sy(y + 2.6 + age * 1.5));
      c.restore();
    }
    for (const { x, y, vx, vy, age } of this.puffs) {
      c.fillStyle = `rgb(255 255 255 / ${0.8 * (1 - age / PUFF)})`;
      c.beginPath();
      c.arc(sx(x + vx * age), sy(y + vy * age), scale * (0.12 + age * 0.6), 0, Math.PI * 2);
      c.fill();
    }
    this.drawBird(bird, course, sx(bird.x), sy(bird.y), scale, elapsed);
    if (!scene) {
      this.drawDark(course, sx, sy, scale, high);
    }
    this.drawThief(run, sx, sy, scale, wide, high, elapsed);
    scene?.front?.({ c, sx, sy, scale, left, right, wide, high, camera, time: bird.clock, thief: run.thief, bird }, course);
    this.drawShark(run, sx, sy);
    this.drawWater(run, sx, sy, scale, high, elapsed);
  }

  /** It comes up behind her, mostly under the water */
  private drawShark ({ bird, course }: Run, sx: (x: number) => number, sy: (y: number) => number): void {
    const x = bird.x - bird.facing * (1.5 + 12 * (1 - bird.hunted));
    const pool = poolAt(course, x);
    if (bird.hunted <= 0 || !pool) {
      return;
    }
    const { context: c } = this;
    const y = waterAt(pool, x, bird.clock).y;
    const way = bird.facing;
    c.fillStyle = '#2c3640';
    c.beginPath();
    c.moveTo(sx(x + way * 2.2), sy(y - 1));
    c.quadraticCurveTo(sx(x), sy(y + 0.5), sx(x - way * 3.6), sy(y - 0.9)); // its back, and its tail
    c.lineTo(sx(x - way * 4.6), sy(y));
    c.lineTo(sx(x - way * 4.2), sy(y - 1.1));
    c.lineTo(sx(x - way * 4.6), sy(y - 1.9));
    c.lineTo(sx(x - way * 3.6), sy(y - 1.2));
    c.quadraticCurveTo(sx(x), sy(y - 2.2), sx(x + way * 2.2), sy(y - 1));
    c.fill();
    c.beginPath();
    c.moveTo(sx(x - way * 0.9), sy(y - 0.3));
    c.quadraticCurveTo(sx(x - way * 0.5), sy(y + 1.2), sx(x - way * 0.4), sy(y + 1.3));
    c.quadraticCurveTo(sx(x - way * 0.2), sy(y + 0.5), sx(x + way * 0.5), sy(y - 0.3));
    c.fill();
  }

  private follow ({ bird, course, thief }: Run, elapsed: number): void {
    const { camera, tuning } = this;
    const jump = bird.x - this.birdX;
    const rate = elapsed > 0 ? Math.max(-40, Math.min(40, (bird.y - this.birdY) / elapsed)) : 0; // rising air moves it too
    this.birdY = bird.y;
    if (Math.abs(jump) > course.length / 2) { // it went round, so go with it
      camera.x += Math.sign(jump) * course.length;
    }
    this.birdX = bird.x;
    const ease = (rate: number): number => 1 - Math.exp(-rate * elapsed);
    const speed = Math.hypot(bird.vx, bird.vy);
    camera.across += (tuning.zoom + tuning.zoomSpeed * Math.max(0, speed - 6) - camera.across) * ease(1.5);
    camera.x += (bird.x + bird.vx * tuning.lookAhead - camera.x) * ease(tuning.camX);
    const pool = poolAt(course, bird.x);
    let up = bird.mode === 'ground' || onWater(bird) ? 3 : 1 + Math.max(-4, rate * 0.15);
    if (up < 3 && thief && Math.abs(thief.x - bird.x) < 16 && thief.y < bird.y - 6) { // look down at it
      up = Math.max(-7, (thief.y - bird.y) * 0.5);
    } else if (up < 3 && pool && bird.y - pool.y > 8) {
      up = Math.min(up, -3);
    }
    camera.y += (bird.y + up - camera.y) * ease(tuning.camY);
  }

  /** Takes away the background, and never an edge. Glowworms follow the roof, and nothing else. */
  private drawDark (course: Course, sx: (x: number) => number, sy: (y: number) => number, scale: number, high: number): void {
    const { context: c } = this;
    for (const [from, to, much] of course.dark ?? []) {
      c.fillStyle = `rgb(10 18 40 / ${much})`;
      c.fillRect(sx(from), 0, (to - from) * scale, high);
      for (let x = from; x < to; x += 0.5) {
        const floor = groundAt(course, x);
        c.fillStyle = '#dfe8ee';
        if (floor) {
          c.fillRect(sx(x), sy(floor.y), 0.5 * scale + 1, 0.1 * scale);
        }
        const roof = course.roofs?.map((line) => lineAt(line, x)).find((found) => found !== undefined);
        if (roof) {
          c.fillStyle = '#6ff0d8';
          c.fillRect(sx(x + x * 7 % 0.4), sy(roof.y - 0.1 - x * 13 % 3 * 0.12), 0.13 * scale, 0.13 * scale);
        }
      }
      c.fillStyle = '#b6fff0';
      for (const box of course.boxes.filter(({ x, soft }) => soft && x >= from && x < to)) {
        c.fillRect(sx(box.x), sy(box.y + 0.15), box.w * scale, 0.15 * scale);
      }
    }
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
    c.fillStyle = '#bfe3f2';
    for (const [from, to] of course.ice ?? []) {
      for (let x = from; x < to; x += 1) {
        const at = groundAt(course, x);
        const next = groundAt(course, x + 0.99);
        if (at && next) {
          c.beginPath();
          c.moveTo(sx(x), sy(at.y));
          c.lineTo(sx(x + 1) + 0.5, sy(next.y));
          c.lineTo(sx(x + 1) + 0.5, sy(next.y - 0.6));
          c.lineTo(sx(x), sy(at.y - 0.6));
          c.fill();
        }
      }
    }
    for (const { x, y, w, h, beat, press } of course.vents ?? []) {
      const now = ventAt({ x, y, w, h, beat, press }, bird.clock);
      const soon = now > 0 ? 0 : 1 - Math.min(1, (((beat.phase - bird.clock) % beat.period + beat.period) % beat.period) / 0.8);
      c.fillStyle = '#4a6470';
      c.fillRect(sx(x), sy(y + 0.15), w * scale, 0.5 * scale);
      c.fillStyle = '#eefaffc0';
      if (now > 0) {
        c.fillRect(sx(x + w * 0.15), sy(y + now), w * 0.7 * scale, now * scale);
      } else if (soon > 0) { // it swells first
        c.beginPath();
        c.ellipse(sx(x + w / 2), sy(y), w / 2 * scale, soon * 1.3 * scale, 0, Math.PI, 0);
        c.fill();
      }
    }
    for (const lift of course.lifts ?? []) {
      const { y, w, h, up: push, along = 0, beat, rest = 0, travels } = lift;
      const x = liftAt(lift, bird.clock);
      if (travels) { // a squall, with its rain reaching down to where it's safe
        c.fillStyle = '#3d4c5c70';
        c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
        c.strokeStyle = '#e6eef4a0';
        c.lineWidth = 0.06 * scale;
        c.beginPath();
        for (let i = 0; i < w * 2; i++) {
          const fall = y + 28 - (i * 7.3 + bird.time * 30) % 26;
          c.moveTo(sx(x + i / 2), sy(fall));
          c.lineTo(sx(x + i / 2 - 1), sy(fall - 1.4));
        }
        c.stroke();
        continue;
      }
      const up = beat && beatAt(beat, bird.clock) === undefined ? rest : push;
      if (along !== 0) { // wind
        c.fillStyle = '#ffffff80';
        for (let i = 0; i < w / 4; i++) {
          c.fillRect(sx(x + ((i * 4 + bird.time * along * 2) % w + w) % w), sy(y + 1 + i * 7 % 23), 2.4 * scale, 0.07 * scale);
        }
        continue;
      }
      if (beat && up === 0) { // the next slide trickles down
        c.fillStyle = '#ffffff40';
        c.fillRect(sx(x + w * 0.4), sy(y + h), w * 0.2 * scale, h * scale);
        continue;
      }
      c.fillStyle = up < 0 ? '#ffffff58' : '#ffffff30';
      c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
      c.fillStyle = '#ffffffb0';
      for (let i = 0; i < w; i++) { // streaks that rise with it
        const high = ((i * 0.37 + bird.time * up / h) % 1 + 1) % 1;
        c.fillRect(sx(x + i + 0.4), sy(y + high * h), 0.08 * scale, 1.6 * scale);
      }
    }
    for (const { x, y, w, h, sinks, sail } of boxesAt(course, bird.clock)) {
      const under = sinks !== undefined && bird.mode === 'ground' && bird.x + HALF > x && bird.x - HALF < x + w && Math.abs(bird.y - y - h) < 0.1;
      const give = under ? Math.min(1, bird.stood / sinks) * 0.35 : 0;
      c.fillStyle = sail ? '#f3f1e8' : sinks === undefined ? '#6d757b' : '#5d8a4f';
      c.fillRect(sx(x), sy(y + h - give), w * scale, h * scale);
    }
    c.fillStyle = '#59616a';
    for (const line of course.roofs ?? []) {
      c.beginPath();
      c.moveTo(sx(line[0][0]), sy(line[0][1] + 60));
      line.forEach(([x, y]) => { c.lineTo(sx(x), sy(y)); });
      c.lineTo(sx(line[line.length - 1][0]), sy(line[line.length - 1][1] + 60));
      c.fill();
    }
    for (const duck of course.ducks ?? []) {
      const { x, y, w, h } = moverAt(duck, bird.clock);
      if (duck.of === 'sheep') {
        c.fillStyle = '#f5f2ea';
        c.fillRect(sx(x), sy(y + h), w * 0.8 * scale, h * 0.75 * scale);
        c.fillStyle = '#3a3532';
        c.fillRect(sx(x + w * 0.75), sy(y + h * 0.9), w * 0.25 * scale, h * 0.4 * scale);
        c.fillRect(sx(x + w * 0.15), sy(y + h * 0.3), 0.15 * scale, h * 0.3 * scale);
        c.fillRect(sx(x + w * 0.6), sy(y + h * 0.3), 0.15 * scale, h * 0.3 * scale);
        continue;
      }
      c.fillStyle = '#e8c15a';
      c.fillRect(sx(x), sy(y + h * 0.7), w * scale, h * 0.7 * scale);
      c.fillRect(sx(x + w * 0.65), sy(y + h), w * 0.35 * scale, h * 0.6 * scale);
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
    c.fillStyle = '#7a2f4d';
    for (const { x, y, w, h } of course.spikes ?? []) {
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.moveTo(sx(x + w * i / 4), sy(y));
        c.lineTo(sx(x + w * (i + 0.5) / 4), sy(y + h));
        c.lineTo(sx(x + w * (i + 1) / 4), sy(y));
      }
      c.fill();
    }
    if (course.chase) {
      c.fillStyle = '#2b2320';
      c.beginPath();
      c.ellipse(sx(course.chase.den + 1), sy(groundAt(course, course.chase.den)?.y ?? 0), 1.6 * scale, 2 * scale, 0, Math.PI, 0);
      c.fill();
      return; // its end is the den
    }
    c.strokeStyle = '#fff'; // the finish line
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(sx(0), sy(0));
    c.lineTo(sx(0), sy(9));
    c.stroke();
  }

  /** With its egg, or if it's out of sight, how far off it is, at the edge of the screen */
  private drawThief ({ thief, bird, finished, course }: Run, sx: (x: number) => number, sy: (y: number) => number, scale: number, wide: number, high: number, elapsed: number): void {
    if (thief === undefined) {
      return;
    }
    const { context: c, tuning } = this;
    const x = sx(thief.x);
    const edge = Math.max(scale, Math.min(wide - scale, x));
    const crouch = crouching(thief, tuning) ? 0.55 : 1;
    const kind = course.chase?.kind ?? 'stoat';
    const caught = finished?.caught === true;
    const robber = this.robber?.kind === kind ? this.robber.robber : undefined;
    const posed = robber !== undefined;
    if (posed && x > -3 * scale && x < wide + 3 * scale) {
      robber.draw(c, thief, bird, course, tuning, caught, x, sy(thief.y), scale, elapsed);
    } else if (edge === x) {
      this.drawBody(kind, x, sy(thief.y), crouch, bird.time, scale);
    }
    const y = Math.max(scale * 2, Math.min(high - scale * 2, sy(thief.y)));
    const [eggX, eggY] = caught ? [sx(bird.x), sy(bird.y + 1.9)] : edge === x ? [x - 0.2 * scale, y - 1.25 * crouch * scale] : [edge, y];
    if (caught || edge !== x || !posed) { // they carry their own
      this.drawEgg(eggX, eggY, scale);
    }
    if (edge !== x) {
      const way = x > edge ? 1 : -1;
      c.fillStyle = '#d95926';
      c.beginPath();
      c.moveTo(edge + way * 0.85 * scale, y);
      c.lineTo(edge + way * 0.45 * scale, y - 0.35 * scale);
      c.lineTo(edge + way * 0.45 * scale, y + 0.35 * scale);
      c.fill();
    }
    if (this.debug) {
      c.fillStyle = '#222';
      c.font = `600 ${0.65 * scale}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.fillText((thief.x - bird.x).toFixed(0), edge, y - (edge === x ? 1.9 : 0.6) * scale);
    }
  }

  private drawEgg (x: number, y: number, scale: number): void {
    const { context: c } = this;
    c.fillStyle = '#dcc192';
    c.strokeStyle = '#5a3820';
    c.lineWidth = scale * 0.04;
    c.beginPath();
    c.ellipse(x, y, 0.27 * scale, 0.36 * scale, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#5a3820';
    for (const [dx, dy, r] of [[-0.06, -0.2, 0.025], [0.1, -0.08, 0.03], [-0.13, 0.02, 0.035], [0.02, 0.08, 0.04], [0.15, 0.1, 0.025], [-0.1, 0.17, 0.03], [0.08, 0.2, 0.035], [-0.01, 0.27, 0.025]]) {
      c.beginPath();
      c.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawBody (kind: KindName, x: number, y: number, crouch: number, time: number, scale: number): void {
    const { context: c } = this;
    const box = (dx: number, dy: number, w: number, h: number, color: string): void => { // from the middle of its feet
      c.fillStyle = color;
      c.fillRect(x + dx * scale, y - (dy + h) * crouch * scale, w * scale, h * crouch * scale);
    };
    if (kind === 'old stoat') {
      box(-1.7, 0.45, 0.6, 0.12, '#3a4a78'); // her feather
    }
    const colors = FURRY[kind];
    if (colors) {
      const [back, head, long] = colors;
      box(-0.75 - long, 0.25, long, 0.18, head);
      box(-0.75, 0.1, 1.3, 0.7, back);
      box(0.4, 0.3, 0.5, 0.45, head);
    } else if (kind === 'stoat' || kind === 'old stoat') {
      box(-1.5, 0.25, 0.9, 0.2, '#6b3a1c'); // tail
      box(-0.75, 0.15, 1.4, 0.55, '#d9742b');
      box(0.4, 0.5, 0.55, 0.45, '#d9742b');
    } else if (kind === 'eel' || kind === 'catfish') {
      for (let i = 0; i < 7; i++) {
        box(-1.5 + i * 0.35, 0.2 + Math.sin(time * 16 - i) * 0.18, 0.4, 0.4, i === 6 ? '#8aa03a' : '#5f7327');
      }
    } else {
      const beat = Math.sin(time * 22) * 0.6;
      const [wing, body, head] = FEATHERED[kind] ?? ['#15171c', '#f1f1f1', '#15171c'];
      box(-1.1, 0.35, 0.7, 0.18, wing);
      box(-0.6, 0.15, 1.1, 0.55, body);
      box(0.3, 0.45, 0.5, 0.45, head);
      box(-0.4, 0.55 + Math.min(0, beat), 0.6, Math.abs(beat) + 0.1, wing);
    }
  }

  /** Over the bird, so it sits in it. A ripple closes in under the bird as the moment to skip comes. */
  private drawWater (run: Run, sx: (x: number) => number, sy: (y: number) => number, scale: number, high: number, elapsed: number): void {
    const { context: c, tuning } = this;
    const { bird, course } = run;
    for (const pool of course.pools ?? []) {
      const { x, w, y, flow = 0, glass, swell } = pool;
      for (const turn of [-course.length, 0, course.length]) {
        const painted = this.scene.scene?.water?.(x);
        c.fillStyle = painted ?? (glass ? '#9fdcee90' : '#4f93b080');
        if (swell) {
          c.beginPath();
          c.moveTo(sx(x + turn), high);
          for (let at = x; at <= x + w; at += 1) {
            c.lineTo(sx(at + turn), sy(waterAt(pool, at, bird.clock).y));
          }
          c.lineTo(sx(x + w + turn), high);
          c.fill();
          c.fillStyle = '#ffffffa0'; // the fronts are pale
          for (let at = x; at < x + w; at += 1) {
            const { y: top, steep } = waterAt(pool, at, bird.clock);
            if (-steep * Math.sign(swell.speed) > 0.06) {
              c.fillRect(sx(at + turn), sy(top), scale, 0.14 * scale);
            }
          }
        } else {
          c.fillRect(sx(x + turn), sy(y), w * scale, Math.max(0, Math.min((this.scene.scene?.deep ?? Infinity) * scale, high - sy(y))));
          if (painted) { // light along the top, and on the ripples
            c.fillStyle = '#f2fffad0';
            c.fillRect(sx(x + turn), sy(y), w * scale, 0.1 * scale);
            c.fillStyle = '#f2fffa70';
            for (let i = 0; !glass && i < w / 1.6; i++) {
              const long = 0.6 + 0.5 * Math.sin(bird.clock * 1.7 + i * 2.3);
              c.fillRect(sx(x + turn + Math.min(w - 1.2, i * 1.6 + 0.2)), sy(y - 0.35 - i * 7 % 4 * 0.28), long * scale, 0.07 * scale);
            }
          }
        }
        if (glass) {
          c.fillStyle = '#ffffffd0';
          c.fillRect(sx(x + turn), sy(y), w * scale, 0.12 * scale);
        }
        c.fillStyle = '#ffffff90';
        for (let i = 0; flow > 0 && !this.scene.scene?.falls && i < w / 5; i++) { // the current
          const at = (i * 5 + bird.time * flow) % w;
          c.fillRect(sx(x + turn + at), sy(y - 0.3 - i % 3 * 0.5), Math.min(1.6, w - at) * scale, 0.08 * scale);
        }
      }
      const above = poolAt(course, x - 0.5);
      if (above && above.y > y + 1 && !this.scene.scene?.falls) { // a waterfall
        for (let i = 0; i < 6; i++) {
          c.fillRect(sx(x + i * 0.35), sy(above.y), 0.18 * scale, (above.y - y) * scale);
        }
        c.beginPath();
        c.ellipse(sx(x + 1.5), sy(y), (2.6 + Math.sin(bird.time * 9) * 0.3) * scale, 0.7 * scale, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (const { x, y, w, h, of } of course.covers ?? []) {
      if (of === 'log' && this.scene.scene?.falls) {
        continue;
      }
      if (of === 'log') {
        c.fillStyle = '#3d2c1ff0';
        c.fillRect(sx(x), sy(y + h), w * scale, h * scale);
        continue;
      }
      c.fillStyle = '#6f7f3f';
      for (let i = 0; i < w * 3; i++) {
        const at = x + i / 3;
        const near = Math.max(0, 1 - Math.abs(at - bird.x) / 1.5, run.thief ? 1 - Math.abs(at - run.thief.x) / 2 : 0);
        const lean = Math.sin(bird.time * 30 + i) * near * 0.35; // they shake where someone is
        c.beginPath();
        c.moveTo(sx(at), sy(y));
        c.lineTo(sx(at + lean), sy(y + h * (0.8 + i * 7 % 5 * 0.06)));
        c.lineTo(sx(at + 0.26), sy(y));
        c.fill();
      }
    }
    const pool = poolAt(course, bird.x);
    const near = skipNear(bird, tuning, course);
    if (pool && near > 0) {
      c.strokeStyle = `rgb(255 255 255 / ${near * 0.8})`;
      c.lineWidth = scale * 0.06;
      c.beginPath();
      c.ellipse(sx(bird.x), sy(waterAt(pool, bird.x, bird.clock).y), scale * (0.3 + (1 - near) * 1.5), scale * 0.12, 0, 0, Math.PI * 2);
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
    const golden = tuning.showGold > 0 && (isRipe(bird, tuning) || canSkip(bird, tuning, course));
    if (this.aunt) {
      this.aunt.draw(c, bird, course, tuning, x, y, scale, elapsed, golden ? [1, 0.77, 0, 0.75] : undefined);
      return;
    }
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
    c.fillStyle = golden ? '#ffc400' : flying && bird.stalled ? '#999' : '#3a4a78';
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
