# Swamp Chook

A running and flying platformer starring a pūkeko, which is a swamp hen. It's hard the first time, easy once you've mastered the controls, and then about speed. This is the design: what Dave has decided, what Claude has only proposed, and what's open. The tasks are in [backlog.md](backlog.md).

## Decided

Dave, 30 December 2026:

- **Feel comes first:** the excitement of running fast, feeling smooth, and being on the edge of what you can hit. If something else gets in its way, feel wins.
- **The best feeling is getting away with it:** working out that you can fly through most of a level, once you're good enough.
- **Hard at first, then easy, then speed running.** Getting better means the player's own skill, not upgrades.
- **Staying in the air takes timing.** Holding buttons must never fly you through a level. Dave, after first playing it: holding right, jump and up gave an easy wave with a slow descent.
- **No puzzles** to carry the game.
- **It always runs.** There's no run key and no walking, as it's more of a race than a platformer. Dave, 31 December 2026.
- **Phones can be given up** for the feel. It needs a keyboard or a gamepad.
- **Players discover the moves, unguided.** Down stays the dive, and nothing tells you that diving then pulling up is the fast way. Finding it should be gratifying. Dave, 30 December 2026, after 11 recorded runs (best 25.7 s, against 16.8 s for the expert bot) in which he never dived.
- **Powerups may nudge towards a move,** such as one that makes a dive shake the ground and hurt enemies. Dave's idea, same day, details open.
- **It will have powerups,** as great platformers do. Later, along with how well simulated players use them. Dave, 30 December 2026.
- **Simulated players of different skill** measure the levels, compared against Dave's own recorded runs. They judge how hard, fair and learnable a level is, not whether it's fun. Dave, 30 December 2026.
- **The name,** and with it the pūkeko.
- **No boss fights.** Each part of the game ends in a level that keeps moving, such as a chase or an escape, won by flying well. That keeps it fast and suits speed running. Dave, 30 December 2026.
- **Levels mix land, water and air,** and the mix shifts: not much water in the first few, a lot in the middle, and big gaps in the last ones, where a fall costs the most time. Dave, same day.
- **Swimming stays on the surface,** with no diving, and is slower than running. Skill makes it quicker: a running start from the bank carries onto the water. A sharp landing is worse than on land, as the bird goes under for a moment and comes up slow. A clean one skims.
- **Skims can be kept going with tight timing** and subtle cues. It's a place to grow skill. Dave, same day.
- **No taking off from water,** only a feeble flap, enough for a low log or lily pad. Dave, same day.
- **A variety of enemies,** scattered through the levels, and variety in the levels that end each part. Dave, same day.
- **The bird is the aunt,** and she's rescuing eggs. She nodded off, and they went. She isn't to be called a babysitter. Pūkeko raise chicks as a group. Dave, same day.
- **She is dignified, and not amused.** Her look starts from the Pūkeko Games bird, as the game's own copy with open wings, in `art/pukeko/`. Dave, December 31.
- **The stoat is smug.** He carries the egg in his mouth and looks back over his shoulder, and the look drops as he crouches before a dodge. In level 10 he's gone gray in the face and wears her feather. Claude's idea, which sounded right to Dave, December 31. His model is in `art/stoat/`.
- **The levels look like vintage New Zealand travel posters,** flat shapes in few colors, each level its own. Dave liked painted first, then saw some posters and leaned toward those, December 31. So there's a little painted mist in the distance too. Skies are light, as she is dark. Sheep are drawn in 2D, which is fine with Dave either way.
- **Waitomo starts light and gets darker.** It begins and ends outside, among limestone and bush, with the cave in the middle: amber at first, then glowworms in the dark. It isn't a water level, but has a few small pools, and stones and small gaps so that it can't be won by running straight. Dave, December 31 and January 1.
- **About 10 levels, set in real New Zealand places,** getting harder all the way: 1 to 3 mostly land, with perhaps a little water in 3, then 4 to 6 mostly water, 7 to 9 big gaps where falling hurts, and 10 the hardest mix of water and gaps. Each is decorated, and has obstacles, to suit its place. See [The journey](#the-journey).

## Characters

Who they are, for their poses now and for the story and cutscenes later. Add each one as it's made.

| Who | In a few words | How it shows |
|---|---|---|
| The aunt, a pūkeko | Dignified, not amused. She nodded off and the eggs went, and she isn't a babysitter | A half-shut eye. It only pops open when she crashes |
| The stoat (Northland) | Smug, and having a lovely time | Looks back over his shoulder with a smirk, which drops as he crouches to dodge |
| The old stoat (Milford Sound) | The same one, older and much better at it | Gray in the face, and wearing the feather he took from her |
| The hedgehog (Rotorua) | Grumpy, and in no hurry. Takes being chased as an insult | Scowls. Balances the egg on his prickles, and curls up in a huff and rolls, with the egg still on top. |
| The rat (Lake Taupō) | Nervy and fussy. Sure something is about to go wrong, and can't bear the egg getting wet | Worried eyebrows. Holds the egg up over his back in the curl of his tail, even swimming, and keeps it up when he dives. A brown Norway rat, and must never look like a kiore, which matters to Māori. |
| The catfish (Waikato River) | Vain. Certain that you're chasing him because you admire him | Half-shut eyes, a raised brow, and barbels like a grand moustache. Smiles round the egg. Sleek in the water, and on land he flops along on his belly as if he meant to. Claude's idea. Dave sent photos for it on January 1, 2027, and hasn't seen him yet |
| The kāhu (Punakaiki) | Cold and unhurried. She's beneath its notice | Glides with its wings in a shallow V, rocking, and hardly beats them. One stern look back. Has the egg in its talons. Astonished when it's caught. It matters to Māori, so it's never the joke. Claude's idea, which Dave hasn't commented on |
| The kea (Franz Josef Glacier) | Playful, and having a wonderful time. It wants a toy, and isn't a villain. Claude's idea, which Dave hasn't commented on | Bounces along with its wings thrown open, so the orange shows. Turns a somersault where it stops to play. Has the egg in its beak. Delighted when it's caught, as if that was the point. Keeps a boot, a mug and a glove under a tree. Nothing hurts it |
| The kārearea (Aoraki) | Proud and certain. She isn't stealing: she thinks the egg is hers, and is taking it home. Claude's idea, which Dave hasn't commented on | Flies in long waves: wings folded on the way down, then a flare at the bottom with her tail fanned wide, which is when she can be caught. Dave picked the photo that came from. Has the egg in her talons. Puzzled when she's caught. Her nest is a scrape under a rock. She matters to Māori, so she's never the joke |
| The gull (Cook Strait) | A loudmouth. Heckles you the whole way across | His beak is hardly ever shut, and he looks back to jeer. Has the egg in his feet, to keep his beak free. Lost for words when he's caught. Claude's idea, which Dave hasn't commented on |
| The possum (Waitomo) | Greedy and a bit dim | Hugs the egg with both arms. Surprised every time he finds she's still behind him, and baffled when it's gone |

Dave agreed to the hedgehog and the rat on January 1, 2027, and the rest on December 31, 2026.

## Proposed

Claude's suggestions, which Dave hasn't agreed to one by one. Ask about each as it comes up.

- **Speed is earned and easily lost.** Taking off needs a run-up, and a sloppy landing costs speed. The thrill is in keeping it.
- **Few controls, deep combinations:** run, jump, flap, dive. Diving turns height into speed and pulling up turns it back, so good rhythm keeps you in the air.
- **From ungainly to graceful.** Pūkeko run well and fly reluctantly, with their legs dangling. The bird looks better as the player gets better.
- **Quietly generous:** a jump still counts just after leaving a ledge, a press just before landing is remembered, holding jump goes higher, falling is faster than rising, and clipping a corner nudges you round it.
- **Levels work at two speeds.** Taken slowly they're obstacles. Flat out they're one line, with things to bounce off and gaps that a full-speed jump just clears.
- **Flying over nearly everything is possible,** and hard enough to be a reward.
- **Quick retries,** with no long walk back.
- **Kūmara are the pickups,** along the fastest and riskiest line. Pūkeko do raid gardens.
- **Keyboard and gamepad.** The start screen says it needs one of them.
- **A clock for each level, and your own ghost to race,** from recorded inputs. The public tables only rank highest first so far, so best times need work in the site.

## The journey

A first draft to argue with, going from north to south. The shape is above. The places, thieves and ideas are only suggestions, and none of the facts have been checked yet.

| | Place | Kind | Thief | What the place gives it |
|---|---|---|---|---|
| 1 | Northland | Land | Stoat | Farmland, fences, sheep to bounce off |
| 2 | Waitomo Caves | Land | Possum | Low roofs, drops, the dark, glowworms marking the way |
| 3 | Rotorua | Land, a little water | Hedgehog | Geysers to ride, boiling mud, steam, small hot pools |
| 4 | Lake Taupō | Water | Norway rat | Long open lake to learn skipping on, boats, pumice |
| 5 | Waikato River and Huka Falls | Water | Eel | Currents, rapids and the great fall. The river level we have |
| 6 | Cook Strait | Water | Black-backed gull | Swells that rise and fall, wind, a ferry to run along |
| 7 | Punakaiki | Gaps | Kāhu | Sea cliffs, rock stacks, blowholes that throw you up |
| 8 | Franz Josef Glacier | Gaps | Kea | Ice to slide on, crevasses, ledges that break |
| 9 | Aoraki / Mount Cook | Gaps, and the big climb | Kārearea (falcon) | Ridges, updrafts, avalanches, always going up |
| 10 | Milford Sound / Piopiotahi | Water and gaps | The stoat again, much better | Waterfalls, sheer cliffs, the fiord below, then up Mitre Peak |

- 3, 4 and 5 are next to each other: the hot ground, then the lake, then the river that runs out of it.
- **Be tactful about anything Māori: neither conspicuously ignore it nor make fun of it.** Dave, January 1, 2027. How Claude is reading that, for Dave to change: springs, geysers, mountains and lakes are shown as beautiful, and the silliness belongs to the animals. Names are spelled right. The credits say plainly whose home a place is. No carvings, marae or sacred places as scenery, and nothing invented that looks like them, so Rotorua's valley and the mountains at its end are made up.
- **The level buttons on the start screen are temporary.** This is a story, not an app, so levels will be reached from a map. Dave, January 1, 2027. How to fit long names on it is still to be worked out.
- **Milford Sound / Piopiotahi is in a storm,** with rain, lightning, mist and splashes. Dave, January 2, 2027, who wasn't sure about sun at the end, as she may catch him sooner. Claude's answer is that the storm breaks when she gets the egg back, wherever that is, and keeps on if he gets away. Dave hasn't commented on that yet. Lightning is one soft flash at a time, seconds apart, and there's none with reduced motion.
- **Milford Sound is twice as long as the others, and its second half climbs Mitre Peak.** Dave, January 2, 2027: it's the last level, and the peak is famous. What's on the climb is Claude's first try: gorges, a hanging lake, a cleft behind a waterfall, forest sliding down as she runs up it, bare rock, and a ridge above the cloud. It ends on the shoulder, not the summit, as on Aoraki.
- **Places go by their right names, in full.** Dave, January 1, 2027, about Franz Josef Glacier / Kā Roimata o Hine Hukatere. (Waiau is the village's name, not the glacier's.) So Milford Sound / Piopiotahi has both too. Claude left Aoraki as it is, as its Māori name already comes first.
- Some of these places matter a great deal to Māori, Aoraki above all, so the climb shouldn't end on the summit. Check names, spelling and what's appropriate, and include them in the review by someone who knows te ao Māori.
- Each level has a full design in `levels/`, written by Claude's agents from `levels/brief.md`. Hardly any of it has been played.
- Working guesses, which Dave has no strong feelings about yet. Look at each again when its level is built:
  - Falling in 7 to 9 should hurt, so a missed jump on Aoraki has to be tried again, unlike in its design.
  - The river's thief is a catfish instead of an eel, as eels are a taonga.
  - The falcon isn't stealing. She thinks the egg is hers, as we found no evidence that falcons take eggs.
  - The stoat leaves level 1 with one of the aunt's feathers, and still wears it in level 10, where the last egg hatches when he's caught.
- To check before setting later thieves' speeds: a bot flew at about 30 a second by cutting its climbs short, faster than skipping on Taupō's glass (about 25).

## How it moves now

It began as a gray-box playground, and Dave found it good enough to build on (30 December 2026). The numbers are in `src/tuning.ts`, and the rules in `src/bird.ts`.

- A run-up fills a meter. Jumping with it full takes off, and uses it up. A clean landing gives some of it back, a sloppy one costs speed.
- Holding jump keeps the wings out. Diving gains speed, and pulling up at the right moment in a dive gives a boost. The window is 0.1 seconds, so it has to be felt coming: the wind rises and the wings tremble. Early or late gives nothing.
- Flying too slowly stalls, and only a dive gets out of it.
- Speed above a run fades unless it's earned again.

- On water, running in or landing gently at speed skims, until it slows to a paddle. Pressing jump within 0.1 seconds of touching down skips. Like swoops, it pays by how precise it is: near perfect gains a little speed, up to 20, so someone with good rhythm can cross any water, and sloppy ones run out. Later than that costs speed, and mashing does nothing. A press in time skips however hard the bird came down, and the first one off land or out of the air adds speed: a fair amount for any, and most for gliding in, which is harder. Without a press, a hard landing goes under. A ripple closes in under the bird and the wind rises as the moment comes. No speed can be gained until it's back on land. Dave likes it so far (30 December 2026), but hasn't skipped yet, so the timing is still untested by a person.

What we found out:

- Every shortcut so far was found by a bot: holding up, landing and taking off again, and one boost followed by jumping to the end. When the rules change, look for the next one.
- Dave's first 11 recorded runs took 25.7 seconds at best, all without diving. A near-perfect run takes 25.0 on foot and 16.8 flying. So it can be finished and enjoyed without the best move, and that move is what's left to find. Keep it that way.

## Still open

- **Every level as a chase.** Dave likes this so far (30 December 2026), but it isn't settled or tried. A different thief has an egg in each level and runs ahead with it. You snatch it back with one touch, with no fight. Catching it early is teased but really hard, and gets much easier as the level goes on, so it's likely by the end. It can get away, and then you lose and start the level again. Endless tries and no lives, which Dave has settled on.
  - The thief starts in sight. Dave, after playing a first one that slowly tired: it was too easy, obviously slowing down, and too far off.
  - **Thieves are faster early on.** Dave's suggestion, after catching the Northland stoat twice at about a quarter of the way without feeling they'd mastered anything (31 December 2026). Each level's `lead` and `leadFor` say how far ahead the thief bolts and how long that takes to fade. Catching one before halfway should take real skill. To watch: whether it now looks like it's tiring.
  - **The thief runs its own race.** Its speed never depends on where you are. It bolts with the egg at the start, the same every time, then keeps its own pace, a little quicker or slower by chance, and slower uphill. Dodging only ever costs it ground. Dave, 31 December 2026: letting you get close and then dashing off felt fake. Versions that tired, sprinted or waited depending on you all had that problem. It may get out of sight if you fall a lot.
  - **Different thieves move differently.** Dave, same day. The stoat darts, leaps, brakes so you shoot past, and doubles back. The eel is quicker than you on water, where it can sink, and slower on land. The magpie flies up and down, soars and drops. How each dodges depends on whether you come from above, level or below, with a crouch first that gives it away. It changes ways if you get onto its own.
  - After a fall you start again a little before the hole, not where you last stood. Dave, same day.
  - Levels have more height, with up to four ways one above the other. Dave, same day.
  - Claude's suggestion: your record is how soon you caught it.
  - The thief reacts to you in where it goes and when it dodges, with random choices so it can't be predicted. Dave, 31 December. Each try has a seed, so it can be played again exactly.
  - Dave's first targets for where it's caught: a perfect player no sooner than about 33% of the way, one as good but with human reactions at 50 to 60%, and a decent one at about 90%. Test with simulated players.
  - A level is closer to a minute than 30 seconds, so that starting over costs something. Dave, same day. If that's a decent player's minute, it's about 800 blocks, twice the test stretch.
  - No enemies apart from the thief, as it's really a race. Falls, spikes and other threats set you back and never end the try, though losing the time is as good as death for anyone but a very good player. This replaces the scattered enemies above.
  - Each chase ends with a replay of how it went: both paths, speed and the thief's lead. It has to be fun and like a game, not like office charts. Dave, same day.
  - They're in the game as Stoat, River (the eel's) and Magpie, in gray boxes, from easiest to hardest. `npm run chase` tries them with bots.
  - **How hard:** a new player gets through a level in a few tries, with a few more on each later level, and sometimes by luck. Coming back later, they beat the first one first go. Dave, same day. This replaces the percentages above as the target.
  - **Difficulty is about which tricks you know,** not how steady your hands are: swoops, clean landings, and skipping on water later. Someone nearly perfect who knows none of them can only just catch the thief. Someone who knows them all finds it easy. That's what makes mastering the controls mean something. The current direction, from 31 December 2026.
  - So a clean landing lets you take off again at once, and a rough one nearly stops you. `npm run tricks` races players with equal hands who know swoops, landings, both or neither.
  - **A swoop pays by how precise it is,** early or late, and is never all or nothing. Being roughly right helps a little, and the big gains are in the last few milliseconds. Dave, same day, after catching the eel a third of the way in. Half the boost is 35 ms off for now. Of Dave's first 32 recorded swoops, 8 were within 50 ms and 16 within 100 ms.
  - **The stoat is about right as the first level,** at a speed of 14.4, as long as later levels get significantly harder. An early impression from a handful of tries (31 December 2026), so it may well move.
  - **Some luck seems good.** How quick the thief is varies from try to try, so someone can get through the first level by luck, before mastering any tricks. That spreads the learning over more of the game, so later levels aren't all grind. Leaning this way for now. For scale: in Dave's winning run, the gap at 25 seconds would have been anywhere from 3 to 26 blocks against most stoats.
  - **How hard each level should be,** for a middling player: wins level 1 about 88% of the time, then steadily less, 20% by level 7 and 10% at level 10. The worst should hardly ever win level 1, and the best hardly ever lose. Retries are instant, so losing costs little. Dave, 31 December 2026. `npm run difficulty` scores levels and ten simulated people on one scale (a Rasch model) and works out the thief speeds to match.
  - **Each level's difficulty is a curve.** Dave asked for this after catching the gull at 26% of the way: winning should be possible, and winning early very hard (1 January 2027). The chance of having caught the thief is next to nothing before 40% of the way, then climbs steeply to the level's target. Each thief starts too fast to catch and tires.
    - Nobody sets these speeds by hand. After changing a course, run `npm run paces`, then `npm run difficulty 5 set`. They work them out from simulated races and write `src/paces.ts`. `speed`, `lead` and `leadFor` in the courses only matter for those without paces.
    - Check the result against recorded runs, so that nobody has to replay old levels. Then it's left alone until people who have never played try the finished game.
  - A catch gets a medal, so an easy level still has something to chase: gold by 40% of the way, silver by 60%, bronze after. Claude's idea, which Dave agreed to try.
  - Dave caught an easier version at 68% on his first try, feels near a beginner, and runs about as fast as the regular bot. Trust his runs over the bots'.
  - If every level is a chase, whether each part still needs its own kind of ending.
- The rest of the story: who took the eggs, and whether they hatch at the end, which Dave leans towards. Mating and raiding kūmara could be jokes along the way.
- Which enemies. Claude's list: kāhu (swamp harrier), stoat, eel, magpie, hedgehog, possum, goose. Check what each really does before leaning on it. For the endings: outrunning a stoat, escaping an eel, and catching the kāhu in the air.
- How a dive powerup teaches the pull as well as the dive. Claude's suggestion: a slam where you hit the ground, and a stronger wave if you pull out just above it, so the best use of the powerup is the expert move.
- What's in the way, and what gets bounced on. Sheep are the obvious one.
- **Levels need to be far more interesting,** and get harder. Dave, same day, after playing the three thieves. Claude's idea is places you'd remember, with one big idea to a level. The river is the first try: rapids, a hollow log, reeds, ducks to bounce off, a great waterfall, a jetty that gives way, rising air over hot mud, and a flood. Dave hasn't played it yet. The stoat's and magpie's levels are still plain.
- How many levels, and how they're made: by hand, in an editor, or in code.
- Whether there are other birds that handle differently. Only after one feels great.
