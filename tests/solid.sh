#!/bin/sh
# t-paper-solid.mjs over the whole world, and one word at the end. On roodnoot in five parts side by side; while roodnoot is
# paused (.claude/tools/roodnoot.mjs) on the Mac in one part: one game, loaded once.
cd "$(dirname "$0")/.." || exit 1
out=$(mktemp -d)
i=0
pids=
parts="dorp,huis,winkel,kat bos,sneeuw,hol,grot,boomhut,blokhut,kersthuis,raket,palm,maan wei kasteel,kasteelzaal,kasteeltoren,schatkamer,kasteeltrap,kasteelpuzzel1,kasteelpuzzel2,kasteelpuzzel3 strand,regenboog,duik,vijverduik,duikboot,diepzee,verkeer,ziekenhuis,mri,schouwburg"
if grep -q '^const PAUSED = true' .claude/tools/roodnoot.mjs || [ "$ROOD" = 0 ]; then
  unset ROOD
  parts=$(echo $parts | tr ' ' ',')
fi
all=$(echo $parts | wc -w | tr -d ' ')
for sets in $parts; do
  i=$((i + 1))
  SETS=$sets PORT=$((${PORT:-9480} + i)) node cdp.mjs tests/t-paper-solid.mjs >"$out/$i" 2>&1 &
  pids="$pids $!"
done
# (MAX=<seconds>: no longer than that, for task.sh ship; roodnoot may be full of other tests)
if [ -n "$MAX" ]; then
  (sleep "$MAX"; kill $pids 2>/dev/null) >/dev/null 2>&1 &
  dog=$!
fi
wait $pids
[ -n "$MAX" ] && kill $dog 2>/dev/null
grep -h '^==\|^   \|ERR\|STUCK\|TEST ERROR\|EXC\|own grid' "$out"/*
n=$(cat "$out"/* | grep -c '^OK every place')
bad=$(cat "$out"/* | grep -c '^   FAIL')
into=$(cat "$out"/* | sed -n 's/^she can stand in something at \([0-9]*\) spots/\1/p' | awk '{s += $1} END {print s + 0}')
rm -r "$out"
echo "solid: $n of $all parts clean, $bad places or doors out of reach, she can stand in something at $into spots"
# (0: all clean. 1: something is wrong. 2: a part did not run to its end, and what did run is clean)
[ "$n" = "$all" ] && exit 0
[ "$bad" = 0 ] && exit 2
exit 1
