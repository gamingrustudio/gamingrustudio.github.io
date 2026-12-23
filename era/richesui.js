/* Окна богатств: жители и товары, чудеса, долги и санкции, дерево открытий. */
const BANK_TABS = ['Обмен', 'Люди', 'Чудеса', 'Долги'];
Object.assign(Windows.prototype, {
  tabOpen(i) { return this.g.open([null, 'folk', 'wond', 'sly'][i]); },
  bankTabs(t) { const L = BANK_TABS.map((n, i) => i).filter((i) => this.tabOpen(i)); return L.length < 2 ? '' : `<div class="seg" role="group">${L.map((i) => `<button data-bt="${i}" aria-pressed="${i === t}">${BANK_TABS[i]}</button>`).join('')}</div>`; },
  /* вкладки «Казны», кроме первой */
  bankPage(t) {
    const g = this.g, id = g.s.me;
    this.app.did('bank' + t);
    this.dlg.open('Казна', this.bankTabs(t) + [null, () => this.folk(g, id), () => this.wonders(g, id), () => this.debts(g, id)][t](), (d) => {
      const A = this.app;
      if (d.bt) { this.bankTab = +d.bt; A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.bank(); }
      if ('shut' in d && g.shutBorders()) { A.sound.play('build'); A.toast.show('Карантин на 5 лет: болезнь проходит хуже, золота меньше на 15%.'); }
      if (d.raise && g.raise(id, d.raise)) A.did('raise', 'build');
      if (d.see) { this.dlg.close(); return A.select(d.see); }
      if ('loan' in d && g.borrow()) A.did('loan', 'build');
      if ('refuse' in d) return this.dlg.ask('Не платить долги?', 'Порядок упадёт на 10%, и тридцать лет никто не даст вам взаймы.', 'Не платить', () => { g.refuse(); A.changed(); });
      A.changed(); this.bank();
    });
  },
  folk(g, id) {
    const k = this.me, sick = g.owned(id).filter((p) => g.s.prov[p].ill), wait = Math.max(0, (k.shut || 0) - g.s.turn), mates = g.mates(id);
    const goods = Object.keys(GOODS).map((x) => {
      const own = g.owned(id).filter((p) => g.goodAt(p) === x), from = mates.filter((o) => g.ownGoods(o, x) > 0), useful = x === 'iron' || x === 'horse';
      const near = Object.keys(GOODS[x].at).filter((p) => g.s.prov[p] && g.goodAt(p) === x && g.s.prov[p].o !== id).slice(0, 4).map((p) => g.P[p].name);
      const note = own.length ? `Добываете: ${own.map((p) => g.P[p].name).join(', ')}` : useful && from.length ? `Привозят купцы: ${g.s.c[from[0]].n}` : near.length ? `Нет. Где искать: ${near.join(', ')}${useful ? '. Можно торговать с хозяином' : ''}` : 'На этой карте нет';
      return `<div class="man"><b class="${own.length || (useful && from.length) ? 'up' : ''}">${GOODS[x].e} ${GOODS[x].n}: ${GOODS[x].t}</b><span class="small">${note}.</span></div>`;
    }).join('');
    return `<div class="two-col"><div><h3>Жителей: ${bigMen(g.folk(id))}</h3><p class="small">Числа примерные. Чем больше людей, тем выше доход. Помогают фермы, рынки и сытая жизнь. Из беспокойных провинций люди уезжают.</p>
      ${g.owned(id).sort((a, b) => g.heads(b) - g.heads(a)).slice(0, 6).map((p) => `<p>${g.s.prov[p].ill ? '🤒 ' : ''}${g.P[p].name}: <b>${bigMen(g.heads(p))}</b></p>`).join('')}
      <h3>Болезни</h3><p class="${sick.length ? 'down' : 'small'}">${sick.length ? `Болеют: ${sick.map((p) => g.P[p].name).join(', ')}.` : g.sick().length ? `Болезнь ходит по чужим землям, провинций: ${g.sick().length}.` : 'Сейчас всё спокойно.'}</p>${row('Карантин', wait ? `Действует ещё ${turns(wait)}` : 'На 5 лет: заразиться вчетверо труднее, золото −15%', wait ? '' : costs(g.shutCost(), k.res), btn('data-shut', wait ? 'Действует' : 'Ввести', wait || !g.can(id, g.shutCost())))}</div><div><h3>Особые товары</h3>${goods}</div></div>`;
  },
  wonders(g, id) {
    const y = g.year(), k = this.me, now = g.raising(id), place = g.wonderPlace(id);
    const line = (w) => {
      const W = WONDERS[w], x = g.s.wond[w], own = x && g.s.prov[x.p].o, open = W.y <= y;
      const note = x ? (x.left ? `Строится: ${g.P[x.p].name}, осталось ${turns(x.left)}` : `Стоит в провинции ${g.P[x.p].name}${own ? `, владеет ${g.s.c[own].n}` : ''}`) : open ? 'Ещё никто не построил' : `Можно строить с ${ad(W.y, 'года')}`;
      return row(`🏛️ ${W.n}`, `${W.t}. <span class="${own === id ? 'up' : ''}">${note}</span>`, '', x ? btn(`data-see="${x.p}"`, 'Показать') : btn(`data-raise="${w}"`, 'Строить', !open || now || !place || !g.can(id, WOND_COST)));
    };
    const L = Object.keys(WONDERS).filter((w) => g.hasWonder(w)), half = Math.ceil(L.length / 2), a = L.slice(0, half), b = L.slice(half);
    return `<p class="small">Каждое чудо одно на весь мир: успеет только первый. Захватите провинцию, и чудо станет вашим. ${now ? `Сейчас строится: ${WONDERS[now].n}.` : `Стройка идёт ${turns(WOND_TURNS)}${place ? `. Место: ${g.P[place].name}` : ''}.`}</p>${costs(WOND_COST, k.res)}<div class="two-col"><div>${a.map(line).join('')}</div><div>${b.map(line).join('')}</div></div>`;
  },
  debts(g, id) {
    const k = this.me, L = k.loan || [], no = k.nocredit > g.s.turn, bans = Object.keys(g.s.ban).filter((c) => g.owned(c).length), mine = g.banOn(id);
    return `<div class="two-col"><div><h3>Займы: ${L.length} из ${LOAN.max}</h3><p class="small">Получите ${LOAN.get} золота сразу, затем ${LOAN.pay} золота за ход, ${turns(LOAN.turns)}. Всего вернёте ${LOAN.pay * LOAN.turns}.</p>${L.map((v, i) => `<p>Заём ${i + 1}: осталось ${turns(v)}</p>`).join('')}${no ? `<p class="down">Вам не доверяют. Снова дадут взаймы через ${years(Math.ceil((k.nocredit - g.s.turn) / 2))}.</p>` : ''}<div class="go">${btn('data-loan', `Взять ${LOAN.get} золота`, !g.canLoan(), 'act')}${L.length ? btn('data-refuse', 'Не платить') : ''}</div></div>
      <div><h3>Санкции</h3>${mine ? `<p class="down">Против вас: ${mine.by.map((c) => g.s.c[c].n).join(', ')}. Золото меньше на ${Math.round((1 - g.banCut(id)) * 100)}%. Закончатся через ${turns(mine.until - g.s.turn)}. Дары одной из этих стран снимут их раньше.</p>` : '<p>Против вас санкций нет. Их вводят, если захватывать слишком быстро.</p>'}${bans.filter((c) => c !== id).map((c) => `<p class="small">${g.s.c[c].n}: ${turns(g.s.ban[c].until - g.s.turn)}, участвуют ${g.s.ban[c].by.length}</p>`).join('')}<p class="small">Ввести санкции можно в переговорах со страной.</p></div></div>`;
  }
});
