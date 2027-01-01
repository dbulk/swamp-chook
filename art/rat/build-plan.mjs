// Writes rat.args.json, a Mojulo ring plan of the rat with his rig, and rig.json, where his joints are and what color he is.
// A Norway rat: brown, heavy and blunt, with small ears. He mustn't look like a kiore, which is slight and big-eared, and matters to Māori.
// His tail is built straight out behind him, with her egg on top of it. His poses curl it up and round.
import { add, ball, bar, barrel, egg, limb, mix, mul, rad, rings, write } from '../plan.mjs';

const COLORS = { Fur: '#9A7350', Dark: '#77563E', Cream: '#E8D2AE', Pink: '#E39C8C', Tail: '#D08F80', Eye: '#1A1012', Glint: '#FFFFFF', Lid: '#7F5E45', Lip: '#4A2E2C', Whisker: '#F6EBD3', Egg: '#DCC192', Speckle: '#5A3820' };

// ---- body, low and heavy behind, then his head
barrel('body', [[-.205, .088, .010, .010, { pelvis: 1 }], [-.188, .090, .044, .042, { pelvis: 1 }], [-.145, .100, .071, .068, { pelvis: 1 }], [-.085, .106, .080, .075, { pelvis: .7, spine: .3 }], [-.020, .104, .074, .069, { spine: .8, chest: .2 }], [.040, .101, .063, .058, { chest: 1 }], [.090, .104, .052, .050, { chest: .5, neck: .5 }], [.120, .110, .046, .046, { neck: .5, head: .5 }]], 4,
  { group: 'Fur', bands: (y, down) => (down > .64 ? 'Cream' : down < .26 && y < .09 ? 'Dark' : 'Fur') });
barrel('skull', [[.112, .110, .046, .046, { neck: .5, head: .5 }], [.145, .116, .048, .049, { head: 1 }], [.180, .113, .043, .044, { head: 1 }], [.212, .104, .034, .035, { head: 1 }], [.238, .097, .026, .027, { head: 1 }], [.256, .093, .019, .020, { head: 1 }], [.266, .092, .010, .011, { head: 1 }]], 4,
  { group: 'Fur', bands: (y, down) => (down > .6 ? 'Cream' : down < .24 && y < .2 ? 'Dark' : 'Fur'), capGroups: { tip: 'Cream' } });
barrel('jaw', [[.190, .079, .008, .019, { jaw: 1 }], [.214, .075, .010, .020, { jaw: 1 }], [.236, .075, .008, .015, { jaw: 1 }], [.248, .077, .003, .006, { jaw: 1 }]], 3, { group: 'Cream' });
barrel('nose', [[.259, .100, .006, .008, { head: 1 }], [.269, .100, .0115, .0130, { head: 1 }], [.278, .098, .006, .008, { head: 1 }]], 3, { group: 'Pink' });
barrel('tooth', [[.244, .084, .002, .003, { head: 1 }], [.250, .079, .0110, .0075, { head: 1 }], [.256, .084, .002, .003, { head: 1 }]], 2, { group: 'Glint' });

// ---- tail, bare, and able to hold things
const TZ = .080, T = [-.185, -.245, -.305, -.365, -.425, -.490, -.560];
const thick = [.021, .017, .0145, .0125, .0110, .0095, .0070];
barrel('tail', [...T.flatMap((y, i) => {
  const bone = `tail${Math.min(6, i + 1)}`, before = `tail${Math.max(1, i)}`;
  return [[y, TZ, thick[i], thick[i], i === 0 || i === 6 ? { [bone]: 1 } : { [before]: .5, [bone]: .5 }], ...(i < 6 ? [[(y + T[i + 1]) / 2, TZ, (thick[i] + thick[i + 1]) / 2, (thick[i] + thick[i + 1]) / 2, { [bone]: 1 }]] : [])];
}), [-.575, TZ, .002, .002, { tail6: 1 }]].reverse(), 3, { group: 'Tail' });

// ---- face
const gaze = [Math.cos(rad(30)), Math.sin(rad(30)), 0], across = [-gaze[1], gaze[0], 0], UP = [0, 0, 1], EYE = [.0315, .185, .1290], R = .0135;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const shine = add(EYE, mul(add(add(mul(gaze, .84), mul(across, .30)), mul(UP, .44)), R));
rings('glintR', 12, ball(shine, [gaze, across, UP], R * .32, [40, 90, 140]), { back: add(shine, mul(gaze, R * .32)), tip: add(shine, mul(gaze, -R * .32)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.14, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [turned[1] * across[2] - turned[2] * across[1], turned[2] * across[0] - turned[0] * across[2], turned[0] * across[1] - turned[1] * across[0]];
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0235, .208, .1500], .5], [[.0300, .196, .1535], 1], [[.0350, .180, .1520], 1], [[.0380, .168, .1460], .4]], .0040, 'Dark', 'browR'); // up in the middle, worried
bar('lipR', [[[.0090, .258, .0850], .6], [[.0180, .244, .0815], 1], [[.0250, .228, .0810], 1], [[.0300, .214, .0780], .5]], .0021, 'Lip', 'lipR');
for (const [n, dy, dz] of [['A', -.012, .020], ['B', -.026, .004], ['C', -.020, -.014]]) { // whiskers
  const root = [.0200, .246, .0930];
  bar(`whisker${n}R`, [[root, 1], [add(root, [.026, dy * .5, dz * .7]), .8], [add(root, [.052, dy * 1.5, dz * 1.1]), .3]], .0015, 'Whisker', 'whiskR');
}
const EAR = [.0340, .136, .1620], out = [Math.cos(rad(40)), Math.sin(rad(40)), .1], ex = [-Math.sin(rad(40)), Math.cos(rad(40)), 0], ey = [.30, -.10, 1.05];
rings('earR', 12, ball(EAR, [out, ex, ey], .0185, [18, 38, 58, 76, 90, 110, 140], .36), { back: add(EAR, mul(out, .0015)), tip: add(EAR, mul(out, -.0185 * .36)) }, { group: 'Dark', mirror: 'name', bind: 'earR', bands: (i) => (i < 3 ? 'Pink' : 'Dark'), capGroups: { back: 'Pink', tip: 'Dark' } });

// ---- legs: [point, half thickness, half width, group, bones]
const SH = [.040, .050, .086], EL = [.056, .030, .050], WR = [.052, .058, .022], FT = [.052, .088, .009];
limb('armR', [[add(SH, [-.004, .002, .014]), .016, .012, 'Fur', { armR: 1 }], [SH, .026, .017, 'Fur', { armR: 1 }], [EL, .016, .014, 'Fur', { armR: .5, foreR: .5 }], [WR, .0095, .010, 'Pink', { foreR: .5, pawR: .5 }], [mix(WR, FT, .6), .008, .012, 'Pink', { pawR: 1 }], [FT, .007, .012, 'Pink', { pawR: 1 }], [add(FT, [0, .010, -.001]), .003, .007, 'Pink', { pawR: 1 }]], 'armR');
const HP = [.050, -.115, .088], KN = [.068, -.068, .054], HK = [.062, -.122, .024], TO = [.064, -.052, .009];
limb('legR', [[add(HP, [-.004, -.006, .020]), .024, .014, 'Fur', { thighR: 1 }], [HP, .050, .027, 'Fur', { thighR: 1 }], [mix(HP, KN, .55), .042, .026, 'Fur', { thighR: 1 }], [KN, .024, .018, 'Fur', { thighR: .5, shinR: .5 }], [mix(KN, HK, .5), .014, .013, 'Fur', { shinR: 1 }], [HK, .010, .011, 'Pink', { shinR: .5, footR: .5 }], [mix(HK, TO, .6), .008, .014, 'Pink', { footR: 1 }], [TO, .007, .014, 'Pink', { footR: 1 }], [add(TO, [0, .012, -.001]), .003, .009, 'Pink', { footR: 1 }]], 'thighR');

const EGG = [0, -.380, TZ + .052]; // on top of his tail, which curls round it
egg(EGG);

// ---- rig
const J = { navel: [0, -.040, .104], pelvisHub: [0, -.080, .104], rump: [0, -.195, .090], chestHub: [0, .020, .102], neckHub: [0, .088, .104], headBase: [0, .116, .110], headTop: [0, .270, .095], jawHub: [0, .186, .084], jawEnd: [0, .250, .078],
  ...Object.fromEntries(T.map((y, i) => [`tail${'ABCDEFG'[i]}`, [0, y, TZ]])), eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: WR, ft$S: add(FT, [0, .010, 0]), hip$S: HP, knee$S: KN, ankle$S: HK, to$S: add(TO, [0, .012, 0]), eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0300, .194, .1530], browEnd$S: [.038, .168, .146], lip$S: [.0150, .250, .0830], lipEnd$S: [.0300, .214, .0780], whisk$S: [.0200, .246, .0930], whiskEnd$S: [.0600, .230, .0930], ear$S: [.029, .136, .145], earEnd$S: [.040, .134, .186] };
const bones = [['spine', 'navel', 'neckHub'], ['pelvis', 'pelvisHub', 'rump'], ['chest', 'chestHub', 'neckHub'], ['neck', 'neckHub', 'headBase'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ...[0, 1, 2, 3, 4, 5].map((i) => [`tail${i + 1}`, `tail${'ABCDEF'[i]}`, `tail${'BCDEFG'[i]}`]), ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['paw', 'wrist', 'ft'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['foot', 'ankle', 'to'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ['lip', 'lip', 'lipEnd'], ['whisk', 'whisk', 'whiskEnd'], ['ear', 'ear', 'earEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'x', sign: -1, links: [{ pivot: 'tailF', joints: ['tailG'] }] } } };
write({ url: import.meta.url, name: 'rat', title: 'The rat (Swamp Chook)', ref: 'sk_ratchook', note: '1 unit = 1 m; a Norway rat, facing +y', colors: COLORS, rig,
  soles: [['paw', add(FT, [0, .010, -.006])], ['foot', add(TO, [0, .012, -.006])], ['foot', add(HK, [0, -.006, -.010])]] });
