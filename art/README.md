# Art

Each character has a folder here with its whole 3D model, so it can be posed again for a cutscene, seen from anywhere, or given more detail. The game itself only loads a small copy.

In `pukeko/`, `stoat/`, `possum/`, `hedgehog/`, `rat/`, `catfish/`, `gull/`, `kahu/`, `kea/` and `falcon/`, and the same for each one after them:

- `build-plan.mjs`: the source of the model, with its shape, colors, joints and proportions. Change the model here.
- `<name>.glb`: the whole rigged model in its real colors. It opens in Blender or anything else that reads glTF.

For all of them:

- `plan.mjs`: the shapes the thieves' sources are built with.
- `./rebuild.sh <name>`: makes the two files that come from the source, the `.glb` and the game's copy in `src/<name>.ts`. It needs Mojulo, and works on a computer that has never made the model before.
- `feathers.mjs`: where the pūkeko's feathers go, which `rebuild.sh` puts in `src/plumage.ts`. They're drawn by `src/coats.ts`, only in the opening.
- `index.html` and `sheet.js`: every pose on one page, drawn as the game draws them. `npx vite art`

The poses are in `src/poses.ts`, `src/stoat-poses.ts`, `src/possum-poses.ts`, `src/hedgehog-poses.ts`, `src/rat-poses.ts`, `src/catfish-poses.ts`, `src/gull-poses.ts`, `src/kahu-poses.ts`, `src/kea-poses.ts` and `src/falcon-poses.ts`, as the game plays them. Poses for cutscenes can use the same joints.

The old stoat is the same model with a gray face, and a feather that's hidden on the young one.

`reference/` is for photos to work from. It isn't in the repo, as they belong to other people.
