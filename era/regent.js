/* Наместники: в огромной державе далёкие края просят своего.
   Когда у игрока больше четверти карты, раз в несколько лет окраина во главе с наместником
   требует золота или вольностей. Отказ может кончиться междоусобицей. Правила и окно. */
const VICE = { gap: [44, 15, 13], first: 8 };
const VICE_NAMES = 'Амир Бруно Виго Гаст Дарен Илмар Кай Леон Марек Нерон Орен Рамон Севир Тарик Улан Феликс Хорст Эмиль'.split(' ');
{
  const old = { powerTurn: Game.prototype.powerTurn };
  Object.assign(Game.prototype, {
    /* сколько своих земель пройти от столицы до каждой провинции */
    steps(c) {
      const own = new Set(this.owned(c)), from = this.s.c[c].cap, D = { [from]: 0 }, Q = [from];
      while (Q.length) { const p = Q.shift(); for (const q of this.P[p].adj) if (own.has(q) && !(q in D)) { D[q] = D[p] + 1; Q.push(q); } }
      for (const p of own) if (!(p in D)) D[p] = 99;
      return D;
    },
    /* окраина: самая далёкая земля и её соседи, не больше пятой части страны */
    viceLand() {
      const me = this.s.me, D = this.steps(me), mine = this.owned(me).filter((p) => p !== this.s.c[me].cap), max = Math.min(9, Math.max(2, Math.floor(mine.length * 0.2)));
      const seed = mine.slice().sort((a, b) => Math.min(D[b], 12) + (this.s.prov[b].u || 0) / 40 - Math.min(D[a], 12) - (this.s.prov[a].u || 0) / 40)[0];
      if (!seed || D[seed] < 2) return [];
      const L = [seed];
      for (let i = 0; i < L.length && L.length < max; i++) for (const q of this.P[L[i]].adj) if (L.length < max && mine.includes(q) && !L.includes(q) && D[q] > 1) L.push(q);
      return L;
    },
    /* каждый раз, когда вы платите, следующий наместник просит больше */
    /* порядок в стране, войска на окраине и охрана делают мятеж менее вероятным */
    viceRisk(L) {
      const s = this.s, k = s.c[s.me], men = L.reduce((n, p) => n + this.sum(this.troops(p)), 0) / Math.max(1, L.length);
      return Math.max(0.1, Math.min(0.9, 0.85 - k.st * 0.006 - Math.min(0.2, men * 0.018) - 0.04 * k.guard - 0.06 * this.workEff(s.me, 'post') - (this.adviser(s.me, 'spy') ? 0.06 : 0) + [-0.1, 0, 0.08][s.diff] + (this.foes().length ? 0.08 : 0)));
    },
    viceCost(L) { return [0, 0, 0, Math.round(((60 + 45 * L.length) * (1 + this.fear()) + 4 * Math.max(0, this.income(this.s.me)[3]) + this.lavish(0.12)) * (1 + 0.6 * (this.s.vicePaid || 0)) * [0.7, 1, 1.25][this.s.diff] / 10) * 10]; },
    viceTurn() {
      const s = this.s, big = this.fear();
      /* привычка платить забывается лет за двадцать */
      if (s.vicePaid) s.vicePaid = Math.max(0, s.vicePaid - 0.025);
      if (s.watch || s.over || s.task || s.lesson || s.sand || this.lordOf(s.me) || big <= 0) return;
      if (!s.vice) { s.vice = s.turn + VICE.first + this.int(8); return; }
      if (s.turn < s.vice || s.q.length || s.event !== null) return;
      const L = this.viceLand(); if (L.length < 2) { s.vice = s.turn + 10; return; }
      s.vice = s.turn + Math.round(VICE.gap[s.diff] * (1 - 0.4 * big) * (1 + 0.08 * this.workEff(s.me, 'post'))) + this.int(8);
      s.q.push({ k: 'vice', n: VICE_NAMES[this.int(VICE_NAMES.length)], p: L }); this.stop = true;
    },
    /* окраина уходит целиком и становится одной страной */
    viceSplit(L, war) {
      const s = this.s, me = s.me, mine = L.filter((p) => s.prov[p].o === me && s.c[me].cap !== p); if (!mine.length) return null;
      const avg = this.power(me) / Math.max(1, this.owned(me).length), n = Math.max(4, Math.round(avg * (war ? 1.15 : 0.6))), id = this.breakAway(mine[0], me, [Math.ceil(n * 0.5), Math.ceil(n * 0.3), Math.ceil(n * 0.2)]);
      for (const p of mine.slice(1)) { const x = s.prov[p]; this.own = null; x.o = id; x.t = [0, 0, 0]; x.a = [Math.ceil(n * 0.5), Math.ceil(n * 0.3), Math.ceil(n * 0.2)]; x.q = null; x.u = 0; x.was = me; x.back = s.turn + 20; delete x.g; }
      this.own = null; const key = this.key(id, me);
      if (war) { delete s.pact[key]; delete s.ally[key]; s.war[key] = s.turn + 1; s.c[id].res = [160, 120, 90, 140]; }
      return id;
    },
    viceDo(q, v) {
      const s = this.s, me = s.me, L = q.p.filter((p) => s.prov[p].o === me); if (!L.length) return 'no';
      if (v === 0) { const c = this.viceCost(L); if (!this.can(me, c)) return null; this.pay(me, c); s.vicePaid = (s.vicePaid || 0) + 1; for (const p of L) s.prov[p].u = 0; this.addSt(me, 2); this.note(`Наместник ${q.n} получил золото: окраина спокойна.`, false, L[0]); return 'gold'; }
      if (v === 1) { const id = this.viceSplit(L, false); if (id) { this.makeVassal(id, me); s.thanks[this.key(id, me)] = s.turn + 40; } return 'free'; }
      if (this.rnd() < this.viceRisk(L)) { const id = this.viceSplit(L, true); this.addSt(me, -8); if (id) this.note(`Междоусобица! Наместник ${q.n} поднял ${L.length} ${L.length < 5 ? 'земли' : 'земель'}. Новая страна: ${s.c[id].n}.`, true, L[0]); return 'war'; }
      this.addSt(me, -3); this.note(`Наместник ${q.n} не решился на мятеж.`, true, L[0]); return 'calm';
    },
    powerTurn() { old.powerTurn.call(this); this.viceTurn(); }
  });

  const W = Windows.prototype, ask = W.reply;
  if (ask) W.reply = function (q) {
    if (q.k !== 'vice') return ask.call(this, q);
    const g = this.g, me = g.s.me, L = q.p.filter((p) => g.s.prov[p].o === me); if (!L.length) return this.answered();
    const cost = g.viceCost(L), risk = Math.round(g.viceRisk(L) * 100), poor = !g.can(me, cost), names = L.slice(0, 4).map((p) => g.P[p].name).join(', ') + (L.length > 4 ? ` и ещё ${L.length - 4}` : '');
    this.app.sound.play('turn');
    this.dlg.open('👑 Наместник требует своего', `<p>Держава огромна, до окраин трудно дотянуться. Наместник ${q.n} держит земли: ${names}. Он просит золота или вольностей.</p><div class="vote"><button data-v="0" class="act" ${poor ? 'disabled' : ''}><b>Дать ${cost[3]} золота</b><small>${poor ? 'Столько золота нет' : 'Окраина успокоится на несколько лет'}</small></button><button data-v="1"><b>Дать вольности</b><small>Земли станут отдельной страной и вашим вассалом, будут платить дань</small></button><button data-v="2"><b>Отказать</b><small>Риск междоусобицы: ${risk}%. Его снижают порядок, войска на окраине и почтовые тракты</small></button></div>`, (d) => {
      if (!d.v) return; const r = g.viceDo(q, +d.v); if (r === null) return; this.app.sound.play(r === 'war' ? 'no' : 'coins'); this.answered();
    }, true);
  };
}
