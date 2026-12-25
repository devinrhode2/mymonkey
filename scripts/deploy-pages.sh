#!/bin/sh
# Publishes the bookmarklet build to the gh-pages branch, which is served
# two ways, so the bookmarklet can load from either:
# - GitHub Pages: https://devinrhode2.github.io/mymonkey/
# - jsDelivr: https://cdn.jsdelivr.net/gh/devinrhode2/mymonkey@gh-pages/
# Run it from main after merging: `pnpm deploy:pages`.
#
# Bookmarklets must never break, so a deploy only adds and updates files;
# it never removes one. Each deploy publishes the version in
# core/version.js:
# - at bookmarklet/minified/mymonkey.js and bookmarklet/debug/mymonkey.js,
#   which auto-updating bookmarklets load, replacing the previous version;
# - at mymonkey.js and mymonkey.debug.js too, for bookmarklets made before
#   0.3.0;
# - under v/<version>/, which pinned bookmarklets load. Published
#   versions are never changed or removed, so a deploy refuses to run
#   until the version is bumped.
# versions.json lists every published version, newest first, for the
# install page. Then it asks jsDelivr to drop its cached copies of the
# files that changed, and copies the site to Cloudflare
# (scripts/deploy-cloudflare.sh), once that's set up.
#
# The build is committed with plumbing commands and a temporary index,
# so this checkout's files, index and branch are never touched.
set -eu
cd "$(git rev-parse --show-toplevel)"

if [ -n "$(git status --porcelain)" ]; then
  echo "deploy-pages: commit or stash your changes first; pages are built from committed code." >&2
  exit 1
fi

version=$(node --input-type=module -e "import { VERSION } from './core/version.js'; console.log(VERSION)")

# Build on the current gh-pages commit, if there is one, to keep its
# history and its published versions.
parent=""
if git fetch --quiet origin refs/heads/gh-pages 2>/dev/null; then
  parent=$(git rev-parse FETCH_HEAD)
fi
if [ -n "$parent" ] && git rev-parse --quiet --verify "$parent:v/$version" >/dev/null; then
  echo "deploy-pages: $version is already published. Bump the version in core/version.js and package.json." >&2
  exit 1
fi

pnpm build:bookmarklet

source_commit=$(git rev-parse --short HEAD)
git_dir=$(git rev-parse --absolute-git-dir)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
index=$tmp/index
site=$tmp/site

# The site: this build at the root, with copies at the paths older
# bookmarklets load, and again under v/<version>/ (all but the install
# page and files only it uses).
build=.output/pages
mkdir -p "$site/v/$version"
cp -R "$build/." "$site/"
cp "$build/bookmarklet/minified/mymonkey.js" "$site/mymonkey.js"
cp "$build/bookmarklet/debug/mymonkey.js" "$site/mymonkey.debug.js"
for path in bookmarklet assets docs; do
  cp -R "$build/$path" "$site/v/$version/"
done

# Every published version, newest first.
published=""
if [ -n "$parent" ] && git rev-parse --quiet --verify "$parent:v" >/dev/null; then
  published=$(git ls-tree --name-only "$parent:v")
fi
printf '%s\n%s\n' "$published" "$version" | node --input-type=module -e "
  import { readFileSync } from 'node:fs';
  const versions = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  const key = (v) => v.split('.').map(Number);
  versions.sort((a, b) => {
    const [x, y] = [key(a), key(b)];
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
  });
  console.log(JSON.stringify([...new Set(versions)]));
" > "$site/versions.json"

# Start from everything already published, then add this build over it.
# Files this build no longer has are kept, so old bookmarks keep working.
if [ -n "$parent" ]; then
  GIT_INDEX_FILE=$index git --git-dir="$git_dir" read-tree "$parent"
fi
GIT_INDEX_FILE=$index git --git-dir="$git_dir" --work-tree="$site" add --ignore-removal .
tree=$(GIT_INDEX_FILE=$index git --git-dir="$git_dir" write-tree)

commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Deploy $version from $source_commit")
git push origin "$commit:refs/heads/gh-pages"
echo "deploy-pages: published $version from $source_commit to gh-pages."

# jsDelivr caches a branch's files for up to 12 hours. Purging is best
# effort: when it fails, the new files still show up once that runs out.
if [ -n "$parent" ]; then
  for path in $(git diff-tree -r --name-only "$parent" "$commit"); do
    case $path in
      v/*) ;; # New, so nothing is cached yet.
      *) curl --silent --show-error --fail --output /dev/null \
        "https://purge.jsdelivr.net/gh/devinrhode2/mymonkey@gh-pages/$path" ||
        echo "deploy-pages: couldn't purge $path from jsDelivr." >&2 ;;
    esac
  done
  echo "deploy-pages: asked jsDelivr to refresh the files that changed."
fi

sh scripts/deploy-cloudflare.sh
