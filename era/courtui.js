/* Окна двора и армии: советники, черты, полководцы, орудия, флот, великие люди. */
Object.assign(Windows.prototype, {
  court(tab) {
    const g = this.g, id = g.s.me, k = this.me, C = g.court(id);
    const t = this.courtTab = tab === undefined ? this.courtTab || 0 : tab;
    this.dlg.open('Двор и армия', `${seg('ct', ['Советники', 'Правитель', 'Армия и флот'], t)}${[() => this.advisers(g, k, C), () => this.nature(g, k, C), () => this.forces(g, k, C)][t]()}`, (d) => {
      const A = this.app;
      if (d.ct) { A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.court(+d.ct); }
      if (d.adv && g.hireAdviser(d.adv)) A.did('adv', 'build');
      if (d.auto) { C.adv[d.auto].auto = C.adv[d.auto].auto ? 0 : 1; A.did('auto', 'tap'); }
      if (d.fire) { g.fireAdviser(d.fire); A.sound.play('tap'); }
      if ('eng' in d && g.buyEngine(id)) A.did('eng', 'build');
      if ('ship' in d && g.buyShip(id)) A.did('ship', 'build');
      if (d.gen) { this.dlg.close(); return A.select(d.gen); }
      if ('hero' in d && g.hireGeneral(k.cap)) A.did('gen', 'build');
      A.changed(); this.court();
    }, false, () => this.power());
  },
  advisers(g, k, C) {
    return `<p class="small">Нанять стоит ${ADV_COST[3]} золота, жалованье 2 золота за ход. Включите поручение, и советник сам возьмёт на себя рутину.</p><div class="two-col">${Object.keys(ADVISERS).map((a) => {
      const A = ADVISERS[a], x = C.adv[a];
      return `<div class="man"><b>${A.e} ${A.n}${x && x.n ? `: ${x.n}` : ''}</b><span>${A.t}</span><span class="small">Поручение. ${A.auto}.</span><span class="go">${x ? btn(`data-auto="${a}" aria-pressed="${!!x.auto}"`, x.auto ? '✅ Поручено' : 'Поручить', false, x.auto ? '' : 'act') + btn(`data-fire="${a}"`, 'Отпустить') : btn(`data-adv="${a}"`, `Нанять: ${ADV_COST[3]} золота`, !g.can(g.s.me, ADV_COST))}</span></div>`;
    }).join('')}</div>`;
  },
  nature(g, k, C) {
    const have = C.tr.map((t) => `<div class="man"><b>${HABITS[t].n}</b><span>${HABITS[t].t}</span></div>`).join('');
    const way = Object.keys(HABITS).filter((t) => !C.tr.includes(t)).map((t) => `<div><span>${HABITS[t].n}: ${HABITS[t].t}<br><span class="small">Как получить: ${HABITS[t].how}</span></span><b>${Math.min(99, Math.floor((C.hab[t] || 0) / HABITS[t].need * 100))}%</b></div>`).join('');
    const gr = Object.keys(C.gr).map((x) => `<div class="man"><b>${GREATS[x].e} ${GREATS[x].n}${C.gr[x] > 1 ? ` ×${C.gr[x]}` : ''}</b><span>${GREATS[x].stay}</span></div>`).join('');
    return `<div class="two-col"><div><div class="man faced">${this.face(k.r, 1)}<b>${this.name(k.r, g.who(g.s.me))}</b><span>${ROLES[k.r.tr][0]}: ${ROLES[k.r.tr][1]}</span></div>${have || '<p class="small">Новых черт пока нет. Их дают ваши решения. С новым правителем всё начнётся сначала.</p>'}<h3>Великие люди</h3>${gr || '<p class="small">Они приходят редко, раз в 20–40 лет. Помогают школы и высокий порядок.</p>'}</div><div><h3>Как получить новые черты</h3><div class="why">${way}</div></div></div>`;
  },
  forces(g, k, C) {
    const id = g.s.me, L = g.generals(id), sea = g.coast(id), shut = g.blockade(id), rivals = g.neighbours(id).filter((o) => g.ships(o)).sort((a, b) => g.ships(b) - g.ships(a)).slice(0, 4);
    return `<div class="two-col"><div><h3>Полководцы: ${L.length} из ${MAX_GEN}</h3><p class="small">Идёт вместе с войском, если уходит хотя бы половина. Каждая ступень: сила +5%. Опыт дают победы.</p>${L.map((p) => { const x = g.s.prov[p].g; return row(`🎖️ ${g.genTitle(x)} ${pips(x.lv, 5)}`, `Провинция ${g.P[p].name}`, '', btn(`data-gen="${p}"`, 'Показать')); }).join('')}
      ${row('Новый полководец', 'Появится в столице', costs(GEN_COST, k.res), btn('data-hero', 'Нанять', L.length >= MAX_GEN || g.s.prov[k.cap].g || !g.can(id, GEN_COST)))}
      <h3>${g.eraNow() < 2 ? 'Осадные орудия' : 'Пушки'}: ${C.eng} из ${MAX_ENGINE}</h3>${row('Против стен', 'Каждое снимает одну ступень стен при атаке. Иногда ломается', costs(ENGINE_COST, k.res), btn('data-eng', 'Построить', C.eng >= MAX_ENGINE || !g.can(id, ENGINE_COST)))}</div>
      <div><h3>Флот: ${C.ship} из ${MAX_SHIP}</h3>${sea ? `<p class="small">Помогает высаживаться за морем и отбивать чужие высадки. От трёх кораблей может перекрыть врагу торговлю. Содержание: меньше золота за ход.</p>${shut ? `<p class="down">Блокада! ${g.s.c[shut].n}: кораблей ${g.ships(shut)}. Торговля с моря закрыта.</p>` : ''}${row('Корабль', 'Общий для всей страны', costs(SHIP_COST, k.res), btn('data-ship', 'Построить', C.ship >= MAX_SHIP || !g.can(id, SHIP_COST)))}${rivals.length ? `<p class="small">Флот соседей: ${rivals.map((o) => `${g.s.c[o].n} ${g.ships(o)}`).join(', ')}.</p>` : ''}` : '<p class="small">У вашей страны нет выхода к морю.</p>'}</div></div>`;
  },
  great(q) {
    const G = GREATS[q.g];
    this.app.sound.play('win');
    this.dlg.open(`${G.e} Великий человек: ${G.n.toLowerCase()}`, `<p>${q.n ? `${q.n}: это имя знает вся страна (оно придумано для игры).` : 'О таком мастере говорит вся страна.'} Чем займётся ваш гость?</p><div class="vote"><button data-v="0" class="act"><b>Помочь сейчас</b><small>${G.now}</small></button><button data-v="1"><b>Открыть школу учеников</b><small>${G.stay}</small></button></div>`, (d) => { if (!d.v) return; this.g.greatUse(q.g, d.v === '1'); this.app.did('great'); this.answered(); }, true);
  }
});
