// Writes falcon.args.json, a Mojulo ring plan of the kārearea with its rig, and rig.json, where its joints are and what color it is.
// The New Zealand falcon: dark slate above, a cream breast with long dark streaks, rusty thighs, yellow around dark eyes, and a barred tail that opens like a fan. She has the egg in her talons, and thinks it's hers.
import { add, ball, bar, barrel, egg, lerp, limb, mix, mul, rad, rings, segments, spline, write } from '../plan.mjs';

const COLORS = { Slate: '#3B4556', Edge: '#66748A', Dark: '#20242E', Cream: '#F3E4C4', Streak: '#5B4536', Rust: '#C4642C', Band: '#D9B08C', Yellow: '#F4C430', Beak: '#3A4350', Mouth: '#A8433F', Eye: '#15131A', Egg: '#DCC192', Speckle: '#5A3820' };

// ---- body, neck and head: [y, z, half height, half width, bones]
barrel('body', [[-.200, .238, .012, .020, { tail: 1 }], [-.155, .233, .024, .031, { tail: .5, spine: .5 }], [-.095, .227, .039, .044, { spine: 1 }], [-.030, .221, .053, .055, { spine: 1 }], [.035, .222, .059, .060, { spine: 1 }], [.085, .231, .054, .054, { spine: 1 }], [.122, .244, .046, .046, { spine: .5, neck: .5 }], [.150, .257, .042, .042, { neck: 1 }]], 4,
  { group: 'Cream', bands: (y, down) => (down < .4 ? 'Slate' : y < -.085 ? 'Rust' : [5, 7].includes(Math.round(down * 10 - .5)) ? 'Streak' : 'Cream') });
barrel('skull', [[.140, .254, .043, .043, { neck: .7, head: .3 }], [.166, .270, .043, .044, { neck: .3, head: .7 }], [.194, .281, .043, .046, { head: 1 }], [.214, .283, .041, .046, { head: 1 }], [.230, .281, .036, .040, { head: 1 }], [.246, .277, .026, .028, { head: 1 }], [.256, .273, .016, .017, { head: 1 }]], 4, { group: 'Slate', bands: (y, down) => (y > .236 && down > .2 && down < .8 ? 'Yellow' : down < .5 ? 'Slate' : y > .196 && y < .222 && down < .8 ? 'Dark' : 'Cream') });

// ---- beak
barrel('beak', [[.238, .278, .0160, .0150, { head: 1 }], [.256, .278, .0140, .0115, { head: 1 }], [.268, .276, .0125, .0090, { head: 1 }], [.278, .270, .0105, .0062, { head: 1 }], [.284, .261, .0065, .0038, { head: 1 }], [.285, .250, .0028, .0015, { head: 1 }]], 3, { group: 'Beak', bands: (y) => (y < .256 ? 'Yellow' : 'Beak') });
barrel('jaw', [[.234, .261, .0080, .0130, { jaw: 1 }], [.254, .260, .0070, .0092, { jaw: 1 }], [.267, .261, .0055, .0060, { jaw: 1 }], [.275, .262, .0022, .0022, { jaw: 1 }]], 3, { group: 'Beak', bands: (y, down) => (down < .26 ? 'Mouth' : 'Beak') });

// ---- eyes, yellow and facing forward, under heavy brows: dark, in a yellow ring
const gaze = [Math.cos(rad(40)), Math.sin(rad(40)), .06], across = [-Math.sin(rad(40)), Math.cos(rad(40)), 0], UP = [0, 0, 1], EYE = [.0290, .2270, .2940], R = .0140;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Yellow', mirror: 'name', bind: 'eyeR' });
const PUPIL = add(EYE, mul(gaze, R * .6));
rings('pupilR', 12, ball(PUPIL, [gaze, across, UP], R * .74, [20, 45, 70, 95, 125]), { back: add(PUPIL, mul(gaze, R * .74)), tip: add(PUPIL, mul(gaze, -R * .5)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.17, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [turned[1] * across[2] - turned[2] * across[1], turned[2] * across[0] - turned[0] * across[2], turned[0] * across[1] - turned[1] * across[0]];
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Slate', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0150, .2500, .2945], .6], [[.0250, .2430, .3045], 1], [[.0365, .2255, .3115], 1.1], [[.0420, .2050, .3110], .5]], .0048, 'Dark', 'browR');

// ---- feathers: flat, with round ends. Where one starts, which way it points (0 is straight back, 90 straight out), how long, and half its width
function blade (name, [x, y, z], angle, long, half, bone, group, tip = group, white = 2, bar = group) {
  const d = [Math.sin(rad(angle)), -Math.cos(rad(angle)), 0], side = [Math.cos(rad(angle)), Math.sin(rad(angle)), 0], shape = [.6, .82, .94, 1, 1, 1, .98, .9, .66, .32], along = [0, .15, .29, .43, .56, .68, .79, .89, .96, 1];
  const rows = shape.map((w, i) => { const t = along[i], c = add([x, y, z - .012 * t * t], mul(d, long * t)), e = .0011 * (1 - .6 * t), p = (a, h) => add(add(c, mul(side, a * half * w)), [0, 0, h]);
    return { front: p(0, e * 1.6), frontR: p(.9, e * .4), backR: p(.9, -e * .4), back: p(0, -e), backL: p(-.9, -e * .4), frontL: p(-.9, e * .4) }; });
  const middle = (r) => mul(add(r.front, r.back), .5);
  segments.push({ name, kind: 'rings', slots: 'limb6', stations: rows.map((points, i) => ({ id: `st${i}`, points })), caps: { back: add(middle(rows[0]), mul(d, -.003)), tip: add(middle(rows.at(-1)), mul(d, .003)) }, group, mirror: 'name', bind: bone,
    bandGroups: Object.fromEntries(rows.slice(1).map((_, i) => [`st${i}-st${i + 1}`, Array(3).fill(i >= rows.length - 1 - white ? tip : i % 2 ? bar : group)])), capGroups: { back: group, tip } }); }
const row = (name, n, from, to, angle, long, half, bone, tones, tip, white, bar) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), p = mix(from, to, t); blade(`${name}${i}R`, add(p, [0, 0, -.0006 * i]), angle(t), long(t), half, bone, tones[i % tones.length], tip, white, bar); } };

// ---- wings, held straight out: pointed, for a bird that dives
const SH = [.040, .062, .262], EL = [.155, .088, .268], WR = [.275, .104, .268], END = [.450, .040, .262], Z = .266;
const W3 = { armR: 1 }, F3 = { foreR: 1 }, H3 = { handR: 1 };
{ // [x, front, back, thickness, bones]
  const span = [[.022, .092, -.020, .017, W3], [.070, .098, -.018, .016, W3], [.120, .108, -.008, .014, W3], [.155, .114, 0, .013, { armR: .5, foreR: .5 }], [.200, .120, .008, .011, F3], [.240, .126, .018, .010, F3], [.275, .126, .030, .009, { foreR: .5, handR: .5 }], [.320, .112, .034, .007, H3], [.365, .088, .030, .005, H3], [.400, .062, .026, .003, H3]];
  const fine = Array.from({ length: (span.length - 1) * 2 + 1 }, (_, i) => i / 2);
  const stations = fine.map((t) => { const [x, lead, trail, thick] = spline(span.map((q) => q.slice(0, 4)), t); return Array.from({ length: 12 }, (_, k) => { const a = 2 * Math.PI * k / 12, along = (1 - Math.cos(a)) / 2, h = Math.sin(a) * thick * (1 - .75 * along) * (Math.sin(a) > 0 ? 1 : .35); return [x, lerp(lead, trail, along), Z + h + .010 * (1 - along) * Math.sin(Math.PI * along)]; }); });
  const middle = (r) => mul(add(r[0], r[6]), .5), weigh = (t) => { const i = Math.min(span.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[span[i][4], 1 - f], [span[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q) o[b] = (o[b] ?? 0) + w * q; return o; };
  rings('spreadR', 12, stations, { back: add(middle(stations[0]), [-.006, 0, 0]), tip: add(middle(stations.at(-1)), [.006, 0, 0]) }, { group: 'Slate', mirror: 'name', bands: (i, k) => (k === 0 ? 'Edge' : 'Slate'), bind: { bone: 'foreR', blend: { back: W3, tip: H3, ...Object.fromEntries(fine.map((t, i) => [`st${i}`, weigh(t)])) } } }); }
const DARK = ['Slate', 'Edge'];
row('ter', 5, [.040, .000, Z], [.140, .012, Z], (t) => -6 + 6 * t, (t) => .118 + .012 * t, .0200, 'armR', DARK, 'Dark');
row('sec', 7, [.160, .016, Z - .001], [.268, .042, Z - .001], (t) => 2 + 14 * t, (t) => .132 + .010 * t, .0175, 'foreR', DARK, 'Dark');
row('pri', 7, [.282, .050, Z - .003], [.400, .052, Z - .003], (t) => 18 + 50 * t, (t) => .138 + .062 * t, .0120, 'handR', DARK, 'Dark', 3);
// and barred underneath, which shows as she lifts them
row('uA', 4, [.050, .080, Z - .012], [.140, .094, Z - .012], () => 0, () => .145, .0240, 'armR', ['Cream'], 'Edge', 2, 'Band');
row('uB', 5, [.165, .100, Z - .011], [.265, .110, Z - .011], (t) => 2 + 10 * t, () => .145, .0200, 'foreR', ['Cream'], 'Edge', 2, 'Band');
row('uC', 4, [.290, .096, Z - .010], [.370, .076, Z - .010], (t) => 18 + 36 * t, () => .100, .0180, 'handR', ['Cream'], 'Edge', 2, 'Band');

// ---- a tail that opens, its outer feathers on bones of their own, and the legs she has the egg in
[2, 6, 10, 14, 18].forEach((angle, i) => blade(`tail${i}R`, [.004 + .003 * i, -.150, .236 - .0008 * i], angle, .190 - .004 * i, .0165, ['tail', 'fanAR', 'fanBR', 'fanCR', 'fanDR'][i], 'Streak', 'Dark', 2, 'Band'));
const FAN = [.006, -.150, .235];
const HIP = [.026, -.028, .180], KN = [.028, -.036, .150], AN = [.034, -.020, .128], EGG = [0, -.006, .062];
limb('legR', [[add(HIP, [0, .004, .018]), .020, .016, 'Rust', { thighR: 1 }], [HIP, .019, .015, 'Rust', { thighR: 1 }], [KN, .009, .008, 'Yellow', { thighR: .5, shinR: .5 }], [mix(KN, AN, .6), .0065, .0060, 'Yellow', { shinR: 1 }], [AN, .0080, .0070, 'Yellow', { shinR: .5, footR: .5 }], [add(AN, [.004, .012, -.012]), .0095, .0050, 'Yellow', { footR: 1 }], [add(AN, [.011, .022, -.034]), .0105, .0036, 'Yellow', { footR: 1 }], [add(AN, [.013, .026, -.054]), .0100, .0030, 'Yellow', { footR: 1 }], [add(AN, [.011, .027, -.062]), .0060, .0020, 'Yellow', { footR: 1 }]], 'thighR');
egg(EGG);

// ---- rig
const J = { navel: [0, -.020, .222], pelvisHub: [0, -.070, .224], neckHub: [0, .110, .240], headBase: [0, .160, .262], headTop: [0, .258, .280], jawHub: [0, .238, .264], jawEnd: [0, .286, .257], tailA: [0, -.140, .234], tailB: [0, -.250, .236], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, wingEnd$S: END, hip$S: HIP, knee$S: KN, ankle$S: AN, toe$S: add(AN, [.011, .027, -.060]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), fanHub$S: FAN, fanEnd$S: add(FAN, [.03, -.10, 0]), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0340, .224, .3130], browEnd$S: [.037, .201, .312] };
const bones = [['spine', 'navel', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['tail', 'tailA', 'tailB'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['hand', 'wrist', 'wingEnd'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'toe'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ...['A', 'B', 'C', 'D'].map((n) => [`fan${n}`, 'fanHub', 'fanEnd'])].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailA', joints: ['tailB'] }] } } };
write({ url: import.meta.url, name: 'falcon', title: 'The kārearea (Swamp Chook)', ref: 'sk_falconchook', note: '1 unit = 1 m; a New Zealand falcon, facing +y', colors: COLORS, rig, soles: [['egg', add(EGG, [0, 0, -.060])]] });
