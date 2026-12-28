#!/bin/sh
# Package the working on-click panel independently of the WXT popup prototype.
set -eu
cd "$(git rev-parse --show-toplevel)"
key=${MYMONKEY_EDGE_KEY:-"$HOME/.config/mymonkey/edge-android.pem"}
chrome=${CHROME_BIN:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
if [ ! -f "$key" ]; then
  echo "Set MYMONKEY_EDGE_KEY to a private signing key. See README.md." >&2
  exit 1
fi

pnpm build:bookmarklet
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
dir="$tmp/mymonkey"
mkdir "$dir"
cp -R public/icon edge-android/background.js "$dir/"
node --input-type=module > "$dir/manifest.json" <<'JS'
import { VERSION } from './core/version.js';
console.log(JSON.stringify({
  manifest_version: 3,
  name: 'mymonkey',
  version: VERSION,
  description: 'Tap mymonkey to open the patch panel or run saved patches on this site.',
  icons: Object.fromEntries([16, 32, 48, 96, 128].map(size => [size, `icon/${size}.png`])),
  permissions: ['activeTab', 'scripting'],
  action: { default_title: 'mymonkey' },
  background: { service_worker: 'background.js' },
}, null, 2));
JS

# Use the bookmark's embedded entry point. Only docs and assets need a base URL.
{
  echo "window.__mymonkeySnapshot = 'https://devinrhode2.github.io/mymonkey/';"
  cat .output/pages/bookmarklet/minified/mymonkey.js
  echo
  echo 'void 0;'
} > "$dir/mymonkey.js"

"$chrome" --headless=new --user-data-dir="$tmp/profile" \
  --pack-extension="$dir" --pack-extension-key="$key"
version=$(node -p "require('./package.json').version")
out=".output/mymonkey-$version-edge-android.crx"
mv "$dir.crx" "$out"
echo "Signed $out"
