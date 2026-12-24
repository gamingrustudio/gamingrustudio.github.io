/* Игра без интернета. Файл собирает make_sw.py: после любой правки игры собрать заново.
   CORE скачивается сразу, REST (музыка, голоса, картинки) следом. У каждого файла своя метка:
   при обновлении заново качается только то, что изменилось. */
const NAME = 'epoha-files', BUILD = '70b1b217';
const CORE = [
  ['ads.js', '45a5e284c0', 1732],
  ['ages.js', '1def4b48aa', 30046],
  ['arms.js', 'b2c33a1316', 24456],
  ['armsui.js', '7c1eb611ee', 23061],
  ['art.js', 'f5d621ad9c', 3514],
  ['assets/adviser.webp', '402908e203', 14598],
  ['assets/faces/build.webp', 'd7296bd62f', 8624],
  ['assets/faces/gold.webp', '77addf091c', 8902],
  ['assets/faces/guard.webp', '7e0b793393', 8092],
  ['assets/faces/harsh.webp', '450e5c0880', 10500],
  ['assets/faces/just.webp', '5dbe190bb5', 7610],
  ['assets/faces/war.webp', '714b740cec', 8008],
  ['assets/faces/wise.webp', 'b377cee844', 11414],
  ['assets/flags.webp', '5c8ebd0faf', 141390],
  ['assets/fonts/golos-text-cyrillic-400-normal.woff2', '15a5cbadfc', 6960],
  ['assets/fonts/golos-text-cyrillic-700-normal.woff2', '42db867ddf', 7108],
  ['assets/fonts/golos-text-latin-400-normal.woff2', 'c8246f55db', 11992],
  ['assets/fonts/golos-text-latin-700-normal.woff2', '1ac7742b82', 12380],
  ['assets/guide.webp', '73f7ba2ce2', 14644],
  ['assets/icon-192.png', '6b4237c3f8', 75875],
  ['assets/icon-512-mask.png', 'e760cddbd0', 310971],
  ['assets/icon-512.png', 'b96dd9421d', 484880],
  ['assets/icon-512.webp', '6b0eed2221', 63906],
  ['assets/icons.webp', '9c01f5698e', 211158],
  ['assets/icons2.webp', 'e4974c5aa7', 256468],
  ['assets/lands/af.webp', '35110f085a', 13092],
  ['assets/lands/as.webp', 'c761185dd9', 20200],
  ['assets/lands/eu.webp', '3427112e36', 23282],
  ['assets/lands/na.webp', '37b07fac00', 22962],
  ['assets/lands/now.webp', '52e21e84be', 63356],
  ['assets/lands/oc.webp', '9b683938e7', 11940],
  ['assets/lands/sa.webp', '5e99ffe829', 13346],
  ['assets/lands/world.webp', '6f27a33863', 52180],
  ['assets/lock-open.webp', 'eb7cceb79c', 7584],
  ['assets/lock.webp', 'b798cf424e', 7140],
  ['assets/splash/gleam.webp', 'a2c98381c7', 14746],
  ['assets/splash/hero.webp', 'c2f3b38674', 61506],
  ['assets/splash/map-0.webp', 'e89b74eb3e', 52022],
  ['assets/splash/map-1.webp', '84b0d13c93', 21922],
  ['assets/splash/map-2.webp', 'b8040cd377', 32262],
  ['assets/splash/map-3.webp', '95c711c3e1', 34146],
  ['assets/splash/map-4.webp', '01fa08d365', 11118],
  ['assets/splash/menu.webp', '9aa03d83bd', 34566],
  ['audio.js', '7d71a2f73f', 9704],
  ['battle.js', '5430f6f96e', 9332],
  ['bloc.js', '644119a284', 14328],
  ['boot.js', 'fba4fd0316', 1814],
  ['borders.js', '54f8566e77', 5635],
  ['chapters.js', '4a29720596', 42586],
  ['coach.js', '221b2674e0', 22607],
  ['court.js', 'ba8c94b582', 13669],
  ['courtui.js', '09d155eca2', 6304],
  ['deeds.js', '002a7e430b', 9889],
  ['ease.js', 'c9a6ec3da7', 14144],
  ['editor.js', '13e94cb2bf', 10987],
  ['engine.js', 'a792dab1e2', 40702],
  ['events.js', '290abf4dfb', 10342],
  ['extra.js', '7ada4748ff', 28219],
  ['extraui.js', 'e1442f6458', 16857],
  ['faith.js', '43db161d70', 8805],
  ['fate.js', 'daddfe1739', 21864],
  ['fateui.js', '58468bbea2', 6459],
  ['film.js', '783ed0a195', 3428],
  ['finale.js', '2272749de8', 10688],
  ['flags.js', '2a4f02544a', 31536],
  ['game.js', '4c33c369ce', 24034],
  ['grow.js', '2c3bd8d81d', 6053],
  ['history.js', '7a9aa2e663', 51104],
  ['index.html', '85446d6043', 14259],
  ['intro.js', '5a1989234f', 87498],
  ['layers.js', 'f0a9fef4b4', 9558],
  ['letters.js', 'c1913c22cf', 4900],
  ['links.js', '7b180ac226', 6825],
  ['manifest.json', 'ed8dd0bcb6', 854],
  ['maps/af.js', '616700c839', 47715],
  ['maps/as.js', 'fb739257a6', 86908],
  ['maps/eu.js', 'cbca6b8f51', 71564],
  ['maps/na.js', '1309195222', 93215],
  ['maps/now.js', '8b74b059ca', 388725],
  ['maps/oc.js', 'a906f0a9ad', 27469],
  ['maps/sa.js', '5828292a98', 40048],
  ['maps/world.js', 'e8d92f42ba', 402843],
  ['menu.js', '431eec1118', 13701],
  ['modern.js', '2e6e1bd786', 39257],
  ['offline.js', '1c26f9086f', 7384],
  ['panel.js', 'c409b55a57', 15810],
  ['polish.js', '6c91edc236', 11204],
  ['power.js', '9388438c3c', 35887],
  ['privacy.html', '7cf934098a', 2973],
  ['quests.js', 'a3138ee696', 8818],
  ['quick.js', '9273ef6156', 3526],
  ['realm.js', '4d3ceffb95', 16872],
  ['regent.js', 'f0a4ec5634', 7344],
  ['riches.js', 'b85ecf07bb', 19783],
  ['richesui.js', '399820b483', 7035],
  ['saga.js', 'e894d26181', 34623],
  ['samples.js', '180861de05', 161854],
  ['send.html', 'fc6f6f184b', 3072],
  ['splash.js', '93507a8f10', 4647],
  ['starts.js', '0074fada01', 73820],
  ['state.js', '3175b6756c', 8767],
  ['stateui.js', '2670d2519e', 15398],
  ['storage.js', '61a6f546b6', 3361],
  ['style.css', 'b231f09e84', 51213],
  ['talks.js', '398bf84b3d', 17599],
  ['treeui.js', 'ee982cb5c4', 7333],
  ['ui.js', '8010f9caf5', 5658],
  ['union.js', '839d1cda82', 17207],
  ['view.js', '7f0fe98dd3', 25697],
  ['voice.js', '6149bf06e7', 9257],
  ['way.js', '9aa34c99d5', 4115],
  ['windows.js', 'ab9f79a2a9', 28082],
  ['world.js', '6550c2f2c5', 1925]
];
const REST = [
  ['assets/events/1.webp', '954c791147', 14404],
  ['assets/events/10.webp', 'a158fd132b', 14160],
  ['assets/events/11.webp', 'b36c574645', 12708],
  ['assets/events/12.webp', '75137e3d25', 16102],
  ['assets/events/13.webp', 'e330324fa5', 16916],
  ['assets/events/14.webp', '24e3f2c95d', 16856],
  ['assets/events/15.webp', 'e6195e93b6', 16310],
  ['assets/events/16.webp', '3e578b5318', 14902],
  ['assets/events/17.webp', '3a4b70aff1', 17324],
  ['assets/events/18.webp', '1c6fdc6a54', 18290],
  ['assets/events/19.webp', 'dab8c9a9cd', 12660],
  ['assets/events/2.webp', '6e7026e6f0', 16078],
  ['assets/events/20.webp', '3532228354', 16348],
  ['assets/events/21.webp', 'b6ab2b6ff2', 17464],
  ['assets/events/22.webp', 'fe1b3b0273', 10380],
  ['assets/events/23.webp', '3af0dbf459', 15186],
  ['assets/events/24.webp', 'c64a02d6f6', 16256],
  ['assets/events/25.webp', 'f5924f1c93', 21310],
  ['assets/events/26.webp', 'f5d8415aec', 24116],
  ['assets/events/27.webp', '61d6d2a2f6', 27874],
  ['assets/events/28.webp', 'f4114985da', 29316],
  ['assets/events/29.webp', '2b927f17b6', 28946],
  ['assets/events/3.webp', 'f8261b0df4', 17904],
  ['assets/events/30.webp', '6a16c89d9f', 30316],
  ['assets/events/31.webp', 'af001023b0', 26456],
  ['assets/events/32.webp', '00de9f02d6', 19302],
  ['assets/events/33.webp', 'f970ed5f2c', 27020],
  ['assets/events/34.webp', '8871e1e7c7', 28062],
  ['assets/events/35.webp', '7725f74900', 29376],
  ['assets/events/36.webp', '60caadd1ce', 28516],
  ['assets/events/37.webp', 'dd8b9e1284', 23852],
  ['assets/events/38.webp', 'ba434a9728', 23402],
  ['assets/events/39.webp', 'fdf38e641b', 9540],
  ['assets/events/4.webp', '0a12f3e8df', 7232],
  ['assets/events/40.webp', 'eadcb8cbec', 22138],
  ['assets/events/41.webp', 'c12959e3c8', 23328],
  ['assets/events/42.webp', '74462de416', 26502],
  ['assets/events/5.webp', '64c3f9c8d3', 17372],
  ['assets/events/6.webp', '585e581ab8', 16442],
  ['assets/events/7.webp', '07fec84e46', 21080],
  ['assets/events/8.webp', 'edb7a23f40', 19842],
  ['assets/events/9.webp', '02028cfc86', 14762],
  ['assets/music/asia.mp3', 'f97a64a808', 1241383],
  ['assets/music/dance.mp3', '887dda2126', 676511],
  ['assets/music/desert.mp3', '75fcb634fe', 1181511],
  ['assets/music/explore.mp3', '907e949306', 2815000],
  ['assets/music/inn.mp3', '9a0d40f5f7', 1266461],
  ['assets/music/night.mp3', '7390d88a8c', 2820329],
  ['assets/music/tribe.mp3', '1ead6c2667', 1815346],
  ['assets/music/war1.mp3', 'a4e8cd0ed7', 947663],
  ['assets/music/war2.mp3', '5ce6953e9b', 2267682],
  ['assets/music/war3.mp3', '9e6f460a42', 2836316],
  ['assets/voice/calls.js', 'b18977be80', 386900],
  ['assets/voice/events1.js', 'b54951a591', 376864],
  ['assets/voice/events2.js', 'ad1d431c20', 387879],
  ['assets/voice/events3.js', 'f95882f899', 388549],
  ['assets/voice/events4.js', '86416bd6b0', 380749],
  ['assets/voice/events5.js', '7afdb3cb98', 369325],
  ['assets/voice/events6.js', '84bb9d10c7', 366038],
  ['assets/voice/events7.js', 'ab1bbb1617', 308171],
  ['assets/voice/guide1.js', '110a277796', 389748],
  ['assets/voice/guide10.js', '8c0f5acc29', 314672],
  ['assets/voice/guide2.js', '3aa8a15964', 354990],
  ['assets/voice/guide3.js', 'a3818cb8f7', 68689],
  ['assets/voice/guide4.js', '9022f4d6c0', 389936],
  ['assets/voice/guide5.js', '85f85bcf57', 390346],
  ['assets/voice/guide6.js', '7de8deddb4', 398149],
  ['assets/voice/guide7.js', '626638559f', 359695],
  ['assets/voice/guide8.js', '3c8e759cd9', 389002],
  ['assets/voice/guide9.js', '72fa845750', 360107],
  ['assets/voice/saga1.js', '82e1f607cb', 384245],
  ['assets/voice/saga10.js', 'c67b9b19c8', 331085],
  ['assets/voice/saga11.js', '0206212e65', 348222],
  ['assets/voice/saga12.js', '73d744b480', 304804],
  ['assets/voice/saga2.js', '961ed90906', 355279],
  ['assets/voice/saga3.js', '7356316d91', 375509],
  ['assets/voice/saga4.js', '6b0f7f2e3b', 361998],
  ['assets/voice/saga5.js', '9eff409935', 374841],
  ['assets/voice/saga6.js', '20019ba4d1', 104659],
  ['assets/voice/saga7.js', '5b2c6fb822', 280274],
  ['assets/voice/saga8.js', '49e8a485f4', 388203],
  ['assets/voice/saga9.js', '6f9f6100f5', 379206]
];
const ALL = CORE.concat(REST), key = (r) => new URL(r[0] + '?v=' + r[1], self.registration.scope).href, KEYS = new Map(ALL.map((r) => [new URL(r[0], self.registration.scope).href, key(r)]));

const size = (L) => L.reduce((n, r) => n + r[2], 0);
const tell = async (m) => { for (const w of await self.clients.matchAll({ includeUncontrolled: true })) w.postMessage(m); };

/* скачать один файл, если такого ещё нет */
const get = async (c, r) => {
  const k = key(r); if (await c.match(k)) return; const a = await fetch(k, { cache: 'no-cache' }); if (a.status !== 200) throw new Error(r[0]);
  await c.put(k, a);
};
/* основа нужна обязательно: при обрыве связи ждём и пробуем снова */
const hard = async (c, r) => { for (let n = 1; ; n++) try { return await get(c, r); } catch (x) { if (n > 6) throw x; await new Promise((f) => setTimeout(f, 900 * n)); } };
self.addEventListener('install', (e) => e.waitUntil((async () => { const c = await caches.open(NAME); let done = 0; const all = size(ALL); for (let i = 0; i < CORE.length; i += 8) { const L = CORE.slice(i, i + 8); await Promise.all(L.map((r) => hard(c, r))); done += size(L); await tell({ k: 'fill', done, all }); } await self.skipWaiting(); })()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const c = await caches.open(NAME), good = new Set(ALL.map(key)); for (const q of await c.keys()) if (!good.has(q.url)) await c.delete(q);
  await self.clients.claim();
})()));

let busy = null, stopped = false;
const fill = async () => {
  const c = await caches.open(NAME), have = new Set((await c.keys()).map((q) => q.url)), left = ALL.filter((r) => !have.has(key(r))); let done = size(ALL) - size(left), fail = 0; const all = size(ALL);
  await tell({ k: 'fill', done, all });
  for (let i = 0; i < left.length && !stopped; i += 2) { await Promise.all(left.slice(i, i + 2).map((r) => get(c, r).then(() => { done += r[2]; }, () => { fail++; }))); await tell({ k: 'fill', done, all }); if (fail > 3) break; }
  if (fail) await tell({ k: 'fill', done, all, fail });
};
self.addEventListener('message', (e) => { if (e.data === 'stop') { stopped = true; return; } if (e.data !== 'fill') return; stopped = false; busy = busy || fill().finally(() => { busy = null; }); e.waitUntil(busy); });

/* музыке браузер просит кусок файла: отрезаем его сами */
const part = async (a, range) => {
  const b = await a.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range), n = b.byteLength, from = m[1] ? +m[1] : Math.max(0, n - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from >= n) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': a.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${n}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
};
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url); u.search = u.hash = ''; let h = u.href; if (h === self.registration.scope) h += 'index.html';
  const k = KEYS.get(h); if (!k) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), r = e.request.headers.get('range'); let a = await c.match(k);
    if (!a) { const f = await fetch(e.request); if (f.status === 200) { const q = f.clone(); e.waitUntil(c.put(k, q).catch(() => {})); } return f; }
    return r ? part(a, r) : a;
  })());
});
