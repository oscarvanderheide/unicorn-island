#!/bin/bash
# Puts the game online at https://unicorn-island.pages.dev (Cloudflare Pages, project unicorn-island).
# Builds a copy of game/ without notes or comments (.claude/tools/build-site.mjs: it refuses if a name is left in it)
# and uploads that copy. Runs from a temporary folder, so wrangler never sees the repository (2026-12-17: run inside
# it, wrangler made a config of its own and deployed paper/ notes and all). task.sh ship calls this after the push.
set -eu
top=$(git rev-parse --show-toplevel)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
node "$top/.claude/tools/build-site.mjs" "$tmp/site"
cd "$tmp"
WRANGLER_HIDE_BANNER=true npx -y wrangler pages deploy site --project-name unicorn-island --branch main \
  --commit-hash "$(git -C "$top" rev-parse HEAD)" --commit-message "$(git -C "$top" log -1 --format=%s | cut -c1-80)" \
  --commit-dirty=true 2>&1 | grep -E "Success|Deployment complete|https://|ERROR|✘" | grep -v "@" || true
