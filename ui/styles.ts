// Styles for the panel. They live in its shadow root, so the page's CSS
// can't reach them and they can't reach the page.
export const panelStyles = `
:host {
  all: initial;
  position: fixed;
  top: 0;
  right: 0;
  z-index: 2147483647;
  color-scheme: light dark;
  --bg: #ffffff;
  --fg: #1d1d1f;
  --muted: #6e6e73;
  --line: #d9d9de;
  --field: #f5f5f7;
  --accent: #b8621f;
  --accent-fg: #ffffff;
  --ok: #1f7a3a;
  --err: #b3261e;
}
@media (prefers-color-scheme: dark) {
  :host {
    --bg: #1f1f22;
    --fg: #f2f2f4;
    --muted: #a1a1a8;
    --line: #3a3a40;
    --field: #2a2a2e;
    --accent: #e08a43;
    --accent-fg: #1f1f22;
    --ok: #6fcf8a;
    --err: #ff8a80;
  }
}
[hidden] { display: none !important; }
.panel {
  position: fixed;
  top: 16px;
  right: 16px;
  box-sizing: border-box;
  width: min(380px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  overflow: auto;
  background: var(--bg);
  color: var(--fg);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 12px 40px rgb(0 0 0 / 0.25);
  font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
  padding: 12px 16px 16px;
}
* { box-sizing: border-box; }

/*
  The minimized tab: a small white rectangle with a grey border, of which
  only a 5px sliver shows at the right edge. Hovering slowly slides the
  rest out; clicking opens the panel. While patches run it stays out,
  with a spinner. White in dark mode too, so it reads the same everywhere.
*/
.tab {
  position: fixed;
  top: 40%;
  right: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: 220px;
  padding: 3px 8px 3px 6px;
  border: 1px solid #c7c7cc;
  border-right: none;
  border-radius: 0;
  background: #ffffff;
  color: #1d1d1f;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.12);
  font: 11px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif;
  cursor: pointer;
  transform: translateX(calc(100% - 5px));
  transition: transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
/* A wider, invisible hover area, since 5px is hard to hit. */
.tab::before {
  content: "";
  position: absolute;
  top: -8px;
  bottom: -8px;
  left: -18px;
  width: 18px;
}
.tab:hover, .tab:focus-visible, .tab.out { transform: translateX(0); }
.tab.error { border-color: #b3261e; }
.tab-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.spinner {
  flex: none;
  width: 10px;
  height: 10px;
  border: 2px solid #d9d9de;
  border-top-color: #6e6e73;
  border-radius: 50%;
  animation: mymonkey-spin 0.8s linear infinite;
}
@keyframes mymonkey-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .tab { transition: none; }
  .spinner { animation-duration: 2s; }
}
header { display: flex; align-items: center; justify-content: space-between; }
header strong { font-size: 16px; }
h2 { font-size: 13px; margin: 16px 0 6px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
p, ol { margin: 6px 0; }
ol { padding-left: 20px; }
li { margin: 8px 0; }
button {
  font: inherit;
  color: var(--fg);
  background: var(--field);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 4px 10px;
  cursor: pointer;
}
button.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
button.link { background: none; border: none; padding: 2px 6px; color: var(--muted); }
button:focus-visible, textarea:focus-visible, input:focus-visible, summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.close { font-size: 20px; line-height: 1; }
textarea {
  display: block;
  width: 100%;
  min-height: 120px;
  margin-top: 6px;
  font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--fg);
  background: var(--field);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 8px;
  resize: vertical;
}
details { margin-top: 6px; }
summary { cursor: pointer; color: var(--muted); }
pre {
  max-height: 200px;
  overflow: auto;
  white-space: pre-wrap;
  font: 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
  background: var(--field);
  border-radius: 8px;
  padding: 8px;
  margin: 6px 0 0;
}
label { display: flex; gap: 6px; align-items: flex-start; margin: 8px 0; }
input[type="checkbox"] { margin-top: 3px; accent-color: var(--accent); }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
.status { min-height: 0; margin: 6px 0 0; }
.status:empty { display: none; }
.status.ok { color: var(--ok); }
.status.error { color: var(--err); }
.muted { color: var(--muted); }
.notice { font-size: 12px; color: var(--muted); margin: 6px 0 0; }
ul { list-style: none; padding: 0; margin: 0; }
.patch { border-top: 1px solid var(--line); padding: 8px 0; }
.patch:first-child { border-top: none; }
.patch-name { font-weight: 600; overflow-wrap: anywhere; }
.patch-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.patch-row label { margin: 0; flex: 1; }
`;
