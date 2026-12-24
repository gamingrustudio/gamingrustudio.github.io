/* Меньше шагов для новичка: быстрый старт одной кнопкой, подсказка тому, кто застрял,
   и короткая вспышка запасов после хода, чтобы было видно, что ход что-то дал. */
{
  const M = Menu.prototype, A = App.prototype, open = M.openSetup, turn = A.endTurn, page = M.page;
  const QUICK = { map: 'eu', era: 0, me: 'byzantium' };
  /* 1000 год: Византия и правда воевала с Болгарией. Новичок начинает не с пустого хода, а с боя, который выиграет */
  M.firstWar = function (g) {
    const s = g.s, from = 'greece', to = 'macedon', foe = 'bulgaria'; if (!s.c[foe] || s.prov[to].o !== foe) return;
    s.war[g.key(s.me, foe)] = 1; s.prov[from].a = [9, 6, 4]; s.prov[to].a = [2, 1, 1]; s.opening = { from, to };
  };
  Windows.prototype.firstWar = function () {
    const g = this.g, o = g.s.opening; if (!o) return; this.app.sound.play('war');
    this.dlg.open('⚔️ Идёт война', `<p>${ad(g.year())}. ${this.me.n} воюет с Болгарией царя Самуила.</p><p>В провинции <b>${g.P[o.to].name}</b> мало войск, а ваша армия рядом. Нажмите «В бой», потом на подсвеченную землю.</p><div class="go">${btn('data-v="1"', 'В бой', false, 'act')}</div>`, (d) => { if (d.v) { this.dlg.close(); openingMove(this.app); } });
  };
  M.quickCard = function () {
    const c = HISTORY[QUICK.map][QUICK.era].find((x) => x[0] === QUICK.me); if (!c || $('lands').querySelector('[data-quick]')) return;
    $('lands').insertAdjacentHTML('afterbegin', `<button data-quick="1" class="quick"><img src="assets/adviser.webp" alt="" decoding="async"><span>Быстрый старт<small>${c[1]}, Европа, ${ad(STARTS[QUICK.era].y)}. Сразу первый бой, легко и с подсказками</small></span><i>Играть</i></button>`);
  };
  M.page = function (name) { const r = page.call(this, name); if (name === 'lands') this.quickCard(); return r; };
  M.openSetup = function (map) {
    if (map) return open.call(this, map);
    const app = this.app, last = app.saves.info('auto'), go = () => { const g = Game.create(QUICK.map, QUICK.era, QUICK.me, (Date.now() % 1e9) + 1, 0); g.s.easy = 1; M.firstWar(g); app.play(g, false); app.windows.firstWar(); };
    if (!last) return go();
    app.dialog.ask('Начать новую игру?', `${last.name}, ${ad(last.year)}: эта партия останется в сохранении «Прошлая партия».`, 'Начать', () => { app.keepOld(); go(); });
  };
  /* четыре хода подряд без первого задания: советник сам показывает, куда нажать */
  A.endTurn = function (n) {
    const g = this.g, t0 = g && g.s.turn; turn.call(this, n); if (!g || this.g !== g || g.s.turn === t0) return;
    const R = $('res'); R.classList.remove('tick'); void R.offsetWidth; R.classList.add('tick');
    const s = g.s, k = s.quest; if (s.watch || s.task || s.lesson || !this.cfg.quests || k > 3) return;
    if (this.stuck !== k) { this.stuck = k; this.stuckAt = s.turn; return; }
    if (s.turn - this.stuckAt >= 4 && this.stuckSaid !== k) setTimeout(() => { if (this.g === g && !this.dialog.isOpen && !$('quest').hidden && !this.coach.on) { this.stuckSaid = k; $('quest').click(); } }, 500);
  };
}
