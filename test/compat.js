'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {expect} = require('chai');

const root = path.resolve(__dirname, '..');

describe('P1 compatibility checklist', () => {
  it('preserves required URLs and static assets', () => {
    const required = [
      'CNAME',
      'index.html',
      'editor.html',
      'tutorial.html',
      'tutorial-reg.html',
      'tutorial2.html',
      'ecosystem.html',
      'manifest.json',
      'service-worker.js',
      'wavedrom.min.js',
      'skins/default.js',
      'skins/dark.js',
      'schema/wavedrom.json',
      'privacy/chrome-extension.md',
      'privacy/index.html',
      'images/SNUG2016_WaveDrom.pdf',
      'images/vcdrom-logo.png',
      'images/rtlviz-logo.png',
      'images/vcdrom-vscode.gif',
      'images/rtlviz-screenshot.gif',
      'assets/js/site.js',
      'assets/js/editor.js',
      'assets/css/zelenograd.css',
      'assets/css/site.css'
    ];
    for (const rel of required) {
      expect(fs.existsSync(path.join(root, rel)), 'missing ' + rel).to.equal(true);
    }
  });

  it('removes deprecated impress.html and vendored legacy scripts', () => {
    for (const old of ['impress.html', 'impress', 'scripts', 'tutorial.css']) {
      expect(fs.existsSync(path.join(root, old)), 'should be removed: ' + old).to.equal(false);
    }
  });

  it('keeps PWA manifest start_url as ./editor.html', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
    expect(manifest.start_url).to.equal('./editor.html');
  });

  it('versions service-worker.js cache for clean updates', () => {
    const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
    expect(sw).to.match(/CACHE_NAME\s*=\s*'wavedrom-v\d+\.\d+\.\d+(-\d+)?'/);
    expect(sw).to.include('caches.delete');
  });

  it('keeps NW.js WaveDromEditor/package.json pointing to editor.html', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'WaveDromEditor/package.json'), 'utf8'));
    expect(pkg.main).to.equal('editor.html');
  });
});
