#!/usr/bin/env bash
# Cron entry point: fetch Realms data, commit and push if it changed.
# The push to main triggers deploy.yml, which rebuilds GitHub Pages.
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only -q
node scripts/fetch-realms.mjs
git add src/lib/api/ src/lib/history.db
git diff --staged --quiet && { echo "$(date -Is) no changes"; exit 0; }
git commit -qm "Update data"
git push -q
echo "$(date -Is) pushed"
