(function(){var e,t={lang:void 0,message:void 0,abortEarly:void 0,abortPipeEarly:void 0};function n(n){return!n&&!e?t:{lang:n?.lang??e?.lang,message:n?.message,abortEarly:n?.abortEarly??e?.abortEarly,abortPipeEarly:n?.abortPipeEarly??e?.abortPipeEarly}}var r;function i(e){return r?.get(e)}var a;function o(e){return a?.get(e)}var s;function c(e,t){return s?.get(e)?.get(t)}function l(e){let t=typeof e;return t===`string`?`"${e}"`:t===`number`||t===`bigint`||t===`boolean`?`${e}`:t===`object`||t===`function`?(e&&Object.getPrototypeOf(e)?.constructor?.name)??`null`:t}function u(e,t,n,r,a){let s=a&&`input`in a?a.input:n.value,u=a?.expected??e.expects??null,d=a?.received??l(s),f={kind:e.kind,type:e.type,input:s,expected:u,received:d,message:`Invalid ${t}: ${u?`Expected ${u} but r`:`R`}eceived ${d}`,requirement:e.requirement,path:a?.path,issues:a?.issues,lang:r.lang,abortEarly:r.abortEarly,abortPipeEarly:r.abortPipeEarly},p=e.kind===`schema`,m=a?.message??e.message??c(e.reference,f.lang)??(p?o(f.lang):null)??r.message??i(f.lang);m!==void 0&&(f.message=typeof m==`function`?m(f):m),p&&(n.typed=!1),n.issues?n.issues.push(f):n.issues=[f]}function d(e,t){return e===t||Number.isNaN(e)&&Number.isNaN(t)}function f(e){return e[`~standard`]={version:1,vendor:`valibot`,validate:t=>e[`~run`]({value:t},n())},e}function p(e){if(e.path){let t=``,n=``;for(let r of e.path)if(typeof r.key==`string`||typeof r.key==`number`)t+=`${n}${r.key}`,n=`.`;else return null;return t}return null}var m=class extends Error{constructor(e){super(e[0].message),this.name=`ValiError`,this.issues=e}},h=/^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3])(?::[0-5]\d){2}(?:\.\d{1,9})?(?:Z| ?[+-](?:0\d|1\d|2[0-3])(?::?[0-5]\d)?)$/u;function g(e){return{kind:`validation`,type:`iso_timestamp`,reference:g,async:!1,expects:null,requirement:h,message:e,"~run"(e,t){return e.typed&&!this.requirement.test(e.value)&&u(this,`timestamp`,e,t),e}}}function _(e,t){return{kind:`validation`,type:`min_length`,reference:_,async:!1,expects:`>=${e}`,requirement:e,message:t,"~run"(e,t){return e.typed&&e.value.length<this.requirement&&u(this,`length`,e,t,{received:`${e.value.length}`}),e}}}function v(e,t,n){return typeof e.fallback==`function`?e.fallback(t,n):e.fallback}function y(e,t,n){return typeof e.default==`function`?e.default(t,n):e.default}function b(e,t){return f({kind:`schema`,type:`array`,reference:b,expects:`Array`,async:!1,item:e,message:t,"~run"(e,t){let n=e.value;if(Array.isArray(n)){e.typed=!0,e.value=[];for(let r=0;r<n.length;r++){let i=n[r],a=this.item[`~run`]({value:i},t);if(a.issues){let o={type:`array`,origin:`value`,input:n,key:r,value:i};for(let t of a.issues)t.path?t.path.unshift(o):t.path=[o],e.issues?.push(t);if(e.issues||(e.issues=a.issues),t.abortEarly){e.typed=!1;break}}a.typed||(e.typed=!1),e.value.push(a.value)}}else u(this,`type`,e,t);return e}})}function x(e){return f({kind:`schema`,type:`boolean`,reference:x,expects:`boolean`,async:!1,message:e,"~run"(e,t){return typeof e.value==`boolean`?e.typed=!0:u(this,`type`,e,t),e}})}function S(e,t){return f({kind:`schema`,type:`literal`,reference:S,expects:l(e),async:!1,literal:e,message:t,"~run"(e,t){return d(e.value,this.literal)?e.typed=!0:u(this,`type`,e,t),e}})}function C(e,t){return f({kind:`schema`,type:`strict_object`,reference:C,expects:`Object`,async:!1,entries:e,message:t,"~run"(e,t){let n=e.value;if(n&&typeof n==`object`){e.typed=!0,e.value={};for(let r in this.entries){let i=this.entries[r],a=r in n;if(a||(i.type===`exact_optional`||i.type===`optional`||i.type===`nullish`)&&i.default!==void 0){let o=a?n[r]:y(i),s=i[`~run`]({value:o},t);if(s.issues){let i={type:`object`,origin:`value`,input:n,key:r,value:o};for(let t of s.issues)t.path?t.path.unshift(i):t.path=[i],e.issues?.push(t);if(e.issues||(e.issues=s.issues),t.abortEarly){e.typed=!1;break}}s.typed||(e.typed=!1),e.value[r]=s.value}else if(i.fallback!==void 0)e.value[r]=v(i);else if(i.type!==`exact_optional`&&i.type!==`optional`&&i.type!==`nullish`&&(u(this,`key`,e,t,{input:void 0,expected:`"${r}"`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]}),t.abortEarly))break}if(!e.issues||!t.abortEarly){for(let r in n)if(!Object.prototype.hasOwnProperty.call(this.entries,r)){u(this,`key`,e,t,{input:r,expected:`never`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]});break}}}else u(this,`type`,e,t);return e}})}function w(e){return f({kind:`schema`,type:`string`,reference:w,expects:`string`,async:!1,message:e,"~run"(e,t){return typeof e.value==`string`?e.typed=!0:u(this,`type`,e,t),e}})}function T(e,t,r){let i=e[`~run`]({value:t},n(r));if(i.issues)throw new m(i.issues);return i.value}function E(...e){return f({...e[0],pipe:e,"~run"(t,n){for(let r of e)if(r.kind!==`metadata`){if(t.issues&&(r.kind===`schema`||r.kind===`transformation`)){t.typed=!1;break}t.issues&&(n.abortEarly||n.abortPipeEarly)||(t=r[`~run`](t,n))}return t}})}function D(e,t,r){let i=e[`~run`]({value:t},n(r));return{typed:i.typed,success:!i.issues,output:i.value,issues:i.issues}}var O=e=>e.replace(/[.+?^${}()|[\]\\]/g,`\\$&`),k=e=>O(e).replace(/\*/g,`.*`);function ee(e){if(e===`<all_urls>`)return/^(?:https?|file|ftp):\/\//;let t=/^(\*|https?|file|ftp):\/\/(\*|\*\.[^/*]+|[^/*]*)(\/.*)$/.exec(e);if(!t)return;let[,n=``,r=``,i=``]=t,a=n===`*`?`https?`:n,o=r===`*`?`[^/]*`:r.startsWith(`*.`)?`(?:[^/]*\\.)?${O(r.slice(2))}`:O(r);return RegExp(`^${a}://${o}(?::\\d+)?${k(i)}$`)}function A(e){if(e.length>2&&e.startsWith(`/`)&&e.endsWith(`/`))try{return new RegExp(e.slice(1,-1))}catch{return}return RegExp(`^${k(e)}$`)}function j(e,t){let n=t.split(`#`)[0]??t,r=e=>e?.test(n)??!1;return e.exclude.some(e=>r(A(e)))?!1:e.match.length===0&&e.include.length===0||e.match.some(e=>r(ee(e)))||e.include.some(e=>r(A(e)))}var M=[`document-start`,`document-end`,`document-idle`],N=e=>M.includes(e);function P(e){let t={match:[],include:[],exclude:[],grant:[],runAt:`document-idle`},n=/\/\/\s*==UserScript==([\s\S]*?)\/\/\s*==\/UserScript==/.exec(e)?.[1];if(!n)return t;for(let e of n.split(`
`)){let n=/^\s*\/\/\s*@(\S+)(?:\s+(.*?))?\s*$/.exec(e);if(!n)continue;let r=n[1],i=n[2]??``;switch(r){case`name`:t.name??(t.name=i);break;case`description`:t.description??(t.description=i);break;case`version`:t.version=i;break;case`match`:i&&t.match.push(i);break;case`include`:i&&t.include.push(i);break;case`exclude`:i&&t.exclude.push(i);break;case`grant`:i&&t.grant.push(i);break;case`run-at`:N(i)&&(t.runAt=i)}}return t}function te(){return globalThis.crypto?.randomUUID?.()??`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}function ne(e){let t=document.readyState!==`loading`,n=document.readyState===`complete`,r=e=>e===`DOMContentLoaded`&&t||e===`load`&&n,i=(e,t,n)=>setTimeout(()=>{let r=new Event(t);typeof n==`function`?n.call(e,r):n.handleEvent(r)}),a=[window,document],o=a.map(e=>Object.getOwnPropertyDescriptor(e,`addEventListener`));for(let e of a){let t=e.addEventListener;e.addEventListener=function(e,n,a){n&&r(e)?i(this,e,n):t.call(this,e,n,a)}}let s=window.onload;try{e()}finally{a.forEach((e,t)=>{let n=o[t];n?Object.defineProperty(e,"addEventListener",n):delete e.addEventListener})}n&&window.onload&&window.onload!==s&&i(window,`load`,window.onload)}function re(e){try{return ne(Function(e)),{ok:!0}}catch(e){let t=e instanceof Error&&e.stack||String(e),n=e instanceof Error?e.message:String(e);return e instanceof EvalError||/Content Security Policy|unsafe-eval|Trusted ?(Script|Type)/i.test(n)?{ok:!1,error:`This site's security settings block running pasted code. The browser extension (coming soon) will be able to.
${t}`}:{ok:!1,error:t}}}function F(e){"@babel/helpers - typeof";return F=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},F(e)}function ie(e,t){if(F(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t||`default`);if(F(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function ae(e){var t=ie(e,`string`);return F(t)==`symbol`?t:t+``}function oe(e,t,n){return(t=ae(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var se=b(C({id:w(),name:w(),code:w(),autoRun:x(),savedAt:w()})),ce=C({version:S(1),savedAt:E(w(),g()),patches:se}),le=`https://github.com/devinrhode2/mymonkey/issues/new`,ue=(e,t=300)=>e.length>t?`${e.slice(0,t)}…`:e,I=class extends Error{constructor(e,t,n){super(`Stored mymonkey script entry data is malformed`),oe(this,`name`,`StoredDataError`),this.location=e,this.problems=t,this.stored=n}get details(){return[`${this.message}.`,`Stored in: ${this.location}`,`Problems:`,...this.problems.map(e=>`- ${e}`),``,`Stored data:`,this.stored??`(nothing)`].join(`
`)}get issueUrl(){let e=[`${this.message}.`,``,`Stored in: \`${this.location}\``,`Problems:`,...this.problems.map(e=>`- ${ue(e)}`),``,`Where this happened, and what else might have changed this data:`,``,`<!-- Your patch code is not included. Check the above for anything private before submitting. -->`].join(`
`),t=new URL(le);return t.searchParams.set(`title`,this.message),t.searchParams.set(`body`,e),t.href}};function de(e,t,n){let r;try{r=JSON.parse(n)}catch(e){throw new I(t,[`Not valid JSON: ${String(e)}`],n)}let i=D(e,r);if(i.success)return i.output;throw new I(t,i.issues.map(e=>{let t=p(e);return t?`${t}: ${e.message}`:e.message}),n)}function et(e,t){return t===null?[]:de(se,e,t)}function tt(e,t){return t===null?void 0:de(ce,e,t)}var L=`0.3.9`;function nt(e,t){let[n,r]=[e,t].map(e=>e.split(`.`).map(Number));for(let e=0;e<3;e++){let t=(n?.[e]??0)-(r?.[e]??0);if(t)return t>0}return!1}var rt=`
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
`;function R(e,t={},...n){let r=document.createElement(e);return Object.assign(r,t),r.append(...n),r}function it(){return location.origin+location.pathname}async function at(e,t){try{return await navigator.clipboard.writeText(e),!0}catch{let n=R(`textarea`,{value:e});t.append(n),n.select();let r=document.execCommand(`copy`);return n.remove(),r}}function ot(e){return e instanceof I?R(`div`,{},R(`p`,{className:`status error`,textContent:`${e.message}.`}),R(`details`,{},R(`summary`,{textContent:`Show full error`}),R(`pre`,{textContent:e.details})),R(`p`,{className:`muted`},R(`a`,{href:e.issueUrl,target:`_blank`,rel:`noopener noreferrer`,textContent:`File a GitHub issue`}),` (it won't include your patch code)`)):R(`p`,{className:`status error`,textContent:`Couldn't read the saved patches: ${String(e)}`})}function st(e,t){let n=[...e.pinned?[`pinned`]:[],...e.debug?[`debug`]:[]],r=[e.version,...n].join(` `),i=R(`span`,{className:`dot`,hidden:!0}),a=R(`button`,{type:`button`,className:`version checking`},i,R(`span`,{className:`label`,textContent:r})),o=e=>{a.title=`mymonkey ${r}${e}`,a.setAttribute(`aria-label`,`mymonkey ${r}${e}. Open the version manager.`)};o(``);let s=R(`p`,{className:`status checking`,textContent:`Checking for updates…`}),c=R(`button`,{type:`button`,className:`link close`,textContent:`×`});c.setAttribute(`aria-label`,`Close the version manager`);let l=(e,t)=>R(`li`,{},R(`strong`,{textContent:`${e}: `}),t),u=R(`p`,{className:`muted`,hidden:!0}),d=R(`section`,{className:`manager`,hidden:!0},R(`header`,{},R(`strong`,{textContent:`mymonkey ${e.version}`}),c),s,R(`ul`,{className:`facts`},l(`Updates`,e.pinned?`pinned to ${e.version}. This bookmark never updates.`:`automatic. This bookmark loads the latest version.`),l(`Build`,e.debug?`debug, unminified with source maps`:`minified`),l(`Loaded from`,e.source===`snapshot`?`the copy saved in your bookmark, since neither host loaded`:e.source)),u,R(`p`,{},R(`a`,{href:e.installUrl,target:`_blank`,rel:`noopener noreferrer`,textContent:e.pinned?`Pick another version or turn on updates`:`Pick a version or how it updates`})));d.setAttribute(`role`,`dialog`),d.setAttribute(`aria-label`,`mymonkey version manager`);let f=()=>{d.hidden=!0,a.focus()};a.addEventListener(`click`,()=>{d.hidden=!d.hidden}),c.addEventListener(`click`,f),d.addEventListener(`keydown`,e=>{e.key===`Escape`&&f()});let p=new Promise(e=>setTimeout(e,2200));Promise.allSettled([e.latest(),p]).then(([e])=>{a.classList.remove(`checking`),s.classList.remove(`checking`),e.status===`fulfilled`?m(e.value):(s.textContent=`Couldn't check for updates: ${String(e.reason)}`,s.className=`status error`)});function m(n){nt(n,e.version)?(a.classList.add(`outdated`),i.hidden=!1,o(`, ${n} is available`),s.replaceChildren(R(`span`,{className:`dot`}),`${n} is available.`),e.pinned?u.textContent=`To update, drag the ${n} or auto-updating bookmark from the install page.`:e.source===`jsDelivr`?u.textContent=`jsDelivr can take a while to pick up a new version. Load from GitHub instead for faster updates.`:e.source===`snapshot`?(u.textContent=`It will update once a host loads again.`,t(`This copy of mymonkey is ${e.version}, and ${n} is out.`)):u.textContent=`Your browser is fetching it in the background. Reload the page and click the bookmark again to run it.`,u.hidden=!1):(s.textContent=`Up to date.`,s.className=`status ok`)}return{version:a,manager:d}}function ct(e){let t=R(`span`),n=R(`button`,{type:`button`,className:`link close`,textContent:`×`});n.setAttribute(`aria-label`,`Hide this warning for now`);let r=R(`div`,{className:`banner`,hidden:!0},R(`p`,{},t,` `,R(`a`,{href:e,target:`_blank`,rel:`noopener noreferrer`,textContent:`Get the new version`})),n);return r.setAttribute(`role`,`alert`),n.addEventListener(`click`,()=>{r.hidden=!0}),{banner:r,warnOutdated(e){t.textContent=e,r.hidden=!1}}}function lt(e){let t=R(`div`,{id:`mymonkey-root`}),n=t.attachShadow({mode:`open`});n.append(R(`style`,{textContent:rt}));let r=R(`p`,{className:`status`,role:`status`}),i=(e,t)=>{r.textContent=e,r.className=`status${t?` ${t}`:``}`},a=R(`ul`),o=R(`p`,{className:`muted`,textContent:`None yet. Create one below.`}),s=R(`div`,{hidden:!0});function c(){let t;try{t=e.store.list()}catch(e){a.replaceChildren(),o.hidden=!0,s.replaceChildren(ot(e)),s.hidden=!1;return}s.hidden=!0,o.hidden=t.length>0,a.replaceChildren(...t.map(t=>{let n=j(P(t.code),location.href),r=R(`input`,{type:`checkbox`,checked:t.autoRun});r.addEventListener(`change`,()=>{try{e.store.save({...t,autoRun:r.checked}),c()}catch(e){i(`Couldn't save: ${String(e)}`,`error`)}});let a=R(`button`,{type:`button`,textContent:`Run`});a.addEventListener(`click`,()=>x(e.run(t.code),`Ran "${t.name}".`));let o=R(`button`,{type:`button`,className:`link`,textContent:`Delete`});return o.addEventListener(`click`,()=>{if(confirm(`Delete "${t.name}"?`)){try{e.store.remove(t.id)}catch(e){return i(`Couldn't delete: ${String(e)}`,`error`)}c(),i(`Deleted "${t.name}".`)}}),R(`li`,{className:`patch`},R(`div`,{className:`patch-name`,textContent:t.name}),n?``:R(`div`,{className:`muted`,textContent:`Doesn't match this page, so it won't auto-run here.`}),R(`div`,{className:`patch-row`},R(`label`,{},r,`Auto-run`),a,o))}))}let l=R(`pre`,{textContent:`Loading…`}),u,d=()=>(u??(u=e.loadInstructions().then(e=>(l.textContent=e,e),e=>{throw u=void 0,e})),u),f=R(`p`,{className:`notice`,hidden:!0,textContent:`🔒 mymonkey won't publish this script's source anywhere without your explicit action.`}),p=!1;function m(){if(p||!f.hidden)return;p=!0;let e=()=>{document.visibilityState===`visible`&&(f.hidden=!1,p=!1,document.removeEventListener(`visibilitychange`,e),window.removeEventListener(`focus`,e))};document.addEventListener(`visibilitychange`,e),window.addEventListener(`focus`,e)}let h=R(`button`,{type:`button`,className:`primary`,textContent:`Copy instructions`}),g=R(`details`,{},R(`summary`,{textContent:`Show instructions`}),l);g.addEventListener(`toggle`,()=>{g.open&&d().catch(e=>l.textContent=`Couldn't load the instructions: ${String(e)}`)}),h.addEventListener(`click`,async()=>{try{await at(`${await d()}

---

The page I want to change: ${it()}

The change I want: `,n)?(i(`Copied. Paste it into your AI chat and finish the last line.`,`ok`),m()):(g.open=!0,i(`Couldn't copy here. Select the instructions below and copy them yourself.`,`error`))}catch(e){i(`Couldn't load the instructions: ${String(e)}`,`error`)}});let _=R(`textarea`,{placeholder:`// ==UserScript==
// @name  …
// ==/UserScript==`,spellcheck:!1});_.setAttribute(`aria-label`,`Patch code`);let v=R(`input`,{type:`checkbox`}),y=R(`button`,{type:`button`,textContent:`Try it`}),b=R(`button`,{type:`button`,className:`primary`,textContent:`Save`});function x(e,t){e.ok?i(t,`ok`):i(e.error,`error`)}let S;y.addEventListener(`click`,()=>{if(!_.value.trim())return i(`Paste a patch first.`,`error`);let t=e.run(_.value);t.ok&&(S=_.value),x(t,`Ran it on this page. Save it to keep it.`)}),b.addEventListener(`click`,()=>{if(!_.value.trim())return i(`Paste a patch first.`,`error`);let t=P(_.value),n=t.name||`Untitled patch`,r=v.checked&&_.value!==S&&j(t,location.href);try{e.store.save({id:te(),name:n,code:_.value,autoRun:v.checked,savedAt:new Date().toISOString()})}catch(e){return i(`Couldn't save: ${String(e)}`,`error`)}let a=_.value;_.value=``,S=void 0,v.checked=!1,c(),r?x(e.run(a),`Saved "${n}" and ran it.`):i(`Saved "${n}".`,`ok`)});let C=R(`button`,{type:`button`,className:`link close`,textContent:`–`});C.setAttribute(`aria-label`,`Minimize mymonkey`);let w=R(`div`,{className:`panel`},R(`header`,{},R(`strong`,{textContent:`mymonkey`}),C),r,R(`h2`,{textContent:`Patches on this site`}),o,s,a,R(`h2`,{textContent:`Create a patch`}),R(`ol`,{},R(`li`,{},`Copy the instructions and paste them into any AI chat, like Claude or ChatGPT. Then describe the change you want.`,R(`div`,{className:`actions`},h),g),R(`li`,{},`Paste the code it writes back here.`,_,f)),R(`label`,{},v,e.autoRunLabel),R(`div`,{className:`actions`},y,b));w.setAttribute(`role`,`dialog`),w.setAttribute(`aria-label`,`mymonkey`),w.hidden=!0;let T=R(`img`,{alt:``,src:e.logoUrl});T.addEventListener(`error`,()=>T.replaceWith(`🐒`),{once:!0});let E=R(`button`,{type:`button`,className:`tab`,hidden:!0},R(`span`,{className:`logo`},T)),D=e=>{E.title=e,E.setAttribute(`aria-label`,e===`mymonkey`?`Open mymonkey`:`mymonkey: ${e}`)};D(`mymonkey`);let{banner:O,warnOutdated:k}=ct(e.version.installUrl),{version:ee,manager:A}=st(e.version,k);e.version.oldBookmark&&k(`Your mymonkey bookmark is out of date. Add the new one, then delete this one.`),n.append(O,w,E,ee,A);let M=()=>{c(),E.hidden=!0,w.hidden=!1},N=(e=`mymonkey`,t)=>{w.hidden=!0,D(e),E.classList.toggle(`error`,t===`error`),E.hidden=!1};return E.addEventListener(`click`,M),C.addEventListener(`click`,()=>N()),w.addEventListener(`keydown`,e=>{e.key===`Escape`&&N()}),document.documentElement.append(t),{show:M,minimize:N,toggle:()=>w.hidden?M():N(),setStatus:i}}var ut=`mymonkey`,z=`backups`,B=`patches`,V=`mymonkey-patches.json`;function dt(e){return new Promise((t,n)=>{let r=indexedDB.open(ut,1),i=!1;r.onupgradeneeded=()=>{e?r.result.createObjectStore(z):(i=!0,r.transaction?.abort())},r.onsuccess=()=>t(r.result),r.onerror=()=>i?t(void 0):n(r.error)})}var en={location:`IndexedDB "${ut}", ${z}["${B}"]`,async read(){let e=await dt(!1);if(!e)return null;try{return await new Promise((t,n)=>{let r=e.transaction(z).objectStore(z).get(B);r.onsuccess=()=>t(r.result??null),r.onerror=()=>n(r.error)})}finally{e.close()}},async write(e){let t=await dt(!0);if(t)try{await new Promise((n,r)=>{let i=t.transaction(z,`readwrite`);i.objectStore(z).put(e,B),i.oncomplete=()=>n(void 0),i.onabort=()=>r(i.error)})}finally{t.close()}}},tn={location:`private file storage, ${V}`,async read(){let e=await navigator.storage.getDirectory();try{return await(await(await e.getFileHandle(V)).getFile()).text()}catch(e){if(e instanceof DOMException&&e.name===`NotFoundError`)return null;throw e}},async write(e){let t=await(await(await navigator.storage.getDirectory()).getFileHandle(V,{create:!0})).createWritable();await t.write(e),await t.close()}},H=[en,...globalThis.FileSystemFileHandle&&`createWritable`in FileSystemFileHandle.prototype?[tn]:[]];async function nn(){let e=await Promise.allSettled(H.map(async e=>tt(e.location,await e.read()))),t,n=[];for(let r of e)r.status===`rejected`?n.push(r.reason):r.value&&(!t||Date.parse(r.value.savedAt)>Date.parse(t.savedAt))&&(t=r.value);if(!t&&n.length)throw n.find(e=>e instanceof I)??n[0];for(let e of n)console.warn(`mymonkey: couldn't read a backup of your patches:`,e);return t}async function rn(e){let t=(await Promise.allSettled(H.map(async t=>{let n=tt(t.location,await t.read());if(n&&JSON.stringify(n.patches)===JSON.stringify(e))return;let r={version:1,savedAt:new Date().toISOString(),patches:e};await t.write(JSON.stringify(r))}))).flatMap(e=>e.status===`rejected`?[e.reason]:[]);if(t.length===H.length)throw t[0];for(let e of t)console.warn(`mymonkey: couldn't write a backup of your patches:`,e)}var U=`mymonkey:patches`,W,G=Promise.resolve(),an=e=>console.warn(`mymonkey: couldn't back up your patches:`,e);function on(e){an=e}function K(){let e=localStorage.getItem(U);e===null&&W!==void 0&&(localStorage.setItem(U,W),e=W);let t=et(`localStorage["${U}"]`,e);return e!==null&&(W=e),t}function q(e){let t=JSON.stringify(e);localStorage.setItem(U,t),W=t,sn()}function sn(){G=G.then(async()=>{let e;try{e=K()}catch{return}W!==void 0&&await rn(e).catch(e=>an(e))})}function cn(){try{return localStorage.getItem(U)===null}catch{return!1}}function ln(){let e=G.then(async()=>{let e=await nn();if(!e)return 0;let t=K(),n=e.patches.filter(e=>!t.some(t=>t.id===e.id));return n.length&&q([...n,...t]),n.length});return G=e.catch(()=>{}),e}var un={list:K,save(e){let t=K(),n=t.findIndex(t=>t.id===e.id);n===-1?t.push(e):t[n]=e,q(t)},remove(e){q(K().filter(t=>t.id!==e))}},J=window,Y=document.currentScript instanceof HTMLScriptElement?document.currentScript:void 0,dn=J.__mymonkeySnapshot;delete J.__mymonkeySnapshot;var X=Y?new URL(Y.src):void 0;if(!X&&!dn)throw Error(`mymonkey has to be loaded with a <script> tag or embedded, as the bookmarklet does.`);var Z=X?new URL(/\/bookmarklet\/[^/]+\/mymonkey\.js$/.test(X.pathname)?`../../`:`.`,X):new URL(dn??``),er=2,tr=Number(Y?.dataset.bookmark??1),Q=Z.pathname.includes(`/v/${L}/`),$=Q?new URL(`../../`,Z):Z,nr=E(b(w()),_(1)),rr={version:L,pinned:Q,debug:/\/(bookmarklet\/debug\/mymonkey|mymonkey\.debug)\.js$/.test(X?.pathname??``),source:X?X.hostname===`cdn.jsdelivr.net`?`jsDelivr`:X.hostname.endsWith(`.github.io`)?`GitHub`:X.host:`snapshot`,latest:async function(){let e=new URL(`versions.json?t=${Date.now()}`,$),t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status} ${t.statusText}`);let[n=L]=T(nr,await t.json());return n},installUrl:function(){let e=$.hostname===`cdn.jsdelivr.net`&&$.pathname.match(/^\/gh\/([^/]+)\/([^/@]+)@/);return e?`https://${e[1]}.github.io/${e[2]}/`:$.href}(),oldBookmark:!!Y&&!Q&&tr<er};async function ir(){let e=new URL(`docs/user/skills/create-patch.md`,Z),t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status} ${t.statusText}`);return t.text()}var ar=e=>e===1?`1 patch`:`${e} patches`;function or(e){let t;try{t=e.list().filter(e=>e.autoRun&&j(P(e.code),location.href))}catch{return}if(t.length===0)return;let n=[],r=[];for(let e of t){let t=re(e.code);t.ok?n.push(e.name):r.push(`Auto-run of "${e.name}" failed: ${t.error}`)}return r.length?{message:r.join(`
`),kind:`error`}:{message:`Ran ${ar(n.length)}: ${n.join(`, `)}.`,kind:`ok`}}function sr(e,t){if(!t)return e.show();e.setStatus(t.message,t.kind),t.kind===`error`?e.show():e.minimize(t.message,`ok`)}async function cr(e,t){let n=setTimeout(()=>t.show(),1e3);try{let n=await ln();if(n===0)return t.show();let r=or(e),i=`Restored ${ar(n)} from the backup, because this site's storage had been cleared.`;t.setStatus(r?`${i}
${r.message}`:i,r?.kind??`ok`),t.show()}catch(e){t.setStatus(`Couldn't check for a backup of your patches: ${e instanceof I?e.details:String(e)}`,`error`),t.show()}finally{clearTimeout(n)}}(function(){let e=J.__mymonkey;if(e){e.toggle();return}let t=un,n=or(t),r=lt({store:t,loadInstructions:ir,run:re,autoRunLabel:`Run it automatically each time I click the mymonkey bookmark on this site`,logoUrl:new URL(`assets/logo-transparent.svg`,Z).href,version:rr});J.__mymonkey=r,on(e=>r.setStatus(`Your patches are saved, but backing them up failed: ${String(e)}`,`error`)),cn()?cr(t,r):(sn(),sr(r,n))})()})();