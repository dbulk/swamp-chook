import { BONES, DATA, HEADS, TOES, UNIT, VERTICES } from './pukeko.ts';

/** Degrees about [x, y, z]. + x swings a part forward and up, + y drops a wing, + z brings it forward. */
export type Turn = readonly [x: number, y: number, z: number];
/** Turns by bone. `arm` turns both alike, as mirror images, and `armR` only the near one. */
export type Turns = Readonly<Record<string, Turn>>;
/** Every bone's three turns in a row, ready to be mixed with another pose */
export type Pose = Float32Array;

const PARENTS: Record<string, string> = {
  torso: '', neck1: 'torso', neck2: 'neck1', neck3: 'neck2', head: 'neck3', jaw: 'head', tail: 'torso', pelvis: 'torso', eye: 'head', lid: 'head',
  wing: 'torso', arm: 'torso', fore: 'arm', hand: 'fore', thigh: 'torso', shin: 'thigh', tarsus: 'shin', toes: 'tarsus', toeInTip: 'toes', toeMidTip: 'toes', toeOutTip: 'toes'
};
const sideOf = (bone: string): string => /[RL]$/.test(bone) ? bone.slice(-1) : '';
const bareOf = (bone: string): string => bone.slice(0, bone.length - sideOf(bone).length);
const PARENT = BONES.map(bone => {
  const parent = PARENTS[bareOf(bone)] ?? 'torso';
  return Math.max(BONES.indexOf(parent), BONES.indexOf(parent + sideOf(bone)));
});
const IN_ORDER: number[] = []; // parents before their children
while (IN_ORDER.length < BONES.length) {
  BONES.forEach((_, i) => {
    if (!IN_ORDER.includes(i) && (PARENT[i] < 0 || IN_ORDER.includes(PARENT[i]))) {
      IN_ORDER.push(i);
    }
  });
}
const BOLD: Record<string, number> = { head: 1.42, eye: 1.5, lid: 1.5, thigh: 1.16, toes: 1.22, arm: 1.12 };
const UNFOLD = 0.35; // how far out her open wings take over from the folded ones
const SOLES = Object.entries(TOES).map(([name, at]) => ({ bone: BONES.indexOf(`toes${name.slice(-1)}`), at: at as number[] }));

export function poseOf (turns: Turns): Pose {
  const pose = new Float32Array(BONES.length * 3);
  BONES.forEach((bone, i) => pose.set(turns[bone] ?? turns[bareOf(bone)] ?? [0, 0, 0], i * 3));
  return pose;
}

/** Moves a pose some of the way to another */
export function blend (pose: Pose, to: Pose, share: number): void {
  for (let i = 0; i < pose.length; i++) {
    pose[i] += (to[i] - pose[i]) * share;
  }
}

/** Adds turns to one bone, or to a pair */
export function turn (pose: Pose, bone: string, x: number, y = 0, z = 0): void {
  BONES.forEach((name, i) => {
    if (name === bone || bareOf(name) === bone) {
      pose[i * 3] += x;
      pose[i * 3 + 1] += y;
      pose[i * 3 + 2] += z;
    }
  });
}

const VERTEX = `#version 300 es
uniform mat4 bones[${BONES.length}]; uniform vec3 right, up, back, middle; uniform float span;
layout(location = 0) in vec3 at; layout(location = 1) in vec3 color; layout(location = 2) in uvec4 joint; layout(location = 3) in vec4 weight;
flat out vec3 shade;
void main () {
  vec4 p = vec4(at * ${UNIT}, 1.);
  vec3 q = (bones[joint.x] * p * weight.x + bones[joint.y] * p * weight.y + bones[joint.z] * p * weight.z + bones[joint.w] * p * weight.w).xyz - middle;
  gl_Position = vec4(dot(q, right) * 2. / span, dot(q, up) * 2. / span, -dot(q, back) * .5, 1.);
  shade = color;
}`;
const FRAGMENT = `#version 300 es
precision mediump float; uniform vec4 tint; flat in vec3 shade; out vec4 color;
void main () { color = vec4(mix(shade, tint.rgb, tint.a), 1.); }`;

export const SPAN = 1.5; // metres across the picture
export const MIDDLE = 0.33; // metres up, at its center
const ABOVE = 14 * Math.PI / 180; // the camera is a little above her
const AHEAD = 12 * Math.PI / 180; // and a little ahead

/** Draws her in any pose, on a see-through square */
export class Model {
  readonly canvas = document.createElement('canvas');
  private readonly gl: WebGL2RenderingContext;
  private readonly count: number;
  private readonly matrices = new Float32Array(BONES.length * 16);
  private readonly world = new Float32Array(BONES.length * 16);
  private readonly bones: WebGLUniformLocation | null;
  private readonly tint: WebGLUniformLocation | null;

  constructor () {
    const gl = this.canvas.getContext('webgl2', { antialias: true });
    if (!gl) {
      throw new Error('no WebGL');
    }
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type) as WebGLShader;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'no shader');
    }
    gl.useProgram(program);
    const bytes = Uint8Array.from(atob(DATA), letter => letter.charCodeAt(0));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(0, VERTICES * 20), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bytes.subarray(VERTICES * 20), gl.STATIC_DRAW);
    this.count = (bytes.length - VERTICES * 20) / 2;
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, 20, 0);
    gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 20, 8);
    gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 20, 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
    }
    gl.enable(gl.DEPTH_TEST);
    const [ca, sa, ce, se] = [Math.cos(AHEAD), Math.sin(AHEAD), Math.cos(ABOVE), Math.sin(ABOVE)];
    const place = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
    gl.uniform3f(place('right'), -sa, ca, 0);
    gl.uniform3f(place('up'), -se * ca, -se * sa, ce);
    gl.uniform3f(place('back'), ce * ca, ce * sa, se);
    gl.uniform3f(place('middle'), 0, 0, MIDDLE);
    gl.uniform1f(place('span'), SPAN);
    this.bones = place('bones');
    this.tint = place('tint');
  }

  /**
   * @param open how far her wings are out, from 0 to 1
   * @param bold 0 for a real pūkeko's proportions, 1 for a bigger head, eyes, feet and wings
   * @param planted 1 stands her lowest toe on the ground, 0 leaves her body where it is
   */
  draw (pose: Pose, size: number, { open, bold, planted, tint }: { open: number, bold: number, planted: number, tint?: readonly [number, number, number, number] }): HTMLCanvasElement {
    const { gl, canvas, matrices, world } = this;
    if (canvas.width !== size) {
      canvas.width = canvas.height = size;
    }
    for (const i of IN_ORDER) {
      const bare = bareOf(BONES[i]);
      const side = sideOf(BONES[i]) === 'L' ? -1 : 1;
      const [x, y, z] = [pose[i * 3], pose[i * 3 + 1] * side, pose[i * 3 + 2] * side].map(d => d * Math.PI / 180);
      const grow = 1 + ((BOLD[bare] ?? 1) - 1) * bold;
      const s = grow * (bare === 'arm' ? open > UNFOLD ? open : 1e-4 : bare === 'wing' ? open > UNFOLD ? 1e-4 : 1 : 1);
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
      const parent = PARENT[i];
      const from = parent < 0 ? [0, 0, 0] : HEADS[parent];
      const m = [
        cz * cy * s, sz * cy * s, -sy * s, 0,
        (cz * sy * sx - sz * cx) * s, (sz * sy * sx + cz * cx) * s, cy * sx * s, 0,
        (cz * sy * cx + sz * sx) * s, (sz * sy * cx - cz * sx) * s, cy * cx * s, 0,
        HEADS[i][0] - from[0], HEADS[i][1] - from[1], HEADS[i][2] - from[2], 1
      ];
      for (let col = 0; col < 4; col++) {
        for (let row = 0; row < 4; row++) {
          let sum = parent < 0 ? m[col * 4 + row] : 0;
          for (let k = 0; parent >= 0 && k < 4; k++) {
            sum += world[parent * 16 + k * 4 + row] * m[col * 4 + k];
          }
          world[i * 16 + col * 4 + row] = sum;
        }
      }
    }
    for (let i = 0; i < BONES.length; i++) { // from where each vertex rests
      for (let row = 0; row < 4; row++) {
        const o = i * 16;
        for (let col = 0; col < 3; col++) {
          matrices[o + col * 4 + row] = world[o + col * 4 + row];
        }
        matrices[o + 12 + row] = world[o + 12 + row] - world[o + row] * HEADS[i][0] - world[o + 4 + row] * HEADS[i][1] - world[o + 8 + row] * HEADS[i][2];
      }
    }
    let low = 9;
    for (const { bone, at } of SOLES) {
      const o = bone * 16;
      low = Math.min(low, matrices[o + 2] * at[0] + matrices[o + 6] * at[1] + matrices[o + 10] * at[2] + matrices[o + 14]);
    }
    for (let i = 0; i < BONES.length; i++) {
      matrices[i * 16 + 14] -= (low - 0.008) * planted;
    }
    gl.viewport(0, 0, size, size);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(this.bones, false, matrices);
    gl.uniform4fv(this.tint, tint ?? [0, 0, 0, 0]);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    return canvas;
  }
}
