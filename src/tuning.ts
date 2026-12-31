/** Everything that affects feel. Lengths are in blocks (the bird is about one wide), times in seconds. */
export const SLIDERS = {
  Practice: {
    gameSpeed: [1, 0.3, 1, 0.05, 'slow motion, to feel what mastery is like. Below 1 a run does not count'],
    showGold: [0, 0, 1, 1, '1 = flash gold at the moment to pull up'],
    showExpert: [1, 0, 1, 1, '1 = the expert ghost, on the test stretch']
  },
  Running: {
    walkSpeed: [6, 1, 15, 0.1, 'top speed without run held'],
    runSpeed: [15, 4, 30, 0.1, 'top speed with run held'],
    alwaysRun: [0, 0, 1, 1, '1 = no need to hold run'],
    accel: [20, 2, 100, 0.5, 'speeding up'],
    friction: [16, 0, 100, 0.5, 'slowing down with nothing held'],
    skid: [67, 5, 200, 1, 'slowing down when turning back'],
    overspeedDrag: [10, 0, 40, 0.1, 'how fast speed above the top is lost on the ground'],
    slopePull: [22, 0, 80, 0.5, 'how much hills slow and speed you'],
    crestLaunch: [5, 0, 30, 0.1, 'lower = leaves the ground more easily at a crest']
  },
  Jumping: {
    jumpHeight: [3.4, 1, 10, 0.05, 'a held jump from standing'],
    speedJump: [1.4, 0, 6, 0.05, 'extra height at top speed'],
    gravityUp: [52, 10, 150, 1, 'while rising'],
    gravityDown: [80, 10, 200, 1, 'while falling'],
    maxFall: [30.5, 5, 60, 0.5, 'fastest fall'],
    jumpCut: [0.4, 0, 1, 0.01, 'rise kept on letting go early'],
    hangSpeed: [4, 0, 15, 0.1, 'how long the hang at the top lasts'],
    hangGravity: [0.5, 0.05, 1, 0.01, 'share of gravity at the top'],
    airAccel: [26, 0, 100, 0.5, 'steering in the air'],
    airOverspeed: [10, 0, 40, 0.5, 'the same in the air with wings folded'],
    airBrake: [34, 0, 150, 0.5, 'pulling back in the air'],
    flutterFall: [9, 1, 30, 0.1, 'fall speed when flapping without a run-up'],
    bounceHeight: [3.5, 0.5, 12, 0.1, 'off a bouncy thing'],
    bounceHeld: [6, 0.5, 16, 0.1, 'the same with jump held']
  },
  Forgiveness: {
    coyote: [0.09, 0, 0.3, 0.005, 'can still jump after leaving a ledge'],
    buffer: [0.11, 0, 0.3, 0.005, 'a press before landing still counts'],
    ledgeNudge: [0.45, 0, 1.2, 0.01, 'just missing a ledge still gets you up'],
    cornerNudge: [0.4, 0, 0.8, 0.01, 'clipping a corner overhead slides you round']
  },
  'Taking off': {
    runupTime: [0.8, 0, 3, 0.05, 'time at top speed to fill the meter'],
    runupShare: [0.93, 0.5, 1, 0.01, 'how close to top speed counts'],
    runupDrain: [0.5, 0.05, 3, 0.05, 'time for it to empty'],
    climbTime: [0.75, 0, 3, 0.05, 'how long a take-off climbs while held'],
    climbSpeed: [13, 2, 30, 0.5, 'how fast it climbs']
  },
  Flying: {
    flyGravity: [30, 5, 90, 0.5, 'speed gained diving and lost climbing'],
    flyDrag: [0.014, 0, 0.06, 0.001, 'speed always being lost'],
    flyMax: [30, 10, 60, 0.5, 'fastest dive'],
    glideAngle: [12, 0, 30, 0.5, 'sink with nothing held, degrees'],
    diveAngle: [48, 10, 85, 1, 'steepest dive'],
    pullAngle: [20, 10, 85, 1, 'steepest climb'],
    diveTurn: [190, 20, 600, 5, 'how fast the nose drops, degrees a second'],
    pullTurn: [230, 20, 600, 5, 'how fast it comes up'],
    pullDrag: [0.005, 0, 0.1, 0.001, 'extra speed lost while pulling up'],
    stallSpeed: [6, 1, 20, 0.1, 'slower than this and it stalls'],
    stallEnd: [11, 1, 25, 0.1, 'speed needed to come out of a stall, with down held'],
    pullBoost: [10, 0, 15, 0.1, 'speed from pulling out while it is ripe'],
    boostDepth: [2, 0.5, 15, 0.1, 'how far down a dive is ripe, when the bird turns gold'],
    boostWindow: [0.1, 0.02, 1, 0.01, 'how long it stays ripe'],
    boostMiss: [0, 0, 1, 0.01, 'share of the boost for pulling early or late'],
    pullTime: [1.2, 0.05, 2, 0.01, 'how long one press of up pulls for']
  },
  Landing: {
    hardLanding: [11, 1, 40, 0.5, 'hitting harder than this after flying is sloppy'],
    cleanMeter: [0.3, 0, 1, 0.05, 'run-up you have back after a clean landing'],
    hardKeep: [0.35, 0, 1, 0.01, 'speed kept after a sloppy one']
  },
  Camera: {
    zoom: [29, 12, 60, 1, 'blocks across the screen'],
    zoomSpeed: [0.6, 0, 2, 0.05, 'how much speed zooms it out'],
    lookAhead: [0.32, 0, 1, 0.01, 'seconds ahead it looks'],
    camX: [5, 1, 30, 0.5, 'how tightly it follows across'],
    camY: [6, 1, 30, 0.5, 'how tightly it follows up and down']
  }
} as const satisfies Record<string, Record<string, readonly [number, number, number, number, string]>>;

type Groups = typeof SLIDERS;
type KeyOf<T> = T extends unknown ? keyof T : never;
export type Tuning = Record<KeyOf<Groups[keyof Groups]>, number>;

export function defaults (): Tuning {
  const all: Record<string, number> = {};
  for (const group of Object.values(SLIDERS)) {
    for (const [name, spec] of Object.entries(group)) {
      all[name] = spec[0];
    }
  }
  return all as Tuning;
}
