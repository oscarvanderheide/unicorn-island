#!/bin/bash
# Puts the game online (Cloudflare Pages, project unicorn-island). Two addresses since 2026-12-19 (Oscar: "i want this
# new island style on a separate branch s.t. my kids can continue playing the old one"):
#
#   deploy-site.sh        game/ of this checkout (main, with the new candy and forest islands) -> the test address
#                         https://new.unicorn-island.pages.dev   (task.sh ship calls this after the push)
#   deploy-site.sh kids   branch kids on GitHub (the game as it was on 2026-12-17, before the redesign) -> the girls'
#                         address https://unicorn-island.pages.dev
#
# The two are different sites to the browser, so the girls' saves are never touched by playing the test address.
# Builds a copy of game/ without notes or comments (.claude/tools/build-site.mjs: it refuses if a name is left in it)
# and uploads that copy. Runs from a temporary folder, so wrangler never sees the repository (2026-12-17: run inside
# it, wrangler made a config of its own and deployed paper/ notes and all).
set -eu
top=$(git rev-parse --show-toplevel)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
if [ "${1:-}" = kids ]; then
  git -C "$top" fetch -q origin kids 2>/dev/null ||
    git -C "$top" -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch -q https://github.com/oscarvanderheide/unicorn-island.git kids:refs/remotes/origin/kids
  rev=$(git -C "$top" rev-parse origin/kids)
  # the kids' game/ with today's build script (so the name check is the latest one)
  mkdir -p "$tmp/src/.claude/tools"
  git -C "$top" archive "$rev" game | tar -x -C "$tmp/src"
  cp "$top/.claude/tools/build-site.mjs" "$tmp/src/.claude/tools/"
  node "$tmp/src/.claude/tools/build-site.mjs" "$tmp/site"
  cf=main   # Cloudflare's production branch: the girls' address
else
  rev=$(git -C "$top" rev-parse HEAD)
  node "$top/.claude/tools/build-site.mjs" "$tmp/site"
  cf=new    # a preview branch: new.unicorn-island.pages.dev
fi
cd "$tmp"
WRANGLER_HIDE_BANNER=true npx -y wrangler pages deploy site --project-name unicorn-island --branch "$cf" \
  --commit-hash "$rev" --commit-message "$(git -C "$top" log -1 --format=%s "$rev" | cut -c1-80)" \
  --commit-dirty=true 2>&1 | grep -E "Success|Deployment complete|https://|ERROR|✘" | grep -v "@" || true
