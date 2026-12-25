#!/bin/sh
# Publishes the bookmarklet build to the gh-pages branch, which GitHub
# Pages serves at https://devinrhode2.github.io/mymonkey/. Run it from
# main after merging: `pnpm deploy:pages`.
#
# Each deploy publishes the version in core/version.js twice:
# - at the root, which the auto-updating bookmarklets load, replacing
#   the previous version there;
# - under v/<version>/, which pinned bookmarklets load. Published
#   versions are never changed or removed, so a deploy refuses to run
#   until the version is bumped.
# versions.json lists every published version, newest first, for the
# install page.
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

# The site: this build at the root, and again under v/<version>/ (all but
# the install page and files only it uses).
mkdir -p "$site/v/$version"
cp -R .output/pages/. "$site/"
for path in mymonkey.js mymonkey.debug.js assets docs; do
  cp -R ".output/pages/$path" "$site/v/$version/"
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

# Start from the published versions, then add the new root and version.
# Old root files that this build no longer has are left out.
if [ -n "$published" ]; then
  GIT_INDEX_FILE=$index git --git-dir="$git_dir" read-tree --prefix=v/ "$parent:v"
fi
GIT_INDEX_FILE=$index git --git-dir="$git_dir" --work-tree="$site" add --ignore-removal .
tree=$(GIT_INDEX_FILE=$index git --git-dir="$git_dir" write-tree)

commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Deploy $version from $source_commit")
git push origin "$commit:refs/heads/gh-pages"
echo "deploy-pages: published $version from $source_commit to gh-pages."
