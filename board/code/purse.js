/* Board 121.5 — purse.js: Purse — монеты, задания, достижения и покупки. Bonus — монеты в небе, тайники, дым за крыльями и питомец героя.
   Всё хранится вместе с настройками. Награду игрок забирает сам: готовые сверху, забранные внизу */
'use strict';

/* достижение: счётчик, название, за что, ступени и награды */
const ACH = [
  ['land', 'Есть касание', 'Посади самолёт', [1, 10, 50, 200], [25, 50, 125, 350]],
  ['soft', 'Стакан не пролил', 'Сядь мягче 1,5 метра в секунду', [1, 10, 40], [40, 100, 300]],
  ['save', 'Все живы', 'Спаси рейс 215', [1, 5, 20], [50, 125, 350]],
  ['three', 'Капитан', 'Спаси рейс на три звезды', [1, 5, 15], [75, 200, 450]],
  ['hard', 'Без подсказок', 'Спаси рейс на сложности «Пилот»', [1, 5, 15], [150, 350, 750]],
  ['storm', 'В самую грозу', 'Спаси рейс в грозу', [1, 5], [100, 300]],
  ['dark', 'Ночной рейс', 'Спаси рейс ночью', [1, 5], [75, 250]],
  ['one', 'На одном двигателе', 'Спаси рейс с отказом', [1, 5], [100, 300]],
  ['clean', 'Ни царапины', 'Долети до другого города целым', [1, 5, 20], [60, 175, 500]],
  ['km', 'Дорога в небе', 'Пролети километров', [50, 300, 1500, 5000], [30, 75, 250, 750]],
  ['high', 'Выше гор', 'Поднимись на метров', [1500, 3000], [40, 100]],
  ['cities', 'Все аэропорты', 'Сядь в разных городах', [2, 4], [60, 200]],
  ['types', 'Лётчик-испытатель', 'Взлети на разных самолётах', [3, 8, 15], [50, 175, 600]],
  ['old', 'Как сто лет назад', 'Посади старинный самолёт', [1, 10], [60, 250]],
  ['auto', 'Пусть сам', 'Доехай с автопилотом до стоянки', [1, 10], [25, 100]],
  ['coins', 'Небесный клад', 'Собери монеты в воздухе', [5, 30, 120], [40, 125, 400]],
  ['tree', 'Лесоруб', 'Задень деревья', [5, 40], [20, 75]],
  ['walk', 'Пешком', 'Пройди метров', [500, 5000, 20000], [25, 100, 300]],
  ['jump', 'Попрыгун', 'Прыгни', [10, 100], [15, 60]],
  ['visa', 'Печать в паспорте', 'Пройди паспортный контроль', [1, 10], [20, 75]],
  ['sit', 'Присел отдохнуть', 'Посиди в креслах', [3, 25], [15, 60]],
  ['buy', 'Покупатель', 'Купи вещи в магазине', [1, 5, 12], [25, 100, 350]],
  ['order', 'Надёжный', 'Выполни заказы', [1, 10, 40], [40, 150, 450]],
  ['fires', 'Огнеборец', 'Потуши лесные пожары', [1, 5, 20], [75, 200, 500]],
  ['drops', 'Точно в цель', 'Попади посылками и парашютистами', [3, 30], [40, 200]],
  ['rides', 'За рулём всего', 'Прокатись на разных машинах аэропорта', [1, 5, 12], [30, 125, 400]],
  ['road', 'Дальнобойщик', 'Проедь на машине километров', [5, 50, 200], [40, 150, 450]],
  ['photo', 'Фотограф', 'Сделай снимок на телефон', [1, 10, 40], [25, 75, 250]],
  ['selfie', 'Это я', 'Сделай селфи', [1, 10], [25, 100]],
  ['taxi', 'Постоянный пассажир', 'Вызови такси', [1, 10, 50], [25, 100, 300]],
  ['tip', 'Щедрая душа', 'Оставь водителю на чай', [1, 10], [30, 150]],
  ['trips', 'Турист', 'Побывай в известных местах', [1, 4, 8], [40, 150, 450]],
  ['match', 'Болельщик', 'Посмотри матч с трибуны', [1, 5], [40, 125]],
  ['lake', 'Посадка на озеро', 'Сядь на воду или на лёд', [1, 10], [75, 250]],
  ['round', 'Второй круг', 'Уйди на второй круг', [1, 5], [30, 100]],
  ['trials', 'Железные нервы', 'Пройди испытания', [1, 3, 6], [150, 450, 1500]],
  ['books', 'Читатель', 'Найди книги лётчиков', [1, 4], [40, 150]],
  ['secret', 'Тайники', 'Найди спрятанное в долинах', [1, 3, 5], [100, 250, 750]],
  ['train', 'Проводи меня', 'Прокатись на поезде', [1, 10, 40], [25, 100, 300]],
  ['bus', 'Проездной', 'Прокатись на автобусе', [1, 10, 40], [25, 100, 300]],
  ['farm', 'Хозяин', 'Поработай на своём участке', [1, 15, 60], [25, 100, 350]],
  ['pat', 'Лучший друг', 'Погладь пса', [1, 20], [20, 100]],
  ['help', 'Добрый человек', 'Помоги людям на улице', [1, 10, 40], [25, 100, 350]],
  ['ball', 'Футболист', 'Ударь по мячу', [1, 30], [15, 80]],
  ['swim', 'Пловец', 'Поплавай в озере', [1, 10], [30, 120]],
  ['hop', 'Летучий водитель', 'Прыгни на машине с горки', [1, 5, 20], [30, 120, 400]],
  ['snow', 'Снежный человек', 'Попади в лавину и выберись', [1, 3], [60, 200]],
  ['work', 'Трудяга', 'Заработай на работе в городе', [1, 15, 60], [30, 120, 400]],
  ['gym', 'В форме', 'Позанимайся в спортзале', [1, 10, 20], [25, 100, 300]],
  ['tuned', 'Своя машина', 'Улучши машину в мастерской', [1, 6], [50, 250]],
  ['meal', 'Сытый пассажир', 'Поешь в пути или в кафе', [1, 10], [25, 100]],
  ['shower', 'Душ на ходу', 'Прими душ в поезде', [1], [40]],
  ['task', 'Работяга', 'Выполни задания', [3, 15, 50], [50, 150, 450]]
];
/* задания сменяют друг друга: счётчик, что сделать, сколько, награда */
const TASKS = [
  ['land', 'Сядь в любом аэропорту', 2, 30],
  ['km', 'Пролети километров', 25, 30],
  ['coins', 'Собери монеты в воздухе', 5, 40],
  ['save', 'Спаси рейс 215', 1, 45],
  ['walk', 'Пройди пешком метров', 300, 20],
  ['soft', 'Сядь мягко', 1, 45],
  ['cityN', 'Прилети в другой город', 1, 55],
  ['jump', 'Прыгни', 8, 15],
  ['oldN', 'Взлети на старинном самолёте', 1, 35],
  ['visa', 'Пройди паспортный контроль', 1, 20],
  ['clean', 'Долети до другого города целым', 1, 70],
  ['three', 'Спаси рейс на три звезды', 1, 90],
  ['tree', 'Задень деревья', 3, 20],
  ['storm', 'Спаси рейс в грозу', 1, 80],
  ['dark', 'Спаси рейс ночью', 1, 70],
  ['sit', 'Посиди в кресле', 2, 15],
  ['high1', 'Поднимись выше 2000 метров', 1, 30],
  ['order', 'Выполни заказ', 1, 50],
  ['drops', 'Попади сбросом в цель', 2, 40]
];
/* товары: вид, название, описание, цена, цвет или зверь */
const GOODS = [
  ['paint', 'Красная краска', 'Хвост и полоса станут красными', 240, '#c4241c'],
  ['paint', 'Синяя краска', 'Хвост и полоса станут синими', 240, '#0a5fd0'],
  ['paint', 'Зелёная краска', 'Хвост и полоса станут зелёными', 240, '#1f8f4a'],
  ['paint', 'Фиолетовая краска', 'Хвост и полоса станут фиолетовыми', 300, '#6a35b8'],
  ['paint', 'Чёрная краска', 'Строгий чёрный хвост', 400, '#15181c'],
  ['smoke', 'Белый дым', 'За крыльями тянется белый след', 600, '#ffffff'],
  ['smoke', 'Красный дым', 'За крыльями тянется красный след', 700, '#ff3b30'],
  ['smoke', 'Голубой дым', 'За крыльями тянется голубой след', 700, '#3aa0ff'],
  ['pet', 'Кошка', 'Ходит за тобой по аэропорту', 500, 'catr'],
  ['pet', 'Гусь', 'Важный. Ходит за тобой и никого не боится', 600, 'goose'],
  ['pet', 'Черепаха', 'Медленная, но всегда догоняет', 700, 'turtle'],
  ['pet', 'Хаски', 'Верный пёс, бегает рядом', 900, 'husky'],
  ['pet', 'Лиса', 'Рыжая и хитрая', 1200, 'fox'],
  ['pet', 'Альпака', 'Самый пушистый друг лётчика', 1800, 'alp']
];

class Purse {
  constructor(app) {
    this.app = app;
    const c = app.cfg,
      d = c.purse && typeof c.purse === 'object' ? c.purse : (c.purse = {});
    for (const [k, v] of [
      ['c', 0],
      ['st', {}],
      ['got', {}],
      ['own', {}],
      ['use', {}],
      ['sets', {}],
      ['day', []],
      ['n', 0]
    ])
      if (typeof d[k] !== typeof v || d[k] === null) d[k] = v;
    if (!(d.c >= 0)) d.c = 0;
    this.d = d;
    while (d.day.length < 3) this.next();
    this.tab = 'task';
    this.left = 0;
  }
  next() {
    const d = this.d,
      busy = d.day.map((q) => q.i);
    let i;
    do i = (d.n++ * 7) % TASKS.length;
    while (busy.includes(i) || (['cityN', 'clean'].includes(TASKS[i][0]) && !Object.keys(Region.open).length));
    d.day.push({ i, from: d.st[TASKS[i][0]] || 0 });
  }
  /* счётчики. most — рекорд, uniq — сколько разных */
  add(k, n) {
    const S = this.d.st;
    S[k] = (S[k] || 0) + (n === undefined ? 1 : n);
    this.mark();
  }
  most(k, v) {
    if (v > (this.d.st[k] || 0)) {
      this.d.st[k] = Math.round(v);
      this.mark();
    }
  }
  uniq(k, id) {
    const M = this.d.sets[k] || (this.d.sets[k] = {});
    if (M[id]) return false;
    M[id] = 1;
    this.d.st[k] = Object.keys(M).length;
    this.mark();
    return true;
  }
  mark() {
    this.dirty = true;
  }
  pay(n, why) {
    this.d.c += Math.round(n);
    this.app.save();
    this.show();
    if (why) this.toast('+' + Math.round(n), why);
  }
  /* достижения: какая ступень сейчас, готова ли */
  ach() {
    const S = this.d.st,
      G = this.d.got;
    /* без свободного мира эти достижения не получить */
    const no = OPEN ? [] : ['rides', 'road', 'train', 'bus', 'help', 'ball', 'swim', 'hop', 'snow', 'work', 'tuned', 'shower', 'chute'];
    return ACH.filter((q) => !no.includes(q[0])).map(([k, n, t, need, pay]) => {
      const i = G[k] || 0,
        have = Math.floor(S[k] || 0),
        all = i >= need.length,
        w = need[Math.min(i, need.length - 1)];
      return {
        k,
        n,
        t,
        i,
        have: Math.min(have, w),
        need: w,
        pay: pay[Math.min(i, need.length - 1)],
        ready: !all && have >= w,
        all,
        steps: need.length
      };
    }).sort((a, b) => b.ready - a.ready || a.all - b.all);
  }
  tasks() {
    return this.d.day
      .map((q, at) => {
        const [k, t, need, pay] = TASKS[q.i],
          have = Math.min(need, Math.floor((this.d.st[k] || 0) - q.from));
        return { at, t, have, need, pay, ready: have >= need };
      })
      .sort((a, b) => b.ready - a.ready);
  }
  hot() {
    return this.ach().filter((q) => q.ready).length + this.tasks().filter((q) => q.ready).length;
  }
  take(v) {
    const [w, id] = v.split('.');
    if (w === 'a') {
      const q = this.ach().find((e) => e.k === id);
      if (!q || !q.ready) return;
      this.d.got[id] = q.i + 1;
      this.pay(q.pay);
    } else {
      const q = this.tasks().find((e) => e.at === Number(id));
      if (!q || !q.ready) return;
      this.d.day.splice(q.at, 1);
      this.next();
      this.add('task');
      this.pay(q.pay);
    }
    this.app.sound.beep(988, 0.09, 0.06);
    this.app.sound.beep(1318, 0.16, 0.06, 0.09);
    this.app.buzz(20);
    this.check(true);
  }
  /* звание растёт от посадок, спасённых рейсов и заказов */
  rank() {
    const S = this.d.st,
      n = Math.floor((S.land || 0) + (S.save || 0) * 3 + (S.order || 0) * 2 + (S.trials || 0) * 5),
      R = [
        [0, 'Уборщик'],
        [5, 'Ученик'],
        [20, 'Второй пилот'],
        [60, 'Капитан'],
        [150, 'Пилот-спасатель'],
        [400, 'Легенда']
      ];
    let i = 0;
    while (i < R.length - 1 && n >= R[i + 1][0]) i++;
    return { n: R[i][1], next: R[i + 1] && R[i + 1][1], left: R[i + 1] ? R[i + 1][0] - n : 0 };
  }
  /* раз в секунду смотрим, не готова ли новая награда */
  step(dt) {
    if ((this.left -= dt) > 0 || !this.dirty) return;
    this.left = 1;
    this.dirty = false;
    this.check();
    this.app.save();
  }
  check(quiet) {
    const L = [
        ...this.ach()
          .filter((q) => q.ready)
          .map((q) => q.n),
        ...this.tasks()
          .filter((q) => q.ready)
          .map((q) => q.t)
      ],
      was = this.was || L;
    this.was = L;
    const fresh = L.filter((n) => !was.includes(n));
    if (fresh.length && !quiet) this.toast('Награда готова', fresh[0]);
    this.show(L.length);
  }
  show(n) {
    const h = n === undefined ? this.hot() : n;
    document.querySelectorAll('[data-hot]').forEach((e) => {
      e.dataset.hot = h || '';
    });
    document.querySelectorAll('.coins:not(.sum) b').forEach((e) => {
      e.textContent = this.d.c.toLocaleString('ru-RU');
    });
  }
  toast(a, b) {
    const e = document.querySelector('#toast');
    if (!e) return;
    e.innerHTML = `${Purse.coin}<p><b>${a}</b><span>${b}</span></p>`;
    e.className = 'on';
    clearTimeout(this.tt);
    this.tt = setTimeout(() => {
      e.className = '';
    }, 2600);
  }
  /* лист наград */
  page() {
    const T = this.tab,
      line = (id, n, t, q) =>
        `<li class="${q.ready ? 'rd' : q.all ? 'dn' : ''}"><div><b>${n}</b><span>${t}${q.all ? '' : ': ' + q.have.toLocaleString('ru-RU') + ' из ' + q.need.toLocaleString('ru-RU')}</span><i><u style="width:${q.all ? 100 : Math.round((q.have / q.need) * 100)}%"></u></i></div>${q.all ? `<em>${icon('ok')}</em>` : q.ready ? `<button data-do="claim:${id}">Забрать ${q.pay}</button>` : `<em>${Purse.coin}${q.pay}</em>`}</li>`,
      A = this.ach(),
      K = this.tasks();
    const Q = this.rank();
    return `<header><h2>Награды</h2><p class="rank"><b>${Q.n}</b>${Q.next ? `<span>До звания «${Q.next}»: ${Q.left}</span>` : ''}</p><div class="coins">${Purse.coin}<b>${this.d.c.toLocaleString('ru-RU')}</b></div></header><div class="tabs"><button data-do="tab:task" aria-pressed="${T === 'task'}" data-n="${K.filter((q) => q.ready).length || ''}">Задания</button><button data-do="tab:ach" aria-pressed="${T === 'ach'}" data-n="${A.filter((q) => q.ready).length || ''}">Достижения</button><button data-do="tab:log" aria-pressed="${T === 'log'}">Журнал</button></div><ul class="list">${T === 'log' ? Calm.page(this.d.st) : T === 'task' ? K.map((q) => line('t.' + q.at, q.t, 'Сделано', q)).join('') : A.map((q) => line('a.' + q.k, q.n + (q.steps > 1 ? ` <s>${Math.min(q.i + 1, q.steps)}/${q.steps}</s>` : ''), q.t, q)).join('')}</ul><button class="go" data-do="back">Готово</button>`;
  }
  /* покупка. Ещё раз по купленной вещи — надеть или снять */
  buy(i) {
    const [kind, n, t, cost] = GOODS[i],
      d = this.d,
      A = this.app;
    if (!d.own[i]) {
      if (d.c < cost) {
        A.radio.say(`Не хватает ${cost - d.c}. Монеты дают за посадки и задания`, 3, 0, 'Продавец');
        return;
      }
      d.c -= cost;
      d.own[i] = 1;
      d.use[kind] = i;
      this.add('buy');
      A.sound.beep(880, 0.08, 0.06);
      A.sound.beep(1174, 0.14, 0.06, 0.08);
      A.radio.say(t, 3, 0, n);
    } else d.use[kind] = d.use[kind] === i ? -1 : i;
    A.save();
    this.show();
    this.wear();
  }
  word(i) {
    const [kind, n, , cost] = GOODS[i],
      d = this.d;
    return d.own[i] ? (d.use[kind] === i ? `Убрать: ${n}` : `Взять: ${n}`) : `${n}, ${cost}`;
  }
  on(kind) {
    const i = this.d.use[kind];
    return i >= 0 && this.d.own[i] && GOODS[i] ? GOODS[i][4] : '';
  }
  wear() {
    const c = this.on('paint'),
      A = this.app;
    if (A.p && A.p.free) {
      A.col = c;
      A.world.tint(c);
    }
    A.bonus.smoke(this.on('smoke'));
  }
}
Purse.coin =
  '<svg class="cn" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#f5a800"/><circle cx="12" cy="12" r="7.600" fill="#ffcf40"/><path d="M12 6.500l4.500 7.500h-3v3.500h-3V14h-3z" fill="#b87400"/></svg>';

class Bonus {
  constructor(app) {
    this.app = app;
    this.t = 0;
    this.pet = { x: 0, z: 0 };
  }
  /* монеты висят в интересных местах, у каждой долины свой день: собрал — завтра появятся снова */
  static spots() {
    return [
      [0, 120, 1600],
      [0, 260, 3200],
      [-300, 45, 5350],
      [-300, 45, 6100],
      [-300, 45, 4600],
      [770, 60, 5600],
      [1540, 150, 700],
      [1540, 110, -200],
      [1200, 70, 1900],
      [-1500, 140, 600],
      [-1500, 90, 1500],
      [-640, 50, 8300],
      [-930, 48, 4550],
      [2300, 700, 4300],
      [-2500, 750, 2200],
      [0, 900, 7600],
      [0, 1500, 0],
      [3000, 1700, -4200],
      [-390, 40, 520],
      [390, 42, 2150]
    ];
  }
  /* тайники: что, где, кому виден */
  static hidden() {
    const v = VILLAGES[3],
      r = Region.cur;
    return [
      ['goose', 'Золотой гусь', v[0] + 40, 0, v[1] + 150],
      ['cow', 'Корова на крыше', 0, 0, 0],
      ['snake', 'Змейка из нашей игры', -120, 0, 6650],
      ['blocks', 'Башня из блоков', -418, 0, -1320],
      ['deer', 'Олень на краю света', -3300, 0, 10400]
    ].filter((q, i) => i % 4 === r || (i === 4 && r === 1));
  }
  build() {
    const S = this.app.world.scene,
      w = this.app.world;
    if (this.gold && this.gold.parent === S && this.reg === Region.cur) return;
    this.reg = Region.cur;
    if (this.gold) S.remove(this.gold);
    if (this.sec) S.remove(this.sec);
    const L = (this.L = Bonus.spots()),
      y = L.map(([x, h, z]) => Math.max(h, Alps.at(x, z) + 40, Kit.at(x, z) + 22));
    L.forEach((q, i) => {
      q[1] = y[i];
    });
    if (!this.cg)
      this.cg = Forge.join([
        [new THREE.CylinderGeometry(5, 5, 1.1, 28), '#ffc531', 0, 0, 0, Math.PI / 2],
        [new THREE.TorusGeometry(4.7, 0.55, 6, 28), '#f09a12', 0, 0, 0],
        [new THREE.CylinderGeometry(2.6, 2.6, 1.5, 3), '#f09a12', 0, 0, 0, Math.PI / 2]
      ]);
    this.gm = this.gm || new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7a4a00 });
    const m = (this.gold = new THREE.InstancedMesh(this.cg, this.gm, L.length));
    m.frustumCulled = false;
    m.renderOrder = 10;
    S.add(m);
    const g = (this.sec = new THREE.Group());
    this.H = Bonus.hidden().map(([k, n, x, , z]) => {
      if (k === 'cow') {
        const c = w.life.c(w.towns[0], 'mall') || [1500, 900];
        x = c[0];
        z = c[1];
        let top = 5;
        for (let i = -9; i <= 9; i++)
          for (let j = -9; j <= 9; j++) {
            const X = c[0] + i * 9,
              Z = c[1] + j * 9,
              t = Math.min(
                Kit.at(X, Z),
                Kit.at(X + 6, Z),
                Kit.at(X - 6, Z),
                Kit.at(X, Z + 6),
                Kit.at(X, Z - 6)
              );
            if (t > top) {
              top = t;
              x = X;
              z = Z;
            }
          }
      }
      const o = this.thing(k);
      o.position.set(x, Math.max(0, Alps.at(x, z), Kit.at(x, z)), z);
      g.add(o);
      return { k, n, x, y: o.position.y, z, o };
    });
    S.add(g);
  }
  thing(k) {
    const gold = this.gm,
      G = new THREE.Group(),
      add = (g, m) => {
        const q = new THREE.Mesh(g, m);
        q.renderOrder = 10;
        G.add(q);
        return q;
      };
    if (k === 'goose') {
      const m = add(
        Zoo.solid.goose(),
        new THREE.MeshPhongMaterial({
          color: 0xffb400,
          emissive: 0x6a4300,
          shininess: 90,
          specular: 0xffe9a0
        })
      );
      m.scale.setScalar(5);
    } else if (k === 'snake') {
      const L = [];
      for (let i = 0; i < 26; i++) {
        const a = i * 0.42,
          r = 4 + i * 0.16;
        L.push([
          new THREE.SphereGeometry(1.25 - i * 0.03, 10, 8),
          i % 4 < 2 ? '#2a8c42' : '#8fd15a',
          Math.cos(a) * r,
          1.2,
          Math.sin(a) * r
        ]);
      }
      L.push(
        [new THREE.SphereGeometry(1.8, 12, 10), '#2a8c42', 3.4, 2.2, -1.2],
        [new THREE.SphereGeometry(0.5, 8, 8), '#ffffff', 2.6, 3.5, -2.1],
        [new THREE.SphereGeometry(0.5, 8, 8), '#ffffff', 4.0, 3.5, -2.3],
        [new THREE.SphereGeometry(0.25, 6, 6), '#111111', 2.5, 3.7, -2.5],
        [new THREE.SphereGeometry(0.25, 6, 6), '#111111', 4.0, 3.7, -2.7]
      );
      add(Forge.join(L), Kit.mat());
    } else if (k === 'blocks') {
      const L = [],
        C = ['#e2453c', '#f2a21c', '#3f9f57', '#2f7fd6', '#8a4fc4'];
      for (let y = 0; y < 7; y++)
        for (let i = 0; i < 4; i++)
          L.push([
            Paint.soft(1.4, 1.4, 1.4, 0.14),
            C[(y + (i >> 1)) % 5],
            (i % 2) * 1.45 - 0.7,
            0.75 + y * 1.45,
            (i >> 1) * 1.45 - 0.7
          ]);
      add(Forge.join(L), Kit.mat());
    } else {
      const m = add(
        Beasts.geo(k === 'cow' ? 'cowh' : 'deer'),
        Beasts.mat(k === 'cow' ? 'cowh' : 'deer', 'idle')
      );
      const q = new THREE.InstancedMesh(m.geometry, m.material, 1);
      q.setMatrixAt(0, new THREE.Matrix4());
      q.frustumCulled = false;
      q.renderOrder = 10;
      G.remove(m);
      G.add(q);
      G.scale.setScalar(k === 'cow' ? 3 : 2.5);
    }
    return G;
  }
  smoke(c) {
    this.col = c;
    if (this.tr) for (const q of this.tr) q.m.material.color.set(c || '#ffffff');
  }
  /* след за концами крыльев: лента из ста точек, хвост тает */
  trail(p) {
    if (!this.col || p.gnd || p.gone || !p.free) {
      if (this.tr)
        for (const q of this.tr) {
          q.n = 0;
          q.m.visible = false;
        }
      return;
    }
    const N = 110;
    if (!this.tr)
      this.tr = [-1, 1].map(() => {
        const g = new THREE.BufferGeometry(),
          I = [],
          C = new Float32Array(N * 8);
        for (let i = 0; i < N; i++) {
          const a = 0.62 * (1 - i / N) ** 1.4;
          for (let k = 0; k < 2; k++) {
            C[(i * 2 + k) * 4] = C[(i * 2 + k) * 4 + 1] = C[(i * 2 + k) * 4 + 2] = 1;
            C[(i * 2 + k) * 4 + 3] = a;
          }
          if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
        }
        g.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage)
        );
        g.setAttribute('color', new THREE.BufferAttribute(C, 4));
        g.setIndex(I);
        const m = new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({
            color: this.col,
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
          })
        );
        m.frustumCulled = false;
        m.renderOrder = 30;
        this.app.world.scene.add(m);
        return { m, P: new Float32Array(N * 3), n: 0, l: 0 };
      });
    const h = p.head * RAD,
      b = p.bank * RAD,
      W = 14 * p.k.wing[0] * (p.k.D ? 0.45 : 1);
    this.tr.forEach((q, s) => {
      const e = (s ? 1 : -1) * W,
        x = p.x + Math.cos(h) * e * Math.cos(b) - Math.sin(h) * 3,
        y = p.y + 3.4 - Math.sin(b) * e,
        z = p.z + Math.sin(h) * e * Math.cos(b) + Math.cos(h) * 3,
        P = q.P;
      if (!q.n || Math.hypot(P[0] - x, P[2] - z) > 900) {
        for (let i = 0; i < N; i++) {
          P[i * 3] = x;
          P[i * 3 + 1] = y;
          P[i * 3 + 2] = z;
        }
        q.n = 1;
      }
      if (Math.hypot(P[3] - x, P[4] - y, P[5] - z) > 6) P.copyWithin(3, 0, N * 3 - 3);
      P[0] = x;
      P[1] = y;
      P[2] = z;
      const A = q.m.geometry.attributes.position;
      for (let i = 0; i < N; i++) {
        const w = 0.25 + i * 0.022;
        A.array.set(
          [P[i * 3], P[i * 3 + 1] - w, P[i * 3 + 2], P[i * 3], P[i * 3 + 1] + w, P[i * 3 + 2]],
          i * 6
        );
      }
      A.needsUpdate = true;
      q.m.visible = true;
    });
  }
  step(dt) {
    this.t += dt;
    const A = this.app,
      p = A.p,
      B = A.purse,
      w = A.walk,
      free = p && p.free && A.state === 'fly';
    if (this.tr && this.tr[0].m.parent !== A.world.scene) for (const q of this.tr) A.world.scene.add(q.m);
    if (this.sec) this.sec.visible = !!free;
    if (this.gold) this.gold.visible = !!free;
    if (!free) {
      this.trail({ gnd: 1 });
      return;
    }
    this.build();
    const day = Math.floor(Date.now() / 864e5),
      D = B.d.sky && B.d.sky.day === day ? B.d.sky : (B.d.sky = { day, got: {} }),
      o = this.o || (this.o = new THREE.Object3D());
    this.L.forEach(([x, y, z], i) => {
      const id = Region.cur + '_' + i,
        gone = D.got[id],
        d = Math.hypot(p.x - x, p.y + 3 - y, p.z - z);
      if (!gone && !p.gnd && !w.on && d < 17 + 9 * p.k.wing[0]) {
        D.got[id] = 1;
        B.add('coins');
        B.pay(5, 'Монета в небе');
        A.sound.beep(1318, 0.07, 0.07);
        A.sound.beep(1760, 0.16, 0.07, 0.07);
      }
      o.position.set(x, gone ? -500 : y + Math.sin(this.t * 1.4 + i) * 1.2, z);
      o.rotation.set(0, this.t * 1.7 + i, 0);
      o.scale.setScalar(1 + clamp((d - 500) / 2500, 0, 1) * 1.6);
      o.updateMatrix();
      this.gold.setMatrixAt(i, o.matrix);
    });
    this.gold.instanceMatrix.needsUpdate = true;
    const X = w.on && w.place === 'out' ? w.x : p.x,
      Z = w.on && w.place === 'out' ? w.z : p.z;
    for (const q of this.H) {
      if (q.k === 'goose' || q.k === 'snake') q.o.rotation.y = this.t * 0.3;
      if (
        Math.hypot(X - q.x, Z - q.z) < (w.on ? 12 : 75) &&
        Math.abs(p.y - q.y) < 130 &&
        B.uniq('secret', q.k)
      ) {
        A.radio.say('Ты нашёл тайник! ' + q.n, 4, 0, 'Тайник');
        B.pay(50, q.n);
      }
    }
    this.trail(p);
    if (!p.gnd && !p.gone) {
      this.km = (this.km || 0) + p.v * dt;
      if (this.km > 1000) {
        this.km -= 1000;
        B.add('km');
      }
      B.most('high', p.y);
      if (p.y > 2000 && !this.up2) {
        this.up2 = 1;
        B.add('high1');
      }
    }
    if (p.y < 1500) this.up2 = 0;
    if (w.on && w.moving && !w.sit) {
      this.m = (this.m || 0) + w.pace * dt;
      if (this.m > 10) {
        this.m -= 10;
        B.add('walk', 10);
      }
    }
    this.friend(dt, w);
  }
  /* питомец идёт за героем */
  friend(dt, w) {
    /* свой пёс гуляет первым, купленный зверь ждёт */
    const k = this.app.purse.d.dog ? 'husky' : this.app.purse.on('pet'),
      z = this.app.world.zoo;
    if (!k || !w.on || w.place !== 'out' || !z) {
      this.pal = 0;
      return;
    }
    const q = this.pet;
    if (!this.pal) {
      this.pal = 1;
      q.x = w.x + 1.5;
      q.z = w.z + 1.5;
      q.v = 0;
    }
    const dx = w.x - q.x,
      dy = w.z - q.z,
      l = Math.hypot(dx, dy) || 1;
    q.v = clamp(l > 2.2 ? (l - 1.8) * 1.9 : 0, 0, 7.5);
    if (q.v > 0.15) {
      q.x += (dx / l) * q.v * dt;
      q.z += (dy / l) * q.v * dt;
      q.sx = dx / l;
      q.cz = dy / l;
    }
    z.also = () => {
      q.v > 0.15
        ? z.go(k, q.x, q.z, q.sx || 0, q.cz === undefined ? 1 : q.cz, 1, z.T, 1)
        : z.rest(k, q.x, q.z, q.sx || 0, q.cz === undefined ? 1 : q.cz, z.T, 1, 0);
    };
  }
}

/* Подарок за карточку игрока с сайта студии. Сайт и игра живут по одному адресу, поэтому игра видит значок в памяти телефона.
   Подарок один раз, игрок забирает его сам. Нет сайта или памяти — просто ничего не покажем */
class StudioGift {
  /* o: badge — значок, taken() — уже забрали, ready() — открыто главное меню, title, text, take — подписи, give() — выдать */
  static wait(o) {
    let got = [];
    try { got = (JSON.parse(localStorage.getItem('studio.card')) || {}).got || []; } catch (e) { return; }
    if (!Array.isArray(got) || !got.includes(o.badge) || o.taken()) return;
    let n = 0;
    const look = setInterval(() => {
      if (++n > 600) return clearInterval(look);
      if (!o.ready()) return;
      clearInterval(look);
      StudioGift.show(o);
    }, 700);
  }
  static show(o) {
    const veil = document.createElement('div'), box = document.createElement('div'), h = document.createElement('b'), p = document.createElement('p'), b = document.createElement('button'), cube = document.createElement('span');
    veil.id = 'studio-gift';
    veil.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:rgba(8,12,34,.72)';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.title);
    box.style.cssText = 'box-sizing:border-box;width:min(340px,100%);max-height:100%;overflow:auto;padding:22px 20px;border-radius:22px;background:#101842;color:#fff;text-align:center;font-family:inherit;box-shadow:0 8px 0 #070b22';
    cube.style.cssText = 'display:block;width:52px;height:52px;margin:0 auto 12px;border-radius:12px;background:#ffc22e;box-shadow:inset 0 -7px 0 #b97700,inset 0 4px 0 #ffe08a';
    h.textContent = o.title; h.style.cssText = 'display:block;font-size:22px;line-height:1.2;font-weight:800';
    p.textContent = o.text; p.style.cssText = 'margin:8px 0 18px;font-size:17px;line-height:1.4;color:#dbe3ff';
    b.type = 'button'; b.textContent = o.take;
    b.style.cssText = 'width:100%;min-height:52px;border:0;border-radius:14px;background:#ffc22e;color:#2b1600;font:800 18px/1.1 inherit;font-family:inherit;box-shadow:0 5px 0 #b97700;cursor:pointer';
    b.addEventListener('click', () => { if (b.disabled) return; b.disabled = true; veil.remove(); o.give(); });
    box.append(cube, h, p, b); veil.append(box); document.body.append(veil); b.focus();
  }
}

/* значок «Увидел ночь» на сайте даёт 300 монет */
StudioGift.board = (app) => {
  const en = Lang.is !== 'ru';
  StudioGift.wait({
    badge: 'sky',
    taken: () => app.purse.d.card,
    ready: () => app.ready && app.state === 'menu' && !document.querySelector('#load'),
    title: en ? 'Player card gift' : 'Подарок за карточку',
    text: en ? 'You saw the night flight on the studio site. Here are 300 coins!' : 'Ты увидел ночной полёт на сайте студии. Держи 300 монет!',
    take: en ? 'Take 300 coins' : 'Забрать 300 монет',
    give: () => {
      app.purse.d.card = 1;
      app.purse.d.c += 300;
      app.save();
      app.sound.wake();
      app.sound.beep(880, 0.14, 0.1);
      app.sound.beep(1175, 0.25, 0.1, 0.12);
      app.menu();
    }
  });
};
