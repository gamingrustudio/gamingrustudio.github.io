/* Истории с последствиями: решение игрока возвращается через годы.
   Дополняет EVENTS и класс Game. key — имя шага, fork — кто придёт потом: [шаг, через сколько ходов, вес].
   who — история о соседней стране: она запоминается в s.evC, название показывает окно события.
   like — отношение соседа, ally — союз, war — сосед нападает, trade — торговля. Шаги добавлять только в конец списка: номера хранятся в сохранениях. */
{
  const SAGA = [
    /* Голод у соседей */
    { key: 'hunger', start: 1, who: 1, e: ':sheep:', t: 'Голод у соседей', d: 'У соседей погиб урожай. Их послы стоят у ваших ворот и просят зерна.', a: ['Отдать зерно', { f: -60, like: 1, fork: [['debt', 16, 7], ['forgot', 14, 3]] }], b: ['Закрыть ворота', { like: -1, fork: [['offence', 14, 1]] }] },
    { key: 'debt', who: 1, e: ':aid:', t: 'Долг дружбы', d: 'Соседи помнят, как вы спасли их от голода. Теперь они готовы помочь вам.', a: ['Попросить воинов', { army: 8, like: 1 }], b: ['Заключить союз', { ally: 1, g: 20 }] },
    { key: 'forgot', who: 1, e: ':mask:', t: 'Короткая память', d: 'Соседи забыли о вашей помощи и требуют пастбища у границы.', a: ['Напомнить о зерне', { g: -20, st: 5, like: 1 }], b: ['Усилить границу', { army: 4, st: -2 }] },
    { key: 'offence', who: 1, e: ':flame:', t: 'Старая обида', d: 'Дети голодных лет выросли. Они помнят закрытые ворота и грабят ваши деревни.', a: ['Отправить дары и извиниться', { g: -50, like: 1, st: 3 }], b: ['Защищать деревни', { f: -40, st: -3, army: 2 }] },
    /* Беглый принц */
    { key: 'prince', start: 1, who: 1, e: ':crown:', t: 'Беглый принц', d: 'Юный принц бежал от врагов при дворе и просит у вас защиты.', a: ['Спрятать принца', { g: -20, st: 3, fork: [['king', 22, 7], ['guest', 16, 3]] }], b: ['Выдать за награду', { g: 65, st: -4, fork: [['revenge', 22, 1]] }] },
    { key: 'king', who: 1, e: ':crown:', t: 'Принц стал королём', d: 'Человек, которого вы спрятали, теперь правит своей страной. Он приехал сказать спасибо.', a: ['Заключить союз', { ally: 1 }], b: ['Принять богатые дары', { g: 130, like: 1 }] },
    { key: 'guest', who: 1, e: ':elders:', t: 'Принц остался у вас', d: 'Трон занял другой. Принц вырос при вашем дворе и хочет служить вам.', a: ['Сделать его воеводой', { army: 6, st: 2 }], b: ['Сделать его послом', { like: 1, g: 35, st: 4 }] },
    { key: 'revenge', who: 1, e: ':swords:', t: 'Он всё помнит', d: 'Выданный вами принц сбежал и вернул себе трон. Он требует ответа за старое.', a: ['Заплатить за обиду', { g: -90, like: 1 }], b: ['Ответить отказом', { st: 3, war: 1 }] },
    /* Умный ребёнок */
    { key: 'child', start: 1, e: ':cradle:', t: 'Необычный ребёнок', d: 'Сын пастуха считает быстрее ваших писцов. Мудрец просит взять его на учёбу.', a: ['Взять на учёбу', { g: -25, fork: [['sage', 24, 1]] }], b: ['Отправить домой', { st: 1, fork: [['stranger', 24, 1]] }] },
    { key: 'sage', e: ':scroll:', t: 'Ученик вырос', d: 'Сын пастуха стал лучшим умом страны. Он просит выбрать, чем ему заняться.', a: ['Искать новые знания', { know: 3, st: 4 }], b: ['Навести порядок в казне', { g: 130 }] },
    { key: 'stranger', e: ':compass:', t: 'Тот самый мальчик', d: 'Сын пастуха, которого вы отправили домой, построил чудесные машины для чужого двора.', a: ['Позвать его назад', { g: -70, know: 3 }], b: ['Пожалеть и забыть', { st: -4 }] },
    /* Большой канал */
    { key: 'canal', start: 1, e: ':wave:', t: 'Мечта о канале', d: 'Строители предлагают прорыть канал через засушливые земли. Работа займёт много лет.', a: ['Начать стройку', { w: -45, s: -35, fork: [['canal2', 10, 1]] }], b: ['Слишком дорого', { fork: [['drought', 20, 1]] }] },
    { key: 'canal2', e: ':pick:', t: 'Канал застрял', d: 'Рабочие упёрлись в скалу. Нужно больше денег, иначе весь труд пропадёт.', a: ['Дать денег', { g: -55, fork: [['canal3', 12, 1]] }], b: ['Бросить стройку', { s: 25, st: -6 }] },
    { key: 'canal3', e: ':wheat:', t: 'Вода пришла!', d: 'Канал готов. Там, где была пыль, теперь зеленеют поля.', a: ['Засеять новые поля', { f: 160, st: 6 }], b: ['Пустить торговые лодки', { g: 140, st: 4 }] },
    { key: 'drought', e: ':dry:', t: 'Вот бы был канал', d: 'Пришла большая сушь. Люди вспоминают стройку, от которой вы отказались.', a: ['Возить воду издалека', { g: -45, st: 3 }], b: ['Просить людей потерпеть', { f: -50, st: -5 }] },
    /* Земля крестьянам */
    { key: 'land', start: 1, e: ':corn:', t: 'Чья это земля?', d: 'Крестьяне просят отдать им поля, на которых они работают. Богатые семьи против.', a: ['Отдать крестьянам', { g: -40, st: 6, fork: [['free', 26, 1]] }], b: ['Оставить богатым', { g: 45, st: -3, fork: [['riot', 20, 1]] }] },
    { key: 'free', e: ':camp:', t: 'Дети свободных крестьян', d: 'Они выросли на своей земле и готовы её беречь.', a: ['Позвать в войско', { army: 9 }], b: ['Пусть растят хлеб', { f: 130, st: 5 }] },
    { key: 'riot', e: ':flame:', t: 'Терпение кончилось', d: 'Крестьяне без земли перестали платить и вышли на дороги.', a: ['Дать им землю сейчас', { g: -80, st: 7 }], b: ['Послать войска', { army: -5, st: -5 }] },
    /* Корабль за горизонт */
    { key: 'sail', start: 1, when: (g) => g.year() < 1750 && g.coast(g.s.me), e: ':ship:', t: 'Корабль за горизонт', d: 'Капитан верит, что за морем есть неизвестные берега. Ему нужен корабль.', a: ['Снарядить корабль', { w: -35, g: -35, fork: [['back', 16, 6], ['lost', 18, 4]] }], b: ['Не рисковать', { fork: [['rival', 18, 1]] }] },
    { key: 'back', e: ':ship:', t: 'Корабль вернулся!', d: 'Все давно считали капитана погибшим. Он привёз карты, семена и редкие товары.', a: ['Продать товары', { g: 170 }], b: ['Изучить карты и семена', { know: 2, f: 80, st: 4 }] },
    { key: 'lost', e: ':wave:', t: 'Море не вернуло корабль', d: 'Рыбаки нашли только доску с его именем. Семьи моряков ждут вашего слова.', a: ['Помочь семьям', { g: -25, st: 7 }], b: ['Промолчать', { st: -4 }] },
    { key: 'rival', e: ':purse:', t: 'Капитан нашёл другого хозяина', d: 'Чужой двор дал ему корабль. Теперь заморские товары продают вам втридорога.', a: ['Купить место в деле', { g: -50, know: 1, st: 3 }], b: ['Обойтись без них', { st: -3 }] },
    /* Молодой командир */
    { key: 'captain', start: 1, when: (g) => g.foes().length > 0, e: ':swords:', t: 'Смелый командир', d: 'Он нарушил приказ и вывел из ловушки целый отряд. Генералы требуют наказать его.', a: ['Наградить', { g: -20, army: 2, fork: [['hero', 18, 1]] }], b: ['Наказать', { st: 2, fork: [['traitor', 18, 1]] }] },
    { key: 'hero', e: ':medal:', t: 'Командир не забыл', d: 'Прошли годы. Теперь за ним идут лучшие воины страны, и все они служат вам.', a: ['Дать ему войско', { army: 10 }], b: ['Пусть учит молодых', { army: 4, st: 7 }] },
    { key: 'traitor', e: ':spy:', t: 'Он ушёл к врагу', d: 'Наказанный командир знал все тайные тропы. Теперь их знают чужие.', a: ['Закрыть тропы', { s: -40, w: -20 }], b: ['Предложить ему вернуться', { g: -60, army: 5, st: -2 }] },
    /* Тайный союз купцов */
    { key: 'guild', start: 1, e: ':purse:', t: 'Предложение купцов', d: 'Купцы дают много золота, если вы отдадите им всю торговлю солью.', a: ['Взять золото', { g: 100, fork: [['salt', 18, 1]] }], b: ['Соль для всех', { st: 5, fork: [['honest', 20, 1]] }] },
    { key: 'salt', e: ':trade:', t: 'Соль дороже золота', d: 'Купцы подняли цену вчетверо. Бедные семьи не могут засолить рыбу на зиму.', a: ['Отобрать торговлю', { army: -2, st: 6, g: -30 }], b: ['Терпеть ради налогов', { g: 50, st: -9 }] },
    { key: 'honest', e: ':tent:', t: 'Честный рынок', d: 'О вашей справедливой торговле узнали далеко. Купцы сами едут к вам.', a: ['Построить большой рынок', { w: -30, g: 120 }], b: ['Устроить праздник', { st: 11, g: 30 }] },
    /* Новое время */
    { key: 'dam', start: 1, when: (g) => g.year() >= 1890, e: ':power:', t: 'Большая плотина', d: 'Она даст свет половине страны, но затопит старый город.', a: ['Строить', { s: -70, g: -40, st: -4, fork: [['light', 14, 1]] }], b: ['Сохранить город', { st: 5, fork: [['old', 16, 1]] }] },
    { key: 'light', e: ':power:', t: 'Плотина дала ток', d: 'Заводы работают день и ночь. Жители старого города просят не забывать о них.', a: ['Построить им новые дома', { g: 70, w: -30, st: 9 }], b: ['Вложить всё в заводы', { g: 170, st: -4 }] },
    { key: 'old', e: ':search:', t: 'Город стал знаменитым', d: 'Старые улицы, которые вы спасли, приезжают смотреть люди со всего мира.', a: ['Принимать гостей', { g: 120, st: 4 }], b: ['Открыть там школу', { know: 2, st: 7 }] },
    { key: 'joint', start: 1, who: 1, when: (g) => g.year() >= 1900, e: ':lab:', t: 'Наука без границ', d: 'Учёные соседней страны предлагают работать вместе и делиться открытиями.', a: ['Работать вместе', { g: -40, like: 1, fork: [['found', 14, 7], ['leak', 12, 3]] }], b: ['Хранить тайны', { know: 1, like: -1, fork: [['apart', 16, 1]] }] },
    { key: 'found', who: 1, e: ':medal:', t: 'Общее открытие', d: 'Две страны вместе сделали то, что не удавалось никому.', a: ['Отдать открытие людям', { know: 3, st: 9, like: 1 }], b: ['Продавать вместе', { g: 150, like: 1 }] },
    { key: 'leak', who: 1, e: ':spy:', t: 'Среди учёных был шпион', d: 'Он передал соседям чертежи ваших укреплений.', a: ['Простить и продолжить', { know: 2, st: -3, like: 1 }], b: ['Закончить дружбу', { st: 4, like: -1 }] },
    { key: 'apart', who: 1, e: ':paper:', t: 'Они успели первыми', d: 'Соседи сделали великое открытие без вас. Газеты спрашивают почему.', a: ['Поздравить и купить знания', { g: -70, know: 2, like: 1 }], b: ['Сделать вид, что всё хорошо', { st: -5 }] },
    /* Дань: с этой истории начинается почти каждая партия */
    { key: 'claim', start: 1, who: 1, e: ':horse:', t: 'Гонец с требованием', d: 'Соседний правитель требует платить ему дань. Он уверен, что вы испугаетесь.', a: ['Заплатить', { g: -35, like: 1, fork: [['more', 12, 6], ['calmed', 14, 4]] }], b: ['Прогнать гонца', { st: 5, like: -1, fork: [['raid', 10, 6], ['respect', 12, 4]] }] },
    { key: 'more', who: 1, e: ':purse:', t: 'Ему снова мало', d: 'Вы заплатили один раз, и теперь сосед требует вдвое больше.', a: ['Заплатить ещё раз', { g: -70, like: 1 }], b: ['Хватит! Поднять войска', { army: 5, st: 4, war: 1 }] },
    { key: 'calmed', who: 1, e: ':dove:', t: 'Мир оказался дешевле', d: 'Сосед потратил ваше золото на другую войну. Теперь ему нужен друг, а не враг.', a: ['Протянуть руку', { ally: 1 }], b: ['Вернуть своё золото', { g: 60 }] },
    { key: 'raid', who: 1, e: ':swords:', t: 'Он не забыл отказа', d: 'Войска соседа стоят у вашей границы. Гонец принёс последнее слово.', a: ['Откупиться', { g: -60, like: 1 }], b: ['Принять бой', { army: 4, st: 3, war: 1 }] },
    { key: 'respect', who: 1, e: ':deal:', t: 'Смелость оценили', d: 'Сосед понял, что вас не запугать. Он предлагает торговать честно.', a: ['Начать торговлю', { trade: 1, g: 30, like: 1 }], b: ['Держаться подальше', { st: 5 }] }
  ];
  const n0 = EVENTS.length, at = {}; SAGA.forEach((x, i) => { at[x.key] = n0 + i; });
  for (const x of SAGA) { x.chain = 1; for (const o of [x.a, x.b]) if (o[1].fork) o[1].fork = o[1].fork.map((f) => [at[f[0]], f[1], f[2]]); EVENTS.push(x); }
  const START = SAGA.map((x, i) => n0 + i).filter((i) => EVENTS[i].start);

  const P = Game.prototype, old = { happen: P.happen, answer: P.answer };
  Object.assign(P, {
    /* сосед для истории: живой, не враг, не подчинён */
    sagaWho() { const me = this.s.me; return this.neighbours(me).filter((o) => !this.atWar(me, o) && !this.lordOf(o) && this.lordOf(me) !== o); },
    /* можно ли сейчас заключить союз */
    sagaBond(c) { const me = this.s.me; return !!c && !this.atWar(me, c) && !this.bound(me, c) && !this.lordOf(me) && !this.lordOf(c) && this.allies(me).length < MAX_ALLY && this.allies(c).length < MAX_ALLY; },
    sagaOk(i) { const e = EVENTS[i], s = this.s; return !(s.told || []).includes(i) && (!e.when || e.when(this)) && (!e.who || this.sagaWho().length > 0); },
    happen() {
      const s = this.s, busy = s.over || s.q.length || s.event !== null || s.lesson; if (busy) return;
      /* страны больше нет: скажем об этом в хронике */
      for (const d of s.due) if (d[0] <= s.turn && d[2] && !this.owned(d[2]).length) this.note(`${d[4] || 'Сосед'}: этой страны больше нет, и старая история${d[3] ? ` («${d[3][1]}», ${ad(d[3][0], 'год')})` : ''} осталась без ответа.`, false);
      s.due = s.due.filter((d) => d[0] > s.turn || !d[2] || this.owned(d[2]).length);
      /* идёт война: ответ придёт после мира */
      for (const d of s.due) if (d[0] <= s.turn && d[2] && this.atWar(s.me, d[2])) d[0] = s.turn + 3;
      const next = s.due.find((d) => d[0] <= s.turn); delete s.evC; delete s.evWas;
      if (next && s.turn >= 4) { s.evC = next[2] || undefined; s.evWas = next[3]; } else if (!s.task && s.turn >= (s.sagaAt || 6) && this.rnd() < 0.3) {
        const first = !(s.told || []).length && at.claim; const L = first && this.sagaOk(first) && this.sagaWho().some((o) => this.power(o) >= this.power(s.me) * 0.65) ? [first] : START.filter((i) => this.sagaOk(i));
        if (L.length) {
          const i = L[this.int(L.length)], all = EVENTS[i].who ? this.sagaWho() : null, bold = i === at.claim && all ? all.filter((o) => this.power(o) >= this.power(s.me) * 0.65) : all, W = bold && bold.length ? bold : all; if (W) s.evC = W[this.int(W.length)];
          s.event = i; (s.told = s.told || []).push(i); if (s.told.length >= START.length - 2) s.told = s.told.slice(-4);
          s.sagaAt = s.turn + 12 + this.int(8); s.evAt = s.turn; this.stop = true; return;
        }
      }
      old.happen.call(this);
    },
    answer(k) {
      const s = this.s, i = s.event, e = EVENTS[i], c = s.evC, poor = e && k && this.poorAnswer(), o = e && (k ? e.b : e.a), r = poor ? {} : o && o[1], n = s.due.length, me = s.me;
      if (!old.answer.call(this, k)) return false;
      const memo = [this.year(), o[0]];
      if (r.fork) { let x = this.rnd() * r.fork.reduce((v, f) => v + f[2], 0), f = r.fork[0]; for (const q of r.fork) { x -= q[2]; if (x <= 0) { f = q; break; } } s.due.push([s.turn + f[1] + this.int(5), f[0]]); }
      /* продолжение помнит, о ком речь и что было решено */
      for (const d of s.due.slice(n)) { d[2] = c || null; d[3] = memo; d[4] = c && s.c[c] ? s.c[c].n : null; }
      if (c && s.c[c] && this.owned(c).length) {
        const key = this.key(me, c);
        if (r.like > 0) { s.thanks[key] = s.turn + 50; delete s.grudge[key]; } if (r.like < 0) { s.grudge[key] = s.turn + 50; delete s.thanks[key]; }
        if (r.ally) { s.thanks[key] = s.turn + 60; if (this.sagaBond(c)) this.befriend(me, c); else s.pact[key] = Math.max(s.pact[key] || 0, s.turn + 20); }
        if (r.trade && !this.atWar(me, c) && !this.tradeFull()) { delete s.grudge[key]; s.trade[key] = 1; }
        if (r.war && !this.hasPact(me, c)) this.declare(c, me);
      }
      if (e.key) { const p = s.c[me].cap; this.note(`«${e.t}». Вы решили: ${o[0].toLowerCase()}.`, false, p); s.sagas = (s.sagas || 0) + (e.start ? 0 : 1); }
      delete s.evC; delete s.evWas; return true;
    },
    /* ---------- Меньше нажатий ---------- */
    /* земли, у которых рядом чужая страна */
    border() { const me = this.s.me; return this.owned(me).filter((p) => this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me; })); },
    /* нанять по n отрядов в каждой пограничной земле, начиная с самой слабой */
    hireAll(i, n) {
      let sum = 0, L = this.border().sort((a, b) => this.sum(this.troops(a)) - this.sum(this.troops(b)));
      for (let k = 0; k < n && L.length; k++) L = L.filter((p) => { const v = this.recruit(p, i, 1); sum += v; return v; });
      return sum;
    },
    /* золото ускоряет стройку: останется один ход */
    rushCost(p) { const x = this.s.prov[p], q = x.q; return q && q.left > 1 ? 12 * (q.left - 1) * (1 + (x.b[q.k] || 0)) : 0; },
    rush(p) { const v = this.rushCost(p), me = this.s.me; if (!v || this.s.prov[p].o !== me || !this.can(me, [0, 0, 0, v])) return 0; this.pay(me, [0, 0, 0, v]); this.s.prov[p].q.left = 1; return v; },
    rushAllCost() { return this.owned(this.s.me).reduce((n, p) => n + this.rushCost(p), 0); },
    rushAll() { let n = 0; for (const p of this.owned(this.s.me).sort((a, b) => this.rushCost(a) - this.rushCost(b))) if (this.rush(p)) n++; return n; },
    rushStudyCost() { const k = this.s.c[this.s.me].study; return k && k.left > 1 ? 35 * (k.left - 1) : 0; },
    rushStudy() { const v = this.rushStudyCost(), me = this.s.me; if (!v || !this.can(me, [0, 0, 0, v])) return false; this.pay(me, [0, 0, 0, v]); this.s.c[me].study.left = 1; return true; },
    /* насколько держава пугает соседей: 0 до четверти карты, 1 с шестидесяти процентов */
    fear() { return Math.max(0, Math.min(1, (this.owned(this.s.me).length / this.map.provinces.length - 0.25) / 0.35)); },
    /* собрать сюда войска из спокойных земель: столицу и опасные границы не трогаем */
    gather(to) {
      const me = this.s.me, risk = (p) => this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me && (this.atWar(me, o) || (!this.hasPact(me, o) && this.like(me, o) < 25)); });
      let n = 0;
      for (const p of this.owned(me)) { const a = this.s.prov[p].a; if (p === to || p === this.s.c[me].cap || !this.sum(a) || this.wayAt(p) || risk(p)) continue;
        /* на границе без договора остаются три отряда */
        const edge = this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me && !this.hasPact(me, o); }), go = a.slice(); for (let k = edge ? 3 : 0; k > 0 && this.sum(go); k--) go[go.indexOf(Math.max(...go))]--;
        const v = this.sum(go); if (!v) continue; if (this.wayFind(p, to) && this.waySend(p, to, go, true)) n += v; }
      return n;
    }
  });
}
