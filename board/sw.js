/* Board 121.5 — sw.js: вся игра хранится на телефоне и открывается без интернета.
   Файл делает make_sw.py. Рядом с именем файла его отпечаток: при обновлении качаем только то, что изменилось.
   Чистим только свои старые копии: на этом же сайте живут другие игры. */
'use strict';
const NAME = 'board-a8dfa844';
const FILES = {
  'code/aboard.js': '2bbd338c7e',
  'code/air.js': '1694b1a45d',
  'code/alps.js': 'edc60b0709',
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
  'code/carve.js': '2f9a1a2de1',
  'code/cases.js': 'b840131174',
  'code/chapters.js': '49ab986a7d',
  'code/charts.js': '3b184e54e0',
  'code/coach.js': 'b0461d5f9c',
  'code/cockpit.js': 'f9a32c8c59',
  'code/config.js': 'c6ed259c71',
  'code/crew.js': '61f63e2462',
  'code/crowd.js': '1b1ed9542f',
  'code/daily.js': '20361a6f55',
  'code/desert.js': '4216322850',
  'code/desk.js': 'cd7b089868',
  'code/drive.js': 'afa1082f06',
  'code/family.js': 'c5a95971d0',
  'code/festive.js': '221884f87d',
  'code/first.js': '73cc832150',
  'code/flight.js': '8e340d4624',
  'code/flora.js': '7bedc19f78',
  'code/forge.js': 'fd494f6f82',
  'code/game.js': 'b645d0203b',
  'code/glass.js': '4a4c0d5242',
  'code/glow.js': '830be7a8d4',
  'code/grove.js': '113493850b',
  'code/guide.js': '3f0655baad',
  'code/hall.js': '424af43f49',
  'code/hangar.js': '567f52b349',
  'code/hero.js': '3629b3ddcc',
  'code/home.js': 'd52330fe4b',
  'code/hum.js': '7531df4a59',
  'code/input.js': '141679ef2a',
  'code/jet.js': '3bcbf5320f',
  'code/jobs.js': '04d17da91b',
  'code/kit.js': '438872a2fc',
  'code/lang.js': '22901a1113',
  'code/life.js': 'a22a01a770',
  'code/livery.js': '3de09b13f2',
  'code/mall.js': 'b9ca88f9b5',
  'code/mates.js': 'cad4b32499',
  'code/max.js': 'aaacdb30af',
  'code/menu.js': '70a5029bb3',
  'code/moments.js': 'da9653a42c',
  'code/nature.js': '915977476a',
  'code/orders.js': '59977b4777',
  'code/paint.js': '229e3c98f7',
  'code/people.js': '5f229d616d',
  'code/phone.js': '22e81dec02',
  'code/places.js': 'ca9aaa9fcd',
  'code/plane.js': 'a28f61e0cc',
  'code/port.js': 'b7ffbcf260',
  'code/purse.js': '23413f0859',
  'code/push.js': '3a53871d93',
  'code/radio.js': '564a215d7f',
  'code/rail.js': 'dda5af6217',
  'code/ramp.js': '66185c0cb7',
  'code/ready.js': '2a40ebc884',
  'code/region.js': '5ca7793827',
  'code/replay.js': '5e0447aeba',
  'code/rescue.js': 'ed207ce68f',
  'code/roam.js': '7b1849cb99',
  'code/ruin.js': '4174681b15',
  'code/saves.js': 'c981063e4d',
  'code/sea.js': '7bace7ee33',
  'code/shine.js': '867d5e70e6',
  'code/sky.js': 'b7ba9b28ae',
  'code/slim.js': '4c65eb31ff',
  'code/south.js': '816a91e2b4',
  'code/speed.js': '222db091b5',
  'code/story.js': '70ad713f0b',
  'code/systems.js': '6cab1a8ba8',
  'code/tablet.js': '236c167200',
  'code/taxi.js': '70cd8ad9c5',
  'code/terminal.js': 'be4add9a2d',
  'code/town.js': '3f3f9946dd',
  'code/toys.js': '9afb3ce1a7',
  'code/trials.js': '67a1cc2f91',
  'code/view.js': '1138503a93',
  'code/village.js': '8292931ddc',
  'code/voice.js': 'a9b854d8e8',
  'code/wagon.js': 'e216550c5a',
  'code/walk.js': 'f0466852bb',
  'code/water.js': '35c58d614a',
  'code/ways.js': '7daf9c0f98',
  'code/wild.js': '3ee5192c8d',
  'code/winter.js': 'f15a8128eb',
  'code/work.js': 'ab5576c8e8',
  'code/world.js': 'e1c82c026c',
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
  'index.html': 'bb23eaa0b7',
  'lib/three.min.js': '5802d02d8a',
  'manifest.json': 'ee2cbfe627',
  'style.css': 'ee75535f82',
  'voice/en1.js': 'cfbae9b8a1',
  'voice/en2.js': 'a2ad6ed5dd',
  'voice/en3.js': '23b7b88089',
  'voice/en4.js': '252830850f',
  'voice/en5.js': '84e9650bd5',
  'voice/en6.js': '1357c196a6',
  'voice/en7.js': '57dd8e8254',
  'voice/en8.js': 'c269736c0f',
  'voice/en9.js': '8bd4515b8f',
  'voice/ru1.js': '43c3db1962',
  'voice/ru2.js': '8dbee9af49',
  'voice/ru3.js': '92de5e3b7b',
  'voice/ru4.js': '3b3b4d1801',
  'voice/ru5.js': '0b801f37a3',
  'voice/ru6.js': '94c6c87be4',
  'voice/ru7.js': '4c26bf0d15',
  'voice/ru8.js': '34161025fc',
  'voice/ru9.js': '5678734686',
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
