// What the characters' build-plan.mjs files share: shapes made of rings, as Mojulo's layered plans want them.
// In metres. A character faces +y, is z up, and has its right at +x.
import { writeFileSync } from 'node:fs';
export const lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
export const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, s) => a.map((x) => x * s), rad = (d) => d * Math.PI / 180;
export function spline (rows, t) { // Catmull-Rom through a list of number arrays
  const n = rows.length - 1, i = Math.min(n - 1, Math.floor(t)), f = t - i, g = (k) => rows[Math.max(0, Math.min(n, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); }

const CODES = ['#FF0000', '#FFFFFF', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FF8000', '#FF0080', '#80FF00', '#00FF80', '#8000FF', '#0080FF', '#FF8080'];
/** Each color goes through Mojulo as a pure one that can still be told apart once it's shaded, and bake.mjs puts the real ones in their place */
export const codesFor = (colors) => {
  if (Object.keys(colors).length > CODES.length) throw new Error(`at most ${CODES.length} colors`);
  return Object.fromEntries(Object.keys(colors).map((n, i) => [n, CODES[i]])); };

const RING = { 12: ['front', 'frontR', 'frontSideR', 'sideR', 'backSideR', 'backR', 'back', 'backL', 'backSideL', 'sideL', 'frontSideL', 'frontL'],
  20: ['front', 'a1R', 'a2R', 'a3R', 'a4R', 'sideR', 'b4R', 'b3R', 'b2R', 'b1R', 'back', 'b1L', 'b2L', 'b3L', 'b4L', 'sideL', 'a4L', 'a3L', 'a2L', 'a1L'] };
export const segments = [];
export function rings (name, n, stations, caps, { group, bands, bind, mirror = null, capGroups }) {
  const bandGroups = {};
  if (bands) for (let i = 0; i + 1 < stations.length; i++) bandGroups[`st${i}-st${i + 1}`] = Array.from({ length: n / 2 }, (_, k) => bands(i, k));
  segments.push({ name, kind: 'rings', slots: `ring${n}`, stations: stations.map((pts, i) => ({ id: `st${i}`, points: Object.fromEntries(RING[n].map((s, k) => [s, pts[k]])) })), caps, group, mirror, bind, ...(bands ? { bandGroups } : {}), ...(capGroups ? { capGroups } : {}) }); }
/** a body of ovals along his length: [y, z, half height, half width, bones] */
export function barrel (name, rows, per, { group, bands, mirror, capGroups }) {
  const at = Array.from({ length: (rows.length - 1) * per + 1 }, (_, i) => i / per), lines = at.map((t) => spline(rows.map((r) => r.slice(0, 4)), t));
  const weigh = (t) => { const i = Math.min(rows.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[rows[i][4], 1 - f], [rows[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q > 1e-6) o[b] = (o[b] ?? 0) + w * q; return o; };
  const end = (i) => [0, lines[i][0] + (i ? 1 : -1) * Math.max(.001, lines[i][2] * .35), lines[i][1]];
  rings(name, 20, lines.map(([y, z, h, w]) => Array.from({ length: 20 }, (_, k) => { const a = 2 * Math.PI * k / 20; return [Math.sin(a) * Math.max(w, .001), y, z + Math.cos(a) * Math.max(h, .001)]; })), { back: end(0), tip: end(lines.length - 1) },
    { group, mirror, capGroups, bands: bands && ((i, k) => bands(lines[i][0], (k + .5) / 10, at[i])), bind: { bone: Object.keys(rows[0][4])[0], blend: { back: rows[0][4], tip: rows.at(-1)[4], ...Object.fromEntries(at.map((t, i) => [`st${i}`, weigh(t)])) } } }); }

export const ball = (c, [a, b, d], r, angles, flat = 1) => angles.map((q) => Array.from({ length: 12 }, (_, s) => { const t = 2 * Math.PI * s / 12, ca = Math.cos(rad(q)) * r * flat, sa = Math.sin(rad(q)) * r; return add(c, add(mul(a, ca), add(mul(b, sa * Math.sin(t)), mul(d, sa * Math.cos(t))))); }));
/** a thin bar over his fur, through points */
export function bar (name, pts, r, group, bone, mirror = 'name') {
  segments.push({ name, kind: 'loft', slots: 'limb6', frame: 'up', stations: pts.map(([p, s]) => ({ at: p, r: [r * s, r * s] })), group, mirror, bind: bone }); }
export function limb (name, pts, bone) {
  segments.push({ name, kind: 'loft', slots: 'ring8', stations: pts.map(([p, d, w]) => ({ at: p, r: [w, d] })), group: 'Fur', mirror: 'name', bandGroups: Object.fromEntries(pts.slice(0, -1).map((p, i) => [`st${i}-st${i + 1}`, Array(4).fill(p[3])])), capGroups: { back: pts[0][3], tip: pts.at(-1)[3] },
    bind: { bone, blend: Object.fromEntries(pts.flatMap((p, i) => [[`st${i}`, p[4]], ...(i ? i === pts.length - 1 ? [['tip', p[4]]] : [] : [['back', p[4]]])])) } }); }
/** The egg he carries, with speckles all round it and mostly toward the fat end */
export function egg (EGG) {
  const shell = [16, 32, 48, 64, 80, 96, 112, 128, 144, 160, 170].map((q) => Array.from({ length: 12 }, (_, s) => { const t = 2 * Math.PI * s / 12, r = Math.sin(rad(q)) * .046 * (1 - .10 * Math.cos(rad(q))); return add(EGG, [r * Math.sin(t), r * Math.cos(t), Math.cos(rad(q)) * .060]); }));
  rings('egg', 12, shell, { back: add(EGG, [0, 0, .060]), tip: add(EGG, [0, 0, -.060]) }, { group: 'Egg', bind: 'egg' });
  for (let i = 0; i < 26; i++) { // its speckles, all round it and mostly toward the fat end
    const round = i * 137.5, down = 28 + 128 * Math.sqrt((i + .5) / 26), r = [.0062, .0034, .0048, .0028, .0054, .0038][i % 6];
    const o = [Math.sin(rad(down)) * Math.sin(rad(round)), Math.sin(rad(down)) * Math.cos(rad(round)), Math.cos(rad(down))], w = .046 * (1 - .10 * Math.cos(rad(down))), at = add(EGG, [o[0] * w, o[1] * w, o[2] * .060]), e = [Math.cos(rad(round)), -Math.sin(rad(round)), 0], f = [o[1] * e[2] - o[2] * e[1], o[2] * e[0] - o[0] * e[2], o[0] * e[1] - o[1] * e[0]];
    rings(`speck${i}`, 12, ball(at, [o, e, f], r, [50, 95], .3), { back: add(at, mul(o, r * .3)), tip: add(at, mul(o, -r * .3)) }, { group: 'Speckle', bind: 'egg' }); }
}
/** Writes <name>.args.json for Mojulo, and rig.json for bake.mjs. `soles` are the lowest parts of his right feet. */
export function write ({ url, name, title, ref, note, colors, rig, soles }) {
  const codes = codesFor(colors), round = (v) => v.map((x) => Math.round(x * 1e5) / 1e5);
  const clips = { idle: Array.from({ length: 12 }, (_, k) => ({ wag: 4 * Math.sin(Math.PI * k / 6) })) };
  const plan = { schema: 'layered-plan-v1', frame: { up: '+z', front: '+y', note }, joints: {}, segments, dials: {}, palette: codes, rig, clips };
  writeFileSync(new URL(`${name}.args.json`, url), JSON.stringify({ as: 'creature', title, spec: { plan } }));
  const both = [['R', 1], ['L', -1]].flatMap(([S, m]) => soles.filter(([, p]) => m > 0 || p[0] !== 0) // one on its middle is there only once
    .map(([bone, p]) => [p[0] === 0 ? bone : bone + S, round([p[0] * m, p[1], p[2]])]));
  writeFileSync(new URL('rig.json', url), JSON.stringify({ ref, far: '^(arm|fore|hand|paw|thigh|shin|foot)L$', colors, codes, soles: both }));
  console.log('segments', segments.length);
}
