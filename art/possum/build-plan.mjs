// Writes possum.args.json, a Mojulo ring plan of the possum with his rig, and rig.json, where his joints are and what color he is.
// He's built on all fours, which is how the rings go round him best. His poses stand him up, with the egg against his chest.
import { add, ball, bar, barrel, egg, limb, mix, mul, rad, rings, write } from '../plan.mjs';

const COLORS = { Fur: '#A7ACA9', Cream: '#F8E9CB', Mask: '#6F6A6B', Black: '#2A2326', Ear: '#F0998F', Eye: '#1A1012', Glint: '#FFFFFF', Lid: '#868C8C', Lip: '#4A2E2C', Tongue: '#D9566B', Egg: '#DCC192', Speckle: '#5A3820', Paw: '#DFA08E' };

// ---- body, pear-shaped, then his head
barrel('body', [[-.240, .150, .010, .010, { pelvis: 1 }], [-.214, .150, .062, .057, { pelvis: 1 }], [-.160, .154, .099, .092, { pelvis: 1 }], [-.090, .157, .108, .100, { pelvis: .8, spine: .2 }], [-.015, .160, .099, .091, { spine: .8, pelvis: .2 }],
  [.055, .165, .080, .071, { spine: .6, chest: .4 }], [.112, .172, .063, .055, { chest: 1 }], [.158, .184, .048, .043, { chest: .5, neck: .5 }], [.192, .198, .043, .041, { neck: .5, head: .5 }]], 4, { group: 'Fur', bands: (y, down) => (down > (y < -.2 ? 1 : .6) ? 'Cream' : 'Fur') });
barrel('skull', [[.190, .198, .043, .041, { neck: .5, head: .5 }], [.216, .207, .049, .050, { head: 1 }], [.246, .208, .047, .049, { head: 1 }], [.274, .201, .039, .040, { head: 1 }], [.295, .193, .029, .030, { head: 1 }], [.311, .188, .022, .023, { head: 1 }], [.321, .186, .013, .014, { head: 1 }]], 4,
  { group: 'Fur', bands: (y, down) => (down > .62 ? 'Cream' : y > .284 && down < .34 ? 'Mask' : 'Fur'), capGroups: { tip: 'Cream' } });
barrel('jaw', [[.236, .172, .010, .026, { jaw: 1 }], [.262, .168, .013, .029, { jaw: 1 }], [.285, .167, .012, .024, { jaw: 1 }], [.301, .168, .009, .017, { jaw: 1 }], [.310, .169, .004, .008, { jaw: 1 }]], 3, { group: 'Cream', bands: (y, down) => (down < .2 && y > .25 ? 'Tongue' : 'Cream') });
barrel('nose', [[.314, .195, .007, .009, { head: 1 }], [.324, .195, .0125, .015, { head: 1 }], [.333, .193, .007, .009, { head: 1 }]], 3, { group: 'Ear' });
barrel('tooth', [[.302, .174, .002, .003, { head: 1 }], [.308, .169, .0105, .0095, { head: 1 }], [.314, .174, .002, .003, { head: 1 }]], 2, { group: 'Glint' }); // two front teeth, as one

// ---- tail, bushy and black
barrel('tail', [[-.215, .140, .022, .021, { tail1: 1 }], [-.255, .126, .025, .024, { tail1: 1 }], [-.300, .112, .031, .029, { tail1: .5, tail2: .5 }], [-.350, .102, .037, .034, { tail2: 1 }], [-.400, .100, .037, .034, { tail2: .5, tail3: .5 }], [-.450, .106, .030, .028, { tail3: 1 }], [-.490, .118, .016, .015, { tail3: 1 }], [-.505, .124, .002, .002, { tail3: 1 }]].reverse(), 3,
  { group: 'Black', bands: (y) => (y > -.262 ? 'Fur' : 'Black') });

// ---- face, all eyes
const gaze = [Math.cos(rad(30)), Math.sin(rad(30)), 0], across = [-gaze[1], gaze[0], 0], UP = [0, 0, 1];
const EYE = [.0345, .268, .2155], R = .0150;
rings('patchR', 12, ball(add(EYE, [-.0030, -.004, -.001]), [gaze, across, mul(UP, 1.1)], R * 1.36, [18, 38, 58, 80, 100], .62), { back: add(EYE, mul(gaze, R * .6)), tip: add(EYE, mul(gaze, -R)) }, { group: 'Mask', mirror: 'name', bind: 'head' });
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
for (const [name, side, up, r] of [['glintR', .30, .46, .30], ['sparkR', -.34, -.34, .15]]) {
  const out = Math.sqrt(1 - side * side - up * up), at = add(EYE, mul(add(add(mul(gaze, out), mul(across, side)), mul(UP, up)), R));
  rings(name, 12, ball(at, [gaze, across, UP], R * r, [40, 90, 140]), { back: add(at, mul(gaze, R * r)), tip: add(at, mul(gaze, -R * r)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
}
const LID = R * 1.14, back = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [back[1] * across[2] - back[2] * across[1], back[2] * across[0] - back[0] * across[2], back[0] * across[1] - back[1] * across[0]];
rings('lidR', 12, ball(EYE, [back, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(back, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' }); // turned back inside his head until it's wanted
bar('browR', [[[.0270, .288, .2355], .4], [[.0335, .276, .2400], 1], [[.0385, .262, .2405], 1], [[.0400, .250, .2370], .3]], .0036, 'Mask', 'browR');
bar('lipR', [[[.0110, .314, .1750], .6], [[.0215, .301, .1715], 1], [[.0290, .287, .1700], 1], [[.0345, .272, .1720], .9], [[.0385, .262, .1755], .3]], .0021, 'Lip', 'lipR');
const EAR = [.0330, .206, .2700], out = [Math.cos(rad(42)), Math.sin(rad(42)), .1], ex = [-Math.sin(rad(42)), Math.cos(rad(42)), 0], ey = [.42, -.10, 1.45];
rings('earR', 12, ball(EAR, [out, ex, ey], .0250, [18, 38, 58, 76, 90, 110, 140], .36), { back: add(EAR, mul(out, .0015)), tip: add(EAR, mul(out, -.0250 * .36)) }, { group: 'Fur', mirror: 'name', bind: 'earR', bands: (i) => (i < 3 ? 'Ear' : 'Fur'), capGroups: { back: 'Ear', tip: 'Fur' } });

// ---- legs: [point, half thickness, half width, group, bones]
const SH = [.046, .108, .150], EL = [.066, .088, .088], WR = [.060, .122, .046], FT = [.048, .152, .034];
limb('armR', [[add(SH, [-.004, .002, .018]), .020, .014, 'Fur', { armR: 1 }], [SH, .034, .020, 'Fur', { armR: 1 }], [mix(SH, EL, .5), .028, .019, 'Fur', { armR: 1 }], [EL, .020, .017, 'Fur', { armR: .5, foreR: .5 }], [mix(EL, WR, .5), .017, .015, 'Fur', { foreR: 1 }], [mix(EL, WR, .85), .014, .013, 'Paw', { foreR: 1 }], [WR, .013, .013, 'Paw', { foreR: .5, pawR: .5 }], [mix(WR, FT, .6), .012, .015, 'Paw', { pawR: 1 }], [FT, .009, .014, 'Paw', { pawR: 1 }], [add(FT, [-.004, .010, -.001]), .003, .008, 'Paw', { pawR: 1 }]], 'armR');
const HP = [.062, -.140, .135], KN = [.082, -.078, .082], HK = [.074, -.150, .034], TO = [.076, -.064, .011];
limb('legR', [[add(HP, [-.004, -.008, .028]), .030, .016, 'Fur', { thighR: 1 }], [HP, .068, .034, 'Fur', { thighR: 1 }], [mix(HP, KN, .55), .058, .032, 'Fur', { thighR: 1 }], [KN, .036, .024, 'Fur', { thighR: .5, shinR: .5 }], [mix(KN, HK, .5), .020, .017, 'Fur', { shinR: 1 }], [HK, .014, .015, 'Fur', { shinR: .5, footR: .5 }], [mix(HK, TO, .3), .012, .016, 'Paw', { footR: 1 }], [mix(HK, TO, .75), .011, .020, 'Paw', { footR: 1 }], [TO, .009, .019, 'Paw', { footR: 1 }], [add(TO, [0, .014, -.002]), .004, .012, 'Paw', { footR: 1 }]], 'thighR');

const EGG = [0, .142, .070]; // against his chest, between his paws
egg(EGG);

// ---- rig
const J = { navel: [0, -.030, .165], pelvisHub: [0, -.095, .160], rump: [0, -.225, .150], chestHub: [0, .070, .168], neckHub: [0, .150, .182], headBase: [0, .196, .200], headTop: [0, .328, .188], jawHub: [0, .240, .176], jawEnd: [0, .318, .168],
  tailA: [0, -.212, .140], tailB: [0, -.300, .112], tailC: [0, -.400, .100], tailEnd: [0, -.500, .122], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, ft$S: add(FT, [0, .010, 0]), hip$S: HP, knee$S: KN, ankle$S: HK, to$S: add(TO, [0, .014, 0]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(back, .02)), brow$S: [.0335, .272, .2400], browEnd$S: [.040, .250, .237], lip$S: [.0190, .310, .1715], lipEnd$S: [.0385, .262, .1755], ear$S: [.026, .206, .246], earEnd$S: [.042, .202, .306] };
const bones = [['spine', 'navel', 'neckHub'], ['pelvis', 'pelvisHub', 'rump'], ['chest', 'chestHub', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['tail1', 'tailA', 'tailB'], ['tail2', 'tailB', 'tailC'], ['tail3', 'tailC', 'tailEnd'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['paw', 'wrist', 'ft'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'to'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ['lip', 'lip', 'lipEnd'], ['ear', 'ear', 'earEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailC', joints: ['tailEnd'] }] } } };
write({ url: import.meta.url, name: 'possum', title: 'The possum (Swamp Chook)', ref: 'sk_possumchook', note: '1 unit = 1 m; a possum, facing +y', colors: COLORS, rig,
  soles: [['paw', add(FT, [0, .010, -.006])], ['foot', add(TO, [0, .014, -.006])], ['foot', add(HK, [0, -.006, -.014])]] });
