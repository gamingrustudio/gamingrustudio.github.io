/* Окна и рисунки для новых войск, построек, блоков и «Песочницы». Дополняет Windows, Panel и MapView. */
Object.assign(AGAINST, { Мечники: 'мечников', Пушки: 'пушек', Рыцари: 'рыцарей', Гусары: 'гусар', Мотопехота: 'мотопехоты', 'Ракетные установки': 'ракетных установок' });
const DO_PIC = { treaty: 'dove', ransom: 'purse', demand: 'crown', plot: 'mask', rebel: 'torch', annex: 'rings', calm: 'purse', free: 'dove', leave: 'crack', ally: 'shield', vassal: 'crown', trade: 'trade', gift: 'purse', claim: 'scroll', ban: 'shieldchain', war: 'swords', lie: 'horn', riot: 'torch', aidmen: 'helmet', aidgold: 'aid', bloc: 'table' };
const kindIcon = (g, i) => `:${g.unitKinds()[i][1]}:`;

/* ---------- Земля: войска и стройка ---------- */
Object.assign(Panel.prototype, {
  buildList(g, id, x) {
    const c = g.s.c[g.s.me], war = this.kind || 0, all = g.buildKeys().filter((k) => !!RULES.BUILD[k].war === !!war), yes = all.filter((k) => !g.buildNo(id, k) || (x.b[k] || 0)), next = g.nextBuild();
    const rows = yes.map((k) => {
      const b = RULES.BUILD[k], l = x.b[k] || 0, m = g.maxOf(k), max = l >= m, no = g.buildNo(id, k), cost = max ? null : g.buildCost(id, k), left = l + (b.from >= 1800 ? 3 : 1);
      return `<div class="row bld">${pic(b.pic)}<div><b>${b.n}</b> ${pips(l, m)}<span class="small">${max ? b.t : `${b.t}, ${turns(left)}`}</span>${max ? '' : costs(cost, c.res)}</div>${btn(`data-build="${k}"`, max ? 'Готово' : 'Строить', max || x.q || no || !g.can(g.s.me, cost))}</div>`;
    }).join('');
    const soon = next.map((k) => `${RULES.BUILD[k].n.toLowerCase()} — ${ad(RULES.BUILD[k].from)}`).join(', ');
    const now = x.q ? `<div class="hint">Строится: ${RULES.BUILD[x.q.k].n}. Осталось: ${turns(x.q.left)}.</div>${!g.s.lesson && g.rushCost(id) ? `<div class="go">${btn('data-rush', `:purse: Достроить за ход: ${g.rushCost(id)} золота`, !g.can(g.s.me, [0, 0, 0, g.rushCost(id)]))}</div>` : ''}` : '';
    return `<p class="cost">За ход: ${g.yieldOf(id).map((v, i) => `<span>${ico(RULES.RES[i])} ${v}</span>`).join('')}</p>${now}${seg('kind', ['Хозяйство', 'Военное'], war)}${rows}${soon ? `<p class="small">:lock: Скоро появятся: ${soon}.</p>` : ''}<h3>Сразу везде</h3><p class="small">Во всех свободных провинциях, на сколько хватит запасов.</p><div class="go six">${all.filter((k) => !RULES.BUILD[k].need).map((k) => btn(`data-all="${k}"`, `${pic(RULES.BUILD[k].pic)}${RULES.BUILD[k].n}`)).join('')}</div>${c.cap === id && g.open('wond') && !war ? this.wonder(g, c) : ''}`;
  },
  /* сведения о своей земле: столица и постройки */
  place(g, id, x) {
    const no = g.capNo(id), c = g.s.c[g.s.me], L = Object.keys(x.b).filter((k) => x.b[k]);
    return `${L.length ? `<p class="blds">${L.map((k) => `<span title="${RULES.BUILD[k].n}">${pic(RULES.BUILD[k].pic)}${x.b[k]}</span>`).join('')}</p>` : ''}${c.cap === id ? '' : row(':capital: Сделать столицей', no || 'Порядок −6%. Столица даёт +4 каждого запаса', no ? '' : costs(CAP_COST, c.res), btn('data-newcap', 'Перенести', !!no || !g.can(g.s.me, CAP_COST)))}`;
  },
  /* удары с воздуха, ракеты и ядерное оружие */
  strikes(g, id, x) {
    if (!x.o || !g.airAge()) return ''; const me = g.s.me, L = [], air = g.airReady(me), rk = g.rocks(me), at = g.atoms(me);
    if (g.air(me) || g.airMax(me)) { const far = g.reach(me, id, g.airRange()) > 90; L.push(row(`:${g.planeKind()[1]}: Удар с воздуха`, !air ? 'Самолёты уже летали в этом ходу или их нет' : far ? 'Слишком далеко для самолётов' : `Полетят ${Math.min(3, air)}. Часть войск врага погибнет, могут пострадать постройки`, '', btn('data-air', 'Ударить', !g.canAir(me, id)))); }
    if (rk) L.push(row(`:launcher: Ракета: ${rk}`, 'Достанет куда угодно. Радар может сбить', '', btn('data-rock', 'Запустить')));
    if (at) L.push(row(`:nuke: Ядерное оружие: ${at}`, 'Последнее средство. От вас отвернётся весь мир', '', btn('data-atom', 'Подробнее')));
    return L.join('');
  },
  sandbox(g, id, x) {
    if (!g.s.sand) return ''; const mine = x.o === g.s.me, B = (k, t, p) => btn(`data-sand="${k}"`, `:${p}: ${t}`);
    return `<h3>Песочница</h3><div class="go six">${mine ? B('men', '+30 войск', 'helmet') + B('all', 'Построить всё', 'hammer') + B('free', 'Освободить', 'dove') : B('take', 'Забрать', 'capital')}${B('res', 'Полная казна', 'purse')}${B('calm', 'Порядок', 'rings')}${B('peace', 'Мир со всеми', 'deal')}${B('know', 'Все знания', 'lens')}${B('arms', 'Флот и орудия', 'anchor')}</div>`;
  }
});
{
  const P = Panel.prototype, old = { own: P.own, foreign: P.foreign, click: P.click, head: P.head, recruitList: P.recruitList };
  Object.assign(P, {
    own(g, id, x) { return old.own.call(this, g, id, x) + (this.tab === 2 ? this.place(g, id, x) : '') + this.sandbox(g, id, x); },
    foreign(g, id, x) { const war = x.o && !g.s.watch && g.atWar(g.s.me, x.o); return old.foreign.call(this, g, id, x) + (war ? this.strikes(g, id, x) : '') + this.sandbox(g, id, x); },
    head(g, id, x) { return old.head.call(this, g, id, x).replace(/<svg aria-hidden="true"><use href="#i-u(\d)"\/><\/svg>/g, (a, i) => pic(g.unitKinds()[i][1])) + (x.rad > g.s.turn ? `<p class="down">:nuke: Земля заражена: ещё ${turns(x.rad - g.s.turn)}</p>` : ''); },
    recruitList(g, id) { return old.recruitList.call(this, g, id).replace(/<svg aria-hidden="true"><use href="#i-u(\d)"\/><\/svg>/g, (a, i) => pic(g.unitKinds()[i][1])); },
    click(d) {
      const A = this.app, g = A.g, id = A.sel, me = g.s.me, T = (t, ms) => A.toast.show(t, ms || 5000);
      if (d.kind) { this.kind = +d.kind; A.sound.play('tab'); return this.draw(); }
      if (d.sand) { g.sand(d.sand, id); A.sound.play('build'); return A.changed(); }
      if ('newcap' in d) return A.dialog.ask('Новая столица?', `${g.P[id].name} станет столицей. Порядок упадёт на 6%, снова перенести можно через 10 лет.`, 'Перенести', () => { if (g.moveCap(id)) { A.sound.play('bell'); T(`Новая столица: ${g.P[id].name}.`); } A.changed(); });
      if ('air' in d) { const r = g.airStrike(me, id); if (r) { A.sound.play('plane'); setTimeout(() => A.sound.play('boom'), 500); A.view.fly(g.s.c[me].cap, id, g.planeKind()[1], 'boom'); A.did('air'); T(`Удар: враг потерял ${units(r.killed)}${r.hurt.length ? `, разрушено: ${r.hurt.join(', ')}` : ''}.${r.lost ? ` Сбито ваших самолётов: ${r.lost}.` : ''}${r.down ? ` Сбито вражеских: ${r.down}.` : ''}`); } return A.changed(); }
      if ('rock' in d) { const r = g.rocket(me, id); if (r) { A.sound.play('rocket'); setTimeout(() => A.sound.play('boom'), 700); A.view.fly(g.s.c[me].cap, id, 'silo', 'boom'); T(r.shot ? 'Ракету сбили: у врага радар.' : `Попадание: враг потерял ${units(r.killed)}${r.hurt.length ? `, разрушено: ${r.hurt.join(', ')}` : ''}.`); } return A.changed(); }
      if ('atom' in d) return A.windows.atom(id);
      return old.click.call(this, d);
    }
  });
}

/* ---------- Окна ---------- */
{
  const W = Windows.prototype, old = { deeds: W.deeds, deal: W.deal, states: W.states, forces: W.forces, court: W.court, reply: W.reply };
  Object.assign(W, {
    /* предупреждение перед самым страшным оружием */
    atom(p) {
      const g = this.g, me = g.s.me, o = g.s.prov[p].o, back = g.atoms(o);
      this.dlg.open('Ядерное оружие', `<div class="opened">${pic('nuke')}<p>${g.P[p].name}: погибнет почти всё, земля будет заражена 20 лет.</p></div><p class="down"><b>Что будет с вами.</b> Порядок −30%, все союзы и торговля разорваны, против вас санкции 20 лет.${back ? ` ${g.s.c[o].n} почти наверняка ответит тем же.` : ''}</p><p class="small">В такой войне проигрывают все. Можно закончить дело переговорами.</p><div class="go">${btn('data-treaty', ':dove: Мирные переговоры', false, 'act')}${btn('data-close', 'Отмена')}${btn('data-fire', 'Применить')}</div>`, (d) => {
        if ('treaty' in d) return this.treaty(o); if (!('fire' in d)) return; const A = this.app; this.dlg.close();
        if (g.atomHit(me, p)) { A.sound.play('nuke'); A.view.fly(g.s.c[me].cap, p, 'silo', 'nuke'); A.buzz([200, 80, 300]); const b = g.atomBack(o, me); if (b) setTimeout(() => { A.view.fly(g.s.c[o] ? g.s.c[o].cap : p, b.p, 'silo', 'nuke'); A.sound.play('nuke'); A.toast.show(`Ответный удар: ${g.P[b.p].name}.`, 7000); }, 1900); }
        A.changed(); A.queue();
      });
    },
    deeds(c) {
      const g = this.g, me = g.s.me, A = (k, t, off) => btn(`data-do="${k}"`, t, off), gold = (v) => !g.can(me, v), L = [], b = g.myBloc();
      if (!g.atWar(me, c) && b && !b.m.includes(c) && g.open('talks')) { const no = g.inviteNo(c, b); L.push(A('bloc', no ? `В блок: ${no}` : `Позвать в блок «${b.n}»`, !!no)); }
      if (g.open('talks') && g.foesOf(c).length && !g.atWar(me, c)) { const no = g.aidNo(c), n = Math.min(12, g.aidMen(c)); L.push(A('aidmen', no ? `Помощь: ${no}` : `Послать добровольцев: ${units(n)}`, !!no || n < 2), A('aidgold', `Помочь золотом и едой: ${AID_COST[3]}`, !!no || gold(AID_COST))); }
      if (g.open('sly') && !g.allied(me, c) && g.lordOf(c) !== me && g.lordOf(me) !== c) { L.push(A('lie', `Пропаганда: ${LIE_COST[3]} золота, порядок у них −7%`, (g.lieWait(c) ? `через ${turns(g.lieWait(c))}` : 0) || gold(LIE_COST))); if (g.riotAt(c)) L.push(A('riot', `Поддержать восстание: ${RIOT_COST[3]} золота`, g.askedNow(c, 'r') || gold(RIOT_COST))); }
      return (old.deeds.call(this, c) + L.join('')).replace(/(data-do="(\w+)"[^>]*>)/g, (a, x, k) => (DO_PIC[k] ? `${x}:${DO_PIC[k]}: ` : x));
    },
    deal(c, d) {
      const A = this.app, g = this.g, T = (t) => A.toast.show(t, 4500), k = d.do, n = g.s.c[c].n;
      const go = { bloc: () => { const r = g.invite(c); A.sound.play(r ? 'peace' : 'no'); T(r ? `${n}: страна в вашем блоке.` : `${n}: пока не хотят. Нужно отношение получше.`); }, aidmen: () => { A.sound.play('march'); g.aid(c, 'men'); T('Добровольцы ушли помогать.'); }, aidgold: () => { A.sound.play('coins'); g.aid(c, 'gold'); T('Помощь отправлена.'); }, lie: () => { const r = g.lie(c); A.sound.play(r ? 'bell' : 'no'); T(r ? `${n}: люди спорят на площадях, порядок упал.` : 'Ваших людей поймали. Отношения испорчены.'); }, riot: () => { const r = g.riot(c); if (!r) return; A.sound.play(r.ok ? 'bell' : 'no'); T(r.ok ? `${g.P[r.p].name}: там назревает восстание.` : 'Ваших людей поймали. Отношения испорчены.'); } }[k];
      if (!go) return old.deal.call(this, c, d); go(); A.changed(); this.country(c);
    },
    states() {
      old.states.call(this); const r = this.dlg.el.querySelector('.findrow'); if (!r) return;
      r.insertAdjacentHTML('beforeend', `<button data-blocs>${pic('table')}Блоки</button>`); const f = this.dlg.onPick; this.dlg.onPick = (d) => ('blocs' in d ? (this.app.sound.play('tap'), this.dlg.el.scrollTop = 0, this.blocList()) : f(d));
    },
    /* ---------- Блоки стран ---------- */
    blocList(bad) {
      const g = this.g, me = g.s.me, w = !!g.s.watch, my = g.myBloc(), n = (c) => g.s.c[c].n, no = w ? 'x' : g.lordOf(me) ? 'Вассал не может создать блок.' : g.open('talks') ? '' : `:lock: Блоки откроются через ${years(g.waitFor('talks'))}.`;
      const card = (b) => { const L = b.m.filter((c) => g.owned(c).length), in1 = L.includes(me); return `<div class="man bloc"><b>${pic(BLOC[b.k].pic)}${b.n}</b><span class="small">${BLOC[b.k].n}. ${BLOC[b.k].t}. Стран: ${L.length}</span><span class="fl">${L.slice(0, 16).map((c) => `<button data-c="${c}" aria-label="${n(c)}">${flagOf(g, c)}</button>`).join('')}${L.length > 16 ? `+${L.length - 16}` : ''}</span>${w ? '' : in1 ? btn(`data-out="${b.id}"`, 'Выйти') : btn(`data-in="${b.id}"`, 'Вступить', !!no || g.askedNow(b.id, 'j'))}</div>`; };
      const make = no || my ? `<p class="small">${w ? '' : my ? `Ваш блок «${my.n}». Чтобы позвать страну, откройте её в списке и нажмите «Позвать в блок».` : no}</p>` : `<h3>Создать свой блок</h3><input class="field" id="bl-n" maxlength="22" placeholder="Имя блока" autocomplete="off" aria-label="Имя блока">${bad ? `<p class="down">${bad}</p>` : ''}${seg('bk', ['Оборонительный', 'Торговый'], this.blKind || 0)}<p class="small">${Object.values(BLOC)[this.blKind || 0].t}.</p><div class="go">${btn('data-new', `:table: Создать: ${BLOC_COST[3]} золота`, !g.can(me, BLOC_COST), 'act')}</div>`;
      this.dlg.open('Блоки стран', `<div class="two-col"><div>${g.blocs().map(card).join('') || '<p class="small">Блоков пока нет. Страны внутри блока не воюют друг с другом.</p>'}</div><div>${make}</div></div>`, (d) => {
        const A = this.app; if (d.c) return this.country(d.c); const f = $('bl-n'), name = f ? f.value : '';
        if (d.bk) { this.blKind = +d.bk; A.sound.play('tab'); this.blocList(); const q = $('bl-n'); if (q) q.value = name; return; }
        if (d.in) { const r = g.joinBloc(d.in); A.sound.play(r ? 'peace' : 'no'); A.toast.show(r ? 'Вас приняли в блок.' : 'Не приняли: с участниками нужны мир и отношение от 38.'); }
        if (d.out) return this.dlg.ask('Выйти из блока?', 'Бывшие друзья обидятся.', 'Выйти', () => { g.leaveBloc(d.out); A.changed(); });
        if ('new' in d) { if (!g.foundBloc(name, ['def', 'eco'][this.blKind || 0])) return this.blocList('Напишите имя: от 2 букв, без повторов.'); A.did('bloc', 'bell'); }
        A.changed(); this.blocList();
      }, false, () => this.states());
    },
    reply(q) {
      if (q.k === 'call' && q.bloc) {
        const g = this.g, me = g.s.me, n = (c) => g.s.c[c].n; if (!g.owned(q.by).length || !g.owned(q.foe).length || !g.sameBloc(me, q.by) || g.atWar(me, q.foe)) return this.answered(); this.app.sound.play('war');
        return this.dlg.open(':shield: Блок зовёт на помощь', `<p>Напали на участника блока: ${n(q.by)}. Враг: ${n(q.foe)}, ${units(g.power(q.foe))}. У вас: ${units(g.power(me))}.</p><div class="vote"><button data-v="1" class="act"><b>Помочь</b><small>Вы вступите в войну вместе с блоком</small></button><button data-v="0"><b>Отказаться</b><small>Вас исключат из блока</small></button></div>`, (d) => { if (!d.v) return; g.answerBloc(q, d.v === '1'); this.answered(); }, true);
      }
      return old.reply.call(this, q);
    },
    /* ---------- Армия, флот, авиация ---------- */
    forces(g, k, C) {
      const id = g.s.me, y = g.year(), L = g.generals(id), sea = g.coast(id), shut = g.blockade(id), n = g.ships(id), out = [];
      out.push(`<div><h3>Полководцы: ${L.length} из ${MAX_GEN}</h3><p class="small">Идёт с войском, если уходит хотя бы половина. Каждая ступень: сила +5%.</p>${L.map((p) => { const x = g.s.prov[p].g; return row(`🎖️ ${g.genTitle(x)} ${pips(x.lv, 5)}`, `Провинция ${g.P[p].name}`, '', btn(`data-gen="${p}"`, 'Показать')); }).join('')}
        ${row('Новый полководец', 'Появится в столице', costs(GEN_COST, k.res), btn('data-hero', 'Нанять', L.length >= MAX_GEN || g.s.prov[k.cap].g || !g.can(id, GEN_COST)))}
        <h3>${y < 1480 ? ':catapult: Осадные орудия' : y < 1900 ? ':cannon: Осадные пушки' : ':howitzer: Тяжёлые орудия'}: ${C.eng} из ${MAX_ENGINE}</h3>${row('Против стен', 'Каждое снимает одну ступень стен при атаке. Иногда ломается', costs(ENGINE_COST, k.res), btn('data-eng', 'Построить', C.eng >= MAX_ENGINE || !g.can(id, ENGINE_COST)))}</div>`);
      out.push(`<div><h3>:anchor: Флот: ${n} из ${MAX_SHIP}, сила ${Math.round(g.fleet(id))}</h3>${sea ? `<p class="small">Помогает высаживаться за морем и перекрывать торговлю врага. Верфи делают корабли дешевле.</p>${shut ? `<p class="down">Блокада! ${g.s.c[shut].n}. Торговля с моря закрыта.</p>` : ''}${Object.keys(SHIPS).filter((s) => SHIPS[s].from <= y).map((s) => { const [nm, im] = g.shipKind(s); return row(`:${im}: ${nm}: ${C[s] || 0}`, `${SHIPS[s].t}. Сила ${String(SHIPS[s].p).replace('.', ',')}`, costs(g.shipCost(id, s), k.res), btn(`data-sh="${s}"`, 'Построить', n >= MAX_SHIP || !g.can(id, g.shipCost(id, s)))); }).join('')}` : '<p class="small">У вашей страны нет выхода к морю.</p>'}</div>`);
      if (y >= 1912) { const m = g.airMax(id), [nm, im] = g.planeKind(); out.push(`<div><h3>:${im}: Авиация: ${g.air(id)} из ${m}</h3>${row(nm, m ? 'Бьёт по войскам и постройкам врага, когда идёт война. Один вылет за ход' : 'Сначала постройте аэродром: земля, «Стройка», «Военное»', costs(AIR_COST, k.res), btn('data-plane', 'Построить', g.air(id) >= m || !g.can(id, AIR_COST)))}</div>`); }
      if (y >= 1945) { const m = g.rockMax(id), no = g.atomNo(id); out.push(`<div>${y >= 1955 ? `<h3>:launcher: Ракеты: ${g.rocks(id)} из ${m}</h3>${row('Дальняя ракета', m ? 'Достанет до любой земли врага' : 'Сначала постройте ракетную базу', costs(ROCK_COST, k.res), btn('data-rk', 'Построить', g.rocks(id) >= m || !g.can(id, ROCK_COST)))}` : ''}<h3>:nuke: Ядерное оружие: ${g.atoms(id)}</h3>${row('Ядерная программа', no ? no[0].toUpperCase() + no.slice(1) : `Займёт ${turns(ATOM_TURNS)}. Соседи станут осторожнее`, costs(ATOM_COST, k.res), btn('data-at', C.prog ? 'Идёт' : 'Начать', !!no || !g.can(id, ATOM_COST)))}<p class="small">Кто применит его первым, останется один против всего мира.</p></div>`); }
      return `<div class="two-col">${out.join('')}</div>`;
    },
    court(...a) {
      const r = old.court.apply(this, a), f = this.dlg.onPick, g = this.g, id = g.s.me, A = this.app;
      this.dlg.onPick = (d) => {
        const ok = d.sh ? g.buyShip(id, d.sh) && 'creak' : 'plane' in d ? g.buyPlane(id) && 'plane' : 'rk' in d ? g.buyRock(id) && 'latch' : 'at' in d ? g.atomStart(id) && 'know' : undefined;
        if (ok === undefined) return f(d); if (ok) A.did(d.sh ? 'ship' : 'arms', ok); A.changed(); this.court(...a);
      };
      return r;
    }
  });
}

/* ---------- Новые слои карты ---------- */
const LAND_TINT = { plain: ['#8c9068', 'равнины'], forest: ['#4f7a4d', 'леса'], mount: ['#8b7a6c', 'горы'], desert: ['#c2a565', 'пустыни'], jungle: ['#2f6b46', 'джунгли'], swamp: ['#5f8478', 'низины'], tundra: ['#9fb0ac', 'тундра'], ice: ['#dfe7e6', 'ледники'] };
const BLOC_TINT = ['#5b83a6', '#a5663c', '#5f9a62', '#c9a24a', '#8a6da0', '#4f9a94', '#b06a7c', '#8b9150', '#6d7fb8'];
Object.assign(LAYERS, {
  build: { n: 'Постройки', lo: 'пусто', hi: 'много', v: (g, p) => (g.s.prov[p].o ? g.levels(p) : 0) },
  fort: { n: 'Крепости', lo: 'слабая защита', hi: 'сильная', v: (g, p) => g.defenceMul(p, 0) - 0.8 },
  bloc: { n: 'Блоки', flat: (g, p) => { const o = g.s.prov[p].o, i = o ? g.blocs().findIndex((b) => b.m.includes(o)) : -1; return i < 0 ? '#77787a' : BLOC_TINT[i % BLOC_TINT.length]; }, leg: (g) => g.blocs().slice(0, 9).map((b, i) => `<span>${dot(BLOC_TINT[i])} ${b.n}</span>`).join('') || 'Блоков пока нет. Создать свой можно в окне «Страны»' },
  land: { n: 'Природа', flat: (g, p) => LAND_TINT[g.P[p].land][0], leg: () => Object.values(LAND_TINT).map((x) => `<span>${dot(x[0])} ${x[1]}</span>`).join('') }
});

/* ---------- Рисунки на карте ---------- */
Object.assign(MapView.prototype, {
  sheet2() { if (!this.s2) { this.s2 = new Image(); this.s2.onload = () => this.draw(); this.s2.src = 'assets/icons2.webp'; } return this.s2.complete && this.s2.naturalWidth ? this.s2 : null; },
  sprite(c, name, x, y, w) { const S = this.sheet2(), n = ART2_NO[name]; if (!S || n === undefined) return false; c.drawImage(S, n % 8 * 96, Math.floor(n / 8) * 96, 96, 96, x, y, w, w); return true; },
  /* корабли стоят на морских путях у своих берегов */
  navy(c, G) {
    if (this.z < 0.5 || !G.shipKind || !this.sheet2()) return; const done = new Set(), all = G.sails ? this.map.sea.concat(this.map.ocean) : this.map.sea, far = this.map.w * 0.5;
    for (const [a, b] of all) for (const [p, q] of [[a, b], [b, a]]) {
      const o = G.s.prov[p].o; if (!o || done.has(o) || !G.ships(o) || this.hidden(p)) continue; const A = this.by[p].p, B = this.by[q].p; if (Math.abs(A.x - B.x) > far) continue; done.add(o);
      const s = p === a ? 1 : -1, t = 0.42, mx = (A.x + B.x) / 2 + s * (B.y - A.y) * 0.12, my = (A.y + B.y) / 2 - s * (B.x - A.x) * 0.12, u = 1 - t, X = u * u * A.x + 2 * u * t * mx + t * t * B.x, Y = u * u * A.y + 2 * u * t * my + t * t * B.y, w = Math.max(20, Math.min(38, 30 * this.z));
      const best = G.shipsOf(o).filter((x) => x[1]).pop()[0]; this.sprite(c, G.shipKind(best)[1], (X - this.x) * this.z - w / 2, (Y - this.y) * this.z - w / 2, w);
    }
  }
});
