/* Board 121.5 — phone.js: Phone — телефон героя: главный экран и приложения. Album — снимки в памяти браузера, Tunes — музыка из кода */
'use strict';

/* снимки лежат в базе браузера; если она закрыта, живут до конца игры */
const Album = {
  L: null,
  max: 60,
  base() {
    return (
      this.db ||
      (this.db = new Promise((ok) => {
        try {
          const q = indexedDB.open('gs-board', 1);
          q.onupgradeneeded = () => q.result.createObjectStore('pics', { keyPath: 'id' });
          q.onsuccess = () => ok(q.result);
          q.onerror = q.onblocked = () => ok(null);
        } catch (e) {
          ok(null);
        }
      }))
    );
  },
  async store(mode) {
    const d = await this.base();
    try {
      return d ? d.transaction('pics', mode).objectStore('pics') : null;
    } catch (e) {
      return null;
    }
  },
  async open() {
    if (this.L) return this.L;
    const s = await this.store('readonly'),
      L = s
        ? await new Promise((ok) => {
            const q = s.getAll();
            q.onsuccess = () => ok(q.result);
            q.onerror = () => ok([]);
          })
        : [];
    if (!this.L) this.L = L.sort((a, b) => b.id - a.id);
    return this.L;
  },
  async add(url, at) {
    await this.open();
    const o = { id: Date.now(), url, at };
    this.L.unshift(o);
    const old = this.L.splice(this.max),
      s = await this.store('readwrite');
    if (s) {
      s.put(o);
      for (const q of old) s.delete(q.id);
    }
    return o;
  },
  async drop(id) {
    this.L = this.L.filter((q) => q.id !== id);
    const s = await this.store('readwrite');
    if (s) s.delete(id);
  }
};

/* музыка: четыре аккорда по кругу, мелодия и ритм записаны цифрами */
const TUNES = [
  [
    'Облака',
    'Спокойная, для полёта',
    76,
    [
      [220, 261.6, 329.6],
      [174.6, 220, 261.6],
      [261.6, 329.6, 392],
      [196, 246.9, 293.7]
    ],
    '0--2--1-0---2---',
    ''
  ],
  [
    'Ночная полоса',
    'Быстрая, для города',
    112,
    [
      [146.8, 220, 293.7],
      [116.5, 174.6, 233.1],
      [174.6, 261.6, 349.2],
      [130.8, 196, 261.6]
    ],
    '0121012101210121',
    'x---s---x-x-s---'
  ],
  [
    'Дорога в горы',
    'Бодрая, для такси',
    98,
    [
      [196, 246.9, 293.7],
      [220, 277.2, 329.6],
      [164.8, 196, 246.9],
      [220, 277.2, 329.6]
    ],
    '0-1-2-1-0-2-1-2-',
    'x-h-s-h-x-hxs-h-'
  ]
];
class Tunes {
  constructor(app) {
    this.app = app;
    this.i = -1;
    this.n = 0;
    this.at = 0;
  }
  get s() {
    return this.app.sound;
  }
  play(i) {
    this.s.wake();
    this.stop();
    if (i < 0) return;
    this.i = i;
    this.n = 0;
    this.at = this.s.c ? this.s.c.currentTime + 0.08 : 0;
    this.id = setInterval(() => this.feed(), 120);
    this.feed();
  }
  stop() {
    clearInterval(this.id);
    this.i = -1;
  }
  feed() {
    const S = this.s,
      c = S.c;
    if (!c || this.i < 0) return;
    if (S.cfg.mute || c.state !== 'running') {
      this.at = c.currentTime + 0.1;
      return;
    }
    const [, , bpm, H, M, R] = TUNES[this.i],
      d = 60 / bpm / 4;
    if (this.at < c.currentTime) this.at = c.currentTime + 0.05;
    while (this.at < c.currentTime + 0.4) {
      const k = this.n % 16,
        bar = Math.floor(this.n / 16),
        a = H[bar % H.length],
        t = this.at - c.currentTime;
      if (k === 0) {
        for (const f of a) this.tone(f, t, d * 15, 0.02, 'triangle');
        this.tone(a[0] / 2, t, d * 7, 0.05, 'sine');
      }
      if (k === 8) this.tone(a[0] / 2, t, d * 6, 0.04, 'sine');
      const m = M[k];
      if (m !== '-') this.tone(a[Number(m)] * (bar % 4 > 1 && k > 7 ? 4 : 2), t, d * 2.6, 0.03, 'triangle');
      const r = R[k];
      if (r === 'x') S.burst(160, 45, 0.16, 0.22, t);
      else if (r === 's') S.burst(2600, 900, 0.1, 0.08, t);
      else if (r === 'h') S.burst(8000, 6000, 0.03, 0.04, t);
      this.n++;
      this.at += d;
    }
  }
  tone(f, at, len, vol, type) {
    const c = this.s.c,
      t = c.currentTime + Math.max(0, at),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0002, t + len);
    o.connect(g).connect(this.s.out);
    o.start(t);
    o.stop(t + len + 0.05);
  }
}

/* приложения: ключ, имя, два цвета значка, рисунок */
/* условные знаки карты: ключ, подпись, цвет. Нажал — показать или спрятать */
const MARKS = [
  ['place', 'Места', '#0a84ff'],
  ['air', 'Аэропорты', '#5e5ce6'],
  ['home', 'Дом', '#2f9e58'],
  ['rail', 'Поезд', '#ff453a'],
  ['bus', 'Автобус', '#f0a800'],
  ['shop', 'Магазины', '#c44ad0']
];
const APPS = [
  [
    'cam',
    'Камера',
    '#8e8e93',
    '#48484a',
    '<path d="M4 10h5l3-4h8l3 4h5v16H4z"/><circle cx="16" cy="17.500" r="5"/>'
  ],
  [
    'pics',
    'Галерея',
    '#ff9f0a',
    '#e0457b',
    '<path d="M4 6h24v20H4zM4 22l7-8 6 7 4-4 7 7"/><circle cx="21" cy="11.500" r="2"/>'
  ],
  [
    'taxi',
    'Такси',
    '#ffd60a',
    '#f0a800',
    '<path d="M4 21v-5l3-1 3-6h12l3 6 3 1v5zM13 9V6h6v3"/><circle cx="10" cy="22" r="2.500"/><circle cx="22" cy="22" r="2.500"/>'
  ],
  ['work', 'Работа', '#30b050', '#1f7a4a', '<path d="M4 11h24v15H4zM11 11V7h10v4M4 18h24M14 17v3h4v-3"/>'],
  ['gar', 'Гараж', '#ff6b35', '#c4242f', '<path d="M3 14L16 5l13 9v13H3zM8 27v-9h16v9M8 22h16"/>'],
  [
    'maps',
    'Карты',
    '#34c759',
    '#0a8f5b',
    '<path d="M16 28s9-8.500 9-15.500a9 9 0 0 0-18 0C7 19.500 16 28 16 28z"/><circle cx="16" cy="12.500" r="3.200"/>'
  ],
  [
    'call',
    'Контакты',
    '#30d158',
    '#1b9e3c',
    '<path d="M7 5l5-1 3 6-3 3c1 3 4 6 7 7l3-3 6 3-1 5c-1 2-3 3-5 3C13 26 6 19 4 10c0-2 1-4 3-5z"/>'
  ],
  [
    'sky',
    'Погода',
    '#5ac8fa',
    '#1f7ae0',
    '<circle cx="12" cy="11" r="4.500"/><path d="M12 2v2M4 11H2M5.500 4.500l1.500 1.500M18.500 4.500L17 6M10 25h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8z"/>'
  ],
  [
    'tune',
    'Музыка',
    '#ff375f',
    '#c4153d',
    '<path d="M12 23V7l14-3v16"/><circle cx="8.500" cy="23" r="3.500"/><circle cx="22.500" cy="20" r="3.500"/>'
  ],
  [
    'news',
    'Новости',
    '#ff453a',
    '#a81c14',
    '<path d="M5 6h18v20H7a2 2 0 0 1-2-2zM23 12h4v12a2 2 0 0 1-4 0M9 11h10M9 16h10M9 21h6"/>'
  ],
  [
    'coin',
    'Кошелёк',
    '#3a3a3c',
    '#101012',
    '<path d="M4 9h22v17H4zM4 9l16-5v5M20 15h8v6h-8a3 3 0 0 1 0-6z"/>'
  ],
  ['game', 'Самолётик', '#64d2ff', '#5e5ce6', '<path d="M3 15l26-11-8 24-6-9zM15 19L29 4"/>'],
  ['time', 'Часы', '#2c2c2e', '#000000', '<circle cx="16" cy="16" r="12"/><path d="M16 8v8l5 4"/>'],
  [
    'calc',
    'Калькулятор',
    '#ff9f0a',
    '#d96b00',
    '<path d="M7 3h18v26H7zM11 8h10M11 15h1M16 15h1M21 15h.5M11 20h1M16 20h1M21 20h.5M11 25h1M16 25h5"/>'
  ],
  ['note', 'Заметки', '#ffd60a', '#f5b400', '<path d="M6 4h20v24H6zM10 11h12M10 16h12M10 21h7"/>'],
  [
    'set',
    'Настройки',
    '#8e8e93',
    '#5b5b60',
    '<circle cx="16" cy="16" r="4.500"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.800 6.800l3.500 3.500M21.700 21.700l3.500 3.500M25.200 6.800l-3.500 3.500M10.300 21.700l-3.500 3.500"/>'
  ]
];
/* кому звонить: имя, кто это, цвет, что скажет */
const PALS = [
  [
    'Марк',
    'Диспетчер',
    '#1f7ae0',
    [
      'Вышка слушает. Полоса свободна, взлетай когда хочешь',
      'Алло, это Марк. Как там погода у тебя?',
      'Держи ручку мягко, и всё получится'
    ]
  ],
  [
    'Лена',
    'Бортпроводница',
    '#c4457b',
    [
      'Привет! Я на борту, завариваю чай',
      'Не забудь паспорт, без него к самолётам не пустят',
      'Какой красивый день! Сделай снимок на память'
    ]
  ],
  [
    'Капитан',
    'Твой учитель',
    '#30363c',
    [
      'Горжусь тобой. Из уборщиков в пилоты, это надо же!',
      'Перед вылетом всегда смотри на погоду',
      'Отдыхаю дома. Летай за двоих'
    ]
  ]
];
const PAPER = [
  ['Закат', 'url(img/dusk.jpg) center / cover'],
  ['Ночь', 'url(img/night.jpg) center / cover'],
  ['Небо', 'linear-gradient(#1b4f8f, #7fb7e6 65%, #f2d9b8)'],
  ['Лес', 'linear-gradient(160deg, #0f3d2e, #3f8a55 60%, #d8d27a)'],
  ['Вишня', 'linear-gradient(150deg, #3a0f2a, #b0325a 60%, #ffb38a)']
];

class Phone {
  constructor(app) {
    this.app = app;
    const c = app.cfg;
    this.d = c.phone && typeof c.phone === 'object' ? c.phone : (c.phone = {});
    this.tunes = new Tunes(app);
    this.el = $('#phone');
    this.cam = 0;
    this.zoom = 1;
    for (const n of ['pointerdown', 'pointermove', 'pointerup'])
      this.el.addEventListener(n, (e) => this.finger(n, e));
    this.el.addEventListener('input', (e) => {
      if (e.target.id === 'ph-note') {
        this.d.note = e.target.value.slice(0, 2000);
        this.dirty = 1;
      }
    });
    this.el.addEventListener('keydown', (e) => {
      if (e.target.id === 'ph-note') e.stopPropagation();
    });
    if (navigator.getBattery)
      navigator
        .getBattery()
        .then((b) => {
          this.bat = b;
        })
        .catch(() => {});
  }
  get on() {
    return !this.el.hidden;
  }
  /* ---------- рамка и главный экран ---------- */
  open() {
    const A = this.app,
      w = A.walk;
    if (A.state !== 'fly' || this.on || w.auto || w.busy || w.pass || !$('#end').hidden || !w.on) return;
    A.input.stop();
    if (!w.ride && A.taxi.mode !== 'ride' && !w.sit) w.tel = 99;
    this.el.hidden = false;
    $('#hud').classList.add('away2');
    this.home();
  }
  close() {
    if (!this.on) return;
    const A = this.app;
    this.leave();
    this.el.hidden = true;
    $('#hud').classList.remove('away2');
    A.walk.tel = 0;
    A.input.start(A.input.th);
    if (this.dirty) {
      this.dirty = 0;
      A.save();
    }
  }
  /* уходим из приложения */
  leave() {
    cancelAnimationFrame(this.raf);
    clearInterval(this.tick);
    clearTimeout(this.ring);
    this.raf = this.tick = this.ring = 0;
    this.fly = null;
    if (this.at === 'call') Voice.stop();
    this.at = '';
  }
  /* шаг назад внутри телефона: снимок → галерея → главный экран → убрать телефон */
  up() {
    if (this.at === 'pic') this.pics();
    else if (this.at) this.home();
    else this.close();
  }
  paper() {
    const p = this.d.paper;
    return typeof p === 'string' && p.startsWith('pic:') && this.wall
      ? `url(${this.wall}) center / cover`
      : (PAPER[p] || PAPER[0])[1];
  }
  bar(dark) {
    const d = new Date(),
      b = this.bat;
    return `<div class="st${dark ? ' dk' : ''}"><b>${d.toTimeString().slice(0, 5)}</b><i></i>${b ? `<span>${Math.round(b.level * 100)}%</span><em class="bt"><u style="width:${Math.round(b.level * 100)}%"></u></em>` : ''}</div>`;
  }
  async home() {
    this.leave();
    const p = this.d.paper;
    if (typeof p === 'string' && p.startsWith('pic:') && !this.wall) {
      const L = await Album.open(),
        q = L.find((o) => 'pic:' + o.id === p);
      if (q) this.wall = q.url;
      else this.d.paper = 0;
    }
    if (!this.on) return;
    this.el.innerHTML = `<div class="ph"><div class="sc" style="background:${this.paper()}">${this.bar(1)}<div class="apps">${APPS.filter((q) => OPEN || !['gar', 'work'].includes(q[0])).map(([k, n, a, b, s]) => `<button data-do="ph:${k}"><i style="background:linear-gradient(${a}, ${b})"><svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg></i><span>${n}</span></button>`).join('')}</div><button class="hm" data-do="ph:close" aria-label="Убрать телефон"><u></u></button></div></div>`;
  }
  /* страница приложения */
  page(k, title, body, dark, tool) {
    this.leave();
    this.at = k;
    this.el.innerHTML = `<div class="ph"><div class="sc in${dark ? ' dk' : ''}">${this.bar(dark)}<header><button data-do="ph:up" aria-label="Назад"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><h2>${title}</h2>${tool || ''}</header><div class="bd b-${k}">${body}</div><button class="hm" data-do="ph:home" aria-label="На главный экран"><u></u></button></div></div>`;
  }
  act(v) {
    const [a, ...r] = v.split('.'),
      b = r.join('.'),
      A = this.app;
    if (a === 'open') this.open();
    else if (a === 'close') this.close();
    else if (a === 'home') this.home();
    else if (a === 'up') this.up();
    else if (a === 'taxi') {
      if (A.taxi.mode === 'ride' || A.walk.ride) {
        this.page('taxi', 'Такси', '<p class="big">Ты уже едешь</p>');
        return;
      }
      this.close();
      Back.from = 'phone';
      A.taxi.open();
    } else if (a === 'cam') this.lens(true);
    else if (a === 'snap') this.want = 1;
    else if (a === 'self') {
      this.self = !this.self;
      this.zoom = 1;
      this.tools();
    } else if (a === 'zoom') {
      this.zoom = Number(b);
      this.tools();
    } else if (a === 'lens-off') {
      this.lens(false);
      if (b) {
        this.open();
        this.pics();
      }
    } else if (a === 'pics') this.pics();
    else if (a === 'pic') this.pic(Number(b));
    else if (a === 'del') {
      this.sure = this.sure === b ? 0 : b;
      if (this.sure) {
        const e = this.el.querySelector('.del');
        if (e) e.textContent = 'Точно удалить?';
      } else Album.drop(Number(b)).then(() => this.pics());
    } else if (a === 'wall') {
      const q = Album.L.find((o) => o.id === Number(b));
      if (q) {
        this.wall = q.url;
        this.d.paper = 'pic:' + b;
        A.save();
        this.home();
      }
    } else if (a === 'paper') {
      this.d.paper = Number(b);
      A.save();
      this.sets();
    } else if (a === 'keep') this.keep(Number(b));
    else if (a === 'gar') {
      if (b) {
        const [k, o] = b.split('.');
        Roam.call(k, !!o);
        if (this.on) this.page('gar', 'Гараж', Roam.page());
      } else this.page('gar', 'Гараж', Roam.page());
    } else if (a === 'work') this.page('work', 'Работа', this.app.work.page());
    else if (a === 'maps') this.maps();
    else if (a === 'mark') {
      this.off[b] = !this.off[b];
      const m = this.m;
      this.maps();
      Object.assign(this.m, { x: m.x, y: m.y, k: m.k });
      this.chart();
    }
    else if (a === 'city') this.city(Number(b));
    else if (a === 'town') {
      if (Region.buy(A, Number(b))) this.city(Number(b));
    } else if (a === 'near') {
      this.m.k = clamp(this.m.k * Number(b), 0.35, 5);
      this.chart();
    } else if (a === 'me') {
      this.m.x = this.m.mx;
      this.m.y = this.m.my;
      this.chart();
    } else if (a === 'ride') {
      if (A.walk.place !== 'out' || A.walk.ride || A.taxi.mode === 'ride') return;
      this.close();
      A.taxi.call(b);
    } else if (a === 'call') this.folk();
    else if (a === 'dial') this.dial(Number(b));
    else if (a === 'sky') {
      if (b) {
        A.act('tr:' + b);
      }
      this.weather();
    } else if (a === 'clear') {
      for (const k in A.cfg.trouble) A.cfg.trouble[k] = false;
      A.world.look(A.cfg.trouble);
      A.save();
      this.weather();
    } else if (a === 'tune') {
      if (b) {
        const i = Number(b);
        this.tunes.i === i ? this.tunes.stop() : this.tunes.play(i);
      }
      this.music();
    } else if (a === 'news') this.news();
    else if (a === 'coin') this.coin();
    else if (a === 'awards') {
      this.close();
      A.pause(true);
      A.act('awards');
    } else if (a === 'set') this.sets();
    else if (a === 'opts') {
      this.close();
      A.pause(true);
      A.act('set');
    } else if (a === 'game') this.game();
    else if (a === 'time') this.clock();
    else if (a === 'sw') this.watch(b);
    else if (a === 'tm') this.timer(b);
    else if (a === 'calc') {
      if (b) this.key(b);
      else {
        this.q = { s: '0', a: null, o: '', f: 1 };
        this.calc();
      }
    } else if (a === 'note') this.note();
  }
  /* ---------- камера ---------- */
  lens(on) {
    const A = this.app,
      w = A.walk;
    if (on) {
      this.leave();
      this.el.hidden = true;
      $('#hud').classList.remove('away2');
      w.tel = 0;
      this.cam = 1;
      this.self = false;
      this.zoom = 1;
      $('#stage').classList.add('lens');
      this.tools();
      A.input.start(A.input.th);
    } else {
      if (!this.cam) return;
      this.cam = 0;
      $('#stage').classList.remove('lens');
      $('#lens').hidden = true;
      A.view.close = 0;
      if (w.man && A.taxi.mode !== 'ride' && !w.ride && w.on && w.place !== 'cab' && w.place !== 'train') w.man.visible = true;
    }
  }
  /* первый взгляд героя есть только снаружи и в здании: в машине и в салоне снимаем то, что видно */
  get eyes() {
    const A = this.app,
      w = A.walk;
    return w.on && w.place !== 'cab' && w.place !== 'train' && !w.ride && A.taxi.mode !== 'ride' && !w.watch && !w.sit;
  }
  tools() {
    const e = $('#lens'),
      z = this.zoom,
      q = this.eyes;
    e.hidden = false;
    e.innerHTML = `<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>${q && !this.self ? `<div class="zm">${[1, 2, 5].map((k) => `<button data-do="ph:zoom.${k}" aria-pressed="${k === z}">${k}×</button>`).join('')}</div>` : ''}<div class="sd">${q ? `<button class="rd" data-do="ph:self" aria-label="Селфи" aria-pressed="${!!this.self}"><svg viewBox="0 0 32 32"><path d="M7 13a10 10 0 0 1 18-2M25 5v6h-6M25 19a10 10 0 0 1-18 2M7 27v-6h6"/></svg></button>` : ''}<button class="shot" data-do="ph:snap" aria-label="Снимок"><u></u></button><button class="last" data-do="ph:lens-off.1" aria-label="Галерея"></button></div><button class="x" data-do="ph:lens-off" aria-label="Закрыть камеру"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`;
    Album.open().then((L) => {
      const b = e.querySelector('.last');
      if (b && L[0]) b.style.backgroundImage = `url(${L[0].url})`;
    });
  }
  /* камера глазами героя или на вытянутой руке */
  aim(f) {
    const A = this.app,
      w = A.walk,
      M = w.man,
      h = 1.62 - w.kl * 0.55 + (w.h || 0) + w.y0,
      S = Math.sin(w.yaw),
      C = Math.cos(w.yaw);
    A.view.close = 0.45;
    if (this.self) {
      M.visible = true;
      M.rotation.y = Math.atan2(S, C);
      M.b.Neck.rotation.set(-0.04, 0.1, 0.05);
      const D = 1.02,
        e = clamp(w.pitch * 0.5, -0.3, 0.45),
        k = this.cp || (this.cp = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
      f.p.set(w.x + S * D + C * 0.16, h + 0.06 + Math.sin(e) * D, w.z + C * D - S * 0.16);
      f.a.set(w.x + C * 0.12, h - 0.04, w.z - S * 0.12);
      f.f = 64;
      M.updateMatrixWorld(true);
      k[0].set(w.x + S * 0.52 - C * 0.36, h - 0.3, w.z + C * 0.52 + S * 0.36);
      k[1].set(S, 0.5, C).normalize();
      k[2].set(S * 0.3 + C * 0.6, -0.6, C * 0.3 - S * 0.6).normalize();
      M.reach(0, k[0], k[1], k[2]);
      return;
    }
    M.visible = false;
    const e = w.pitch,
      c = Math.cos(e);
    f.p.set(w.x - S * 0.15, h, w.z - C * 0.15);
    f.a.set(f.p.x - S * c * 10, h - Math.sin(e) * 10, f.p.z - C * c * 10);
    f.f = (2 * Math.atan(Math.tan(31 * RAD) / this.zoom)) / RAD;
  }
  /* сразу после кадра: картинка ещё на холсте */
  grab() {
    this.want = 0;
    const A = this.app,
      c = A.view.r.domElement,
      W = 960,
      H = Math.round((W * c.height) / c.width),
      q = document.createElement('canvas');
    q.width = W;
    q.height = H;
    q.getContext('2d').drawImage(c, 0, 0, W, H);
    const u = q.toDataURL('image/jpeg', 0.82),
      t = `${REGIONS[Region.cur].a}, ${new Date().toLocaleString(Lang.is === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`;
    Album.add(u, t).then(() => {
      const b = $('#lens .last');
      if (b) b.style.backgroundImage = `url(${u})`;
    });
    A.sound.burst(5200, 2600, 0.03, 0.4);
    A.sound.burst(3000, 1200, 0.05, 0.35, 0.07);
    const f = $('#lens');
    f.classList.remove('fl');
    void f.offsetWidth;
    f.classList.add('fl');
    A.purse.add('photo');
    if (this.self) A.purse.add('selfie');
  }
  /* ---------- галерея ---------- */
  async pics() {
    this.sure = 0;
    this.page(
      'pics',
      'Галерея',
      '<p class="big">Открываю</p>',
      1,
      '<button class="tl" data-do="ph:cam">Камера</button>'
    );
    const L = await Album.open();
    if (this.at !== 'pics') return;
    const e = this.el.querySelector('.bd');
    e.innerHTML = L.length
      ? `<div class="gr">${L.map((o) => `<button data-do="ph:pic.${o.id}" style="background-image:url(${o.url})" aria-label="Снимок"></button>`).join('')}</div>`
      : '<p class="big">Снимков пока нет. Открой камеру и нажми белую кнопку</p>';
  }
  pic(id) {
    const L = Album.L,
      i = L.findIndex((o) => o.id === id),
      o = L[i];
    if (!o) return;
    this.sure = 0;
    this.page(
      'pic',
      o.at,
      `<img src="${o.url}" alt="Снимок">${i > 0 ? `<button class="ar l" data-do="ph:pic.${L[i - 1].id}" aria-label="Новее"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>` : ''}${i < L.length - 1 ? `<button class="ar r" data-do="ph:pic.${L[i + 1].id}" aria-label="Старше"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button>` : ''}<div class="row"><button data-do="ph:pics">Все снимки</button><button data-do="ph:wall.${id}">На обои</button><button data-do="ph:keep.${id}">Сохранить</button><button class="del" data-do="ph:del.${id}">Удалить</button></div>`,
      1
    );
  }
  keep(id) {
    const o = Album.L.find((q) => q.id === id),
      a = document.createElement('a');
    if (!o) return;
    a.href = o.url;
    a.download = `Board-${id}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    this.app.purse.toast('Снимок', 'Отправлен в загрузки');
  }
  /* ---------- карты ---------- */
  maps() {
    const A = this.app,
      w = A.walk;
    if (!A.radar.map) A.radar.draw();
    this.page(
      'maps',
      'Карты',
      `<div class="ct">${REGIONS.map((r, i) => `<button data-do="ph:city.${i}" class="${i === Region.cur ? 'on' : ''}">${Region.has(i) ? '' : '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v10H6V10zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>'}${r.n}</button>`).join('')}</div><div class="lk" hidden></div><div class="lg">${MARKS.filter((q) => OPEN || !['rail', 'bus'].includes(q[0])).map(([k, n, c]) => `<button data-do="ph:mark.${k}" class="${this.off && this.off[k] ? '' : 'on'}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>` +
        '<canvas width="1160" height="500" aria-label="Карта города"></canvas><div class="pin" hidden></div><div class="zb"><button data-do="ph:near.1.5" aria-label="Ближе">+</button><button data-do="ph:near.0.667" aria-label="Дальше">−</button><button data-do="ph:me" aria-label="Где я"><svg viewBox="0 0 24 24"><path d="M12 3l8 18-8-5-8 5z"/></svg></button></div>'
    );
    const R = A.taxi.mode === 'ride',
      at = R ? A.taxi : A.rail.on ? A.rail.pose : w.place === 'cab' ? A.p : w,
      U = (x, z) => [(x + 7000) / 12, (z + 9300) / 12],
      [x, y] = U(at.x, at.z);
    this.m = { x, y, mx: x, my: y, k: 1.1, P: [] };
    const off = this.off || (this.off = { bus: 1 }),
      add = (id, n, X, Z, k) => {
        if (off[k || 'place'] && !this.app.taxi.bus) return;
        const [a, b] = U(X, Z);
        this.m.P.push([id, n, a, b, (MARKS.find((q) => q[0] === (k || 'place')) || MARKS[0])[2], k]);
      },
      spot = (n, X, Z, k) => add('m.' + Math.round(X) + '_' + Math.round(Z), n, X, Z, k);
    add(Region.cur + '.0', 'Аэропорт', 560, -1200, 'air');
    add(Region.cur + '.1', 'Южный аэропорт', 540, 9600, 'air');
    if (Home.here) spot('Мой дом', Home.X, Home.Z + 36, 'home');
    for (const q of OPEN ? A.rail.spots() : []) spot(q.n, q.foot[0], q.foot[1], 'rail');
    for (const q of Mall.doors(A)) spot('Торговый центр', q[0] + 4, q[1], 'shop');
    for (const q of OPEN ? Bus.spots(A) : []) spot('Автобус: ' + STOPS[q[0]], q[1], q[2], 'bus');
    for (const [k, n] of TRIPS) {
      const g = A.taxi.find(k);
      if (g) add('p.' + k, n.split(',')[0], ...Bend.at(g[0], g[1]));
    }
    /* в такси карта едет за машиной и показывает путь */ if (R) {
      const T = A.taxi;
      this.m.L = T.W.map((q) => U(q[0], q[1]));
      this.m.on = T.to;
      this.m.k = 1.6;
      this.way(T.all - T.s, T.to);
      this.tick = setInterval(() => {
        if (this.at !== 'maps' || T.mode !== 'ride') return;
        if (this.m.own !== T.P) {
          this.m.own = T.P;
          this.m.L = T.W.map((q) => U(q[0], q[1]));
        }
        const [a, b] = U(T.wx, T.wz),
          m = this.m;
        if (!m.f && Math.abs(m.x - m.mx) + Math.abs(m.y - m.my) < 1) {
          m.x = a;
          m.y = b;
        }
        m.mx = a;
        m.my = b;
        this.chart();
        this.way(T.all - T.s, T.to);
      }, 150);
    }
    this.chart();
  }
  /* другой город на карте: открытый показываем целиком, закрытый с замком и ценой */
  city(i) {
    if (i === Region.cur) return this.maps();
    const e = this.el.querySelector('.lk'),
      c = this.el.querySelector('canvas'),
      x = c.getContext('2d'),
      open = Region.has(i);
    clearInterval(this.tick);
    this.m = null;
    this.el.querySelectorAll('.ct button').forEach((b, k) => b.classList.toggle('on', k === i));
    this.el.querySelector('.lg').hidden = true;
    this.el.querySelector('.zb').hidden = true;
    this.el.querySelector('.pin').hidden = true;
    e.hidden = false;
    e.innerHTML = open
      ? `<h2>${REGIONS[i].n}</h2><p>${REGIONS[i].t}</p><p class="why">Город открыт. Туда летают самолёты, ходят поезда и такси</p>`
      : Region.card(this.app, i, 'ph:town');
    const A = this.app.atlas;
    setTimeout(() => {
      if (this.at !== 'maps' || this.m) return;
      const M = A.pics[i] || (A.pics[i] = this.app.radar.paint(i, 24));
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = '#2c5876';
      x.fillRect(0, 0, c.width, c.height);
      const k = c.height / 560;
      x.filter = open ? 'none' : 'grayscale(0.7) brightness(0.72)';
      x.drawImage(M, 0, 170, M.width, 560, c.width * 0.98 - M.width * k, 0, M.width * k, c.height);
      x.filter = 'none';
    }, 30);
  }
  /* сколько ехать до конца */
  way(l, to) {
    const p = this.el.querySelector('.pin'),
      q = this.m.P.find((e) => e[0] === to),
      n = q ? q[1] : to[0] === 'p' ? '' : REGIONS[Number(to[0])].a;
    if (!p) return;
    const t = `<b>${n}</b><span>${(Math.max(0, l) / 1000).toFixed(1).replace('.', ',')} км</span>`;
    if (p.dataset.t !== t) {
      p.dataset.t = t;
      p.hidden = false;
      p.innerHTML = t;
    }
  }
  chart() {
    const c = this.el.querySelector('canvas');
    if (!c || !this.m) return;
    const m = this.m,
      x = c.getContext('2d'),
      W = c.width,
      H = c.height,
      k = m.k * 2,
      M = this.app.radar.map;
    m.x = clamp(m.x, 0, M.width);
    m.y = clamp(m.y, 0, M.height);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = Sea.on ? '#2c74a4' : '#5f7f48';
    x.fillRect(0, 0, W, H);
    x.imageSmoothingEnabled = k < 3;
    x.setTransform(k, 0, 0, k, W / 2 - m.x * k, H / 2 - m.y * k);
    x.drawImage(M, 0, 0);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (m.L && m.L.length > 1) {
      for (const [w, col] of [
        [15, '#0b4fb3'],
        [9, '#3d9bff']
      ]) {
        x.lineWidth = w;
        x.lineJoin = x.lineCap = 'round';
        x.strokeStyle = col;
        x.beginPath();
        m.L.forEach(([a, b], i) => {
          const X = W / 2 + (a - m.x) * k,
            Y = H / 2 + (b - m.y) * k;
          i ? x.lineTo(X, Y) : x.moveTo(X, Y);
        });
        x.stroke();
      }
    }
    x.font = '700 25px "PT Narrow", sans-serif';
    x.textAlign = 'center';
    m.S = [];
    for (const [id, n, a, b, col, kind] of m.P) {
      const X = W / 2 + (a - m.x) * k,
        Y = H / 2 + (b - m.y) * k;
      if (X < -80 || X > W + 80 || Y < -40 || Y > H + 60) continue;
      m.S.push([id, n, X, Y]);
      x.fillStyle = m.on === id ? '#ff453a' : '#ffffff';
      x.beginPath();
      x.arc(X, Y - 26, 17, 0, 7);
      x.moveTo(X - 11, Y - 14);
      x.lineTo(X, Y);
      x.lineTo(X + 11, Y - 14);
      x.fill();
      x.fillStyle = m.on === id ? '#ffffff' : col;
      x.beginPath();
      x.arc(X, Y - 26, 8, 0, 7);
      x.fill();
      /* издалека подписи не толпятся: мелкие места подписаны только вблизи */
      if (m.k < (kind === 'bus' || kind === 'rail' ? 1 : 0.55) && m.on !== id && kind !== 'home') continue;
      x.lineWidth = 6;
      x.lineJoin = 'round';
      x.strokeStyle = 'rgba(20,28,20,0.75)';
      const t = Lang.t(n);
      x.strokeText(t, X, Y + 26);
      x.fillStyle = '#ffffff';
      x.fillText(t, X, Y + 26);
    }
    const X = W / 2 + (m.mx - m.x) * k,
      Y = H / 2 + (m.my - m.y) * k;
    x.fillStyle = 'rgba(10,132,255,0.25)';
    x.beginPath();
    x.arc(X, Y, 30, 0, 7);
    x.fill();
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.arc(X, Y, 14, 0, 7);
    x.fill();
    x.fillStyle = '#0a84ff';
    x.beginPath();
    x.arc(X, Y, 10, 0, 7);
    x.fill();
  }
  finger(n, e) {
    if (this.at === 'game') {
      if (n === 'pointerdown' && e.target.tagName === 'CANVAS') this.tap();
      return;
    }
    if (this.at !== 'maps') return;
    const m = this.m,
      x = e.offsetX,
      y = e.offsetY,
      c = this.el.querySelector('canvas'),
      z = c.width / Math.max(1, c.clientWidth);
    if (n === 'pointerdown') {
      if (e.target.tagName !== 'CANVAS') return;
      m.f = [x, y, 0];
      e.target.setPointerCapture(e.pointerId);
      return;
    }
    if (!m.f) return;
    if (n === 'pointermove') {
      const dx = x - m.f[0],
        dy = y - m.f[1];
      m.f[2] += Math.abs(dx) + Math.abs(dy);
      m.f[0] = x;
      m.f[1] = y;
      m.x -= (dx * z) / m.k / 2;
      m.y -= (dy * z) / m.k / 2;
      this.chart();
      return;
    }
    const far = m.f[2] > 8;
    m.f = null;
    if (far) return;
    const X = x * z,
      Y = y * z;
    let best = null,
      bd = 60;
    for (const q of m.S) {
      const d = Math.hypot(q[2] - X, q[3] - 16 - Y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    if (this.app.taxi.mode === 'ride') return;
    /* пустое место на карте тоже годится: ставим туда метку */
    m.P = m.P.filter((q) => q[5] !== 'any');
    if (!best && OPEN) {
      const a = m.x + (X - c.width / 2) / m.k / 2,
        b = m.y + (Y - c.height / 2) / m.k / 2,
        id = 'm.' + Math.round(a * 12 - 7000) + '_' + Math.round(b * 12 - 9300);
      m.P.push([id, 'Точка на карте', a, b, '#ff453a', 'any']);
      best = [id, 'Точка на карте'];
    }
    m.on = best ? best[0] : '';
    m.L = null;
    let plan = null;
    if (best && this.app.walk.place === 'out' && this.app.taxi.here() !== best[0]) {
      plan = this.app.taxi.plan(best[0]);
      m.L = plan.P.map((q) => [(q[0] + 7000) / 12, (q[1] + 9300) / 12]);
    }
    this.chart();
    const p = this.el.querySelector('.pin'),
      w = this.app.walk;
    p.hidden = !best;
    /* карточка места встаёт туда же, где подписи */
    this.el.querySelector('.lg').hidden = !!best;
    if (best) {
      const d =
          (Math.hypot(
            m.P.find((q) => q[0] === best[0])[2] - m.mx,
            m.P.find((q) => q[0] === best[0])[3] - m.my
          ) *
            12) /
          1000,
        km = plan ? plan.l / 1000 : d;
      p.innerHTML = `<b>${best[1]}</b><span>${km.toFixed(1).replace('.', ',')} км</span>${w.place === 'out' && !w.ride && this.app.taxi.mode !== 'ride' && this.app.taxi.here() !== best[0] ? `<button data-do="ph:ride.${best[0]}">Вызвать такси</button>` : ''}`;
    }
  }
  /* ---------- контакты ---------- */
  folk() {
    this.page(
      'call',
      'Контакты',
      `<ul>${PALS.map(([n, r, c], i) => `<li><i style="background:${c}">${Lang.t(n)[0]}</i><div><b>${n}</b><span>${r}</span></div><button class="gn" data-do="ph:dial.${i}">Позвонить</button></li>`).join('')}</ul>`
    );
  }
  dial(i) {
    const [n, r, c, L] = PALS[i],
      S = this.app.sound;
    this.page(
      'call',
      n,
      `<div class="tk"><i style="background:${c}">${Lang.t(n)[0]}</i><p><b>${r}</b><span id="ph-say">Звоню</span></p><button class="rdx" data-do="ph:call">Сбросить</button></div>`,
      1
    );
    S.beep(425, 0.7, 0.05);
    S.beep(425, 0.7, 0.05, 1.5);
    const k = this.d.said || (this.d.said = {}),
      j = (k[i] = ((k[i] === undefined ? -1 : k[i]) + 1) % L.length);
    this.ring = setTimeout(() => {
      const e = $('#ph-say');
      if (!e) return;
      e.textContent = L[j];
      Voice.say(S, L[j]);
      this.ring = setTimeout(() => {
        const q = $('#ph-say');
        if (q) q.textContent = 'Звонок окончен';
        S.beep(425, 0.2, 0.04);
        S.beep(425, 0.2, 0.04, 0.35);
      }, 5200);
    }, 2500);
  }
  /* ---------- погода ---------- */
  weather() {
    const A = this.app,
      T = A.cfg.trouble,
      d = new Date(),
      k = Math.sin(((d.getHours() - 9) / 24) * 6.283) * 5,
      base = [27, 22, -6, 15],
      adj = (T.rain || T.storm ? -6 : 0) + (T.snow ? -25 : 0) + (T.night ? -7 : 0) + (T.fog ? -3 : 0);
    const on = Object.keys(TROUBLE)
      .filter((q) => q !== 'engine' && T[q])
      .map((q) => Lang.t(TROUBLE[q]));
    this.page(
      'sky',
      'Погода',
      `<div class="now"><strong>${Math.round(base[Region.cur] + k + (REGIONS[Region.cur].snow ? 0 : adj))}°</strong><p><b>${REGIONS[Region.cur].a}</b><span>${on.length ? on.join(', ') : 'Ясно'}</span></p></div><div class="wk"><button data-do="ph:clear" aria-pressed="${!on.length}">Ясно</button>${Object.keys(
        TROUBLE
      )
        .filter((q) => q !== 'engine')
        .map((q) => `<button data-do="ph:sky.${q}" aria-pressed="${!!T[q]}">${TROUBLE[q]}</button>`)
        .join(
          ''
        )}</div><ul class="ct">${REGIONS.map((r, i) => (i === Region.cur ? '' : `<li><b>${r.a}</b><span>${Math.round(base[i] + k)}°</span></li>`)).join('')}</ul>`,
      1
    );
  }
  music() {
    const i = this.tunes.i;
    this.page(
      'tune',
      'Музыка',
      `<ul>${TUNES.map(([n, t], j) => `<li class="${i === j ? 'on' : ''}"><i class="ds"></i><div><b>${n}</b><span>${t}</span></div><button data-do="ph:tune.${j}">${i === j ? 'Стоп' : 'Играть'}</button></li>`).join('')}</ul><p class="sm">Музыка играет и когда телефон убран</p>`,
      1
    );
  }
  /* новости собираем из погоды, часов и города */
  news() {
    const A = this.app,
      T = A.cfg.trouble,
      h = new Date().getHours(),
      c = REGIONS[Region.cur].a,
      g = (k) => A.taxi.find(k),
      out = A.walk.place === 'out' && A.taxi.mode !== 'ride' && !A.walk.ride,
      L = [];
    if (T.storm || T.rain) L.push(['Дождь залил улицы', 'На дорогах лужи, водители едут осторожно']);
    if (T.snow || REGIONS[Region.cur].snow)
      L.push(['Город в снегу', 'На площадях стоят ёлки, на озере крепкий лёд']);
    if (T.fog) L.push(['Туман над полосой', 'Диспетчеры просят пилотов не спешить']);
    if (g('stadium')) L.push(['Сегодня большой матч', 'Трибуны почти полные, вход свободный', 'p.stadium']);
    if (g('circus'))
      L.push(['Цирк показывает новую программу', 'Говорят, лучшие места у самой арены', 'p.circus']);
    if (g('zoo')) L.push(['В зоопарке ждут гостей', 'Животные рады каждому', 'p.zoo']);
    L.push(['Уборщик спас рейс 215', 'Его узнают на улице и просят снимок']);
    if (g('lux')) L.push(['Премиум Сити растёт', 'Самая высокая башня видна из любого района', 'p.lux']);
    L.push([
      h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер',
      'На дорогах работают светофоры, такси ходят по всей долине'
    ]);
    this.page(
      'news',
      c,
      `<ul>${L.map(([a, b, q]) => `<li><div><b>${a}</b><span>${b}</span></div>${q && out && A.taxi.here() !== q ? `<button data-do="ph:ride.${q}">Поехать</button>` : ''}</li>`).join('')}</ul>`
    );
  }
  coin() {
    const B = this.app.purse,
      S = B.d.st,
      n = (k) => Math.floor(S[k] || 0),
      r = B.rank();
    this.page(
      'coin',
      'Кошелёк',
      `<div class="cd"><span>Монеты</span><strong>${B.d.c}</strong><em>${Array.isArray(r) ? r[0] : r && r.n ? r.n : 'Уборщик'}</em></div><ul class="ct"><li><b>Посадки</b><span>${n('land')}</span></li><li><b>Поездки в такси</b><span>${n('taxi')}</span></li><li><b>Снимки</b><span>${n('photo')}</span></li></ul><button class="wd" data-do="ph:awards">Награды и магазин</button>`,
      1
    );
  }
  sets() {
    const p = this.d.paper || 0;
    this.page(
      'set',
      'Настройки',
      `<b class="cap">Обои</b><div class="pp">${PAPER.map(([n, b], i) => `<button data-do="ph:paper.${i}" aria-pressed="${p === i}" style="background:${b}"><span>${n}</span></button>`).join('')}</div><p class="sm">Свой снимок ставится на обои в галерее</p><button class="wd" data-do="ph:opts">Настройки игры</button><button class="wd" data-do="speed:run">Проверить скорость</button>`
    );
  }
  note() {
    this.page(
      'note',
      'Заметки',
      '<textarea id="ph-note" maxlength="2000" placeholder="' +
        Lang.t('Пиши здесь') +
        '"></textarea><p class="sm">Сохраняется само</p>'
    );
    $('#ph-note').value = this.d.note || '';
  }
  /* ---------- часы ---------- */
  clock() {
    this.page(
      'time',
      'Часы',
      '<div class="tw"><div class="fc"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="94"/><g id="ph-tk"></g><path id="ph-h"/><path id="ph-m"/><path id="ph-s"/></svg></div><div class="tc"><p><span>Секундомер</span><b id="ph-sw">00:00,0</b></p><div class="row"><button data-do="ph:sw.go" id="ph-swb">Старт</button><button data-do="ph:sw.no">Сброс</button></div><p><span>Таймер</span><b id="ph-tm">0:00</b></p><div class="row"><button data-do="ph:tm.60">+1 мин</button><button data-do="ph:tm.300">+5 мин</button><button data-do="ph:tm.no">Сброс</button></div></div></div>',
      1
    );
    let t = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 6) * Math.PI;
      t += `<path d="M${100 + Math.sin(a) * 78} ${100 - Math.cos(a) * 78}L${100 + Math.sin(a) * 88} ${100 - Math.cos(a) * 88}"/>`;
    }
    $('#ph-tk').innerHTML = t;
    const go = () => {
      const d = new Date(),
        H = (id, a, l) =>
          $(id).setAttribute('d', `M100 100L${100 + Math.sin(a) * l} ${100 - Math.cos(a) * l}`),
        s = d.getSeconds() + d.getMilliseconds() / 1000,
        m = d.getMinutes() + s / 60;
      if (!$('#ph-h')) return;
      H('#ph-h', (((d.getHours() % 12) + m / 60) / 6) * Math.PI, 46);
      H('#ph-m', (m / 30) * Math.PI, 68);
      H('#ph-s', (s / 30) * Math.PI, 76);
      this.times();
    };
    go();
    this.tick = setInterval(go, 100);
  }
  times() {
    const w = this.sw || (this.sw = { t: 0, on: 0 }),
      v = w.t + (w.on ? Date.now() - w.on : 0),
      p = (n) => String(n).padStart(2, '0');
    $('#ph-sw').textContent =
      `${p(Math.floor(v / 60000))}:${p(Math.floor(v / 1000) % 60)},${Math.floor(v / 100) % 10}`;
    $('#ph-swb').textContent = w.on ? 'Стоп' : 'Старт';
    const l = this.end ? Math.max(0, Math.ceil((this.end - Date.now()) / 1000)) : 0;
    $('#ph-tm').textContent = `${Math.floor(l / 60)}:${p(l % 60)}`;
  }
  watch(k) {
    const w = this.sw;
    if (k === 'no') {
      w.t = 0;
      w.on = w.on ? Date.now() : 0;
    } else if (w.on) {
      w.t += Date.now() - w.on;
      w.on = 0;
    } else w.on = Date.now();
    this.times();
  }
  timer(k) {
    clearTimeout(this.al);
    if (k === 'no') this.end = 0;
    else {
      this.end = Math.max(Date.now(), this.end || 0) + Number(k) * 1000;
      this.al = setTimeout(() => {
        this.end = 0;
        for (let i = 0; i < 6; i++) this.app.sound.beep(i % 2 ? 880 : 1175, 0.16, 0.12, i * 0.22);
        this.app.purse.toast('Таймер', 'Время вышло');
        this.app.buzz([200, 100, 200]);
      }, this.end - Date.now());
    }
    this.times();
  }
  /* ---------- калькулятор ---------- */
  calc() {
    this.page(
      'calc',
      'Калькулятор',
      `<output>${this.q.s.replace('.', ',').replace('-', '−')}</output><div class="ks">${['7', '8', '9', '÷', 'C', '4', '5', '6', '×', '±', '1', '2', '3', '−', '%', '0', ',', '=', '+'].map((k) => `<button data-do="ph:calc.${k}" class="${'÷×−+='.includes(k) ? 'op' : 'C±%'.includes(k) ? 'gy' : ''}${k === '0' ? ' w2' : ''}" ${this.q.o === k && this.q.f ? 'aria-pressed="true"' : ''}>${k}</button>`).join('')}</div>`,
      1
    );
  }
  key(k) {
    const q = this.q,
      num = () => Number(q.s),
      put = (v) => {
        q.s = Number.isFinite(v) ? String(Number(v.toPrecision(10))) : 'Нельзя';
      },
      run = () => {
        const a = q.a,
          b = num();
        put(q.o === '+' ? a + b : q.o === '−' ? a - b : q.o === '×' ? a * b : b === 0 ? NaN : a / b);
      };
    if (q.s === 'Нельзя' && !/\d|C/.test(k)) return;
    if (/\d/.test(k)) {
      if (q.f) {
        q.s = k;
        q.f = 0;
      } else if (q.s.length < 10) q.s = q.s === '0' ? k : q.s + k;
    } else if (k === ',') {
      if (q.f) {
        q.s = '0.';
        q.f = 0;
      } else if (!q.s.includes('.')) q.s += '.';
    } else if (k === 'C') this.q = { s: '0', a: null, o: '', f: 1 };
    else if (k === '±') put(-num());
    else if (k === '%') put(num() / 100);
    else {
      if (q.o && !q.f) run();
      if (k === '=') {
        q.o = '';
        q.a = null;
      } else {
        q.a = num();
        q.o = k;
      }
      q.f = 1;
    }
    this.calc();
  }
  /* ---------- игра: самолётик летит между облаками ---------- */
  game() {
    this.page('game', 'Самолётик', '<canvas width="1160" height="500" aria-label="Игра"></canvas>', 1);
    const G = (this.fly = { y: 250, v: 0, L: [], t: 0, n: 0, go: 0, end: 0, w: performance.now() });
    const step = (now) => {
      if (this.fly !== G) return;
      const dt = Math.min(0.04, (now - G.w) / 1000);
      G.w = now;
      this.flight(G, dt);
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  tap() {
    const G = this.fly;
    if (!G) return;
    if (G.end) {
      if (G.end > 0.5) this.game();
      return;
    }
    G.go = 1;
    G.v = -430;
    this.app.sound.beep(620, 0.05, 0.04);
  }
  flight(G, dt) {
    const c = this.el.querySelector('canvas');
    if (!c) return;
    const x = c.getContext('2d'),
      W = c.width,
      H = c.height,
      V = 330 + G.n * 7;
    if (G.go && !G.end) {
      G.v += 1250 * dt;
      G.y += G.v * dt;
      G.t += V * dt;
      const l = G.L[G.L.length - 1];
      if (!l || G.t + W + 80 - l.x > 430)
        G.L.push({
          x: G.t + W + 80,
          y: 120 + Math.random() * (H - 240),
          h: Math.max(180, 235 - G.n * 2),
          ok: 0
        });
      while (G.L[0] && G.L[0].x < G.t - 160) G.L.shift();
      for (const q of G.L) {
        const X = q.x - G.t;
        if (!q.ok && X < 180) {
          q.ok = 1;
          G.n++;
          this.app.sound.beep(990, 0.06, 0.05);
        }
        if (X > 135 && X < 265 && Math.abs(G.y - q.y) > q.h / 2 - 16) this.over(G);
      }
      if (G.y < 0 || G.y > H - 30) this.over(G);
    }
    if (G.end) G.end += dt;
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2f7fd6');
    g.addColorStop(1, '#bfe2f7');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 9; i++) {
      const X = ((((i * 211 - G.t * 0.25) % (W + 240)) + W + 240) % (W + 240)) - 120;
      x.beginPath();
      x.ellipse(X, 60 + ((i * 97) % 360), 70, 18, 0, 0, 7);
      x.fill();
    }
    x.fillStyle = '#5a7f4a';
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= 24; i++)
      x.lineTo((i * W) / 24, H - 26 - Math.abs(Math.sin((i * 50 + G.t * 0.4) * 0.008)) * 34);
    x.lineTo(W, H);
    x.fill();
    for (const q of G.L) {
      const X = q.x - G.t;
      for (const s of [-1, 1]) {
        const e = q.y + (s * q.h) / 2,
          n = Math.ceil((s < 0 ? e : H - e) / 46) + 1;
        x.fillStyle = '#eef4f8';
        for (let i = 0; i < n; i++) {
          const Y = e + s * (24 + i * 46);
          x.beginPath();
          x.arc(X - 26, Y, 34, 0, 7);
          x.arc(X + 24, Y + 8, 36, 0, 7);
          x.arc(X, Y - s * 8, 32, 0, 7);
          x.fill();
        }
      }
    }
    x.save();
    x.translate(200, G.y);
    x.rotate(clamp(G.v / 900, -0.45, 0.7));
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.ellipse(0, 0, 40, 12, 0, 0, 7);
    x.fill();
    x.fillStyle = '#ff9f0a';
    x.beginPath();
    x.moveTo(-38, -4);
    x.lineTo(-50, -26);
    x.lineTo(-26, -8);
    x.fill();
    x.fillStyle = '#d5dde3';
    x.beginPath();
    x.moveTo(10, 2);
    x.lineTo(-18, 26);
    x.lineTo(-28, 26);
    x.lineTo(-10, 2);
    x.fill();
    x.fillStyle = '#24567f';
    x.beginPath();
    x.ellipse(24, -5, 9, 4, 0.2, 0, 7);
    x.fill();
    x.restore();
    x.fillStyle = '#ffffff';
    x.textAlign = 'center';
    x.font = '700 64px "PT Narrow", sans-serif';
    x.fillText(String(G.n), W / 2, 80);
    x.font = '700 34px "PT Narrow", sans-serif';
    if (!G.go) x.fillText(Lang.t('Нажимай, чтобы лететь'), W / 2, H / 2 + 60);
    if (G.end) {
      x.fillStyle = 'rgba(0,0,0,0.45)';
      x.fillRect(0, 0, W, H);
      x.fillStyle = '#ffffff';
      x.fillText(`${Lang.t('Счёт')} ${G.n}   ${Lang.t('Рекорд')} ${this.d.best || 0}`, W / 2, H / 2 - 10);
      x.fillText(Lang.t('Нажми, чтобы ещё раз'), W / 2, H / 2 + 50);
    }
  }
  over(G) {
    if (G.end) return;
    G.end = 0.001;
    this.app.sound.burst(900, 120, 0.3, 0.4);
    if (G.n > (this.d.best || 0)) {
      this.d.best = G.n;
      this.dirty = 1;
    }
  }
}
