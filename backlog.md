# Backlog

What to do next on Swamp Chook, in order. This is the game's only task list until it's off the ground. [plan.md](plan.md) says what the game is, and only tasks go here.

## How to work on it

- Many of these begin as a talk with Dave. Ask, and don't pick for him. Say what the choice is, what each way would mean, and which you'd suggest. If that changes what the game is, change the plan to match, and keep it short.
- After changing a course, run `npm run paces` for its level. Leave difficulty alone otherwise, until after the release.
- An item is about one PR into `dev`. Delete it here in the same PR. Merging is Dave's.

## Next, in order

1. **The intro.** The story from start to end as a short list of scenes, agreed with Dave, and then the opening: she nods off, and the eggs go.
2. **The map,** instead of the temporary level buttons. It shows the places' names in full, opens levels as they're won, and saves how far you've got.
3. **The other cutscenes:** whatever the story has between levels, and the ending. They pose the same 3D models, from other views and maybe with more detail. `art/README.md` says what's kept for each character. The gull, the kāhu and the kārearea were only made to fly, so they need proper toes and talons, and poses with their wings folded.
4. **Music and better sounds.** Still missing: swell, geysers, glass, rain, thunder, waterfalls and a warning before avalanches.
5. **The finish.**
   - A logo and backdrop for the start screen, which also says that it needs a keyboard or gamepad
   - The credits: who made the software and the assets, such as any music that isn't ours. Nothing else goes there
   - The README, which still says it's all gray boxes
   - Take out what's for testing, such as the trail line behind her and the old test courses
   - Try a gamepad
6. **Go over all the art,** to make it more detailed and nicer. Dave says probably.
7. **Release,** with a new `screenshot.webp`, and put it on the site. Check there that the game's several files load.

## After the release

- **Rebalance,** from how real people get on. Skipping may be stingy: in simulation, someone about 10 ms off only just keeps up with running, and raising `skipBest` from 1.08 to about 1.12 is the first thing to try. Losing the rhythm also leaves you paddling to the shore with no way back into a skip.
- Simulated players can't back up or learn from a fall, and are clumsier than Dave. Fit them to recorded runs.
- Check whether cutting climbs short to fly low is quicker than every other way, as Waitomo's design says. It would spoil the lakes.
