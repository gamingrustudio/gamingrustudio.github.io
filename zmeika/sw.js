/* Змейка — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'zmeika-0bcc174a';
const FILES = [
  'ads.js',
  'audio.js',
  'awards.js',
  'boss.js',
  'bots.js',
  'coach.js',
  'config.js',
  'dock.js',
  'eagle.js',
  'fonts/golos-cyrillic.woff2',
  'fonts/golos-latin.woff2',
  'fonts/sofia-sans-extra-condensed-cyrillic-900-normal.woff2',
  'fonts/sofia-sans-extra-condensed-latin-900-normal.woff2',
  'fruit.js',
  'game.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'index.html',
  'input.js',
  'intro.js',
  'lang.js',
  'manifest.json',
  'music.js',
  'quest.js',
  'record.js',
  'sounds.js',
  'storage.js',
  'style.css',
  'tasks.js',
  'view.js',
  'wear.js',
  'world.js'
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(['./'].concat(FILES).map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k.startsWith('zmeika-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; e.respondWith(caches.open(NAME).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request))); });
