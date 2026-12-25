// Builds the bookmarklet's files and the page that installs it, into
// .output/pages. scripts/deploy-pages.sh publishes that folder to GitHub
// Pages. Set MYMONKEY_PAGES_URL to host it somewhere else.
//
// Two builds of the same code come out:
// - mymonkey.js, bundled and minified, at the root.
// - debug/, the repo's files exactly as they are, comments and JSDoc
//   types included, which the debug bookmarklet loads as ES modules.
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** @import { Plugin } from 'vite' */

const pagesUrl = process.env['MYMONKEY_PAGES_URL'] ?? 'https://devinrhode2.github.io/mymonkey/';

/** The files the debug build serves, as they are in the repo. */
const debugFiles = [
  'bookmarklet/main.js',
  'bookmarklet/storage.js',
  ...['core', 'ui'].flatMap((dir) =>
    readdirSync(dir)
      .filter((name) => name.endsWith('.js'))
      .map((name) => `${dir}/${name}`),
  ),
  'docs/user/skills/create-patch.md',
  'assets/logo.svg',
  // core/stored-data.js imports valibot by this path.
  'node_modules/valibot/dist/index.mjs',
];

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
 * @param {'text/javascript' | 'module'} type
 * @returns {string}
 */
function bookmarkletHref(scriptPath, type) {
  const code = loaderCode()
    .replace('__SCRIPT_URL__', new URL(scriptPath, pagesUrl).href)
    .replace('__SCRIPT_TYPE__', type);
  return `javascript:${encodeURIComponent(code)}`;
}

/** @param {string} text */
const escapeAttribute = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Adds the install page, the files the bundle fetches at runtime, and the
 * debug build.
 * @returns {Plugin}
 */
function pagesFiles() {
  return {
    name: 'mymonkey-pages-files',
    generateBundle() {
      const installPage = readFileSync('bookmarklet/install.html', 'utf8')
        .replace('__BOOKMARKLET_HREF__', escapeAttribute(bookmarkletHref('mymonkey.js', 'text/javascript')))
        .replace('__DEBUG_BOOKMARKLET_HREF__', escapeAttribute(bookmarkletHref('debug/bookmarklet/main.js', 'module')))
        // For the page to make a bookmarklet per published version. `<` is
        // escaped so nothing in it can close the <script> it sits in.
        .replace('__BOOKMARKLET_CONFIG__', JSON.stringify({ loader: loaderCode(), pagesUrl }).replace(/</g, '\\u003c'));
      /** @type {Record<string, string>} */
      const files = {
        'index.html': installPage,
        'logo.svg': readFileSync('assets/logo.svg', 'utf8'),
        'assets/logo.svg': readFileSync('assets/logo.svg', 'utf8'),
        'docs/user/skills/create-patch.md': readFileSync('docs/user/skills/create-patch.md', 'utf8'),
        ...Object.fromEntries(debugFiles.map((path) => [`debug/${path}`, readFileSync(path, 'utf8')])),
        // Serve files as they are, without Jekyll.
        '.nojekyll': '',
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [pagesFiles()],
  build: {
    outDir: '.output/pages',
    emptyOutDir: true,
    target: 'es2020',
    rolldownOptions: {
      onLog(level, log, handler) {
        // main.js reads import.meta.url only when it runs as a module (the
        // debug build). In this classic-script bundle that branch never runs.
        if (log.code === 'EMPTY_IMPORT_META') return;
        handler(level, log);
      },
    },
    lib: {
      entry: 'bookmarklet/main.js',
      formats: ['iife'],
      name: 'mymonkey',
      fileName: () => 'mymonkey.js',
    },
  },
});
