// A saved patch, and the storage interface each build provides: the
// bookmarklet keeps patches in the page's localStorage, the extension
// will use extension storage.

export interface Patch {
  id: string;
  name: string;
  code: string;
  /** Run when mymonkey opens on a matching page. */
  autoRun: boolean;
  savedAt: string;
}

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
 * Runs patch code in the page, the way a bookmarklet would. Errors thrown
 * later, from timers or event handlers, aren't caught here.
 */
export function runPatch(code: string): RunResult {
  try {
    new Function(code)();
    return { ok: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (e instanceof EvalError || /Content Security Policy|unsafe-eval|Trusted ?(Script|Type)/i.test(message)) {
      return {
        ok: false,
        error: "This site's security settings block running pasted code. The browser extension (coming soon) will be able to.",
      };
    }
    return { ok: false, error: `The patch threw an error: ${message}` };
  }
}
