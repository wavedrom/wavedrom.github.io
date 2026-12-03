'use strict';

// Pure (DOM-free) WaveJSON evaluation + rendering, used inside the sandbox worker.
// See docs/sandbox.md. No access to window/document/WaveDrom by design.

const wavedrom = require('wavedrom');

const skins = Object.assign({},
  require('wavedrom/skins/default.js'),
  require('wavedrom/skins/dark.js'),
  require('wavedrom/skins/narrow.js'),
  require('wavedrom/skins/narrower.js'),
  require('wavedrom/skins/narrowerer.js'),
  require('wavedrom/skins/lowkey.js')
);

// Safe helper subset exposed to WaveJSON programs as `_`.
// Pure data utilities only (no _.template, no function/runtime helpers).
const helpers = Object.freeze({
  range: require('lodash/range'),
  rangeRight: require('lodash/rangeRight'),
  times: require('lodash/times'),
  chunk: require('lodash/chunk'),
  zip: require('lodash/zip'),
  zipWith: require('lodash/zipWith'),
  unzip: require('lodash/unzip'),
  flatten: require('lodash/flatten'),
  flattenDeep: require('lodash/flattenDeep'),
  fill: require('lodash/fill'),
  repeat: require('lodash/repeat'),
  pad: require('lodash/pad'),
  padStart: require('lodash/padStart'),
  padEnd: require('lodash/padEnd'),
  sum: require('lodash/sum'),
  uniq: require('lodash/uniq'),
  compact: require('lodash/compact'),
  groupBy: require('lodash/groupBy'),
  keyBy: require('lodash/keyBy'),
  mapValues: require('lodash/mapValues'),
  merge: require('lodash/merge'),
  cloneDeep: require('lodash/cloneDeep'),
  sortBy: require('lodash/sortBy'),
  take: require('lodash/take'),
  takeRight: require('lodash/takeRight'),
  drop: require('lodash/drop'),
  dropRight: require('lodash/dropRight'),
  head: require('lodash/head'),
  last: require('lodash/last'),
  clamp: require('lodash/clamp'),
  random: require('lodash/random'),
  shuffle: require('lodash/shuffle'),
  sample: require('lodash/sample')
});

const erra = e => ({signal: [{name: ['tspan', ['tspan', {class: 'error h5'}, 'Error: '], String(e && e.message)]}]});

// wavedrom >= 3.11: DOM-free evaluation (Function, named context bindings)
const evaSource = wavedrom.evaSource;

// Result must be pure data: reject functions / class instances early with a clear message.
const assertPlain = (val, depth = 0) => {
  if (depth > 200) {
    throw new Error('[Semantic]: WaveJSON nesting too deep');
  }
  const t = typeof val;
  if (t === 'function' || t === 'symbol' || t === 'bigint') {
    throw new Error('[Semantic]: WaveJSON must be pure data (found ' + t + ')');
  }
  if (val && t === 'object') {
    const proto = Object.getPrototypeOf(val);
    if (!Array.isArray(val) && proto !== Object.prototype && proto !== null) {
      throw new Error('[Semantic]: WaveJSON must be pure data (found ' + (val.constructor && val.constructor.name) + ')');
    }
    for (const key of Object.keys(val)) {
      assertPlain(val[key], depth + 1);
    }
  }
};

const renderTree = (src, skin) => {
  let obj = evaSource(src, {_: helpers});
  try {
    assertPlain(obj);
  } catch (err) {
    obj = erra(err);
  }
  if ((obj.signal || obj.reg) && (!obj.config || !obj.config.skin)) {
    obj.config = Object.assign({skin: skin || 'default'}, obj.config);
  }
  try {
    return wavedrom.renderAny(0, obj, skins);
  } catch (err) {
    return wavedrom.renderAny(0, erra(err), skins);
  }
};

module.exports = {renderTree, helpers, skins, version: wavedrom.version};
