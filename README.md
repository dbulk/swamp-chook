# Game Template

Tap 1 to 9 in order, as fast as you can.

![Game Template](screenshot.webp)

## Make a game from this

Delete this section when you're done.

1. Press **Use this template** on GitHub, make the new repo public, and clone it. Check the name for trademarks first.
2. Put the game's name in. This covers the package, script, element, page title, storage keys and this file:

   ```sh
   git grep -lzE 'game-template|template-game|Game Template' | xargs -0 perl -pi -e 's/game-template/pebble/g; s/template-game/pebble-game/g; s/Game Template/Pebble/g'
   ```

3. Change the description, here, in `package.json` and on GitHub, and draw the icon in `src/public/icon.svg`: a 32×32 square whose background has `rx='6'`. Then `node icons.mjs <game>` in the games folder makes `apple-touch-icon.png` from it.
4. Make a `dev` branch. PRs go into it, and it is merged into `main` to release.
5. Replace the placeholder game: `game.ts`, its test, the tones in `sound.ts`, `styles.ts`, and most of `main.ts` and its test. Everything around the play comes from [`game-shell`](https://github.com/dbulk/game-shell): the start screen, pausing, dialogs, volume and high scores, with a count-in and saved games if you ask for them. Its README says how. Give the start screen a `logo`, a `backdrop` made with `Scene`, and colors of its own on `.start`, as Rocket Rubble does.
6. Name the game's board in `src/public/scores.json`, and set both limits on it to about three times what a near-perfect player gets. The tables put the highest score first. A game without scores deletes that file and its test, the `scores` option in `main.ts`, and the section on high scores below.
7. Replace `screenshot.webp` and `screenshot-dark.webp`, or delete the dark one if the game has one look. Releases need the first.
8. Start `CHANGELOG.md` over.

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/game-template/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/game-template/game-template.js"></script>
<template-game style="height: 700px"></template-game>
```

It fills the box it's given, so give it a height. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The player's ten best games, their initials and the sound setting are kept in `localStorage`, under keys starting with `game-template:`.

### Your name or logo

Set `byline` for a text under the game's name, and `credits-logo` for a logo on the credits page. With `credits-logo-dark` too, it shows whichever logo suits its background:

```html
<template-game byline="by Us" credits-logo="/logo.svg"></template-game>
```

### Sound

By itself the game has its own sound button. Set `effects-volume`, from 0 to 1, and it uses that and hides its button. The element's `channels` property lists the sounds it has, `['effects']` here.

```js
document.querySelector('template-game').setAttribute('effects-volume', '0.5');
```

### High scores

By itself the game shows only the player's own ten best. To have public scores, set the element's `scores` property to an object that keeps them:

```js
await customElements.whenDefined('template-game');
document.querySelector('template-game').scores = {
  start () {}, // a new game has begun
  async top (board) { return { week: [], all: [{ initials: 'ABC', score: 500 }] }; },
  async submit (board, initials, score) { /* store it, and return the same as top() */ }
};
```

- Each table has up to ten scores, highest first. `board` is always `'main'` here.
- The game asks for three initials, A to Z, when a score makes either table, and then calls `submit`.
- To turn down some initials, throw an error whose `name` is `InitialsError`, and the game asks for others. After any other error it shows the player's own scores.
- Scores come from the browser, so anyone can make one up. `scores.json`, beside the script, helps you turn down the unbelievable ones: for each board, the `most` a game can score and the most `perSecond` since it began. They are about three times what a near-perfect player manages.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)
