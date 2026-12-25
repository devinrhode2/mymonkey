// A saved patch, and the storage interface each build provides: the
// bookmarklet keeps patches in the page's localStorage, the extension
// will use extension storage.

/** @import { Patch } from './stored-data.js' */

/**
 * @typedef {object} PatchStore
 * @property {() => Patch[]} list
 * @property {(patch: Patch) => void} save Adds the patch, or replaces the one with the same id.
 * @property {(id: string) => void} remove
 */

/** @returns {string} */
export function newPatchId() {
  // crypto.randomUUID only exists on https pages.
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** @typedef {{ ok: true } | { ok: false, error: string }} RunResult */

/**
 * Runs `run` so that DOMContentLoaded and load listeners it adds still
 * fire when those events have already happened. Userscripts often wait
 * for them, but a bookmarklet only runs after the page has loaded, so
 * without this their code would never run.
 * @param {() => void} run
 */
function withLateLoadEvents(run) {
  const parsed = document.readyState !== 'loading';
  const loaded = document.readyState === 'complete';
  /** @param {string} type */
  const alreadyFired = (type) => (type === 'DOMContentLoaded' && parsed) || (type === 'load' && loaded);
  /**
   * @param {EventTarget} target
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   */
  const fireSoon = (target, type, listener) =>
    setTimeout(() => {
      const event = new Event(type);
      if (typeof listener === 'function') listener.call(target, event);
      else listener.handleEvent(event);
    });

  /** @type {EventTarget[]} */
  const targets = [window, document];
  const saved = targets.map((t) => Object.getOwnPropertyDescriptor(t, 'addEventListener'));
  for (const target of targets) {
    const original = target.addEventListener;
    /** @type {EventTarget['addEventListener']} */
    target.addEventListener = function (type, listener, options) {
      if (listener && alreadyFired(type)) fireSoon(this, type, listener);
      else original.call(this, type, listener, options);
    };
  }
  const onload = window.onload;
  try {
    run();
  } finally {
    targets.forEach((target, i) => {
      const descriptor = saved[i];
      if (descriptor) Object.defineProperty(target, 'addEventListener', descriptor);
      else delete /** @type {Partial<EventTarget>} */ (target).addEventListener;
    });
  }
  // Also `window.onload = ...` set by the patch.
  if (loaded && window.onload && window.onload !== onload) fireSoon(window, 'load', /** @type {EventListener} */ (window.onload));
}

/**
 * Runs patch code in the page, the way a bookmarklet would. Errors thrown
 * later, from timers or event handlers, aren't caught here.
 * @param {string} code
 * @returns {RunResult}
 */
export function runPatch(code) {
  try {
    const patch = /** @type {() => void} */ (new Function(code));
    withLateLoadEvents(patch);
    return { ok: true };
  } catch (e) {
    // The full error, stack included, so a developer can hand it to an AI.
    const raw = e instanceof Error ? e.stack || String(e) : String(e);
    const message = e instanceof Error ? e.message : String(e);
    if (e instanceof EvalError || /Content Security Policy|unsafe-eval|Trusted ?(Script|Type)/i.test(message)) {
      return {
        ok: false,
        error: `This site's security settings block running pasted code. The browser extension (coming soon) will be able to.\n${raw}`,
      };
    }
    return { ok: false, error: raw };
  }
}
