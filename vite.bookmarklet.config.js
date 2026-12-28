// Builds the bookmarklet's files and the page that installs it, into
// .output/pages. scripts/deploy-pages.sh publishes that folder to the gh-pages
// branch, which GitHub Pages and jsDelivr both serve. Set
// MYMONKEY_PAGES_URL and MYMONKEY_CDN_URL to host it somewhere else.
//
// It runs twice, building the same code two ways, both classic scripts:
// - `vite build -c vite.bookmarklet.config.js` writes
//   bookmarklet/minified/mymonkey.js, and the install page and the files
//   the script fetches.
// - `--mode debug` adds bookmarklet/debug/mymonkey.js: unminified, JSDoc
//   comments kept, with an inline source map holding the repo's files
//   exactly.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { bookmarkletHref, loaderCode } from './bookmarklet/href.js';
import { VERSION } from './core/version.js';

/** @import { Plugin } from 'vite' */

const pagesUrl = process.env['MYMONKEY_PAGES_URL'] ?? 'https://devinrhode2.github.io/mymonkey/';
const cdnUrl = process.env['MYMONKEY_CDN_URL'] ?? 'https://cdn.jsdelivr.net/gh/devinrhode2/mymonkey@gh-pages/';
// mymonkey's own site on Cloudflare, like https://<domain>/, once it's
// set up (a pending item in the README). Empty until then, and the
// bookmarklet loads from jsDelivr and GitHub instead.
const cloudflareUrl = process.env['MYMONKEY_CLOUDFLARE_URL'] ?? '';

/**
 * A host to load builds from, in the order to try.
 * @typedef {object} Host
 * @property {string} base The site root on that host.
 * @property {boolean} fresh Skip the browser's cache for auto-updating
 *   builds. Cloudflare doesn't need to: it sends stale-while-revalidate,
 *   so the browser runs its copy at once and fetches the new one in the
 *   background.
 */

/** @type {{ regular: Host[], debug: Host[] }} */
const hosts = cloudflareUrl
  ? {
      regular: [
        { base: cloudflareUrl, fresh: false },
        { base: pagesUrl, fresh: true },
      ],
      debug: [
        { base: cloudflareUrl, fresh: false },
        { base: pagesUrl, fresh: true },
      ],
    }
  : {
      // jsDelivr loads fast but is slow to update, so debug, for people
      // iterating, tries GitHub first.
      regular: [
        { base: cdnUrl, fresh: true },
        { base: pagesUrl, fresh: true },
      ],
      debug: [
        { base: pagesUrl, fresh: true },
        { base: cdnUrl, fresh: true },
      ],
    };

/**
 * @param {Host[]} list
 * @param {string} path
 */
const sources = (list, path) => list.map((host) => ({ url: new URL(path, host.base).href, fresh: host.fresh }));

const minifiedPath = 'bookmarklet/minified/mymonkey.js';
const debugPath = 'bookmarklet/debug/mymonkey.js';

/** @param {string} text */
const escapeAttribute = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Adds the install page and the files the bundle fetches at runtime.
 * @returns {Plugin}
 */
function pagesFiles() {
  return {
    name: 'mymonkey-pages-files',
    generateBundle(_options, bundle) {
      const chunk = bundle[minifiedPath];
      if (chunk?.type !== 'chunk') throw new Error(`${minifiedPath} is missing from the build`);
      const loader = loaderCode();
      const snapshot = { code: chunk.code, root: pagesUrl };
      // The default links, which work before the page's script runs.
      const href = bookmarkletHref(loader, sources(hosts.regular, minifiedPath), snapshot);
      const debugHref = bookmarkletHref(loader, sources(hosts.debug, debugPath), snapshot);
      const installPage = readFileSync('bookmarklet/install.html', 'utf8')
        .replace('__BOOKMARKLET_HREF__', () => escapeAttribute(href))
        .replace('__DEBUG_BOOKMARKLET_HREF__', () => escapeAttribute(debugHref))
        // For the page to remake links without the embedded copy, or for a
        // pinned version. `<` is escaped so nothing in it can close the <script>
        // it sits in.
        .replace('__BOOKMARKLET_CONFIG__', () =>
          JSON.stringify({ loader, pagesUrl, hosts, version: VERSION, snapshot: chunk.code }).replace(/</g, '\\u003c'),
        )
        .replace('__BOOKMARKLET_HREF_FUNCTION__', () => bookmarkletHref.toString());
      /** @type {Record<string, string | Uint8Array>} */
      const files = {
        'index.html': installPage,
        // Install-page media stays outside the folders copied into each pinned version.
        'media/edge-copilot-twitter.jpg': readFileSync('docs/user/edge-copilot-twitter.jpg'),
        'media/edge-copilot-twitter.mp4': readFileSync('docs/user/edge-copilot-twitter.mp4'),
        'logo.svg': readFileSync('assets/logo.svg', 'utf8'),
        'assets/logo.svg': readFileSync('assets/logo.svg', 'utf8'),
        'assets/logo-transparent.svg': readFileSync('assets/logo-transparent.svg', 'utf8'),
        'docs/user/skills/create-patch.md': readFileSync('docs/user/skills/create-patch.md', 'utf8'),
        // Serve files as they are, without Jekyll.
        '.nojekyll': '',
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const debug = mode === 'debug';
  return {
    publicDir: false,
    // The debug run only adds its script to the normal run's output.
    plugins: debug ? [] : [pagesFiles()],
    build: {
      outDir: '.output/pages',
      emptyOutDir: !debug,
      // Debug keeps the code as written; the normal build can lower it.
      target: debug ? 'esnext' : 'es2020',
      minify: !debug,
      sourcemap: debug ? 'inline' : false,
      // Bundlers always drop plain // comments; keep the JSDoc ones in debug.
      rolldownOptions: {
        output: { comments: debug ? { jsdoc: true, legal: true, annotation: true } : { legal: true } },
      },
      lib: {
        entry: 'bookmarklet/main.js',
        formats: ['iife'],
        name: 'mymonkey',
        fileName: () => (debug ? debugPath : minifiedPath),
      },
    },
  };
});
