# 6. Cook Strait

**As built, this has changed.** Dave found the big sea dull, and easy to get back into after a mistake. Recordings showed why: being slow was never dangerous, and swooping could skip the sea altogether. Dave asked for more of interest, with winds, predators and boats as examples, and to start on the Wellington docks. In order:

- **Docks:** crates, a gap, stacked containers, and one hanging from a crane to go over or under.
- **Harbor:** calm, with three yachts to skip onto and run under the sail, or fly over.
- **Open sea:** one shark in a crossing, and it comes only for someone skipping well. Good skips get away from it, and its lunge throws up a wave that carries you on. Poor ones let it catch you. At first it came for anyone slow, again and again. Dave: "an obstacle is fun if it's scary, not if it's repeated every 5 seconds", and "don't attack losers attack winners".
- **Fishing boat** with gulls around it, then the **ferry**, slower than before so that nobody misses it.
- **Squalls:** bands of rain that move towards you over the whole sea. Low down is safe, and up in one you're blown back. They replace the steady winds below.
- **A headland, calm water and the nest.** The rip is gone.

Dave worried about a cliff after the Waikato, and recordings showed one: boats stopped you dead if a swell dropped you at their side. Now they always take you aboard from the water. There are fewer squalls, and the gull is slower. Simulated players in the middle now win 24 to 59%, against 40 to 59% on the Waikato.

The rest of this page is the first design.

## The idea

The sea moves: the back of a swell throws you up, the front throws you on, and if you lose your rhythm the next swell gives it back.

**What people will tell a friend:** you're paddling, beaten, when a swell lifts you, you surf down it, flap, and you're skipping again. Then you board a moving ferry and run out through its bow.

## The place

Checked, except where it says guess:

- The strait is [22 km wide at its narrowest, with heavy swells, mostly from the south, and funnelled westerlies](https://en.wikipedia.org/wiki/Cook_Strait). [Six-metre swells stop the ferries](https://www.rnz.co.nz/news/national/563305/cook-strait-cancelled-as-six-metre-swells-forecast).
- Ferries reach the Marlborough Sounds by Tory Channel / Kura Te Au, whose entrance has [streams of 5 knots](https://www.linz.govt.nz/products-services/tides-and-tidal-streams/tidal-stream-predictions/tory-channel-kura-te-au). That's our rip.
- **Thief:** the southern black-backed gull, karoro. It [eats birds' eggs, follows fishing boats, and nests on headlands, islands and city roofs](https://www.nzbirdsonline.org.nz/species/southern-black-backed-gull). Guess: that it takes pūkeko eggs, or nests at these spots.
- **Steer clear of** The Brothers / Ngā Whatu, [listed as wāhi tapu](https://www.heritage.org.nz/the-list/details/7737), so no rocky islets with a lighthouse. Also Kupe and the octopus, and whaling. Have the names checked in the te ao Māori review.
- No real ferry company's name or colours.

## The minute

| Blocks | What's there | Player | Gull |
|---|---|---|---|
| 0-70 | Wellington wharf | Runs, takes off | Bolts, in sight |
| 70-130 | Calm harbour | Warm-up skips | Level, just out of reach |
| 130-200 | Rocky coast, rising to 5 | Launches at the sea | Goes over the rise |
| 200-330 | Small following swell | Skips, or spills and gets surfed | In reach from the crests |
| 330-560 | Low swell, and the ferry | Boards the stern, then takes the car deck or the top | Takes either |
| 560-700 | Big following swell | The best skipping, or a glide off the top deck | Low again |
| 700-775 | A headland, then the rip: swell against you, tide with you | The same skips to an uneven beat | Meets crests more often |
| 775-840 | Headland, 40 of flat calm, a jetty | Skips with no help from the sea | Makes for its nest on the boatshed roof |

The end is the turnaround: the water is glass, and the rhythm has to be your own.

## Three ways through

Catching it takes an average of about 15.8.

- **New:** can't hold a rhythm. A spill costs about 3 to 6 s, and the ferry gives some speed for nothing. Usually loses, but sees why.
- **Decent** (typically 25 ms off): about 16.5 on the swells when they don't spill. Catches it late, in the rip or the Sounds.
- **Mastered** (10 ms off): 18 to 19. Catches it around the ferry, at 40 to 45% (an estimate).

Skipping wins it, and nobody wins without it. Wind stops swooping from replacing it.

## The thief

**It flies level and the sea doesn't.** It stays 2.1 above mean water, so a skip from a trough falls short, and one from a crest reaches it.

- **You're level or below:** it soars, up 6 and back in 1.6 s, nearly three skips. It usually needs up to a second more before it can dodge again, so be under it as it comes down.
- **You're above:** it drops to the water, where your next touchdown can reach it.
- **Fork:** the ferry (330-560), through the car deck or over the top.
- **Speed:** 15.2 on land and water. A guess, to set against levels 4 and 5.

It's one new row in `KINDS`, with the existing `soar` and `drop`, and `hover: () => 2.1`.

## New pieces

### 1. Swell, on a pool

`swell: { high: A, long: L, speed: c }`, where c above 0 goes right. With `k = 2π / L` and `p = k(x − c·clock)`, the height is `pool.y + E·A·sin(p)`. E fades it in and out over 10 blocks at each end, so banks stay still. It depends only on `clock`, so every try has the same sea.

`m` is the slope along x, and `r` how fast the height changes in time. The water under a bird moving at vx rises at `D = r + vx·m`.

| | A | L | c | Time between skips |
|---|---|---|---|---|
| Flat | | | | 0.60-0.63 s |
| Small | 1.2 | 36 | 11 | 0.58-0.69 s |
| By the ferry | 0.7 | 36 | 11 | |
| Big | 1.8 | 36 | 11 | 0.55-0.73 s |
| Rip, `flow: 3` | 1.0 | 60 | −6 | 0.51-0.80 s |

**Touching down:** when `b.y` is at the surface and `b.vy <= D`. `splashHard` tests `D − b.vy`.

**Skipping:**

- **Up:** today's skip speed `+ D`. A rising back throws you high, a falling front keeps you low.
- **Along, going right:** a front (m < 0) adds `6 · −m · precision`, where precision is today's `1 / (1 + (off / skipSoft)²)`. A back takes off `2 · m`. At the steepest of the big swell that's +1.9 or −0.6. The cap of 20 stays.

**It fits the tenth of a second,** which doesn't change. Launching relative to the water keeps the beat nearly even: long over a crest, short in a trough. A fixed launch gave a ragged 0.48-0.81 s on the big swell. These times are from a quick calculation outside the game. In it, over 130 blocks, someone 15 ms off almost never lost the rhythm. At 25 ms, 17% did on the big swell, against 2% on flat water. Charging the full 6 on backs made that 73%.

**Reading it:** pale fronts, dark backs, foam on crests. The closing ripple is drawn where she'll touch down. `untilWater` has to step ahead up to 0.3 s to find that.

**Surfing, the way back in:** while she paddles, a front steeper than 0.06 that's going her way speeds her up towards c, at `24 · min(1, −m / 0.2)`. She's still in `swim`, so jump flaps, and she comes down fast enough to skip. No new control. A front takes 1.5 s to arrive on average, 4.4 at worst, and getting from 10 to 15 takes 1 to 3 s more. At 11 it's slower than the gull, so it's no shortcut. The rip has no surfing, but its tide makes paddling 7.5, so 8 s at worst.

*Also for:* 10, and gently for 4.

### 2. Wind

A lift, but sideways: `along` is added to x movement in the air. It's only over the open sea and above y = 6, and skips stay under it.

- 195-400 and 600-700: −9, so a swooper's 23 becomes 14.
- 400-600: +4, the reward for taking off from the top deck.

Streaks of spray show it. *Also for:* 7 and 9.

### 3. A box that travels

`travels: { speed, until }`: `x = from + speed · clock`, then it stops. Her speed on it is relative to it, and she keeps its speed on leaving.

The ferry is a few of these moving together, 56 long, its stern at `270 + 4 · clock` until 490. It has steps at the stern, a car deck at 0.8 open at both ends, and a top deck at 5. Running on it is 19 over the ground, and fills the meter. Someone quick meets it at about 350, someone slow further on, so nobody misses it. The thief's `floor()` must know where it is.

*Also for:* 4 and 10, as boats.

## Look and sound

- Gray-green sea and low cloud, with light breaking through over the bush-covered Sounds.
- Fainter rows of swell behind, on the same clock.
- Wind roars above and drops in the troughs. Skips ring higher off a front. The ferry's horn comes before the ferry.
- The gull's laughing call as it soars. Near silence in the Sounds.

## What could go wrong

- **Swooping between the crests and the wind.** Perhaps a fair reward, but try it with a bot. Lower the wind to 5 if it wins.
- **The tailwind** may be too strong. Try +2.
- **Boarding from a paddle** works from a crest, not a trough. Lengthen the stern step if people get stuck.
- **It may soar whenever you reach a crest.** If so, lengthen its rest and leave its speed.
- **Seasickness:** the camera follows mean water, not her bobbing.
- Nobody has played any of these numbers, and flat-water skipping isn't balanced yet. Settle that first.

## Questions for Dave

1. The sea rescues you here. Or should losing the rhythm hurt more by level 6?
2. Wind keeps you from flying across. Should a master be able to anyway?
3. Stormy and gray, or bright and windy?
