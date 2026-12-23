/* Держава: имя, форма правления, идеология, вклады из казны и архитектура. Дополняет класс Game.
   k.form, k.idea — выбор страны; k.arc — {p: очки, l: ступени}; k.put — вклад золотом {a, s}. */
const FORMS = {
  king: { mon: 1, n: 'Королевство', t: 'Обычный порядок. Трон получает наследник', b: {} },
  empire: { mon: 1, n: 'Империя', t: 'Большой страной легче управлять, но порядок чуть падает', b: { size: 0.012 }, m: -0.25, land: 8 },
  holy: { mon: 1, n: 'Священная держава', t: 'Порядок растёт, но знания на ход дольше', b: { study: -1 }, m: 0.35 },
  parl: { mon: 1, n: 'Монархия с парламентом', t: 'Порядок растёт, золото +5%, атака −5%', b: { gold: 0.05, att: -0.05 }, m: 0.2, y: 1650 },
  free: { n: 'Выборная держава', t: 'Правителя выбирают. Люди довольны, наследника нет', b: {} },
  merch: { n: 'Торговая республика', t: 'Правителя выбирают. Золото +10%, атака −5%', b: { gold: 0.1, att: -0.05 } },
  rep: { n: 'Народная республика', t: 'Правителя выбирают. Дерево и камень +5%', b: { craft: 0.05 }, y: 1750 }
};
const IDEAS = {
  old: { n: 'Заветы предков', t: 'Всё как прежде, без перемен', b: {} },
  glory: { n: 'Военная слава', t: 'Атака +5%, но порядок чуть падает', b: { att: 0.05 }, m: -0.2 },
  trade: { n: 'Торговля', t: 'Золото +8%, защита −5%', b: { gold: 0.08, def: -0.05 } },
  faith: { n: 'Благочестие', t: 'Порядок растёт, но знания на ход дольше', b: { study: -1 }, m: 0.3 },
  learn: { n: 'Учёность', t: 'Знания на ход быстрее, еда −5%', b: { study: 1, food: -0.05 } },
  build: { n: 'Созидание', t: 'Архитектура +2 за ход, атака −5%', b: { att: -0.05 }, arc: 2 },
  equal: { n: 'Равенство', t: 'Порядок быстро растёт, золото −8%', b: { gold: -0.08 }, m: 0.45, y: 1780 }
};
const ARCH = {
  homes: { n: 'Города', t: 'весь доход +2%' }, squares: { n: 'Площади и рынки', t: 'золото +4%', b: 'gold', v: 0.04 }, works: { n: 'Мастерские', t: 'дерево и камень +5%', b: 'craft', v: 0.05 },
  shrine: { n: 'Храмы и соборы', t: 'порядок +0,1 за ход', m: 0.12 }, forts: { n: 'Крепости', t: 'защита +3%', b: 'def', v: 0.03 }, halls: { n: 'Ратуши', t: 'управлять большой страной легче', b: 'size', v: 0.004 }
};
const ARCH_COST = [12, 40, 90, 150, 230], CHANGE_WAIT = 20;

Object.assign(Game.prototype, {
  form(c) { const k = this.s.c[c], f = FORMS[k.form], mon = k.gov === 'mon'; return f && !!f.mon === mon ? k.form : mon ? 'king' : k.gov === 'rep' ? 'rep' : 'free'; },
  idea(c) { const i = this.s.c[c].idea; return IDEAS[i] ? i : 'old'; },
  arch(c, k) { const a = this.s.c[c].arc; return (a && a.l[k]) || 0; },
  archAll(c) { return Object.keys(ARCH).reduce((n, k) => n + this.arch(c, k), 0); },
  archPts(c) { const a = this.s.c[c].arc; return a ? a.p : 0; },
  archPrice(c, k) { return ARCH_COST[this.arch(c, k)] || 0; },
  putOf(c, w) { const p = this.s.c[c].put; return (p && p[w]) || 0; },
  putPrice(c, v) { return v ? Math.round([0, 4, 10][v] + [0, 0.4, 0.8][v] * this.owned(c).length) : 0; },
  putCost(c) { return this.putPrice(c, this.putOf(c, 'a')) + this.putPrice(c, this.putOf(c, 's')); },
  /* сколько архитектуры прибавляет каждый ход и почему */
  archGain(c) {
    const n = this.owned(c).length, L = [['Мастера страны', 1]];
    if (n >= 4) L.push([`Земли: ${n}`, Math.min(4, Math.floor(n / 4))]);
    if (this.putOf(c, 'a')) L.push(['Вклад из казны', [0, 2, 4][this.putOf(c, 'a')]]);
    if (this.ruler(c, 'build')) L.push(['Правитель строитель', 1]);
    if (this.great(c, 'arch')) L.push(['Великие зодчие', Math.min(3, this.great(c, 'arch'))]);
    if (IDEAS[this.idea(c)].arc) L.push(['Идеология: созидание', IDEAS[this.idea(c)].arc]);
    return L;
  },
  archUp(c, k) {
    if (!ARCH[k] || this.arch(c, k) >= ARCH_COST.length || this.archPts(c) < this.archPrice(c, k)) return false;
    const a = this.s.c[c].arc; a.p -= this.archPrice(c, k); a.l[k] = this.arch(c, k) + 1; return true;
  },
  archReady(c) { return Object.keys(ARCH).some((k) => this.arch(c, k) < ARCH_COST.length && this.archPts(c) >= this.archPrice(c, k)); },
  /* прибавки от формы правления, идеологии и архитектуры; порядок считается отдельно */
  stateBoon(c, key) {
    let n = (FORMS[this.form(c)].b[key] || 0) + (IDEAS[this.idea(c)].b[key] || 0);
    if (this.s.c[c].arc) for (const k in ARCH) if (ARCH[k].b === key) n += ARCH[k].v * this.arch(c, k);
    return n;
  },
  stateMood(c) {
    const L = [], f = FORMS[this.form(c)], i = IDEAS[this.idea(c)], s = this.arch(c, 'shrine');
    if (f.m) L.push([f.n, f.m]); if (i.m) L.push([`Идеология: ${i.n.toLowerCase()}`, i.m]); if (s) L.push(['Храмы и соборы', ARCH.shrine.m * s]);
    return L;
  },
  formCost(c) { return [0, 0, 0, 100 + 8 * this.owned(c).length]; },
  ideaCost(c) { return [0, 0, 0, 60 + 4 * this.owned(c).length]; },
  waitOf(c, w) { const t = this.s.c[c][w + 'At']; return t === undefined ? 0 : Math.max(0, t + CHANGE_WAIT - this.s.turn); },
  /* почему нельзя выбрать; пустая строка — можно */
  whyNot(c, w, id) {
    const o = (w === 'form' ? FORMS : IDEAS)[id]; if (!o) return 'нет такого';
    if (o.y > this.year() && !(id === 'rep' && this.s.c[c].gov === 'rep')) return `с ${o.y} года`;
    if (o.land && this.owned(c).length < o.land) return `нужно ${o.land} провинций`;
    if (this.waitOf(c, w)) return 'рано';
    return this.can(c, w === 'form' ? this.formCost(c) : this.ideaCost(c)) ? '' : 'мало золота';
  },
  setForm(c, id) {
    if (id === this.form(c) || this.whyNot(c, 'form', id)) return false;
    const k = this.s.c[c], f = FORMS[id]; this.pay(c, this.formCost(c)); this.addSt(c, -12);
    k.form = id; k.formAt = this.s.turn; k.gov = f.mon ? 'mon' : id === 'rep' ? 'rep' : 'el'; if (!f.mon) k.heir = null;
    if (this.hero(c)) this.note(`Новая форма правления: ${f.n.toLowerCase()}.`); return true;
  },
  setIdea(c, id) {
    if (id === this.idea(c) || this.whyNot(c, 'idea', id)) return false;
    const k = this.s.c[c]; this.pay(c, this.ideaCost(c)); this.addSt(c, -6); k.idea = id; k.ideaAt = this.s.turn;
    if (this.hero(c)) this.note(`Новая идеология: ${IDEAS[id].n.toLowerCase()}.`); return true;
  },
  /* имя: только буквы, цифры, пробел и дефис; у двух стран одного имени быть не может */
  rename(t) {
    const k = this.s.c[this.s.me], n = String(t || '').replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22);
    if (n.length < 2) return 'Имя слишком короткое.';
    if (this.alive().some((c) => c !== this.s.me && this.s.c[c].n.toLowerCase() === n.toLowerCase())) return 'Такая страна уже есть.';
    if (n !== k.n) { if (!k.n0) k.n0 = k.n; this.note(`Страна сменила имя: ${n}.`); k.n = n; }
    return '';
  },
  /* если золота не хватает, вклады останавливаются раньше, чем уйдут войска */
  putStop(c) { const k = this.s.c[c]; if (!this.putCost(c)) return false; k.put = { a: 0, s: 0 }; if (this.hero(c)) this.note('Золото кончилось: вклады в архитектуру и науку остановлены.', true); return true; },
  stateTurn() {
    for (const c of this.alive()) { const k = this.s.c[c]; k.arc = k.arc || { p: 0, l: {} }; k.arc.p += this.archGain(c).reduce((n, x) => n + x[1], 0); }
  },
  /* соседи развиваются сами: берут самую дешёвую ступень */
  stateThink(c) {
    if (this.s.turn % 4 || !this.archReady(c)) return;
    this.archUp(c, Object.keys(ARCH).sort((a, b) => this.archPrice(c, a) + (this.arch(c, a) > 4 ? 999 : 0) - this.archPrice(c, b) - (this.arch(c, b) > 4 ? 999 : 0))[0]);
  }
});
