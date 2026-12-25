/* English version of nice.js. Built by a script: edit the Russian file instead. */
class Isle {
  constructor(app) {
    this.app = app; this.q = []; this.el = document.createElement('button'); this.el.id = 'isle'; this.el.hidden = true; $('app').append(this.el);
    this.el.addEventListener('click', () => { const go = this.go; this.hide(); if (go && app.g && !app.dialog.isOpen) { app.sound.play('tap'); go(); } });
  }
  static of(t) { return /^(🏅|Researched|Goal reached|Deed of the age complete|A new age|The Wonder is complete|Task complete)/.test(t); }
  show(t) { if (this.now === t || this.q.includes(t)) return; this.q.push(t); while (this.q.length > 3) this.q.shift(); if (this.el.hidden) this.next(); }
  next() {
    if (this.app.dialog.isOpen) { this.now = ''; this.el.hidden = true; clearTimeout(this.t); if (this.q.length) this.t = setTimeout(() => this.next(), 500); return; }
    const t = this.now = this.q.shift(); if (!t) { this.el.hidden = true; return; } const A = this.app, W = A.windows;
    this.go = t === A.questText ? () => Way.quest(A) : /^Researched/.test(t) ? () => W.tech() : /^(🏅|Goal)/.test(t) ? () => W.logTab(t.startsWith('🏅') ? 2 : 1) : null;
    this.el.innerHTML = `<span>${art(safeText(t))}</span>`; this.el.classList.toggle('side', !A.sel && $('app').clientWidth >= 700); this.el.hidden = false; this.el.classList.remove('off'); void this.el.offsetWidth; this.el.classList.add('on');
    clearTimeout(this.t); this.t = setTimeout(() => this.hide(), Math.min(4600, 2200 + t.length * 26));
  }
  hide() { clearTimeout(this.t); this.el.classList.remove('on'); this.now = ''; this.t = setTimeout(() => this.next(), 260); }
  clear() { this.q = []; clearTimeout(this.t); this.el.hidden = true; this.now = ''; this.el.classList.remove('on'); }
}
{
  const show = Toast.prototype.show, clear = Toast.prototype.clear;
  Toast.prototype.show = function (t, ms) { if (this.isle && Isle.of(t)) return this.isle.show(t); return show.call(this, t, ms); };
  Toast.prototype.clear = function () { clear.call(this); };
  const click = Panel.prototype.click, changed = App.prototype.changed, refresh = App.prototype.refresh, home = App.prototype.home;
  App.prototype.changed = function () { this.stamp = (this.stamp || 0) + 1; if (this.oops) this.noOops(); changed.call(this); };
  App.prototype.noOops = function () { clearTimeout(this.oopsT); this.oops = null; $('oops').hidden = true; };
  App.prototype.oopsBack = function () {
    const U = this.oops, g = this.g; this.noOops(); if (!U || g !== U.g || this.stamp !== U.stamp) return;
    for (const k in g.s) delete g.s[k]; Object.assign(g.s, JSON.parse(U.was)); this.sound.play('no'); this.changed(); this.toast.show("Undone.", 1600);
  };
  Panel.prototype.click = function (d) {
    const A = this.app, g = A.g, can = g && !g.s.lesson && !g.s.watch && ('rec' in d || 'build' in d || 'again' in d || 'crowd' in d || 'all' in d), was = can ? JSON.stringify(g.s) : null, n0 = can ? (g.s.did.hire || 0) + (g.s.did.build || 0) : 0;
    const r = click.call(this, d); if (!can || A.g !== g || g.s.over || (g.s.did.hire || 0) + (g.s.did.build || 0) === n0) return r;
    A.oops = { g, was, stamp: A.stamp }; $('oops').hidden = false; clearTimeout(A.oopsT); A.oopsT = setTimeout(() => A.noOops(), 5000); return r;
  };
  App.prototype.refresh = function () {
    const g = this.g, was = this.shown; refresh.call(this); if (!g) return; const me = g.s.c[g.s.me], now = me.res.slice();
    if (was && was.g === g && was.me === g.s.me) $('res').querySelectorAll('div>span').forEach((e, i) => { if (was.r[i] !== now[i] && e.firstChild) Feel.roll(e.firstChild, was.r[i], now[i], much); });
    this.shown = { g, me: g.s.me, r: now };
    const b = document.querySelector('[data-open=tech]'), S = me.study, all = S ? Math.max(S.left, g.studyTime(g.s.me, S.k) || 1) : 0;
    b.classList.toggle('ring', !!S && !g.s.watch); if (S) b.style.setProperty('--p', `${Math.max(6, Math.round((1 - S.left / (all + 1)) * 100))}%`);
  };
  App.prototype.home = function () { this.shown = null; if (this.oops) this.noOops(); if (this.toast.isle) this.toast.isle.clear(); return home.apply(this, arguments); };
  const did = App.prototype.did;
  App.prototype.did = function (what, sound) {
    did.call(this, what, sound); if (what !== 'hire' && what !== 'build') return; const t = performance.now(); this.row = t - (this.rowT || 0) < 4000 ? Math.min(9, (this.row || 0) + 1) : 0; this.rowT = t;
    if (this.row) this.sound.note(this.row);
  };
  Sound.prototype.note = function (n) { if (!this.level) return; const c = this.core.wake(); if (!c) return; this.core.fx.gain.value = this.level / 3; this.core.tone(this.core.fx, 392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][n] / 12), c.currentTime + 0.05, 0.22, 0.07, 'triangle'); };
  const play = Sound.prototype.play;
  Sound.prototype.play = function (name) { const k = this.feel ? this.feel.sound(name) : name; if (k === name) return play.call(this, name); if (!this.level) return; const c = this.core.wake(); if (!c) return; this.core.fx.gain.value = this.level / 3; for (const [f, at, len, vol, type, to] of KEYS[k]) this.core.tone(this.core.fx, f, c.currentTime + at, len, vol, type, to); };
}
const KEYS = { flip: [[900, 0, 0.03, 0.05, 'triangle'], [1350, 0.045, 0.04, 0.05, 'triangle']], tick: [[1050, 0, 0.03, 0.045, 'sine']], thud: [[190, 0, 0.12, 0.17, 'triangle', 95], [520, 0, 0.03, 0.03, 'sine']] };
const Nice = {
  start(app) {
    app.toast.isle = new Isle(app); $('oops').addEventListener('click', () => app.oopsBack());
    const tip = { power: "Country, order, budget, architecture and all your lands", states: "All countries, relations, trade and wars", tech: "Skills and discoveries: they make the country stronger forever", log: "What happened, goals and achievements" };
    app.feel = app.sound.feel = new Feel($('app'), {
      kinds: [['.sw', 'flip'], ['.seg button', 'tick'], ['.act', 'thud']], buzz: (n) => app.buzz(n),
      tips: [
        ['#bar [data-open]', (b) => tip[b.dataset.open]],
        ['#res', () => { const g = app.g, me = g && g.s.c[g.s.me], inc = g && g.income(g.s.me); return g ? RULES.RES.map((r, i) => `${RULES.RES_NAME[r]}: ${me.res[i]} (${inc[i] < 0 ? '−' : '+'}${Math.abs(inc[i])} per turn)`).join('\n') : ''; }],
        ['#b-power', () => "Order: below 40% people will start to rebel"], ['#b-end', () => "End the turn: half a year will pass"], ['#b-skip', () => "Skip time. It stops if something important happens"], ['#b-ties', () => "Map of religions, wealth, troops and relations"]
      ],
      sheet: () => { const D = app.dialog; return D.isOpen && !D.must ? { el: D.el, head: '.top', close: () => D.cancel() } : null; }
    });
  },
  quick(app) {
    let k = ''; try { k = new URLSearchParams(location.search).get('go') || ''; } catch (e) {  }
    if (k === 'continue' && app.saves.info('auto')) app.load('auto'); else if (k === 'new') app.menu.page('lands');
  }
};
{
  const hit = App.prototype.attack;
  App.prototype.attack = function (from, to, share) {
    const g = this.g, me = g.s.me, x = g.s.prov[to], army = g.split(from, share ? 0.5 : 1), n = g.sum(army);
    const k = n && x.o !== me && !g.mine(to, me) ? g.odds(me, army, to, from) : 99;
    const cap = g.s.c[me].cap, risk = !this.sureCap && !g.s.lesson && !g.s.opening && from === cap && !share && n > 1 && !g.s.prov[cap].b.wall && g.P[cap].adj.some((q) => q !== to && g.s.prov[q].o && g.atWar(me, g.s.prov[q].o));
    if (risk) {
      this.sound.play('tap'); this.toast.clear();
      return this.dialog.open("The capital will be empty", `<p>The enemy is close and may take it at once.</p><div class="go">${btn('data-v="1"', "Send half", false, 'act')}${btn('data-v="0"', "Send everyone anyway")}</div>`, (d) => { if (!d.v) return; this.dialog.close(); this.sureCap = true; try { this.attack(from, to, +d.v); } finally { this.sureCap = false; } });
    }
    if (this.sureHit || g.s.lesson || k > (g.s.turn < 40 ? 1.14 : 0.88)) { this.sureHit = false; return hit.call(this, from, to, share); }
    const need = Math.max(n + 1, Math.ceil(n * 1.25 / k)); this.sound.play('tap'); this.toast.clear();
    this.dialog.open(k > 0.88 ? "Risky attack" : "You will most likely lose", `<p><b>${g.P[to].name}</b>. You are sending ${units(n)}, and to win you need about ${units(need)}.</p>${this.panel.guard(g, to, x)}<div class="go">${btn('data-v="0"', "Do not attack", false, 'act')}${btn('data-v="1"', "Attack anyway")}</div>`, (d) => {
      if (!d.v) return; this.dialog.close(); if (d.v === '1') { this.sureHit = true; this.attack(from, to, share); }
    });
  };
  const P = Panel.prototype, list = P.recruitList, click = P.click;
  P.recruitList = function (g, id) {
    const h = list.call(this, g, id); if (g.recruitMax(id) > 0 || g.s.lesson) return h;
    const c = g.s.c[g.s.me].cap, can = (p) => g.recruitMax(p) > 0, p = can(c) ? c : g.owned(g.s.me).filter(can).sort((a, b) => g.recruitMax(b) - g.recruitMax(a))[0];
    return `<div class="hint">You can recruit here again next turn.</div>${p ? `<div class="go">${btn(`data-best="${p}"`, `Recruit elsewhere: ${g.P[p].name}`, false, 'act')}</div>` : ''}${h}`;
  };
  P.click = function (d) { if (!d.best) return click.call(this, d); this.tab = 0; this.app.sound.play('tap'); this.app.view.go(d.best); this.app.select(d.best); };
}
const Chance = {
  find(g) {
    const me = g.s.me, S = g.s.prov, K = g.s.c[me], own = g.owned(me); let best = null;
    for (const p of own) { if (!g.sum(S[p].a)) continue; for (const q of g.P[p].adj) { const o = S[q].o; if (o === me || (o && !g.atWar(me, o)) || g.mine(q, me) || !g.seenP(q)) continue; const k = g.odds(me, S[p].a, q, p); if (k > 1.3 && (!best || k > best.k)) best = { k, q }; } }
    if (best) return { id: 'hit' + best.q, pic: 'swords', t: `You can take: ${g.P[best.q].name}`, n: "Your troops are close and stronger", go: (A) => { A.panel.tab = 0; A.view.go(best.q); A.select(best.q); } };
    if (g.open('tech') && !K.study && RULES.TECH && Object.keys(RULES.TECH).some((t) => g.tech(me, t) < 3)) return { id: 'tech', pic: 'search', t: "Scholars are idle", n: "Choose what they should study", go: (A) => A.windows.tech() };
    const free = own.filter((p) => !S[p].q), inc = g.income(me), kind = inc[0] < 12 ? 'farm' : ['market', 'mill', 'quarry', 'farm'].sort((a, b) => K.res[{ market: 3, mill: 1, quarry: 2, farm: 0 }[a]] - K.res[{ market: 3, mill: 1, quarry: 2, farm: 0 }[b]])[0];
    const L = free.filter((p) => S[p].b[kind] < RULES.MAX_LVL && g.can(me, g.buildCost(p, kind).map((v) => v * 3)));
    if (L.length > 1) return { id: 'build', pic: 'pick', t: `Build everywhere: ${RULES.BUILD[kind].n}`, n: "Plenty of supplies, enough for several projects", go: (A) => { const c = K.cap; if (!A.sel) { A.panel.tab = 1; A.select(c); } A.panel.click({ all: kind }); } };
    if (!own.some((p) => g.sum(S[p].a) === 0) && !g.foes().length) {
      const o = g.neighbours(me).filter((x) => !g.hasPact(me, x) && !g.bound(me, x) && g.power(me) > g.power(x) * 1.7).sort((a, b) => g.power(a) - g.power(b))[0];
      if (o) return { id: 'weak' + o, pic: 'spy', t: `Weak neighbour: ${g.s.c[o].n}`, n: "Make friends or fight: it is up to you", go: (A) => A.windows.country(o) };
    }
    return null;
  },
  show(A) {
    const e = $('chance'), g = A.g; this.c = null; e.hidden = true;
    if (!g || g.s.lesson || g.s.watch || g.s.over || g.s.turn < 2 || !A.cfg.quests || A.sel || A.march || A.dialog.isOpen) return;
    if (this.game !== g) { this.game = g; this.seen = {}; }
    const c = this.find(g); if (!c || g.s.turn < (this.seen[c.id] || 0)) return;
    this.c = c; e.innerHTML = `${pic(c.pic)}<span>${safeText(c.t)}<small>${c.n}</small></span>`; e.hidden = false;
  }
};
{
  const e = document.createElement('button'); e.id = 'chance'; e.hidden = true; $('app').append(e);
  const T = App.prototype, refresh = T.refresh, end = T.endTurn, close = Dialog.prototype.close, home = T.home;
  e.addEventListener('click', () => { const A = window.epoha, c = Chance.c; if (!c || A.dialog.isOpen) return; Chance.seen[c.id] = A.g.s.turn + 4; e.hidden = true; A.sound.play('tap'); c.go(A); });
  const later = (A) => { clearTimeout(Chance.t); Chance.t = setTimeout(() => Chance.show(A), 60); };
  T.refresh = function () { const r = refresh.apply(this, arguments); later(this); return r; };
  T.home = function () { e.hidden = true; Chance.c = null; return home.apply(this, arguments); };
  T.endTurn = function (n) {
    const g = this.g, t0 = g && g.s.turn, long = n > 1, want = long && this.rest && this.restG === g ? this.rest : n;
    end.call(this, want); if (!g || this.g !== g) return; const gone = g.s.turn - t0; if (gone) { this.rest = long && !g.s.over && gone < want ? want - gone : 0; this.restG = g; this.skipText(); }
    const said = this.rest && gone ? this.store.get('rest', 0) : 9; if (said < 3) this.store.set('rest', said + 1);
    const tell = said < 3 ? `Something important happened, so time stopped. Tap again: ${years(this.rest / 2)} left.` : '';
    if (!this.dialog.isOpen) { if (tell) this.toast.show(tell, 5200); return; } const L = [...this.toast.el.children].map((p) => p.dataset.t); this.toast.clear(); this.news = tell ? [...L.slice(-1), tell] : L;
  };
  T.skipText = function () {
    const b = $('b-skip'), s = b.querySelector('small'); if (!s) return; const left = this.rest && this.restG === this.g ? years(this.rest / 2) : years(this.cfg.skip);
    s.textContent = `+${left}`; b.setAttribute('aria-label', `Skip ${left}`); b.classList.toggle('left', left !== years(this.cfg.skip));
  };
  const play = T.play, set = T.applySettings;
  T.play = function () { this.rest = 0; const r = play.apply(this, arguments); this.skipText(); return r; };
  T.applySettings = function () { this.rest = 0; const r = set.apply(this, arguments); this.skipText(); return r; };
  Dialog.prototype.close = function () {
    const r = close.apply(this, arguments), A = window.epoha; if (!A || this !== A.dialog) return r; later(A); if (A.g && !A.coach.on && !A.g.s.lesson) A.quests.check();
    setTimeout(() => { if (A.news && A.news.length && !A.dialog.isOpen && A.g) { const L = A.news; A.news = null; L.forEach((t) => A.toast.show(t, 4600)); } }, 120); return r;
  };
}
const Way = {
  light(sel) {
    clearTimeout(this.t); let n = 0; const look = () => {
      const e = [...document.querySelectorAll(sel)].find((x) => !x.disabled && x.offsetParent !== null); if (!e) { if (n++ < 6) this.t = setTimeout(look, 120); return; }
      for (const x of document.querySelectorAll('.here')) x.classList.remove('here'); e.classList.add('here'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' });
      this.t = setTimeout(() => e.classList.remove('here'), 6000);
    }; this.t = setTimeout(look, 90);
  },
  land(A, p, tab, sel) { A.panel.tab = tab; A.view.go(p); A.sel = null; A.select(p); this.light(sel); },
  go(A, k) {
    const g = A.g, me = g.s.me, S = g.s.prov, W = A.windows, own = g.owned(me), cap = g.s.c[me].cap; A.coach.lastTour = performance.now(); if (A.march) A.stopMarch(); if (A.dialog.isOpen) A.dialog.close();
    const near = () => g.neighbours(me).filter((o) => !g.atWar(me, o) && o !== g.lordOf(me)).sort((a, b) => g.like(me, b) - g.like(me, a));
    const door = {
      hire: () => { const L = own.filter((p) => g.recruitMax(p) > 0), p = L.includes(cap) ? cap : L.sort((a, b) => g.recruitMax(b) - g.recruitMax(a))[0]; if (!p) { this.light('#b-end'); return A.toast.show("All troops for this turn are already recruited. End the turn.", 4200); } this.land(A, p, 0, '#sheet [data-rec]'); },
      build: () => { const L = own.filter((p) => !S[p].q && Object.values(S[p].b).some((v) => v < RULES.MAX_LVL)), p = L.includes(cap) ? cap : L[0]; if (!p) { this.light('#b-end'); return A.toast.show("Every land is already building. End the turn.", 4200); } this.land(A, p, 1, '#sheet [data-build]'); },
      take: () => {
        let best = null; for (const p of own) { const n = g.sum(S[p].a); for (const q of g.P[p].adj) { const o = S[q].o; if (o === me || (o && !g.atWar(me, o)) || g.mine(q, me) || !g.seenP(q)) continue; const v = n ? g.odds(me, S[p].a, q, p) : 0; if (!best || v > best.v) best = { v, q }; } }
        if (best && best.v > 0.95) return this.land(A, best.q, 0, '#sheet [data-hit].act,#sheet [data-hit]');
        const o = best ? null : g.neighbours(me).filter((x) => !g.hasPact(me, x) && !g.bound(me, x)).sort((a, b) => g.power(a) - g.power(b))[0];
        if (o && g.power(me) > g.power(o)) { const q = g.owned(o).filter((x) => g.P[x].adj.some((r) => S[r].o === me)).sort((a, b) => g.sum(g.troops(a)) - g.sum(g.troops(b)))[0]; if (q) { this.land(A, q, 0, '#sheet [data-war]'); return A.toast.show(`The weakest neighbour: ${g.s.c[o].n}. To take its land, declare war.`, 5200); } }
        door.hire(); A.toast.show("Not enough troops to take land yet. Recruit more first.", 4800);
      },
      study: () => { W.techTab = 0; W.techBack = 0; W.tech(); this.light('#dlg [data-learn],#dlg .knot.can'); },
      inv: () => { W.techBack = 0; W.tree(); this.light('#dlg [data-learn],#dlg .knot.can'); },
      power: () => W.power(0), gold: () => W.power(2), lands: () => W.power(4),
      order: () => { W.power(1); this.light('#dlg [data-feast]'); }, arch: () => { W.power(3); this.light('#dlg .row button'); },
      trade: () => { const L = near().filter((o) => !g.s.trade[g.key(me, o)] && !g.askedNow(o, 't')); if (!L[0]) return W.states(); W.country(L[0]); this.light('#dlg [data-do=trade]'); },
      ally: () => { const L = near().filter((o) => !g.allies(me).includes(o)); if (!L[0]) return W.states(); W.country(L[0]); this.light('#dlg [data-do=ally],#dlg [data-do=gift]'); },
      bank: () => { W.bankTab = 0; W.bank(); this.light('#dlg [data-to]'); }, wonder: () => { W.bankTab = 2; W.bank(); this.light('#dlg [data-raise]'); },
      law: () => { W.laws(); this.light('#dlg [data-k][aria-pressed=false]'); }, adv: () => { W.court(0); this.light('#dlg [data-adv]'); }, auto: () => { W.court(0); this.light('#dlg [data-auto][aria-pressed=false],#dlg [data-adv]'); },
      flag: () => W.myFlag(), wait: () => { this.light('#b-skip,#b-end'); },
      peace: () => { const o = g.foes()[0]; if (o) W.treaty(o); else door.wait(); }
    };
    (door[k] || door.power)();
  },
  QUEST: ['hire', 'build', 'take', 'build', 'power', 'study', 'trade', 'take', 'order', 'bank', 'ally', 'law', 'adv', 'auto', 'inv', 'flag', 'take', 'study', 'wonder', 'arch', 'wait'],
  DEED: { gold: 'gold', build: 'build', trade: 'trade', men: 'hire', order: 'order', peace: 'peace', know: 'study', work: 'arch', ally: 'ally', land: 'take', rival: 'rival', crown: 'take' },
  WEEK: { land: 'take', gold: 'gold', trade: 'trade', build: 'build', calm: 'order' },
  quest(A) { const g = A.g, q = A.quests.now(); if (!q || (q.f && !g.open(q.f))) return; this.go(A, this.QUEST[g.s.quest]); if (g.s.quest === 20) A.coach.tip(`${q.t}. ${q.how}.`); },
  deed(A) {
    const g = A.g, q = g.s.deed; if (!q) return; const left = years(Math.max(0, Math.ceil((q.till - g.s.turn) / 2)));
    if (q.k === 'rival' && g.s.c[q.c] && g.owned(q.c).length) {
      const S = g.s.prov, p = g.owned(q.c).filter((x) => g.P[x].adj.some((r) => S[r].o === g.s.me)).sort((a, b) => g.sum(g.troops(a)) - g.sum(g.troops(b)))[0];
      if (p) this.land(A, p, 0, '#sheet [data-hit].act,#sheet [data-hit],#sheet [data-war]'); else A.windows.country(q.c);
    } else this.go(A, this.DEED[q.k]);
    A.toast.show(`Deed of the age: ${left} left. See the Chronicle, “Goals” section.`, 4200);
  }
};
{
  $('quest').addEventListener('click', (e) => {
    const A = window.epoha, Q = A && A.quests, g = A && A.g; if (!g || g.s.lesson || Q.openOn || Q.goalOn || Q.deedOn || Q.hungry) return; const T = g.s.task && TASKS[g.s.task];
    if (g.s.task === 'week') { e.stopImmediatePropagation(); A.sound.play('tap'); Way.go(A, Way.WEEK[T.w.aim]); return A.toast.show(T.t, 5200); }
    if (T && T.land) { const p = T.land.split(' ').find((x) => g.s.prov[x].o !== g.s.me); if (!p) return; e.stopImmediatePropagation(); A.sound.play('tap'); Way.land(A, p, 0, '#sheet [data-hit].act,#sheet [data-hit],#sheet [data-war]'); return A.toast.show(`Still to take: ${Q.rest(T).join(', ')}.`, 5200); }
    if (T || (Q.full && g.s.turn > 3) || !Q.now()) return;
    e.stopImmediatePropagation(); A.sound.play('tap'); Way.quest(A);
  }, true);
  const list = Windows.prototype.goalList;
  Windows.prototype.goalList = function (g) { const q = g.s.deed, h = list.call(this, g); return q && !g.s.watch ? `<div class="go">${btn('data-deed', `Deed of the age: ${DEEDS[q.k].t(q, g)}`)}</div>${h}` : h; };
  $('dlg').addEventListener('click', (e) => { if (e.target.closest('[data-deed]')) { e.stopImmediatePropagation(); const W = window.epoha.windows; W.app.sound.play('tap'); W.deedInfo(); } }, true);
}
$('app').addEventListener('pointerdown', () => { if (window.epoha) window.epoha.tapped = performance.now(); }, true);
