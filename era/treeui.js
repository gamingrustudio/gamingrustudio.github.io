/* Дерево знаний: ветви с линиями слева, подробности о выбранном узле справа. */
const NODE_ART = { agro: 'wheat', trade: 'purse', craft: 'pick', arms: 'swords', fort: 'castle', supply: 'camp',
  field: 'wheat', wmill: 'wave', manuf: 'compasses', steam: 'flame', rail: 'gear', bow: 'target', powder: 'flame', musket: 'swords', staff: 'medal', rifle: 'target',
  paper: 'paper', press: 'scroll', optics: 'lens', vacc: 'bed', wire: 'bars', rudder: 'anchor', compass: 'compass', carav: 'ship', globe: 'map', steamer: 'ship', irrig: 'wave', coins: 'purse', bronze: 'swords', iron: 'pick', write: 'ruin', alpha: 'scroll', sails: 'ship', trirem: 'anchor', electr: 'flame', green: 'corn', motor: 'gear', radar: 'target', antib: 'bed', comp: 'lens', net: 'house', subm: 'anchor', contain: 'chest', land: 'wheat', mind: 'lens', sea: 'anchor' };
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
Object.assign(Windows.prototype, {
  tech() { return this.knots(this.techTab && this.g.open('inv') ? 1 : 0); },
  tree() { this.techTab = 1; return this.tech(); },
  /* узлы: k — имя, st — have, can, busy, wait; по ним рисуются и дерево, и описание */
  knotList(t) {
    const g = this.g, id = g.s.me, study = this.me.study && this.me.study.k;
    if (!t) return Object.keys(RULES.TECH).map((k) => ({ n: RULES.TECH[k].n, art: k, L: Array.from({ length: RULES.MAX_TECH }, (x, i) => { const l = g.tech(id, k); return { k: `${k}:${i}`, art: k, n: `${RULES.TECH[k].n} ${ROMAN[i]}`, short: ROMAN[i], t: RULES.TECH[k].t, all: (i + 1), st: i < l ? 'have' : i > l ? 'wait' : study === k ? 'busy' : 'can' }; }) }));
    const next = g.invNext(id), y = g.year();
    return Object.keys(TREE).map((b) => ({ n: TREE[b].n, art: b, L: g.branch(b).map((i) => ({ k: i, art: i, n: INV[i].n, short: INV[i].n, t: INV[i].t, y: g.invY(i), st: g.knows(id, i) ? 'have' : study === 'inv:' + i ? 'busy' : next.includes(i) && g.invY(i) <= y ? 'can' : 'wait' })) }));
  },
  knots(t) {
    const g = this.g, id = g.s.me, k = this.me, B = this.knotList(t), all = B.flatMap((b) => b.L), now = this.knotAt && this.knotAt[t];
    const S = all.find((x) => x.k === now) || all.find((x) => x.st === 'busy') || all.find((x) => x.st === 'can') || all[0], n = all.filter((x) => x.st === 'have').length;
    const base = S.k.split(':')[0], cost = t ? g.invCost(S.k) : g.techCost(id, base), time = t ? g.invTime(id, S.k) : g.studyTime(id, base), poor = !g.can(id, cost);
    const why = { have: '<p class="up"><b>✓ Уже изучено</b></p>', busy: `<p><b>Изучается.</b> Осталось: ${k.study ? turns(k.study.left) : ''}</p>${g.rushStudyCost() ? btn('data-hurry', `:purse: Закончить за ход: ${g.rushStudyCost()} золота`, !g.can(id, [0, 0, 0, g.rushStudyCost()])) : ''}`, wait: `<p>🔒 ${t && S.y > g.year() ? `Появится в ${ad(S.y, 'году')}` : 'Сначала изучите предыдущее в этой ветви'}</p>`, can: '' }[S.st];
    const buy = S.st !== 'can' ? '' : `${costs(cost, k.res)}<p class="small">Время: ${turns(time)}</p>${btn('data-learn', 'Изучать', !!k.study || poor, 'act')}${k.study ? `<p class="small">Сейчас изучается: ${g.studyName(k.study.k)}, ещё ${turns(k.study.left)}</p>` : poor ? '<p class="small">Не хватает запасов</p>' : ''}`;
    const later = !t && !g.open('inv') ? `<p class="small">🔒 Дерево открытий появится через ${years(g.waitFor('inv'))}</p>` : '';
    this.dlg.open('Знания', (g.open('inv') ? tabs('tt', ['Навыки', 'Открытия'], t) : '') + `<div class="knots"><div class="wood n${B.length}">${B.map((b) => `<div class="stem"><b>${b.n.replace('Земледелие', 'Земле\u00adделие').replace('Снабжение', 'Снаб\u00adжение').replace('Торговля', 'Тор\u00adговля').replace('Крепости', 'Кре\u00adпости')}</b>${b.L.map((x) => `<button class="knot ${x.st}" data-knot="${x.k}" aria-pressed="${x === S}" aria-label="${x.n}">${pic(NODE_ART[x.art])}<span>${x.short.replace('Книгоп', 'Книго\u00ADп').replace('Мануф', 'Ману\u00ADф').replace('Кругосв', 'Круго\u00ADсв')}</span></button>`).join('')}</div>`).join('')}</div>
      <div class="info"><h3 class="first">${S.n}</h3><p>${S.t[0].toUpperCase() + S.t.slice(1)}${t ? '' : ' за каждую ступень'}</p>${why}${buy}<p class="small">Изучено ${n} из ${all.length}</p>${later}</div></div>`, (d) => {
      const A = this.app;
      if (d.tt) { this.techTab = +d.tt; A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.tech(); }
      if (d.knot) { this.knotAt = { ...this.knotAt, [t]: d.knot }; A.sound.play('tap'); return this.tech(); }
      if ('hurry' in d && g.rushStudy()) { A.sound.play('know'); A.changed(); return this.tech(); }
      if ('learn' in d && (t ? g.invent(id, S.k) : g.study(id, base))) { A.did('study', 'know'); if (t) A.did('invent'); A.changed(); this.tech(); }
    }, false, this.techBack ? () => this.power() : null);
  },
  /* ---------- Сводка: с кем мы связаны ---------- */
  ties() {
    const g = this.g, me = g.s.me, l = g.lordOf(me), R = [['deal', 'Союзники', g.allies(me)], ['crown', l ? 'Сюзерен' : 'Вассалы', l ? [l] : g.vassals(me)], ['purse', 'Торговля', g.mates(me)], ['swords', 'Войны', g.foesOf(me)]];
    return `<div class="ties">${R.map(([e, n, L]) => `<div class="${e === 'swords' && L.length ? 'war' : ''}">${pic(e)}<b>${n}: ${L.length}</b><span>${L.slice(0, 7).map((c) => `<button data-who="${c}" aria-label="${g.s.c[c].n}">${flagOf(g, c)}</button>`).join('')}${L.length > 7 ? `+${L.length - 7}` : ''}</span></div>`).join('')}</div>`;
  },
  /* ---------- Все свои земли одним списком ---------- */
  pageLands(g, id) {
    const k = (x) => x.s.c[id].res[3];
    const S = g.s.prov, cap = g.s.c[id].cap, L = g.owned(id).slice().sort((a, b) => (b === cap) - (a === cap) || (S[b].u >= 25) - (S[a].u >= 25) || g.sum(g.troops(b)) - g.sum(g.troops(a)));
    return `<h3 class="first">Строить сразу везде</h3><p class="small">Во всех свободных землях, на сколько хватит запасов.</p><div class="go six">${g.buildKeys().map((k) => btn(`data-all="${k}"`, `${pic(RULES.BUILD[k].pic)}${RULES.BUILD[k].n}`)).join('')}</div>${g.rushAllCost() ? `<div class="go">${btn('data-hurry', `:purse: Ускорить стройки за золото (все: ${g.rushAllCost()})`, k(g) < 12)}</div>` : ''}
      <h3>Ваши земли: ${L.length}</h3><div class="lots">${L.map((p) => { const x = S[p], w = g.wayAt(p); return `<button data-see="${p}"><b>${p === cap ? pic('crown') : ''}${g.P[p].name}</b><span>${units(g.sum(g.troops(p)))}</span><small class="${x.u >= 25 || x.ill ? 'down' : ''}">${x.ill ? 'Болезнь' : x.u >= 25 ? `Бунт ${Math.round(x.u)}%` : w ? `Поход: ${g.P[w.to].name}` : x.q ? `Строится: ${RULES.BUILD[x.q.k].n.toLowerCase()}` : 'Ничего не строится'}</small><i class="cost">${g.yieldOf(p).map((v, i) => `<span>${ico(RULES.RES[i])}${v}</span>`).join('')}</i></button>`; }).join('')}</div>`;
  }
});
