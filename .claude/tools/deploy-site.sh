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
#   deploy-site.sh fair   game/ of this checkout, the fair that takes the candy island's place while it is being built
#                         (docs/islands/regenboog-fair-plan.md) -> a preview of its own, https://fair.unicorn-island.pages.dev
#   deploy-site.sh castle game/ of this checkout, the try-out of the new castle island (game/set-proef*.js,
#                         docs/islands/kasteel-nieuw-plan.md) -> a preview of its own, https://castle.unicorn-island.pages.dev,
#                         which opens on that island by itself
#
# Any other word is refused, and so is anything but these four names right before the upload: a slip never lands on
# another address than the one that was asked for.
# Builds a copy of game/ without notes or comments (.claude/tools/build-site.mjs: it refuses if a name is left in it)
# and uploads that copy. Runs from a temporary folder, so wrangler never sees the repository (2026-12-17: run inside
# it, wrangler made a config of its own and deployed paper/ notes and all).
set -eu
top=$(git rev-parse --show-toplevel)
want=${1:-new}
case "$want" in
  new | kids | fair | castle) ;;
  *) echo "deploy-site.sh: '$want' is no address (nothing, kids, fair or castle). Nothing uploaded." >&2; exit 1 ;;
esac
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
if [ "$want" = kids ]; then
  git -C "$top" fetch -q origin kids 2>/dev/null ||
    git -C "$top" -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch -q https://github.com/oscarvanderheide/unicorn-island.git kids:refs/remotes/origin/kids
  rev=$(git -C "$top" rev-parse origin/kids)
  # the kids' game/ with today's build script (so the name check is the latest one)
  mkdir -p "$tmp/src/.claude/tools"
  git -C "$top" archive "$rev" game | tar -x -C "$tmp/src"
  cp "$top/.claude/tools/build-site.mjs" "$tmp/src/.claude/tools/"
  node "$tmp/src/.claude/tools/build-site.mjs" "$tmp/site"
  cf=main   # Cloudflare's production branch: the girls' address
elif [ "$want" = fair ]; then
  [ -f "$top/game/fair.js" ] || { echo "deploy-site.sh fair: this checkout has no fair in it. Nothing uploaded." >&2; exit 1; }
  [ -z "$(git -C "$top" status --porcelain -- game)" ] || { echo "deploy-site.sh fair: commit game/ first. Nothing uploaded." >&2; exit 1; }
  rev=$(git -C "$top" rev-parse HEAD)
  node "$top/.claude/tools/build-site.mjs" "$tmp/site"
  cf=fair   # a preview branch: fair.unicorn-island.pages.dev
elif [ "$want" = castle ]; then
  [ -f "$top/game/set-proef.js" ] || { echo "deploy-site.sh castle: this checkout has no try-out in it. Nothing uploaded." >&2; exit 1; }
  [ -z "$(git -C "$top" status --porcelain -- game)" ] || { echo "deploy-site.sh castle: commit game/ first. Nothing uploaded." >&2; exit 1; }
  rev=$(git -C "$top" rev-parse HEAD)
  node "$top/.claude/tools/build-site.mjs" "$tmp/site"
  # (the bare address opens the try-out, not the game's own beginning)
  python3 -I - "$tmp/site/index.html" <<'PY'
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
i = s.index('<meta')
open(p, 'w', encoding='utf-8').write(s[:i] + "<script>if (!location.search) location.replace('?set=proef&music')</script>\n" + s[i:])
PY
  cf=castle   # a preview branch: castle.unicorn-island.pages.dev
else
  # (the fair is not for the test address until it is on main)
  if [ -f "$top/game/fair.js" ] && ! git -C "$top" merge-base --is-ancestor HEAD origin/main; then
    echo "deploy-site.sh: this is the fair, not yet on main: use 'deploy-site.sh fair'. Nothing uploaded." >&2; exit 1
  fi
  rev=$(git -C "$top" rev-parse HEAD)
  node "$top/.claude/tools/build-site.mjs" "$tmp/site"
  cf=new    # a preview branch: new.unicorn-island.pages.dev
fi
case "$want:$cf" in
  new:new | kids:main | fair:fair | castle:castle) ;;
  *) echo "deploy-site.sh: '$want' would go to '$cf'. Nothing uploaded." >&2; exit 1 ;;
esac
cd "$tmp"
WRANGLER_HIDE_BANNER=true npx -y wrangler pages deploy site --project-name unicorn-island --branch "$cf" \
  --commit-hash "$rev" --commit-message "$(git -C "$top" log -1 --format=%s "$rev" | cut -c1-80)" \
  --commit-dirty=true 2>&1 | grep -E "Success|Deployment complete|https://|ERROR|✘" | grep -v "@" || true
