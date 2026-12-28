// mymonkey's version. Each deploy publishes it, for good, under
// /v/<version>/, so bookmarklets can pin it and roll back to it. Bump it
// with every deploy, and keep package.json's "version" the same; the
// pre-push hook checks.

/** Major.minor.patch, each part up to 3 digits. */
export const VERSION = '0.3.6';

/**
 * Whether version `a` is newer than `b`, comparing major, minor and patch
 * as numbers, so 0.10.0 is newer than 0.9.0.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function isNewer(a, b) {
  const [x, y] = [a, b].map((s) => s.split('.').map(Number));
  for (let i = 0; i < 3; i++) {
    const d = (x?.[i] ?? 0) - (y?.[i] ?? 0);
    if (d) return d > 0;
  }
  return false;
}
