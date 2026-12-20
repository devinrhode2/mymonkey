# Choosing Sources and Tuning Discovery Algorithms

[Better Frontends](../better-frontends.md) · *December 19, 2026*

## Your prompts

1. Better frontends. Browser extension platform. Will invariably be open source and a customizable algorithm. Anyone can implement a client. Anyone can implement an algorithm. Anyone can tune their own algorithm.
2. We don't want people feeding off each other as currently happens on yt. It's not all about clicks and eyeballs.
3. It's a marketplace of software AND algorithms for discovering software experiences.
4. The default algorithm is whatever is the 2nd most popular, or maybe just whatever the community votes on.

## Notes from Claude

**Architecture.** Three pluggable layers: *source adapters* (clients that turn platform content into a common `Item` schema), *rankers* (pure functions run locally in a sandbox) and *tuning* (shareable JSON configs). The open standard is the schema and the ranker interface; the extension is only the reference implementation.

**No herd effects.** The strongest safeguard is the schema. If it has no view counts, like counts or trending flags, no ranker can build a virality loop. Rank on what the user intends (goals, trusted sources, things they saved or rated on purpose), not on passive behavior. Keep each person's data on their device, and let feeds end.

> Guiding test: *serve the user's stated intentions, not the crowd's revealed behavior.*

**Candidate problem.** Reranking YouTube or X still means ranking what their engagement algorithm already chose. User-owned sources (subscriptions, RSS, open networks like Bluesky) give real control.

**Marketplace.** Discovery can be swapped out too: your first choice is the algorithm you browse with. Replace top charts with intent matching, curators you choose to follow, capability/permission metadata and your local history. New risks: running third-party code (needs sandboxing, signed releases, declared permissions), and creator pay without attention as the currency.

**Defaults.** "2nd most popular" would flip back and forth (the default gains users, becomes #1, loses default status) and invites gaming. A community vote fits better, since it's governance, not a feed. Suggested mix: the community votes on which algorithms qualify, and each user picks one from a shuffled choice screen at first launch, with nothing preselected.

**Prior art:** Gobo (MIT), Bluesky custom feeds, Tournesol, Steam Curators, Obsidian/Raycast/VS Code plugin directories, EU browser choice screens.

## Open questions

- Ban crowd signals outright, or allow narrow uses (e.g., community notes)?
- Is this a cross-platform meta-store, or is the extension both the runtime and the store?
- Who gets a vote, and how often are defaults decided?
- How do creators get paid?
