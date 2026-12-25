#!/bin/sh
# Commits the bookmarklet build to the prod branch, which is served two
# ways, so the bookmarklet can load from either:
# - GitHub Pages: https://devinrhode2.github.io/mymonkey/
# - jsDelivr: https://cdn.jsdelivr.net/gh/devinrhode2/mymonkey@prod/
# Run it from main after merging: `pnpm deploy:pages`.
#
# Bookmarklets must never break, so a deploy only adds and updates files;
# it never moves or deletes one. Each deploy publishes the version in
# core/version.js:
# - at bookmarklet/minified/mymonkey.js and bookmarklet/debug/mymonkey.js,
#   which auto-updating bookmarklets load, replacing the previous version;
# - at mymonkey.js and mymonkey.debug.js too, for bookmarklets made before
#   0.3.0;
# - under v/<version>/, which pinned bookmarklets load. Published versions
#   never change, so a deploy refuses to run until the version is bumped.
# versions.json lists every published version, newest first, for the
# install page. Then it asks jsDelivr to drop its cached copies of the
# files that just changed.
#
# prod started as a continuation of gh-pages, which GitHub Pages served
# until 0.3.0, so it has every file a bookmarklet has ever loaded.
#
# Set MYMONKEY_DEPLOY_REMOTE to a remote name or path to try a deploy
# against a copy instead of origin.
set -eu
cd "$(git rev-parse --show-toplevel)"
remote=${MYMONKEY_DEPLOY_REMOTE:-origin}

if [ -n "$(git status --porcelain)" ]; then
  echo "deploy-pages: commit or stash your changes first; pages are built from committed code." >&2
  exit 1
fi

version=$(node --input-type=module -e "import { VERSION } from './core/version.js'; console.log(VERSION)")

git fetch --quiet "$remote" refs/heads/prod
parent=$(git rev-parse FETCH_HEAD)
if git rev-parse --quiet --verify "$parent:v/$version" >/dev/null; then
  echo "deploy-pages: $version is already published. Bump the version in core/version.js and package.json." >&2
  exit 1
fi

pnpm build:bookmarklet

source_commit=$(git rev-parse --short HEAD)
tmp=$(mktemp -d)
site=$tmp/site
cleanup() {
  git worktree remove --force "$site" 2>/dev/null || true
  rm -rf "$tmp"
}
trap cleanup EXIT
git worktree add --quiet --detach "$site" "$parent"

# The build at the root, and again under v/<version>/ (all but the
# install page and files only it uses). Copying over the old files, never
# removing them, keeps every published URL working.
build=.output/pages
cp -R "$build/." "$site/"
cp "$build/bookmarklet/minified/mymonkey.js" "$site/mymonkey.js"
cp "$build/bookmarklet/debug/mymonkey.js" "$site/mymonkey.debug.js"
mkdir -p "$site/v/$version"
for path in bookmarklet assets docs; do
  cp -R "$build/$path" "$site/v/$version/"
done

# Every published version, newest first.
ls "$site/v" | node --input-type=module -e "
  import { readFileSync } from 'node:fs';
  const versions = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  const key = (v) => v.split('.').map(Number);
  versions.sort((a, b) => {
    const [x, y] = [key(a), key(b)];
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
  });
  console.log(JSON.stringify(versions));
" > "$site/versions.json"

git -C "$site" add --all .
if [ -n "$(git -C "$site" diff --cached --diff-filter=DR --name-only)" ]; then
  echo "deploy-pages: this deploy would remove or move a published file, which would break bookmarklets:" >&2
  git -C "$site" diff --cached --diff-filter=DR --name-only >&2
  exit 1
fi
changed=$(git -C "$site" diff --cached --name-only)
git -C "$site" commit --quiet -m "Deploy $version from $source_commit"
# Pushed from this checkout, so the pre-push hook checks main's code here.
git push --quiet "$remote" "$(git -C "$site" rev-parse HEAD):refs/heads/prod"
echo "deploy-pages: published $version from $source_commit to prod."

# jsDelivr caches a branch's files for up to 12 hours. Purging is best
# effort: when it fails, the new files still show up once that runs out.
for path in $changed; do
  case $path in
    v/*) ;; # New, so nothing is cached yet.
    *) curl --silent --show-error --fail --output /dev/null \
      "https://purge.jsdelivr.net/gh/devinrhode2/mymonkey@prod/$path" ||
      echo "deploy-pages: couldn't purge $path from jsDelivr." >&2 ;;
  esac
done
echo "deploy-pages: asked jsDelivr to refresh the files that changed."
