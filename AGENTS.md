# Agent instructions

This repo keeps a trace of Devin's thinking as it changes direction. Git history is that trace, so follow these rules for every commit:

1. **Commit frequent small steps that are easy to review.** Commit as you go, not once at the end of a task. Each commit should be one logical change, small enough to review in a minute or two, so `git blame` points at a commit that explains that line.
   - Don't batch unrelated changes into one commit. When a diff already mixes several changes, split it into separate commits by hunk (`git apply --cached` with selected hunks).
   - Keep generated output (scaffolds, lockfiles, rendered images) in its own commit, apart from hand-written edits, so reviewers can skim one and read the other.
   - A single commit doesn't have to pass the type check, for example while a large change lands in small chunks, or when a `tsc` bug gets in the way. A pull request has to build and pass `pnpm compile` before it's opened and before it's merged. The pre-push hook in `.githooks/` checks this, and `pnpm install` turns it on. Skip it with `git push --no-verify` only for a work-in-progress branch.
   - The message is a short imperative subject, then a body that explains *why* the change was made, not just what changed.
2. **Put Devin's prompt in the message, word for word.** Quote each prompt that led to the change, typos included, under a line like `Devin's prompt (YYYY-MM-DD, <where it was written>):`. Don't paraphrase or tidy it.
3. **Attached or pasted documents go in the commit, not the message.** When Devin shares a Markdown file or a long pasted document, commit it as a file and reference its path from the message.
4. **Don't rewrite the trace.** When Devin changes direction, add a new commit that records the new direction and its prompt. Don't amend or squash earlier commits.
5. **Use git blame when a line is unclear.** Run `git blame -L <line>,<line> <file>` and read the commit that introduced it, including its prompt.

# Code

- **JavaScript with JSDoc types, checked by `tsc` against `@tsconfig/strictest`.** Write `.js`, not `.ts`, and put types in JSDoc comments (`@param`, `@typedef`, `@import`, `/** @type */` casts). `tsc` only checks; Vite bundles the code into classic scripts, without ES modules. `pnpm compile` must pass.
- **Read [docs/contributor/decisions.md](docs/contributor/decisions.md) before proposing a direction.** It lists what Devin has already settled or rejected (no GitHub Actions, no ES modules, no analytics, no `prod` branch, and more). Don't reopen one without asking.
- **Read [docs/contributor/caching-and-updates.md](docs/contributor/caching-and-updates.md) before touching the loader, hosts, deploy or version check,** and [docs/contributor/agent-workflow.md](docs/contributor/agent-workflow.md) for how to ship and test. Cloudflare is parked; don't finish it without asking.
- **The bookmarklet must never break.** Every URL a bookmarklet has ever loaded from the `gh-pages` branch must keep working: never move, rename or delete a published file, and never change a file under `v/<version>/`. Add new paths instead, and keep updating the old ones. `scripts/deploy-pages.sh` refuses to remove or move files.
- **Bump `core/version.js` and `package.json` together before each deploy.** Every deploy publishes a version that pinned bookmarklets depend on, and published versions never change.

- **Stored data is a database.** The data we keep in the user's browser (localStorage now, extension storage later) is validated strictly with valibot, and when its format changes, a validation error shows up and we write a migration from the old format to the new one, the way database migrations work. Read [docs/contributor/stored-data.md](docs/contributor/stored-data.md) before changing anything that's stored.
