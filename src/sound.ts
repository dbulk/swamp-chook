import type { Volume } from '@dbulk/game-shell';
import type { Happening } from './bird.ts';
import type { Cue } from './opening.ts';

interface Tone { type: OscillatorType, from: number, to: number, seconds: number, loud: number }
interface Hiss { pitch: number, seconds: number, loud: number, swells?: boolean } // or it's loudest at once

const SQUAWK: Tone = { type: 'sawtooth', from: 620, to: 300, seconds: 0.16, loud: 0.1 };
const THUD: Tone = { type: 'sine', from: 120, to: 40, seconds: 0.2, loud: 0.5 };

const SOUNDS: Partial<Record<Happening | Cue, { tones?: Tone[], hiss?: Hiss }>> = {
  jump: { tones: [{ type: 'triangle', from: 260, to: 420, seconds: 0.09, loud: 0.12 }] },
  bounce: { tones: [{ type: 'triangle', from: 200, to: 620, seconds: 0.16, loud: 0.2 }] },
  takeoff: { hiss: { pitch: 700, seconds: 0.12, loud: 0.25 } },
  boost: { tones: [{ type: 'sine', from: 170, to: 45, seconds: 0.28, loud: 0.6 }], hiss: { pitch: 1800, seconds: 0.09, loud: 0.5 } },
  jink: { tones: [{ type: 'triangle', from: 900, to: 1500, seconds: 0.09, loud: 0.12 }] },
  caught: { tones: [{ type: 'triangle', from: 440, to: 880, seconds: 0.35, loud: 0.3 }, { type: 'triangle', from: 660, to: 1320, seconds: 0.35, loud: 0.2 }] },
  escaped: { tones: [{ type: 'sawtooth', from: 320, to: 110, seconds: 0.5, loud: 0.12 }] },
  skim: { hiss: { pitch: 2400, seconds: 0.12, loud: 0.12 } },
  skip: { tones: [{ type: 'sine', from: 420, to: 980, seconds: 0.07, loud: 0.25 }], hiss: { pitch: 3000, seconds: 0.06, loud: 0.2 } },
  fluff: { tones: [SQUAWK], hiss: { pitch: 900, seconds: 0.15, loud: 0.2 } },
  splash: { hiss: { pitch: 1100, seconds: 0.18, loud: 0.15 } },
  dunk: { tones: [{ type: 'sine', from: 300, to: 60, seconds: 0.22, loud: 0.5 }], hiss: { pitch: 600, seconds: 0.35, loud: 0.5 } },
  flap: { hiss: { pitch: 800, seconds: 0.1, loud: 0.15 } },
  mistimed: { tones: [SQUAWK] },
  sloppy: { tones: [THUD, SQUAWK] },
  hit: { tones: [THUD, SQUAWK] },
  shark: { tones: [{ type: 'sawtooth', from: 62, to: 40, seconds: 1.4, loud: 0.3 }, { type: 'sine', from: 58, to: 37, seconds: 1.4, loud: 0.6 }] },
  outran: { tones: [{ type: 'triangle', from: 330, to: 990, seconds: 0.25, loud: 0.25 }], hiss: { pitch: 1400, seconds: 0.5, loud: 0.5 } },
  bite: { tones: [{ type: 'sine', from: 160, to: 30, seconds: 0.4, loud: 0.8 }, SQUAWK], hiss: { pitch: 500, seconds: 0.5, loud: 0.6 } },
  fell: { tones: [THUD, SQUAWK] },
  // The opening
  chirp: { tones: [{ type: 'sine', from: 4300, to: 4100, seconds: 0.14, loud: 0.025 }] },
  reeds: { hiss: { pitch: 2600, seconds: 0.09, loud: 0.12 } },
  'breathe in': { hiss: { pitch: 900, seconds: 0.85, loud: 0.16, swells: true } },
  'breathe out': { hiss: { pitch: 480, seconds: 0.95, loud: 0.26, swells: true } },
  pinch: { tones: [{ type: 'sine', from: 520, to: 940, seconds: 0.08, loud: 0.22 }] },
  crunch: { hiss: { pitch: 3200, seconds: 0.16, loud: 0.9 }, tones: [{ type: 'square', from: 190, to: 70, seconds: 0.05, loud: 0.12 }] },
  burst: { tones: [SQUAWK, THUD], hiss: { pitch: 1000, seconds: 0.5, loud: 0.7 } }
};

/** Rough sounds made in code: wind while flying and as water nears, and one for each thing that happens */
export class Sound {
  private readonly volume: Pick<Volume, 'of'>;
  private context: AudioContext | undefined;
  private noise: AudioBuffer | undefined;
  private wind: { gain: GainNode, filter: BiquadFilterNode } | undefined;

  constructor (volume: Pick<Volume, 'of'>) {
    this.volume = volume;
  }

  /** Browsers only allow sound after a click or key press, so call this from one */
  unlock (): void {
    if (this.context === undefined) {
      this.context = new AudioContext();
      this.makeWind(this.context);
    }
    this.context.resume().catch(() => { }); // closed while the browser was still holding sound back
  }

  /** Lets go of the browser's audio when the game leaves the page. The next unlock() starts it again. */
  close (): void {
    void this.context?.close();
    this.context = undefined;
    this.wind = undefined;
  }

  /** Once a frame. `speed` is from 0 to 1, and so is `rush`, which is how close a dive or skip is to its moment. */
  blow (blowing: boolean, speed: number, rush: number): void {
    if (this.context === undefined || this.wind === undefined) {
      return;
    }
    const now = this.context.currentTime;
    const loud = blowing ? (0.03 + speed * 0.08 + rush * 0.22) * this.volume.of('effects') : 0;
    this.wind.gain.gain.setTargetAtTime(loud, now, 0.03);
    this.wind.filter.frequency.setTargetAtTime(280 + speed * 400 + rush * rush * 1500, now, 0.02);
  }

  play (event: Happening | Cue): void {
    const sound = SOUNDS[event];
    const volume = this.volume.of('effects');
    if (this.context === undefined || sound === undefined || volume === 0) {
      return;
    }
    const now = this.context.currentTime;
    for (const { type, from, to, seconds, loud } of sound.tones ?? []) {
      const oscillator = new OscillatorNode(this.context, { type, frequency: from });
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);
      oscillator.connect(this.fade(this.context, seconds, loud * volume));
      oscillator.start();
      oscillator.stop(now + seconds);
    }
    if (sound.hiss !== undefined && this.noise !== undefined) {
      const { pitch, seconds, loud, swells } = sound.hiss;
      const source = new AudioBufferSourceNode(this.context, { buffer: this.noise });
      source.connect(new BiquadFilterNode(this.context, { type: 'bandpass', frequency: pitch }))
        .connect(this.fade(this.context, seconds, loud * volume, swells));
      source.start(0, Math.random());
      source.stop(now + seconds);
    }
  }

  private makeWind (context: AudioContext): void {
    const { sampleRate } = context;
    this.noise = new AudioBuffer({ length: sampleRate * 2, sampleRate });
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = new AudioBufferSourceNode(context, { buffer: this.noise, loop: true });
    const filter = new BiquadFilterNode(context, { type: 'bandpass', Q: 1.5 });
    const gain = new GainNode(context, { gain: 0 });
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
    this.wind = { gain, filter };
  }

  private fade (context: AudioContext, seconds: number, loud: number, swells = false): GainNode {
    const gain = new GainNode(context, { gain: loud });
    if (swells) {
      gain.gain.setValueAtTime(0.001, context.currentTime);
      gain.gain.linearRampToValueAtTime(loud, context.currentTime + seconds * 0.4);
    } else {
      gain.gain.setValueAtTime(loud, context.currentTime);
    }
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
    gain.connect(context.destination);
    return gain;
  }
}
