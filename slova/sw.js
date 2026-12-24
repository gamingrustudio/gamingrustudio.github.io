/* Живые слова — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'slova-1db53867';
const FILES = [
  'ads.js',
  'audio.js',
  'dict.js',
  'fonts/golos-text-cyrillic-500-normal.woff2',
  'fonts/golos-text-cyrillic-700-normal.woff2',
  'fonts/golos-text-latin-500-normal.woff2',
  'fonts/golos-text-latin-700-normal.woff2',
  'fonts/oranienbaum-cyrillic-400-normal.woff2',
  'fonts/oranienbaum-latin-400-normal.woff2',
  'game.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'index.html',
  'levels.js',
  'manifest.json',
  'places/attic.jpg',
  'places/autumn.jpg',
  'places/camp.jpg',
  'places/castle.jpg',
  'places/farm.jpg',
  'places/island.jpg',
  'places/japan.jpg',
  'places/jungle.jpg',
  'places/kitchen.jpg',
  'places/lake.jpg',
  'places/library.jpg',
  'places/music.jpg',
  'places/oasis.jpg',
  'places/port.jpg',
  'places/school.jpg',
  'places/station.jpg',
  'places/study.jpg',
  'places/town.jpg',
  'places/winter.jpg',
  'ring.js',
  'round.js',
  'storage.js',
  'style.css'
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(['./'].concat(FILES).map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k.startsWith('slova-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; e.respondWith(caches.open(NAME).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request))); });
