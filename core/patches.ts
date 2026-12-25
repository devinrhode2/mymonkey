// A saved patch, and the storage interface each build provides: the
// bookmarklet keeps patches in the page's localStorage, the extension
// will use extension storage.
import type { InferOutput } from 'valibot';
import type { PatchSchema } from './stored-data.ts';

/** A saved patch. Its fields are checked by `PatchSchema` when read. */
export type Patch = InferOutput<typeof PatchSchema>;

export interface PatchStore {
  list(): Patch[];
  /** Adds the patch, or replaces the one with the same id. */
  save(patch: Patch): void;
  remove(id: string): void;
}

export function newPatchId(): string {
  // crypto.randomUUID only exists on https pages.
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export type RunResult = { ok: true } | { ok: false; error: string };

/**
 * Runs `run` so that DOMContentLoaded and load listeners it adds still
 * fire when those events have already happened. Userscripts often wait
 * for them, but a bookmarklet only runs after the page has loaded, so
 * without this their code would never run.
 */
function withLateLoadEvents(run: () => void) {
  const parsed = document.readyState !== 'loading';
  const loaded = document.readyState === 'complete';
  const alreadyFired = (type: string) => (type === 'DOMContentLoaded' && parsed) || (type === 'load' && loaded);
  const fireSoon = (target: EventTarget, type: string, listener: EventListenerOrEventListenerObject) =>
    setTimeout(() => {
      const event = new Event(type);
      if (typeof listener === 'function') listener.call(target, event);
      else listener.handleEvent(event);
    });

  const targets: EventTarget[] = [window, document];
  const saved = targets.map((t) => Object.getOwnPropertyDescriptor(t, 'addEventListener'));
  for (const target of targets) {
    const original = target.addEventListener;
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
      else delete (target as Partial<EventTarget>).addEventListener;
    });
  }
  // Also `window.onload = ...` set by the patch.
  if (loaded && window.onload && window.onload !== onload) fireSoon(window, 'load', window.onload as EventListener);
}

/**
 * Runs patch code in the page, the way a bookmarklet would. Errors thrown
 * later, from timers or event handlers, aren't caught here.
 */
export function runPatch(code: string): RunResult {
  try {
    const patch = new Function(code) as () => void;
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
