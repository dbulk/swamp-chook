# Swamp Chook

A fast running and flying game about a pūkeko chasing egg thieves the length of New Zealand. This says what the game is. Tasks are in [backlog.md](backlog.md), and each level's design is in `levels/`.

Keep this short. Change what it says instead of adding to it, and leave out who said what and when.

## The feel

- Running fast, smoothly, on the edge of what you can hit. If anything gets in the way of that, the feel wins.
- Hard at first, then easy, then about speed. You get better, not the bird.
- She always runs. Staying in the air takes timing, and holding buttons never gets you far.
- Diving and pulling up at the right moment is the fast way to fly, and skipping is the fast way over water. Nothing tells you, as finding out is the fun.
- Precision pays gradually, never all or nothing.
- Keyboard or gamepad. No phones.

## A level

- A thief has an egg and runs for its den. Touch it to get the egg back. If it gets home, you start again, as often as you like.
- The thief runs its own race. Its speed never depends on where you are. It starts too fast to catch and tires, so catching it early is very hard.
- It dodges, and picks between ways, partly by chance.
- Nothing kills you. Falls, brambles and bad landings cost time.
- About a minute long, and two for the last.
- Afterwards there's a replay, and a medal for how soon you caught it.
- No bosses, other enemies, powerups, pickups or puzzles.

Thieves' speeds come from simulated races, never by hand. After changing a course, run `npm run paces` for it. Difficulty is otherwise left alone until after the release.

## The journey

Ten real places from north to south, getting harder: land, then water, then big gaps, then everything.

| | Place | Thief | Its character |
|---|---|---|---|
| 1 | Northland | Stoat | Smug. Leaves with one of her feathers |
| 2 | Waitomo Caves | Possum | Greedy and a bit dim |
| 3 | Rotorua | Hedgehog | Grumpy, and insulted to be chased |
| 4 | Lake Taupō | Rat | Nervy and fussy |
| 5 | Waikato River | Catfish | Vain |
| 6 | Cook Strait | Gull | A loudmouth |
| 7 | Punakaiki | Kāhu | Cold and unhurried |
| 8 | Franz Josef Glacier / Kā Roimata o Hine Hukatere | Kea | Playful. It's all a game |
| 9 | Aoraki | Kārearea | Proud. Thinks the egg is hers |
| 10 | Milford Sound / Piopiotahi | The stoat again | Older, better at it, and wearing her feather |

Names are shown in full and spelled right. Nothing Māori is the joke, or is used as decoration.

## The bird

The aunt. Dignified, and not amused. She was meant to be minding the eggs.

## The look

Vintage New Zealand travel posters: flat shapes, few colors, a little mist, and each place its own. Skies are light, as she is dark. Characters are 3D models, drawn flat.

## Still open

- The story: how the eggs go, what happens between levels, and how it ends
- The map, and how it opens up
- What brings you back to a level you've finished
