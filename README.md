![WaveDrom](images/logo.svg)

# WaveDrom Website & Editor

Source of [wavedrom.com](https://wavedrom.com): documentation site, ecosystem directory, and the
real-time **WaveDrom Editor** (web + desktop) for digital timing diagrams (`signal`), register &
bitfield maps (`reg`) and logic schematics (`assign`), powered by
[WaveDrom](https://github.com/wavedrom/wavedrom) and
[WaveJSON](https://github.com/wavedrom/schema/blob/master/WaveJSON.md).

| | |
|---|---|
| Editor | [wavedrom.com/editor.html](https://wavedrom.com/editor.html) (installable PWA, works offline) |
| Tutorials | [Timing](https://wavedrom.com/tutorial.html) · [Registers](https://wavedrom.com/tutorial-reg.html) · [Schematics](https://wavedrom.com/tutorial2.html) |
| Ecosystem | [wavedrom.com/ecosystem.html](https://wavedrom.com/ecosystem.html) |
| Desktop app | [GitHub Releases](https://github.com/wavedrom/wavedrom.github.io/releases/latest) — Windows, macOS, Linux |
| Command line | [`wavedrom`](https://www.npmjs.com/package/wavedrom) npm package: `npx wavedrom -i diagram.json5 > diagram.svg` |

## Desktop App

Download the package for your platform from the
[latest release](https://github.com/wavedrom/wavedrom.github.io/releases/latest):

| Platform | Package |
|---|---|
| Windows x64 | `wavedrom-editor-v<version>-win-x64.zip` |
| macOS Apple Silicon | `wavedrom-editor-v<version>-osx-arm64.zip` |
| macOS Intel | `wavedrom-editor-v<version>-osx-x64.zip` |
| Linux x64 | `wavedrom-editor-v<version>-linux-x64.tar.gz` |
| Linux arm64 | `wavedrom-editor-v<version>-linux-arm64.tar.gz` |

The apps are not signed by Apple / Microsoft, so the operating system warns on first launch:

- **macOS** reports *"wavedrom-editor is damaged and can't be opened"*. Unzip, move the app to
  `/Applications`, then remove the download quarantine flag once:
  ```sh
  xattr -dr com.apple.quarantine /Applications/wavedrom-editor.app
  ```
- **Windows** SmartScreen: *More info → Run anyway*.
- **Linux**: extract and run `./wavedrom-editor` inside the extracted folder.

## Using the Editor

- Edit WaveJSON on one side, see the diagram live on the other. Drag the divider to resize,
  click its handle to rotate the layout.
- Menu (bottom right): Load / Save (`Ctrl+O` / `Ctrl+S`), Export SVG / PNG, Expand URL, theme.
- **Share** a diagram as a link: `editor.html?<url-encoded WaveJSON>` (*Expand URL* copies it).
  Opening a link does not overwrite your saved diagram until you edit it.
- WaveJSON is a JavaScript expression: besides plain JSON5-style objects you can generate
  diagrams with code. A small set of [lodash](https://lodash.com/docs) helpers is available as `_`:
  ```js
  {signal: _.range(4).map(i => ({name: 'd' + i, wave: _.repeat('01', i + 1)}))}
  ```
  The result must be pure data; `window`, `document` and `WaveDrom` are not available.

### Security model

WaveJSON from links or files is untrusted code. The editor never evaluates it in the page (web)
or in a Node.js-enabled frame (desktop): it runs in a Web Worker inside a sandboxed iframe with
an opaque origin, no network and no Node.js APIs, limited to 3 s per evaluation (infinite loops
are stopped). The returned SVG is rebuilt from an allowlist. Rationale, architecture and test
results: [docs/sandbox.md](docs/sandbox.md).

## Development

Requires **Node.js 22+**.

```sh
npm install
npm run build        # generate static HTML, CSS and JS bundles
npm run serve        # local preview at http://localhost:4173 (PORT=… to change)
npm test             # ESLint + Mocha unit tests
```

| Script | Purpose |
|---|---|
| `npm run build:dev` | unminified bundles with inline source maps |
| `npm run coverage` | tests with `c8` coverage report |
| `npm run ecosystem:collect` | refresh `data/ecosystem.json` metadata |
| `npm run build:wde` | build the desktop app packages (see below) |

### Repository layout

| Path | Contents |
|---|---|
| `lib/pages/` | page generators (`landing`, `editor-page`, `tutorial*`, `ecosystem`, `privacy`) |
| `lib/layout.js`, `lib/styles.js`, `lib/samples.js` | shared layout, site CSS, WaveJSON samples |
| `lib/runtime/` | browser code: `site.js`, `editor.js`, sandbox (`sandbox.js`, `wd-worker.js`, `wavejson.js`, `safe-svg.js`), `ga4.js` |
| `bin/` | `build.js` (pages + esbuild bundles), `serve.js`, `collect-ecosystem.js` |
| `test/` | Mocha tests |
| `schema/`, `data/`, `content/` | WaveJSON JSON schema, ecosystem data, glossary |
| `WaveDromEditor/package.json` | NW.js manifest of the desktop app |
| `docs/` | design notes |
| `*.html`, `assets/`, `skins/`, `wavedrom.min.js`, `service-worker.js` | generated / published site (GitHub Pages serves the repository root) |

Generated files are committed: run `npm run build` before committing source changes.

### Updating the WaveDrom engine

`npm run build` copies `wavedrom.min.js` and `skins/*.js` from `node_modules/wavedrom/` and
bundles the editor sandbox worker from the same package. After bumping `wavedrom` (or `onml`):

```sh
npm install
npm run build
npm test
```

## Building the Desktop App

The desktop app is the same `editor.html`, packaged with [NW.js](https://nwjs.io/):

```sh
npm run build:wde                # ./build-wde.sh
./build-wde.sh --stage-only      # only stage the app into src/, no NW.js download
```

`build-wde.sh` runs `npm run build`, stages the app into `src/`, fetches the packaging script
from [drom/simple-nwjs-app](https://github.com/drom/simple-nwjs-app) and writes the packages
listed above to `build/`. NW.js runtimes are cached in `cache/` and verified against the official
SHA-256 checksums. The NW.js and app versions are set on its last line:

```sh
bash build.sh --name wavedrom-editor --nwversion v0.121.0 --version v<version>
```

## Releasing

1. Bump the version in `package.json`, `WaveDromEditor/package.json`, `lib/layout.js` (footer),
   `service-worker.js` (`CACHE_NAME`) and `build-wde.sh` (`--version`, optionally `--nwversion`).
2. Build, test and commit:
   ```sh
   npm run build:wde
   npm test
   git commit -am "v<version>"
   git push origin master
   ```
3. Smoke-test the packages (web editor, desktop app on each OS).
4. Tag and publish to [GitHub Releases](https://github.com/wavedrom/wavedrom.github.io/releases)
   with [`gh`](https://cli.github.com/); keep the macOS / Windows first-launch notes from
   [Desktop App](#desktop-app) in the release notes:
   ```sh
   git tag v<version> && git push origin v<version>
   gh release create v<version> \
     build/wavedrom-editor-v<version>-*.tar.gz \
     build/wavedrom-editor-v<version>-*.zip \
     --title "v<version>" \
     --notes-file TMP_RELEASE_NOTES.md
   ```

## Community

Questions, discussions and bug reports: [WaveDrom User Group](https://groups.google.com/group/wavedrom)
or [GitHub Issues](https://github.com/wavedrom/wavedrom/issues).

## License

[MIT](LICENSE)
