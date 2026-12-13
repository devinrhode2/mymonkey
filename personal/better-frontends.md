# "Better frontends" extension layer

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

Tampermonkey, turned into a social network.

- Anyone could submit a patch or feature for a site, written with AI.
- Other people could review those patches.
- Users subscribe to different people's patches across all these sites.

## Concerns

- Someone's already building this. It's too obvious.
