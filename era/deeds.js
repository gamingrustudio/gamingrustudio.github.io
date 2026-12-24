/* «Дело эпохи»: большая задача на 25 лет. Советник предлагает три на выбор, от спокойной до дерзкой.
   Награда зависит от трудности. Когда задания для новичка кончились, это даёт партии новую цель. */
const DEED_TIME = 50, DEED_WAIT = 12;
const DEED_PAY = ['', 'доход золота за 8 ходов', 'порядок +10% и 12 очков архитектуры', 'великий человек'];
const DEEDS = {
  gold: { s: 1, t: (q) => `Накопить ${much(q.v)} золота`, v: (g, me) => Math.ceil((g.s.c[me].res[3] + 14 * Math.max(12, g.income(me)[3])) / 50) * 50, now: (q, g, me) => g.s.c[me].res[3] },
  build: { s: 1, t: (q) => `Построить ещё ${q.v - q.b} ступеней зданий`, b: (g, me) => g.deedLv(me), v: (g, me) => g.deedLv(me) + Math.max(6, Math.min(40, Math.round(g.owned(me).length * 1.3))), now: (q, g, me) => g.deedLv(me) },
  trade: { s: 1, can: (g, me) => g.tied(g.s.trade, me).length + 2 <= Math.min(g.tradeMax(me), g.alive().length - 2), t: (q) => `Торговать сразу со странами: ${q.v}`, v: (g, me) => g.tied(g.s.trade, me).length + 2, now: (q, g, me) => g.tied(g.s.trade, me).length },
  men: { s: 1, t: (q) => `Собрать войско из ${q.v} отрядов`, v: (g, me) => Math.round(g.power(me) * 1.25 + 5), now: (q, g, me) => g.power(me) },
  order: { s: 2, run: 1, t: (q) => `Держать порядок выше 70% ${q.v / 2} лет подряд`, v: () => 16, hit: (g, me) => g.s.c[me].st >= 70 },
  peace: { s: 2, run: 1, can: (g) => !g.foes().length, t: (q) => `Прожить ${q.v / 2} лет без войн`, v: () => 36, hit: (g) => !g.foes().length },
  know: { s: 2, can: (g, me) => g.open('tech') && g.deedKnow(me) < 26, t: (q) => `Освоить новых знаний: ${q.v - q.b}`, b: (g, me) => g.deedKnow(me), v: (g, me) => g.deedKnow(me) + 3, now: (q, g, me) => g.deedKnow(me) },
  work: { s: 2, can: (g, me) => g.open('arch') && Object.keys(WORKS).some((w) => g.work(me, w) < MAX_WORK), t: (q) => `Больших строек: ещё ${q.v - q.b}`, b: (g, me) => g.deedWork(me), v: (g, me) => g.deedWork(me) + 2, now: (q, g, me) => g.deedWork(me) },
  ally: { s: 2, can: (g, me) => g.open('talks') && g.allies(me).length < MAX_ALLY && !g.lordOf(me), t: (q) => 'Заключить новый союз', v: (g, me) => g.allies(me).length + 1, now: (q, g, me) => g.allies(me).length },
  land: { s: 3, can: (g, me) => g.owned(me).length + 3 < g.map.provinces.length, t: (q) => `Расширить страну до ${q.v} провинций`, v: (g, me) => g.owned(me).length + 3, now: (q, g, me) => g.owned(me).length },
  rival: { s: 3, can: (g, me) => !!g.deedRival(me), c: (g, me) => g.deedRival(me), t: (q, g) => `Отнять 2 земли у страны ${g.s.c[q.c] ? g.s.c[q.c].n : ''}`, v: () => 2, now: (q, g, me) => (g.s.c[q.c] && g.owned(q.c).length ? g.owned(me).filter((p) => g.s.prov[p].was === q.c && !q.had.includes(p)).length : 2) },
  crown: { s: 3, can: (g, me) => g.owned(me).length >= 4 && g.alive().length > 3 && g.deedPlace(me) > 1, t: (q) => `Подняться на ${q.v}-е место среди стран`, v: (g, me) => Math.max(1, g.deedPlace(me) - 2), now: (q, g, me) => g.deedPlace(me), less: 1 }
};
{
  const old = { powerTurn: Game.prototype.powerTurn };
  Object.assign(Game.prototype, {
    deedLv(c) { return this.owned(c).reduce((n, p) => n + Object.values(this.s.prov[p].b).reduce((a, b) => a + b, 0), 0); },
    deedKnow(c) { const k = this.s.c[c]; return Object.values(k.tech).reduce((a, b) => a + b, 0) + Object.keys(k.inv || {}).length; },
    deedWork(c) { return Object.keys(WORKS).reduce((n, w) => n + this.work(c, w), 0); },
    /* место среди стран: по землям, при равенстве по силе */
    deedPlace(c) { const v = (o) => this.owned(o).length * 1000 + this.power(o); return 1 + this.alive().filter((o) => o !== c && v(o) > v(c)).length; },
    deedRival(me) { const L = this.neighbours(me).filter((o) => !this.bound(me, o) && this.owned(o).length > 2).sort((a, b) => this.power(b) - this.power(a)); return L[0] || null; },
    /* по одному делу каждой трудности; прошлое дело сразу не повторяется */
    deedList() {
      const me = this.s.me, L = [];
      for (const st of [1, 2, 3]) {
        const K = Object.keys(DEEDS).filter((k) => DEEDS[k].s === st && k !== this.s.deedOld && (!DEEDS[k].can || DEEDS[k].can(this, me))); if (!K.length) continue;
        const k = K[this.int(K.length)], D = DEEDS[k], q = { k, v: D.v(this, me) }; if (D.b) q.b = D.b(this, me); if (D.c) { q.c = D.c(this, me); q.had = this.owned(me).filter((p) => this.s.prov[p].was === q.c); } if (D.run) q.r = 0; L.push(q);
      }
      return L;
    },
    deedTake(q) { const s = this.s; s.deed = { ...q, till: s.turn + DEED_TIME }; s.deedOld = q.k; this.note(`Дело эпохи: ${DEEDS[q.k].t(q, this).toLowerCase()}. Срок 25 лет.`, 2); },
    deedNow(q) { const D = DEEDS[q.k]; return D.run ? q.r : D.now(q, this, this.s.me); },
    deedDone(q) { const D = DEEDS[q.k], n = this.deedNow(q); return D.less ? n <= q.v : n >= q.v; },
    deedPay(st) {
      const s = this.s, me = s.me;
      if (st === 1) this.give(me, 3, Math.max(90, 8 * this.income(me)[3]));
      else if (st === 2) { this.addSt(me, 10); if (s.c[me].arc) s.c[me].arc.p += 12; else this.give(me, 3, 100); }
      else { const K = Object.keys(GREATS); s.q.push({ k: 'great', g: K[this.int(K.length)], n: this.person(me, 0).n }); }
    },
    deedTurn() {
      const s = this.s; if (s.watch || s.over || s.task || s.lesson) return;
      const q = s.deed;
      if (q) {
        if (DEEDS[q.k].run) q.r = DEEDS[q.k].hit(this, s.me) ? q.r + 1 : 0;
        if (this.deedDone(q)) { const st = DEEDS[q.k].s; s.deed = null; s.deeds = (s.deeds || 0) + 1; s.deedAt = s.turn + DEED_WAIT; this.note(`Дело эпохи завершено: ${DEEDS[q.k].t(q, this).toLowerCase()}! Награда: ${DEED_PAY[st]}.`, true); this.deedPay(st); }
        else if (s.turn >= q.till) { s.deed = null; s.deedAt = s.turn + DEED_WAIT; this.note(`Срок вышел, дело эпохи не удалось: ${DEEDS[q.k].t(q, this).toLowerCase()}.`, true); }
        return;
      }
      if (s.turn < (s.deedAt || (s.easy ? 76 : 30)) || s.q.length || s.event !== null) return;
      const L = this.deedList(); s.deedAt = s.turn + DEED_WAIT; if (L.length) { s.q.push({ k: 'deed', L }); this.stop = true; }
    },
    powerTurn() { old.powerTurn.call(this); this.deedTurn(); }
  });
  FEATS.deed1 = ['Дело эпохи', 'Завершить первое дело эпохи', (g) => g.s.deeds >= 1];
  FEATS.deed10 = ['Человек дела', 'Завершить 10 дел эпохи в одной партии', (g) => g.s.deeds >= 10];

  const W = Windows.prototype, reply = W.reply;
  if (reply) {
    const LEVEL = ['', 'Спокойное', 'Трудное', 'Дерзкое'], gate = Quests.prototype.check, fin = W.finish;
    W.reply = function (q) {
      if (q.k !== 'deed') return reply.call(this, q);
      const g = this.g; this.app.sound.play('turn');
      this.dlg.open('🎯 Дело эпохи', `<p>Чем прославится ваше время? Выберите дело на 25 лет.</p><div class="vote deeds">${q.L.map((x, i) => `<button data-v="${i}"><b>${DEEDS[x.k].t(x, g)}</b><small>${LEVEL[DEEDS[x.k].s]}. Награда: ${DEED_PAY[DEEDS[x.k].s]}</small></button>`).join('')}<button data-v="9" class="quiet"><b>Пока без большого дела</b></button></div>`, (d) => { if (!d.v) return; if (q.L[+d.v]) { g.deedTake(q.L[+d.v]); this.app.toast.show('Дело эпохи записано слева вверху.'); } this.answered(); }, true);
    };
    W.deedInfo = function () {
      const g = this.g, q = g.s.deed; if (!q) return; const D = DEEDS[q.k], n = g.deedNow(q);
      this.dlg.open('🎯 Дело эпохи', `<p><b>${D.t(q, g)}</b></p><p>${D.less ? `Сейчас вы на ${n}-м месте, нужно ${q.v}-е.` : D.run ? `Уже подряд: ${years(Math.floor(q.r / 2))} из ${q.v / 2}.` : `Сейчас ${much(n - (q.b || 0))} из ${much(q.v - (q.b || 0))}.`} Осталось времени: ${years(Math.ceil((q.till - g.s.turn) / 2))}.</p><p class="small">Награда: ${DEED_PAY[D.s]}. Завершено дел: ${g.s.deeds || 0}.</p><div class="go">${btn('data-v="0"', 'Понятно', false, 'act')}</div>`, (d) => { if (d.v) this.dlg.close(); });
    };
    /* полоска советника: после первых уроков главным становится дело эпохи */
    Quests.prototype.check = function () {
      gate.call(this); const g = this.app.g, q = g.s.deed; this.deedOn = !!(q && !g.s.watch && !g.s.over && !this.hungry && this.app.cfg.quests && (!this.now() || g.s.quest >= 5)); if (!this.deedOn) return;
      const D = DEEDS[q.k], n = g.deedNow(q); this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Дело</b> ${D.t(q, g)} <small>(${D.less ? `сейчас ${n}-е` : D.run ? `${Math.floor(q.r / 2)} из ${q.v / 2}` : `${much(n - (q.b || 0))} из ${much(q.v - (q.b || 0))}`})</small></span>`;
    };
    document.addEventListener('click', (e) => { const A = window.epoha; if (A && A.quests && A.quests.deedOn && e.target.closest('#quest')) { e.stopPropagation(); A.sound.play('tap'); A.windows.deedInfo(); } }, true);
    W.finish = function (o, best) { fin.call(this, o, best); const n = this.g.s.deeds; if (n) { const p = this.dlg.el.querySelector('.go'); if (p) p.insertAdjacentHTML('beforebegin', `<p>Завершено дел эпохи: <b class="gold">${n}</b>.</p>`); } };
  }
}
