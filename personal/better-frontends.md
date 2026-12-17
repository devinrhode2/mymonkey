# Better Frontends browser

## Prior art (searched 2026-12-13)

Searches:
- `social network for sharing AI generated userscripts website patches subscribe`
- `browser extension AI modify any website share customizations with others`

Findings:
- Close: [Shaper](https://chromewebstore.google.com/detail/cfchhckkobkelfckakndahnlnnjmjngn) ("vibe code website mods"). You can export a mod as a Chrome extension or JSON file to share, but there's no review or subscription layer.
- AI website modifiers with no sharing: [ClickRemix](https://addons.mozilla.org/firefox/addon/clickremix), [Modify](https://chromewebstore.google.com/detail/lcibepmpgbipfdmccaeoihgbfkcinelm), [WebEdit AI](https://chromewebstore.google.com/detail/webedit-ai/kjkckloecleleppjlfaemfkkppekcbmf).
- Userscript sharing with no AI, review or subscriptions: [Greasy Fork](https://greasyfork.org/), r/userscripts.
- Not found: AI patches + community review + subscribing to people. The social layer looks open.

## Needs

- A simple way for domain owners to inject fixes
- Or: a way for them to apply the fixes directly

## Constraints

- Nobody should willingly add a MITM layer, unless that MITM is a highly trusted security layer like Cloudflare.

## Vision

Build our own browser. Imagine Stylish or Greasemonkey built into the browser, with a social network for sharing AI-written changes to websites.

- Anyone could submit a patch or feature for a site, written with AI.
- Other people could review those patches.
- Users subscribe to different people's patches across all these sites.

## Protected sites

I want to open my email in a regular tab without wondering which extensions can read my inbox. By the time I start typing a password, an extension could already have read the page.

- Mark a site as protected. The browser blocks extensions and community patches there by default, even ones with access to “all sites.”
- From that site's controls, explicitly approve individual extensions or patches. For example, I could allow my password manager on my email site and keep everything else off.
- Enforce the rule before any extension or patch runs. Following a creator doesn't grant their future patches access to protected sites.

## Concerns

- Someone's already building this. It's too obvious.
