#!/bin/sh
# pre-commit hook: preset edits must come with regenerated levels (src/presets/levels.gen.ts).
npx tsx scripts/levels.ts >/dev/null || exit 1
if ! git diff --quiet -- src/presets/levels.gen.ts; then
  echo "src/presets/levels.gen.ts was stale and has been regenerated; review it and stage it." >&2
  exit 1
fi
