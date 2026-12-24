/* Союзы, вассалы и мирные договоры с условиями. Дополняет класс Game.
   s.ally — пары союзников, s.lord — «вассал: сюзерен», s.dues — дань по договору. */
const MAX_ALLY = 2, MAX_VASSAL = 5, ANNEX_AFTER = 40;
/* сколько «весит» каждое условие мира */
const TERMS = { land: 28, gold: 16, dues: 22, vassal: 75 };

Object.assign(Game.prototype, {
  /* ---------- Кто с кем связан ---------- */
  allied(a, b) { return !!this.s.ally[this.key(a, b)]; },
  allies(c) { return this.tied(this.s.ally, c); },
  lordOf(c) { const l = this.s.lord[c]; return l && this.s.c[l] && this.owned(l).length ? l : null; },
  vassals(c) { return Object.keys(this.s.lord).filter((v) => this.s.lord[v] === c && this.owned(v).length); },
  bound(a, b) { return this.allied(a, b) || this.s.lord[a] === b || this.s.lord[b] === a; },
  untie(b) {
    for (const k in this.s.ally) if (k.split('|').includes(b)) delete this.s.ally[k];
    delete this.s.lord[b]; for (const v in this.s.lord) if (this.s.lord[v] === b) delete this.s.lord[v];
    this.s.dues = this.s.dues.filter((d) => d.from !== b && d.to !== b);
  },
  /* война стирает прежние связи; следит, чтобы союзники не воевали между собой */
  clash() {
    const s = this.s;
    for (const k in s.war) {
      const [a, b] = k.split('|');
      if (s.ally[k]) delete s.ally[k];
      if (s.lord[a] === b) delete s.lord[a]; if (s.lord[b] === a) delete s.lord[b];
    }
    s.dues = s.dues.filter((d) => d.until > s.turn && this.owned(d.from).length && this.owned(d.to).length && !this.atWar(d.from, d.to));
    for (const v in s.lord) if (!this.lordOf(v) || !this.owned(v).length) delete s.lord[v];
  },

  /* ---------- Отношения: от 0 до 100 ---------- */
  like(a, b) {
    const s = this.s, foes = (c) => this.foesOf(c);
    let n = 30;
    if (s.trade[this.key(a, b)]) n += 20;
    if ((s.pact[this.key(a, b)] || 0) > s.turn) n += 12;
    if (this.faithOf(a) === this.faithOf(b)) n += 10;
    const A = foes(a); if (A.some((o) => this.atWar(b, o))) n += 25;
    if (this.near2(a, b)) n -= 6;
    if ((s.thanks[this.key(a, b)] || 0) > s.turn) n += 22;
    n += this.boon(a, 'like') + this.boon(b, 'like'); if (this.banOn(a) && this.banOn(a).by.includes(b)) n -= 15;
    for (const c of [a, b]) n += (this.adviser(c, 'talk') ? 8 : 0) + (this.trait(c, 'kind') ? 6 : 0) - (this.trait(c, 'liar') ? 8 : 0);
    if ((s.grudge[this.key(a, b)] || 0) > s.turn) n -= 12;
    n -= 9 * this.greedy(a) + 9 * this.greedy(b) + 20 * ((s.c[a].liar || 0) + (s.c[b].liar || 0));
    const r = this.power(a) / Math.max(1, this.power(b)); if (r < 0.35) n -= 14;
    return Math.max(0, Math.min(100, Math.round(n)));
  },
  askAlly(b) {
    const me = this.s.me;
    if (this.askedNow(b, 'a') || this.atWar(me, b) || this.bound(me, b) || this.lordOf(b) || this.lordOf(me) || this.allies(me).length >= MAX_ALLY || this.allies(b).length >= MAX_ALLY) return null;
    this.s.asked[b + 'a'] = this.s.turn;
    if (this.like(me, b) < 50) return false;
    this.befriend(me, b); return true;
  },
  befriend(a, b) {
    /* союзники между собой не воюют */
    delete this.s.war[this.key(a, b)];
    this.s.ally[this.key(a, b)] = this.s.turn + 1;
    this.note(`${this.s.c[a].n} и ${this.s.c[b].n}: заключён союз.`, this.hero(a) || this.hero(b), this.s.c[a].cap);
  },
  /* разорвать союз по своей воле: соседи это запомнят */
  leaveAlly(b) {
    const me = this.s.me; if (!this.allied(me, b)) return false;
    delete this.s.ally[this.key(me, b)]; this.s.pact[this.key(me, b)] = this.s.turn + 4; this.s.c[me].liar = (this.s.c[me].liar || 0) + 1; this.habit(me, 'liar', 1);
    this.note(`${this.s.c[b].n}: союз разорван.`); return true;
  },

  /* ---------- Вступление друзей в войну ---------- */
  enter(o, foe) {
    if (o === foe || this.atWar(o, foe) || this.bound(o, foe)) return false;
    this.s.war[this.key(o, foe)] = this.s.turn + 1; delete this.s.ally[this.key(o, foe)]; delete this.s.trade[this.key(o, foe)]; delete this.s.pact[this.key(o, foe)]; return true;
  },
  /* side просит о помощи против foe. chance — готовность обычных союзников */
  rally(side, foe, chance) {
    const s = this.s, came = [], hero = (c) => this.hero(c);
    const friends = [...this.vassals(side).map((o) => [o, 1]), ...this.allies(side).map((o) => [o, chance])], l = this.lordOf(side);
    if (l) friends.push([l, 1]);
    for (const [o, k] of friends) {
      if (o === foe || this.atWar(o, foe) || this.bound(o, foe) || this.sameBloc(o, foe)) continue;
      if (hero(o)) { if (!s.q.some((x) => x.k === 'call' && x.foe === foe)) { s.q.push({ k: 'call', by: side, foe }); this.stop = true; } continue; }
      if (this.rnd() < k) { if (this.enter(o, foe)) came.push(s.c[o].n); } else if (hero(side) && this.rnd() < 0.3) { delete s.ally[this.key(side, o)]; this.note(`${s.c[o].n}: отказ помочь. Союз распался.`, true); }
    }
    if (came.length && (hero(side) || hero(foe))) this.note(hero(side) ? `Вам на помощь идут: ${came.join(', ')}.` : `На стороне врага выступили: ${came.join(', ')}.`, true);
  },
  /* ответ игрока на зов союзника или сюзерена */
  answerCall(q, yes) {
    const me = this.s.me;
    if (yes) { this.enter(me, q.foe); this.note(`Вы вступили в войну. Враг: ${this.s.c[q.foe].n}.`); return; }
    if (this.s.lord[me] === q.by) { this.s.c[me].lib = 0; delete this.s.lord[me]; this.s.war[this.key(me, q.by)] = this.s.turn + 1; this.note(`${this.s.c[q.by].n}: вассал ослушался. Началась война.`); return; }
    delete this.s.ally[this.key(me, q.by)]; this.s.c[me].liar = (this.s.c[me].liar || 0) + 1; this.habit(me, 'liar', 1); this.note(`${this.s.c[q.by].n}: вы не помогли, союз распался.`);
  },

  /* ---------- Вассалы ---------- */
  tributeOf(v) { const y = [0, 0]; for (const p of this.owned(v)) { const a = this.yieldOf(p); y[0] += a[0]; y[1] += a[3]; } return [Math.round(y[0] * 0.12), Math.round(y[1] * 0.25)]; },
  makeVassal(v, l) {
    const s = this.s;
    this.untie(v); for (const w of this.vassals(v)) delete s.lord[w];
    for (const o of this.alive()) if (this.atWar(v, o)) delete s.war[this.key(v, o)];
    delete s.pact[this.key(v, l)]; s.lord[v] = l; s.c[v].lib = 20; s.c[v].bent = s.turn;
    this.note(`${s.c[v].n}: теперь вассал. Сюзерен: ${s.c[l].n}.`, this.hero(v) || this.hero(l) || this.near(v), s.c[v].cap);
  },
  /* мирно предложить слабому соседу защиту */
  canVassal(b) {
    const me = this.s.me;
    return !this.atWar(me, b) && !this.lordOf(b) && !this.lordOf(me) && !this.allied(me, b) && !this.vassals(b).length && this.vassals(me).length < MAX_VASSAL && this.power(me) > this.power(b) * 3 && this.owned(b).length <= 4;
  },
  askVassal(b) {
    const me = this.s.me;
    if (!this.canVassal(b) || this.askedNow(b, 'v')) return null;
    this.s.asked[b + 'v'] = this.s.turn;
    if (this.rnd() < this.like(me, b) / 260 + (this.foesOf(b).length ? 0.15 : 0)) { this.makeVassal(b, me); return true; }
    return false;
  },
  foesOf(c) { return this.tied(this.s.war, c); },
  release(v) { if (this.s.lord[v] !== this.s.me) return false; delete this.s.lord[v]; this.s.pact[this.key(v, this.s.me)] = this.s.turn + 40; this.note(`${this.s.c[v].n}: вы отпустили вассала. Он обещал мир на 20 лет.`); return true; },
  annexCost(v) { return this.price(60 + 25 * this.owned(v).length); },
  annexWait(v) { return Math.max(0, (this.s.c[v].bent || 0) + ANNEX_AFTER - this.s.turn); },
  /* мирное объединение двух стран */
  annex(v) {
    const s = this.s, me = s.me;
    if (s.lord[v] !== me || this.annexWait(v) || s.c[v].lib >= 50 || !this.can(me, this.annexCost(v))) return false;
    this.pay(me, this.annexCost(v)); this.heat(0.5);
    for (const p of this.owned(v)) { const x = s.prov[p]; x.o = me; x.u = Math.max(x.u, 35); x.f = s.turn + 10; x.was = v; x.back = 0; x.q = null; }
    this.own = null; this.note(`${s.c[v].n} и ${s.c[me].n}: две страны объединились.`, true); this.wipe(v); return true;
  },
  /* игрок сам сбрасывает чужую власть */
  rebel() { const me = this.s.me, l = this.lordOf(me); if (!l) return false; delete this.s.lord[me]; this.leaveAll(me, l); this.s.war[this.key(me, l)] = this.s.turn + 1; this.s.did.free = 1; this.addSt(me, 10); this.note(`Вы объявили независимость! Прежний сюзерен: ${this.s.c[l].n}. Это война.`, true); return true; },
  /* сюзерен требует своё: провинцию, золото или войну */
  dueCost() { return this.price(70 + 10 * this.owned(this.s.me).length); },
  answerDue(q, k) {
    const s = this.s, me = s.me;
    if (k === 'gold') { if (!this.can(me, this.dueCost())) return false; const v = this.dueCost()[3]; this.pay(me, this.dueCost()); this.give(q.by, 3, v); this.heat(0.6); return true; }
    if (k === 'land') { this.cede(q.land, q.by); return true; }
    return this.rebel();
  },
  cede(p, to) {
    const x = this.s.prov[p], from = x.o;
    this.own = null; x.o = to; x.was = from; x.back = this.s.turn + 20; x.f = this.s.turn + 20; x.a = [1, 0, 0]; x.t = [0, 0, 0]; x.q = null; delete x.g; x.u = Math.max(x.u, 45); this.own = null;
    if (this.s.c[from].cap === p) this.s.c[from].cap = this.owned(from)[0];
    this.note(`Провинция ${this.P[p].name}: по договору новый хозяин ${this.s.c[to].n}.`, this.hero(from) || this.hero(to), p);
  },

  /* ---------- Мирный договор ---------- */
  /* перевес в войне глазами a: от −100 до 100 */
  warScore(a, b) {
    const g = this.s.gain[this.key(a, b)] || {}, r = Math.log2(Math.max(1, this.power(a)) / Math.max(1, this.power(b)));
    const age = this.s.turn - (this.s.war[this.key(a, b)] || this.s.turn);
    return Math.round(Math.max(-100, Math.min(100, 20 * Math.max(-2, Math.min(2, r)) + 22 * ((g[a] || 0) - (g[b] || 0)) + Math.max(0, Math.min(12, (age - 8) * 0.5)) * (r > 0 ? 1 : 0))));
  },
  /* какие провинции b граничат с землями a: их можно потребовать */
  claims(a, b) { const L = this.owned(b); return L.length < 2 ? [] : L.filter((p) => p !== this.s.c[b].cap && this.P[p].adj.some((q) => this.s.prov[q].o === a)).slice(0, 6); },
  goldDeal() { return this.price(80 + 8 * this.owned(this.s.me).length)[3]; },
  /* t: want / give — { land: [провинции], gold, dues, vassal } */
  weigh(t) { const w = (x) => (x.land || []).length * TERMS.land + (x.gold ? TERMS.gold : 0) + (x.dues ? TERMS.dues : 0) + (x.vassal ? TERMS.vassal : 0); return [w(t.want), w(t.give)]; },
  /* 0 — согласны, иначе причина отказа */
  treatyNo(b, t) {
    const me = this.s.me, [want, give] = this.weigh(t), sc = this.warScore(me, b);
    if (t.give.gold && !this.can(me, [0, 0, 0, this.goldDeal()])) return 'У вас не хватает золота.';
    if ((t.want.land || []).length >= this.owned(b).length || (t.give.land || []).length >= this.owned(me).length) return 'Последнюю провинцию отдать нельзя.';
    if (this.warAge(b) <= 8 && sc < 40 && give < 30) return 'Война только началась. Враг согласится, если вы уступите.';
    return sc + give - want >= -12 ? 0 : want ? 'Вы просите слишком много.' : 'Враг чувствует себя сильнее. Предложите уступку.';
  },
  treaty(b, t) {
    const s = this.s, me = s.me;
    if (!this.atWar(me, b) || this.treatyNo(b, t)) return false;
    this.settle(me, b, t); return true;
  },
  /* исполнить договор: a получает want и отдаёт give */
  settle(a, b, t) {
    const s = this.s, gold = this.goldDeal();
    for (const p of t.want.land || []) { this.cede(p, a); const k = s.c[a]; k.conq = (k.conq || []).concat(s.turn); }
    for (const p of t.give.land || []) this.cede(p, b);
    if (t.want.gold) { const v = Math.min(gold, s.c[b].res[3]); s.c[b].res[3] -= v; this.give(a, 3, v); }
    if (t.give.gold) { const v = Math.min(gold, s.c[a].res[3]); s.c[a].res[3] -= v; this.give(b, 3, v); this.heat(0.8); }
    if (t.want.dues) s.dues.push({ from: b, to: a, v: 8, until: s.turn + 20 });
    if (t.give.dues) s.dues.push({ from: a, to: b, v: 8, until: s.turn + 20 });
    delete s.gain[this.key(a, b)];
    if (t.want.vassal || t.give.vassal) { delete s.war[this.key(a, b)]; if (t.want.vassal) this.makeVassal(b, a); else this.makeVassal(a, b); } else this.makePeace(a, b);
  },
  /* чего хочет враг, когда сам предлагает мир */
  theirTerms(o) {
    const me = this.s.me, sc = this.warScore(me, o), t = { want: {}, give: {} };
    if (sc < -70 && !this.lordOf(o) && !this.vassals(me).length) t.give.vassal = 1; else if (sc < -45) t.give.dues = 1; else if (sc < -22 && this.can(me, [0, 0, 0, this.goldDeal()])) t.give.gold = 1; else if (sc > 45) t.want.gold = 1;
    return t;
  },

  /* ---------- Каждый ход ---------- */
  unionTurn() {
    const s = this.s, me = s.me;
    this.clash();
    /* вассалы копят недовольство, если почти сравнялись с сюзереном */
    for (const v of Object.keys(s.lord)) {
      const l = s.lord[v], k = s.c[v]; if (this.hero(v)) continue;
      const r = this.power(v) / Math.max(1, this.power(l) + this.vassals(l).length * 4);
      k.lib = Math.max(0, Math.min(100, (k.lib || 0) + (r > 0.7 ? 2.2 : r > 0.4 ? 0.9 : -0.25) + (s.c[l].st < 40 ? 0.8 : 0) + (this.faithOf(v) !== this.faithOf(l) ? 0.15 : 0)));
      if (k.lib < 100) continue;
      delete s.lord[v]; delete s.ally[this.key(v, l)]; s.war[this.key(v, l)] = s.turn + 1;
      this.note(`${k.n}: вассал восстал и объявил независимость. Прежний сюзерен: ${s.c[l].n}.`, this.hero(l) || this.near(v), k.cap);
    }
    /* соперники тоже заключают союзы */
    const L = this.alive();
    if (this.rnd() < Math.min(0.5, L.length * 0.012)) {
      const a = L[this.int(L.length)], b = this.neighbours(a).filter((o) => !this.hero(o) && !this.lordOf(o) && !this.allies(o).length && !this.atWar(a, o)).sort((x, y) => this.like(a, y) - this.like(a, x))[0];
      if (b && !this.hero(a) && !this.lordOf(a) && !this.allies(a).length && this.like(a, b) >= 40) this.befriend(a, b);
      const old = this.allies(a)[0]; if (old && !this.hero(a) && !this.hero(old) && this.like(a, old) < 28 && this.rnd() < 0.4) delete s.ally[this.key(a, old)];
    }
    if (s.watch || !this.owned(me).length) return;
    /* союзник помогает войсками, даже если стоит далеко от врага */
    if (this.foes().length && s.turn % 8 === 0) for (const o of [...this.allies(me), ...this.vassals(me)]) {
      if (this.power(o) < 14 || !this.foes().some((f) => this.atWar(o, f))) continue;
      const x = s.prov[s.c[o].cap].a; if (x[0] < 4) continue;
      x[0] -= 3; s.prov[s.c[me].cap].t[0] += 3; this.note(`${s.c[o].n}: друзья прислали вам 3 отряда.`, 2);
    }
    if (s.q.length || s.turn < 12) return;
    const lord = this.lordOf(me);
    if (lord) {
      if (s.turn - s.c[me].bent > 12 && this.rnd() < 0.03) { const land = this.claims(lord, me)[0] || null; s.q.push({ k: 'due', by: lord, land }); this.stop = true; }
      return;
    }
    if (this.rnd() < 0.012 && this.allies(me).length < MAX_ALLY) {
      const b = this.neighbours(me).filter((o) => !this.atWar(me, o) && !this.bound(me, o) && !this.lordOf(o) && this.allies(o).length < MAX_ALLY && this.like(me, o) >= 45)[0];
      if (b) { s.q.push({ k: 'ally', by: b }); this.stop = true; }
    } else if (this.rnd() < 0.006) {
      const b = this.neighbours(me).filter((o) => this.canVassal(o) && this.foesOf(o).length)[0];
      if (b) { s.q.push({ k: 'protect', by: b }); this.stop = true; }
    }
  },

  /* ---------- Плёнка: снимок карты раз в 5 лет для «Истории партии» ---------- */
  shoot(force) {
    const s = this.s, F = s.film = s.film || { k: [], f: [], t: [] };
    if (!force && s.turn % 10) return;
    if (F.t[F.t.length - 1] === s.turn) { F.f.pop(); F.t.pop(); }
    const at = {}; F.k.forEach((x, i) => { at[x[0] + '|' + x[1]] = i; });
    F.f.push(this.map.provinces.map((p) => {
      const o = s.prov[p.id].o; if (!o) return '.';
      const id = o + '|' + s.c[o].n; if (at[id] === undefined) { at[id] = F.k.length; F.k.push([o, s.c[o].n, s.c[o].color]); }
      return String.fromCharCode(at[id] + 161);
    }).join('')); F.t.push(s.turn);
  }
});
