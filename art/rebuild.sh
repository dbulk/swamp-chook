#!/bin/bash
# ./rebuild.sh <name>: after editing art/<name>/build-plan.mjs, which is the real source of a character, makes its .glb and src/<name>.ts.
# Needs Mojulo, and makes the character there if it isn't yet. It never changes the site's own bird.
set -e; cd "$(dirname "$0")"; NAME=${1:?which character?}; STORE=${MOJULO_HOME:-$HOME/.mojulo}; TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
CLI=$(ls -d ~/.claude/plugins/cache/mojulo/mojulo/*/node_modules/mojulo/scripts/mcp-stdio.mjs | sort -V | tail -1); export MOJULO_DISTRIBUTION=claude-plugin
node $NAME/build-plan.mjs; REF=$(node -p "JSON.parse(require('fs').readFileSync('$NAME/rig.json')).ref")
node -e 'const f=require("fs"),[,ref,tmp,args]=process.argv,a=JSON.parse(f.readFileSync(args));f.writeFileSync(tmp+"/update.json",JSON.stringify({ref,patch:[{op:"set",path:"/plan",value:a.spec.plan}]}));f.writeFileSync(tmp+"/create.json",JSON.stringify({ref,...a}))' $REF $TMP $NAME/$NAME.args.json
echo "{\"ref\":\"$REF\",\"clips\":\"_all\",\"skinned\":true,\"lit\":true}" > $TMP/export.json
mojulo () { node "$CLI" call "$1" --json @$2 > $TMP/log 2>&1; }
mojulo update_character $TMP/update.json || mojulo create_character $TMP/create.json || { cat $TMP/log; exit 1; }
mojulo export_model $TMP/export.json || { cat $TMP/log; exit 1; }
node bake.mjs $NAME "$STORE/data/outcomes/$REF/model.glb"
if [ "$NAME" = pukeko ]; then node feathers.mjs; fi
