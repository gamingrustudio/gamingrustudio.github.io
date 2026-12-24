/* Блоки стран, перенос столицы, пропаганда, помощь чужой войне и «Песочница». Дополняет класс Game.
   s.blocs — список: { id, n имя, k вид, l глава, m страны }. Виды: def — оборона, eco — торговля. */
const BLOC = { def: { n: 'Оборонительный', t: 'Нападут на одного — помогут все', pic: 'shield' }, eco: { n: 'Торговый', t: 'Золото каждому за каждого участника', pic: 'trade' } };
const BLOC_COST = [0, 0, 0, 120], MAX_BLOC = 40, CAP_COST = [0, 80, 80, 120], CAP_WAIT = 20, LIE_COST = [0, 0, 0, 60], RIOT_COST = [0, 0, 0, 110], AID_COST = [30, 0, 0, 60];
/* настоящие объединения для карт 1991 и 2026 годов (список участников упрощён) */
const REAL_BLOCS = {
  1949: [['nato', 'НАТО', 'def', 'usa britain france canada italy norway denmark neth portugal icelandr']],
  1991: [['nato', 'НАТО', 'def', 'us gb fr ca it no dk nl be pt is lu gr tr de es'], ['asean', 'АСЕАН', 'eco', 'id my ph sg th bn'], ['mercosur', 'МЕРКОСУР', 'eco', 'ar br py uy']],
  2026: [['nato', 'НАТО', 'def', 'us gb fr ca it no dk nl be pt is lu gr tr de es pl cz hu bg ro sk si ee lv lt hr al me mk fi se'], ['csto', 'ОДКБ', 'def', 'ru by kz kg tj'], ['eu', 'Европейский союз', 'eco', 'fr de it be nl lu dk ie gr es pt at fi se cy cz ee hu lv lt pl sk si bg ro hr'], ['asean', 'АСЕАН', 'eco', 'id my ph sg th bn vn la mm kh tl'], ['mercosur', 'МЕРКОСУР', 'eco', 'ar br py uy bo'], ['gcc', 'Совет стран Залива', 'eco', 'sa ae kw qa om'], ['ecowas', 'ЭКОВАС', 'eco', 'ng gh sn ci bj tg gm gn gw lr sl'], ['eaeu', 'ЕАЭС', 'eco', 'ru by kz kg am']]
};
{
  const P = Game.prototype, old = { rally: P.rally, income: P.income, like: P.like, unionTurn: P.unionTurn, setAge: P.setAge, hasPact: P.hasPact, wipe: P.wipe, think: P.think };
  Object.assign(P, {
    /* ---------- Блоки ---------- */
    blocs() { return this.s.blocs || []; },
    blocsOf(c) { return this.blocs().filter((b) => b.m.includes(c)); },
    blocMates(c, k) { return [...new Set(this.blocsOf(c).filter((b) => !k || b.k === k).flatMap((b) => b.m))].filter((o) => o !== c && this.owned(o).length); },
    /* восстали против сюзерена: в одном блоке с ним больше не быть */
    leaveAll(c, l) { this.s.blocs = this.blocs().map((b) => (b.m.includes(c) && b.m.includes(l) ? { ...b, m: b.m.filter((q) => q !== c), l: b.l === c ? l : b.l } : b)).filter((b) => b.m.length > 1); },
    sameBloc(a, b) { return this.blocsOf(a).some((x) => x.m.includes(b)); },
    myBloc() { return this.blocs().find((b) => b.l === this.s.me); },
    blocName(t) { t = String(t || '').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22); return t.length < 2 ? null : t; },
    foundBloc(name, k) {
      const me = this.s.me, n = this.blocName(name); if (!n || this.myBloc() || this.lordOf(me) || !this.can(me, BLOC_COST) || this.blocs().some((b) => b.n === n)) return false;
      this.pay(me, BLOC_COST); this.s.blocs = this.blocs().concat({ id: 'b' + this.s.turn, n, k, l: me, m: [me] }); this.note(`Создан блок «${n}».`); return true;
    },
    /* согласится ли страна: нужны доверие и, для обороны, отсутствие войны */
    inviteNo(c, b) { const me = this.s.me; if (b.m.includes(c)) return 'уже в блоке'; if (b.m.length >= MAX_BLOC) return 'мест нет'; if (this.sinful(me)) return 'вам не верят'; if (b.m.some((o) => this.atWar(o, c))) return 'идёт война'; if (this.lordOf(c) && this.lordOf(c) !== me) return 'подчиняется другой стране'; if (this.askedNow(c, 'b')) return 'спросите в следующем ходу'; return null; },
    inviteNeed(b) { return b.k === 'def' ? 45 : 36; },
    invite(c) {
      const b = this.myBloc(); if (!b || this.inviteNo(c, b)) return null; this.s.asked[c + 'b'] = this.s.turn;
      if (this.lordOf(c) !== this.s.me && this.like(this.s.me, c) < this.inviteNeed(b) - 8 * Math.min(1, b.m.length / 6)) return false;
      b.m.push(c); this.note(`${this.s.c[c].n}: страна вступила в блок «${b.n}».`); return true;
    },
    joinBloc(id) {
      const me = this.s.me, b = this.blocs().find((x) => x.id === id); if (!b || this.sinful(me) || b.m.includes(me) || this.askedNow(id, 'j')) return null; this.s.asked[id + 'j'] = this.s.turn;
      const L = b.m.filter((o) => this.owned(o).length), like = L.reduce((n, o) => n + this.like(me, o), 0) / (L.length || 1); if (L.some((o) => this.atWar(me, o)) || like < 38) return false;
      b.m.push(me); this.note(`Вы вступили в блок «${b.n}».`); return true;
    },
    leaveBloc(id) { const me = this.s.me, b = this.blocs().find((x) => x.id === id); if (!b) return; b.m = b.m.filter((c) => c !== me); if (b.l === me) b.l = b.m[0]; for (const o of b.m) this.s.grudge[this.key(me, o)] = this.s.turn + 10; this.note(`Вы вышли из блока «${b.n}».`); this.tidyBlocs(); },
    kick(c) { const b = this.myBloc(); if (!b || c === this.s.me) return; b.m = b.m.filter((x) => x !== c); this.s.grudge[this.key(this.s.me, c)] = this.s.turn + 30; this.note(`${this.s.c[c].n}: страна исключена из блока «${b.n}».`); this.tidyBlocs(); },
    tidyBlocs() {
      if (!this.s.blocs) return;
      for (const b of this.s.blocs) { b.m = b.m.filter((c) => this.s.c[c] && this.owned(c).length); if (!b.m.includes(b.l)) b.l = b.m[0]; }
      this.s.blocs = this.s.blocs.filter((b) => b.m.length > 1 || (b.l === this.s.me && b.m.length));
    },
    /* внутри блока не воюют */
    hasPact(a, b) { return old.hasPact.call(this, a, b) || (!!this.s.blocs && this.sameBloc(a, b)); },
    like(a, b) { const n = old.like.call(this, a, b); return this.s.blocs && this.sameBloc(a, b) ? Math.min(100, n + 15) : n; },
    /* side зовёт на помощь: оборонительный блок отвечает, если напали на его участника */
    rally(side, foe, chance) {
      old.rally.call(this, side, foe, chance); if (chance < 0.7 || !this.s.blocs || this.inRally) return;
      const L = this.blocMates(side, 'def').filter((o) => o !== foe && !this.atWar(o, foe) && !this.sameBloc(o, foe) && !this.bound(o, foe)), came = []; this.inRally = 1;
      for (const o of L) {
        if (this.hero(o)) { if (!this.s.q.some((x) => x.k === 'call' && x.foe === foe)) { this.s.q.push({ k: 'call', by: side, foe, bloc: 1 }); this.stop = true; } continue; }
        if (this.rnd() < 0.8 && this.enter(o, foe)) came.push(this.s.c[o].n);
      }
      this.inRally = 0; if (came.length && (this.hero(side) || this.hero(foe))) this.note(`${this.hero(side) ? 'Блок пришёл на помощь' : 'Блок врага вступил в войну'}: ${came.slice(0, 6).join(', ')}${came.length > 6 ? ` и ещё ${came.length - 6}` : ''}.`, true);
    },
    answerBloc(q, yes) { const me = this.s.me; if (yes) { this.enter(me, q.foe); this.note(`Вы помогаете блоку. Враг: ${this.s.c[q.foe].n}.`); return; } for (const b of this.blocsOf(me)) if (b.k === 'def' && b.m.includes(q.by)) b.m = b.m.filter((c) => c !== me); this.habit(me, 'liar', 1); this.note('Вы не помогли участнику блока, и вас исключили.', true); this.tidyBlocs(); },
    income(c) { const v = old.income.call(this, c); if (this.s.blocs) { let g = 0; for (const b of this.s.blocs) if (b.k === 'eco' && b.m.includes(c)) g += Math.min(24, 2 * (b.m.length - 1)); v[3] += g; } return v; },
    unionTurn() {
      old.unionTurn.call(this); const s = this.s; if (s.turn % 4 === 0) this.tidyBlocs();
      /* с XIX века страны и сами собираются в блоки */
      if (this.year() >= 1820 && s.map !== 'now' && !s.list && this.blocs().length < 5 && this.rnd() < 0.012) {
        const A = this.alive().filter((c) => !this.hero(c) && !this.lordOf(c) && !this.blocsOf(c).length), a = A[this.int(A.length)]; if (!a) return;
        const L = this.neighbours(a).filter((o) => A.includes(o) && !this.atWar(a, o) && this.like(a, o) >= 40).slice(0, 4); if (L.length < 2) return;
        const def = this.rnd() < 0.5, n = `${def ? 'Оборонительный' : 'Торговый'} союз ${this.blocs().length + 1}`; s.blocs = this.blocs().concat({ id: 'b' + s.turn + a, n, k: def ? 'def' : 'eco', l: a, m: [a, ...L] });
        this.note(`Страны объединились в блок «${n}»: ${[a, ...L].map((c) => s.c[c].n).join(', ')}.`, this.near(a) ? 2 : false);
      }
    },
    setAge() { old.setAge.call(this); const s = this.s, R = REAL_BLOCS[s.start]; if (!R || s.list || (s.map !== 'now' && s.map !== 'world')) return; s.blocs = R.map(([id, n, k, L]) => { const m = L.split(' ').filter((c) => s.c[c]); return { id, n, k, l: m[0], m }; }).filter((b) => b.m.length > 1); },

    /* ---------- Столица ---------- */
    capNo(p) {
      const s = this.s, me = s.me, k = s.c[me], x = s.prov[p]; if (x.o !== me || k.cap === p) return 'уже столица'; if (x.f > s.turn) return 'земля захвачена недавно'; if (k.wonder) return 'идёт стройка Чуда света';
      const w = (k.capAt === undefined ? -99 : k.capAt) + CAP_WAIT - s.turn; return w > 0 ? `снова через ${years(Math.ceil(w / 2))}` : null;
    },
    moveCap(p) { const me = this.s.me, k = this.s.c[me]; if (this.capNo(p) || !this.can(me, CAP_COST)) return false; this.pay(me, CAP_COST); k.cap = p; k.capAt = this.s.turn; this.addSt(me, -6); this.note(`Новая столица: ${this.P[p].name}.`, false, p); return true; },

    /* ---------- Пропаганда и поддержка восстаний ---------- */
    spyLuck() { return this.adviser(this.s.me, 'spy') ? 0.12 : 0.3; },
    caught(b) { const me = this.s.me; this.s.grudge[this.key(me, b)] = this.s.turn + 50; delete this.s.trade[this.key(me, b)]; this.addSt(me, -2); this.note(`${this.s.c[b].n}: ваши люди пойманы. Там этого не забудут.`, true); },
    /* одну страну можно мутить раз в 3 года */
    lieWait(b) { const t = this.s.asked[b + 'l']; return t === undefined ? 0 : Math.max(0, t + 6 - this.s.turn); },
    lie(b) {
      const me = this.s.me; if (this.lieWait(b) || !this.can(me, LIE_COST)) return null; this.pay(me, LIE_COST); this.s.asked[b + 'l'] = this.s.turn;
      const bad = this.rnd() < this.spyLuck(); this.addSt(b, bad ? -2 : -7); if (bad) this.caught(b); return !bad;
    },
    riotAt(b) { return this.owned(b).filter((p) => p !== this.s.c[b].cap && this.seenP(p)).sort((x, y) => (this.s.prov[y].u || 0) - (this.s.prov[x].u || 0))[0]; },
    riot(b) {
      const me = this.s.me, p = this.riotAt(b); if (!p || this.askedNow(b, 'r') || !this.can(me, RIOT_COST)) return null; this.pay(me, RIOT_COST); this.s.asked[b + 'r'] = this.s.turn;
      const bad = this.rnd() < this.spyLuck() + 0.08; this.s.prov[p].u = Math.min(99, (this.s.prov[p].u || 0) + (bad ? 12 : 38)); if (bad) this.caught(b); return { p, ok: !bad };
    },

    /* ---------- Помощь чужой войне без объявления своей ---------- */
    aidNo(c) { const me = this.s.me; if (!this.foesOf(c).length) return 'страна ни с кем не воюет'; if (this.atWar(me, c)) return 'вы воюете с ней'; if (this.askedNow(c, 'h')) return 'в следующем ходу'; return null; },
    aidMen(c) { return Math.floor(this.sum(this.s.prov[this.s.c[this.s.me].cap].a) / 2); },
    aid(c, how) {
      const s = this.s, me = s.me; if (this.aidNo(c)) return false;
      if (how === 'gold') { if (!this.can(me, AID_COST)) return false; this.pay(me, AID_COST); this.give(c, 0, 30); this.give(c, 3, 60); } else {
        const n = Math.min(12, this.aidMen(c)); if (n < 2) return false; const a = s.prov[s.c[me].cap].a, T = s.prov[s.c[c].cap].a, all = this.sum(a); a.slice().forEach((v, i) => { const g = Math.min(a[i], Math.round(v * n / all)); a[i] -= g; T[i] += g; });
      }
      s.asked[c + 'h'] = s.turn; s.thanks[this.key(me, c)] = s.turn + 24; this.habit(me, 'kind', 1);
      for (const f of this.foesOf(c)) if (this.rnd() < 0.4) s.grudge[this.key(me, f)] = s.turn + 24;
      this.note(how === 'gold' ? `${s.c[c].n}: вы помогли золотом и едой.` : `${s.c[c].n}: ваши добровольцы ушли помогать.`); return true;
    },

    /* ---------- «Песочница»: без рекордов и достижений ---------- */
    sand(what, p) {
      const s = this.s, me = s.me; if (!s.sand) return; const x = p && s.prov[p];
      if (what === 'res') s.c[me].res = s.c[me].res.map((v) => Math.max(v, this.cap(me)) + 500);
      if (what === 'men') { x.a = x.a.map((v) => v + 10); }
      if (what === 'take' && x.o !== me) { const o = x.o; if (o && s.c[o].cap === p) { const L = this.owned(o).filter((q) => q !== p); if (L.length) s.c[o].cap = L[0]; else { this.own = null; x.o = me; this.wipe(o); } } this.own = null; x.o = me; x.u = 0; x.f = 0; x.q = null; }
      if (what === 'free' && x.o && s.c[x.o].cap !== p) { this.own = null; x.o = null; x.q = null; x.u = 0; delete x.g; }
      if (what === 'all') for (const k of this.buildKeys()) if (!this.buildNo(p, k)) x.b[k] = this.maxOf(k);
      if (what === 'peace') for (const o of this.foes()) this.makePeace(me, o);
      if (what === 'calm') { s.c[me].st = 95; for (const q of this.owned(me)) s.prov[q].u = 0; }
      if (what === 'know') { const k = s.c[me]; for (const t in RULES.TECH) k.tech[t] = RULES.MAX_TECH; k.inv = { ...k.inv }; for (let n = 0; n < 60; n++) { const L = this.invNext(me); if (!L.length) break; k.inv = { ...k.inv }; L.forEach((i) => { k.inv[i] = 1; }); } }
      if (what === 'arms') { const C = this.court(me); C.eng = MAX_ENGINE; if (this.coast(me)) for (const k in SHIPS) if (SHIPS[k].from <= this.year()) C[k] = 3; C.air = this.airMax(me); C.rock = this.rockMax(me); }
      this.own = null;
    }
  });
}
