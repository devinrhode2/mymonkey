// Builds the basic-vanilla bundle and the page that hosts it, into
// .output/pages. scripts/deploy-pages.sh publishes that folder to GitHub
// Pages. Set MYMONKEY_PAGES_URL to host it somewhere else.
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const pagesUrl = process.env.MYMONKEY_PAGES_URL ?? 'https://devinrhode2.github.io/mymonkey/';
const scriptUrl = new URL('mymonkey.js', pagesUrl).href;

/**
 * GoatCounter site code for the install page only (never the bundle
 * people run on websites). Empty turns analytics off.
 */
const goatCounterCode = process.env.MYMONKEY_GOATCOUNTER ?? '';

const analyticsNote = `<p class="muted">
        This page counts visits and which button people drag, with <a href="https://www.goatcounter.com/">GoatCounter</a>
        (no cookies). mymonkey itself, on the sites you change, has no analytics.
      </p>`;

function analyticsTag(): string {
  if (!goatCounterCode) return '';
  if (!/^[a-z0-9-]+$/.test(goatCounterCode)) throw new Error(`Invalid GoatCounter code: ${goatCounterCode}`);
  return `<script data-goatcounter="https://${goatCounterCode}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;
}

/** bookmarklet/loader.js as a javascript: link. */
function bookmarkletHref(): string {
  const code = readFileSync('bookmarklet/loader.js', 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('//'))
    .join('')
    .replace('__SCRIPT_URL__', scriptUrl);
  return `javascript:${encodeURIComponent(code)}`;
}

/** Adds the install page and the files the bundle fetches at runtime. */
function pagesFiles(): Plugin {
  return {
    name: 'mymonkey-pages-files',
    generateBundle() {
      const href = bookmarkletHref().replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      const files: Record<string, string> = {
        'index.html': readFileSync('bookmarklet/install.html', 'utf8').replaceAll('__BOOKMARKLET_HREF__', href)
          .replace('<!-- __ANALYTICS__ -->', analyticsTag())
          .replace('<!-- __ANALYTICS_NOTE__ -->', goatCounterCode ? analyticsNote : ''),
        'logo.svg': readFileSync('assets/logo.svg', 'utf8'),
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
    lib: {
      entry: 'bookmarklet/main.ts',
      formats: ['iife'],
      name: 'mymonkey',
      fileName: () => 'mymonkey.js',
    },
  },
});
