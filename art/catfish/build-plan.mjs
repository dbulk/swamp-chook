// Writes catfish.args.json, a Mojulo ring plan of the catfish with his rig, and rig.json, where his joints are and what color he is.
// A brown bullhead: wide flat head, small eyes with a pale ring, and eight barbels that he's very proud of. Her egg is in his smile.
import { add, ball, bar, barrel, egg, limb, mix, mul, rad, rings, write } from '../plan.mjs';

const COLORS = { Skin: '#8C8142', Dark: '#625B33', Belly: '#F4E3B6', Fin: '#756A3A', Lip: '#D9936F', Mouth: '#B24E58', Barbel: '#33291F', Eye: '#1A1012', Glint: '#FFF8E4', Lid: '#5A5330', Egg: '#DCC192', Speckle: '#5A3820' };

// ---- body, and the tail it ends in
const mottled = (y, down) => (down > .66 ? 'Belly' : down < .3 || (down < .52 && Math.round((y + .4) / .05) % 2) ? 'Dark' : 'Skin');
barrel('body', [[-.318, .092, .020, .012, { tail3: 1 }], [-.285, .091, .026, .018, { tail2: .5, tail3: .5 }], [-.240, .090, .034, .027, { tail2: 1 }], [-.190, .089, .045, .037, { tail1: .5, tail2: .5 }], [-.135, .088, .057, .048, { tail1: 1 }], [-.080, .088, .067, .059, { tail1: .5, spine: .5 }], [-.020, .088, .074, .070, { spine: 1 }], [.040, .088, .075, .079, { spine: 1 }], [.090, .086, .069, .084, { spine: .5, head: .5 }]], 4, { group: 'Skin', bands: mottled });
barrel('skull', [[.084, .086, .069, .084, { spine: .5, head: .5 }], [.130, .087, .061, .086, { head: 1 }], [.172, .087, .051, .082, { head: 1 }], [.208, .087, .040, .073, { head: 1 }], [.236, .088, .029, .060, { head: 1 }], [.254, .088, .018, .044, { head: 1 }]], 4,
  { group: 'Skin', bands: (y, down) => (down > .6 ? 'Belly' : down < .26 ? 'Dark' : 'Skin'), capGroups: { tip: 'Mouth' } });
barrel('jaw', [[.150, .050, .014, .066, { jaw: 1 }], [.190, .048, .015, .066, { jaw: 1 }], [.226, .050, .014, .057, { jaw: 1 }], [.250, .054, .010, .042, { jaw: 1 }], [.260, .056, .004, .026, { jaw: 1 }]], 3, { group: 'Belly', bands: (y, down) => (down < .3 ? 'Mouth' : 'Belly') });
barrel('tailfin', [[-.420, .094, .066, .003, { tail4: 1 }], [-.398, .094, .068, .004, { tail4: 1 }], [-.360, .093, .050, .006, { tail4: 1 }], [-.326, .092, .030, .009, { tail3: .5, tail4: .5 }], [-.300, .092, .021, .011, { tail3: 1 }]], 4, { group: 'Fin', bands: (y, down) => (Math.round(down * 8) % 2 ? 'Dark' : 'Fin') });

// ---- fins down the middle: [y, z, half height, half width]
const fin = (name, bone, rows) => barrel(name, rows.map(([y, low, high]) => [y, (low + high) / 2, (high - low) / 2, .005, { [bone]: 1 }]), 3, { group: 'Fin', bands: (y) => (Math.round(y * 90) % 2 ? 'Dark' : 'Fin') });
fin('dorsal', 'dorsal', [[-.045, .176, .214], [-.030, .158, .236], [-.005, .150, .240], [.020, .150, .218], [.045, .152, .180], [.058, .154, .158]]);
fin('adipose', 'tail2', [[-.262, .114, .140], [-.246, .112, .146], [-.222, .118, .140], [-.200, .124, .130]]);
fin('anal', 'tail1', [[-.262, .022, .066], [-.236, .004, .068], [-.200, .002, .060], [-.165, .012, .052], [-.135, .030, .044]]);

// ---- fins at his sides, which he walks on: [point, half across, half thick, group, bones]
const SH = [.068, .095, .062], EL = [.104, .066, .040], FT = [.126, .030, .016];
limb('armR', [[add(SH, [-.012, .004, .008]), .016, .010, 'Fin', { armR: 1 }], [SH, .020, .009, 'Fin', { armR: 1 }], [mix(SH, EL, .6), .030, .006, 'Dark', { armR: 1 }], [EL, .036, .005, 'Fin', { armR: .5, foreR: .5 }], [mix(EL, FT, .6), .038, .004, 'Dark', { foreR: 1 }], [FT, .028, .003, 'Fin', { foreR: 1 }], [add(FT, [.004, -.010, -.005]), .010, .002, 'Fin', { foreR: 1 }]], 'armR');
const HP = [.034, -.105, .042], KN = [.050, -.128, .022], TO = [.060, -.156, .006];
limb('legR', [[add(HP, [-.008, .002, .008]), .012, .008, 'Fin', { thighR: 1 }], [HP, .016, .007, 'Fin', { thighR: 1 }], [KN, .026, .005, 'Dark', { thighR: .5, shinR: .5 }], [TO, .022, .003, 'Fin', { shinR: 1 }], [add(TO, [.002, -.008, -.004]), .008, .002, 'Fin', { shinR: 1 }]], 'thighR');

// ---- face
const gaze = [Math.cos(rad(24)), Math.sin(rad(24)), .12], across = [-Math.sin(rad(24)), Math.cos(rad(24)), 0], UP = [0, 0, 1], EYE = [.0665, .186, .1080], R = .0165;
rings('eyeR', 12, ball(EYE, [gaze, across, UP], R, [14, 30, 48, 68, 90, 118]), { back: add(EYE, mul(gaze, R)), tip: add(EYE, mul(gaze, -R * .6)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
const PUPIL = add(EYE, mul(gaze, R * .55));
rings('pupilR', 12, ball(PUPIL, [gaze, across, UP], R * .62, [20, 45, 70, 95, 125]), { back: add(PUPIL, mul(gaze, R * .62)), tip: add(PUPIL, mul(gaze, -R * .5)) }, { group: 'Eye', mirror: 'name', bind: 'eyeR' });
const shine = add(PUPIL, mul(add(add(mul(gaze, .84), mul(across, .30)), mul(UP, .44)), R * .62));
rings('glintR', 12, ball(shine, [gaze, across, UP], R * .2, [40, 90, 140]), { back: add(shine, mul(gaze, R * .2)), tip: add(shine, mul(gaze, -R * .2)) }, { group: 'Glint', mirror: 'name', bind: 'eyeR' });
const LID = R * 1.16, turned = [gaze[0] * Math.cos(rad(160)), gaze[1] * Math.cos(rad(160)), Math.sin(rad(160))], top = [turned[1] * across[2] - turned[2] * across[1], turned[2] * across[0] - turned[0] * across[2], turned[0] * across[1] - turned[1] * across[0]];
rings('lidR', 12, ball(EYE, [turned, across, top], LID, [14, 30, 46, 60, 74, 86]), { back: add(EYE, mul(turned, LID)), tip: EYE }, { group: 'Lid', mirror: 'name', bind: 'lidR' });
bar('browR', [[[.0480, .212, .1290], .5], [[.0600, .200, .1345], 1], [[.0680, .182, .1350], 1], [[.0720, .166, .1290], .4]], .0046, 'Dark', 'browR');
// his lips, which turn up at the corners
bar('lipR', [[[.0060, .2600, .0770], 1], [[.0300, .2540, .0755], 1.05], [[.0500, .2360, .0735], 1], [[.0655, .2080, .0770], .9], [[.0740, .1840, .0860], .55]], .0082, 'Lip', 'lipR');
bar('chinR', [[[.0060, .2600, .0600], 1], [[.0260, .2540, .0590], 1], [[.0440, .2380, .0580], .9], [[.0590, .2100, .0620], .5]], .0070, 'Lip', 'jaw');

// ---- barbels: a long pair from the corners of his mouth like a moustache, one pair up, one down
const MO = [.0560, .2260, .0800];
bar('moA_R', [[MO, 1], [add(MO, [.024, .016, .004]), .9], [add(MO, [.044, .004, -.006]), .8]], .0056, 'Barbel', 'moAR');
bar('moB_R', [[add(MO, [.044, .004, -.006]), .8], [add(MO, [.060, -.030, -.014]), .7], [add(MO, [.070, -.070, -.010]), .55], [add(MO, [.076, -.112, .010]), .4], [add(MO, [.078, -.140, .036]), .2]], .0056, 'Barbel', 'moBR');
const NO = [.0240, .2340, .1120];
bar('noseR', [[NO, 1], [add(NO, [.008, .010, .026]), .8], [add(NO, [.014, .004, .054]), .5], [add(NO, [.018, -.014, .076]), .2]], .0040, 'Barbel', 'feelR');
const CH = [.0300, .2240, .0420];
bar('goateeR', [[CH, 1], [add(CH, [.006, .002, -.016]), .8], [add(CH, [.010, -.010, -.030]), .3]], .0040, 'Barbel', 'jaw');

const EGG = [0, .2900, .0700];
egg(EGG);

// ---- rig
const J = { navel: [0, -.010, .088], pelvisHub: [0, -.050, .088], neckHub: [0, .090, .087], headBase: [0, .100, .087], headTop: [0, .255, .088], jawHub: [0, .150, .062], jawEnd: [0, .255, .055], dorsalA: [0, .050, .150], dorsalB: [0, -.030, .200],
  tailA: [0, -.085, .088], tailB: [0, -.190, .089], tailC: [0, -.285, .091], tailD: [0, -.330, .092], tailE: [0, -.420, .094], eggHub: EGG, eggEnd: add(EGG, [0, 0, .05]),
  shoulder$S: SH, elbow$S: EL, wrist$S: FT, hip$S: HP, knee$S: KN, ankle$S: TO, eye$S: EYE, eyeEnd$S: add(EYE, mul(gaze, .02)), lidEnd$S: add(EYE, mul(turned, .02)), brow$S: [.0600, .194, .1340], browEnd$S: [.072, .166, .129], lip$S: [.0500, .236, .0735], lipEnd$S: [.0740, .184, .0860],
  mo$S: MO, moMid$S: add(MO, [.044, .004, -.006]), moEnd$S: add(MO, [.078, -.140, .036]), feel$S: NO, feelEnd$S: add(NO, [.018, -.014, .076]) };
const bones = [['spine', 'navel', 'neckHub'], ['head', 'headBase', 'headTop'], ['jaw', 'jawHub', 'jawEnd'], ['dorsal', 'dorsalA', 'dorsalB'], ['tail1', 'tailA', 'tailB'], ['tail2', 'tailB', 'tailC'], ['tail3', 'tailC', 'tailD'], ['tail4', 'tailD', 'tailE'], ['egg', 'eggHub', 'eggEnd']].map(([id, head, tail]) => ({ id, head, tail }));
const pairs = [['arm', 'shoulder', 'elbow'], ['fore', 'elbow', 'wrist'], ['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['eye', 'eye', 'eyeEnd'], ['lid', 'eye', 'lidEnd'], ['brow', 'brow', 'browEnd'], ['lip', 'lip', 'lipEnd'], ['moA', 'mo', 'moMid'], ['moB', 'moMid', 'moEnd'], ['feel', 'feel', 'feelEnd']].map(([id, head, tail]) => ({ id: `${id}$S`, head: `${head}$S`, tail: `${tail}$S` }));
const CORE = /^(pelvisHub|navel|neckHub|headBase|headTop|(shoulder|elbow|wrist|hip|knee|ankle)\$S)$/; // what Mojulo asks for
const rig = { joints: Object.fromEntries(Object.entries(J).map(([n, at]) => [n, CORE.test(n) ? { at } : { at, rides: 'spine' }])), reach: 'clamp', bones: [...bones, { perSide: pairs }],
  chains: { wag: { axis: 'z', sign: 1, links: [{ pivot: 'tailD', joints: ['tailE'] }] } } };
write({ url: import.meta.url, name: 'catfish', title: 'The catfish (Swamp Chook)', ref: 'sk_catfishchook', note: '1 unit = 1 m; a brown bullhead catfish, facing +y', colors: COLORS, rig,
  soles: [['spine', [0, .020, .012]], ['tail1', [0, -.120, .030]], ['head', [0, .160, .034]], ['tail3', [0, -.320, .070]], ['tail4', [0, -.415, .030]]] });
