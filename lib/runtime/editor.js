'use strict';

// Standalone WaveDrom Editor runtime (editor.html).
// Minimal full-viewport split layout (no header/footer), bottom-right hamburger menu,
// mouse & touch draggable/rotatable divider, URL query (?encodedJSON), localStorage.waveform,
// Ctrl+S / Ctrl+O shortcuts, File System Access API, NW.js desktop support, and PWA SW.

const CodeMirror = require('codemirror');
require('codemirror/mode/javascript/javascript.js');
require('codemirror/addon/edit/matchbrackets.js');
require('codemirror/addon/edit/closebrackets.js');
const {initConsent} = require('./ga4.js');

const THEME_KEY = 'wavedrom-ds-theme';
const SPLIT_KEY = 'drom.editor.split';
const THEMES = ['auto', 'light', 'dark'];
const DEFAULT_WAVE = '{signal: [\n' +
  '  {name: \'clk\', wave: \'p.....|...\'},\n' +
  '  {name: \'dat\', wave: \'x.345x|=.x\', data: [\'head\', \'body\', \'tail\', \'data\']},\n' +
  '  {name: \'req\', wave: \'0.1..0|1.0\'},\n' +
  '  {},\n' +
  '  {name: \'ack\', wave: \'1.....|01.\'}\n' +
  ']}\n';

const root = document.documentElement;
const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
const isNW = () => (typeof process === 'object' && process.versions && Boolean(process.versions.nw));
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const currentMode = () => root.dataset.theme || 'auto';
const skinName = () => getComputedStyle(root).getPropertyValue('--skin').trim() || 'default';

const applyTheme = mode => {
  if (mode === 'light' || mode === 'dark') {
    root.dataset.theme = mode;
  } else {
    delete root.dataset.theme;
  }
  const label = document.querySelector('.ds-theme-label');
  if (label) {
    label.textContent = 'Theme: ' + ((mode === 'light' || mode === 'dark') ? mode : 'auto');
  }
};

const ring = (name, inc, size, init) => {
  let res = parseInt(localStorage[name], 10);
  if (Number.isFinite(res)) {
    res = ((res + inc) % size + size) % size;
  } else {
    res = init;
  }
  localStorage[name] = String(res);
  return res;
};

const readSplit = () => {
  const saved = parseFloat(localStorage.getItem(SPLIT_KEY));
  if (Number.isFinite(saved)) {
    return clamp(saved, 15, 85);
  }
  const per = parseInt(localStorage['drom.editor.per'], 10);
  return Number.isFinite(per) ? clamp((per + 2) * 10, 20, 80) : 50;
};

const applyLayout = (rot, splitPct) => {
  const ws = document.getElementById('content');
  const txt = document.getElementById('TXT');
  const svg = document.getElementById('SVG');
  const divider = document.getElementById('wd-divider');
  if (!ws || !txt || !svg) {
    return;
  }
  ws.dataset.rot = String(rot);
  const pct = clamp(splitPct, 15, 85);
  txt.style.flex = '0 0 ' + pct + '%';
  svg.style.flex = '1 1 auto';
  if (divider) {
    divider.setAttribute('aria-orientation', (rot === 0 || rot === 2) ? 'horizontal' : 'vertical');
  }
  if (window.WaveDrom && window.WaveDrom.cm) {
    window.WaveDrom.cm.refresh();
  }
  if (window.WaveDrom && window.WaveDrom.EditorRefresh) {
    window.WaveDrom.EditorRefresh();
  }
};

const editorState = op => {
  const drot = (op && op.rot) ? Number(op.rot) : 0;
  const dper = (op && op.per) ? Number(op.per) : 0;
  const rot = ring('drom.editor.rot', drot, 4, 0);
  let splitPct = readSplit();
  if (dper !== 0) {
    const per = ring('drom.editor.per', dper, 7, 3);
    splitPct = (per + 2) * 10;
    localStorage.setItem(SPLIT_KEY, String(splitPct));
  }
  applyLayout(rot, splitPct);
};

const initDivider = () => {
  const divider = document.getElementById('wd-divider');
  const ws = document.getElementById('content');
  if (!divider || !ws) {
    return;
  }

  let dragging = false;

  const updateFromPointer = ev => {
    const rect = ws.getBoundingClientRect();
    const rot = Number(ws.dataset.rot || 0);
    let pct;
    if (rot === 0) { // TXT top, SVG bottom
      pct = ((ev.clientY - rect.top) / rect.height) * 100;
    } else if (rot === 2) { // SVG top, TXT bottom
      pct = ((rect.bottom - ev.clientY) / rect.height) * 100;
    } else if (rot === 3) { // TXT left, SVG right
      pct = ((ev.clientX - rect.left) / rect.width) * 100;
    } else { // rot === 1: SVG left, TXT right
      pct = ((rect.right - ev.clientX) / rect.width) * 100;
    }
    const clamped = clamp(pct, 15, 85);
    localStorage.setItem(SPLIT_KEY, String(Math.round(clamped * 10) / 10));
    applyLayout(rot, clamped);
  };

  divider.addEventListener('pointerdown', ev => {
    if (ev.target.closest('.wd-ed-rot-grip')) {
      return;
    }
    dragging = true;
    divider.classList.add('is-dragging');
    divider.setPointerCapture(ev.pointerId);
    updateFromPointer(ev);
  });

  divider.addEventListener('pointermove', ev => {
    if (!dragging) {
      return;
    }
    updateFromPointer(ev);
  });

  const endDrag = ev => {
    if (!dragging) {
      return;
    }
    dragging = false;
    divider.classList.remove('is-dragging');
    if (divider.hasPointerCapture(ev.pointerId)) {
      divider.releasePointerCapture(ev.pointerId);
    }
  };

  divider.addEventListener('pointerup', endDrag);
  divider.addEventListener('pointercancel', endDrag);

  // Keyboard resize on focused divider
  divider.addEventListener('keydown', ev => {
    const step = (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') ? -5
      : ((ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 5 : 0);
    if (!step) {
      return;
    }
    ev.preventDefault();
    const rot = Number(ws.dataset.rot || 0);
    const next = clamp(readSplit() + step, 15, 85);
    localStorage.setItem(SPLIT_KEY, String(next));
    applyLayout(rot, next);
  });
};

const serializeSVG = () => {
  const svg = document.querySelector('#WaveDrom_Display_0 svg') || document.getElementsByTagName('svg')[0];
  if (!svg) {
    return '';
  }
  const ser = new XMLSerializer();
  return '<?xml version="1.0" standalone="no"?>\n' +
    '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n' +
    '<!-- Created with WaveDrom -->\n' +
    ser.serializeToString(svg);
};

const renderPngDataUrl = () => new Promise((resolve, reject) => {
  const svgBody = serializeSVG();
  if (!svgBody) {
    reject(new Error('No SVG rendered'));
    return;
  }
  const img = new Image();
  const canvas = document.createElement('canvas');
  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    resolve(canvas.toDataURL('image/png'));
  };
  img.onerror = () => reject(new Error('Failed to rasterize SVG'));
  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgBody)));
});

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const nwDialog = (selector, onChoose) => {
  const chooser = document.querySelector(selector);
  if (!chooser) {
    return;
  }
  const handler = () => {
    const filename = chooser.value;
    chooser.value = '';
    if (filename) {
      onChoose(filename);
    }
  };
  chooser.addEventListener('change', handler, {once: true});
  chooser.click();
};

const handleNwCli = (textarea, fallback) => {
  if (!isNW()) {
    return {val: fallback, done: false};
  }
  try {
    const gui = window.require('nw.gui');
    const fs = window.require('fs');
    const path = window.require('path');
    const args = gui.App.argv;
    if (args[0] !== 'source' || !args[1]) {
      return {val: fallback, done: false};
    }
    const val = fs.readFileSync(path.resolve(process.env.PWD, args[1]), 'utf8');
    localStorage.waveform = val;
    if (!args[2] || !args[3]) {
      return {val, done: false};
    }
    textarea.value = val;
    window.WaveDrom.EditorRefresh();
    if (args[2] === 'svg') {
      fs.writeFileSync(path.resolve(process.env.PWD, args[3]), serializeSVG(), 'utf8');
      gui.App.quit();
      return {val, done: true};
    }
    if (args[2] === 'png') {
      renderPngDataUrl().then(uri => {
        const b64 = uri.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(path.resolve(process.env.PWD, args[3]), Buffer.from(b64, 'base64'));
        gui.App.quit();
      });
      return {val, done: true};
    }
    return {val, done: false};
  } catch {
    return {val: fallback, done: false};
  }
};

const initMenu = () => {
  const btn = document.getElementById('Menu');
  const menu = document.getElementById('menux');
  if (!btn || !menu) {
    return () => {};
  }
  const close = () => {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', ev => {
    ev.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', ev => {
    if (!menu.hidden && !menu.contains(ev.target) && ev.target !== btn) {
      close();
    }
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && !menu.hidden) {
      close();
    }
  });
  return close;
};

const initEditor = () => {
  const textarea = document.getElementById('InputJSON_0');
  if (!textarea) {
    return;
  }

  let initialVal = localStorage.waveform;
  if (!initialVal) {
    initialVal = DEFAULT_WAVE;
    localStorage.waveform = initialVal;
  }

  const nw = handleNwCli(textarea, initialVal);
  if (nw.done) {
    return;
  }
  initialVal = nw.val;

  if (document.location.search) {
    try {
      initialVal = decodeURIComponent(window.location.search.slice(1));
    } catch {
      // keep fallback
    }
  }

  textarea.value = initialVal;

  const cm = CodeMirror.fromTextArea(textarea, {
    lineNumbers: true,
    mode: {name: 'javascript', json: true},
    matchBrackets: true,
    autoCloseBrackets: true,
    tabSize: 2,
    indentUnit: 2,
    autofocus: true
  });

  const refreshDiagram = () => {
    const v = cm.getValue();
    textarea.value = v;
    const scroller = document.getElementById('SVGScroll');
    const st = scroller ? {left: scroller.scrollLeft, top: scroller.scrollTop} : null;
    try {
      if (window.WaveDrom && window.WaveDrom.eva && window.WaveDrom.RenderWaveForm) {
        const obj = window.WaveDrom.eva('InputJSON_0');
        if (obj && typeof obj === 'object' && (!obj.config || !obj.config.skin)) {
          obj.config = Object.assign({skin: skinName()}, obj.config);
        }
        window.WaveDrom.RenderWaveForm(0, obj, 'WaveDrom_Display_');
      } else if (window.WaveDrom && window.WaveDrom.EditorRefresh) {
        window.WaveDrom.EditorRefresh();
      }
    } catch {
      // WaveDrom shows syntax error inline
    }
    if (scroller && st) {
      scroller.scrollTop = st.top;
      scroller.scrollLeft = st.left;
    }
    localStorage.waveform = v;
  };

  let timer = null;
  cm.on('change', () => {
    clearTimeout(timer);
    timer = setTimeout(refreshDiagram, 250);
  });

  const loadJSON = async () => {
    if (isNW()) {
      const fs = window.require('fs');
      nwDialog('#fileDialogLoad', filename => {
        fs.readFile(filename, 'utf8', (err, data) => {
          if (!err) {
            cm.setValue(data);
          }
        });
      });
      return;
    }
    if (window.showOpenFilePicker) {
      try {
        const [fh] = await window.showOpenFilePicker({
          types: [{description: 'WaveJSON', accept: {'application/json': ['.json', '.json5', '.js']}}]
        });
        const file = await fh.getFile();
        cm.setValue(await file.text());
      } catch {
        // user cancelled
      }
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.json5,.js,text/*';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (file) {
        file.text().then(text => cm.setValue(text));
      }
    };
    input.click();
  };

  const saveJSON = async () => {
    const content = cm.getValue();
    if (isNW()) {
      const fs = window.require('fs');
      nwDialog('#fileDialogSave', filename => {
        fs.writeFile(filename, content, () => {});
      });
      return;
    }
    if (window.showSaveFilePicker) {
      try {
        const fh = await window.showSaveFilePicker({
          suggestedName: 'wavedrom.json',
          types: [{description: 'WaveJSON', accept: {'application/json': ['.json', '.json5', '.js']}}]
        });
        const w = await fh.createWritable();
        await w.write(content);
        await w.close();
      } catch {
        // user cancelled
      }
      return;
    }
    downloadBlob(new Blob([content], {type: 'application/json'}), 'wavedrom.json');
  };

  const saveSVG = async () => {
    const svg = serializeSVG();
    if (isNW()) {
      const fs = window.require('fs');
      nwDialog('#fileDialogSVG', filename => {
        fs.writeFile(filename, svg, () => {});
      });
      return;
    }
    if (window.showSaveFilePicker) {
      try {
        const fh = await window.showSaveFilePicker({
          suggestedName: 'wavedrom.svg',
          types: [{description: 'SVG image', accept: {'image/svg+xml': ['.svg']}}]
        });
        const w = await fh.createWritable();
        await w.write(svg);
        await w.close();
      } catch {
        // user cancelled
      }
      return;
    }
    downloadBlob(new Blob([svg], {type: 'image/svg+xml'}), 'wavedrom.svg');
  };

  const savePNG = async () => {
    const dataUrl = await renderPngDataUrl();
    if (isNW()) {
      const fs = window.require('fs');
      nwDialog('#fileDialogPNG', filename => {
        const b64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFile(filename, Buffer.from(b64, 'base64'), () => {});
      });
      return;
    }
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    if (window.showSaveFilePicker) {
      try {
        const fh = await window.showSaveFilePicker({
          suggestedName: 'wavedrom.png',
          types: [{description: 'PNG image', accept: {'image/png': ['.png']}}]
        });
        const w = await fh.createWritable();
        await w.write(blob);
        await w.close();
      } catch {
        // user cancelled
      }
      return;
    }
    downloadBlob(blob, 'wavedrom.png');
  };

  const setFullURL = () => {
    const encoded = encodeURIComponent(cm.getValue());
    history.replaceState(null, '', '?' + encoded);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).catch(() => {});
    }
  };

  const closeMenu = initMenu();

  const actions = {
    load: () => { closeMenu(); loadJSON(); },
    'save-json': () => { closeMenu(); saveJSON(); },
    'save-svg': () => { closeMenu(); saveSVG(); },
    'save-png': () => { closeMenu(); savePNG(); },
    rotate: () => { closeMenu(); editorState({rot: 1}); },
    prop: () => { closeMenu(); editorState({per: 1}); },
    url: () => { closeMenu(); setFullURL(); }
  };

  document.querySelectorAll('[data-ed]').forEach(btn => {
    const fn = actions[btn.dataset.ed];
    if (fn) {
      btn.addEventListener('click', fn);
    }
  });

  const themeBtn = document.querySelector('[data-action=theme]');
  applyTheme(localStorage.getItem(THEME_KEY) || 'auto');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = THEMES[(THEMES.indexOf(currentMode()) + 1) % THEMES.length];
      applyTheme(next);
      if (next === 'auto') {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, next);
      }
      refreshDiagram();
    });
  }
  darkMq.addEventListener('change', () => {
    if (currentMode() === 'auto') {
      refreshDiagram();
    }
  });

  document.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') {
      ev.preventDefault();
      saveJSON();
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'o') {
      ev.preventDefault();
      loadJSON();
    }
  });

  const verEl = document.getElementById('version');
  if (verEl && window.WaveDrom && window.WaveDrom.version) {
    verEl.textContent = 'v' + window.WaveDrom.version;
  }

  if (window.WaveDrom) {
    window.WaveDrom.cm = cm;
    window.WaveDrom.editorState = editorState;
    window.WaveDrom.loadJSON = loadJSON;
    window.WaveDrom.saveJSON = saveJSON;
    window.WaveDrom.saveSVG = saveSVG;
    window.WaveDrom.savePNG = savePNG;
    window.WaveDrom.setFullURL = setFullURL;
  }

  initDivider();
  editorState();
  refreshDiagram();

  if (!isNW()) {
    initConsent();
  }

  if ('serviceWorker' in navigator && !isNW()) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEditor);
} else {
  initEditor();
}
