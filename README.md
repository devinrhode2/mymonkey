# mymonkey (alpha)

> **mymonkey is alpha software.** It works, but expect rough edges and breaking changes. [Pin a version](https://devinrhode2.github.io/mymonkey/#versions) if you need one that holds still.

**Install:** [Bookmarklet](https://devinrhode2.github.io/mymonkey/) · Chrome extension (coming soon) · Firefox add-on (coming soon) · [Edge for Android](#edge-for-android)

Greasemonkey and Tampermonkey for the AI era. Describe the change you want to a website, your AI writes the patch, and mymonkey runs it. A patch is a userscript: JavaScript with standard Greasemonkey metadata at the top that says where and when it runs. To make one, mymonkey gives you [instructions to paste into any AI](docs/user/skills/create-patch.md). The goal is for it to work on every major browser.

The extension is the first step. The longer-term goal for mymonkey is an open-source marketplace for website patches and for the algorithms people use to discover them. Read [docs/mymonkey.md](docs/mymonkey.md) for the vision, prior art and architecture.

> **Status (2026-12-23):** The bookmarklet works: paste create-patch instructions into your AI, paste its code back, and save patches that can run each time you click the bookmark. The [WXT](https://wxt.dev/) extension builds for Chrome and Firefox but doesn't do anything yet. This README is the handoff for planning and proof-of-concept (POC) work.

## Edge for Android

1. [Download mymonkey 0.3.8 (.crx)](https://raw.githubusercontent.com/devinrhode2/mymonkey/abe6829e6da82382889a9ab906eba0002cd6e958/downloads/mymonkey-0.3.8-edge-android.crx) on your phone. Leave the file in Downloads.
2. In **Microsoft Edge Canary** for Android, go to **Settings → About Microsoft Edge**. Tap the version number repeatedly until developer options are enabled.
3. Return to **Settings → Developer options → Extension install by CRX**. Pick the file in Downloads and review the permissions. If the CRX option is missing, update Canary. Some Edge builds only support store installs.
4. Open a normal website and tap **Menu → Extensions → mymonkey**. Tap again to toggle the panel.

This experimental package runs the bookmarklet panel on demand. Patches stay in the site's own browser storage, where the site can read and change them. Only run code you trust. Site security policies can block patches. To update, install a newer CRX manually.

## Proof of concept

**Goal:** show that the core loop works.

1. Visit a site and describe a change, for example "hide the Shorts shelf on YouTube."
2. Get a working userscript that runs right away.
3. Have it still run after reloading the page or restarting the browser.

**Target:** desktop Chrome first. After that, Firefox and Edge from the same codebase.

**Not in the POC:** sharing, reviews, subscriptions, discovery algorithms, protected sites, mobile, Safari and a custom browser. These all come from the longer-term mymonkey vision. Design so they can be added later, but don't build them yet.

**The POC is done when:**
- A person with no coding skills can make a real change on three popular sites in under a minute each.
- They can turn each script off, edit it or delete it.
- They get through the Chrome "Allow User Scripts" setup without help.

## Decisions for planning

1. **Fork or build fresh?**
   - [Violentmonkey](https://github.com/violentmonkey/violentmonkey) (MIT) and [ScriptCat](https://github.com/scriptscat/scriptcat) already handle storage, script metadata and the `GM_*` APIs. However, both have their own build systems, so they don't combine easily with [WXT](https://wxt.dev/).
   - A new WXT extension built on the `userScripts` API is less code to own, and `wxt submit` publishes to the Chrome, Firefox and Edge stores.
   - Decided (2026-12-20): build fresh with WXT and borrow ideas from Violentmonkey. Fork only if we need full `GM_*` compatibility. WXT replaced the original Plasmo plan because Plasmo hasn't had a release since May 2025.
2. **Where the AI runs and who pays for it.** Options are users bringing their own API key, a hosted backend we run, or both. This decision affects privacy, onboarding friction and cost.
   - For now (2026-12-23): users bring their own AI by copy and paste. mymonkey gives them [create-patch instructions](docs/user/skills/create-patch.md) to paste into any AI, and they paste its code back. That costs us nothing and sends nothing anywhere the user didn't choose.
3. **What the AI sees.** Options include a trimmed DOM snapshot, an element the user picks, a screenshot, or a combination. Sending the whole page is expensive and could leak private data.
4. **How to handle broken scripts.** Sites change their markup and break selectors. Decide whether we detect the breakage and regenerate the script, or only show an error.
5. **Safety of generated code.** It runs with access to the page. At minimum: limit each script to the sites it targets (`@match`), show what a script will do before turning it on, and block it on sites the user marks as sensitive, such as email and banking. This is a small version of the protected-sites idea in [docs/mymonkey.md](docs/mymonkey.md#protected-sites).

## Things to verify before building

These come from memory and a single search, so confirm them:

- **Chrome `userScripts` API:** how it currently works, including the per-extension "Allow User Scripts" toggle.
- **Chrome Web Store rules:** that running AI-generated code through `userScripts` is allowed under its ban on remotely hosted code.
- **Edge for Android:** the current curated extension list and how to apply to get on it.
- **Prior art:** last searched on 2026-12-13. Search again, especially for Shaper and other AI-powered website modifiers.

## Later: mobile and Safari

- **Chrome on Android:** it doesn't run extensions. Point those users to Edge for Android, partly to push back on Google's decision, or to Firefox for Android.
- **Safari:** it needs an Xcode wrapper and App Store release. Use [Userscripts](https://github.com/quoid/userscripts) as a reference.

## Develop

Uses the latest Node LTS, 26 (pinned in `.tool-versions`), and pnpm.

There are two builds that share `core/` (patch metadata, URL matching, running) and `ui/` (the panel):

- **basic-vanilla** (`bookmarklet/`): one script the bookmarklet loads into any page. Plain web APIs only, with patches saved in the site's `localStorage` and backed up in its IndexedDB and private file storage.
- **enriched** (`entrypoints/`): the browser extension, with access to extension APIs like `userScripts`.

The code is JavaScript with JSDoc type annotations, type-checked by `tsc` against [`@tsconfig/strictest`](https://github.com/tsconfig/bases). Nothing is compiled: `tsc` only checks, and the code that runs is the code in the repo. It targets modern browsers only.

Each build also comes as a debug build:

- **Bookmarklet:** the debug bookmarklet loads `bookmarklet/debug/mymonkey.js`, unminified, with JSDoc comments and an inline source map of the repo's files, exactly as they are.
- **Extensions:** `pnpm build:debug` and `pnpm build:firefox:debug` build them unminified, with inline source maps back to the source.

```sh
pnpm install
pnpm dev                   # opens Chrome with the extension loaded and hot reload
pnpm dev:firefox
pnpm build                 # writes .output/chrome-mv3
pnpm build:debug           # writes .output/chrome-mv3-debug, unminified
pnpm build:bookmarklet     # writes the bookmarklet's site to .output/pages
pnpm deploy:pages          # publishes .output/pages to gh-pages (run on main)
pnpm compile               # type-check
```

### Build the Edge Android CRX

Run `pnpm build:edge-android` with Chrome installed. Set `CHROME_BIN` if Chrome is outside its default macOS location. The script signs the bundled bookmarklet panel and the worker in `edge-android/` with `~/.config/mymonkey/edge-android.pem`. For your own build, generate a separate key once and keep it private. Reuse it for updates so the extension ID stays the same.

```sh
mkdir -p "$HOME/.config/mymonkey"
export MYMONKEY_EDGE_KEY="$HOME/.config/mymonkey/personal.pem"
test -e "$MYMONKEY_EDGE_KEY" || (umask 077 && openssl genrsa -out "$MYMONKEY_EDGE_KEY" 2048)
pnpm build:edge-android
```

The signed file lands in `.output/`. For a public update, sign with the original release key, copy the versioned CRX into `downloads/` in a separate commit and update the download links in this README and `bookmarklet/install.html`. Pages builds need no signing key.

### Versions and deploying

**The bookmarklet must never break.** Every URL a bookmarklet has ever loaded keeps working, forever. `pnpm deploy:pages` publishes the build to the `gh-pages` branch, which is served by:

- **GitHub Pages** (`https://devinrhode2.github.io/mymonkey/`): fast updates.
- **jsDelivr** (`https://cdn.jsdelivr.net/gh/devinrhode2/mymonkey@gh-pages/`): fast loads but slow to update. After each deploy the script asks jsDelivr to purge the files that changed, which helps but doesn't always work right away.
- **Cloudflare, on mymonkey's own domain (parked):** `scripts/deploy-cloudflare.sh` copies `gh-pages` there, with `cloudflare/_headers` sending `stale-while-revalidate`. A click runs the browser's copy at once and fetches any update in the background, so updates arrive one click later, and the yellow dot says when one is waiting. See [Pending: Cloudflare](#pending-cloudflare).

The build picks the order. Until Cloudflare is set up, the regular bookmarklet tries jsDelivr and then GitHub, and debug tries GitHub and then jsDelivr. Once `cloudflareUrl` is set in `vite.bookmarklet.config.js`, both try Cloudflare and then GitHub. If none loads, the bookmarklet runs a backup copy of the minified build embedded in it.

The install page has a checkbox to leave that backup out, since it makes the bookmark about 30 kB. After you drag a bookmark, the page asks you to click it there. If mymonkey doesn't start within 30 seconds, or you say it didn't work, the page unchecks the backup and asks you to drag it again.

The deploy only adds and updates files, never removes one. It keeps updating `mymonkey.js` and `mymonkey.debug.js` at the root for bookmarks made before 0.3.0.

The version is in `core/version.js`, and `package.json` must match (the pre-push hook checks). Each part goes up to 3 digits. Each deploy publishes the bookmarklet in two places:

- **At `bookmarklet/minified/` and `bookmarklet/debug/`:** the auto-updating bookmarklets load it. This is the default.
- **Under `v/<version>/`:** pinned bookmarklets load it. Published versions never change, so bump the version before each deploy; the script refuses otherwise.

The install page lists every published version from `versions.json`, so people can pin one or roll back. mymonkey shows its version, tiny, in the page's bottom-left corner, with a yellow dot when a newer one is out. Clicking it opens the version manager, which says whether it's current, how the bookmark updates and where it loaded from, and links to the install page to change that.

To try the bookmarklet locally, build with `MYMONKEY_PAGES_URL=http://localhost:8765/ MYMONKEY_CDN_URL=http://localhost:8766/ pnpm build:bookmarklet`, serve `.output/pages` on both ports, and open it. Stop either server to watch the bookmarklet fall back.

### Pending: Cloudflare

> **Parked (2026-12-28).** Devin is moving updates to being user-controlled instead of driven by HTTP caching, which "takes cloudflare out of the picture completely." Don't finish this setup without asking. See [docs/contributor/caching-and-updates.md](docs/contributor/caching-and-updates.md).

Everything for Cloudflare is in place except the account. To finish:

1. Create a Cloudflare account for mymonkey. Turn on two-factor sign-in, with a passkey or security key if you can.
2. Buy the domain through Cloudflare Registrar, in that account.
3. Create a **custom** API token with only the permissions in [docs/contributor/security.md](docs/contributor/security.md#deploy-credentials), limited to that account and the domain's zone. The "Edit Cloudflare Workers" template grants more than we need. Give it an expiry date if you like; making a new one is quick.
4. Save the token in the macOS Keychain, and nowhere else:

   ```sh
   security add-generic-password -s mymonkey-cloudflare -a api-token -w
   ```

   With no value after `-w`, it asks for the token, so it never lands in your shell history. `scripts/deploy-cloudflare.sh` reads it from there, or from `CLOUDFLARE_API_TOKEN`, and passes it only to wrangler.
5. In `wrangler.jsonc`, set `account_id` (it isn't secret) and uncomment `routes` with the domain. In `vite.bookmarklet.config.js`, set `cloudflareUrl` to `https://<domain>/`.
6. Bump the version and run `pnpm deploy:pages`.

To check the caching locally without an account, copy `gh-pages` and `cloudflare/_headers` into `.output/cloudflare` (as `scripts/deploy-cloudflare.sh` does) and run `pnpm dlx wrangler@4 dev`.

Chrome won't run userscripts until you turn on **Allow User Scripts** on the extension's details page (`chrome://extensions`). In Firefox, the extension has to ask for the `userScripts` permission while it's running.

## Docs

- [docs/user/skills/create-patch.md](docs/user/skills/create-patch.md): how to create a patch, written for any AI to follow
- [docs/mymonkey.md](docs/mymonkey.md): the full mymonkey vision, prior art, architecture, protected sites and open questions
- [docs/choosing-sources-and-tuning-discovery-algorithms.md](docs/choosing-sources-and-tuning-discovery-algorithms.md): original prompts and design notes from 2026-12-19

For contributors and agents:

- [docs/contributor/decisions.md](docs/contributor/decisions.md): settled questions, with Devin's words, so nobody reopens them by accident
- [docs/contributor/caching-and-updates.md](docs/contributor/caching-and-updates.md): how the bookmarklet loads and updates, what each host and browser cache does, and where it's heading
- [docs/contributor/security.md](docs/contributor/security.md): who can change the code a bookmarklet runs, the plans to stop them, and deploy credentials
- [docs/contributor/stored-data.md](docs/contributor/stored-data.md): validating and migrating what we store in the browser
- [docs/contributor/agent-workflow.md](docs/contributor/agent-workflow.md): from change to live, testing the bookmarklet in headless Chrome, and pitfalls
- [docs/contributor/conversations/](docs/contributor/conversations/): full conversations behind bigger changes

## History

The git history traces how the idea changed direction. It runs from "Better frontends" (2026-11-25) to OwnWeb and then mymonkey.

- The early commits were cherry-picked from Devin's `devins-priorities` repo, where the idea started. Only the parts about this project were kept.
- Each commit message quotes the prompt Devin wrote that led to it.
- Documents Devin shared are committed as files. For example, [docs/choosing-sources-and-tuning-discovery-algorithms.md](docs/choosing-sources-and-tuning-discovery-algorithms.md) was first committed as the pasted `idea-notes.md`.

Run `git log --reverse` to read the trace. [AGENTS.md](AGENTS.md) has the commit rules that keep it going.
