/* Board 121.5 — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Рядом с именем файла его отпечаток: при обновлении качаем только то, что изменилось.
   Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'board-39d25220';
const FILES = {
  'code/aboard.js': '05d88acf77',
  'code/air.js': '1694b1a45d',
  'code/alps.js': '6bf38efa25',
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
  'code/cams.js': '3936fb7e87',
  'code/career.js': 'b59ae31781',
  'code/cases.js': 'b840131174',
  'code/charts.js': '3b184e54e0',
  'code/cockpit.js': 'f9a32c8c59',
  'code/config.js': '18d349b393',
  'code/crew.js': '58e6bb035a',
  'code/crowd.js': '1b1ed9542f',
  'code/desk.js': 'cd7b089868',
  'code/drive.js': 'afa1082f06',
  'code/family.js': 'c5a95971d0',
  'code/festive.js': '221884f87d',
  'code/first.js': 'aa71d1248b',
  'code/flight.js': 'bbd53f72da',
  'code/flora.js': '7bedc19f78',
  'code/forge.js': '8d2c9f3014',
  'code/game.js': '150d8811f9',
  'code/glass.js': '4a4c0d5242',
  'code/glow.js': '830be7a8d4',
  'code/grove.js': '113493850b',
  'code/guide.js': '3f0655baad',
  'code/hall.js': '048b9b85ec',
  'code/hangar.js': '567f52b349',
  'code/hero.js': '3629b3ddcc',
  'code/home.js': 'd52330fe4b',
  'code/hum.js': '2d18f7dcb8',
  'code/input.js': '141679ef2a',
  'code/jet.js': 'adc3cb1a22',
  'code/jobs.js': '04d17da91b',
  'code/kit.js': '1790bc84b6',
  'code/lang.js': 'e3646490fb',
  'code/life.js': 'a22a01a770',
  'code/livery.js': '3de09b13f2',
  'code/mall.js': 'b9ca88f9b5',
  'code/max.js': '3f47762598',
  'code/menu.js': 'e78706ef92',
  'code/nature.js': '915977476a',
  'code/orders.js': '59977b4777',
  'code/paint.js': '1d0cd848ac',
  'code/people.js': '5f229d616d',
  'code/phone.js': '22e81dec02',
  'code/places.js': 'ca9aaa9fcd',
  'code/plane.js': '862d068afb',
  'code/port.js': '7ff476a945',
  'code/purse.js': '99d96faf26',
  'code/radio.js': '564a215d7f',
  'code/rail.js': 'dda5af6217',
  'code/ramp.js': '66185c0cb7',
  'code/ready.js': '002ab724b0',
  'code/region.js': '5ca7793827',
  'code/replay.js': '946753d6c7',
  'code/rescue.js': 'ed207ce68f',
  'code/roam.js': '7b1849cb99',
  'code/ruin.js': '4174681b15',
  'code/saves.js': 'c981063e4d',
  'code/sea.js': '7bace7ee33',
  'code/shine.js': '49923a13ee',
  'code/sky.js': 'b7ba9b28ae',
  'code/slim.js': '437c2bbe55',
  'code/south.js': '816a91e2b4',
  'code/speed.js': '919323c34b',
  'code/story.js': '70ad713f0b',
  'code/systems.js': '6cab1a8ba8',
  'code/tablet.js': '491d0efb12',
  'code/taxi.js': 'e805749584',
  'code/terminal.js': 'be4add9a2d',
  'code/town.js': '3f3f9946dd',
  'code/toys.js': '9afb3ce1a7',
  'code/trials.js': '67a1cc2f91',
  'code/view.js': '0235b47f68',
  'code/village.js': '8292931ddc',
  'code/voice.js': 'd1e1943527',
  'code/wagon.js': 'e216550c5a',
  'code/walk.js': 'ecca735966',
  'code/water.js': '35c58d614a',
  'code/ways.js': '9fd03566dd',
  'code/wild.js': '3ee5192c8d',
  'code/work.js': 'ab5576c8e8',
  'code/world.js': 'cc8f133c9e',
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
  'index.html': 'de51fa06b6',
  'lib/three.min.js': '5802d02d8a',
  'manifest.json': 'ee2cbfe627',
  'style.css': 'a0ff6a59e0',
  'voice/en1.js': '740e94e014',
  'voice/en10.js': '44ec429da6',
  'voice/en11.js': '4ebad7f021',
  'voice/en12.js': '0bb032ee6f',
  'voice/en13.js': 'b198f1eca7',
  'voice/en14.js': '6b5232628f',
  'voice/en15.js': 'e12560d746',
  'voice/en2.js': 'b97619a59d',
  'voice/en3.js': '06538503dc',
  'voice/en4.js': 'ff968d5f0b',
  'voice/en5.js': 'acde32c10c',
  'voice/en6.js': '6c7c475df7',
  'voice/en7.js': '63de73e1f9',
  'voice/en8.js': '7ea7deb76a',
  'voice/en9.js': 'd222dcbfd3',
  'voice/ru1.js': 'f8bc0b2633',
  'voice/ru10.js': 'cede9d5ac1',
  'voice/ru11.js': '817d52c472',
  'voice/ru12.js': '68889acbc0',
  'voice/ru2.js': 'a9a7888a81',
  'voice/ru3.js': 'e12cad6418',
  'voice/ru4.js': 'ffa34fffd4',
  'voice/ru5.js': '15090a2084',
  'voice/ru6.js': 'e59b051720',
  'voice/ru7.js': 'df33bc4612',
  'voice/ru8.js': '5e596a3ed6',
  'voice/ru9.js': '82d1a4fa02'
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
