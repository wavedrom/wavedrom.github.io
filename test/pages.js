'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {expect} = require('chai');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

describe('generated pages', () => {
  it('renders index.html with strong Zelenograd hero (no ds-meta), 3 vibrant modes, no Ecosystem Hub, stepped break B, and Live Design Views section', () => {
    const html = read('index.html');
    expect(html).to.include('data-proto="zelenograd"');
    expect(html).to.include('images/logo.svg');
    expect(html).to.include('wd-hero');
    expect(html).to.include('A Visual Language for Hardware Design');
    expect(html).to.include('WaveQL');
    expect(html).to.include('(?&lt;valid&gt;arvalid)');
    expect(html).to.not.include('ds-meta');
    expect(html).to.not.include('id="live-hero"');
    expect(html).to.not.include('ds-panel-bar');
    expect(html).to.include('wd-ed-foot');
    expect(html).to.include('Timing Diagrams');
    expect(html).to.include('Register &amp; Bitfield Maps');
    expect(html).to.include('Logic Schematics');
    expect(html).to.include('data-editor="landingTiming"');
    expect(html).to.include('data-editor="landingReg"');
    expect(html).to.include('data-editor="landingAssign"');
    expect(html).to.include('href="tutorial.html">Tutorial · signal</a>');
    expect(html).to.include('href="tutorial-reg.html">Tutorial · reg</a>');
    expect(html).to.include('href="tutorial2.html">Tutorial · assign</a>');
    expect((html.match(/class="ds-editor ds-split"/g) || []).length).to.equal(3);
    expect(html).to.not.include('Ecosystem Hub');
    expect(html).to.include('id="live-views"');
    expect(html).to.include('Same Visual Language — Driven by Live RTL &amp; Traces');
    expect(html).to.include('wavedrom.live');
    expect(html).to.include('wd-verify-grid');
    expect(html).to.include('images/vcdrom-logo.png');
    expect(html).to.include('images/rtlviz-logo.png');
    expect(html).to.include('images/vcdrom-vscode.gif');
    expect(html).to.include('images/rtlviz-screenshot.gif');
    expect(html).to.include('https://marketplace.visualstudio.com/items?itemName=drom.vcdrom');
    expect(html).to.include('https://open-vsx.org/extension/drom/vcdrom');
    expect(html).to.include('https://marketplace.visualstudio.com/items?itemName=drom.rtlviz');
    expect(html).to.include('https://open-vsx.org/extension/drom/rtlviz');
    expect(html).to.not.include('wavedrom.rtlviz');
    expect(html).to.not.include('Upcoming · VSCode');
    expect(html).to.include('wd-break-steps');
    expect(html).to.not.include('data-break-btn');
    expect(html).to.not.match(/<(div|span|textarea|script|figure)[^>]*\/>/);
  });

  it('renders tutorial-reg.html with CSR, ISA formats/groups, packet, and options examples', () => {
    const html = read('tutorial-reg.html');
    expect(html).to.include('data-editor="regCsr"');
    expect(html).to.include('data-editor="reg"');
    expect(html).to.include('data-editor="regIsaFormats"');
    expect(html).to.include('data-editor="regIsaGroup"');
    expect(html).to.include('data-editor="regPacket"');
    expect(html).to.include('data-editor="regOptions"');
  });

  it('renders tutorial.html with historic header, timing diagrams, and Gray code JS example', () => {
    const html = read('tutorial.html');
    expect(html).to.include('Hitchhiker\'s Guide to the WaveDrom (signal)');
    expect(html).to.include('data-editor="tutSignal"');
    expect(html).to.include('data-editor="tutGaps"');
    expect(html).to.include('data-editor="tutHandshake"');
    expect(html).to.include('data-editor="tutPwl"');
    expect(html).to.not.include('data-editor="reg"');
    expect(html).to.not.include('data-editor="assignXor"');
    expect(html).to.include('data-editor="grayCode"');
  });

  it('renders tutorial2.html with logic schematic examples', () => {
    const html = read('tutorial2.html');
    expect(html).to.include('data-editor="assignXor"');
    expect(html).to.include('data-editor="assignBin2Gray"');
    expect(html).to.include('data-editor="assign74ls688"');
    expect(html).to.include('data-editor="assignArithMux"');
    expect(html).to.include('data-editor="assignDff"');
    expect(html).to.include('data-editor="assignDffPreset"');
  });

  it('renders ecosystem.html with filter controls and table', () => {
    const html = read('ecosystem.html');
    expect(html).to.include('id="wd-eco-table"');
    expect(html).to.include('id="wd-eco-search"');
    expect(html).to.include('id="wd-eco-official"');
  });

  it('renders editor.html with minimal layout, draggable divider, bottom-right menu, and preserved NW.js dialogs', () => {
    const html = read('editor.html');
    expect(html).to.not.include('<header');
    expect(html).to.not.include('<footer');
    expect(html).to.include('id="wd-divider"');
    expect(html).to.include('id="Menu"');
    expect(html).to.include('id="menux"');
    expect(html).to.include('id="InputJSON_0"');
    expect(html).to.include('id="WaveDrom_Display_0"');
    expect(html).to.include('id="SVGScroll"');
    expect(html).to.include('id="fileDialogLoad"');
    expect(html).to.include('id="fileDialogSave"');
    expect(html).to.include('id="fileDialogSVG"');
    expect(html).to.include('id="fileDialogPNG"');
    expect(html).to.include('assets/js/editor.js');
  });

  it('renders privacy/index.html', () => {
    const html = read('privacy/index.html');
    expect(html).to.include('Privacy Policy');
    expect(html).to.include('WaveDrom Chrome extension');
  });
});
