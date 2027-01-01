import type { Bird, Happening } from './bird.ts';
import { seeded } from './random.ts';
import { around, Backdrop, bush, clouds, fern, hill, mist, strata, type Layer, type Place, type Scene, type Zones } from './scene.ts';
import { BOUNCER, groundAt, moverAt, type Box, type Course, type Pool } from './world.ts';

const SHED = { from: 54, to: 78, wet: 70 }; // where its floor gives way to water
const PUMICE = ['#fbf3df', '#e3d3b4', '#c4ab88', '#a0866c', '#7d6757'];
const CLIFF = ['#c4cf6a', '#b98a63', '#94654f', '#744b43', '#5a3a3a'];
const LAWN = ['#cdd968', '#8fae52', '#b39468', '#8f7357', '#73594a'];
const GROUND: Zones = [[-99, LAWN], [30, PUMICE], [110, CLIFF], [139, PUMICE], [606, CLIFF], [651, PUMICE], [838, LAWN]];
const GOLDS = ['#ffd873', '#f0a63f', '#cf7331', '#6e4a3c'];
const RUSTS = ['#f9b65c', '#e07f38', '#b4552d', '#62423a'];

const luck = (x: number): number => Math.abs(Math.sin(x * 127.1) * 43758.5) % 1;

/** A willow in autumn: a broad crown in heaps, on several trunks */
function willow (c: CanvasRenderingContext2D, x: number, foot: number, tall: number, [light, mid, dark, bark]: readonly string[]): void {
  c.strokeStyle = bark;
  c.lineCap = 'round';
  for (const [lean, thick] of [[-0.24, 0.035], [0, 0.05], [0.25, 0.035]]) {
    c.lineWidth = thick * tall;
    c.beginPath();
    c.moveTo(x + lean * tall * 0.15, foot);
    c.quadraticCurveTo(x + lean * tall * 0.3, foot - tall * 0.25, x + lean * tall, foot - tall * 0.5);
    c.stroke();
  }
  const heaps = [[-0.4, 0.42, 0.17], [-0.24, 0.62, 0.21], [0.02, 0.74, 0.24], [0.27, 0.6, 0.2], [0.42, 0.42, 0.16], [0, 0.5, 0.26], [-0.18, 0.4, 0.17], [0.2, 0.38, 0.17]];
  for (const [color, dx, dy, grow] of [[dark, 0.03, -0.03, 1], [mid, 0, 0, 0.94], [light, -0.045, 0.05, 0.74]] as const) {
    c.fillStyle = color;
    c.beginPath();
    for (const [hx, up, r] of color === light ? heaps.slice(0, 3) : heaps) {
      c.moveTo(x + (hx + dx + r * grow) * tall, foot - (up + dy) * tall);
      c.arc(x + (hx + dx) * tall, foot - (up + dy) * tall, r * grow * tall, 0, Math.PI * 2);
    }
    c.fill();
  }
}

/** The same thing again upside down, in the water it stands by */
function mirrored (c: CanvasRenderingContext2D, line: number, draw: () => void): void {
  draw();
  c.save();
  c.globalAlpha = 0.42;
  c.translate(0, line * 2);
  c.scale(1, -1);
  draw();
  c.restore();
}

const LAYERS: readonly Layer[] = [
  { far: 0.015, top: 0, high: 0.6, paint: (c, wide, high) => { clouds(c, wide, high * 0.9, seeded(307)); } },
  { far: 0.05, top: 0.36, high: 0.4, below: '#4c9fc4', paint: (c, wide, high) => { // low hills a long way over the water
    const random = seeded(311);
    const shore = high * 0.48;
    c.fillStyle = '#9fd0df';
    c.fillRect(0, shore, wide, high);
    mirrored(c, shore, () => {
      const same = seeded(313);
      for (let i = 0; i < 8; i++) {
        hill(c, wide * (i + same() * 0.7) / 8, shore, wide * (0.1 + same() * 0.08), high * (0.12 + same() * 0.2), '#9dbfd0', '#87adc4', same() - 0.5);
      }
    });
    const deep = c.createLinearGradient(0, shore, 0, high);
    deep.addColorStop(0, '#9fd0df00');
    deep.addColorStop(1, '#4c9fc4');
    c.fillStyle = deep;
    c.fillRect(0, shore, wide, high);
    c.fillStyle = '#ffffffa0';
    for (let i = 0; i < 46; i++) {
      c.fillRect(random() * wide * 0.95, shore + high * (0.03 + random() * 0.47), wide * (0.008 + random() * 0.035), high * 0.006);
    }
    mist(c, wide, high * 0.2, high * 0.62, [253, 240, 214], 0.5);
  } },
  { far: 0.16, top: 0.44, high: 0.5, paint: (c, wide, high) => { // bluffs with bush on them, running down into the lake
    const shore = high * 0.5;
    mirrored(c, shore, () => {
      const same = seeded(317);
      for (const [at, w, tall] of [[0.12, 0.17, 0.36], [0.27, 0.1, 0.2], [0.58, 0.19, 0.4], [0.74, 0.09, 0.18]]) {
        const [x, half, top] = [wide * at, wide * w * 0.5, shore - high * tall];
        hill(c, x, shore, half * 1.25, high * tall, '#8cb874', '#6f9f6c', same() - 0.5);
        bush(c, x - half * 0.45, top + high * tall * 0.34, half * 0.9, high * 0.06, '#8cb874', same);
        around(c, () => { // pale rock where it drops into the lake
          for (const [color, grow, drop] of [['#a98870', 1, 0], ['#d3b48e', 0.92, 0.015]] as const) {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(x - half * 0.75 * grow, shore);
            for (const [dx, up] of [[-0.62, 0.3], [-0.38, 0.44], [-0.16, 0.36], [0.06, 0.5], [0.3, 0.33], [0.52, 0.24], [0.74, 0]]) {
              c.lineTo(x + dx * half * grow, shore - high * Math.max(0, tall * up - drop));
            }
            c.fill();
          }
        });
        bush(c, x - half * 1.15, shore, half * 2.3, high * 0.035, '#6f9f6c', same);
      }
    });
    mist(c, wide, 0, high * 0.56, [253, 240, 214], 0.3);
  } },
  { far: 0.34, top: 0.5, high: 0.5, paint: (c, wide, high) => { // spits with autumn willows, and all of it again in the water
    const shore = high * 0.52;
    mirrored(c, shore, () => {
      const same = seeded(331);
      for (const [at, w] of [[0.16, 0.2], [0.52, 0.13], [0.82, 0.19]]) {
        const [x, half] = [wide * at, wide * w * 0.5];
        around(c, () => {
          c.fillStyle = '#eadbb9';
          c.beginPath();
          c.moveTo(x - half, shore);
          c.quadraticCurveTo(x, shore - high * 0.07, x + half, shore);
          c.fill();
        });
        for (let i = 0; i < w * 26; i++) {
          const [out, tall, kind] = [(same() - 0.5) * 1.3, high * (0.2 + same() * 0.16), same()];
          around(c, () => { willow(c, x + half * out, shore - high * 0.018, tall, kind > 0.45 ? ['#fbdc92', '#f0b765', '#d9935a', '#8a6a58'] : ['#f7c286', '#e59c62', '#c67a55', '#80604f']); });
        }
      }
    });
    c.fillStyle = '#ffffffb0';
    const random = seeded(337);
    for (let i = 0; i < 24; i++) {
      c.fillRect(random() * wide * 0.95, shore + high * (0.02 + random() * 0.4), wide * (0.01 + random() * 0.04), high * 0.005);
    }
  } }
];

/** Autumn on a big lake, rough where the wind reaches it and a mirror where it doesn't */
export class TaupoScene implements Scene {
  private readonly view = new Backdrop(LAYERS);
  private glassy: ReadonlySet<number> = new Set(); // where the smooth pools begin
  private bounced = { x: 0, at: -9 };

  happen (event: Happening, { x, clock }: Bird): void {
    if (event === 'bounce') {
      this.bounced = { x, at: clock };
    }
  }

  water (x: number): string {
    return this.glassy.has(x) ? '#8ad4e420' : '#17507fa0';
  }

  back (place: Place): void {
    const { c, wide, high } = place;
    const sky = c.createLinearGradient(0, 0, 0, high * 0.6);
    sky.addColorStop(0, '#4fa3dc');
    sky.addColorStop(0.6, '#bfe0ea');
    sky.addColorStop(1, '#fdeccb');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    this.view.draw(place);
  }

  land (place: Place, course: Course, boxes: readonly Box[]): void {
    this.glassy = new Set(course.pools?.filter(({ glass }) => glass).map(({ x }) => x));
    this.trees(place, course);
    this.shed(place, course);
    for (const pool of course.pools ?? []) {
      this.lake(place, pool);
    }
    for (const piece of course.ground) {
      strata(place, piece, GROUND);
    }
    this.small(place, course);
    for (const box of boxes) {
      if (box.x < place.right + 2 && box.x + box.w > place.left - 2) {
        this.box(place, course, box);
      }
    }
    this.buoys(place, course);
    this.ducks(place, course);
    this.den(place, course);
  }

  front (place: Place, course: Course): void {
    for (const pool of course.pools ?? []) {
      if (pool.x < place.right && pool.x + pool.w > place.left) {
        if (pool.glass) {
          this.mirror(place, pool);
        } else {
          this.chop(place, pool);
        }
      }
    }
    const { c, sx, sy, scale, thief, time } = place;
    const pool = thief && course.pools?.find(({ x, w, y }) => thief.x > x && thief.x < x + w && thief.y < y - 0.6);
    if (thief && pool) { // what gives a diver away
      c.fillStyle = '#ffffffd0';
      for (let i = 0; i < 8; i++) {
        const age = (time * 1.6 + luck(i)) % 1;
        c.beginPath();
        c.arc(sx(thief.x + (luck(i * 3) - 0.3) * 1.5), sy(pool.y - (1 - age) * 1.5), (0.06 + luck(i * 5) * 0.1) * scale, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  private lake ({ c, sx, sy, scale, left, right, high }: Place, { x, y, w, glass }: Pool): void {
    if (x > right + 1 || x + w < left - 1) {
      return;
    }
    const deep = c.createLinearGradient(0, sy(y), 0, sy(y - 9));
    deep.addColorStop(0, glass ? '#a9dbe6' : '#2f84ab');
    deep.addColorStop(1, glass ? '#3f93bd' : '#143f70');
    c.fillStyle = deep;
    c.fillRect(sx(x) - 1, sy(y), w * scale + 2, high * 2);
  }

  /** Everything above the smooth water again, upside down in it */
  private mirror ({ c, sx, sy, scale, wide }: Place, { x, y, w }: Pool): void {
    const line = Math.round(sy(y));
    const from = Math.max(0, Math.round(sx(x)));
    const across = Math.min(wide, Math.round(sx(x + w))) - from;
    const tall = Math.min(line, c.canvas.height - line);
    if (across <= 0 || tall <= 0) {
      return;
    }
    c.save();
    c.setTransform(1, 0, 0, -1, 0, line * 2);
    c.globalAlpha = 0.72;
    c.drawImage(c.canvas, from, line - tall, across, tall, from, line - tall, across, tall);
    c.restore();
    const fade = c.createLinearGradient(0, line, 0, line + 9 * scale); // it goes as you look deeper
    fade.addColorStop(0, '#3f93bd00');
    fade.addColorStop(1, '#2f7fae');
    c.fillStyle = fade;
    c.fillRect(from, line, across, c.canvas.height - line);
  }

  /** Short steep waves with white on them, where the wind is */
  private chop ({ c, sx, sy, scale, left, right, time }: Place, { x, y, w, flow = 0 }: Pool): void {
    const [from, to] = [Math.max(x, Math.floor(left) - 1), Math.min(x + w, right + 1)];
    const tall = flow > 0 ? 0.12 : 0.3;
    const top = (at: number): number => y + tall * Math.min(1, (at - x) * 0.7, (x + w - at) * 0.7) * Math.abs(Math.sin((at - time * 1.5) * 1.15)) ** 1.6 * (0.6 + 0.4 * Math.sin(at * 0.37 + time));
    c.fillStyle = '#2b79a4';
    c.beginPath();
    c.moveTo(sx(from), sy(y - 0.05));
    for (let at = from; at <= to; at += 0.25) {
      c.lineTo(sx(at), sy(top(at)));
    }
    c.lineTo(sx(to), sy(y - 0.05));
    c.fill();
    c.fillStyle = '#f4fbfb';
    c.beginPath();
    for (let at = from; at < to; at += 0.25) { // on the crests only
      const now = top(at);
      if (now > y + tall * 0.55) {
        c.rect(sx(at), sy(now + 0.05), 0.27 * scale, 0.11 * scale);
      }
    }
    c.fill();
    c.fillStyle = '#ffffff55';
    for (let i = Math.floor(from / 2.3); i < to / 2.3; i++) { // flecks on the face of it
      const at = i * 2.3 + luck(i) * 1.2;
      if (at > x + 0.3 && at < x + w - 1.6) {
        c.fillRect(sx(at), sy(y - 0.7 - luck(i * 3) * 2.6), (0.5 + 0.5 * Math.sin(time * 1.4 + i)) * 1.2 * scale, 0.08 * scale);
      }
    }
  }

  private box (place: Place, course: Course, { x, y, w, h, sinks }: Box): void {
    const { c, sx, sy, scale, high } = place;
    const panel = (at: number, top: number, across: number, down: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(at), sy(top), across * scale, down * scale);
    };
    if (h > 100) { // the ends
      const way = x < 0 ? -1 : 1;
      const edge = x < 0 ? x + w : x;
      c.fillStyle = '#b4552d';
      c.fillRect(way < 0 ? sx(edge - 30) : sx(edge), 0, 30 * scale, high);
      for (let up = -4; up < 50; up += 1.8) {
        c.fillStyle = luck(up) > 0.5 ? '#e07f38' : '#cf7331';
        c.beginPath();
        c.arc(sx(edge + way * luck(up + 3)), sy(up), (1.3 + luck(up)) * scale, 0, Math.PI * 2);
        c.fill();
      }
      return;
    }
    const top = y + h;
    if (sinks !== undefined) { // a mat of pumice, which floats
      for (const [color, r, drop] of [['#b39c7e', 0.36, 0.22], ['#f7ecd3', 0.31, 0.1]] as const) {
        c.fillStyle = color;
        c.beginPath();
        for (let at = 0.3, i = 0; at < w - 0.1; at += 0.42, i++) {
          const size = r * (0.75 + luck(i + x) * 0.5);
          c.moveTo(sx(x + at) + size * scale, sy(top - size - drop + 0.1));
          c.arc(sx(x + at), sy(top - size - drop + 0.1), size * scale, 0, Math.PI * 2);
        }
        c.fill();
      }
      panel(x + 0.15, top, w - 0.3, 0.16, '#fffaf0');
      return;
    }
    if (x === SHED.from) { // the boatshed's roof
      c.fillStyle = '#7f2f2c';
      c.beginPath();
      c.moveTo(sx(x - 0.5), sy(y - 0.1));
      c.lineTo(sx(x), sy(top));
      c.lineTo(sx(x + w), sy(top));
      c.lineTo(sx(x + w + 0.5), sy(y - 0.1));
      c.fill();
      panel(x, top, w, 0.3, '#e0654c');
      panel(x - 0.2, top - 0.3, w + 0.4, 0.28, '#b8463a');
      for (let at = 0.8; at < w; at += 0.9) {
        panel(x + at, top, 0.09, 0.85, '#8f3833');
      }
      return;
    }
    if (y > 3.6) { // a launch, with a canopy you can run along
      const [from, across, line] = [x - 0.8, w + 1.6, -0.1];
      for (const share of [0.06, 0.5, 0.94]) {
        panel(x + w * share - 0.08, y + 0.1, 0.16, y - line - 1.2, '#eef3f2');
      }
      panel(x + w * 0.3, 3, w * 0.4, 1.9, '#f7f4e8'); // its cabin
      for (const share of [0.34, 0.46, 0.58]) {
        panel(x + w * share, 2.7, w * 0.08, 0.8, '#3f6f88');
      }
      c.fillStyle = '#f7f4e8';
      c.beginPath(); // its hull, with the bow to the right
      c.moveTo(sx(from), sy(line + 1.4));
      c.lineTo(sx(from + across), sy(line + 1.75));
      c.quadraticCurveTo(sx(from + across - 0.9), sy(line + 0.5), sx(from + across - 1.6), sy(line - 0.5));
      c.lineTo(sx(from + 0.3), sy(line - 0.5));
      c.fill();
      c.fillStyle = x > 375 ? '#c9503a' : '#2f6f8f';
      c.beginPath();
      c.moveTo(sx(from), sy(line + 1.4));
      c.lineTo(sx(from + across), sy(line + 1.75));
      c.lineTo(sx(from + across - 0.35), sy(line + 1.2));
      c.lineTo(sx(from + 0.1), sy(line + 0.95));
      c.fill();
      panel(x, top, w, h, x > 375 ? '#c9503a' : '#2f6f8f');
      panel(x, top, w, 0.2, '#fff7e3');
      return;
    }
    for (let at = x + 1.5; at < x + w; at += 6.1) { // the jetty, on its piles
      panel(at, y + 0.2, 0.5, y + 3.5, '#6b5148');
      panel(at, y + 0.2, 0.17, y + 3.5, '#a5866c');
      panel(at - 0.5, y + 0.1, 1.5, 0.25, '#6b5148');
    }
    panel(x, top, w, h, '#7d6152');
    panel(x, top, w, 0.34, '#c3a380');
    panel(x, top, w, 0.13, '#f3e2bd');
    for (let at = 0.8; at < w; at += 0.8) {
      panel(x + at, top, 0.06, 0.34, '#7d6152');
    }
  }

  /** The inside of the boatshed, behind her */
  private shed ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const { from, to, wet } = SHED;
    if (right < from - 2 || left > to + 2) {
      return;
    }
    const floor = groundAt(course, from)?.y ?? 0;
    c.fillStyle = '#b89f7c';
    c.fillRect(sx(from + 0.6), sy(3.7), (to - from - 1.2) * scale, (3.7 - floor + 0.6) * scale);
    for (let x = from + 0.6, i = 0; x < to - 0.6; x += 0.8, i++) { // boards, pale so that she shows
      c.fillStyle = ['#d3bd98', '#c8b08b', '#dac7a3', '#cdb692'][(i * 7 + i % 3) % 4];
      c.fillRect(sx(x), sy(3.7), 0.75 * scale, (3.7 - floor + 0.6) * scale);
    }
    for (const x of [60, 72]) { // windows on the lake
      c.fillStyle = '#f6ecd2';
      c.fillRect(sx(x - 0.18), sy(2.98), 3.36 * scale, 1.36 * scale);
      c.fillStyle = '#9ed2e0';
      c.fillRect(sx(x), sy(2.8), 3 * scale, scale);
      c.fillStyle = '#f6ecd2';
      c.fillRect(sx(x + 1.43), sy(2.8), 0.14 * scale, scale);
    }
    c.fillStyle = '#7d6152';
    for (const x of [from + 0.3, 62, wet - 0.3, to - 0.7]) {
      c.fillRect(sx(x), sy(3.6), 0.42 * scale, (x >= wet - 1 ? 7 : 3.9) * scale);
    }
  }

  private trees ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (const [x, tall, rust] of [[8, 9, 0], [26, 7, 1], [41, 8, 0], [88, 0, 0], [123, 7.5, 1], [129, 9, 0], [210, 7, 0], [307, 8, 1], [316, 6.5, 0], [428, 8.5, 0], [441, 7, 1], [618, 7.5, 0], [629, 9.5, 1], [639, 7, 0], [727, 7.5, 1], [810, 7, 0], [862, 9, 0], [872, 8, 1]]) {
      const floor = groundAt(course, x);
      if (floor && tall && x > left - 7 && x < right + 7) {
        willow(c, sx(x), sy(floor.y - 0.3), tall * scale, rust ? RUSTS : GOLDS);
      }
    }
  }

  /** Grass, ferns, and pumice washed up in lines, the same every time */
  private small ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    for (let i = Math.floor(left / 0.9); i < right / 0.9; i++) {
      const x = i * 0.9 + luck(i) * 0.5;
      const ground = groundAt(course, x);
      if (!ground || !groundAt(course, x - 0.6) || !groundAt(course, x + 0.6) || luck(i + 0.5) > 0.62 || x > SHED.from && x < SHED.wet) {
        continue;
      }
      const zone = GROUND.filter(([from]) => from <= x).at(-1)?.[1];
      if (zone === PUMICE) {
        const r = 0.1 + luck(i + 0.3) * 0.17;
        c.fillStyle = luck(i + 0.7) > 0.5 ? '#cdb897' : '#fffaf0';
        c.beginPath();
        c.ellipse(sx(x), sy(ground.y + r * 0.3), r * 1.35 * scale, r * scale, 0, 0, Math.PI * 2);
        c.fill();
      } else if (zone === CLIFF && luck(i + 0.2) > 0.45) {
        fern(c, sx(x), sy(ground.y - 0.1), (0.7 + luck(i + 0.3) * 0.6) * scale, '#8d9a47', '#c4cf6a', true);
      } else {
        c.fillStyle = luck(i + 0.3) > 0.6 ? '#f0a63f' : '#cdd968'; // grass, and fallen leaves
        c.beginPath();
        for (const lean of [-0.3, 0, 0.28]) {
          c.moveTo(sx(x - 0.07), sy(ground.y - 0.1));
          c.quadraticCurveTo(sx(x + lean * 0.3), sy(ground.y + 0.22), sx(x + lean), sy(ground.y + 0.38 - Math.abs(lean) * 0.4));
          c.lineTo(sx(x + 0.09), sy(ground.y - 0.1));
        }
        c.fill();
      }
    }
  }

  private buoys ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    for (const [x, y] of course.bouncers) {
      if (x < left - 2 || x > right + 2) {
        continue;
      }
      const since = time - this.bounced.at;
      const dip = since >= 0 && since < 1 && Math.abs(x - this.bounced.x) < 2.5 ? 0.35 * Math.exp(-since * 4) * Math.cos(since * 14) : 0;
      const r = BOUNCER.half;
      c.save();
      c.translate(sx(x), sy(y + BOUNCER.high - r - dip + 0.05 * Math.sin(time * 2 + x)));
      c.rotate(0.07 * Math.sin(time * 1.7 + x));
      c.scale(scale, scale);
      for (const [color, from, to] of [['#c23f2e', 0, Math.PI * 2], ['#f0704a', Math.PI * 0.75, Math.PI * 1.75]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(0, 0, r, from, to);
        c.fill();
      }
      c.fillStyle = '#fff7e3';
      c.beginPath();
      c.ellipse(0, -r * 0.02, r, r * 0.3, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#4b3b3a';
      c.lineWidth = 0.1;
      c.beginPath();
      c.arc(0, -r - 0.08, 0.14, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }

  /** Pāpango, small and dark with a bright yellow eye */
  private ducks ({ c, sx, sy, scale, left, right, time }: Place, course: Course): void {
    for (const duck of course.ducks ?? []) {
      const { x, y, w, h } = moverAt(duck, time);
      if (x > right + 2 || x + w < left - 2) {
        continue;
      }
      const way = moverAt(duck, time + 0.05).x < x ? -1 : 1;
      const since = time - this.bounced.at;
      const squash = since >= 0 && since < 0.7 && Math.abs(x + w / 2 - this.bounced.x) < 2.5 ? 1 - 0.4 * Math.exp(-since * 7) * Math.cos(since * 20) : 1;
      c.save();
      c.translate(sx(x + w / 2), sy(y));
      c.scale(way * scale * w / 1.7, -scale * squash * h);
      const beat = Math.sin(time * 26 + duck.x);
      const wing = (color: string, lean: number): void => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0.28, 0.55);
        c.quadraticCurveTo(0.1 + lean, 0.55 + beat * 0.9, -0.35 + lean, 0.5 + beat * 1.25);
        c.quadraticCurveTo(-0.5 + lean, 0.5 + beat * 0.4, -0.42, 0.45);
        c.fill();
      };
      wing('#57495a', 0.16);
      for (const [color, px, py, rx, ry, turn] of [['#2c2630', -0.08, 0.45, 0.78, 0.27, 0.05], ['#e9dfd0', -0.12, 0.31, 0.45, 0.12, 0.04], ['#2c2630', -0.84, 0.48, 0.22, 0.09, 0.1], ['#3a3142', 0.7, 0.6, 0.27, 0.23, 0], ['#8fa9b8', 1.0, 0.55, 0.18, 0.08, -0.1], ['#ffd23f', 0.77, 0.66, 0.08, 0.08, 0], ['#1a1418', 0.79, 0.66, 0.035, 0.04, 0]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(px, py, rx, ry, turn, 0, Math.PI * 2);
        c.fill();
      }
      wing('#453a4a', 0);
      c.restore();
    }
  }

  /** Under a boatshed by the harbour */
  private den ({ c, sx, sy, scale, left, right }: Place, course: Course): void {
    const x = course.chase?.den ?? 0;
    if (x < left - 12 || x > right + 4) {
      return;
    }
    const y = groundAt(course, x)?.y ?? 0;
    const panel = (at: number, top: number, across: number, down: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(sx(x + at), sy(y + top), across * scale, down * scale);
    };
    panel(-0.4, 1.9, 9, 1.95, '#4b3b3a'); // the dark under its floor
    panel(-0.4, 5.3, 9, 3.3, '#3a6f7d');
    for (let i = 0; i < 11; i++) {
      panel(-0.4 + i * 0.82, 5.3, 0.77, 3.3, ['#4f8b9a', '#45808f', '#5896a4'][i * 2 % 3]);
    }
    panel(-0.7, 2.1, 9.6, 0.35, '#c3a380');
    for (const at of [-0.3, 4, 8.2]) {
      panel(at, 1.8, 0.4, 1.9, '#8a6c59');
    }
    panel(3, 4.7, 2.6, 2.6, '#f6ecd2'); // its doors
    panel(3.2, 4.5, 1.05, 2.4, '#35606c');
    panel(4.35, 4.5, 1.05, 2.4, '#35606c');
    for (const [color, out, up] of [['#7f2f2c', 0, 0], ['#c9503a', 0, 0.22]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(sx(x - 1.1 - out), sy(y + 5 + up));
      c.lineTo(sx(x + 4.1), sy(y + 7.1 + up));
      c.lineTo(sx(x + 9.3), sy(y + 5 + up));
      c.lineTo(sx(x + 9.3), sy(y + 5.3 + up));
      c.lineTo(sx(x + 4.1), sy(y + 7.5 + up));
      c.lineTo(sx(x - 1.1), sy(y + 5.3 + up));
      c.fill();
    }
    c.fillStyle = '#5896a4'; // its gable
    c.beginPath();
    c.moveTo(sx(x - 0.4), sy(y + 5.25));
    c.lineTo(sx(x + 4.1), sy(y + 7.1));
    c.lineTo(sx(x + 8.6), sy(y + 5.25));
    c.fill();
  }
}
