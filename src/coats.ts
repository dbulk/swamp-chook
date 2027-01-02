import type { Coat } from './model.ts';
import { PLUMAGE } from './plumage.ts';

/** Feathers and fur for close looks at a model as it moves. They're fixed to its skin, and fade out where they'd be too fine to see. */
const SHARED = `
float chance (vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise (vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y); }
float lit (vec3 way) { return .5 + .5 * dot(normalize(way), normalize(vec3(-.3, .85, .45))); }`;

/** The feathers of the pūkeko on Dave's site, from its splash/src/plumage.js, lit more softly */
export const FEATHERS: Coat = {
  corners ({ vertices }) {
    const skin = new Float32Array(vertices * 3);
    const map = new Int16Array(Uint8Array.from(atob(PLUMAGE), letter => letter.charCodeAt(0)).buffer);
    for (let i = 0; i < map.length; i += 3) {
      skin.set([map[i + 1] / 6000, map[i + 2] / 16000, 1 + map[i] % 2], (map[i] >> 1) * 3);
    }
    return skin;
  },
  paint: `${SHARED}
float rough (vec2 p) { return (noise(p) + .5 * noise(p * 2.03 + 7.) + .25 * noise(p * 4.1 + 13.)) / 1.75; }
// x is its height, y is chance, the same all over one feather, z its edge, and w its strands
vec4 plume (vec2 uv, vec2 many, float barbs, float uneven, float fine) {
  float a0 = uv.x * many.x, b0 = uv.y * many.y, wob = (rough(vec2(a0, b0) * .9) - .5) * uneven, a = a0 + 150. + wob * 2., b = b0 + wob;
  float row = floor(a), along = fract(a), c1 = b + .5 * mod(row, 2.), c2 = b + .5 * mod(row + 1., 2.), x1 = fract(c1) - .5, x2 = fract(c2) - .5;
  float tip = 1. - x1 * x1 * 4. * .55, under = step(tip, along), x = mix(x1, x2, under), len = along - under, side = abs(x);
  float high = len * .7 - x * x * 1.1 + sin((side * 20. - len * 12.) * 6.2832) * barbs * fine + max(0., 1. - side * 28.) * .12 * fine;
  return vec4(high, chance(vec2(row + under, floor(mix(c1, c2, under)))), max(1. - (tip - along) * 9., 0.) * (1. - under), mix(.5, rough(vec2(a, b * 16.)), fine));
}
vec3 coat (vec2 uv, bool wing, float fine) { // its height in metres, how bright, and how near an edge
  if (wing) { vec4 p = plume(uv, vec2(9., 7.), .018, .25, fine); return vec3((p.x + p.w * .15) * .005, 1. + (p.y - .5) * .5 + (p.w - .5) * 1.2, p.z); }
  vec4 p = plume(uv, vec2(15.), 0., .35, fine);
  return vec3((p.x * .3 + p.w * .5) * .0032, 1. + (p.y - .5) * .2 + (p.w - .5) * .9, p.z * .35);
}
vec3 paint (vec3 color) {
  vec3 way = normalize(facing);
  float bright = 1., edge = 0.;
  if (skin.z > .99 && abs(skin.z - floor(skin.z + .5)) < .01) { // a triangle with a corner off the plumage isn't plumage
    vec2 uv = skin.xy, dx = dFdx(uv), dy = dFdy(uv);
    bool wing = skin.z > 1.5;
    float fine = 1. - smoothstep(.35, 1.1, max(abs(dx.y), abs(dy.y)) * (wing ? 112. : 240.));
    vec3 here = coat(uv, wing, fine);
    vec2 slope = vec2(coat(uv + dx, wing, fine).x - here.x, coat(uv + dy, wing, fine).x - here.x) / max(1e-5, abs(dFdx(seen.x)));
    way = normalize(way - vec3(clamp(slope, -1.2, 1.2) * .8, 0.));
    bright = here.y;
    edge = here.z;
  }
  float light = lit(way);
  color *= mix(.62, 1.16, light) * mix(1., bright, .8);
  return color + vec3(.1, .12, .2) * (smoothstep(.55, 1., light) * .55 * bright + edge * .5); // a sheen, which is all that shows on black
}`
};

const LIMB = /^(arm|fore|thigh|shin)/; // but not paws, which point forward
const SMOOTH = /^(Eye|Glint|Lid|Lip|Tongue|Egg|Speckle|Ear|Quill|Feather)$/; // colors with no fur on them
/** Short fur, for anyone who has some */
export const FUR: Coat = {
  corners ({ vertices, bones, colors }, bytes) {
    const names = Object.keys(colors);
    return Float32Array.from({ length: vertices }, (_, i) => i).reduce((skin, i) => {
      const at = i * 16;
      const weights = [...bytes.subarray(at + 12, at + 16)];
      const bone = bones[bytes[at + 8 + weights.indexOf(Math.max(...weights))]];
      const bare = SMOOTH.test(names[bytes[at + 6]]) || (names[bytes[at + 6]] === 'Black' && /^(head|jaw)/.test(bone)); // that's his nose
      skin.set([LIMB.test(bone) ? 1 : 0, 0, bare ? 0 : 1], i * 3);
      return skin;
    }, new Float32Array(vertices * 3));
  },
  paint: `${SHARED}
float hairs (vec3 p, float thick) { // long and thin, from his nose to his tail, or down his legs
  float body = noise(vec2((p.x + p.z * 1.3) / thick, p.y / thick * .2)) * .5 + noise(vec2((p.z - p.x * .7) / thick + 40., p.y / thick * .23)) * .5;
  float limb = noise(vec2((p.y + p.x) / thick, p.z / thick * .23));
  return mix(body, limb, step(.5, skin.x));
}
vec3 paint (vec3 color) {
  float light = lit(facing);
  float much = step(.99, skin.z);
  float size = abs(dFdx(seen.x)); // metres in a pixel
  float thick = .0024 * exp2(max(0., ceil(log2(size * 1.2 / .0024)))); // thicker from further off, in steps so that it doesn't crawl
  float fine = smoothstep(.25, .75, hairs(rest, thick)) - .5;
  float clumps = hairs(rest + 3., thick * 3.1) - .5;
  light += (fine * .34 + clumps * .25) * much;
  vec3 dark = color * mix(vec3(.66, .58, .56), vec3(.9, .78, .62), color.b); // cream goes golden in the shade, not gray
  return mix(dark, color, clamp(light * 1.35, 0., 1.)) + vec3(.34, .22, .1) * max(0., light - .7) * much;
}`
};
