# mymonkey (alpha)

> **mymonkey is alpha software.** It works, but expect rough edges and breaking changes. [Pin a version](https://devinrhode2.github.io/mymonkey/#versions) if you need one that holds still.

**Install:** [Bookmarklet](https://devinrhode2.github.io/mymonkey/) · Chrome extension (coming soon) · Firefox add-on (coming soon) · Edge add-on (coming soon)

Greasemonkey and Tampermonkey for the AI era. Describe the change you want to a website, your AI writes the patch, and mymonkey runs it. A patch is a userscript: JavaScript with standard Greasemonkey metadata at the top that says where and when it runs. To make one, mymonkey gives you [instructions to paste into any AI](docs/user/skills/create-patch.md). The goal is for it to work on every major browser.

The extension is the first step. The longer-term goal for mymonkey is an open-source marketplace for website patches and for the algorithms people use to discover them. Read [docs/mymonkey.md](docs/mymonkey.md) for the vision, prior art and architecture.

> **Status (2026-12-23):** The bookmarklet works: paste create-patch instructions into your AI, paste its code back, and save patches that can run each time you click the bookmark. The [WXT](https://wxt.dev/) extension builds for Chrome and Firefox but doesn't do anything yet. This README is the handoff for planning and proof-of-concept (POC) work.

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

- **basic-vanilla** (`bookmarklet/`): one script the bookmarklet loads into any page. Plain web APIs only, with patches saved in the site's `localStorage`.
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
pnpm deploy:pages          # commits .output/pages to the prod branch (run on main)
pnpm compile               # type-check
```

### Versions and deploying

**The bookmarklet must never break.** Every URL a bookmarklet has ever loaded keeps working, forever. `pnpm deploy:pages` commits the build to the `prod` branch, which is served two ways:

- **jsDelivr** (`https://cdn.jsdelivr.net/gh/devinrhode2/mymonkey@prod/`): fast loads. The regular bookmarklet uses it by default.
- **GitHub Pages** (`https://devinrhode2.github.io/mymonkey/`): fast updates. The debug bookmarklet uses it by default.

People pick one on the install page. If it doesn't load, the bookmarklet tries the other, and if neither does, it runs a snapshot of the minified build embedded in the bookmarklet itself. After each deploy the script asks jsDelivr to purge the files that changed, so updates usually reach it in minutes (otherwise up to 12 hours). Neither host lets us set our own cache headers, so `stale-while-revalidate` isn't an option without moving to a host that does.

The deploy only adds and updates files, and refuses to remove or move one. `prod` continues the history of `gh-pages`, which GitHub Pages served before 0.3.0, so it still has `mymonkey.js` and `mymonkey.debug.js` at the root for older bookmarks, and it keeps updating them.

The version is in `core/version.js`, and `package.json` must match (the pre-push hook checks). Each part goes up to 3 digits. Each deploy publishes the bookmarklet in two places:

- **At `bookmarklet/minified/` and `bookmarklet/debug/`:** the auto-updating bookmarklets load it. This is the default.
- **Under `v/<version>/`:** pinned bookmarklets load it. Published versions never change, so bump the version before each deploy; the script refuses otherwise.

The install page lists every published version from `versions.json`, so people can pin one or roll back. mymonkey shows its version, tiny, in the page's bottom-left corner, along with where it loaded from (jsDelivr, GitHub or snapshot).

To try the bookmarklet locally, build with `MYMONKEY_PAGES_URL=http://localhost:8765/ MYMONKEY_CDN_URL=http://localhost:8766/ pnpm build:bookmarklet`, serve `.output/pages` on both ports, and open it. Stop either server to watch the bookmarklet fall back. To try a deploy without touching GitHub, set `MYMONKEY_DEPLOY_REMOTE` to a local bare repo that has a `prod` branch.

Chrome won't run userscripts until you turn on **Allow User Scripts** on the extension's details page (`chrome://extensions`). In Firefox, the extension has to ask for the `userScripts` permission while it's running.

## Docs

- [docs/user/skills/create-patch.md](docs/user/skills/create-patch.md): how to create a patch, written for any AI to follow
- [docs/mymonkey.md](docs/mymonkey.md): the full mymonkey vision, prior art, architecture, protected sites and open questions
- [docs/choosing-sources-and-tuning-discovery-algorithms.md](docs/choosing-sources-and-tuning-discovery-algorithms.md): original prompts and design notes from 2026-12-19

## History

The git history traces how the idea changed direction. It runs from "Better frontends" (2026-11-25) to OwnWeb and then mymonkey.

- The early commits were cherry-picked from Devin's `devins-priorities` repo, where the idea started. Only the parts about this project were kept.
- Each commit message quotes the prompt Devin wrote that led to it.
- Documents Devin shared are committed as files. For example, [docs/choosing-sources-and-tuning-discovery-algorithms.md](docs/choosing-sources-and-tuning-discovery-algorithms.md) was first committed as the pasted `idea-notes.md`.

Run `git log --reverse` to read the trace. [AGENTS.md](AGENTS.md) has the commit rules that keep it going.
