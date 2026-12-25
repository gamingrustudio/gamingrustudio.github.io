/* English version of panel.js. Built by a script: edit the Russian file instead. */
class Panel {
  constructor(app) {
    this.app = app; this.el = $('sheet'); this.tab = 0; this.many = 0;
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b && app.g && performance.now() - app.tapAt > 380) this.click(b.dataset);
    });
  }
  get width() { return this.el.hidden ? 0 : this.el.offsetWidth; }
  draw() {
    const g = this.app.g, id = this.app.sel;
    if (!id) { this.el.hidden = true; return; }
    const x = g.s.prov[id], y = this.seen === id ? this.el.scrollTop : 0, mine = g.hero(x.o);
    if (!g.seenP(id)) { this.el.innerHTML = `<div class="top"><h2>Unknown lands</h2><button class="x" data-shut aria-label="Close">${ico('x')}</button></div><p>Nobody has heard of them yet. Send an expedition: “Chronicle”, tab “Goals”.</p>`; this.el.hidden = false; return; }
    this.el.innerHTML = art((this.app.undo ? `<div class="go undo">${btn('data-undo', "↩️ Bring the troops back")}</div>` : '') + this.head(g, id, x) + (this.app.march ? this.marching(g, x) : mine ? this.own(g, id, x) : this.foreign(g, id, x) + this.facts(g, id, x)));
    this.seen = id; this.el.hidden = false; this.el.scrollTop = y; if (this.app.quests) this.app.quests.glow();
  }
  head(g, id, x) {
    const p = g.P[id], names = g.unitNames();
    const owner = x.o ? flagOf(g, x.o) + g.s.c[x.o].n : dot(NEUTRAL) + "Independent people";
    const army = g.troops(id).map((v, i) => `<span title="${names[i]}">${ico('u' + i)}${v}</span>`).join('');
    const til = (t) => g.s.start + Math.floor(t / 2), rule = x.o === g.s.me && x.f > g.s.turn ? `<p class="small">New land: half income until ${ad(til(x.f), ",")}</p>` : g.mine(id, g.s.me) ? `<p class="small up">Your former land: easier to win back until ${ad(til(x.back), ",")}</p>` : '';
    const anger = x.o === g.s.me && x.u >= 25 ? `<p class="small ${x.u >= 50 ? 'down' : ''}">Unrest in this land: ${Math.round(x.u)}%${g.unrest(id) > 0 ? ", growing. Raise order or bring troops" : ", falling"}</p>` : '';
    const ill = x.ill ? `<p class="down">🤒 Disease: ${turns(x.ill)} left. People and troops are dying</p>` : '';
    return `<div class="top"><div><h2>${p.name}</h2><p class="own">${owner}</p></div><button class="x" data-shut aria-label="Close">${ico('x')}</button></div><p class="army">${army}</p>${ill}${rule}${anger}`;
  }
  facts(g, id, x) {
    const land = RULES.LAND[g.P[id].land]; const good = g.goodAt(id), won = Object.keys(g.s.wond).find((w) => g.s.wond[w].p === id);
    const men = x.o && !g.mine(id, g.s.me) ? `. Militia: +${units(Math.round(g.militia(id)))}` : '';
    const creed = !g.open('laws') ? '' : `<p class="small">Local religion: ${FAITH[x.rel]}${x.o && x.rel !== g.faithOf(x.o) ? `. The state has another one: ${FAITH[g.faithOf(x.o)]}` : ''}</p>`;
    const rich = `<p class="small">${x.o ? `People: ${good || won ? bigMen(g.heads(id)).replace(/\.$/, '') : bigMen(g.heads(id))}` : ''}${good ? `${x.o ? '. ' : ''}${GOODS[good].e} ${GOODS[good].n}` : ''}${won ? `. 🏛️ ${WONDERS[won].n}${g.s.wond[won].left ? ", under construction" : ''}` : ''}</p>`;
    const lead = x.g ? `<p class="small">🎖️ ${g.genTitle(x.g)}, general: strength +${5 * x.g.lv}%</p>` : '';
    return `<div class="facts">${lead}${rich}${creed}<p class="small">Land: ${land.n}${land.d > 1 ? `. Defence +${Math.round(land.d * 100 - 100)}%` : ''}${men}</p></div>`;
  }
  marching(g, x) {
    return `<div class="hint">Tap a highlighted land or any distant one: the army will go there by itself. Ready to march: ${units(g.sum(x.a))}.</div>${g.s.c[g.s.me].cap === this.app.march.from ? `<p class="small ${this.app.march.share ? '' : 'down'}">${this.app.march.share ? "Half will stay to guard the capital" : "Careful: the capital will be left without troops!"}</p>` : ''}${seg('share', ["All", "Half"], this.app.march.share)}<div class="go">${btn('data-stop', "Cancel")}</div>`;
  }
  own(g, id, x) {
    const ready = g.sum(x.a), w = g.wayAt(id), L = w && g.wayFind(id, w.to);
    return `${w ? `<div class="hint">Troops are marching to ${g.P[w.to].name}${L ? `, ${turns(L.length - 1)} left` : ''}.</div><div class="go">${btn('data-halt', "Stop the march")}</div>` : ''}<div class="go">${btn('data-move', `${ico('sword')} ${ready ? "Move or attack" : "The troops rest until the end of the turn"}`, !ready, 'act')}${this.again(g, id, x)}</div>${seg('tab', ["Troops", "Building", "Details"], this.tab)}${[() => this.recruitList(g, id), () => this.buildList(g, id, x), () => this.facts(g, id, x)][this.tab]()}`;
  }
  recruitList(g, id) {
    const names = g.unitNames(), beats = [2, 0, 1], have = g.s.c[g.s.me].res;
    const N = [1, 5, 99][this.many];
    return `${seg('many', ["×1", "×5", "Maximum"], this.many)}<p class="small"><b>Can still recruit this turn: ${g.recruitMax(id)}</b>. They can march from next turn.</p>${names.map((t, i) => {
      const can = g.recruitCan(id, i), n = Math.max(1, Math.min(N, can));
      return row(`${ico('u' + i)} ${t}`, `Good against ${AGAINST[names[beats[i]]]}`, costs(g.unitCost(g.s.me, i).map((v) => v * n), have), btn(`data-rec="${i}" data-n="${n}"`, `Recruit ${n}`, can < 1));
    }).join('')}${this.crowd(g, names, N)}`;
  }
  crowd(g, names, N) {
    if (g.s.lesson || g.owned(g.s.me).length < 3) return '';
    return `<h3>On all borders at once</h3><p class="small">${N > 5 ? "As many as supplies allow, split evenly" : `${N} to each border land`}. Choose the number above.</p><div class="go six">${names.map((t, i) => btn(`data-crowd="${i}" data-n="${N}"`, `${ico('u' + i)} ${t}`)).join('')}</div><div class="go">${btn('data-gather', "Gather troops here from the quiet lands")}</div>`;
  }
  again(g, id, x) {
    const L = this.last; if (!L || L.at === id || L.g !== g) return '';
    if (L.k) { const max = x.b[L.k] >= RULES.MAX_LVL; return max ? '' : btn('data-again', `Repeat: ${RULES.BUILD[L.k].n}`, x.q || !g.can(g.s.me, g.buildCost(id, L.k))); }
    const n = Math.min(L.n, g.recruitCan(id, L.i)); return btn('data-again', `Repeat: ${g.unitNames()[L.i]}, ${Math.max(1, n)}`, n < 1);
  }
  buildList(g, id, x) {
    const c = g.s.c[g.s.me];
    const rows = Object.keys(RULES.BUILD).map((k) => {
      const b = RULES.BUILD[k], l = x.b[k], max = l >= RULES.MAX_LVL, cost = max ? null : g.buildCost(id, k);
      return row(`${b.n} ${pips(l, RULES.MAX_LVL)}`, max ? b.t : `${b.t}, ${turns(l + 1)}`, max ? '' : costs(cost, c.res), btn(`data-build="${k}"`, max ? "Ready" : "Build it", max || x.q || !g.can(g.s.me, cost)));
    }).join('');
    const now = x.q ? `<div class="hint">Being built: ${RULES.BUILD[x.q.k].n}. Left: ${turns(x.q.left)}.</div>${!g.s.lesson && g.rushCost(id) ? `<div class="go">${btn('data-rush', `:purse: Finish in one turn: ${g.rushCost(id)} gold`, !g.can(g.s.me, [0, 0, 0, g.rushCost(id)]))}</div>` : ''}` : '';
    return `<p class="cost">Per turn: ${g.yieldOf(id).map((v, i) => `<span>${ico(RULES.RES[i])} ${v}</span>`).join('')}</p>${now}${rows}<h3>Everywhere at once</h3><p class="small">In all free provinces, as many as supplies allow.</p><div class="go six">${Object.keys(RULES.BUILD).map((k) => btn(`data-all="${k}"`, RULES.BUILD[k].n)).join('')}</div>${c.cap === id && g.open('wond') ? this.wonder(g, c) : ''}`;
  }
  wonder(g, c) {
    const few = g.owned(g.s.me).length < g.wonderNeed();
    if (c.glory) return row("Wonder", "Built. The people are proud: order grows", '', '<span></span>');
    const note = c.wonder ? `Left: ${turns(c.wonder)}. Hold the capital!` : `${few ? `You need to own: ${provs(g.wonderNeed())}. ` : ''}Special victory in ${turns(RULES.WONDER_TURNS)} if you hold the capital`;
    return row("Wonder", note, c.wonder ? '' : costs(g.wonderCost(), c.res), btn('data-wonder', c.wonder ? "Building" : "Start", c.wonder || few || !g.can(g.s.me, g.wonderCost())));
  }
  guard(g, id, x) {
    const n = g.sum(g.troops(id)), men = x.o && !g.mine(id, g.s.me) ? Math.round(g.militia(id)) : 0, wall = Math.round(g.defenceMul(id, g.breach(g.s.me, id)) * 100 - 100);
    return `<div class="hint">Defence: ${men ? `troops ${n} + militia ${men} = <b>${n + men}</b>` : `<b>${units(n)}</b>`}${wall > 0 ? `. Walls and terrain: another +${wall}%` : ''}</div>`;
  }
  foreign(g, id, x) {
    if (g.s.watch) return x.o ? `<div class="go">${btn('data-talk', "About the country")}</div>` : "<div class=\"hint\">Free people live here without a large state.</div>";
    const me = g.s.me, war = x.o && g.atWar(me, x.o), from = g.P[id].adj.filter((q) => g.s.prov[q].o === me).sort((a, b) => g.sum(g.s.prov[b].a) - g.sum(g.s.prov[a].a));
    if (x.o && !war) return this.diplomacy(g, x.o);
    const join = !x.o && from.length ? row("Make a deal with the people", "Peacefully, without a battle. If they refuse, you lose a quarter of the price", costs(g.joinCost(), g.s.c[me].res), btn('data-join', "Offer", g.askedNow(id, 'j') || !g.can(me, g.joinCost()))) : '';
    const hits = from.map((q) => {
      const a = g.s.prov[q].a, n = g.sum(a), c = n ? Panel.chance(g.odds(me, a, id, q)) : null;
      const k = n ? g.odds(me, a, id, q) : 0, need = k && k < 1.14 ? `. You need about ${units(Math.max(n + 1, Math.ceil(n * 1.25 / k)))}` : '';
      return row(`From ${g.P[q].name}`, n ? `${units(n)}. ${c.text}${need}` : "no troops ready", '', btn(`data-hit="${q}"`, "Attack", !n, c && c.good ? 'act' : ''));
    }).join('');
    const far = "<div class=\"hint\">This is far from your borders. You can only attack neighbouring provinces.</div>";
    return this.guard(g, id, x) + (hits || far) + join + (war ? `<div class="go">${btn('data-treaty', ":dove: Peace talks")}${btn('data-ransom', `:purse: Buy peace: ${g.ransom(x.o)[3]} gold`, !g.can(me, g.ransom(x.o)))}</div>` : '');
  }
  diplomacy(g, o) {
    const me = g.s.me, like = g.like(me, o), pact = g.hasPact(me, o) || g.lordOf(me), deal = g.s.trade[g.key(me, o)];
    return `<div class="hint">Now: ${this.app.windows.linkOf(o)}. Attitude: ${like} of 100</div><div class="go">${btn('data-talk', ":table: Talks", false, 'act')}${btn('data-trade', deal ? ":trade: Already trading" : ":trade: Offer trade", deal || g.askedNow(o, 't'))}${btn('data-war', pact ? "Cannot attack" : ":swords: Declare war", pact)}</div>`;
  }
  static chance(k) {
    if (k >= 99) return { text: "The province is undefended", good: true };
    if (k > 1.5) return { text: "Victory is almost certain", good: true };
    if (k > 1.14) return { text: "Victory is likely", good: true };
    if (k > 0.88) return { text: "Dangerous: you may lose", good: false };
    return { text: "Most likely a defeat", good: false };
  }
  click(d) {
    if (!this.app.sel) return; 
    const A = this.app, g = A.g, id = A.sel, me = g.s.me, o = g.s.prov[id].o;
    if ('shut' in d) return A.select(null);
    if ('stop' in d) return A.stopMarch();
    if ('halt' in d) { g.wayStop(g.wayAt(id)); A.sound.play('tap'); return A.changed(); }
    if ('move' in d) return A.startMarch(id);
    if (d.share) { A.march.share = +d.share; return this.draw(); }
    if (d.many) { this.many = +d.many; A.sound.play('tap'); return this.draw(); }
    if (d.tab) { this.tab = +d.tab; A.sound.play('tap'); this.el.scrollTop = 0; return this.draw(); }
    if (d.hit) return A.attack(d.hit, id, 0);
    if ('again' in d && this.last) { const L = this.last; if (L.k ? g.build(id, L.k) : g.recruit(id, L.i, L.n)) { A.did(L.k ? 'build' : 'hire', L.k ? 'build' : 'latch'); L.at = id; } }
    if (d.rec && g.recruit(id, +d.rec, +d.n)) { A.did('hire', 'latch'); this.last = { g, at: id, i: +d.rec, n: +d.n }; }
    if (d.build && g.build(id, d.build)) { A.did('build', 'build'); this.last = { g, at: id, k: d.build }; }
    if ('rush' in d && g.rush(id)) { A.sound.play('build'); A.toast.show("The gold helped: building will finish at the end of the turn."); }
    if (d.crowd) { const n = g.hireAll(+d.crowd, +d.n); A.toast.show(n ? `Recruited at the borders: ${units(n)}. They can march from next turn.` : "Nobody could be recruited: not enough supplies or places."); if (n) A.did('hire', 'latch'); }
    if ('gather' in d) { const n = g.gather(id); A.undo = null; A.toast.show(n ? `On their way here: ${units(n)}. The capital and dangerous borders are still guarded.` : "There are no free troops in the quiet lands."); if (n) A.sound.play('march'); }
    if (d.all) { const n = g.buildAll(d.all); A.toast.show(n ? `${RULES.BUILD[d.all].n}: buildings started: ${n}.` : "There is nowhere to build now, or not enough supplies."); if (n) A.did('build', 'build'); }
    if ('undo' in d) return A.undoMove();
    if ('join' in d) { const r = g.askJoin(id); if (r) { A.did('take', 'peace'); A.toast.show(`${g.P[id].name}: the people agree!`); } else A.toast.show("The people refused. High order and a shared religion help."); }
    if ('wonder' in d && g.startWonder(me)) { A.did('wonder', 'build'); A.toast.show("Work on the Wonder has begun. The neighbours may attack!"); }
    if ('war' in d) return A.windows.askWar(o);
    if ('treaty' in d) return A.windows.treaty(o);
    if ('talk' in d) return A.windows.country(o);
    if ('trade' in d) A.diplomat('trade', o);
    if ('ransom' in d) A.diplomat('ransom', o);
    if ('gift' in d) A.diplomat('gift', o);
    A.changed();
  }
}
