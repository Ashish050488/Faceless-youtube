#!/usr/bin/env bash
# Official product clip → frames for the render kit (PRODUCTION_SPEC §1/§10: ≤ 3 s each, muted, our graphics on top).
#   render/tools/clip_frames.sh <clip.mp4> <start_s> <dur_s ≤ 3> <work_dir> <name> [max_h=1920]
# Writes <work>/clips/<name>/001.jpg … at 30 fps (no audio is ever taken), scaled to ≤ max_h px tall, and prints
# "<name>: N frames, W×H". Use in cues.kit.json as {"type": "clip", "name": "<name>", "at": …} (full-bleed by default)
# or {"type": "fullbleed", "clip": "<name>", …}. For a moving cut-out, put PNG frames with alpha in the same folder.
set -euo pipefail
SRC=$1; SS=$2; DUR=$3; WORK=$4; NAME=$5; MAXH=${6:-1920}
awk -v d="$DUR" 'BEGIN { exit !(d > 0 && d <= 3) }' || { echo "clip $NAME: duration $DUR s — must be > 0 and ≤ 3 s (PRODUCTION_SPEC §1)"; exit 1; }
OUT=$WORK/clips/$NAME; rm -rf "$OUT"; mkdir -p "$OUT"
ffmpeg -nostdin -v error -ss "$SS" -t "$DUR" -i "$SRC" -an -vf "fps=30,scale=-2:'min($MAXH,ih)'" -q:v 3 "$OUT/%03d.jpg"
N=$(ls "$OUT" | wc -l); WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$OUT/001.jpg")
echo "$NAME: $N frames, $WH"
