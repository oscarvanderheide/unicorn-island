#!/bin/sh
# From tests/tmp/film-<name>.webm (tests/tools/film-clip.mjs): a clip any phone plays, and a sheet with a still for every second.
for n in "$@"; do
  in=tests/tmp/film-$n.webm
  ffmpeg -v error -y -i "$in" -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -r 25 -c:v libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart "tmp-shots/film-$n.mp4"
  secs=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "tmp-shots/film-$n.mp4" | cut -d. -f1)
  ffmpeg -v error -y -i "tmp-shots/film-$n.mp4" -vf "fps=1,scale=450:-2,tile=4x$((secs / 4 + 1)):padding=4" -frames:v 1 "tmp-shots/film-$n.png"
  ls -l "tmp-shots/film-$n.mp4"
done
