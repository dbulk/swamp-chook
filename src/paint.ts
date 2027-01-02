/** Small things that the chapters' cards are painted with */
type Context = CanvasRenderingContext2D;

export function fill (c: Context, color: string, x: number, y: number, wide: number, high: number): void {
  c.fillStyle = color;
  c.fillRect(x, y, wide, high);
}

/** @param wide from its middle to its side */
export function disc (c: Context, color: string, x: number, y: number, wide: number, high = wide, turn = 0): void {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, wide, high, turn, 0, Math.PI * 2);
  c.fill();
}

/** One tapering hair, a little bent
 * @param way in radians, clockwise from straight right */
export function hair (c: Context, x: number, y: number, way: number, long: number, half: number, color: string): void {
  const [dx, dy] = [Math.cos(way) * long, Math.sin(way) * long];
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - dy / long * half, y + dx / long * half);
  c.quadraticCurveTo(x + dx * 0.6 - dy * 0.12, y + dy * 0.6 + dx * 0.12, x + dx, y + dy);
  c.lineTo(x + dy / long * half, y - dx / long * half);
  c.fill();
}

/** A leaf with a fold down its middle, one half in the light */
export function leaf (c: Context, x: number, y: number, way: number, long: number, half: number, [shade, lit, rib]: readonly [string, string, string]): void {
  c.save();
  c.translate(x, y);
  c.rotate(way);
  for (const [side, color] of [[1, shade], [-1, lit]] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(long * 0.22, side * half * 1.25, long * 0.7, side * half * 1.1, long, 0);
    c.quadraticCurveTo(long * 0.5, half * 0.16, 0, 0);
    c.fill();
  }
  c.strokeStyle = rib;
  c.lineWidth = Math.max(1, half * 0.09);
  c.beginPath();
  c.moveTo(-long * 0.1, 0);
  c.quadraticCurveTo(long * 0.5, half * 0.16, long * 0.96, 0);
  for (let i = 1; i < 6 && long > 52; i++) { // its veins, if it's near
    const at = long * (0.1 + i * 0.13);
    for (const side of [1, -1]) {
      c.moveTo(at, half * 0.08);
      c.lineTo(at + long * 0.09, side * half * 0.6 * Math.sin(Math.PI * (0.25 + i * 0.1)));
    }
  }
  c.stroke();
  c.restore();
}

/** A twig that bends down a little, with leaves in pairs along it */
export function spray (c: Context, x: number, y: number, way: number, long: number, size: number, twig: string, colors: readonly (readonly [string, string, string])[], random: () => number): void {
  const at = (t: number): readonly [number, number, number] => {
    const turn = way + t * 0.5 * Math.sign(Math.cos(way));
    return [x + Math.cos(turn) * long * t, y + Math.sin(turn) * long * t, turn];
  };
  c.strokeStyle = twig;
  c.lineCap = 'round';
  c.lineWidth = size * 0.07;
  c.beginPath();
  for (let t = 0; t <= 1.001; t += 0.1) {
    c.lineTo(...at(t).slice(0, 2) as [number, number]);
  }
  c.stroke();
  const pairs = Math.max(2, Math.round(long / (size * 0.42)));
  for (let i = 0; i <= pairs; i++) {
    const [px, py, turn] = at(0.12 + 0.88 * i / pairs);
    for (const side of i === pairs ? [0] : [1, -1]) {
      const grown = size * (0.8 + random() * 0.35);
      leaf(c, px, py, turn + side * (0.75 + random() * 0.3), grown, grown * 0.27, colors[Math.floor(random() * colors.length)]);
    }
  }
}

/** A blossom that's all stamens, like a brush, with gold at their tips */
export function blossom (c: Context, x: number, y: number, size: number, random: () => number): void {
  const reds = ['#8f1626', '#b81f2f', '#d93440', '#ef5a55'];
  for (let i = 0; i < 90; i++) {
    const way = -Math.PI * (0.02 + random() * 0.96) + (random() - 0.5) * 0.9;
    const long = size * (0.6 + random() * 0.45);
    hair(c, x, y, way, long, size * 0.02, reds[Math.min(3, Math.floor(i / 90 * 4 + random() * 0.8))]);
    if (i % 2) {
      disc(c, '#ffd774', x + Math.cos(way) * long, y + Math.sin(way) * long, size * 0.024);
    }
  }
}

type Point = readonly [x: number, y: number];
/** A branch with its bark and some lichen, lit from above
 * @param points its middle, at even steps
 * @param thick from its middle to its edge, where it begins and ends */
export function branch (c: Context, points: readonly Point[], [from, to]: readonly [number, number], random: () => number): void {
  const last = points.length - 1;
  const at = (t: number): readonly [x: number, y: number, way: number, half: number] => { // smoothly through them
    const i = Math.min(last - 1, Math.floor(t * last));
    const f = t * last - i;
    const near = [i - 1, i, i + 1, i + 2].map(k => points[Math.max(0, Math.min(last, k))]);
    const [x, y] = [0, 1].map(k => 0.5 * (2 * near[1][k] + (near[2][k] - near[0][k]) * f + (2 * near[0][k] - 5 * near[1][k] + 4 * near[2][k] - near[3][k]) * f * f + (3 * near[1][k] - near[0][k] - 3 * near[2][k] + near[3][k]) * f ** 3));
    return [x, y, Math.atan2(near[2][1] - near[1][1], near[2][0] - near[1][0]), (from + (to - from) * t) * (1 + 0.07 * Math.sin(t * 19) + 0.05 * Math.sin(t * 43))];
  };
  const edge = (t: number, side: number): Point => {
    const [x, y, way, half] = at(t);
    return [x - Math.sin(way) * half * side, y + Math.cos(way) * half * side];
  };
  c.save();
  c.beginPath();
  for (let t = 0; t <= 1.001; t += 0.02) {
    c.lineTo(...edge(Math.min(1, t), -1));
  }
  for (let t = 1; t >= -0.001; t -= 0.02) {
    c.lineTo(...edge(Math.max(0, t), 1));
  }
  c.closePath();
  c.fillStyle = '#6f6a68';
  c.fill();
  c.clip();
  for (let i = 0; i < 900; i++) { // bark, in long flakes that are lighter on top
    const [t, side] = [random(), random() * 2 - 1];
    const [x, y, way, half] = at(t);
    const light = 0.5 - side * 0.5 + (random() - 0.5) * 0.35;
    hair(c, x - Math.sin(way) * half * side, y + Math.cos(way) * half * side, way + (random() - 0.5) * 0.16, half * (0.3 + random() * 0.9), half * (0.02 + random() * 0.045),
      light > 0.85 ? '#c9c4b8' : light > 0.62 ? '#a39d94' : light > 0.4 ? '#7f7873' : light > 0.18 ? '#5a5250' : '#3c3638');
  }
  for (let i = 0; i < 26; i++) { // and lichen
    const [x, y, way, half] = at(random());
    const side = -0.9 + random() * 1.1;
    const size = half * (0.08 + random() * 0.16);
    for (let k = 0; k < 5; k++) {
      disc(c, ['#b9c9a8', '#d3dcc0', '#9db494'][k % 3], x - Math.sin(way) * half * side + (random() - 0.5) * size * 3, y + Math.cos(way) * half * side + (random() - 0.5) * size, size * (0.3 + random() * 0.6), size * (0.25 + random() * 0.3), way);
    }
  }
  c.restore();
}

export interface Eye {
  iris: readonly [inner: string, outer: string];
  rim: string;
  lids: readonly [lit: string, crease: string];
  look: readonly [x: number, y: number]; // where its pupil is, as a share of its size
  pupil: number; // how big, in the same
  shut: number; // how far down the lid is, from -1 to 1
  slant?: number; // in radians, which makes it cross or sorry
}
/** A large wet eye */
export function eye (c: Context, x: number, y: number, r: number, { iris, rim, lids, look, pupil, shut, slant = 0 }: Eye): void {
  c.save();
  c.translate(x, y);
  disc(c, rim, 0, 0, r * 1.07, r * 1.04);
  c.beginPath();
  c.ellipse(0, 0, r, r * 0.96, 0, 0, Math.PI * 2);
  c.clip();
  const ball = c.createRadialGradient(r * 0.1, r * 0.5, r * 0.1, 0, 0, r);
  ball.addColorStop(0, iris[0]);
  ball.addColorStop(1, iris[1]);
  c.fillStyle = ball;
  c.fillRect(-r, -r, r * 2, r * 2);
  const [px, py] = [look[0] * r, look[1] * r];
  disc(c, '#0b070a', px, py, r * pupil);
  disc(c, '#ffffff', px + r * 0.2, py - r * 0.24, r * 0.17);
  disc(c, '#ffffffa0', px - r * 0.24, py + r * 0.3, r * 0.09);
  c.rotate(slant);
  for (const [up, color] of [[0, '#1b1210'], [0.1, lids[0]], [0.62, lids[1]]] as const) {
    const down = (shut - up) * r;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-r * 2, -r * 2.5);
    c.lineTo(r * 2, -r * 2.5);
    c.lineTo(r * 2, down + r * 0.25);
    c.quadraticCurveTo(0, down - r * 0.28, -r * 2, down + r * 0.25);
    c.fill();
  }
  c.restore();
}

export interface Ear { fur: readonly string[]; inside: readonly [deep: string, mid: string, edge: string]; tufts: readonly string[] }
/** A furry ear, seen from the front
 * @param turn which way it points, in radians */
export function ear (c: Context, x: number, y: number, long: number, half: number, turn: number, { fur, inside, tufts }: Ear, random: () => number): void {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 0; i < 300; i++) { // its rim
    const way = random() * Math.PI * 2;
    const out = 0.9 + random() * 0.14;
    hair(c, Math.cos(way) * long * out, Math.sin(way) * half * out, Math.atan2(Math.sin(way) * long, Math.cos(way) * half) + (random() - 0.5) * 0.9, half * (0.14 + random() * 0.14), half * 0.035, fur[Math.floor(random() * fur.length)]);
  }
  const skin = c.createRadialGradient(-long * 0.55, 0, half * 0.1, 0, 0, long);
  skin.addColorStop(0, inside[0]);
  skin.addColorStop(0.5, inside[1]);
  skin.addColorStop(1, inside[2]);
  c.fillStyle = skin;
  c.beginPath();
  c.ellipse(0, 0, long * 0.9, half * 0.88, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 60; i++) { // and the tufts at its foot
    hair(c, -long * (0.55 + random() * 0.4), (random() - 0.5) * half * 1.3, (random() - 0.5) * 0.7, long * (0.25 + random() * 0.45), half * 0.035, tufts[Math.floor(random() * tufts.length)]);
  }
  c.restore();
}
