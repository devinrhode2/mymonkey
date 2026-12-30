// Backup copies of a site's patches, for when the site clears its
// localStorage, as many do on logout. There are two, in IndexedDB and in
// the browser's private file storage (OPFS), so losing one isn't losing
// the patches. Both still belong to the site: clearing all of its data
// removes them too. Neither is created until there's a patch to save.
import { StoredDataError, parsePatchesBackup } from '../core/stored-data.js';

/** @import { Patch, PatchesBackup } from '../core/stored-data.js' */

/**
 * @typedef {object} BackupPlace
 * @property {string} location Its name in error messages.
 * @property {() => Promise<string | null>} read Null when nothing is saved.
 * @property {(text: string) => Promise<void>} write
 */

const DB = 'mymonkey';
const STORE = 'backups';
const KEY = 'patches';
const FILE = 'mymonkey-patches.json';

/**
 * @param {boolean} create
 * @returns {Promise<IDBDatabase | undefined>} Undefined when there isn't one and `create` is false.
 */
function openDb(create) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    let missing = false;
    request.onupgradeneeded = () => {
      if (create) request.result.createObjectStore(STORE);
      else {
        // Opening makes the database, so undo that: only looking shouldn't leave one behind.
        missing = true;
        request.transaction?.abort();
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => (missing ? resolve(undefined) : reject(request.error));
  });
}

/** @type {BackupPlace} */
const indexedDbBackup = {
  location: `IndexedDB "${DB}", ${STORE}["${KEY}"]`,
  async read() {
    const db = await openDb(false);
    if (!db) return null;
    try {
      return await new Promise((resolve, reject) => {
        const request = db.transaction(STORE).objectStore(STORE).get(KEY);
        request.onsuccess = () => resolve(request.result ?? null);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }
  },
  async write(text) {
    const db = await openDb(true);
    if (!db) return;
    try {
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE, 'readwrite');
        transaction.objectStore(STORE).put(text, KEY);
        transaction.oncomplete = () => resolve(undefined);
        transaction.onabort = () => reject(transaction.error);
      });
    } finally {
      db.close();
    }
  },
};

/** @type {BackupPlace} */
const fileBackup = {
  location: `private file storage, ${FILE}`,
  async read() {
    const dir = await navigator.storage.getDirectory();
    try {
      const handle = await dir.getFileHandle(FILE);
      return await (await handle.getFile()).text();
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotFoundError') return null;
      throw e;
    }
  },
  async write(text) {
    const dir = await navigator.storage.getDirectory();
    const handle = await dir.getFileHandle(FILE, { create: true });
    // The file is replaced on close, so a crash halfway leaves the old copy.
    const file = await handle.createWritable();
    await file.write(text);
    await file.close();
  },
};

/** File storage needs https, and Safari before 26 can't write it from a page. */
const places = [
  indexedDbBackup,
  ...(globalThis.FileSystemFileHandle && 'createWritable' in FileSystemFileHandle.prototype ? [fileBackup] : []),
];

/**
 * The newest backup. A copy that can't be read is skipped while another
 * can; with none left, this throws rather than say there's no backup.
 * @returns {Promise<PatchesBackup | undefined>}
 */
export async function readBackup() {
  const results = await Promise.allSettled(
    places.map(async (place) => parsePatchesBackup(place.location, await place.read())),
  );
  /** @type {PatchesBackup | undefined} */
  let newest;
  /** @type {unknown[]} */
  const errors = [];
  for (const result of results) {
    if (result.status === 'rejected') errors.push(result.reason);
    else if (result.value && (!newest || Date.parse(result.value.savedAt) > Date.parse(newest.savedAt))) {
      newest = result.value;
    }
  }
  if (!newest && errors.length) throw errors.find((e) => e instanceof StoredDataError) ?? errors[0];
  for (const error of errors) console.warn("mymonkey: couldn't read a backup of your patches:", error);
  return newest;
}

/**
 * Updates every backup that's out of date. Throws only when none could be
 * written, since one is enough to recover from.
 * @param {Patch[]} patches
 */
export async function writeBackup(patches) {
  const results = await Promise.allSettled(
    places.map(async (place) => {
      // Throws on data in a format this version doesn't know, so an old
      // tab can't overwrite what a newer mymonkey saved.
      const existing = parsePatchesBackup(place.location, await place.read());
      if (existing && JSON.stringify(existing.patches) === JSON.stringify(patches)) return;
      /** @type {PatchesBackup} */
      const backup = { version: 1, savedAt: new Date().toISOString(), patches };
      await place.write(JSON.stringify(backup));
    }),
  );
  const errors = results.flatMap((result) => (result.status === 'rejected' ? [result.reason] : []));
  if (errors.length === places.length) throw errors[0];
  for (const error of errors) console.warn("mymonkey: couldn't write a backup of your patches:", error);
}
