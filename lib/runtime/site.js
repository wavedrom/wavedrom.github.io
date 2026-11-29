'use strict';

// Browser runtime for wavedrom.com pages (landing, tutorial, tutorial2, ecosystem, privacy).
// Renders WaveDrom (signal, reg) and logidrom (assign) SVGs in isolated shadow roots.
// Mounts CodeMirror 5 eagerly on hero/featured editors and lazily on click/focus elsewhere.

const onml = require('onml');
const logidrom = require('logidrom');
const CodeMirror = require('codemirror');
require('codemirror/mode/javascript/javascript.js');
require('codemirror/addon/edit/matchbrackets.js');

const samples = require('../samples.js');
const {initConsent} = require('./ga4.js');

const THEME_KEY = 'wavedrom-ds-theme';
const THEMES = ['auto', 'light', 'dark'];

const root = document.documentElement;
const query = new URLSearchParams(location.search);
const darkMq = window.matchMedia('(prefers-color-scheme: dark)');

const store = {
  get: k => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, val) => {
    try {
      (val === null) ? localStorage.removeItem(k) : localStorage.setItem(k, val);
    } catch {
      // storage disabled
    }
  }
};

const currentMode = () => root.dataset.theme || 'auto';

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

const skinName = () => getComputedStyle(root).getPropertyValue('--skin').trim() || 'default';

// Live source state map populated from samples.ALL
const liveSources = Object.assign({}, samples.ALL);

const setStatus = (id, ok, text) => {
  const el = document.querySelector('[data-readout="' + id + '"]');
  if (!el) {
    return;
  }
  el.classList.toggle('is-error', !ok);
  const valEl = el.querySelector('.ds-readout-v');
  if (valEl) {
    valEl.textContent = text;
  }
};

const SHADOW_CSS = ':host{display:block}' +
  'svg{display:block;max-width:100%;height:auto;margin:0 auto}' +
  '[id^=waves_]>rect:first-of-type{fill:var(--color-diagram-paper) !important}' +
  '[id^=waves_] path[style*="stroke:#000"],[id^=wavegaps_] line[style*="stroke:#000"],[id^=wavegaps_] path[style*="stroke:#000"]{stroke:var(--color-signal) !important}' +
  '[id^=wavegaps_] rect[style*="fill:#ffffffcc"]{fill:var(--color-diagram-paper) !important;fill-opacity:0.85}' +
  '.err{margin:0;color:var(--color-status-error);font-family:var(--font-family-mono);font-size:var(--font-size-sm)}';

const mountShadow = (el, node) => {
  const shadow = el.shadowRoot || el.attachShadow({mode: 'open'});
  const style = document.createElement('style');
  style.textContent = SHADOW_CSS;
  shadow.replaceChildren(style, node);
};

const fromHtml = html => {
  const t = document.createElement('template');
  t.innerHTML = html;
  return t.content;
};

const renderWave = (index, obj) => {
  const tmp = document.createElement('div');
  tmp.id = 'wd-tmp-' + index;
  tmp.hidden = true;
  document.body.append(tmp);
  try {
    window.WaveDrom.RenderWaveForm(index, obj, 'wd-tmp-');
    return fromHtml(tmp.innerHTML);
  } finally {
    tmp.remove();
  }
};

const errorNode = text => Object.assign(document.createElement('p'), {className: 'err', textContent: text});

const renderOne = (el, index) => {
  const id = el.dataset.diagram;
  const src = liveSources[id];
  if (src === undefined) {
    return;
  }
  let obj;
  try {
    obj = samples.evaluate(src);
  } catch (err) {
    setStatus(id, false, err.name);
    return;
  }
  try {
    if (obj.assign) {
      obj.config = Object.assign({skin: skinName()}, obj.config);
      mountShadow(el, fromHtml(onml.stringify(logidrom.renderAssign(0, obj))));
    } else if (window.WaveDrom && window.WaveDrom.RenderWaveForm) {
      if (obj.signal || obj.reg) {
        obj.config = Object.assign({skin: skinName()}, obj.config);
      }
      mountShadow(el, renderWave(index, obj));
    } else {
      mountShadow(el, errorNode('wavedrom.min.js not loaded'));
    }
    setStatus(id, true, 'ok');
  } catch (err) {
    mountShadow(el, errorNode(String(err)));
    setStatus(id, false, 'render');
  }
};

// Zelenograd 24px square drafting grid snapping
const snapSquareGrid = () => {
  const page = document.querySelector('.ds-page[data-proto="zelenograd"]');
  if (!page) {
    return;
  }
  const U = parseFloat(getComputedStyle(root).getPropertyValue('--u')) || 24;
  const ceilU = px => Math.ceil((px - 0.5) / U) * U;

  const wEls = page.querySelectorAll('.ds-btn, .ds-tab, .ds-badge');
  wEls.forEach(el => {
    el.style.width = '';
  });
  wEls.forEach(el => {
    const w = el.getBoundingClientRect().width;
    if (w > 0) {
      el.style.width = ceilU(w) + 'px';
    }
  });

  const boxEls = page.querySelectorAll('.ds-section-head, .ds-panel, .ds-card, .ds-prose, .ds-meta dl, .wd-spec-list');
  const zoneEls = page.querySelectorAll('.ds-header, .ds-hero, .ds-section, .ds-footer');
  boxEls.forEach(el => {
    el.style.minHeight = '';
  });
  zoneEls.forEach(el => {
    el.style.minHeight = '';
  });

  zoneEls.forEach(zone => {
    zone.querySelectorAll('.ds-section-head, .ds-card, .ds-prose, .ds-meta dl, .wd-spec-list').forEach(el => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) {
        el.style.minHeight = ceilU(h) + 'px';
      }
    });
    zone.querySelectorAll('.ds-editor').forEach(ed => {
      const src = ed.querySelector('.ds-editor-src');
      const out = ed.querySelector('.ds-editor-out');
      if (!src || !out) {
        return;
      }
      const sr = src.getBoundingClientRect();
      const or = out.getBoundingClientRect();
      if (Math.abs(sr.top - or.top) < 2) {
        const rowH = ceilU(Math.max(sr.height, or.height));
        src.style.minHeight = rowH + 'px';
        out.style.minHeight = rowH + 'px';
      } else {
        src.style.minHeight = ceilU(sr.height) + 'px';
        out.style.minHeight = ceilU(or.height) + 'px';
      }
    });
    const zh = zone.getBoundingClientRect().height;
    if (zh > 0) {
      zone.style.minHeight = ceilU(zh) + 'px';
    }
  });
};

const snapEditor = ed => {
  const U = parseFloat(getComputedStyle(root).getPropertyValue('--u')) || 24;
  const ceilU = px => Math.ceil((px - 0.5) / U) * U;
  const src = ed.querySelector('.ds-editor-src');
  const out = ed.querySelector('.ds-editor-out');
  if (!src || !out) {
    return;
  }
  const sx = window.scrollX;
  const sy = window.scrollY;
  const zone = ed.closest('.ds-section');
  src.style.minHeight = '';
  out.style.minHeight = '';
  if (zone) {
    zone.style.minHeight = '';
  }
  const sr = src.getBoundingClientRect();
  const or = out.getBoundingClientRect();
  if (Math.abs(sr.top - or.top) < 2) {
    const rowH = ceilU(Math.max(sr.height, or.height));
    src.style.minHeight = rowH + 'px';
    out.style.minHeight = rowH + 'px';
  } else {
    src.style.minHeight = ceilU(sr.height) + 'px';
    out.style.minHeight = ceilU(or.height) + 'px';
  }
  if (zone) {
    const zh = zone.getBoundingClientRect().height;
    if (zh > 0) {
      zone.style.minHeight = ceilU(zh) + 'px';
    }
  }
  if (window.scrollX !== sx || window.scrollY !== sy) {
    window.scrollTo(sx, sy);
  }
};

const renderAll = () => {
  document.querySelectorAll('[data-diagram]').forEach(renderOne);
  snapSquareGrid();
};

const renderDiagramById = id => {
  const all = [...document.querySelectorAll('[data-diagram]')];
  const el = all.find(node => node.dataset.diagram === id);
  if (el) {
    renderOne(el, all.indexOf(el));
    const ed = el.closest('.ds-editor');
    if (ed) {
      snapEditor(ed);
    }
  }
};

const mountEditor = host => {
  if (host.classList.contains('is-mounted')) {
    return;
  }
  const id = host.dataset.editor;
  if (liveSources[id] === undefined) {
    return;
  }
  host.classList.add('is-mounted');
  host.innerHTML = '';
  const cm = CodeMirror(host, {
    value: liveSources[id],
    mode: {name: 'javascript'},
    lineNumbers: true,
    tabSize: 2,
    indentUnit: 2,
    viewportMargin: Infinity,
    matchBrackets: true
  });
  const figure = host.closest('[data-live]');
  const openLink = figure ? figure.querySelector('.wd-open-link') : null;
  cm.on('changes', () => {
    const val = cm.getValue();
    liveSources[id] = val;
    if (openLink) {
      openLink.href = samples.editorUrl(val);
    }
    renderDiagramById(id);
  });
};

const initEditors = () => {
  document.querySelectorAll('[data-editor]').forEach(mountEditor);
};

const initThemeToggle = () => {
  const btn = document.querySelector('[data-action=theme]');
  if (!btn) {
    return;
  }
  btn.addEventListener('click', () => {
    const next = THEMES[(THEMES.indexOf(currentMode()) + 1) % THEMES.length];
    applyTheme(next);
    store.set(THEME_KEY, (next === 'auto') ? null : next);
    renderAll();
  });
};

// Ecosystem filterable table (ecosystem.html)
const initEcosystemFilter = () => {
  const table = document.getElementById('wd-eco-table');
  if (!table) {
    return;
  }
  const rows = [...table.querySelectorAll('.wd-eco-row')];
  const tabs = [...document.querySelectorAll('[data-eco-cats] .ds-tab')];
  const search = document.getElementById('wd-eco-search');
  const officialCb = document.getElementById('wd-eco-official');
  const countEl = document.getElementById('wd-eco-count');

  let activeCat = 'All';

  const applyFilter = () => {
    const q = (search ? search.value : '').trim().toLowerCase();
    const onlyOfficial = Boolean(officialCb && officialCb.checked);
    let shown = 0;
    for (const row of rows) {
      const matchCat = (activeCat === 'All') || (row.dataset.cat === activeCat);
      const matchOff = !onlyOfficial || (row.dataset.official === '1');
      const matchQ = !q || (row.dataset.search || '').includes(q);
      const visible = matchCat && matchOff && matchQ;
      row.hidden = !visible;
      if (visible) {
        shown++;
      }
    }
    if (countEl) {
      countEl.textContent = shown + ' / ' + rows.length + ' shown';
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeCat = tab.dataset.cat || 'All';
      tabs.forEach(t => {
        const sel = (t === tab);
        t.classList.toggle('is-selected', sel);
        t.setAttribute('aria-selected', String(sel));
      });
      applyFilter();
    });
  });
  if (search) {
    search.addEventListener('input', applyFilter);
  }
  if (officialCb) {
    officialCb.addEventListener('change', applyFilter);
  }
};

const initPrint = () => {
  let saved;
  window.addEventListener('beforeprint', () => {
    saved = currentMode();
    applyTheme('light');
    renderAll();
  });
  window.addEventListener('afterprint', () => {
    applyTheme(saved);
    renderAll();
  });
};

const init = () => {
  applyTheme(query.get('theme') || store.get(THEME_KEY) || 'auto');
  initThemeToggle();
  initEcosystemFilter();
  initConsent();
  initPrint();
  initEditors();
  darkMq.addEventListener('change', () => {
    if (currentMode() === 'auto') {
      renderAll();
    }
  });
  renderAll();
  window.addEventListener('resize', snapSquareGrid);
  requestAnimationFrame(snapSquareGrid);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(snapSquareGrid);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
