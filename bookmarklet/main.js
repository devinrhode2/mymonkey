// Entry point of the basic-vanilla build, which the bookmarklet loads
// into any page. It uses plain web APIs only. The extension is the
// enriched build, with extension APIs.
//
// Clicking the bookmarklet the first time on a page runs the patches set
// to auto-run here, first thing, then minimizes to a tiny tab at the
// edge. With none to run, or when one fails, it opens the panel. Clicking
// it again toggles the panel.
/// <reference types="vite/client" />
import bundledInstructions from '../docs/user/skills/create-patch.md?raw';
import { patchMatchesUrl } from '../core/match.js';
import { parseMetadata } from '../core/metadata.js';
import { runPatch } from '../core/patches.js';
import { mountPanel } from '../ui/panel.js';
import { localStoragePatchStore } from './storage.js';

/**
 * @import { PatchStore } from '../core/patches.js'
 * @import { Patch } from '../core/stored-data.js'
 * @import { Panel, StatusKind } from '../ui/panel.js'
 */

/** `__mymonkey` holds the panel once mounted, so clicking the bookmark again toggles it. */
const globals = /** @type {Window & { __mymonkey?: Panel }} */ (window);

// Read now: currentScript is only set while this file first runs.
const scriptUrl = document.currentScript instanceof HTMLScriptElement ? document.currentScript.src : undefined;

/**
 * Fetch the latest instructions from where this script came from, so
 * they can improve without a new build. Fall back to the copy built in,
 * for sites whose security settings block the request.
 * @returns {Promise<string>}
 */
async function loadInstructions() {
  if (scriptUrl) {
    try {
      const res = await fetch(new URL('docs/user/skills/create-patch.md', scriptUrl));
      if (res.ok) return await res.text();
    } catch {
      // Use the built-in copy.
    }
  }
  return bundledInstructions;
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
  });
  globals.__mymonkey = panel;

  // Nothing ran, or the patches couldn't be read: open the panel.
  // Something failed: open it with the error. All ran: get out of the way.
  if (!autoRun) return panel.show();
  panel.setStatus(autoRun.message, autoRun.kind);
  if (autoRun.kind === 'error') panel.show();
  else panel.minimize(autoRun.message, 'ok');
}

start();
