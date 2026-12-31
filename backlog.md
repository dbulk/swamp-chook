# Backlog

What to do next on Swamp Chook, in order. This is the game's only task list until it's off the ground. [plan.md](plan.md) is the design: what's decided, what's only proposed and what's open. Decisions go there, and only tasks go here.

## How to work on it

- Most of these begin as a talk with Dave. Ask, and don't pick for him. Say what the choice is, what each way would mean, and which you'd suggest. Write what he decides in the plan the same day.
- Try things in gray boxes before making any art.
- When the rules or the test stretch change, run `npm run expert` for a new ghost and medal times, and `npm run players` to see what it does to players of different skill.
- An item is about one PR into `dev`. Delete it here in the same PR. Merging is Dave's.

## Next, in order

1. **Story.** Who the bird is, where it's going and why it's in such a hurry. A light one, but it steers most of what follows.
2. **The shape of the game.** How many levels there are and how long, what opens the next, and what brings you back to one you've finished: medals, ghosts, something hidden.
3. **Enemies, getting hurt and powerups.** One talk, as each answers the others.
   - Whether there are enemies, what they are and how you deal with them
   - Lives, hitpoints or neither, and what the story makes of it
   - What kinds of powerups there are, what they do and where they come from. One idea is a dive that shakes the ground
4. **A quick look at the art.** One bird and one screen of swamp, to see what it does to size, speed and what feels like a fair hit. Before making many levels.
5. **One real level with all of it,** played by someone new to the game, with `?plain` and no hints. See whether they find out about diving.
6. **More levels, all the art, and music.**

## Small things

- `screenshot.webp` is a gray box. Take a new cover once there's art
- The start screen has no logo or backdrop of its own yet
- A gamepad hasn't been tried
- The start screen could say that it needs a keyboard or gamepad, not only How to Play
- Simulated players can't back up or learn from a fall, and are clumsier than Dave. Fit them to recorded runs
