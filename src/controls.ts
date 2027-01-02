import type { Input } from './bird.ts';

const KEYS: Partial<Record<string, keyof Input>> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyK: 'jump'
};
const PAUSE = 9; // buttons on a gamepad
const RESTART = 8;

/** The keyboard and a gamepad, as what the bird is asked to do */
export class Controls {
  private readonly held = new Set<string>();
  private readonly tapped = new Set<keyof Input>(); // so a tap shorter than a frame isn't lost
  private pad: Partial<Input> = {};
  private padButtons = { pause: false, restart: false, jump: false };

  /** Whether the key is one that plays */
  down (code: string, repeat: boolean): boolean {
    const action = KEYS[code];
    if (action === undefined) {
      return false;
    }
    this.held.add(code); // a repeat too, as it may have been held since before a pause
    if (!repeat) {
      this.tapped.add(action);
    }
    return true;
  }

  up (code: string): void {
    this.held.delete(code);
  }

  /** Lets go of everything, as nobody hears of a key let go while the window is away */
  clear (): void {
    this.held.clear();
    this.tapped.clear();
    this.pad = {};
  }

  /** Once a frame, as gamepads are only read by asking. Says which buttons for the game itself were just pressed. */
  poll (): { pause: boolean, restart: boolean, jump: boolean } {
    const pad = navigator.getGamepads?.().find(found => found?.connected);
    const on = (...buttons: number[]): boolean => buttons.some(i => pad?.buttons[i]?.pressed);
    const [x = 0, y = 0] = pad?.axes ?? [];
    this.pad = {
      left: x < -0.4 || on(14), right: x > 0.4 || on(15), up: y < -0.5 || on(12), down: y > 0.5 || on(13),
      jump: on(0, 1)
    };
    const before = this.padButtons;
    this.padButtons = { pause: on(PAUSE), restart: on(RESTART), jump: on(0, 1) };
    const pressed = (button: keyof typeof before): boolean => this.padButtons[button] && !before[button];
    return { pause: pressed('pause'), restart: pressed('restart'), jump: pressed('jump') };
  }

  read (): Input {
    const is = (action: keyof Input): boolean =>
      this.tapped.has(action) || this.pad[action] === true || [...this.held].some(code => KEYS[code] === action);
    const input = { left: is('left'), right: is('right'), up: is('up'), down: is('down'), jump: is('jump') };
    this.tapped.clear();
    return input;
  }
}
