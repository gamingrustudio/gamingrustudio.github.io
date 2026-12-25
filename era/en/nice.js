/* English version of nice.js. Built by a script: edit the Russian file instead. */
class Isle {
  constructor(app) {
    this.app = app; this.q = []; this.el = document.createElement('button'); this.el.id = 'isle'; this.el.hidden = true; $('app').append(this.el);
    this.el.addEventListener('click', () => { const go = this.go; this.hide(); if (go && app.g && !app.dialog.isOpen) { app.sound.play('tap'); go(); } });
  }
  static of(t) { return /^(🏅|Researched|Goal reached|Deed of the age complete|A new age|The Wonder is complete|Task complete)/.test(t); }
  show(t) { if (this.now === t || this.q.includes(t)) return; this.q.push(t); while (this.q.length > 3) this.q.shift(); if (this.el.hidden) this.next(); }
  next() {
    const t = this.now = this.q.shift(); if (!t) { this.el.hidden = true; return; } const A = this.app, W = A.windows;
    this.go = /^Researched/.test(t) ? () => W.tech() : /^(🏅|Goal)/.test(t) ? () => W.log() : null;
    this.el.innerHTML = `<span>${art(safeText(t))}</span>`; this.el.hidden = false; this.el.classList.remove('off'); void this.el.offsetWidth; this.el.classList.add('on');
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
    if (this.sureHit || g.s.lesson || k > (g.s.turn < 40 ? 1.14 : 0.88)) { this.sureHit = false; return hit.call(this, from, to, share); }
    const need = Math.max(n + 1, Math.ceil(n * 1.25 / k)); this.sound.play('tap'); this.toast.clear();
    this.dialog.open(k > 0.88 ? "Risky attack" : "You will most likely lose", `<p><b>${g.P[to].name}</b>. You have ${units(n)}, and to win you need about ${units(need)}.</p><div class="go">${btn('data-v="0"', "Do not attack", false, 'act')}${btn('data-v="1"', "Attack anyway")}</div>`, (d) => {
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
  const door = { 6: (W) => W.states(), 9: (W) => W.bank(), 10: (W) => W.states(), 15: (W) => W.power(0) };
  $('quest').addEventListener('click', (e) => {
    const A = window.epoha, Q = A && A.quests, g = A && A.g; if (!g || g.s.task || Q.hungry || (Q.full && g.s.turn > 3) || Q.openOn || Q.goalOn || !Q.now() || !door[g.s.quest]) return;
    e.stopPropagation(); A.sound.play('tap'); door[g.s.quest](A.windows);
  }, true);
}
