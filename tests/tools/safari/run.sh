#!/bin/sh
# What the game takes in Safari's own engine, on the Mac: loads it in a small window off the screen, taps the save, walks (or
# with TOUR=1 goes past the islands, with FLY=1 flies over the fair) and prints every second what the page's process and the graphics process hold.
#   sh tests/tools/safari/run.sh http://127.0.0.1:<port>/game/ [seconds]        the last line is the peak
# PLAY=1 wanders about all the islands and taps like a child: give it 240 seconds, memory rises for two or three minutes.
# Run it alone: beside other games it loads too slowly to compare.
cd "$(dirname "$0")" || exit 1
bin=${TMPDIR:-/tmp}/unicorn-safari
[ "$bin" -nt web.swift ] || swiftc -O web.swift -o "$bin" || exit 1
[ -n "$TOUR" ] && do=tour.js || do=probe.js
[ -n "$FLY" ] && do=fly.js
[ -n "$PLAY" ] && do=play.js
"$bin" "$1" "${2:-45}" "$do" save.json
