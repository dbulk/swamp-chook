import { el, reducedMotion } from '@dbulk/game-shell';
import type { Moment, Report } from './run.ts';
import { groundAt, poolAt } from './world.ts';

const SHOW = 8; // seconds the replay lasts
const POPS: Partial<Record<string, readonly [text: string, color: string]>> = {
  hit: ['BONK!', '#ff6b5e'], bite: ['CHOMP!', '#ff6b5e'], outran: ['PHEW!', '#ffd23f'], fell: ['SPLAT!', '#ff6b5e'], dunk: ['PLOP!', '#67c7f0'], boost: ['WHOOSH!', '#ffd23f'],
  skip: ['SKIP!', '#8df0d2'], jink: ['HA HA!', '#ff9a4d'], caught: ['GOTCHA!', '#ffd23f'], escaped: ['BYE BYE!', '#ff9a4d']
};
const FAST = 26; // where the trail is hottest
const BEHIND = '#ff9a4d';

const heat = (speed: number): string => {
  const share = Math.max(0, Math.min(1, (speed - 4) / (FAST - 4)));
  return `hsl(${215 - share * 170 - (share > 0.6 ? (share - 0.6) * 60 : 0)} 95% ${58 + share * 6}%)`; // cold blue to hot orange
};
const lead = (m: Moment): number => Math.max(0, m.thiefX - m.x);

/** The most skips without touching land or sinking between them */
function longestSkip ({ marks }: Report): number {
  let most = 0;
  let row = 0;
  for (const { what } of marks) {
    row = what === 'skip' ? row + 1 : what === 'jink' ? row : 0;
    most = Math.max(most, row);
  }
  return most;
}

/** What to brag about, the best few first */
export function awards (report: Report, caught: boolean): string[] {
  const { marks, moments } = report;
  const count = (...what: string[]): number => marks.filter((mark) => what.includes(mark.what)).length;
  const top = Math.max(...moments.map((m) => m.speed));
  const closest = Math.min(...moments.map(lead));
  const [skips, boosts, oops, dodges] = [longestSkip(report), count('boost'), count('hit', 'fell', 'dunk'), count('jink')];
  return [
    !caught && closest < 15 && (closest < 1 ? '😱 You went right past it!' : `😱 ${closest.toFixed(0)} blocks away!`),
    top > 18 && `🔥 Top speed ${top.toFixed(0)}`,
    skips > 1 && `🪨 ${skips} skips in a row`,
    boosts > 0 && `💨 ${boosts} perfect ${boosts === 1 ? 'swoop' : 'swoops'}`,
    oops === 0 ? '✨ Not a feather ruffled' : `🤕 ${oops} ${oops === 1 ? 'oops' : 'oopsies'}`,
    dodges > 0 && `🙈 Dodged you ${dodges === 1 ? 'once' : `${dodges} times`}`
  ].filter((award) => award !== false).slice(0, 4);
}

/** Plays the whole chase again, small, with what happened along the way. Point at it to look at a moment. */
export function showReport (report: Report, caught: boolean): HTMLElement {
  const { course, moments, marks } = report;
  const canvas = el('canvas', { role: 'img', ariaLabel: `A replay of the chase, which lasted ${moments[moments.length - 1].time.toFixed(0)} seconds` });
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  const den = course.chase?.den ?? course.length;
  const highest = Math.max(16, ...moments.flatMap((m) => [m.y, m.thiefY])) + 4;
  const lowest = Math.min(0, ...course.ground.flat().map(([, y]) => y), ...(course.pools ?? []).map(({ y }) => y)) - 1;
  const widest = Math.max(40, ...moments.map(lead));

  const paint = (at: number, now: number): void => {
    const ratio = window.devicePixelRatio || 1;
    const wide = canvas.width = Math.round(canvas.clientWidth * ratio);
    const high = canvas.height = Math.round(canvas.clientHeight * ratio);
    const u = wide / 100; // sizes are in hundredths of the width
    const shown = Math.max(0, Math.min(moments.length - 1, Math.floor(at)));
    const me = moments[shown];
    const mapHigh = high * 0.66;
    const sx = (x: number): number => 2 * u + Math.min(1, Math.max(0, x / den)) * (wide - 5 * u);
    const sy = (y: number): number => mapHigh * (0.96 - 0.96 * (Math.max(lowest - 4, y) - lowest) / (highest - lowest));

    const sky = c.createLinearGradient(0, 0, 0, mapHigh);
    sky.addColorStop(0, '#1b1f4b');
    sky.addColorStop(1, '#7b4b8a');
    c.fillStyle = sky;
    c.fillRect(0, 0, wide, high);
    const step = wide / 260;
    for (let px = 0; px < wide; px += step) {
      const x = (px - 2 * u) / (wide - 5 * u) * den;
      const ground = groundAt(course, x);
      const top = ground ?? poolAt(course, x);
      if (top) {
        c.fillStyle = ground ? '#2c5e4a' : '#3aa0c9';
        c.fillRect(px, sy(top.y), step + 1, mapHigh - sy(top.y));
      }
    }
    c.fillStyle = '#4d8a5f';
    for (const { x, y, w, h } of course.boxes) {
      if (h < 20) {
        c.fillRect(sx(x), sy(y + h), sx(x + w) - sx(x), Math.max(0.4 * u, sy(y) - sy(y + h)));
      }
    }

    // The thief leaves dots, and the aunt a streak that gets hotter and fatter with speed
    c.fillStyle = BEHIND;
    for (let i = 0; i <= shown; i += 6) {
      c.beginPath();
      c.arc(sx(moments[i].thiefX), sy(moments[i].thiefY + 0.5), 0.2 * u, 0, Math.PI * 2);
      c.fill();
    }
    c.lineCap = 'round';
    for (let i = 1; i <= shown; i++) {
      const [a, b] = [moments[i - 1], moments[i]];
      if (Math.abs(b.x - a.x) < 5) { // not across a fall
        c.strokeStyle = heat(b.speed);
        c.lineWidth = u * (0.25 + 0.6 * Math.min(1, b.speed / FAST));
        c.beginPath();
        c.moveTo(sx(a.x), sy(a.y + 0.5));
        c.lineTo(sx(b.x), sy(b.y + 0.5));
        c.stroke();
      }
    }

    drawLead(shown, u, sx, mapHigh, high);

    const bob = Math.abs(Math.sin(now * 14)) * 0.5 * u * (shown < moments.length - 1 ? 1 : 0);
    const won = caught && shown === moments.length - 1;
    drawRunner(sx(me.thiefX), sy(me.thiefY) - bob, u, '#d95926', '#ffb27a', !won);
    drawRunner(sx(me.x), sy(me.y) - bob, u, '#4c63d2', '#ff5a47', won);
    drawPops(at, u, sx, sy, wide);
  };

  /** A hill as high as the lead, with the egg riding along the top of it */
  const drawLead = (shown: number, u: number, sx: (x: number) => number, top: number, bottom: number): void => {
    const room = bottom - top;
    const y = (m: Moment): number => bottom - room * 0.68 * lead(m) / widest;
    c.fillStyle = '#141633';
    c.fillRect(0, top, c.canvas.width, room);
    for (let i = 1; i <= shown; i++) {
      const [a, b] = [moments[i - 1], moments[i]];
      const near = 1 - Math.min(1, lead(b) / 60);
      c.fillStyle = `hsl(${265 - near * 240 < 0 ? 0 : 265 - near * 240} 85% ${48 + near * 14}%)`; // burns as you close in
      c.fillRect(Math.min(sx(a.x), sx(b.x)), y(b), Math.abs(sx(b.x) - sx(a.x)) + 1, bottom - y(b));
    }
    const m = moments[shown];
    drawEgg(sx(m.x), y(m) - 1.1 * u, u);
    write(m.x > m.thiefX + 2 ? `${(m.x - m.thiefX).toFixed(0)} ahead!` : `${lead(m).toFixed(0)} behind`, Math.max(9 * u, Math.min(c.canvas.width - 9 * u, sx(m.x))), Math.max(top + 2.4 * u, y(m) - 3 * u), 2.2 * u, '#fff');
  };

  const drawEgg = (x: number, y: number, u: number): void => {
    c.fillStyle = '#fff6dd';
    c.beginPath();
    c.ellipse(x, y, 0.75 * u, u, 0, 0, Math.PI * 2);
    c.fill();
  };

  const drawRunner = (x: number, y: number, u: number, body: string, beak: string, egg: boolean): void => {
    c.fillStyle = body;
    c.strokeStyle = '#fff';
    c.lineWidth = 0.25 * u;
    c.beginPath();
    c.ellipse(x, y - 1.1 * u, 1.3 * u, 1.1 * u, 0, 0, Math.PI * 2);
    c.stroke();
    c.fill();
    c.fillStyle = beak;
    c.beginPath();
    c.moveTo(x + 1.1 * u, y - 1.7 * u);
    c.lineTo(x + 2.2 * u, y - 1.2 * u);
    c.lineTo(x + 1.1 * u, y - 0.8 * u);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + 0.6 * u, y - 1.5 * u, 0.32 * u, 0, Math.PI * 2);
    c.fill();
    if (egg) {
      drawEgg(x, y - 3 * u, u);
    }
  };

  const write = (text: string, x: number, y: number, size: number, color: string): void => {
    c.font = `italic 900 ${size}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = size * 0.28;
    c.strokeStyle = '#15132e';
    c.strokeText(text, x, y);
    c.fillStyle = color;
    c.fillText(text, x, y);
  };

  /** Each bursts out as the replay gets to it, then shrinks to a mark. A run of skips counts up in one place. */
  const drawPops = (at: number, u: number, sx: (x: number) => number, sy: (y: number) => number, wide: number): void => {
    let skips = 0;
    marks.forEach(({ what, moment, x, y }, i) => {
      skips = what === 'skip' ? skips + 1 : 0;
      const pop = POPS[what];
      const age = (at - moment) / moments.length * SHOW; // in seconds of the replay
      if (pop === undefined || age < 0) {
        return;
      }
      const px = sx(x);
      const py = sy(y + 0.5);
      const ends = what === 'caught' || what === 'escaped';
      if (age < 0.9 || ends) {
        const next = marks[i + 1];
        if (next && at >= next.moment && !ends) {
          return; // one at a time
        }
        const size = u * (ends ? 4 : 2.6) * (age < 0.12 ? 0.4 + age * 8 : 1.1);
        c.save();
        c.translate(Math.max(11 * u, Math.min(wide - 11 * u, px)), Math.max(4 * u, py - 4.5 * u));
        c.rotate((i % 2 * 2 - 1) * 0.09);
        write(skips > 1 ? `SKIP ×${skips}!` : pop[0], 0, 0, size, pop[1]);
        c.restore();
      } else {
        c.fillStyle = pop[1];
        c.beginPath();
        c.arc(px, py, 0.55 * u, 0, Math.PI * 2);
        c.fill();
      }
    });
  };

  const last = moments.length - 1;
  let pointed = false;
  canvas.addEventListener('pointermove', (event) => {
    pointed = true;
    const { left, width } = canvas.getBoundingClientRect();
    const x = ((event.clientX - left) / width - 0.02) / 0.95 * den;
    let nearest = 0;
    moments.forEach((m, i) => { nearest = Math.abs(m.x - x) <= Math.abs(moments[nearest].x - x) ? i : nearest; });
    paint(nearest, 0);
  });
  canvas.addEventListener('pointerleave', () => { paint(last, 0); });

  let began: number | undefined;
  const play = (now: number): void => {
    began ??= now;
    if (pointed || (began !== now && !canvas.isConnected)) {
      return;
    }
    const along = reducedMotion() ? 1 : Math.min(1, (now - began) / 1000 / SHOW);
    // Run on a little past the end, for the last pop to burst
    const after = reducedMotion() ? 1 : (now - began) / 1000 - SHOW;
    paint(along < 1 ? along * last : last + Math.min(1, after) / SHOW * moments.length, now / 1000);
    if (after < 1) {
      requestAnimationFrame(play);
    }
  };
  requestAnimationFrame(play);
  return el('div', { className: 'report' }, canvas, el('div', { className: 'awards' }, ...awards(report, caught).map((award) => el('span', {}, award))));
}
