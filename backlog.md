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
7. **Cutscenes,** after all the art for play. They pose the same 3D models, from other views and maybe with more detail. `art/README.md` says what's kept for each character.

## Small things

- Before release, have someone from Te Arawa look at Rotorua, its words in the credits, and how its springs are shown
- Before release, have someone from Ngāti Tūwharetoa look at Lake Taupō, and ask what the credits should say about it. The island, the real mountains and the carvings are left out on purpose
- Before release, have someone from Ngāti Tūwharetoa or Waikato-Tainui look at the Waikato River, and ask what the credits should say. It's an ancestor, so it's never the enemy or the joke
- Before release, have someone from Te Ātiawa or another iwi of Te Tauihu or Wellington look at Cook Strait (Raukawa Moana), and ask what the credits should say about it. The Brothers (Ngā Whatu), Kupe and the octopus are left out on purpose
- Before release, have someone from Ngāti Waewae look at Punakaiki and the kāhu, and ask what the credits should say, and whether the level should be called Punangairi. Poutini, pounamu and faces in the rocks are left out on purpose
- Before release, have someone from Ngāi Tahu look at the glacier level, Aoraki and Milford Sound / Piopiotahi, and ask what the credits should say. The story behind the name Kā Roimata o Hine Hukatere is left out of the level on purpose
- Before the cutscenes, give the gull, the kāhu and the kārearea proper toes and talons, and poses with their wings folded. They were only made to fly
- Replace the temporary level buttons with a map that suits a story, and work out how to show the places' full names there, without shortening them
- `screenshot.webp` is a gray box. Take a new cover once there's art
- The start screen has no logo or backdrop of its own yet
- A gamepad hasn't been tried
- The start screen could say that it needs a keyboard or gamepad, not only How to Play
- Simulated players can't back up or learn from a fall, and are clumsier than Dave. Fit them to recorded runs
- **Balance skipping, once more people have played.** The last change (`skipSoft` 0.025) hasn't been played and may be stingy: in simulation, someone about 10 ms off only just keeps up with running. Raising `skipBest` from 1.08 to about 1.12 is the first thing to try. Losing the rhythm also leaves you paddling to the shore with no way back into a skip.
- **Play and tune the ten levels,** in gray boxes in `src/northland.ts`, `src/north.ts` and `src/south.ts`. Bots can finish them all, but the thieves' speeds are guesses, and better flyers often pass a thief without touching it.
- Check whether cutting climbs short to fly low is quicker than every other way, as Waitomo's design says. It would spoil the lakes.
- Still missing from the level designs: story endings (the stoat's feather, the egg hatching), new sounds (the swell, geysers, glass), and avalanche warnings
