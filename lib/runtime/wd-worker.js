'use strict';

// Sandbox worker entry (assets/js/wd-worker.js). Runs inside a Worker created from a
// blob: URL by the relay iframe (opaque origin, CSP default-src 'none'), or — when
// Workers are unavailable — evaluated inline in the relay (exposes self.wdSandbox).
// Protocol: in {type:'render', id, src, skin} → out {type:'result', id, tree} | {type:'result', id, error}.

const {renderTree, version} = require('./wavejson.js');

// Evaluated via Function → global scope, unaffected by bundler-local bindings.
// eslint-disable-next-line no-new-func
const probe = () => new Function('return {' +
  'require: typeof require, process: typeof process, nw: typeof nw, global: typeof global,' +
  'origin: String(self.origin)}')();

// Defense in depth: CSP + opaque origin are the real barriers.
const harden = () => {
  ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'importScripts',
    'Worker', 'SharedWorker', 'indexedDB', 'caches', 'BroadcastChannel', 'cookieStore'
  ].forEach(name => {
    try {
      Object.defineProperty(self, name, {value: undefined, writable: false, configurable: false});
    } catch {
      // ignore
    }
  });
};

const handle = msg => {
  if (!msg || msg.type !== 'render') {
    return null;
  }
  try {
    return {type: 'result', id: msg.id, tree: renderTree(String(msg.src), String(msg.skin || 'default'))};
  } catch (err) {
    return {type: 'result', id: msg.id, error: {name: String(err && err.name), message: String(err && err.message)}};
  }
};

const isWorker = typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;

if (isWorker) {
  const post = self.postMessage.bind(self);
  const info = probe();
  harden();
  self.addEventListener('message', ev => {
    const res = handle(ev.data);
    if (res) {
      try {
        post(res);
      } catch (err) {
        post({type: 'result', id: res.id, error: {name: 'DataCloneError', message: String(err && err.message)}});
      }
    }
  });
  post({type: 'ready', version, probe: info});
} else {
  self.wdSandbox = Object.freeze({handle, version, probe});
}

/* global WorkerGlobalScope */
