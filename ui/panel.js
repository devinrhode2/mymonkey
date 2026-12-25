// The mymonkey panel: lists the patches saved for this site and walks
// the user through creating one with their own AI. Each build passes in
// how to store and run patches, so the same panel serves the bookmarklet
// and, later, the extension.
//
// Everything is built with DOM calls, never innerHTML, so the panel works
// on sites that enforce Trusted Types and patch names can't inject markup.
import { patchMatchesUrl } from '../core/match.js';
import { parseMetadata } from '../core/metadata.js';
import { newPatchId } from '../core/patches.js';
import { StoredDataError } from '../core/stored-data.js';
import { panelStyles } from './styles.js';

/**
 * @import { PatchStore, RunResult } from '../core/patches.js'
 * @import { Patch } from '../core/stored-data.js'
 */

/** @typedef {'ok' | 'error'} StatusKind */

/**
 * @typedef {object} PanelOptions
 * @property {PatchStore} store
 * @property {() => Promise<string>} loadInstructions The create-patch instructions to give the user's AI.
 * @property {(code: string) => RunResult} run
 * @property {string} autoRunLabel Words for the auto-run checkbox, which differ per build.
 * @property {string} logoUrl
 * @property {string} versionLabel Shown, tiny, in the bottom-left corner, like e.g. "0.1.0 debug".
 */

/**
 * Starts hidden; call show() or minimize().
 * @typedef {object} Panel
 * @property {() => void} show Opens the full panel.
 * @property {(message?: string, kind?: StatusKind) => void} minimize
 *   Collapses to the tiny tab at the page's edge. `message` is its tooltip.
 * @property {() => void} toggle Opens the panel if it's closed, and minimizes it if it's open.
 * @property {(message: string, kind?: StatusKind) => void} setStatus
 */

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Partial<HTMLElementTagNameMap[K]>} [props]
 * @param {...(Node | string)} children
 * @returns {HTMLElementTagNameMap[K]}
 */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...children);
  return el;
}

/** The page address without its query or fragment, which can hold private tokens. */
/** @returns {string} */
function pageAddress() {
  return location.origin + location.pathname;
}

/**
 * @param {string} text
 * @param {ShadowRoot} root
 * @returns {Promise<boolean>}
 */
async function copyText(text, root) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Some pages block the clipboard API; fall back to a selection.
    const area = h('textarea', { value: text });
    root.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/**
 * Why the saved patches couldn't be read. Malformed data gets a short
 * message, the full error behind a toggle, and a link to report it.
 * @param {unknown} e
 * @returns {Node}
 */
function readErrorView(e) {
  if (!(e instanceof StoredDataError)) {
    return h('p', { className: 'status error', textContent: `Couldn't read the saved patches: ${String(e)}` });
  }
  return h(
    'div',
    {},
    h('p', { className: 'status error', textContent: `${e.message}.` }),
    h('details', {}, h('summary', { textContent: 'Show full error' }), h('pre', { textContent: e.details })),
    h(
      'p',
      { className: 'muted' },
      h('a', { href: e.issueUrl, target: '_blank', rel: 'noopener noreferrer', textContent: 'File a GitHub issue' }),
      " (it won't include your patch code)",
    ),
  );
}

/**
 * @param {PanelOptions} options
 * @returns {Panel}
 */
export function mountPanel(options) {
  const host = h('div', { id: 'mymonkey-root' });
  const root = host.attachShadow({ mode: 'open' });
  root.append(h('style', { textContent: panelStyles }));

  const status = h('p', { className: 'status', role: 'status' });
  /** @type {Panel['setStatus']} */
  const setStatus = (message, kind) => {
    status.textContent = message;
    status.className = `status${kind ? ` ${kind}` : ''}`;
  };

  // Saved patches.
  const list = h('ul');
  const empty = h('p', { className: 'muted', textContent: 'None yet. Create one below.' });
  const listError = h('div', { hidden: true });

  function renderList() {
    /** @type {Patch[]} */
    let patches;
    try {
      patches = options.store.list();
    } catch (e) {
      list.replaceChildren();
      empty.hidden = true;
      listError.replaceChildren(readErrorView(e));
      listError.hidden = false;
      return;
    }
    listError.hidden = true;
    empty.hidden = patches.length > 0;
    list.replaceChildren(
      ...patches.map((patch) => {
        const matches = patchMatchesUrl(parseMetadata(patch.code), location.href);
        const autoRun = h('input', { type: 'checkbox', checked: patch.autoRun });
        autoRun.addEventListener('change', () => {
          try {
            options.store.save({ ...patch, autoRun: autoRun.checked });
            renderList();
          } catch (e) {
            setStatus(`Couldn't save: ${String(e)}`, 'error');
          }
        });
        const runButton = h('button', { type: 'button', textContent: 'Run' });
        runButton.addEventListener('click', () => report(options.run(patch.code), `Ran "${patch.name}".`));
        const deleteButton = h('button', { type: 'button', className: 'link', textContent: 'Delete' });
        deleteButton.addEventListener('click', () => {
          if (!confirm(`Delete "${patch.name}"?`)) return;
          try {
            options.store.remove(patch.id);
          } catch (e) {
            return setStatus(`Couldn't delete: ${String(e)}`, 'error');
          }
          renderList();
          setStatus(`Deleted "${patch.name}".`);
        });
        return h(
          'li',
          { className: 'patch' },
          h('div', { className: 'patch-name', textContent: patch.name }),
          matches ? '' : h('div', { className: 'muted', textContent: "Doesn't match this page, so it won't auto-run here." }),
          h('div', { className: 'patch-row' }, h('label', {}, autoRun, 'Auto-run'), runButton, deleteButton),
        );
      }),
    );
  }

  // Creating a patch.
  const instructionsText = h('pre', { textContent: 'Loading…' });
  /** @type {Promise<string> | undefined} */
  let instructions;
  const getInstructions = () => {
    instructions ??= options.loadInstructions().then(
      (text) => {
        instructionsText.textContent = text;
        return text;
      },
      (e) => {
        instructions = undefined;
        throw e;
      },
    );
    return instructions;
  };

  // Shown next to the code box once the user comes back from their AI.
  const publishNotice = h('p', {
    className: 'notice',
    hidden: true,
    textContent: "🔒 mymonkey won't publish this script's source anywhere without your explicit action.",
  });
  let waitingForReturn = false;
  function showNoticeOnReturn() {
    if (waitingForReturn || !publishNotice.hidden) return;
    waitingForReturn = true;
    const onReturn = () => {
      if (document.visibilityState !== 'visible') return;
      publishNotice.hidden = false;
      waitingForReturn = false;
      document.removeEventListener('visibilitychange', onReturn);
      window.removeEventListener('focus', onReturn);
    };
    // Another tab hides this one; another window only takes focus.
    document.addEventListener('visibilitychange', onReturn);
    window.addEventListener('focus', onReturn);
  }

  const copyButton = h('button', { type: 'button', className: 'primary', textContent: 'Copy instructions' });
  const details = h('details', {}, h('summary', { textContent: 'Show instructions' }), instructionsText);
  details.addEventListener('toggle', () => {
    if (details.open) getInstructions().catch((e) => (instructionsText.textContent = `Couldn't load the instructions: ${String(e)}`));
  });
  copyButton.addEventListener('click', async () => {
    try {
      const text = await getInstructions();
      const prompt = `${text}\n\n---\n\nThe page I want to change: ${pageAddress()}\n\nThe change I want: `;
      if (await copyText(prompt, root)) {
        setStatus('Copied. Paste it into your AI chat and finish the last line.', 'ok');
        showNoticeOnReturn();
      } else {
        details.open = true;
        setStatus("Couldn't copy here. Select the instructions below and copy them yourself.", 'error');
      }
    } catch (e) {
      setStatus(`Couldn't load the instructions: ${String(e)}`, 'error');
    }
  });

  const code = h('textarea', {
    placeholder: '// ==UserScript==\n// @name  …\n// ==/UserScript==',
    spellcheck: false,
  });
  code.setAttribute('aria-label', 'Patch code');
  const autoRunNew = h('input', { type: 'checkbox' });
  const tryButton = h('button', { type: 'button', textContent: 'Try it' });
  const saveButton = h('button', { type: 'button', className: 'primary', textContent: 'Save' });

  /**
   * @param {RunResult} result
   * @param {string} success
   */
  function report(result, success) {
    if (result.ok) setStatus(success, 'ok');
    else setStatus(result.error, 'error');
  }

  // The code "Try it" last ran, so saving it with auto-run doesn't run it twice.
  /** @type {string | undefined} */
  let triedCode;

  tryButton.addEventListener('click', () => {
    if (!code.value.trim()) return setStatus('Paste a patch first.', 'error');
    const result = options.run(code.value);
    if (result.ok) triedCode = code.value;
    report(result, 'Ran it on this page. Save it to keep it.');
  });
  saveButton.addEventListener('click', () => {
    if (!code.value.trim()) return setStatus('Paste a patch first.', 'error');
    const meta = parseMetadata(code.value);
    const name = meta.name || 'Untitled patch';
    // An auto-run patch should take effect now, not only on the next click.
    const runNow = autoRunNew.checked && code.value !== triedCode && patchMatchesUrl(meta, location.href);
    try {
      options.store.save({
        id: newPatchId(),
        name,
        code: code.value,
        autoRun: autoRunNew.checked,
        savedAt: new Date().toISOString(),
      });
    } catch (e) {
      return setStatus(`Couldn't save: ${String(e)}`, 'error');
    }
    const saved = code.value;
    code.value = '';
    triedCode = undefined;
    autoRunNew.checked = false;
    renderList();
    if (runNow) report(options.run(saved), `Saved "${name}" and ran it.`);
    else setStatus(`Saved "${name}".`, 'ok');
  });

  const closeButton = h('button', { type: 'button', className: 'link close', textContent: '–' });
  closeButton.setAttribute('aria-label', 'Minimize mymonkey');

  const panel = h(
    'div',
    { className: 'panel' },
    h('header', {}, h('strong', { textContent: 'mymonkey' }), closeButton),
    status,
    h('h2', { textContent: 'Patches on this site' }),
    empty,
    listError,
    list,
    h('h2', { textContent: 'Create a patch' }),
    h(
      'ol',
      {},
      h(
        'li',
        {},
        'Copy the instructions and paste them into any AI chat, like Claude or ChatGPT. Then describe the change you want.',
        h('div', { className: 'actions' }, copyButton),
        details,
      ),
      h('li', {}, 'Paste the code it writes back here.', code, publishNotice),
    ),
    h('label', {}, autoRunNew, options.autoRunLabel),
    h('div', { className: 'actions' }, tryButton, saveButton),
  );
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'mymonkey');
  panel.hidden = true;

  // The minimized tab.
  // A site whose security settings block outside images gets the emoji instead.
  const logo = h('img', { alt: '', src: options.logoUrl });
  logo.addEventListener('error', () => logo.replaceWith('🐒'), { once: true });
  const tabIcon = h('span', { className: 'logo' }, logo);
  const tab = h('button', { type: 'button', className: 'tab', hidden: true }, tabIcon);
  // Too small for words, so the message goes in the tooltip.
  /** @param {string} message */
  const setTabMessage = (message) => {
    tab.title = message;
    tab.setAttribute('aria-label', message === 'mymonkey' ? 'Open mymonkey' : `mymonkey: ${message}`);
  };
  setTabMessage('mymonkey');

  // The version, always shown while mymonkey is on the page, in the
  // bottom-left corner where browsers show a link's address on hover.
  const version = h('div', { className: 'version', textContent: options.versionLabel, title: `mymonkey ${options.versionLabel}` });

  root.append(panel, tab, version);

  const show = () => {
    renderList();
    tab.hidden = true;
    panel.hidden = false;
  };
  /** @type {Panel['minimize']} */
  const minimize = (message = 'mymonkey', kind) => {
    panel.hidden = true;
    setTabMessage(message);
    tab.classList.toggle('error', kind === 'error');
    tab.hidden = false;
  };
  tab.addEventListener('click', show);
  closeButton.addEventListener('click', () => minimize());
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') minimize();
  });

  document.documentElement.append(host);
  return { show, minimize, toggle: () => (panel.hidden ? show() : minimize()), setStatus };
}
