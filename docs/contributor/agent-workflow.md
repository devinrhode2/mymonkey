# Working in this repo (for agents)

How changes get from an idea to the live bookmarklet, how to test the bookmarklet without a person clicking it, and pitfalls that have cost time before. The commit rules are in [AGENTS.md](../../AGENTS.md); settled questions are in [decisions.md](decisions.md).

## From change to live

1. **Branch off `main`.** `main` is protected, so never commit to it directly.
2. **Commit in small steps,** each quoting Devin's prompt verbatim (see AGENTS.md).
3. **Bump the version in its own commit** if the change ships in the bookmarklet: `core/version.js` and `package.json` together. Every deploy needs a new version.
4. **Push.** The pre-push hook runs `pnpm compile`, `pnpm build`, `pnpm build:bookmarklet` and the version check.
5. **Open a pull request:** `gh pr create --head <branch> --base main`. The `--head` flag is needed, see the pitfalls below. End the body with the attribution line from your instructions.
6. **Merge**, when Devin has asked for the change to ship: `gh pr merge <n> --admin --merge`. Always a merge commit, never a squash; pushed commits are never rewritten.
7. **Deploy from an up-to-date `main`:**
   ```sh
   git switch main
   git pull --ff-only origin main
   pnpm deploy:pages
   ```
8. **Check that it's live.** Wait about a minute, then:
   ```sh
   curl -s "https://devinrhode2.github.io/mymonkey/versions.json?t=$(date +%s)"
   ```
   It should list the new version first. Grep the live `bookmarklet/minified/mymonkey.js?t=…` for something your change added.
   - Test through GitHub Pages, not jsDelivr. jsDelivr can lag by minutes to hours (see [caching-and-updates.md](caching-and-updates.md#what-the-hosts-send)).

## Testing the bookmarklet in headless Chrome

Headless Chrome is enough for almost everything: loading, fallbacks, the panel, the version check, and screenshots of the UI.

```sh
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$C" --headless=new --virtual-time-budget=3000 --dump-dom http://localhost:8765/test.html
"$C" --headless=new --virtual-time-budget=500 --window-size=900,800 --screenshot=out.png http://localhost:8765/test.html
```

- **Serving the files:**
  - Build with `pnpm build:bookmarklet` and serve a copy of `.output/pages`. Add your own `versions.json`, for example `["0.3.10","0.3.6"]` to fake an update.
  - Use a server that sends `Access-Control-Allow-Origin: *`. Python's plain `http.server` doesn't, so cross-origin `versions.json` fetches fail with "Failed to fetch", which looks like a mymonkey bug but isn't. A five-line `SimpleHTTPRequestHandler` subclass whose `end_headers` adds the header is enough.
  - Kill old servers first (`pkill -f http.server`). A stale server on the same port serves old files or "Error response" pages.
- **Loading mymonkey in a test page:**
  - **Directly:** a plain `<script src="bookmarklet/minified/mymonkey.js">`.
  - **Through the real bookmark:** take its `href` and run `new Function(decodeURIComponent(href.slice('javascript:'.length)))()`.
  - **Testing the fallback chain:** build with `MYMONKEY_PAGES_URL=http://localhost:8765/ MYMONKEY_CDN_URL=http://localhost:8766/` and stop one of the servers.
- **Reading the UI:**
  - mymonkey lives in the shadow root of `#mymonkey-root`, which `--dump-dom` doesn't show.
  - Have the test page copy what you need into a normal element, for example `shadowRoot.querySelector('.version').className` into a `<pre>`, then grep the dumped DOM.
  - Useful selectors: `.version`, `.manager`, `.manager .status`, `.panel`, `.tab`.
- **Seeing the tiny version label:** it's 4 px tall. Set `style.zoom = 12` on `#mymonkey-root` in the test page, remove `.panel` and `.tab`, then screenshot. Cropping with `sips` didn't work. To compare frames, lay the screenshots side by side as CSS backgrounds on an HTML page and screenshot that.
- **Animations:** `--virtual-time-budget=<ms>` controls when the screenshot is taken, so take several. Frame timing is approximate.
- **Reduced motion:** add `--force-prefers-reduced-motion`.
- **Characters like "…" garbled:** give the test page `<meta charset="utf-8">`. The real bookmarklet isn't affected.
- **Testing the install page:**
  - Simulate dragging the bookmark with a `dragend` event on `a.bookmarklet`, then run its `href`.
  - The page waits for `__mymonkeyCompatDone && __mymonkey`, then adds `installed` to `<html>`.
- **Cloudflare caching**, if it's ever revived: see the README's local `wrangler dev` steps.

## Pitfalls

- **`gh pr create` says you must push first,** even after pushing. Pass `--head <branch> --base main`.
- **Devin's global git config limits what `origin` fetches,** so remote branches may not show up as usual. Use explicit refs:
  - `git pull --ff-only origin main` for `main`;
  - `git fetch origin refs/heads/<branch>`, then `FETCH_HEAD`, for others.
- **zsh treats `$VAR:r` as a modifier** (`:r` strips an extension), so `$P:refs/heads/x` is mangled. Write `"${P}:refs/heads/x"`.
- **Don't trust jsDelivr while testing a deploy.** For 0.3.2 it served the old commit for over 15 minutes, despite purges.
- **The deploy refuses to run if the working tree isn't clean,** and refuses to republish an existing version. Commit first, then bump the version.
- **`git revert`'s default message has no prompt.** Revert with `--no-commit` and write a message that quotes Devin's prompt, as AGENTS.md requires.
- **Secrets:** never ask for a token in chat. In T3 Code, use the `request_secret` tool. See [security.md](security.md).
