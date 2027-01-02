import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATFISH } from '../src/catfish.ts';
import { FEATHERS } from '../src/coats.ts';
import { HEDGEHOG } from '../src/hedgehog.ts';
import { pack, unpack } from '../src/pack.ts';
import { POSSUM } from '../src/possum.ts';
import { PUKEKO } from '../src/pukeko.ts';
import { RAT } from '../src/rat.ts';
import { seeded } from '../src/random.ts';
import { STOAT } from '../src/stoat.ts';

test('whatever is packed comes back the same', () => {
  const random = seeded(7);
  const bytes = Uint8Array.from({ length: 40 * 16 + 90 * 2 }, () => Math.floor(random() * 256));
  assert.deepEqual(unpack(pack(bytes, 40), 40), bytes);
});

for (const [name, shape] of Object.entries({ PUKEKO, STOAT, POSSUM, HEDGEHOG, RAT, CATFISH })) {
  test(`${name} unpacks to a whole model`, () => {
    const bytes = unpack(Uint8Array.from(Buffer.from(shape.data, 'base64')), shape.vertices);
    const corners = shape.vertices * 16;
    const triangles = new Uint16Array(bytes.buffer, corners);
    assert.equal(triangles.length % 3, 0);
    assert.equal(triangles.reduce((most, corner) => Math.max(most, corner), 0), shape.vertices - 1);
    for (let i = 0; i < corners; i += 16) {
      assert.equal(bytes[i + 12] + bytes[i + 13] + bytes[i + 14] + bytes[i + 15], 255); // its weights
      assert.ok(Math.max(...bytes.subarray(i + 8, i + 12)) < shape.bones.length);
    }
  });
}

test('her feathers are where her plumage is', () => { // or they were made for an older model of her
  const bytes = unpack(Uint8Array.from(Buffer.from(PUKEKO.data, 'base64')), PUKEKO.vertices);
  const skin = FEATHERS.corners(PUKEKO, bytes);
  const names = Object.keys(PUKEKO.colors);
  const many: Record<string, number> = {};
  for (let i = 0; i < PUKEKO.vertices; i++) {
    const name = names[bytes[i * 16 + 6]];
    many[name] = (many[name] ?? 0) + (skin[i * 3 + 2] > 0 ? 1 : 0);
  }
  assert.ok(many.Blue > 600 && many.Ink > 1700);
  assert.equal(many.Beak + many.Leg + many.Iris + many.Shield, 0);
});
