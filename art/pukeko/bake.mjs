// Packs pukeko.glb into src/pukeko.ts, which is all the game loads: her shape, her colors and where her joints are.
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url), glb = readFileSync(here('pukeko.glb')), rig = JSON.parse(readFileSync(here('rig.json')));
const size = glb.readUInt32LE(12), gltf = JSON.parse(glb.subarray(20, 20 + size)), data = glb.subarray(28 + size);
const skin = gltf.skins[0], mesh = gltf.nodes.find((n) => n.skin === 0).mesh, prim = gltf.meshes[mesh].primitives[0];
const WIDE = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 };
function read (i) {
  const a = gltf.accessors[i], start = (gltf.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0), n = a.count * WIDE[a.type], bytes = data.buffer.slice(data.byteOffset + start, data.byteOffset + start + n * (a.componentType === 5126 ? 4 : 2));
  return a.componentType === 5126 ? new Float32Array(bytes) : new Uint16Array(bytes);
}
const at = read(prim.attributes.POSITION), color = read(prim.attributes.COLOR_0), joints = read(prim.attributes.JOINTS_0), weights = read(prim.attributes.WEIGHTS_0), index = read(prim.indices);
const names = skin.joints.map((i) => gltf.nodes[i].name.replace('body:', '')), heads = skin.joints.map((i) => gltf.nodes[i].translation);
const UNIT = 3e-5, FAR = .74; // metres in one step of a position, and how much darker the limbs on the far side are
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const codes = Object.entries(rig.codes).map(([n, h]) => [n, unit(linear(h))]);
const seen = new Map(), vertices = [], order = []; let worst = 1;
for (let f = 0; f < index.length; f += 3) {
  const v = index[f], c = unit([...color.subarray(v * 3, v * 3 + 3)]); let best = codes[0], most = -1;
  for (const k of codes) { const d = k[1].reduce((s, x, i) => s + x * c[i], 0); if (d > most) { most = d; best = k; } }
  worst = Math.min(worst, most);
  const w0 = weights.subarray(v * 4, v * 4 + 4), bone = names[joints[v * 4 + w0.indexOf(Math.max(...w0))]];
  const shade = /(arm|fore|hand|thigh|shin|tarsus|toes|Tip)L$/.test(bone) ? FAR : 1, rgb = [1, 3, 5].map((i) => Math.round(parseInt(rig.colors[best[0]].slice(i, i + 2), 16) * shade));
  const corners = [0, 1, 2].map((k) => { const i = index[f + k], w = [...weights.subarray(i * 4, i * 4 + 4)].map((x) => Math.round(x * 255)); w[w.indexOf(Math.max(...w))] += 255 - w.reduce((a, b) => a + b);
    return [...at.subarray(i * 3, i * 3 + 3)].map((x) => Math.round(x / UNIT)).concat(rgb, [...joints.subarray(i * 4, i * 4 + 4)].map((j, n) => (w[n] ? j : 0)), w); });
  const key = corners.map(String); if (new Set(key).size < 3) continue;
  key.forEach((k, n) => { if (!seen.has(k)) { seen.set(k, vertices.length); vertices.push(corners[n]); } order.push(seen.get(k)); });
}
const out = Buffer.alloc(vertices.length * 20 + order.length * 2);
vertices.forEach((v, i) => { const o = i * 20; v.slice(0, 3).forEach((x, k) => out.writeInt16LE(x, o + k * 2)); v.slice(3).forEach((x, k) => out.writeUInt8(x, o + 8 + k + (k > 2 ? 1 : 0))); });
order.forEach((x, i) => out.writeUInt16LE(x, vertices.length * 20 + i * 2));
const round = (v) => v.map((x) => Math.round(x * 1e4) / 1e4), ends = Object.fromEntries(Object.entries(rig.joints).filter(([n]) => /^toe(In|Mid|Out)End|^toeBase/.test(n)).map(([n, p]) => [n, round(p)]));
writeFileSync(here('../../src/pukeko.ts'), `// Made by art/pukeko/bake.mjs from her model. Don't edit it.
export const BONES = ${JSON.stringify(names).replaceAll('"', '\'').replaceAll(',', ', ')};
export const HEADS = ${JSON.stringify(heads.map(round))}; // where each one turns, in metres
export const TOES = ${JSON.stringify(ends).replaceAll('"', '')}; // the lowest parts of her feet
export const UNIT = ${UNIT}; // metres in one step of a position
export const VERTICES = ${vertices.length}; // 20 bytes each: position, color, bones and their weights. Then three numbers to a triangle
export const DATA = '${out.toString('base64')}';
`);
console.log('vertices', vertices.length, 'triangles', order.length / 3, 'KB', Math.round(out.length / 1024), 'worst color match', worst.toFixed(4));
