# 5. Waikato River and Huka Falls

## 1. The idea

The river carries you, and a skip keeps the speed of the water it touched, so the quickest line is from one tongue of fast water to the next. The moment: the river squeezes into a chute, gets louder and faster, and fires you off Huka Falls with your wings open, the thief falling just ahead.

## 2. The place

Checked, though several sources only through search summaries, and guesses are marked:

- **The outlet.** The river leaves Lake Taupō through control gates, which [regulate it between 50 and 319 m³/s](https://en.wikipedia.org/wiki/Huka_Falls). Our step below them is a guess.
- **A hot stream.** [Otumuheke Stream](https://doc.govt.nz/parks-and-recreation/places-to-go/central-north-island/places/taupo-area/things-to-do/spa-park-to-huka-falls-walk) joins it in Spa Park.
- **The chute and falls.** The river goes [from about 100 m wide to 15](https://en.wikipedia.org/wiki/Huka_Falls), then over a last drop usually given as 11 m. A [footbridge](https://doc.govt.nz/parks-and-recreation/places-to-go/central-north-island/places/taupo-area/things-to-do/huka-falls-lookout-walk) crosses it. *Huka* means [foam](https://teara.govt.nz/en/1966/huka-falls-and-aratiatia-rapids).
- **Aratiatia.** Below is a dam. [Sirens sound, the gates open](https://www.lovetaupo.com/en/scenic-attractions/aratiatia-rapids/), and a dry gorge becomes rapids. That's our flood.

**The thief is a problem.** Eels do take eggs, on thin evidence: a [1913 newspaper](https://dynamic-rsnz.natlib.govt.nz/newspapers/PWT19130805.2.3) has one full of yolks. But a [1933 one](https://dynamic-rsnz.natlib.govt.nz/newspapers/RMPOST19330311.2.38) says this stretch had always been free of them (summaries only, for both), and the council says there are [still none in the lake](https://taupodc.govt.nz/community/about-our-district). Tuna (eels) are also [a taonga, and guardians of waterways](https://www.doc.govt.nz/nature/native-animals/freshwater-fish/eels/tuna-a-tatou-taonga/), which makes one an awkward villain.

I suggest the **brown bullhead catfish**: a pest, [found through Lake Taupō and the Waikato, that survives a very long time out of water](https://www.boprc.govt.nz/media/373647/pa23-catfish-web.pdf). It has been [reported eating trout eggs](https://www.nzherald.co.nz/rotorua-daily-post/news/catfish-in-lake-rotorua-is-an-unwanted-christmas-present/XQUCQFS7JQJ4SGRB3BBH7GTGNU). I found nothing about birds' eggs. It would move just as the eel does.

**Take care.** The river is [a tupuna (ancestor) and a taonga](https://subsite.waikatoregion.govt.nz/community/your-community/iwi/a-maori-perspective-te-ao-maori/waikato-te-awa-a-taonga-treasure) to Waikato-Tainui and Ngāti Tūwharetoa.

- It is never the enemy: no face, voice, curse or taniwha.
- No canoes over the falls. I recall a story of deaths there, not checked.
- Aratiatia is named for the ancestor Tia. Use the name, not the story.
- Ask someone from Ngāti Tūwharetoa to look it over. Check whether Otumuheke takes a macron.

## 3. The minute

Length 900, den at 845, pit −60. Heights are the water or ground.

| Blocks | What's there | The player | The thief |
|---|---|---|---|
| 0–55 | Lake shore, y 0. Bouncer at 40 | Runs, and may take off | Bolts into the water |
| 55–125 | Slow water, flow 2. At 90 the gates drop it 6, then flow 6. Gate bridge above, 80–104 | Is carried for the first time, and tips over a small fall by accident | Under or over the bridge |
| 125–180 | Spa bank, y −6. Warm stream, brambles at 142, reeds 165–180 | Fills the meter, takes off | Slower. Hides in the reeds |
| 180–265 | Green river: flow 5, a rock at 199, eddy 202–209, flow 6 from 209. Two ducks. Bank 235–265 | Learns dark water is fast and pale water isn't | Straight through |
| 265–325 | **The chute.** Rock walls, flow 8, then 12, then 16. Footbridge at y −1, 296–322, by a ledge at y −3, 272–288 | Skips, or runs the bridge and takes off from its end | Stays in the water |
| 325–400 | **Huka Falls**, down 24 to y −30. Flow 10, then 6 from 355. Rising spray 337–351 | Flies, or folds up and drops to the fast water | Falls in full view |
| 400–480 | Hot bank. A hump, steam to rise on at 440–452, brambles at 425, a ledge way | Lands clean, takes off again | Slowest here |
| 480–660 | Gorge, flow 9, eddies 515–522 and 557–564. The boat wharf above gives way, 484–564. Bank from 590, hollow log 612–640, siren | Picks water, wharf or ledge | Any of the three, then the log |
| 660–845 | **Aratiatia.** Gates at 680, down 6. Flow 12, eddies 712–720 and 752–760, each behind a rock. At 800 a last lip, down 6 to land at y −42 | Reads it all at full speed, and is thrown at the thief | Quick, then 45 blocks of slow land |

**From `RIVER`:**

- **Keep:** the great fall and its 24 blocks, the spray, the collapsing jetty (now a boat wharf), reeds, a log, three ways through the gorge, the flood.
- **Move:** the fall from 420 to 325, so nearly everyone sees it on every try. The rapids go to the end.
- **Cut:** the brook and meadow, as this river starts full size. The lake of ducks, which is level 4's, down to two. The hot mud pit, which is level 3's. The sinking pads in the flood.

## 4. Three ways through

From a quick bot on the bare layout, with the new rule below but no swoops, forks, hazards or dodges, so they're rough.

| | To the falls | To the den | Result |
|---|---|---|---|
| Never skips | 27 s | 71 s | Loses, though the river helps |
| Skips 25 ms late | 21 s | 58 s | Loses by about 7 s, so needs clean landings and swoops too |
| Skips 12 ms late | 17 s | 42 s | Catches it at about 270, before the falls |

The thief takes about 51 s. **Skipping off fast water wins it.** Without it you should still win late by flying well (untested): a precise flyer does about 23 a second, a good skipper about 27 on flow 10 with the new rule. So nobody needs forcing down onto wide water.

## 5. The thief

- **Moves:** as the eel does now, 1.12 on water and 0.91 on land. The current doesn't change its speed, so reading it is the player's edge alone.
- **Dodges:** sinks in water. On land, skids if you're above, and leaps otherwise.
- **Forks:** the gate bridge, the hot bank's ledge, the gorge (three ways) and the rapids (two). None in the chute, so you share the fall.
- **Speed:** 15.2 to start, then tune.

## 6. New pieces

Only one.

**Skips carry the current.** Today `flow` moves the bird only while it's touching the water, so a good skipper gets almost nothing from it. On flow 14 the bot paddled quicker (19.9 a second) than it skipped (17.0).

- On each skip, store `carry` = the flow of the pool it touched.
- While in the air and `wet`, add `carry` to its movement across, not to `vx`, so skip height, `skipTop` and drag don't change.
- Land, a bouncer, a duck or being hurt clears it.
- Crossing an edge with a drop of more than 5, whether skimming or in mid-skip: add the flow or carry to `vx` once, clear `wet`, and allow wings. Today a bird in mid-skip goes over with its wings shut.
- Levels 4, 6 and 10 could use it.

**Eddies** need no code: a short pool at the same height with a flow of −1. You choose your first touch off land or a rock, and a tap of left shortens a hop a little. Test whether that's enough control.

## 7. Look and sound

- Clear blue-green water. Fast is dark and smooth with long streaks, eddies pale and turning.
- The roar starts at 235 and drowns the music by 310. Over the lip it cuts to wind, then the splash.
- The siren sounds as the thief passes 640.

## 8. What could go wrong

- **Paddlers trapped.** With eddies at −4 the bot took 40 s over the rapids. Keep them at −1 or gentler.
- **Too much free speed.** Paddling on flow 14 beats the thief, so keep above 12 to the chute's last 20 blocks.
- **Small steps.** Today every drop of 1 to 5 blocks adds the flow to `vx`, clears `wet`, and pays the first-skip bonus again. Don't build any.
- **Experts miss the fall** by catching the thief first. The slow water before it delays that, but not enough yet for the best.
- **Rocks hidden** by the look-ahead at 30 a second. Each needs foam well before it.

## 9. Questions for Dave

1. Catfish instead of the eel?
2. May the first trip over the falls slow down for a moment, or does nothing ever break the pace?
3. End at the Aratiatia dam and its siren, or keep it all wild river?
