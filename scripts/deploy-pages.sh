#!/usr/bin/env bash
# Build the site and publish dist/ to the GitHub Pages repository (user site).
# The site stays noindex while site.publicRelease is false. Raw/processed data
# are never pushed: only the built pages go to the Pages repository.
set -euo pipefail
REPO="${PAGES_REPO:-ShuaibAsh/ShuaibAsh.github.io}"
SITE_URL="${SITE_URL:-https://shuaibash.github.io}"
BASE_PATH="${BASE_PATH:-/quranenc}"   # site lives at $SITE_URL$BASE_PATH/
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
BASE_PATH="$BASE_PATH" SITE_URL="$SITE_URL" npm run build
touch dist/.nojekyll   # keep the _astro/ folder (Jekyll would drop it)
TMP="$(mktemp -d)"
mkdir -p "$TMP$BASE_PATH"
cp -R dist/. "$TMP$BASE_PATH"
cd "$TMP"
touch .nojekyll
# Domain root: send visitors to the site, and old root-level links (/en/...) to their new place.
cat > index.html <<HTML
<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Quranic Encyclopedia</title>
<meta http-equiv="refresh" content="0; url=$BASE_PATH/"><a href="$BASE_PATH/">Quranic Encyclopedia</a>
HTML
cat > 404.html <<HTML
<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Not found</title>
<script>var p=location.pathname;if(/^\/(en|ur|ar)\//.test(p))location.replace('$BASE_PATH'+p+location.search+location.hash);</script>
<p>Page not found. <a href="$BASE_PATH/">Quranic Encyclopedia</a></p>
HTML
# Keep the preview out of search engines without blocking the owner's other Pages projects.
printf 'User-agent: *\nDisallow: %s/\n' "$BASE_PATH" > robots.txt
git init -q -b main
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ) from $(git -C "$ROOT" rev-parse --short HEAD)"
# One snapshot per deploy (force push) keeps the Pages repository small.
git push -q --force "https://github.com/$REPO.git" main
rm -rf "$TMP"
echo "Deployed to $SITE_URL$BASE_PATH/"
