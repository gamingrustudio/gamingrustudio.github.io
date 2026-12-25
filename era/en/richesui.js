/* English version of richesui.js. Built by a script: edit the Russian file instead. */
const BANK_TABS = ["Exchange", "People", "Wonders", "Debts"];
Object.assign(Windows.prototype, {
  tabOpen(i) { return this.g.open([null, 'folk', 'wond', 'sly'][i]); },
  bankTabs(t) { const L = BANK_TABS.map((n, i) => i).filter((i) => this.tabOpen(i)); return L.length < 2 ? '' : `<div class="seg" role="group">${L.map((i) => `<button data-bt="${i}" aria-pressed="${i === t}">${BANK_TABS[i]}</button>`).join('')}</div>`; },
  bankPage(t) {
    const g = this.g, id = g.s.me;
    this.app.did('bank' + t);
    this.dlg.open("Treasury", this.bankTabs(t) + [null, () => this.folk(g, id), () => this.wonders(g, id), () => this.debts(g, id)][t](), (d) => {
      const A = this.app;
      if (d.bt) { this.bankTab = +d.bt; A.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.bank(); }
      if ('shut' in d && g.shutBorders()) { A.sound.play('build'); A.toast.show("Quarantine for 5 years: disease spreads less, 15% less gold."); }
      if (d.raise && g.raise(id, d.raise)) A.did('raise', 'build');
      if (d.see) { this.dlg.close(); return A.select(d.see); }
      if ('loan' in d && g.borrow()) A.did('loan', 'build');
      if ('refuse' in d) return this.dlg.ask("Refuse to pay the debts?", "Order will fall by 10%, and for thirty years nobody will lend to you.", "Refuse", () => { g.refuse(); A.changed(); });
      A.changed(); this.bank();
    });
  },
  folk(g, id) {
    const k = this.me, sick = g.owned(id).filter((p) => g.s.prov[p].ill), wait = Math.max(0, (k.shut || 0) - g.s.turn), mates = g.mates(id);
    const goods = Object.keys(GOODS).map((x) => {
      const own = g.owned(id).filter((p) => g.goodAt(p) === x), from = mates.filter((o) => g.ownGoods(o, x) > 0), useful = x === 'iron' || x === 'horse';
      const near = Object.keys(GOODS[x].at).filter((p) => g.s.prov[p] && g.goodAt(p) === x && g.s.prov[p].o !== id).slice(0, 4).map((p) => g.P[p].name);
      const note = own.length ? `You produce: ${own.map((p) => g.P[p].name).join(', ')}` : useful && from.length ? `Merchants bring: ${g.s.c[from[0]].n}` : near.length ? `None. Where to look: ${near.join(', ')}${useful ? ". You can trade with the owner" : ''}` : "Not on this map";
      return `<div class="man"><b class="${own.length || (useful && from.length) ? 'up' : ''}">${GOODS[x].e} ${GOODS[x].n}: ${GOODS[x].t}</b><span class="small">${note}.</span></div>`;
    }).join('');
    return `<div class="two-col"><div><h3>People: ${bigMen(g.folk(id))}</h3><p class="small">The numbers are approximate. The more people, the higher the income. Farms, markets and plenty of food help. People leave restless provinces.</p>
${g.owned(id).sort((a, b) => g.heads(b) - g.heads(a)).slice(0, 6).map((p) => `<p>${g.s.prov[p].ill ? '🤒 ' : ''}${g.P[p].name}: <b>${bigMen(g.heads(p))}</b></p>`).join('')}
<h3>Diseases</h3><p class="${sick.length ? 'down' : 'small'}">${sick.length ? `Ill: ${sick.map((p) => g.P[p].name).join(', ')}.` : g.sick().length ? `Disease is spreading in other countries, provinces: ${g.sick().length}.` : "All is calm now."}</p>${row("Quarantine", wait ? `In force: ${turns(wait)} left` : "For 5 years: four times harder to catch the disease, gold −15%", wait ? '' : costs(g.shutCost(), k.res), btn('data-shut', wait ? "In force" : "Start", wait || !g.can(id, g.shutCost())))}</div><div><h3>Special goods</h3>${goods}</div></div>`;
  },
  wonders(g, id) {
    const y = g.year(), k = this.me, now = g.raising(id), place = g.wonderPlace(id);
    const line = (w) => {
      const W = WONDERS[w], x = g.s.wond[w], own = x && g.s.prov[x.p].o, open = W.y <= y;
      const note = x ? (x.left ? `Being built: ${g.P[x.p].name}, ${turns(x.left)} left` : `Stands in ${g.P[x.p].name}${own ? `, owned by ${g.s.c[own].n}` : ''}`) : open ? "Nobody has built it yet" : `Can be built from ${ad(W.y, ",")}`;
      return row(`🏛️ ${W.n}`, `${W.t}. <span class="${own === id ? 'up' : ''}">${note}</span>`, '', x ? btn(`data-see="${x.p}"`, "Show") : btn(`data-raise="${w}"`, "Build it", !open || now || !place || !g.can(id, WOND_COST)));
    };
    const L = Object.keys(WONDERS).filter((w) => g.hasWonder(w)), half = Math.ceil(L.length / 2), a = L.slice(0, half), b = L.slice(half);
    return `<p class="small">Each wonder is the only one in the world: only the first builder gets it. Capture the province, and the wonder becomes yours. ${now ? `Being built now: ${WONDERS[now].n}.` : `Being built by ${turns(WOND_TURNS)}${place ? `. Place: ${g.P[place].name}` : ''}.`}</p>${costs(WOND_COST, k.res)}<div class="two-col"><div>${a.map(line).join('')}</div><div>${b.map(line).join('')}</div></div>`;
  },
  debts(g, id) {
    const k = this.me, L = k.loan || [], no = k.nocredit > g.s.turn, bans = Object.keys(g.s.ban).filter((c) => g.owned(c).length), mine = g.banOn(id);
    return `<div class="two-col"><div><h3>Loans: ${L.length} of ${LOAN.max}</h3><p class="small">You get ${LOAN.get} gold at once, then pay ${LOAN.pay} gold per turn for ${turns(LOAN.turns)}. You pay back ${LOAN.pay * LOAN.turns} in total.</p>${L.map((v, i) => `<p>Loan ${i + 1}: ${turns(v)} left</p>`).join('')}${no ? `<p class="down">They do not trust you. You can borrow again in ${years(Math.ceil((k.nocredit - g.s.turn) / 2))}.</p>` : ''}<div class="go">${btn('data-loan', `Take ${LOAN.get} gold`, !g.canLoan(), 'act')}${L.length ? btn('data-refuse', "Refuse") : ''}</div></div>
<div><h3>Sanctions</h3>${mine ? `<p class="down">Against you: ${mine.by.map((c) => g.s.c[c].n).join(', ')}. ${Math.round((1 - g.banCut(id)) * 100)}% less gold. They end in ${turns(mine.until - g.s.turn)}. Gifts to one of these countries will lift them sooner.</p>` : "<p>There are no sanctions against you. They come if you conquer too fast.</p>"}${bans.filter((c) => c !== id).map((c) => `<p class="small">${g.s.c[c].n}: ${turns(g.s.ban[c].until - g.s.turn)}, taking part: ${g.s.ban[c].by.length}</p>`).join('')}<p class="small">You can start sanctions in talks with a country.</p></div></div>`;
  }
});
