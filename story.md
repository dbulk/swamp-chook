# The story

A script to make a rough cut from. Like the plan, keep it short, and change what it says instead of adding to it.

## How it's told

One animated opening, then a chapter for each level. A chapter is quick, so that you're soon playing:

1. **A card:** one to three still panels, like a page of a comic, that introduce the thief and the place. "Chapter 1: The Stoat. Northland."
2. **The map:** New Zealand, with the aunt marching to the next place.
3. **The level.**

There's no talking. The only words are on the chapter cards and the map. Any key skips ahead, and trying a level again goes straight to the run.

## The opening

About 25 seconds. The wake-up is what matters, so if it runs long, cut from 1 to 3. The times are guesses.

A nest in a swamp, seen from the side, as in the game. Evening to begin with, and morning by shot 4.

| Shot | Seconds | What we see | What we hear |
|---|---|---|---|
| 1. The handover | 8.5 | Fade in. The nest is crowded, with everyone on top of the eggs. They look about and preen for a few seconds. Four parents get up and go, each in its own time. She's left on the nest, with ten eggs. The last parent stops and glances back | Swamp, evening, feet in reeds |
| 2. Dozing off | 4 | She sits upright and proper. Her eye droops, snaps open, and droops again. Her head sinks | Insects, and slow breathing |
| 3. The theft | 4.5 | She breathes slowly. The thieves run, fly and leap through, and each takes an egg, quicker and quicker until they overlap | Breathing, with a small sound for each egg |
| 4. The wake-up | 5 | The stoat is back for the last egg. He tiptoes off with it, freezes at a crunch, and looks back. She's still asleep. He smirks. Then one eye opens. She looks down at the empty nest. Nothing moves, for a beat too long. Her eye slides over to him, then her head, and his smirk goes | Breathing and one crunch of grass, then silence |
| 5. The chase | 3.5 | He bolts. She bursts off the nest, all feathers and legs, her dignity gone, and is out of the picture after him. Just the nest is left. Fade to black | The burst, then the music starts |

Then the card for chapter 1.

- Shot 4 is the joke, and shot 5 pays it off. The stillness has to last long enough for the burst to hit.
- It's her aunt's job going wrong, and not her own eggs. Pūkeko share nests: several females lay in one, and the group raises the chicks. So one small nest has a crowd of parents, and we never explain it.

## The chapters

The thieves and their characters are in [plan.md](plan.md#the-journey). What each card shows is still to be written, one at a time.

- At the end of chapter 1, the stoat leaves with one of her feathers. He wears it in chapter 10.

## Still open

- **The ending.** Perhaps it was all a dream.
- Whether the map comes before or after the card.
- What the map shows after a win, and how you go back to an earlier level.

## Working on the opening

- **The times** are one list at the top of `src/opening.ts`, with her poses under it. With `npm start`, `?opening` after the address plays it over and over, with a bar to drag. `?opening&still` is the one for reduced motion.
- **The swamp** is in `src/swamp-scene.ts`. What's far is flat, as in the game, and what's near has depth: the grass and raupō in `src/reeds.ts`. **The nest** is in `src/nest.ts`: straw in three dimensions, drawn once from the characters' angle, in a far and a near part with the birds between.
- **The thieves** are their models from the levels, fetched as the opening starts. One that isn't here in time is left out, and its egg goes by itself.
- **Still rough:** the sounds, and there's no music. The card for chapter 1 is plain.
