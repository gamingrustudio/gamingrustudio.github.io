/* =========================================================
   Put Block — Service Worker (офлайн-работа)
   Работает только на HTTPS (GitHub Pages) и в приложении
   из Google Play. При запуске двойным кликом (file://)
   не регистрируется — это нормально.

   ВАЖНО: при каждом обновлении игры на хостинге увеличивай
   CACHE_VERSION (например, 'putblock-1.0.1'), иначе у игроков
   останутся старые файлы.
   ========================================================= */
const CACHE_VERSION = 'putblock-6.2.1';

const PRECACHE = [
  './',
  './index.html',
  './style.css',
  './storage.js',
  './audio.js',
  './ads.js',
  './game.js',
  './manifest.json',
  './assets/fonts/rubik-cyrillic-600-normal.woff2',
  './assets/fonts/rubik-cyrillic-700-normal.woff2',
  './assets/fonts/rubik-latin-600-normal.woff2',
  './assets/fonts/rubik-latin-700-normal.woff2',
  './assets/img/logo.webp',
  './assets/img/logo-letters.webp',
  './assets/img/logo-b0.webp',
  './assets/img/mg-fish.webp',
  './assets/img/mg-diff.webp',
  './assets/img/mg-clean.webp',
  './assets/img/mini/bag.webp',
  './assets/img/mini/bear.webp',
  './assets/img/mini/bike.webp',
  './assets/img/mini/boot.webp',
  './assets/img/mini/car.webp',
  './assets/img/mini/chest.webp',
  './assets/img/mini/clock.webp',
  './assets/img/mini/crown.webp',
  './assets/img/mini/d-beach-a.webp',
  './assets/img/mini/d-beach-b.webp',
  './assets/img/mini/d-camp-a.webp',
  './assets/img/mini/d-camp-b.webp',
  './assets/img/mini/d-farm-a.webp',
  './assets/img/mini/d-farm-b.webp',
  './assets/img/mini/d-garage-a.webp',
  './assets/img/mini/d-garage-b.webp',
  './assets/img/mini/d-kitchen-a.webp',
  './assets/img/mini/d-kitchen-b.webp',
  './assets/img/mini/d-nursery-a.webp',
  './assets/img/mini/d-nursery-b.webp',
  './assets/img/mini/d-sea-a.webp',
  './assets/img/mini/d-sea-b.webp',
  './assets/img/mini/d-winter-a.webp',
  './assets/img/mini/d-winter-b.webp',
  './assets/img/mini/gold.webp',
  './assets/img/mini/guitar.webp',
  './assets/img/mini/helmet.webp',
  './assets/img/mini/kettle.webp',
  './assets/img/mini/lamp.webp',
  './assets/img/mini/perch.webp',
  './assets/img/mini/puffer.webp',
  './assets/img/mini/ray.webp',
  './assets/img/mini/salmon.webp',
  './assets/img/mini/scooter.webp',
  './assets/img/mini/shoe.webp',
  './assets/img/mini/silver.webp',
  './assets/img/mini/stripe.webp',
  './assets/img/mini/sword.webp',
  './assets/img/mini/tuna.webp',
  './assets/img/mini/vase.webp',
  './assets/img/logo-b1.webp',
  './assets/img/logo-b2.webp',
  './assets/img/logo-b3.webp',
  './assets/img/logo-b4.webp',
  './assets/img/studio-logo.webp',
  './assets/img/rays.webp',
  './assets/img/bg-red.webp',
  './assets/img/bg-green.webp',
  './assets/img/bg-yellow.webp',
  './assets/img/bg-purple.webp',
  './assets/img/bg-orange.webp',
  './assets/img/booster-shuffle.webp',
  './assets/img/booster-time.webp',
  './assets/img/booster-undo.webp',
  './assets/img/booster-bomb.webp',
  './assets/img/booster-rotate.webp',
  './assets/img/coin.webp',
  './assets/img/menu-shop.webp',
  './assets/img/menu-gift.webp',
  './assets/img/menu-games.webp',
  './assets/img/mg-snake.webp',
  './assets/img/mg-pixel.webp',
  './assets/img/mg-ttt.webp',
  './assets/img/mg-g2048.webp',
  './assets/img/mg-memory.webp',
  './assets/img/mg-oneline.webp',
  './assets/img/mg-sudoku.webp',
  './assets/img/mg-match.webp',
  './assets/img/mg-duel.webp',
  './assets/img/mg-bricks.webp',
  './assets/img/mg-mines.webp',
  './assets/img/mg-fifteen.webp',
  './assets/img/mg-flood.webp',
  './assets/img/mg-checkers.webp',
  './assets/img/mg-chess.webp',
  './assets/img/menu-stats.webp',
  './assets/img/menu-stages.webp',
  './assets/img/menu-settings.webp',
  './assets/img/menu-bug.webp',
  './assets/img/icon-fire.webp',
  './assets/img/icon-calendar.webp',
  './assets/img/icon-trophy.webp',
  './assets/img/icon-star.webp',
  './assets/img/icon-warning.webp',
  './assets/img/icon-target.webp',
  './assets/img/icon-pocket.webp',
  './assets/img/icon-frame.webp',
  './assets/img/icon-boom.webp',
  './assets/img/icon-share.webp',
  './assets/img/crown.webp',
  './assets/img/lock.webp',
  './assets/img/chest.webp',
  './assets/img/chest-open.webp',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-192-maskable.png',
  './assets/icons/icon-512-maskable.png',
  './assets/icons/shortcut-continue-96.png',
  './assets/icons/shortcut-continue-192.png',
  './assets/icons/shortcut-daily-96.png',
  './assets/icons/shortcut-daily-192.png',
  './assets/icons/shortcut-blitz-96.png',
  './assets/icons/shortcut-blitz-192.png',
  './privacy.html'
];

/* Установка: скачиваем все файлы игры в кэш */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      /* cache: 'reload' — мимо HTTP-кэша браузера, иначе новая версия
         могла заполниться старыми файлами (GitHub Pages: max-age 10 мин) */
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

/* Активация: удаляем кэши старых версий */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.indexOf('putblock-') === 0 && key !== CACHE_VERSION)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/* Запросы: сначала кэш, потом сеть. Страница с ?start=… (ярлыки)
   отдаётся из кэша как index.html. Чужие сайты не трогаем. */
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  /* соседняя игра Era of Provinces живёт в папке era и сама хранит свои файлы */
  if (url.pathname.indexOf('/era/') === 0 || url.pathname === '/era') {
    return;
  }

  /* сайт студии в папке studio */
  if (url.pathname.indexOf('/studio/') === 0 || url.pathname === '/studio') {
    return;
  }

  /* и «Живые слова» в папке slova тоже */
  if (url.pathname.indexOf('/slova/') === 0 || url.pathname === '/slova') {
    return;
  }

  /* змейка и самолёт — отдельные игры, у них свои кэши */
  if (/^\/(zmeika|board)(\/|$)/.test(url.pathname)) {
    return;
  }

  /* другие страницы (политика конфиденциальности) открываются сами собой, а не игрой */
  if (request.mode === 'navigate' && url.pathname !== '/' && !/\/index\.html$/.test(url.pathname)) {
    event.respondWith(caches.match(request, { ignoreSearch: true }).then((cached) => cached || fetch(request)));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html', { ignoreSearch: true })
        .then((cached) => cached || fetch(request))
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
