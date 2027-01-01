// Writes stoat.args.json, a Mojulo ring plan of the stoat with his rig, and rig.json, where his joints are and what color he is.
// In metres, though he's about twice a real stoat's size. He faces +y, is z up, and has his right at +x.
import { writeFileSync } from 'node:fs';
const lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, s) => a.map((x) => x * s), rad = (d) => d * Math.PI / 180;
function spline (rows, t) { // Catmull-Rom through a list of number arrays
  const n = rows.length - 1, i = Math.min(n - 1, Math.floor(t)), f = t - i, g = (k) => rows[Math.max(0, Math.min(n, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); }

// Each color goes through Mojulo as a pure one that can still be told apart once it's shaded, and bake.mjs puts these in their place
const COLORS = { Fur: '#C4652A', Cream: '#FFF1D6', Mask: '#7E3A1C', Black: '#1B1418', Ear: '#F0B79A', Eye: '#120D12', Glint: '#FFFFFF', Lid: '#9C4A20', Lip: '#3A1712', Tongue: '#D9566B', Egg: '#DCC192', Speckle: '#5A3820', Feather: '#2C3DB5', Quill: '#14172B' };
const CODES = ['#FF0000', '#FFFFFF', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FF8000', '#FF0080', '#80FF00', '#00FF80', '#8000FF', '#0080FF', '#FF8080'];
const codes = Object.fromEntries(Object.keys(COLORS).map((n, i) => [n, CODES[i]]));

const RING = { 12: ['front', 'frontR', 'frontSideR', 'sideR', 'backSideR', 'backR', 'back', 'backL', 'backSideL', 'sideL', 'frontSideL', 'frontL'],
  20: ['front', 'a1R', 'a2R', 'a3R', 'a4R', 'sideR', 'b4R', 'b3R', 'b2R', 'b1R', 'back', 'b1L', 'b2L', 'b3L', 'b4L', 'sideL', 'a4L', 'a3L', 'a2L', 'a1L'] };
const segments = [];
function rings (name, n, stations, caps, { group, bands, bind, mirror = null, capGroups }) {
  const bandGroups = {};
  if (bands) for (let i = 0; i + 1 < stations.length; i++) bandGroups[`st${i}-st${i + 1}`] = Array.from({ length: n / 2 }, (_, k) => bands(i, k));
  segments.push({ name, kind: 'rings', slots: `ring${n}`, stations: stations.map((pts, i) => ({ id: `st${i}`, points: Object.fromEntries(RING[n].map((s, k) => [s, pts[k]])) })), caps, group, mirror, bind, ...(bands ? { bandGroups } : {}), ...(capGroups ? { capGroups } : {}) }); }
/** a body of ovals along his length: [y, z, half height, half width, bones] */
function barrel (name, rows, per, { group, bands, mirror, capGroups }) {
  const at = Array.from({ length: (rows.length - 1) * per + 1 }, (_, i) => i / per), lines = at.map((t) => spline(rows.map((r) => r.slice(0, 4)), t));
  const weigh = (t) => { const i = Math.min(rows.length - 2, Math.floor(t)), f = t - i, o = {}; for (const [r, q] of [[rows[i][4], 1 - f], [rows[i + 1][4], f]]) for (const [b, w] of Object.entries(r)) if (w * q > 1e-6) o[b] = (o[b] ?? 0) + w * q; return o; };
  const end = (i) => [0, lines[i][0] + (i ? 1 : -1) * Math.max(.001, lines[i][2] * .35), lines[i][1]];
  rings(name, 20, lines.map(([y, z, h, w]) => Array.from({ length: 20 }, (_, k) => { const a = 2 * Math.PI * k / 20; return [Math.sin(a) * Math.max(w, .001), y, z + Math.cos(a) * Math.max(h, .001)]; })), { back: end(0), tip: end(lines.length - 1) },
    { group, mirror, capGroups, bands: bands && ((i, k) => bands(lines[i][0], (k + .5) / 10, at[i])), bind: { bone: Object.keys(rows[0][4])[0], blend: { back: rows[0][4], tip: rows.at(-1)[4], ...Object.fromEntries(at.map((t, i) => [`st${i}`, weigh(t)])) } } }); }

// ---- body, rump to skull
const BODY = [[-.226, .128, .010, .010, { pelvis: 1 }], [-.208, .124, .036, .030, { pelvis: 1 }], [-.165, .119, .051, .041, { pelvis: 1 }], [-.105, .122, .049, .039, { pelvis: .8, spine: .2 }],
  [-.045, .126, .044, .036, { spine: .75, pelvis: .25 }], [.030, .126, .044, .036, { spine: .75, chest: .25 }], [.090, .124, .049, .040, { chest: .8, spine: .2 }], [.140, .127, .050, .040, { chest: 1 }],
  [.182, .139, .043, .034, { chest: .6, neck: .4 }], [.216, .157, .037, .031, { neck: 1 }], [.246, .172, .035, .032, { neck: .5, head: .5 }]];
const HEAD = [[.246, .172, .035, .032, { neck: .5, head: .5 }], [.268, .181, .037, .038, { head: 1 }], [.292, .183, .036, .040, { head: 1 }], [.316, .180, .030, .033, { head: 1 }], [.338, .175, .022, .024, { head: 1 }], [.356, .171, .016, .018, { head: 1 }], [.367, .169, .009, .012, { head: 1 }]];
barrel('body', BODY, 4, { group: 'Fur', bands: (y, down) => (down > (y > .17 ? .56 : y < -.19 ? 1 : .74) ? 'Cream' : 'Fur') });
barrel('skull', HEAD, 4, { group: 'Fur', bands: (y, down) => (down > .66 ? 'Cream' : y > .326 ? 'Mask' : 'Fur'), capGroups: { tip: 'Mask' } });
barrel('jaw', [[.276, .157, .008, .020, { jaw: 1 }], [.300, .155, .010, .024, { jaw: 1 }], [.328, .156, .009, .018, { jaw: 1 }], [.348, .158, .006, .012, { jaw: 1 }], [.357, .160, .003, .006, { jaw: 1 }]], 3, { group: 'Cream', bands: (y, down) => (down < .2 && y > .3 ? 'Tongue' : 'Cream') });
barrel('nose', [[.362, .176, .005, .006, { head: 1 }], [.369, .176, .0075, .009, { head: 1 }], [.375, .175, .005, .006, { head: 1 }]], 3, { group: 'Black' });

// ---- tail, thin until the brush at its end
barrel('tail', [[-.216, .136, .015, .014, { tail1: 1 }], [-.250, .146, .013, .012, { tail1: 1 }], [-.285, .158, .012, .011, { tail1: .5, tail2: .5 }], [-.325, .172, .013, .012, { tail2: 1 }], [-.355, .182, .019, .017, { tail2: .5, tail3: .5 }],
  [-.390, .193, .021, .019, { tail3: 1 }], [-.425, .203, .013, .012, { tail3: 1 }], [-.445, .209, .002, .002, { tail3: 1 }]].reverse(), 3, { group: 'Fur', bands: (y) => (y < -.343 ? 'Black' : 'Fur') });

// ---- face
const ball = (c, [a, b, d], r, angles, flat = 1) => angles.map((q) => Array.from({ length: 12 }, (_, s) => { const t = 2 * Math.PI * s / 12, ca = Math.cos(rad(q)) * r * flat, sa = Math.sin(rad(q)) * r; return add(c, add(mul(a, ca), add(mul(b, sa * Math.sin(t)), mul(d, sa * Math.cos(t))))); }));
const gaze = [Math.cos(rad(28)), Math.sin(rad(28)), 0], across = [-gaze[1], gaze[0], 0], UP = [0, 0, 1];
const EYE = [.0285, .318, .188], R = .0100;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const shine = add(EYE, mul([gaze[0] * .84 + across[0] * .30, gaze[1] * .84 + across[1] * .30, .42], R));
rings('glintR', 12, ball(shine, [gaze, across, UP], R * .26, [40, 90, 140]), { back: add(shine, mul(gaze, R * .26)), tip: add(shine, mul(gaze, -R * .26)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
// the lid is a cap that rests over the top of the eye, turned back inside the head until it's wanted
const LID = R * 1.16, back = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], side = across, top = [back[1] * side[2] - back[2] * side[1], back[2] * side[0] - back[0] * side[2], back[0] * side[1] - back[1] * side[0]];
rings('lidR', 12, ball(EYE, [back, side, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(back, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' });
/** a thin bar over his fur, through points */
function bar (name, pts, r, group, bone, mirror = 'name') {
  segments.push({ name, kind: 'loft', slots: 'limb6', frame: 'up', stations: pts.map(([p, s]) => ({ at: p, r: [r * s, r * s] })), group, mirror, bind: bone }); }
bar('browR', [[[.0235, .334, .2005], .4], [[.0290, .324, .2045], 1], [[.0335, .311, .2060], 1], [[.0350, .300, .2040], .3]], .0034, 'Mask', 'browR');
bar('lipR', [[[.0075, .363, .1625], .7], [[.0165, .350, .1615], 1], [[.0250, .333, .1600], 1], [[.0320, .316, .1610], 1], [[.0362, .302, .1655], .9], [[.0372, .296, .1700], .3]], .0019, 'Lip', 'lipR');
const EAR = [.0285, .268, .2165], out = [Math.cos(rad(40)) * .96, Math.sin(rad(40)) * .96, .28], ex = [-Math.sin(rad(40)), Math.cos(rad(40)), 0], ey = [-.18, -.15, .97];
rings('earR', 12, ball(EAR, [out, ex, ey], .0195, [18, 38, 58, 76, 90, 110, 140], .42), { back: add(EAR, mul(out, .0015)), tip: add(EAR, mul(out, -.0195 * .42)) }, { group: 'Fur', mirror: 'name', bind: 'earR', bands: (i) => (i < 2 ? 'Ear' : i < 4 ? 'Cream' : 'Fur'), capGroups: { back: 'Ear', tip: 'Fur' } });

// ---- legs: [point, half thickness, half width, group, bones]
function limb (name, pts, bone) {
  segments.push({ name, kind: 'loft', slots: 'ring8', stations: pts.map(([p, d, w]) => ({ at: p, r: [w, d] })), group: 'Fur', mirror: 'name', bandGroups: Object.fromEntries(pts.slice(0, -1).map((p, i) => [`st${i}-st${i + 1}`, Array(4).fill(p[3])])), capGroups: { back: pts[0][3], tip: pts.at(-1)[3] },
    bind: { bone, blend: Object.fromEntries(pts.flatMap((p, i) => [[`st${i}`, p[4]], ...(i ? i === pts.length - 1 ? [['tip', p[4]]] : [] : [['back', p[4]]])])) } }); }
const SH = [.026, .138, .118], EL = [.034, .122, .070], WR = [.034, .140, .028], FT = [.035, .163, .011];
limb('armR', [[add(SH, [0, .004, .014]), .018, .012, 'Fur', { armR: 1 }], [SH, .030, .016, 'Fur', { armR: 1 }], [mix(SH, EL, .5), .026, .016, 'Fur', { armR: 1 }], [EL, .018, .014, 'Fur', { armR: .5, foreR: .5 }], [mix(EL, WR, .5), .014, .012, 'Fur', { foreR: 1 }], [mix(EL, WR, .8), .012, .011, 'Cream', { foreR: 1 }], [WR, .012, .012, 'Cream', { foreR: .5, pawR: .5 }], [mix(WR, FT, .6), .011, .014, 'Cream', { pawR: 1 }], [FT, .009, .014, 'Cream', { pawR: 1 }], [add(FT, [0, .010, -.002]), .004, .010, 'Cream', { pawR: 1 }]], 'armR');
const HP = [.026, -.150, .120], KN = [.038, -.118, .074], HK = [.036, -.172, .036], TO = [.037, -.128, .011];
limb('legR', [[add(HP, [0, -.006, .018]), .022, .012, 'Fur', { thighR: 1 }], [HP, .038, .018, 'Fur', { thighR: 1 }], [mix(HP, KN, .55), .034, .018, 'Fur', { thighR: 1 }], [KN, .022, .015, 'Fur', { thighR: .5, shinR: .5 }], [mix(KN, HK, .5), .015, .012, 'Fur', { shinR: 1 }], [HK, .011, .011, 'Fur', { shinR: .5, footR: .5 }], [mix(HK, TO, .35), .010, .012, 'Cream', { footR: 1 }], [mix(HK, TO, .75), .010, .014, 'Cream', { footR: 1 }], [TO, .009, .014, 'Cream', { footR: 1 }], [add(TO, [0, .012, -.002]), .004, .010, 'Cream', { footR: 1 }]], 'thighR');

// ---- what he carries: the egg, and in the last level a feather of hers
const EGG = [0, .368, .126];
const egg = [16, 32, 48, 64, 80, 96, 112, 128, 144, 160, 170].map((q) => Array.from({ length: 12 }, (_, s) => { const t = 2 * Math.PI * s / 12, r = Math.sin(rad(q)) * .046 * (1 - .10 * Math.cos(rad(q))); return add(EGG, [r * Math.sin(t), r * Math.cos(t), Math.cos(rad(q)) * .060]); }));
rings('egg', 12, egg, { back: add(EGG, [0, 0, .060]), tip: add(EGG, [0, 0, -.060]) }, { group: 'Egg', bind: 'egg' });
for (let i = 0; i < 26; i++) { // its speckles, all round it and mostly toward the fat end
  const round = i * 137.5, down = 28 + 128 * Math.sqrt((i + .5) / 26), r = [.0062, .0034, .0048, .0028, .0054, .0038][i % 6];
  const o = [Math.sin(rad(down)) * Math.sin(rad(round)), Math.sin(rad(down)) * Math.cos(rad(round)), Math.cos(rad(down))], w = .046 * (1 - .10 * Math.cos(rad(down))), at = add(EGG, [o[0] * w, o[1] * w, o[2] * .060]), e = [Math.cos(rad(round)), -Math.sin(rad(round)), 0], f = [o[1] * e[2] - o[2] * e[1], o[2] * e[0] - o[0] * e[2], o[0] * e[1] - o[1] * e[0]];
  rings(`speck${i}`, 12, ball(at, [o, e, f], r, [50, 95], .3), { back: add(at, mul(o, r * .3)), tip: add(at, mul(o, -r * .3)) }, { group: 'Speckle', bind: 'egg' }); }
const PL = [.020, .225, .190];
bar('plume', [[PL, .3], [add(PL, [.004, -.035, .030]), 1], [add(PL, [.008, -.075, .052]), 1.3], [add(PL, [.010, -.115, .064]), 1], [add(PL, [.011, -.140, .068]), .2]], .010, 'Feather', 'plume', null);
bar('quill', [[add(PL, [.003, .012, -.010]), .6], [add(PL, [.0150, -.035, .030]), 1], [add(PL, [.0220, -.075, .052]), 1], [add(PL, [.0205, -.112, .063]), .5]], .0026, 'Quill', 'plume', null);

// ---- rig
const J = { navel: [0, -.030, .126], pelvisHub: [0, -.085, .126], rump: [0, -.215, .126], chestHub: [0, .045, .126], neckHub: [0, .165, .140], headBase: [0, .248, .172], headTop: [0, .370, .172], jawHub: [0, .280, .160], jawEnd: [0, .356, .160],
  tailA: [0, -.212, .136], tailB: [0, -.285, .158], tailC: [0, -.350, .181], tailEnd: [0, -.440, .208], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]), plumeHub: PL, plumeEnd: add(PL, [.011, -.140, .068]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, ft$S: add(FT, [0, .010, 0]), hip$S: HP, knee$S: KN, ankle$S: HK, to$S: add(TO, [0, .012, 0]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(back, .02)), brow$S: [.0290, .320, .2045], browEnd$S: [.035, .300, .204], lip$S: [.0165, .350, .1615], lipEnd$S: [.0372, .296, .170], ear$S: [.026, .268, .200], earEnd$S: [.030, .268, .236] };
const bones = [['spine', 'navel', 'neckHub'], ['pelvis', 'pelvisHub', 'rump'], ['chest', 'chestHub', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['tail1', 'tailA', 'tailB'], ['tail2', 'tailB', 'tailC'], ['tail3', 'tailC', 'tailEnd'], ['egg', 'eggHub', 'eggEnd'], ['plume', 'plumeHub', 'plumeEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['paw', 'wrist', 'ft'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'to'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ['lip', 'lip', 'lipEnd'], ['ear', 'ear', 'earEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailC', joints: ['tailEnd'] }] } } };
const clips = { idle: Array.from({ length: 12 }, (_, k) => ({ wag: 4 * Math.sin(Math.PI * k / 6) })) };
const plan = { schema: 'layered-plan-v1', frame: { up: '+z', front: '+y', note: '1 unit = 1 m; a stoat, facing +y' }, joints: {}, segments, dials: {}, palette: codes, rig, clips };
writeFileSync(new URL('stoat.args.json', import.meta.url), JSON.stringify({ as: 'creature', title: 'The stoat (Swamp Chook)', spec: { plan } }));
const round = (v) => v.map((x) => Math.round(x * 1e5) / 1e5), soles = [];
for (const [S, m] of [['R', 1], ['L', -1]]) for (const [bone, p] of [['paw', add(FT, [0, .010, -.006])], ['paw', add(WR, [0, -.008, -.012])], ['foot', add(TO, [0, .012, -.006])], ['foot', add(HK, [0, -.006, -.010])]]) soles.push([bone + S, round([p[0] * m, p[1], p[2]])]);
writeFileSync(new URL('rig.json', import.meta.url), JSON.stringify({ ref: 'sk_stoatchook', far: '^(arm|fore|paw|thigh|shin|foot)L$', colors: COLORS, codes, soles }));
console.log('segments', segments.length);
