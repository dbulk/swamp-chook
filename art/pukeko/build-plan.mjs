// Writes pukeko.args.json, a Mojulo ring plan of the aunt with her rig, and rig.json, where her joints are.
//   node build-plan.mjs
// Started as a copy of the Pūkeko Games splash bird, which has only folded wings. Pixels in a side photo:
// x forward, y down, w half the width. Mojulo's bird faces +y, is z up, and has its right at +x.
import { writeFileSync } from 'node:fs';
const K = 0.00045, X0 = 650, GROUND = 1125;               // about 0.48 m tall, a real pukeko's height
const P = (px, py, w = 0) => [w * K, (px - X0) * K, (GROUND - py) * K];
const lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, s) => a.map((x) => x * s), sub = (a, b) => a.map((x, i) => x - b[i]);
const rad = (d) => d * Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Catmull-Rom through a list of number arrays, at t in 0 … n-1. */
function spline (rows, t) {
  const n = rows.length - 1, i = Math.min(n - 1, Math.floor(t)), f = t - i, g = (k) => rows[clamp(k, 0, n)];
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3));
}
const steps = (n, per) => Array.from({ length: (n - 1) * per + 1 }, (_, i) => i / per);

// Her colors: the Pūkeko Games logo's, and a few of their own for the open wing. Mojulo shades what it exports, so each group goes
// through it as a pure color that can still be told apart once shaded, and bird.js puts these in their place.
const COLORS = { Ink: '#14172B', Blue: '#2C3DB5', White: '#EEF2FF', Shield: '#DB2B27', Beak: '#E2694F', BeakLow: '#A93A30', Leg: '#D9553F', Knuckle: '#C4472F', Iris: '#FF5A3C', Pupil: '#0B0D1C', Lid: '#2A2F52',
  Fore: '#3D54D6', Covert: '#20264A', Flight: '#14172B', FlightLine: '#2B315A' };
const SAME = { Nape: 'Blue', Wing: 'Ink', Quill: 'Ink', WingLine: 'FlightLine', Joint: 'Knuckle', Claw: 'Ink', Glint: 'White' };
const CODES = ['#FF0000', '#00FF00', '#FFFFFF', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FF8000', '#FF0080', '#80FF00', '#00FF80', '#8000FF', '#0080FF', '#FF8080', '#80FF80'];
const codes = Object.fromEntries(Object.keys(COLORS).map((n, i) => [n, CODES[i]]));
const PALETTE = { ...codes, ...Object.fromEntries(Object.entries(SAME).map(([n, as]) => [n, codes[as]])) };

const RING = { 12: ['front', 'frontR', 'frontSideR', 'sideR', 'backSideR', 'backR', 'back', 'backL', 'backSideL', 'sideL', 'frontSideL', 'frontL'],
  16: ['front', 'f1R', 'f2R', 'f3R', 'sideR', 'b3R', 'b2R', 'b1R', 'back', 'b1L', 'b2L', 'b3L', 'sideL', 'f3L', 'f2L', 'f1L'],
  20: ['front', 'a1R', 'a2R', 'a3R', 'a4R', 'sideR', 'b4R', 'b3R', 'b2R', 'b1R', 'back', 'b1L', 'b2L', 'b3L', 'b4L', 'sideL', 'a4L', 'a3L', 'a2L', 'a1L'] };
const segments = [];
/** rings: each station a function of the slot number, half and full ring given by the caller */
function rings (name, n, stations, caps, { group, bands, bind, mirror, capGroups }) {
  const bandGroups = {};
  if (bands) for (let i = 0; i + 1 < stations.length; i++) bandGroups[`st${i}-st${i + 1}`] = Array.from({ length: n / 2 }, (_, k) => bands(i, k));
  segments.push({ name, kind: 'rings', slots: `ring${n}`, stations: stations.map((pts, i) => ({ id: `st${i}`, points: Object.fromEntries(RING[n].map((s, k) => [s, pts[k]])) })),
    caps, group, mirror, bind, ...(bands ? { bandGroups } : {}), ...(capGroups ? { capGroups } : {}) });
}
const mirrored = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])];

// ------------------------------------------------------------------ body, tail to face
const RINGS = [ // top x,y  bottom x,y  half width  bones
  [78, 662, 88, 716, 42, { tail: 1 }], [165, 612, 185, 772, 62, { tail: 1 }], [275, 535, 305, 768, 98, { tail: .5, torso: .5 }],
  [385, 450, 445, 716, 142, { torso: 1 }], [495, 380, 555, 742, 176, { torso: 1 }], [610, 332, 655, 768, 194, { torso: 1 }],
  [730, 312, 760, 770, 200, { torso: 1 }], [840, 308, 880, 722, 192, { torso: 1 }], [925, 301, 990, 678, 174, { torso: .8, neck1: .2 }],
  [975, 293, 1075, 600, 148, { torso: .35, neck1: .65 }], [1004, 284, 1130, 505, 120, { neck1: .6, neck2: .4 }], [1018, 260, 1160, 405, 94, { neck1: .2, neck2: .8 }],
  [1030, 226, 1170, 312, 75, { neck2: .5, neck3: .5 }], [1042, 184, 1186, 248, 64, { neck3: .8, head: .2 }], [1057, 146, 1203, 217, 62, { neck3: .35, head: .65 }],
  [1085, 108, 1222, 209, 65, { head: 1 }], [1120, 77, 1238, 206, 62, { head: 1 }], [1155, 58, 1248, 201, 55, { head: 1 }],
  [1192, 54, 1254, 196, 47, { head: 1 }], [1232, 78, 1258, 190, 34, { head: 1 }], [1258, 112, 1262, 180, 20, { head: 1 }]];
const at = steps(RINGS.length, 4);
const section = (t) => { const [tx, ty, bx, by, w] = spline(RINGS.map((r) => r.slice(0, 5)), t);
  return mirrored(Array.from({ length: 11 }, (_, k) => { const a = Math.PI * k / 10, u = (1 - Math.cos(a)) / 2; return P(lerp(tx, bx, u), lerp(ty, by, u), k % 10 ? w * Math.sin(a) ** .85 : 0); })); };
const bodyRings = at.map(section);
const boneMix = (t) => { const i = Math.min(RINGS.length - 2, Math.floor(t)), f = t - i, o = {};
  for (const [r, s] of [[RINGS[i][5], 1 - f], [RINGS[i + 1][5], f]]) for (const [b, w] of Object.entries(r)) if (w * s > 0) o[b] = (o[b] || 0) + w * s; return o; };
rings('body', 20, bodyRings, { back: P(66, 676), tip: P(1268, 148) }, { group: 'Ink', mirror: null,
  bands: (i, k) => { const r = at[i], down = (k + .5) / 10;
    if (r < 2.5 && down > .5) return 'White';
    if (r >= 13) return 'Ink';
    if (r >= 12.5) return 'Nape';
    if (r >= 6.5) return 'Blue';
    if (r < 8.6 && down < .36) return 'Ink';      // her back, which shows when the wings are open
    return r >= 4.5 && down < .82 ? 'Blue' : 'Ink'; },
  bind: { bone: 'torso', blend: { back: { tail: 1 }, tip: { head: 1 }, ...Object.fromEntries(at.map((t, i) => [`st${i}`, boneMix(t)])) } } });

// Where each point is on the plumage, head to tail and back to belly, for the feathers in src/coats.ts.
// Rows are as long as they are wide, so feathers get smaller up the neck by themselves.
const feathers = []; const feather = (p, kind, u, v) => { for (const s of p[0] ? [1, -1] : [1]) feathers.push([p[0] * s, p[1], p[2], kind, u, v].map((x) => Math.round(x * 1e6) / 1e6)); };
{ let far = Array(11).fill(0); const dist = (a, b) => Math.hypot(...sub(a, b));
  bodyRings.forEach((ring, i) => {
    if (i) { let girth = 0; for (let k = 0; k < 10; k++) girth += dist(ring[k], ring[k + 1]); const go = far.map((_, k) => dist(ring[k], bodyRings[i - 1][k]) / girth), mean = go.reduce((a, b) => a + b) / 11; far = far.map((f, k) => f - (go[k] + mean) / 2); }
    for (let k = 0; k <= 10; k++) feather(ring[k], 1, far[k], k / 10); });
  feather(P(66, 676), 1, .05, .5); feather(P(1268, 148), 1, far[5], .5); }

/** how far out the body reaches at a height and a distance along */
const skin = (rows, half) => { const t = []; for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < half; k++) { const a = rows[i], b = rows[i + 1]; t.push([a[k], a[k + 1], b[k + 1]], [a[k], b[k + 1], b[k]]); } return t; };
const bodySkin = skin(bodyRings, 10);
function bodyWidth (y, z, on = bodySkin) { let best = 0;
  for (const [a, b, c] of on) { const d = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]); if (Math.abs(d) < 1e-14) continue;
    const u = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / d, v = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0])); }
  return best; }

// ------------------------------------------------------------------ folded wing
const WING = [ // top, middle, bottom, half width
  [935, 294, 868, 415, 640, 686, 186], [850, 286, 748, 440, 570, 700, 206], [740, 282, 612, 470, 480, 703, 210], [620, 298, 482, 515, 380, 705, 194],
  [490, 340, 357, 555, 290, 706, 164], [360, 406, 252, 595, 205, 707, 124], [235, 498, 166, 630, 130, 705, 86], [125, 574, 92, 652, 75, 702, 54], [42, 638, 42, 667, 50, 699, 28]];
const wingAt = steps(WING.length, 3);
const wingRings = wingAt.map((t) => { const [tx, ty, mx, my, bx, by, half] = spline(WING, t), outer = [];
  for (let k = 0; k <= 8; k++) { const s = k / 8, q = (a, m, b) => a * (2 * s - 1) * (s - 1) + m * 4 * s * (1 - s) + b * s * (2 * s - 1);
    const p = P(q(tx, mx, bx), q(ty, my, by), k ? half * Math.sin(Math.PI / 2 * Math.min(1, s / .55)) ** .8 * (1 - .14 * Math.max(0, s - .55) / .45) : 0);
    const gap = K * lerp(6, 14, clamp(t / 1.2, 0, 1)), hug = bodyWidth(p[1], p[2]);
    if (hug || t < .5) p[0] = t < .5 ? Math.max(hug + gap, t * p[0]) : Math.max(p[0], hug + gap);
    p[2] += gap * (1 - s) ** 2; if (!k) p[0] = K * 1.5; outer.push(p); }
  const inner = outer.slice(1, -1).reverse().map(([x, y, z]) => [Math.max(K, x - K * lerp(6, 16, clamp(t, 0, 1))), y, z]);
  return [...outer, ...inner]; });
wingRings.forEach((ring, i) => { const u = 1 - (1 - wingAt[i] / (WING.length - 1)) ** 1.6; ring.forEach((p, k) => feather(p, 2, u, (k > 8 ? 16 - k : k) / 8)); });
rings('wingR', 16, wingRings, { back: P(945, 300, 60), tip: P(30, 672, 18) }, { group: 'Wing', mirror: 'name', bind: 'wingR' });

// long flight feathers lying along the wing and past its end:   root, tip, half height
const wingSkin = skin(wingRings, 8);
[[[470, 470], [18, 640], 24], [[455, 535], [26, 672], 25], [[430, 598], [52, 700], 24], [[440, 655], [104, 714], 20]].forEach(([a, b, h], n) => {
  let last = 0; const shape = [.35, .8, 1, 1, .95, .8, .5, .12];
  const rows = shape.map((s, i) => { const t = i / (shape.length - 1), px = lerp(a[0], b[0], t), py = lerp(a[1], b[1], t) + 26 * Math.sin(Math.PI * t), q = P(px, py), on = bodyWidth(q[1], q[2], wingSkin);
    const x = on ? on + K * (3 + 2 * n) : last - K * 4; last = x; const H = h * s * K, B = 5 * K * Math.min(1, s * 2);
    return [[x, q[1], q[2] + H], [x + B, q[1], q[2] + H * .5], [x + B, q[1], q[2] - H * .5], [x, q[1], q[2] - H], [x - 2 * B, q[1], q[2] - H * .5], [x - 2 * B, q[1], q[2] + H * .5]]; });
  const mid = (r) => mul(add(r[0], r[3]), .5);
  segments.push({ name: `quill${n}R`, kind: 'rings', slots: 'limb6', stations: rows.map((r, i) => ({ id: `st${i}`, points: Object.fromEntries(['front', 'frontR', 'backR', 'back', 'backL', 'frontL'].map((k, j) => [k, r[j]])) })),
    caps: { back: add(mid(rows[0]), [-3 * K, 4 * K, 0]), tip: add(mid(rows.at(-1)), [0, -4 * K, 0]) }, group: n % 2 ? 'WingLine' : 'Quill', mirror: 'name', bind: 'wingR' });
});

// ------------------------------------------------------------------ open wing, held straight out to the side
// The game hides the folded one while this shows. Shaped from photos: long and broad, black but for blue along the front of the arm. Three bones, so it can fold, beat and sweep: arm, fore, hand.
const LONG = 1.14, out = (x) => .05 + (x - .05) * LONG;
const SHOULDER = [.050, .094, .345], ELBOW = [out(.125), .046, .350], WRIST = [out(.232), .088, .350], TIP = [out(.318), .052, .346];
const W3 = { armR: 1 }, F3 = { foreR: 1 }, H3 = { handR: 1 };
{ // leading edge y, trailing edge y, thickness, at x across the wing
  const span = [[.030, .118, -.002, .017, W3], [.060, .116, -.014, .017, W3], [.095, .110, -.024, .015, W3], [.125, .106, -.028, .014, { armR: .5, foreR: .5 }], [.160, .112, -.022, .012, F3], [.200, .118, -.010, .011, F3],
    [.232, .117, .004, .010, { foreR: .5, handR: .5 }], [.262, .106, .014, .008, H3], [.292, .088, .022, .006, H3], [.314, .066, .032, .004, H3]];
  const fine = steps(span.length, 2), rows = fine.map((t) => { const r = spline(span.map((q) => q.slice(0, 4)), t); r[0] = out(r[0]); return r; });
  const stations = rows.map(([x, lead, trail, thick]) => Array.from({ length: 16 }, (_, k) => { const a = 2 * Math.PI * k / 16, along = (1 - Math.cos(a)) / 2, h = Math.sin(a) * thick * (1 - .75 * along) * (Math.sin(a) > 0 ? 1 : .35);
    return [x, lerp(lead, trail, along), .349 + h + .012 * (1 - along) * Math.sin(Math.PI * along)]; }));
  const mid = (r) => mul(add(r[0], r[8]), .5), weigh = (t) => { const i = Math.min(span.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[span[i][4], 1 - f], [span[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q) o[b] = (o[b] ?? 0) + w * q; return o; };
  rings('spreadR', 16, stations, { back: add(mid(stations[0]), [-.006, 0, 0]), tip: add(mid(stations.at(-1)), [.006, 0, 0]) }, { group: 'Fore', mirror: 'name',
    bands: (i, k) => (k < (fine[i] < 6 ? 3 : 1) ? 'Fore' : 'Covert'), bind: { bone: 'foreR', blend: { back: W3, tip: H3, ...Object.fromEntries(fine.map((t, i) => [`st${i}`, weigh(t)])) } } }); }
/** a flat feather with a round end: where it starts, which way it points (0 is straight back, 90 straight out), how long, half its width */
function blade (name, [x, y, z], angle, length, half, bone, group) {
  const d = [Math.sin(rad(angle)), -Math.cos(rad(angle)), 0], side = [Math.cos(rad(angle)), Math.sin(rad(angle)), 0], shape = [.55, .85, 1, 1, 1, .9, .66, .3];
  const rows = shape.map((w, i) => { const t = [0, .2, .45, .65, .8, .9, .96, 1][i], c = add([x, y, z - .012 * t * t], mul(d, length * t)), e = .0011 * (1 - .6 * t), p = (a, h) => add(add(c, mul(side, a * half * w)), [0, 0, h]);
    return { front: p(0, e * 1.6), frontR: p(.9, e * .4), backR: p(.9, -e * .4), back: p(0, -e), backL: p(-.9, -e * .4), frontL: p(-.9, e * .4) }; });
  const mid = (r) => mul(add(r.front, r.back), .5);
  segments.push({ name, kind: 'rings', slots: 'limb6', stations: rows.map((points, i) => ({ id: `st${i}`, points })), caps: { back: add(mid(rows[0]), mul(d, -.003)), tip: add(mid(rows.at(-1)), mul(d, .003)) }, group, mirror: 'name', bind: bone }); }
const between = (a, b, t) => mix(a, b, t);
const row = (name, n, from, to, angle, length, half, bone, tones) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), p = between(from, to, t);
  blade(`${name}${i}R`, [out(p[0]), p[1], p[2] - .0006 * i], angle(t), length(t), half, bone, tones[i % 2]); } };
const DARK = ['Flight', 'FlightLine'], SHORT = ['FlightLine', 'Covert'];
// tertials, secondaries and primaries, each lying a little under the one before, then a row of short feathers over their roots
row('ter', 4, [.046, .030, .349], [.112, .010, .349], (t) => -8 + 6 * t, (t) => .112 + .024 * t, .0175, 'armR', DARK);
row('sec', 8, [.126, .004, .347], [.226, .030, .347], (t) => 15 * t, (t) => .142 + .016 * t, .0150, 'foreR', DARK);
row('pri', 9, [.236, .040, .343], [.312, .058, .343], (t) => 19 + 51 * t ** 1.1, (t) => .168 + .034 * Math.sin(Math.PI * (t * .75 + .1)) - .030 * t, .0125, 'handR', DARK);
row('cov', 7, [.120, .020, .353], [.224, .044, .353], (t) => 13 * t, () => .082, .0165, 'foreR', SHORT);
row('top', 6, [.236, .052, .350], [.304, .066, .349], (t) => 20 + 46 * t, (t) => .086 - .018 * t, .0120, 'handR', SHORT);

// ------------------------------------------------------------------ shield and beak
const UPPER = [[1185, 56, 1187, 64, 32], [1203, 47, 1200, 76, 49], [1230, 52, 1223, 93, 46], [1256, 71, 1246, 110, 35], [1277, 94, 1259, 128, 28], [1297, 117, 1244, 164, 29],
  [1325, 150, 1290, 182, 22], [1350, 185, 1335, 207, 14], [1365, 211, 1358, 225, 7], [1371, 234, 1370, 237, 2]];
const upAt = steps(UPPER.length, 2);
const upRings = upAt.map((t) => { const [rx, ry, ex, ey, w] = spline(UPPER, t);
  return mirrored(Array.from({ length: 7 }, (_, k) => { if (k === 6) return P(ex, ey, 0); const a = Math.PI / 2 * Math.min(k, 4) / 4, u = 1 - Math.cos(a);
    return P(lerp(rx, ex, u), lerp(ry, ey, u), k ? w * Math.sin(a) ** .9 * (k === 5 ? .55 : 1) : 0); })); });
for (const ring of upRings) for (const p of ring) feather(p, 0, 0, .8);   // bare, and the highest points, which line the table up
rings('beakUp', 12, upRings,
  { back: P(1184, 60), tip: P(1373, 238) }, { group: 'Shield', mirror: null, bind: 'head', bands: (i) => (upAt[i] >= 4.5 ? 'Beak' : 'Shield') });
const LOWER = [[1243, 167, 1231, 200, 27], [1290, 184, 1279, 211, 20.5], [1335, 209, 1325, 227, 12.5], [1358, 227, 1352, 234, 6], [1368, 237, 1367, 238, 1.5]];
const lowRings = steps(LOWER.length, 2).map((t) => { const [ex, ey0, bx, by, w] = spline(LOWER, t), ey = ey0 - 7 * Math.min(1, w / 12);
  return mirrored(Array.from({ length: 7 }, (_, k) => { if (!k) return P(ex, ey, 0); const a = Math.PI / 2 * (k - 1) / 5; return P(lerp(ex, bx, Math.sin(a)), lerp(ey, by, Math.sin(a)), k < 6 ? w * Math.cos(a) : 0); })); });
for (const ring of lowRings) for (const p of ring) feather(p, 0, 0, .7);
rings('beakLow', 12, lowRings,
  { back: P(1236, 183), tip: P(1370, 238.5) }, { group: 'BeakLow', mirror: null, bind: 'jaw' });

// ------------------------------------------------------------------ eyes, turned a little forward
const EYE_R = 19 * K, TURN = rad(24), eyeAt = P(1209, 116); eyeAt[0] = bodyWidth(eyeAt[1], eyeAt[2]) - EYE_R * .5;
const ball = (c, r, axis, angles) => { const side = [-axis[1], axis[0], 0];
  return angles.map((a) => Array.from({ length: 12 }, (_, s) => { const b = 2 * Math.PI * s / 12, ca = Math.cos(rad(a)) * r, sa = Math.sin(rad(a)) * r;
    return add(c, add(mul(axis, ca), add(mul(side, sa * Math.sin(b)), [0, 0, sa * Math.cos(b)]))); })); };
const gaze = [Math.cos(TURN), Math.sin(TURN), 0], ang = [16, 31, 34, 52, 72, 95, 120];
const eyeRings = ball(eyeAt, EYE_R, gaze, ang); for (const p of [...eyeRings.flat(), add(eyeAt, mul(gaze, EYE_R))]) feather(p, 0, 0, 1);
rings('eyeR', 12, eyeRings, { back: add(eyeAt, mul(gaze, EYE_R)), tip: add(eyeAt, mul(gaze, -EYE_R * .7)) },
  { group: 'Iris', mirror: 'name', bind: 'eyeR', bands: (i) => (i < 2 ? 'Pupil' : i > 4 ? 'Ink' : 'Iris'), capGroups: { back: 'Pupil', tip: 'Ink' } });
const glint = add(eyeAt, mul([Math.cos(TURN + .3), Math.sin(TURN + .3), .38], EYE_R * .9));
rings('glintR', 12, ball(glint, EYE_R * .15, gaze, [40, 90, 140]), { back: add(glint, mul(gaze, EYE_R * .15)), tip: add(glint, mul(gaze, -EYE_R * .15)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });

// The eyelid is a cap of a slightly larger ball. Open, it is turned back inside the head; a blink swings it over the eye.
const LID_OPEN = 162, lidPole = [gaze[0] * Math.cos(rad(LID_OPEN)), gaze[1], gaze[0] * Math.sin(rad(LID_OPEN))], LID_R = EYE_R * 1.14;
{ const s1 = [lidPole[2], 0, -lidPole[0]], n = Math.hypot(...s1), a1 = mul(s1, 1 / n), b1 = [lidPole[1] * a1[2] - lidPole[2] * a1[1], lidPole[2] * a1[0] - lidPole[0] * a1[2], lidPole[0] * a1[1] - lidPole[1] * a1[0]];
  const cap = [12, 26, 40, 52, 63, 74].map((d) => Array.from({ length: 12 }, (_, i) => { const t = 2 * Math.PI * i / 12, q = Math.sin(rad(d)) * LID_R; return add(eyeAt, add(mul(lidPole, Math.cos(rad(d)) * LID_R), add(mul(a1, q * Math.cos(t)), mul(b1, q * Math.sin(t))))); }));
  rings('lidR', 12, cap, { back: add(eyeAt, mul(lidPole, LID_R)), tip: add(eyeAt, mul(lidPole, Math.cos(rad(74)) * LID_R)) }, { group: 'Lid', mirror: 'name', bind: 'lidR' }); }

// ------------------------------------------------------------------ legs and feet
const HIP = P(630, 500, 78), KNEE = P(735, 640, 86), ANKLE = P(603, 792, 70), MTP = P(628, 1106, 60);
function tube (name, slots, pts, bone) { // pts: [centre, half depth, half width, group, bones]
  segments.push({ name, kind: 'loft', slots, frame: slots === 'limb6' ? 'up' : undefined, stations: pts.map(([p, d, w]) => ({ at: p, r: [w * K, d * K] })), group: 'Leg', mirror: 'name',
    bandGroups: Object.fromEntries(pts.slice(0, -1).map((p, i) => [`st${i}-st${i + 1}`, Array(slots === 'limb6' ? 3 : 4).fill(p[3])])), capGroups: { back: pts[0][3], tip: pts.at(-1)[3] },
    bind: { bone, blend: Object.fromEntries(pts.flatMap((p, i) => (p[4] ? [[`st${i}`, p[4]], ...(i ? i === pts.length - 1 ? [['tip', p[4]]] : [] : [['back', p[4]]])] : []))) } }); }
const S = { shinR: 1 }, T = { tarsusR: 1 }, up = (t) => mix(KNEE, ANKLE, t), low = (t) => mix(ANKLE, MTP, t);
tube('legR', 'ring8', [[up(-.05), 40, 34, 'Ink', S], [up(.2), 60, 48, 'Ink', S], [up(.45), 46, 38, 'Ink', S], [up(.62), 27, 23, 'Ink', S], [up(.68), 20, 17, 'Leg', S], [up(.86), 21, 18, 'Leg', S],
  [up(.95), 25, 20, 'Joint', { shinR: .8, tarsusR: .2 }], [ANKLE, 27, 21, 'Joint', { shinR: .5, tarsusR: .5 }], [low(.06), 26, 20, 'Joint', { shinR: .2, tarsusR: .8 }],
  [low(.15), 22, 17, 'Leg', T], [low(.6), 18.5, 14.5, 'Leg', T], [low(.93), 19, 16, 'Joint', T], [low(1), 19, 18, 'Joint', { tarsusR: .5, toesR: .5 }], [low(1.035), 13, 14, 'Joint', { toesR: 1 }]], 'shinR');
const TOES = [['toeInR', 200, -30, 13.5, [.45, .78]], ['toeMidR', 285, 2, 15, [.38, .66, .87]], ['toeOutR', 235, 32, 13.5, [.34, .56, .74, .89]], ['toeBackR', 95, 198, 12, [.6]]];
const toeJoints = {}, toeBones = [];
for (const [name, length, angle, r0, joints] of TOES) {
  const d = [Math.sin(rad(angle)), Math.cos(rad(angle)), 0], back = name === 'toeBackR', start = add(MTP, [0, 0, back ? .012 * .45 : 0]);
  const spot = (t, r) => { const p = add(start, mul(d, length * K * t)), g = Math.min(1, t / .3); p[2] = lerp(start[2], (r + 1) * K, g * g * (3 - 2 * g)); return p; };
  const split = back ? 9 : joints[Math.min(1, joints.length - 1)], tip = name.replace('R', 'TipR'), on = (t) => (t > split + .01 ? { [tip]: 1 } : t > split - .01 ? { [tip]: .5, toesR: .5 } : { toesR: 1 });
  const pts = [[spot(0, r0), r0 * .9, r0 * .9, 'Leg', on(0)]];
  for (const j of joints) { const r = r0 * (1 - .42 * j); pts.push([spot(j - .035, r), r * .92, r * .92, 'Knuckle', on(j - .035)], [spot(j, r * 1.12), r * 1.12, r * 1.12, 'Knuckle', on(j)], [spot(j + .035, r), r * .92, r * .92, 'Leg', on(j + .035)]); }
  const r = r0 * .56, e = spot(1, r);
  pts.push([spot(.98, r), r, r, 'Claw', on(1)], [add(e, mul(d, 18 * K)), r * .62, r * .5, 'Claw', on(1)], [add(e, [d[0] * 40 * K, d[1] * 40 * K, -3.5 * K]), 1.6, 1.6, 'Claw', on(1)]);
  tube(name, 'limb6', pts, 'toesR');
  if (!back) { toeJoints[name.replace('R', '$S')] = { at: spot(split, r0 * .7), rides: 'toes$S' }; toeJoints[name.replace('R', 'End$S')] = { at: e, rides: 'toes$S' };
    toeBones.push({ id: name.replace('R', 'Tip$S'), head: name.replace('R', '$S'), tail: name.replace('R', 'End$S') }); }
}

// ------------------------------------------------------------------ rig
const NECK = { neckHub: P(960, 455), nk1: P(1068, 390), nk2: P(1100, 270), headBase: P(1128, 180) }, W = 60 * K;
const joints = {
  pelvisHub: { at: P(560, 520) }, navel: { at: P(760, 500) }, neckHub: { at: NECK.neckHub }, headBase: { at: NECK.headBase }, headTop: { at: P(1235, 105) },
  shoulder$S: { at: P(860, 400, 170) }, elbow$S: { at: P(580, 500, 150) }, wrist$S: { at: P(300, 590, 130) }, root$S: { at: SHOULDER, rides: 'torso' }, bend$S: { at: ELBOW, rides: 'torso' }, hinge$S: { at: WRIST, rides: 'torso' }, end$S: { at: TIP, rides: 'torso' }, hip$S: { at: HIP }, knee$S: { at: KNEE }, ankle$S: { at: ANKLE },
  toeBase$S: { at: MTP }, toeTip$S: { at: add(MTP, [0, 285 * K * .66, 0]) }, nk1: { at: NECK.nk1, rides: 'torso' }, nk2: { at: NECK.nk2, rides: 'torso' },
  jawHinge: { at: P(1236, 180), rides: 'torso' }, jawTip: { at: P(1365, 236), rides: 'torso' }, eye$S: { at: eyeAt, rides: 'torso' }, eyeOut$S: { at: add(eyeAt, mul(gaze, .02)), rides: 'torso' }, lidOut$S: { at: add(eyeAt, mul(lidPole, .02)), rides: 'torso' },
  tail0: { at: P(330, 620), rides: 'torso' }, tail1: { at: P(85, 672), rides: 'torso' }, ...toeJoints };
for (const n of ['neckHub', 'nk1', 'nk2', 'headBase']) joints[`${n}Side$S`] = { at: add(NECK[n], [W, 0, 0]), rides: 'torso' };
const both = (l) => l.flatMap((n) => (n.includes('$S') ? [n.replace('$S', 'R'), n.replace('$S', 'L')] : [n]));
const fromHead = both(['headTop', 'headBaseSide$S', 'jawHinge', 'jawTip', 'eye$S', 'eyeOut$S', 'lidOut$S']), from2 = ['headBase', ...both(['nk2Side$S']), ...fromHead], from1 = ['nk2', ...both(['nk1Side$S']), ...from2], from0 = ['nk1', ...both(['neckHubSide$S']), ...from1];
const neck = (a, b, c, d) => [{ pivot: 'neckHub', joints: from0, weight: a }, { pivot: 'nk1', joints: from1, weight: b }, { pivot: 'nk2', joints: from2, weight: c }, { pivot: 'headBase', joints: fromHead, weight: d }];
const rig = { joints, reach: 'clamp',
  bones: [{ id: 'torso', head: 'navel', tail: 'neckHub', aux: ['shoulderL', 'shoulderR'] }, { id: 'pelvis', head: 'pelvisHub', tail: 'navel', aux: ['hipL', 'hipR'] },
    { id: 'neck1', head: 'neckHub', tail: 'nk1', aux: ['neckHubSideL', 'neckHubSideR'] }, { id: 'neck2', head: 'nk1', tail: 'nk2', aux: ['nk1SideL', 'nk1SideR'] },
    { id: 'neck3', head: 'nk2', tail: 'headBase', aux: ['nk2SideL', 'nk2SideR'] }, { id: 'head', head: 'headBase', tail: 'headTop', aux: ['headBaseSideL', 'headBaseSideR'] },
    { id: 'jaw', head: 'jawHinge', tail: 'jawTip', aux: ['headBaseSideL', 'headBaseSideR'] }, { id: 'tail', head: 'tail0', tail: 'tail1' },
    { perSide: [{ id: 'eye$S', head: 'eye$S', tail: 'eyeOut$S' }, { id: 'lid$S', head: 'eye$S', tail: 'lidOut$S' }, { id: 'wing$S', head: 'shoulder$S', tail: 'wrist$S' }, { id: 'arm$S', head: 'root$S', tail: 'bend$S' }, { id: 'fore$S', head: 'bend$S', tail: 'hinge$S' }, { id: 'hand$S', head: 'hinge$S', tail: 'end$S' }, { id: 'thigh$S', head: 'hip$S', tail: 'knee$S' }, { id: 'shin$S', head: 'knee$S', tail: 'ankle$S' },
      { id: 'tarsus$S', head: 'ankle$S', tail: 'toeBase$S' }, { id: 'toes$S', head: 'toeBase$S', tail: 'toeTip$S' }, ...toeBones] }],
  chains: { // all in degrees, and turned in this order: what comes first is in the head's own directions
    blink: { axis: 'y', sign: 1, links: [{ pivot: 'eyeR', joints: ['lidOutR'], weight: 1 }, { pivot: 'eyeL', joints: ['lidOutL'], weight: -1 }] },  // LID_OPEN is shut
    beak: { axis: 'x', sign: -1, links: [{ pivot: 'jawHinge', joints: ['jawTip'] }] },
    nod: { axis: 'x', sign: -1, links: neck(0, 0, .3, .7) },            // + dips the beak
    tilt: { axis: 'y', sign: 1, links: neck(0, 0, .35, .65) },          // + leans the crown to its right
    look: { axis: 'z', sign: -1, links: neck(.12, .2, .28, .4) },       // + turns the head to its right, where the camera is
    bob: { axis: 'x', sign: -1, links: neck(1, .5, 0, -1.5) },          // + reaches the head forward, held level
    flick: { axis: 'x', sign: -1, links: [{ pivot: 'tail0', joints: ['tail1'] }] },
    ...Object.fromEntries(['R', 'L'].map((s) => [`curl${s}`, { axis: 'x', sign: -1, links: ['toeIn', 'toeMid', 'toeOut'].map((t) => ({ pivot: t + s, joints: [`${t}End${s}`] })) }])) },
  legs: Object.fromEntries(['R', 'L'].map((s) => [s, { hip: `hip${s}`, knee: `knee${s}`, hock: `ankle${s}`, toeBase: `toeBase${s}`, toeTip: `toeTip${s}`, pole: [0, 1, 0] }])) };

// ------------------------------------------------------------------ movement, as functions of time
const REACH = 165 * K, STANCE = 17 / 28, SLOPE = -2 * REACH / STANCE;
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** a smooth curve through [t, …values] that doesn't overshoot; ends: the slopes to start and finish on */
function through (rows, t, ends) {
  const n = rows.length; let i = 0; while (i < n - 2 && t > rows[i + 1][0]) i++;
  const h = (k) => rows[k + 1][0] - rows[k][0], d = (k, c) => (rows[k + 1][c] - rows[k][c]) / h(k);
  const m = (k, c) => { if (!k || k === n - 1) return ends?.[c] ?? 0; const a = d(k - 1, c), b = d(k, c); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const u = clamp((t - rows[i][0]) / h(i), 0, 1), u2 = u * u, u3 = u2 * u;
  return rows[0].slice(1).map((_, k) => { const c = k + 1; return (2 * u3 - 3 * u2 + 1) * rows[i][c] + (u3 - 2 * u2 + u) * h(i) * m(i, c) + (3 * u2 - 2 * u3) * rows[i + 1][c] + (u3 - u2) * h(i) * m(i + 1, c); });
}
// a step: phase, forward, up, metatarsus, toes, curl. On the ground the foot goes back exactly as fast as the bird goes forward
const SWING = [[STANCE, -REACH, 0, -16, 0, 0], [19 / 28, -.13 * .45, .13 * .45, 18, -18, 14], [22 / 28, 0, .21 * .45, 52, -28, 34], [26 / 28, .15 * .45, .085 * .45, 28, -5, 4], [1, REACH, 0, 13, 0, 0]];
const step = (ph) => { ph = ((ph % 1) + 1) % 1; return ph <= STANCE ? [REACH + SLOPE * ph, 0, lerp(13, -16, ph / STANCE), 0, 0] : through(SWING, ph, [0, SLOPE, 0, -29 / STANCE, 0, 0]); };
const stand = { blink: 0, beak: 0, bob: 0, nod: 0, look: 0, tilt: 0, flick: 0, curlR: 0, curlL: 0, sink: 0 };
const feet = (R, L) => { const at = (s, side) => [side * MTP[0] * .8, MTP[1] + s[0], MTP[2] + s[1]]; return { feet: { R: at(R, 1), L: at(L, -1) }, heelR: R[2], heelL: L[2], toeTurnR: R[3], toeTurnL: L[3], curlR: R[4], curlL: L[4] }; };
const wave = (t, at) => Math.cos(2 * Math.PI * (t - at)), BOB = 13, HOLD = .7;    // the head waits in place for HOLD of each half stride, then thrusts
const walking = (ph) => { const h = ((ph * 2) % 1 + 1) % 1, rise = (1 + wave(h, .17)) / 2;
  return { ...stand, ...feet(step(ph), step(ph + .5)), sink: rise * 14 * K, shift: { x: 10 * K * wave(ph, .3), y: 0 }, bob: h < HOLD ? lerp(BOB, -BOB, h / HOLD) : lerp(-BOB, BOB, ease((h - HOLD) / (1 - HOLD))), flick: 4 - 10 * rise }; };
const walk = Array.from({ length: 12 }, (_, k) => walking(k / 12));
const idle = Array.from({ length: 12 }, (_, k) => ({ ...stand, sink: 3 * K * (1 - Math.cos(Math.PI * k / 6)), bob: 1.5 * Math.sin(Math.PI * k / 6), flick: k === 4 || k === 7 ? -14 : 0 }));

// ------------------------------------------------------------------ write
const plan = { schema: 'layered-plan-v1', frame: { up: '+z', front: '+y', note: '1 unit = 1 m; a pukeko, facing +y' }, joints: {}, segments, dials: {}, palette: PALETTE, rig, clips: { walk, idle } };
writeFileSync(new URL('pukeko.args.json', import.meta.url), JSON.stringify({ as: 'creature', title: 'The aunt (Swamp Chook)', spec: { plan } }));
const soles = []; for (const [S, m] of [['R', 1], ['L', -1]]) for (const n of ['toeBase$S', 'toeInEnd$S', 'toeMidEnd$S', 'toeOutEnd$S']) { const { at } = joints[n] ?? toeJoints[n]; soles.push([`toes${S}`, [at[0] * m, at[1], at[2]].map((x) => Math.round(x * 1e5) / 1e5)]); }
writeFileSync(new URL('rig.json', import.meta.url), JSON.stringify({ ref: 'sk_4doczf2imv', far: '^(arm|fore|hand|thigh|shin|tarsus|toes|toe.*Tip)L$', colors: COLORS, codes, soles }));
writeFileSync(new URL('feathers.json', import.meta.url), JSON.stringify(feathers));
console.log('segments', segments.length);
