#!/bin/sh
# Copies the published gh-pages branch to mymonkey's site on Cloudflare
# (wrangler.jsonc), adding cloudflare/_headers for its caching. Called by
# scripts/deploy-pages.sh after each deploy; run it on its own to retry.
#
# Pending (see the README): until there's a Cloudflare account, it skips.
# It needs an API token, from CLOUDFLARE_API_TOKEN or, on macOS, the
# Keychain item made with:
#   security add-generic-password -s mymonkey-cloudflare -a api-token -w
# (-w with no value asks for it, so it never lands in shell history).
set -eu
cd "$(git rev-parse --show-toplevel)"

token=${CLOUDFLARE_API_TOKEN:-}
if [ -z "$token" ] && command -v security >/dev/null; then
  token=$(security find-generic-password -s mymonkey-cloudflare -a api-token -w 2>/dev/null || true)
fi
if [ -z "$token" ]; then
  echo "deploy-cloudflare: skipped: no Cloudflare API token yet (see the README)."
  exit 0
fi

git fetch --quiet origin refs/heads/gh-pages
commit=$(git rev-parse FETCH_HEAD)
out=.output/cloudflare
rm -rf "$out"
mkdir -p "$out"
git archive "$commit" | tar -x -C "$out"
cp cloudflare/_headers "$out/_headers"

# The token goes only to wrangler, in its environment.
CLOUDFLARE_API_TOKEN=$token pnpm dlx wrangler@4 deploy
echo "deploy-cloudflare: published gh-pages $(git rev-parse --short "$commit") to Cloudflare."
