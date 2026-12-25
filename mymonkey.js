(function(){var e=e=>e.replace(/[.+?^${}()|[\]\\]/g,`\\$&`),t=t=>e(t).replace(/\*/g,`.*`);function n(n){if(n===`<all_urls>`)return/^(?:https?|file|ftp):\/\//;let r=/^(\*|https?|file|ftp):\/\/(\*|\*\.[^/*]+|[^/*]*)(\/.*)$/.exec(n);if(!r)return;let[,i=``,a=``,o=``]=r,s=i===`*`?`https?`:i,c=a===`*`?`[^/]*`:a.startsWith(`*.`)?`(?:[^/]*\\.)?${e(a.slice(2))}`:e(a);return RegExp(`^${s}://${c}(?::\\d+)?${t(o)}$`)}function r(e){if(e.length>2&&e.startsWith(`/`)&&e.endsWith(`/`))try{return new RegExp(e.slice(1,-1))}catch{return}return RegExp(`^${t(e)}$`)}function i(e,t){let i=t.split(`#`)[0]??t,a=e=>e?.test(i)??!1;return e.exclude.some(e=>a(r(e)))?!1:e.match.length===0&&e.include.length===0||e.match.some(e=>a(n(e)))||e.include.some(e=>a(r(e)))}var a=[`document-start`,`document-end`,`document-idle`],o=e=>a.includes(e);function s(e){let t={match:[],include:[],exclude:[],grant:[],runAt:`document-idle`},n=/\/\/\s*==UserScript==([\s\S]*?)\/\/\s*==\/UserScript==/.exec(e)?.[1];if(!n)return t;for(let e of n.split(`
`)){let n=/^\s*\/\/\s*@(\S+)(?:\s+(.*?))?\s*$/.exec(e);if(!n)continue;let r=n[1],i=n[2]??``;switch(r){case`name`:t.name??(t.name=i);break;case`description`:t.description??(t.description=i);break;case`version`:t.version=i;break;case`match`:i&&t.match.push(i);break;case`include`:i&&t.include.push(i);break;case`exclude`:i&&t.exclude.push(i);break;case`grant`:i&&t.grant.push(i);break;case`run-at`:o(i)&&(t.runAt=i)}}return t}function c(){return globalThis.crypto?.randomUUID?.()??`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}function l(e){let t=document.readyState!==`loading`,n=document.readyState===`complete`,r=e=>e===`DOMContentLoaded`&&t||e===`load`&&n,i=(e,t,n)=>setTimeout(()=>{let r=new Event(t);typeof n==`function`?n.call(e,r):n.handleEvent(r)}),a=[window,document],o=a.map(e=>Object.getOwnPropertyDescriptor(e,`addEventListener`));for(let e of a){let t=e.addEventListener;e.addEventListener=function(e,n,a){n&&r(e)?i(this,e,n):t.call(this,e,n,a)}}let s=window.onload;try{e()}finally{a.forEach((e,t)=>{let n=o[t];n?Object.defineProperty(e,"addEventListener",n):delete e.addEventListener})}n&&window.onload&&window.onload!==s&&i(window,`load`,window.onload)}function u(e){try{return l(Function(e)),{ok:!0}}catch(e){let t=e instanceof Error&&e.stack||String(e),n=e instanceof Error?e.message:String(e);return e instanceof EvalError||/Content Security Policy|unsafe-eval|Trusted ?(Script|Type)/i.test(n)?{ok:!1,error:`This site's security settings block running pasted code. The browser extension (coming soon) will be able to.
${t}`}:{ok:!1,error:t}}}var d=`0.3.0`,f,p={lang:void 0,message:void 0,abortEarly:void 0,abortPipeEarly:void 0};function m(e){return!e&&!f?p:{lang:e?.lang??f?.lang,message:e?.message,abortEarly:e?.abortEarly??f?.abortEarly,abortPipeEarly:e?.abortPipeEarly??f?.abortPipeEarly}}var h;function g(e){return h?.get(e)}var _;function v(e){return _?.get(e)}var y;function b(e,t){return y?.get(e)?.get(t)}function x(e){let t=typeof e;return t===`string`?`"${e}"`:t===`number`||t===`bigint`||t===`boolean`?`${e}`:t===`object`||t===`function`?(e&&Object.getPrototypeOf(e)?.constructor?.name)??`null`:t}function S(e,t,n,r,i){let a=i&&`input`in i?i.input:n.value,o=i?.expected??e.expects??null,s=i?.received??x(a),c={kind:e.kind,type:e.type,input:a,expected:o,received:s,message:`Invalid ${t}: ${o?`Expected ${o} but r`:`R`}eceived ${s}`,requirement:e.requirement,path:i?.path,issues:i?.issues,lang:r.lang,abortEarly:r.abortEarly,abortPipeEarly:r.abortPipeEarly},l=e.kind===`schema`,u=i?.message??e.message??b(e.reference,c.lang)??(l?v(c.lang):null)??r.message??g(c.lang);u!==void 0&&(c.message=typeof u==`function`?u(c):u),l&&(n.typed=!1),n.issues?n.issues.push(c):n.issues=[c]}function C(e){return e[`~standard`]={version:1,vendor:`valibot`,validate:t=>e[`~run`]({value:t},m())},e}function w(e){if(e.path){let t=``,n=``;for(let r of e.path)if(typeof r.key==`string`||typeof r.key==`number`)t+=`${n}${r.key}`,n=`.`;else return null;return t}return null}function T(e,t,n){return typeof e.fallback==`function`?e.fallback(t,n):e.fallback}function E(e,t,n){return typeof e.default==`function`?e.default(t,n):e.default}function D(e,t){return C({kind:`schema`,type:`array`,reference:D,expects:`Array`,async:!1,item:e,message:t,"~run"(e,t){let n=e.value;if(Array.isArray(n)){e.typed=!0,e.value=[];for(let r=0;r<n.length;r++){let i=n[r],a=this.item[`~run`]({value:i},t);if(a.issues){let o={type:`array`,origin:`value`,input:n,key:r,value:i};for(let t of a.issues)t.path?t.path.unshift(o):t.path=[o],e.issues?.push(t);if(e.issues||(e.issues=a.issues),t.abortEarly){e.typed=!1;break}}a.typed||(e.typed=!1),e.value.push(a.value)}}else S(this,`type`,e,t);return e}})}function O(e){return C({kind:`schema`,type:`boolean`,reference:O,expects:`boolean`,async:!1,message:e,"~run"(e,t){return typeof e.value==`boolean`?e.typed=!0:S(this,`type`,e,t),e}})}function k(e,t){return C({kind:`schema`,type:`strict_object`,reference:k,expects:`Object`,async:!1,entries:e,message:t,"~run"(e,t){let n=e.value;if(n&&typeof n==`object`){e.typed=!0,e.value={};for(let r in this.entries){let i=this.entries[r],a=r in n;if(a||(i.type===`exact_optional`||i.type===`optional`||i.type===`nullish`)&&i.default!==void 0){let o=a?n[r]:E(i),s=i[`~run`]({value:o},t);if(s.issues){let i={type:`object`,origin:`value`,input:n,key:r,value:o};for(let t of s.issues)t.path?t.path.unshift(i):t.path=[i],e.issues?.push(t);if(e.issues||(e.issues=s.issues),t.abortEarly){e.typed=!1;break}}s.typed||(e.typed=!1),e.value[r]=s.value}else if(i.fallback!==void 0)e.value[r]=T(i);else if(i.type!==`exact_optional`&&i.type!==`optional`&&i.type!==`nullish`&&(S(this,`key`,e,t,{input:void 0,expected:`"${r}"`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]}),t.abortEarly))break}if(!e.issues||!t.abortEarly){for(let r in n)if(!Object.prototype.hasOwnProperty.call(this.entries,r)){S(this,`key`,e,t,{input:r,expected:`never`,path:[{type:`object`,origin:`key`,input:n,key:r,value:n[r]}]});break}}}else S(this,`type`,e,t);return e}})}function A(e){return C({kind:`schema`,type:`string`,reference:A,expects:`string`,async:!1,message:e,"~run"(e,t){return typeof e.value==`string`?e.typed=!0:S(this,`type`,e,t),e}})}function j(e,t,n){let r=e[`~run`]({value:t},m(n));return{typed:r.typed,success:!r.issues,output:r.value,issues:r.issues}}function M(e){"@babel/helpers - typeof";return M=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},M(e)}function N(e,t){if(M(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t||`default`);if(M(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function P(e){var t=N(e,`string`);return M(t)==`symbol`?t:t+``}function F(e,t,n){return(t=P(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var I=D(k({id:A(),name:A(),code:A(),autoRun:O(),savedAt:A()})),L=`https://github.com/devinrhode2/mymonkey/issues/new`,R=(e,t=300)=>e.length>t?`${e.slice(0,t)}…`:e,z=class extends Error{constructor(e,t,n){super(`Stored mymonkey script entry data is malformed`),F(this,`name`,`StoredDataError`),this.location=e,this.problems=t,this.stored=n}get details(){return[`${this.message}.`,`Stored in: ${this.location}`,`Problems:`,...this.problems.map(e=>`- ${e}`),``,`Stored data:`,this.stored??`(nothing)`].join(`
`)}get issueUrl(){let e=[`${this.message}.`,``,`Stored in: \`${this.location}\``,`Problems:`,...this.problems.map(e=>`- ${R(e)}`),``,`Where this happened, and what else might have changed this data:`,``,`<!-- Your patch code is not included. Check the above for anything private before submitting. -->`].join(`
`),t=new URL(L);return t.searchParams.set(`title`,this.message),t.searchParams.set(`body`,e),t.href}};function B(e,t){if(t===null)return[];let n;try{n=JSON.parse(t)}catch(n){throw new z(e,[`Not valid JSON: ${String(n)}`],t)}let r=j(I,n);if(r.success)return r.output;throw new z(e,r.issues.map(e=>{let t=w(e);return t?`${t}: ${e.message}`:e.message}),t)}var V=`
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
  since browsers can enforce a minimum font size. Hovering scales it up
  to a readable 11px. min-width fits the longest version, 999.999.999,
  so the box doesn't change size between versions.
*/
.version {
  position: fixed;
  left: 0;
  bottom: 0;
  box-sizing: border-box;
  height: 8px;
  min-width: calc(11ch + 4px);
  padding: 0 2px;
  border: 1px solid #dadce0;
  border-left: none;
  border-bottom: none;
  border-top-right-radius: 3px;
  background: #f1f3f4;
  color: #3c4043;
  font: 7px/7px ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transform: scale(0.5);
  transform-origin: bottom left;
  transition: transform 150ms ease;
}
.version:hover { transform: scale(1.375); }
@media (prefers-color-scheme: dark) {
  .version { background: #35363a; border-color: #5f6368; color: #e8eaed; }
}
@media (prefers-reduced-motion: reduce) {
  .version { transition: none; }
  .tab { transition: none; }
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
`;function H(e,t={},...n){let r=document.createElement(e);return Object.assign(r,t),r.append(...n),r}function ee(){return location.origin+location.pathname}async function te(e,t){try{return await navigator.clipboard.writeText(e),!0}catch{let n=H(`textarea`,{value:e});t.append(n),n.select();let r=document.execCommand(`copy`);return n.remove(),r}}function U(e){return e instanceof z?H(`div`,{},H(`p`,{className:`status error`,textContent:`${e.message}.`}),H(`details`,{},H(`summary`,{textContent:`Show full error`}),H(`pre`,{textContent:e.details})),H(`p`,{className:`muted`},H(`a`,{href:e.issueUrl,target:`_blank`,rel:`noopener noreferrer`,textContent:`File a GitHub issue`}),` (it won't include your patch code)`)):H(`p`,{className:`status error`,textContent:`Couldn't read the saved patches: ${String(e)}`})}function W(e){let t=H(`div`,{id:`mymonkey-root`}),n=t.attachShadow({mode:`open`});n.append(H(`style`,{textContent:V}));let r=H(`p`,{className:`status`,role:`status`}),a=(e,t)=>{r.textContent=e,r.className=`status${t?` ${t}`:``}`},o=H(`ul`),l=H(`p`,{className:`muted`,textContent:`None yet. Create one below.`}),u=H(`div`,{hidden:!0});function d(){let t;try{t=e.store.list()}catch(e){o.replaceChildren(),l.hidden=!0,u.replaceChildren(U(e)),u.hidden=!1;return}u.hidden=!0,l.hidden=t.length>0,o.replaceChildren(...t.map(t=>{let n=i(s(t.code),location.href),r=H(`input`,{type:`checkbox`,checked:t.autoRun});r.addEventListener(`change`,()=>{try{e.store.save({...t,autoRun:r.checked}),d()}catch(e){a(`Couldn't save: ${String(e)}`,`error`)}});let o=H(`button`,{type:`button`,textContent:`Run`});o.addEventListener(`click`,()=>w(e.run(t.code),`Ran "${t.name}".`));let c=H(`button`,{type:`button`,className:`link`,textContent:`Delete`});return c.addEventListener(`click`,()=>{if(confirm(`Delete "${t.name}"?`)){try{e.store.remove(t.id)}catch(e){return a(`Couldn't delete: ${String(e)}`,`error`)}d(),a(`Deleted "${t.name}".`)}}),H(`li`,{className:`patch`},H(`div`,{className:`patch-name`,textContent:t.name}),n?``:H(`div`,{className:`muted`,textContent:`Doesn't match this page, so it won't auto-run here.`}),H(`div`,{className:`patch-row`},H(`label`,{},r,`Auto-run`),o,c))}))}let f=H(`pre`,{textContent:`Loading…`}),p,m=()=>(p??(p=e.loadInstructions().then(e=>(f.textContent=e,e),e=>{throw p=void 0,e})),p),h=H(`p`,{className:`notice`,hidden:!0,textContent:`🔒 mymonkey won't publish this script's source anywhere without your explicit action.`}),g=!1;function _(){if(g||!h.hidden)return;g=!0;let e=()=>{document.visibilityState===`visible`&&(h.hidden=!1,g=!1,document.removeEventListener(`visibilitychange`,e),window.removeEventListener(`focus`,e))};document.addEventListener(`visibilitychange`,e),window.addEventListener(`focus`,e)}let v=H(`button`,{type:`button`,className:`primary`,textContent:`Copy instructions`}),y=H(`details`,{},H(`summary`,{textContent:`Show instructions`}),f);y.addEventListener(`toggle`,()=>{y.open&&m().catch(e=>f.textContent=`Couldn't load the instructions: ${String(e)}`)}),v.addEventListener(`click`,async()=>{try{await te(`${await m()}

---

The page I want to change: ${ee()}

The change I want: `,n)?(a(`Copied. Paste it into your AI chat and finish the last line.`,`ok`),_()):(y.open=!0,a(`Couldn't copy here. Select the instructions below and copy them yourself.`,`error`))}catch(e){a(`Couldn't load the instructions: ${String(e)}`,`error`)}});let b=H(`textarea`,{placeholder:`// ==UserScript==
// @name  …
// ==/UserScript==`,spellcheck:!1});b.setAttribute(`aria-label`,`Patch code`);let x=H(`input`,{type:`checkbox`}),S=H(`button`,{type:`button`,textContent:`Try it`}),C=H(`button`,{type:`button`,className:`primary`,textContent:`Save`});function w(e,t){e.ok?a(t,`ok`):a(e.error,`error`)}let T;S.addEventListener(`click`,()=>{if(!b.value.trim())return a(`Paste a patch first.`,`error`);let t=e.run(b.value);t.ok&&(T=b.value),w(t,`Ran it on this page. Save it to keep it.`)}),C.addEventListener(`click`,()=>{if(!b.value.trim())return a(`Paste a patch first.`,`error`);let t=s(b.value),n=t.name||`Untitled patch`,r=x.checked&&b.value!==T&&i(t,location.href);try{e.store.save({id:c(),name:n,code:b.value,autoRun:x.checked,savedAt:new Date().toISOString()})}catch(e){return a(`Couldn't save: ${String(e)}`,`error`)}let o=b.value;b.value=``,T=void 0,x.checked=!1,d(),r?w(e.run(o),`Saved "${n}" and ran it.`):a(`Saved "${n}".`,`ok`)});let E=H(`button`,{type:`button`,className:`link close`,textContent:`–`});E.setAttribute(`aria-label`,`Minimize mymonkey`);let D=H(`div`,{className:`panel`},H(`header`,{},H(`strong`,{textContent:`mymonkey`}),E),r,H(`h2`,{textContent:`Patches on this site`}),l,u,o,H(`h2`,{textContent:`Create a patch`}),H(`ol`,{},H(`li`,{},`Copy the instructions and paste them into any AI chat, like Claude or ChatGPT. Then describe the change you want.`,H(`div`,{className:`actions`},v),y),H(`li`,{},`Paste the code it writes back here.`,b,h)),H(`label`,{},x,e.autoRunLabel),H(`div`,{className:`actions`},S,C));D.setAttribute(`role`,`dialog`),D.setAttribute(`aria-label`,`mymonkey`),D.hidden=!0;let O=H(`img`,{alt:``,src:e.logoUrl});O.addEventListener(`error`,()=>O.replaceWith(`🐒`),{once:!0});let k=H(`button`,{type:`button`,className:`tab`,hidden:!0},H(`span`,{className:`logo`},O)),A=e=>{k.title=e,k.setAttribute(`aria-label`,e===`mymonkey`?`Open mymonkey`:`mymonkey: ${e}`)};A(`mymonkey`);let j=H(`div`,{className:`version`,textContent:e.versionLabel,title:`mymonkey ${e.versionLabel}`});n.append(D,k,j);let M=()=>{d(),k.hidden=!0,D.hidden=!1},N=(e=`mymonkey`,t)=>{D.hidden=!0,A(e),k.classList.toggle(`error`,t===`error`),k.hidden=!1};return k.addEventListener(`click`,M),E.addEventListener(`click`,()=>N()),D.addEventListener(`keydown`,e=>{e.key===`Escape`&&N()}),document.documentElement.append(t),{show:M,minimize:N,toggle:()=>D.hidden?M():N(),setStatus:a}}var G=`mymonkey:patches`;function K(){return B(`localStorage["${G}"]`,localStorage.getItem(G))}function q(e){localStorage.setItem(G,JSON.stringify(e))}var J={list:K,save(e){let t=K(),n=t.findIndex(t=>t.id===e.id);n===-1?t.push(e):t[n]=e,q(t)},remove(e){q(K().filter(t=>t.id!==e))}},Y=window,X=document.currentScript instanceof HTMLScriptElement?document.currentScript:void 0,Z=Y.__mymonkeySnapshot;delete Y.__mymonkeySnapshot;var Q=X?new URL(X.src):void 0;if(!Q&&!Z)throw Error(`mymonkey has to be loaded with a <script> tag or embedded, as the bookmarklet does.`);var $=Q?new URL(/\/bookmarklet\/[^/]+\/mymonkey\.js$/.test(Q.pathname)?`../../`:`.`,Q):new URL(Z??``),ne=[d,...$.pathname.includes(`/v/0.3.0/`)?[`pinned`]:[],.../\/(bookmarklet\/debug\/mymonkey|mymonkey\.debug)\.js$/.test(Q?.pathname??``)?[`debug`]:[],Q?Q.hostname===`cdn.jsdelivr.net`?`jsDelivr`:Q.hostname.endsWith(`.github.io`)?`GitHub`:Q.host:`snapshot`].join(` `);async function re(){let e=new URL(`docs/user/skills/create-patch.md`,$),t=await fetch(e);if(!t.ok)throw Error(`${e} returned ${t.status} ${t.statusText}`);return t.text()}var ie=e=>e===1?`1 patch`:`${e} patches`;function ae(e){let t;try{t=e.list().filter(e=>e.autoRun&&i(s(e.code),location.href))}catch{return}if(t.length===0)return;let n=[],r=[];for(let e of t){let t=u(e.code);t.ok?n.push(e.name):r.push(`Auto-run of "${e.name}" failed: ${t.error}`)}return r.length?{message:r.join(`
`),kind:`error`}:{message:`Ran ${ie(n.length)}: ${n.join(`, `)}.`,kind:`ok`}}(function(){let e=Y.__mymonkey;if(e){e.toggle();return}let t=J,n=ae(t),r=W({store:t,loadInstructions:re,run:u,autoRunLabel:`Run it automatically each time I click the mymonkey bookmark on this site`,logoUrl:new URL(`assets/logo.svg`,$).href,versionLabel:ne});if(Y.__mymonkey=r,!n)return r.show();r.setStatus(n.message,n.kind),n.kind===`error`?r.show():r.minimize(n.message,`ok`)})()})();