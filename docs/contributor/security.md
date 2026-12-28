# Security: who can change the code a bookmarklet runs

Whoever controls the JavaScript a bookmarklet loads can run code on every page where someone clicks it, including their bank. So the real risk isn't a bug in mymonkey. It's someone else getting their code into what the bookmark loads: a hacked host, a stolen deploy token, a compromised laptop or a malicious dependency.

_From a discussion on 2026-12-27/28; see [conversations/2026-12-25-caching-hosting-updates.md](conversations/2026-12-25-caching-hosting-updates.md). Nothing below is built yet unless it says so._

## The principle

**Make the browser check the code, so we don't have to trust any host** (GitHub, jsDelivr, Cloudflare) or the laptop that deploys.

- **The real exposure if a laptop is compromised:** the attacker has Devin's GitHub session, can push to `main` and can approve deploys. Moving a deploy token into GitHub Actions only protects that one token.
- **What actually helps:** steps that need a physical touch on a hardware security key, and checks that happen in the browser.

## Plans, in order of value

1. **Integrity hashes (SRI) for pinned bookmarks.**
   - **How:** a pinned bookmark knows exactly which file it wants, so it can carry that file's hash. The loader sets `script.integrity` (with `crossOrigin = 'anonymous'`), and the browser refuses a changed file.
   - **Why it fits:** files under `v/<version>/` never change, which is exactly what SRI needs.
   - **Already safe:** the copy embedded in the bookmark lives inside the bookmark, so no host can touch it.
2. **Signed updates** (later, once people rely on auto-updates).
   - **How:**
     - releases are signed with a key that lives on a hardware security key;
     - the bookmark carries the public key;
     - before running a downloaded update, mymonkey checks the signature with WebCrypto (Ed25519).
   - **Result:** no host, and no malware on the laptop, can push code without a touch on the key.
   - **Catch:** the code has to be downloaded, checked, then run, so some sites' CSP will block it. See [caching-and-updates.md](caching-and-updates.md#running-stored-code-is-the-real-limit). Those sites fall back to the embedded copy.
3. **GitHub account** (Devin's settings, not code):
   - sign in with a passkey or hardware key, and turn off SMS;
   - sign commits with an SSH key that lives on the hardware key, and require signed commits on `main` and `gh-pages`;
   - protect `gh-pages` from force pushes and deletion. That also enforces "the bookmarklet must never break".
4. **Dependencies:**
   - **valibot** is the only package that ships in the bookmarklet. Copying its source into the repo was suggested and is fine (Devin: "We can copy in valibot src if you have any problems").
   - **pnpm:** use `minimumReleaseAge` to skip package versions published in the last few days. pnpm already blocks install scripts by default.
5. **Builds anyone can repeat:** anyone can rebuild a tagged version and compare its hash to the published file. People who trust no one can host their own copy.

## Deploy credentials

Today, deploys run from Devin's laptop: `pnpm deploy:pages` pushes to `gh-pages` with his git credentials.

**Cloudflare is parked** (see [caching-and-updates.md](caching-and-updates.md#cloudflare-built-then-parked)). If it comes back:

- **Token:** a **custom** API token. It needs fewer permissions than the "Edit Cloudflare Workers" template, which adds KV, R2, Pages and user permissions we don't use:
  - Account → Workers Scripts → Edit
  - Account → Account Settings → Read
  - Zone → Workers Routes → Edit
  - Zone → DNS → Edit (maybe; adding the custom domain might need it)
- **Resources:** only the mymonkey account and its zone. Optionally limit the token to an IP, and give it an expiry.
- **Storage, on the laptop:**
  - **Where:** the macOS Keychain only. `security add-generic-password -s mymonkey-cloudflare -a api-token -w` with nothing after `-w` prompts for the token, so it stays out of shell history.
  - **Use:** `scripts/deploy-cloudflare.sh` reads it, or `CLOUDFLARE_API_TOKEN`, and passes it only to wrangler.
  - **Never:** in the repo, a `.env` file or chat.
- **Getting the token from Devin:** in T3 Code, use the `request_secret` tool, so it never appears in the conversation.
- **Account ID:** not secret; it goes in `wrangler.jsonc`.

**GitHub Actions for deploys** was discussed but not decided. Devin's standing rule is "Github actions no, just a prepush hook" for checks, so don't add a workflow without asking. If one is ever added for deploys:

- **Secret:** stored in a GitHub *environment* (for example `cloudflare`) that only `main` can use.
- **Trigger:** only on push to `main`. Never `pull_request_target`, which runs with secrets on pull requests from forks.
- **Third-party code:** no third-party actions beyond `actions/checkout`, pinned to a commit SHA.
- **Logs:** no `set -x` or debug logging around the token. GitHub masks exact secret values in logs, but the repo is public, so its Actions logs are public too, and a token that gets encoded or split won't be masked.
- **gh-pages:** that deploy would move into the workflow too, so both hosts get the same build.
