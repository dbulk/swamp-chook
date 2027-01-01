# 9. Aoraki / Mount Cook

Measured = run through the real `step()` with today's tuning. Guess = not tried.

## The idea

Everywhere else you dive to go fast. Here a cliff is always coming, so you spend speed on height, and **rising air is the only place height is cheap**: glide through it and it lifts you about 15, haul up inside it and you get about 30. The moment to talk about is **the Wall**, 50 blocks of cliff climbed in about six seconds on two columns of air.

## The place

We climb the Sealy Range, *across the valley* from Aoraki, on the real walk to Mueller Hut. Aoraki fills the sky ahead, never gets nearer, and nobody stands on it.

- DOC: [2,200 steps, 600 m up to Sealy Tarns](https://www.doc.govt.nz/parks-and-recreation/places-to-go/canterbury/places/aoraki-mount-cook-national-park/things-to-do/tracks/sealy-tarns-track/), then [boulders, scree and a ridge to the hut](https://www.doc.govt.nz/parks-and-recreation/places-to-go/canterbury/places/aoraki-mount-cook-national-park/things-to-do/tracks/mueller-hut-route/), about 1,000 m in all.
- From the hut's deck, at 1,800 m, you hear [avalanches fall off Mount Sefton](https://tramping.net.nz/huts-south-canterbury/mueller-hut-aoraki-mount-cook-national-park).
- [Speargrass](https://nzpcn.org.nz/publications/plant-lists/plant-lists-by-region/mt-cook-np-mtco/) grows in the park, and is the brambles here.

**What's asked.** Aoraki is [the most sacred of ancestors](https://www.doc.govt.nz/parks-and-recreation/places-to-go/canterbury/places/aoraki-mount-cook-national-park/historic-aoraki-mount-cook/) to Ngāi Tahu, and the summit is in effect his head. The [1999 Tōpuni notice](https://gazette.howison.co.nz/nzg/1999/issue/33/page/841) says standing on the very top denigrates its tapu, and [Ngāi Tahu ask people not to](https://ngaitahu.iwi.nz/opportunities-and-resources/publications/te-karaka/beneath-the-cloak-of-aoraki/). So: no Aoraki summit, no telling of the ancestor's story, no face in the mountain, no jokes about it. Include this level in the te ao Māori review.

**The thief doesn't fit yet.** I found no source saying kārearea take eggs. They eat [mainly birds](https://www.doc.govt.nz/nature/native-animals/birds/birds-a-z/nz-falcon-karearea/), are threatened, and get shot illegally for taking chickens. That they live in this park is likely but unconfirmed. They do [lay in a bare scrape under a rock or on a ledge](https://www.nzbirdsonline.org.nz/species/new-zealand-falcon), so I'd keep her with a kinder reason: **she isn't stealing dinner, she thinks it's hers.** Her "den" is that scrape.

## The minute

Heights are of the ground. It climbs 172 over 840 blocks, about 12° on average.

| Blocks | Height | What's there | The player | The falcon |
|---|---|---|---|---|
| 0–112 | 0–2 | Hooker Valley, a swing bridge over a gully | Runs, takes off, perhaps swoops: the last flat ground for a while | Bolts, low |
| 112–212 | 2–38 | The Steps: three ramps of about 24°, short landings, speargrass | Runs. Flying into a ramp lands badly, so feet win | Slowed by the hill |
| 212–290 | 38 | Sealy Tarns: two small pools, ledges at +4.5 and +9 | Swoops or skips. The best early catch | Fork, three ways |
| 290–318 | 38–50 | First gap, rising air on its far side | Is lifted by accident, just by holding jump | Climbs across |
| 318–516 | 50–80 | Boulder ridge, up and down, one gap | Swoops the dips, runs the rises | Fork, three ways |
| 516–640 | 80–106 | Two avalanche chutes with a rock rib between | Goes between slides, or high over them | Flies above |
| 640–718 | 106–156 | **The Wall:** air 28 wide, a ledge at 130, air again | Hauls up inside the air, leaves high | Spirals up the same air |
| 718–790 | 156–170–162 | Snow ridge, first drop in a while, Aoraki ahead | Cashes the height in for speed | Swings low, twice |
| 790–840 | 162–172 | Last gap, then the scrape under a rock, the hut beyond | Pulls up out of the dip to reach her | Home |

The ending is the hut's deck: win or lose, the aunt stops, the music thins out, and across the valley Aoraki turns pink, still far above her.

### Where the height comes from (measured)

| | Gain |
|---|---|
| Running up 20° | 5 a second, keeping 14 forward. Slopes barely slow the bird, and the meter still fills |
| Take-off | 12, or 15 pulling up after it |
| Bounce, jump held | 6 |
| Air 28 wide at 16 a second | 15 to 21 gliding, about 31 pulling up |
| Perfect swoops | about 1 a second. 35 ms off, almost nothing |

So swoops hold height but don't make it, and open sky doesn't beat this level by itself. The ramps give about half the climb to anyone. The lips and the Wall are where skill counts.

### Falling

Every gap has a snow floor 12 to 20 below its near lip, with rising air against the far cliff. You drop, run, jump, and the air carries you out **forwards**. Nobody is put back. It costs about 3 s at most gaps and 5 s at the Wall (measured).

## Three ways through

- **New:** runs the ramps, falls into two or three gullies, loses her around the Wall.
- **Decent:** takes off at each lip and holds up in the air columns. Catches her on the last ridge.
- **Mastered:** swoops the tarns and ridge, leaves the Wall high and dives the snow ridge. A crude bot with perfect swoops passes her at about 35%.

**Rising air wins it.** From the ramp before the Wall to the top, the best line a search found takes 5.4 s, against about 8 for the plain bot, and falling costs 5 more. It happens by accident at 290, is asked for from 400, and is turned round at 790, where you dive first.

## The thief

A real one is far too fast to chase, so she *looks* fast and *progresses* fairly. She swoops in long waves: `hover = 5 + 5 sin(x / 6)`, a low point every 38 blocks at the same places every time. That is about 18 a second through the air for 14 along the ground.

- **The fair chance:** each low point is within a jump of the ground. Learn them, and be there.
- **Dodges:** from above `drop`, level `soar` or `drop`, below `soar`. No new ones.
- **Forks:** the tarns and the ridge, both on fairly level ground.
- **Speed: 16.** It isn't comparable with other levels, because hills slow a thief (`hills` 0.4) far more than the bird. At 14.4 she takes 61 s to the den and a bot that only runs and takes off takes 55. At 16 she takes 55. Set it by playing.

## New pieces

1. **A flight line** for a thief: `line: Point[]` in `Chase`. Its height and slope replace the ground's in `floor()` and `pace()`, and ways count up from it. Without it, cliffs in gaps don't slow her. Useful to 7, 8 and 10.
2. **Rising air that comes and goes:** `period`, `on` and `phase` on `Lift`, running when `(clock / period + phase) % 1 < on / period`. Level 3's geysers need the same. **An avalanche is one with `up: -14`:** 10 wide, on for 1.5 s in every 5, up to 14 above the lip. It pushes flyers into the gully and, as lifts already do, ignores anyone on the ground. Snow spills and rumbles for 1 s first.

Snow floors are ordinary boxes.

**Camera:** a long slope works. The view reaches about 20 blocks ahead, where the ground is usually 5 to 8 higher. One fix: `follow()` uses `vy`, which leaves out a lift's push, so the camera trails by nearly 3 blocks in rising air. Use the real change in height.

**Replay map:** works as it is. It scales to the highest point, so the mountain is drawn about 1.4 times too steep, which suits it.

## Look and sound

Tussock gold, then gray rock, then blue-white snow. Aoraki pale and still behind everything. Rising air shows as drifting snow and seed. The wind grows with height and the music loses instruments. The falcon calls before each low swing.

## What could go wrong

- **Ramps play themselves.** Keep each under 30 blocks, with speargrass on the landings.
- **Rising air is too kind.** Holding jump against a cliff always gets you up. That's meant, but it must stay clearly slower than flying.
- **Not tested:** avalanches, ledges, her waves, and any human hands. The times are from a rough layout with bots.

## Questions for Dave

1. Falcon who thinks the egg is hers, or a real egg thief that lives here, such as a black-backed gull (already level 6's)?
2. Is climbing the range opposite, with Aoraki always ahead, right for a level with his name? Or call it Sealy Range?
3. Should a fall here always carry you on forwards, unlike the other levels?
