/* Простой режим, подъёмы и кризисы хозяйства, прогноз войны. Дополняет Game и окна.
   s.easy — простой режим: новое открывается по одному, пока игрок осваивается. */
const STEPS = [
  { k: 'tech', at: 6, e: '🔬', n: 'Знания', t: 'Кнопка «Знания» внизу. Изучайте навыки: они делают страну сильнее навсегда.' },
  { k: 'arch', at: 10, e: ':temple:', n: 'Архитектура', t: 'Очки копятся сами каждый ход. Кнопка «Держава» внизу, вкладка «Архитектура»: улучшайте города, храмы и крепости.' },
  { k: 'talks', at: 14, e: '🕊️', n: 'Союзы и дары', t: 'Нажмите на соседнюю страну и откройте переговоры. Союзник поможет в войне, а дары купят мир.' },
  { k: 'court', at: 22, e: '🎖️', n: 'Двор и армия', t: 'Кнопка «Держава» внизу. Советник сам строит или ведёт войска, а полководец усиливает отряд.' },
  { k: 'idea', at: 26, e: ':flame:', n: 'Форма правления и идеология', t: 'Кнопка «Держава» внизу. Решите, какой будет страна: империей, республикой или державой торговцев.' },
  { k: 'eco', at: 30, e: '📊', n: 'Подъёмы и кризисы', t: 'Торговля и порядок могут принести богатые годы, а долгая война или болезнь ведут к кризису.' },
  { k: 'laws', at: 38, e: '📜', n: 'Законы и вера', t: 'Кнопка «Держава» внизу. Реформы меняют страну, но не чаще раза в 5 лет.' },
  { k: 'inv', at: 46, e: '📐', n: 'Открытия', t: 'Новая вкладка в «Знаниях»: от трёхполья до железной дороги.' },
  { k: 'folk', at: 54, e: '🏠', n: 'Люди и товары', t: 'Нажмите на запасы вверху. Там видно жителей, особые товары и болезни.' },
  { k: 'wond', at: 62, e: '🏛️', n: 'Чудеса', t: 'Новая вкладка в «Казне». Каждое чудо одно на весь мир: успеет только первый.' },
  { k: 'sly', at: 72, e: '🕵️', n: 'Хитрости', t: 'Займы в «Казне», санкции, заговоры и поиск повода к войне в переговорах. Теперь открыто всё!' }
];
const ECO = {
  fair: { up: 1, n: 'Богатые ярмарки', why: 'много торговли и порядок в стране' }, crop: { up: 1, n: 'Урожайные годы', why: 'полные амбары' }, craft: { up: 1, n: 'Расцвет ремёсел', why: 'новые открытия и мир' },
  war: { up: 0, n: 'Разорение от войны', why: 'война идёт слишком долго' }, debt: { up: 0, n: 'Долговая яма', why: 'в казне пусто, а долги растут' }, ill: { up: 0, n: 'Пустые мастерские', why: 'люди болеют' }, sea: { up: 0, n: 'Закрытые порты', why: 'враг перекрыл море' }, mess: { up: 0, n: 'Беспорядки на дорогах', why: 'в стране мало порядка' }
};
const ECO_HELP = [60, 0, 0, 50];

Object.assign(Game.prototype, {
  /* ---------- Простой режим ---------- */
  open(k) { const s = this.s; if (!s.easy) return true; const S = STEPS.find((x) => x.k === k); return !S || s.turn >= S.at; },
  /* учёные свободны, и есть что изучать */
  canStudy(c) { return !this.s.c[c].study && (Object.keys(RULES.TECH).some((k) => this.tech(c, k) < RULES.MAX_TECH && this.can(c, this.techCost(c, k))) || (this.open('inv') && this.invNext(c).some((i) => this.can(c, this.invCost(i))))); },
  eats(c) { return Math.round(this.power(c) * 0.6 * (1 - 0.12 * this.tech(c, 'supply'))); },
  waitFor(k) { const S = STEPS.find((x) => x.k === k); return S ? Math.max(1, Math.ceil((S.at - this.s.turn) / 2)) : 0; },
  openAll() { this.s.easy = 0; this.s.q = this.s.q.filter((q) => q.k !== 'new'); },
  easeTurn() {
    const s = this.s; if (s.watch || s.over) return;
    if (s.easy) { const S = STEPS.find((x) => x.at === s.turn); if (S) { s.q.push({ k: 'new', w: S.k }); this.stop = true; } if (s.turn > STEPS[STEPS.length - 1].at) s.easy = 0; }
  },

  /* ---------- Подъёмы и кризисы ---------- */
  ecoMul(c) { const e = this.s.c[c].eco; return e && e.left > 0 ? (ECO[e.k].up ? 1.18 : 0.82) : 1; },
  ecoCauses(c) {
    const s = this.s, k = s.c[c], war = this.foesOf(c).map((o) => s.turn - s.war[this.key(c, o)]), L = [];
    if (this.mates(c).length >= 3 && k.st > 58) L.push('fair');
    if (k.res[0] > this.cap(c) * 0.9 && !war.length && s.turn % 5 === 0) L.push('crop');
    if (Object.keys(k.inv || {}).length >= 3 && !war.length && k.st > 55) L.push('craft');
    if (war.some((t) => t > 24)) L.push('war', 'war');
    if ((k.loan || []).length && k.res[3] < 40) L.push('debt', 'debt');
    if (this.owned(c).some((p) => s.prov[p].ill)) L.push('ill');
    if (this.blockade(c)) L.push('sea');
    if (k.st < 32) L.push('mess');
    return L;
  },
  ecoTurn() {
    const s = this.s;
    for (const c of this.alive()) {
      const k = s.c[c], mine = this.hero(c);
      if (mine && !this.open('eco')) continue;
      if (k.eco) {
        if (k.eco.left > 0) { if (--k.eco.left === 0) { k.eco.rest = s.turn + 24; if (mine) this.note(ECO[k.eco.k].up ? `${ECO[k.eco.k].n}: хорошие годы закончились.` : `${ECO[k.eco.k].n}: кризис позади!`, true); } continue; }
        if (k.eco.rest > s.turn) continue;
      }
      if (this.rnd() > 0.03) continue;
      const L = this.ecoCauses(c); if (!L.length) continue;
      const w = L[this.int(L.length)]; k.eco = { k: w, left: 8 + this.int(6) };
      if (mine) { s.q.push({ k: 'eco', w }); this.stop = true; } else if (this.near(c)) this.note(`${k.n}: ${ECO[w].up ? 'хозяйство на подъёме' : 'в хозяйстве кризис'}.`, false, k.cap);
    }
  },
  /* ответ игрока: 0 действовать, 1 оставить как есть */
  ecoAct(q, a) {
    const me = this.s.me, k = this.s.c[me], E = ECO[q.w]; if (!k.eco) return;
    if (E.up) { if (a === 0) { const L = this.owned(me).filter((p) => !this.s.prov[p].q).sort((x, y) => this.levels(x) - this.levels(y)).slice(0, 2); for (const p of L) { const b = this.s.prov[p].b, w = ['market', 'farm', 'mill', 'quarry'].sort((x, y) => b[x] - b[y])[0]; if (b[w] < RULES.MAX_LVL) b[w]++; } } else this.give(me, 3, 60); return; }
    if (a === 0 && this.can(me, ECO_HELP)) { this.pay(me, ECO_HELP); k.eco.left = Math.ceil(k.eco.left / 2); this.addSt(me, 4); }
  },

  /* ---------- Кто вступит в войну ---------- */
  sides(b) {
    const me = this.s.me, side = (c, foe, half) => { const L = [...this.vassals(c).map((o) => [o, 'вассал, вступит точно']), ...this.allies(c).map((o) => [o, half ? 'союзник, может помочь' : 'союзник, почти точно поможет'])], l = this.lordOf(c); if (l) L.push([l, 'сюзерен, вступит точно']); return L.filter((x) => x[0] !== foe && !this.atWar(x[0], foe) && !this.bound(x[0], foe)); };
    const foe = side(b, me, false), mine = side(me, b, true), used = new Set([b, ...foe.map((x) => x[0]), ...mine.map((x) => x[0])]);
    const risk = this.neighbours(me).filter((o) => !used.has(o) && !this.hasPact(me, o) && !this.atWar(me, o) && this.like(me, o) < 25 && this.power(o) > this.power(me) * 0.6).slice(0, 3);
    const sum = (c, L) => this.power(c) + L.reduce((n, x) => n + this.power(x[0]), 0);
    return { foe, mine, risk, a: sum(me, mine.filter((x) => x[1].includes('точно'))), b: sum(b, foe) };
  }
});

Object.assign(Windows.prototype, {
  /* перед войной показываем, кто на чьей стороне */
  askWar(o) {
    const g = this.g, me = g.s.me, S = g.sides(o), n = (c) => g.s.c[c].n, k = S.a / Math.max(1, S.b), why = g.reason(me, o), men = (c) => units(g.power(c));
    const list = (L) => L.map(([c, t]) => `<p>${flagOf(g, c)} <b>${n(c)}</b>, ${men(c)}<br><span class="small">${t}</span></p>`).join('');
    const say = k > 1.6 ? ['up', 'Вы намного сильнее'] : k > 1.1 ? ['up', 'Вы немного сильнее'] : k > 0.85 ? ['', 'Силы примерно равны'] : k > 0.5 ? ['down', 'Враг сильнее'] : ['down', 'Враг намного сильнее. Подумайте ещё раз'];
    this.dlg.open('Объявить войну?', `<div class="two-col"><div class="man"><b class="up">За вас: ${units(S.a)}</b><p>${flagOf(g, me)} <b>${n(me)}</b>, ${men(me)}</p>${list(S.mine) || '<span class="small">Союзников нет.</span>'}</div><div class="man"><b class="down">Против: ${units(S.b)}</b><p>${flagOf(g, o)} <b>${n(o)}</b>, ${men(o)}</p>${list(S.foe) || '<span class="small">За врага никто не вступится.</span>'}</div></div>
      <div class="scale even"><i class="${k < 0.85 ? 'bad' : ''}" style="width:${Math.max(4, Math.min(96, S.a / (S.a + S.b || 1) * 100))}%"></i><b></b></div><p><b class="${say[0]}">${say[1]}.</b> ${why ? `Повод: ${why}.` : 'Повода нет: порядок упадёт на 8%, а соседи станут опаснее.'}</p>${S.risk.length ? `<p class="down">Могут воспользоваться: ${S.risk.map(n).join(', ')}. Они сильны и плохо к вам относятся.</p>` : ''}
      <div class="go">${btn('data-yes', 'Объявить войну', false, 'act')}${btn('data-close', 'Отмена')}</div>`, (d) => { if (!('yes' in d)) return; this.dlg.close(); g.declare(me, o); this.app.sound.play('war'); this.app.changed(); this.app.queue(); });
  },
  fresh(q) {
    const S = STEPS.find((x) => x.k === q.w); this.app.sound.play('win');
    this.dlg.open(`Новое: ${S.n}`, `<div class="opened">${lockAnim()}<p>${S.t}</p></div><div class="go">${btn('data-v="0"', 'Понятно', false, 'act')}${S.k === 'sly' ? '' : btn('data-v="1"', 'Открыть всё сразу')}</div>`, (d) => { if (!d.v) return; if (d.v === '1') this.g.openAll(); this.answered(); }, true);
  },
  economy(q) {
    const g = this.g, E = ECO[q.w], k = this.me, e = k.eco; if (!e || !e.left) return this.answered();
    this.app.sound.play(E.up ? 'win' : 'lose');
    const L = E.up ? [['Вложить в стройки', 'Две провинции сразу получат по постройке'], ['Наполнить казну', 'Золото +60']] : [[`Помочь мастерам: ${ECO_HELP[0]} еды и ${ECO_HELP[3]} золота`, 'Кризис закончится вдвое быстрее, порядок +4%', !g.can(g.s.me, ECO_HELP)], ['Переждать', 'Ничего не тратить']];
    this.dlg.open(`${E.up ? ':wheat:' : ':hourglass:'} ${E.n}`, `<p>${E.up ? 'Хозяйство на подъёме' : 'В стране кризис'}: весь доход ${E.up ? '+18%' : '−18%'}, ${turns(e.left)}. Причина: ${E.why}.</p><div class="vote">${L.map((x, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${x[2] ? 'disabled' : ''}><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`, (d) => { if (!d.v) return; g.ecoAct(q, +d.v); this.answered(); }, true);
  },
  /* строка о состоянии хозяйства для «Казны» */
  ecoLine() { const g = this.g, e = this.me.eco; if (!g.open('eco')) return ''; if (!e || !e.left) return '<p class="small">Хозяйство: обычные годы. Подъём приносят торговля и порядок, кризис — долгая война, болезни и долги.</p>'; const E = ECO[e.k]; return `<p class="${E.up ? 'up' : 'down'}">${E.n}: доход ${E.up ? '+18%' : '−18%'}, ещё ${turns(e.left)}. Причина: ${E.why}.</p>`; }
});

/* ---------- Новый цвет растекается по провинции после захвата ---------- */
Object.assign(MapView.prototype, {
  /* цвет провинции; если хозяин только что сменился, рисует переход */
  tint(c, it, G, color, now) {
    const id = it.p.id, F = this.fades, was = this.shown[id]; this.shown[id] = color;
    if (was && was !== color && this.smooth && Object.keys(F).length < 14) {
      const o = G.s.prov[id].o, from = it.p.adj.map((q) => this.by[q]).find((x) => x && x !== it && G.s.prov[x.p.id].o === o && this.shown[x.p.id] === color && !F[x.p.id]);
      let x = it.p.x, y = it.p.y; if (from) { const d = Math.hypot(from.p.x - x, from.p.y - y) || 1, r = Math.min(d / 2, 60); x += (from.p.x - x) / d * r; y += (from.p.y - y) / d * r; }
      F[id] = { was, t: now, x, y, r: Math.hypot(it.box[2] - it.box[0], it.box[3] - it.box[1]) };
    }
    const f = F[id]; if (!f) { c.fillStyle = color; c.fill(it.path); return; }
    const k = (now - f.t) / 750; if (k >= 1) { delete F[id]; c.fillStyle = color; c.fill(it.path); return; }
    c.fillStyle = f.was; c.fill(it.path); c.save(); c.clip(it.path); c.fillStyle = color; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - Math.pow(1 - k, 2)), 0, 7); c.fill(); c.restore(); this.moving = true;
  },
  /* перед перерисовкой: другая партия начинается без переходов */
  freshPaint(G, plain) {
    if (this.shownOf !== G || !plain) { this.shownOf = plain ? G : null; this.shown = {}; this.fades = {}; }
    this.moving = false; this.smooth = plain && this.fine !== false && (this.cost || 0) < 34 && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  }
});
