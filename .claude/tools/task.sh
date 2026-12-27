#!/bin/bash
# One worktree per task for Unicorn Island, so sessions never share an index, a HEAD or a server.
#
#   .claude/tools/task.sh start <name>   new worktree .claude/worktrees/<name> on branch task/<name>, cut from the
#                                         latest main; prints its folder, its server port and its test port
#   .claude/tools/task.sh ship           (inside a task worktree, everything committed) rebase on the latest main,
#                                         check every game file parses and that what is drawn is
#                                         solid with every place in reach (tests/solid.sh), push to main, and upload the game to the
#                                         test address https://new.unicorn-island.pages.dev (.claude/tools/deploy-site.sh;
#                                         the girls play branch kids at https://unicorn-island.pages.dev)
#   .claude/tools/task.sh done [<name>]  remove a task's worktree and branch once all of it is on main
#   .claude/tools/task.sh tidy           remove every task worktree that is on main, clean and idle for 12 hours
#   .claude/tools/task.sh list           every task worktree: commits not yet on main, uncommitted files, last use
#   .claude/tools/task.sh install        put the shared git pre-commit check in place (start does this too)
#
# The main folder itself has main checked out; ship moves it forward when nothing there is in the way.
set -u
common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null) || { echo "not in the unicorn-island repository" >&2; exit 1; }
MAIN=$(dirname "$common"); WTS="$MAIN/.claude/worktrees"; HTTPS=https://github.com/oscarvanderheide/unicorn-island.git
say() { printf '%s\n' "$*"; }
die() { printf 'task.sh: %s\n' "$*" >&2; exit 1; }

fetch() { git -C "$MAIN" fetch -q origin main 2>/dev/null || git -C "$MAIN" -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch -q "$HTTPS" main:refs/remotes/origin/main || die "cannot fetch origin/main"; }
push() {   # push HEAD to main; ssh first, then HTTPS with the gh login (GitHub closed ssh connections on 2026-11-29)
  git push -q origin HEAD:main 2>/tmp/paper-push.$$ && return 0
  grep -qiE 'rejected|non-fast-forward|fetch first' /tmp/paper-push.$$ && return 2
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -q "$HTTPS" HEAD:main 2>/tmp/paper-push.$$ && { git -C "$MAIN" update-ref refs/remotes/origin/main HEAD; return 0; }
  grep -qiE 'rejected|non-fast-forward|fetch first' /tmp/paper-push.$$ && return 2
  cat /tmp/paper-push.$$ >&2; return 1
}
install_hook() {
  local h="$common/hooks/pre-commit"
  local body='#!/bin/sh
# installed by .claude/tools/task.sh: the checks live in the checkout being committed
f="$(git rev-parse --show-toplevel)/.claude/hooks/pre-commit.sh"
[ -f "$f" ] && exec sh "$f"
exit 0'
  [ -f "$h" ] && [ "$(cat "$h")" = "$body" ] && return 0
  [ -f "$h" ] && ! grep -q 'task.sh' "$h" && { say "note: $h exists and is not ours; left alone"; return 0; }
  printf '%s\n' "$body" > "$h" && chmod +x "$h"
}
ports() {   # a server port and a headless-Chrome port of its own per task name, the next free ones from a hash
  local n=$(( $(printf '%s' "$1" | cksum | cut -d' ' -f1) % 90 )) s c
  s=$((8800 + n)); while lsof -nP -iTCP:$s -sTCP:LISTEN >/dev/null 2>&1; do s=$((s + 1)); done
  c=$((9400 + n)); while lsof -nP -iTCP:$c -sTCP:LISTEN >/dev/null 2>&1; do c=$((c + 1)); done
  echo "$s $c"
}
watch_note() {   # what the continuity watchdog (game/watch.js) said in the last test run here; a note, never a stop
  local f t last changed
  f="$(git rev-parse --absolute-git-dir)/watch-last.json"
  changed=$(git diff --name-only origin/main...HEAD -- game/ | grep -E '\.js$' | grep -v -E '^game/(watch|devbar)\.js$')
  [ -n "$changed" ] || return 0
  last=$(git log -1 --format=%ct origin/main..HEAD -- game/)
  if [ ! -f "$f" ]; then say "note: no test ran in this worktree. Fine if there was nothing to see; otherwise one look (skill testing), and say what was not checked"; return 0; fi
  t=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['at'])" "$f")
  [ "${last:-0}" -gt "$t" ] && say "note: the game changed after the last test run with the continuity watchdog ($(python3 -c "import json,sys; d=json.load(open(sys.argv[1])); print(d['test'], d['env'])" "$f")). Fine for a plain fix; run nothing again only to be sure (skill testing)"
  python3 - "$f" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
if d['counted']:
    print(f"note: the last watched test run ({d['test']} {d['env']}) found {d['counted']} continuity problem(s): look at each (tmp-shots/watch/) and fix it or say why it is meant:")
    for l in d['lines']: print('  ' + l)
PY
}
solid_check() {   # what is drawn is solid, and every place still in reach (game/footing.js, tests/solid.sh): about a minute; on roodnoot, or as one run on the Mac while that is paused
  [ -n "$(git diff --name-only origin/main...HEAD -- game/ | grep -E '\.js$')" ] || return 0
  [ "${SOLID:-1}" = 0 ] && { say "note: shipped without the check of what is solid (SOLID=0)"; return 0; }
  local out r; out=$(ROOD=1 MAX=${SOLID_MAX:-240} sh tests/solid.sh 2>&1); r=$?
  [ $r = 0 ] && { printf '%s\n' "$out" | tail -1; return 0; }
  [ $r = 2 ] && { say "note: what is solid was NOT checked (roodnoot out of reach, or no turn for it within four minutes): run sh tests/solid.sh later, and say so to Oscar"; return 0; }
  printf '%s\n' "$out" | grep -E 'FAIL|ERR|^solid'
  die "not shipped: a place she can no longer reach, or something new she can stand in (above; tests/t-paper-solid.mjs says how to read it). Move the thing, or mark what she is meant to walk through with userData.walkIn = true. If it is not yours and cannot wait: SOLID=0 .claude/tools/task.sh ship, and tell Oscar"
}
feet_check() {   # does everything stand on the ground, and does no rock cut into it (tests/feet.sh): a list to look at, it stops nothing
  [ -n "$(git diff --name-only origin/main...HEAD -- game/ | grep -E '\.js$')" ] || return 0
  [ "${FEET:-1}" = 0 ] && { say "note: shipped without the check of what stands on the ground (FEET=0)"; return 0; }
  local out r; out=$(MAX=${FEET_MAX:-200} sh tests/feet.sh 2>&1); r=$?
  [ $r = 2 ] && { say "note: whether everything stands on the ground was NOT checked (no turn for it in time): run sh tests/feet.sh later"; return 0; }
  [ $r = 0 ] && { printf '%s\n' "$out" | tail -1; return 0; }
  say "note: not right on the ground (cut flat, sunk, floating, or a rock through its side). Look at each and fix it, or KNOWN=write (tests/t-paper-feet.mjs):"
  printf '%s\n' "$out"
}
cur_task() { local b; b=$(git symbolic-ref --short -q HEAD) || return 1; case "$b" in task/*) echo "${b#task/}";; *) return 1;; esac; }
idle_hours() { local t; t=$(git -C "$1" log -g -1 --format=%ct HEAD 2>/dev/null || git -C "$1" log -1 --format=%ct); echo $(( ($(date +%s) - ${t:-0}) / 3600 )); }
untracked() { git -C "$1" ls-files --others --exclude-standard; }
dirty() { git -C "$1" status --porcelain --untracked-files=no; }

remove_task() {   # $1 name; refuses unless everything is on origin/main and nothing is left uncommitted
  local name=$1 dir="$WTS/$1" br="task/$1"
  [ -d "$dir" ] || die "no worktree $dir"
  git -C "$dir" merge-base --is-ancestor HEAD origin/main || die "$br has commits that are not on main yet: ship them first (or say why they should go)"
  [ -z "$(dirty "$dir")" ] || die "$dir has uncommitted changes:
$(dirty "$dir")"
  [ -z "$(untracked "$dir")" ] || die "$dir has new files that are not committed (commit or delete them):
$(untracked "$dir")"
  local s; s=$(cut -d' ' -f1 "$(git -C "$dir" rev-parse --absolute-git-dir)/task-ports" 2>/dev/null)
  if [ -n "$s" ]; then for p in $(lsof -ti tcp:"$s" -sTCP:LISTEN 2>/dev/null); do ps -o command= -p "$p" | grep -q serve.py && kill "$p"; done; fi
  git -C "$MAIN" worktree remove --force "$dir" || die "could not remove $dir"   # (--force only for ignored test output: checked clean above)
  git -C "$MAIN" branch -D -q "$br" 2>/dev/null
  say "removed $dir and branch $br"
}

case "${1:-}" in
start)
  name=${2:-}; [[ "$name" =~ ^[a-z0-9][a-z0-9-]{1,40}$ ]] || die "give a short name: start treehouse-ladder"
  [ -e "$WTS/$name" ] && die "$WTS/$name exists already (another session?): pick another name"
  install_hook; fetch; "$0" tidy --quiet
  base=origin/main; git -C "$MAIN" merge-base --is-ancestor origin/main main 2>/dev/null && base=main   # local main may hold commits not pushed yet
  git -C "$MAIN" worktree add -q -b "task/$name" "$WTS/$name" "$base" || die "worktree add failed"
  read -r s c < <(ports "$name"); echo "$s $c" > "$(git -C "$WTS/$name" rev-parse --absolute-git-dir)/task-ports"
  say "worktree: $WTS/$name   (branch task/$name, from $base $(git -C "$WTS/$name" log -1 --format=%h))"
  say "go there: EnterWorktree with path $WTS/$name (or cd into it)"
  say "tests:    node cdp.mjs tests/t-paper-smoke.mjs        (runs on roodnoot, or here when that cannot be; no server needed)"
  say "server:   python3 serve.py $s        (only to open the game yourself: from the worktree root, in the background; it stops after 20 idle minutes)  ->  http://127.0.0.1:$s/game/"
  say "publish:  .claude/tools/task.sh ship      finished: .claude/tools/task.sh done"
  ;;
ship)
  name=$(cur_task) || die "ship from inside a task worktree (branch task/<name>); start one with: .claude/tools/task.sh start <name>"
  top=$(git rev-parse --show-toplevel); cd "$top" || exit 1
  [ -n "$(untracked "$top" | grep -E '^(game/|tests/t-)' )" ] && say "note: new files not committed (not shipped): $(untracked "$top" | grep -E '^(game/|tests/t-)' | tr '\n' ' ')"
  for try in 1 2 3; do
    fetch
    git rebase -q --autostash origin/main || die "the rebase on the latest main stopped on a conflict: resolve it (git status), git rebase --continue, then ship again"
    git merge-base --is-ancestor origin/main HEAD && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && { say "nothing to ship: main already has all of task/$name"; exit 0; }
    if [ $try = 1 ]; then sh tests/parse.sh >/tmp/paper-parse.$$ 2>&1 || { cat /tmp/paper-parse.$$; die "not shipped: a main file does not parse (above)"; }; watch_note; feet_check >/tmp/paper-feet.$$ 2>&1 & feet=$!; solid_check; wait $feet; cat /tmp/paper-feet.$$; rm -f /tmp/paper-feet.$$; fi
    push; r=$?
    [ $r = 0 ] && break
    [ $r = 2 ] && { say "main moved on meanwhile; rebasing again"; continue; }
    die "push failed"
  done
  [ $r = 0 ] || die "push kept being overtaken; try again"
  git -C "$MAIN" fetch -q origin main 2>/dev/null
  say "pushed $(git log -1 --format='%h %s' | cut -c1-90) to main"
  # move the old shared checkout forward when nothing there is in the way (it may hold another session's edits)
  shared=$(git -C "$MAIN" worktree list --porcelain | awk '/^worktree /{w=$2} /^branch refs\/heads\/main$/{print w}')
  if [ -n "$shared" ]; then git -C "$shared" merge -q --ff-only "$(git rev-parse HEAD)" 2>/dev/null && say "the shared checkout $shared is up to date" || say "note: the shared checkout $shared could not move forward (uncommitted edits there touch the same files, or it has commits of its own); left as it was"
  else git -C "$MAIN" branch -f main HEAD 2>/dev/null; fi
  # online: Cloudflare Pages builds nothing itself; this uploads a copy of game/ without notes or comments
  # (say "live" only when the upload says it finished: a refused build once went by unnoticed, 2026-12-21)
  out=$("$top/.claude/tools/deploy-site.sh" 2>&1) || true
  printf '%s\n' "$out" | grep -E "Deployment complete|NOT built|ERROR|✘" | sed 's/^/  /' || true
  grep -q "Deployment complete" <<<"$out" || die "pushed to main, but NOT published: the test address still has the old game"
  say "live at the test address: https://new.unicorn-island.pages.dev/   (the girls' https://unicorn-island.pages.dev/ has branch kids, unchanged)"
  ;;
done)
  fetch; name=${2:-$(cur_task)} || die "which task? done <name>"; remove_task "$name"
  ;;
tidy)
  fetch
  for dir in "$WTS"/*/; do dir=${dir%/}; name=$(basename "$dir")
    br=$(git -C "$dir" symbolic-ref --short -q HEAD 2>/dev/null) || continue
    [ "$br" = "task/$name" ] || continue
    git -C "$dir" merge-base --is-ancestor HEAD origin/main || continue
    [ -z "$(dirty "$dir")" ] && [ -z "$(untracked "$dir")" ] || continue
    [ "$(idle_hours "$dir")" -ge 12 ] || continue
    remove_task "$name"
  done
  [ "${2:-}" = --quiet ] || say "tidy: done"
  ;;
list)
  fetch
  for dir in "$WTS"/*/; do dir=${dir%/}; br=$(git -C "$dir" symbolic-ref --short -q HEAD 2>/dev/null) || continue
    ahead=$(git -C "$dir" rev-list --count origin/main..HEAD); behind=$(git -C "$dir" rev-list --count HEAD..origin/main)
    printf '%-28s %-24s %2s not on main, %3s behind, %2s uncommitted, %2s new files, idle %sh\n' "$(basename "$dir")" "$br" "$ahead" "$behind" \
      "$(dirty "$dir" | grep -c .)" "$(untracked "$dir" | grep -c .)" "$(idle_hours "$dir")"
  done
  ;;
install) install_hook && say "pre-commit check installed in $common/hooks/pre-commit" ;;
*) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
