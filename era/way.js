/* Дальний поход: армия сама идёт к выбранной земле, по одной провинции за ход.
   s.way — список походов игрока: at — где отряд сейчас, to — куда идёт, a — сколько войск. */
Object.assign(Game.prototype, {
  ways() { return this.s.way || []; },
  wayAt(p) { return this.ways().find((w) => w.at === p); },
  /* короткий путь: по своей земле легко, через свободную и вражескую тяжелее, через мирных соседей нельзя */
  wayFind(from, to) {
    const me = this.s.me, S = this.s.prov, cost = { [from]: 0 }, prev = {}, open = new Set([from]), done = new Set();
    const pass = (p) => { const o = S[p].o; return o === me || ((!o || this.atWar(me, o)) && this.seenP(p)); };
    if (from === to || !pass(to)) return null;
    while (open.size) {
      let p = null; for (const x of open) if (p === null || cost[x] < cost[p]) p = x;
      open.delete(p); done.add(p); if (p === to) break;
      for (const q of this.P[p].adj) {
        if (done.has(q) || !pass(q)) continue;
        const v = cost[p] + (S[q].o === me ? 1 : 2.5 + this.sum(this.troops(q)) / 12);
        if (cost[q] === undefined || v < cost[q]) { cost[q] = v; prev[q] = p; open.add(q); }
      }
    }
    if (cost[to] === undefined) return null;
    const L = [to]; while (L[0] !== from) L.unshift(prev[L[0]]); return L;
  },
  /* почему туда нельзя */
  wayNo(from, to) {
    const o = this.s.prov[to].o, me = this.s.me;
    if (!this.seenP(to)) return 'Эти земли ещё не открыты.';
    if (o && o !== me && !this.atWar(me, o)) return `${this.s.c[o].n}: с этой страной у вас мир. Сначала объявите войну.`;
    return this.wayFind(from, to) ? null : 'Дороги туда нет: мешают чужие страны или море.';
  },
  waySend(from, to, army, quiet) {
    if (this.wayNo(from, to) || !this.sum(army)) return null;
    const w = { at: from, to, a: army.slice() }; if (quiet) w.quiet = 1; (this.s.way = this.ways()).push(w);
    return this.wayStep(w);
  },
  wayStop(w, why) { this.s.way = this.ways().filter((x) => x !== w); if (why) this.note(why, true, w.at); return null; },
  /* один переход. Возвращает итог move() или null, если отряд остановился */
  wayStep(w) {
    const me = this.s.me, x = this.s.prov[w.at], goal = this.P[w.to].name;
    if (x.o !== me) return this.wayStop(w, `Поход к провинции ${goal} сорван: земля потеряна.`);
    const army = w.a.map((v, i) => Math.min(v, x.a[i])); if (!this.sum(army)) return this.wayStop(w, `Поход к провинции ${goal} окончен: войск не осталось.`);
    const path = this.wayFind(w.at, w.to); if (!path) return this.wayStop(w, `Отряд остановился, ${this.P[w.at].name}: дороги к провинции ${goal} больше нет.`);
    const next = path[1], foe = this.s.prov[next].o !== me;
    if (foe && this.odds(me, army, next, w.at) < 1.14) return this.wayStop(w, `Отряд остановился, ${this.P[w.at].name}: впереди сильный враг (${this.P[next].name}). Решите сами, нападать ли.`);
    const r = this.move(w.at, next, army); if (!r) return this.wayStop(w);
    if (foe && !r.win) return this.wayStop(w, `Поход остановлен: у провинции ${this.P[next].name} отряд разбит.`);
    if (foe) { this.s.did.take = (this.s.did.take || 0) + 1; this.note(`Отряд в пути занял провинцию ${this.P[next].name}.`, true, next); }
    w.at = next; w.a = foe ? this.s.prov[next].t.slice() : army;
    if (next === w.to) { this.wayStop(w); if (!foe) this.note(`Отряд дошёл: ${goal}.`, !w.quiet, next); }
    return r;
  },
  wayTurn() { if (this.s.watch) return; for (const w of this.ways().slice()) { if (this.s.over) return; this.wayStep(w); } }
});
