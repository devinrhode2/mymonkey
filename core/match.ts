// Decides whether a patch runs on a URL, from its @match, @include and
// @exclude lines, the way Greasemonkey and Tampermonkey do.
import type { PatchMetadata } from './metadata.ts';

const escapeRegExp = (s: string) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const globToRegExp = (s: string) => escapeRegExp(s).replace(/\*/g, '.*');

/** A Chrome-style match pattern (`scheme://host/path`) as a RegExp. */
export function matchPatternToRegExp(pattern: string): RegExp | undefined {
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

/** An @include or @exclude: a `*` glob, or a `/regex/`. */
export function globPatternToRegExp(pattern: string): RegExp | undefined {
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
 */
export function patchMatchesUrl(meta: PatchMetadata, url: string): boolean {
  const target = url.split('#')[0] ?? url;
  const test = (re: RegExp | undefined) => re?.test(target) ?? false;
  if (meta.exclude.some((p) => test(globPatternToRegExp(p)))) return false;
  if (meta.match.length === 0 && meta.include.length === 0) return true;
  return (
    meta.match.some((p) => test(matchPatternToRegExp(p))) ||
    meta.include.some((p) => test(globPatternToRegExp(p)))
  );
}
