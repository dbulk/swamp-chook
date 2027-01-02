# Swamp Chook

A swamp hen that runs, jumps and very nearly flies. It's early days, so it's all gray boxes.

![Swamp Chook](screenshot.webp)

It needs a keyboard or a gamepad.

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/swamp-chook/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/swamp-chook/swamp-chook.js"></script>
<swamp-chook style="height: 700px"></swamp-chook>
```

It fills the box it's given, so give it a height. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The sound setting is kept in `localStorage`, under keys starting with `swamp-chook:`.

### Your name or logo

Set `byline` for a text under the game's name, and `credits-logo` for a logo on the credits page. With `credits-logo-dark` too, it shows whichever logo suits its background:

```html
<swamp-chook byline="by Us" credits-logo="/logo.svg"></swamp-chook>
```

### Sound

By itself the game has its own sound button. Set `effects-volume`, from 0 to 1, and it uses that and hides its button. The element's `channels` property lists the sounds it has, `['effects']` here.

```js
document.querySelector('swamp-chook').setAttribute('effects-volume', '0.5');
```

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

[plan.md](plan.md) is the design, and [backlog.md](backlog.md) what's next.

### Playtesting

`npm start` adds sliders for everything that affects feel, which H hides, and saves each run you play to `playtest/runs/` on your computer. None of that is in the build. Add `?plain` to the address to record someone without showing them the sliders or the expert's ghost.

- `npm run runs` plays the saved runs again and says how they went
- `npm run players` has simulated players of different skill try the test stretch
- `npm run chase` has them chase the thief, and says where it's caught
- `npm run paces` works out how fast each thief goes along its course, and `npm run difficulty 5 set` adjusts that to how hard each level should be. Run both after changing a course
- `npm run tricks` shows what swoops and clean landings are worth in a chase
- `npm run expert` searches for a near-perfect run, for the ghost

## License

[MIT](LICENSE). The lettering is [Jost](https://github.com/indestructible-type/Jost), under the [Open Font License](src/public/jost-license.txt).
