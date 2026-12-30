// Entry point of the basic-vanilla build, which the bookmarklet loads
// into any page. It uses plain web APIs only. The extension is the
// enriched build, with extension APIs.
//
// Clicking the bookmarklet the first time on a page runs the patches set
// to auto-run here, first thing, then minimizes to a tiny tab at the
// edge. With none to run, or when one fails, it opens the panel. Clicking
// it again toggles the panel.
//
// It's bundled into one classic script two ways, published on the gh-pages
// branch: bookmarklet/minified/mymonkey.js, and bookmarklet/debug/mymonkey.js,
// unminified with JSDoc comments and an inline source map back to the
// repo's files. Bookmarklets made before 0.3.0 load mymonkey.js and
// mymonkey.debug.js instead, next to docs/ and assets/, which stay
// published so those bookmarks keep working. The bookmarklet also
// embeds a snapshot of the minified build, to run when no host loads.
import * as v from 'valibot';
import { patchMatchesUrl } from '../core/match.js';
import { parseMetadata } from '../core/metadata.js';
import { runPatch } from '../core/patches.js';
import { StoredDataError } from '../core/stored-data.js';
import { VERSION } from '../core/version.js';
import { mountPanel } from '../ui/panel.js';
import { backUp, localStoragePatchStore, mayNeedRestore, onBackupError, restoreFromBackup } from './storage.js';

/**
 * @import { PatchStore } from '../core/patches.js'
 * @import { Patch } from '../core/stored-data.js'
 * @import { Panel, StatusKind, VersionInfo } from '../ui/panel.js'
 */

/**
 * `__mymonkey` holds the panel once mounted, so clicking the bookmark
 * again toggles it. `__mymonkeySnapshot` is set by the bookmarklet when
 * it runs its embedded snapshot: the root to fetch docs/ and assets/ from.
 */
const globals = /** @type {Window & { __mymonkey?: Panel, __mymonkeySnapshot?: string }} */ (window);

// Read now: currentScript is only set while this file first runs.
const script = document.currentScript instanceof HTMLScriptElement ? document.currentScript : undefined;
const snapshotRoot = globals.__mymonkeySnapshot;
delete globals.__mymonkeySnapshot;

/** Where this build came from, or undefined when it's the embedded snapshot. */
const scriptUrl = script ? new URL(script.src) : undefined;
if (!scriptUrl && !snapshotRoot) {
  throw new Error('mymonkey has to be loaded with a <script> tag or embedded, as the bookmarklet does.');
}

/** The root of this build's files: where docs/ and assets/ are. */
const baseUrl = scriptUrl
  ? new URL(/\/bookmarklet\/[^/]+\/mymonkey\.js$/.test(scriptUrl.pathname) ? '../../' : '.', scriptUrl)
  : new URL(snapshotRoot ?? '');

/** Which host it came from, for the version manager. */
function source() {
  if (!scriptUrl) return 'snapshot';
  if (scriptUrl.hostname === 'cdn.jsdelivr.net') return 'jsDelivr';
  if (scriptUrl.hostname.endsWith('.github.io')) return 'GitHub';
  return scriptUrl.host;
}

/** The current bookmark's mark, set by loader.js. Without one it's 1, from before 0.3.9. */
const BOOKMARK_FORMAT = 2;
const bookmarkFormat = Number(script?.dataset['bookmark'] ?? 1);

/** Pinned builds come from /v/<version>/ rather than the site root. */
const pinned = baseUrl.pathname.includes(`/v/${VERSION}/`);

/** The site root, where versions.json and the install page are. */
const siteUrl = pinned ? new URL('../../', baseUrl) : baseUrl;

/**
 * The install page. jsDelivr serves HTML as plain text, so for a build
 * from cdn.jsdelivr.net/gh/<user>/<repo>@<branch>/ it's the same files on
 * GitHub Pages, at <user>.github.io/<repo>/.
 */
function installUrl() {
  const jsDelivr = siteUrl.hostname === 'cdn.jsdelivr.net' && siteUrl.pathname.match(/^\/gh\/([^/]+)\/([^/@]+)@/);
  return jsDelivr ? `https://${jsDelivr[1]}.github.io/${jsDelivr[2]}/` : siteUrl.href;
}

const VersionsSchema = v.pipe(v.array(v.string()), v.minLength(1));

/**
 * The newest published version, from versions.json, which lists them
 * newest first. Fetched fresh, so a new deploy shows right away.
 * @returns {Promise<string>}
 */
async function latestVersion() {
  const url = new URL(`versions.json?t=${Date.now()}`, siteUrl);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status} ${res.statusText}`);
  const [latest = VERSION] = v.parse(VersionsSchema, await res.json());
  return latest;
}

/** @type {VersionInfo} */
const versionInfo = {
  version: VERSION,
  pinned,
  debug: /\/(bookmarklet\/debug\/mymonkey|mymonkey\.debug)\.js$/.test(scriptUrl?.pathname ?? ''),
  source: source(),
  latest: latestVersion,
  installUrl: installUrl(),
  // Someone who pinned a version chose not to update. The embedded copy
  // isn't loaded with a script tag; the panel compares its version instead.
  oldBookmark: Boolean(script) && !pinned && bookmarkFormat < BOOKMARK_FORMAT,
};

/**
 * Fetch the instructions from where this script came from, so they can
 * improve without a new build. Failures throw, for the panel to show.
 * @returns {Promise<string>}
 */
async function loadInstructions() {
  const url = new URL('docs/user/skills/create-patch.md', baseUrl);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status} ${res.statusText}`);
  return res.text();
}

/** @param {number} n */
const countPatches = (n) => (n === 1 ? '1 patch' : `${n} patches`);

/**
 * Runs the patches set to auto-run on this page, straight from
 * localStorage, before anything else. Returns what to tell the user;
 * errors are shown as they are, so they can go straight to an AI.
 * @param {PatchStore} store
 * @returns {{ message: string, kind: StatusKind } | undefined}
 */
function runAutoRuns(store) {
  /** @type {Patch[]} */
  let autoRuns;
  try {
    autoRuns = store
      .list()
      .filter((patch) => patch.autoRun && patchMatchesUrl(parseMetadata(patch.code), location.href));
  } catch {
    // Run nothing. The panel opens and shows why in its list of patches.
    return undefined;
  }
  if (autoRuns.length === 0) return undefined;

  /** @type {string[]} */
  const ran = [];
  /** @type {string[]} */
  const failed = [];
  for (const patch of autoRuns) {
    const result = runPatch(patch.code);
    if (result.ok) ran.push(patch.name);
    else failed.push(`Auto-run of "${patch.name}" failed: ${result.error}`);
  }
  if (failed.length) return { message: failed.join('\n'), kind: 'error' };
  return { message: `Ran ${countPatches(ran.length)}: ${ran.join(', ')}.`, kind: 'ok' };
}

function start() {
  const existing = globals.__mymonkey;
  if (existing) {
    existing.toggle();
    return;
  }

  // Auto-runs go first, before the panel exists.
  const store = localStoragePatchStore;
  const autoRun = runAutoRuns(store);

  const panel = mountPanel({
    store,
    loadInstructions,
    run: runPatch,
    autoRunLabel: 'Run it automatically each time I click the mymonkey bookmark on this site',
    logoUrl: new URL('assets/logo-transparent.svg', baseUrl).href,
    version: versionInfo,
  });
  globals.__mymonkey = panel;
  onBackupError((error) => panel.setStatus(`Your patches are saved, but backing them up failed: ${String(error)}`, 'error'));

  if (mayNeedRestore()) {
    restoreAndShow(store, panel);
    return;
  }
  backUp();
  showResult(panel, autoRun);
}

/**
 * Nothing ran, or the patches couldn't be read: open the panel.
 * Something failed: open it with the error. All ran: get out of the way.
 * @param {Panel} panel
 * @param {{ message: string, kind: StatusKind } | undefined} result
 */
function showResult(panel, result) {
  if (!result) return panel.show();
  panel.setStatus(result.message, result.kind);
  if (result.kind === 'error') panel.show();
  else panel.minimize(result.message, 'ok');
}

/**
 * There's nothing in localStorage: either mymonkey is new here, or the
 * site cleared it. Look for a backup, and if there is one, put it back
 * and run its auto-run patches late rather than never.
 * @param {PatchStore} store
 * @param {Panel} panel
 */
async function restoreAndShow(store, panel) {
  // Usually a few milliseconds, but don't let a stuck database hide the panel.
  const slow = setTimeout(() => panel.show(), 1000);
  try {
    const count = await restoreFromBackup();
    if (count === 0) return panel.show();
    const autoRun = runAutoRuns(store);
    const restored = `Restored ${countPatches(count)} from the backup, because this site's storage had been cleared.`;
    panel.setStatus(autoRun ? `${restored}\n${autoRun.message}` : restored, autoRun?.kind ?? 'ok');
    panel.show();
  } catch (e) {
    panel.setStatus(
      `Couldn't check for a backup of your patches: ${e instanceof StoredDataError ? e.details : String(e)}`,
      'error',
    );
    panel.show();
  } finally {
    clearTimeout(slow);
  }
}

start();
