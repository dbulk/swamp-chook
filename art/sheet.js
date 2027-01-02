// Every pose on one page, drawn as the game draws them.
// ?who= aunt, stoat, old, possum, hedgehog, rat, catfish, gull, kahu, kea or falcon, ?sky= a color to see them against, such as dcecf2, ?bold=0 for real proportions, ?above= and ?ahead= to move the camera, in degrees, and ?big=1 for fewer, larger pictures
import { Model } from '../src/model.ts';
import { AUNT, auntSizes, legAt, OPEN, POSES } from '../src/poses.ts';
import { THE_CATFISH } from '../src/catfish-poses.ts';
import { THE_GULL } from '../src/gull-poses.ts';
import { THE_KAHU } from '../src/kahu-poses.ts';
import { THE_FALCON } from '../src/falcon-poses.ts';
import { THE_KEA } from '../src/kea-poses.ts';
import { THE_HEDGEHOG } from '../src/hedgehog-poses.ts';
import { THE_POSSUM } from '../src/possum-poses.ts';
import { THE_RAT } from '../src/rat-poses.ts';
import { cycleAt } from '../src/robber.ts';
import { REAR, THE_OLD_STOAT, THE_STOAT } from '../src/stoat-poses.ts';
const q = new URLSearchParams(location.search), bold = Number(q.get('bold') ?? 1), view = { above: Number(q.get('above') ?? 14), ahead: Number(q.get('ahead') ?? 12) };
const shots = [], add = (name, pose, look, tilt = 0) => shots.push({ name, pose, look, tilt });

function aunt () {
  const turn = (...how) => AUNT.turn(...how), TILT = { dive: -40, pull: 20 };
  add('stand', POSES.stand, { sizes: auntSizes(bold, 0), planted: 1 });
  for (let i = 0; i < 5; i++) {
    const pose = POSES.run.slice();
    for (const [side, off] of [['R', 0], ['L', .5]]) legAt(i / 5 + off).forEach((d, k) => turn(pose, ['thigh', 'shin', 'tarsus', 'toes'][k] + side, d));
    add(`run ${i + 1}`, pose, { sizes: auntSizes(bold, 0), planted: 1 });
  }
  for (let i = 0; i < 4; i++) {
    const pose = POSES.flap.slice(), b = i / 4 * Math.PI * 2 + Math.PI / 2;
    turn(pose, 'arm', -Math.sin(b - .5) * 9, -Math.sin(b) * 52); turn(pose, 'fore', 0, Math.cos(b) * 9); turn(pose, 'hand', 0, Math.cos(b) * 20, (Math.sin(b) - 1) * 8);
    add(`flap ${i + 1}`, pose, { sizes: auntSizes(bold, 1) });
  }
  for (const n of ['leap', 'glide', 'dive', 'pull', 'stall', 'land', 'crash', 'swim']) add(n, POSES[n], { sizes: auntSizes(bold, OPEN.has(n) ? 1 : 0) }, TILT[n]);
  return new Model(AUNT);
}
const THIEVES = { stoat: THE_STOAT, old: THE_OLD_STOAT, possum: THE_POSSUM, hedgehog: THE_HEDGEHOG, rat: THE_RAT, catfish: THE_CATFISH, gull: THE_GULL, kahu: THE_KAHU, kea: THE_KEA, falcon: THE_FALCON }, who = q.get('who') ?? 'aunt';
function thief ({ skeleton, cycle, moves, sizes, colors, ball, swim }) {
  const look = { sizes: sizes(bold, { egg: true, mouth: true }), planted: 1, colors };
  const n = Math.max(8, cycle.length);
  for (let i = 0; i < n; i++) add(`hop ${i + 1}`, cycleAt(cycle, i / n), { ...look, lift: .05 * Math.max(0, Math.cos(i / n * 2 * Math.PI)) });
  for (const [n, pose] of Object.entries(/stoat|old/.test(who) ? { ...moves, rear: REAR } : moves)) add(n, n !== 'glance' ? pose : cycleAt(cycle, .5).map((x, i) => (/^(neck|head|lip|lid|brow|jaw)/.test(skeleton.shape.bones[Math.floor(i / 3)]) ? pose[i] : x)), n === 'caught' ? { ...look, sizes: sizes(bold, { egg: false, mouth: false }) } : look);
  swim?.cycle.forEach((pose, i) => { add(`swim ${i + 1}`, pose, { sizes: sizes(bold, { egg: true, mouth: true }), colors }); });
  if (ball) for (let i = 0; i < 4; i++) { const pose = moves.stand.slice(); pose[skeleton.shape.bones.indexOf('ball') * 3] = -i * 90; add(`roll ${i + 1}`, pose, { sizes: sizes(bold, { egg: true, mouth: true, curled: 1 }), colors }); }
  return new Model(skeleton);
}
const model = THIEVES[who] ? thief(THIEVES[who]) : aunt(), ACROSS = q.has('big') ? 3 : 5, S = q.has('big') ? 640 : 384, ZOOM = Number(q.get('zoom') ?? (who !== 'aunt' ? 1.45 : 1.25)), H = S * (who !== 'aunt' ? .7 : .85);
const across = Number(q.get('x') ?? 0), up = Number(q.get('y') ?? (who !== 'aunt' ? -.1 : 0)); // what the middle of each picture is, as a share of it
const out = document.createElement('canvas'), c = out.getContext('2d');
out.width = S * ACROSS; out.height = H * Math.ceil(shots.length / ACROSS); document.body.append(out);
c.fillStyle = `#${q.get('sky') ?? 'f6e3bd'}`; c.fillRect(0, 0, out.width, out.height); c.font = '600 15px system-ui';
shots.forEach(({ name, pose, look, tilt }, i) => {
  const x = i % ACROSS * S, y = Math.floor(i / ACROSS) * H, s = S * ZOOM;
  c.save(); c.beginPath(); c.rect(x, y, S, H); c.clip(); c.translate(x + S / 2 - across * s, y + H / 2 + up * s); c.rotate(-tilt * Math.PI / 180); c.drawImage(model.draw(pose, 1536, { ...look, ...view }), -s / 2, -s / 2, s, s); c.restore();
  c.fillStyle = '#14172b'; c.fillText(name, x + 12, y + 22);
});
window.ready = true;
