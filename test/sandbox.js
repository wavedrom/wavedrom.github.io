'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {expect} = require('chai');

const samples = require('../lib/samples.js');
const {renderTree, helpers} = require('../lib/runtime/wavejson.js');
const {filterTree, decode, cssOk} = require('../lib/runtime/safe-svg.js');
const {checkProbe, relayHtml} = require('../lib/runtime/sandbox.js');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const countElements = node => Array.isArray(node)
  ? 1 + node.slice(1).reduce((n, e) => n + countElements(e), 0)
  : 0;

const allNodes = (node, acc = []) => {
  if (Array.isArray(node)) {
    acc.push(node);
    node.slice(2).forEach(e => allNodes(e, acc));
  }
  return acc;
};

const errorText = tree => JSON.stringify(tree).match(/"Error: "\],"((?:[^"\\]|\\.)*)"/);

describe('sandbox: WaveJSON evaluation (worker side)', () => {
  it('renders every site sample without error', () => {
    for (const [key, src] of Object.entries(samples.ALL)) {
      if (typeof src !== 'string') {
        continue;
      }
      const tree = renderTree(src, 'default');
      expect(tree[0], key).to.equal('svg');
      expect(errorText(tree), key).to.equal(null);
    }
  });

  it('exposes lodash helper subset as `_`', () => {
    const tree = renderTree('{signal: _.range(3).map(i => ({name: "s" + i, wave: _.repeat("01", 2)}))}');
    const s = JSON.stringify(tree);
    expect(s).to.include('"s0"').and.include('"s2"');
    expect(helpers).to.be.frozen;
    expect(helpers).to.not.have.property('template');
  });

  it('rejects functions in the result (WaveJSON is pure data)', () => {
    const tree = renderTree('{signal: [{name: "a", wave: "01", f: function () {}}]}');
    expect(errorText(tree)[1]).to.match(/pure data/);
  });

  it('reports syntax and semantic errors as error diagrams', () => {
    expect(errorText(renderTree('{signal: ['))).to.not.equal(null);
    expect(errorText(renderTree('[1, 2]'))[1]).to.match(/root has to be an Object/);
  });

  it('applies requested skin unless config.skin is set', () => {
    const dark = JSON.stringify(renderTree('{signal: [{name: "a", wave: "01"}]}', 'dark'));
    const def = JSON.stringify(renderTree('{signal: [{name: "a", wave: "01"}]}', 'default'));
    const pinned = JSON.stringify(renderTree('{signal: [{name: "a", wave: "01"}], config: {skin: "default"}}', 'dark'));
    expect(dark).to.not.equal(def);
    expect(pinned).to.equal(def);
  });
});

describe('sandbox: safe SVG builder (parent side)', () => {
  it('keeps every element of every site sample in all skins', () => {
    for (const [key, src] of Object.entries(samples.ALL)) {
      if (typeof src !== 'string') {
        continue;
      }
      for (const skin of ['default', 'dark', 'narrow', 'lowkey']) {
        const tree = renderTree(src, skin);
        expect(countElements(filterTree(tree)), key + '/' + skin).to.equal(countElements(tree));
      }
    }
  });

  it('strips handlers, scripts, foreign content and dangerous URLs', () => {
    const tree = filterTree(['svg', {onload: 'x', xmlns: 'http://www.w3.org/2000/svg'},
      ['script', 'alert(1)'],
      ['foreignObject', ['div']],
      ['image', {href: 'x', onerror: 'alert(2)'}],
      ['set', {attributeName: 'href', to: 'javascript:alert(3)'}],
      ['a', {href: 'javascript:alert(4)'}, 'a'],
      ['a', {'xlink:href': 'https://wavedrom.com'}, 'b'],
      ['use', {'xlink:href': 'https://evil.example/x.svg#a'}],
      ['use', {'xlink:href': '#socket'}],
      ['rect', {fill: 'url(https://evil.example/t)', style: 'fill:url(#g)', 'x"y': 1}],
      ['style', '@import url(https://evil.example/x.css);'],
      ['style', '.a{fill:red}'],
      ['text', {OnClick: 'x', 'font-weight': 'bold'}, 'ok']
    ]);
    expect(tree).to.deep.equal(['svg', {},
      ['a', {}, 'a'],
      ['a', {'xlink:href': 'https://wavedrom.com', target: '_blank', rel: 'noopener noreferrer'}, 'b'],
      ['use', {}],
      ['use', {'xlink:href': '#socket'}],
      ['rect', {style: 'fill:url(#g)'}],
      ['style', {}, '.a{fill:red}'],
      ['text', {'font-weight': 'bold'}, 'ok']
    ]);
  });

  it('has no handlers or remote URLs for hostile WaveJSON end-to-end', () => {
    const tree = filterTree(renderTree('{signal: [' +
      '{name: ["tspan", {onclick: "alert(1)"}, ["tspan", {"font-weight": "bold"}, "b"], ["image", {href: "x", onerror: "alert(2)"}]], wave: "01"},' +
      '{name: "</text><image href=x onerror=alert(5)> R&W", wave: "1"}]}'));
    for (const node of allNodes(tree)) {
      expect(['script', 'image', 'foreignObject']).to.not.include(node[0]);
      for (const [k, v] of Object.entries(node[1])) {
        expect(k).to.not.match(/^on/i);
        expect(String(v)).to.not.match(/javascript:|https?:/i);
      }
    }
    expect(JSON.stringify(tree)).to.include('</text><image href=x onerror=alert(5)> R&W'); // inert text node
  });

  it('decodes XML entities once (text nodes are created directly)', () => {
    expect(decode('R&amp;W &lt;b&gt; &#8594; &#x2192; &amp;amp; &nbsp;')).to.equal('R&W <b> → → &amp; &nbsp;');
  });

  it('CSS filter', () => {
    expect(cssOk('text{fill:#000}.m{marker-end:url(#arrow)}')).to.equal(true);
    expect(cssOk('a{background:url(//evil.example)}')).to.equal(false);
    expect(cssOk('@import "x.css";')).to.equal(false);
    expect(cssOk('a{b:\\75 rl(x)}')).to.equal(false);
  });

  it('caps tree size', () => {
    const big = ['svg', {}].concat(Array.from({length: 300001}, () => ['g', {}]));
    expect(() => filterTree(big)).to.throw(RangeError);
  });
});

describe('sandbox: client / relay', () => {
  const clean = {require: 'undefined', process: 'undefined', nw: 'undefined', global: 'undefined', origin: 'null'};

  it('self-test accepts only opaque origin without Node/NW APIs', () => {
    expect(checkProbe('w', clean)).to.equal(null);
    expect(checkProbe('w', Object.assign({}, clean, {require: 'function'}))).to.match(/require/);
    expect(checkProbe('w', Object.assign({}, clean, {process: 'object'}))).to.match(/process/);
    expect(checkProbe('w', Object.assign({}, clean, {nw: 'object'}))).to.match(/nw/);
    expect(checkProbe('w', Object.assign({}, clean, {origin: 'https://wavedrom.com'}))).to.match(/origin/);
    expect(checkProbe('w', undefined)).to.match(/no self-test/);
  });

  it('relay document has restrictive CSP (no network)', () => {
    const html = relayHtml(3000);
    expect(html).to.include('default-src \'none\'');
    expect(html).to.include('worker-src blob:');
    expect(html).to.not.match(/connect-src/);
  });
});

describe('sandbox: integration', () => {
  it('editor page does not load WaveDrom / skins into the page', () => {
    const html = read('editor.html');
    expect(html).to.not.include('wavedrom.min.js');
    expect(html).to.not.match(/skins\/\w+\.js/);
  });

  it('service worker caches the sandbox worker bundle', () => {
    expect(read('service-worker.js')).to.include('./assets/js/wd-worker.js');
    expect(fs.existsSync(path.join(root, 'assets/js/wd-worker.js'))).to.equal(true);
  });

  it('NW.js manifest never enables Node in workers or remote pages', () => {
    const pkg = JSON.parse(read('WaveDromEditor/package.json'));
    expect(JSON.stringify(pkg)).to.not.include('enable-node-worker');
    expect(pkg).to.not.have.property('node-remote');
    expect(pkg).to.not.have.property('chromium-args');
  });

  it('NW.js build uses v0.121.0', () => {
    expect(read('build-wde.sh')).to.include('--nwversion v0.121.0');
  });
});
