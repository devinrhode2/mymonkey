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
  Asks people with an old bookmark to replace it. Always yellow with dark
  text, so it looks like a warning on any site. The panel makes room below.
*/
.banner {
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(480px, calc(100vw - 16px));
  min-height: 56px;
  padding: 6px 8px 6px 14px;
  border: 2px solid #b38600;
  border-top: none;
  border-radius: 0 0 10px 10px;
  background: #ffd84d;
  color: #2b2100;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.25);
  font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
}
.banner p { flex: 1; margin: 0; }
.banner a { color: inherit; font-weight: 700; }
.banner .close { color: inherit; }
.banner:not([hidden]) ~ .panel { top: 80px; max-height: calc(100vh - 96px); }

/*
  The minimized tab: a 25px circle holding the logo. Only 4px of it peeks
  out from the right edge. Hovering creeps it out over 8 seconds until
  three quarters of the circle shows; leaving tucks it back quickly.
  Clicking opens the panel. The border is the light theme's accent brown
  and the fill behind the monkey is the install page's cream, in dark mode
  too, so it reads the same everywhere.
*/
.tab {
  --size: 25px;
  position: fixed;
  top: 40%;
  right: 0;
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  padding: 0;
  border: 3px solid #b8621f;
  border-radius: 50%;
  background: #fffaf3;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
  font: 14px/1 system-ui, -apple-system, "Segoe UI", sans-serif;
  cursor: pointer;
  transform: translateX(calc(var(--size) - 4px));
  transition: transform 400ms ease, box-shadow 400ms ease;
}
/* A wider, invisible hover area, since 4px is hard to hit. */
.tab::before {
  content: "";
  position: absolute;
  top: -10px;
  bottom: -10px;
  left: -20px;
  width: 24px;
}
.tab:hover, .tab:focus-visible {
  transform: translateX(calc(var(--size) / 4));
  box-shadow: 0 3px 12px rgb(0 0 0 / 0.28);
}
.tab:hover, .tab:focus-visible { transition-duration: 7.98s, 400ms; }
.tab:active { transform: translateX(calc(var(--size) / 4)) scale(0.9); transition-duration: 100ms; }
.tab.error { border-color: #b3261e; box-shadow: 0 0 0 2px rgb(179 38 30 / 0.35); }
.logo { display: grid; place-items: center; width: 100%; height: 100%; }
.logo img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
/*
  The version, in the bottom-left corner like the browser's link-address
  box, but tiny: 4px tall. It's laid out at 8px and scaled down by half,
  since browsers can enforce a minimum font size. min-width fits the
  longest version, 999.999.999, so the box doesn't change size between
  versions. When a newer version is out it grows to 6px and gets a yellow
  dot. Hovering grows it a little more; clicking opens the manager.
*/
.version {
  position: fixed;
  left: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  height: 8px;
  min-width: calc(11ch + 4px);
  margin: 0;
  padding: 0 2px;
  border: 1px solid #dadce0;
  border-left: none;
  border-bottom: none;
  border-radius: 0 3px 0 0;
  background: #f1f3f4;
  color: #3c4043;
  font: 7px/7px ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  transform: scale(0.5);
  transform-origin: bottom left;
  transition: transform 150ms ease;
}
.version:hover, .version:focus-visible { transform: scale(0.7); }
.version.outdated { transform: scale(0.75); }
.version.outdated:hover, .version.outdated:focus-visible { transform: scale(1); }
/*
  While mymonkey checks for an update, the version and the manager's
  "Checking for updates…" shine the way T3 Code's live tool calls do: the
  text dims to a secondary gray and a band of full-strength text color
  sweeps across it, left to right, every 2.2s in 30 steps. The band is
  5em wide, about T3 Code's 4.5rem at its font size. --dim is the
  dimmed color and --bright the band's.
*/
.version .label { --dim: #80868b; --bright: #202124; }
/* Only as wide as its text, so the band never sweeps empty space. */
.status.checking { --dim: var(--muted); --bright: var(--fg); width: fit-content; }
.version.checking .label, .status.checking {
  color: transparent;
  background-image:
    linear-gradient(to right, transparent, var(--bright), transparent),
    linear-gradient(var(--dim), var(--dim));
  background-repeat: no-repeat;
  background-size: 5em 100%, 100% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: shine 2.2s steps(30, end) infinite;
}
@keyframes shine {
  from { background-position: -5em 0, 0 0; }
  to { background-position: calc(100% + 5em) 0, 0 0; }
}
.dot {
  display: inline-block;
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #f2b705;
  box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.25);
}
.manager .dot { width: 8px; height: 8px; margin-right: 6px; }
.manager {
  position: fixed;
  left: 8px;
  bottom: 16px;
  box-sizing: border-box;
  width: min(320px, calc(100vw - 16px));
  background: var(--bg);
  color: var(--fg);
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 12px 40px rgb(0 0 0 / 0.25);
  font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
  padding: 10px 14px 12px;
}
.manager .facts li { margin: 4px 0; }
.manager p { margin: 8px 0 0; }
@media (prefers-color-scheme: dark) {
  .version { background: #35363a; border-color: #5f6368; color: #e8eaed; }
  .version .label { --dim: #9aa0a6; --bright: #ffffff; }
}
@media (prefers-reduced-motion: reduce) {
  .version { transition: none; }
  .tab { transition: none; }
  /*
    T3 Code drops the shine here. We keep the check visible: the band
    holds still in the middle of the dimmed text until it's done.
  */
  .version.checking .label, .status.checking { animation: none; background-position: 50% 0, 0 0; }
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
  overflow-wrap: anywhere;
  font: 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
  background: var(--field);
  border-radius: 8px;
  padding: 8px;
  margin: 6px 0 0;
}
label { display: flex; gap: 6px; align-items: flex-start; margin: 8px 0; }
input[type="checkbox"] { margin-top: 3px; accent-color: var(--accent); }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
.status { min-height: 0; margin: 6px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.status:empty { display: none; }
.status.ok { color: var(--ok); }
.status.error { color: var(--err); }
.muted { color: var(--muted); }
a { color: var(--accent); }
.notice { font-size: 12px; color: var(--muted); margin: 6px 0 0; }
ul { list-style: none; padding: 0; margin: 0; }
.patch { border-top: 1px solid var(--line); padding: 8px 0; }
.patch:first-child { border-top: none; }
.patch-name { font-weight: 600; overflow-wrap: anywhere; }
.patch-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.patch-row label { margin: 0; flex: 1; }
`;
