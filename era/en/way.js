/* English version of way.js. Built by a script: edit the Russian file instead. */
Object.assign(Game.prototype, {
  ways() { return this.s.way || []; },
  wayAt(p) { return this.ways().find((w) => w.at === p); },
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
  wayNo(from, to) {
    const o = this.s.prov[to].o, me = this.s.me;
    if (!this.seenP(to)) return "These lands are not discovered yet.";
    if (o && o !== me && !this.atWar(me, o)) return `${this.s.c[o].n}: you are at peace with this country. Declare war first.`;
    return this.wayFind(from, to) ? null : "There is no way there: other countries or the sea are in the way.";
  },
  waySend(from, to, army, quiet) {
    if (this.wayNo(from, to) || !this.sum(army)) return null;
    const w = { at: from, to, a: army.slice() }; if (quiet) w.quiet = 1; (this.s.way = this.ways()).push(w);
    return this.wayStep(w);
  },
  wayStop(w, why) { this.s.way = this.ways().filter((x) => x !== w); if (why) this.note(why, true, w.at); return null; },
  wayStep(w) {
    const me = this.s.me, x = this.s.prov[w.at], goal = this.P[w.to].name;
    if (x.o !== me) return this.wayStop(w, `The march to ${goal} is cancelled: the land was lost.`);
    const army = w.a.map((v, i) => Math.min(v, x.a[i])); if (!this.sum(army)) return this.wayStop(w, `The march to ${goal} is over: no troops left.`);
    const path = this.wayFind(w.at, w.to); if (!path) return this.wayStop(w, `The troops stopped, ${this.P[w.at].name}: there is no way to ${goal} any more.`);
    const next = path[1], foe = this.s.prov[next].o !== me;
    if (foe && this.odds(me, army, next, w.at) < 1.14) return this.wayStop(w, `The troops stopped, ${this.P[w.at].name}: a strong enemy is ahead (${this.P[next].name}). Decide whether to attack.`);
    const r = this.move(w.at, next, army); if (!r) return this.wayStop(w);
    if (foe && !r.win) return this.wayStop(w, `March stopped: the troops were beaten at ${this.P[next].name}.`);
    if (foe) { this.s.did.take = (this.s.did.take || 0) + 1; this.note(`On the way the troops took ${this.P[next].name}.`, true, next); }
    w.at = next; w.a = foe ? this.s.prov[next].t.slice() : army;
    if (next === w.to) { this.wayStop(w); if (!foe) this.note(`The troops have arrived: ${goal}.`, !w.quiet, next); }
    return r;
  },
  wayTurn() { if (this.s.watch) return; for (const w of this.ways().slice()) { if (this.s.over) return; this.wayStep(w); } }
});
