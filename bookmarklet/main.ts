// Entry point of the basic-vanilla build, which the bookmarklet loads
// into any page. It uses plain web APIs only. The extension is the
// enriched build, with extension APIs.
//
// Clicking the bookmarklet the first time on a page runs the patches set
// to auto-run here behind a spinner, then minimizes to a tiny tab at the
// edge. With none to run, it opens the panel. Clicking it again toggles
// the panel.
/// <reference types="vite/client" />
import bundledInstructions from '../docs/user/skills/create-patch.md?raw';
import { patchMatchesUrl } from '../core/match.ts';
import { parseMetadata } from '../core/metadata.ts';
import { runPatch, type RunResult } from '../core/patches.ts';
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

/** Keep the spinner up at least this long, so it reads as a step, not a flicker. */
const MIN_SPINNER_MS = 250;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Resolves after the browser has painted, so the spinner shows before
 * patches block the page. Background tabs don't paint, so give up after
 * 100ms rather than waiting forever.
 */
const nextPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
    setTimeout(resolve, 100);
  });

/**
 * Patches are written for a loaded page (document-idle). If the bookmark
 * was clicked while the page was still loading, wait for it, up to 3s.
 */
function pageLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    addEventListener('load', () => resolve(), { once: true });
    setTimeout(resolve, 3000);
  });
}

/**
 * Many sites, intranet apps especially, keep drawing the page with
 * JavaScript after the load event. Patches look for elements as soon as
 * they run, so wait until the page stops changing for `quietMs`, or
 * `maxMs` at most, for sites that never stop.
 */
function pageSettled(quietMs = 400, maxMs = 4000): Promise<void> {
  return new Promise((resolve) => {
    let quiet: ReturnType<typeof setTimeout>;
    const done = () => {
      observer.disconnect();
      clearTimeout(quiet);
      clearTimeout(cap);
      resolve();
    };
    const observer = new MutationObserver(() => {
      clearTimeout(quiet);
      quiet = setTimeout(done, quietMs);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    quiet = setTimeout(done, quietMs);
    const cap = setTimeout(done, maxMs);
  });
}

/** When a patch throws, try again after these delays, in case the page wasn't ready. */
const RETRY_DELAYS_MS = [500, 1000, 2000];

/** Runs `code`, retrying when it throws, unless the site blocks it outright. */
async function runWithRetries(code: string): Promise<RunResult> {
  let result = runPatch(code);
  for (const wait of RETRY_DELAYS_MS) {
    if (result.ok || result.blocked) break;
    await delay(wait);
    result = runPatch(code);
  }
  return result;
}

const countPatches = (n: number) => (n === 1 ? '1 patch' : `${n} patches`);

async function start() {
  if (window.__mymonkey) {
    window.__mymonkey.toggle();
    return;
  }

  const store = localStoragePatchStore;
  const panel = mountPanel({
    store,
    loadInstructions,
    run: runPatch,
    autoRunLabel: 'Run it automatically each time I click the mymonkey bookmark on this site',
  });
  window.__mymonkey = panel;

  const autoRuns = store
    .list()
    .filter((patch) => patch.autoRun && patchMatchesUrl(parseMetadata(patch.code), location.href));
  if (autoRuns.length === 0) {
    panel.show();
    return;
  }

  // Run the auto-run patches behind a spinner, then get out of the way.
  panel.showRunning(`Running ${countPatches(autoRuns.length)}…`);
  const started = performance.now();
  await nextPaint();
  await pageLoaded();
  await pageSettled();

  const ran: string[] = [];
  const failed: string[] = [];
  for (const patch of autoRuns) {
    const result = await runWithRetries(patch.code);
    if (result.ok) ran.push(patch.name);
    else failed.push(`"${patch.name}": ${result.error}`);
  }

  await delay(MIN_SPINNER_MS - (performance.now() - started));
  if (failed.length) {
    panel.setStatus(`Couldn't run ${failed.join(' ')}`, 'error');
    panel.minimize(`${countPatches(failed.length)} failed. Open for details.`, 'error');
  } else {
    panel.setStatus(`Ran ${countPatches(ran.length)}: ${ran.join(', ')}.`, 'ok');
    panel.minimize(`Ran ${countPatches(ran.length)}`, 'ok');
  }
}

void start();
