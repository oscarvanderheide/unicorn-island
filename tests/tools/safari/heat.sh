#!/bin/sh
# What the game asks of the graphics chip and the processor, in milliwatts, in Safari's own engine on an Apple chip, with parts of the picture switched
# off one by one (heat.js has the names). No sound. The whole Mac is measured, so run it alone, and read each line against `still` (the game
# standing still) and against the `base` lines around it.
#   sh tests/tools/safari/heat.sh "http://127.0.0.1:<port>/game/?set=dorp&hz=0&heat=still,base,half,base"
cd "$(dirname "$0")" || exit 1
bin=${TMPDIR:-/tmp}/unicorn-heat
[ "$bin" -nt heat.swift ] || swiftc -O heat.swift -o "$bin" || exit 1
"$bin" "$1" "${2:-118}" heat.js save.json $3
