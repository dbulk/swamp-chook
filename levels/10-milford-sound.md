# 10. Milford Sound / Piopiotahi

**As built, the order is different:** the overhang and Stirling Falls come in the first third, then the long drop, the forest slide, open water, the hanging valley and a run ashore, with a bigger head start and a slower stoat. In the order below, it was caught in the first fifth or not at all.

*Tested* means tried in the current bird code with a throwaway script, not played. Everything else about play is a guess.

**The second half, from 760:** up the side of Mitre Peak, which makes it twice as long. The same gusts carry her, and the den is now under boulders on the shoulder, well short of the summit.

| Blocks | What's there |
|---|---|
| 760–896 | The shore, then up into the bush, with trunks to run along |
| 896–1010 | A gorge with a fall, and a bank to climb out by. Then steep bush |
| 1010–1076 | A hanging lake, with one rock |
| 1076–1235 | The climb's biggest fall. In a gust, up to the cliff top at 66. In a lull, through the cleft behind it |
| 1235–1332 | Forest sliding down, in steps going up. Falling off it costs time and nothing else |
| 1332–1424 | Bare rock, and three gaps with falls. A miss puts her back, as in levels 7 to 9 |
| 1424–1600 | The ridge, above the cloud, with gusts that lift her along it, and a notch |
| 1600–1690 | The shoulder, and the den |

## The idea

The level has two storeys: green shelves in the cliffs, and the fiord 14 blocks below. Waterfalls join them, and when the wind gusts **the waterfalls run upwards** and carry you with them, so falling is only a mistake if you miss the water.

**The moment:** you skip out from under a dark overhang, straight at the biggest waterfall. The rain swings round, the fall bends and goes up, and you go up 30 blocks with it, landing at full speed on the cliff top.

## The place

- [Mitre Peak rises 1,692 m](https://en.wikipedia.org/wiki/Milford_Sound) from the water. About 6.4 m of rain a year brings temporary waterfalls by the hundred, and soaked forest can slide in.
- Stirling and Bowen Falls [spout from hanging valleys](https://teara.govt.nz/en/1966/milford-sound), which are our shelves.
- Strong wind [blows the falls back up](https://wondermondo.com/milford-sound-flying-waterfalls). (Travel sites only.)
- **Stoats:** [trapping them is credited](https://dxcprod.doc.govt.nz/news/media-releases/2016/citizen-science-discovers-terrific-tawaki-tally-in-milford-sound) with helping the tawaki (Fiordland penguins) here. They [take eggs, climb well and swim up to 1.5 km](https://www.doc.govt.nz/nature/pests-and-threats/animal-pests/stoats/).
- **Pūkeko** eggs take [23 to 27 days, and hatch over several days](https://nzbirdsonline.org.nz/species/pukeko), so one can be late. I found nothing on pūkeko at Milford.
- **Care:** the name refers to the piopio, an extinct bird, in a story of mourning. Leave out the story, jokes about the bird, and the pounamu (greenstone) at Anita Bay.

## The minute

Water runs under every shelf, with 7 blocks of headroom. There are no bottomless holes. The order isn't the map's.

| Blocks | What's there | The player | The stoat |
|---|---|---|---|
| 0–90 | Bush edge, with level 1's first fence. Then the ground just stops | Runs, and probably falls in | Its level 1 leap, then over the edge without slowing |
| 90–205 | Fiord. Rocks at 108, 136, 164. A fall, 181–205, against the first shelf | Drops, skips, meets the fall. A gust lifts them, a lull sends them under | Bounds over the water. Fork: -14, 0 |
| 205–295 | A hanging valley at 0. Rocks and a low roof beneath | Runs up and takes off, or skips underneath | Stays on its way |
| 295–380 | An overhang 5 above the water, solid cliff over it. Rocks at 312, 338, 364 | Comes down from any height and skips. No flying | The same line as you |
| 380–472 | Out into the light. Stirling Falls, 440–472 | **The moment.** In a lull, under it | Fork: -14, 16 |
| 472–560 | The cliff top at 16. Stones, a bramble, the whole fiord in view | Runs up, takes off from the edge | Along the top, or below |
| 560–664 | A 30-block drop with two falls, 585–605 and 640–664. Trunks jammed at -6 | In a gust, floats across high. In a lull, dives with the water and pulls out, or skips, at the bottom | Fork: -14, -6 |
| 664–744 | A strip of forest sliding down the cliff, 0 to -6 | Keeps moving, or drops early for the water | Runs down it |
| 744–840 | Open water to a point, with rocks at 760 and 786. The den is under driftwood | Skips for home, and faces the feint | Straight for home |

It joins moves that were separate: dive into skip, skip into rising water, landing into take-off.

## What a fall costs

In levels 7 to 9 a fall puts you back, for about 2 to 3 seconds by my estimate. Here:

- **Press in time** and it costs nothing, and adds up to 3 speed. *Tested* from 14 and 30 up.
- **Miss** and you go under, then paddle. Twenty blocks took about 4 seconds longer than skipping them (*tested*), worse than a hole. So rock is never more than about 18 blocks ahead, and at least 8 long, enough to start skipping again.
- **Getting back up:** even a paddler can flap into a gust and be carried to the shelf. *Tested*.

## Three ways through

- **New:** falls in, paddles, gets carried up once by luck, and loses badly.
- **Decent:** lands about half the skips, goes where the wind sends them, and catches it near the end or just misses.
- **Mastered:** watches the rain, picks the storey two sections ahead, and catches it around Stirling Falls.

Skipping from a height wins it. Without it, every drop costs seconds that running can't win back, as the stoat is quicker than a run.

## The thief

**Recognising it:** the same coat, black tail tip and bounding run, with one of her blue feathers stuck in its tail from the scuffle that ends level 1. It opens with the same leap over the same fence.

**What it has learned:** you. It bounds across water in your rhythm, and has one new dodge, the **feint**: a small hop, a brake, then the real leap.

- Feint, 1.2 s: up `1.6 × arc(s, 0.3) + 3.6 × arc(s − 0.55, 0.65)`. Speed ×1 to 0.3 s, ×0.3 to 0.55 s, then ×0.95. It only ever loses ground.
- Above: skid, double, feint. Level: leap, feint. Below: leap.
- Land 1, water 1. **Speed 15.6.** By arithmetic, before dodges, catching it at all takes an average of about 16.3, and halfway takes 17. Set it by racing.

## The end

The egg shows how far the stoat has got: tapping at a quarter, cracked at half, and near the end two big feet stick out, running in the air.

**Caught:** one touch, and it hatches between them. The chick looks at the stoat, then at her, and chooses.

**Then the nest:** the other nine are hatching. Everyone falls asleep in a heap, and her eyes close, just as at the very start. One chick gets up and wanders towards the edge of the picture. This time, one of her eyes opens.

**Lost:** an indignant cheep from inside the driftwood. Never show an egg or chick harmed.

## New pieces

1. **Gusts.** A `Lift` gets an optional `gust: { period, phase, down }`. With `s = sin(2π(clock / period + phase))`, its push is `up × min(1, 3s)` when s is above 0, and `down × max(−1, 3s)` below. Falling water stops pushing 5 blocks above the fiord, to spare skips. One clock for the whole level: period 6 s, `down` 10. Level 6 could use it.
   - Ordinary falls: 24 wide, up 20. Stirling: 32 wide, up 28. *Tested* with steady air only: a near-perfect skip lands on top at nearly 20. A sloppier one rides up the wall and lands slow.
2. **The feint.**
3. **Cues for a high drop.** The ripple and wind that say when to skip are off for hard falls (`untilWater` in `src/bird.ts`), though the skip works. They must show here, and the camera must look lower, as the fiord is out of sight from the shelves.

The forest slide is sinking pads, holding 0.45 s. Rocks are ground.

## Look and sound

Black rock, wet green, white water. Rain slants with the wind, and swings half a second before the falls turn. Their roar hushes. At the cliff top the cloud tears open, the only sun in the level.

## What could go wrong

- **A lull feels like bad luck.** The way under must be about as quick as the way up.
- **Flying over it all.** The falls must hang from far above the screen. Check with the flying bot.
- **Someone brilliant catches it before Stirling Falls** and misses the best part. If that's common, raise the speed.
- **Rising air ignores roofs** when the bird is falling inside it, so no fall may have a slab above it.

## Questions for Dave

1. The gusts keep the same clock every try, so you can learn them by heart. Or should it vary?
2. In the last picture, should her eye open, or should she sleep through it?
3. Can level 1 end with the stoat leaving with her feather?
