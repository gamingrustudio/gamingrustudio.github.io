/* Board 121.5 — trials.js: Trials — шесть очень трудных рейсов. Первый открыт сразу, к четырём нужен код из книг лётчиков.
   Книги лежат в залах аэропортов, в каждой загадка: ответ — это и есть код. Последний рейс откроется, когда пройдены все */
'use strict';

const TRIAL = [
  {
    id: 'water',
    n: 'Стакан воды',
    t: 'Боковой ветер. На столике стоит полный стакан',
    goal: 'Коснись полосы мягче 1,35 м/с',
    kind: 'liner',
    w: { wind: true },
    harm: 1,
    pay: 300,
    win: (p) => p.land.vs <= 1.35
  },
  {
    id: 'single',
    n: 'Один двигатель',
    t: 'Гроза, ночь, второй двигатель молчит',
    goal: 'Сядь не жёстче 3,6 м/с',
    kind: 'small',
    w: { storm: true, night: true, engine: true },
    harm: 1,
    pay: 500,
    book: 3,
    code: '500',
    win: (p, s) => s.soft >= 1
  },
  {
    id: 'flap',
    n: 'Без закрылков',
    t: 'Гигант, дождь и ветер. Закрылки заклинило, скорость большая',
    goal: 'Коснись не дальше 600 м от места',
    kind: 'giant',
    w: { wind: true, rain: true },
    harm: 1,
    pay: 600,
    book: 2,
    code: '7191',
    set: (p) => {
      p.noflap = 1;
    },
    win: (p, s) => s.spot >= 1
  },
  {
    id: 'blind',
    n: 'Вслепую',
    t: 'Туман, ночь, приборы на экране погасли. Смотри на пульт и огни',
    goal: 'Сядь не дальше 9 м от оси',
    kind: 'prop',
    w: { fog: true, night: true },
    harm: 2,
    pay: 700,
    book: 0,
    code: '1215',
    blind: 1,
    win: (p, s) => s.axis >= 2
  },
  {
    id: 'dry',
    n: 'Сухие баки',
    t: 'Топлива хватит до четвёртого километра. Дальше только высота',
    goal: 'Дотяни до полосы без двигателей',
    kind: 'liner',
    w: {},
    harm: 0,
    pay: 900,
    book: 1,
    code: '21519',
    set: (p) => {
      p.dry = 1;
      p.y += 260;
    },
    win: () => true
  },
  {
    id: 'last',
    n: 'Последний рейс',
    t: 'Гигант, ночь, гроза, отказ и три аварии подряд',
    goal: 'Просто сядь. Этого хватит',
    kind: 'giant',
    w: { storm: true, wind: true, night: true, engine: true },
    harm: 3,
    pay: 2000,
    win: () => true
  }
];
/* загадки: где лежит книга и что в ней написано */
const BOOKS = {
  3: [
    'Заметки ремонтника',
    'Я пересчитал все самолёты в нашем ангаре, от лайнера до самого старого. Потом разделил на три и умножил на сто. Это число открывает рейс «Один двигатель».'
  ],
  2: [
    'Дневник старого лётчика',
    'Мой первый самолёт был красный, с тремя крыльями друг над другом. Запомни год, когда его построили, и прочитай задом наперёд. Так открывается рейс «Без закрылков».'
  ],
  0: [
    'Книга радиста',
    'Есть одна частота, на которой слышат всех, кто попал в беду. Набери её подряд, без точки. Так открывается рейс «Вслепую».'
  ],
  1: [
    'Блокнот штурмана',
    'Сначала номер рейса, на котором ты проснулся. Сразу за ним, без пробела, сколько лет прошло от моноплана до По-2. Так открываются «Сухие баки».'
  ]
};

class Trials {
  constructor(app) {
    this.app = app;
    const c = app.cfg;
    if (!c.tr || typeof c.tr !== 'object') c.tr = {};
    for (const k of ['open', 'won', 'read']) if (!c.tr[k] || typeof c.tr[k] !== 'object') c.tr[k] = {};
    this.d = c.tr;
  }
  open(i) {
    const T = TRIAL[i];
    return (
      i === 0 ||
      (T.book !== undefined ? !!this.d.open[T.id] : TRIAL.slice(0, 5).every((q) => this.d.won[q.id]))
    );
  }
  /* список испытаний */
  page() {
    this.pad = null;
    return `<header><h2>Испытания</h2><div class="coins">${Purse.coin}<b>${this.app.purse.d.c.toLocaleString('ru-RU')}</b></div></header><ul class="list tall">${TRIAL.map(
      (T, i) => {
        const o = this.open(i),
          w = this.d.won[T.id];
        return `<li class="${w ? 'dn' : ''}"><div><b>${T.n}</b><span>${o ? `${T.t}. ${T.goal}` : T.book !== undefined ? `Нужен код. Книга лежит в аэропорту «${REGIONS[T.book].a}»` : 'Откроется, когда пройдёшь остальные пять'}</span></div>${w ? `<em>${icon('ok')}</em>` : `<em>${Purse.coin}${T.pay}</em>`}${o ? `<button data-do="trial:${i}">${w ? 'Ещё раз' : 'Начать'}</button>` : T.book !== undefined ? `<button class="lk" data-do="code:${i}">Код</button>` : ''}</li>`;
      }
    ).join('')}</ul><button class="go" data-do="back">Готово</button>`;
  }
  /* набор кода */
  keys(i) {
    this.pad = i;
    this.s = '';
    return this.draw();
  }
  draw(bad) {
    const T = TRIAL[this.pad];
    return `<header><h2>${T.n}</h2></header><p class="${bad ? 'no' : ''}">${bad ? 'Не подходит. Перечитай загадку' : this.d.read[T.book] ? BOOKS[T.book][1] : `Код спрятан в книге. Она лежит в зале аэропорта «${REGIONS[T.book].a}»`}</p><div class="pad"><strong>${(this.s || '').padEnd(T.code.length, '•')}</strong><div>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button data-do="digit:${n}">${n}</button>`).join('')}</div></div><div class="row"><button data-do="digit:x">Стереть</button><button data-do="trials">Назад</button></div>`;
  }
  digit(v) {
    const T = TRIAL[this.pad];
    if (!T) return this.page();
    if (v === 'x') {
      this.s = this.s.slice(0, -1);
      return this.draw();
    }
    this.s += v;
    this.app.sound.click();
    if (this.s.length < T.code.length) return this.draw();
    if (this.s === T.code) {
      this.d.open[T.id] = 1;
      this.app.save();
      this.app.sound.beep(988, 0.1, 0.07);
      this.app.sound.beep(1318, 0.2, 0.07, 0.1);
      return this.page();
    }
    this.s = '';
    this.app.sound.beep(200, 0.3, 0.1);
    this.app.buzz([60, 40, 60]);
    return this.draw(true);
  }
  /* начать: на время рейса подменяем настройки, потом возвращаем */
  go(i, from) {
    const A = this.app,
      c = A.cfg,
      T = (this.cur = TRIAL[i]),
      was = [c.mode, c.trouble, c.kind];
    this.i = i;
    c.mode = 'pilot';
    c.trouble = Object.assign({}, T.w);
    c.kind = T.kind;
    A.met = 1;
    A.go(from);
    [c.mode, c.trouble, c.kind] = was;
    A.radio.clear();
    A.radio.say(T.n + '. ' + T.goal, 5);
  }
  /* новый самолёт готов: добавляем трудности */
  rig(p) {
    const T = this.cur;
    if (!T) return;
    p.m = Object.assign({}, p.m, { harm: T.harm });
    if (T.set) T.set(p);
  }
  /* итог: строка в карточку */
  done(p, s) {
    const T = this.cur;
    if (!T || !s) return '';
    const ok = T.win(p, s),
      first = ok && !this.d.won[T.id],
      A = this.app;
    if (first && !p.tried) {
      this.d.won[T.id] = 1;
      A.purse.add('trials');
      A.purse.pay(T.pay, T.n);
    }
    p.tried = 1;
    return `<p class="tri ${ok ? 'ok' : ''}"><b>${ok ? 'Испытание пройдено' : 'Не засчитано'}</b> ${ok ? T.n : T.goal}</p>`;
  }
  read(r) {
    const B = BOOKS[r];
    this.d.read[r] = 1;
    this.app.purse.uniq('books', r);
    this.app.save();
    return `<h2>${B[0]}</h2><p class="bk">${B[1]}</p><p class="word">Код вводят в меню: «Испытания»</p><div class="row"><button class="go" data-do="shut">Закрыть книгу</button></div>`;
  }
}
