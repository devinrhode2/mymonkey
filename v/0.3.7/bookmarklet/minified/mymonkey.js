(function(){var e,t={lang:void 0,message:void 0,abortEarly:void 0,abortPipeEarly:void 0};function n(n){return!n&&!e?t:{lang:n?.lang??e?.lang,message:n?.message,abortEarly:n?.abortEarly??e?.abortEarly,abortPipeEarly:n?.abortPipeEarly??e?.abortPipeEarly}}var r;function i(e){return r?.get(e)}var a;function o(e){return a?.get(e)}var s;function c(e,t){return s?.get(e)?.get(t)}function l(e){let t=typeof e;return t===`string`?`"${e}"`:t===`number`||t===`bigint`||t===`boolean`?`${e}`:t===`object`||t===`function`?(e&&Object.getPrototypeOf(e)?.constructor?.name)??`null`:t}function u(e,t,n,r,a){let s=a&&`input`in a?a.input:n.value,u=a?.expected??e.expects??null,d=a?.received??l(s),f={kind:e.kind,type:e.type,input:s,expected:u,received:d,message:`Invalid ${t}: ${u?`Expected ${u} but r`:`R`}eceived ${d}`,requirement:e.requirement,path:a?.path,issues:a?.issues,lang:r.lang,abortEarly:r.abortEarly,abortPipeEarly:r.abortPipeEarly},p=e.kind===`schema`,m=a?.message??e.message??c(e.reference,f.lang)??(p?o(f.lang):null)??r.message??i(f.lang);m!==void 0&&(f.message=typeof m==`function`?m(f):m),p&&(n.typed=!1),n.issues?n.issues.push(f):n.issues=[f]}function d(e){return e[`~standard`]={version:1,vendor:`valibot`,validate:t=>e[`~run`]({value:t},n())},e}function f(e){if(e.path){let t=``,n=``;for(let r of e.path)if(typeof r.key==`string`||typeof r.key==`number`)t+=`${n}${r.key}`,n=`.`;else return null;return t}return null}var p=class extends Error{constructor(e){super(e[0].message),this.name=`ValiError`,this.issues=e}};function m(e,t){return{kind:`validation`,type:`min_length`,reference:m,async:!1,expects:`>=${e}`,requirement:e,message:t,"~run"(e,t){return e.typed&&e.value.length<this.requirement&&u(this,`length`,e,t,{received:`${e.value.length}`}),e}}}function h(e,t,n){return typeof e.fallback==`function`?e.fallback(t,n):e.fallback}function g(e,t,n){return typeof e.default==`function`?e.default(t,n):e.default}function _(e,t){return d({kind:`schema`,type:`array`,reference:_,expects:`Array`,async:!1,item:e,message:t,"~run"(e,t){let n=e.value;if(Array.isArray(n)){e.typed=!0,e.value=[];for(let r=0;r<n.length;r++){let i=n[r],a=this.item[`~run`]({value:i},t);if(a.issues){let o={type:`array`,origin:`value`,input:n,key:r,value:i};for(let t of a.issues)t.path?t.path.unshift(o):t.path=[o],e.issues?.push(t);if(e.issues||(e.issues=a.issues),t.abortEarly){e.typed=!1;break}}a.typed||(e.typed=!1),e.value.push(a.value)}}else u(this,`type`,e,t);return e}})}function v(e){return d({kind:`schema`,type:`boolean`,reference:v,expects:`boolean`,async:!1,message:e,"~run"(e,t){return typeof e.value==`boolean`?e.typed=!0:u(this,`type`,e,t),e}})}function y(e,t){return d({kind:`schema`,type:`strict_object`,reference:y,expects:`Object`,async:!1,entries:e,message:t,"~run"(e,t){let n=e.value;if(n&&typeof n==`object`){e.typed=!0,e.value={};for(let r in this.entries){let i=this.entries[r],a=r in n;if(a||(i.type===`exact_optional`||i.type===`optional`||i.type===`nullish`)&&i.default!==void 0){let o=a?n[r]:g(i),s=i[`~run`]({value:o},t);if(s.issues){let i={type:`object`,origin:`value`,input:n,key:r,value:o};for(let t of s.issues)t.path?t.path.unshift(i):t.path=[i],e.issues?.push(t);if(e.issues||(e.issues=s.issues),t.abortEarly){e.typed=!1;break}}s.typed||(e.typed=!1),e.value[r]=s.value}else if(i.fallback!==void 0)e.value[r]=h(i);else if(i.type!==`exact_optional`&&i.type!==`optional`&&i.type!==`nullish`&&(u(this,`key`,e,t,{input:void 0,expected:`"${r}"`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]}),t.abortEarly))break}if(!e.issues||!t.abortEarly){for(let r in n)if(!Object.prototype.hasOwnProperty.call(this.entries,r)){u(this,`key`,e,t,{input:r,expected:`never`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]});break}}}else u(this,`type`,e,t);return e}})}function b(e){return d({kind:`schema`,type:`string`,reference:b,expects:`string`,async:!1,message:e,"~run"(e,t){return typeof e.value==`string`?e.typed=!0:u(this,`type`,e,t),e}})}function x(e,t,r){let i=e[`~run`]({value:t},n(r));if(i.issues)throw new p(i.issues);return i.value}function S(e,t,r){let i=e[`~run`]({value:t},n(r));return{typed:i.typed,success:!i.issues,output:i.value,issues:i.issues}}var C=e=>e.replace(/[.+?^${}()|[\]\\]/g,`\\$&`),w=e=>C(e).replace(/\*/g,`.*`);function T(e){if(e===`<all_urls>`)return/^(?:https?|file|ftp):\/\//;let t=/^(\*|https?|file|ftp):\/\/(\*|\*\.[^/*]+|[^/*]*)(\/.*)$/.exec(e);if(!t)return;let[,n=``,r=``,i=``]=t,a=n===`*`?`https?`:n,o=r===`*`?`[^/]*`:r.startsWith(`*.`)?`(?:[^/]*\\.)?${C(r.slice(2))}`:C(r);return RegExp(`^${a}://${o}(?::\\d+)?${w(i)}$`)}function E(e){if(e.length>2&&e.startsWith(`/`)&&e.endsWith(`/`))try{return new RegExp(e.slice(1,-1))}catch{return}return RegExp(`^${w(e)}$`)}function D(e,t){let n=t.split(`#`)[0]??t,r=e=>e?.test(n)??!1;return e.exclude.some(e=>r(E(e)))?!1:e.match.length===0&&e.include.length===0||e.match.some(e=>r(T(e)))||e.include.some(e=>r(E(e)))}var O=[`document-start`,`document-end`,`document-idle`],k=e=>O.includes(e);function A(e){let t={match:[],include:[],exclude:[],grant:[],runAt:`document-idle`},n=/\/\/\s*==UserScript==([\s\S]*?)\/\/\s*==\/UserScript==/.exec(e)?.[1];if(!n)return t;for(let e of n.split(`
`)){let n=/^\s*\/\/\s*@(\S+)(?:\s+(.*?))?\s*$/.exec(e);if(!n)continue;let r=n[1],i=n[2]??``;switch(r){case`name`:t.name??(t.name=i);break;case`description`:t.description??(t.description=i);break;case`version`:t.version=i;break;case`match`:i&&t.match.push(i);break;case`include`:i&&t.include.push(i);break;case`exclude`:i&&t.exclude.push(i);break;case`grant`:i&&t.grant.push(i);break;case`run-at`:k(i)&&(t.runAt=i)}}return t}function ee(){return globalThis.crypto?.randomUUID?.()??`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}function j(e){let t=document.readyState!==`loading`,n=document.readyState===`complete`,r=e=>e===`DOMContentLoaded`&&t||e===`load`&&n,i=(e,t,n)=>setTimeout(()=>{let r=new Event(t);typeof n==`function`?n.call(e,r):n.handleEvent(r)}),a=[window,document],o=a.map(e=>Object.getOwnPropertyDescriptor(e,`addEventListener`));for(let e of a){let t=e.addEventListener;e.addEventListener=function(e,n,a){n&&r(e)?i(this,e,n):t.call(this,e,n,a)}}let s=window.onload;try{e()}finally{a.forEach((e,t)=>{let n=o[t];n?Object.defineProperty(e,"addEventListener",n):delete e.addEventListener})}n&&window.onload&&window.onload!==s&&i(window,`load`,window.onload)}function M(e){try{return j(Function(e)),{ok:!0}}catch(e){let t=e instanceof Error&&e.stack||String(e),n=e instanceof Error?e.message:String(e);return e instanceof EvalError||/Content Security Policy|unsafe-eval|Trusted ?(Script|Type)/i.test(n)?{ok:!1,error:`This site's security settings block running pasted code. The browser extension (coming soon) will be able to.
${t}`}:{ok:!1,error:t}}}var N=`0.3.7`;function P(e,t){let[n,r]=[e,t].map(e=>e.split(`.`).map(Number));for(let e=0;e<3;e++){let t=(n?.[e]??0)-(r?.[e]??0);if(t)return t>0}return!1}function F(e){"@babel/helpers - typeof";return F=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},F(e)}function te(e,t){if(F(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t||`default`);if(F(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function ne(e){var t=te(e,`string`);return F(t)==`symbol`?t:t+``}function re(e,t,n){return(t=ne(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var ie=_(y({id:b(),name:b(),code:b(),autoRun:v(),savedAt:b()})),ae=`https://github.com/devinrhode2/mymonkey/issues/new`,I=(e,t=300)=>e.length>t?`${e.slice(0,t)}…`:e,L=class extends Error{constructor(e,t,n){super(`Stored mymonkey script entry data is malformed`),re(this,`name`,`StoredDataError`),this.location=e,this.problems=t,this.stored=n}get details(){return[`${this.message}.`,`Stored in: ${this.location}`,`Problems:`,...this.problems.map(e=>`- ${e}`),``,`Stored data:`,this.stored??`(nothing)`].join(`
`)}get issueUrl(){let e=[`${this.message}.`,``,`Stored in: \`${this.location}\``,`Problems:`,...this.problems.map(e=>`- ${I(e)}`),``,`Where this happened, and what else might have changed this data:`,``,`<!-- Your patch code is not included. Check the above for anything private before submitting. -->`].join(`
`),t=new URL(ae);return t.searchParams.set(`title`,this.message),t.searchParams.set(`body`,e),t.href}};function R(e,t){if(t===null)return[];let n;try{n=JSON.parse(t)}catch(n){throw new L(e,[`Not valid JSON: ${String(n)}`],t)}let r=S(ie,n);if(r.success)return r.output;throw new L(e,r.issues.map(e=>{let t=f(e);return t?`${t}: ${e.message}`:e.message}),t)}var z=`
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
  The minimized tab: a 25px circle holding the logo. Only 4px of it peeks
  out from the right edge. Hovering creeps it out over 15 seconds until
  three quarters of the circle shows; leaving tucks it back quickly.
  Clicking opens the panel. White in dark mode too, so it reads the same
  everywhere.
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
  border: 1px solid #c7c7cc;
  border-radius: 50%;
  background: #ffffff;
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
.tab:hover, .tab:focus-visible { transition-duration: 15s, 400ms; }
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
`;function B(e,t={},...n){let r=document.createElement(e);return Object.assign(r,t),r.append(...n),r}function V(){return location.origin+location.pathname}async function H(e,t){try{return await navigator.clipboard.writeText(e),!0}catch{let n=B(`textarea`,{value:e});t.append(n),n.select();let r=document.execCommand(`copy`);return n.remove(),r}}function U(e){return e instanceof L?B(`div`,{},B(`p`,{className:`status error`,textContent:`${e.message}.`}),B(`details`,{},B(`summary`,{textContent:`Show full error`}),B(`pre`,{textContent:e.details})),B(`p`,{className:`muted`},B(`a`,{href:e.issueUrl,target:`_blank`,rel:`noopener noreferrer`,textContent:`File a GitHub issue`}),` (it won't include your patch code)`)):B(`p`,{className:`status error`,textContent:`Couldn't read the saved patches: ${String(e)}`})}function oe(e){let t=[...e.pinned?[`pinned`]:[],...e.debug?[`debug`]:[]],n=[e.version,...t].join(` `),r=B(`span`,{className:`dot`,hidden:!0}),i=B(`button`,{type:`button`,className:`version checking`},r,B(`span`,{className:`label`,textContent:n})),a=e=>{i.title=`mymonkey ${n}${e}`,i.setAttribute(`aria-label`,`mymonkey ${n}${e}. Open the version manager.`)};a(``);let o=B(`p`,{className:`status checking`,textContent:`Checking for updates…`}),s=B(`button`,{type:`button`,className:`link close`,textContent:`×`});s.setAttribute(`aria-label`,`Close the version manager`);let c=(e,t)=>B(`li`,{},B(`strong`,{textContent:`${e}: `}),t),l=B(`p`,{className:`muted`,hidden:!0}),u=B(`section`,{className:`manager`,hidden:!0},B(`header`,{},B(`strong`,{textContent:`mymonkey ${e.version}`}),s),o,B(`ul`,{className:`facts`},c(`Updates`,e.pinned?`pinned to ${e.version}. This bookmark never updates.`:`automatic. This bookmark loads the latest version.`),c(`Build`,e.debug?`debug, unminified with source maps`:`minified`),c(`Loaded from`,e.source===`snapshot`?`the copy saved in your bookmark, since neither host loaded`:e.source)),l,B(`p`,{},B(`a`,{href:e.installUrl,target:`_blank`,rel:`noopener noreferrer`,textContent:e.pinned?`Pick another version or turn on updates`:`Pick a version or how it updates`})));u.setAttribute(`role`,`dialog`),u.setAttribute(`aria-label`,`mymonkey version manager`);let d=()=>{u.hidden=!0,i.focus()};i.addEventListener(`click`,()=>{u.hidden=!u.hidden}),s.addEventListener(`click`,d),u.addEventListener(`keydown`,e=>{e.key===`Escape`&&d()});let f=new Promise(e=>setTimeout(e,2200));Promise.allSettled([e.latest(),f]).then(([e])=>{i.classList.remove(`checking`),o.classList.remove(`checking`),e.status===`fulfilled`?p(e.value):(o.textContent=`Couldn't check for updates: ${String(e.reason)}`,o.className=`status error`)});function p(t){P(t,e.version)?(i.classList.add(`outdated`),r.hidden=!1,a(`, ${t} is available`),o.replaceChildren(B(`span`,{className:`dot`}),`${t} is available.`),e.pinned?l.textContent=`To update, drag the ${t} or auto-updating bookmark from the install page.`:e.source===`jsDelivr`?l.textContent=`jsDelivr can take a while to pick up a new version. Load from GitHub instead for faster updates.`:e.source===`snapshot`?l.textContent=`It will update once a host loads again.`:l.textContent=`Your browser is fetching it in the background. Reload the page and click the bookmark again to run it.`,l.hidden=!1):(o.textContent=`Up to date.`,o.className=`status ok`)}return{version:i,manager:u}}function se(e){let t=B(`div`,{id:`mymonkey-root`}),n=t.attachShadow({mode:`open`});n.append(B(`style`,{textContent:z}));let r=B(`p`,{className:`status`,role:`status`}),i=(e,t)=>{r.textContent=e,r.className=`status${t?` ${t}`:``}`},a=B(`ul`),o=B(`p`,{className:`muted`,textContent:`None yet. Create one below.`}),s=B(`div`,{hidden:!0});function c(){let t;try{t=e.store.list()}catch(e){a.replaceChildren(),o.hidden=!0,s.replaceChildren(U(e)),s.hidden=!1;return}s.hidden=!0,o.hidden=t.length>0,a.replaceChildren(...t.map(t=>{let n=D(A(t.code),location.href),r=B(`input`,{type:`checkbox`,checked:t.autoRun});r.addEventListener(`change`,()=>{try{e.store.save({...t,autoRun:r.checked}),c()}catch(e){i(`Couldn't save: ${String(e)}`,`error`)}});let a=B(`button`,{type:`button`,textContent:`Run`});a.addEventListener(`click`,()=>x(e.run(t.code),`Ran "${t.name}".`));let o=B(`button`,{type:`button`,className:`link`,textContent:`Delete`});return o.addEventListener(`click`,()=>{if(confirm(`Delete "${t.name}"?`)){try{e.store.remove(t.id)}catch(e){return i(`Couldn't delete: ${String(e)}`,`error`)}c(),i(`Deleted "${t.name}".`)}}),B(`li`,{className:`patch`},B(`div`,{className:`patch-name`,textContent:t.name}),n?``:B(`div`,{className:`muted`,textContent:`Doesn't match this page, so it won't auto-run here.`}),B(`div`,{className:`patch-row`},B(`label`,{},r,`Auto-run`),a,o))}))}let l=B(`pre`,{textContent:`Loading…`}),u,d=()=>(u??(u=e.loadInstructions().then(e=>(l.textContent=e,e),e=>{throw u=void 0,e})),u),f=B(`p`,{className:`notice`,hidden:!0,textContent:`🔒 mymonkey won't publish this script's source anywhere without your explicit action.`}),p=!1;function m(){if(p||!f.hidden)return;p=!0;let e=()=>{document.visibilityState===`visible`&&(f.hidden=!1,p=!1,document.removeEventListener(`visibilitychange`,e),window.removeEventListener(`focus`,e))};document.addEventListener(`visibilitychange`,e),window.addEventListener(`focus`,e)}let h=B(`button`,{type:`button`,className:`primary`,textContent:`Copy instructions`}),g=B(`details`,{},B(`summary`,{textContent:`Show instructions`}),l);g.addEventListener(`toggle`,()=>{g.open&&d().catch(e=>l.textContent=`Couldn't load the instructions: ${String(e)}`)}),h.addEventListener(`click`,async()=>{try{await H(`${await d()}

---

The page I want to change: ${V()}

The change I want: `,n)?(i(`Copied. Paste it into your AI chat and finish the last line.`,`ok`),m()):(g.open=!0,i(`Couldn't copy here. Select the instructions below and copy them yourself.`,`error`))}catch(e){i(`Couldn't load the instructions: ${String(e)}`,`error`)}});let _=B(`textarea`,{placeholder:`// ==UserScript==
// @name  …
// ==/UserScript==`,spellcheck:!1});_.setAttribute(`aria-label`,`Patch code`);let v=B(`input`,{type:`checkbox`}),y=B(`button`,{type:`button`,textContent:`Try it`}),b=B(`button`,{type:`button`,className:`primary`,textContent:`Save`});function x(e,t){e.ok?i(t,`ok`):i(e.error,`error`)}let S;y.addEventListener(`click`,()=>{if(!_.value.trim())return i(`Paste a patch first.`,`error`);let t=e.run(_.value);t.ok&&(S=_.value),x(t,`Ran it on this page. Save it to keep it.`)}),b.addEventListener(`click`,()=>{if(!_.value.trim())return i(`Paste a patch first.`,`error`);let t=A(_.value),n=t.name||`Untitled patch`,r=v.checked&&_.value!==S&&D(t,location.href);try{e.store.save({id:ee(),name:n,code:_.value,autoRun:v.checked,savedAt:new Date().toISOString()})}catch(e){return i(`Couldn't save: ${String(e)}`,`error`)}let a=_.value;_.value=``,S=void 0,v.checked=!1,c(),r?x(e.run(a),`Saved "${n}" and ran it.`):i(`Saved "${n}".`,`ok`)});let C=B(`button`,{type:`button`,className:`link close`,textContent:`–`});C.setAttribute(`aria-label`,`Minimize mymonkey`);let w=B(`div`,{className:`panel`},B(`header`,{},B(`strong`,{textContent:`mymonkey`}),C),r,B(`h2`,{textContent:`Patches on this site`}),o,s,a,B(`h2`,{textContent:`Create a patch`}),B(`ol`,{},B(`li`,{},`Copy the instructions and paste them into any AI chat, like Claude or ChatGPT. Then describe the change you want.`,B(`div`,{className:`actions`},h),g),B(`li`,{},`Paste the code it writes back here.`,_,f)),B(`label`,{},v,e.autoRunLabel),B(`div`,{className:`actions`},y,b));w.setAttribute(`role`,`dialog`),w.setAttribute(`aria-label`,`mymonkey`),w.hidden=!0;let T=B(`img`,{alt:``,src:e.logoUrl});T.addEventListener(`error`,()=>T.replaceWith(`🐒`),{once:!0});let E=B(`button`,{type:`button`,className:`tab`,hidden:!0},B(`span`,{className:`logo`},T)),O=e=>{E.title=e,E.setAttribute(`aria-label`,e===`mymonkey`?`Open mymonkey`:`mymonkey: ${e}`)};O(`mymonkey`);let{version:k,manager:j}=oe(e.version);n.append(w,E,k,j);let M=()=>{c(),E.hidden=!0,w.hidden=!1},N=(e=`mymonkey`,t)=>{w.hidden=!0,O(e),E.classList.toggle(`error`,t===`error`),E.hidden=!1};return E.addEventListener(`click`,M),C.addEventListener(`click`,()=>N()),w.addEventListener(`keydown`,e=>{e.key===`Escape`&&N()}),document.documentElement.append(t),{show:M,minimize:N,toggle:()=>w.hidden?M():N(),setStatus:i}}var W=`mymonkey:patches`;function G(){return R(`localStorage["${W}"]`,localStorage.getItem(W))}function K(e){localStorage.setItem(W,JSON.stringify(e))}var ce={list:G,save(e){let t=G(),n=t.findIndex(t=>t.id===e.id);n===-1?t.push(e):t[n]=e,K(t)},remove(e){K(G().filter(t=>t.id!==e))}},q=window,J=document.currentScript instanceof HTMLScriptElement?document.currentScript:void 0,Y=q.__mymonkeySnapshot;delete q.__mymonkeySnapshot;var X=J?new URL(J.src):void 0;if(!X&&!Y)throw Error(`mymonkey has to be loaded with a <script> tag or embedded, as the bookmarklet does.`);var Z=X?new URL(/\/bookmarklet\/[^/]+\/mymonkey\.js$/.test(X.pathname)?`../../`:`.`,X):new URL(Y??``),Q=Z.pathname.includes(`/v/${N}/`),$=Q?new URL(`../../`,Z):Z,le=function(...e){return d({...e[0],pipe:e,"~run"(t,n){for(let r of e)if(r.kind!==`metadata`){if(t.issues&&(r.kind===`schema`||r.kind===`transformation`)){t.typed=!1;break}t.issues&&(n.abortEarly||n.abortPipeEarly)||(t=r[`~run`](t,n))}return t}})}(_(b()),m(1)),ue={version:N,pinned:Q,debug:/\/(bookmarklet\/debug\/mymonkey|mymonkey\.debug)\.js$/.test(X?.pathname??``),source:X?X.hostname===`cdn.jsdelivr.net`?`jsDelivr`:X.hostname.endsWith(`.github.io`)?`GitHub`:X.host:`snapshot`,latest:async function(){let e=new URL(`versions.json?t=${Date.now()}`,$),t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status} ${t.statusText}`);let[n=N]=x(le,await t.json());return n},installUrl:function(){let e=$.hostname===`cdn.jsdelivr.net`&&$.pathname.match(/^\/gh\/([^/]+)\/([^/@]+)@/);return e?`https://${e[1]}.github.io/${e[2]}/`:$.href}()};async function de(){let e=new URL(`docs/user/skills/create-patch.md`,Z),t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status} ${t.statusText}`);return t.text()}var et=e=>e===1?`1 patch`:`${e} patches`;function tt(e){let t;try{t=e.list().filter(e=>e.autoRun&&D(A(e.code),location.href))}catch{return}if(t.length===0)return;let n=[],r=[];for(let e of t){let t=M(e.code);t.ok?n.push(e.name):r.push(`Auto-run of "${e.name}" failed: ${t.error}`)}return r.length?{message:r.join(`
`),kind:`error`}:{message:`Ran ${et(n.length)}: ${n.join(`, `)}.`,kind:`ok`}}(function(){let e=q.__mymonkey;if(e){e.toggle();return}let t=ce,n=tt(t),r=se({store:t,loadInstructions:de,run:M,autoRunLabel:`Run it automatically each time I click the mymonkey bookmark on this site`,logoUrl:new URL(`assets/logo.svg`,Z).href,version:ue});if(q.__mymonkey=r,!n)return r.show();r.setStatus(n.message,n.kind),n.kind===`error`?r.show():r.minimize(n.message,`ok`)})()})();