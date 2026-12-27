/* Era of Provinces — приложение: связывает правила, карту, панели, окна, звук и сохранения. */
const SETTINGS = { music: 2, sound: 2, buzz: true, voice: true, skip: 5, quests: true, fine: true, guide: true };

class App {
  constructor() {
    this.store = new Store(); this.saves = new Saves(this.store);
    this.cfg = { ...SETTINGS, ...this.store.get('settings', {}), fine: true }; /* графику игра упрощает сама, если телефон не справляется */
    this.records = this.store.get('rec', {});
    this.core = new AudioCore(); this.sound = new Sound(this.core, this.cfg.sound); this.music = new Music(this.core, this.cfg.music); this.voice = new Voice(this);
    this.toast = new Toast($('toast')); this.dialog = new Dialog($('dlg'), $('veil'));
    this.view = new MapView($('map')); this.view.onTap = (id) => this.tapMap(id);
    this.view.onSlow = () => { this.cfg.fine = false; this.applySettings(); };
    this.g = null; this.sel = null; this.march = null; this.tapAt = 0;
    this.museum = new Museum(this); this.windows = new Windows(this); this.menu = new Menu(this); this.panel = new Panel(this); this.film = new Film(this); this.coach = new Coach(this); this.editor = new Editor(this); this.layers = new Layers(this); for (const [k, n] of [['power', 'crown'], ['states', 'deal'], ['tech', 'lens'], ['log', 'scroll']]) document.querySelector(`[data-open=${k}] svg`).outerHTML = pic(n); $('b-ties').innerHTML = pic('layers') + '<small>Слои</small>'; this.feats = this.store.get('feats', {}); this.undo = null; this.quests = new Quests(this);
    this.bind(); this.layout(); this.applySettings();
  }
  bind() {
    $('res').addEventListener('click', () => this.show('bank'));
    $('b-end').addEventListener('click', () => { if (this.g && this.g.s.watch) this.auto(!this.run); else this.endTurn(1); });
    $('b-skip').addEventListener('click', () => this.endTurn(this.cfg.skip * 2));
    $('b-power').addEventListener('click', () => this.show('power', 1));
    $('b-menu').addEventListener('click', () => this.show('menu'));
    $('b-ties').addEventListener('click', () => this.layers.toggle());
    document.querySelector('.date').addEventListener('click', () => this.goHome());
    $('bar').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) this.show(b.dataset.open, b.dataset.open === 'power' ? 0 : undefined); });
    addEventListener('resize', () => this.layout());
    addEventListener('keydown', (e) => this.key(e));
    /* музыка может начаться только после первого касания и молчит в фоне */
    for (const t of ['pointerup', 'keydown']) addEventListener(t, () => this.music.start(), { capture: true });
    document.addEventListener('visibilitychange', () => { const c = this.core.ctx; if (c) { if (document.hidden) c.suspend(); else c.resume(); } });
  }
  key(e) {
    if (e.key === 'Escape') { if (this.dialog.isOpen) this.dialog.cancel(); else if (this.g) this.select(null); return; }
    if (e.key === 'Enter' && this.g && !this.dialog.isOpen && !e.target.closest('button')) this.endTurn(1);
  }

  /* ---------- Экран всегда боком ---------- */
  layout() {
    const tall = innerHeight > innerWidth && innerWidth < 700, w = tall ? innerHeight : innerWidth, h = tall ? innerWidth : innerHeight, el = $('app');
    el.classList.toggle('turn', tall); el.style.setProperty('--free', Math.round(w - Math.min(390, w * 0.46)) + 'px'); el.classList.toggle('slim', w < 740); el.classList.toggle('roomy', w > 1000 && h > 560);
    this.view.turned = tall; this.view.resize();
    if (this.editor.on) this.editor.draw(true); else if (this.menu.pick) this.menu.draw(true);
  }
  applySettings() {
    const C = this.cfg; this.store.set('settings', C);
    this.sound.level = C.sound; if (this.music.level !== C.music) this.music.setLevel(C.music);
    this.view.fine = C.fine; this.view.resize(); $('b-skip').innerHTML = `${pic('skiptime')}<small>+${years(C.skip)}</small>`; $('b-skip').setAttribute('aria-label', `Пропустить ${years(C.skip)}`);
    if (this.g) this.refresh();
  }
  show(name, tab) {
    this.windows.techBack = this.windows.logBack = 0;
    if (this.g && name === 'tech' && !this.g.open('tech')) return this.toast.show(`Знания откроются через ${years(this.g.waitFor('tech'))}.`);
    if (this.g && !(this.g.s.watch && name === 'bank')) { this.sound.play(name === 'menu' ? 'tap' : name === 'bank' ? 'coins' : 'page'); this.toast.clear(); this.windows[name](tab); } }
  buzz(ms) { if (this.cfg.buzz && navigator.vibrate) navigator.vibrate(ms); }

  /* ---------- Рекорды ---------- */
  lived() { return this.g.year() - this.g.s.start; }
  bestOn(map) { return Math.max(0, ...Object.keys(this.records).filter((k) => k.startsWith(map)).map((k) => this.records[k])); }
  hasRecords() { return Object.keys(this.records).length > 0; }
  record() {
    if (this.g.s.watch || this.g.s.list || this.g.s.task || this.g.s.lesson || this.g.s.sand) return 0;
    const s = this.g.s, key = s.map + s.era + s.me, best = this.records[key] || 0;
    if (this.lived() > best) { this.records[key] = this.lived(); this.store.set('rec', this.records); }
    return best;
  }

  /* ---------- Начало и конец партии ---------- */
  home() {
    this.coach.stop(); if (this.g) { this.save(); this.record(); }
    this.auto(false); this.layers.set(null); this.toast.clear();
    this.g = null; this.sel = null; this.march = null; this.view.game = null; this.view.clear();
    for (const id of ['hud', 'bar', 'sheet', 'quest', 'b-ties']) $(id).hidden = true;
    this.music.scene('menu', 'eu'); this.menu.home();
  }
  /* режим зрителя: ходы идут сами */
  auto(on) {
    clearTimeout(this.run); this.run = 0;
    if (this.g && this.g.s.watch) $('b-end').textContent = on ? 'Пауза' : 'Смотреть';
    if (!on) return;
    const step = () => {
      const g = this.g; if (!g || g.s.over || !g.s.watch) return this.auto(false);
      if (!this.dialog.isOpen && $('film').hidden && !document.hidden) this.endTurn(1);
      if (this.g && !this.g.s.over) this.run = setTimeout(step, Math.max(650, (this.view.cost || 0) * 3));
    };
    this.run = setTimeout(step, 60);
  }
  play(game, fresh) {
    this.coach.stop(); this.auto(false); this.undo = null; this.layers.set(null); $('film').hidden = true; $('app').classList.toggle('watch', !!game.s.watch); $('b-end').textContent = game.s.watch ? 'Смотреть' : 'Конец хода';
    this.g = game; this.menu.pick = null; this.sel = null; this.march = null;
    this.view.load(game.map); this.view.game = game; this.view.clear();
    $('home').hidden = $('setup').hidden = $('sheet').hidden = true; $('hud').hidden = $('bar').hidden = $('b-ties').hidden = false;
    this.view.resize(); this.toast.clear(); this.changed();
    const cap = game.s.c[game.s.me].cap; this.view.pad = this.pad(); this.view.go(cap, this.view.zoomFor(cap));
    if (game.s.watch) this.toast.show('Вы зритель: страны живут сами. Нажмите «Смотреть».', 4500);
    else if (fresh) this.toast.show(game.s.task ? TASKS[game.s.task].t : 'Нажмите на свою провинцию: там ваш флаг в золотой рамке.', 4500);
    this.queue(); if (fresh && !this.dialog.isOpen && !game.s.task) this.coach.tour('play');
  }
  /* партию, которую сейчас прервут, кладём отдельно: её можно вернуть */
  keepOld() { const old = this.saves.read('auto'); if (old && !old.over) this.saves.write('back', old); }
  load(slot) {
    /* сначала читаем нужную партию, потом прячем текущую: с «Прошлой партией» они меняются местами */
    const s = this.saves.read(slot);
    if (s && slot !== 'auto') this.keepOld();
    if (!s) { this.toast.show('Это сохранение повреждено, открыть его не получилось.'); if (!this.g) this.menu.home(); return; }
    this.play(new Game(s)); this.toast.show(`Загружено: ${s.c[s.me].n}, ${ad(this.g.year())}.`);
  }
  save() {
    if (this.g.s.lesson) return; /* урок не трогает партии игрока */
    if (this.g.s.over && !this.g.s.over.win) { this.saves.remove('auto'); return; }
    if (!this.saves.write('auto', this.g.s) && !this.warned) { this.warned = true; this.toast.show('Память браузера недоступна: партия не сохранится.', 6000); }
  }

  /* ---------- Обновление экрана ---------- */
  pad() { return { t: 60, b: 66, r: this.panel.width }; }
  /* карта к своей столице */
  goHome() { if (!this.g) return; const c = this.g.s.c[this.g.s.me].cap; if (this.g.s.prov[c].o !== this.g.s.me) return; this.view.pad = this.pad(); this.view.go(c, this.view.zoomFor(c)); this.sound.play('tap'); }
  undoMove() {
    const U = this.undo, g = this.g; this.undo = null; if (!U || U.turn !== g.s.turn) return this.refresh();
    const A = g.s.prov[U.from], B = g.s.prov[U.to]; if (A.o !== g.s.me || B.o !== g.s.me || U.army.some((v, i) => B.t[i] + (U.rail ? B.a[i] : 0) < v)) return this.refresh();
    U.army.forEach((v, i) => { const t = Math.min(v, B.t[i]); B.t[i] -= t; B.a[i] -= v - t; A.a[i] += v; }); if (U.g && B.g === U.g && !A.g) { A.g = U.g; delete B.g; }
    this.toast.show('Войска вернулись.'); this.sel = this.view.sel = U.from; this.changed();
  }
  feat() {
    const g = this.g; if (g.s.watch || g.s.lesson || g.s.sand) return;
    /* то, что было у страны с самого начала, достижением не считается */
    if (!g.s.had) g.s.had = g.s.turn === 0 && !g.s.did.take ? Object.keys(FEATS).filter((k) => FEATS[k][2](g)) : [];
    for (const k in FEATS) if (!this.feats[k] && !g.s.had.includes(k) && FEATS[k][2](g)) { this.feats[k] = Date.now(); this.store.set('feats', this.feats); this.toast.show(`🏅 Достижение: ${FEATS[k][0]}`, 4200); this.sound.play('win'); }
  }
  changed() { this.feat(); this.quests.check(); this.save(); this.refresh(); }
  refresh() {
    const g = this.g, me = g.s.c[g.s.me], inc = g.income(g.s.me);
    $('res').innerHTML = RULES.RES.map((r, i) => `<div title="${RULES.RES_NAME[r]}: ${me.res[i]}">${ico(r)}<span>${much(me.res[i])}<small class="${inc[i] < 0 ? 'neg' : ''}">${inc[i] < 0 ? '−' : '+'}${Math.abs(inc[i])}</small></span></div>`).join('');
    { const e = g.ecoMul(g.s.me); $('res').classList.toggle('boom', e > 1); $('res').classList.toggle('slump', e < 1); }
    $('year').innerHTML = `${g.s.watch ? '' : flagOf(g, g.s.me)}${ad(g.year())}<i>, ${g.half()}</i>`;
    $('who').textContent = g.s.watch ? `Стран на карте: ${g.alive().length}` : `${g.who(g.s.me)}, ${years(Math.floor(me.r.age))}. ${g.s.task ? `Осталось: ${years(Math.max(0, Math.ceil((TASKS[g.s.task].turns - g.s.turn) / 2)))}` : `Вы правите: ${years(this.lived())}`}`;
    $('b-power').innerHTML = `${ico('bal')}<b>${Math.round(me.st)}%</b><small>Порядок</small>`; $('b-power').className = me.st < 25 ? 'low' : me.st < 42 ? 'mid' : '';
    const war = g.alive().some((o) => g.atWar(g.s.me, o));
    this.music.scene(me.st < 30 ? 'crisis' : war ? 'war' : 'peace', me.reg, g.year(), g.far(g.s.me));
    document.querySelector('[data-open=tech]').classList.toggle('shut', !g.s.watch && !g.open('tech')); document.querySelector('[data-open=tech]').classList.toggle('ready', !g.s.watch && g.open('tech') && g.canStudy(g.s.me));
    document.querySelector('[data-open=power]').classList.toggle('ready', !g.s.watch && g.open('arch') && g.archReady(g.s.me));
    this.panel.draw(); this.layers.draw(); this.fitHud(); this.view.draw(); this.quests.glow();
  }
  /* узкий экран или открытая панель: лишнее прячем, главное остаётся на виду */
  fitHud() {
    const el = $('app'), free = el.clientWidth - this.panel.width;
    el.style.setProperty('--sheet', this.panel.width + 'px');
    el.classList.toggle('side', this.panel.width > 0); el.classList.toggle('mid', free < 760); el.classList.toggle('tight', free < 520); el.classList.toggle('tiny', free < 400);
  }
  did(what, sound) { if (what === 'hire') this.undo = null; const d = this.g.s.did; d[what] = (d[what] || 0) + 1; if (sound) this.sound.play(sound); }

  /* ---------- Карта и походы ---------- */
  tapMap(id) {
    this.tapAt = performance.now();
    if (this.g) this.select(id === this.sel && !this.march ? null : id); else if (this.menu.pick) this.menu.tapMap(id);
  }
  select(id) {
    if (this.march) {
      const M = this.march;
      if (id && M.to.includes(id)) return this.attack(M.from, id, M.share);
      if (id && id !== M.from) return this.sendFar(M.from, id, M.share);
      this.march = null; this.view.targets.clear();
    }
    /* на карте отношений первое нажатие выбирает страну, второе открывает землю */
    if (id && this.view.layer === 'ties' && this.g.s.prov[id].o && this.g.s.prov[id].o !== this.view.tieAt && this.g.seenP(id)) { this.sound.play('tap'); this.sel = this.view.sel = null; this.refresh(); this.layers.ties(this.g.s.prov[id].o); return; }
    this.sel = this.view.sel = id; this.refresh(); this.view.pad = this.pad();
    if (id) { this.sound.play('tap'); this.view.go(id); }
  }
  startMarch(from) {
    const to = this.g.P[from].adj.filter((q) => this.g.canGo(from, q));
    this.march = { from, share: this.g.s.c[this.g.s.me].cap === from && this.g.sum(this.g.s.prov[from].a) > 1 ? 1 : 0, to }; this.view.targets = new Set(to); this.panel.draw(); this.fitHud(); $('quest').hidden = true; this.toast.clear();
    this.view.pad = this.pad(); this.view.frame([from, ...to]);
  }
  stopMarch() { this.march = null; this.view.targets.clear(); this.quests.check(); this.refresh(); }
  /* далёкая земля: армия пойдёт сама, по одной провинции за ход */
  sendFar(from, to, share) {
    const g = this.g, no = g.wayNo(from, to), foe = g.s.prov[to].o;
    /* с мирной страной сначала надо объявить войну: окно открываем сразу */
    if (no && foe && foe !== g.s.me && g.seenP(to) && !g.atWar(g.s.me, foe)) { this.march = null; this.view.targets.clear(); this.sel = this.view.sel = to; this.refresh(); if (g.hasPact(g.s.me, foe) || g.lordOf(g.s.me)) return this.toast.show(`${g.s.c[foe].n}: договор о мире, напасть нельзя.`, 4200); return this.windows.askWar(foe); }
    if (no) { this.sound.play('lose'); return this.toast.show(no, 4200); }
    const n = g.wayFind(from, to).length - 1, last = g.s.log[0];
    this.march = null; this.undo = null; this.view.targets.clear(); g.waySend(from, to, g.split(from, share ? 0.5 : 1)); this.sound.play('tap');
    const w = g.ways().find((x) => x.to === to), stop = g.s.log[0] !== last && !w;
    this.toast.show(stop ? g.s.log[0].t : `Армия пошла: ${g.P[to].name}. Дойдёт через ${turns(n - 1)}, если не встретит сильного врага.`, 4500);
    this.sel = this.view.sel = w ? w.at : from; g.checkEnd(); this.changed(); this.queue();
  }
  /* share: 0 — все войска, 1 — половина */
  attack(from, to, share) {
    const g = this.g, name = g.P[to].name, army = g.split(from, share ? 0.5 : 1), lead = g.s.prov[from].g, old = g.s.prov[to], help = old.o && old.o !== g.s.me && !g.mine(to, g.s.me) ? Math.round(g.militia(to)) : 0, wall = old.b.wall, k0 = g.odds(g.s.me, army, to, from), n0 = g.sum(army), foes = g.troops(to), foe = foes && g.unitKinds()[foes.indexOf(Math.max(...foes))][1], r = (g.gave = null, g.move(from, to, army));
    this.undo = r && r.moved ? { from, to, army, rail: r.rail, g: lead && !g.s.prov[from].g ? lead : null, turn: g.s.turn } : null;
    this.march = null; this.view.targets.clear();
    if (!r) return this.refresh();
    const sea = g.seaPair(from, to), kinds = g.unitKinds(), who = sea ? g.shipKind('ship')[1] : kinds[army.indexOf(Math.max(...army))][1]; this.view.fly(from, to, who, null, r.moved ? null : { win: r.win, lostA: r.lostA, lostD: r.lostD, age: g.year(), foe: r.lostD > 0 ? foe : null });
    if (r.moved) { this.sound.play(sea ? 'creak' : 'march'); this.toast.show(`Войска пришли: ${name}.${r.rail ? ' По рельсам: можно идти дальше.' : ''}`); }
    else {
      const y = g.year(); const hit = y < 1480 ? 'sword' : y < 1916 ? 'gun' : 'boom', wait = this.view.fxHold ? this.view.fxHold - performance.now() : 0;
      /* звук идёт вместе с картинкой: поход, удары, итог */
      if (wait > 900) { this.sound.play(sea ? 'creak' : 'march'); for (const t of [700, 1150]) setTimeout(() => this.sound.play(hit), t); if (r.win) this.view.fxFlag(to, this.view.flagPic(g.s.c[g.s.me].id || g.s.me, g.s.c[g.s.me], y), wait); } else this.sound.play(hit);
      setTimeout(() => this.sound.play(r.win ? 'win' : 'lose'), wait > 900 ? wait : 900); this.buzz(r.win ? 30 : [40, 60, 40]);
      this.fought = r.win ? 'won' : 'fail';
      /* итог показываем, когда бой на карте закончился */
      clearTimeout(this.sayT); const say = (t, ms) => { if (this.view.fxHold) this.sayT = setTimeout(() => { if (this.g === g) this.toast.show(t, ms); }, Math.max(0, this.view.fxHold - performance.now())); else this.toast.show(t, ms); };
      say(r.win ? `Победа! ${name} теперь ваша. Потери: ${units(r.lostA)}.${g.gave ? ` ${g.gave.n}: капитуляция. ${g.gave.part ? 'Половина земель теперь ваша!' : 'Все земли теперь ваши!'}` : ''}` : `Атака не удалась: ${name}. ${k0 > 0 && isFinite(k0) ? `Чтобы победить, нужно примерно ${units(Math.max(n0 + 1, Math.ceil(n0 * 1.25 / k0)))}.` : 'Приведите больше войск.'} Вы потеряли ${units(r.lostA)}${help ? `, врагу помогли жители${wall ? ' и стены' : ''}` : ''}.`, 6500);
      if (r.win) { this.did('take'); g.note(`Вы заняли провинцию ${name}.`, false, to); }
    }
    g.checkEnd(); this.sel = this.view.sel = to; this.changed(); this.queue();
  }
  /* переговоры: мир, торговля, требование сдачи, заговор */
  diplomat(what, o) {
    const g = this.g, T = (t) => this.toast.show(t);
    if (what === 'peace') { const early = g.warAge(o) <= 8; T(g.askPeace(o) ? 'Мир заключён на 6 лет.' : early ? 'Война только началась, враг не хочет мира.' : 'Мир отвергнут. Попробуйте позже.'); }
    if (what === 'trade') T(g.sinful(g.s.me) ? 'После ядерного удара с вами не торгуют.' : g.tradeFull() ? `Все торговые пути заняты: ${g.tradeMax(g.s.me)}. Стройте рынки и порты.` : g.askTrade(o) ? 'Договор подписан: +5 золота за ход.' : 'Купцы не договорились. Попробуйте позже.');
    if (what === 'ransom') T(g.payPeace(o) ? 'Золото уплачено, враг ушёл. Мир на 6 лет.' : 'Не хватает золота.');
    if (what === 'gift') { const b = g.banOn(g.s.me); if (b && !g.sinful(g.s.me) && b.by.includes(o) && g.can(g.s.me, g.giftCost())) delete g.s.ban[g.s.me]; }
    if (what === 'gift') T(g.sinful(g.s.me) ? 'После ядерного удара дары не принимают.' : g.gift(o) ? 'Дары приняты: мир на 5 лет.' : 'Дары не приняты.');
    if (what === 'demand') T(g.demand(o) ? 'Враг капитулировал. Его земли ваши!' : 'Враг отказался сдаваться.');
    if (what === 'plot') { const ok = g.plot(o); T(ok ? 'Заговор удался: у соседа новый правитель, порядок рушится.' : 'Заговор раскрыт! Это война.'); if (!ok) this.sound.play('war'); }
  }

  /* ---------- Ход ---------- */
  endTurn(n) {
    const g = this.g;
    if (!g || g.s.over || this.dialog.isOpen) return;
    this.march = null; this.undo = null; this.view.targets.clear();
    if (this.coach.light) this.coach.stop();
    const last = g.s.log[0], t0 = g.s.turn, gold0 = g.s.c[g.s.me].res[3], land0 = g.owned(g.s.me).length;
    /* в уроке чужие страны стоят на месте: иначе сосед мог занять нужную ученику землю */
    const still = g.s.lesson ? JSON.stringify([Object.entries(g.s.prov).filter((x) => x[1].o !== g.s.me), g.s.war]) : '';
    for (let i = 0; i < n; i++) { g.endTurn(); this.saves.ring(g.s); if (g.stop || g.s.over) break; }
    if (g.s.lesson) { g.s.event = null; g.s.q = []; g.s.offer = null; const [P, war] = JSON.parse(still); for (const [id, x] of P) g.s.prov[id] = x; g.s.war = war; g.own = null; } /* в уроке без случайностей */
    if (!g.s.watch) this.sound.play('turn');
    const fresh = g.s.log.slice(0, Math.max(0, g.s.log.indexOf(last) === -1 ? 3 : g.s.log.indexOf(last))).filter((l) => l.b);
    if (fresh.some((l) => l.t.startsWith('Захвачена ваша'))) { this.sound.play('lose'); this.buzz([60, 60, 60]); }
    /* важное вперёд: потери, осады и войны, потом набеги, последними стройка и знания */
    const rank = (t) => (/^(«|Захвачена|Осада|Болезнь|Санкции|Морская блокада|Разведка|Восстание|Союз|Вам на помощь|На стороне врага|Революция)|объявил|капитуляция/.test(t) ? 0 : /^(Построено|Изучено)/.test(t) ? 3 : t.startsWith('Набег') ? 1 : 2);
    fresh.sort((a, b) => rank(a.t) - rank(b.t)); (n > 1 ? fresh.filter((l) => !l.t.startsWith('Построено')) : fresh).slice(0, n > 1 ? 1 : 2).reverse().forEach((l) => this.toast.show(l.t, 5200));
    /* после перемотки: одна строка вместо россыпи мелких вестей */
    if (n > 1 && g.s.turn - t0 > 1 && !g.s.over && !g.s.watch) {
      const all = fresh.filter((l) => l.t.startsWith('Построено')), built = all.reduce((s, l) => s + l.t.split(';').length + (+(l.t.match(/и ещё (\d+)/) || [0, 0])[1]), 0), d = Math.round(g.s.c[g.s.me].res[3] - gold0), e = g.owned(g.s.me).length - land0;
      this.toast.show(`Прошло: ${years((g.s.turn - t0) / 2).replace('.', ',')}. ${[built ? `Построено зданий: ${built}` : '', `${built ? 'з' : 'З'}олото ${d < 0 ? '−' : '+'}${Math.abs(d)}`, e ? `провинций ${e < 0 ? '−' : '+'}${Math.abs(e)}` : ''].filter(Boolean).join(', ')}.${g.stop ? '' : ' Всё спокойно.'}`);
    }
    this.changed(); this.queue(); if (n === 1 && !this.dialog.isOpen && !g.s.lesson) this.view.clashes(g);
  }
  /* окна ждут своей очереди: конец партии, смена власти, событие, предложение мира */
  queue() {
    const g = this.g; if (!g || this.dialog.isOpen) return;
    const s = g.s;
    if (s.lesson) { s.q = []; s.event = null; s.offer = null; if (!s.over) return; }
    if (s.over && s.over.why === 'task') { const d = this.store.get('tasks', {}); d[s.task] = 1; this.store.set('tasks', d); }
    if (s.over) return this.windows.finish(s.over, this.record());
    if (s.q.length) return s.q[0].k === 'crown' ? this.windows.crown(s.q[0]) : s.q[0].k === 'rev' ? this.windows.revolution(s.q[0]) : this.windows.reply(s.q[0]);
    if (s.event !== null) return this.windows.event();
    if (s.offer) { const o = s.offer; s.offer = null; if (g.atWar(s.me, o)) this.windows.peaceOffer(o); }
  }
}

