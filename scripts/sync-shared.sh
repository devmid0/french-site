#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
for project in site staff owner; do
  rm -rf "$root/$project/assets" "$root/$project/functions" "$root/$project/sw.js"
  cp -R "$root/shared/assets" "$root/$project/assets"
  cp -R "$root/shared/functions" "$root/$project/functions"
  cp "$root/shared/assets/sw.js" "$root/$project/sw.js"
  echo "synced -> $project/"
done
