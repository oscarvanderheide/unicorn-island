#!/bin/sh
# Does everything stand on the ground (t-paper-feet.mjs)? One run, about a minute. Prints FEET lines: what is new and not right.
# 0: nothing new. 1: something. 2: it did not run to its end
cd "$(dirname "$0")/.." || exit 1
out=$(mktemp)
PORT=${PORT:-9560} node cdp.mjs tests/t-paper-feet.mjs >"$out" 2>&1 &
pid=$!
if [ -n "$MAX" ]; then
  (sleep "$MAX"; kill $pid 2>/dev/null) >/dev/null 2>&1 &
  dog=$!
fi
wait $pid
[ -n "$MAX" ] && kill $dog 2>/dev/null
grep '^FEET\|^FAIL\|^feet:' "$out"
grep -q '^feet:' "$out" || { rm "$out"; exit 2; }
grep -q '^FEET\|^FAIL' "$out" && { rm "$out"; exit 1; }
rm "$out"
