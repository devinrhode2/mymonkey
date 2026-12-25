import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  // Firefox defaults to MV2 in WXT; its MV2 userScripts API is a different,
  // older shape. Build MV3 everywhere so there's one userScripts code path.
  manifestVersion: 3,
  // `--mode debug` (pnpm build:debug) builds the extension unminified,
  // with inline source maps back to the repo's files, comments and JSDoc
  // types included.
  vite: ({ mode }) => (mode === 'debug' ? { build: { minify: false, sourcemap: 'inline' } } : {}),
  manifest: ({ browser }) => ({
    name: 'mymonkey',
    description: 'Describe a change to any website and get a userscript that makes it.',
    permissions: ['storage', ...(browser === 'firefox' ? [] : ['userScripts'])],
    // Firefox only grants userScripts as an optional permission, requested at runtime.
    optional_permissions: browser === 'firefox' ? ['userScripts'] : undefined,
  }),
});
