#!/usr/bin/env bash
# Build the site and publish dist/ to the GitHub Pages repository (user site).
# The site stays noindex while site.publicRelease is false. Raw/processed data
# are never pushed: only the built pages go to the Pages repository.
set -euo pipefail
REPO="${PAGES_REPO:-ShuaibAsh/ShuaibAsh.github.io}"
SITE_URL="${SITE_URL:-https://shuaibash.github.io}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
SITE_URL="$SITE_URL" npm run build
touch dist/.nojekyll   # keep the _astro/ folder (Jekyll would drop it)
TMP="$(mktemp -d)"
cp -R dist/. "$TMP"
cd "$TMP"
git init -q -b main
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ) from $(git -C "$ROOT" rev-parse --short HEAD)"
# One snapshot per deploy (force push) keeps the Pages repository small.
git push -q --force "https://github.com/$REPO.git" main
rm -rf "$TMP"
echo "Deployed to $SITE_URL"
