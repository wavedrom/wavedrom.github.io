'use strict';

// Parent-side sandbox client (see docs/sandbox.md §5).
//   editor ──postMessage──► <iframe sandbox="allow-scripts" nwdisable nwfaketop srcdoc>
//                              relay: owns blob: Worker, per-job watchdog, restart on timeout
//                              Worker: WaveJSON eval + render → onml tree
// The parent never evaluates WaveJSON; replies are treated as untrusted data.

const TIMEOUT_MS = 3000;
const HARD_MARGIN_MS = 1500;
const BOOT_TIMEOUT_MS = 10000;

const CSP = 'default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:';

// Relay runs inside the sandboxed iframe. Plain ES5, no bundler helpers (stringified).
function relayMain (TIMEOUT) {
  var url = null;
  var worker = null;
  var inline = null;
  var busy = null;
  var booted = false;
  var port = null;
  // eslint-disable-next-line no-new-func
  var probe = new Function('return {require: typeof require, process: typeof process, nw: typeof nw, global: typeof global, origin: String(self.origin)}')();

  // Parent hands over a MessagePort once (NW.js nwfaketop makes `parent` === self,
  // so window.parent cannot be used). All further traffic goes over the port.
  function send (m) {
    port.postMessage(m);
  }
  function fail (id, name, message) {
    send({type: 'result', id: id, error: {name: name, message: message}});
  }
  function onWorkerMessage (ev) {
    var m = ev.data;
    if (!m) {
      return;
    }
    if (m.type === 'ready') {
      if (!booted) {
        booted = true;
        send({type: 'ready', mode: 'worker', version: m.version, relay: probe, worker: m.probe});
      }
      return;
    }
    if (m.type === 'result' && busy && m.id === busy.id) {
      clearTimeout(busy.timer);
      busy = null;
      send(m);
    }
  }
  function spawn () {
    worker = new Worker(url);
    worker.onmessage = onWorkerMessage;
    worker.onerror = function (ev) {
      ev.preventDefault();
      if (busy) {
        var id = busy.id;
        clearTimeout(busy.timer);
        busy = null;
        fail(id, 'Error', String(ev.message || 'worker error'));
      }
      restart();
    };
  }
  function restart () {
    if (worker) {
      worker.terminate();
    }
    spawn();
  }
  function bootInline (code) {
    // Fallback when Workers are unavailable: isolation kept (opaque origin + CSP),
    // loop protection degraded to the parent hard watchdog.
    (0, eval)(code);
    inline = self.wdSandbox;
    booted = true;
    send({type: 'ready', mode: 'inline', version: inline.version, relay: probe, worker: inline.probe()});
  }
  function onParentMessage (ev) {
    var m = ev.data;
    if (!m) {
      return;
    }
    if (m.type === 'boot' && !url && !inline) {
      try {
        url = URL.createObjectURL(new Blob([m.code], {type: 'text/javascript'}));
        spawn();
      } catch {
        try {
          bootInline(m.code);
        } catch (err2) {
          send({type: 'boot-error', message: String(err2 && err2.message)});
        }
      }
      return;
    }
    if (m.type !== 'render') {
      return;
    }
    if (inline) {
      send(inline.handle(m));
      return;
    }
    if (!worker) {
      return;
    }
    if (busy) { // superseded: drop the stale job, start fresh
      clearTimeout(busy.timer);
      busy = null;
      restart();
    }
    busy = {id: m.id, timer: setTimeout(function () {
      var id = busy.id;
      busy = null;
      restart();
      fail(id, 'Timeout', 'evaluation exceeded ' + (TIMEOUT / 1000) + ' s (infinite loop?)');
    }, TIMEOUT)};
    worker.postMessage(m);
  }
  window.addEventListener('message', function (ev) {
    if (port || !ev.data || ev.data.type !== 'connect' || !ev.ports || !ev.ports[0]) {
      return;
    }
    port = ev.ports[0];
    port.onmessage = onParentMessage;
    send({type: 'hello'});
  });
}

const relayHtml = timeout => '<!doctype html><html><head><meta charset="utf-8">' +
  '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">' +
  '</head><body><script>(' + relayMain.toString() + ')(' + Number(timeout) + ');</script></body></html>';

const expectNone = ['require', 'process', 'nw', 'global'];

// Fail closed: Node/NW APIs or a real origin inside the sandbox → refuse to render.
const checkProbe = (where, p) => {
  if (!p || typeof p !== 'object') {
    return where + ': no self-test';
  }
  for (const key of expectNone) {
    if (p[key] !== 'undefined') {
      return where + ': `' + key + '` is reachable';
    }
  }
  if (p.origin !== 'null') {
    return where + ': origin is ' + p.origin + ' (expected opaque "null")';
  }
  return null;
};

const sandboxError = (name, message) => Object.assign(new Error(message), {name});

const loadWorkerCode = async url => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status);
  }
  return res.text();
};

const createSandbox = (opts = {}) => {
  const timeout = opts.timeout || TIMEOUT_MS;
  const workerUrl = opts.workerUrl || 'assets/js/wd-worker.js';
  const parentEl = opts.parent || document.body;

  let codePromise = null;
  let iframe = null;
  let readyPromise = null;
  let info = null;
  let seq = 0;
  let pending = null; // {id, resolve, reject, timer}
  let port = null; // MessagePort to the relay
  let detach = () => {};

  const rejectPending = err => {
    if (pending) {
      clearTimeout(pending.timer);
      const p = pending;
      pending = null;
      p.reject(err);
    }
  };

  const teardown = () => {
    detach();
    detach = () => {};
    if (port) {
      port.close();
      port = null;
    }
    if (iframe) {
      iframe.remove(); // discarding the document terminates its workers
      iframe = null;
    }
    readyPromise = null;
  };

  const boot = () => {
    if (readyPromise) {
      return readyPromise;
    }
    codePromise = codePromise || loadWorkerCode(workerUrl);
    readyPromise = new Promise((resolve, reject) => {
      const frame = document.createElement('iframe');
      // NW.js: nwdisable → normal (non-Node) frame, nwfaketop → no access to Node frame.
      // Must be set before insertion; harmless in browsers.
      frame.setAttribute('nwdisable', '');
      frame.setAttribute('nwfaketop', '');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('tabindex', '-1');
      frame.title = 'WaveJSON sandbox';
      frame.style.display = 'none';
      frame.srcdoc = relayHtml(timeout);

      const bootTimer = setTimeout(() => {
        cleanup();
        teardown();
        reject(sandboxError('SandboxError', 'sandbox did not start'));
      }, BOOT_TIMEOUT_MS);

      const channel = new MessageChannel();
      const onMessage = ev => {
        if (iframe !== frame || !ev.data) {
          return;
        }
        const m = ev.data;
        if (m.type === 'hello') {
          codePromise.then(code => {
            if (iframe === frame) {
              channel.port1.postMessage({type: 'boot', code});
            }
          }, err => {
            cleanup();
            teardown();
            codePromise = null;
            reject(sandboxError('SandboxError', 'cannot load ' + workerUrl + ': ' + err.message));
          });
        } else if (m.type === 'boot-error') {
          cleanup();
          teardown();
          reject(sandboxError('SandboxError', 'sandbox boot failed: ' + m.message));
        } else if (m.type === 'ready') {
          clearTimeout(bootTimer);
          const bad = checkProbe('sandbox frame', m.relay) || checkProbe('sandbox worker', m.worker);
          if (bad) {
            cleanup();
            teardown();
            reject(sandboxError('SandboxError', 'self-test failed, refusing to evaluate WaveJSON (' + bad + ')'));
            return;
          }
          info = {version: String(m.version), mode: m.mode === 'inline' ? 'inline' : 'worker'};
          resolve(info);
        } else if (m.type === 'result' && pending && m.id === pending.id) {
          clearTimeout(pending.timer);
          const p = pending;
          pending = null;
          if (m.error) {
            p.reject(sandboxError(String(m.error.name), String(m.error.message)));
          } else {
            p.resolve(m.tree);
          }
        }
      };
      const cleanup = () => {
        clearTimeout(bootTimer);
        channel.port1.onmessage = null;
      };
      channel.port1.onmessage = onMessage;
      // Only the parent holds a reference to the hidden frame; hand it the port once loaded.
      frame.addEventListener('load', () => {
        if (iframe === frame && frame.contentWindow) {
          frame.contentWindow.postMessage({type: 'connect'}, '*', [channel.port2]);
        }
      }, {once: true});
      detach = cleanup;
      iframe = frame;
      port = channel.port1;
      parentEl.append(frame);
    });
    return readyPromise;
  };

  const render = async (src, skin) => {
    await boot();
    rejectPending(sandboxError('Superseded', 'superseded by a newer edit'));
    const id = ++seq;
    return new Promise((resolve, reject) => {
      pending = {
        id,
        resolve,
        reject,
        // Hard watchdog: relay itself unresponsive (e.g. inline mode loop) → recreate the iframe.
        timer: setTimeout(() => {
          teardown();
          rejectPending(sandboxError('Timeout', 'evaluation exceeded ' + (timeout / 1000) + ' s (infinite loop?)'));
        }, timeout + HARD_MARGIN_MS)
      };
      port.postMessage({type: 'render', id, src: String(src), skin: String(skin || 'default')});
    });
  };

  return {
    ready: boot,
    render,
    get info () {
      return info;
    }
  };
};

module.exports = {createSandbox, checkProbe, relayHtml, TIMEOUT_MS};
