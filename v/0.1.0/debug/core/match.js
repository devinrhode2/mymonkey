// Decides whether a patch runs on a URL, from its @match, @include and
// @exclude lines, the way Greasemonkey and Tampermonkey do.

/** @import { PatchMetadata } from './metadata.js' */

/** @param {string} s */
const escapeRegExp = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
/** @param {string} s */
const globToRegExp = (s) => escapeRegExp(s).replace(/\*/g, '.*');

/**
 * A Chrome-style match pattern (`scheme://host/path`) as a RegExp.
 * @param {string} pattern
 * @returns {RegExp | undefined}
 */
export function matchPatternToRegExp(pattern) {
  if (pattern === '<all_urls>') return /^(?:https?|file|ftp):\/\//;
  const m = /^(\*|https?|file|ftp):\/\/(\*|\*\.[^/*]+|[^/*]*)(\/.*)$/.exec(pattern);
  if (!m) return undefined;
  const [, scheme = '', host = '', path = ''] = m;
  const schemeRe = scheme === '*' ? 'https?' : scheme;
  const hostRe =
    host === '*' ? '[^/]*'
    : host.startsWith('*.') ? `(?:[^/]*\\.)?${escapeRegExp(host.slice(2))}`
    : escapeRegExp(host);
  // Match patterns ignore the port.
  return new RegExp(`^${schemeRe}://${hostRe}(?::\\d+)?${globToRegExp(path)}$`);
}

/**
 * An @include or @exclude: a `*` glob, or a `/regex/`.
 * @param {string} pattern
 * @returns {RegExp | undefined}
 */
export function globPatternToRegExp(pattern) {
  if (pattern.length > 2 && pattern.startsWith('/') && pattern.endsWith('/')) {
    try {
      return new RegExp(pattern.slice(1, -1));
    } catch {
      return undefined;
    }
  }
  return new RegExp(`^${globToRegExp(pattern)}$`);
}

/**
 * Whether a patch should run on `url`. A patch with no @match or @include
 * runs on every page where it's saved.
 * @param {PatchMetadata} meta
 * @param {string} url
 * @returns {boolean}
 */
export function patchMatchesUrl(meta, url) {
  const target = url.split('#')[0] ?? url;
  /** @param {RegExp | undefined} re */
  const test = (re) => re?.test(target) ?? false;
  if (meta.exclude.some((p) => test(globPatternToRegExp(p)))) return false;
  if (meta.match.length === 0 && meta.include.length === 0) return true;
  return (
    meta.match.some((p) => test(matchPatternToRegExp(p))) ||
    meta.include.some((p) => test(globPatternToRegExp(p)))
  );
}
