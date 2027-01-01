# 3. Rotorua

**Checked** means a source, or a quick calculation with the game's own rules. The rest is a guess to play.

## The idea

Geysers go off on a beat you can see and hear, and pressing jump as you reach one throws you as high as the water stands. Miss the beat and you run on, no worse off.

**The moment:** the Long Row, five geysers going off one after another like a wave down the valley, and you ride all five.

## The place

- A [park beside the city centre](https://www.newzealand.com/nz/feature/kuirau-park/) has boiling mud, and has had [small eruptions for over 100 years](https://teara.govt.nz/en/node/11203).
- [Redwoods with walkways](https://www.newzealand.com/nz/feature/whakarewarewa-forest/), and [warm streams](https://en.wikipedia.org/wiki/Hakereteke_Stream).
- A [lookout north of Taupō](https://www.a-maverick.com/blog/terrific-taupo) sees the lake and mountains. It's far from Rotorua, so the last stretch squashes the journey.
- Hedgehogs are [widespread, eat eggs, and are reluctant swimmers](https://www.doc.govt.nz/nature/pests-and-threats/animal-pests/hedgehogs/). I found no source for Rotorua itself, but it's likely. Rolling along is our joke.

**Cultural weight.** Geothermal features are taonga, and the [Waitangi Tribunal](https://waitangitribunal.govt.nz/en/news/tribunal-releases-interim-report-on-draft-geothermal-strategy) says that isn't only what shows on the surface. Tūhourangi and Ngāti Wāhiao [live among them](https://www.sciencelearn.org.nz/resources/1386-restoring-rotorua-s-natural-geothermal-taonga).

- **Leave out:** Pōhutu or any real geyser, Whakarewarewa village, marae, carving, cooking and bathing pools, Wai-O-Tapu, Mokoia, Tarawera, and how Ngātoroirangi brought the fire. No pale stepped terraces, which would look like the lost Pink and White Terraces.
- **Show:** an invented valley with unnamed vents. Only "Rotorua" and "Lake Taupō" are named on screen. Have it reviewed, ideally by someone from Te Arawa.

## The minute

| Blocks | What's there | The player | The hedgehog |
|---|---|---|---|
| 0–90 | Lawn, a low fence, puffs of steam | Runs, hops the fence | Bolts from a hedge |
| 90–195 | Geysers at 150, 166 and 182 on flat grass. A clean run meets the first as it goes up | Is hopped by it, or jumps and is flung | Trots round behind the water |
| 195–285 | Redwood hill, up 10 and down, with a walkway at 13 | Closes in on the climb | Slow up, then rolls down |
| 285–380 | Two mud pits 22 wide: mud bubbles in the middle, sinking crust pads low, boardwalks at 4.5 and 9 | Bounces off a bubble, or patters over the crust | Picks a way |
| 380–455 | Warm stream: a pool 14 wide, a bank, a pool 20 wide | First skips | Slows right down |
| 455–560 | Bare steaming hill, up 12 and down 10, a geyser at the foot | Rides to the top, or runs | Slow, then rolls away |
| 560–745 | **The Long Row:** geysers at 575, 615, 655, 695 and 735, mud pits 8 wide between | Rides the wave, or jumps the pits | Boardwalk at 6.5, or the ground |
| 745–840 | Pine hill, up 15, a last geyser at 760, and at the top the whole lake | Rides over its head, or chases it up | Slowest here, and rolls back at you. Den: a log at the lookout |

**The first skip.** A running jump goes 12, so at the 14 pool it comes down just short, and pressing jump again, as anyone would, is a skip. The 20 pool needs a jump and one good skip. Running in and never pressing costs about 1 s on the first and 2 s on the second (checked).

## Three ways through

- **New:** gets surprised upward, falls in the mud. Wins after a few tries, on a hill or in a pool.
- **Decent:** rides three or four geysers. Catches it in the Long Row or on the last hill.
- **Mastered:** swoops between rides, and catches it around the stream.

**Reading the beat wins it.** Without it, a clean runner still beats a slow hedgehog. Riding averages about 17, against 15 for running, and rough swoops between rides about 22 (checked).

## The thief

**It's a ball, so the land decides its speed, not you.** You always gain uphill and in water, and it always gets away downhill.

- **Pace:** hills count double (0.8, not 0.4), up and down. Water: 0.75.
- **Dodge:** it curls for 0.5 s. On the flat it nearly stops, so you shoot past. Uphill it rolls back towards you at half speed. Downhill it keeps its pace. From below, a bounce 2 high.
- **Forks:** 205–280 (ground, 13), 290–380 (0, 4.5, 9), 575–740 (ground, 6.5).
- **Speed: 15.0,** which isn't comparable with the stoat's 14.4, as hills and water take some back. The whole level takes it about 56.0 s, against 56.3. Ignoring obstacles, someone who only runs draws level on 58% of tries, against 70% (checked).

## New pieces

### The vent

Geysers and mud bubbles: `{ x, w, y, high, period, tell, on, phase }`, timed by the run's clock, as movers are.

- Each period: **tell** (it swells and hisses), **on**, then quiet. While on, it sinks steadily from `high` to a third of that.
- **Jump pressed up to 0.25 s before touching the column, or inside it:** throws you to the height it stands at, at least 3 up, wings ready with no run-up. Forward speed is kept.
- **No press:** on foot, a hop of 3. In the air, nothing, so holding jump can't carry you down the row.
- Once per vent until you leave the column. Never hurts.
- **On the beat:** also adds speed, `8 / (1 + (late / 0.15)²)`, with `late` the seconds since it went up. Tune this first.

| | high | wide | period | tell | on |
|---|---|---|---|---|---|
| Geyser | 18 | 4 | 4 | 0.8 | 1.6 |
| Mud bubble | 5 | 3 | 2 | 0.5 | 0.8 |

**Always a fair choice.** The tell lasts as long as running 12 blocks, and vents come into view about twice that far off. So 12 blocks out there's one rule: *swelling or still tall, go; sagging or quiet, run past*. It's right at every point in the cycle, and 40% of arrivals can ride (checked). The rest have a clear low way. Bubbles are too quick to plan for, so the crust is always there.

**Phases.** The first geyser goes up at 9.7 s, and a clean run gets there at 10.0. In the Long Row each goes up 1.82 s after the last, a wave moving at 22. A swooping player can stay with it for all five, a plain glider for about three, and a runner one or two (checked with jump held and no bonus, so play it).

Punakaiki's blowholes could use it.

### Two thief settings

`hills` for each kind of thief, and dodges that can see the slope. The falcon's climb could use both.

Mud needs no rule: it's a gap, with mud drawn over the fall.

## Look and sound

- Cold early morning, steam in low sun, yellow and rust ground, dark pines. Then it opens out to blue, with snow on the mountains.
- Geysers rise in pitch through the tell, then roar. Mud plops on the beat, a pulse the music can share.
- The bird leaves the mud brown and drips clean.
- Steam never hides a vent, a pit or the thief.

## What could go wrong

- **Flying past it all.** Riding with rough swoops averages about 22, but a precise flier does 23 without geysers, so only the bonus makes riding worth it to them.
- **A ride at the wrong time** takes you over the hedgehog's head. That's why it needs a press.
- **Downhill may look like it's fleeing you.** It must visibly curl at the top, every time.
- **The mud** is the likeliest place to get stuck. Widen the pads first.

## Questions for Dave

1. Should a curled hedgehog still be caught by a touch, or be too prickly for that half second? I've kept one touch.
2. Is the squashed journey fine, from Rotorua to a view of Lake Taupō in a minute?
3. How silly may the mud be: rude noises and a brown bird, or more restrained?
