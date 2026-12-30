// Bookmarklet storage: patches live in the page's own localStorage, so
// each site keeps its own list and nothing leaves the browser. It's the
// main copy because auto-run has to read it without waiting. Sites can
// clear it, so every save is also copied to the backups in backup.js.
import { parseStoredPatches } from '../core/stored-data.js';
import { readBackup, writeBackup } from './backup.js';

/**
 * @import { PatchStore } from '../core/patches.js'
 * @import { Patch } from '../core/stored-data.js'
 */

const KEY = 'mymonkey:patches';

/**
 * The last good data seen on this page. If the site clears localStorage
 * while mymonkey is open, saving must not start over from an empty list.
 * @type {string | undefined}
 */
let lastSeen;

/** Restoring and backing up happen one at a time, in order. */
/** @type {Promise<unknown>} */
let queue = Promise.resolve();

/** @type {(error: unknown) => void} */
let reportBackupError = (error) => console.warn("mymonkey: couldn't back up your patches:", error);

/**
 * Called when no backup could be written.
 * @param {(error: unknown) => void} listener
 */
export function onBackupError(listener) {
  reportBackupError = listener;
}

/**
 * Throws when storage is blocked, or a StoredDataError when the saved
 * data is malformed, rather than pretending there are no patches.
 * @returns {Patch[]}
 */
function read() {
  let stored = localStorage.getItem(KEY);
  if (stored === null && lastSeen !== undefined) {
    localStorage.setItem(KEY, lastSeen);
    stored = lastSeen;
  }
  const patches = parseStoredPatches(`localStorage["${KEY}"]`, stored);
  if (stored !== null) lastSeen = stored;
  return patches;
}

/**
 * Throws when the page blocks storage, so the panel can say so.
 * @param {Patch[]} patches
 */
function write(patches) {
  const text = JSON.stringify(patches);
  localStorage.setItem(KEY, text);
  lastSeen = text;
  backUp();
}

/**
 * Copies localStorage to the backups that are out of date, including for
 * patches saved before there were backups.
 */
export function backUp() {
  queue = queue.then(async () => {
    /** @type {Patch[]} */
    let patches;
    try {
      patches = read();
    } catch {
      // The panel shows why. Leave the backups as they are.
      return;
    }
    if (lastSeen === undefined) return; // Nothing has been saved here.
    await writeBackup(patches).catch((error) => reportBackupError(error));
  });
}

/**
 * Whether localStorage has never held patches here, or was cleared. After
 * deleting the last patch it holds an empty list, so that doesn't count.
 * @returns {boolean}
 */
export function mayNeedRestore() {
  try {
    return localStorage.getItem(KEY) === null;
  } catch {
    return false;
  }
}

/**
 * Puts the backed-up patches back into localStorage.
 * @returns {Promise<number>} How many were restored.
 */
export function restoreFromBackup() {
  const restored = queue.then(async () => {
    const backup = await readBackup();
    if (!backup) return 0;
    // Keep anything saved while the backup was loading.
    const current = read();
    const missing = backup.patches.filter((patch) => !current.some((p) => p.id === patch.id));
    if (missing.length) write([...missing, ...current]);
    return missing.length;
  });
  queue = restored.catch(() => {});
  return restored;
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
