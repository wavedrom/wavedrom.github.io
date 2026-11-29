# CodeMirror 6 Spike (P1 §7)

## Problem Statement

WaveJSON is a JavaScript expression (commonly written as JSON5 or an unparenthesized
object literal, e.g. `{signal: [...]}`), and occasionally a full JS expression
such as an IIFE (e.g., the Gray code generator `(function (bits, ticks) { ... })(4, 16)`).

In CodeMirror 6, `@codemirror/lang-javascript` parses top-level input as a JS
`Script`, not an `Expression`:

* `({signal: []})` parses as an object literal — keys highlighted correctly.
* `{signal: []}` parses as a `Block` statement with a `LabeledStatement` —
  keys and nested properties highlight incorrectly and trigger syntax errors.

## Evaluated Options

| # | Approach | Object `{...}` | JS IIFE `(...)` | Bundle Delta | Maintenance |
| --- | --- | --- | --- | --- | --- |
| 0 | Dual-language switch (`codemirror-json5` when first non-ws/comment char is `{`/`[`, else `@codemirror/lang-javascript`) | Pass | Pass | ~120 KB min | Low (uses upstream `lezer-json5` 2.0.2 + `@codemirror/lang-javascript`) |
| 1 | `codemirror-json5` alone | Pass | Fail | ~65 KB min | Low |
| 2 | Custom Lezer WaveJSON grammar | Pass | Partial (no full JS) | ~45 KB min | Medium |
| 3 | `@codemirror/legacy-modes` JS mode (`StreamLanguage`) | Pass | Pass | ~55 KB min | Low (identical tokenizer to CM5) |
| 4 | Fork `@lezer/javascript` with expression top rule | Pass | Pass | ~110 KB min | High |
| 5 | Hidden virtual `(` wrapper | Hack | Hack | — | Rejected |

## Decision for P1 Launch

* **P1 launch:** Keep **CodeMirror 5** (`codemirror` 5.65.21 from npm, bundled
  with `mode/javascript` + `addon/edit/matchbrackets` + `addon/edit/closebrackets`).
  Zero regression risk for `editor.html`, PWA, and NW.js desktop packages.
* **CM6 migration path (follow-up):** **Option 0 (dual-language switch)** is the
  recommended CM6 architecture: inspect the first non-whitespace, non-comment
  character on document change (`Compartment.reconfigure`):
  * `{` or `[` → `json5()` (`codemirror-json5` / `lezer-json5`)
  * anything else → `javascript()` (`@codemirror/lang-javascript`)
