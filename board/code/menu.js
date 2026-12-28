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
  left: 'M14.500 5l-7 7 7 7',
  right: 'M9.500 5l7 7-7 7',
  ok: 'M4 12.500l5.500 5.500L20 6',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  play: 'M7 4.500l12 7.500-12 7.500z',
  up: 'M4 15l8-8 8 8',
  place:
    'M12 21.500s7-6.700 7-12a7 7 0 1 0-14 0c0 5.300 7 12 7 12zM12 7a2.600 2.600 0 1 0 0 5.200A2.600 2.600 0 0 0 12 7z',
  disk: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
  sky: 'M7 18a4.500 4.500 0 0 1 .3-9 5.500 5.500 0 0 1 10.500 1.300A4 4 0 0 1 17.500 18z'
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

const FREE = { n: 'Свободный', t: 'Летай где хочешь, без заданий' };

const Pages = {
  /* обводка ручкой вокруг выбранного */
  ring: '<svg viewBox="0 0 120 50" preserveAspectRatio="none"><path d="M70 4C28 1 4 11 5 26s34 21 66 19 47-12 44-24S82 3 44 7"/></svg>',
  /* главный экран: два режима, под ними только то, что нужно выбранному */
  main(c) {
    const T = c.trouble,
      sky = Object.entries(TROUBLE)
        .filter(([k]) => T[k])
        .map(([, n]) => n),
      tab = (free, n) =>
        `<button data-do="mode:${free ? 'free' : c.mode}" aria-pressed="${free === !!c.free}">${n}${this.ring}</button>`,
      free = c.here
        ? `<p class="at">${icon('place')}<b>${Saves.place(c)}</b><span>${c.at ? Saves.ago(c.at) : ''}</span></p><button class="wide1" data-do="anew">Начать у самолёта</button>`
        : `<p class="at">${icon('place')}<b>${REGIONS[Region.cur].a}, у самолёта</b><span>${OPEN ? 'Летай, гуляй и катайся где хочешь' : 'Рейсы, заказы и свободный полёт'}</span></p>`,
      job = `<div class="hard">${Object.entries(MODES)
        .map(([k, m]) => `<button data-do="mode:${k}" aria-pressed="${k === c.mode}">${m.n}</button>`)
        .join('')}</div><p>${MODES[c.mode].t}</p>
        <div class="two"><button data-do="sky">${icon(Object.keys(T).find((k) => T[k]) || 'sky')}<b>${sky.length ? sky.join(', ') : 'Ясная погода'}</b></button><button data-do="trials">${icon('ok')}<b>Испытания</b></button></div>`;
    return `<div class="pass"><header><b>Посадочный талон</b><em>GM 215 место <s>14C</s><u>1A</u></em><span>Board 121.5</span></header>
      <div class="modes">${tab(false, 'Рейс 215')}${tab(true, OPEN ? 'Свободный мир' : 'Полёты')}</div>
      <div class="pane">${c.free ? free : job}</div>
      <div class="more"><button data-do="hangar">${icon('plane')}<b>${FLEET[c.kind].n}</b></button><button data-do="awards" data-hot="" class="aw">${Purse.coin}<b>Награды</b></button><button data-do="saves">${icon('disk')}<b>Сохранения</b></button><button data-do="set">${icon('gear')}<b>Настройки</b></button></div></div>
      <button class="stub" data-do="go"><span>${c.free ? OPEN ? 'Вся долина открыта' : 'Рейсы и свободный полёт' : 'Пилоты без&nbsp;сознания'}</span><b>${c.free && c.here ? 'Дальше' : 'Играть'}</b><i></i></button>`;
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
      )}</div></div>${sw('fps', 'Показывать FPS')}<button data-do="speed:run">Проверить скорость</button></div><div>${sw('real', 'Настоящий полёт<br><small>Вес, инерция и срыв</small>')}${sw('pull', 'Ручка на себя: вверх')}${sw('talk', 'Голоса')}${sw('buzz', 'Вибрация')}<div class="pick"><span>Язык</span><div>${[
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
