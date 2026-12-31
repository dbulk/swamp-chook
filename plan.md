# Swamp Chook

A running and flying platformer starring a pūkeko, which is a swamp hen. It's hard the first time, easy once you've mastered the controls, and then about speed. This is the design: what Dave has decided, what Claude has only proposed, and what's open. The tasks are in [backlog.md](backlog.md).

## Decided

Dave, 30 December 2026:

- **Feel comes first:** the excitement of running fast, feeling smooth, and being on the edge of what you can hit. If something else gets in its way, feel wins.
- **The best feeling is getting away with it:** working out that you can fly through most of a level, once you're good enough.
- **Hard at first, then easy, then speed running.** Getting better means the player's own skill, not upgrades.
- **Staying in the air takes timing.** Holding buttons must never fly you through a level. Dave, after first playing it: holding right, jump and up gave an easy wave with a slow descent.
- **No puzzles** to carry the game.
- **Phones can be given up** for the feel. It needs a keyboard or a gamepad.
- **Players discover the moves, unguided.** Down stays the dive, and nothing tells you that diving then pulling up is the fast way. Finding it should be gratifying. Dave, 30 December 2026, after 11 recorded runs (best 25.7 s, against 16.8 s for the expert bot) in which he never dived.
- **Powerups may nudge towards a move,** such as one that makes a dive shake the ground and hurt enemies. Dave's idea, same day, details open.
- **It will have powerups,** as great platformers do. Later, along with how well simulated players use them. Dave, 30 December 2026.
- **Simulated players of different skill** measure the levels, compared against Dave's own recorded runs. They judge how hard, fair and learnable a level is, not whether it's fun. Dave, 30 December 2026.
- **The name,** and with it the pūkeko.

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

## How it moves now

It began as a gray-box playground, and Dave found it good enough to build on (30 December 2026). The numbers are in `src/tuning.ts`, and the rules in `src/bird.ts`.

- A run-up fills a meter. Jumping with it full takes off, and uses it up. A clean landing gives some of it back, a sloppy one costs speed.
- Holding jump keeps the wings out. Diving gains speed, and pulling up at the right moment in a dive gives a boost. The window is 0.1 seconds, so it has to be felt coming: the wind rises and the wings tremble. Early or late gives nothing.
- Flying too slowly stalls, and only a dive gets out of it.
- Speed above a run fades unless it's earned again.

What we found out:

- Every shortcut so far was found by a bot: holding up, landing and taking off again, and one boost followed by jumping to the end. When the rules change, look for the next one.
- Dave's first 11 recorded runs took 25.7 seconds at best, all without diving. A near-perfect run takes 25.0 on foot and 16.8 flying. So it can be finished and enjoyed without the best move, and that move is what's left to find. Keep it that way.

## Still open

- How a dive powerup teaches the pull as well as the dive. Claude's suggestion: a slam where you hit the ground, and a stronger wave if you pull out just above it, so the best use of the powerup is the expert move.
- Which way the art goes. There is a pūkeko model already, made for the splash.
- What's in the way, and what gets bounced on. Sheep are the obvious one.
- How many levels, and how they're made: by hand, in an editor, or in code.
- Whether there are other birds that handle differently. Only after one feels great.
