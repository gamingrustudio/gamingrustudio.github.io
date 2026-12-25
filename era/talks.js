/* Окна дипломатии, законов и ответов соседям. Дополняет класс Windows. */
Object.assign(Windows.prototype, {
  /* ---------- Список стран ---------- */
  linkOf(c) {
    const g = this.g, me = g.s.me;
    if (g.s.watch) { const l = g.lordOf(c); return l ? `вассал, сюзерен: ${g.s.c[l].n}` : g.foesOf(c).length ? '⚔️ воюет' : 'мир'; }
    if (c === me) return 'это вы';
    if (g.isNem(c)) return `🔥 «${g.s.nem.nick}»${g.atWar(me, c) ? ', война' : ''}`;
    if (g.atWar(me, c)) return '⚔️ война';
    if (g.lordOf(c) === me) return '🤲 ваш вассал';
    if (g.lordOf(me) === c) return '👑 ваш сюзерен';
    if (g.allied(me, c)) return '🛡️ союзник';
    if ((g.s.pact[g.key(me, c)] || 0) > g.s.turn) return '🕊️ мирный договор';
    return g.s.trade[g.key(me, c)] ? '🤝 торговля' : 'нейтралитет';
  },
  /* ---------- Одна страна ---------- */
  country(c) {
    const g = this.g, me = g.s.me, k = g.s.c[c], mine = c === me || g.s.watch;
    const friends = g.allies(c).map((o) => g.s.c[o].n), serv = g.vassals(c).map((o) => g.s.c[o].n), foes = g.foesOf(c).map((o) => g.s.c[o].n), l = g.lordOf(c);
    const facts = [friends.length && `Союзники: ${friends.join(', ')}`, serv.length && `Вассалы: ${serv.join(', ')}`, l && `Сюзерен: ${g.s.c[l].n}`, foes.length && `Воюет: ${foes.join(', ')}`].filter(Boolean).map((t) => `<p>${t}.</p>`).join('');
    const like = mine ? '' : `<p>Отношение к вам: <b class="${g.like(me, c) >= 50 ? 'up' : g.like(me, c) < 25 ? 'down' : ''}">${g.like(me, c)} из 100</b>. <span class="small">Помогают торговля, мир, общий враг и одна вера. Вредят захваты и нарушенные обещания.</span></p>`;
    this.dlg.open(k.n, `<div class="two-col"><div><p>${flagOf(g, c)} <b>${provs(g.owned(c).length)}, ${units(g.power(c))}</b>, ${this.linkOf(c)}.</p><div class="man faced">${this.face(k.r)}<b>${this.name(k.r, g.who(c))}</b><span class="small">${GOV[k.gov]}. Порядок: ${Math.round(k.st)}%</span></div><p>Вера: ${FAITH[k.rel].toLowerCase()}. ${RULES.TRAIT[k.tr][0]}: ${RULES.TRAIT[k.tr][1]}.</p>${facts}<p class="small">${k.txt}</p></div><div>${like}<div class="acts">${mine ? '' : this.deeds(c)}${btn(`data-see="${k.cap}"`, 'Показать на карте')}${btn('data-ties', 'Карта отношений')}${btn('data-back', 'Все страны')}</div></div></div>`, (d) => this.deal(c, d));
  },
  /* что можно сделать с этой страной прямо сейчас */
  deeds(c) {
    const g = this.g, me = g.s.me, A = (k, t, off, cls) => btn(`data-do="${k}"`, t, off, cls), gold = (v) => !g.can(me, v), L = [];
    const plot = () => !g.open('sly') ? '' : A('plot', `Заговор: ${g.plotCost[3]} золота`, g.askedNow(c, 'k') || gold(g.plotCost));
    if (g.atWar(me, c)) return [A('treaty', 'Мирные переговоры', false, 'act'), A('ransom', `Купить мир: ${g.ransom(c)[3]} золота`, gold(g.ransom(c))), A('demand', 'Требовать сдачи', g.askedNow(c, 'd')), plot()].join('');
    if (g.lordOf(me) === c) return A('rebel', 'Объявить независимость');
    if (g.lordOf(c) === me) {
      const lib = Math.round(g.s.c[c].lib || 0), w = g.annexWait(c);
      return `<p class="small">Дань: ${g.tributeOf(c)[0]} еды и ${g.tributeOf(c)[1]} золота за ход. Стремление к свободе: ${lib}%. При 100% вассал восстанет.</p>${A('annex', w ? `Объединиться можно через ${years(Math.ceil(w / 2))}` : lib >= 50 ? 'Объединиться: вассал против' : `Объединиться: ${g.annexCost(c)[3]} золота`, w || lib >= 50 || gold(g.annexCost(c)))}${A('calm', `Дары: ${g.giftCost()[3]} золота, свобода −25%`, gold(g.giftCost()) || lib < 5)}${A('free', 'Отпустить')}`;
    }
    const friend = g.allied(me, c), pact = (g.s.pact[g.key(me, c)] || 0) > g.s.turn, deal = g.s.trade[g.key(me, c)], lord = g.lordOf(me);
    if (!g.open('talks')) L.push(`<p class="small">🔒 Союзы и дары откроются через ${years(g.waitFor('talks'))}.</p>`); else if (friend) L.push(A('leave', 'Разорвать союз')); else {
      const full = g.allies(me).length >= MAX_ALLY;
      L.push(A('ally', full ? 'Союз: у вас уже два союзника' : g.lordOf(c) ? 'Союз: страна подчиняется другой' : g.like(me, c) >= 50 ? 'Заключить союз' : 'Союз: нужно отношение 50', full || lord || g.lordOf(c) || g.like(me, c) < 50 || g.allies(c).length >= MAX_ALLY || g.askedNow(c, 'a'), 'act'));
      if (g.canVassal(c)) L.push(A('vassal', 'Предложить защиту: станет вассалом', g.askedNow(c, 'v')));
    }
    L.push(A('trade', deal ? 'Уже торгуем' : 'Предложить торговлю', !!deal || g.askedNow(c, 't'))); /* место кнопки не меняется: рядом «Объявить войну» */
    if (g.open('talks') && !friend && !pact) L.push(A('gift', `Дары: ${g.giftCost()[3]} золота, мир на 5 лет`, gold(g.giftCost())));
    if (g.open('sly') && !friend && !pact && !lord && !g.reason(me, c)) L.push(A('claim', `Искать повод к войне: ${CLAIM_COST[3]} золота`, g.askedNow(c, 'c') || gold(CLAIM_COST)));
    if (g.open('sly')) L.push(A('ban', g.banOn(c) ? 'Санкции уже действуют' : `Санкции на 10 лет: ${g.banCost[3]} золота`, g.banOn(c) || friend || gold(g.banCost)));
    L.push(A('war', lord ? 'Вассал не объявляет войн' : friend ? 'Сначала разорвите союз' : pact ? 'Действует мирный договор' : 'Объявить войну', friend || pact || lord), plot());
    return L.join('');
  },
  deal(c, d) {
    const A = this.app, g = this.g, T = (t) => A.toast.show(t), ask = (t, x, y, f) => this.dlg.ask(t, x, y, () => { f(); A.changed(); });
    if (d.see) { this.dlg.close(); return A.select(d.see); }
    if ('ties' in d) { this.dlg.close(); return A.layers.ties(c); }
    if ('back' in d) return this.states();
    const k = d.do; if (!k) return;
    if (k === 'war') return this.askWar(c);
    if (k === 'treaty') return this.treaty(c);
    if (k === 'rebel') return ask('Объявить независимость?', `Начнётся война. ${g.s.c[c].n}: ${units(g.power(c))}. У вас: ${units(g.power(g.s.me))}.`, 'Объявить', () => { g.rebel(); A.sound.play('war'); });
    if (k === 'leave') return ask('Разорвать союз?', 'Соседи запомнят это и станут меньше вам верить.', 'Разорвать', () => g.leaveAlly(c));
    if (k === 'free') return ask('Отпустить вассала?', 'Дани больше не будет, зато он обещает мир на 20 лет.', 'Отпустить', () => g.release(c));
    if (k === 'annex') return ask('Объединить страны?', `${g.s.c[c].n}: ${provs(g.owned(c).length)} станут вашими. Первое время там будет неспокойно.`, 'Объединить', () => { if (g.annex(c)) A.sound.play('win'); });
    if (k === 'ally') { const ok = g.askAlly(c); T(ok ? 'Союз заключён. Вы поможете друг другу в войнах.' : 'Союз не получился.'); if (ok) { A.did('ally'); A.sound.play('win'); } }
    if (k === 'vassal') T(g.askVassal(c) ? 'Страна приняла вашу защиту и стала вассалом.' : 'Они хотят жить сами. Попробуйте позже.');
    if (k === 'ban') { const t = g.askBan(c); T(t ? `Санкции введены. Участвуют: ${t.map((o) => g.s.c[o].n).join(', ')}.` : 'Сейчас ввести санкции нельзя.'); if (t) A.did('ban'); }
    if (k === 'claim') T(g.findClaim(c) ? 'Нашлись старые грамоты: повод к войне на 10 лет.' : 'Ничего не нашли. Попробуйте позже.');
    if (k === 'calm') { g.pay(g.s.me, g.giftCost()); g.heat(0.7); g.s.c[c].lib = Math.max(0, g.s.c[c].lib - 25); T('Вассал доволен дарами.'); }
    if (['trade', 'gift', 'ransom', 'demand', 'plot'].includes(k)) A.diplomat(k, c);
    A.changed(); if (g.owned(c).length) this.country(c); else this.states();
  },

  /* ---------- Мирные переговоры ---------- */
  treaty(b, keep) {
    const g = this.g, me = g.s.me, t = this.terms = keep || { want: { land: [] }, give: { land: [] } }, score = g.warScore(me, b);
    const box = (side, k, name, off) => `<button data-t="${side}:${k}" aria-pressed="${!!t[side][k]}" ${off ? 'disabled' : ''}>${name}</button>`;
    const land = (side, L) => L.map((p) => `<button data-l="${side}:${p}" aria-pressed="${t[side].land.includes(p)}">${g.P[p].name}</button>`).join('');
    const no = g.treatyNo(b, t), [want, give] = g.weigh(t), gold = g.goldDeal(), v = t.want.vassal || t.give.vassal;
    this.dlg.open('Мирные переговоры', `<p>${g.s.c[b].n}. Ход войны: <b class="${score > 8 ? 'up' : score < -8 ? 'down' : ''}">${score > 25 ? 'вы побеждаете' : score > 8 ? 'вы немного сильнее' : score < -25 ? 'враг побеждает' : score < -8 ? 'враг немного сильнее' : 'силы равны'}</b>, война идёт ${years(Math.max(0, Math.floor(g.warAge(b) / 2)))}.</p>
    <div class="scale"><i class="${no ? 'bad' : ''}" style="width:${Math.max(4, Math.min(100, 50 + (score + give - want) / 2))}%"></i><b></b></div>
    <div class="two-col terms"><div><h3>Вы требуете</h3>${v ? '' : land('want', g.claims(me, b))}${box('want', 'gold', `Золото: ${Math.min(gold, g.s.c[b].res[3])}`, v)}${box('want', 'dues', 'Дань: 8 золота за ход, 10 лет', v)}${box('want', 'vassal', 'Стать вашим вассалом', t.give.vassal || g.vassals(me).length >= MAX_VASSAL || g.lordOf(b) || g.lordOf(me))}</div>
    <div><h3>Вы отдаёте</h3>${v ? '' : land('give', g.claims(b, me))}${box('give', 'gold', `Золото: ${gold}`, v || !g.can(me, [0, 0, 0, gold]))}${box('give', 'dues', 'Дань: 8 золота за ход, 10 лет', v)}${box('give', 'vassal', 'Стать вассалом: вас защитят', t.want.vassal || g.lordOf(me) || g.lordOf(b))}</div></div>
    <p class="${no ? 'down' : 'up'}">${no || 'Враг согласен на эти условия.'}</p><div class="go stick">${btn('data-sign', 'Подписать мир на 6 лет', !!no, 'act')}${btn('data-back', 'Назад')}</div>`, (d) => {
      if ('back' in d) return this.country(b);
      if (d.t) { const [s, k] = d.t.split(':'); t[s][k] = !t[s][k]; if (k === 'vassal' && t[s][k]) { t.want = { land: [] }; t.give = { land: [] }; t[s].vassal = true; } else if (t[s][k]) t[s === 'want' ? 'give' : 'want'][k] = false; }
      if (d.l) { const [s, p] = d.l.split(':'), L = t[s].land, i = L.indexOf(p); if (i < 0) L.push(p); else L.splice(i, 1); }
      if ('sign' in d) { if (g.treaty(b, t)) { this.app.did('peace'); this.app.sound.play('win'); this.app.toast.show('Мирный договор подписан.'); this.dlg.close(); return this.app.changed(); } }
      this.app.sound.play('tap'); this.treaty(b, t);
    });
  },
  peaceOffer(o) {
    const g = this.g, t = g.theirTerms(o), gold = g.goldDeal();
    const text = t.give.vassal ? 'Они требуют, чтобы вы стали вассалом. Вы будете платить дань, зато сюзерен защитит вас' : t.give.dues ? 'Они хотят дань: 8 золота за ход, 10 лет' : t.give.gold ? `Они хотят ${gold} золота` : t.want.gold ? `Они готовы заплатить: ${Math.min(gold, g.s.c[o].res[3])} золота` : 'Они предлагают разойтись без условий';
    this.dlg.open('🕊️ Предложение мира', `<p>${g.s.c[o].n}: послы просят закончить войну. ${text}.</p><div class="go">${btn('data-v="1"', 'Согласиться', false, 'act')}${btn('data-v="2"', 'Предложить свои условия')}${btn('data-v="0"', 'Воевать дальше')}</div>`, (d) => {
      if (!d.v) return;
      if (d.v === '1') g.settle(g.s.me, o, t);
      this.dlg.close(); this.app.changed(); if (d.v === '2') this.treaty(o);
    }, true);
  },

  /* ---------- Ответы соседям ---------- */
  reply(q) {
    const g = this.g, n = (c) => g.s.c[c].n, me = g.s.me, alive = (c) => c && g.owned(c).length;
    const pick = (title, text, list, run) => this.dlg.open(title, `<p>${text}</p><div class="vote">${list.map((x, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${x[2] ? 'disabled' : ''}><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`, (d) => { if (!d.v) return; run(+d.v); this.answered(); }, true);
    if (q.k === 'call') {
      if (!alive(q.by) || !alive(q.foe) || !g.bound(me, q.by) || g.atWar(me, q.foe)) return this.answered();
      const lord = g.lordOf(me) === q.by; this.app.sound.play('war');
      return pick(lord ? '👑 Сюзерен зовёт на войну' : '🛡️ Союзник зовёт на помощь', `${n(q.by)} воюет. Враг: ${n(q.foe)}, ${units(g.power(q.foe))}. У вас: ${units(g.power(me))}.`, [['Вступить в войну', 'Вы сдержите слово'], ['Отказаться', lord ? 'Сюзерен пойдёт войной на вас' : 'Союз распадётся, вам станут меньше верить']], (v) => g.answerCall(q, !v));
    }
    if (q.k === 'ally') {
      if (!alive(q.by) || g.atWar(me, q.by) || g.bound(me, q.by)) return this.answered();
      return pick('🛡️ Предложение союза', `${n(q.by)}: ${provs(g.owned(q.by).length)}, ${units(g.power(q.by))}. Союзники помогают друг другу в войнах.`, [['Заключить союз', 'Помощь в войне, но звать будут и вас'], ['Отказаться', 'Ничего не изменится']], (v) => { if (!v) { g.befriend(q.by, me); this.app.did('ally'); } });
    }
    if (q.k === 'protect') {
      if (!alive(q.by) || !g.canVassal(q.by)) return this.answered();
      return pick('🤲 Просьба о защите', `${n(q.by)} воюет и просит вас о защите. Враги: ${g.foesOf(q.by).map(n).join(', ')}.`, [['Взять под защиту', 'Страна станет вассалом и будет платить дань'], ['Отказаться', 'Пусть справляются сами']], (v) => { if (!v) g.makeVassal(q.by, me); });
    }
    if (q.k === 'due') {
      if (g.lordOf(me) !== q.by) return this.answered();
      const land = q.land && g.s.prov[q.land].o === me && g.owned(me).length > 1, cost = g.dueCost()[3], L = [[`Заплатить ${cost} золота`, 'Сюзерен успокоится', !g.can(me, g.dueCost())], ...(land ? [[`Отдать провинцию ${g.P[q.land].name}`, 'Она сменит хозяина']] : []), ['Объявить независимость', 'Начнётся война']];
      return pick('👑 Требование сюзерена', `${n(q.by)} хочет больше, чем обычная дань.`, L, (v) => g.answerDue(q, v === 0 ? 'gold' : land && v === 1 ? 'land' : 'war'));
    }
    if (q.k === 'great') return this.great(q);
    if (q.k === 'new') return this.fresh(q);
    if (q.k === 'eco') return this.economy(q);
    if (q.k === 'council') return this.council4(q);
    if (q.k === 'captive') return this.captive(q);
    return pick('Перемены в вере', `Двор и часть народа принимают новую веру: ${FAITH[q.to].toLowerCase()}. Сейчас вера державы: ${FAITH[this.me.rel].toLowerCase()}.`, [['Принять новую веру', 'Половина провинций сменит веру, порядок −10%'], ['Остаться при своей', 'Порядок −6%']], (v) => { if (v) g.addSt(me, -6); else g.newFaith(me, q.to); });
  },

  /* ---------- Законы ---------- */
  laws() {
    const g = this.g, id = g.s.me, wait = g.reformWait(id), cost = g.reformCost(id), poor = !g.can(id, cost), odd = g.strangers(id);
    this.dlg.open('Законы', `<p class="small">Реформа стоит ${cost[3]} золота и 6% порядка. ${wait ? `Следующая возможна через ${turns(wait)}.` : 'Между реформами проходит 5 лет.'}</p><div class="two-col">${Object.keys(LAWS).map((k) => {
      const now = g.law(id, k), L = LAWS[k];
      return `<div class="law"><h3>${L.n}</h3>${k === 'faith' ? `<p class="small">Вера державы: ${FAITH[this.me.rel].toLowerCase()}. ${odd ? `Провинций с другой верой: ${odd}.` : 'Вся страна одной веры.'}</p>` : ''}${L.o.map((o, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${i === now}" ${i !== now && (wait || poor) ? 'disabled' : ''}><b>${o}</b><small>${L.t[i]}</small></button>`).join('')}</div>`;
    }).join('')}</div>`, (d) => { if (d.k && g.reform(id, d.k, +d.v)) { this.app.did('law', 'build'); this.app.changed(); this.laws(); } }, false, () => this.power());
  }
});
