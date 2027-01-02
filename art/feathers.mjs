// Finds where each corner of the game's pūkeko is on her plumage, and writes src/plumage.ts for the feathers in src/coats.ts.
//   node feathers.mjs, after pukeko/build-plan.mjs, which writes the map, and bake.mjs, which writes her corners
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { unpack } from '../src/pack.ts';
import { PUKEKO } from '../src/pukeko.ts';
const here = (f) => new URL(f, import.meta.url), map = JSON.parse(readFileSync(here('pukeko/feathers.json')));
const bytes = unpack(Buffer.from(PUKEKO.data, 'base64'), PUKEKO.vertices), view = new DataView(bytes.buffer);
const corners = Array.from({ length: PUKEKO.vertices }, (_, i) => [0, 2, 4].map((k) => view.getInt16(i * 16 + k, true) * PUKEKO.unit));
const top = (points) => Math.max(...points.map((p) => p[2])), up = top(corners) - top(map); // Mojulo stands her on the ground
const NEAR = 2e-4, out = [];
corners.forEach(([x, y, z], i) => {
  let best, least = NEAR ** 2;
  for (const spot of map) { const d = (spot[0] - x) ** 2 + (spot[1] - y) ** 2 + (spot[2] + up - z) ** 2; if (d < least) { least = d; best = spot; } }
  if (best?.[3]) out.push(i * 2 + best[3] - 1, Math.round(best[4] * 6000), Math.round(best[5] * 16000));
});
writeFileSync(here('../src/plumage.ts'), `// Made by art/feathers.mjs. Don't edit it.
/** Three 16-bit numbers for each corner with feathers: which corner, twice over and one more on a wing, then how far from head to tail, and from back to belly */
export const PLUMAGE = '${Buffer.from(Int16Array.from(out).buffer).toString('base64')}';
`);
console.log('feathered', out.length / 3, 'of', corners.length);
