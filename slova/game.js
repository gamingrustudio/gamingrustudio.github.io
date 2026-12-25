/* Word Hail — game.js: Photo (снимок), Dialog (окна), App (экраны и ход игры) */
'use strict';

const PRICE = { hint: 25, star: 40, hail: 90, level: 10, free: 5, day: 30 };
/* все уровни мест подряд: номер уровня не меняется, когда добавляются новые места */
const ALL = PLACES.flatMap((p, k) => p.levels.map((l, j) => ({ l, p, j, k })));
const startOf = (p) => ALL.findIndex((x) => x.p === p);
/* уровни без места: «Уровень дня» и «Без конца» складываются из одного списка */
const POOL = POOL_TEXT.split(' ');
const poolLevel = (n) => {
  const w = POOL[((n % POOL.length) + POOL.length) % POOL.length], l = w.split('').sort().join(''), fits = (x) => { let s = l; for (const c of x) { const i = s.indexOf(c); if (i < 0) return false; s = s.slice(0, i) + s.slice(i + 1); } return true; };
  return { w, l, c: 'Слово из всех букв', k: (poolLevel.K || (poolLevel.K = KNOWN_TEXT.split(' '))).filter(fits).join(' '), s: [50, 45, 60, 60] };
};
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const ICON = { photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4 3 2 4-4 5 5"/>', loud: '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16.500 8a5 5 0 0 1 0 8"/>', note: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="17.500" cy="16" r="2.500" fill="currentColor"/>', buzz: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.500 8v8M19.500 8v8"/>', talk: '<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l1.4 3 3.1.4-2.3 2.2.6 3.2-2.8-1.6-2.8 1.6.6-3.2-2.3-2.2 3.1-.4z"/>', bulb: '<path d="M9 17.5h6M10 20.5h4M8.8 14.5a6 6 0 1 1 6.4 0c-.5.5-.7 1-.7 1.7h-5c0-.7-.2-1.2-.7-1.7z"/>',
  hail: '<circle cx="7" cy="15" r="2.6"/><circle cx="13.5" cy="19" r="2.6"/><circle cx="18" cy="11.5" r="2.6"/><path d="M9.5 9.5L12 4M15 13.5l3-7M20 6l1-2.5"/>', jar: '<path d="M8 4h8M9 4v3.5C6.5 8.5 6 10 6 12v5.5A2.5 2.5 0 0 0 8.5 20h7a2.5 2.5 0 0 0 2.5-2.5V12c0-2-.5-3.5-3-4.5V4M6 13h12"/>',
  tiles: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  book: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10.5M9 8.5h6"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.6l6.1-.8z"/>', cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.5 3.4 5M17 6h3c0 3-1 4.5-3.4 5M12 14v3.5M8.5 20.5h7M10 17.5h4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const pic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
/* в словаре «ё» записана как «е», на экране возвращаем */
const yo = (w) => YO[w] || w;
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return `${n} ${m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c}`; };

/* цвет букв у каждого места свой, под снимок */
const ACCENT = { lake: '#2b74cf', town: '#c4512f', port: '#1583a3', winter: '#3a62c9', farm: '#3a8f3a', autumn: '#c9630f', library: '#9b5722', island: '#0b8f94', castle: '#7650c2', oasis: '#c77410', station: '#b53c38', japan: '#d14b80', kitchen: '#c05a1f', jungle: '#23874a', camp: '#4a55cf', attic: '#9a632b', study: '#7a48c4', music: '#b93557', school: '#1f7f5f', workshop: '#a8662a', garden: '#3f8f35', circus: '#c2374a', market: '#c76a12', sea: '#0f86a8', savanna: '#b9791a', arctic: '#3f74cc', ski: '#3568b8', garage: '#5b6f86', airfield: '#3d7fc0', bakery: '#c4567c', build: '#cf7a10', theatre: '#a92c3e', space: '#4a5fc8', deck: '#8f5a2a', post: '#9a5b2e', gym: '#2f7fc4', nursery: '#d2622c', pond: '#3c8a4d', forge: '#b5522a', cafe: '#a8672c' };
const SKIN_COLOR = { wood: '#c26a00', stone: '#4d5b6b', china: '#1463d8', jade: '#0b8a5c', night: '#7a3fd6' };

/* Снимок на весь экран: чёрно-белый слой, цветные пятна прошлых уровней и цвет, который растёт от слов */
class Photo {
  static html(place, open, all) { const full = open >= place.levels.length; return `<div class="pic" data-cx="50">${full && all !== 0 ? '' : `<img class="bw" src="${place.img}" alt="">`}${open && !(full && all !== 0) ? `<img class="col" src="${place.img}" alt="" style="${this.mask(place.levels.slice(0, open))}">` : ''}<img class="all" src="${place.img}" alt="" style="opacity:${full && all !== 0 ? 1 : all || 0}"></div>`; }
  static mask(L) { const m = L.map((l) => `radial-gradient(ellipse ${l.s[2]}% ${l.s[3]}% at ${l.s[0]}% ${l.s[1]}%, #000 45%, transparent 100%)`).join(','); return `-webkit-mask-image:${m};mask-image:${m}`; }
  /* снимок закрывает экран целиком, предмет уровня остаётся в кадре */
  static fit(el, x, y) { const p = el && el.querySelector('.pic'); if (!p) return; if (x !== undefined) p.dataset.cx = x; const W = el.clientWidth, H = el.clientHeight, z = y === undefined ? 1 : 1.35, h = Math.max(H, W * 4 / 3) * z, w = h * 0.75, top = y === undefined ? (H - h) / 2 : Math.min(0, Math.max(H - h, H * 0.27 - h * y / 100)); Object.assign(p.style, { width: w + 'px', height: h + 'px', top: top + 'px', left: Math.min(0, Math.max(W - w, W / 2 - w * p.dataset.cx / 100)) + 'px' }); }
  static bloom(el, l, img) { const im = document.createElement('img'); im.className = 'col bloom'; im.alt = ''; im.src = img; im.style.cssText = this.mask([l]); el.querySelector('.pic').append(im); }
}

class Dialog {
  constructor(root) { this.root = root; this.el = null; }
  open(title, html, on) {
    this.close(); const d = this.el = document.createElement('div'); d.className = 'veil';
    d.innerHTML = `<div class="dlg" role="dialog" aria-label="${title}"><header><h2>${title}</h2><button class="round" data-x aria-label="Закрыть">${pic('x')}</button></header><div class="body">${html}</div></div>`;
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) return this.close(); const b = e.target.closest('[data-do]'); if (b && on) on(b.dataset.do, b); }); this.root.append(d);
  }
  close() { if (this.el) { this.el.remove(); this.el = null; return true; } return false; }
}

class App {
  constructor(el) {
    this.el = el; this.store = new Store(); this.d = this.store.d; this.sound = new Sound(this.store); this.haptic = new Haptic(this.store); this.ads = new AdManager(); this.dlg = new Dialog(el); this.screen = '';
    /* кнопка «Назад»: одна запись-сторож сверху. Закрыть окно, потом выйти в меню, и только из меню — из игры */
    const guard = () => history.pushState({ s: 'guard' }, ''); if (!history.state || history.state.s !== 'guard') guard();
    window.addEventListener('popstate', () => { if (this.dlg.close()) guard(); else if (this.screen !== 'menu') { this.menu(); guard(); } else history.back(); });
    window.addEventListener('resize', () => { Photo.fit(this.$('.photo')); this.size(); });
    /* музыка начинается с первого касания: раньше браузер не разрешает */
    document.addEventListener('pointerdown', () => { this.sound.ctx(); this.sound.music(true); }, { once: true }); this.menu();
  }
  coins() { return `<span class="coins">${pic('coin')}<b data-n="${this.d.coins}">${this.d.coins}</b></span>`; }
  /* «островок»: сверху раскрывается капсула с новой наградой, каждая показывается один раз */
  isle() {
    const d = this.d, a = AWARDS.find((x) => x.ok(d) && !d.got[x.id] && !d.told[x.id]); if (!a || this.el.querySelector('.isle')) return; d.told[a.id] = 1; this.store.save();
    const e = document.createElement('div'); e.className = 'isle'; e.setAttribute('role', 'status'); e.innerHTML = `${pic('cup')}<span><b>${a.n}</b>Забери награду в меню: +${a.c}</span>`; this.el.append(e); setTimeout(() => { e.classList.add('off'); setTimeout(() => e.remove(), 300); }, 3000);
  }
  get N() { return ALL.length; }
  /* уровень, на котором остановились */
  get next() { return this.d.now && !this.d.done[this.d.now.i] ? this.d.now.i : Math.min(this.d.open, this.N - 1); }
  /* место, где игрок сейчас, и сколько цвета уже вернулось в каждое */
  get place() { return ALL[this.next].p; }
  lit(p) { return Math.max(0, Math.min(p.levels.length, this.d.open - startOf(p))); }
  get dayReady() { return today() > this.d.day; }
  color(p) { return SKIN_COLOR[this.d.skin] || ACCENT[p.id] || '#2b74cf'; }
  draw(name, html, p) { if (this.ring) { this.ring.gone(); this.ring = null; } this.screen = name; clearInterval(this.tick); clearTimeout(this.endT); clearTimeout(this.msgT); this.el.querySelector('.screen')?.remove(); const s = document.createElement('section'); s.className = 'screen s-' + name; s.innerHTML = html; if (p) s.style.setProperty('--ac', this.color(p)); this.el.prepend(s); Photo.fit(s.querySelector('.photo')); return s; }
  $(q) { return this.el.querySelector('.screen ' + q); }

  /* ---------- Меню ---------- */
  menu() {
    this.dlg.close(); const all = this.d.open >= this.N, gold = AWARDS.filter((a) => a.ok(this.d) && !this.d.got[a.id]).length, p = this.place, n = this.store.book.size;
    const s = this.draw('menu', `<div class="photo">${Photo.html(p, p.levels.length)}</div><div class="m-top">${this.coins()}</div>
      <h1 class="logo" aria-label="Word Hail"><span>Word</span><b>${[...'HAIL'].map((c, i) => `<i style="--n:${i}">${c}</i>`).join('')}</b></h1><button class="m-book" data-go="book">${pic('book')}<span><b>${rankOf(n).name}</b>${n ? `Собрано ${plural(n, 'слово', 'слова', 'слов')}` : `${Dictionary.size.toLocaleString('ru')} слов внутри`}</span></button>
      <div class="m-low"><button class="btn" data-go="play">${all ? 'Все места' : `Уровень ${this.next + 1}`}<small>${all ? 'Снимки ожили' : p.name}</small></button><div class="pair"><button class="btn plain" data-go="day">Уровень дня<small>${this.dayReady ? `+${this.dayGift()} монет` : 'Завтра новый'}</small>${this.dayReady ? '<i class="dot">1</i>' : ''}</button><button class="btn plain" data-go="free">Без конца<small>Уровень ${this.d.free + 1}</small></button></div><nav class="dock"><button data-go="map" class="prog" style="--p:${Math.round(100 * this.lit(p) / p.levels.length)}%">${pic('photo')}Места</button><button data-go="aw">${pic('cup')}Награды${gold ? `<i class="dot">${gold}</i>` : ''}</button><button data-go="skins">${pic('tiles')}Цвета${SKINS.some((x) => x.c && x.c <= this.d.coins && !this.d.skins[x.id]) ? '<i class="dot spot"></i>' : ''}</button><button data-go="set">${pic('gear')}Настройки</button></nav></div>`, p);
    s.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; this.sound.play('tap'); const k = b.dataset.go; if (k === 'play') all ? this.map() : this.play(this.next); else if (k === 'map') this.map(); else if (k === 'day') this.dayReady ? this.play(today() * 37, 'day') : this.dlg.open('Уровень дня', `<p>Сегодняшний уровень пройден. Новый появится завтра.</p><p>Дней подряд: ${this.d.days}. Чем длиннее цепочка, тем больше монет.</p>`); else if (k === 'free') this.play(this.d.free, 'free'); else if (k === 'aw') this.awards(); else if (k === 'book') this.notebook(); else if (k === 'skins') this.skins(); else this.settings(); });
  }
  /* подарок дня растёт, если заходить подряд */
  dayGift() { return PRICE.day + 5 * Math.min(6, today() - this.d.day === 1 ? this.d.days : 0); }

  /* ---------- Места ---------- */
  map() {
    const o = this.d.open, here = this.place;
    const card = (p) => { const a = startOf(p), n = this.lit(p), N = p.levels.length, shut = o < a; return `<article class="card ${shut ? 'shut' : ''} ${p === here ? 'open' : ''}" style="--ac:${this.color(p)}"><button class="c-pic" data-p="${p.id}" ${shut ? 'disabled' : ''}><img class="bw" loading="lazy" src="places/small/${p.id}.jpg" alt=""><img loading="lazy" src="places/small/${p.id}.jpg" alt="" style="clip-path:inset(0 ${100 - n * 100 / N}% 0 0)"><span><b>${p.name}</b><em>${shut ? pic('lock') : n >= N ? pic('check') + 'Ожил' : `${n} из ${N}`}</em></span></button>${shut ? '' : `<div class="c-lv">${p.levels.map((l, k) => { const i = a + k; return `<button data-i="${i}" class="${this.d.done[i] ? 'done' : i === o ? 'now' : ''}" ${i > o ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}${n >= N ? `<button class="look" data-v="${p.id}">${pic('eye')}Смотреть снимок</button>` : ''}</div>`}</article>`; };
    const s = this.draw('map', `<div class="bar"><button class="round" data-back aria-label="Назад">${pic('back')}</button><h2>Места</h2>${this.coins()}</div><div class="list">${PLACES.map(card).join('')}<p class="soon">Скоро будут новые места. А пока есть «Без конца» в меню.</p></div>`);
    const c = s.querySelectorAll('.card')[PLACES.indexOf(here)]; s.querySelector('.list').scrollTop = Math.max(0, c.offsetTop - 80);
    s.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) return this.menu(); const v = e.target.closest('[data-v]'), q = e.target.closest('[data-p]'), b = e.target.closest('[data-i]'); if (v) return this.view(PLACES.find((p) => p.id === v.dataset.v)); if (q) { this.sound.play('tap'); q.parentNode.classList.toggle('open'); } if (b) { this.sound.play('tap'); this.play(+b.dataset.i); } });
  }

  /* ---------- Уровень ---------- */
  /* сколько слов в кроссворде: первые уровни совсем короткие */
  static want(i) { return i < 2 ? 3 : i < 7 ? 4 : i < 16 ? 5 : i < 35 ? 6 : i < 80 ? 7 : 8; }
  /* mode: place — уровень места, day — уровень дня, free — без конца. У каждого своя недоигранная партия */
  play(i, mode) {
    this.mode = mode || 'place'; const own = this.mode === 'place', at = own ? ALL[i] : null, L = own ? at.l : poolLevel(i), p = own ? at.p : PLACES[((i % PLACES.length) + PLACES.length) % PLACES.length], n = this.d[this.slot]; this.i = i; this.at = at; this.p = p;
    const grid = Cross.make(L.k.split(' '), L.w, own ? App.want(i) : this.mode === 'day' ? 7 : 6, i * 3 + (own ? 1 : 2), 9, 7); this.R = new Round(L, n && n.i === i ? n : null, grid); this.star = false;
    const main = grid.words[0].c, side = (k, ic, t) => `<button class="side b-${k}" data-b="${k}" aria-label="${t}">${pic(ic)}<em>${PRICE[k] || ''}</em></button>`;
    const s = this.draw('game', `<div class="photo">${Photo.html(p, own ? at.j : 0, 0.15)}</div><div class="bar"><button class="round" data-back aria-label="Назад">${pic('back')}</button><div class="g-name"><b>${own ? `Уровень ${i + 1}` : this.mode === 'day' ? 'Уровень дня' : `Без конца ${i + 1}`}</b><span>${p.name}</span></div>${this.coins()}</div>
      <div class="clue"><i>?</i><p>${own ? L.c : 'Длинное слово складывается из всех букв'}</p></div>
      <div class="field"><div class="grid" style="--w:${grid.w};--h:${grid.h}">${Object.keys(grid.cells).map((k) => `<i data-k="${k}" class="${main.includes(+k) ? 'm' : ''}" style="grid-column:${k % grid.w + 1};grid-row:${Math.floor(k / grid.w) + 1}"></i>`).join('')}</div></div>
      <div class="word"></div><div class="pad"><div class="ring"></div>${side('hail', 'hail', 'Град: открыть пять букв')}${side('star', 'star', 'Звёздочка: любая буква')}${side('hint', 'bulb', 'Открыть одну букву')}<button class="side b-jar" data-b="jar" aria-label="Бонусные слова">${pic('jar')}<em></em></button></div>`, p);
    Photo.fit(s.querySelector('.photo'), L.s[0]); this.size();
    this.ring = new Ring(this.$('.ring'), { step: (k) => { this.sound.step(k); this.haptic.buzz(8); }, pick: (w, tap) => this.typing(w, tap), word: (w, sel) => this.word(w, sel) }); this.ring.set(L.l); this.ring.el.classList.add('hail');
    s.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) return this.menu(); const b = e.target.closest('[data-b]'); if (b) this.boost(b.dataset.b); });
    this.paint(); if (this.R.done) return this.end(); if (!this.d.seen.how && own) this.teach(); this.tick = setInterval(() => { if (this.R.streak && Date.now() - this.R.last > STREAK_MS) { this.R.streak = 0; this.streakLine(); } }, 1000);
  }
  get slot() { return { place: 'now', day: 'nowDay', free: 'nowFree' }[this.mode]; }
  /* клетка кроссворда такая, чтобы сетка влезла и по ширине, и по высоте */
  size() { const f = this.$('.field'); if (!f || this.screen !== 'game') return; const g = this.R.grid; f.firstChild.style.setProperty('--c', Math.floor(Math.min(46, (f.clientWidth - 20) / g.w, (f.clientHeight - 8) / g.h)) + 'px'); }
  /* первый уровень: рука сама показывает, как вести по буквам */
  teach() {
    const w = this.R.level.w, r = this.ring, idx = []; for (const c of w) idx.push(r.L.findIndex((x, k) => x === c && !idx.includes(k)));
    const h = document.createElement('div'); h.className = 'hand'; r.el.append(h); const P = () => idx.map((k) => r.P[k]); let stop = false;
    const loop = () => { if (stop || !h.isConnected) return; const p = P(); const a = h.animate(p.map((q) => ({ transform: `translate(${q[0]}px,${q[1]}px)`, opacity: 1 })).concat({ transform: `translate(${p[p.length - 1][0]}px,${p[p.length - 1][1]}px)`, opacity: 0 }), { duration: 2600, easing: 'ease-in-out' }); a.onfinish = () => setTimeout(loop, 700); }; setTimeout(loop, 900);
    r.el.addEventListener('pointerdown', () => { stop = true; h.remove(); }, { once: true });
  }
  typing(w, tap) { const e = this.$('.word'); if (!e) return; if (!w && this.msgOn) return; clearTimeout(this.msgT); this.msgOn = false; e.className = 'word' + (w ? ' now' : ''); e.innerHTML = w ? `<b>${w.toUpperCase().replace('*', '★')}</b>${tap && w.length > 1 ? '<small>Нажми последнюю букву ещё раз</small>' : ''}` : this.idle(); }
  idle() {
    const R = this.R; if (!R) return ''; if (R.streak >= 2 && !R.done) return `<em>Серия ${R.streak}${R.mul() > 1 ? `, очки ×${String(R.mul()).replace('.', ',')}` : ''}</em>`;
    if (R.done) return ''; if (!R.found.length) return `<em>${this.mode === 'place' && !this.i ? 'Веди пальцем: Д, О, М' : 'Веди пальцем по буквам'}</em>`; return R.left.length === 1 ? '<em>Осталось одно слово!</em>' : '';
  }
  streakLine() { this.msgOn = false; if (this.ring && !this.ring.sel.length) this.typing('', false); }
  say(t, c) { const e = this.$('.word'); if (!e) return; e.className = 'word ' + (c || ''); e.innerHTML = t; this.msgOn = true; clearTimeout(this.msgT); this.msgT = setTimeout(() => this.streakLine(), 1500); }
  word(raw, sel) {
    const R = this.R, x = R.submit(raw, Date.now()), S = this.sound, from = (sel || []).map((k) => this.ring.P[k].slice()); this.ring.clear();
    if (x.r === 'short') return; if (x.r === 'again') { S.play('no'); this.haptic.buzz(20); const o = R.grid.words.find((q) => q.w === x.w); if (o) this.flash(o.c); return this.say(`<em>«${yo(x.w)}» уже есть</em>`, 'shake'); }
    if (x.r === 'no') { S.play('no'); this.haptic.buzz([20, 40, 20]); return this.say(raw.includes('*') ? '<em>Со звёздочкой такого слова нет</em>' : `<em>Слова «${yo(x.w)}» у меня нет</em>`, 'shake'); }
    if (this.star) { this.star = false; this.ring.set(R.level.l); }
    const d = this.d, fresh = this.store.note(x.w), rk = rankOf(this.store.book.size), up = fresh && rk.from === this.store.book.size && rk.from; d.words++; d.long = Math.max(d.long, x.w.length); d.streak = Math.max(d.streak, R.streak); let c = 0; if (!x.cells) c += 1; if (x.rare) { d.rare++; c += 2; } if (x.w.length > 5) c += 3; if (up) c += 25; d.coins += c;
    if (x.cells) { S.play(x.main ? 'main' : 'good', R.streak); this.haptic.buzz(x.main ? [30, 60, 60] : 25); this.fly(x.w, from, x.cells); if (x.main && this.at) Photo.bloom(this.$('.photo'), this.at.l, this.p.img); } else { S.play(x.rare ? 'rare' : 'good', R.streak); this.haptic.buzz(25); this.fly(x.w, from, null); }
    x.more.forEach((w) => this.store.note(w));
    this.say(`<b>${yo(x.w).toUpperCase()}</b><small>${up ? `Новое звание: ${rk.name}, +25 монет` : x.cells ? `+${x.p}${x.mul > 1 ? `, серия ×${String(x.mul).replace('.', ',')}` : ''}` : x.rare ? 'редкое слово, +3 монеты' : 'бонусное слово, +1 монета'}</small>`, x.cells ? 'good' : 'good bonus'); this.keep(); this.paint(x.cells); if (x.won) this.end();
  }
  /* буквы летят из круга в клетки, а бонусное слово в банку */
  fly(w, from, cells) {
    const s = this.$('.photo'); if (!s || !from.length || !from[0]) return; const box = s.getBoundingClientRect(), r = this.ring.el.getBoundingClientRect(), jar = this.$('.b-jar').getBoundingClientRect();
    [...w].forEach((c, i) => { const f = from[Math.min(i, from.length - 1)], t = cells ? this.$(`.grid i[data-k="${cells[i]}"]`).getBoundingClientRect() : jar, e = document.createElement('div'); e.className = 'fly'; e.textContent = c.toUpperCase(); this.$('.pad').append(e); const p0 = this.$('.pad').getBoundingClientRect(), A = [r.left - p0.left + f[0], r.top - p0.top + f[1]], B = [t.left - p0.left + t.width / 2, t.top - p0.top + t.height / 2]; e.animate([{ transform: `translate(${A[0]}px,${A[1]}px) scale(1)` }, { transform: `translate(${B[0]}px,${B[1]}px) scale(${cells ? 0.8 : 0.3})`, opacity: cells ? 1 : 0.4 }], { duration: 300, delay: i * 35, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).onfinish = () => e.remove(); });
    if (!cells) { const j = this.$('.b-jar'); j.classList.remove('bump'); void j.offsetWidth; j.classList.add('bump'); }
  }
  flash(cells) { cells.forEach((k) => { const e = this.$(`.grid i[data-k="${k}"]`); e.classList.remove('again'); void e.offsetWidth; e.classList.add('again'); }); }
  keep() { this.d[this.slot] = this.R.save(this.i); this.store.save(); }
  paint(fresh) {
    const R = this.R, own = new Set(); R.grid.words.forEach((o) => { if (R.has(o.w)) o.c.forEach((k) => own.add(k)); });
    this.el.querySelectorAll('.grid i').forEach((e) => { const k = +e.dataset.k, on = own.has(k), op = R.open.has(k), was = e.textContent; if (op && !was) { const n = fresh ? fresh.indexOf(k) : -1; e.style.setProperty('--n', Math.max(0, n)); e.classList.add(fresh ? 'land' : 'drop'); } e.textContent = op ? R.grid.cells[k].toUpperCase() : ''; e.classList.toggle('on', on); e.classList.toggle('open', op && !on); });
    const q = R.got / R.grid.words.length; this.$('.photo .all').style.opacity = R.done ? 1 : 0.15 + 0.7 * q; const cl = this.$('.clue'); cl.classList.toggle('ok', R.main); if (R.main) cl.innerHTML = `${pic('check')}<p>${yo(R.level.w)}</p>`;
    { const c = this.$('.coins b'), was = +c.dataset.n; c.dataset.n = this.d.coins; if (Number.isFinite(was) && c.dataset.on) Feel.roll(c, was, this.d.coins); else c.textContent = this.d.coins; c.dataset.on = 1; } this.isle(); this.$('.b-jar em').textContent = R.bonus.length; for (const k of ['hint', 'star', 'hail']) this.$('.b-' + k).disabled = this.d.coins < PRICE[k] || (k === 'star' && this.star) || !R.shut.length;
  }
  boost(k) {
    const R = this.R, d = this.d; if (k === 'jar') return this.dlg.open('Бонусные слова', R.bonus.length ? `<p>Их нет в кроссворде, но они настоящие. За каждое монета, за редкое три.</p><div class="words">${R.bonus.map((w) => `<span>${yo(w)}</span>`).join('')}</div>` : `<p>Сюда падают слова, которых нет в кроссворде. За каждое монета, за редкое три.</p><p>Из этих букв выходит ${plural(R.total, 'слово', 'слова', 'слов')}.</p>`);
    if (R.done || d.coins < PRICE[k]) return;
    if (k === 'star') { if (this.star) return; this.star = true; d.coins -= PRICE.star; this.ring.set(R.level.l + '*'); this.sound.play('coin'); this.store.save(); this.paint(); return this.say('<em>Звёздочка заменит любую букву</em>'); }
    if (!R.shut.length) return; const main = R.main, x = R.reveal(k === 'hail' ? 5 : 1, Math.random); d.coins -= PRICE[k]; x.more.forEach((w) => this.store.note(w)); this.sound.play(k === 'hail' ? 'hail' : 'coin'); this.haptic.buzz(k === 'hail' ? [15, 30, 15, 30, 15] : 20);
    if (!main && R.main && this.at) Photo.bloom(this.$('.photo'), this.at.l, this.p.img); this.keep(); this.paint(); if (R.done) this.end();
  }
  /* все слова на месте: сетка уходит, снимок виден целиком, потом итог */
  end() { this.sound.play('win'); this.haptic.buzz([40, 60, 40]); this.$('.photo .all').style.opacity = 1; const s = this.el.querySelector('.screen'), w = this.R; this.endT = setTimeout(() => { s.classList.add('gone'); this.endT = setTimeout(() => { if (this.R === w && this.screen === 'game') this.finish(); }, 750); }, 700); }
  finish() {
    const R = this.R, i = this.i, d = this.d, m = this.mode, L = R.level; if (!R.done) return; const first = m !== 'place' || !d.done[i], nb = R.bonus.length;
    let gain = 0; if (m === 'day') { if (!this.dayReady) return this.menu(); gain = this.dayGift(); d.days = today() - d.day === 1 ? d.days + 1 : 1; d.day = today(); d.nowDay = null; }
    else if (m === 'free') { gain = PRICE.free; d.free++; d.nowFree = null; }
    else { gain = first ? PRICE.level : 0; const old = d.done[i]; d.done[i] = { p: Math.max(R.score, old ? old.p : 0), n: Math.max(R.found.length, old ? old.n : 0) }; d.open = Math.max(d.open, i + 1); d.now = null; d.seen.how = 1; }
    d.coins += gain; if (nb >= 10) d.clean = 1; d.best = Math.max(d.best, R.score); this.store.save(); setTimeout(() => this.isle(), 900);
    const at = this.at, p = this.p, end = at && first && at.j === p.levels.length - 1, last = m === 'place' && i + 1 >= this.N, W = yo(L.w);
    const s = this.draw('win', `<div class="photo">${Photo.html(p, p.levels.length)}</div><div class="w-card"><h2>${end ? 'Снимок ожил!' : ['Отлично!', 'Здорово!', 'Блестяще!', 'Так держать!'][i % 4]}</h2><p>${end ? `${p.name}: все предметы найдены` : m === 'day' ? `Уровень дня пройден. Дней подряд: ${d.days}` : m === 'free' ? `Пройдено без конца: ${d.free}` : `На снимке ${W}`}</p>${at ? `<div class="pips" aria-label="Уровни этого места">${p.levels.map((x, k) => `<i class="${k < this.lit(p) ? 'on' : ''} ${k === at.j ? 'me' : ''}"></i>`).join('')}</div>` : ''}<div class="nums"><div><b>${R.score}</b><span>очков</span></div><div><b>${nb}</b><span>${nb % 10 === 1 && nb % 100 !== 11 ? 'бонусное' : 'бонусных'}</span></div><div><b>+${gain}</b><span>монет</span></div></div><button class="btn" data-n>${m === 'day' ? 'В меню' : last ? 'К местам' : end ? `Дальше: ${ALL[i + 1].p.name}` : 'Дальше'}</button>${m === 'day' ? '' : '<button class="link" data-m>В меню</button>'}</div>`, p); if (at) Photo.fit(s.querySelector('.photo'), L.s[0], end ? undefined : L.s[1]);
    s.addEventListener('click', (e) => { if (e.target.closest('[data-m]')) this.menu(); else if (e.target.closest('[data-n]')) { this.sound.play('tap'); m === 'day' ? this.menu() : m === 'free' ? this.play(d.free, 'free') : last ? this.map() : this.play(i + 1); } });
  }

  /* оживший снимок во весь экран: можно двигать пальцем в стороны */
  view(p) { const v = document.createElement('div'); v.className = 'view'; v.innerHTML = `<div class="roll"><img src="${p.img}" alt="${p.name}"></div><button class="round" data-x aria-label="Закрыть">${pic('x')}</button><span>${p.name}</span>`; v.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) this.dlg.close(); }); this.dlg.close(); this.dlg.el = v; this.el.append(v); const r = v.firstChild; const mid = () => { r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2; }; r.firstChild.complete ? mid() : r.firstChild.addEventListener('load', mid); }

  /* ---------- Окна ---------- */
  notebook(ch) {
    const b = [...this.store.book], n = b.length, k = rankOf(n), by = {}; for (const w of b) (by[w[0]] = by[w[0]] || []).push(w); const L = Object.keys(by).sort((a, c) => a.localeCompare(c, 'ru')), at = by[ch] ? ch : L[0], top = b.slice().sort((a, c) => c.length - a.length || a.localeCompare(c, 'ru')).slice(0, 3);
    this.dlg.open('Тетрадь слов', `<div class="rank"><b>${k.name}</b><div class="bar"><i style="transform:scaleX(${k.next ? (n - k.from) / (k.next[0] - k.from) : 1})"></i></div><span>${n.toLocaleString('ru')} из ${Dictionary.size.toLocaleString('ru')} слов${k.next ? `. До звания «${k.next[1]}» ещё ${k.next[0] - n}` : ''}</span></div>${n ? `<p>Самые длинные: ${top.map(yo).join(', ')}</p><div class="abc">${L.map((c) => `<button data-do="${c}" class="${c === at ? 'on' : ''}">${c.toUpperCase()}</button>`).join('')}</div><div class="words">${by[at].sort((a, c) => a.localeCompare(c, 'ru')).map((w) => `<span>${yo(w)}</span>`).join('')}</div>` : '<p>Здесь появится каждое слово, которое ты соберёшь.</p>'}`, (c) => this.notebook(c));
  }
  awards() {
    /* готовые к получению сверху, полученные внизу; забирает сам игрок */
    const d = this.d, rank = (a) => (d.got[a.id] ? 2 : a.ok(d) ? 0 : 1); this.dlg.open('Награды', AWARDS.slice().sort((a, b) => rank(a) - rank(b)).map((a, i, L) => { const ok = a.ok(d), got = d.got[a.id]; return `${got && !(i && d.got[L[i - 1].id]) ? '<h3 class="aw-h">Получено</h3>' : ''}<div class="aw ${ok ? 'ok' : ''} ${got ? 'got' : ''}"><i>${pic(ok ? 'cup' : 'lock')}</i><div><b>${a.n}</b><span>${a.t}</span></div>${got ? `<em>${pic('check')}</em>` : ok ? `<button class="mini" data-do="${a.id}">Забрать<small>+${a.c}</small></button>` : `<em>+${a.c}</em>`}</div>`; }).join(''),
      (id) => { const a = AWARDS.find((x) => x.id === id); if (!a || d.got[id] || !a.ok(d)) return; d.got[id] = 1; d.coins += a.c; this.store.save(); this.sound.play('coin'); this.awards(); if (this.screen === 'menu') { const b = this.$('.coins b'), g = AWARDS.filter((x) => x.ok(d) && !d.got[x.id]).length, o = this.$('.dot'); b.textContent = d.coins; if (o) g ? (o.textContent = g) : o.remove(); } });
  }
  skins() {
    const d = this.d; this.dlg.open('Цвета букв', '<p>Меняют только вид. Монеты дают за уровни и бонусные слова.</p>' + SKINS.map((s) => { const own = !s.c || d.skins[s.id], on = d.skin === s.id; return `<div class="sk" data-skin="${s.id}" style="--ac:${SKIN_COLOR[s.id] || ACCENT[this.place.id]}"><div class="sk-t">${[...'Град'].map((c) => `<span>${c}</span>`).join('')}</div><b>${s.n}</b>${on ? `<em>${pic('check')}</em>` : `<button class="mini ${own || d.coins >= s.c ? '' : 'poor'}" data-do="${s.id}">${own ? 'Взять' : s.c}</button>`}</div>`; }).join(''),
      (id, b) => { const s = SKINS.find((x) => x.id === id); if (!s) return; if (s.c && !d.skins[id]) { if (d.coins < s.c) { this.sound.play('no'); b.textContent = `Ещё ${s.c - d.coins}`; return; } d.coins -= s.c; d.skins[id] = 1; this.sound.play('coin'); } else this.sound.play('tap'); d.skin = id; this.store.save(); if (this.screen === 'menu') this.menu(); this.skins(); });
  }
  /* общая форма студии: с ответом уходят версия игры и модель телефона */
  feedback(b) {
    if (navigator.onLine === false) { b.querySelector('span').textContent = 'Нужен интернет'; setTimeout(() => { b.querySelector('span').textContent = 'Отзыв или баг'; }, 2500); return; }
    const m = /Android [^;)]+; ([^;)]+)/.exec(navigator.userAgent), a = document.createElement('a');
    a.href = `https://tally.so/r/0VPAqQ?game=${encodeURIComponent('Word Hail')}&version=1.3&device=${encodeURIComponent(this.device || (m && m[1] !== 'K' ? m[1].slice(0, 60) : ''))}`;
    a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
  }
  settings() {
    const d = this.d, T = { sound: ['loud', '#e0791f'], music: ['note', '#d8456b'], buzz: ['buzz', '#8a5bd6'], feedback: ['talk', '#2f9e6e'] }, tile = (k) => `<u style="--c:${T[k][1]}" aria-hidden="true">${pic(T[k][0])}</u>`, sw = (k, t) => `<button class="sw" role="switch" aria-checked="${d[k]}" data-do="${k}">${tile(k)}<span>${t}</span><i></i></button>`;
    this.dlg.open('Настройки', `<div class="group">${sw('sound', 'Звуки')}${sw('music', 'Музыка')}${sw('buzz', 'Вибрация')}</div><div class="group"><button class="sw" data-do="feedback">${tile('feedback')}<span>Отзыв или баг</span><b aria-hidden="true">›</b></button></div><h3>Как играть</h3><p>Веди пальцем по буквам и собирай слова кроссворда. От каждого слова снимок становится ярче.</p><p>Клетки с золотой рамкой: слово из загадки наверху. Это предмет на снимке.</p><p>Слово есть, а в кроссворде его нет? Это бонус, за него дают монеты.</p><p>Лампочка открывает одну букву, град сразу пять, звёздочка заменяет любую букву.</p><p>Редкие буквы дороже, длинные слова тоже. Три слова подряд запускают серию.</p><h3>Об игре</h3><p>Word Hail 1.3, Gamingru Studio. Игра знает ${Dictionary.size.toLocaleString('ru')} слов. Интернет не нужен. Игра сама данные не собирает, отзыв уходит через форму Tally.</p><p class="links"><a href="https://gamingrustudio.github.io/studio/" target="_blank" rel="noopener">Сайт студии: все наши игры</a><a href="https://gamingrustudio.github.io/studio/privacy.html" target="_blank" rel="noopener">Конфиденциальность</a><a href="https://gamingrustudio.github.io/studio/terms.html" target="_blank" rel="noopener">Условия</a></p><p>Словарь собран из данных OpenCorpora (opencorpora.org), лицензия CC BY-SA 3.0. Шрифт Rubik, лицензия OFL.</p>`,
      (k, b) => { if (k === 'feedback') return this.feedback(b); d[k] = !d[k]; b.setAttribute('aria-checked', d[k]); if (k === 'music') { this.sound.ctx(); this.sound.music(d[k]); } this.store.save(); this.sound.play('tap'); this.haptic.buzz(20); });
  }
}
const app = new App(document.getElementById('app'));
/* внизу меню можно вести пальцем: подсветка едет следом */
app.glide = new Glide(document.getElementById('app'), [['.dock', 'button', '']]); app.glide.tick = () => app.haptic.buzz(6);
/* звук у каждого вида кнопок свой, подсказка по долгому нажатию, окно закрывается вниз */
app.sound.feel = app.feel = new Feel(document.getElementById('app'), {
  kinds: [['.sw', 'flip'], ['.dock button, .abc button', 'tick'], ['.btn:not(.plain)', 'thud']], buzz: (n) => app.haptic.buzz(n),
  tips: [
    ['[data-b=hint]', () => `Лампочка: откроет одну букву. Цена: ${PRICE.hint}`], ['[data-b=hail]', () => `Град: откроет сразу пять букв. Цена: ${PRICE.hail}`], ['[data-b=star]', () => `Звёздочка заменит любую букву. Цена: ${PRICE.star}`], ['[data-b=jar]', () => 'Банка: слова, которых нет в кроссворде'],
    ['[data-go=map]', () => { const p = app.place; return `${p.name}: пройдено ${app.lit(p)} из ${p.levels.length}`; }], ['[data-go=aw]', () => 'Достижения и монеты за них'], ['[data-go=skins]', () => 'Цвет букв за монеты'], ['[data-go=set]', () => 'Звук, музыка, вибрация и как играть'], ['.coins', () => 'Монеты: их дают за уровни и бонусные слова']
  ],
  sheet: () => { const d = app.dlg.el && app.dlg.el.querySelector('.dlg'); return d ? { el: d, head: 'header', close: () => app.dlg.close() } : null; }
});
/* быстрые действия на значке игры */
{ let k = ''; try { k = new URLSearchParams(location.search).get('go') || ''; } catch (e) { /* старый браузер */ }
  if (k === 'next') app.d.open < app.N ? app.play(app.next) : app.map(); else if (k === 'day' && app.dayReady) app.play(today() * 37, 'day'); else if (k === 'free') app.play(app.d.free, 'free'); }
/* модель телефона новый Chrome отдаёт только по запросу */
if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then((v) => { app.device = `${v.model || ''} ${v.platform} ${v.platformVersion}`.trim().slice(0, 60); }).catch(() => {});
/* с диска и в просмотре артефакта сохранение игры на телефон не работает, на сайте работает */
if (location.protocol === 'https:' || location.hostname === 'localhost') try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* не поддерживается */ }
