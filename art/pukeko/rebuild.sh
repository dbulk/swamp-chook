#!/bin/bash
# Rebuild pukeko.glb and src/pukeko.ts after editing build-plan.mjs. Needs Mojulo, and only changes the game's own bird, never the site's.
set -e; cd "$(dirname "$0")"; HERE=$PWD; REF=${REF:-sk_4doczf2imv}; TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
CLI=$(ls -d ~/.claude/plugins/cache/mojulo/mojulo/*/node_modules/mojulo/scripts/mcp-stdio.mjs | sort -V | tail -1); export MOJULO_DISTRIBUTION=claude-plugin
node build-plan.mjs
node -e 'const f=require("fs"),p=JSON.parse(f.readFileSync("pukeko.args.json")).spec.plan;f.writeFileSync(process.argv[2],JSON.stringify({ref:process.argv[1],patch:[{op:"set",path:"/plan",value:p}]}))' $REF $TMP/update.json
echo "{\"ref\":\"$REF\",\"clips\":\"_all\",\"skinned\":true,\"lit\":true}" > $TMP/export.json
node "$CLI" call update_character --json @$TMP/update.json > $TMP/log 2>&1 || { cat $TMP/log; exit 1; }
node "$CLI" call export_model --json @$TMP/export.json > $TMP/log 2>&1 || { cat $TMP/log; exit 1; }
cp ~/.mojulo/data/outcomes/$REF/model.glb "$HERE/pukeko.glb"; node bake.mjs
