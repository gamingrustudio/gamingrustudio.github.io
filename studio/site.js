'use strict';
const $ = (s) => document.querySelector(s);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const SITE = 'https://gamingrustudio.github.io/studio/';

/* ---------- Головоломка на первом экране ---------- */
class Puzzle {
  static SHAPES = [
    [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 1], [1, 0], [1, 1], [2, 0]],
    [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1], [2, 0]]
  ];

  constructor() {
    this.board = $('#board'); this.tray = $('#tray'); this.say = $('#say'); this.next = $('#next'); this.task = $('#task');
    this.next.addEventListener('click', () => (this.done ? this.start() : this.answer()));
    this.start(true);
  }

  lines(cells, shape, r, c) {
    const own = new Set();
    for (const [y, x] of shape) { const i = (r + y) * 8 + c + x; if (r + y > 5 || c + x > 7 || cells[i] >= 0) return -1; own.add(i); }
    let n = 0;
    for (let y = 0; y < 6; y++) { let full = true; for (let x = 0; x < 8; x++) full = full && (cells[y * 8 + x] >= 0 || own.has(y * 8 + x)); n += full; }
    return n;
  }

  build() {
    const rnd = (n) => Math.floor(Math.random() * n);
    for (;;) {
      const S = Puzzle.SHAPES, order = S.map((_, i) => i).sort(() => Math.random() - 0.5), good = S[order[0]];
      const h = Math.max(...good.map((p) => p[0])) + 1, w = Math.max(...good.map((p) => p[1])) + 1, r = 6 - h - rnd(2), c = rnd(9 - w);
      const cells = Array(48).fill(-1);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
        const mine = good.some((p) => p[0] + r === y && p[1] + c === x), row = y >= r && y < r + h;
        if (!mine && (row || (y > 1 && Math.random() < 0.5))) cells[y * 8 + x] = rnd(6);
      }
      for (let y = 0; y < 6; y++) if (y < r || y >= r + h) cells[y * 8 + rnd(8)] = -1;
      const tray = order.slice(0, 3).sort(() => Math.random() - 0.5).map((i, k) => ({ shape: S[i], color: (k * 2 + rnd(2)) % 6 }));
      let best = 0;
      for (const t of tray) for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if (this.lines(cells, t.shape, y, x) >= h) best++;
      if (best === 1) return { cells, set: tray, r, c, h, i: tray.findIndex((t) => t.shape === good) };
    }
  }

  start(first) {
    Object.assign(this, this.build()); this.done = false; this.busy = false;
    this.task.textContent = (first ? 'Мы делаем бесплатные игры для телефона. ' : '') + `Перетащи фигуру так, чтобы сгорели ${this.h === 2 ? 'два' : 'три'} ряда.`;
    this.say.textContent = 'Подходит только одна фигура'; this.next.textContent = 'Показать ответ';
    $('#to-game').hidden = true;
    this.board.replaceChildren(...this.cells.map((v, i) => { const e = make('i', v >= 0 ? `b c${v} drop` : ''); e.style.setProperty('--w', `${(5 - Math.floor(i / 8)) * 0.07 + (i % 8) * 0.02}s`); return e; }));
    this.tray.replaceChildren(...this.buttons());
  }

  buttons() {
    return this.set.map((p, i) => {
      const b = make('button', 'piece'); b.type = 'button'; b.setAttribute('aria-label', `Фигура ${i + 1}`); b.append(this.draw(p, 22, 2, 'span'));
      b.addEventListener('pointerdown', (e) => this.lift(e, i, b)); return b;
    });
  }

  draw(p, size, gap, tag) {
    const h = Math.max(...p.shape.map((q) => q[0])) + 1, w = Math.max(...p.shape.map((q) => q[1])) + 1, box = make(tag);
    box.style.gridTemplate = `repeat(${h}, ${size}px) / repeat(${w}, ${size}px)`; box.style.gap = `${gap}px`;
    p.shape.forEach(([y, x]) => { const e = make('i', `b c${p.color}`); e.style.gridArea = `${y + 1} / ${x + 1}`; box.append(e); });
    return box;
  }

  lift(e, i, el) {
    if (this.busy || this.done || e.button > 0) return;
    e.preventDefault(); this.busy = true; el.setPointerCapture(e.pointerId); el.classList.add('lift');
    const p = this.set[i], a = this.board.children[0].getBoundingClientRect(), b = this.board.children[1].getBoundingClientRect(), step = b.left - a.left;
    const fly = this.draw(p, a.width, step - a.width, 'div'); fly.className = 'fly'; document.body.append(fly);
    const W = fly.offsetWidth, H = fly.offsetHeight; let spot = null;
    const move = (ev) => {
      const x = ev.clientX - W / 2, y = ev.clientY - H - (ev.pointerType === 'mouse' ? -H / 2 : 34); fly.style.transform = `translate(${x}px, ${y}px)`;
      const o = this.board.children[0].getBoundingClientRect(), c = Math.round((x - o.left) / step), r = Math.round((y - o.top) / step);
      spot = r >= 0 && c >= 0 && this.lines(this.cells, p.shape, r, c) >= 0 ? [r, c] : null; this.ghost(p, spot);
    };
    const end = (ev) => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
      fly.remove(); this.ghost(p, null); el.classList.remove('lift'); this.busy = false;
      if (spot && ev.type === 'pointerup') this.place(i, ...spot);
    };
    move(e); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  ghost(p, spot) {
    this.board.querySelectorAll('.ghost').forEach((e) => { e.className = ''; });
    if (spot) p.shape.forEach(([y, x]) => { this.board.children[(spot[0] + y) * 8 + spot[1] + x].className = `ghost c${p.color}`; });
  }

  place(i, r, c, hint) {
    const p = this.set[i], n = this.lines(this.cells, p.shape, r, c), at = p.shape.map(([y, x]) => (r + y) * 8 + c + x), el = this.tray.children[i];
    at.forEach((k) => { this.board.children[k].className = `b c${p.color}`; }); el.classList.add('used');
    if (n < this.h) {
      this.busy = true; this.say.textContent = n ? `Сгорит только один ряд. Нужно ${this.h}` : 'Ни один ряд не сгорит. Попробуй ещё';
      if (n > 1) this.say.textContent = `Сгорят только два ряда. Нужно ${this.h}`;
      setTimeout(() => { at.forEach((k) => { this.board.children[k].className = ''; }); el.classList.remove('used'); this.busy = false; }, 800);
      return;
    }
    this.done = true; at.forEach((k) => { this.cells[k] = p.color; });
    for (let y = 0; y < 6; y++) if (this.cells.slice(y * 8, y * 8 + 8).every((v) => v >= 0)) for (let x = 0; x < 8; x++) { const e = this.board.children[y * 8 + x]; e.classList.remove('drop'); e.style.setProperty('--w', `${0.12 + x * 0.045}s`); e.classList.add('burn'); }
    if (!hint) card.give('puzzle');
    this.say.textContent = 'Чисто! В Put Block такая загадка есть на каждый день'; $('#to-game').hidden = false; this.next.textContent = 'Ещё загадка';
    if (navigator.vibrate) navigator.vibrate(30);
  }

  answer() { if (!this.busy) this.place(this.i, this.r, this.c, true); }
}

/* ---------- Карта с ползунком ---------- */
const AGES = [
  [4, -4999, 'Первые деревни и поля', 'Весь мир'], [5, -3099, 'Объединение Египта', 'Африка'],
  [33, -2559, 'Строится пирамида Хеопса', 'Африка'], [6, -1791, 'Хаммурапи становится царём Вавилона', 'Ближний Восток'],
  [7, -1273, 'Битва при Кадеше', 'Ближний Восток'], [34, -752, 'По легенде, основан Рим', 'Европа'],
  [8, -489, 'Греки и персы сходятся при Марафоне', 'Европа'], [9, -333, 'Александр идёт на Персию', 'Азия'],
  [10, -217, 'Цинь Шихуанди уже объединил Китай', 'Азия'], [35, -43, 'Убийство Юлия Цезаря', 'Европа'],
  [11, 9, 'Ван Ман захватывает трон Китая', 'Азия'], [12, 117, 'Рим больше, чем когда-либо', 'Весь мир'],
  [13, 260, 'Китай разделён на три царства', 'Азия'], [36, 330, 'Константинополь становится столицей', 'Европа'],
  [14, 476, 'Падение Западной Римской империи', 'Европа'], [37, 527, 'Юстиниан становится императором', 'Европа'],
  [15, 632, 'Начало Арабского халифата', 'Ближний Восток'], [38, 732, 'Битва при Пуатье', 'Европа'],
  [16, 800, 'Карл Великий становится императором', 'Европа'], [0, 1000, 'Викинги плывут в Америку', 'Атлантика'],
  [39, 1066, 'Битва при Гастингсе', 'Европа'], [40, 1187, 'Саладин берёт Иерусалим', 'Ближний Восток'],
  [17, 1206, 'Чингисхан объединил степь', 'Азия'], [41, 1242, 'Ледовое побоище', 'Европа'],
  [1, 1300, 'Мали богатеет на торговле золотом', 'Африка'], [42, 1337, 'Начало Столетней войны', 'Европа'],
  [18, 1402, 'Маори уже обжили Новую Зеландию', 'Океания'], [19, 1453, 'Осада Константинополя', 'Европа'],
  [2, 1500, 'Корабли уже плывут к новым землям', 'Весь мир'], [43, 1526, 'Бабур основывает державу Моголов', 'Азия'],
  [20, 1600, 'Битва при Сэкигахаре', 'Азия'], [44, 1618, 'Начало Тридцатилетней войны', 'Европа'],
  [21, 1700, 'Осей Туту собирает державу Ашанти', 'Африка'], [3, 1756, 'Британия и Франция воюют за Америку', 'Северная Америка'],
  [22, 1789, 'Французская революция', 'Европа'], [23, 1812, 'Наполеон идёт на Москву', 'Европа'],
  [45, 1830, 'Распадается Великая Колумбия', 'Южная Америка'], [24, 1861, 'Гражданская война в США', 'Северная Америка'],
  [46, 1871, 'Создание Германской империи', 'Европа'], [25, 1904, 'Русско-японская война', 'Азия'],
  [26, 1914, 'Начало Первой мировой войны', 'Весь мир'], [27, 1922, 'Создание СССР', 'Евразия'],
  [28, 1939, 'Начало Второй мировой войны', 'Весь мир'], [29, 1949, 'Создана Китайская Народная Республика', 'Азия'],
  [47, 1962, 'Карибский кризис', 'Северная Америка'], [30, 1991, 'Распад Советского Союза', 'Евразия'],
  [48, 2008, 'Мировой финансовый кризис', 'Весь мир'], [31, 2026, 'Фактическая карта', 'Весь мир'],
  [32, 2026, 'Юридическая карта', 'Весь мир']
];
const ageName = (y) => (y < 0 ? `${1 - y} год до н. э.` : `${y} год`);
function atlas() {
  const box = $('#maps'), range = $('#years'), seen = new Set(), got = new Map(); let now = null, want = +range.value;
  const load = (k) => {
    if (!AGES[k]) return null;
    if (!got.has(k)) { const m = make('img'); m.width = 960; m.height = 540; m.alt = ''; m.src = `img/y/${AGES[k][0]}.webp?2`; got.set(k, m.decode().then(() => m, () => { got.delete(k); return null; })); }
    return got.get(k);
  };
  const show = async (k) => {
    const m = await load(k);
    if (!m || k !== want || m === now) return;
    m.className = ''; m.alt = `Карта: ${AGES[k][3]}, ${ageName(AGES[k][1])}`; box.append(m); void m.offsetWidth; m.className = 'on';
    const old = now; now = m; if (old) setTimeout(() => { if (old !== now) old.remove(); }, 500);
    load(k + 1); load(k - 1);
  };
  const turn = () => {
    const k = want = +range.value, [, y, fact, place] = AGES[k]; seen.add(k); if (seen.size === 6) card.give('map');
    $('#year').textContent = ageName(y); $('#fact').textContent = fact; $('#place').textContent = place; range.setAttribute('aria-valuetext', ageName(y));
    $('#back').disabled = !k; $('#fore').disabled = k === AGES.length - 1; show(k);
  };
  range.addEventListener('input', turn);
  for (const [id, d] of [['#back', -1], ['#fore', 1]]) $(id).addEventListener('click', () => { range.value = +range.value + d; turn(); });
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); show(want); } }, { rootMargin: '600px' }).observe(box);
}

/* ---------- Слово, которое возвращает цвет ---------- */
function word() {
  const W = 'ЛОДКА', slots = $('#slots'), tiles = $('#tiles'), say = $('#word-say'); let n = 0;
  slots.append(...[...W].map(() => make('b')));
  tiles.append(...[...'КАЛДО'].map((ch) => {
    const b = make('button', '', ch); b.type = 'button';
    b.addEventListener('click', () => {
      if (ch !== W[n]) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say.textContent = n ? 'Не эта буква' : 'Она плавает. Попробуй другую букву'; return; }
      slots.children[n].textContent = ch; slots.children[n].className = 'in'; b.classList.add('gone'); n++;
      if (n === W.length) card.give('word');
      $('#grey').style.opacity = String(1 - n / W.length); say.textContent = n === W.length ? 'Цвет вернулся! В игре так оживает каждое место' : 'Верно, дальше';
    });
    return b;
  }));
}

/* ---------- Видео: пока не вышло, карточка ведёт на канал ---------- */
function reel() {
  const list = [['QBoNZyXBFDs', 'v-word', 'Word Hail: верни фото цвет', 0, ''], ['GkRI_fv3U5g', 'v-put', 'Put Block: спаси партию одним ходом', Date.UTC(2026, 11, 25, 13, 5), 'Выйдет 25 декабря'], ['zRf6lUwR_ro', 'v-era', 'Era of Provinces: ты бы спрятал принца?', Date.UTC(2026, 11, 26, 13, 5), 'Выйдет 26 декабря']];
  $('#reel').append(...list.map(([id, pic, name, at, soon]) => {
    const out = Date.now() >= at, a = make('a'), m = make('img');
    a.href = out ? `https://www.youtube.com/watch?v=${id}` : 'https://www.youtube.com/@gamingru_studio'; a.target = '_blank'; a.rel = 'noopener';
    m.src = `img/${pic}.webp`; m.width = 540; m.height = 960; m.alt = ''; m.loading = 'lazy';
    const t = make('span', '', name); t.append(make('small', '', out ? 'Смотреть на YouTube' : soon)); a.append(m, t); return a;
  }));
}

/* ---------- Окна, форма, поделиться ---------- */
function dialogs() {
  const GAMES = { put: ['Put Block', ''], era: ['Era of Provinces', 'era/'], word: ['Word Hail', 'slova/'], snake: ['Snake: Glade Masters', 'zmeika/'], board: ['Board 121.5', 'board/'] };
  const show = (d) => (d.showModal ? d.showModal() : d.setAttribute('open', ''));
  /* модель телефона помогает чинить ошибки, форма об этом предупреждает */
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => {
    document.querySelectorAll('[data-form]').forEach((a) => { a.href += `&device=${encodeURIComponent(`${v.model || ''} ${v.platform} ${v.platformVersion}`.trim().slice(0, 60))}`; });
  }).catch(() => {});
  /* внутри установленной игры или Telegram меню браузера нет: даём ссылку для Chrome */
  const inside = ['standalone', 'fullscreen', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches) || !!window.TelegramWebviewProxy || /Telegram/i.test(navigator.userAgent); let link = '';
  $('#in-app').hidden = $('#in-copy').hidden = !inside; $('#in-go').hidden = inside;
  $('#in-copy').addEventListener('click', async (e) => { const b = e.currentTarget; b.textContent = (await copy(link)) ? 'Скопировано! Вставь в Chrome' : link.replace('https://', ''); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-install],[data-close]');
    if (e.target.nodeName === 'DIALOG') { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) e.target.close(); }
    if (!t) return;
    if (t.dataset.install) { const [n, path] = GAMES[t.dataset.install]; $('#in-title').textContent = `Установить ${n}`; link = `https://gamingrustudio.github.io/${path}`; $('#in-go').href = `${link || ''}${path ? '' : 'index.html'}?install`; $('#in-copy').textContent = 'Скопировать ссылку'; show($('#install')); }
    else t.closest('dialog').close();
  });
  $('#share').addEventListener('click', async (e) => {
    const s = e.currentTarget.querySelector('span');
    if (navigator.share) { try { await navigator.share({ title: 'Gamingru Studio', text: 'Бесплатные игры для телефона', url: SITE }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    s.textContent = (await copy(SITE)) ? 'Ссылка скопирована' : SITE;
  });
}
async function copy(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const a = make('textarea'); a.value = t; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { ok = false; } a.remove(); return ok;
  }
}

/* ---------- Карточка игрока: живёт только в этом телефоне ---------- */
class Card {
  constructor() {
    this.d = { nick: '', color: 4, got: [] };
    try { const v = JSON.parse(localStorage.getItem('studio.card')) || {}; if (typeof v.nick === 'string') this.d.nick = v.nick.slice(0, 14); if (v.color >= 0 && v.color < 6) this.d.color = Math.floor(v.color); if (Array.isArray(v.got)) this.d.got = ['puzzle', 'map', 'word', 'sky'].filter((b) => v.got.includes(b)); } catch (e) { /* память закрыта: карточка проживёт до закрытия страницы */ }
    const nick = $('#nick'); nick.value = this.d.nick;
    nick.addEventListener('input', () => { this.d.nick = nick.value.trim(); this.save(); });
    $('#card-form').addEventListener('submit', (e) => { e.preventDefault(); nick.blur(); });
    $('#colors').append(...['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Фиолетовый'].map((name, i) => {
      const b = make('button', `b c${i}`); b.type = 'button'; b.setAttribute('aria-label', name); b.addEventListener('click', () => { this.d.color = i; this.save(); }); return b;
    }));
    this.paint();
  }

  give(id) { if (!this.d.got.includes(id)) { this.d.got.push(id); this.save(); } }

  save() { try { localStorage.setItem('studio.card', JSON.stringify(this.d)); } catch (e) { /* память закрыта */ } this.paint(); }

  paint() {
    $('#player').className = `card c${this.d.color}`; $('#card-nick').textContent = this.d.nick || 'Игрок';
    $('#card-sum').textContent = this.d.got.length === 4 ? 'Все значки собраны!' : `Значков: ${this.d.got.length} из 4`;
    document.querySelectorAll('#badges li').forEach((li) => li.classList.toggle('on', this.d.got.includes(li.dataset.b)));
    [...$('#colors').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === this.d.color)));
  }
}

/* ---------- Board 121.5: один и тот же вид днём, на закате и ночью ---------- */
function sky() {
  $('#times').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $('#view').dataset.time = b.dataset.t;
    if (b.dataset.t === 'night') card.give('sky');
    [...$('#times').children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
}

/* ---------- Новости: сверху по одной свежей от каждой игры, остальное под кнопкой ---------- */
function news() {
  const box = $('#news'), seen = new Set(), old = make('div', 'old');
  box.querySelectorAll('article').forEach((a) => { if (seen.has(a.className)) old.append(a); else seen.add(a.className); });
  if (!old.children.length) return;
  const d = make('details'), s = make('summary', 'btn', 'Прошлые обновления');
  d.append(s, old); box.append(d);
}

const card = new Card();
new Puzzle(); atlas(); word(); reel(); sky(); news(); dialogs();
