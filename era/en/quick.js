/* English version of quick.js. Built by a script: edit the Russian file instead. */
{
  const M = Menu.prototype, A = App.prototype, open = M.openSetup, turn = A.endTurn, page = M.page;
  const QUICK = { map: 'eu', era: 0, me: 'byzantium' };
  M.firstWar = function (g) {
    const s = g.s, from = 'greece', to = 'macedon', foe = 'bulgaria'; if (!s.c[foe] || s.prov[to].o !== foe) return;
    s.war[g.key(s.me, foe)] = 1; s.prov[from].a = [9, 6, 4]; s.prov[to].a = [2, 1, 1]; s.opening = { from, to };
  };
  Windows.prototype.firstWar = function () {
    const g = this.g, o = g.s.opening; if (!o) return; this.app.sound.play('war');
    this.dlg.open("⚔️ A war is on", `<p>${ad(g.year())}. ${this.me.n} is at war with the Bulgaria of Tsar Samuel.</p><p>The province <b>${g.P[o.to].name}</b> has few troops, and your army is near. Press “To battle”, then the highlighted land.</p><div class="go">${btn('data-v="1"', "To battle", false, 'act')}</div>`, (d) => { if (d.v) { this.dlg.close(); openingMove(this.app); } });
  };
  M.quickCard = function () {
    const c = HISTORY[QUICK.map][QUICK.era].find((x) => x[0] === QUICK.me); if (!c || $('lands').querySelector('[data-quick]')) return;
    $('lands').insertAdjacentHTML('afterbegin', `<button data-quick="1" class="quick"><img src="assets/adviser.webp" alt="" decoding="async"><span>Quick start<small>${c[1]}, Europe, ${ad(STARTS[QUICK.era].y)}. Your first battle right away, easy and with tips</small></span><i>Play</i></button>`);
  };
  M.page = function (name) { const r = page.call(this, name); if (name === 'lands') this.quickCard(); return r; };
  M.openSetup = function (map) {
    if (map) return open.call(this, map);
    const app = this.app, last = app.saves.info('auto'), go = () => { const g = Game.create(QUICK.map, QUICK.era, QUICK.me, (Date.now() % 1e9) + 1, 0); g.s.easy = 1; M.firstWar(g); app.play(g, false); app.windows.firstWar(); };
    if (!last) return go();
    app.dialog.ask("Start a new game?", `${last.name}, ${ad(last.year)}: this game will stay in the save “Previous game”.`, "Start", () => { app.keepOld(); go(); });
  };
  A.endTurn = function (n) {
    const g = this.g, t0 = g && g.s.turn; turn.call(this, n); if (!g || this.g !== g || g.s.turn === t0) return;
    const R = $('res'); R.classList.remove('tick'); void R.offsetWidth; R.classList.add('tick');
    const s = g.s, k = s.quest; if (s.watch || s.task || s.lesson || !this.cfg.quests || k > 3) return;
    if (this.stuck !== k) { this.stuck = k; this.stuckAt = s.turn; return; }
    if (s.turn - this.stuckAt >= 4 && this.stuckSaid !== k) setTimeout(() => { if (this.g === g && !this.dialog.isOpen && !$('quest').hidden && !this.coach.on) { this.stuckSaid = k; $('quest').click(); } }, 500);
  };
}
