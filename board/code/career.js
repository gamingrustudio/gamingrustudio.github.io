/* Board 121.5 — career.js: Career — лётная книжка: звание, экзамены, зарплата, часы и последние рейсы.
   Летать можно куда угодно с самого начала, звание только прибавляет к оплате */
'use strict';

const GRADES = [
  { n: 'Стажёр', k: 1 },
  {
    n: 'Второй пилот',
    k: 1.25,
    need: (c) => [[Object.keys(c.less || {}).length, 5, 'уроков']],
    exam: { from: 1, to: 's', start: 'run', kind: 'liner', w: {}, fault: '' },
    score: 80,
    t: 'Обычный рейс до Южного аэропорта'
  },
  {
    n: 'Капитан',
    k: 1.6,
    need: (c, L) => [[L.n, 8, 'рейсов'], [Math.floor(L.m), 40, 'минут в небе']],
    exam: { from: 2, to: 's', start: 'cold', kind: 'liner', w: { wind: true }, fault: 'engine' },
    score: 85,
    t: 'Тёмная кабина, ветер и отказ двигателя в горах'
  },
  {
    n: 'Пилот-инструктор',
    k: 2,
    need: (c, L) => [[L.n, 25, 'рейсов'], [Object.keys(L.c).length, 4, 'города']],
    exam: { from: 0, to: 3, start: 'cold', kind: 'giant', w: { night: true, wind: true }, fault: '' },
    score: 88,
    t: 'Ночью на гиганте через всю страну'
  }
];

const Career = {
  /* книжка: g звание, n рейсов, m минут, c города, l последние рейсы */
  book(c) {
    const L = c.book && typeof c.book === 'object' ? c.book : (c.book = {});
    if (!(L.g >= 0 && L.g < GRADES.length)) L.g = 0;
    if (!(L.n >= 0)) L.n = 0;
    if (!(L.m >= 0)) L.m = 0;
    if (!L.c || typeof L.c !== 'object') L.c = {};
    if (!Array.isArray(L.l)) L.l = [];
    return L;
  },
  pay(c) {
    return GRADES[this.book(c).g].k;
  },
  /* записать рейс. Возвращает новое звание, если сдан экзамен */
  add(c, leg, score, ok) {
    const L = this.book(c),
      q = leg.q;
    L.n++;
    L.m += leg.time / 60;
    if (ok) L.c[leg.R.reg] = 1;
    L.l.unshift([leg.D.code, leg.R.code, score, Math.max(1, Math.round(leg.time / 60))]);
    L.l.length = Math.min(L.l.length, 8);
    if (q.exam && ok && score >= GRADES[q.exam].score && L.g === q.exam - 1) {
      L.g = q.exam;
      return GRADES[L.g].n;
    }
    return '';
  },
  page(c) {
    const L = this.book(c),
      G = GRADES[L.g],
      N = GRADES[L.g + 1],
      R = N ? N.need(c, L) : [],
      ready = R.every((q) => q[0] >= q[1]);
    return `<div class="bk"><div class="gd"><i>${'<u></u>'.repeat(L.g + 1)}</i><b>${G.n}</b><span>Зарплата ×${String(G.k).replace('.', ',')}</span><span>${L.n} рейсов, ${Math.floor(L.m)} мин</span></div><div class="ex">${
      N
        ? `<b>Экзамен: ${N.n}</b><span>${N.t}. Нужно ${N.score} из 100</span><p>${R.map((q) => `<em class="${q[0] >= q[1] ? 'ok' : ''}">${Math.min(q[0], q[1])} / ${q[1]} ${q[2]}</em>`).join('')}</p><button class="go" data-do="exam:${L.g + 1}" ${ready ? '' : 'disabled'}>${ready ? 'Сдать экзамен' : 'Ещё рано'}</button>`
        : '<b>Все звания получены</b><span>Дальше только небо</span>'
    }</div></div><ul class="lg2">${
      L.l.length
        ? L.l.map((q) => `<li><b>${q[0]}–${q[1]}</b><span>${q[3]} мин</span><em>${q[2]} из 100</em></li>`).join('')
        : '<li><span>Здесь появятся твои рейсы</span></li>'
    }</ul>`;
  }
};
