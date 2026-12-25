// Builds the bookmarklet's files and the page that installs it, into
// .output/pages. scripts/deploy-pages.sh publishes that folder to GitHub
// Pages. Set MYMONKEY_PAGES_URL to host it somewhere else.
//
// It runs twice, building the same code two ways, both classic scripts:
// - `vite build -c vite.bookmarklet.config.js` writes mymonkey.js,
//   minified, and the install page and the files the script fetches.
// - `--mode debug` adds mymonkey.debug.js: unminified, JSDoc comments
//   kept, with an inline source map holding the repo's files exactly.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** @import { Plugin } from 'vite' */

const pagesUrl = process.env['MYMONKEY_PAGES_URL'] ?? 'https://devinrhode2.github.io/mymonkey/';

/**
 * bookmarklet/loader.js on one line, comments dropped, placeholders kept.
 * @returns {string}
 */
function loaderCode() {
  return readFileSync('bookmarklet/loader.js', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'))
    .join('');
}

/**
 * The bookmarklet as a javascript: link.
 * @param {string} scriptPath Where its script is, relative to pagesUrl.
 * @returns {string}
 */
function bookmarkletHref(scriptPath) {
  const code = loaderCode().replace('__SCRIPT_URL__', new URL(scriptPath, pagesUrl).href);
  return `javascript:${encodeURIComponent(code)}`;
}

/** @param {string} text */
const escapeAttribute = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Adds the install page and the files the bundle fetches at runtime.
 * @returns {Plugin}
 */
function pagesFiles() {
  return {
    name: 'mymonkey-pages-files',
    generateBundle() {
      const installPage = readFileSync('bookmarklet/install.html', 'utf8')
        .replace('__BOOKMARKLET_HREF__', escapeAttribute(bookmarkletHref('mymonkey.js')))
        .replace('__DEBUG_BOOKMARKLET_HREF__', escapeAttribute(bookmarkletHref('mymonkey.debug.js')))
        // For the page to make a bookmarklet per published version. `<` is
        // escaped so nothing in it can close the <script> it sits in.
        .replace('__BOOKMARKLET_CONFIG__', JSON.stringify({ loader: loaderCode(), pagesUrl }).replace(/</g, '\\u003c'));
      /** @type {Record<string, string>} */
      const files = {
        'index.html': installPage,
        'logo.svg': readFileSync('assets/logo.svg', 'utf8'),
        'assets/logo.svg': readFileSync('assets/logo.svg', 'utf8'),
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
        fileName: () => (debug ? 'mymonkey.debug.js' : 'mymonkey.js'),
      },
    },
  };
});
