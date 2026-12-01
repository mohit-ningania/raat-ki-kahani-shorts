#!/bin/bash
# renders slugs listed in queue.txt one at a time; stops when a line "END" is reached
Q=$(dirname "$0")/queue.txt
cd "${ENGINE_REPO:-../faceless-youtube-shorts-3d}"
export PRODUCER_PLAYER_READY_TIMEOUT_MS=600000 PRODUCER_PUPPETEER_PROTOCOL_TIMEOUT_MS=600000
n=1
while true; do
  slug=$(sed -n "${n}p" $Q)
  if [ -z "$slug" ]; then sleep 20; continue; fi
  [ "$slug" = "END" ] && break
  echo "=== $(date +%T) start $slug"
  timeout 3600 node engine/render.mjs videos/$slug 2>&1 | grep -E "^(OK|FAIL|time|audio|      master|      [0-9]+/|caps)|checks|Error|error" | head -20
  echo "=== $(date +%T) done $slug exit ${PIPESTATUS[0]}"
  n=$((n+1))
done
echo "=== queue finished"
