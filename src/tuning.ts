/** Everything that affects feel. Lengths are in blocks (the bird is about one wide), times in seconds. */
export const SLIDERS = {
  Practice: {
    gameSpeed: [1, 0.3, 1, 0.05, 'slow motion, to feel what mastery is like. Below 1 a run does not count'],
    showGold: [0, 0, 1, 1, '1 = flash gold at the moment to pull up, or to skip on water'],
    showExpert: [1, 0, 1, 1, '1 = the expert ghost, on the test stretch']
  },
  Running: {
    runSpeed: [15, 4, 30, 0.1, 'top speed with run held'],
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
    flyMax: [40, 10, 60, 0.5, 'fastest dive'],
    glideAngle: [12, 0, 30, 0.5, 'sink with nothing held, degrees'],
    diveAngle: [48, 10, 85, 1, 'steepest dive'],
    pullAngle: [20, 10, 85, 1, 'steepest climb'],
    diveTurn: [190, 20, 600, 5, 'how fast the nose drops, degrees a second'],
    pullTurn: [230, 20, 600, 5, 'how fast it comes up'],
    pullDrag: [0.005, 0, 0.1, 0.001, 'extra speed lost while pulling up'],
    stallSpeed: [6, 1, 20, 0.1, 'slower than this and it stalls'],
    stallEnd: [11, 1, 25, 0.1, 'speed needed to come out of a stall, with down held'],
    pullBoost: [18, 0, 30, 0.1, 'speed from pulling out at the perfect moment'],
    boostDepth: [2, 0.5, 15, 0.1, 'how far down a dive is ripe, when the bird turns gold'],
    boostAt: [0.05, 0, 0.3, 0.005, 'the perfect moment to pull up, this long after a dive is deep enough'],
    boostSoft: [0.035, 0.005, 0.3, 0.005, 'this far off, early or late, gets half the boost. Nearer gets much more'],
    pullTime: [1.2, 0.05, 2, 0.01, 'how long one press of up pulls for']
  },
  Ice: {
    iceDrag: [3, 0, 40, 0.1, 'how fast speed above the top is lost'],
    iceFriction: [3, 0, 100, 0.5, 'slowing down with nothing held'],
    iceSkid: [25, 5, 200, 1, 'slowing down when turning back']
  },
  Geysers: {
    ventPress: [0.25, 0, 1, 0.01, 'how long before reaching one a press still counts'],
    ventBoost: [8, 0, 30, 0.5, 'speed from riding one just as it goes off'],
    ventSoft: [0.15, 0.01, 1, 0.01, 'this long after that, you get half of it'],
    ventHop: [3, 0, 10, 0.1, 'how high it knocks you without a press']
  },
  Landing: {
    hardLanding: [11, 1, 40, 0.5, 'hitting harder than this after flying is sloppy'],
    cleanMeter: [1, 0, 1, 0.05, 'run-up you have back after a clean landing. With 1 you can take off again at once'],
    hardKeep: [0.1, 0, 1, 0.01, 'speed kept after a sloppy one']
  },
  Thief: {
    headStart: [9, 0, 100, 1, 'blocks ahead it starts, in sight'],
    bolt: [25, 0, 100, 1, 'blocks it gains by bolting at the start'],
    boltFor: [5, 0.5, 20, 0.5, 'seconds that lasts'],
    thieves: [1, 0.5, 2, 0.01, 'how quick they all are. Each level sets its own from there'],
    moods: [0.12, 0, 0.5, 0.01, 'how much quicker or slower it goes by chance'],
    moodLasts: [3, 0.5, 20, 0.5, 'about how many seconds before that changes'],
    hills: [0.4, 0, 1, 0.05, 'how much going uphill slows it'],
    wary: [0.5, 0, 1, 0.05, 'how often it takes the way furthest from you, and not just any'],
    jinkNear: [2.5, 0, 20, 0.5, 'how close you get before it dodges'],
    jinkSoon: [0.3, 0, 2, 0.05, 'seconds ahead it sees you coming, so it dodges sooner if you are quick'],
    tell: [0.12, 0, 1, 0.01, 'how long it crouches first'],
    jinkRest: [1.8, 0, 10, 0.1, 'about how long before it can dodge again'],
    spooked: [9, 0, 40, 0.5, 'how close you get on its way before it changes to another'],
    settle: [1.4, 0, 10, 0.1, 'time before it can change again']
  },
  Water: {
    skimSpeed: [8, 1, 20, 0.1, 'slower than this and it settles into a paddle'],
    skimDrag: [0.8, 0, 4, 0.05, 'how quickly a skim runs out'],
    skipWindow: [0.1, 0.01, 0.3, 0.005, 'how far either side of touching down a press still skips'],
    skipSoft: [0.025, 0.005, 0.3, 0.005, 'this far off, early or late, is halfway between the best skip and the worst'],
    skipRest: [0.25, 0, 1, 0.01, 'presses closer together than this are mashing, and do nothing'],
    skipHeight: [1.2, 0.2, 5, 0.05, 'a skip at running speed. Slower is lower'],
    skipGravity: [30, 10, 100, 1, 'lower = skips and flaps hang longer'],
    skipBest: [1.08, 0.5, 1.5, 0.01, 'what a perfect skip does to your speed. Over 1 is quicker'],
    skipTop: [20, 5, 40, 0.5, 'the fastest that skips can make you. Above it a perfect one only holds your speed'],
    skipWorst: [0.84, 0.3, 1, 0.01, 'and what the sloppiest one does'],
    skipMiss: [0.75, 0, 1, 0.01, 'share kept when a press is late'],
    skipLand: [3, 0, 20, 0.5, 'speed a perfect first skip adds, however it came to the water'],
    skipGlide: [7, 0, 20, 0.5, 'the same after gliding in, which is harder'],
    splashHard: [10, 1, 40, 0.5, 'coming down harder than this is no glide, and puts it under without a skip'],
    dunkTime: [0.6, 0, 3, 0.05, 'how long it stays under'],
    dunkKeep: [0.15, 0, 1, 0.01, 'speed kept going under'],
    swimSpeed: [4.5, 0.5, 15, 0.1, 'paddling'],
    swimAccel: [10, 1, 60, 0.5, 'speeding up and slowing down while paddling'],
    glassKeep: [0.06, 0, 0.3, 0.01, 'how much more of its speed a skip keeps on smooth water'],
    glassTop: [26, 5, 40, 0.5, 'the fastest that skips can make you there'],
    surf: [24, 0, 80, 1, 'how hard the front of a swell pushes a paddling bird'],
    flapHeight: [1.1, 0, 5, 0.05, 'the feeble flap out of the water'],
    sharkStreak: [4, 1, 20, 1, 'good skips in a row that bring the shark'],
    sharkGood: [0.045, 0.005, 0.1, 0.005, 'how close to the moment a skip has to be to get away from it'],
    sharkWave: [6, 0, 20, 0.5, 'speed its wave gives you once you have out-skipped it'],
    sharkThrow: [12, 0, 30, 0.5, 'how hard it throws you back']
  },
  Look: {
    size: [1.4, 0.6, 4, 0.05, 'how many blocks long she is drawn. What she bumps into stays the same'],
    thief: [1.9, 0.6, 4, 0.05, 'the same for the stoat, from his nose to his rump'],
    bold: [1, 0, 1.5, 0.05, '0 = real proportions, higher = bigger heads, eyes, feet and wings']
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
