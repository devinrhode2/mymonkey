// Builds the basic-vanilla bundle and the page that hosts it, into
// .output/pages. scripts/deploy-pages.sh publishes that folder to GitHub
// Pages. Set MYMONKEY_PAGES_URL to host it somewhere else.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** @import { Plugin } from 'vite' */

const pagesUrl = process.env['MYMONKEY_PAGES_URL'] ?? 'https://devinrhode2.github.io/mymonkey/';
const scriptUrl = new URL('mymonkey.js', pagesUrl).href;

/**
 * bookmarklet/loader.js as a javascript: link.
 * @returns {string}
 */
function bookmarkletHref() {
  const code = readFileSync('bookmarklet/loader.js', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'))
    .join('')
    .replace('__SCRIPT_URL__', scriptUrl);
  return `javascript:${encodeURIComponent(code)}`;
}

/**
 * Adds the install page and the files the bundle fetches at runtime.
 * @returns {Plugin}
 */
function pagesFiles() {
  return {
    name: 'mymonkey-pages-files',
    generateBundle() {
      const href = bookmarkletHref().replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      /** @type {Record<string, string>} */
      const files = {
        'index.html': readFileSync('bookmarklet/install.html', 'utf8').replace('__BOOKMARKLET_HREF__', href),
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
