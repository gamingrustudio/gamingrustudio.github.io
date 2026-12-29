/* Board 121.5 — menu.js: значки, посадочный талон, настройки и ангар. Все значки нарисованы здесь линиями */
'use strict';

const ICON = {
  wind: 'M3 9h10.500a2.700 2.700 0 1 0-2.500-3.700M3 13h15.500a2.500 2.500 0 1 1-2.300 3.500M3 17h7.500a2 2 0 1 1-1.900 2.700',
  fog: 'M5 6h14M3 10h12M18 10h3M6 14h15M3 18h6M12 18h7',
  rain: 'M7 13.500a4 4 0 0 1 .3-8 5 5 0 0 1 9.500 1.200 3.500 3.500 0 0 1 .2 6.800zM8 17l-1 3M12.500 17l-1 3M17 17l-1 3',
  storm:
    'M7 12.500a4 4 0 0 1 .3-8 5 5 0 0 1 9.500 1.200 3.500 3.500 0 0 1 .2 6.800M12.500 10l-3 5h4l-2.500 5.500',
  dusk: 'M3 17h18M7 17a5 5 0 0 1 10 0M12 5v3M4.500 9.500l2 1.700M19.500 9.500l-2 1.700M7 20.500h10',
  night: 'M19.500 14.500A8 8 0 1 1 10 4.300a6.500 6.500 0 0 0 9.500 10.200zM17 4v3M15.500 5.500h3',
  snow: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.800 4.300L12 6.500l2.200-2.200M9.800 19.700l2.200-2.200 2.200 2.200',
  engine: 'M4 8h9l5 2.500v3L13 16H4zM8 8v8M20.500 9.500v5M12.500 19l2.500 2.500M15 19l-2.500 2.500',
  plane:
    'M12 2.500c1 0 1.600 1.300 1.600 3v4.300l7.400 4.700v2l-7.400-2.200v4l2.200 1.700v1.500L12 20.500l-3.800 1V20l2.200-1.700v-4L3 16.500v-2l7.400-4.700V5.500c0-1.700.6-3 1.600-3z',
  free: 'M3.500 6.500l5.500-2 6 2 5.500-2v13l-5.500 2-6-2-5.500 2zM9 4.500v13M15 6.500v13',
  gear: 'M12 8.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600zM12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100',
  cross: 'M6 6l12 12M18 6L6 18',
  left: 'M14.500 5l-7 7 7 7',
  right: 'M9.500 5l7 7-7 7',
  ok: 'M4 12.500l5.500 5.500L20 6',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  play: 'M7 4.500l12 7.500-12 7.500z',
  up: 'M4 15l8-8 8 8',
  place:
    'M12 21.500s7-6.700 7-12a7 7 0 1 0-14 0c0 5.300 7 12 7 12zM12 7a2.600 2.600 0 1 0 0 5.200A2.600 2.600 0 0 0 12 7z',
  disk: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
  lock: 'M6.500 11h11v9h-11zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500',
  sky: 'M7 18a4.500 4.500 0 0 1 .3-9 5.500 5.500 0 0 1 10.500 1.300A4 4 0 0 1 17.500 18z'
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

const FREE = { n: 'Свободный', t: 'Летай где хочешь, без заданий' };

const Pages = {
  /* главный экран: слева режимы, справа то, что нужно выбранному */
  TABS: [
    ['learn', 'Обучение'],
    ['fly', 'Рейс'],
    ['free', 'Свободный полёт'],
    ['jobs', 'Задания'],
    ['fail', 'Аварии'],
    ['career', 'Карьера'],
    ['story', 'История']
  ],
  /* окна открываются по одному. Число — сколько сделано и сколько нужно */
  gate(c, k) {
    const n = (o) => Object.keys(o || {}).filter((i) => o[i]).length,
      G = {
        fly: [n(c.less), LESSONS.length, 'Пройди обучение', 'learn'],
        jobs: [c.trips || 0, 1, 'Выполни один рейс', 'fly'],
        career: [n(c.jobs2), 2, 'Выполни два задания', 'jobs'],
        fail: [n(c.jobs2), 5, 'Выполни пять заданий', 'jobs']
      }[k];
    /* предыдущее окно тоже должно быть открыто */
    return G && (G[0] < G[1] || this.gate(c, G[3])) ? G : null;
  },
  /* оценка до 100: крупно в заголовке и маленьким квадратом в строке. Цвет от красного к зелёному */
  tone: (n) => (n >= 85 ? 'g5' : n >= 65 ? 'g4' : n >= 45 ? 'g3' : n >= 25 ? 'g2' : 'g1'),
  mark: (n) => `<i class="${Pages.tone(n)}">${n}</i>`,
  score: (n) => `<b class="big ${Pages.tone(n)}">${n}<small> из 100</small></b>`,
  /* сколько игры пройдено: [часть, сделано, всего, вес в процентах, окно меню] */
  way(c, d) {
    const n = (o) => Object.keys(o || {}).filter((i) => o[i]).length,
      B = Career.book(c);
    return [
      ['Обучение', n(c.less) + (c.first > 1 ? 1 : 0), LESSONS.length + 1, 20, 'learn'],
      ['Города', n(B.c), REGIONS.length, 10, 'fly'],
      ['Задания', n(c.jobs2), TASKS2.length, 20, 'jobs'],
      ['Аварии', n(c.fixed), Object.keys(FAULTS).length, 10, 'fail'],
      ['Карьера', B.g, GRADES.length - 1, 15, 'career'],
      ['История', d.st.save ? 1 + (c.chap || 0) : 0, CHAPTERS.length, 15, 'story'],
      ['Испытания', n((c.tr || {}).won), TRIAL.length, 10, 'story']
    ].map((q) => ((q[1] = Math.min(q[1], q[2])), q));
  },
  percent(c, d) {
    return Math.floor(this.way(c, d).reduce((a, q) => a + (q[1] / q[2]) * q[3], 0) + 1e-6);
  },
  tab_way(c, d) {
    const W = this.way(c, d);
    return `<ul class="pway">${W.map(([n, a, b, , t]) => `<li><button data-do="tabm:${t}"><b>${n}</b><em>${a} / ${b}</em>${a >= b ? icon('ok') : icon('right')}<u><s style="width:${(a / b) * 100}%"></s></u></button></li>`).join('')}</ul>`;
  },
  opened(c) {
    return this.TABS.filter(([k]) => !this.gate(c, k)).map((q) => q[0]);
  },
  /* что открылось с прошлого раза: строка для карточки */
  news(c, was) {
    const L = this.TABS.filter(([k]) => !was.includes(k) && !this.gate(c, k));
    c.fresh = [...(c.fresh || []), ...L.map((q) => q[0])];
    return L.length ? `<p class="open">${icon('ok')}<span>Открылось окно <b>${L[0][1]}</b></span></p>` : '';
  },
  closed(c, k) {
    /* показываем ближайший шаг: чего не хватает прямо сейчас */
    let G = this.gate(c, k);
    while (this.gate(c, G[3])) G = this.gate(c, G[3]);
    const to = G[3];
    return `<div class="shut">${icon('lock')}<h3>${G[2]}</h3><p>${Math.min(G[0], G[1])} из ${G[1]}</p><button class="go" data-do="tabm:${to}">${this.TABS.find((q) => q[0] === to)[1]}</button></div>`;
  },
  /* что делать дальше: одна большая кнопка на главном экране. [подпись, название, действие] */
  next(c, d) {
    const l = LESSONS.findIndex((q, i) => !(c.less && c.less[i]));
    if (!c.first) return ['Начни отсюда', 'Первый полёт', 'first'];
    if (l >= 0) return ['Урок ' + (l + 1), LESSONS[l].n, 'lesson:' + l];
    if (!(c.trips || 0)) return ['Обучение пройдено', 'Первый рейс', 'tabm:fly'];
    if (!d.st.save) return ['Глава 1', CHAPTERS[0].n, 'go'];
    const h = (c.chap || 0) + 1;
    if (h < CHAPTERS.length) return ['Глава ' + (h + 1), CHAPTERS[h].n, 'chap:go.' + h];
    const t = TASKS2.findIndex((q, i) => !(c.jobs2 && c.jobs2[i]));
    return t >= 0 ? ['Задание', TASKS2[t][0], 'task:' + t] : ['Куда сегодня?', 'Новый рейс', 'tabm:fly'];
  },
  /* главный экран: за ним летит самолёт, слева режимы. Список режима выезжает справа и закрывается крестиком */
  main(c, d) {
    const t = c.tabm === 'way' || this.TABS.some((q) => q[0] === c.tabm) ? c.tabm : '',
      pc = this.percent(c, d),
      done = TASKS2.filter((q, i) => c.jobs2 && c.jobs2[i]).length,
      les = LESSONS.filter((q, i) => c.less && c.less[i]).length,
      note = { learn: les < LESSONS.length ? `${les} / ${LESSONS.length}` : '', jobs: `${done} / ${TASKS2.length}` },
      N = this.next(c, d),
      mark = (k) => (this.gate(c, k) ? ' class="shutb"' : (c.fresh || []).includes(k) ? ' class="newb"' : '');
    return `<div class="ops${t ? ' in' : ''}"><header><b>Board 121.5</b><span><i>${GRADES[Career.book(c).g].n}</i><i>${REGIONS[Region.cur].n}</i></span></header>
      <button class="pc" data-do="tabm:way"><u><s style="width:${pc}%"></s></u><span>Пройдено <b>${pc}%</b></span></button>
      <nav>${this.TABS.map(([k, n]) => `<button data-do="tabm:${k}" aria-pressed="${k === t}"${mark(k)}>${n}${this.gate(c, k) ? icon('lock') : note[k] ? `<i>${note[k]}</i>` : ''}</button>`).join('')}</nav>
      <footer><button data-do="hangar">${icon('plane')}<b>${FLEET[c.kind].n}</b></button><button data-do="awards" data-hot="" class="aw">${Purse.coin}<b>Награды</b></button><button data-do="saves">${icon('disk')}<b>Сохранения</b></button><button data-do="set">${icon('gear')}<b>Настройки</b></button></footer>
      ${
        t
          ? `<div class="sheet"><h2>${t === 'way' ? `Игра пройдена на <b>${pc}%</b>` : this.TABS.find((q) => q[0] === t)[1]}</h2><button class="x" data-do="tabm:" aria-label="Закрыть">${icon('cross')}</button><section class="t-${t}">${this.gate(c, t) ? this.closed(c, t) : this['tab_' + t](c, d)}</section></div>`
          : `${Daily.button(c)}<button class="next" data-do="${N[2]}"><span><small>${N[0]}</small><b>${N[1]}</b></span>${icon('play')}</button>`
      }</div>`;
  },
  sky(c) {
    const T = c.trouble,
      L = Object.entries(TROUBLE)
        .filter(([k]) => T[k])
        .map(([, n]) => n);
    return `<button class="plain" data-do="sky">${icon(Object.keys(T).find((k) => T[k]) || 'sky')}<b>${L.length ? L.join(', ') : 'Ясная погода'}</b></button>`;
  },
  tab_learn(c) {
    const next = LESSONS.findIndex((q, i) => !(c.less && c.less[i]));
    return `<button class="fst${c.first ? '' : ' nx'}" data-do="first"><em>${c.first > 1 ? icon('ok') : icon('plane')}</em><span><b>Первый полёт</b><small>Две минуты в небе на закате. Самолёт уже летит</small></span></button><div class="gr">${LESSONS.map(
      (L, i) => `<button data-do="lesson:${i}" class="${c.first && i === next ? 'nx' : ''}"><em>${c.less && c.less[i] ? icon('ok') : i + 1}</em><span><b>${L.n}</b><small>${L.t}</small></span></button>`
    ).join('')}</div>`;
  },
  /* свободный полёт открыт всегда: без уроков, заданий и оценок */
  tab_free(c) {
    const P = c.plan,
      row = (n, k, L) => `<div class="ln"><span>${n}</span><div>${L.map(([v, t]) => `<button data-do="plan:${k}.${v}" aria-pressed="${String(P[k]) === String(v)}">${t}</button>`).join('')}</div></div>`;
    if (!P.fs) P.fs = 'sky';
    return `<p class="lead">Лети куда хочешь. Без заданий, оценок и спешки</p>${row(
      'Город',
      'from',
      REGIONS.map((r, i) => [i, r.n])
    )}${row('Начало', 'fs', [
      ['sky', 'Уже в небе'],
      ['run', 'На полосе'],
      ['cold', 'Тёмная кабина']
    ])}<div class="btm">${this.sky(c)}<button class="go" data-do="wander">Лететь</button></div>`;
  },
  tab_fly(c) {
    const P = c.plan,
      row = (n, k, L) =>
        `<div class="ln"><span>${n}</span><div>${L.map(([v, t]) => `<button data-do="plan:${k}.${v}" aria-pressed="${String(P[k]) === String(v)}">${t}</button>`).join('')}</div></div>`,
      R = REGIONS.map((r, i) => [i, r.n]);
    return `${row('Откуда', 'from', R)}${row('Куда', 'to', [...R.filter((q) => q[0] !== P.from), ['s', 'Южный']])}${row('Начало', 'start', [
      ['cold', 'Тёмная кабина'],
      ['run', 'На полосе'],
      ['final', 'На заходе']
    ])}<div class="btm">${this.sky(c)}<button class="go" data-do="depart">Лететь</button></div>`;
  },
  tab_jobs(c) {
    /* сначала то, что ещё не сделано, сделанное внизу */
    const ok = (i) => !!(c.jobs2 && c.jobs2[i]),
      L = TASKS2.map((T, i) => i).sort((x, y) => ok(x) - ok(y) || x - y);
    return `<ul class="tsk">${L.map((i) => {
      const T = TASKS2[i];
      return `<li class="${ok(i) ? 'dn' : ''}"><div><b>${T[0]}</b><span>${T[1]}. ${GOALS[T[8]][0]}</span></div><em>${ok(i) ? icon('ok') : Purse.coin + T[9]}</em><button data-do="task:${i}">${PORTS[T[2]].code}–${T[3] === 's' ? 'ЮЖН' : PORTS[T[3]].code}</button></li>`;
    }).join('')}</ul>`;
  },
  tab_career(c) {
    return Career.page(c);
  },
  tab_fail() {
    return `<div class="gr">${Object.entries(FAULTS)
      .map(([k, F]) => `<button data-do="fault:${k}"><em>!</em><span><b>${F.n}</b><small>${F.steps.map((q) => Lang.t(q[1]).toLowerCase()).join(', ')}</small></span></button>`)
      .join('')}</div><p class="hint">Самолёт уже в воздухе. Отказ придёт сам, второй пилот подскажет порядок.</p>`;
  },
  tab_story(c) {
    return Chapters.tab(c, this.purse, `<p class="hint">Пилоты без сознания, за штурвал садится уборщик</p><div class="ln"><span>Сложность</span><div>${Object.entries(MODES)
      .map(([k, m]) => `<button data-do="mode:${k}" aria-pressed="${k === c.mode}">${m.n}</button>`)
      .join('')}</div></div><div class="btm">${this.sky(c)}<button class="plain" data-do="trials">${icon('ok')}<b>Испытания</b></button><button class="go" data-do="go">Играть</button></div>`);
  },
  /* погода и неприятности для рейса */
  weather(c) {
    return `<header><h2>Погода</h2><p class="rank"><span>Можно несколько сразу</span></p></header><div class="sky">${Object.entries(TROUBLE)
      .map(([k, n]) => `<button data-do="tr:${k}" aria-pressed="${!!c.trouble[k]}">${icon(k)}<b>${n}</b></button>`)
      .join('')}</div><button class="go" data-do="back">Готово</button>`;
  },
  /* настройки: ползунки, переключатели и выбор графики */
  set(c) {
    const line = (k, n, lo, hi) =>
        `<label class="line"><span>${n}</span><small>${lo}</small><input type="range" min="0" max="10" value="${Math.round(c[k] * 10)}" data-set="${k}" aria-label="${n}"><small>${hi}</small></label>`,
      sw = (k, n) =>
        `<button class="sw" data-do="sw:${k}" role="switch" aria-checked="${!!c[k]}"><span>${n}</span><i></i></button>`;
    return `<h2>Настройки</h2><div class="cols"><div>${line('vol', 'Звук', 'тихо', 'громко')}${line('sens', 'Ручка', 'мягко', 'резко')}<div class="pick"><span>Графика</span><div>${[
      ['auto', 'Сама'],
      ['high', 'Красиво'],
      ['low', 'Быстро'],
      ...(c.gfx === 'max' || matchMedia('(pointer: fine)').matches ? [['max', 'Максимум']] : [])
    ]
      .map(([k, n]) => `<button data-do="gfx:${k}" aria-pressed="${c.gfx === k}">${n}</button>`)
      .join(
        ''
      )}</div></div>${sw('buzz', 'Вибрация')}${sw('fps', 'Показывать FPS')}<button data-do="speed:run">Проверить скорость</button></div><div>${sw('real', 'Настоящий полёт')}${sw('aid', 'Помощь при посадке')}${sw('rings', 'Кольца в небе')}${sw('pull', 'Ручка на себя: вверх')}${sw('talk', 'Голоса')}<div class="pick"><span>Язык</span><div>${[
      ['ru', 'Русский'],
      ['en', 'English']
    ]
      .map(
        ([k, n]) => `<button data-do="lang:${k}" aria-pressed="${Lang.is === k}" translate="no">${n}</button>`
      )
      .join(
        ''
      )}</div></div></div></div><div class="row"><button data-do="intro">${icon('play')}Заставка</button><p class="docs"><span translate="no">${VERSION}</span><a href="https://gamingrustudio.github.io/studio/" target="_blank" rel="noopener">Сайт студии</a><a href="https://gamingrustudio.github.io/studio/privacy.html" target="_blank" rel="noopener">Конфиденциальность</a><a href="https://gamingrustudio.github.io/studio/terms.html" target="_blank" rel="noopener">Условия</a><a href="https://tally.so/r/0VPAqQ?game=Board%20121.5" target="_blank" rel="noopener">Отзыв или баг</a></p><button class="go" data-do="back">Готово</button></div>`;
  },
  hangar(c) {
    const f = FLEET[c.kind],
      bar = (n, v) => `<li><span>${n}</span><i><b style="width:${v * 20}%"></b></i></li>`;
    const K = Object.keys(FLEET);
    return `<button class="nav" data-do="kind:-1" aria-label="Предыдущий">${icon('left')}</button><div><em class="cnt">${K.indexOf(c.kind) + 1} из ${K.length}</em><h2>${f.n}</h2><p>${f.t}${f.old ? '. Только для свободного полёта' : ''}</p><ul>${bar('Поворот', f.s[0])}${bar('Устойчивость', f.s[1])}${bar('Тормоза', f.s[2])}</ul></div><button class="nav" data-do="kind:1" aria-label="Следующий">${icon('right')}</button><button class="take" data-do="back">${icon('ok')}<b>Беру</b></button>`;
  }
};
