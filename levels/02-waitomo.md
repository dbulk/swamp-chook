# 2. Waitomo Caves

Claude's design, not yet agreed. Facts with links are checked, and so are the bot's speeds. The layout is from January 1, 2027, after Dave asked for stones, small gaps and some water. Anything marked a guess is untried, and the sections after the table are mostly from before it.

## The idea

The cave goes down and down, so diving is the quick way through it and running is the slow one. The roof keeps you low: a shallow swoop, a light touch on the floor, and off again. The floor is broken up with stones, small gaps and pools, because Dave found the first layout could be won by running straight.

**The moment to talk about:** the dark squeezes down to nothing, the floor goes, and you fall out into a huge chamber with a roof full of glowworms.

## The place

- *Wai* is water and *tomo* a hole or shaft. The Glowworm Cave has a dry upper level, a 16 m shaft and a stream level below. Its two entrances are 14 m apart in height, and visitors leave where the stream goes in ([Wikipedia](https://en.wikipedia.org/wiki/Waitomo_Glowworm_Cave)). So ours goes in high, drops, and comes out low, with no climb back.
- The big drop borrows from the Lost World nearby, about 100 m deep with light falling through the roof ([NZ Herald](https://nzherald.co.nz/travel/waikato-lost-world/LJEDQV7RW7K2J5UZUVIZRZJM4Y)).
- Glowworms live on cave ceilings, walls and stalactites ([Te Ara, 1966](https://teara.govt.nz/en/1966/glow-worm)). They glow blue-green, and their sticky lines reach half a metre in still air ([Te Ara](https://teara.govt.nz/mi/glow-worms/print)).
- Cave wētā stay near entrances ([Te Ara](https://teara.govt.nz/mi/photograph/12402/cave-weta)), so they mean a way out is close.
- **The possum fits.** It eats birds' eggs ([DOC](https://www.doc.govt.nz/nature/pests-and-threats/animal-pests-and-threats/possums/)), and one was filmed eating kōkako eggs from an abandoned nest ([Notornis](https://birdsnz.org.nz/wp-content/uploads/2021/12/Notornis_40_3_169.pdf)). It dens in tree holes, so ours is outside. Living in caves is our invention.

**Care:** the original entrance of nearby Ruakuri Cave was a burial place and is wāhi tapu ([the operator](https://waitomo.com/discover/magic/the-history-of-ruakuri-cave)). Don't use that cave, its name or its story, and show no bones or carvings. The Glowworm Cave went back to its owners, including descendants of Tāne Tinorau and Huti, in 1989. Ours is an invented cave, and belongs in the te ao Māori review.

## The minute

Heights are above the floor unless they say otherwise. The floor is at 0, then -4, then -28.

| Blocks | What's there | Running | Flying |
|---|---|---|---|
| 0–99 | **Outside.** Limestone and bush, a bouncer at 38, a rock at 48, a stream at 62 | Hops the rock and the stream | A first flight |
| 99–200 | **Going in.** The floor steps down 8, then another 8. A gap at 125, a stone at 139, a hanging stone at 188 | Hills, and a gap at the foot of one | Dives down each step |
| 196–340 | **The gold cave.** Pools at 196 and 314, gaps at 268 and 291, stones at 215 and 338, and a hump at 239 | Stop and start | Over it all, or along shelves 5 up from 254 to 311 |
| 340–390 | **The squeeze.** Roof 5 high from 350 to 376, over a gap of 4 | A low hop | Too low to fly |
| 390–476 | **The drop.** The floor falls 24, with a pool at the bottom from 412 to 430. Far wall with an arch 11 high at 470 | Falls in the pool and has to swim | Dives, and pulls up over the water |
| 476–652 | **The hollows.** Four, each 8 deep and 44 long. The first is dry, the second and fourth have pools in the bottom, and the third a gap | Up, down and wet | Dive in and swoop out, over and over |
| 652–775 | **Broken floor.** Gaps at 668 and 690, a pool at 709, a hanging stone at 724, stones at 738 and 752, then a low way out | Stop and start | Under the roof, or along shelves 4.5 up |
| 775–840 | **The gorge.** Open sky, a bouncer at 783, a small pool, two branches, the hollow tree | | |

**The turnaround** is the open sky. Letting go of jump in the climb, then holding it again, opens the wings early: a roof of your own. The rules already allow it.

## Three ways through

A bot's speed over long, level test stretches, not this course. Running is 15.

| | Off by about 40 ms | 20 ms | Perfect |
|---|---|---|---|
| Open air, full climb | 20 | 23 | 23 |
| Open air, climb cut at about 8 | 23 | 30 | 31 |
| Roof at 8 | 20 | 22 | 31 |
| Roof at 6 | 14 | 14 | 14 |
| Roof at 10, teeth every 42 | 22 | 27 | 30 |

- **New:** runs it all. No tooth touches a runner, and running off the drop costs nothing, as only a flight can land badly. That gains about 0.4 a second, too little without luck.
- **Decent:** glides under the roofs at about 16.5, and gets a rough swoop or two in the river of stars. Catches it in the last quarter (guess).
- **Mastered:** touches down once between teeth, dives the drop, and catches it in the river of stars (guess).

**The skill that wins it** is the shallow swoop with a clean landing. With rough landings it's slower than running.

## The thief

**Speed 14.6** (guess, to be set against recorded runs). It bounds heavily, with `hover` a slow lope 0.5 high. From above it does `skid`, from below `leap`, and level with it `cling`, which is new: it springs up the rock, hangs there and drops back. That lasts 1.3 s, reaches 4 high at 0.8 of its speed, and never goes through the roof. A runner passes beneath, and a flyer can take the egg off the wall.

## New pieces it needs

1. **Sloped roofs.** `roofs`, lists of points like `ground`, solid upwards. A head above the line is put on it, and `vy` becomes at most the roof's slope times `vx`. Wings then reopen as they do under a box now. Slopes stay under 30 degrees. Boxes won't do, as every step down stops the bird dead. *Useful to any level with roofs.*
2. **Forgiving stalactites.** They are boxes, but a head that overlaps the bottom by 0.45 or less is pushed under and keeps its speed, as `ledgeNudge` does for tops. More than that stops it, as now. *Useful to the same ones.*
3. **The possum,** with `cling`, as above.
4. **`dark`,** drawing and sound only: a list of places and how dark each is, from 0 to 1.

## Seeing in the dark

Worked out from the camera's rules, you see 1.3 s ahead at a run, 0.9 s at a speed of 25 and 0.8 s at 30. So nothing may need more than 0.8 s, and **the dark never shortens that**.

- **The dark takes away color and background, never edges.** Rock is black against deep blue, with a pale rim on every floor.
- **Glowworms mean roof.** They follow its underside exactly, with a bright cluster at the tip of each stalactite, and are nowhere else.
- **Holes** have a broken pale rim and mist rising out.
- **The egg glows warm,** the only warm thing underground, so the thief is never lost.
- **Sound says what's next.** Echo follows the roof 1.2 s ahead: close and dry before the squeeze, vast before the drop. The roar starts 3 s before the lip. It all works muted too.

The tension comes from the space closing in, not from hiding things.

## Look and sound

- Green bush, brown twilight, black and blue-green, one white shaft, stars, gray, then daylight, which grows over 2 s and never washes out an edge.
- Drips, echoing wingbeats, and music that thins out in the squeeze and opens up in the chamber.

## What could go wrong

- **Too fast for experts.** The low line may beat the possum by halfway. Raise its speed.
- **Gliding over the drop.** A plain glide would carry far past it. The wall at 510 stops that. Light the arch so it shows from the lip.
- **A blind landing.** The camera shows little below a falling bird, so keep 390–450 bare.
- **The teeth fit one rhythm.** 36 apart was far worse than 42 in the bot's hands. Set it again whenever flying changes.

## Questions for Dave

1. The cave teaches a faster way to fly that works in every later level. Keep that, or should it only pay under a roof?
2. How dark: moody but clear, as here, or a few seconds where you really only see glowworms and the egg?
3. Do you want the possum funny, clinging on with a startled face, or a bit menacing, as two eyes in the dark?
