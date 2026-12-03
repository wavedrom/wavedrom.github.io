'use strict';

// WaveDrom PWA Service Worker — versioned cache for clean upgrades.

const CACHE_NAME = 'wavedrom-v3.11.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './editor.html',
  './tutorial.html',
  './tutorial-reg.html',
  './tutorial2.html',
  './ecosystem.html',
  './privacy/index.html',
  './manifest.json',
  './images/logo.svg',
  './images/wave-yinyang.svg',
  './wavedrom.min.js',
  './skins/default.js',
  './skins/dark.js',
  './skins/narrow.js',
  './skins/narrower.js',
  './skins/narrowerer.js',
  './skins/lowkey.js',
  './assets/css/zelenograd-fonts.css',
  './assets/css/zelenograd.css',
  './assets/css/zelenograd.style.css',
  './assets/css/codemirror.css',
  './assets/css/site.css',
  './assets/js/editor.js',
  './assets/js/wd-worker.js',
  './assets/js/site.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
