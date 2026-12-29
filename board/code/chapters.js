/* Board 121.5 — chapters.js: Chapters — история после рейса 215. Уборщик учится, летает с капитаном, спасает других
   и через год сам находит в салоне мальчика с ведром. Глава — это рейс, в котором люди разговаривают */
'use strict';

/* n — название, y — когда, t — вступление, q — какой рейс, L — разговор: [этап рейса, через сколько секунд, кто, что],
   do — просьба по ходу: [этап, текст, кнопка, готово ли], end — чем кончилось */
const CHAPTERS = [
  { n: 'Рейс 215' },
  {
    n: 'Первая форма',
    y: 'Месяц спустя',
    t: 'Экзамены сданы. Капитан поправился и сам попросил тебя в экипаж. Сегодня ты в левом кресле, а он справа.',
    q: { to: 's', start: 'run', kind: 'liner', w: {} },
    L: [
      ['prep', 5, 'Капитан', 'Форма тебе к лицу. А ведро где?'],
      ['prep', 9, 'Ты', 'Дома. Отдыхает'],
      ['route', 6, 'Лена', 'Пассажиры спрашивают, правда ли, что ты мыл этот самолёт'],
      ['route', 13, 'Ты', 'Правда. Каждый угол знаю'],
      ['route', 24, 'Капитан', 'Веди мягко. Помнишь? Как стакан с водой'],
      ['final', 5, 'Капитан', 'Полоса твоя. Я ничего не трогаю'],
      ['stop', 1.5, 'Капитан', 'Вот теперь ты пилот']
    ],
    end: 'Капитан молча снял с пиджака свои крылышки и приколол тебе.'
  },
  {
    n: 'Лекарство',
    y: 'Зима',
    t: 'Ночью звонит Марк. В Душанбе метель, все рейсы отменены, а детской больнице нужно лекарство. Маленький самолёт с винтами пройдёт.',
    q: { from: 2, to: 2, start: 'air', kind: 'prop', w: { snow: true, night: true } },
    L: [
      ['route', 3, '121.5', 'Спасибо, что взлетел. Кроме тебя, никто не взялся'],
      ['route', 10, 'Ты', 'Коробка пристёгнута, как пассажир'],
      ['route', 19, 'Доктор', 'Это больница. Мы видим вас на экране. Очень ждём'],
      ['final', 7, '121.5', 'Полосу чистят прямо сейчас. Успеют'],
      ['final', 24, 'Ты', 'Вижу огни. Иду'],
      ['stop', 1.5, 'Доктор', 'Машина уже едет к вам. Вы успели!']
    ],
    end: 'Утром на стекле кабины нашли детский рисунок: самолёт, снег и подпись «Спасибо».'
  },
  {
    n: 'Голос на 121.5',
    y: 'Весна',
    t: 'Туман упал на острова за десять минут. На частоте 121,5 слышен тихий голос: ученица Аня летит одна и не видит земли.',
    q: { from: 1, to: 1, start: 'air', kind: 'liner', w: { fog: true } },
    L: [
      ['route', 3, 'Аня', 'Кто-нибудь слышит? Я ничего не вижу'],
      ['route', 9, 'Ты', 'Слышу тебя. Я рядом. Однажды я тоже был один в небе'],
      ['route', 20, 'Аня', 'Вижу ваши огни! Лечу за вами'],
      ['route', 28, 'Ты', 'Держи ручку мягко. Как стакан с водой'],
      ['final', 8, '121.5', 'Вижу вас обоих. Полоса свободна'],
      ['final', 20, 'Аня', 'Я держусь за вашими огнями'],
      ['stop', 1.5, 'Аня', 'Я села! Я села! Спасибо!']
    ],
    do: ['route', 'Включи фары для Ани', 'lights', (A) => !!A.desk.on.lights],
    end: 'Аня сдала экзамен через неделю. На первом рейсе она первым делом включила фары.'
  },
  {
    n: 'Снова рейс 215',
    y: 'Год спустя',
    t: 'Тот же рейс, та же гроза. В последнем ряду уснул новый уборщик, мальчик с ведром. Лена его пристегнула.',
    q: { from: 1, to: 1, start: 'air', kind: 'liner', w: { storm: true, rain: true }, fault: 'engine' },
    L: [
      ['route', 2, 'Лена', 'Командир, у нас в последнем ряду спит уборщик'],
      ['route', 7, 'Ты', 'Пусть спит. Я знаю, как это бывает'],
      ['final', 6, 'Мальчик', 'Простите… А можно я посмотрю?'],
      ['final', 11, 'Ты', 'Садись, покажу. Ты заслужил'],
      ['final', 22, '121.5', 'Борт 215, кто за штурвалом?'],
      ['final', 26, 'Ты', 'Уборщик'],
      ['stop', 1.5, 'Мальчик', 'А меня научите?']
    ],
    end: 'В ту ночь кабину мыли вдвоём. А потом ты показал ему, где ручка.'
  }
];

class Chapters {
  constructor(leg) {
    this.leg = leg;
    this.app = leg.app;
  }
  /* сколько глав открыто: первая — рейс 215, дальше по одной */
  static open(c, d) {
    return d.st.save ? Math.min(CHAPTERS.length, 2 + (c.chap || 0)) : 1;
  }
  /* карточка перед рейсом */
  intro(i) {
    const C = CHAPTERS[i];
    $('#menu').hidden = true;
    this.leg.card(
      `<p class="when">${C.y}</p><h2>${C.n}</h2><p class="word">${C.t}</p><div class="row"><button data-do="leg:done">В меню</button><button class="go" data-do="chap:go.${i}">Лететь</button></div>`
    );
  }
  begin(i) {
    const L = this.leg,
      c = this.app.cfg,
      q = CHAPTERS[i].q;
    if (!L.sky) L.sky = Object.assign({}, c.trouble);
    this.n = 0;
    this.k = '';
    this.t = 0;
    this.asked = false;
    $('#end').hidden = true;
    return L.begin(Object.assign({ from: Region.cur, fault: '' }, q, { w: Object.assign({}, q.w), chap: i })).then(() => {
      if (q.start !== 'air') return;
      /* летим вдоль полосы и заходим по кругу: в пути есть время поговорить */
      const p = this.app.p,
        X = L.R.X,
        z = L.R.z,
        s = L.side;
      L.L = [
        [X + 1700 * s, z + 2500, 480, 'КРУГ1'],
        [X + 1700 * s, z + 6200, 480, 'КРУГ2'],
        [X, z + 7400, 420, 'КРУГ3']
      ];
      L.i = 0;
      L.k = 'route';
      Object.assign(p, { x: L.lx(X) + 1700 * s, z: z - 2300, y: 480, head: 180 });
      Object.assign(this.app.desk.hold, { alt: 500, head: 180 });
      this.app.desk.draw();
    });
  }
  step(dt) {
    const L = this.leg,
      R = this.app.radio,
      C = CHAPTERS[L.q.chap];
    if (L.k !== this.k) {
      this.k = L.k;
      this.t = 0;
      /* пропустил этап — старые слова уже не к месту */
      while (this.n < C.L.length && this.late(C.L[this.n][0])) this.n++;
    }
    this.t += dt * (this.app.fast ? 4 : 1);
    const q = C.L[this.n];
    if (q && q[0] === L.k && this.t > q[1] && R.hold <= 0.3) {
      this.n++;
      R.say(q[3], Math.max(2.6, q[3].length * 0.075), 0, q[2]);
    }
    if (C.do && !this.asked && C.do[3](this.app)) this.asked = true;
  }
  late(k) {
    const O = ['prep', 'wait', 'roll', 'climb', 'route', 'final', 'land', 'stop'];
    return O.indexOf(k) < O.indexOf(this.k);
  }
  /* просьба в списке дел */
  list() {
    const D = CHAPTERS[this.leg.q.chap].do;
    return D && D[0] === this.leg.k && !this.asked ? [[D[2], D[1], D[3](this.app)]] : [];
  }
  done(i, n) {
    const A = this.app,
      c = A.cfg,
      C = CHAPTERS[i],
      first = (c.chap || 0) < i,
      last = i === CHAPTERS.length - 1;
    if (first) {
      c.chap = i;
      A.purse.pay(60 + i * 20, C.n);
    }
    A.save();
    this.leg.card(
      `<p class="when">Глава ${i + 1} из ${CHAPTERS.length}</p><h2 class="rh">${C.n} <b class="st3">${n} из 100</b></h2><p class="word">${C.end}</p>${last ? '<p class="when">Конец истории</p>' : ''}<div class="row"><button data-do="leg:done">В меню</button><button data-do="leg:again">Ещё раз</button>${last ? '' : `<button class="go" data-do="chap:in.${i + 1}">Дальше</button>`}</div>`
    );
  }
  /* окно «История»: пять глав сверху, выбранная — ниже */
  static tab(c, d, first) {
    const o = Chapters.open(c, d),
      s = Math.min(c.chapS === undefined ? o - 1 : c.chapS, o - 1),
      C = CHAPTERS[s],
      top = `<div class="chs">${CHAPTERS.map((q, i) => `<button data-do="chap:sel.${i}" aria-pressed="${i === s}" ${i < o ? '' : 'class="shutb"'}>${i < o ? `<em>${i + 1}</em>` : icon('lock')}<b>${q.n}</b></button>`).join('')}</div>`;
    if (!s) return top + first;
    return `${top}<p class="hint"><b>${C.y}.</b> ${C.t}</p><div class="btm"><button class="go" data-do="chap:go.${s}">${(c.chap || 0) >= s ? 'Ещё раз' : 'Лететь'}</button></div>`;
  }
}
