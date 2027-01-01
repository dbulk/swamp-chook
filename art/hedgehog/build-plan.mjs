// Writes hedgehog.args.json, a Mojulo ring plan of the hedgehog with his rig, and rig.json, where his joints are and what color he is.
// There are two of him: one on his feet, and one curled into a ball, which the game swaps between. Her egg rides on top of either.
import { add, ball, bar, barrel, egg, limb, mix, mul, rad, rings, segments, write } from '../plan.mjs';

const COLORS = { Quill: '#5B4234', Tip: '#EBDCB8', Fur: '#CFA77C', Cream: '#EBD5AC', Mask: '#8B6650', Ear: '#6E4E3F', Eye: '#1A1012', Glint: '#FFFFFF', Lid: '#B58C66', Lip: '#3E2822', Egg: '#DCC192', Speckle: '#5A3820', Paw: '#A87C62' };
const unit = (v) => mul(v, 1 / Math.hypot(...v)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let quills = 0;
/** A prickle, dark with a pale tip */
function quill (at, way, long, wide, bind) {
  const d = unit(add(way, [.02, .03, 0])), to = (up) => add(at, mul(d, up));
  segments.push({ name: `quill${quills++}`, kind: 'loft', slots: 'limb6', frame: 'up', stations: [[0, wide], [long * .5, wide * .66], [long, .0008]].map(([up, r]) => ({ at: to(up), r: [r, r] })),
    group: 'Quill', bandGroups: { 'st0-st1': Array(3).fill('Quill'), 'st1-st2': Array(3).fill('Tip') }, bind });
}

// ---- body, a low dome, with prickles lying back along it
const BODY = [[-.200, .100, .012, .014, { pelvis: 1 }], [-.180, .108, .052, .058, { pelvis: 1 }], [-.130, .122, .082, .088, { pelvis: 1 }], [-.070, .128, .094, .100, { pelvis: .6, spine: .4 }], [-.010, .128, .094, .098, { spine: .6, chest: .4 }], [.045, .124, .084, .088, { chest: 1 }], [.085, .120, .070, .074, { chest: .6, neck: .4 }]];
barrel('body', BODY, 3, { group: 'Quill', bands: (y, down) => (down > .62 ? 'Cream' : 'Quill') });
for (let row = 0; row < 9; row++) {
  const y = -.178 + row * .032, i = Math.max(0, BODY.findIndex((r) => r[0] > y) - 1), f = (y - BODY[i][0]) / (BODY[i + 1][0] - BODY[i][0]), [, z, h, w] = mix(BODY[i].slice(0, 4), BODY[i + 1].slice(0, 4), f);
  const n = 6 + Math.round(h * 50);
  for (let k = 0; k < n; k++) {
    const a = rad(-104 + 208 * (k + (row % 2 ? .25 : .75)) / n), o = [Math.sin(a), 0, Math.cos(a)];
    quill([o[0] * w * .96, y, z + o[2] * h * .96], add(o, [0, row === 8 ? .25 : -.75, 0]), .046 + .008 * ((k * 7 + row * 3) % 4) / 3, .0098, y < -.07 ? 'pelvis' : y < 0 ? 'spine' : 'chest');
  }
}

// ---- head, a long snout and a bad mood
barrel('skull', [[.070, .122, .066, .070, { chest: .5, neck: .5 }], [.110, .122, .064, .068, { head: 1 }], [.145, .114, .052, .056, { head: 1 }], [.180, .102, .036, .038, { head: 1 }], [.212, .093, .024, .024, { head: 1 }], [.238, .090, .015, .015, { head: 1 }], [.250, .090, .008, .008, { head: 1 }]], 4,
  { group: 'Fur', bands: (y, down) => (down > .58 ? 'Cream' : y > .178 && down < .5 ? 'Mask' : 'Fur'), capGroups: { tip: 'Mask' } });
barrel('nose', [[.242, .096, .008, .010, { head: 1 }], [.254, .097, .0135, .0150, { head: 1 }], [.265, .096, .007, .009, { head: 1 }]], 3, { group: 'Eye' });
const gaze = [Math.cos(rad(34)), Math.sin(rad(34)), 0], across = [-gaze[1], gaze[0], 0], UP = [0, 0, 1], EYE = [.0425, .163, .1265], R = .0135;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const shine = add(EYE, mul(add(add(mul(gaze, .88), mul(across, .34)), mul(UP, .30)), R));
rings('glintR', 12, ball(shine, [gaze, across, UP], R * .28, [40, 90, 140]), { back: add(shine, mul(gaze, R * .28)), tip: add(shine, mul(gaze, -R * .28)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.14, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = cross(turned, across);
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0530, .142, .1530], .5], [[.0505, .156, .1500], 1], [[.0430, .172, .1425], 1.1], [[.0330, .184, .1340], .7]], .0062, 'Quill', 'browR'); // down toward his nose
bar('lipR', [[[.0100, .240, .0830], .6], [[.0205, .224, .0835], 1], [[.0290, .205, .0800], 1], [[.0355, .190, .0730], .7]], .0024, 'Lip', 'lipR'); // and the corners of his mouth down too
const EAR = [.0560, .112, .1700], out = unit([.62, .74, .1]), ex = unit(cross([0, 0, 1], out)), ey = cross(out, ex);
rings('earR', 12, ball(EAR, [out, ex, ey], .0215, [18, 38, 58, 76, 90, 110, 140], .36), { back: add(EAR, mul(out, .002)), tip: add(EAR, mul(out, -.0215 * .36)) }, { group: 'Ear', mirror: 'name', bind: 'earR', bands: (i) => (i < 2 ? 'Paw' : 'Ear'), capGroups: { back: 'Paw', tip: 'Ear' } });

// ---- short legs: [point, half thickness, half width, group, bones]
const SH = [.052, .052, .088], EL = [.066, .040, .056], WR = [.064, .062, .026], FT = [.066, .092, .011];
limb('armR', [[add(SH, [-.004, 0, .014]), .018, .014, 'Cream', { armR: 1 }], [SH, .026, .019, 'Cream', { armR: 1 }], [EL, .018, .016, 'Cream', { armR: .5, foreR: .5 }], [WR, .013, .013, 'Paw', { foreR: .5, pawR: .5 }], [mix(WR, FT, .6), .011, .016, 'Paw', { pawR: 1 }], [FT, .009, .016, 'Paw', { pawR: 1 }], [add(FT, [0, .012, -.002]), .003, .009, 'Paw', { pawR: 1 }]], 'armR');
const HP = [.056, -.118, .090], KN = [.072, -.090, .058], HK = [.068, -.122, .026], TO = [.070, -.074, .011];
limb('legR', [[add(HP, [-.004, -.004, .016]), .022, .015, 'Cream', { thighR: 1 }], [HP, .034, .021, 'Cream', { thighR: 1 }], [KN, .022, .018, 'Cream', { thighR: .5, shinR: .5 }], [HK, .013, .014, 'Paw', { shinR: .5, footR: .5 }], [mix(HK, TO, .6), .011, .017, 'Paw', { footR: 1 }], [TO, .009, .017, 'Paw', { footR: 1 }], [add(TO, [0, .012, -.002]), .003, .010, 'Paw', { footR: 1 }]], 'thighR');

// ---- curled up: a ball of prickles, with what's tucked inside showing on the side you see
const MID = [0, -.030, .130], ROUND = .100;
rings('ball', 12, ball(MID, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], ROUND, [12, 26, 42, 58, 74, 90, 106, 122, 138, 154, 168]), { back: add(MID, [ROUND, 0, 0]), tip: add(MID, [-ROUND, 0, 0]) }, { group: 'Quill', bind: 'ball', bands: (i) => (i < 2 ? 'Cream' : i < 3 ? 'Fur' : 'Quill'), capGroups: { back: 'Cream', tip: 'Quill' } });
for (let i = 0; i < 84; i++) {
  const x = .70 - 1.6 * (i + .5) / 84, t = i * 2.39996, s = Math.sqrt(1 - x * x), o = [x, s * Math.cos(t), s * Math.sin(t)];
  quill(add(MID, mul(o, ROUND * .96)), add(o, [0, -.35 * o[2], .35 * o[1]]), .040, .0112, 'ball');
}
const on = (y, z, far) => add(MID, [Math.sqrt(Math.max(0, ROUND ** 2 - y * y - z * z)) + far, y, z]); // on the side of the ball
const spot = (name, at, r, group, flat = .5) => rings(name, 12, ball(at, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r, [20, 45, 70, 95, 130], flat), { back: add(at, [r * flat, 0, 0]), tip: add(at, [-r * flat, 0, 0]) }, { group, bind: 'ball' });
spot('tuckSnout', on(.016, -.006, .003), .027, 'Mask', .6); spot('tuckNose', on(.042, -.018, .014), .0125, 'Eye', .9);
spot('tuckEye', on(-.002, .024, .006), .0125, 'Eye'); spot('tuckGlint', on(.003, .028, .0125), .0035, 'Glint');
bar('tuckBrow', [[on(-.020, .046, .007), .6], [on(-.004, .042, .009), 1.1], [on(.014, .030, .010), .8]], .0058, 'Quill', 'ball', null);
for (const [n, y, z] of [['A', .020, -.046], ['B', -.008, -.050], ['C', -.036, -.030]]) spot(`tuckPaw${n}`, on(y, z, .004), .0130, 'Paw', .7);

const EGG = [0, -.030, .300]; // up on his prickles
egg(EGG);

// ---- rig
const J = { navel: [0, -.040, .125], pelvisHub: [0, -.070, .120], rump: [0, -.190, .100], chestHub: [0, .010, .125], neckHub: [0, .070, .122], headBase: [0, .095, .120], headTop: [0, .255, .095],
  ballHub: MID, ballEnd: add(MID, [0, .06, 0]), eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, ft$S: add(FT, [0, .012, 0]), hip$S: HP, knee$S: KN, ankle$S: HK, to$S: add(TO, [0, .012, 0]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0460, .165, .1460], browEnd$S: [.0330, .184, .1340], lip$S: [.0180, .224, .0745], lipEnd$S: [.0330, .192, .0620], ear$S: [.050, .108, .156], earEnd$S: [.060, .112, .190] };
const bones = [['spine', 'navel', 'neckHub'], ['pelvis', 'pelvisHub', 'rump'], ['chest', 'chestHub', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['ball', 'ballHub', 'ballEnd'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['paw', 'wrist', 'ft'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'to'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ['lip', 'lip', 'lipEnd'], ['ear', 'ear', 'earEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'eggHub', joints: ['eggEnd'] }] } } };
write({ url: import.meta.url, name: 'hedgehog', title: 'The hedgehog (Swamp Chook)', ref: 'sk_hedgehogchook', note: '1 unit = 1 m; a hedgehog, facing +y', colors: COLORS, rig,
  soles: [['paw', add(FT, [0, .010, -.008])], ['foot', add(TO, [0, .010, -.008])], ['foot', add(HK, [0, -.006, -.012])]] });
