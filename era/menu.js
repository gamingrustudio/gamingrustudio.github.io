/* Главное меню и выбор страны. */
const LAND_COLOR = { plain: '#8c9068', forest: '#61795f', mount: '#8b7a6c', desert: '#ab9468', jungle: '#4f7158', swamp: '#74855e', tundra: '#8d9a94', ice: '#c3cbc9' };
const MAP_ORDER = ['world', 'now', 'na', 'sa', 'oc', 'af', 'as', 'eu'];
const REGIONS = ['eu', 'as', 'af', 'na', 'sa', 'oc'];
const LEVELS = ['Легко', 'Обычно', 'Трудно'];
const LEVEL_NOTE = ['Враги слабее и долго вас не трогают', 'Честная борьба', 'Враги богаче, рано собирают союзы и часто подсылают убийц'];

class Menu {
  constructor(app) {
    this.app = app; this.pick = null;
    $('lands').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { app.sound.play('tap'); this.openSetup(b.dataset.map); } });
    $('setup').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.click(b.dataset); });
    $('b-continue').addEventListener('click', () => app.load('auto'));
    $('b-load').addEventListener('click', () => app.windows.saves());
    $('home').addEventListener('click', (e) => { const b = e.target.closest('[data-page]'); if (b) { app.sound.play('tap'); this.page(b.dataset.page); } });
    $('ver').textContent = `Версия ${VERSION}`;
    $('b-rate').addEventListener('click', () => { app.sound.play('tap'); app.windows.rate(); });
    $('b-about').addEventListener('click', () => { app.sound.play('page'); app.windows.about(); });
    $('b-bug').addEventListener('click', () => { app.sound.play('tap'); app.windows.bug(); });
    $('b-learn').addEventListener('click', () => { app.sound.play('tap'); app.coach.start(); });
    $('b-editor').addEventListener('click', () => { app.sound.play('tap'); app.editor.open(); });
    $('b-set').addEventListener('click', () => app.windows.settings());
    $('b-museum').addEventListener('click', () => { app.sound.play('page'); app.windows.museum(); });
    $('b-help').addEventListener('click', () => app.windows.help());
    $('tasks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; app.sound.play('tap'); this.task(b.dataset.task); });
  }

  /* главное меню и его страницы: карты и короткие игры */
  page(name) {
    for (const k of ['main', 'lands', 'tasks']) $('pg-' + k).hidden = k !== name;
    $('home').scrollTop = 0;
    if (name === 'tasks') { this.tasks(); const n = Object.keys(this.app.store.get('tasks', {})).length, L = Object.keys(TASKS).filter((k) => TASKS[k].need && TASKS[k].need <= n); if ($('tasks').querySelector('.fresh')) this.app.sound.play('win'); this.app.store.set('opened', L); }
  }

  home() {
    this.pick = null; $('setup').hidden = true; $('home').hidden = false; this.page('main');
    const last = this.app.saves.info('auto'), b = $('b-continue');
    b.hidden = !last; $('b-load').hidden = !this.app.saves.any();
    $('b-new').classList.toggle('act', !last); $('b-learn').classList.toggle('hot', !this.app.store.get('learned', 0));
    if (last) b.innerHTML = `Продолжить<small>${last.name}, ${ad(last.year)}</small>`;
    this.tasks();
    $('lands').innerHTML = MAP_ORDER.map((id) => this.card(id)).join('');
  }
  card(id) {
    const m = MAPS[id], best = this.app.bestOn(id);
    return `<button data-map="${id}" class="${id === 'world' || id === 'now' ? 'all' : ''}"><img src="assets/lands/${id}.webp" alt="" decoding="async"><span>${m.name}<small>${provs(m.provinces.length)}${best ? `, рекорд: ${years(best)}` : ''}</small></span></button>`;
  }

  /* короткие игры: рисунок карты, сложность и замок, пока игра закрыта */
  tasks() {
    const S = this.app.store, done = S.get('tasks', {}), all = Object.keys(TASKS), n = all.filter((k) => done[k]).length, seen = S.get('opened', []), left = all.length - n;
    $('tasks-n').innerHTML = `<b>Пройдено ${n} из ${all.length}</b><i><s style="width:${n / all.length * 100}%"></s></i>`;
    $('tasks').innerHTML = art(all.map((k) => {
      const T = TASKS[k], shut = (T.need || 0) > n, fresh = !!T.need && !shut && !done[k] && !seen.includes(k), more = T.need - n;
      return `<button data-task="${k}" class="${shut ? 'shut' : ''}${fresh ? ' fresh' : ''}" ${shut ? 'aria-disabled="true"' : ''}><span class="shot"><img src="assets/lands/${T.map}.webp" alt="" loading="lazy">${shut ? '<img class="lk" src="assets/lock.webp" alt="Закрыто">' : fresh ? lockAnim() : ''}</span><b>${done[k] ? '✅ ' : ''}${T.n}</b><small>${shut ? `Откроется, когда пройдёте ещё ${plural(more, 'игру', 'игры', 'игр')}` : T.t}</small><em>${LEVELS[T.diff]}, ${years(T.turns / 2)}</em></button>`;
    }).join(''));
  }

  task(k) {
    const shut = (TASKS[k].need || 0) - Object.keys(this.app.store.get('tasks', {})).length; if (shut > 0) return this.app.toast.show(`🔒 Сначала пройдите ещё ${plural(shut, 'короткую игру', 'короткие игры', 'коротких игр')}.`);
    const T = TASKS[k], A = this.app, last = A.saves.info('auto');
    const go = () => { if (last) A.keepOld(); const g = Game.create(T.map, T.era, T.me, (Date.now() % 1e9) + 1, T.diff); g.s.task = k; A.play(g, true); };
    A.dialog.ask(T.n, `${T.t}${T.land ? `</p><p class="small">Нужны: ${T.land.split(' ').map((p) => MAPS[T.map].provinces.find((x) => x.id === p).name).join(', ')}.` : ''}${last ? ` Партия «${last.name}, ${ad(last.year)}» останется в сохранении «Прошлая партия».` : ''}`, 'Начать', go);
  }
  /* годы начала для этой карты по порядку; мир и современный мир — одна семья */
  years(map) { const w = map === 'world' || map === 'now'; return STARTS.map((S, i) => i).filter((i) => (w ? HISTORY[STARTS[i].map || 'world'][i] : !STARTS[i].map && HISTORY[map][i])).filter((i) => w || HISTORY[map][i].length > 2).sort((a, b) => STARTS[a].y - STARTS[b].y || a - b); }
  openSetup(map) {
    const era = map === 'now' ? STARTS.findIndex((S) => S.v === 'fact') : map === 'world' ? 0 : 0;
    this.pick = { map, easy: this.app.store.get('mode', this.app.hasRecords() ? 1 : 0) ? 0 : 1, era, me: (HISTORY[map][era].find((c) => c[0] === 'br') || HISTORY[map][era][0])[0], diff: this.app.hasRecords() ? 1 : 0, ch: STARTS[era].ch };
    $('home').hidden = true; $('setup').hidden = false;
    this.app.view.load(MAPS[map]); this.app.view.clear(); this.draw(true); this.app.coach.tour('setup');
  }
  setEra(i) {
    const P = this.pick, map = STARTS[i].map || (P.map === 'now' ? 'world' : P.map); P.era = i; P.ch = STARTS[i].ch;
    if (map !== P.map) { P.map = map; this.app.view.load(MAPS[map]); this.app.view.clear(); }
    this.draw(true);
  }
  draw(fit) {
    const P = this.pick, list = HISTORY[P.map][P.era], el = $('setup'), y = el.scrollTop, Y = this.years(P.map), S0 = STARTS[P.era], big = P.map === 'world' || P.map === 'now';
    if (!list.some((c) => c[0] === P.me)) P.me = (list.find((c) => ['egypt', 'rome', 'france', 'tj'].includes(c[0])) || list[0])[0];
    const demo = Game.create(P.map, P.era, P.me, 5, P.diff), c = demo.s.c[P.me]; if (P.fl && P.fl[0] === P.me) c.fl = P.fl[1]; const trait = RULES.TRAIT[c.tr], n = demo.owned(P.me).length;
    const q = (P.q || '').toLowerCase().replace(/ё/g, 'е'), fits = (d) => !q || d[1].toLowerCase().replace(/ё/g, 'е').includes(q);
    const chip = (d) => `<button data-c="${d[0]}" aria-pressed="${d[0] === P.me}">${flagOf(demo, d[0])}${d[1]}</button>`;
    const group = (r) => { const L = list.filter((d) => (!r || d[5] === r) && fits(d)); return L.length ? `${r ? `<p class="part">${MAPS[r].name}</p>` : ''}<div class="pick">${L.map(chip).join('')}</div>` : ''; };
    /* за большие страны играть проще */
    const best = list.slice().sort((a, b) => b[3].split(' ').length - a[3].split(' ').length).slice(0, 4);
    const has = CHAPTERS.map((x, i) => Y.some((k) => STARTS[k].ch === i)), step = (d) => { let k = P.ch + d; while (has[k] === false) k += d; return has[k] ? k : -1; };
    const lands = () => (big ? REGIONS : [null]).map(group).join('') || '<p class="small">Такой страны в этом году нет.</p>';
    el.innerHTML = `<div class="top"><h2>${MAPS[P.map].name}</h2><button class="why" data-why aria-label="Объяснить это окно">?</button><button class="x" data-home aria-label="Назад к картам">${ico('x')}</button></div>
    <div class="tale"><div class="row"><h3 class="flagrow">${flagOf(demo, P.me)}${c.n}</h3>${btn('data-flag', 'Сменить флаг')}</div><p>${c.txt}</p><p class="small">${trait[0]}: ${trait[1]}. Земли на старте: ${provs(n)}.</p></div>
    <p class="part">Проще начать</p><div class="pick one">${best.map(chip).join('')}</div>
    <p class="part">Время</p>
    <div class="chap"><button data-ch="${step(-1)}" ${step(-1) < 0 ? 'disabled' : ''} aria-label="Предыдущая глава">‹</button><b>Глава ${P.ch + 1}. ${CHAPTERS[P.ch][0]}<small>${CHAPTERS[P.ch][1]}</small></b><button data-ch="${step(1)}" ${step(1) < 0 ? 'disabled' : ''} aria-label="Следующая глава">›</button></div>
    <div class="dots">${CHAPTERS.map((x, i) => (has[i] ? `<button data-ch="${i}" aria-pressed="${i === P.ch}" aria-label="Глава ${i + 1}. ${x[0]}"><span>${i + 1}</span></button>` : '')).join('')}</div>
    <div class="eras">${Y.filter((i) => STARTS[i].ch === P.ch).map((i) => `<button data-era="${i}" aria-pressed="${i === P.era}"><b>${yearTag(STARTS[i].y)}</b><small>${STARTS[i].e}</small></button>`).join('')}</div>
    ${S0.v ? `<p class="small">${NOW_NOTE[S0.v]} Это игра: карта не выражает ничьего мнения о границах. Самые маленькие страны не показаны.</p>` : S0.y < 1000 ? '<p class="small">Границы того времени примерные, а знаки на флагах придуманы для игры.</p>' : S0.y === 1939 ? '<p class="small">Знак Германии в этом году условный: символы нацистов в игре не показаны.</p>' : S0.y === 1991 ? '<p class="small">Флаги в этом году показаны современные.</p>' : ''}
    <p class="part">Сложность</p>${seg('d', LEVELS, P.diff)}<p class="small">${LEVEL_NOTE[P.diff]}.</p>${seg('mode', ['Простой', 'Полный', 'Песочница'], P.sand ? 2 : P.easy ? 0 : 1)}<p class="small">${P.sand ? 'Всё можно: войска, земли и золото бесплатно. Рекорды не считаются' : P.easy ? 'Новое открывается по одному за первые 36 лет. Лучше для начала' : 'Все возможности сразу'}.</p>
    <p class="part">Страна: всего ${list.length}. Можно нажать и на карте</p>${list.length > 24 ? `<input class="field" type="search" id="s-find" placeholder="Найти страну" maxlength="24" autocomplete="off" aria-label="Найти страну">` : ''}<div id="s-lands">${lands()}</div>
    <div class="foot"><button class="act" data-start>Начать: ${c.n}</button><button data-start="watch" aria-label="Режим зрителя">Смотреть без игры</button></div>`;
    const f = $('s-find'); if (f) { f.value = P.q || ''; f.addEventListener('input', () => { P.q = f.value.trim(); const z = P.q.toLowerCase().replace(/ё/g, 'е'); $('s-lands').innerHTML = (big ? REGIONS : [null]).map((r) => { const L = list.filter((d) => (!r || d[5] === r) && (!z || d[1].toLowerCase().replace(/ё/g, 'е').includes(z))); return L.length ? `${r ? `<p class="part">${MAPS[r].name}</p>` : ''}<div class="pick">${L.map(chip).join('')}</div>` : ''; }).join('') || '<p class="small">Такой страны в этом году нет.</p>'; }); }
    const v = this.app.view; v.game = demo; v.pad = { t: 8, b: 8, r: el.offsetWidth };
    if (fit) { v.resize(); v.fit(); if (big) { v.go(c.cap, v.z * 2.6); } } else { el.scrollTop = y; v.draw(); }
  }
  /* нажатие на карту во время выбора */
  tapMap(id) { if (this.app.editor.on) return id && this.app.editor.tap(id); const o = id && this.app.view.game.s.prov[id].o; if (o) { this.pick.me = o; $('setup').scrollTop = 0; this.draw(); } }
  click(d) {
    const P = this.pick; this.app.sound.play('tap');
    if ('home' in d) { this.app.home(); return this.page('lands'); }
    if ('why' in d) return this.app.coach.again('setup');
    if (d.ch) { const L = this.years(P.map).filter((i) => STARTS[i].ch === +d.ch); if (L.length) this.setEra(L[0]); return; }
    if (d.era) return this.setEra(+d.era);
    if (d.c) { P.me = d.c; $('setup').scrollTop = 0; this.draw(); const v = this.app.view, G = v.game; return P.map === 'world' || P.map === 'now' ? v.go(G.s.c[P.me].cap) : undefined; }
    if (d.mode) { P.easy = d.mode === '0' ? 1 : 0; P.sand = d.mode === '2' ? 1 : 0; this.app.store.set('mode', Math.min(1, +d.mode)); return this.draw(); }
    if ('flag' in d) { const c = this.app.view.game.s.c[P.me], A = this.app; return A.windows.flags(c.n, flagSpec(P.me, c, this.app.view.game.year()), c.color, (f) => { P.fl = [P.me, f]; A.dialog.close(); this.draw(); }, () => A.dialog.close()); }
    if (d.d) { P.diff = +d.d; return this.draw(); }
    if ('start' in d) {
      const go = () => { const g = Game.create(P.map, P.era, P.me, (Date.now() % 1e9) + 1, d.start ? 1 : P.diff); if (P.easy && !d.start) g.s.easy = 1; if (P.sand && !d.start) g.s.sand = 1; if (P.fl && P.fl[0] === P.me) g.s.c[P.me].fl = P.fl[1]; if (d.start) { g.s.watch = 1; delete g.s.known; } this.app.play(g, true); }, last = this.app.saves.info('auto');
      if (!last) return go();
      this.app.dialog.ask('Начать новую игру?', `${last.name}, ${ad(last.year)}: эта партия останется в сохранении «Прошлая партия».`, 'Начать', () => { this.app.keepOld(); go(); });
    }
  }
}
