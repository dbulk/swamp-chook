import { drawEgg } from './egg.ts';
import { furry, type Coat } from './fur.ts';
import { Model, type Look, type Pose } from './model.ts';
import { disc } from './paint.ts';
import { seeded } from './random.ts';
import { Grass } from './reeds.ts';
import type { Cast } from './robber.ts';

const PANELS = 0.8; // seconds from one coming in to the next
const WORDS = 0.3; // and from the last to the title
const ARRIVE = 0.22; // that each takes to

const PAGE = { wide: 1600, high: 1000 }; // everything on it is measured in these, and it's fitted to the box
const UPRIGHT = { wide: 1000, edge: 44, gap: 24, line: 74 }; // the page for a box that's taller than it's wide, and as high as it needs to be
const PAPER = '#f6e3bd';
const INK = '#14172b';
const LINES = { from: 628, most: 540, foot: 930 }; // where the fact starts, how wide the title can be, and the last line of both
export type Box = readonly [x: number, y: number, wide: number, high: number];
type Paint = (wide: number, high: number) => void;
/** Where it is, what paints it, and how much of it an upright page has room for, if not all of it */
type Panel = readonly [Box, Paint, (readonly [top: number, high: number])?];
interface Layout { upright: boolean; high: number; scale: number; places: readonly Box[]; words: number; fact: readonly string[] }

const eased = (t: number): number => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;

const FONT = 'Swamp Chook Jost'; // a name of its own, as the whole page shares them
/** Fetches the lettering. Until it's here, or if it never is, the words are in a plain font. */
async function letter (title: string, fact: string): Promise<void> {
  const faces = [
    [800, 'U+0000-00FF', new URL('./fonts/jost-latin-800.woff2', import.meta.url)],
    [800, 'U+0100-02FF', new URL('./fonts/jost-latin-ext-800.woff2', import.meta.url)], // for macrons
    [400, 'U+0000-00FF', new URL('./fonts/jost-latin-400.woff2', import.meta.url)],
    [400, 'U+0100-02FF', new URL('./fonts/jost-latin-ext-400.woff2', import.meta.url)]
  ] as const;
  if (![...document.fonts].some(({ family }) => family.includes(FONT))) {
    faces.forEach(([weight, unicodeRange, url]) => { document.fonts.add(new FontFace(FONT, `url("${url.href}")`, { weight: String(weight), unicodeRange })); });
  }
  await Promise.all([document.fonts.load(`800 20px "${FONT}"`, title), document.fonts.load(`400 20px "${FONT}"`, fact)]);
}

/** A chapter's card: a page of a comic that introduces the thief. Each thief's is a file of its own. See them at ?card=possum and so on, with `npm start`. */
export abstract class Card {
  abstract readonly chapter: number;
  abstract readonly title: string;
  /** In lines, as they're shown. Its sources are in the level's notes. */
  abstract readonly fact: readonly string[];
  /** Who they are and how their coat is painted, for a card that draws the model */
  protected readonly cast?: Cast;
  protected readonly coat?: Coat;
  /** In the order they come in. Each is painted from its own top left corner, and in the page's measure. */
  protected abstract readonly panels: readonly Panel[];
  protected c!: CanvasRenderingContext2D; // what's being painted on
  private model: Model | undefined; // only while they're being painted
  private lawn: Grass | undefined;
  private readonly pictures: HTMLCanvasElement[] = [];
  private paintedFor: Layout | undefined;
  private paintedAt = 0; // the scale of the one being painted
  private readonly ruler = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;

  /** @param lawn grass that's already drawn, if there is some */
  constructor (lawn?: Grass) {
    this.lawn = lawn;
    void Promise.resolve().then(() => letter(this.title, this.fact.join(''))).catch(() => { }); // once it has its title
  }

  /** What it says, for those who can't see it */
  get words (): string {
    return `Chapter ${this.chapter}: ${this.title}. ${this.fact.join(' ')}`;
  }

  protected get grass (): Grass {
    return this.lawn ??= new Grass();
  }

  /** Whether all of it is painted */
  get ready (): boolean {
    return this.pictures.length === this.panels.length;
  }

  /** The page, as it suits the box */
  private layout (wide: number, high: number): Layout {
    const { panels, fact } = this;
    if (high < wide * 1.1) {
      return { upright: false, high: PAGE.high, scale: Math.min(wide / PAGE.wide, high / PAGE.high), places: panels.map(([box]) => box), words: 826, fact };
    }
    const { edge, gap, line } = UPRIGHT;
    const across = UPRIGHT.wide - edge * 2;
    const shape = ([[, , w, h],, crop]: Panel): number => (crop?.[1] ?? h) / w;
    const row = panels.slice(0, -1); // side by side over the last, which is the largest
    const each = (across - gap * (row.length - 1)) / Math.max(1, row.length);
    const tall = row.length ? Math.max(...row.map(shape)) * each : -gap;
    const last = edge + tall + gap;
    const places = [...row.map((_, i): Box => [edge + i * (each + gap), edge, each, tall]), [edge, last, across, shape(panels[row.length]) * across] as const];
    const words = last + places[row.length][3] + 74;
    const lines = fact.flatMap(sentence => this.wrapped(sentence, across));
    const page = words + 138 + lines.length * line + edge;
    return { upright: true, high: page, scale: Math.min(wide / UPRIGHT.wide, high / page), places, words, fact: lines };
  }

  private wrapped (sentence: string, most: number): string[] {
    this.ruler.font = `400 60px "${FONT}", system-ui, sans-serif`;
    const lines: string[] = [];
    for (const word of sentence.split(' ')) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && this.ruler.measureText(longer).width <= most) {
        lines[lines.length - 1] = longer;
      } else {
        lines.push(word);
      }
    }
    return lines;
  }

  /** Paints one more panel, if any are left. Together they take about a third of a second, so do it while nothing is moving. */
  prepare (wide: number, high: number): void {
    const layout = this.layout(wide, high);
    if (layout.upright !== this.paintedFor?.upright || layout.scale > this.paintedFor.scale * 1.2) { // smaller, or a little larger, and the old ones will do
      this.pictures.length = 0;
      this.paintedFor = layout;
    }
    if (this.ready) {
      return;
    }
    const at = this.pictures.length;
    const [[, , across, down], paint] = this.panels[at];
    this.paintedAt = this.paintedFor.scale * this.paintedFor.places[at][2] / across;
    const made = document.createElement('canvas');
    made.width = Math.max(1, Math.round(across * this.paintedAt));
    made.height = Math.max(1, Math.round(down * this.paintedAt));
    this.c = made.getContext('2d') as CanvasRenderingContext2D;
    this.c.scale(this.paintedAt, this.paintedAt);
    paint(across, down);
    this.pictures.push(made);
    if (this.ready) {
      this.free();
    }
  }

  free (): void {
    this.model?.free();
    this.model = undefined;
    this.lawn = undefined;
  }

  /** @param time seconds since it began to come in */
  draw (c: CanvasRenderingContext2D, wide: number, high: number, time: number): void {
    do {
      this.prepare(wide, high);
    } while (!this.ready);
    this.c = c;
    c.save();
    c.fillStyle = PAPER;
    c.fillRect(0, 0, wide, high);
    const layout = this.layout(wide, high);
    const { scale } = layout;
    c.translate((wide - (layout.upright ? UPRIGHT : PAGE).wide * scale) / 2, (high - layout.high * scale) / 2);
    c.scale(scale, scale);
    layout.places.forEach((box, i) => { this.panel(box, eased((time - i * PANELS) / ARRIVE), this.pictures[i], layout.upright ? (this.panels[i][2]?.[0] ?? 0) * this.pictures[i].width / this.panels[i][0][2] : 0); });
    this.write(eased((time - (this.panels.length - 1) * PANELS - WORDS) / ARRIVE), layout);
    c.restore();
  }

  /** In its frame, as it comes in
   * @param top how far down the picture to start, if it doesn't all fit */
  private panel ([x, y, wide, high]: Box, here: number, picture: HTMLCanvasElement, top = 0): void {
    if (here <= 0) {
      return;
    }
    const { c } = this;
    c.save();
    c.globalAlpha = here;
    c.translate(x, y + 26 * (1 - here));
    const each = picture.width / wide; // its own pixels for each of the page's
    c.drawImage(picture, 0, top, picture.width, Math.min(high * each, picture.height - top), 0, 0, wide, high);
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.strokeRect(0, 0, wide, high);
    c.restore();
  }

  /** Draws the thief in a square
   * @param x its middle */
  protected put (pose: Pose, x: number, y: number, size: number, look: Look, coat?: Partial<Coat>): void {
    const { cast, coat: usual } = this;
    if (!cast || !usual) {
      return;
    }
    const { skeleton, sizes, colors } = cast;
    this.model ??= new Model(skeleton);
    const sharp = Math.min(2048, Math.max(640, Math.ceil(size * this.paintedAt * 1.5 / 64) * 64));
    const full: Look = { sizes: sizes(1, { egg: true, mouth: true }), planted: 1, colors, ...look };
    this.c.drawImage(furry(this.model, pose, sharp, full, { ...usual, ...coat }), x - size / 2, y - size / 2, size, size);
  }

  /** Near enough to see more speckles, and the light going round it */
  protected egg (x: number, y: number, size: number): void {
    const { c } = this;
    const random = seeded(19);
    drawEgg(c, x, y, size, 0.22);
    c.save();
    c.beginPath();
    c.ellipse(x, y, size * 0.8, size, 0.22, 0, Math.PI * 2);
    c.clip();
    for (let i = 0; i < 90; i++) {
      disc(c, ['#5a382090', '#7d573880', '#a5805570'][i % 3], x + (random() - 0.5) * size * 1.7, y + (random() - 0.5) * size * 2, size * (0.011 + random() * 0.029), size * (0.011 + random() * 0.022));
    }
    const shade = c.createRadialGradient(x - size * 0.3, y - size * 0.4, size * 0.2, x, y, size * 1.1);
    shade.addColorStop(0, 'rgb(255 248 220 / 0.35)');
    shade.addColorStop(0.45, 'rgb(255 248 220 / 0)');
    shade.addColorStop(1, 'rgb(90 50 30 / 0.5)');
    c.fillStyle = shade;
    c.fillRect(x - size, y - size, size * 2, size * 2);
    c.restore();
  }

  /** The title, as large as fits, and the fact */
  private write (here: number, { upright, words, fact }: Layout): void {
    const { c, chapter, title } = this;
    c.globalAlpha = here;
    c.fillStyle = INK;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    const write = (text: string, x: number, y: number, font: string, spacing = 0): void => {
      c.font = `${font} "${FONT}", system-ui, sans-serif`;
      c.letterSpacing = `${spacing}px`;
      c.fillText(text, x, y);
    };
    write(`CHAPTER ${chapter}`, 48, words, `400 ${upright ? 44 : 36}px`, 9);
    c.letterSpacing = '0px';
    c.font = `800 112px "${FONT}", system-ui, sans-serif`;
    write(title, 44, words + 106, `800 ${Math.min(112, 112 * (upright ? UPRIGHT.wide - 88 : LINES.most) / c.measureText(title).width)}px`);
    if (upright) {
      fact.forEach((line, i) => { write(line, 48, words + 138 + (i + 0.85) * UPRIGHT.line, '400 60px'); });
      return;
    }
    c.letterSpacing = '0px';
    c.font = `400 46px "${FONT}", system-ui, sans-serif`;
    const size = Math.min(46, 46 * (PAGE.wide - 44 - LINES.from) / Math.max(...fact.map(line => c.measureText(line).width)));
    fact.forEach((line, i) => { write(line, LINES.from, LINES.foot - (fact.length - 1 - i) * 58, `400 ${size}px`); });
  }
}
