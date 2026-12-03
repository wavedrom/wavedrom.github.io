#!/usr/bin/env node
'use strict';

// Static site build script for wavedrom.com (../wavedrom.github.io).
//   node bin/build.js [--dev]

const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const siteStyles = require('../lib/styles.js');
const landing = require('../lib/pages/landing.js');
const tutorial = require('../lib/pages/tutorial.js');
const tutorialReg = require('../lib/pages/tutorial-reg.js');
const tutorial2 = require('../lib/pages/tutorial2.js');
const ecosystemPage = require('../lib/pages/ecosystem.js');
const editorPage = require('../lib/pages/editor-page.js');
const privacyPage = require('../lib/pages/privacy.js');

const root = path.resolve(__dirname, '..');
const dsDist = path.join(root, 'design-system');
const hasDesignSystem = fs.existsSync(dsDist);
const dsFonts = hasDesignSystem ? path.resolve(fs.realpathSync(dsDist), '..', 'fonts') : null;
const siblings = path.resolve(root, '..');
const dev = process.argv.includes('--dev');

const out = msg => process.stdout.write(msg + '\n');

const ensureDir = dir => fs.mkdirSync(dir, {recursive: true});

const copyDesignSystem = () => {
  const cssDir = path.join(root, 'assets', 'css');
  const fontsDir = path.join(root, 'assets', 'fonts');
  ensureDir(cssDir);
  ensureDir(fontsDir);

  if (hasDesignSystem) {
    for (const file of ['zelenograd.css', 'zelenograd.style.css', 'zelenograd-fonts.css']) {
      fs.copyFileSync(path.join(dsDist, file), path.join(cssDir, file));
    }

    // Copy only font files referenced by zelenograd-fonts.css
    const fontsCss = fs.readFileSync(path.join(cssDir, 'zelenograd-fonts.css'), 'utf8');
    const refs = new Set();
    for (const m of fontsCss.matchAll(/url\("\.\.\/fonts\/([^"]+)"\)/g)) {
      refs.add(m[1]);
    }
    for (const fontFile of refs) {
      fs.copyFileSync(path.join(dsFonts, fontFile), path.join(fontsDir, fontFile));
    }
  }

  // Copy CodeMirror 5 base CSS from npm
  const cmPkgDir = path.dirname(require.resolve('codemirror/package.json', {paths: [root]}));
  fs.copyFileSync(path.join(cmPkgDir, 'lib', 'codemirror.css'), path.join(cssDir, 'codemirror.css'));

  // Write compiled site-specific CSS
  fs.writeFileSync(path.join(cssDir, 'site.css'), siteStyles.css());

  // Sync verification screenshots/GIFs from sibling repos when available
  ensureDir(path.join(root, 'images'));
  const mediaSync = [
    [path.join(siblings, 'vcdrom2', 'app', 'assets', 'logo-128.png'), 'vcdrom-logo.png'],
    [path.join(siblings, 'rtlviz', 'assets', 'rtlviz-logo-128.png'), 'rtlviz-logo.png'],
    [path.join(siblings, 'vcdrom2', 'vsix', 'assets', 'screenshot.gif'), 'vcdrom-vscode.gif'],
    [path.join(siblings, 'rtlviz', 'assets', 'rtlviz-screenshot.gif'), 'rtlviz-screenshot.gif']
  ];
  for (const [srcFile, destName] of mediaSync) {
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(root, 'images', destName));
    }
  }
};

const copyWaveDrom = () => {
  const wdDir = path.dirname(require.resolve('wavedrom/package.json', {paths: [root]}));
  fs.copyFileSync(path.join(wdDir, 'wavedrom.min.js'), path.join(root, 'wavedrom.min.js'));
  const skinsDir = path.join(root, 'skins');
  ensureDir(skinsDir);
  for (const file of fs.readdirSync(path.join(wdDir, 'skins'))) {
    if (file.endsWith('.js')) {
      fs.copyFileSync(path.join(wdDir, 'skins', file), path.join(skinsDir, file));
    }
  }
};

const bundleJs = async () => {
  const jsDir = path.join(root, 'assets', 'js');
  ensureDir(jsDir);
  const common = {
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: !dev,
    sourcemap: dev ? 'inline' : false,
    logLevel: 'warning',
    absWorkingDir: root
  };

  await Promise.all([
    esbuild.build({
      ...common,
      entryPoints: [path.join(root, 'lib', 'runtime', 'site.js')],
      outfile: path.join(jsDir, 'site.js')
    }),
    esbuild.build({
      ...common,
      entryPoints: [path.join(root, 'lib', 'runtime', 'editor.js')],
      outfile: path.join(jsDir, 'editor.js')
    }),
    // Sandbox worker (docs/sandbox.md): WaveJSON eval + render, loaded as text into a blob: Worker
    esbuild.build({
      ...common,
      entryPoints: [path.join(root, 'lib', 'runtime', 'wd-worker.js')],
      outfile: path.join(jsDir, 'wd-worker.js')
    })
  ]);
};

const writePages = () => {
  const ecosystemItems = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ecosystem.json'), 'utf8'));
  const pages = [
    ['index.html', landing.render()],
    ['editor.html', editorPage.render()],
    ['tutorial.html', tutorial.render()],
    ['tutorial-reg.html', tutorialReg.render()],
    ['tutorial2.html', tutorial2.render()],
    ['ecosystem.html', ecosystemPage.render(ecosystemItems)],
    ['privacy/index.html', privacyPage.render()]
  ];
  for (const [rel, html] of pages) {
    const dest = path.join(root, rel);
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
    out('built ' + rel);
  }
};

const main = async () => {
  copyDesignSystem();
  copyWaveDrom();
  await bundleJs();
  writePages();
  out('build complete' + (dev ? ' (dev)' : ''));
};

if (require.main === module) {
  main().catch(err => {
    process.stderr.write(err.stack + '\n');
    process.exitCode = 1;
  });
}

module.exports = {main};
