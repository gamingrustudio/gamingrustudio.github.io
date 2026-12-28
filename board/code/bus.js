/* Board 121.5 — bus.js: Bus — городские автобусы. Едут по тем же дорогам, что такси, но по своему маршруту:
   платишь у остановки, садишься и выходишь там, где нужно */
'use strict';

const ROUTES = [
  { n: 1, c: '#d8281f', S: ['air', 'hall', 'mall', 'stadium'] },
  { n: 2, c: '#0a6cd6', S: ['theatre', 'museum', 'park', 'uni'] },
  { n: 3, c: '#2f9e58', S: ['planet', 'market', 'sport', 'square'] },
  { n: 4, c: '#8a4bc4', S: ['air', 'castle', 'circus', 'zoo'] },
  { n: 5, c: '#e07a1f', S: ['mall', 'clinic', 'park', 'air'] },
  { n: 6, c: '#0f8f8a', S: ['stadium', 'theatre', 'planet', 'hall'] }
];
const STOPS = {
  air: 'Аэропорт',
  hall: 'Ратуша',
  mall: 'Торговый центр',
  stadium: 'Стадион',
  theatre: 'Театр',
  museum: 'Музей',
  park: 'Парк',
  uni: 'Университет',
  planet: 'Планетарий',
  market: 'Рынок',
  sport: 'Спортплощадка',
  square: 'Площадь',
  castle: 'Старая крепость',
  circus: 'Цирк',
  zoo: 'Зоопарк',
  clinic: 'Больница'
};

const Bus = {
  fare: 3,
  /* места в салоне: x и z от середины автобуса */
  seats: [
    ['', -1.0, -1.35],
    ['', 1.0, 0.7],
    ['', -1.0, 2.75],
    ['', 1.0, -2.4]
  ],
  /* где стоят остановки на чертеже: у левой улицы своего квартала */
  places(towns) {
    const L = [['air', 584, -1150, 1]];
    for (const k in STOPS) {
      if (k === 'air') continue;
      for (const T of [towns[0], towns[1]]) {
        const s = T.spots.find((q) => q[0] === k);
        if (!s) continue;
        const big = s[1] % 4 === 2 ? 11.5 : 9.4;
        L.push([k, T.x0 + s[1] * T.bx + big, T.z0 - (s[2] + s[4] / 2) * T.bz + 22, 0]);
        break;
      }
    }
    return L;
  },
  /* навес, стекло, скамейка и столбик со знаком */
  draw(towns) {
    for (const [, x, z] of this.places(towns)) {
      const K = Kit;
      K.box(x + 0.3, 2.45, z, 1.9, 0.14, 4.6, '#2f3a44', 9, 0, true);
      K.box(x + 1.1, 0.35, z, 0.07, 2.1, 4.3, '#9cc4d8', 9, 0, true);
      for (const s of [-1, 1]) K.box(x + 1.05, 0, z + s * 2.15, 0.12, 2.5, 0.12, '#59636b', 9, 0, true);
      K.box(x + 0.75, 0.42, z, 0.42, 0.08, 2.6, '#8a6242', 9, 0, true);
      K.box(x + 0.75, 0, z, 0.3, 0.42, 1.8, '#59636b', 9, 0, true);
      K.box(x - 0.5, 0, z - 3, 0.1, 2.9, 0.1, '#59636b', 9, 0, true);
      K.box(x - 0.5, 2.3, z - 3, 0.08, 0.62, 0.62, '#0a6cd6', 9, 0, true);
    }
  },
  spots(app) {
    if (this.at !== Region.cur || !this.P) {
      this.at = Region.cur;
      this.P = this.places(app.world.towns).map(([k, u, v]) => [k, ...Bend.at(u, v)]);
    }
    return this.P;
  },
  near(w) {
    if ((w.h || 0) > 1) return null;
    return this.spots(w.app).find((q) => Math.hypot(q[1] - w.x, q[2] - w.z) < 5.5) || null;
  },
  /* маршруты этой долины: только остановки, которые здесь есть */
  way(r) {
    return r.S.filter((k) => this.P.some((q) => q[0] === k));
  },
  id(k) {
    return k === 'air' ? Region.cur + '.0' : 'p.' + k;
  },
  /* лист у остановки */
  open(app, k) {
    const e = $('#end');
    app.input.stop();
    e.className = 'card wide prize phone';
    e.hidden = false;
    let L = '';
    for (const r of ROUTES) {
      const S = this.way(r),
        i = S.indexOf(k);
      if (i < 0 || S.length < 2) continue;
      const next = [...S.slice(i + 1), ...S.slice(0, i)].map((q) => STOPS[q]);
      L += `<li><i class="rn" style="background:${r.c}">${r.n}</i><div><b>До «${next[0]}»</b><span>${next.slice(1).join(', ')}</span></div><button data-do="bus:${r.n}.${k}">Сесть ${Purse.coin}${this.fare}</button></li>`;
    }
    e.innerHTML = `<header><h2>${STOPS[k]}</h2><p class="rank"><span>Остановка автобуса</span></p></header><ul class="list">${L}</ul><button class="go" data-do="shut">Закрыть</button>`;
  },
  go(app, v) {
    const [n, k] = v.split('.'),
      r = ROUTES.find((q) => q.n === Number(n)),
      T = app.taxi,
      B = app.purse;
    if (B.d.c < this.fare) {
      app.radio.say(`Билет стоит ${this.fare}. Монеты дают за посадки и работу`, 3, 1, 'Водитель');
      return;
    }
    B.d.c -= this.fare;
    B.add('bus');
    B.show();
    app.save();
    $('#end').hidden = true;
    const S = this.way(r);
    T.cancel();
    T.bus = { r, S, i: (S.indexOf(k) + 1) % S.length };
    T.was = T.kind === 'bus' ? 'taxi' : T.kind;
    T.kind = 'bus';
    T.to = this.id(S[T.bus.i]);
    T.car = T.mesh();
    T.board(0);
    setTimeout(() => app.radio.say(`Маршрут ${r.n}. Следующая остановка «${STOPS[S[T.bus.i]]}»`, 3.6, 0, 'Водитель'), 900);
  },
  /* приехали на остановку: двери открыты семь секунд */
  stop(T) {
    const b = T.bus;
    T.wait = true;
    T.v = 0;
    b.t = 8;
    T.app.sound.touch(0.4);
    T.app.radio.say(`Остановка «${STOPS[b.S[b.i]]}»`, 3, 0, 'Водитель');
  },
  menu() {
    return '<button data-do="bus:out"><b>Выйти</b></button><button data-do="bus:on"><b>Ехать дальше</b></button>';
  },
  step(T, dt) {
    const b = T.bus;
    if (!b || !T.wait || b.t === undefined) return;
    if ((b.t -= dt) <= 0) this.on(T);
  },
  on(T) {
    const b = T.bus,
      from = b.S[b.i];
    b.t = undefined;
    b.i = (b.i + 1) % b.S.length;
    T.to = this.id(b.S[b.i]);
    T.wait = false;
    T.keys = '';
    T.path(T.route(this.id(from)));
    T.r = T.head(1);
    T.v = 0;
    T.app.radio.say(`Следующая остановка «${STOPS[b.S[b.i]]}»`, 3, 0, 'Водитель');
  },
  act(app, v) {
    const T = app.taxi;
    if (v === 'out') {
      if (T.bus && T.wait) {
        T.bus.t = undefined;
        app.walk.fade(() => T.out());
      }
    } else if (v === 'on') {
      if (T.bus && T.wait) this.on(T);
    } else this.go(app, v);
  },
  /* вышли из автобуса: такси снова такси */
  end(T) {
    if (!T.bus) return;
    T.bus = null;
    T.kind = T.was || 'taxi';
  },
  room(app) {
    return this.R || (this.R = new Wagon('bus', app));
  }
};
