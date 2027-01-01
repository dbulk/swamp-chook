// Takes a character as Mojulo exports it, and writes two things:
//   art/<name>/<name>.glb, the whole rigged model in its real colors, to open in Blender or pose for a cutscene
//   src/<name>.ts, which is all the game loads: its shape, its colors and where its joints are
//   node bake.mjs <name> <exported.glb>
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
const [name, file] = process.argv.slice(2), here = (f) => new URL(f, import.meta.url);
const glb = readFileSync(file), rig = JSON.parse(readFileSync(here(`${name}/rig.json`)));
const size = glb.readUInt32LE(12), gltf = JSON.parse(glb.subarray(20, 20 + size)), start = 28 + size;
const skin = gltf.skins[0], prim = gltf.meshes[gltf.nodes.find((n) => n.skin === 0).mesh].primitives[0], WIDE = { SCALAR: 1, VEC3: 3, VEC4: 4 };
const offset = (a) => start + (gltf.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0);
function read (i) {
  const a = gltf.accessors[i], o = glb.byteOffset + offset(a), n = a.count * WIDE[a.type];
  return a.componentType === 5126 ? new Float32Array(glb.buffer.slice(o, o + n * 4)) : new Uint16Array(glb.buffer.slice(o, o + n * 2));
}
const at = read(prim.attributes.POSITION), color = read(prim.attributes.COLOR_0), joints = read(prim.attributes.JOINTS_0), weights = read(prim.attributes.WEIGHTS_0), index = read(prim.indices);
const bones = skin.joints.map((i) => gltf.nodes[i].name.replace('body:', '')), heads = skin.joints.map((i) => gltf.nodes[i].translation);
const UNIT = 3e-5; // metres in one step of a position
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const names = Object.keys(rig.codes), codes = names.map((n) => unit(linear(rig.codes[n]))); let worst = 1;
const paint = Array.from({ length: color.length / 3 }, (_, v) => { // which color each corner has, whatever its shading
  const c = unit([...color.subarray(v * 3, v * 3 + 3)]), near = codes.map((k) => k.reduce((s, x, i) => s + x * c[i], 0)), most = Math.max(...near);
  worst = Math.min(worst, most); return near.indexOf(most); });
const seen = new Map(), vertices = [], order = [], far = new RegExp(rig.far);
for (let f = 0; f < index.length; f += 3) {
  const v = index[f], w0 = weights.subarray(v * 4, v * 4 + 4), shaded = far.test(bones[joints[v * 4 + w0.indexOf(Math.max(...w0))]]) ? 1 : 0;
  const corners = [0, 1, 2].map((k) => { const i = index[f + k], w = [...weights.subarray(i * 4, i * 4 + 4)].map((x) => Math.round(x * 255)); w[w.indexOf(Math.max(...w))] += 255 - w.reduce((a, b) => a + b);
    return [...at.subarray(i * 3, i * 3 + 3)].map((x) => Math.round(x / UNIT)).concat(paint[v], shaded, [...joints.subarray(i * 4, i * 4 + 4)].map((j, n) => (w[n] ? j : 0)), w); });
  const key = corners.map(String); if (new Set(key).size < 3) continue;
  key.forEach((k, n) => { if (!seen.has(k)) { seen.set(k, vertices.length); vertices.push(corners[n]); } order.push(seen.get(k)); });
}
const out = Buffer.alloc(vertices.length * 16 + order.length * 2);
vertices.forEach((v, i) => { v.slice(0, 3).forEach((x, k) => out.writeInt16LE(x, i * 16 + k * 2)); v.slice(3).forEach((x, k) => out.writeUInt8(x, i * 16 + 6 + k)); });
order.forEach((x, i) => out.writeUInt16LE(x, vertices.length * 16 + i * 2));
const js = (x) => JSON.stringify(x).replaceAll('"', '\'').replaceAll(',', ', '), round = (v) => v.map((x) => Math.round(x * 1e4) / 1e4);
writeFileSync(here(`../src/${name}.ts`), `// Made by art/bake.mjs from art/${name}. Don't edit it.
import type { Shape } from './model.ts';

export const ${name.toUpperCase()}: Shape = {
  bones: ${js(bones)},
  heads: ${js(heads.map(round))}, // where each one turns, in metres
  soles: ${js(rig.soles)}, // the lowest parts of its feet
  colors: { ${names.map((n) => `${n}: '${rig.colors[n]}'`).join(', ')} },
  unit: ${UNIT}, // metres in one step of a position
  vertices: ${vertices.length}, // 16 bytes each: position, color, shade, bones and their weights. Then three numbers to a triangle
  data: '${out.toString('base64')}'
};
`);
paint.forEach((p, v) => linear(rig.colors[names[p]]).forEach((x, k) => glb.writeFloatLE(x, offset(gltf.accessors[prim.attributes.COLOR_0]) + v * 12 + k * 4)));
writeFileSync(here(`${name}/${name}.glb`), glb);
console.log(name, 'vertices', vertices.length, 'triangles', order.length / 3, 'KB', Math.round(out.length / 1024), 'worst color match', worst.toFixed(4));
