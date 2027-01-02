import type { Look, Model, Pose } from './model.ts';
import { seeded } from './random.ts';

/** How a character's coat is painted, in metres */
export interface Coat {
  colors: readonly string[]; // what's fur. The rest is left smooth
  long: number;
  flecked?: number; // how much one hair differs from the next, if not 0.26
  sheen?: readonly [number, number, number]; // what it's lit toward, if not a warm sun
  bare?: (x: number, y: number) => boolean; // what isn't after all, from 0 to 1 across the picture and down it
}

const rgb = (hex: string): number[] => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const FAR = 0.74; // how dark model.ts makes what's on the far side

function pixels (size: number, draw: (c: CanvasRenderingContext2D) => void): { canvas: HTMLCanvasElement, c: CanvasRenderingContext2D, data: Uint8ClampedArray } {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  draw(c);
  return { canvas, c, data: c.getImageData(0, 0, size, size).data };
}

/** A character with every hair painted on, for a still. It's much too slow to do as the game runs. */
export function furry (model: Model, pose: Pose, size: number, look: Look, { colors, long, flecked = 0.26, sheen = [255, 226, 170], bare }: Coat): HTMLCanvasElement {
  const random = seeded(12);
  const scale = size / (look.close?.[2] ?? 1.5); // pixels in a metre
  const { canvas, c, data } = pixels(size, (to) => { to.drawImage(model.draw(pose, size, look), 0, 0); });
  const SMALL = Math.max(24, Math.round(size / Math.max(4, scale * 0.006))); // small enough to smooth its flat faces into each other
  const guide = pixels(SMALL, (to) => {
    to.imageSmoothingQuality = 'high';
    to.drawImage(model.draw(pose, size, { ...look, guide: true }), 0, 0, SMALL, SMALL);
  }).data;
  const furs = colors.flatMap(color => [rgb(color), ...Math.max(...rgb(color)) > 60 ? [rgb(color).map(part => part * FAR)] : []]); // a darker black would be the eyes
  const at = (x: number, y: number): number => (Math.min(size - 1, Math.max(0, Math.round(y))) * size + Math.min(size - 1, Math.max(0, Math.round(x)))) * 4;
  const isFur = (i: number): boolean => data[i + 3] > 250 && furs.some(fur => Math.abs(data[i] - fur[0]) + Math.abs(data[i + 1] - fur[1]) + Math.abs(data[i + 2] - fur[2]) < 12);
  const gap = Math.max(1.5, long * scale * 0.12);
  const hairs: { x: number, y: number, dx: number, dy: number, color: string, order: number }[] = [];
  for (let gy = 0; gy < size; gy += gap) {
    for (let gx = 0; gx < size; gx += gap) {
      const [x, y] = [gx + (random() - 0.5) * gap * 2, gy + (random() - 0.5) * gap * 2];
      const i = at(x, y);
      const g = (Math.min(SMALL - 1, Math.floor(Math.max(0, y) / size * SMALL)) * SMALL + Math.min(SMALL - 1, Math.floor(Math.max(0, x) / size * SMALL))) * 4;
      if (!isFur(i) || guide[g + 3] === 0 || bare?.(x / size, y / size)) {
        continue;
      }
      const way = Math.atan2(-(guide[g + 1] / 127.5 - 1), guide[g] / 127.5 - 1) + (random() - 0.5) * 0.5;
      const much = scale * long * (0.55 + random() * 0.75);
      const [dx, dy] = [Math.cos(way) * much, Math.sin(way) * much];
      const [half, tip] = [at(x + dx / 2, y + dy / 2), at(x + dx, y + dy)];
      if ([half, tip].some(j => data[j + 3] > 0 && !isFur(j))) { // it would cover an eye, or the egg
        continue;
      }
      const lit = guide[g + 2] / 127.5 - 1; // -1 to 1
      const tone = Math.round((0.86 + 0.24 * lit + (random() - 0.5) * flecked) * 14) / 14; // only a few shades
      const pale = data[i + 2] / 255; // cream goes golden in the shade, not gray
      const color = [0, 1, 2].map(k => {
        const part = data[i + k] * (1 - Math.max(0, 1 - tone) * (1 - pale * [0.75, 0.5, 0][k]));
        return Math.round(part + (sheen[k] - part) * Math.max(0, tone - 1) * 1.6);
      });
      hairs.push({ x, y, dx, dy, color: `rgb(${color.join(' ')})`, order: -(x * dx + y * dy) / much + random() * scale * 0.01 });
    }
  }
  hairs.sort((a, b) => a.order - b.order); // the ones furthest back first, so that each lies over the next
  const thick = Math.max(0.7, long * scale * 0.07);
  for (const { x, y, dx, dy, color } of hairs) {
    const long = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [-dy / long * thick, dx / long * thick];
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + nx, y + ny);
    c.quadraticCurveTo(x + dx * 0.5 + nx * 1.6, y + dy * 0.5 + ny * 1.6, x + dx, y + dy);
    c.quadraticCurveTo(x + dx * 0.5 - nx * 0.6, y + dy * 0.5 - ny * 0.6, x - nx, y - ny);
    c.fill();
  }
  return canvas;
}
