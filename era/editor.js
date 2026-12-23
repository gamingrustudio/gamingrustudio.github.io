/* Редактор сценариев: раскрасьте карту странами и сыграйте свою историю.
   Сценарий можно передать другу кодом EP1-… */
class Editor {
  constructor(app) {
    this.app = app; this.el = $('setup'); this.on = false; this.d = null;
    this.el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && this.on) { e.stopImmediatePropagation(); this.click(b.dataset); } }, true);
  }
  /* в названиях оставляем только буквы, цифры, пробел и дефис: код может прийти от незнакомца */
  static clean(t) { return String(t || '').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18); }
  open() {
    this.d = this.app.store.get('edit', null); if (!Editor.good(this.d)) this.d = this.blank('eu', 0);
    this.on = true; this.start();
  }
  start() { this.app.menu.pick = { map: this.d.m, era: this.d.e }; $('home').hidden = true; this.el.hidden = false; this.app.view.load(MAPS[this.d.m]); this.app.view.clear(); this.draw(true); this.app.coach.tour('editor'); }
  close() { this.on = false; this.app.menu.pick = null; this.app.home(); }
  /* d: m карта, e эпоха, c страны [код, имя, особенность], p владелец каждой провинции (номер страны или −1), y за кого */
  blank(m, e) {
    const c = HISTORY[m][e].map((x) => [x[0], x[1], x[2]]), P = MAPS[m].provinces.map((p) => p.id), p = P.map(() => -1);
    HISTORY[m][e].forEach((x, i) => x[3].split(' ').forEach((id) => { p[P.indexOf(id)] = i; }));
    return { m, e, c, p, y: 0, b: 0 };
  }
  static good(d) {
    growCode(d);
    const own = (o, k) => (typeof k === 'string' || Number.isInteger(k)) && Object.prototype.hasOwnProperty.call(o, k);
    if (!d || typeof d.m !== 'string' || !own(MAPS, d.m) || !Number.isInteger(d.e) || !ERAS[d.e] || !HISTORY[d.m] || !HISTORY[d.m][d.e] || !Array.isArray(d.c) || !Array.isArray(d.p) || !d.c.length || d.c.length > 90 || d.p.length !== MAPS[d.m].provinces.length) return false;
    const seen = new Set();
    for (const c of d.c) { if (!Array.isArray(c) || typeof c[0] !== 'string' || c[0] in {} || !/^[a-z0-9]{1,14}$/.test(c[0]) || seen.has(c[0]) || !own(RULES.TRAIT, c[2])) return false; seen.add(c[0]); c[1] = Editor.clean(c[1]) || 'Страна'; if (c[3] && !goodFlag(c[3])) c.length = 3; }
    if (!d.p.every((x) => Number.isInteger(x) && x >= -1 && x < d.c.length)) return false;
    d.y = Number.isInteger(d.y) && d.c[d.y] ? d.y : 0; d.b = Number.isInteger(d.b) && d.b < d.c.length ? d.b : 0; return true;
  }
  color(i) { return RULES.COLORS[i] || `hsl(${(i * 137) % 360} ${20 + (i % 3) * 7}% ${40 + (i % 4) * 6}%)`; }
  /* карте нужны только владельцы и цвета */
  scene() {
    const D = this.d, P = MAPS[D.m].provinces, own = {}, s = { prov: {}, c: {}, me: 'c' + D.y };
    P.forEach((p, n) => { const o = D.p[n] < 0 ? null : 'c' + D.p[n]; if (o) (own[o] = own[o] || []).push(p.id); s.prov[p.id] = { o, a: [0, 0, 0], t: [0, 0, 0], u: 0, b: {} }; });
    D.c.forEach((c, i) => { s.c['c' + i] = { fl: c[3], id: c[0], n: c[1], color: this.color(i), cap: (own['c' + i] || [null])[0] }; });
    return { s, sum: () => 0, alive: () => Object.keys(own), owned: (c) => own[c] || [], y: STARTS[D.e].y, sails: false, isWonder: () => false };
  }
  draw(fit) {
    const D = this.d, y = this.el.scrollTop, n = (i) => D.p.filter((x) => x === i).length, v = this.app.view, free = D.b === -1;
    this.app.store.set('edit', D);
    this.el.innerHTML = `<div class="top"><h2>Редактор</h2><button class="why" data-ed="why" aria-label="Объяснить это окно">?</button><button class="x" data-ed="home" aria-label="Назад в меню">${ico('x')}</button></div>
    <p class="small">Выберите страну и нажимайте на провинции: они станут её землёй. Первая провинция страны будет столицей.</p>
    <p class="part">Карта</p><div class="pick">${MAP_ORDER.filter((m) => m !== 'now').map((m) => `<button data-emap="${m}" aria-pressed="${m === D.m}">${MAPS[m].name}</button>`).join('')}</div>
    <div class="eras four">${ERAS.map((e, i) => `<button data-eera="${i}" aria-pressed="${i === D.e}">${STARTS[i].y}<small>${e.name}</small></button>`).join('')}</div>
    <p class="part">Чем рисуем</p><div class="pick"><button data-brush="-1" aria-pressed="${free}">${dot(NEUTRAL)}Свободная земля</button>${D.c.map((c, i) => `<button data-brush="${i}" aria-pressed="${i === D.b}">${flagTag(flagSpec(c[0], { fl: c[3] }, STARTS[D.e].y), this.color(i))}${c[1]}${n(i) ? ` ${n(i)}` : ''}</button>`).join('')}<button data-ed="new">+ Новая страна</button></div>
    ${free ? '' : `<div class="tale"><h3>${D.c[D.b][1]}</h3>${seg('trait', Object.values(RULES.TRAIT).map((t) => t[0]), Object.keys(RULES.TRAIT).indexOf(D.c[D.b][2]))}<div class="go">${btn('data-ed="name"', 'Имя')}${btn('data-ed="flag"', 'Флаг')}${btn('data-ed="me"', D.y === D.b ? 'Вы играете за неё' : 'Играть за неё', D.y === D.b)}</div></div>`}
    <div class="go">${btn('data-ed="empty"', 'Очистить карту')}${btn('data-ed="reset"', 'Как в истории')}${btn('data-ed="code"', 'Код для друга')}${btn('data-ed="load"', 'Ввести код')}</div>
    <div class="foot"><button class="act" data-ed="play">Играть: ${D.c[D.y][1]}</button></div>`;
    v.game = this.scene(); v.pad = { t: 8, b: 8, r: this.el.offsetWidth };
    if (fit) { v.resize(); v.fit(); } else { this.el.scrollTop = y; v.draw(); }
  }
  tap(id) { const D = this.d, n = MAPS[D.m].provinces.findIndex((p) => p.id === id); if (n < 0) return; D.p[n] = D.p[n] === D.b ? -1 : D.b; this.app.sound.play('tap'); this.draw(); }
  click(d) {
    const D = this.d, A = this.app, T = (t) => A.toast.show(t); A.sound.play('tap');
    if (d.emap) { this.d = this.blank(d.emap, D.e); return this.start(); }
    if (d.eera) { this.d = this.blank(D.m, +d.eera); return this.start(); }
    if (d.brush) { D.b = +d.brush; return this.draw(); }
    if (d.trait) { D.c[D.b][2] = Object.keys(RULES.TRAIT)[+d.trait]; return this.draw(); }
    const k = d.ed;
    if (k === 'why') return A.coach.again('editor');
    if (k === 'home') return this.close();
    if (k === 'me') D.y = D.b;
    if (k === 'empty') D.p.fill(-1);
    if (k === 'reset') this.d = this.blank(D.m, D.e);
    if (k === 'new') { if (D.c.length >= 90) return T('Больше стран не поместится.'); let i = 1; while (D.c.some((c) => c[0] === 'my' + i)) i++; D.c.push(['my' + i, `Новая страна ${i}`, 'f']); D.b = D.c.length - 1; this.draw(); return this.rename(); }
    if (k === 'name') return this.rename();
    if (k === 'flag') { const c = D.c[D.b]; return A.windows.flags(c[1], flagSpec(c[0], { fl: c[3] }, STARTS[D.e].y), this.color(D.b), (f) => { c[3] = f; A.dialog.close(); this.draw(); }, () => A.dialog.close()); }
    if (k === 'code') return this.share();
    if (k === 'load') return this.input('Ввести код', 'Вставьте код, который начинается с EP1', '', 200000, (t) => { const n = Editor.read(t); if (!n) { T('Код не подошёл: проверьте, что он вставлен целиком.'); return; } this.d = n; this.start(); T('Сценарий загружен.'); });
    if (k === 'play') return this.play();
    this.draw();
  }
  rename() { const c = this.d.c[this.d.b]; this.input('Название страны', 'До 18 букв', c[1], 18, (t) => { c[1] = Editor.clean(t) || c[1]; this.draw(); }); }
  input(title, note, value, max, run) {
    this.app.dialog.open(title, `<p class="small">${note}</p><input class="field" maxlength="${max}" value="${value}" autocomplete="off"><div class="go">${btn('data-yes', 'Готово', false, 'act')}${btn('data-close', 'Отмена')}</div>`, (d) => { if (!('yes' in d)) return; const t = this.app.dialog.el.querySelector('.field').value; this.app.dialog.close(); run(t); });
    this.app.dialog.el.querySelector('.field').focus();
  }
  static write(d) { const o = { m: d.m, e: d.e, c: d.c, p: d.p, y: d.y }; return 'EP1-' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  static read(t) {
    const x = String(t).trim(); if (!x.startsWith('EP1-') || x.length > 200000) return null;
    try { const d = JSON.parse(decodeURIComponent(escape(atob(x.slice(4).replace(/-/g, '+').replace(/_/g, '/'))))); d.b = 0; return Editor.good(d) ? { m: d.m, e: d.e, c: d.c.map((c) => (c[3] ? [c[0], c[1], c[2], c[3]] : [c[0], c[1], c[2]])), p: d.p, y: d.y, b: 0 } : null; } catch (e) { return null; }
  }
  share() {
    const code = Editor.write(this.d);
    this.app.dialog.open('Код для друга', `<p class="small">Скопируйте код целиком и отправьте другу. Он откроет его здесь же, кнопкой «Ввести код».</p><textarea class="field" readonly rows="4">${code}</textarea><div class="go">${btn('data-copy', 'Скопировать', false, 'act')}${btn('data-close', 'Закрыть')}</div>`, (d) => {
      if (!('copy' in d)) return; const f = this.app.dialog.el.querySelector('.field'); f.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ниже попробуем иначе */ }
      if (!ok && navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {}); this.app.toast.show('Код скопирован.');
    });
  }
  list() {
    const D = this.d, P = MAPS[D.m].provinces;
    return D.c.map((c, i) => { const own = P.filter((p, n) => D.p[n] === i), old = HISTORY[D.m][D.e].find((x) => x[0] === c[0]), cap = old && own.find((p) => p.id === old[3].split(' ')[0]); return own.length ? [c[0], c[1], c[2], (cap ? [cap, ...own.filter((p) => p !== cap)] : own).map((p) => p.id).join(' '), old && old[1] === c[1] ? old[4] : 'Страна из вашего сценария.', own[0].reg || D.m, c[3]] : null; }).filter(Boolean);
  }
  play() {
    const D = this.d, L = this.list(), me = D.c[D.y][0], A = this.app;
    if (!L.some((c) => c[0] === me)) return A.toast.show('Дайте своей стране хотя бы одну провинцию.');
    if (L.length < 2) return A.toast.show('Нужна хотя бы ещё одна страна.');
    const go = () => { this.on = false; A.play(Game.create(D.m, D.e, me, (Date.now() % 1e9) + 1, 1, L), true); }, last = A.saves.info('auto');
    if (!last) return go();
    A.dialog.ask('Начать свою историю?', `${last.name}, ${ad(last.year)}: эта партия останется в сохранении «Прошлая партия».`, 'Начать', () => { A.keepOld(); go(); });
  }
}
