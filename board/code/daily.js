/* Board 121.5 — daily.js: Daily — рейс дня. Каждый день новый: груз, города, самолёт, погода и цель.
   Считается по дате прямо в телефоне, интернет не нужен. Пропустил день — ничего не теряешь */
'use strict';

/* название, что случилось, на чём летим */
const DAILY = [
  ['Школьная экскурсия', 'Третий класс впервые увидит горы сверху', 'liner'],
  ['Цветы к празднику', 'Полный багажник тюльпанов. Довези свежими', 'cargo'],
  ['Оркестр в полёте', 'Скрипачи репетируют прямо в салоне', 'liner'],
  ['Книги для библиотеки', 'Там уже ждут новые сказки', 'prop'],
  ['Футбольная команда', 'Вечером у них финал', 'liner'],
  ['Повара на конкурс', 'Они везут огромный торт', 'liner'],
  ['Астрономы', 'Учёные летят смотреть на звёзды', 'biz'],
  ['Врачи спешат', 'Их ждут в больнице', 'biz'],
  ['Почта большого города', 'Сто мешков писем и посылок', 'cargo'],
  ['Свадьба', 'Жених, невеста и все гости на одном борту', 'giant'],
  ['Театр на гастролях', 'Декорации едва влезли в багажник', 'cargo'],
  ['Домой на выходные', 'Все соскучились по дому', 'liner'],
  ['Северный чай', 'Ящики с горным чаем для всей страны', 'prop'],
  ['Новые игрушки', 'Их ждут во всех магазинах', 'cargo'],
  ['Большая семья', 'Бабушка, дедушка и девять внуков', 'liner'],
  ['Киногруппа', 'Режиссёр просит сесть красиво', 'giant']
];

const Daily = {
  /* номер дня по часам телефона */
  day() {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  },
  /* рейс в том же виде, что и задания: по нему считается награда */
  get(day) {
    const D = day === undefined ? this.day() : day;
    if (this.D === D) return this.T;
    const r = (n) => {
        const s = Math.sin(D * 12.9898 + n * 78.233) * 43758.5453;
        return s - Math.floor(s);
      },
      /* семь — взаимно просто с шестнадцатью: названия не повторяются шестнадцать дней */
      [n, t, kind] = DAILY[(D * 7) % DAILY.length],
      from = Math.floor(r(1) * 4),
      far = r(2) < 0.7,
      to = far ? (from + 1 + Math.floor(r(3) * 3)) % 4 : 's',
      w = {},
      e = r(4);
    if (e > 0.85) w.night = true;
    else if (e > 0.62) w.dusk = true;
    if (r(5) > 0.72) w.wind = true;
    if (!w.night && r(6) > 0.84) w[from === 3 || to === 3 ? 'fog' : 'rain'] = true;
    const goal = ['land', 'soft', 'axis', 'land'][Math.floor(r(7) * 4)],
      pay = (far ? 260 : 160) + (w.night ? 40 : 0) + (w.wind ? 30 : 0) + (goal === 'land' ? 0 : 40);
    this.D = D;
    this.T = [n, t, from, to, 'run', FLEET[kind] ? kind : 'liner', w, '', goal, pay];
    return this.T;
  },
  won(c) {
    return !!c.daily && c.daily.d === this.day();
  },
  win(c) {
    if (!this.won(c)) c.daily = { d: this.day(), n: ((c.daily && c.daily.n) || 0) + 1 };
  },
  /* кнопка на главном экране. Появляется вместе с окном «Рейс» */
  button(c) {
    if (Pages.gate(c, 'fly')) return '';
    const T = this.get(),
      ok = this.won(c);
    return `<button class="day${ok ? ' ok' : ''}" data-do="daily"><span><small>Рейс дня</small><b>${T[0]}</b></span>${ok ? icon('ok') : `<em>${Purse.coin}${T[9]}</em>`}</button>`;
  },
  /* карточка перед вылетом */
  card(c) {
    const T = this.get(),
      W = Object.keys(T[6]).map((k) => TROUBLE[k]),
      n = (c.daily && c.daily.n) || 0;
    return `<p class="when">Рейс дня</p><h2 class="rh">${T[0]}</h2><p class="word">${T[1]}</p><ul class="rep"><li><span>Маршрут</span><b><bdi>${REGIONS[T[2]].n}</bdi> – <bdi>${T[3] === 's' ? 'Южный' : REGIONS[T[3]].n}</bdi></b></li><li><span>Самолёт</span><b>${FLEET[T[5]].n}</b></li><li><span>Погода</span><b>${W.length ? W.join(', ') : 'Ясно'}</b></li><li><span>Награда</span><b>${Purse.coin} ${this.won(c) ? Math.round(T[9] / 3) : T[9]}</b></li></ul><p class="word">Цель: <b>${GOALS[T[8]][0]}</b></p><p class="when">${this.won(c) ? 'Сегодня уже выполнен. Завтра будет новый' : n ? `Выполнено рейсов дня: ${n}` : 'Каждый день новый рейс'}</p><div class="row"><button data-do="leg:done">В меню</button><button class="go" data-do="daily:go">Лететь</button></div>`;
  }
};
