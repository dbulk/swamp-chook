import { unpack } from './pack.ts';

/** Degrees about [x, y, z]. + x swings a part forward and up, + y drops a wing, + z brings it forward. */
export type Turn = readonly [x: number, y: number, z: number];
/** Turns by bone. `arm` turns both alike, as mirror images, and `armR` only the near one. */
export type Turns = Readonly<Record<string, Turn>>;
/** Every bone's three turns in a row, ready to be mixed with another pose */
export type Pose = Float32Array;

/** A character as art/bake.mjs packs it */
export interface Shape {
  bones: readonly string[];
  heads: readonly (readonly number[])[];
  soles: readonly (readonly [bone: string, at: readonly number[]] | readonly (string | readonly number[])[])[];
  colors: Readonly<Record<string, string>>;
  unit: number;
  vertices: number;
  data: string;
}

const RAD = Math.PI / 180;
const sideOf = (bone: string): string => /[RL]$/.test(bone) ? bone.slice(-1) : '';
const bareOf = (bone: string): string => bone.slice(0, bone.length - sideOf(bone).length);

/** A character's bones and how they hang together. Poses are made for one, and only fit that one. */
export class Skeleton {
  readonly shape: Shape;
  readonly parent: readonly number[];
  readonly inOrder: number[] = []; // parents before their children

  /** @param parents which bone each hangs from, by name without a side */
  constructor (shape: Shape, parents: Readonly<Record<string, string>>) {
    const { bones } = shape;
    this.shape = shape;
    this.parent = bones.map(bone => {
      const parent = parents[bareOf(bone)];
      return Math.max(bones.indexOf(parent), bones.indexOf(parent + sideOf(bone)));
    });
    while (this.inOrder.length < bones.length) {
      bones.forEach((_, i) => {
        if (!this.inOrder.includes(i) && (this.parent[i] < 0 || this.inOrder.includes(this.parent[i]))) {
          this.inOrder.push(i);
        }
      });
    }
  }

  pose (turns: Turns): Pose {
    const { bones } = this.shape;
    const pose = new Float32Array(bones.length * 3);
    bones.forEach((bone, i) => pose.set(turns[bone] ?? turns[bareOf(bone)] ?? [0, 0, 0], i * 3));
    return pose;
  }

  /** Adds turns to one bone, or to a pair */
  turn (pose: Pose, bone: string, x: number, y = 0, z = 0): void {
    this.shape.bones.forEach((name, i) => {
      if (name === bone || bareOf(name) === bone) {
        pose[i * 3] += x;
        pose[i * 3 + 1] += y;
        pose[i * 3 + 2] += z;
      }
    });
  }
}

/** Moves a pose some of the way to another */
export function blend (pose: Pose, to: Pose, share: number): void {
  for (let i = 0; i < pose.length; i++) {
    pose[i] += (to[i] - pose[i]) * share;
  }
}

/** What's painted over a model's plain colors for a close look, such as feathers. They're in coats.ts. */
export interface Coat {
  /** Three numbers for each corner, which its `paint` gets as `skin`, smoothly mixed in between */
  corners: (shape: Shape, bytes: Uint8Array) => Float32Array;
  /** GLSL with a function `vec3 paint (vec3 color)`. It can also use `rest`, where a spot is on the model before it's posed, and `facing` and `seen`, which way it faces and where it is, as the camera sees it. */
  paint: string;
}

/** Which way each corner faces, smoothed over its faces of the same color */
function facings ({ vertices }: Shape, bytes: Uint8Array<ArrayBuffer>): Float32Array {
  const view = new DataView(bytes.buffer);
  const spots = Array.from({ length: vertices }, (_, i) => [0, 2, 4].map(k => view.getInt16(i * 16 + k, true)));
  const names = spots.map((spot, i) => `${spot.join()},${bytes[i * 16 + 6]}`);
  const sums = new Map<string, number[]>();
  for (let at = vertices * 16; at < bytes.length; at += 6) {
    const [i, j, k] = [0, 2, 4].map(next => view.getUint16(at + next, true));
    const [a, b] = [j, k].map(corner => spots[corner].map((x, n) => x - spots[i][n]));
    const face = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (const corner of [i, j, k]) {
      const sum = sums.get(names[corner]) ?? [0, 0, 0];
      sums.set(names[corner], sum.map((x, n) => x + face[n]));
    }
  }
  return Float32Array.from(names.flatMap((name) => {
    const sum = sums.get(name) ?? [0, 0, 1];
    const long = Math.hypot(...sum) || 1;
    return sum.map(x => x / long);
  }));
}

const vertexShader = ({ bones, colors, unit }: Shape, coat: Coat | undefined): string => `#version 300 es
uniform mat4 bones[${bones.length}]; uniform vec3 colors[${Object.keys(colors).length}]; uniform vec3 right, up, back, middle; uniform float span;
layout(location = 0) in vec3 at; layout(location = 1) in uvec2 color; layout(location = 2) in uvec4 joint; layout(location = 3) in vec4 weight;${coat ? '\nlayout(location = 4) in vec3 normal; layout(location = 5) in vec3 corner; out vec3 skin, rest, facing;' : ''}
flat out vec3 shade; out vec3 seen; out vec2 flow;
void main () {
  vec4 p = vec4(at * ${unit}, 1.);
  vec3 q = (bones[joint.x] * p * weight.x + bones[joint.y] * p * weight.y + bones[joint.z] * p * weight.z + bones[joint.w] * p * weight.w).xyz - middle;
  gl_Position = vec4(dot(q, right) * 2. / span, dot(q, up) * 2. / span, -dot(q, back) * .5, 1.);
  shade = colors[color.x] * (color.y == 1u ? 0.74 : 1.);
  seen = vec3(dot(q, right), dot(q, up), dot(q, back));
  vec4 hair = vec4(0., -.94, -.34, 0.);
  vec3 lies = (bones[joint.x] * hair * weight.x + bones[joint.y] * hair * weight.y + bones[joint.z] * hair * weight.z + bones[joint.w] * hair * weight.w).xyz;
  flow = vec2(dot(lies, right), dot(lies, up));${coat ? `
  vec4 n = vec4(normal, 0.);
  vec3 way = (bones[joint.x] * n * weight.x + bones[joint.y] * n * weight.y + bones[joint.z] * n * weight.z + bones[joint.w] * n * weight.w).xyz;
  facing = vec3(dot(way, right), dot(way, up), dot(way, back));
  skin = corner;
  rest = p.xyz;` : ''}
}`;
const fragmentShader = (coat: Coat | undefined): string => `#version 300 es
precision highp float; uniform vec4 tint; uniform bool guide; flat in vec3 shade; in vec3 seen; in vec2 flow; out vec4 color;${coat ? `\nin vec3 skin, rest, facing;\n${coat.paint}` : ''}
void main () {
  float light = dot(normalize(cross(dFdx(seen), dFdy(seen))), normalize(vec3(-.35, .8, .5)));
  color = guide ? vec4(flow * .5 + .5, light * .5 + .5, 1.) : vec4(mix(${coat ? 'paint(shade)' : 'shade'}, tint.rgb, tint.a), 1.);
}`;

export const SPAN = 1.5; // metres across the picture
export const MIDDLE = 0.33; // metres up, at its center

export interface Look {
  sizes?: Readonly<Record<string, number>>; // what bones are scaled by, by name without a side. 0 hides one
  planted?: number; // 1 stands the lowest foot on the ground, 0 leaves the body where it is
  lift?: number; // metres up from there
  tint?: readonly [number, number, number, number];
  colors?: Readonly<Record<string, string>>; // in place of its own
  above?: number; // how far over it the camera is, in degrees
  ahead?: number; // and how far round to its front
  close?: readonly [forward: number, up: number, across: number]; // the middle of the picture, and how many metres across it is, for a close-up
  guide?: boolean; // in place of its colors, which way its fur lies, in red and green, and how lit it is, in blue. See fur.ts
}

/** Draws a character in any pose, on a see-through square */
export class Model {
  readonly canvas = document.createElement('canvas');
  private readonly gl: WebGL2RenderingContext;
  private readonly count: number;
  private readonly skeleton: Skeleton;
  private readonly matrices: Float32Array;
  private readonly world: Float32Array;
  private readonly soles: { bone: number; at: readonly number[] }[];
  private readonly place: (name: string) => WebGLUniformLocation | null;

  /** @param coat for a close look. The levels do without. */
  constructor (skeleton: Skeleton, coat?: Coat) {
    const { shape } = this.skeleton = skeleton;
    this.matrices = new Float32Array(shape.bones.length * 16);
    this.world = new Float32Array(shape.bones.length * 16);
    this.soles = shape.soles.map(([bone, at]) => ({ bone: shape.bones.indexOf(bone as string), at: at as readonly number[] }));
    const gl = this.canvas.getContext('webgl2', { antialias: true });
    if (!gl) {
      throw new Error('no WebGL');
    }
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader(shape, coat)], [gl.FRAGMENT_SHADER, fragmentShader(coat)]] as const) {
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
    const bytes = unpack(Uint8Array.from(atob(shape.data), letter => letter.charCodeAt(0)), shape.vertices);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(0, shape.vertices * 16), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bytes.subarray(shape.vertices * 16), gl.STATIC_DRAW);
    this.count = (bytes.length - shape.vertices * 16) / 2;
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, 16, 0);
    gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, 16, 6);
    gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 16, 8);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 16, 12);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
    }
    if (coat) {
      [facings(shape, bytes), coat.corners(shape, bytes)].forEach((each, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, each, gl.STATIC_DRAW);
        gl.vertexAttribPointer(4 + i, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(4 + i);
      });
    }
    gl.enable(gl.DEPTH_TEST);
    const places = new Map<string, WebGLUniformLocation | null>();
    this.place = (name) => {
      if (!places.has(name)) {
        places.set(name, gl.getUniformLocation(program, name));
      }
      return places.get(name) ?? null;
    };
  }

  /** Gives its WebGL back, as a browser only allows so many at once. It can't draw after that. */
  free (): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  draw (pose: Pose, size: number, { sizes = {}, planted = 0, lift = 0, tint = [0, 0, 0, 0], colors, above = 14, ahead = 12, close: [forward, height, across] = [0, MIDDLE, SPAN], guide = false }: Look = {}): HTMLCanvasElement {
    const { gl, canvas, matrices, world, skeleton: { shape: { bones, heads, colors: own }, parent: parents, inOrder } } = this;
    if (canvas.width !== size) {
      canvas.width = canvas.height = size;
    }
    for (const i of inOrder) {
      const side = sideOf(bones[i]) === 'L' ? -1 : 1;
      const [x, y, z] = [pose[i * 3], pose[i * 3 + 1] * side, pose[i * 3 + 2] * side].map(d => d * RAD);
      const s = Math.max(1e-4, sizes[bareOf(bones[i])] ?? 1);
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
      const parent = parents[i];
      const from = parent < 0 ? [0, 0, 0] : heads[parent];
      const m = [
        cz * cy * s, sz * cy * s, -sy * s, 0,
        (cz * sy * sx - sz * cx) * s, (sz * sy * sx + cz * cx) * s, cy * sx * s, 0,
        (cz * sy * cx + sz * sx) * s, (sz * sy * cx - cz * sx) * s, cy * cx * s, 0,
        heads[i][0] - from[0], heads[i][1] - from[1], heads[i][2] - from[2], 1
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
    for (let i = 0; i < bones.length; i++) { // from where each vertex rests
      for (let row = 0; row < 4; row++) {
        const o = i * 16;
        for (let col = 0; col < 3; col++) {
          matrices[o + col * 4 + row] = world[o + col * 4 + row];
        }
        matrices[o + 12 + row] = world[o + 12 + row] - world[o + row] * heads[i][0] - world[o + 4 + row] * heads[i][1] - world[o + 8 + row] * heads[i][2];
      }
    }
    let low = 9;
    for (const { bone, at } of this.soles) {
      const o = bone * 16;
      low = Math.min(low, matrices[o + 2] * at[0] + matrices[o + 6] * at[1] + matrices[o + 10] * at[2] + matrices[o + 14]);
    }
    for (let i = 0; i < bones.length; i++) {
      matrices[i * 16 + 14] += lift - (low - 0.008) * planted;
    }
    gl.viewport(0, 0, size, size);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const [ca, sa, ce, se] = [Math.cos(ahead * RAD), Math.sin(ahead * RAD), Math.cos(above * RAD), Math.sin(above * RAD)];
    gl.uniform3f(this.place('right'), -sa, ca, 0);
    gl.uniform3f(this.place('up'), -se * ca, -se * sa, ce);
    gl.uniform3f(this.place('back'), ce * ca, ce * sa, se);
    gl.uniform3f(this.place('middle'), 0, forward, height);
    gl.uniform1f(this.place('span'), across);
    gl.uniformMatrix4fv(this.place('bones'), false, matrices);
    gl.uniform3fv(this.place('colors'), Object.entries(own).flatMap(([name, color]) => [1, 3, 5].map(at => parseInt((colors?.[name] ?? color).slice(at, at + 2), 16) / 255)));
    gl.uniform4fv(this.place('tint'), tint);
    gl.uniform1i(this.place('guide'), guide ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    return canvas;
  }
}
