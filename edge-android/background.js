// This standalone package has its own files outside WXT's generated path list.
/** @import { Browser } from 'wxt/browser' */
const edge = /** @type {typeof globalThis & { chrome: typeof Browser }} */ (globalThis).chrome;

edge.action.onClicked.addListener(async (tab) => {
  if (tab.id == null) return;
  try {
    await edge.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      files: ['mymonkey.js'],
    });
  } catch (error) {
    console.error('Could not open mymonkey on this page', error);
  }
});
