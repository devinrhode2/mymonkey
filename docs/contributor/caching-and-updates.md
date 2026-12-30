# Caching, hosting and updates

How the bookmarklet gets its code, how it updates, what each cache can and can't do, and which direction we're heading. Read this before changing the loader, the hosts, the deploy, the version check or anything about caching.

_Last updated 2026-12-30, at 0.3.9. The discussion behind it is in [conversations/2026-12-25-caching-hosting-updates.md](conversations/2026-12-25-caching-hosting-updates.md)._

## Rules that don't change

- **The bookmarklet must never break** (see [AGENTS.md](../../AGENTS.md)). Every URL a bookmarklet has ever loaded from `gh-pages` keeps working. Never move, rename or delete a published file, and never change anything under `v/<version>/`. `scripts/deploy-pages.sh` enforces this.
- **Bump `core/version.js` and `package.json` together before every deploy.** Published versions are permanent, because pinned bookmarks depend on them.
- **No analytics, and no requests the user didn't cause.** The update check fetches `versions.json` from the site mymonkey loaded from, and nothing else.

## How it works now (0.3.7)

### The bookmark

The bookmark is a `javascript:` URL with two parts:

- **The loader** (`bookmarklet/loader.js`): a list of source URLs, tried in order, one `<script src>` at a time. If one fails to load, it tries the next.
- **The fallback** (by default): an embedded copy of the minified build, which runs if every source fails. It sets `window.__mymonkeySnapshot` to the site root so the code still knows where the site is. Without the embedded copy, the fallback is an alert.

`bookmarklet/href.js` builds the URL. It encodes only `%`, `#`, whitespace and non-ASCII characters, and its `toString()` is injected into the install page, so keep it self-contained.

- **Regular bookmark:** jsDelivr `@gh-pages`, then GitHub Pages. Both URLs get `?t=<now>`.
- **Debug bookmark:** GitHub Pages, then jsDelivr, because jsDelivr is slow to pick up changes.
- **Pinned bookmark:** the same hosts at `v/<version>/bookmarklet/{minified,debug}/mymonkey.js`, with no `?t=`.
- **Size:**
  - With the embedded copy: about 31 kB. Without it: about 600 bytes.
  - The minified build is 28 kB (10 kB gzipped).
  - The debug build is 459 kB with an inline sourcemap, so it's never embedded.
- **Old paths:** bookmarks made before 0.3.0 load `mymonkey.js` and `mymonkey.debug.js` from the site root. The deploy keeps updating those files.
- **Older pinned versions:** the install page's `legacy` map knows that 0.1.x has no debug build, and that 0.1.x–0.2.x use the old paths with no embedded copy.

**On click** (`bookmarklet/main.js`):
1. If `window.__mymonkey` already exists (a second click), it opens the UI and stops.
2. It runs the patches set to auto-run, synchronously, from the site's `localStorage`.
3. It mounts the panel and the version label.
4. It checks for updates in the background.

### What the hosts send

Measured with `curl -I` on 2026-12-28:

| URL | `cache-control` | Notes |
|---|---|---|
| GitHub Pages, any file | `max-age=600` | Fixed by GitHub; can't be changed. Sends `Access-Control-Allow-Origin: *`. |
| GitHub Pages `v/<version>/…` | `max-age=600` | Only 10 minutes, even though these files never change. |
| jsDelivr `@gh-pages/…` | `public, max-age=604800, s-maxage=43200` | Browsers may keep a file 7 days; jsDelivr's servers keep a branch file 12 hours. jsDelivr ignores query strings. |

What follows from that:

- **`?t=<now>` on every click:** the browser downloads the auto-updating file fresh each time. jsDelivr's servers ignore the query and can still answer from their 12-hour cache.
- **Purging jsDelivr:** `deploy-pages.sh` asks jsDelivr to purge the changed files, but that isn't reliable. For 0.3.2, jsDelivr served the old commit for over 15 minutes after purging, and its servers disagreed with each other.
- **`versions.json` comes from the same host as the code.** When that's jsDelivr, the update check can be up to 12 hours stale. `isNewer` in `core/version.js` makes sure a stale list never shows an *older* version as an update.
- **`raw.githubusercontent.com` can't be a source.** It serves `text/plain` with `X-Content-Type-Options: nosniff`, so browsers refuse to run it.

### Deploying

`pnpm deploy:pages` runs `scripts/deploy-pages.sh`:

1. Refuses if the working tree has uncommitted changes, or if this version is already on `gh-pages`.
2. Builds the site, the old root paths, `v/<version>/{bookmarklet,assets,docs}` and `versions.json` (newest first).
3. Commits with git plumbing.
   - **Base:** a temporary index, started from the **whole** previous `gh-pages` tree with `read-tree`.
   - **New files:** added with `add --ignore-removal`, so no file is ever deleted.
   - **Push:** the new commit is pushed to `gh-pages`.
   - **Why the whole tree:** an older version of the script didn't do this, and it dropped root files. That broke the 0.2.0 debug bookmark.
4. Asks jsDelivr to purge the changed files outside `v/`.
5. Runs `scripts/deploy-cloudflare.sh`, which skips with a message until there's a Cloudflare token.

### The update check

- **The check:** `latestVersion()` in `bookmarklet/main.js` fetches `versions.json?t=<now>` and validates it with valibot. `versionView()` in `ui/panel.js` shows the result.
- **While it checks**, the version label and the manager's "Checking for updates…" use T3 Code's loading shine, copied from its `.live-tool-shine` CSS:
  - **Look:** the text dims to a secondary gray, and a 5em band of full-strength text color sweeps across it every 2.2 s in 30 steps. Not a colorful gradient; that was 0.3.4 and was replaced.
  - **Timing:** the check lasts at least one sweep, so it's visible even when the answer is instant.
  - **Reduced motion:** T3 Code turns the shine off, but mymonkey holds the band still so the check still shows. Devin asked for that.
- **When a newer version is out**, judged by `isNewer`:
  - the label grows and gets a yellow dot;
  - the manager says "X is available." with a tip that depends on how this bookmark loaded.

### Bookmarks that need replacing

A deploy updates the code a bookmark loads, not the bookmark itself: its loader and embedded copy only change when someone drags a new one. Since 0.3.9:

- **The mark:** the loader sets `data-bookmark="2"` on the script tag. `main.js` compares it with `BOOKMARK_FORMAT`; no mark means a bookmark from before 0.3.9.
- **The warning:** an auto-updating bookmark with an older mark gets a yellow box, top center, linking to the install page. So does an embedded copy (in a bookmark or the Edge package) once `versions.json` lists something newer.
- **Who can't get it:** bookmarks pinned to an older version, because published files never change, and embedded copies from before 0.3.9. They only have the yellow dot.
- **Raising it:** raise the number in `loader.js` and `main.js` together, only when old bookmarks really need replacing. It nags everyone.

### Cloudflare: built, then parked

0.3.3 added everything for a Cloudflare Worker that serves `gh-pages` as static files on mymonkey's own domain:

- `wrangler.jsonc`, with `account_id` and `routes` left as placeholders;
- `cloudflare/_headers`:
  - auto-updating paths: `max-age=0, stale-while-revalidate=2592000`;
  - `/v/*`: `max-age=31536000, immutable`;
  - `/versions.json`: `no-cache`;
- `scripts/deploy-cloudflare.sh`;
- `cloudflareUrl` in `vite.bookmarklet.config.js`, which switches both bookmarks to Cloudflare first, then GitHub.

`wrangler dev` with Chrome confirmed stale-while-revalidate works: the first click after a change ran the cached copy, and the next click ran the new one.

**On 2026-12-28 Devin changed direction** (next section): "Maybe we don't have auto-updates via http caching headers? It can just be user controlled. This takes cloudflare out of the picture completely."

- **Status:** the Cloudflare files and the README's "Pending: Cloudflare" steps are still in the repo, unused. Whether to delete them hasn't been decided. Don't finish the Cloudflare setup, and don't build on it, without asking Devin.
- **Domains, if it comes back:** `mymonkey.ai` is taken (registered January 2025). Available when checked: `mymonkey.dev`, `.io`, `.so`, `.sh`, `getmymonkey.ai`, `usemymonkey.ai`, `trymymonkey.ai`.

## Where we're heading (proposed, not built)

Devin's direction from 2026-12-28 (exact words in the conversation file):

- **Updates are user-controlled,** not driven by HTTP cache headers.
- **Clicking shouldn't fire a request.**
  - **Order on click:** hit the cache, execute, run the auto-run scripts, then render the side tab.
  - **Second click:** opens the script manager.
- **Notify about updates.** The user can reject one, but updates could also apply automatically.
- **An iframe on mymonkey's own domain** only as "a super last resort fallback if a site is hostile towards browser storage."
- **Cross-site sharing isn't needed for now** ("mymonkey will just be for a couple dingy scripts for now").

The design that fits the facts below (agreed in discussion, not yet built):

1. **Click → run the copy embedded in the bookmark.** No network, and nothing a host can break.
   1. Optional, per site: if this site's storage holds an update the user accepted, check its hash and run that instead.
   2. Run the auto-run patches (synchronously, from `localStorage`).
   3. Render the tab. A second click opens the manager.
2. **Then check for updates in the background:** fetch `versions.json`, show the shine, and show the yellow dot if there's something newer.
3. **Updating:**
   - **Default:** the manager shows the new bookmark to drag. One drag updates every site.
   - **Optional "auto-update on this site":**
     - **How:** download `v/<new>/…/mymonkey.js`, which never changes, save it in this site's storage, and run it on the next click.
     - **Check:** verify its hash, which `versions.json` would have to list.
     - **Fallback:** if the site's CSP blocks running stored code, use the embedded copy.
   - **Release notes** can live next to each version. Where exactly is undecided.
4. **Protect patches** by keeping the real copy in an iframe on our own domain, mirrored into `localStorage` for instant auto-run (see "Code and patches need different homes").

Check before building:
- **Bookmark size limits in Firefox and Safari.** Only Chrome has been tested at 31 kB. Firefox may cap bookmark URLs around 64 kB.
- **Whether Chrome runs bookmarklets on strict-CSP sites like github.com.** Firefox reportedly exempts bookmarklets from CSP, as the spec suggests; verify both.

## Every cache a bookmarklet can reach

**Browsers split almost every cache and storage area by the site you're on** (the top-level site). That's true of Chrome, Firefox and Safari since about 2021–2023. **The bookmark itself is the only store shared across all sites.** Don't plan on "cache it for a day, then every site gets it fast": each site starts cold.

The columns:
- **Instant?** Can the code read it without waiting? Auto-run is synchronous, so a layer you wait on delays patches.
- **Site can wipe?** Can the site clear or change it? Many sites call `localStorage.clear()` on logout.

| Layer | Instant? | Lasts | Site can wipe? | Notes |
|---|---|---|---|---|
| JS memory (`window.__mymonkey`) | yes | this page load, plus back/forward | yes | Used for the second click. |
| `window.name` | yes | the tab, cleared when it moves to another site | yes | A hack; don't use. |
| `sessionStorage` | yes | this tab, across reloads | yes | Too short-lived. |
| `localStorage` | yes | until cleared | **yes** | About 5 MB, text only. The main copy of the patches lives here. Safari deletes it after 7 days without a visit to the site; logouts often clear it. |
| IndexedDB | no | until cleared | yes | Large, stores objects. Holds a backup of the patches since 0.3.9. |
| Cache Storage (`caches`) | no | until cleared | yes | Stores downloaded files with their headers. HTTPS sites only. |
| Private file storage (`navigator.storage.getDirectory()`) | no | until cleared | yes | HTTPS sites only. Holds a second backup of the patches since 0.3.9. |
| `navigator.storage.persist()` | — | — | — | Not a layer: asks the browser not to evict the storage above. |
| HTTP cache | no | per server headers | no | Split per site. GitHub Pages forces 10 minutes. Only reachable through `<script src>`, which the site's CSP can block. |
| Our iframe's storage (`localStorage`, IndexedDB, Cache Storage on our domain) | no (`postMessage`) | until cleared | **no** | Out of the site's reach, but still split per site. The site's CSP `frame-src` can block the frame. |
| A service worker inside our iframe | no | until cleared | no | The only real stale-while-revalidate without our own CDN. Split per site. |
| Storage Access API | no | — | — | Can unlock shared storage for our iframe, but needs a click and sometimes a browser prompt. |
| **The bookmark** | **yes** | **until the user drags a new one** | **no** | **Shared across sites.** No network, can't be broken by a host or touched by a site. |
| Extension storage (`chrome.storage`) | no | until cleared | no | Global. For the WXT extension, later. |
| Cookies | — | — | — | Tiny, sent with every request, third-party blocked. Not useful. |

**BroadcastChannel** only works within one domain (same origin), and it's split per site too, so our iframe on site A can't hear our iframe on site B. The page and our iframe can talk with `postMessage`, but only on the same site.

### Running stored code is the real limit

Storing code is easy. Running it on the page is up to the page's Content Security Policy (CSP), and every way of running code from storage is blocked by some sites:

| How | Needs the site's CSP to allow |
|---|---|
| `eval` / `new Function` | `'unsafe-eval'` |
| An inline `<script>` with text | `'unsafe-inline'`, or the page's nonce (readable from a script's `.nonce` property; a hack) |
| A `blob:` URL script | `blob:` in `script-src` |
| `<script src>` from our domain | our domain in `script-src` |

Patches already run through `new Function` (`core/patches.js`), and a CSP error is reported to the user. The code inside the bookmark itself is the most likely to run anywhere.

### Code and patches need different homes

- **mymonkey's code** is replaceable. If a cached copy disappears, nothing is lost. Its home is the bookmark.
- **Patches** are the user's work. In the site's `localStorage` they can be wiped by a logout, the site's own code or Safari's 7-day rule. Since 0.3.9 they're backed up in IndexedDB and private file storage (see [stored-data.md](stored-data.md)), which covers `localStorage.clear()` but not a site or browser clearing everything. That's the main reason left to build the iframe on our own domain.

## Don't repeat these

- **Don't commit builds to a `prod` branch** or point bookmarks at raw GitHub files. Tried in 0.3.0, reverted in 0.3.1 ("silly idea on my part… keep it simple"), and raw GitHub can't run anyway.
- **Don't put a host picker on the install page.** 0.3.0 had "fast updates from GitHub" vs "fast loads from jsDelivr". The build decides the order now.
- **Don't count on jsDelivr purges for timely updates,** and don't test a deploy through jsDelivr and conclude the code is wrong. Test through GitHub Pages with `?t=`.
- **Don't treat a different `versions.json` entry as an update.** Use `isNewer`.
- **Don't assume the HTTP cache, iframe storage or BroadcastChannel are shared across sites.**
- **Don't show the source in the version label** (Devin: "Version label shouldn't show where its from"). The manager shows it under "Loaded from".
