'use strict';

// Allowlist DOM builder for onml trees returned by the sandbox (untrusted data).
// Never parses strings as markup: elements via createElementNS, text via createTextNode.
// See docs/sandbox.md §5.1.

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const MAX_NODES = 300000;

const allowedTags = new Set([
  'svg', 'g', 'path', 'rect', 'line', 'circle', 'ellipse', 'polygon', 'polyline',
  'text', 'tspan', 'textPath', 'defs', 'use', 'marker', 'symbol', 'title', 'desc', 'style',
  'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask', 'pattern', 'a'
]);

const nameRe = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;
const urlAttrs = new Set(['href', 'xlink:href', 'src']);

const ctrlRe = /[\u0000-\u0020\u007f-\u009f]/g;

// CSS: allow only local url(#id) references; no @import, legacy script hooks or escapes.
const cssOk = css => {
  const s = String(css);
  if (/@import|expression\s*\(|behavior\s*:|-moz-binding|javascript:|\\/i.test(s)) {
    return false;
  }
  const urls = s.match(/url\s*\(([^)]*)\)/gi) || [];
  return urls.every(u => /^url\s*\(\s*['"]?#/i.test(u));
};

const hrefOk = (tag, val) => {
  const v = String(val).replace(ctrlRe, '');
  if (v.startsWith('#')) {
    return true;
  }
  return tag === 'a' && /^https?:\/\//i.test(v);
};

const decodeRe = /&(amp|lt|gt|quot|apos|#[0-9]+|#x[0-9A-Fa-f]+);/g;
const named = {amp: '&', lt: '<', gt: '>', quot: '"', apos: '\''};

// wavedrom/tspan pre-escape text for XML; undo it since we create text nodes directly.
const decode = str => String(str).replace(decodeRe, (m, e) => {
  if (e[0] !== '#') {
    return named[e];
  }
  const cp = (e[1] === 'x') ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return (cp > 0 && cp <= 0x10ffff) ? String.fromCodePoint(cp) : m;
});

const isObject = o => o !== null && typeof o === 'object' && !Array.isArray(o);

// Returns a sanitized onml tree (pure, testable in Node) or undefined if root is rejected.
const filterTree = root => {
  let count = 0;
  const rec = node => {
    if (!Array.isArray(node)) {
      return undefined;
    }
    if (++count > MAX_NODES) {
      throw new RangeError('diagram too large (> ' + MAX_NODES + ' nodes)');
    }
    const tag = node[0];
    if (typeof tag !== 'string' || !allowedTags.has(tag)) {
      return undefined;
    }
    const attrs = {};
    const kids = [];
    node.slice(1).forEach((e, i) => {
      if (i === 0 && isObject(e)) {
        Object.keys(e).forEach(key => {
          const lkey = key.toLowerCase();
          if (!nameRe.test(key) || lkey.startsWith('on') || lkey === 'xmlns' || lkey.startsWith('xmlns:')) {
            return;
          }
          let val = e[key];
          if (Array.isArray(val)) {
            val = val.join(' ');
          }
          if (val === null || val === undefined || typeof val === 'object') {
            return;
          }
          val = decode(val);
          if (urlAttrs.has(lkey) && !hrefOk(tag, val)) {
            return;
          }
          if (/url\s*\(|@import|expression\s*\(/i.test(val) && !cssOk(val)) {
            return;
          }
          attrs[key] = val;
        });
        return;
      }
      if (Array.isArray(e)) {
        const s = rec(e);
        if (s !== undefined) {
          kids.push(s);
        }
        return;
      }
      if (typeof e === 'string' || typeof e === 'number' || typeof e === 'boolean') {
        kids.push(tag === 'style' ? String(e) : decode(e));
      }
    });
    if (tag === 'style' && !kids.every(k => typeof k !== 'string' || cssOk(k))) {
      return undefined;
    }
    if (tag === 'a' && (attrs.href || attrs['xlink:href'])) {
      attrs.target = '_blank';
      attrs.rel = 'noopener noreferrer';
    }
    return [tag, attrs].concat(kids);
  };
  return rec(root);
};

const toDom = (tree, doc) => {
  const rec = node => {
    if (!Array.isArray(node)) {
      return doc.createTextNode(String(node));
    }
    const el = doc.createElementNS(SVG_NS, node[0]);
    const attrs = node[1];
    Object.keys(attrs).forEach(key => {
      if (key === 'xlink:href') {
        el.setAttributeNS(XLINK_NS, key, attrs[key]);
      } else if (key.startsWith('xml:')) {
        el.setAttributeNS(XML_NS, key, attrs[key]);
      } else {
        el.setAttribute(key, attrs[key]);
      }
    });
    for (let i = 2; i < node.length; i++) {
      el.appendChild(rec(node[i]));
    }
    return el;
  };
  return rec(tree);
};

// Sanitize + build. Throws on oversize; returns null when root is not an allowed element.
const build = (tree, doc) => {
  const safe = filterTree(tree);
  return safe ? toDom(safe, doc) : null;
};

module.exports = {build, filterTree, toDom, decode, cssOk};
