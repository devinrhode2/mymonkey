// Bookmarklet storage: patches live in the page's own localStorage, so
// each site keeps its own list and nothing leaves the browser.
import type { Patch, PatchStore } from '../core/patches.ts';

const KEY = 'mymonkey:patches';

function isPatch(value: unknown): value is Patch {
  const p = value as Patch;
  return (
    typeof p === 'object' && p !== null &&
    typeof p.id === 'string' && typeof p.name === 'string' &&
    typeof p.code === 'string' && typeof p.autoRun === 'boolean'
  );
}

function read(): Patch[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isPatch) : [];
  } catch {
    return [];
  }
}

/** Throws when the page blocks storage, so the panel can say so. */
function write(patches: Patch[]) {
  localStorage.setItem(KEY, JSON.stringify(patches));
}

export const localStoragePatchStore: PatchStore = {
  list: read,
  save(patch) {
    const patches = read();
    const i = patches.findIndex((p) => p.id === patch.id);
    if (i === -1) patches.push(patch);
    else patches[i] = patch;
    write(patches);
  },
  remove(id) {
    write(read().filter((p) => p.id !== id));
  },
};
