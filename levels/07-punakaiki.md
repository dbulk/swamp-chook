# 7. Punakaiki

**Checked** means a source. **Tried** means run in a scratch copy of the game with this layout in gray boxes and simulated players. The rest is a guess to play.

## The idea

A swell rolls up the coast at exactly running speed, and every blowhole it passes under goes off. Keep up with it and the cliffs throw you from stack to stack; fall behind and you wait for the next one.

**The moment:** the last gap is too wide to jump and has no far side in reach. You leap at nothing, because you can see the swell getting there with you.

## The place

- Limestone in [hard and soft bands](https://en.wikipedia.org/wiki/Pancake_Rocks_and_Blowholes), worn into stacks like piles of pancakes. Waves squeeze the air in the caves below until it bursts up. **Checked.**
- Best at [high tide in a south-westerly swell](https://www.doc.govt.nz/pancake-rocks-and-blowholes-walk). White-fronted terns (tara) nest on the rocks. Nīkau palms grow near the coast. **Checked.**
- **The thief takes eggs. Checked:** harriers were [filmed eating little shag eggs](https://birdsnz.org.nz/wp-content/uploads/2021/12/Notornis_49_4_266.pdf). They live [along the coast in most of the country, and nest on the ground in wetlands and long grass](https://nzbirdsonline.org.nz/species/swamp-harrier). I found no record for Punakaiki itself.
- **The name:** DOC says Punakaiki is [a misspelling of the original name, Punangairi](https://www.doc.govt.nz/pancake-rocks-and-blowholes-walk). Other sources disagree on what it means, so explain nothing on screen.
- **Leave out:** Poutini and other taniwha, pounamu, and faces in the rocks. Ngāti Waewae are the people to ask for a review.

## From MAGPIE

It traps people: simulated novices fell 10 times a run, often three to five times at one gap (**tried**).

- **Keep:** ramps that end in a drop, high ways over the gaps, and the `soar` and `drop` dodges.
- **Cut:** the four matching ladders of ledges, bouncers just before an edge, and brambles where you land.
- **Change:** under the early gaps is a rock shelf, 8 down, with a blowhole at its far end. Miss, and you run along it and ride the next swell out. That costs a second or two, not a fall. Later gaps have fewer shelves.

Average falls a run went from 9.8 to 4.8 for a novice, 6.3 to 2.5 for a regular and 6.3 to 1.6 for a skilled player, and a novice's time from 84 seconds to 68 (**tried**, 6 runs each before and 12 after). Nine in ten of the falls left are after 600, where they're meant to be.

## The minute

"Hole" is a blowhole in the last few blocks before an edge.

| Blocks | What's there | The player | The kāhu |
|---|---|---|---|
| 0–95 | Clifftop, nīkau. A hole at 62, on solid ground | Starts level with a swell, so a clean run is thrown by accident | Bolts, then flies low |
| 95–205 | Gaps of 10 and 11, both with shelves | Jumps them, or finds the way back up | Low over land |
| 205–262 | Gap of 24, a hole before it, a shelf under the far three quarters | First throw that matters | Rises over the gap, then drops low |
| 262–376 | Two stacks 12 wide, arches at 6 and 11, a ramp up 5 with a hole on top, a 26 gap | Low, or up through the arches | Picks a way |
| 376–470 | Wide headland, ledges at 5 | Breathes, takes off, has a go at it | Low for 90 blocks: the best chance |
| 470–624 | **The set:** gaps of 24, 24, 20 and 26, a hole before each. Shelves under the first two only | Rides the swell from stack to stack, or swoops over it all | High, middle or low |
| 624–720 | A short headland, then a gap of 60. A hole in the open sea at 677, a shelf from 702 | A throw and a held glide just cross it | High or low |
| 720–840 | A headland with no hole, a gap of 40, a hole in the sea at 776. Then flat to the den | **The leap** | Low over the headland, and all the way to its nest in the flax |

## Three ways through

- **New:** thrown about by luck, falls four or five times, mostly late. Usually loses, but sees the end.
- **Decent:** stays with one swell through the set. Catches it on a headland.
- **Mastered:** strings swoops across the gaps, passes swell after swell, and uses a throw as height for the next dive. Catches it before halfway.

**Stringing swoops wins it.** Without them you have to ride the swell cleanly, with hardly a fall.

## The thief

**Kāhu.** It hunts [low, in a rocking glide](https://nzbirdsonline.org.nz/species/swamp-harrier), and displays in deep U-shaped swoops. So the ground decides its height, and you can learn it:

- **Over land** it's 0.5 to 2.7 up: a running jump reaches it, and at the lowest you can run into it.
- **Over gaps** it's as high as its fork, up to 13. Only a throw or a swoop gets there.
- **Forks**, as heights: 205–229 (0, 8), 262–318 (0, 6, 11), 350–376 (2, 11), 470–624 (1, 7, 13), 660–720 (2, 10), 760–800 (1, 9).
- **Dodges**, all ones we have: from above, `drop` or `skid`, which in the air is a flare of the tail that lets you shoot past. Level, `soar` or `skid`. From below, `soar`. A soar comes back down to where it began, so stay under it.
- **Speed: 14.6.** Novices caught it in 1 try of 12, regulars 5, skilled 9 (**tried**). At 15.2 that was 0, 2 and 4. It's lower than its neighbors' because the falls make up the rest.

## New pieces

**One: the blowhole.** `{ x, w, y, h, rise, period, phase, on }`

- It's on when `(clock − phase) mod period < on`. `clock` is the run's own, which falls don't reset.
- While it's on, a bird inside the box gets `vy = max(vy, √(2 · gravityUp · (y + rise − bird.y)))`, so it's always thrown to the same height however it came in. Forward speed isn't touched.
- Wings are ready with no run-up, as after the great fall in the river. Held, a throw carries 60 blocks and leaves you at 19.5. Not held, 14. **Tried.**
- No press is needed. It never hurts.

| | w | h | rise |
|---|---|---|---|
| Before an edge | 4 | 4 | 11 |
| On a shelf | 4 | 9 | 12 |
| In the open sea, from the pit up | 5 | 18 | 26 |

**One clock for the coast:** period 2.4, on for 1.0, and `phase = x / 15 − 0.35`. That is a swell moving at 15, with 36 blocks to the next.

**Why 2.4:** falling and coming back takes about 3.1 seconds. At a period of 3.2, players met the same dry hole every time, and some fell 20 times in a row. At 2.4 the beat has moved on (**tried**). Keep it well away from 3.1.

**Reading it at speed:** you see about 22 blocks ahead, or 1.5 seconds at a run and 1.2 in a fast swoop. That's too short to judge a hole, so judge the swell, which is in view beside you: *close by, go; far off, the hole will be dry.* It can be up to 10 blocks ahead of you or 5 behind. For 0.6 seconds before a hole blows, its water sucks down with a gulp.

**Not level 3's geysers.** Those are on land, need a press, and cost nothing to miss. These throw anyone, hold up the only way across, and move with you. Its `vent` could be the same piece, with the press optional.

Level 10 could use it. Shelves are ordinary boxes.

## Look and sound

- Gray and cream layers, dark wet rock below, nīkau, flax, terns lifting off as you pass. Late sun through spray.
- The cliffs are cut away, so the swell shows under the land too.
- A gulp, a boom, then falling spray. In step, the booms land on the music's beat.
- Spray never hides an edge.

## What could go wrong

- **Running ahead of the swell.** A held glide is faster than 15, so two good throws can put you too early for a third. Tune the set by hand.
- **Passing the kāhu.** Two skilled players in 12 reached the den first without touching it.
- **An unheld throw lands hard** and nearly stops you. If that's mean, don't count it as flying until the wings open.
- **Bots don't wait for a swell,** and people will, so these falls are only a guide.

## Questions for Dave

1. On screen: Punakaiki, which everyone knows, or Punangairi, which DOC says is right, or both?
2. Should the last leap have a shelf under it, or is falling there the point? I've left it out.
3. The den is a nest in a flax swamp, much like the aunt's own home. Is that a good joke, or confusing?
