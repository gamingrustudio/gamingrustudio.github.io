/* Board 121.5 — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Рядом с именем файла его отпечаток: при обновлении качаем только то, что изменилось.
   Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'board-db05c7a1';
const FILES = {
  'code/aboard.js': '2bbd338c7e',
  'code/air.js': '1694b1a45d',
  'code/alps.js': '6bf38efa25',
  'code/ambient.js': '90e2b2e350',
  'code/arena.js': '71e757a3f1',
  'code/audio.js': 'f40f1826df',
  'code/autos.js': 'dbae1b746d',
  'code/back.js': '964f01b29e',
  'code/beasts.js': 'f8da9a5ab7',
  'code/bend.js': 'd9fc0a0e51',
  'code/bld.js': 'a356e24439',
  'code/bus.js': '1430c97312',
  'code/cabin.js': 'a5b82c41a7',
  'code/calm.js': '5216b10e49',
  'code/cams.js': '3936fb7e87',
  'code/career.js': 'b59ae31781',
  'code/cases.js': 'b840131174',
  'code/chapters.js': '1257b65bfc',
  'code/charts.js': '3b184e54e0',
  'code/cockpit.js': 'f9a32c8c59',
  'code/config.js': 'e906a52e04',
  'code/crew.js': '58e6bb035a',
  'code/crowd.js': '1b1ed9542f',
  'code/desk.js': 'cd7b089868',
  'code/drive.js': 'afa1082f06',
  'code/family.js': 'c5a95971d0',
  'code/festive.js': '221884f87d',
  'code/first.js': 'aa71d1248b',
  'code/flight.js': 'a51ae930c9',
  'code/flora.js': '7bedc19f78',
  'code/forge.js': '8d2c9f3014',
  'code/game.js': '154e69b32b',
  'code/glass.js': '4a4c0d5242',
  'code/glow.js': '830be7a8d4',
  'code/grove.js': '113493850b',
  'code/guide.js': '3f0655baad',
  'code/hall.js': '048b9b85ec',
  'code/hangar.js': '567f52b349',
  'code/hero.js': '3629b3ddcc',
  'code/home.js': 'd52330fe4b',
  'code/hum.js': '7531df4a59',
  'code/input.js': '141679ef2a',
  'code/jet.js': 'adc3cb1a22',
  'code/jobs.js': '04d17da91b',
  'code/kit.js': '1790bc84b6',
  'code/lang.js': '21c5d8cbcb',
  'code/life.js': 'a22a01a770',
  'code/livery.js': '3de09b13f2',
  'code/mall.js': 'b9ca88f9b5',
  'code/mates.js': 'cad4b32499',
  'code/max.js': '3f47762598',
  'code/menu.js': '2a5f42f738',
  'code/nature.js': '915977476a',
  'code/orders.js': '59977b4777',
  'code/paint.js': '5335159f63',
  'code/people.js': '5f229d616d',
  'code/phone.js': '22e81dec02',
  'code/places.js': 'ca9aaa9fcd',
  'code/plane.js': '862d068afb',
  'code/port.js': '7ff476a945',
  'code/purse.js': '5fba107c55',
  'code/push.js': '3a53871d93',
  'code/radio.js': '564a215d7f',
  'code/rail.js': 'dda5af6217',
  'code/ramp.js': '66185c0cb7',
  'code/ready.js': 'b58505035e',
  'code/region.js': '5ca7793827',
  'code/replay.js': '946753d6c7',
  'code/rescue.js': 'ed207ce68f',
  'code/roam.js': '7b1849cb99',
  'code/ruin.js': '4174681b15',
  'code/saves.js': 'c981063e4d',
  'code/sea.js': '7bace7ee33',
  'code/shine.js': '867d5e70e6',
  'code/sky.js': 'b7ba9b28ae',
  'code/slim.js': '437c2bbe55',
  'code/south.js': '816a91e2b4',
  'code/speed.js': '222db091b5',
  'code/story.js': '70ad713f0b',
  'code/systems.js': '6cab1a8ba8',
  'code/tablet.js': '236c167200',
  'code/taxi.js': 'e805749584',
  'code/terminal.js': 'be4add9a2d',
  'code/town.js': '3f3f9946dd',
  'code/toys.js': '9afb3ce1a7',
  'code/trials.js': '67a1cc2f91',
  'code/view.js': '16c91ae3f7',
  'code/village.js': '8292931ddc',
  'code/voice.js': 'a9b854d8e8',
  'code/wagon.js': 'e216550c5a',
  'code/walk.js': 'f0466852bb',
  'code/water.js': '35c58d614a',
  'code/ways.js': '7daf9c0f98',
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
  'index.html': '42b5d31c8a',
  'lib/three.min.js': '5802d02d8a',
  'manifest.json': 'ee2cbfe627',
  'style.css': '693f86d85f',
  'voice/en1.js': 'fea71bc51d',
  'voice/en10.js': '055df17ab0',
  'voice/en11.js': 'f3a505d82c',
  'voice/en12.js': '0610de88bc',
  'voice/en2.js': '0c74583a7d',
  'voice/en3.js': '9a92d2e26a',
  'voice/en4.js': 'c7f5c2cb3e',
  'voice/en5.js': 'fb7e32d625',
  'voice/en6.js': '0c367c440f',
  'voice/en7.js': 'ca9dce0925',
  'voice/en8.js': 'a0ffc838fd',
  'voice/en9.js': '556ca547d3',
  'voice/ru1.js': 'bda56180f3',
  'voice/ru10.js': '10c42b91b6',
  'voice/ru11.js': '10b9d95dd6',
  'voice/ru12.js': 'efb527920d',
  'voice/ru13.js': '56287f0226',
  'voice/ru2.js': 'b634b80fb1',
  'voice/ru3.js': '95a01cec13',
  'voice/ru4.js': 'ca2909f413',
  'voice/ru5.js': '54e212d037',
  'voice/ru6.js': 'f889967cf7',
  'voice/ru7.js': '6130fc9a0b',
  'voice/ru8.js': '6fed1591c7',
  'voice/ru9.js': 'fcd9afe559',
  'voice/snd.js': '6d7904a7a6'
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
