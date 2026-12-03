# WaveJSON Evaluation Sandbox

Status: **implemented** (web + NW.js; Safari pending manual test) · Scope: `editor.html` on the web **and** in the NW.js
desktop app (WaveDrom Editor), site live editors (follow-up)

## 1. Problem

WaveJSON is not data. It is a **JavaScript expression**: users write JSON5-like
object literals *and* programmatic constructions (IIFEs, loops, `Array.from`,
generators such as the Gray-code sample). Today it is evaluated in the page:

* `editor.html` → `WaveDrom.eva('InputJSON_0')` → `eval('(' + textarea.value + ')')`
  (`node_modules/wavedrom/lib/eva.js`).
* Site live editors → `samples.evaluate()` → `new Function('return (' + src + ')')`
  (`lib/samples.js`).

Editor content is loaded automatically from the URL query
(`editor.html?<encodeURIComponent(src)>`), which is the official sharing mechanism.
Consequences:

1. **Shared-link XSS.** `editor.html?alert(document.domain)` executes on
   `wavedrom.com` on page load. Attacker code can read/modify `localStorage`
   (saved diagram, theme, consent), and poison Cache Storage used by the PWA
   service worker (persistent tampering of the offline copy).
2. **Denial of service.** `while(true){}` (or an accidental runaway loop while
   typing a generator) freezes the editor tab. Because the editor re-evaluates on
   every edit (250 ms debounce), the user may be unable to fix the code; after
   reload the same content is loaded from `localStorage`/URL and hangs again.
3. **Native code execution in the desktop app.** The NW.js build
   (`build-wde.sh` → `src/` → `build.sh`) runs the same `editor.html` as a
   *Node frame*: `require`, `process`, `nw` are in scope of `eval`. Opening a
   `.json` diagram received from someone else (or `wavedrom-editor source x.json svg out.svg`)
   can run `require('child_process').exec(...)` with the user's privileges.
4. **Markup injection even without code.** `onml/stringify.js` does **not**
   escape text or attribute values, and WaveJSON supports rich text as onml
   arrays (`['tspan', {attrs}, ...]`). The renderer output is parsed with
   `DOMParser` (`wavedrom/lib/create-element.js`) and inserted into the live DOM,
   so pure data such as `{signal: [{name: ['tspan', {onclick: '...'}, 'x']}]}` or
   a name containing `<image href=x onerror=...>` runs script. **Switching to a
   JSON5 parser would not close this hole.**

Non-goals: preventing users from running code against themselves (self-XSS by
pasting). Files on disk are **not** treated as trusted: diagrams are shared as
files as often as links.

## 2. Requirements

| # | Requirement |
|---|---|
| R1 | Keep full JS-expression semantics of WaveJSON (loops, IIFEs, `Math`, arrays). |
| R2 | Evaluated code has no access to the wavedrom.com origin: DOM, cookies, `localStorage`, IndexedDB, Cache Storage, service worker. |
| R3 | Evaluated code cannot exfiltrate (no network). |
| R4 | Infinite loops / runaway rendering never block the editor UI and are recovered automatically. |
| R5 | Rendered output inserted into the page cannot execute script or load external resources. |
| R6 | Works offline (PWA) and on GitHub Pages (static hosting, no custom headers, single origin). |
| R7 | Theme CSS overrides (`#WaveDrom_Display_0 …` in `lib/styles.js`), SVG/PNG export keep working. |
| R8 | Typical diagrams render with no perceptible extra latency (< ~20 ms overhead). |
| R9 | Same code path in the NW.js desktop app; evaluated code never sees Node.js / NW.js APIs; CLI `svg`/`png` export keeps working. |

## 3. Prior art

### Observable notebooks
User cells run in an iframe on a **separate origin**
(`*.static.observableusercontent.com`) with
`sandbox="allow-scripts allow-popups allow-forms …"`. The host talks to it only
through `postMessage` and treats every message from the frame as untrusted.
This gives R2. There is no loop guard: `while(true)` hangs the notebook frame;
the outer UI survives only if the browser puts the cross-origin frame in a
separate process (site isolation). References:
[CORS and User Trust](https://talk.observablehq.com/t/cors-and-user-trust/2419),
[Render differences](https://talk.observablehq.com/t/render-differences-summary-page-and-real-page/1250),
[macwright.com — Figma plugins](https://macwright.com/2024/03/29/figma-plugins).

### replicad Studio (`sgenoud/replicad`)
User CAD code runs in a single **same-origin dedicated Worker** (comlink),
evaluated with `Function()` + `"use strict"` + injected context bindings
(`replicad-evaluator/src/evaluate/common.ts`), or as a `blob:` ES module.
No iframe, CSP or watchdog: the worker is never terminated, so an infinite loop
leaves the build spinner running forever (UI stays responsive, page reload
required). Same-origin worker still reaches IndexedDB / Cache Storage / `fetch`.
Their worker holds tens of MB of WASM, which explains avoiding restarts; ours is
~50 KB of JS and cheap to recreate. Worth borrowing: the `Function` + strict-mode
+ named-context pattern; stripping the code param from the URL after load
(already done in `editor.js`).

### CodePen / JSFiddle loop-protect
AST instrumentation inserting time checks into loops. Weaker (misses recursion,
long single statements, catastrophic regex), needs a JS parser in the bundle.
Kept only as a possible fallback.

## 4. Options considered

| Option | R2 origin isolation | R3 no network | R4 loop recovery | Notes |
|---|---|---|---|---|
| A. Status quo `eval` in page | ✗ | ✗ | ✗ | |
| B. JSON5 parse only | ✓ | ✓ | ✓ | Breaks R1; does **not** fix markup injection (R5) |
| C. Same-origin Worker (`blob:`) | ✗ storage/caches reachable | ✗ | ✓ `terminate()` | replicad model |
| D. Sandboxed iframe only (opaque origin) | ✓ | ✓ via CSP | ✗ may share main thread | Observable model |
| E. Separate-origin iframe | ✓ | ✓ | partial | Needs second host; violates R6 |
| **F. Sandboxed `srcdoc` iframe + Worker inside** | ✓ | ✓ | ✓ | **chosen** |

## 5. Architecture

```
┌──────────────────────── editor.html (origin: wavedrom.com) ────────────────────────┐
│ CodeMirror ──debounce──► SandboxClient.render({id, src, skin})                      │
│                               │ MessagePort (structured clone)                       │
│                               ▼                                                      │
│   <iframe sandbox="allow-scripts" srcdoc="…">   (opaque origin "null")               │
│   ┌──────────────────────────────────────────────────────────────────────────────┐  │
│   │ CSP: default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:;     │  │
│   │      worker-src blob:                                                         │  │
│   │ relay.js: owns Worker, per-job watchdog, restarts on timeout                  │  │
│   │      │ postMessage                                                            │  │
│   │      ▼                                                                        │  │
│   │   Worker (blob:, inherits opaque origin + CSP → no fetch/IDB/caches)          │  │
│   │      src ──Function('"use strict"; return (' + src + '\n)')──► obj            │  │
│   │      obj ──renderAny(0, obj, skin)──► onml tree (nested arrays)               │  │
│   │      ◄── {id, ok, tree} | {id, ok:false, error}                               │  │
│   └──────────────────────────────────────────────────────────────────────────────┘  │
│                               ▲                                                      │
│   SandboxClient: private MessageChannel, replies are data only                        │
│   safeBuild(tree): createElementNS with tag/attribute allowlist ──► #WaveDrom_Display_0 │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.1 Components

**Worker bundle** — `lib/runtime/wd-worker.js` → `assets/js/wd-worker.js`
* Requires `wavedrom/lib/render-any.js` (pure JS; no DOM access).
* On `{id, src, skin}`: evaluate, render, post back the onml tree. Errors are
  reported as `{name, message}` strings only.
* Before evaluating, defensively delete/shadow `importScripts`, `fetch`,
  `XMLHttpRequest`, `WebSocket`, `EventSource`, `Worker`, `indexedDB`, `caches`
  (defense in depth; CSP + opaque origin are the real barriers).
* Result must be structured-cloneable plain data; functions in the result are
  dropped with an error.

**Relay iframe** — generated `srcdoc` string in `lib/runtime/sandbox.js`
* `sandbox="allow-scripts"` only. Never `allow-same-origin` (would restore the
  wavedrom.com origin and nullify the sandbox).
* Receives the worker source text from the parent once (`{type:'boot', code}`),
  creates a `blob:` Worker. No network access needed → works offline (R6).
* Watchdog: per job `setTimeout(TIMEOUT_MS)`. On expiry → `worker.terminate()`,
  respawn, reply `{id, ok:false, error:{name:'Timeout', message:'evaluation exceeded 3 s (infinite loop?)'}}`.
* Supersede: a new job while one is in flight → terminate + respawn (keeps the
  latest edit responsive; stale results never arrive).

**SandboxClient** — `lib/runtime/sandbox.js` (parent side)
* Lazily creates the iframe; fetches `assets/js/wd-worker.js` as text (served
  from SW cache offline) and boots it.
* Promise API: `render(src, skin) → Promise<onmlTree>`; tracks latest `id`,
  ignores stale replies.
* Communication over a private `MessageChannel`: on iframe `load` the parent
  posts `{type:'connect'}` with `port2`; the relay accepts exactly one port and
  ignores window messages afterwards. Needed because NW.js `nwfaketop` makes the
  frame's `parent === self`, so `parent.postMessage` cannot reach the editor.
  Only the parent holds a reference to the hidden frame.
* Hard watchdog: if the relay itself does not answer within
  `TIMEOUT_MS + 1500`, remove and recreate the iframe (discarding the document
  terminates its workers).

**Safe DOM builder** — `lib/runtime/safe-svg.js`
* Builds the SVG with `document.createElementNS(SVG_NS, tag)`; never parses
  strings as markup. Text nodes via `createTextNode` → no injection.
* Tag allowlist: `svg g path rect line circle ellipse polygon polyline text tspan
  textPath defs use marker symbol title desc style linearGradient radialGradient
  stop clipPath mask pattern a`. Unknown tags are dropped with their subtree.
* Attributes: rule-based (WaveDrom/bit-field emit many ad-hoc attributes such as
  `field`, `h`, `o`, `w`). Rejected: invalid names, any `on*`, `xmlns*`,
  `href`/`xlink:href`/`src` not starting with `#` (`a` may also link `http(s)`,
  forced `target=_blank rel=noopener`), any value with `url(` other than
  `url(#…)`, `@import`, `expression(`.
* `<style>` element dropped unless its CSS passes the same filter (also rejects
  `\` escapes, `behavior:`, `-moz-binding`, `javascript:`).
* Text/attribute values are entity-decoded once (`&amp;`, `&lt;`, `&gt;`,
  `&quot;`, `&apos;`, numeric) to match the previous `DOMParser` behaviour.
* Tree size cap: 300 000 elements.
* Output is a real DOM node, so CSS overrides (R7), `XMLSerializer` export and
  PNG rasterization work unchanged.

### 5.2 Editor integration (`lib/runtime/editor.js`)

`refreshDiagram()` becomes async:

```js
const tree = await sandbox.render(cm.getValue(), {skin: skinName()});
display.replaceChildren(safeBuild(tree));
```

* Error/timeout → show message in the preview pane (and keep the last good
  diagram dimmed), never throw.
* Skins: the worker bundle includes `default`, `dark`, `narrow`, `lowkey` skins
  (plain data), selected by name → the four blocking `<script src="skins/*.js">`
  tags and `wavedrom.min.js` can be removed from `editor.html` (faster first
  paint). `WaveDrom.version` comes from the bundle.
* NW.js (`isNW()`): **same sandbox path**, see §5.4. Node APIs stay in the
  parent (file dialogs, `fs` read/write of what the user picked); only the
  source string crosses into the sandbox.

### 5.3 Latency budget (R8)
* iframe + worker boot: once, ~10–30 ms, done on page load in parallel with
  CodeMirror init.
* Per render: 2 × `postMessage` of source + onml tree (typ. < 200 KB) — ~1–3 ms;
  safe DOM build comparable to current `DOMParser` path.
* Restart after timeout: ~10–20 ms (new Worker re-parses the ~50 KB bundle from the cached blob URL).

### 5.4 NW.js desktop app

NW.js has two kinds of frames ([Security in NW.js](https://docs.nwjs.io/For%20Users/Advanced/Security%20in%20NW.js/)):
*Node frames* get Node/NW APIs and **bypass browser security restrictions,
including iframe sandboxing and same-origin policy**; *normal frames* behave like
Chrome. App pages (`chrome-extension://<id>/editor.html`) are Node frames, and by
default so are their iframes. Therefore a plain `<iframe sandbox>` is **not** a
sandbox in NW.js.

Rules:

* Relay iframe gets `nwdisable` (frame and all subframes become normal frames,
  no `require`/`nw`/`process`) and `nwfaketop` (frame cannot reach the Node
  frame via `top`/`parent`), **in addition to** `sandbox="allow-scripts"`. Set
  the attributes before inserting the element and before assigning `srcdoc`.
  ([Changes to DOM](https://docs.nwjs.io/References/Changes%20to%20DOM/))
* Workers: Node.js in Web Workers is off unless NW.js starts with
  `--enable-node-worker`. `WaveDromEditor/package.json` must never add it to
  `chromium-args`, and must not set `node-remote`. Covered by a unit test on the
  manifest.
* **Fail closed self-test.** On boot the relay and the worker each report
  `typeof require`, `typeof process`, `typeof nw`, `typeof global`, and
  `self.origin`. The client refuses to render (shows an error) unless all are
  `undefined` and the origin is `"null"`. This catches NW.js regressions such as
  the historical `nwdisable` bypass via nested `file://`/`app://` frames
  ([nw.js#1614](https://github.com/nwjs/nw.js/issues/1614)) and wrong attributes.
* Worker bundle text is loaded with `fetch('assets/js/wd-worker.js')`
  (works for `chrome-extension://` in NW.js); fallback `fs.readFileSync` from the
  app directory. No service worker in NW.js (already skipped).
* Parent keeps all privileged work: `nwDialog` load/save, `fs.readFile`/`writeFile`
  of user-chosen paths. Messages from the sandbox carry only `{id, tree|error}`;
  the parent never derives a file path, command or URL from them.
* CLI (`nw . source in.json svg|png out`): **removed**. Use the `wavedrom` npm
  package CLI (`wavedrom -i in.json5 > out.svg`) instead.
* `build-wde.sh` copies `assets/js/*`, so `wd-worker.js` is staged
  automatically; `src/` is a generated staging dir, not a source of truth.

### 5.5 Timeout policy
* `TIMEOUT_MS = 3000` (includes worker restart after a supersede). Optional
  `config: {timeout}` is **not** honoured (attacker-chosen).

## 6. Threat model summary

| Attack | Barrier |
|---|---|
| `?` link runs JS touching `localStorage` / caches / SW | opaque origin (sandbox without `allow-same-origin`) |
| Exfiltration via `fetch`/`XHR`/`WebSocket`/`importScripts` | CSP `default-src 'none'` inherited by blob worker; globals removed |
| `top.location = …`, popups | no `allow-top-navigation`, no `allow-popups` |
| Forged messages from sandbox | private MessagePort; payload treated as data; never `eval`ed or parsed as HTML |
| Script via rendered SVG (`on*`, `<script>`, `javascript:` href, `foreignObject`) | allowlist DOM builder |
| CSS-based tracking (`url(https://…)`) | `url(` filter in `style` |
| NW.js: file/CLI input reaches `require('child_process')` | `nwdisable` + `nwfaketop` + `sandbox`; no `--enable-node-worker`; boot self-test fails closed |
| Infinite loop / huge output | worker watchdog + terminate; parent watchdog recreates iframe; cap tree size (e.g. 200k nodes) |
| Memory bomb | terminate on timeout; browser kills worker on OOM, client respawns |

Residual risks: browser / NW.js sandbox bugs (NW.js lags Chromium security
fixes — keep `NWVERSION` in `build.sh` current); Spectre-class side channels (no
secrets in the sandbox, low value); user pasting code into their own editor.

## 7. Plan

| Phase | Work | Tests |
|---|---|---|
| 0. Spike | Minimal `srcdoc` relay + blob worker; verify Chrome, Firefox, **Safari** (blob Worker inside opaque-origin iframe, CSP inheritance), iOS Safari, Android Chrome, **NW.js 0.115 on linux-x64 / win-x64 / osx-arm64** (`nwdisable`+`nwfaketop`+`sandbox`; self-test shows no `require`/`process`/`nw`, origin `"null"`; `while(true)` recovers). Measure boot + per-render latency. | Manual matrix in `docs/sandbox.md` appendix |
| 1. Worker bundle | `lib/runtime/wd-worker.js`, esbuild entry in `bin/build.js`, add to SW `CORE_ASSETS`, bump `CACHE_NAME`. | mocha: evaluate/render samples in Node `worker_threads` → same onml as `renderAny` today |
| 2. Safe builder | `lib/runtime/safe-svg.js` + allowlists. | mocha + jsdom: all `test/waves` samples render identically (serialize compare); injection corpus (`on*`, `javascript:`, `<script>`, `foreignObject`, `url(http…)`) stripped |
| 3. SandboxClient | Relay `srcdoc`, watchdogs, supersede, stale-reply drop. | Browser test (playwright, optional): `while(true){}` → Timeout within 1.5 s, UI responsive, next valid edit renders |
| 4. Editor wiring | Async `refreshDiagram`, error UI, drop blocking skin/`wavedrom.min.js` scripts from `lib/pages/editor-page.js`. NW.js: same path, async `handleNwCli`, iframe `nwdisable`/`nwfaketop`. | `test/pages.js`: editor page no longer references `skins/*.js`; manifest test: no `--enable-node-worker` / `node-remote` in `WaveDromEditor/package.json`; manual smoke web + NW.js: load/save dialogs, SVG/PNG export, CLI `svg`/`png`, theme switch, malicious-file corpus (`require('child_process')`) → error, no side effect |
| 5. Site live editors | Route `site.js` `renderOne` through the same client (one shared iframe per page); also covers `logidrom` assign rendering. | same corpus on tutorial pages |
| 6. Hardening | Tree size cap, timeout setting, telemetry-free error messages, document in README. | — |

Rollback: feature flag `?sandbox=0` / `localStorage['drom.sandbox']='off'`
falls back to in-page evaluation during phases 3–5 (web only; the NW.js build
ignores the flag — never fall back to evaluation in a Node frame).

## 8. Open questions

* Safari support for `blob:` workers created from an opaque-origin document, and
  CSP inheritance into them (Phase 0 gate). Fallback if unsupported: run
  evaluation directly in the iframe's main thread (R2/R3 kept; R4 degraded to
  parent watchdog recreating the iframe, which only helps if the frame is
  process-isolated).
* Should `wavedrom` upstream adopt escaping in `onml/stringify.js` and a
  DOM-free `eva(src)`? Would benefit all embedders (`ProcessAll` pages).
* NW.js: is `nwdisable` honoured on `srcdoc` iframes, and inherited by `blob:`
  workers created inside them, on all three desktop platforms? (Phase 0 gate;
  fallback: a dedicated `nwdisable` iframe pointing at a packaged
  `sandbox.html` instead of `srcdoc`.)
* Keep `window.WaveDrom.*` globals on `editor.html` for third-party bookmarklets?

## 9. Implementation notes (as built)

Files:

| File | Role |
|---|---|
| `lib/runtime/wavejson.js` | Pure eval + render (`renderTree(src, skin)`), all 6 skins, `_` helpers. Uses `wavedrom.evaSource` (wavedrom ≥ 3.11, onml ≥ 2.5). Rejects non-data results (functions, class instances). |
| `lib/runtime/wd-worker.js` | Worker entry → `assets/js/wd-worker.js`. Self-test probe, network globals shadowed, message loop. Inline fallback exposes `self.wdSandbox`. |
| `lib/runtime/sandbox.js` | `createSandbox()` client, relay `srcdoc` (CSP), MessagePort protocol, watchdogs, fail-closed `checkProbe`. |
| `lib/runtime/safe-svg.js` | `filterTree` (pure, unit-tested) + `toDom`. |
| `lib/runtime/editor.js` | Async `refreshDiagram` via sandbox; NW.js CLI removed; no `window.WaveDrom` globals. |
| `lib/pages/editor-page.js` | No `wavedrom.min.js` / `skins/*.js` on the editor page. |
| `test/sandbox.js` | Unit tests (samples × skins round-trip, injection corpus, probe, CSP, manifest). |

WaveJSON helpers: programs get `_`, a frozen subset of lodash (`range`,
`rangeRight`, `times`, `chunk`, `zip`, `zipWith`, `unzip`, `flatten`,
`flattenDeep`, `fill`, `repeat`, `pad`, `padStart`, `padEnd`, `sum`, `uniq`,
`compact`, `groupBy`, `keyBy`, `mapValues`, `merge`, `cloneDeep`, `sortBy`,
`take`, `takeRight`, `drop`, `dropRight`, `head`, `last`, `clamp`, `random`,
`shuffle`, `sample`). `document`, `window`, `WaveDrom` are not available.

Upstream:

* `drom/onml`: `stringify` escapes text/attribute values (idempotent for existing
  entities), validates names; `style`/`script` content verbatim except `</`.
* `wavedrom/wavedrom`: `lib/sanitize.js` applied in `renderAny`;
  `lib/eva-source.js` (`evaSource(text, context)`), `eva(id)` delegates to it.

Verified (automated, headless): Chromium 1254 and Firefox 1555 (Playwright),
NW.js 0.121.0 linux-x64 (Xvfb):

* isolation probe inside WaveJSON: `document`, `window`, `fetch`, `indexedDB`,
  `caches`, `WaveDrom`, `require`, `process`, `nw`, `global`, `top` all
  unavailable; `self.origin === "null"`; parent `localStorage` untouched.
* `while(true){}` → "Timeout: evaluation exceeded 3 s" after ≈3.4 s, UI
  latency ≈1 ms during the loop, next edit renders.
* hostile rich text / labels → 0 elements with `on*` / `javascript:`; no
  `script`/`image` elements.
* theme switch re-renders with `dark` skin; PNG rasterization of the built SVG;
  divider drag; service worker caches `wd-worker.js`.
* NW.js 0.121: sandboxed `srcdoc` frame had no Node APIs even without
  `nwdisable`/`nwfaketop`; both attributes are kept as defense in depth.

Pending manual: Safari / iOS Safari (WebKit could not be launched headless
here), NW.js on win-x64 / osx-arm64 / linux-arm64, NW.js load/save dialogs and PNG/SVG export.

