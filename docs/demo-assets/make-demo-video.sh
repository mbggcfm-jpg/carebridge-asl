#!/usr/bin/env bash
# Build final demo video locally once screen recording + voiceover exist.
# Usage:
#   ./make-demo-video.sh screen-recording.mp4 voiceover.wav final-demo.mp4
#   ./make-demo-video.sh screen-recording.mp4 none final-demo.mp4   # silent, captions only
# Burns captions-en.srt, forces 1920x1080, fails if result exceeds 3:00.
set -euo pipefail
cd "$(dirname "$0")"
SCREEN="${1:?screen recording mp4}"; VOICE="${2:?voiceover wav/mp3 or none}"; OUT="${3:-final-demo.mp4}"
VF="scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,subtitles=captions-en.srt:force_style='FontSize=22,PrimaryColour=&HFFFFFF,OutlineColour=&H000000,BorderStyle=1,Outline=2,MarginV=36'"
if [ "$VOICE" = "none" ]; then
  ffmpeg -y -i "$SCREEN" -vf "$VF" -c:v libx264 -pix_fmt yuv420p -r 30 -an "$OUT"
else
  ffmpeg -y -i "$SCREEN" -i "$VOICE" -vf "$VF" -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -shortest "$OUT"
fi
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
echo "duration_seconds=$DUR"
awk -v d="$DUR" 'BEGIN{ if (d>180) {print "FAIL: over 3:00 hard limit"; exit 1} print "OK: within 3:00" }'
