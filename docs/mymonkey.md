# mymonkey

*Formerly OwnWeb, and before that Better Frontends.*

## Prior art (searched 2026-12-13)

Searches:
- `social network for sharing AI generated userscripts website patches subscribe`
- `browser extension AI modify any website share customizations with others`

Findings:
- Close: [Shaper](https://chromewebstore.google.com/detail/cfchhckkobkelfckakndahnlnnjmjngn) ("vibe code website mods"). You can export a mod as a Chrome extension or JSON file to share, but there's no review or subscription layer.
- AI website modifiers with no sharing: [ClickRemix](https://addons.mozilla.org/firefox/addon/clickremix), [Modify](https://chromewebstore.google.com/detail/lcibepmpgbipfdmccaeoihgbfkcinelm), [WebEdit AI](https://chromewebstore.google.com/detail/webedit-ai/kjkckloecleleppjlfaemfkkppekcbmf).
- Userscript sharing with no AI, review or subscriptions: [Greasy Fork](https://greasyfork.org/), r/userscripts.
- Not found: AI patches + community review + subscribing to people. The social layer looks open.

Further leads from the December 19 notes

- Look at MIT's Gobo, Bluesky custom feeds and Tournesol for different ways to choose what appears in a feed.
- Compare Steam Curators and the Obsidian, Raycast and VS Code directories for software discovery. Look at EU browser choice screens for how to present the first choice.

## Needs

- A simple way for domain owners to inject fixes
- Or: a way for them to apply the fixes directly

## Constraints

- Nobody should willingly add a MITM layer, unless that MITM is a highly trusted security layer like Cloudflare.

## Vision (2026-12-19)

mymonkey is an open-source marketplace for both software and the algorithms people use to discover software experiences. Anyone can build a client, write a discovery algorithm or tune one for themselves.

For example, I could ask for a quieter YouTube homepage. One algorithm might show me patches recommended by curators I follow. Another might prioritize patches that need the fewest permissions. I could switch between them in the same client.

Build our own browser. Imagine Stylish or Greasemonkey built into the browser, with a social network for sharing AI-written changes to websites.

- Anyone could submit a patch or feature for a site, written with AI.
- Other people could review those patches.
- Users subscribe to different people's patches across all these sites.

## First build: prompt-to-patch extension (2026-12-20)

Start with a fork of Tampermonkey that writes the patch for you. Describe the change you want, it generates a userscript, and the script runs right away on Chrome, Firefox, Edge and Safari.

- **Fork base:** Tampermonkey isn't open source. Fork [Violentmonkey](https://github.com/violentmonkey/violentmonkey) (MIT) or [ScriptCat](https://github.com/scriptscat/scriptcat) instead. For Safari, use [Userscripts](https://github.com/quoid/userscripts) as the reference.
- **Build and publish:** [Plasmo](https://www.plasmo.com/) builds one codebase for each browser. Its [Browser Platform Publisher](https://github.com/PlasmoHQ/bpp) GitHub Action submits to the Chrome, Firefox and Edge stores. Safari has to be packaged with Xcode and released through the App Store.
- **"Just works" hurdle:** On Manifest V3 Chrome, userscripts need the `userScripts` API. Users have to turn on "Allow User Scripts" for the extension themselves. Onboarding should walk them through it.
- **Mobile:** Chrome on Android doesn't run extensions. Tell Chrome users on Android to switch to Edge, partly to push back on Google for leaving extensions out. Edge for Android has shipped extensions in stable since March 2025, and Tampermonkey was in the first set it allowed. Its store is a short, curated list, though, so our fork would have to apply to get on it. Otherwise users would have to sideload it. Firefox on Android and Safari on iOS also run extensions.

## Designing for intent

[Choosing Sources and Tuning Discovery Algorithms](choosing-sources-and-tuning-discovery-algorithms.md) preserves the original December 19 prompts and design notes.

> Serve the user's stated intentions, not the crowd's revealed behavior.

Avoid the feedback loop where getting clicks earns more exposure, which earns more clicks. Rank by goals, trusted sources and deliberate actions like saving or rating something. Keep personal history on the device and let feeds end.

Choosing what enters a feed matters as much as sorting it. If a client only sees YouTube's or X's recommendations, it can't surface what those platforms left out. Let people choose sources directly, including subscriptions, RSS and open networks like Bluesky.

## Proposed architecture

The open standard defines a shared `Item` schema and a ranking interface. A browser extension could serve as a reference client. Our own browser could also enforce the protected-site rules below.

- **Source adapters** convert items from different platforms into the shared format. Omitting view counts, likes and trending flags makes it harder to reproduce popularity rankings, though sources may still preselect popular items.
- **Rankers** run locally as pure functions in a sandbox. For marketplace discovery, they can match a user's goals against software capabilities, requested permissions, chosen curators and local history.
- **Tuning** lets people share settings as JSON independently of the ranking code.

Third-party code needs declared permissions, signed releases and sandboxing. Choosing a discovery algorithm shouldn't give it access to the sites I visit.

## Choosing a default

One idea is to use the second most popular algorithm. Becoming the default could push it into first place, causing it to lose the default and oscillate between positions. People could also game the rankings.

Another option is to let the community vote on the default. A variation is to vote on which algorithms qualify, then show each new user a shuffled list with nothing preselected. That keeps the community's vote separate from the ranking of individual items.

## Open questions

- Should rankers ever receive crowd signals, even for narrow uses like community notes?
- Should the marketplace span multiple platforms, or should the extension both run software and host the store?
- Who gets a vote, and how often should the community revisit defaults?
- How can creators get paid without tying compensation to attention?

## Protected sites

I want to open my email in a regular tab without wondering which extensions can read my inbox. By the time I start typing a password, an extension could already have read the page.

- Mark a site as protected. The browser blocks extensions and community patches there by default, even ones with access to “all sites.”
- From that site's controls, explicitly approve individual extensions or patches. For example, I could allow my password manager on my email site and keep everything else off.
- Enforce the rule before any extension or patch runs. Following a creator doesn't grant their future patches access to protected sites.

## Concerns

- Someone's already building this. It's too obvious.
