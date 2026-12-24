/* Живые слова — game.js: Photo (снимок), Dialog (окна), App (экраны и ход игры) */
'use strict';

const PRICE = { hint: 25, star: 40, level: 10, free: 5, day: 30 };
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
const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l1.4 3 3.1.4-2.3 2.2.6 3.2-2.8-1.6-2.8 1.6.6-3.2-2.3-2.2 3.1-.4z"/>', bulb: '<path d="M9 17.5h6M10 20.5h4M8.8 14.5a6 6 0 1 1 6.4 0c-.5.5-.7 1-.7 1.7h-5c0-.7-.2-1.2-.7-1.7z"/>',
  tiles: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  book: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10.5M9 8.5h6"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.6l6.1-.8z"/>', cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.5 3.4 5M17 6h3c0 3-1 4.5-3.4 5M12 14v3.5M8.5 20.5h7M10 17.5h4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const pic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
/* в словаре «ё» записана как «е», на экране возвращаем */
const yo = (w) => YO[w] || w;
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return `${n} ${m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c}`; };

/* Снимок: чёрно-белый слой и цветной под маской из пятен */
class Photo {
  static html(place, open) { return `<div class="pic"><img class="bw" src="${place.img}" alt=""><img class="col" src="${place.img}" alt="" style="${this.mask(place, open)}"></div>`; }
  static mask(place, open) {
    if (open >= place.levels.length) return ''; if (!open) return 'opacity:0';
    const m = place.levels.slice(0, open).map((l) => `radial-gradient(ellipse ${l.s[2]}% ${l.s[3]}% at ${l.s[0]}% ${l.s[1]}%, #000 45%, transparent 100%)`).join(','); return `-webkit-mask-image:${m};mask-image:${m}`;
  }
  /* камера: сдвигаем снимок так, чтобы предмет уровня был виден */
  static look(el, y) { const p = el.querySelector('.pic'), H = el.clientHeight, h = p.offsetHeight; p.style.transform = `translateY(${Math.round(Math.min(0, Math.max(H - h, H * 0.52 - h * y / 100)))}px)`; }
  /* кружок показывает, какой предмет загадан */
  static mark(el, l) { const m = document.createElement('div'); m.className = l.s[0] > 80 ? 'mark left' : 'mark'; m.style.left = `clamp(42px, ${l.s[0]}%, calc(100% - 42px))`; m.style.top = l.s[1] + '%'; m.innerHTML = '<i>?</i>'; el.querySelector('.pic').append(m); }
  /* новое пятно проявляется отдельным слоем поверх, потом складывается в общий */
  static bloom(el, place, i) {
    const l = place.levels[i], im = document.createElement('img'), m = `radial-gradient(ellipse ${l.s[2]}% ${l.s[3]}% at ${l.s[0]}% ${l.s[1]}%, #000 45%, transparent 100%)`;
    im.className = 'col bloom'; im.alt = ''; im.src = place.img; im.style.webkitMaskImage = m; im.style.maskImage = m; el.querySelector('.pic').append(im);
  }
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
    this.el = el; this.store = new Store(); this.d = this.store.d; this.sound = new Sound(this.store); this.haptic = new Haptic(this.store); this.ads = new AdManager(); this.dlg = new Dialog(el); this.dress(); this.screen = '';
    /* кнопка «Назад»: одна запись-сторож сверху. Закрыть окно, потом выйти в меню, и только из меню — из игры */
    const guard = () => history.pushState({ s: 'guard' }, ''); if (!history.state || history.state.s !== 'guard') guard();
    window.addEventListener('popstate', () => { if (this.dlg.close()) guard(); else if (this.screen !== 'menu') { this.menu(); guard(); } else history.back(); });
    /* музыка начинается с первого касания: раньше браузер не разрешает */
    document.addEventListener('pointerdown', () => { this.sound.ctx(); this.sound.music(true); }, { once: true }); this.menu();
  }
  coins() { return `<span class="coins">${pic('coin')}<b>${this.d.coins}</b></span>`; }
  get N() { return ALL.length; }
  /* уровень, на котором остановились */
  get next() { return this.d.now && !this.d.done[this.d.now.i] ? this.d.now.i : Math.min(this.d.open, this.N - 1); }
  /* место, где игрок сейчас, и сколько цвета уже вернулось в каждое */
  get place() { return ALL[this.next].p; }
  lit(p) { return Math.max(0, Math.min(p.levels.length, this.d.open - startOf(p))); }
  get dayReady() { return today() > this.d.day; }
  draw(name, html) { if (this.ring) { this.ring.gone(); this.ring = null; } this.screen = name; clearInterval(this.tick); this.el.querySelector('.screen')?.remove(); const s = document.createElement('section'); s.className = 'screen s-' + name; s.innerHTML = html; this.el.prepend(s); return s; }
  $(q) { return this.el.querySelector('.screen ' + q); }

  /* ---------- Меню ---------- */
  menu() {
    this.dlg.close(); const all = this.d.open >= this.N, gold = AWARDS.filter((a) => a.ok(this.d) && !this.d.got[a.id]).length;
    const s = this.draw('menu', `<div class="photo wide">${Photo.html(this.place, this.lit(this.place))}</div><div class="m-top">${this.coins()}<button class="round" data-go="skins" aria-label="Плитки">${pic('tiles')}${SKINS.some((x) => x.c && x.c <= this.d.coins && !this.d.skins[x.id]) ? '<i class="dot"></i>' : ''}</button><button class="round" data-go="set" aria-label="Настройки">${pic('gear')}</button></div><h1 class="m-title">Живые<br>слова</h1><button class="m-book" data-go="book">${pic('book')}<span><b>${rankOf(this.store.book.size).name}</b>${this.store.book.size ? `Собрано ${plural(this.store.book.size, 'слово', 'слова', 'слов')}` : `${Dictionary.size.toLocaleString('ru')} слов внутри`}</span></button>
      <div class="m-low"><button class="btn" data-go="play">${all ? 'Все места' : 'Играть'}<small>${all ? 'Снимки ожили' : `${this.place.name}, уровень ${this.next + 1}`}</small></button><div class="pair"><button class="btn plain" data-go="day">Уровень дня<small>${this.dayReady ? `+${this.dayGift()} монет` : 'Завтра новый'}</small>${this.dayReady ? '<i class="dot">1</i>' : ''}</button><button class="btn plain" data-go="free">Без конца<small>Уровень ${this.d.free + 1}</small></button></div><div class="pair"><button class="btn plain" data-go="map">Уровни</button><button class="btn plain" data-go="aw">Достижения${gold ? `<i class="dot">${gold}</i>` : ''}</button></div></div>`);
    s.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; this.sound.play('tap'); const k = b.dataset.go; if (k === 'play') all ? this.map() : this.play(this.next); else if (k === 'map') this.map(); else if (k === 'day') this.dayReady ? this.play(today() * 37, 'day') : this.dlg.open('Уровень дня', `<p>Сегодняшний уровень пройден. Новый появится завтра.</p><p>Дней подряд: ${this.d.days}. Чем длиннее цепочка, тем больше монет.</p>`); else if (k === 'free') this.play(this.d.free, 'free'); else if (k === 'aw') this.awards(); else if (k === 'book') this.notebook(); else if (k === 'skins') this.skins(); else this.settings(); });
  }

  /* подарок дня растёт, если заходить подряд */
  dayGift() { return PRICE.day + 5 * Math.min(6, today() - this.d.day === 1 ? this.d.days : 0); }

  /* ---------- Уровни ---------- */
  map() {
    const o = this.d.open;
    const here = this.place, row = (l, i) => { const f = this.d.done[i]; return `<button class="row" data-i="${i}" ${i > o ? 'disabled' : ''}><b>${i + 1}</b><span>${f ? yo(l.w) : i > o ? 'Пройди прошлый уровень' : 'Новое слово'}</span><em>${f ? plural(f.n, 'слово', 'слова', 'слов') : i > o ? pic('lock') : 'Играть'}</em></button>`; };
    const s = this.draw('map', `<div class="photo">${Photo.html(here, this.lit(here))}<div class="g-top"><button class="round" data-back aria-label="Назад">${pic('back')}</button><div class="g-name">${here.name}</div>${this.coins()}</div></div>
      <div class="list">${PLACES.map((p) => { const a = startOf(p), n = this.lit(p); return `<h2 data-p="${p.id}">${p.name}${n >= p.levels.length ? `<button class="mini look" data-v="${p.id}">${pic('eye')}Смотреть</button>` : `<small>${n} из ${p.levels.length}</small>`}</h2>${o >= a ? `<details ${p === here ? 'open' : ''}><summary>${n >= p.levels.length ? 'Слова этого снимка' : 'Уровни'}</summary>${p.levels.map((l, k) => row(l, a + k)).join('')}</details>` : `<p>${pic('lock')}${a - o <= p.levels.length ? 'Откроется, когда оживёт прошлый снимок' : 'Закрыто'}</p>`}`; }).join('')}<p class="soon">Дальше будут новые места. А пока есть «Без конца» в меню.</p></div>`);
    if (startOf(here)) s.querySelectorAll('h2')[PLACES.indexOf(here)].scrollIntoView();
    s.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) return this.menu(); const v = e.target.closest('[data-v]'); if (v) return this.view(PLACES.find((p) => p.id === v.dataset.v)); const b = e.target.closest('[data-i]'); if (b) { this.sound.play('tap'); this.play(+b.dataset.i); } });
  }

  /* ---------- Уровень ---------- */
  /* mode: place — уровень места, day — уровень дня, free — без конца. У каждого своя недоигранная партия */
  play(i, mode) {
    this.mode = mode || 'place'; const own = this.mode === 'place', at = own ? ALL[i] : null, L = own ? at.l : poolLevel(i), p = own ? at.p : PLACES[Math.max(0, PLACES.findIndex((x) => x === this.place))], n = this.d[this.slot]; this.i = i; this.at = at;
    this.R = new Round(L, n && n.i === i ? n : null, own ? Math.min(8, 2 + Math.floor(i / 4), Math.max(3, Math.round(L.k.split(' ').length * 0.7))) : this.mode === 'day' ? 6 : 5); this.shown = this.R.score; this.star = false;
    const s = this.draw('game', `<div class="photo g-scene">${Photo.html(p, own ? Math.max(at.j, this.d.done[i] ? this.lit(p) : at.j) : p.levels.length)}</div><div class="g-top"><button class="round" data-back aria-label="Назад">${pic('back')}</button><div class="g-name">${own ? `${i + 1} · ${p.name}` : this.mode === 'day' ? 'Уровень дня' : `Без конца · ${i + 1}`}</div>${this.coins()}</div>
      <div class="g-main"><div class="clue"><h3>${own ? '<i>?</i>Что отмечено на снимке?' : 'Собери слово из всех букв'}</h3>${own ? `<p>${L.c}</p>` : ''}<div class="slots"></div></div><div class="more"><span class="aim"></span><span class="pips"></span><b class="sc">${this.R.score}</b><small>очков</small></div><div class="found"></div><div class="word"></div><div class="ring"></div>
      <div class="boost"><button data-b="hint">${pic('bulb')}<span>Буква</span><em>${pic('coin')}${PRICE.hint}</em></button><button data-b="star">${pic('star')}<span>Звёздочка</span><em>${pic('coin')}${PRICE.star}</em></button><button data-b="next" class="next" hidden>Дальше</button></div></div>`);
    this.ring = new Ring(this.$('.ring'), { step: (k) => { this.sound.step(k); this.haptic.buzz(8); }, pick: (w, tap) => this.typing(w, tap), word: (w) => this.word(w) }); this.ring.set(L.l); if (own && !this.R.main) Photo.mark(this.$('.photo'), L); Photo.look(this.$('.photo'), L.s[1]);
    s.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) return this.menu(); const b = e.target.closest('[data-b]'); if (!b) return; if (b.dataset.b === 'next') this.finish(); else this.boost(b.dataset.b); });
    this.paint(); if (!this.d.seen.how && this.mode === 'place') this.teach(); this.tick = setInterval(() => { if (this.R.streak && Date.now() - this.R.last > STREAK_MS) { this.R.streak = 0; this.streakLine(); } }, 1000);
  }
  get slot() { return { place: 'now', day: 'nowDay', free: 'nowFree' }[this.mode]; }
  /* первый уровень: рука сама показывает, как вести по буквам */
  teach() {
    const w = this.R.level.w, r = this.ring, idx = []; for (const c of w) idx.push(r.L.findIndex((x, k) => x === c && !idx.includes(k)));
    const h = document.createElement('div'); h.className = 'hand'; r.el.append(h); const P = () => idx.map((k) => r.P[k]); let stop = false;
    const loop = () => { if (stop || !h.isConnected) return; const p = P(); const a = h.animate(p.map((q) => ({ transform: `translate(${q[0]}px,${q[1]}px)`, opacity: 1 })).concat({ transform: `translate(${p[p.length - 1][0]}px,${p[p.length - 1][1]}px)`, opacity: 0 }), { duration: 2600, easing: 'ease-in-out' }); a.onfinish = () => setTimeout(loop, 700); }; loop();
    r.el.addEventListener('pointerdown', () => { stop = true; h.remove(); }, { once: true });
  }
  typing(w, tap) { const e = this.$('.word'); if (!e) return; clearTimeout(this.msgT); e.className = 'word'; e.innerHTML = w ? w.toUpperCase().replace('*', '★') + (tap && w.length > 1 ? '<small>Нажми последнюю букву ещё раз</small>' : '') : this.idle(); }
  idle() {
    const R = this.R; if (!R) return ''; const own = this.mode === 'place', n = R.need - R.extra;
    if (R.streak >= 2 && !R.done) return `<em>Серия ${R.streak}${R.mul() > 1 ? `, очки ×${String(R.mul()).replace('.', ',')}` : ''}</em>`;
    return `<em>${R.done ? 'Готово! Жми «Дальше» или ищи ещё' : !R.found.length ? (own && !this.i ? 'Веди пальцем: Д, О, М' : 'Веди пальцем по буквам') : !R.main ? (n > 0 ? 'Хорошо! Это слово тоже считается' : own ? 'Осталось слово со снимка' : 'Осталось слово из всех букв') : `Теперь собери ещё ${plural(n, 'любое слово', 'любых слова', 'любых слов')}`}</em>`;
  }
  streakLine() { if (this.ring && !this.ring.sel.length) this.typing('', false); }
  say(t, c) { const e = this.$('.word'); if (!e) return; e.className = 'word ' + (c || ''); e.innerHTML = t; clearTimeout(this.msgT); this.msgT = setTimeout(() => this.streakLine(), 1500); }
  word(raw) {
    const R = this.R, x = R.submit(raw, Date.now()), S = this.sound; this.ring.clear();
    if (x.r === 'short') return; if (x.r === 'again') { S.play('no'); this.haptic.buzz(20); return this.say(`<em>«${yo(x.w)}» уже есть</em>`, 'shake'); }
    if (x.r === 'no') { S.play('no'); this.haptic.buzz([20, 40, 20]); return this.say(raw.includes('*') ? '<em>Со звёздочкой такого слова нет</em>' : `<em>Слова «${yo(x.w)}» у меня нет</em>`, 'shake'); }
    if (this.star) { this.star = false; this.ring.set(this.R.level.l); }
    const d = this.d, fresh = this.store.note(x.w), rk = rankOf(this.store.book.size), up = fresh && rk.from === this.store.book.size && rk.from; d.words++; d.long = Math.max(d.long, x.w.length); d.streak = Math.max(d.streak, R.streak); let c = 0; if (x.rare) { d.rare++; c += 2; } if (x.w.length > 5) c += 3; if (up) c += 25; d.coins += c;
    if (x.main) { this.$('.mark')?.remove(); S.play('main'); this.haptic.buzz([30, 60, 60]); if (this.at && !d.done[this.i]) Photo.bloom(this.$('.photo'), this.at.p, this.at.j); } else S.play(x.rare ? 'rare' : 'good'); if (!x.main) this.haptic.buzz(25);
    this.say(`<div>${yo(x.w).toUpperCase()} <b>+${x.p}</b></div>${up ? `<small>Новое звание: ${rk.name}, +25 монет</small>` : x.rare ? '<small>редкое слово, +2 монеты</small>' : x.mul > 1 ? `<small>серия ×${String(x.mul).replace('.', ',')}</small>` : ''}`, 'good'); this.keep(); this.paint();
    if (x.won) { S.play('win'); this.$('.next').classList.add('pulse'); }
  }
  keep() { this.d[this.slot] = this.R.save(this.i); this.store.save(); }
  paint() {
    const R = this.R, L = R.level; this.$('.aim').textContent = `Любые слова: ${Math.min(R.extra, R.need)} из ${R.need}`; this.$('.pips').innerHTML = Array.from({ length: R.need }, (_, k) => `<i class="${k < R.extra ? 'on' : ''}"></i>`).join(''); this.count();
    if (R.main) this.$('.clue h3').textContent = this.mode === 'place' ? 'Верно, предмет ожил' : 'Верно, все буквы в деле';
    this.$('.slots').className = 'slots' + (R.main ? ' done' : ''); this.$('.slots').innerHTML = [...yo(L.w)].map((c, k) => `<i>${R.main || k < R.open ? c.toUpperCase() : ''}</i>`).join('');
    this.$('.found').innerHTML = (R.found.length ? '' : `<span class="cnt">Из этих букв выходит ${plural(R.total, 'слово', 'слова', 'слов')}</span>`) + R.found.slice().reverse().map((w) => `<span class="${R.known.includes(w) || w.length < 5 ? '' : 'rare'}">${yo(w)}</span>`).join('');
    this.$('.coins b').textContent = this.d.coins; this.$('.next').hidden = !R.done; this.$('.boost').classList.toggle('tight', R.done); const h = this.$('[data-b=hint]'); h.disabled = this.d.coins < PRICE.hint || (R.main && !R.left.length); this.$('[data-b=star]').disabled = this.d.coins < PRICE.star || this.star;
  }
  /* очки бегут, а не прыгают */
  count() { const e = this.$('.sc'), from = this.shown, to = this.R.score, t0 = performance.now(); this.shown = to; if (from === to) { e.textContent = to; return; } const f = (t) => { if (!e.isConnected || this.shown !== to) return; const k = Math.min(1, Math.max(0, (t - t0) / 500)); e.textContent = Math.round(from + (to - from) * (1 - (1 - k) * (1 - k))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  boost(k) {
    const R = this.R, d = this.d; if (d.coins < PRICE[k]) return;
    if (k === 'star') { if (this.star) return; this.star = true; d.coins -= PRICE.star; this.ring.set(R.level.l + '*'); this.sound.play('coin'); this.store.save(); this.paint(); return this.say('<em>Звёздочка заменит любую букву</em>'); }
    if (!R.main) { R.open = Math.min(R.level.w.length, R.open + 1); this.say(`<em>Открыта буква ${R.level.w[R.open - 1].toUpperCase()}</em>`); }
    else { const w = R.left.sort((a, b) => a.length - b.length)[0]; if (!w) return; this.say(`<em>${plural(w.length, 'буква', 'буквы', 'букв')}: ${w.slice(0, w.length > 4 ? 2 : 1).toUpperCase()}${' ·'.repeat(w.length - (w.length > 4 ? 2 : 1))}</em>`); clearTimeout(this.msgT); }
    d.coins -= PRICE.hint; this.sound.play('coin'); this.keep(); this.paint();
  }
  finish() {
    const R = this.R, i = this.i, d = this.d, m = this.mode, L = R.level; if (!R.done) return; const kn = R.known.filter((w) => R.found.includes(w)).length, all = kn === R.known.length, first = m !== 'place' || !d.done[i];
    let gain = 0; if (m === 'day') { if (!this.dayReady) return this.menu(); gain = this.dayGift(); d.days = today() - d.day === 1 ? d.days + 1 : 1; d.day = today(); d.nowDay = null; }
    else if (m === 'free') { gain = PRICE.free; d.free++; d.nowFree = null; }
    else { gain = first ? PRICE.level : 0; const old = d.done[i]; d.done[i] = { p: Math.max(R.score, old ? old.p : 0), n: Math.max(R.found.length, old ? old.n : 0) }; d.open = Math.max(d.open, i + 1); d.now = null; d.seen.how = 1; }
    if (all && first) gain += 20; d.coins += gain; if (R.found.length >= 30) d.clean = 1; d.best = Math.max(d.best, R.score); this.store.save();
    const at = this.at, p = at ? at.p : this.place, end = at && first && at.j === p.levels.length - 1, last = m === 'place' && i + 1 >= this.N;
    const s = this.draw('win', `<div class="photo wide">${Photo.html(p, at ? this.lit(p) : p.levels.length)}</div><div class="w-card"><h2>${end ? 'Снимок ожил' : yo(L.w)}</h2><p>${end ? 'Все слова места найдены, цвет вернулся целиком.' : m === 'day' ? `Уровень дня пройден. Дней подряд: ${d.days}` : m === 'free' ? `Пройдено без конца: ${d.free}` : first ? 'Цвет вернулся на снимок' : 'Уровень пройден ещё раз'}</p><div class="nums"><div><b>${R.score}</b><span>очков</span></div><div><b>${R.found.length}</b><span>из ${R.total} слов</span></div><div><b>+${gain}</b><span>монет</span></div></div>${R.left.length ? `<p class="miss">Ещё можно было: ${R.left.slice(0, 6).map(yo).join(', ')}${R.left.length > 6 ? ' и ещё ' + (R.left.length - 6) : ''}</p>` : '<p class="miss">Найдены все знакомые слова.</p>'}<button class="btn" data-n>${m === 'day' ? 'В меню' : last ? 'К уровням' : end ? `Дальше: ${ALL[i + 1].p.name}` : 'Следующий уровень'}</button>${m === 'day' ? '' : '<button class="btn plain" data-m>В меню</button>'}</div>`);
    /* предмет, который только что ожил, стоит над карточкой */
    if (at && !end) { const q = s.querySelector('.pic'); const lim = s.clientWidth / 2 / q.offsetWidth * 100; q.style.transform = `translate(${-Math.min(100 - lim, Math.max(lim, L.s[0]))}%, ${-Math.max(0, L.s[1] - 27)}%)`; }
    this.sound.play('win'); s.addEventListener('click', (e) => { if (e.target.closest('[data-m]')) this.menu(); else if (e.target.closest('[data-n]')) m === 'day' ? this.menu() : m === 'free' ? this.play(d.free, 'free') : last ? this.map() : this.play(i + 1); });
  }

  /* оживший снимок во весь экран: можно двигать пальцем в стороны */
  view(p) { const v = document.createElement('div'); v.className = 'view'; v.innerHTML = `<div class="roll"><img src="${p.img}" alt="${p.name}"></div><button class="round" data-x aria-label="Закрыть">${pic('x')}</button><span>${p.name}</span>`; v.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) this.dlg.close(); }); this.dlg.close(); this.dlg.el = v; this.el.append(v); const r = v.firstChild; const mid = () => { r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2; }; r.firstChild.complete ? mid() : r.firstChild.addEventListener('load', mid); }

  /* ---------- Окна ---------- */
  notebook(ch) {
    const b = [...this.store.book], n = b.length, k = rankOf(n), by = {}; for (const w of b) (by[w[0]] = by[w[0]] || []).push(w); const L = Object.keys(by).sort((a, c) => a.localeCompare(c, 'ru')), at = by[ch] ? ch : L[0], top = b.slice().sort((a, c) => c.length - a.length || a.localeCompare(c, 'ru')).slice(0, 3);
    this.dlg.open('Тетрадь слов', `<div class="rank"><b>${k.name}</b><div class="bar"><i style="transform:scaleX(${k.next ? (n - k.from) / (k.next[0] - k.from) : 1})"></i></div><span>${n.toLocaleString('ru')} из ${Dictionary.size.toLocaleString('ru')} слов${k.next ? `. До звания «${k.next[1]}» ещё ${k.next[0] - n}` : ''}</span></div>${n ? `<p>Самые длинные: ${top.map(yo).join(', ')}</p><div class="abc">${L.map((c) => `<button data-do="${c}" class="${c === at ? 'on' : ''}">${c.toUpperCase()}</button>`).join('')}</div><div class="words">${by[at].sort((a, c) => a.localeCompare(c, 'ru')).map((w) => `<span>${yo(w)}</span>`).join('')}</div>` : '<p>Здесь появится каждое слово, которое ты соберёшь.</p>'}`, (c) => this.notebook(c));
  }
  awards() {
    const d = this.d; this.dlg.open('Достижения', AWARDS.map((a) => { const ok = a.ok(d), got = d.got[a.id]; return `<div class="aw ${ok ? 'ok' : ''}"><i>${pic(ok ? 'cup' : 'lock')}</i><div><b>${a.n}</b><span>${a.t}</span></div>${got ? `<em>${pic('check')}</em>` : ok ? `<button class="mini" data-do="${a.id}">+${a.c}</button>` : `<em>+${a.c}</em>`}</div>`; }).join(''),
      (id) => { const a = AWARDS.find((x) => x.id === id); if (!a || d.got[id] || !a.ok(d)) return; d.got[id] = 1; d.coins += a.c; this.store.save(); this.sound.play('coin'); this.awards(); if (this.screen === 'menu') { const b = this.$('.coins b'), g = AWARDS.filter((x) => x.ok(d) && !d.got[x.id]).length, o = this.$('.dot'); b.textContent = d.coins; if (o) g ? (o.textContent = g) : o.remove(); } });
  }
  skins() {
    const d = this.d; this.dlg.open('Плитки', '<p>Меняют только вид. Монеты дают за уровни и редкие слова.</p>' + SKINS.map((s) => { const own = !s.c || d.skins[s.id], on = d.skin === s.id; return `<div class="sk" data-skin="${s.id}"><div class="sk-t">${[...'Слово'].map((c) => `<span class="tile">${c}</span>`).join('')}</div><b>${s.n}</b>${on ? `<em>${pic('check')}</em>` : `<button class="mini ${own || d.coins >= s.c ? '' : 'poor'}" data-do="${s.id}">${own ? 'Взять' : s.c}</button>`}</div>`; }).join(''),
      (id, b) => { const s = SKINS.find((x) => x.id === id); if (!s) return; if (s.c && !d.skins[id]) { if (d.coins < s.c) { this.sound.play('no'); b.textContent = `Ещё ${s.c - d.coins}`; return; } d.coins -= s.c; d.skins[id] = 1; this.sound.play('coin'); } else this.sound.play('tap'); d.skin = id; this.dress(); this.store.save(); if (this.screen === 'menu') this.menu(); this.skins(); });
  }
  dress() { this.el.dataset.skin = this.d.skin; }
  settings() {
    const d = this.d, sw = (k, t) => `<button class="sw" role="switch" aria-checked="${d[k]}" data-do="${k}"><span>${t}</span><i></i></button>`;
    this.dlg.open('Настройки', `${sw('sound', 'Звуки')}${sw('music', 'Музыка')}${sw('buzz', 'Вибрация')}<h3>Как играть</h3><p>1. На снимке кружком отмечен предмет. Собери его название из букв: веди по ним пальцем или нажимай по одной.</p><p>2. Собери ещё несколько любых слов из тех же букв. Сколько нужно, показывают точки.</p><p>После этого предмет станет цветным. Когда найдёшь все, оживёт весь снимок.</p><p>Редкие буквы дороже. Слово из 5 букв стоит в полтора раза больше, из 6 вдвое, из 7 втрое. Три слова подряд запускают серию.</p><h3>Об игре</h3><p>Живые слова 0.9, Gamingru Studio. Игра принимает ${Dictionary.size.toLocaleString('ru')} слов. Интернет не нужен, данные не собираются.</p><p>Словарь собран из данных OpenCorpora (opencorpora.org), лицензия CC BY-SA 3.0. Шрифты Oranienbaum и Golos Text, лицензия OFL.</p>`,
      (k, b) => { d[k] = !d[k]; b.setAttribute('aria-checked', d[k]); if (k === 'music') { this.sound.ctx(); this.sound.music(d[k]); } this.store.save(); this.sound.play('tap'); this.haptic.buzz(20); });
  }
}
const app = new App(document.getElementById('app'));
/* с диска и в просмотре артефакта сохранение игры на телефон не работает, на сайте работает */
if (location.protocol === 'https:' || location.hostname === 'localhost') try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* не поддерживается */ }
