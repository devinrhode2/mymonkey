#!/bin/sh
# Publishes the bookmarklet build to the gh-pages branch, which GitHub
# Pages serves at https://devinrhode2.github.io/mymonkey/. Run it from
# main after merging: `pnpm deploy:pages`.
#
# The build is committed with plumbing commands and a temporary index,
# so this checkout's files, index and branch are never touched.
set -eu
cd "$(git rev-parse --show-toplevel)"

if [ -n "$(git status --porcelain)" ]; then
  echo "deploy-pages: commit or stash your changes first; pages are built from committed code." >&2
  exit 1
fi

pnpm build:bookmarklet

source_commit=$(git rev-parse --short HEAD)
git_dir=$(git rev-parse --absolute-git-dir)
index=$(mktemp -d)/index
trap 'rm -rf "$(dirname "$index")"' EXIT

GIT_INDEX_FILE=$index git --git-dir="$git_dir" --work-tree=.output/pages add -A .
tree=$(GIT_INDEX_FILE=$index git --git-dir="$git_dir" write-tree)

# Build on the current gh-pages commit, if there is one, to keep its history.
parent=""
if git fetch --quiet origin refs/heads/gh-pages 2>/dev/null; then
  parent=$(git rev-parse FETCH_HEAD)
  if [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then
    echo "deploy-pages: gh-pages is already up to date."
    exit 0
  fi
fi

commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Deploy pages from $source_commit")
git push origin "$commit:refs/heads/gh-pages"
echo "deploy-pages: published $source_commit to gh-pages."
