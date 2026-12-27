#!/usr/bin/env bash
# ينسخ الملفات المشتركة (assets + functions) جوه المشروعين قبل النشر.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
for project in site staff; do
  rm -rf "$root/$project/assets" "$root/$project/functions"
  cp -R "$root/shared/assets" "$root/$project/assets"
  cp -R "$root/shared/functions" "$root/$project/functions"
  echo "synced -> $project/"
done
