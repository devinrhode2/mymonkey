// Entry point of the basic-vanilla build, which the bookmarklet loads
// into any page. It uses plain web APIs only. The extension is the
// enriched build, with extension APIs.
//
// Clicking the bookmarklet the first time on a page runs the patches set
// to auto-run here, then opens the panel. Clicking it again toggles the
// panel.
/// <reference types="vite/client" />
import bundledInstructions from '../docs/user/skills/create-patch.md?raw';
import { patchMatchesUrl } from '../core/match.ts';
import { parseMetadata } from '../core/metadata.ts';
import { runPatch } from '../core/patches.ts';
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

function start() {
  if (window.__mymonkey) {
    window.__mymonkey.toggle();
    return;
  }

  const store = localStoragePatchStore;
  const ran: string[] = [];
  const failed: string[] = [];
  for (const patch of store.list()) {
    if (!patch.autoRun || !patchMatchesUrl(parseMetadata(patch.code), location.href)) continue;
    const result = runPatch(patch.code);
    if (result.ok) ran.push(patch.name);
    else failed.push(`"${patch.name}": ${result.error}`);
  }

  const panel = mountPanel({
    store,
    loadInstructions,
    run: runPatch,
    autoRunLabel: 'Run it automatically each time I click the mymonkey bookmark on this site',
  });
  window.__mymonkey = panel;

  if (failed.length) panel.setStatus(`Couldn't run ${failed.join(' ')}`, 'error');
  else if (ran.length) panel.setStatus(`Ran ${ran.length === 1 ? '1 patch' : `${ran.length} patches`}: ${ran.join(', ')}.`, 'ok');
}

start();
