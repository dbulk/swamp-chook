// Every pose on one page, drawn as the game draws them: ?bold=0 for a real pūkeko's proportions
import { Model } from '../../src/model.ts';
import { legAt, OPEN, POSES } from '../../src/poses.ts';
import { blend, turn } from '../../src/model.ts';
const bold = Number(new URLSearchParams(location.search).get('bold') ?? 1), model = new Model(), ACROSS = 6, S = 320;
const shots = [];
const add = (name, pose, open, planted, tilt = 0) => shots.push({ name, pose, open, planted, tilt });
const TILT = { dive: -40, pull: 20 };
add('stand', POSES.stand, 0, 1);
for (let i = 0; i < 5; i++) {
  const pose = POSES.run.slice();
  for (const [side, off] of [['R', 0], ['L', .5]]) legAt(i / 5 + off).forEach((d, k) => turn(pose, ['thigh', 'shin', 'tarsus', 'toes'][k] + side, d));
  add(`run ${i + 1}`, pose, 0, 1);
}
for (let i = 0; i < 4; i++) {
  const pose = POSES.flap.slice(), b = i / 4 * Math.PI * 2 + Math.PI / 2; turn(pose, 'arm', -Math.sin(b - .5) * 9, -Math.sin(b) * 52); turn(pose, 'fore', 0, Math.cos(b) * 9); turn(pose, 'hand', 0, Math.cos(b) * 20, (Math.sin(b) - 1) * 8);
  add(`flap ${i + 1}`, pose, 1, 0);
}
for (const n of ['leap', 'glide', 'dive', 'pull', 'stall', 'land', 'crash', 'swim']) add(n, POSES[n], OPEN.has(n) ? 1 : 0, 0, TILT[n]);
const out = document.createElement('canvas'), c = out.getContext('2d');
out.width = S * ACROSS; out.height = S * Math.ceil(shots.length / ACROSS); document.body.append(out);
c.fillStyle = '#f6e3bd'; c.fillRect(0, 0, out.width, out.height); c.font = '600 15px system-ui';
shots.forEach(({ name, pose, open, planted, tilt }, i) => {
  const x = i % ACROSS * S, y = Math.floor(i / ACROSS) * S, p = pose.slice(); blend(p, pose, 1);
  c.save(); c.translate(x + S / 2, y + S / 2); c.rotate(-tilt * Math.PI / 180); const s = S * 1.25; c.drawImage(model.draw(p, 1024, { open, bold, planted }), -s / 2, -s / 2, s, s); c.restore();
  c.fillStyle = '#14172b'; c.fillText(name, x + 12, y + 22);
});
window.ready = true;
