// Makes the javascript: links people drag to their bookmarks bar, from
// bookmarklet/loader.js. The build uses it for the install page's default
// links, and the install page gets bookmarkletHref's source text to make
// the rest (other hosts, pinned versions), so it has to stay one
// self-contained function.
import { readFileSync } from 'node:fs';

/**
 * bookmarklet/loader.js on one line, comments dropped, placeholders kept.
 * @returns {string}
 */
export function loaderCode() {
  return readFileSync('bookmarklet/loader.js', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'))
    .join('');
}

/**
 * @typedef {object} ScriptSource
 * @property {string} url
 * @property {boolean} fresh Fetch it fresh each click: true for builds
 *   that auto-update, false for pinned ones, which never change.
 */

/**
 * @typedef {object} Snapshot
 * @property {string} code The minified build, embedded as the last resort.
 * @property {string} root Where it fetches docs/ and assets/ from.
 */

/**
 * The bookmarklet as a javascript: link.
 * @param {string} loader {@link loaderCode}
 * @param {ScriptSource[]} sources In the order to try.
 * @param {Snapshot | undefined} snapshot Versions before 0.3.0 can't run
 *   embedded; without one it says it couldn't load.
 * @returns {string}
 */
export function bookmarkletHref(loader, sources, snapshot) {
  const list = `[${sources.map((s) => JSON.stringify(s.url) + (s.fresh ? '+t' : '')).join(',')}]`;
  const fallback = snapshot
    ? `window.__mymonkeySnapshot=${JSON.stringify(snapshot.root)};${snapshot.code.trim()}`
    : `alert("mymonkey couldn't load on this site. Its security settings may block outside scripts.")`;
  // Functions as replacements, so a `$` in the code is kept as it is.
  const code = loader.replace('__SOURCES__', () => list).replace('__FALLBACK__', () => fallback);
  // Browsers percent-decode javascript: links before running them, so
  // encode `%`, and `#`, whitespace and non-ASCII, which links can mangle.
  return `javascript:${code.replace(/[%#\s]|[^\x00-\x7f]/gu, (c) => encodeURIComponent(c))}`;
}
