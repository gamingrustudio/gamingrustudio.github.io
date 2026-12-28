/* Board 121.5 — region.js: Region — четыре долины одна за другой, в каждой свой город и аэропорт.
   Загружена всегда одна, остальные телефон собирает, пока самолёт идёт в облаках над перевалом */
'use strict';

const REGIONS = [
  {
    n: 'Худжанд',
    a: 'Худжанд',
    t: 'Город у моря: порт, пляжи и высотки вдоль берега',
    land: 'coast',
    parts: {
      main: ['Портовый', 'Маячный', 'Адмиралтейский', 'Парусный'],
      west: ['Старая Пристань', 'Янтарный', 'Крепость Семи Ветров', 'Рыбный Рынок'],
      lux: 'Золотой Берег',
      low: 'Причальный',
      bay: 'Ракушечный',
      green: 'Виноградный',
      tech: 'Судостроительный',
      campus: 'Морская Академия',
      air: 'Чайкино'
    },
    cost: [15000, 15],
    s: 41.7,
    core: 0.62,
    gold: 0,
    snow: 0,
    seed: 1900,
    flip: 1,
    horns: [
      [-1700, -8300, 2300, 1.05],
      [2900, -7400, 2700, 1.05],
      [-4100, -2600, 2200, 1.0],
      [4100, 2100, 1900, 1.0],
      [-4200, 6100, 2000, 1.0],
      [4300, 8300, 2100, 1.0]
    ]
  },
  {
    n: 'Чорух',
    a: 'Чорух',
    t: 'Острова с мостами. Здесь живёт уборщик, который умеет сажать самолёты',
    land: 'isle',
    parts: {
      main: ['Остров Ветров', 'Старая Гавань', 'Остров Мастеров', 'Парковый Остров', 'Остров Зеркал', 'Новая Гавань', 'Остров Маяка', 'Тихий Остров'],
      west: ['Крепостной Остров', 'Остров Мельниц', 'Садовый Остров', 'Остров Циркачей', 'Туманный Остров', 'Остров Книг', 'Песчаный Остров', 'Дальний Остров'],
      lux: 'Премиум Сити',
      low: 'Рыбацкий Остров',
      bay: 'Коралловый Остров',
      green: 'Апельсиновый Остров',
      tech: 'Остров Инженеров',
      campus: 'Остров Знаний',
      air: 'Лётный Остров'
    },
    s: 0,
    core: 1,
    gold: 0,
    snow: 0,
    seed: 0,
    flip: 0,
    horns: Alps.horns.slice()
  },
  {
    n: 'Душанбе',
    a: 'Душанбе',
    t: 'Тут всегда зима. Озеро замёрзло, люди катаются на коньках',
    land: 'snow',
    parts: {
      main: ['Ледяной Центр', 'Снежный', 'Горнолыжный', 'Северное Сияние'],
      west: ['Северная Крепость', 'Каминный', 'Медвежий', 'Старые Сани'],
      lux: 'Хрустальный Сити',
      low: 'Еловый',
      bay: 'Катковый',
      green: 'Сосновый Бор',
      tech: 'Рудный',
      campus: 'Обсерваторный',
      air: 'Перевальный'
    },
    cost: [20000, 25],
    s: 88.3,
    core: 1.5,
    gold: 0,
    snow: 1,
    seed: 5200,
    flip: 1,
    horns: [
      [900, -8200, 3050, 1.1],
      [-2700, -8000, 2300, 0.95],
      [3900, -1200, 2350, 1.0],
      [-4100, 3300, 2300, 0.95],
      [4000, 6300, 2450, 1.0],
      [-3900, 9200, 2200, 1.0]
    ]
  },
  {
    n: 'Гулистон',
    a: 'Гулистон',
    t: 'Пустыня: барханы, красные скалы и пальмы',
    land: 'sand',
    parts: {
      main: ['Оазис', 'Караванный', 'Базарный', 'Красные Скалы'],
      west: ['Древняя Цитадель', 'Гончарный', 'Верблюжий', 'Ковровый'],
      lux: 'Город Солнца',
      low: 'Глиняный',
      bay: 'Пальмовый',
      green: 'Финиковый',
      tech: 'Солнечные Поля',
      campus: 'Звездочётов',
      air: 'Миражный'
    },
    cost: [40000, 40],
    s: 133.1,
    core: 1.2,
    gold: 0,
    snow: 0,
    seed: 8800,
    flip: 0,
    horns: [
      [-300, -8700, 2100, 0.9],
      [3300, -6800, 1900, 0.95],
      [-3900, -900, 1850, 1.0],
      [4200, 3900, 2250, 1.05],
      [-4300, 5200, 1700, 0.95]
    ]
  }
];

const Region = {
  cur: 1,
  span: 13000,
  home: 1,
  get at() {
    return REGIONS[this.cur];
  },
  /* пустыня */
  dry() {
    return this.at.land === 'sand';
  },
  /* есть ли такая долина вообще */
  is(i) {
    return i >= 0 && i < REGIONS.length;
  },
  /* открыта ли она: с версии 0.50 открыты все города */
  has(i) {
    return this.is(i);
  },
  open: {},
  /* сколько добрых дел и заданий сделал герой */
  deeds(app) {
    const s = app.purse.d.st;
    return ['order', 'help', 'save', 'task', 'fires', 'trials'].reduce((a, k) => a + (s[k] || 0), 0);
  },
  /* чего не хватает, чтобы открыть долину: пустая строка — можно */
  lock(app, i) {
    if (this.has(i)) return '';
    const s = i > this.home ? -1 : 1;
    /* города открываются по порядку: дальше ближнего не улететь */
    if (!this.has(i + s)) return 'Сначала открой город ' + REGIONS[i + s].n;
    const [cost, n] = REGIONS[i].cost;
    return app.purse.d.c >= cost || this.deeds(app) >= n ? '' : 'Пока не хватает';
  },
  buy(app, i) {
    if (this.has(i) || this.lock(app, i)) return false;
    const [cost, n] = REGIONS[i].cost,
      B = app.purse;
    if (this.deeds(app) < n) {
      B.d.c -= cost;
      B.show();
    }
    this.open[i] = 1;
    app.cfg.open = this.open;
    app.save();
    app.sound.beep(523, 0.12, 0.08);
    app.sound.beep(784, 0.2, 0.08, 0.12);
    app.sound.beep(1046, 0.3, 0.08, 0.26);
    B.toast(REGIONS[i].n, 'Город открыт');
    app.radio.say('Город открыт! Туда можно улететь на самолёте', 4, 0, REGIONS[i].n);
    return true;
  },
  /* карточка закрытого города: что за место и что нужно */
  card(app, i, go) {
    const r = REGIONS[i],
      [cost, n] = r.cost,
      why = this.lock(app, i),
      d = Math.min(n, this.deeds(app)),
      free = this.deeds(app) >= n;
    return `<h2>${r.n}</h2><p>${r.t}</p><p class="need"><b>${Purse.coin}${cost.toLocaleString('ru-RU')}</b><span>или</span><b>${d} / ${n}</b><span>${OPEN ? 'заданий и добрых дел' : 'заданий и заказов'}</span></p><button data-do="${go}.${i}" ${why ? 'disabled' : ''}>${why || (free ? 'Открыть бесплатно' : 'Открыть город')}</button>`;
  },
  /* как называется район в этой точке. У каждого города свои названия, у каждого острова тоже */
  part(x, z, towns) {
    const D = REGIONS[this.cur].parts;
    for (const [k, T] of towns.entries()) {
      if (!T.covers(x, z, 0)) continue;
      const p = Bend.back(x, z),
        i = Math.floor((p[0] - T.x0) / T.bx),
        j = Math.floor((T.z0 - p[1]) / T.bz);
      if (T.lux && Math.abs(i - T.lux[0]) < 3 && Math.abs(j - T.lux[1]) < 3) return D.lux;
      if (T.q) return D[T.q] || '';
      if (T.low) return D.low;
      const L = k ? D.west : D.main;
      if (T.isle && T.isle.C.size) return L[T.isle.name(i, j) % L.length];
      /* обычный город делим на четыре района */
      return L[(i > T.nx / 2 ? 1 : 0) + (j > T.nz / 2 ? 2 : 0)];
    }
    return '';
  },
  /* настроить горы и озеро под эту долину */
  set(i) {
    this.cur = i;
    const r = REGIONS[i];
    Alps.s = r.s;
    Alps.kind = r.land;
    if (!r.more) {
      /* ещё десять вершин по бокам долины, у каждой долины свои */ r.more = r.horns.slice();
      for (let k = 0; k < 10; k++) {
        const h = (n) => Kit.hash(k * 3 + n, i * 7 + 2),
          s = k % 2 ? 1 : -1;
        r.more.push([
          s * (3600 + h(1) * 2600),
          -6800 + k * 1950 + h(2) * 900,
          1650 + h(3) * 1050,
          0.95 + h(4) * 0.3
        ]);
      }
    }
    Alps.horns = r.more;
    for (const h of r.more)
      if (h[1] > -5500 && h[1] < 4400 && Math.abs(h[0]) < 5000 && !h.wide) {
        h.wide = 1;
        h[0] = Math.sign(h[0]) * (Math.abs(h[0]) * 0.5 + 3350);
      }
    Alps.H = null;
    Lake.s = r.s;
    Paint.u.uGold.value = r.gold;
    Paint.u.uSand.value = r.land === 'sand' ? 1 : 0;
  },
  /* города долины: место одно и то же, дома, кварталы и центр разные */
  towns(i) {
    const r = REGIONS[i],
      L = [
        {
          main: true,
          seed: 4242,
          x0: 830,
          z0: 3000,
          nx: 21,
          nz: 42,
          core0: [4, 19],
          sub: [15, 20],
          lux: [15, 31],
          east: 10,
          spots: [
            ['stadium', 6, 9, 2, 2],
            ['park', 2, 22, 2, 3],
            ['works', 7, 36, 3, 4],
            ['mall', 0, 14, 2, 1],
            ['station', 0, 28, 1, 4],
            ['church', 5, 25, 1, 1],
            ['school', 7, 28, 1, 1],
            ['clinic', 1, 8, 1, 1],
            ['square', 4, 17, 1, 1],
            ['bank', 5, 19, 1, 1],
            ['square', 3, 6, 1, 1],
            ['market', 2, 12, 1, 1],
            ['sport', 7, 20, 2, 2],
            ['pool', 4, 31, 1, 1],
            ['garden', 8, 13, 1, 2],
            ['garden', 1, 37, 2, 2],
            ['garden', 5, 2, 2, 2],
            ['garden', 6, 16, 1, 1],
            ['garden', 3, 34, 1, 2],
            ['hall', 4, 21, 1, 1],
            ['museum', 3, 15, 1, 1],
            ['fire', 8, 24, 1, 1],
            ['pol', 6, 22, 1, 1],
            ['gas', 0, 20, 1, 1],
            ['gas', 9, 7, 1, 1],
            ['uni', 2, 27, 1, 1],
            ['libr', 5, 14, 1, 1],
            ['fair', 8, 32, 1, 1],
            ['gas', 6, 32, 1, 1],
            /* новый район */ ['biz', 14, 18, 2, 2],
            ['theatre', 16, 21, 1, 1],
            ['square', 14, 21, 1, 1],
            ['build2', 17, 15, 2, 1],
            ['hotel', 16, 17, 1, 1],
            ['planet', 13, 22, 1, 1],
            ['tv', 10, 30, 1, 1],
            ['kart', 18, 5, 2, 2],
            ['botan', 12, 10, 2, 2],
            ['sport', 12, 33, 2, 2],
            ['garden', 11, 24, 2, 2],
            ['garden', 18, 20, 2, 2],
            ['garden', 14, 4, 2, 2],
            ['garden', 15, 36, 2, 2],
            ['pool', 15, 9, 1, 1],
            ['school', 12, 16, 1, 1],
            ['school', 17, 33, 1, 1],
            ['clinic', 18, 13, 1, 1],
            ['gas', 11, 20, 1, 1],
            ['market', 16, 25, 1, 1],
            ['depo', 11, 37, 2, 1],
            ['fair', 19, 36, 1, 1],
            ['fire', 13, 27, 1, 1],
            ['mall', 13, 13, 2, 1],
            ['park', 18, 27, 2, 3]
          ]
        },
        {
          flip: true,
          seed: 777,
          x0: -3802,
          z0: 2700,
          nx: 22,
          nz: 40,
          core0: [18, 17],
          sub: [5, 18],
          west: 11,
          shift: 11,
          spots: [
            ['park', 3, 20, 2, 3],
            ['mall', 9, 9, 2, 1],
            ['church', 6, 24, 1, 1],
            ['school', 8, 27, 1, 1],
            ['clinic', 5, 10, 1, 1],
            ['works', 0, 34, 3, 4],
            ['stadium', 1, 12, 2, 2],
            ['square', 7, 15, 1, 1],
            ['bank', 8, 17, 1, 1],
            ['square', 9, 23, 1, 1],
            ['market', 5, 14, 1, 1],
            ['sport', 8, 30, 2, 2],
            ['pool', 2, 28, 1, 1],
            ['garden', 5, 5, 2, 2],
            ['garden', 9, 18, 1, 2],
            ['garden', 1, 6, 1, 2],
            ['garden', 6, 35, 2, 2],
            ['hall', 7, 19, 1, 1],
            ['museum', 6, 12, 1, 1],
            ['fire', 3, 17, 1, 1],
            ['pol', 8, 14, 1, 1],
            ['gas', 10, 21, 1, 1],
            ['gas', 4, 25, 1, 1],
            ['uni', 5, 30, 1, 1],
            ['libr', 7, 21, 1, 1],
            ['fair', 9, 3, 1, 1]
          ],
          /* старая крепость */ more: [
            ['castle', 4, 17, 2, 2],
            ['circus', 7, 21, 1, 1],
            ['zoo', 2, 11, 2, 2],
            ['mill', 1, 3, 1, 1],
            ['mill', 3, 2, 1, 1],
            ['mill', 0, 6, 1, 1],
            ['mill', 2, 36, 1, 1],
            ['market', 6, 16, 1, 1],
            ['square', 6, 19, 1, 1],
            ['museum', 4, 20, 1, 1],
            ['church', 3, 21, 1, 1],
            ['obser', 0, 20, 1, 1],
            ['park', 8, 26, 2, 3],
            ['garden', 2, 27, 2, 2],
            ['garden', 7, 8, 2, 2],
            ['garden', 1, 33, 2, 2],
            ['school', 5, 24, 1, 1],
            ['clinic', 8, 15, 1, 1],
            ['sport', 5, 31, 2, 2],
            ['libr', 7, 18, 1, 1],
            ['uni', 9, 22, 1, 1],
            ['pool', 3, 24, 1, 1],
            ['gas', 9, 12, 1, 1],
            ['hotel', 8, 19, 1, 1],
            ['fire', 6, 27, 1, 1],
            ['depo', 8, 35, 2, 1]
          ]
        },
        {
          low: true,
          seed: 313,
          x0: -1350,
          z0: -3260,
          nx: 20,
          nz: 8,
          core0: [10, 4],
          spots: [
            ['church', 10, 3, 1, 1],
            ['square', 9, 4, 1, 1],
            ['garden', 6, 1, 2, 2],
            ['sport', 12, 5, 2, 2],
            ['mill', 1, 2, 1, 1],
            ['mill', 18, 5, 1, 1],
            ['garden', 15, 1, 2, 2],
            ['school', 4, 5, 1, 1],
            ['market', 14, 4, 1, 1]
          ]
        }
      ];
    L.push(...LANDS.list(i));
    for (const T of L) {
      T.seed += r.seed;
      T.wide = r.core;
      T.bx = 142;
      T.bz = 128;
      if (T.shift) T.spots = T.spots.map(([k, a, ...q]) => [k, a + T.shift, ...q]).concat(T.more);
      if (r.flip && !T.q) {
        if (T.lux) T.lux = [T.lux[0], T.nz - 1 - T.lux[1]];
        if (T.sub) T.sub = [T.sub[0], T.nz - 1 - T.sub[1]];
        T.core0 = [T.core0[0], T.nz - 1 - T.core0[1]];
        T.spots = T.spots.map(([k, a, b, c, d]) => [k, a, T.nz - b - d, c, d]);
      }
      Sea.rule(T, i, L.indexOf(T));
    }
    return L.filter((T) => !T.gone);
  }
};
/* где аэропорт разрешает ездить по земле */
const onPort = (x, z) => (x > -430 && x < 480 && z > -3200 && z < 420) || (South.near(x, z) && x < 480);
/* свободные стоянки: сюда ставим самолёт игрока */
const STANDS = [4, 9, 14].map((i) => -640 - i * 78);

/* автопилот свободного полёта: сам выруливает, взлетает, летит через горы, садится и встаёт на стоянку */
class Autopilot {
  constructor(app) {
    this.app = app;
    this.on = false;
    this.c = { sx: 0, sy: 0, th: 0 };
  }
  go(to) {
    const p = this.app.p;
    this.to = to;
    this.on = true;
    this.way = null;
    this.say = '';
    this.set(
      p.gnd
        ? Math.abs(p.x) < 28 && p.z > -1700 && Math.abs(this.d(0, p.head)) < 40
          ? 'roll'
          : p.x > 385 || p.x < -305
            ? 'push'
            : 'taxi'
        : 'climb'
    );
  }
  stop() {
    this.on = false;
    this.west = 0;
    this.way = null;
    this.app.p.back = false;
  }
  set(k) {
    this.k = k;
    this.t = 0;
    const S = {
      push: 'Отъезжаем от здания аэропорта',
      taxi: 'Едем к полосе',
      roll: 'Взлетаем',
      climb: 'Набираем высоту',
      cruise: 'Летим: ' + REGIONS[this.to].a,
      down: 'Снижаемся',
      final: 'Заходим на посадку',
      land: 'Касание, тормозим',
      park: 'Едем к зданию аэропорта'
    }[k];
    if (S && S !== this.say) {
      this.say = S;
      this.app.radio.say(S, 2.4, 0, 'Автопилот');
    }
  }
  /* какая тяга держит такую скорость у этого самолёта */
  pull(v) {
    const R = this.app.p.range;
    return clamp((Math.min(v, R[1] * 0.97) - R[0]) / (R[1] - R[0]), 0, 1);
  }
  d(want, have) {
    return ((((want - have) % 360) + 540) % 360) - 180;
  }
  /* по земле от точки к точке. true — приехали */
  drive(P, v) {
    const p = this.app.p,
      c = this.c;
    if (!this.way) this.way = P.slice();
    const w = this.way[0];
    if (!w) return true;
    const dx = w[0] - p.x,
      dz = w[1] - p.z,
      r = Math.hypot(dx, dz),
      last = this.way.length === 1;
    if (
      r < (last ? 2.5 : 13) ||
      (last && r < 9 && Math.abs(this.d(Math.atan2(dx, -dz) / RAD, p.head)) > 80)
    ) {
      this.way.shift();
      return !this.way.length;
    }
    const e = this.d(Math.atan2(dx, -dz) / RAD, p.head);
    c.sx = clamp(e / 16, -1, 1);
    c.sy = 0;
    p.want = Math.min(v, Math.abs(e) > 25 ? 5 : 99, last ? 1.5 + r * 0.35 : 4 + r * 0.3);
    return false;
  }
  /* в воздухе: курс на точку, высота y, скорость v */
  fly(x, z, y, v, up) {
    const p = this.app.p,
      c = this.c,
      e = this.d(Math.atan2(x - p.x, p.z - z) / RAD, p.head);
    c.sx = clamp(e / 34, -0.85, 0.85);
    const g = clamp((y - p.y) * 0.05, -(up || 14), up || 14);
    c.sy = g / 32;
    c.th = this.pull(v);
    return Math.hypot(x - p.x, z - p.z);
  }
  step(dt) {
    const p = this.app.p,
      c = this.c,
      off = (this.to - Region.cur) * Region.span,
      k = this.k;
    this.t += dt;
    p.want = undefined;
    p.back = false;
    if (k === 'push') {
      p.back = true;
      c.sx = c.sy = 0;
      p.want = -4;
      if (p.x < 352 && p.x > -298) {
        p.back = false;
        this.way = null;
        this.set('taxi');
      }
    } else if (k === 'taxi') {
      const north = p.x > 180;
      if (
        this.drive(
          p.x < -200 || this.west
            ? ((this.west = 1),
              [
                [-292, Math.max(-470, Math.min(-470, p.z))],
                [-285, -432],
                [-262, -420],
                [-30, -420],
                [0, -445],
                [0, -490]
              ])
            : north
              ? [
                  [350, Math.min(p.z + 30, -440)],
                  [350, -430],
                  [205, -410],
                  [130, -390],
                  [130, -215],
                  [100, -200],
                  [22, -200],
                  [0, -235],
                  [0, -275]
                ]
              : [
                  [130, Math.min(-215, p.z + 20)],
                  [130, -215],
                  [100, -200],
                  [22, -200],
                  [0, -235],
                  [0, -275]
                ],
          15
        )
      ) {
        this.west = 0;
        this.set('roll');
      }
    } else if (k === 'roll') {
      p.want = 999;
      c.th = 1;
      c.sx = clamp(this.d(-p.x * 0.25, p.head) / 12, -1, 1);
      c.sy = p.v > p.up + 6 ? 0.32 : 0;
      if (!p.gnd && p.y > 40) this.set('climb');
    } else if (k === 'climb') {
      const near = !off && !this.far;
      if (near) this.way = null;
      if (p.y < 230) this.fly(p.x * 0.5, p.z - 900, 600, 150, 15);
      else {
        const top = near ? 1500 : 3280;
        this.fly(0, 11400, top, 190, 17);
        if (p.y > top - 160 || p.z > 10300) this.set(near ? 'base' : 'cruise');
      }
      if (off) this.far = true;
    } else if (k === 'cruise') {
      const r = this.fly(off + 900, -600, 3300, 275, 14);
      if (!off && r < 420) {
        this.far = false;
        this.set('down');
      }
    } else if (k === 'down') {
      const y = 760 + clamp((9600 - p.z) / 10200, 0, 1) * 2540;
      const r = this.fly(900, 10200, y, 150, 16);
      if (r < 420 || p.z > 9900) this.set('base');
    } else if (k === 'base') {
      const r = this.fly(0, 9300, 640, 120, 14);
      if (r < 700 || (Math.abs(p.x) < 500 && p.z < 9900 && p.z > 6500)) this.set('final');
    } else if (k === 'final') {
      const e = this.d(clamp(-p.x * 0.06, -28, 28), p.head),
        low = p.y < 11,
        g = low ? -0.9 * clamp(70 / p.v, 1, 3.4) : -3 + clamp((p.path - p.y) * 0.06, -5, 4);
      c.sx = clamp(e / 26, -0.7, 0.7);
      c.sy = g / 32;
      c.th = this.pull(
        p.z > 3600
          ? Math.min(105, p.range[1] * 0.75)
          : Math.max(p.range[0] * 1.08, Math.min(72, mix(p.range[0], p.range[1], 0.34)))
      );
      if (p.gnd) this.set('land');
      else if (p.z < -1500) {
        this.far = false;
        this.set('climb');
      }
    } else if (k === 'land') {
      c.sy = 0;
      c.sx = clamp(this.d(-p.x * 0.4, p.head) / 14, -1, 1);
      p.want = p.z > -1380 ? Math.min(24, p.up * 1.3) : 9;
      if (p.z < -1440) {
        this.way = null;
        this.set('park');
      }
    } else if (k === 'park') {
      const s =
        this.stand ||
        (this.stand =
          STANDS.slice()
            .sort((a, b) => Math.abs(a + 1500) - Math.abs(b + 1500))
            .find((q) => !(this.app.world.left || []).some((w) => w.x > 300 && Math.abs(w.z - q) < 40)) ||
          STANDS[1]);
      if (
        this.drive(
          [
            [0, -1475],
            [26, -1500],
            [118, -1500],
            [190, -1500],
            [335, -1500],
            [350, -1480],
            [350, s - 14],
            [368, s],
            [424, s]
          ],
          14
        )
      ) {
        this.on = false;
        this.stand = 0;
        p.want = 0;
        p.v = 0;
        p.head = 90;
        this.app.arrive();
      }
    }
    return c;
  }
}

/* большая карта: все долины сразу. Палец двигает, два пальца приближают */
class Atlas {
  constructor(app) {
    this.app = app;
    this.el = $('#atlas');
    this.cv = this.el.querySelector('canvas');
    this.x = this.cv.getContext('2d');
    this.pics = [];
    this.f = {};
    this.pick = Region.home;
    this.cv.addEventListener('pointerdown', (e) => {
      const [x, y] = Stage.at(e);
      this.f[e.pointerId] = [x, y];
      this.moved = Object.keys(this.f).length > 1 ? 99 : 0;
    });
    addEventListener('pointermove', (e) => {
      const q = this.f[e.pointerId];
      if (!q) return;
      const [x, y] = Stage.at(e),
        L = Object.values(this.f);
      if (L.length === 1) {
        this.cx -= (x - q[0]) / this.z;
        this.cy -= (y - q[1]) / this.z;
        this.moved += Math.abs(x - q[0]) + Math.abs(y - q[1]);
      } else {
        const o = L.find((w) => w !== q),
          a = Math.hypot(q[0] - o[0], q[1] - o[1]),
          b = Math.hypot(x - o[0], y - o[1]);
        this.zoom(b / Math.max(20, a));
      }
      q[0] = x;
      q[1] = y;
      this.draw();
    });
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(n, (e) => {
        const q = this.f[e.pointerId];
        if (!q) return;
        delete this.f[e.pointerId];
        if (n === 'pointerup' && this.moved < 9) this.tap(q[0], q[1]);
      });
    this.cv.addEventListener('wheel', (e) => {
      this.zoom(e.deltaY > 0 ? 0.88 : 1.14);
      this.draw();
    });
  }
  zoom(k) {
    this.z = clamp(this.z * k, this.z0, this.z0 * 9);
  }
  /* метры: x по всем долинам подряд, y — вниз по карте */
  spot(i) {
    return [(i + 0.5) * Region.span, -1500];
  }
  open() {
    const p = this.app.p;
    this.el.hidden = false;
    const w = this.cv.clientWidth,
      h = this.cv.clientHeight,
      q = Math.min(2, devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.cv.width = w * q;
    this.cv.height = h * q;
    this.q = q;
    this.z0 = Math.min(w / (Region.span * REGIONS.length), h / 20400) * 0.97;
    this.z = this.z0;
    this.cx = (Region.span * REGIONS.length) / 2;
    this.cy = 1500;
    this.me = [(Region.cur + 0.5) * Region.span + p.x, p.z];
    this.pick = this.app.auto2.on ? this.app.auto2.to : Region.cur;
    this.panel();
    this.draw();
    let i = 0;
    const next = () => {
      if (this.el.hidden) return;
      while (i < REGIONS.length && this.pics[i]) i++;
      if (i >= REGIONS.length) return;
      this.pics[i] = this.app.radar.paint(i, 24);
      this.draw();
      setTimeout(next, 30);
    };
    setTimeout(next, 30);
  }
  close() {
    this.el.hidden = true;
    this.f = {};
  }
  tap(x, y) {
    let b = 46,
      k = -1;
    REGIONS.forEach((r, i) => {
      const [a, c] = this.to(...this.spot(i)),
        d = Math.hypot(a - x, c - y);
      if (d < b) {
        b = d;
        k = i;
      }
    });
    if (k >= 0) {
      this.pick = k;
      this.app.sound.click();
      this.panel();
      this.draw();
    }
  }
  to(x, y) {
    return [(x - this.cx) * this.z + this.w / 2, (y - this.cy) * this.z + this.h / 2];
  }
  panel() {
    const i = this.pick,
      r = REGIONS[i],
      s = this.spot(i),
      d = Math.hypot(s[0] - this.me[0], s[1] - this.me[1]) / 1000,
      A = this.app.auto2,
      here = this.app.p.gnd && i === Region.cur;
    $('#a-info').innerHTML =
      `<h2>${r.a}</h2><p class="d">${here ? 'Ты здесь' : d.toFixed(1).replace('.', ',') + ' км'}</p><p>${r.n}. ${r.t}</p>`;
    const b = $('#a-go');
    b.disabled = here;
    b.querySelector('b').textContent = A.on && A.to === i ? 'Уже летим сюда' : 'Автопилот сюда';
    b.hidden = !Region.has(i);
    if (!Region.has(i)) $('#a-info').innerHTML = Region.card(this.app, i, 'town');
  }
  draw() {
    const x = this.x,
      W = Region.span,
      n = REGIONS.length;
    x.setTransform(this.q, 0, 0, this.q, 0, 0);
    x.fillStyle = '#2c5876';
    x.fillRect(0, 0, this.w, this.h);
    const V = (n * W - this.w / this.z) / 2;
    this.cx = V > 0 ? clamp(this.cx, (W * n) / 2 - V, (W * n) / 2 + V) : (W * n) / 2;
    const V2 = (20400 - this.h / this.z) / 2;
    this.cy = V2 > 0 ? clamp(this.cy, 1500 - V2, 1500 + V2) : 1500;
    for (let i = 0; i < n; i++) {
      const [a, b] = this.to(i * W, -8700),
        w = W * this.z,
        h = 20400 * this.z;
      if (this.pics[i]) {
        const c = this.pics[i],
          S = 24;
        x.drawImage(c, (7000 - W / 2) / S, 600 / S, W / S, 20400 / S, a, b, w + 0.5, h);
      } else {
        x.fillStyle = '#7d9463';
        x.fillRect(a, b, w, h);
      }
    }
    x.lineJoin = 'round';
    x.textAlign = 'center';
    const text = (t, a, b, f, c) => {
      x.font = f;
      x.strokeStyle = 'rgba(16,22,28,0.85)';
      x.lineWidth = 4;
      x.strokeText(t, a, b);
      x.fillStyle = c;
      x.fillText(t, a, b);
    };
    const A = this.app.auto2,
      [mx, my] = this.to(...this.me);
    if (this.pick !== Region.cur || !this.app.p.gnd) {
      const [tx, ty] = this.to(...this.spot(this.pick));
      x.strokeStyle = '#ffb000';
      x.lineWidth = 3;
      x.setLineDash(A.on && A.to === this.pick ? [] : [8, 7]);
      x.beginPath();
      x.moveTo(mx, my);
      x.lineTo(tx, ty);
      x.stroke();
      x.setLineDash([]);
    }
    REGIONS.forEach((r, i) => {
      const [a, b] = this.to(...this.spot(i)),
        on = i === this.pick;
      x.beginPath();
      x.arc(a, b, on ? 15 : 12, 0, 7);
      x.fillStyle = on ? '#ffb000' : '#ffffff';
      x.fill();
      x.lineWidth = 3;
      x.strokeStyle = '#10161c';
      x.stroke();
      x.save();
      x.translate(a, b);
      x.rotate(0.8);
      x.fillStyle = '#10161c';
      const k = on ? 0.62 : 0.5;
      x.scale(k, k);
      x.fill(Atlas.plane());
      x.restore();
      if (!Region.has(i)) {
        /* закрытый город: серый замок вместо самолёта */
        x.beginPath();
        x.arc(a, b, on ? 15 : 12, 0, 7);
        x.fillStyle = '#6b747b';
        x.fill();
        x.fillStyle = '#ffffff';
        x.fillRect(a - 5, b - 1, 10, 7);
        x.lineWidth = 2;
        x.strokeStyle = '#ffffff';
        x.beginPath();
        x.arc(a, b - 1, 3.4, Math.PI, 0);
        x.stroke();
      }
      text(r.a, a, b - 22, '700 18px "PT Narrow", sans-serif', '#fff');
    });
    x.save();
    x.translate(mx, my);
    x.rotate(this.app.p.head * RAD);
    x.scale(0.8, 0.8);
    x.lineWidth = 5;
    x.strokeStyle = '#10161c';
    x.fillStyle = '#ff5a3c';
    const P = Atlas.plane();
    x.stroke(P);
    x.fill(P);
    x.restore();
  }
  static plane() {
    return this.pl || (this.pl = new Path2D('M0-17L4-6 16 3V8L4 5 3 12 8 17H-8L-3 12-4 5-16 8V3L-4-6z'));
  }
}
