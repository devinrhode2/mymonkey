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
import { patchMatchesUrl } from '../core/match.ts';
import { parseMetadata } from '../core/metadata.ts';
import { runPatch, type Patch, type PatchStore } from '../core/patches.ts';
import { mountPanel, type Panel } from '../ui/panel.ts';
import { localStoragePatchStore } from './storage.ts';

declare global {
  interface Window {
    __mymonkey?: Panel;
  }
}

// Read now: currentScript is only set while this file first runs.
const scriptUrl = (document.currentScript as HTMLScriptElement | null)?.src;

/**
 * Fetch the latest instructions from where this script came from, so
 * they can improve without a new build. Fall back to the copy built in,
 * for sites whose security settings block the request.
 */
async function loadInstructions(): Promise<string> {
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

const countPatches = (n: number) => (n === 1 ? '1 patch' : `${n} patches`);

/**
 * Runs the patches set to auto-run on this page, straight from
 * localStorage, before anything else. Returns what to tell the user;
 * errors are shown as they are, so they can go straight to an AI.
 */
function runAutoRuns(store: PatchStore): { message: string; kind: 'ok' | 'error' } | undefined {
  let autoRuns: Patch[];
  try {
    autoRuns = store
      .list()
      .filter((patch) => patch.autoRun && patchMatchesUrl(parseMetadata(patch.code), location.href));
  } catch {
    // Run nothing. The panel opens and shows why in its list of patches.
    return undefined;
  }
  if (autoRuns.length === 0) return undefined;

  const ran: string[] = [];
  const failed: string[] = [];
  for (const patch of autoRuns) {
    const result = runPatch(patch.code);
    if (result.ok) ran.push(patch.name);
    else failed.push(`Auto-run of "${patch.name}" failed: ${result.error}`);
  }
  if (failed.length) return { message: failed.join('\n'), kind: 'error' };
  return { message: `Ran ${countPatches(ran.length)}: ${ran.join(', ')}.`, kind: 'ok' };
}

function start() {
  if (window.__mymonkey) {
    window.__mymonkey.toggle();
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
  window.__mymonkey = panel;

  // Nothing ran, or the patches couldn't be read: open the panel.
  // Something failed: open it with the error. All ran: get out of the way.
  if (!autoRun) return panel.show();
  panel.setStatus(autoRun.message, autoRun.kind);
  if (autoRun.kind === 'error') panel.show();
  else panel.minimize(autoRun.message, 'ok');
}

start();
