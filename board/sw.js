/* Board 121.5 — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Рядом с именем файла его отпечаток: при обновлении качаем только то, что изменилось.
   Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'board-bc01529c';
const FILES = {
  'code/aboard.js': 'ce36c64855',
  'code/air.js': 'f9c1098254',
  'code/alps.js': '02f3f365e8',
  'code/ambient.js': 'afe0d63a12',
  'code/arena.js': '71e757a3f1',
  'code/audio.js': '46c2338264',
  'code/autos.js': 'dbae1b746d',
  'code/back.js': '964f01b29e',
  'code/beasts.js': 'f8da9a5ab7',
  'code/bend.js': 'd9fc0a0e51',
  'code/bld.js': 'ae8381c892',
  'code/bus.js': '1430c97312',
  'code/cabin.js': '9e30293892',
  'code/calm.js': '5216b10e49',
  'code/cases.js': 'b840131174',
  'code/cockpit.js': 'd3879c6ef7',
  'code/config.js': 'e6f145cf0f',
  'code/crew.js': '7b8ee744e8',
  'code/crowd.js': '1b1ed9542f',
  'code/desk.js': '93cf32d3c4',
  'code/drive.js': 'afa1082f06',
  'code/family.js': 'c5a95971d0',
  'code/festive.js': '221884f87d',
  'code/flight.js': 'a3297b7778',
  'code/flora.js': 'e720c433d7',
  'code/forge.js': '9a89ed87e0',
  'code/game.js': 'c14ee74bfc',
  'code/glow.js': 'fd183c7a5f',
  'code/grove.js': '39de403d1c',
  'code/guide.js': '3f0655baad',
  'code/hall.js': '048b9b85ec',
  'code/hangar.js': 'd07c077c0e',
  'code/hero.js': '3629b3ddcc',
  'code/home.js': 'd52330fe4b',
  'code/input.js': '141679ef2a',
  'code/jet.js': 'd63605ac87',
  'code/jobs.js': '04d17da91b',
  'code/kit.js': 'cfd10ac073',
  'code/lang.js': '8e2e462d69',
  'code/life.js': 'a22a01a770',
  'code/livery.js': '3de09b13f2',
  'code/mall.js': 'b9ca88f9b5',
  'code/max.js': '545e8e4e21',
  'code/menu.js': '6667d9cf53',
  'code/nature.js': '915977476a',
  'code/orders.js': '59977b4777',
  'code/paint.js': 'd9536679e8',
  'code/people.js': '5f229d616d',
  'code/phone.js': '22e81dec02',
  'code/places.js': 'ca9aaa9fcd',
  'code/plane.js': 'bb4d124208',
  'code/port.js': 'e6001bb67f',
  'code/purse.js': '99d96faf26',
  'code/radio.js': '564a215d7f',
  'code/rail.js': 'd59c986b1b',
  'code/ramp.js': '66185c0cb7',
  'code/ready.js': '0f1bfeace4',
  'code/region.js': '7898c073b9',
  'code/replay.js': '946753d6c7',
  'code/rescue.js': 'ed207ce68f',
  'code/roam.js': '7b1849cb99',
  'code/saves.js': 'c981063e4d',
  'code/sea.js': '11aabcdca9',
  'code/slim.js': 'fa7189a36d',
  'code/south.js': 'cea369a826',
  'code/speed.js': 'dcdfd64973',
  'code/story.js': '70ad713f0b',
  'code/tablet.js': '40cd0db5ab',
  'code/taxi.js': 'e805749584',
  'code/town.js': '3f3f9946dd',
  'code/toys.js': '9afb3ce1a7',
  'code/trials.js': '67a1cc2f91',
  'code/view.js': '61a59d5c49',
  'code/village.js': '8292931ddc',
  'code/voice.js': 'd1e1943527',
  'code/wagon.js': 'e216550c5a',
  'code/walk.js': 'ecca735966',
  'code/water.js': '35c58d614a',
  'code/ways.js': '9fd03566dd',
  'code/wild.js': '3ee5192c8d',
  'code/work.js': 'ab5576c8e8',
  'code/world.js': '6efecad15f',
  'code/wreck.js': 'dcd9e20349',
  'data/anim-data.js': '6226c60f97',
  'data/beasts-data.js': '5e393047b8',
  'data/bld-data.js': 'fb0400f4ce',
  'data/cars-data.js': '88538cb553',
  'data/driver-data.js': '9d58fbaf95',
  'data/faces-data.js': '1f7a0964b3',
  'data/people-data.js': 'b195bd19a9',
  'data/tex-data.js': '0c28c6e5ff',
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
  'index.html': '5dab5c430f',
  'lib/three.min.js': 'c161950a99',
  'manifest.json': 'ee2cbfe627',
  'style.css': '43d890e8e7',
  'voice/en1.js': 'dafe5e95bb',
  'voice/en10.js': 'f689eb8868',
  'voice/en11.js': 'a4c16560be',
  'voice/en12.js': 'dd8dc14ba0',
  'voice/en13.js': '3c36e296d6',
  'voice/en2.js': '9ca0086486',
  'voice/en3.js': 'fcaeed9a44',
  'voice/en4.js': 'de568d9ea9',
  'voice/en5.js': '5359066f6a',
  'voice/en6.js': '9da0443aae',
  'voice/en7.js': '829e7b6484',
  'voice/en8.js': 'f9c3d951aa',
  'voice/en9.js': '7119dc97ab',
  'voice/ru1.js': '79d9a246fe',
  'voice/ru10.js': 'fdca7ce185',
  'voice/ru11.js': '9f607ab3bb',
  'voice/ru2.js': '44cd62d116',
  'voice/ru3.js': '5a36447a35',
  'voice/ru4.js': 'b9308083f0',
  'voice/ru5.js': '2ac2f171ca',
  'voice/ru6.js': '2b152437e6',
  'voice/ru7.js': '2b799e116b',
  'voice/ru8.js': '549eb879c5',
  'voice/ru9.js': 'dd95af15cb'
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
