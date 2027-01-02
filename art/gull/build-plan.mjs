// Writes gull.args.json, a Mojulo ring plan of the gull with his rig, and rig.json, where his joints are and what color he is.
// A southern black-backed gull, karoro: white, with slate-black wings edged in white, and a big yellow beak with a red spot, which is seldom shut. Her egg is in his feet.
import { add, ball, bar, barrel, egg, lerp, limb, mix, mul, rad, rings, segments, spline, write } from '../plan.mjs';

const COLORS = { White: '#FBFAF4', Shade: '#D5DAE0', Back: '#23272F', Line: '#3B424E', Beak: '#F4B52E', Spot: '#D63B2A', Mouth: '#B8403C', Eye: '#15131A', Iris: '#F6E3A0', Lid: '#AEB6C0', Leg: '#D9B24A', Egg: '#DCC192', Speckle: '#5A3820' };

// ---- body, neck and head: [y, z, half height, half width, bones]
barrel('body', [[-.190, .236, .012, .022, { tail: 1 }], [-.150, .232, .027, .036, { tail: .5, spine: .5 }], [-.095, .226, .046, .052, { spine: 1 }], [-.030, .220, .061, .063, { spine: 1 }], [.035, .222, .065, .065, { spine: 1 }], [.085, .231, .058, .057, { spine: 1 }], [.122, .245, .049, .047, { spine: .5, neck: .5 }], [.150, .259, .043, .041, { neck: 1 }]], 4,
  { group: 'White', bands: (y, down) => (down < .3 && y > -.105 && y < .078 ? 'Back' : down > .72 && y < .08 ? 'Shade' : 'White') });
barrel('skull', [[.140, .255, .044, .042, { neck: .7, head: .3 }], [.168, .271, .042, .040, { neck: .3, head: .7 }], [.196, .282, .042, .040, { head: 1 }], [.224, .283, .038, .036, { head: 1 }], [.246, .277, .029, .028, { head: 1 }], [.258, .272, .019, .019, { head: 1 }]], 4, { group: 'White' });

// ---- beak
barrel('beak', [[.240, .277, .021, .019, { head: 1 }], [.270, .278, .0185, .0145, { head: 1 }], [.300, .277, .0165, .0110, { head: 1 }], [.325, .272, .0145, .0080, { head: 1 }], [.342, .262, .0100, .0050, { head: 1 }], [.348, .250, .0040, .0020, { head: 1 }]], 3, { group: 'Beak', bands: (y, down) => (down > .78 && y < .325 ? 'Mouth' : 'Beak') });
barrel('jaw', [[.236, .257, .010, .0165, { jaw: 1 }], [.270, .254, .0095, .0125, { jaw: 1 }], [.300, .252, .0110, .0095, { jaw: 1 }], [.322, .254, .0075, .0060, { jaw: 1 }], [.334, .257, .0025, .0025, { jaw: 1 }]], 3, { group: 'Beak', bands: (y, down) => (down < .26 ? 'Mouth' : 'Beak') });
const SPOT = [.0070, .3040, .2500];
rings('spotR', 12, ball(SPOT, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], .0072, [25, 55, 90], .6), { back: add(SPOT, [.0044, 0, 0]), tip: SPOT }, { group: 'Spot', mirror: 'name', bind: 'jaw' });
bar('tongue', [[[0, .246, .262], 1], [[0, .276, .262], 1], [[0, .304, .262], .4]], .0055, 'Spot', 'jaw', null);

// ---- eyes, small and pale, under brows that are always up to something
const gaze = [Math.cos(rad(26)), Math.sin(rad(26)), .06], across = [-Math.sin(rad(26)), Math.cos(rad(26)), 0], UP = [0, 0, 1], EYE = [.0300, .2220, .2960], R = .0128;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Iris', mirror: 'name', bind: 'eyeR' });
const PUPIL = add(EYE, mul(gaze, R * .6));
rings('pupilR', 12, ball(PUPIL, [gaze, across, UP], R * .52, [20, 45, 70, 95, 125]), { back: add(PUPIL, mul(gaze, R * .52)), tip: add(PUPIL, mul(gaze, -R * .5)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.17, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [turned[1] * across[2] - turned[2] * across[1], turned[2] * across[0] - turned[0] * across[2], turned[0] * across[1] - turned[1] * across[0]];
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0250, .2470, .3060], .6], [[.0330, .2330, .3130], 1], [[.0365, .2160, .3150], 1], [[.0370, .2010, .3120], .5]], .0042, 'Line', 'browR');

// ---- feathers: flat, with round ends. Where one starts, which way it points (0 is straight back, 90 straight out), how long, and half its width
function blade (name, [x, y, z], angle, long, half, bone, group, tip = group, white = 2) {
  const d = [Math.sin(rad(angle)), -Math.cos(rad(angle)), 0], side = [Math.cos(rad(angle)), Math.sin(rad(angle)), 0], shape = [.6, .9, 1, 1, .94, .7, .34], along = [0, .25, .5, .72, .87, .95, 1];
  const rows = shape.map((w, i) => { const t = along[i], c = add([x, y, z - .012 * t * t], mul(d, long * t)), e = .0011 * (1 - .6 * t), p = (a, h) => add(add(c, mul(side, a * half * w)), [0, 0, h]);
    return { front: p(0, e * 1.6), frontR: p(.9, e * .4), backR: p(.9, -e * .4), back: p(0, -e), backL: p(-.9, -e * .4), frontL: p(-.9, e * .4) }; });
  const middle = (r) => mul(add(r.front, r.back), .5);
  segments.push({ name, kind: 'rings', slots: 'limb6', stations: rows.map((points, i) => ({ id: `st${i}`, points })), caps: { back: add(middle(rows[0]), mul(d, -.003)), tip: add(middle(rows.at(-1)), mul(d, .003)) }, group, mirror: 'name', bind: bone,
    bandGroups: Object.fromEntries(rows.slice(1).map((_, i) => [`st${i}-st${i + 1}`, Array(3).fill(i >= rows.length - 1 - white ? tip : group)])), capGroups: { back: group, tip } }); }
const row = (name, n, from, to, angle, long, half, bone, tones, tip, white) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), p = mix(from, to, t); blade(`${name}${i}R`, add(p, [0, 0, -.0006 * i]), angle(t), long(t), half, bone, tones[i % tones.length], tip, white); } };

// ---- wings, held straight out: long and narrow
const SH = [.040, .062, .262], EL = [.155, .088, .268], WR = [.275, .104, .268], END = [.450, .040, .262], Z = .266;
const W3 = { armR: 1 }, F3 = { foreR: 1 }, H3 = { handR: 1 };
{ // [x, front, back, thickness, bones]
  const span = [[.022, .092, -.020, .017, W3], [.070, .098, -.018, .016, W3], [.120, .108, -.008, .014, W3], [.155, .114, 0, .013, { armR: .5, foreR: .5 }], [.200, .120, .008, .011, F3], [.240, .126, .018, .010, F3], [.275, .126, .030, .009, { foreR: .5, handR: .5 }], [.320, .112, .034, .007, H3], [.365, .088, .030, .005, H3], [.400, .062, .026, .003, H3]];
  const fine = Array.from({ length: (span.length - 1) * 2 + 1 }, (_, i) => i / 2);
  const stations = fine.map((t) => { const [x, lead, trail, thick] = spline(span.map((q) => q.slice(0, 4)), t); return Array.from({ length: 12 }, (_, k) => { const a = 2 * Math.PI * k / 12, along = (1 - Math.cos(a)) / 2, h = Math.sin(a) * thick * (1 - .75 * along) * (Math.sin(a) > 0 ? 1 : .35); return [x, lerp(lead, trail, along), Z + h + .010 * (1 - along) * Math.sin(Math.PI * along)]; }); });
  const middle = (r) => mul(add(r[0], r[6]), .5), weigh = (t) => { const i = Math.min(span.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[span[i][4], 1 - f], [span[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q) o[b] = (o[b] ?? 0) + w * q; return o; };
  rings('spreadR', 12, stations, { back: add(middle(stations[0]), [-.006, 0, 0]), tip: add(middle(stations.at(-1)), [.006, 0, 0]) }, { group: 'Back', mirror: 'name', bands: (i, k) => (k === 0 ? 'White' : 'Back'), bind: { bone: 'foreR', blend: { back: W3, tip: H3, ...Object.fromEntries(fine.map((t, i) => [`st${i}`, weigh(t)])) } } }); }
const DARK = ['Back', 'Line'];
row('ter', 5, [.040, .000, Z], [.140, .012, Z], (t) => -6 + 6 * t, (t) => .100 + .012 * t, .0190, 'armR', DARK, 'White');
row('sec', 7, [.160, .016, Z - .001], [.268, .042, Z - .001], (t) => 2 + 14 * t, (t) => .112 + .014 * t, .0165, 'foreR', DARK, 'White');
row('pri', 8, [.282, .050, Z - .003], [.400, .050, Z - .003], (t) => 22 + 48 * t, (t) => .140 + .022 * Math.sin(Math.PI * t) + .004 * t, .0135, 'handR', DARK, 'White', 1);
// and white underneath, which shows as he lifts them
row('uA', 4, [.050, .080, Z - .012], [.140, .094, Z - .012], () => 0, () => .145, .0240, 'armR', ['White', 'Shade']);
row('uB', 5, [.165, .100, Z - .011], [.265, .110, Z - .011], (t) => 2 + 10 * t, () => .145, .0200, 'foreR', ['White', 'Shade']);
row('uC', 4, [.290, .100, Z - .010], [.370, .078, Z - .010], (t) => 18 + 36 * t, () => .115, .0190, 'handR', ['White', 'Shade']);

// ---- tail, and the legs he has the egg in
[4, 12, 20, 28].forEach((angle, i) => blade(`tail${i}R`, [.005 + .005 * i, -.150, .236 - .0007 * i], angle, .112 - .006 * i, .0170, 'tail', i % 2 ? 'Shade' : 'White'));
const HIP = [.026, -.028, .180], KN = [.028, -.036, .150], AN = [.034, -.020, .128], EGG = [0, -.006, .062];
limb('legR', [[add(HIP, [0, .004, .018]), .020, .016, 'White', { thighR: 1 }], [HIP, .019, .015, 'White', { thighR: 1 }], [KN, .009, .008, 'Leg', { thighR: .5, shinR: .5 }], [mix(KN, AN, .6), .0065, .0060, 'Leg', { shinR: 1 }], [AN, .0080, .0070, 'Leg', { shinR: .5, footR: .5 }], [add(AN, [.004, .012, -.012]), .0130, .0050, 'Leg', { footR: 1 }], [add(AN, [.011, .022, -.034]), .0210, .0036, 'Leg', { footR: 1 }], [add(AN, [.013, .026, -.054]), .0240, .0030, 'Leg', { footR: 1 }], [add(AN, [.011, .027, -.062]), .0150, .0020, 'Leg', { footR: 1 }]], 'thighR');
egg(EGG);

// ---- rig
const J = { navel: [0, -.020, .222], pelvisHub: [0, -.070, .224], neckHub: [0, .110, .240], headBase: [0, .160, .262], headTop: [0, .258, .280], jawHub: [0, .238, .264], jawEnd: [0, .330, .256], tailA: [0, -.140, .234], tailB: [0, -.250, .236], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, wingEnd$S: END, hip$S: HIP, knee$S: KN, ankle$S: AN, toe$S: add(AN, [.011, .027, -.060]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0340, .224, .3130], browEnd$S: [.037, .201, .312] };
const bones = [['spine', 'navel', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['tail', 'tailA', 'tailB'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['hand', 'wrist', 'wingEnd'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'toe'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailA', joints: ['tailB'] }] } } };
write({ url: import.meta.url, name: 'gull', title: 'The gull (Swamp Chook)', ref: 'sk_gullchook', note: '1 unit = 1 m; a southern black-backed gull, facing +y', colors: COLORS, rig, soles: [['egg', add(EGG, [0, 0, -.060])]] });
