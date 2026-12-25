// Bookmarklet storage: patches live in the page's own localStorage, so
// each site keeps its own list and nothing leaves the browser.
import type { Patch, PatchStore } from '../core/patches.ts';
import { parseStoredPatches } from '../core/stored-data.ts';

const KEY = 'mymonkey:patches';

/**
 * Throws when storage is blocked, or a StoredDataError when the saved
 * data is malformed, rather than pretending there are no patches.
 */
function read(): Patch[] {
  return parseStoredPatches(`localStorage["${KEY}"]`, localStorage.getItem(KEY));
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
