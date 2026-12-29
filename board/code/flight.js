/* Board 121.5 — flight.js: Flight — настоящий рейс: запуск, руление, взлёт, маршрут, заход, посадка и разбор.
   Отсюда же уроки, задания, аварии и директорский автопилот */
'use strict';

/* аэропорты: X — место на общей карте всех долин, head — куда летим при посадке, freq — частота вышки */
const PORTS = [
  ['ХДЖ', 122],
  ['ЧРХ', 120.5],
  ['ДШБ', 123],
  ['ГЛС', 119.5]
].map(([code, freq], i) => ({ reg: i, code, freq, n: REGIONS[i].n, X: i * Region.span, z: 0, head: 0, len: 3000 }));
const southOf = (i) => ({
  reg: i,
  code: 'ЮЖН',
  freq: 121,
  n: 'Южный аэропорт',
  X: i * Region.span + 100,
  z: 8750,
  head: 180,
  len: 1600,
  south: true
});
/* дорожка от стоянки до полосы */
const TAXI = [
  [350, -470],
  [350, -430],
  [205, -410],
  [130, -390],
  [130, -215],
  [100, -200],
  [62, -200]
];
/* уроки. start — откуда начинаем, list — что нажать, end — когда урок сдан */
const LESSONS = [
  {
    n: 'Кабина',
    t: 'Где что находится. Стрелка покажет каждый прибор',
    start: 'run',
    list: (f) =>
      [
        ['batt', 'Потолок: аккумулятор'],
        ['belts', 'Потолок: табло «Ремни»'],
        ['lights', 'Потолок: фары'],
        ['headUp', 'Пульт: ручка курса'],
        ['altUp', 'Пульт: ручка высоты'],
        ['freqUp', 'Тумба: радио'],
        ['abrk', 'Тумба: автотормоз'],
        ['flap', 'Рычаг закрылков'],
        ['park', 'Стояночный тормоз'],
        ['tab', 'Компьютер у окна']
      ].map(([k, n]) => [k, n, !!f.sys.seen[k]])
  },
  { n: 'Запуск двигателей', t: 'Самолёт спит. Разбуди его по порядку', start: 'cold', list: (f) => f.cold() },
  { n: 'Руление', t: 'От стоянки до полосы по зелёным огням', start: 'stand', end: (f) => f.k === 'prep' },
  { n: 'Взлёт', t: 'Закрылки, разрешение, разгон, подъём', start: 'run', end: (f) => f.k === 'route' },
  {
    n: 'Автопилот',
    t: 'Курс, высота и маршрут держит самолёт',
    start: 'air',
    list: (f) => {
      const H = f.app.desk.hold,
        s = f.sys.seen;
      return [
        ['ap', 'Включи АП', H.on || !!s.ap],
        ['hdg', 'Нажми режим «Курс»', !!s.hdg],
        ['headUp', 'Поверни курс на 30 градусов', (s.headUp || 0) + (s.headDn || 0) > 2],
        ['althold', 'Нажми режим «Выс»', !!s.althold],
        ['altUp', 'Прибавь 300 метров', (s.altUp || 0) > 2],
        ['lnav', 'Режим «Нав»: летим по маршруту', !!s.lnav && H.lat === 'nav']
      ];
    }
  },
  {
    n: 'Автоматическая посадка',
    t: 'Самолёт сам летит по лучу до касания',
    start: 'final',
    list: (f) => f.auto(),
    land: 1
  },
  { n: 'Посадка своими руками', t: 'Держи крест директора и ромбы в середине', start: 'final', land: 1 },
  { n: 'Отказ двигателя', t: 'Один двигатель молчит, а самолёт летит', start: 'air', fault: 'engine', land: 1 }
];
/* задания: откуда, куда ('s' — южный), начало, самолёт, погода, отказ, цель, монеты */
const GOALS = {
  land: ['Довези всех до места', () => true],
  soft: ['Касание мягче 1,8 м/с', (L) => L.vs < 1.8],
  velvet: ['Касание мягче 1 м/с', (L) => L.vs < 1],
  axis: ['Не дальше 6 м от оси', (L) => L.side < 6],
  short: ['Коснись не дальше 600 м от торца', (L) => L.zone < 600],
  score: ['Оценка 90 из 100', (L, n) => n >= 90]
};
const TASKS2 = [
  ['Утренний рейс', 'Первые пассажиры дня летят в пустыню', 1, 's', 'run', 'liner', {}, '', 'land', 60],
  ['Почта островов', 'Мешки с письмами ждут на юге', 1, 's', 'run', 'prop', {}, '', 'soft', 70],
  ['К морю', 'Семьи летят на пляж', 1, 0, 'run', 'liner', {}, '', 'land', 160],
  ['Горнолыжники', 'Полный салон лыж и смеха', 1, 2, 'run', 'liner', { snow: true }, '', 'soft', 190],
  ['Полный запуск', 'Всё сам: от тёмной кабины до касания', 1, 's', 'cold', 'liner', {}, '', 'land', 140],
  ['Ночная почта', 'Город спит, посылки нет', 1, 's', 'run', 'cargo', { night: true }, '', 'land', 100],
  ['Караван', 'Груз воды для Гулистона', 2, 3, 'run', 'cargo', {}, '', 'land', 170],
  ['Экзамен по оси', 'Инспектор стоит на полосе с рулеткой', 1, 's', 'final', 'liner', {}, '', 'axis', 80],
  ['Хрустальный груз', 'В багажнике люстра для театра', 0, 's', 'run', 'liner', {}, '', 'velvet', 150],
  ['Боковой ветер', 'Самолёт сносит, держи ось', 0, 's', 'final', 'liner', { wind: true }, '', 'axis', 120],
  ['Туман над полосой', 'Видно только приборы', 1, 's', 'final', 'liner', { fog: true }, '', 'land', 130],
  ['Врач в пути', 'Доктор спешит в горы', 3, 2, 'run', 'biz', {}, '', 'land', 180],
  ['Короткая полоса', 'Южная полоса вдвое короче', 2, 's', 'final', 'cargo', {}, '', 'short', 130],
  ['Один двигатель', 'Правый замолчал над морем', 0, 's', 'air', 'liner', {}, 'engine', 'land', 160],
  ['Дым и пламя', 'Левый двигатель горит', 1, 's', 'air', 'liner', {}, 'fire', 'land', 180],
  ['Тихие экраны', 'Генераторы отключились ночью', 1, 's', 'air', 'liner', { night: true }, 'elec', 'land', 200],
  ['Ледяное крыло', 'Снег липнет к самолёту', 2, 's', 'air', 'liner', { snow: true }, 'ice', 'land', 190],
  ['Без давления', 'Маски упали. Спокойно вниз', 3, 's', 'air', 'liner', {}, 'air', 'land', 170],
  ['Шасси с запасной', 'Главная гидравлика пуста', 1, 's', 'air', 'liner', {}, 'hyd', 'land', 170],
  ['Гигант', 'Самый большой самолёт и полный салон', 1, 0, 'run', 'giant', {}, '', 'soft', 240],
  ['Гроза на заходе', 'Болтает, льёт, сверкает', 1, 's', 'final', 'liner', { storm: true, rain: true }, '', 'land', 170],
  ['Через всю страну', 'От моря до пустыни, над всеми городами', 0, 3, 'run', 'liner', {}, '', 'land', 320],
  ['Ночь, снег, ветер', 'Так летают только опытные', 3, 2, 'cold', 'liner', { snow: true, night: true, wind: true }, '', 'land', 350],
  ['Проверка капитана', 'Инспектор смотрит на каждое движение', 1, 's', 'cold', 'liner', { wind: true }, 'engine', 'score', 400]
];
const FIXES = ['ЛУНАК', 'ТАРИН', 'БЕРУС', 'СОКОЛ', 'ГРАНИ', 'МАЯКИ', 'ВЕРША', 'ДОЛИН', 'КЕДРА', 'РУСЛО'];

class Flight {
  constructor(app) {
    this.app = app;
    this.on = false;
    this.e = $('#leg');
    this.html = '';
    this.L = [];
    this.i = 0;
    this.R = southOf(Region.cur);
    this.first = new First(this);
    this.tow = new Push(app);
    this.chap = new Chapters(this);
    const c = app.cfg;
    if (!c.plan || typeof c.plan !== 'object') c.plan = { from: 1, to: 's', start: 'run', fault: '' };
    if (!c.less || typeof c.less !== 'object') c.less = {};
    if (!c.jobs2 || typeof c.jobs2 !== 'object') c.jobs2 = {};
  }
  get sys() {
    return this.app.sys;
  }
  get far() {
    return this.app.p.z > 6000;
  }
  /* по какой дорожке едем: к полосе или от неё */
  get way() {
    return this.k === 'in' ? this.inW : TAXI;
  }
  /* место на общей карте превращаем в место в этой долине */
  lx(X) {
    return X - Region.cur * Region.span;
  }

  /* ---------- начало ---------- */
  /* q: from, to, start, kind, w, fault, lesson, task */
  async begin(q) {
    const A = this.app;
    if (A.hold) return;
    /* начинаем прямо на заходе: сразу собираем ту долину, где садимся */
    if ((q.start === 'final' || q.start === 'air') && q.to !== 's') q.from = q.to;
    /* на стариках без кабины рейсы не летают */
    if (!q.kind && FLEET[A.cfg.kind].old) q.kind = 'liner';
    this.q = q;
    if (q.kind && A.cfg.kind !== q.kind) {
      this.was = this.was || A.cfg.kind;
      A.cfg.kind = q.kind;
    }
    if (q.w) A.cfg.trouble = Object.assign({}, q.w);
    $('#menu').hidden = $('#end').hidden = true;
    if (Region.cur !== q.from) await A.shift(q.from);
    A.free();
    A.world.look(A.cfg.trouble);
    this.start(q);
  }
  start(q) {
    const A = this.app,
      p = A.p,
      W = p.w || {};
    p.tyre = 0;
    this.q = q = q || { from: Region.cur, to: 's', start: 'run', fault: '' };
    A.orders.stop();
    A.auto2.stop();
    A.walk.stop();
    A.stand();
    this.on = true;
    this.t = 0;
    this.time = 0;
    this.parked = 0;
    this.side = Math.random() < 0.5 ? -1 : 1;
    const S = q.start === 'south',
      me = PORTS[Region.cur];
    this.D = S ? southOf(Region.cur) : me;
    this.R = S ? me : q.to === 's' ? southOf(Region.cur) : PORTS[q.to] || southOf(Region.cur);
    const up = q.start === 'final' || q.start === 'air';
    if (this.R === me && !S && !up) this.R = southOf(Region.cur);
    p.hand = true;
    p.fuel = 5200;
    p.brk = 6;
    Object.assign(p, { flap: 0, failed: false, stall: false, load: 1, spin: 0, th: 0 });
    const w = W.storm ? 10 : W.wind ? 7 : 1 + Math.random() * 2.5,
      a = Math.random() * 6.283;
    this.wind = [Math.round((((a / RAD + 360) % 360) / 10)) * 10 || 360, Math.round(w)];
    p.breeze = [-Math.sin(a) * w, Math.cos(a) * w];
    this.people = 58 + Math.floor(Math.random() * 70);
    this.seat = q.start === 'cold' ? 0 : this.people;
    this.S0 = q.start === 'run';
    this.n = 215 + ((A.purse.d.st.fly || 0) % 700);
    this.L = this.path(S);
    this.i = 0;
    this.good = this.low = 0;
    A.moments.start();
    this.said = {};
    this.ask = false;
    this.shout = '';
    this.fix = '';
    this.fdone = false;
    this.fault = q.fault || '';
    if (!this.fault && q.lesson === undefined && q.task === undefined && !q.daily && q.chap === undefined && !q.exam && (A.purse.d.st.fly || 0) > 2 && Math.random() < 0.22)
      this.fault = Object.keys(FAULTS)[Math.floor(Math.random() * 6)];
    this.sys.ready();
    A.desk.freq = this.D.freq;
    A.desk.hold.alt = 600;
    A.desk.hold.spd = 480;
    A.input.start(0);
    A.view.head = [0, 0, 0];
    const o = A.desk.on;
    this.k = 'prep';
    if (q.start === 'cold' || q.start === 'stand') {
      Object.assign(p, { x: 424, z: STANDS[1], head: 90 });
      this.k = q.start === 'cold' ? 'cold' : 'push';
      if (q.start === 'cold') this.sys.cold();
    } else if (S) Object.assign(p, { x: 100, z: 10310, head: 0 });
    else if (q.start === 'run') Object.assign(p, { x: 0, z: -275, head: 0 });
    else {
      const f = q.start === 'final',
        s = this.R.head ? 1 : -1,
        e = this.L[this.L.length - 1];
      Object.assign(p, {
        gnd: false,
        air: true,
        gear: 0,
        gearOn: false,
        x: f ? this.lx(this.R.X) : this.lx(e[0]) + 900 * this.side,
        z: f ? this.R.z - s * 5200 : this.R.z - s * 7600,
        y: f ? 285 : 420,
        head: this.R.head,
        flap: f ? 1 : 0,
        v: p.low * (f ? 1.45 : 1.7),
        th: 0.4
      });
      A.input.start(0.42);
      A.desk.hold.alt = f ? 300 : 400;
      A.desk.hold.head = this.R.head;
      A.desk.hold.spd = Math.round((p.v * KMH) / 20) * 20;
      this.i = f ? this.L.length : this.L.length - 1;
      this.k = f ? 'final' : 'route';
      this.ask = false;
      A.desk.freq = this.R.freq;
    }
    if (this.k !== 'cold' && p.gnd) o.belts = o.lights = o.strobe = false;
    A.desk.draw();
    A.outside(false);
    if (q.lesson >= 0) {
      this.talk(Coach.HELLO[q.lesson], 6, 'Инструктор');
      this.toldAt = performance.now() + 5500;
      this.toldK = '';
    }
    else if (p.gnd) this.talk(`Рейс ${this.n}: ${this.D.n} – ${this.R.n}`, 4, 'Лена', 0, 'Добро пожаловать на борт');
    this.sent = '';
  }
  stop() {
    if (!this.on && !this.g) return;
    this.on = false;
    this.first.stop();
    this.tow.stop();
    this.e.hidden = true;
    $('#hud').classList.remove('leg');
    this.html = '';
    for (const g of [this.g, this.gt]) if (g && g.parent) g.parent.remove(g);
    this.shout = '';
    const p = this.app.p;
    if (p) {
      p.hand = false;
      p.breeze = null;
      p.failed = false;
    }
  }
  /* точки маршрута: X на общей карте, z, высота, имя */
  path(S) {
    const s = this.side,
      c = Region.cur * Region.span,
      R = this.R,
      N = (P) => P.map((q, i) => [q[0], q[1], q[2], FIXES[(Region.cur * 3 + i + (R.reg - Region.cur) * 2 + 20) % FIXES.length]]);
    if (S)
      return N([
        [c + 650 * s, 6400, 420],
        [c, 4300, 240]
      ]);
    if (R.reg === Region.cur && !R.head)
      return N([
        [c + 900 * s, 9300, 600],
        [c, 8000, 440]
      ]);
    if (R.reg === Region.cur)
      return N([
        [c + 300 * s, -3300, 350],
        [c + 2400 * s, -3600, 500],
        [c + 2600 * s, -300, 600],
        [c + 1500 * s, 1700, 450],
        [c + 100 + 260 * s, 3700, 290]
      ]);
    const d = Math.sign(R.reg - Region.cur) || 1,
      X = R.X;
    return N([
      [c + 300 * d, -3300, 500],
      [c + 2400 * d, -3600, 900],
      [c + 2600 * d, 0, 1700],
      [c + 2000 * d, 4600, 2500],
      [c + 6300 * d, 1500, 3300],
      [X - 4500 * d, 1200, 3300],
      [X + 600, 700, 3000],
      [X + 1200, 6200, 1600],
      [X + 1200, 9000, 800],
      [X - 900, 9900, 700],
      [X, 8000, 440]
    ]);
  }
  /* с какой скоростью лететь к этой точке */
  pace(w) {
    const p = this.app.p,
      n = this.L.length - this.L.indexOf(w);
    if (w[2] >= 3300) return Math.min(180, p.range[1] * 0.8);
    if (w[2] >= 900) return Math.min(115, p.range[1] * 0.7);
    return p.low * (n <= 3 ? 1.6 : 1.95);
  }
  talk(t, s, who, loud, v) {
    const R = this.app.radio;
    if (v) R.v = v;
    R.say(t, s || 3.4, loud ? 1 : 0, who || 'Диспетчер');
  }
  once(k, ...a) {
    if (this.said[k]) return false;
    this.said[k] = 1;
    this.talk(...a);
    return true;
  }
  get ref() {
    return this.app.p.low * 1.36;
  }
  /* где мы относительно полосы: along — сколько до торца, side — вправо от оси, если смотреть на полосу */
  rel() {
    const p = this.app.p,
      R = this.R,
      s = R.head ? 1 : -1;
    return { along: (R.z - p.z) * s, side: (p.x - this.lx(R.X)) * (R.head ? -1 : 1) };
  }
  ils() {
    if (!this.on || R0(this.k)) return null;
    const q = this.rel(),
      d = q.along + 280,
      p = this.app.p;
    if (d < 60 || d > 14000 || Math.abs(q.side) > d) return null;
    return {
      loc: clamp(Math.atan2(q.side, d) / RAD / 3, -1, 1),
      gs: clamp((Math.atan2(p.y, d) / RAD - 3) / 0.9, -1, 1),
      d: q.along
    };
  }

  /* ---------- автопилот и директор ---------- */
  /* куда вести: курс и наклон траектории */
  aim(p, lat, ver) {
    const H = this.app.desk.hold,
      w = this.on && this.L[this.i],
      q = this.on ? this.rel() : null,
      d = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
    let h = H.head,
      g = 0,
      y = H.alt;
    if (lat === 'nav' && this.on && !w) lat = 'app';
    if (ver === 'nav') {
      if (w) y = w[2];
      else ver = 'app';
    }
    if (lat === 'nav' && w) h = Math.atan2(this.lx(w[0]) - p.x, p.z - w[1]) / RAD;
    if (lat === 'app' && q) h = this.R.head - clamp(q.side * 0.055 + (this.trim || 0), -32, 32);
    if (ver === 'app' && q) {
      const path = (q.along + 280) * Math.tan(3 * RAD);
      if (q.along < -400 || p.y < path - 25) g = clamp((H.alt - p.y) * 0.05, 0, 2);
      else g = clamp(-3 + (path - p.y) * 0.07, -7, 1);
      if (p.y < 9 && q.along < 400) g = -0.8;
    } else if (ver === 'vs') g = Math.asin(clamp(H.vs / Math.max(40, p.v), -0.3, 0.3)) / RAD;
    else g = clamp((y - p.y) * 0.045, -6, p.v < p.low * 1.35 ? 2 : 8);
    /* горы впереди: автопилот и розовый крест сами уводят выше */
    if (lat !== 'app' || (q && (q.along > 6500 || q.along < -400))) g = Math.max(g, this.over(p));
    /* поправка на ветер: нос чуть навстречу, а летим прямо */
    if (p.breeze && (lat === 'app' || lat === 'nav')) {
      const r = h * RAD;
      h -= Math.asin(clamp((p.breeze[0] * Math.cos(r) + p.breeze[1] * Math.sin(r)) / Math.max(40, p.v), -0.4, 0.4)) / RAD;
    }
    const low = p.y < 25;
    return [clamp(d(h, p.head) * 1.5, low ? -7 : -30, low ? 7 : 30), g];
  }
  /* какой набор нужен, чтобы пройти над горами по пути следующих двадцати секунд, с учётом поворота */
  over(p) {
    if (p.y > 2600) return -90;
    let h = p.head * RAD,
      x = p.x,
      z = p.z,
      need = -90;
    const w = (9.81 * Math.tan(clamp(p.bank, -40, 40) * RAD)) / Math.max(50, p.v),
      s = Math.max(50, p.v) * 1.4;
    for (let i = 1; i <= 15; i++) {
      h += w * 1.4;
      x += Math.sin(h) * s;
      z -= Math.cos(h) * s;
      const top = Math.max(Alps.at(clamp(x, -7000, 7000), z), Alps.at(clamp(x + 260 * Math.cos(h), -7000, 7000), z), Alps.at(clamp(x - 260 * Math.cos(h), -7000, 7000), z));
      if (top > 40 && p.y < top + 240) need = Math.max(need, Math.min(13, Math.atan2(top + 260 - p.y, s * i) / RAD));
    }
    return need;
  }
  steer(p, dt) {
    const H = this.app.desk.hold,
      [b, g] = this.aim(p, H.lat, H.ver),
      c = this.c0 || (this.c0 = { sx: 0, sy: 0, th: 0 }),
      q = this.on && H.lat === 'app' ? this.rel() : null;
    /* остаток сноса копится понемногу и убирается, иначе ветер прижимает к краю полосы */
    if (q && Math.abs(q.side) < 20 && !p.gnd) this.trim = clamp((this.trim || 0) + q.side * 0.0012 * dt, -1.5, 1.5);
    else if (!q || !p.gnd) this.trim = 0;
    c.sx = clamp((b - p.bank) * 0.06, -1, 1);
    c.sy = clamp((g - p.gam) * 0.4, -1, 1);
    let v = H.spd / KMH;
    if (q && p.flap >= 3) v = this.ref * 1.03;
    c.th = H.at ? clamp(0.36 + (v - p.v) * 0.06, 0, 1) : this.app.input.th;
    if (H.at && q && p.y < 7) c.th = 0;
    if (H.at) this.app.input.th = c.th;
    c.real = p.range[0] > 25;
    c.gale = this.app.ctl.gale;
    return c;
  }
  /* розовый крест: на сколько довернуть крен и нос */
  lead(p) {
    if (!this.on || p.gnd) return null;
    const run = this.k === 'final' || this.k === 'land',
      [b, g] = this.aim(p, run ? 'app' : 'nav', run ? 'app' : 'nav');
    return [b - p.bank, g - p.gam];
  }

  /* ---------- списки проверок ---------- */
  cold() {
    const S = this.sys,
      o = S.on;
    return [
      ['batt', 'Включи аккумулятор', o.batt],
      ['nav', 'Включи огни на крыльях', o.nav],
      ['irs', 'Включи навигацию (ИНС)', o.irs],
      ['power', 'Включи экраны', o.power],
      ['apu', 'Запусти двигатель в хвосте (ВСУ)', S.apu >= 1 || (S.run[0] && S.run[1])],
      ['bleed', 'Открой воздух (отбор)', o.bleed],
      ['pump', 'Включи насос 1', o.pump],
      ['pump2', 'Включи насос 2', o.pump2],
      ['ign', 'Включи зажигание', o.ign],
      ['beacon', 'Включи маяк', o.beacon],
      ['st2', 'Раскрути двигатель 2', S.n2[1] > 0.19 || S.run[1]],
      ['cut2', 'Открой кран 2', o.cut2 && S.run[1] && S.n2[1] > 0.55],
      ['st1', 'Раскрути двигатель 1', S.n2[0] > 0.19 || S.run[0]],
      ['cut1', 'Открой кран 1', o.cut1 && S.run[0] && S.n2[0] > 0.55],
      ['gen1', 'Включи генератор 1', o.gen1],
      ['gen2', 'Включи генератор 2', o.gen2],
      ['apu', 'Выключи ВСУ', !o.apu && !!S.run[0]],
      ['hyd', 'Включи гидравлику 1', o.hyd],
      ['hyd2', 'Включи гидравлику 2', o.hyd2],
      ['pack', 'Включи кондиционер', o.pack],
      ['press', 'Включи наддув', o.press],
      ['pitot', 'Включи обогрев трубки (ППД)', o.pitot],
      ['yd', 'Включи демпфер', o.yd],
      ['belts', 'Включи табло «Ремни»', o.belts]
    ].map(([k, n, ok]) => [k, n, !!ok]);
  }
  /* автоматическая посадка */
  auto() {
    const p = this.app.p,
      H = this.app.desk.hold;
    return [
      ['ap', 'Автопилот', H.on || p.gnd],
      ['at', 'Автомат тяги', H.at || p.gnd],
      ['app', 'Режим «Заход»', H.lat === 'app'],
      ['gear', 'Шасси выпустить', p.gear >= 1 || p.gearOn],
      ['flap', 'Закрылки 3', p.flap >= 3]
    ];
  }
  list() {
    const A = this.app,
      p = A.p,
      o = A.desk.on,
      v = Math.round(this.ref * KMH),
      q = this.q;
    if (this.fix) return FAULTS[this.fix].steps.map(([k, n, ok]) => [k, n, !!ok(this.sys)]);
    if (q.chap) {
      const L = this.chap.list();
      if (L.length) return L;
    }
    if (q.lesson >= 0) {
      const L = LESSONS[q.lesson];
      if (L.list) return L.list(this);
    }
    if (this.k === 'cold') return this.cold();
    if (this.k === 'prep')
      return [
        ['flap', 'Закрылки 1', p.flap >= 1 && p.flap < 3],
        ['belts', 'Табло «Ремни»', o.belts],
        ['lights', 'Фары', o.lights],
        ['strobe', 'Строб', o.strobe],
        ['freqUp', 'Радио ' + this.D.freq.toFixed(1), Math.abs(A.desk.freq - this.D.freq) < 0.05],
        ['park', 'Снять тормоз', !o.park]
      ];
    if (this.k === 'off')
      return [
        ['park', 'Стояночный тормоз', o.park],
        ['cut1', 'Кран 1 закрыть', !o.cut1],
        ['cut2', 'Кран 2 закрыть', !o.cut2],
        ['beacon', 'Маяк выключить', !o.beacon],
        ['lights', 'Фары выключить', !o.lights],
        ['belts', 'Табло погасить', !o.belts]
      ];
    if (this.k === 'climb')
      return [
        ['gear', 'Убрать шасси', !p.gearOn],
        ['flap', 'Убрать закрылки', p.flap === 0]
      ];
    if (this.k === 'final' || this.k === 'land')
      return [
        ['gear', 'Шасси', p.gear >= 1 || (p.gearOn && p.hyd !== false)],
        ['flap', 'Закрылки 3', p.flap >= 3],
        ['', v + ' км/ч', Math.abs(p.v * KMH - v) < 28]
      ];
    return [];
  }

  /* ---------- нажатия ---------- */
  act(k) {
    const A = this.app;
    if (k === 'start') return this.start({ from: Region.cur, to: 's', start: this.far ? 'south' : 'run', fault: '' });
    if (k === 'again' || k === 'next') {
      $('#end').hidden = true;
      const q = Object.assign({}, this.q);
      if (k === 'next') {
        if (q.lesson !== undefined) return this.lesson(Math.min(LESSONS.length - 1, q.lesson + 1));
        return A.menu();
      }
      return q.chap ? this.chap.begin(q.chap) : this.begin(q);
    }
    if (k === 'fresh') {
      $('#end').hidden = true;
      return A.free();
    }
    if (k === 'done') {
      $('#end').hidden = true;
      if (this.sky) A.world.look((A.cfg.trouble = this.sky));
      this.sky = null;
      return A.menu();
    }
    if (k === 'stay') {
      $('#end').hidden = true;
      A.unpose();
      A.state = 'fly';
      $('#hud').hidden = false;
      A.input.start(0);
      return;
    }
    if (!this.on) return;
    if (k === 'home') return this.first.land();
    if (k === 'skip') return this.first.go(6);
    if (k === 'ask') return this.request();
    if (k === 'show') {
      const q = this.list().find((w) => !w[2] && w[0]);
      if (q) A.told2 = { k: q[0], t: q[1], end: performance.now() + 7000 };
      this.toldK = '';
      return A.sound.click();
    }
    if (k === 'help') return this.help();
    if (k === 'finish') return this.report();
    if (k === 'fast') {
      A.fast = !A.fast;
      return A.sound.click();
    }
    /* пункт списка: стрелка покажет, где он */
    const q = this.list().find((w) => w[0] === k);
    if (q && !q[2]) A.told2 = { k, t: q[1], end: performance.now() + 7000 };
    A.sound.click();
  }
  /* второй пилот делает следующий пункт сам */
  help() {
    const A = this.app,
      q = this.list().find((w) => !w[2] && w[0]);
    if (!q) return;
    const k = q[0],
      o = A.desk.on,
      s = this.sys.seen;
    if (k === 'apu' && o.apu && this.sys.apu < 1) return this.talk('ВСУ раскручивается, подожди', 2, 'Второй пилот');
    if (k.startsWith('cut') && o[k] && this.k !== 'off' && !this.fix) return this.talk('Двигатель набирает обороты', 2, 'Второй пилот');
    if (k.startsWith('st') && o[k]) return;
    if (k === 'freqUp') {
      A.desk.freq = this.D.freq;
      A.desk.draw();
      s.freqUp = 9;
    } else if (k === 'ap' && !A.desk.hold.on) A.press('ap');
    else if (k === 'tab') s.tab = 1;
    else if (['gear', 'flap'].includes(k)) A.press(k);
    else A.press(k);
    /* на уроке следом сам заговорит инструктор */
    if (!(this.q.lesson >= 0)) this.talk('Готово, дальше', 1.4, 'Второй пилот');
  }
  lesson(i) {
    const L = LESSONS[i],
      c = this.app.cfg;
    if (!this.sky) this.sky = Object.assign({}, c.trouble);
    return this.begin({ from: Region.cur, to: 's', start: L.start, kind: 'liner', w: {}, fault: L.fault || '', lesson: i });
  }
  task(i) {
    const T = TASKS2[i],
      c = this.app.cfg;
    if (!this.sky) this.sky = Object.assign({}, c.trouble);
    return this.begin({ from: T[2], to: T[3], start: T[4], kind: T[5], w: T[6], fault: T[7], task: i });
  }
  /* рейс дня: то же задание, только своё на каждый день */
  daily() {
    const T = Daily.get(),
      c = this.app.cfg;
    $('#end').hidden = true;
    if (!this.sky) this.sky = Object.assign({}, c.trouble);
    return this.begin({ from: T[2], to: T[3], start: T[4], kind: T[5], w: T[6], fault: '', daily: T });
  }
  request() {
    const [d, w] = this.wind,
      A = this.app,
      p = A.p;
    if (this.k === 'prep') {
      const bad = this.list().filter((q) => !q[2]);
      if (bad.length) return this.talk('Сначала: ' + bad.map((q) => q[1].toLowerCase()).join(', '), 3, 'Второй пилот');
      this.k = 'wait';
      this.t = 0;
      /* иногда полоса занята: сначала пропускаем того, кто садится */
      if (p.x > 30 && !this.S0 && Math.random() < 0.55 && A.world.reach > 5000) A.others.lander();
      this.talk(`Борт ${this.n}, готов к взлёту`, 2, 'Ты', 0, 'Готов к взлёту');
    } else if ((this.k === 'final' || this.k === 'land') && !this.ask) {
      this.ask = true;
      this.talk(`Борт ${this.n}, ветер ${d} градусов, ${w} м/с. Посадку разрешаю`, 4, 0, 0, 'Посадку разрешаю');
    } else if (this.k === 'push') {
      A.desk.on.park = false;
      A.desk.draw();
      this.k = 'back';
      this.tow.start('come');
      this.talk('Буксир едет к нам', 2.6, 'Земля');
    }
  }

  /* ---------- каждый кадр ---------- */
  step(dt) {
    const A = this.app,
      p = A.p;
    if (!this.on) return this.offer();
    if (!p || !p.free || p.gone || A.wreck.dead > 0 || (A.walk.on && !(A.walk.place === 'cab' && !p.gnd && A.desk.hold.on))) {
      this.stop();
      return;
    }
    this.t += dt;
    if (!p.gnd) this.time += dt * (A.fast ? 4 : 1);
    if (this.seat < this.people) this.seat = Math.min(this.people, this.seat + dt * 5);
    const f = this['is_' + this.k];
    if (f) f.call(this, dt, p, A);
    if (!this.on) return;
    const S = this.sys;
    p.fuel = Math.max(0, p.fuel - (S.run[0] + S.run[1]) * (0.12 + Math.max(0, p.th) * 0.7) * dt);
    if (!p.gnd) this.warn(dt, p);
    this.trouble(p);
    /* что показывают окна скорости и высоты */
    const w = this.L[this.i],
      run = this.k === 'final' || this.k === 'land';
    this.vref = run ? this.ref : 0;
    this.halt = run ? 0 : w ? w[2] : 0;
    if (A.desk.hold.on && A.desk.hold.lat === 'nav' && w && w !== this.lastw) {
      this.lastw = w;
      A.desk.hold.alt = Math.round(w[2] / 100) * 100;
      A.desk.hold.ver = 'alt';
      A.desk.hold.spd = Math.round((this.pace(w) * KMH) / 10) * 10;
      A.desk.draw();
    }
    if (this.tow.k) this.tow.ok = this.tow.step(dt, p);
    this.marks(p);
    if (this.q.chap) this.chap.step(dt);
    if (this.q.lesson < 0) this.first.step(dt, p);
    this.school();
    if (this.on) this.draw(p);
  }
  /* урок сдан, когда всё нажато или достигнут нужный этап */
  school() {
    const i = this.q.lesson;
    if (i === undefined || i === null || i < 0) return;
    const L = LESSONS[i];
    if (L.land) return;
    if (L.end ? L.end(this) : L.list(this).every((q) => q[2])) this.passed(i);
  }
  /* отказ приходит сам в воздухе */
  trouble(p) {
    const F = FAULTS[this.fault];
    if (!F) return;
    if (!this.fix && !this.fdone && !p.gnd && p.y > 180 && this.t > 9 && (this.k === 'route' || this.k === 'climb')) {
      this.fix = this.fault;
      F.hit(this.sys);
      this.sys.desk.draw();
      this.app.sound.alarm();
      this.talk(F.say, 4.6, 'Второй пилот', 1);
    } else if (this.fix && F.steps.every((q) => q[2](this.sys))) {
      this.fix = '';
      this.fdone = true;
      this.talk('Всё сделали правильно. Продолжаем заход', 3.6, 'Второй пилот');
    }
  }
  is_cold(dt, p) {
    p.v = 0;
    if (this.q.lesson === undefined && this.cold().every((q) => q[2])) {
      this.k = 'push';
      this.talk('Двигатели работают, двери закрыты. Проси буксир', 3.6, 'Второй пилот');
    }
  }
  is_push(dt, p) {
    if (!this.tow.k) this.tow.start('wait');
    p.v = 0;
  }
  is_back(dt, p) {
    /* пока буксир не подъехал и не зацепился, стоим */
    if (this.tow.k === 'come') {
      p.v = 0;
      if (!this.tow.ok) return;
      this.tow.start('push');
      this.talk('Буксир толкает нас назад', 3, 'Земля');
    }
    p.back = true;
    p.want = -4;
    if (p.x < 352) {
      p.back = false;
      p.want = undefined;
      p.v = 0;
      this.k = 'taxi';
      this.tow.start('go');
      this.j = 0;
      this.talk(`Борт ${this.n}, рулите к полосе по зелёным огням`, 3.6, 'Земля', 0, 'Рулите к полосе по зелёным огням');
    }
  }
  is_in(dt, p) {
    this.is_taxi(dt, p);
  }
  /* стоим у здания: выключаем всё по порядку */
  is_off(dt, p, A) {
    p.v = 0;
    if (this.seat > 0) this.seat = Math.max(0, this.seat - dt * 9);
    if (this.list().every((q) => q[2])) this.report();
  }
  is_taxi(dt, p) {
    const P = this.way;
    while (this.j < P.length - 1 && Math.hypot(P[this.j][0] - p.x, P[this.j][1] - p.z) < 26) this.j++;
    /* проскочил точку, но ближе к следующей */
    const a = P[this.j],
      b = P[this.j + 1];
    if (b && Math.hypot(b[0] - p.x, b[1] - p.z) < Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.8) this.j++;
    if (p.v > 17) {
      this.once('slow', 'Слишком быстро. По земле до 50 км/ч', 3, 'Второй пилот');
      p.v = Math.min(p.v, 20);
    }
    const end = Math.hypot(P[P.length - 1][0] - p.x, P[P.length - 1][1] - p.z);
    if (this.k === 'in') {
      if (end < 60) p.v = Math.min(p.v, 2 + end * 0.13);
      if (end < 5 || (end < 14 && p.v < 0.5)) {
        p.v = 0;
        this.app.input.start(0);
        this.k = 'off';
        this.parked = 1;
        this.people0 = this.people;
        this.seat = this.people;
        this.people = -1;
        this.talk('Приехали. Выключаем самолёт', 3, 'Второй пилот');
      }
      return;
    }
    if (end < 24) {
      this.k = 'prep';
      this.t = 0;
      this.app.input.th = 0;
      this.app.desk.on.lights = this.app.desk.on.strobe = false;
      this.app.desk.draw();
      this.talk('Стоим перед полосой. Проверка перед взлётом', 3.6, 'Второй пилот');
    }
  }
  is_prep(dt, p) {
    if (p.v > 4 && p.th > 0.15 && this.t > 4) this.once('early', 'Стой! Взлёт ещё не разрешали', 3, 0, 1);
    p.v = Math.min(p.v, 3);
  }
  is_wait(dt, p) {
    p.v = Math.min(p.v, 3);
    if (this.t < 2.4) return;
    if (this.app.others.busy) return this.once('hold', `Борт ${this.n}, ждите. На полосу садится самолёт`, 4, 0, 0, 'Ждите. На полосу садится самолёт');
    this.k = 'roll';
    this.talk(`Борт ${this.n}, ветер ${this.wind[0]} градусов, ${this.wind[1]} м/с. Взлёт разрешаю`, 4.4, 0, 0, 'Взлёт разрешаю');
  }
  is_roll(dt, p) {
    if (p.v > p.up * 0.8) this.once('v1', 'Рубеж', 1.2, 'Второй пилот');
    if (p.v > p.up) this.once('vr', 'Подъём!', 1.6, 'Второй пилот');
    if (!p.gnd && p.y > 12) {
      this.k = 'climb';
      this.t = 0;
      this.talk('Набираем. Убирай шасси', 3, 'Второй пилот');
    }
  }
  is_climb(dt, p) {
    this.follow(p);
    if ((p.y > 120 && !p.gearOn && p.flap === 0) || p.y > 380) {
      this.k = 'route';
      const w = this.L[this.i];
      if (w) this.talk(`Борт ${this.n}, набирайте ${w[2]} метров, курс на ${w[3]}`, 4, 0, 0, 'Набирайте высоту по маршруту');
    }
  }
  is_route(dt, p) {
    this.follow(p);
    if (this.i >= this.L.length) {
      /* горы не дали снизиться заранее: автопилот сначала теряет высоту по кругу, а не ныряет к полосе */
      const H = this.app.desk.hold,
        R = this.R,
        e = R.head ? 1 : -1,
        s = Math.sign(p.x - this.lx(R.X)) || 1;
      if (H.on && p.y > (this.rel().along + 280) * 0.0524 + 170 && (this.low = (this.low || 0) + 1) < 3) {
        this.L.push([R.X + 1700 * s, R.z - e * 5200, 480, 'КРУГ1'], [R.X + 1700 * s, R.z - e * 7400, 420, 'КРУГ2'], [R.X, R.z - e * 7900, 400, 'КРУГ3']);
        this.good -= 3;
        return this.talk('Мы высоко. Снизимся по кругу', 3, 'Второй пилот');
      }
      this.k = 'final';
      this.app.desk.freq = this.R.freq;
      this.app.desk.draw();
      this.talk(`Борт ${this.n}, до полосы ${(this.rel().along / 1000).toFixed(1).replace('.', ',')} км. Заходите на посадку`, 4, 0, 0, 'Полоса перед вами. Заходите на посадку');
    }
  }
  is_final(dt, p) {
    const q = this.rel(),
      H = this.app.desk.hold;
    if (H.on && H.lat === 'nav') {
      this.app.desk.mode('app');
      H.spd = Math.round((this.app.p.low * 1.5 * KMH) / 10) * 10;
      this.app.desk.draw();
    }
    /* игрок гуляет по салону: второй пилот готовит посадку сам */
    if (this.app.walk.on && H.on) {
      this.once('back', 'Скоро посадка. Вернись в кресло', 3.4, 'Второй пилот');
      if (q.along < 3600) p.gearOn = true;
      if (q.along < 3200 && p.v * KMH < 430) p.flap = 3;
    }
    if (q.along < 2900) this.once('list', 'Шасси и закрылки проверь', 2.6, 'Второй пилот');
    if (q.along < 1500 && !this.ask) this.request();
    if (p.y < 115 && q.along < 2400) {
      const I = this.ils(),
        ok = I && Math.abs(I.loc) < 0.6 && Math.abs(I.gs) < 0.8 && Math.abs(p.v - this.ref) < 11 && p.gear >= 1;
      this.k = 'land';
      /* если ведёт автопилот, игрока ругать не за что */
      this.talk(ok || this.app.desk.hold.on ? 'Заход хороший. Садимся' : 'Заход неровный. Поправь или уходи на второй круг', 3, 'Второй пилот');
    }
    if (q.along < -this.R.len * 0.6) this.again();
  }
  is_land(dt, p) {
    const q = this.rel(),
      R = this.app.radio;
    if (q.along < 900 && !this.ask) this.request();
    if (this.sys.on.gpws)
      for (const h of [100, 50, 30, 20, 10, 5])
        if (p.y < h + 1 && p.y > h - 6 && !this.said['h' + h]) {
          this.said['h' + h] = 1;
          if (R.voice) R.voice({ 100: 'Сто', 50: 'Пятьдесят', 30: 'Тридцать', 20: 'Двадцать', 10: 'Десять', 5: 'Пять' }[h]);
          return;
        }
    if (p.y < 8 && p.th > 0.14) this.once('idle', 'Малый газ!', 1.4, 'Приборы');
    if (q.along < -this.R.len * 0.62 && p.y > 1.5) this.again();
  }
  is_stop(dt, p, A) {
    if (p.tyre && p.gnd && p.v > 6) p.head += p.tyre * dt * 2.2;
    if (!p.gnd && p.y > 15) return this.again();
    const L = this.land;
    if (p.v < 15 && L.on && p.gnd && !p.tyre && (this.q.lesson === undefined || this.q.lesson === null) && !this.q.chap && !this.sys.bad.out && !this.sys.bad.e2) {
      /* освобождаем полосу и едем к зданию */
      const s = STANDS[1];
      this.inW = this.R.south
        ? p.z < 9540
          ? [[100, 9590], [122, 9622], [205, 9620], [330, 9640], [366, 9696], [424, 9696]]
          : [[100, 10210], [124, 10288], [205, 10290], [250, 10230], [350, 10020], [366, 9706], [424, 9696]]
        : p.z > -1430
          ? [[0, -1455], [26, -1500], [118, -1500], [335, -1500], [350, -1480], [350, s - 14], [368, s], [424, s]]
          : [[0, -2850], [40, -2905], [130, -2900], [130, -1540], [190, -1500], [335, -1500], [350, -1480], [350, s - 14], [368, s], [424, s]];
      this.k = 'in';
      this.j = 0;
      this.t = 0;
      return this.talk(`Борт ${this.n}, с прибытием. Освободите полосу, стоянка два`, 4, 'Земля', 0, 'С прибытием. Рулите на стоянку');
    }
    if (p.v < 5 || this.t > 30) {
      p.v = 0;
      A.input.start(0);
      this.report();
    }
  }
  /* второй круг */
  again() {
    const s = this.side,
      R = this.R,
      e = R.head ? 1 : -1;
    this.k = 'climb';
    this.L = [
      [R.X + 900 * s, R.z + e * 3600, 420, 'КРУГ1'],
      [R.X + 1500 * s, R.z - e * 1500, 420, 'КРУГ2'],
      [R.X, R.z - e * 4600, 262, 'КРУГ3']
    ];
    /* автопилоту нужен длинный круг: на коротком он не успевает выровняться на ось */
    if (this.app.desk.hold.on)
      this.L.splice(1, 2, [R.X + 1700 * s, R.z - e * 2500, 420, 'КРУГ2'], [R.X + 1700 * s, R.z - e * 6200, 420, 'КРУГ3'], [R.X, R.z - e * 7300, 400, 'КРУГ4']);
    this.i = 0;
    this.ask = false;
    /* автопилот тоже уходит по кругу, а не летит прямо в горы */
    const H = this.app.desk.hold;
    if (H.on) {
      Object.assign(H, { lat: 'nav', ver: 'alt', alt: 420, spd: Math.round((this.ref * KMH * 1.25) / 10) * 10 });
      this.app.desk.draw();
    }
    this.app.purse.add('round');
    for (const k of Object.keys(this.said)) if (k[0] === 'h' || k === 'idle' || k === 'list') delete this.said[k];
    this.talk('Уходим на второй круг. Это правильно: торопиться некуда', 4, 'Второй пилот');
  }
  follow(p) {
    const q = this.L[this.i];
    if (!q) return;
    const h = p.head * RAD,
      dx = this.lx(q[0]) - p.x,
      dz = q[1] - p.z,
      d = Math.hypot(dx, dz),
      on = dx * Math.sin(h) - dz * Math.cos(h);
    /* точку проходим с разворотом заранее, как настоящий самолёт */
    if (d < Math.max(260, p.v * 4.2)) {
      if (Math.abs(p.y - q[2]) < 160 + q[2] * 0.15) this.good++;
      this.app.sound.beep(880, 0.08, 0.04);
      this.i++;
    } else if (d < 1600 && on < -80) this.i++;
  }
  /* самолёт сам предупреждает об опасности */
  warn(dt, p) {
    this.quiet = (this.quiet || 0) - dt;
    if (this.quiet < 1.6) this.shout = '';
    if (this.quiet > 0 || !this.sys.on.gpws) return;
    const h = p.head * RAD,
      T = 4.5 * p.v,
      up = Alps.at(p.x + Math.sin(h) * T, p.z - Math.cos(h) * T) - 20 > p.y + p.vs * 4.5,
      say = (t, s) => {
        this.talk(t, 1.8, 'Приборы', 1);
        this.app.sound.alarm();
        this.quiet = s;
        this.shout = t.toUpperCase();
      };
    if (up) say('Земля! Вверх!', 3);
    else if (p.vs < -9 && p.y < 260) say('Скорость снижения!', 3.4);
    else if (Math.abs(p.bank) > 48) say('Крен!', 3.4);
    else if ((this.k === 'land' || this.k === 'final') && p.y < 130 && !p.gearOn) say('Шасси!', 3.4);
  }
  /* закрылки: на взлёте и посадке добавляем, после взлёта убираем */
  flap() {
    const A = this.app,
      p = A.p;
    if (!p.hyd) return this.talk('Закрылки не идут: нет гидравлики', 2.6, 'Приборы', 1);
    if (!p.gnd && p.v * KMH > 430 && this.k !== 'climb') return this.talk('Рано: закрылки только ниже 420 км/ч', 2.6, 'Приборы', 1);
    const less = this.k === 'climb' || (this.k === 'route' && p.flap);
    p.flap = less ? Math.max(0, p.flap - 1) : (p.flap + 1) % 4;
  }
  down(vs) {
    if (!this.on || !['final', 'land', 'route', 'climb'].includes(this.k)) return;
    const p = this.app.p,
      q = this.rel(),
      H = this.app.desk.hold;
    if (H.on) {
      H.on = H.at = false;
      this.app.desk.draw();
      this.autoland = 1;
    }
    this.app.input.start(0);
    this.land = {
      vs,
      side: Math.abs(q.side),
      zone: -q.along,
      v: p.v,
      ref: this.ref,
      bank: Math.abs(p.bank),
      on: Math.abs(q.side) < 30 && -q.along > -20 && -q.along < this.R.len
    };
    this.k = 'stop';
    this.t = 0;
    if (vs > 2.8 && vs < 6.5 && p.v > p.low * 0.8) {
      /* жёстко: самолёт подпрыгнул. Совсем жёстко: лопнула шина и тянет вбок */
      p.gnd = false;
      p.y = 0.5;
      p.gam = Math.min(2.6, vs * 0.45);
      this.talk(vs > 4.6 ? 'Лопнула шина! Держи ось' : 'Козлим! Держи нос ровно', 2.6, 'Второй пилот', 1);
      if (vs > 4.6) p.tyre = this.side;
    } else this.talk('Касание! Тягу на ноль, тормозим', 2.6, 'Второй пилот');
  }
  /* карточка после урока */
  passed(i) {
    const A = this.app,
      c = A.cfg;
    if (i < 0) {
      this.stop();
      if (c.first < 2) A.purse.pay(30, 'Первый полёт');
      c.first = 2;
      A.save();
      return this.card(this.first.card(), 1);
    }
    const was = Pages.opened(c),
      first = !c.less[i],
      last = i === LESSONS.length - 1;
    c.less[i] = 1;
    this.stop();
    if (first) A.purse.pay(30, 'Урок пройден');
    A.save();
    this.card(
      `<h2 class="rh">Урок пройден <b class="st3">${i + 1} / ${LESSONS.length}</b></h2><p class="word">${LESSONS[i].n}. ${last ? 'Ты прошёл всю школу. Впереди настоящие рейсы' : 'Дальше: ' + LESSONS[i + 1].n}</p>${Pages.news(c, was)}<div class="row"><button data-do="leg:done">В меню</button>${last ? '' : '<button class="go" data-do="leg:next">Следующий урок</button>'}</div>`,
      1
    );
  }
  /* side — карточка слева, самолёт справа. Без него карточка посередине */
  card(h, side) {
    const A = this.app,
      e = $('#end');
    A.input.stop();
    A.state = 'end';
    $('#aim').hidden = true;
    A.radio.clear();
    $('#hud').hidden = true;
    e.className = side ? 'card side' : 'card';
    e.hidden = false;
    e.innerHTML = h;
    if (side) A.pose(0);
    if (this.was) {
      A.cfg.kind = this.was;
      this.was = '';
      A.save();
    }
  }
  /* отчёт: каждая строка оценена от 0 до 100, оценка рейса — их среднее */
  report() {
    const A = this.app,
      L = this.land,
      q0 = this.q,
      g = (v, M) => {
        /* лучше первого числа — 100, дальше плавно вниз: 80, 60, 40 и ноль */
        const i = M.findIndex((q) => v <= q);
        if (!i) return 100;
        if (i > 0) return Math.round(100 - 20 * (i - (M[i] - v) / (M[i] - M[i - 1])));
        return Math.round(Math.max(0, 40 * (1 - (v - M[3]) / ((M[3] - M[2]) * 2))));
      },
      zone = !L.on ? 0 : L.zone < 90 ? 60 : g(L.zone, [620, 800, 1000, 1300]),
      way = this.L.length && q0.start !== 'final',
      rows = [
        ['Мягкость', L.vs.toFixed(1).replace('.', ',') + ' м/с', g(L.vs, [1.2, 2, 3.2, 5])],
        ['От оси', L.on ? Math.round(L.side) + ' м' : 'мимо', L.on ? g(L.side, [4, 9, 16, 24]) : 0],
        ['От торца', L.on ? Math.round(L.zone) + ' м' : 'мимо', zone],
        ['Скорость', Math.round(L.v * KMH) + ' км/ч', g(Math.abs(L.v - L.ref), [6, 10, 15, 22])],
        ['Крен', Math.round(L.bank) + '°', g(L.bank, [2, 5, 9, 14])],
        ...(way ? [['Маршрут', this.good + ' из ' + this.L.length, clamp(Math.round(20 + (this.good / this.L.length) * 92), 20, 100)]] : [])
      ];
    let m = rows.reduce((a, q) => a + q[2], 0) / rows.length;
    if (!L.on) m = Math.min(m, 40);
    const hard = this.fdone,
      n = Math.round(m),
      best = A.purse.d.st.flyBest || 0,
      T = q0.daily || (q0.task !== undefined ? TASKS2[q0.task] : null),
      /* уже получал награду за это задание: в этот раз треть */
      had = q0.daily ? Daily.won(A.cfg) : T && A.cfg.jobs2[q0.task],
      won = T && L.on && GOALS[T[8]][1](L, n),
      les = q0.lesson,
      trip = this.R.reg !== this.D.reg,
      pay = T ? (won ? (had ? Math.round(T[9] / 3) : T[9]) : 10) : les !== undefined ? 0 : Math.round((trip ? 220 : 90) * (m / 100) * (hard ? 1.5 : 1) * (q0.start === 'cold' ? 1.4 : q0.start === 'final' ? 0.5 : 1) * (this.autoland ? 0.7 : 1) * (this.parked ? 1.25 : 1) * (A.cfg.aid || this.autoland ? 1 : 1.2) * Career.pay(A.cfg)),
      up = (les === undefined || les === null) && !q0.chap ? Career.add(A.cfg, this, n, L.on) : '',
      word = !L.on
        ? 'Сели мимо полосы, но все целы'
        : L.vs < 1.2
          ? 'Пассажиры даже не заметили касания'
          : L.vs < 2.4
            ? 'Пассажиры аплодируют'
            : L.vs < 4
              ? 'Немного тряхнуло, но все довольны'
              : 'Жёстко. Кто-то уронил чай';
    const was = Pages.opened(A.cfg);
    A.purse.add('fly');
    /* настоящие рейсы открывают следующие окна меню */
    if ((les === undefined || les === null) && !q0.chap) A.cfg.trips = (A.cfg.trips || 0) + 1;
    A.purse.add('order');
    A.purse.most('flyBest', n);
    if (won) q0.daily ? Daily.win(A.cfg) : (A.cfg.jobs2[q0.task] = 1);
    /* какие отказы уже пережил: для процента прохождения */
    if (this.fdone && this.fault && L.on) (A.cfg.fixed = A.cfg.fixed || {})[this.fault] = 1;
    this.stop();
    this.autoland = 0;
    if (les !== undefined && les !== null) {
      if (L.on || les < 0) return this.passed(les);
    }
    if (q0.chap && L.on) return this.chap.done(q0.chap, n);
    if (pay) A.purse.pay(pay, T ? T[0] : 'Рейс выполнен');
    A.save();
    this.card(
      `<h2 class="rh">${T ? (won ? (q0.daily ? 'Рейс дня выполнен' : 'Задание выполнено') : 'Почти получилось') : 'Рейс выполнен'} ${Pages.score(n)}</h2><p class="word">${up ? `Экзамен сдан! Новое звание: ${up}` : q0.exam ? `Экзамен: нужно ${GRADES[q0.exam].score} из 100` : T ? GOALS[T[8]][0] : word}${hard && !T && !q0.exam ? '. И отказ не помешал!' : ''}</p><ul class="rep">${rows
        .map(([a, b, c]) => `<li><span>${a}</span><b>${b}</b>${Pages.mark(c)}</li>`)
        .join('')}</ul>${Pages.news(A.cfg, was)}<p class="sum"><span>${n > best ? 'Новый рекорд' : 'Рекорд ' + best}</span><b>${Purse.coin}${pay}</b></p><div class="row two">${A.replay.can() ? '<button data-do="replay">Повтор посадки</button>' : ''}<button data-do="leg:stay">Остаться здесь</button><button data-do="leg:done">В меню</button><button class="go" data-do="leg:again">Ещё раз</button></div>`,
      1
    );
  }

  /* ---------- что видно ---------- */
  marks(p) {
    const S = this.app.world.scene,
      o = this.o || (this.o = new THREE.Object3D()),
      c = this.c || (this.c = new THREE.Color());
    /* зелёные огни на рулёжке */
    if (this.k === 'taxi' || this.k === 'back' || this.k === 'in') {
      if (!this.gt) {
        this.gt = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1.1, 0.3, 10), new THREE.MeshBasicMaterial({ color: '#2dff7a', fog: false }), 90);
        this.gt.frustumCulled = false;
        this.gt.whole = true;
      }
      if (this.gt.parent !== S) S.add(this.gt);
      let n = 0;
      const Z = this.way,
        W = this.j ? Z.slice(this.j - 1) : [this.k === 'in' ? [p.x, p.z] : [350, p.z], ...Z];
      for (let i = 0; i < W.length - 1; i++) {
        const [a, b] = W[i],
          [x, y] = W[i + 1],
          d = Math.hypot(x - a, y - b);
        for (let q = 0; q < d && n < 90; q += 15) {
          o.position.set(mix(a, x, q / d), 0.2, mix(b, y, q / d));
          o.rotation.set(0, 0, 0);
          /* вдали огонёк крупнее, иначе он тоньше точки экрана и мигает */
          const e = this.app.view.out.position,
            k = clamp(Math.hypot(o.position.x - e.x, e.y, o.position.z - e.z) / 110, 1, 5);
          o.scale.set(k, k, k);
          o.updateMatrix();
          this.gt.setMatrixAt(n++, o.matrix);
        }
      }
      this.gt.count = n;
      this.gt.instanceMatrix.needsUpdate = true;
    } else if (this.gt && this.gt.parent) this.gt.parent.remove(this.gt);
    /* кольца в небе: только если игрок включил их в настройках */
    if (!this.app.cfg.rings) {
      if (this.g) this.g.visible = false;
      return;
    }
    if (!this.g) {
      const m = (this.g = new THREE.InstancedMesh(
        new THREE.TorusGeometry(1, 0.045, 6, 30),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, fog: false }),
        10
      ));
      m.frustumCulled = false;
      m.whole = true;
      m.renderOrder = 41;
      m.setColorAt(0, new THREE.Color('#ffffff'));
    }
    const m = this.g;
    if (m.parent !== S) S.add(m);
    let n = 0;
    const put = (x, y, z, r, a, k) => {
      o.position.set(x, y, z);
      o.rotation.set(0, a, 0);
      o.scale.set(r, r, r);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      m.setColorAt(n++, c.set(k));
    };
    if (this.k === 'climb' || this.k === 'route') {
      const q = this.L[this.i];
      if (q) {
        const x = this.lx(q[0]);
        put(x, q[2], q[1], Math.max(90, Math.hypot(x - p.x, q[1] - p.z) * 0.035), Math.atan2(x - p.x, q[1] - p.z), '#ffc42e');
      }
    } else if (this.k === 'final' || this.k === 'land') {
      const R = this.R,
        s = R.head ? -1 : 1,
        q = this.rel(),
        I = this.ils(),
        k = I && Math.abs(I.loc) < 0.4 && Math.abs(I.gs) < 0.55 ? '#35e06a' : '#ffc42e';
      for (let i = 0; i < 9; i++) {
        const d = 420 + i * 430;
        if (d > q.along - 60) break;
        put(this.lx(R.X), (d + 280) * Math.tan(3 * RAD), R.z + d * s, 20 + i * 2.6, 0, k);
      }
    }
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  /* на земле без дела: кнопка «Начать рейс» */
  offer() {
    const A = this.app,
      p = A.p,
      ok = A.state === 'fly' && p && p.free && p.gnd && p.v < 3 && !p.lake && !p.gone && !A.walk.on && !A.orders.q && !A.auto2.on && !p.k.old && onPort(p.x, p.z);
    this.show(ok ? '<button class="ask" data-do="leg:start">Начать рейс</button>' : '');
  }
  show(h) {
    if (h === this.html) return;
    this.html = h;
    this.e.innerHTML = h;
    this.e.hidden = !h;
    $('#hud').classList.toggle('leg', !!h && this.on);
  }
  draw(p) {
    if (this.q.lesson < 0) return this.show(this.first.html());
    const A = this.app,
      T = {
        cold: ['Запуск', `${Math.floor(this.seat)} из ${this.people} в салоне`],
        push: ['Стоянка', 'Проси буксир'],
        back: ['Буксировка', this.tow.k === 'come' ? 'Буксир подъезжает' : 'Буксир толкает назад'],
        taxi: ['Руление', p.v < 1 ? 'Чуть тяги, поворот ручкой' : 'По зелёным огням'],
        prep: ['Перед взлётом', ''],
        wait: ['Ждём диспетчера', ''],
        roll: ['Взлёт', p.v < p.up ? 'Тягу до упора' : 'Ручку на себя'],
        climb: ['Набор высоты', ''],
        route: ['Маршрут', ''],
        final: ['Заход на посадку', ''],
        land: ['Посадка', p.y < 22 ? 'Плавно подними нос' : ''],
        stop: ['Пробег', 'Тягу на ноль'],
        in: ['К стоянке', p.v < 1 ? 'Чуть тяги, поворот ручкой' : 'По зелёным огням'],
        off: ['Стоянка', this.seat > 0 ? `В салоне ещё ${Math.ceil(this.seat)}` : 'Все вышли']
      }[this.k],
      q = this.L[this.i],
      run = this.k === 'final' || this.k === 'land',
      fly = this.k === 'climb' || this.k === 'route',
      les = this.q.lesson >= 0 ? LESSONS[this.q.lesson] : null,
      far = (d) => (d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' км' : Math.round(d / 50) * 50 + ' м');
    let name = T[0],
      sub = T[1],
      to = run ? [this.lx(this.R.X), this.R.z] : fly && q ? [this.lx(q[0]), q[1]] : this.k === 'taxi' || this.k === 'in' ? this.way[this.j] : null,
      a = '';
    if (this.fix) name = FAULTS[this.fix].n;
    else if (les && les.list) name = les.n;
    if (to) {
      const d = Math.hypot(to[0] - p.x, to[1] - p.z),
        r = ((Math.atan2(to[0] - p.x, p.z - to[1]) / RAD - p.head + 540) % 360) - 180;
      a = `<svg viewBox="0 0 24 24" style="transform:rotate(${Math.round(r / 4) * 4}deg)"><path d="M12 2.500l7.500 18.500-7.500-4.500-7.500 4.500z"/></svg>`;
      if (!sub) sub = (run ? this.R.code : q ? `${q[3]}, ${q[2]} м` : '') + ', ' + far(d);
    }
    const L = this.list(),
      bad = L.filter((w) => !w[2]),
      done = L.length - bad.length,
      long = L.length > 6 || (les && les.list) || !!this.fix;
    let h;
    if (long && bad.length) {
      /* длинный список: один следующий пункт крупно */
      const w = bad[0];
      sub = `${done + 1} из ${L.length}`;
      /* новый шаг: инструктор объясняет, что это и зачем */
      if (les && A.state === 'fly' && this.toldK !== w[1] && performance.now() > this.toldAt) {
        this.toldK = w[1];
        const t = Coach.why(this.q.lesson, w);
        if (t) this.talk(t, 9, 'Инструктор');
      }
      if (les && A.state === 'fly' && !(A.told2 && performance.now() < A.told2.end) && w[0]) A.told2 = { k: w[0], t: w[1], end: performance.now() + 1500 };
      h = `<div><button class="ck" data-do="leg:show">${w[1]}</button></div><div><button class="ck w" data-do="leg:show">Где это?</button><button class="ck w" data-do="leg:help">Сделай за меня</button></div>`;
    } else if (long) h = '';
    else
      h =
        L.length && !(this.k === 'climb' && !bad.length)
          ? `<div>${L.map(([k, n, ok]) => `<button class="ck${ok ? ' ok' : ''}" ${k ? `data-do="leg:${k}"` : ''}>${n}</button>`).join('')}</div>`
          : '';
    if (les && les.list) a = '';
    const b = this.k === 'prep' && !bad.length && !(les && les.list) ? 'Запросить взлёт' : this.k === 'push' ? 'Вызвать буксир' : run && !this.ask && !les ? 'Запросить посадку' : '',
      done2 = this.k === 'in' || this.k === 'off' ? '<button class="ck w" data-do="leg:finish">Закончить здесь</button>' : '',
      speed = fly && A.desk.hold.on && !les ? `<button class="ck${A.fast ? ' ok' : ''}" data-do="leg:fast">Время ×4</button>` : '';
    this.show(`<p>${a}<b>${name}</b><span>${sub}</span></p>${h}${b ? `<button class="ask" data-do="leg:ask">${b}</button>` : ''}${done2}${speed}`);
  }
}
const R0 = (k) => !['route', 'final', 'land'].includes(k);
