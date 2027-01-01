import type { Box, Mover, Point } from './world.ts';

/** Small builders that the levels share. Heights are of the top, where you stand. */
export const slabs = (y: number, ...spans: [from: number, to: number][]): Box[] => spans.map(([from, to]) => ({ x: from, y: y - 0.6, w: to - from, h: 0.6 }));
export const pads = (y: number, seconds: number, wide: number, ...at: number[]): Box[] => at.map((x) => ({ x, y: y - 0.8, w: wide, h: 0.8, sinks: seconds }));
export const brambles = (y: number, ...at: number[]): Box[] => at.map((x) => ({ x, y, w: 2, h: 1 }));
/** In water, with its surface at y */
export const rocks = (y: number, wide: number, ...at: number[]): Box[] => at.map((x) => ({ x, y: y - 1, w: wide, h: 1.5 }));
export const fence = (x: number, y: number): Box => ({ x, y, w: 0.6, h: 1.3 });
export const flat = (from: number, to: number, y = 0): Point[] => [[from, y], [to, y]];
export const sheep = (x: number, y: number, phase: number): Mover => ({ x, y, w: 1.8, h: 1.3, dx: 3, dy: 0, period: 5, phase, of: 'sheep' });
export const duck = (x: number, y: number, phase: number): Mover => ({ x, y, w: 1.8, h: 1.1, dx: 4, dy: 0.6, period: 3.4, phase });
/** Walls at both ends, so there's no way back and nowhere past the den */
export const ends = (den: number): Box[] => [{ x: -1, y: -100, w: 2, h: 400 }, { x: den + 30, y: -100, w: 3, h: 400 }];
