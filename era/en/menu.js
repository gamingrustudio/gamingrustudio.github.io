/* English version of menu.js. Built by a script: edit the Russian file instead. */
const LAND_COLOR = { plain: '#8c9068', forest: '#61795f', mount: '#8b7a6c', desert: '#ab9468', jungle: '#4f7158', swamp: '#74855e', tundra: '#8d9a94', ice: '#c3cbc9' };
const MAP_ORDER = ['world', 'now', 'na', 'sa', 'oc', 'af', 'as', 'eu'];
const REGIONS = ['eu', 'as', 'af', 'na', 'sa', 'oc'];
const LEVELS = ["Easy", "Normal", "Hard"];
const LEVEL_NOTE = ["Enemies are weaker and leave you alone for a long time", "A fair fight", "Enemies are richer, unite early and often send assassins"];
class Menu {
  constructor(app) {
    this.app = app; this.pick = null;
    $('lands').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { app.sound.play('tap'); this.openSetup(b.dataset.map); } });
    $('setup').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.click(b.dataset); });
    $('b-continue').addEventListener('click', () => app.load('auto'));
    $('home').addEventListener('click', (e) => { const b = e.target.closest('[data-page]'); if (b) { app.sound.play('tap'); this.page(b.dataset.page); } });
    $('ver').textContent = `Version ${VERSION}`;
    $('b-gear').addEventListener('click', () => { app.sound.play('tap'); app.windows.more(); });
    $('b-learn').addEventListener('click', () => { app.sound.play('tap'); app.coach.start(); });
    $('b-museum').addEventListener('click', () => { app.sound.play('page'); app.windows.museum(); });
    $('tasks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; app.sound.play('tap'); this.task(b.dataset.task); });
  }
  page(name) {
    for (const k of ['main', 'lands', 'tasks']) $('pg-' + k).hidden = k !== name;
    $('home').scrollTop = 0;
    if (name === 'tasks') { this.tasks(); const n = Object.keys(this.app.store.get('tasks', {})).length, L = Object.keys(TASKS).filter((k) => TASKS[k].need && TASKS[k].need <= n); if ($('tasks').querySelector('.fresh')) this.app.sound.play('win'); this.app.store.set('opened', L); }
  }
  home() {
    this.pick = null; $('setup').hidden = true; $('home').hidden = false; this.page('main');
    const last = this.app.saves.info('auto'), b = $('b-continue');
    b.hidden = !last;
    $('b-new').classList.toggle('act', !last); $('b-learn').classList.toggle('hot', !this.app.store.get('learned', 0));
    if (last) b.innerHTML = `Continue<small>${last.name}, ${ad(last.year)}</small>`;
    this.tasks();
    $('lands').innerHTML = MAP_ORDER.map((id) => this.card(id)).join('');
  }
  card(id) {
    const m = MAPS[id], best = this.app.bestOn(id);
    return `<button data-map="${id}" class="${id === 'world' || id === 'now' ? 'all' : ''}"><img src="assets/lands/${id}.webp" alt="" decoding="async"><span>${m.name}<small>${provs(m.provinces.length)}${best ? `, record: ${years(best)}` : ''}</small></span></button>`;
  }
  tasks() {
    const S = this.app.store, done = S.get('tasks', {}), all = Object.keys(TASKS), n = all.filter((k) => done[k]).length, seen = S.get('opened', []), left = all.length - n;
    $('tasks-n').innerHTML = `<b>Completed ${n} of ${all.length}</b><i><s style="width:${n / all.length * 100}%"></s></i>`;
    $('tasks').innerHTML = art(all.map((k) => {
      const T = TASKS[k], shut = (T.need || 0) > n, fresh = !!T.need && !shut && !done[k] && !seen.includes(k), more = T.need - n;
      return `<button data-task="${k}" class="${shut ? 'shut' : ''}${fresh ? ' fresh' : ''}" ${shut ? 'aria-disabled="true"' : ''}><span class="shot"><img src="assets/lands/${T.map}.webp" alt="" loading="lazy">${shut ? "<img class=\"lk\" src=\"assets/lock.webp\" alt=\"Locked\">" : fresh ? lockAnim() : ''}</span><b>${done[k] ? '✅ ' : ''}${T.n}</b><small>${shut ? `Opens after ${plural(more, "game", "games", "games")}` : T.t}</small><em>${LEVELS[T.diff]}, ${years(T.turns / 2)}</em></button>`;
    }).join(''));
  }
  task(k) {
    const shut = (TASKS[k].need || 0) - Object.keys(this.app.store.get('tasks', {})).length; if (shut > 0) return this.app.toast.show(`🔒 Complete ${plural(shut, "short game", "short games", "short games")} first.`);
    const T = TASKS[k], A = this.app, last = A.saves.info('auto');
    const go = () => { if (last) A.keepOld(); const g = Game.create(T.map, T.era, T.me, (Date.now() % 1e9) + 1, T.diff); g.s.task = k; A.play(g, true); };
    A.dialog.ask(T.n, `${T.t}${T.land ? `</p><p class="small">Needed: ${T.land.split(' ').map((p) => MAPS[T.map].provinces.find((x) => x.id === p).name).join(', ')}.` : ''}${last ? ` The game “${last.name}, ${ad(last.year)}” will stay in the save “Previous game”.` : ''}`, "Start", go);
  }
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
    const q = (P.q || '').toLowerCase().replace(/ё/g, "е"), fits = (d) => !q || d[1].toLowerCase().replace(/ё/g, "е").includes(q);
    const chip = (d) => `<button data-c="${d[0]}" aria-pressed="${d[0] === P.me}">${flagOf(demo, d[0])}${d[1]}</button>`;
    const group = (r) => { const L = list.filter((d) => (!r || d[5] === r) && fits(d)); return L.length ? `${r ? `<p class="part">${MAPS[r].name}</p>` : ''}<div class="pick">${L.map(chip).join('')}</div>` : ''; };
    const best = list.slice().sort((a, b) => b[3].split(' ').length - a[3].split(' ').length).slice(0, 4);
    const has = CHAPTERS.map((x, i) => Y.some((k) => STARTS[k].ch === i)), at = Y.indexOf(P.era), tag = (k) => `${yearTag(STARTS[Y[k]].y)}<small>${STARTS[Y[k]].e}</small>`;
    const lands = () => (big ? REGIONS : [null]).map(group).join('') || "<p class=\"small\">There is no such country in this year.</p>";
    el.innerHTML = `<div class="top"><h2>${MAPS[P.map].name}</h2><button class="why" data-why aria-label="Explain this window">?</button><button class="x" data-home aria-label="Back to the maps">${ico('x')}</button></div>
    <div class="tale"><div class="row"><h3 class="flagrow">${flagOf(demo, P.me)}${c.n}</h3>${btn('data-flag', "Change flag")}</div><p>${c.txt}</p><p class="small">${trait[0]}: ${trait[1]}. Starting lands: ${provs(n)}.</p></div>
    <p class="part">Easier to begin with</p><div class="pick one">${best.map(chip).join('')}</div>
    <p class="part">Time</p>
    <div class="chap"><button data-era="${Y[at - 1] ?? ''}" ${at < 1 ? 'disabled' : ''} aria-label="Earlier">‹</button><b id="s-year">${tag(at)}</b><button data-era="${Y[at + 1] ?? ''}" ${at > Y.length - 2 ? 'disabled' : ''} aria-label="Later">›</button></div>
    <input type="range" class="yr" id="s-slide" min="0" max="${Y.length - 1}" value="${at}" aria-label="Starting year">
    <div class="dots">${CHAPTERS.map((x, i) => (has[i] ? `<button data-ch="${i}" aria-pressed="${i === P.ch}" aria-label="Chapter ${i + 1}. ${x[0]}"><span>${i + 1}</span></button>` : '')).join('')}</div>
    <p class="small chn">Chapter ${P.ch + 1}. ${CHAPTERS[P.ch][0]}. ${CHAPTERS[P.ch][1]}</p>
    <div class="eras">${Y.filter((i) => STARTS[i].ch === P.ch).map((i) => `<button data-era="${i}" aria-pressed="${i === P.era}"><b>${yearTag(STARTS[i].y)}</b><small>${STARTS[i].e}</small></button>`).join('')}</div>
    ${S0.v ? `<p class="small">${NOW_NOTE[S0.v]} This is a game: the map does not express anyone's opinion about borders. The smallest countries are not shown.</p>` : S0.y < 1000 ? "<p class=\"small\">Borders of that time are approximate, and the signs on the flags were invented for the game.</p>" : S0.y === 1939 ? "<p class=\"small\">The sign of Germany in this year is a neutral one: Nazi symbols are not shown in the game.</p>" : S0.y === 1991 || S0.y === 2008 ? "<p class=\"small\">Modern flags are shown in this year.</p>" : ''}
    <p class="part">Difficulty</p>${seg('d', LEVELS, P.diff)}<p class="small">${LEVEL_NOTE[P.diff]}.</p>${seg('mode', ["Simple", "Full", "Sandbox"], P.sand ? 2 : P.easy ? 0 : 1)}<p class="small">${P.sand ? "Everything is allowed: troops, land and gold for free. Records do not count" : P.easy ? "New things open one by one over the first 36 years. Best for a start" : "All features at once"}.</p>
    <p class="part">Country: ${list.length} in total. You can also tap the map</p>${list.length > 24 ? `<input class="field" type="search" id="s-find" placeholder="Find a country" maxlength="24" autocomplete="off" aria-label="Find a country">` : ''}<div id="s-lands">${lands()}</div>
    <div class="foot"><button class="act" data-start>Start: ${c.n}</button><button data-start="watch" aria-label="Spectator mode">Watch without playing</button></div>`;
    const f = $('s-find'); if (f) { f.value = P.q || ''; f.addEventListener('input', () => { P.q = f.value.trim(); const z = P.q.toLowerCase().replace(/ё/g, "е"); $('s-lands').innerHTML = (big ? REGIONS : [null]).map((r) => { const L = list.filter((d) => (!r || d[5] === r) && (!z || d[1].toLowerCase().replace(/ё/g, "е").includes(z))); return L.length ? `${r ? `<p class="part">${MAPS[r].name}</p>` : ''}<div class="pick">${L.map(chip).join('')}</div>` : ''; }).join('') || "<p class=\"small\">There is no such country in this year.</p>"; }); }
    const sl = $('s-slide'); sl.addEventListener('input', () => { $('s-year').innerHTML = tag(+sl.value); }); sl.addEventListener('change', () => { this.app.sound.play('tap'); this.setEra(Y[+sl.value]); });
    const v = this.app.view; v.game = demo; v.pad = { t: 8, b: 8, r: el.offsetWidth };
    if (fit) { v.resize(); v.fit(); if (big) { v.go(c.cap, v.z * 2.6); } } else { el.scrollTop = y; v.draw(); }
  }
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
      this.app.dialog.ask("Start a new game?", `${last.name}, ${ad(last.year)}: this game will stay in the save “Previous game”.`, "Start", () => { this.app.keepOld(); go(); });
    }
  }
}
