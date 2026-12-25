// Bookmarklet storage: patches live in the page's own localStorage, so
// each site keeps its own list and nothing leaves the browser.
import { parseStoredPatches } from '../core/stored-data.js';

/**
 * @import { PatchStore } from '../core/patches.js'
 * @import { Patch } from '../core/stored-data.js'
 */

const KEY = 'mymonkey:patches';

/**
 * Throws when storage is blocked, or a StoredDataError when the saved
 * data is malformed, rather than pretending there are no patches.
 * @returns {Patch[]}
 */
function read() {
  return parseStoredPatches(`localStorage["${KEY}"]`, localStorage.getItem(KEY));
}

/**
 * Throws when the page blocks storage, so the panel can say so.
 * @param {Patch[]} patches
 */
function write(patches) {
  localStorage.setItem(KEY, JSON.stringify(patches));
}

/** @type {PatchStore} */
export const localStoragePatchStore = {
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
