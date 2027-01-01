# Brief for designing a level

Shared by all ten level designs. Read this, then `../plan.md` (above all "The journey" and "Every level as a chase"), `../src/levels.ts`, `../src/world.ts`, `../src/thief.ts` and `../src/tuning.ts`. Look at `../src/bird.ts` where you need an exact rule. Kūmara, te ao Māori and what to steer clear of are in `../../names.md`.

## The game

A pūkeko, the aunt who nodded off, chases a thief that has taken an egg. One touch gets it back. If the thief reaches its den, you lose and try again, as often as you like. No fights, no lives, no other enemies. Obstacles, falls and spikes only cost time. A level takes about a minute and is about 840 blocks long. It should be a racing line to master, with places people remember and tell a friend about.

Nothing explains the moves. A level sets up situations where a move happens nearly by accident, then asks for it on purpose, then turns it around near the end.

## The bird, in blocks and seconds (the bird is about 1 wide)

- Always runs, at 15. Controls: left, right, up, down, jump. Nothing else, and don't add a button.
- A running jump is about 4.8 high and 12 long. A bounce is 3.5 high, or 6 with jump held.
- 0.8 s at full speed fills a meter. Jumping with it full takes off, climbing for up to 0.75 s at 13 a second. A plain glide then carries about 70 blocks.
- Swoop: hold down to dive, then up. The boost is up to 18, half that at 35 ms off, and very little at 100 ms. Someone precise can stay in the air for ever, at about 23 a second, so open air always favours them. Only a roof, wind or something else in the way changes that.
- Landing in a glide lets you take off again at once. Dropping in hard nearly stops you.
- Water: press jump within 0.1 s of touching down to skip. Near perfect gains a little, up to 20, and sloppy loses speed. A miss ends in paddling at 4.5 until land. No taking off from water. Landing hard without a press goes under.
- A fall puts you back about 12 blocks before the hole. Being hurt knocks you back.
- The view is about 29 blocks across, and wider at speed.

## The thief

It bolts at the start, then runs its own race. **Its speed never depends on where the player is.** It picks its way at forks, partly by chance and partly to avoid you, and dodges when you're close, which only ever costs it ground. Each thief moves in its own way. The first level's speed is 14.4, and later ones go up in small steps: 0.4 is a big difference.

## What exists to build with

Ground with slopes, boxes, spikes (brambles), pools with a current, waterfalls, bouncers, moving things, ducks to bounce off, pads that sink, rising air, covers that hide you (a log, reeds), and forks with up to four ways one above the other.

## Who owns what

So ten levels don't share one trick, each has its own big idea. Use others' ideas lightly, if at all.

1. Northland, land, stoat: roofs and slopes that make a first swoop happen by accident. Kūmara patch, paddocks with sheep, woolshed, kauri bush, dunes to the beach. The easiest, and the first thing anyone plays.
2. Waitomo Caves, land, possum: low roofs, dark, glowworms. Flying close to a ceiling.
3. Rotorua, land with a little water, hedgehog: geysers and mud on a rhythm you can read and ride. A gentle first skip.
4. Lake Taupō, water, Norway rat: learning to skip, on long open water. Why not just fly over it? Find a good answer.
5. Waikato River and Huka Falls, water, eel: currents and the great fall. Start from `RIVER` in `src/levels.ts`, and improve it.
6. Cook Strait, water, black-backed gull: water that rises and falls, and wind.
7. Punakaiki, gaps, kāhu: sea stacks and blowholes. Start from `MAGPIE` in `src/levels.ts`, and improve it.
8. Franz Josef Glacier, gaps, kea: ice, crevasses, ledges that break.
9. Aoraki / Mount Cook, gaps, falcon: one long climb, gaining height against gravity. It must not end on the summit.
10. Milford Sound / Piopiotahi, water and gaps, the stoat from level 1, much better: the hardest, using everything learned.

## What to write

One file, `levels/<number>-<name>.md`, at most about 1,200 words, plain and concrete:

1. **The idea** in two sentences, and the moment people will talk about.
2. **The place:** what's really there that shapes the level, with links to sources. Check that the thief lives there and takes eggs, and suggest another if not. Give names with correct spelling and macrons. Flag anything of cultural weight, and stay clear of sacred stories, carvings and patterns.
3. **The minute:** a table of 6 to 9 sections with start and end in blocks, what's there, what the player does, and what the thief does.
4. **Three ways through:** someone new, someone decent, someone who has mastered it. Which skill wins it, and what it costs to lack it.
5. **The thief:** how it moves, its dodges, its forks, a suggested speed.
6. **New pieces it needs:** each with exact rules that work in a fixed-step simulation with no randomness of its own, its numbers, and whether other levels could use it. As few as possible, and none that a simpler thing could do.
7. **Look and sound:** a few lines.
8. **What could go wrong:** shortcuts, unfairness, anything likely to be boring.
9. **Questions for Dave:** at most three, only ones that are really a matter of taste.

Mark what you've checked and what you're guessing. The repo is public: no comparisons to other companies' games, and nothing personal.
