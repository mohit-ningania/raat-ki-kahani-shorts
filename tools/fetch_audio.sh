#!/bin/bash
# Downloads the music bed and sound effects every video uses into videos/<slug>/audio/.
# These files are third-party (Incompetech CC BY 4.0, Mixkit Free License) and are not re-hosted in this repo.
# Usage: tools/fetch_audio.sh videos/<slug> [videos/<slug> ...]
set -euo pipefail
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
UA="Mozilla/5.0"
curl -sSfL -A "$UA" -o "$TMP/sneaky.mp3" "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sneaky%20Adventure.mp3"
# name:mixkit-id:seconds kept after trimming leading silence
SFX="whoosh:1490:1.4 swoosh:1474:1.2 pop:2364:0.5 bubble:2357:0.38 thud:2182:0.42 boom:2908:2.2 hit:2902:1.8 fail:2876:1.5 shutter:1133:0.35 click:2568:0.2 ding:2870:1.4 sparkle:3083:1.5 poof:3082:1.4 bell:933:1.6 snip:2378:0.6 punch:2198:0.5"
for s in $SFX; do IFS=: read -r name id _ <<<"$s"; curl -sSfL -o "$TMP/$id.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id.wav"; done
for v in "$@"; do
  mkdir -p "$v/audio"
  ffmpeg -v error -y -i "$TMP/sneaky.mp3" -t 60 -ar 48000 "$v/audio/music.mp3"
  for s in $SFX; do
    IFS=: read -r name id len <<<"$s"
    fade=$(python3 -c "print(max(0, $len - 0.25))")
    ffmpeg -v error -y -i "$TMP/$id.wav" -af "silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:$len,afade=t=out:st=$fade:d=0.25" -ar 48000 -ac 2 "$v/audio/$name.wav"
  done
  echo "audio ready: $v"
done
