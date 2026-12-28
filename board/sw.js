/* Board 121.5 — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Рядом с именем файла его отпечаток: при обновлении качаем только то, что изменилось.
   Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'board-e5aaab4c';
const FILES = {
  'code/aboard.js': '05d88acf77',
  'code/air.js': 'f9c1098254',
  'code/alps.js': '01dbc3c635',
  'code/ambient.js': 'afe0d63a12',
  'code/arena.js': '71e757a3f1',
  'code/audio.js': '50120ac6f8',
  'code/autos.js': 'dbae1b746d',
  'code/back.js': '964f01b29e',
  'code/beasts.js': 'f8da9a5ab7',
  'code/bend.js': 'd9fc0a0e51',
  'code/bld.js': 'a356e24439',
  'code/bus.js': '1430c97312',
  'code/cabin.js': '9e30293892',
  'code/calm.js': '5216b10e49',
  'code/cams.js': '9bef8c8c91',
  'code/career.js': 'b59ae31781',
  'code/cases.js': 'b840131174',
  'code/charts.js': '3b184e54e0',
  'code/cockpit.js': 'cacbd74500',
  'code/config.js': '86855eb7cb',
  'code/crew.js': '7b8ee744e8',
  'code/crowd.js': '1b1ed9542f',
  'code/desk.js': 'cd7b089868',
  'code/drive.js': 'afa1082f06',
  'code/family.js': 'c5a95971d0',
  'code/festive.js': '221884f87d',
  'code/flight.js': '5a8304478c',
  'code/flora.js': 'e720c433d7',
  'code/forge.js': '9a89ed87e0',
  'code/game.js': '49c6dba993',
  'code/glass.js': '4a4c0d5242',
  'code/glow.js': '50b6d740a5',
  'code/grove.js': '39de403d1c',
  'code/guide.js': '3f0655baad',
  'code/hall.js': '048b9b85ec',
  'code/hangar.js': 'd07c077c0e',
  'code/hero.js': '3629b3ddcc',
  'code/home.js': 'd52330fe4b',
  'code/hum.js': '2d18f7dcb8',
  'code/input.js': '141679ef2a',
  'code/jet.js': 'a836bb77e6',
  'code/jobs.js': '04d17da91b',
  'code/kit.js': 'cfd10ac073',
  'code/lang.js': '763ba3dd2d',
  'code/life.js': 'a22a01a770',
  'code/livery.js': '3de09b13f2',
  'code/mall.js': 'b9ca88f9b5',
  'code/max.js': '3f47762598',
  'code/menu.js': 'd3dcd49953',
  'code/nature.js': '915977476a',
  'code/orders.js': '59977b4777',
  'code/paint.js': '0fdb9ef874',
  'code/people.js': '5f229d616d',
  'code/phone.js': '22e81dec02',
  'code/places.js': 'ca9aaa9fcd',
  'code/plane.js': 'fc3f64fa38',
  'code/port.js': 'c97801732d',
  'code/purse.js': '99d96faf26',
  'code/radio.js': '564a215d7f',
  'code/rail.js': 'd59c986b1b',
  'code/ramp.js': '66185c0cb7',
  'code/ready.js': '547ed2b3de',
  'code/region.js': 'f81d2d172b',
  'code/replay.js': '946753d6c7',
  'code/rescue.js': 'ed207ce68f',
  'code/roam.js': '7b1849cb99',
  'code/ruin.js': '9f15b79b35',
  'code/saves.js': 'c981063e4d',
  'code/sea.js': '11aabcdca9',
  'code/shine.js': 'b717ba6f63',
  'code/sky.js': 'b51f66e5c5',
  'code/slim.js': 'affb9878e8',
  'code/south.js': '42ba7b2ec9',
  'code/speed.js': 'dcdfd64973',
  'code/story.js': '70ad713f0b',
  'code/systems.js': '6cab1a8ba8',
  'code/tablet.js': '491d0efb12',
  'code/taxi.js': 'e805749584',
  'code/terminal.js': 'be2b0583c8',
  'code/town.js': '3f3f9946dd',
  'code/toys.js': '9afb3ce1a7',
  'code/trials.js': '67a1cc2f91',
  'code/view.js': '17ee2fab0e',
  'code/village.js': '8292931ddc',
  'code/voice.js': 'd1e1943527',
  'code/wagon.js': 'e216550c5a',
  'code/walk.js': 'ecca735966',
  'code/water.js': '35c58d614a',
  'code/ways.js': '9fd03566dd',
  'code/wild.js': '3ee5192c8d',
  'code/work.js': 'ab5576c8e8',
  'code/world.js': '808d41bb96',
  'code/wreck.js': '2ed62e4605',
  'data/anim-data.js': '6226c60f97',
  'data/beasts-data.js': '5e393047b8',
  'data/bld-data.js': 'fb0400f4ce',
  'data/cars-data.js': '88538cb553',
  'data/driver-data.js': '9d58fbaf95',
  'data/faces-data.js': '1f7a0964b3',
  'data/people-data.js': 'b195bd19a9',
  'data/tex-data.js': 'b7491ab0b0',
  'data/things-data.js': '907d672003',
  'fonts/pt-mono-cyrillic-400-normal.woff2': '3e33dfa77c',
  'fonts/pt-mono-latin-400-normal.woff2': '33d4c4a031',
  'fonts/pt-sans-narrow-cyrillic-400-normal.woff2': '28d9eb6bad',
  'fonts/pt-sans-narrow-cyrillic-700-normal.woff2': 'fa39544490',
  'fonts/pt-sans-narrow-latin-400-normal.woff2': '02d39ff904',
  'fonts/pt-sans-narrow-latin-700-normal.woff2': '4b3795920b',
  'icons/icon-192.png': 'ed50688631',
  'icons/icon-512.png': 'b02a34c4eb',
  'img/dusk.jpg': 'd80f4882fa',
  'img/night.jpg': '8c1d108cd7',
  'index.html': '63c5fd5940',
  'lib/three.min.js': '3603f88947',
  'manifest.json': 'ee2cbfe627',
  'style.css': 'ba247be095',
  'voice/en1.js': '740e94e014',
  'voice/en10.js': 'ec6216a739',
  'voice/en11.js': '3c77805f48',
  'voice/en12.js': '4b6891eddf',
  'voice/en13.js': 'db371215df',
  'voice/en14.js': 'e6ed4a0698',
  'voice/en15.js': 'ea1ce5b140',
  'voice/en2.js': 'b97619a59d',
  'voice/en3.js': '06538503dc',
  'voice/en4.js': '7dc48d9b27',
  'voice/en5.js': '323c183e13',
  'voice/en6.js': 'bfa65a2a9f',
  'voice/en7.js': 'a75b5425a6',
  'voice/en8.js': '5e7cea497e',
  'voice/en9.js': '893b1c9ee5',
  'voice/ru1.js': 'f8bc0b2633',
  'voice/ru10.js': '11e199b488',
  'voice/ru11.js': 'e3043a7d87',
  'voice/ru12.js': '5d039fcf6e',
  'voice/ru2.js': 'a9a7888a81',
  'voice/ru3.js': 'e12cad6418',
  'voice/ru4.js': '355b195e90',
  'voice/ru5.js': '2c1004587c',
  'voice/ru6.js': '97b807069e',
  'voice/ru7.js': 'c214d0f747',
  'voice/ru8.js': '4e359e8568',
  'voice/ru9.js': '3ba87cd80c'
};
const LIST = './files-list';
/* новая версия: одинаковые файлы берём из старой копии, остальные скачиваем по шесть сразу */
const collect = async () => {
  const c = await caches.open(NAME),
    names = (await caches.keys()).filter((k) => k.startsWith('board-') && k !== NAME),
    old = [];
  for (const k of names) {
    const o = await caches.open(k),
      r = await o.match(LIST);
    if (r) old.push([o, await r.json()]);
  }
  const need = Object.keys(FILES).concat('./'),
    one = async () => {
      while (need.length) {
        const u = need.pop(),
          h = FILES[u === './' ? 'index.html' : u];
        if (await c.match(u)) continue;
        let r = null;
        for (const [o, l] of old) if (!r && l[u === './' ? 'index.html' : u] === h) r = await o.match(u);
        if (!r) {
          r = await fetch(new Request(u, { cache: 'reload' }));
          if (!r.ok) throw new Error(u);
        }
        await c.put(u, r);
      }
    };
  await Promise.all([one(), one(), one(), one(), one(), one()]);
  await c.put(LIST, new Response(JSON.stringify(FILES)));
};
self.addEventListener('install', (e) => e.waitUntil(collect().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((K) => Promise.all(K.filter((k) => k.startsWith('board-') && k !== NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(NAME)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((r) => r || fetch(e.request))
  );
});
