// Writes kea.args.json, a Mojulo ring plan of the kea with its rig, and rig.json, where its joints are and what color it is.
// A mountain parrot: olive and scaly, with teal in its wings, orange under them and on its rump, and a long hooked beak, which has her egg in it. It's having a wonderful time.
import { add, ball, bar, barrel, egg, lerp, limb, mix, mul, rad, rings, segments, spline, write } from '../plan.mjs';

const COLORS = { Olive: '#858540', Green: '#56753F', Line: '#2E3A2B', Brown: '#957A49', Orange: '#F2622B', Teal: '#2BA8A4', Beak: '#454A55', Leg: '#77746C', Eye: '#15131A', Iris: '#F0CF63', Mouth: '#B8403C', Gold: '#F4C64E', Egg: '#DCC192', Speckle: '#5A3820' };

// ---- body, neck and head: [y, z, half height, half width, bones]
barrel('body', [[-.190, .232, .014, .024, { tail: 1 }], [-.150, .228, .032, .040, { tail: .5, spine: .5 }], [-.095, .220, .054, .058, { spine: 1 }], [-.030, .214, .069, .070, { spine: 1 }], [.035, .218, .072, .071, { spine: 1 }], [.085, .229, .064, .063, { spine: 1 }], [.122, .244, .053, .052, { spine: .5, neck: .5 }], [.150, .258, .047, .047, { neck: 1 }]], 4,
  { group: 'Olive', bands: (y, down) => (y < -.100 && down < .6 ? 'Orange' : down < .4 ? 'Green' : down < .56 ? 'Olive' : 'Brown') });
barrel('skull', [[.140, .255, .047, .047, { neck: .7, head: .3 }], [.166, .273, .046, .046, { neck: .3, head: .7 }], [.194, .287, .046, .045, { head: 1 }], [.218, .290, .042, .041, { head: 1 }], [.238, .287, .035, .033, { head: 1 }], [.250, .283, .024, .023, { head: 1 }]], 4, { group: 'Olive', bands: (y, down) => (down < .34 ? 'Olive' : down < .62 && y > .17 ? 'Green' : 'Brown') });

// ---- beak
barrel('beak', [[.236, .286, .0210, .0175, { head: 1 }], [.254, .289, .0190, .0145, { head: 1 }], [.272, .284, .0165, .0115, { head: 1 }], [.287, .271, .0140, .0085, { head: 1 }], [.296, .252, .0112, .0060, { head: 1 }], [.299, .232, .0075, .0038, { head: 1 }], [.298, .216, .0030, .0016, { head: 1 }]], 3, { group: 'Beak' });
barrel('jaw', [[.230, .262, .0110, .0155, { jaw: 1 }], [.246, .257, .0110, .0125, { jaw: 1 }], [.260, .253, .0090, .0085, { jaw: 1 }], [.270, .253, .0040, .0040, { jaw: 1 }]], 3, { group: 'Beak', bands: (y, down) => (down < .26 ? 'Mouth' : 'Beak') });

// ---- eyes, dark with a pale ring, and brows that are always up
const gaze = [Math.cos(rad(26)), Math.sin(rad(26)), .06], across = [-Math.sin(rad(26)), Math.cos(rad(26)), 0], UP = [0, 0, 1], EYE = [.0320, .2160, .3020], R = .0130;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Iris', mirror: 'name', bind: 'eyeR' });
const PUPIL = add(EYE, mul(gaze, R * .6));
rings('pupilR', 12, ball(PUPIL, [gaze, across, UP], R * .68, [20, 45, 70, 95, 125]), { back: add(PUPIL, mul(gaze, R * .68)), tip: add(PUPIL, mul(gaze, -R * .5)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.17, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [turned[1] * across[2] - turned[2] * across[1], turned[2] * across[0] - turned[0] * across[2], turned[0] * across[1] - turned[1] * across[0]];
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Green', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0270, .2390, .3190], .6], [[.0335, .2270, .3210], 1], [[.0375, .2110, .3170], 1], [[.0390, .1980, .3080], .5]], .0036, 'Line', 'browR');

// ---- feathers: flat, with round ends. Where one starts, which way it points (0 is straight back, 90 straight out), how long, and half its width
function blade (name, [x, y, z], angle, long, half, bone, group, tip = group, white = 2) {
  const d = [Math.sin(rad(angle)), -Math.cos(rad(angle)), 0], side = [Math.cos(rad(angle)), Math.sin(rad(angle)), 0], shape = [.6, .9, 1, 1, .94, .7, .34], along = [0, .25, .5, .72, .87, .95, 1];
  const rows = shape.map((w, i) => { const t = along[i], c = add([x, y, z - .012 * t * t], mul(d, long * t)), e = .0011 * (1 - .6 * t), p = (a, h) => add(add(c, mul(side, a * half * w)), [0, 0, h]);
    return { front: p(0, e * 1.6), frontR: p(.9, e * .4), backR: p(.9, -e * .4), back: p(0, -e), backL: p(-.9, -e * .4), frontL: p(-.9, e * .4) }; });
  const middle = (r) => mul(add(r.front, r.back), .5);
  segments.push({ name, kind: 'rings', slots: 'limb6', stations: rows.map((points, i) => ({ id: `st${i}`, points })), caps: { back: add(middle(rows[0]), mul(d, -.003)), tip: add(middle(rows.at(-1)), mul(d, .003)) }, group, mirror: 'name', bind: bone,
    bandGroups: Object.fromEntries(rows.slice(1).map((_, i) => [`st${i}-st${i + 1}`, Array(3).fill(i >= rows.length - 1 - white ? tip : group)])), capGroups: { back: group, tip } }); }
const row = (name, n, from, to, angle, long, half, bone, tones, tip, white) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), p = mix(from, to, t); blade(`${name}${i}R`, add(p, [0, 0, -.0006 * i]), angle(t), long(t), half, bone, tones[i % tones.length], tip, white); } };

// ---- wings, held straight out: broad, with fingers
const SH = [.040, .062, .262], EL = [.155, .088, .268], WR = [.275, .104, .268], END = [.450, .040, .262], Z = .266;
const W3 = { armR: 1 }, F3 = { foreR: 1 }, H3 = { handR: 1 };
{ // [x, front, back, thickness, bones]
  const span = [[.022, .092, -.020, .017, W3], [.070, .098, -.018, .016, W3], [.120, .108, -.008, .014, W3], [.155, .114, 0, .013, { armR: .5, foreR: .5 }], [.200, .120, .008, .011, F3], [.240, .126, .018, .010, F3], [.275, .126, .030, .009, { foreR: .5, handR: .5 }], [.320, .112, .034, .007, H3], [.365, .088, .030, .005, H3], [.400, .062, .026, .003, H3]];
  const fine = Array.from({ length: (span.length - 1) * 2 + 1 }, (_, i) => i / 2);
  const stations = fine.map((t) => { const [x, lead, trail, thick] = spline(span.map((q) => q.slice(0, 4)), t); return Array.from({ length: 12 }, (_, k) => { const a = 2 * Math.PI * k / 12, along = (1 - Math.cos(a)) / 2, h = Math.sin(a) * thick * (1 - .75 * along) * (Math.sin(a) > 0 ? 1 : .35); return [x, lerp(lead, trail, along), Z + h + .010 * (1 - along) * Math.sin(Math.PI * along)]; }); });
  const middle = (r) => mul(add(r[0], r[6]), .5), weigh = (t) => { const i = Math.min(span.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[span[i][4], 1 - f], [span[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q) o[b] = (o[b] ?? 0) + w * q; return o; };
  rings('spreadR', 12, stations, { back: add(middle(stations[0]), [-.006, 0, 0]), tip: add(middle(stations.at(-1)), [.006, 0, 0]) }, { group: 'Green', mirror: 'name', bands: (i, k) => (k === 0 ? 'Olive' : 'Green'), bind: { bone: 'foreR', blend: { back: W3, tip: H3, ...Object.fromEntries(fine.map((t, i) => [`st${i}`, weigh(t)])) } } }); }
const SCALY = ['Green', 'Olive'], BRIGHT = ['Teal', 'Green'];
row('ter', 5, [.040, .000, Z], [.140, .012, Z], (t) => -6 + 6 * t, (t) => .118 + .012 * t, .0200, 'armR', SCALY, 'Line');
row('sec', 7, [.160, .016, Z - .001], [.268, .042, Z - .001], (t) => 2 + 14 * t, (t) => .132 + .010 * t, .0175, 'foreR', BRIGHT, 'Line');
row('pri', 7, [.282, .050, Z - .003], [.400, .052, Z - .003], (t) => 20 + 58 * t, (t) => .150 + .034 * Math.sin(Math.PI * (.15 + .7 * t)), .0125, 'handR', ['Teal'], 'Line', 3);
// and orange underneath, which is the best part of it
row('uA', 4, [.050, .080, Z - .012], [.140, .094, Z - .012], () => 0, () => .145, .0240, 'armR', ['Orange', 'Gold']);
row('uB', 5, [.165, .100, Z - .011], [.265, .110, Z - .011], (t) => 2 + 10 * t, () => .145, .0200, 'foreR', ['Orange', 'Gold']);
row('uC', 4, [.290, .096, Z - .010], [.370, .076, Z - .010], (t) => 18 + 36 * t, () => .100, .0180, 'handR', ['Gold', 'Line']);

// ---- a short tail, and legs made for walking about where it isn't wanted
[4, 13, 22, 31].forEach((angle, i) => blade(`tail${i}R`, [.005 + .005 * i, -.150, .230 - .0007 * i], angle, .135 - .006 * i, .0200, 'tail', i % 2 ? 'Green' : 'Teal', 'Line', 2));
const HIP = [.034, -.030, .172], KN = [.038, -.006, .118], AN = [.038, -.036, .062], TOE = [.040, .034, .008], EGG = [0, .322, .204];
limb('legR', [[add(HIP, [0, 0, .022]), .030, .024, 'Brown', { thighR: 1 }], [HIP, .030, .024, 'Brown', { thighR: 1 }], [KN, .018, .015, 'Brown', { thighR: .5, shinR: .5 }], [mix(KN, AN, .6), .0095, .0090, 'Leg', { shinR: 1 }], [AN, .0095, .0090, 'Leg', { shinR: 1 }], [add(AN, [0, .002, -.044]), .0100, .0110, 'Leg', { footR: 1 }], [add(AN, [.001, .030, -.052]), .0080, .0170, 'Leg', { footR: 1 }], [TOE, .0050, .0130, 'Leg', { footR: 1 }]], 'thighR');
bar('halluxR', [[add(AN, [0, .004, -.050]), 1], [add(AN, [-.002, -.022, -.054]), .8], [add(AN, [-.002, -.034, -.057]), .3]], .0065, 'Leg', 'footR');
egg(EGG);

// ---- rig
const J = { navel: [0, -.020, .222], pelvisHub: [0, -.070, .224], neckHub: [0, .110, .240], headBase: [0, .160, .262], headTop: [0, .250, .290], jawHub: [0, .226, .268], jawEnd: [0, .270, .253], tailA: [0, -.140, .234], tailB: [0, -.250, .236], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, wingEnd$S: END, hip$S: HIP, knee$S: KN, ankle$S: AN, toe$S: TOE, eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0365, .220, .3180], browEnd$S: [.039, .198, .317] };
const bones = [['spine', 'navel', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['tail', 'tailA', 'tailB'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['hand', 'wrist', 'wingEnd'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'toe'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailA', joints: ['tailB'] }] } } };
write({ url: import.meta.url, name: 'kea', title: 'The kea (Swamp Chook)', ref: 'sk_keachook', note: '1 unit = 1 m; a kea, facing +y', colors: COLORS, rig, soles: [['foot', add(TOE, [0, 0, -.005])], ['foot', add(AN, [0, .002, -.054])]] });
