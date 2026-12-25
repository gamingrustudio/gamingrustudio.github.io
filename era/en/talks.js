/* English version of talks.js. Built by a script: edit the Russian file instead. */
Object.assign(Windows.prototype, {
  linkOf(c) {
    const g = this.g, me = g.s.me;
    if (g.s.watch) { const l = g.lordOf(c); return l ? `vassal, overlord: ${g.s.c[l].n}` : g.foesOf(c).length ? "⚔️ at war" : "peace"; }
    if (c === me) return "this is you";
    if (g.isNem(c)) return `🔥 «${g.s.nem.nick}»${g.atWar(me, c) ? ", war" : ''}`;
    if (g.atWar(me, c)) return "⚔️ war";
    if (g.lordOf(c) === me) return "🤲 your vassal";
    if (g.lordOf(me) === c) return "👑 your overlord";
    if (g.allied(me, c)) return "🛡️ ally";
    if ((g.s.pact[g.key(me, c)] || 0) > g.s.turn) return "🕊️ peace treaty";
    return g.s.trade[g.key(me, c)] ? "🤝 trade" : "neutral";
  },
  country(c) {
    const g = this.g, me = g.s.me, k = g.s.c[c], mine = c === me || g.s.watch;
    const friends = g.allies(c).map((o) => g.s.c[o].n), serv = g.vassals(c).map((o) => g.s.c[o].n), foes = g.foesOf(c).map((o) => g.s.c[o].n), l = g.lordOf(c);
    const facts = [friends.length && `Allies: ${friends.join(', ')}`, serv.length && `Vassals: ${serv.join(', ')}`, l && `Overlord: ${g.s.c[l].n}`, foes.length && `At war with: ${foes.join(', ')}`].filter(Boolean).map((t) => `<p>${t}.</p>`).join('');
    const like = mine ? '' : `<p>Attitude to you: <b class="${g.like(me, c) >= 50 ? 'up' : g.like(me, c) < 25 ? 'down' : ''}">${g.like(me, c)} of 100</b>. <span class="small">Trade, peace, a common enemy and the same religion help. Conquests and broken promises do harm.</span></p>`;
    this.dlg.open(k.n, `<div class="two-col"><div><p>${flagOf(g, c)} <b>${provs(g.owned(c).length)}, ${units(g.power(c))}</b>, ${this.linkOf(c)}.</p><div class="man faced">${this.face(k.r)}<b>${this.name(k.r, g.who(c))}</b><span class="small">${GOV[k.gov]}. Order: ${Math.round(k.st)}%</span></div><p>Religion: ${FAITH[k.rel]}. ${RULES.TRAIT[k.tr][0]}: ${RULES.TRAIT[k.tr][1]}.</p>${facts}<p class="small">${k.txt}</p></div><div>${like}<div class="acts">${mine ? '' : this.deeds(c)}${btn(`data-see="${k.cap}"`, "Show on the map")}${btn('data-ties', "Map of relations")}${btn('data-back', "All countries")}</div></div></div>`, (d) => this.deal(c, d));
  },
  deeds(c) {
    const g = this.g, me = g.s.me, A = (k, t, off, cls) => btn(`data-do="${k}"`, t, off, cls), gold = (v) => !g.can(me, v), L = [];
    const plot = () => !g.open('sly') ? '' : A('plot', `Plot: ${g.plotCost[3]} gold`, g.askedNow(c, 'k') || gold(g.plotCost));
    if (g.atWar(me, c)) return [A('treaty', "Peace talks", false, 'act'), A('ransom', `Buy peace: ${g.ransom(c)[3]} gold`, gold(g.ransom(c))), A('demand', "Demand surrender", g.askedNow(c, 'd')), plot()].join('');
    if (g.lordOf(me) === c) return A('rebel', "Declare independence");
    if (g.lordOf(c) === me) {
      const lib = Math.round(g.s.c[c].lib || 0), w = g.annexWait(c);
      return `<p class="small">Tribute: ${g.tributeOf(c)[0]} food and ${g.tributeOf(c)[1]} gold per turn. Wish for freedom: ${lib}%. At 100% the vassal will rebel.</p>${A('annex', w ? `You can unite in ${years(Math.ceil(w / 2))}` : lib >= 50 ? "Unite: the vassal is against it" : `Unite: ${g.annexCost(c)[3]} gold`, w || lib >= 50 || gold(g.annexCost(c)))}${A('calm', `Gifts: ${g.giftCost()[3]} gold, freedom −25%`, gold(g.giftCost()) || lib < 5)}${A('free', "Release")}`;
    }
    const friend = g.allied(me, c), pact = (g.s.pact[g.key(me, c)] || 0) > g.s.turn, deal = g.s.trade[g.key(me, c)], lord = g.lordOf(me);
    if (!g.open('talks')) L.push(`<p class="small">🔒 Alliances and gifts open in ${years(g.waitFor('talks'))}.</p>`); else if (friend) L.push(A('leave', "Break the alliance")); else {
      const full = g.allies(me).length >= MAX_ALLY;
      L.push(A('ally', full ? "Alliance: you already have two allies" : g.lordOf(c) ? "Alliance: this country has an overlord" : g.like(me, c) >= 50 ? "Sign an alliance" : "Alliance: needs relations of 50", full || lord || g.lordOf(c) || g.like(me, c) < 50 || g.allies(c).length >= MAX_ALLY || g.askedNow(c, 'a'), 'act'));
      if (g.canVassal(c)) L.push(A('vassal', "Offer protection: becomes your vassal", g.askedNow(c, 'v')));
    }
    L.push(A('trade', deal ? "Already trading" : "Offer trade", !!deal || g.askedNow(c, 't'))); 
    if (g.open('talks') && !friend && !pact) L.push(A('gift', `Gifts: ${g.giftCost()[3]} gold, peace for 5 years`, gold(g.giftCost())));
    if (g.open('sly') && !friend && !pact && !lord && !g.reason(me, c)) L.push(A('claim', `Look for a cause for war: ${CLAIM_COST[3]} gold`, g.askedNow(c, 'c') || gold(CLAIM_COST)));
    if (g.open('sly')) L.push(A('ban', g.banOn(c) ? "Sanctions are already in force" : `Sanctions for 10 years: ${g.banCost[3]} gold`, g.banOn(c) || friend || gold(g.banCost)));
    L.push(A('war', lord ? "A vassal does not declare wars" : friend ? "Break the alliance first" : pact ? "A peace treaty is in force" : "Declare war", friend || pact || lord), plot());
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
    if (k === 'rebel') return ask("Declare independence?", `War will begin. ${g.s.c[c].n}: ${units(g.power(c))}. You have: ${units(g.power(g.s.me))}.`, "Call it", () => { g.rebel(); A.sound.play('war'); });
    if (k === 'leave') return ask("Break the alliance?", "The neighbours will remember it and trust you less.", "Break", () => g.leaveAlly(c));
    if (k === 'free') return ask("Release the vassal?", "There will be no more tribute, but it promises peace for 20 years.", "Release", () => g.release(c));
    if (k === 'annex') return ask("Unite the countries?", `${g.s.c[c].n}: ${provs(g.owned(c).length)} will become yours. It will be restless there at first.`, "Unite", () => { if (g.annex(c)) A.sound.play('win'); });
    if (k === 'ally') { const ok = g.askAlly(c); T(ok ? "The alliance is signed. You will help each other in wars." : "The alliance did not work out."); if (ok) { A.did('ally'); A.sound.play('win'); } }
    if (k === 'vassal') T(g.askVassal(c) ? "The country accepted your protection and became your vassal." : "They want to live on their own. Try again later.");
    if (k === 'ban') { const t = g.askBan(c); T(t ? `Sanctions are in force. Taking part: ${t.map((o) => g.s.c[o].n).join(', ')}.` : "Sanctions are not possible now."); if (t) A.did('ban'); }
    if (k === 'claim') T(g.findClaim(c) ? "Old charters were found: a cause for war for 10 years." : "Nothing was found. Try again later.");
    if (k === 'calm') { g.pay(g.s.me, g.giftCost()); g.heat(0.7); g.s.c[c].lib = Math.max(0, g.s.c[c].lib - 25); T("The vassal is pleased with the gifts."); }
    if (['trade', 'gift', 'ransom', 'demand', 'plot'].includes(k)) A.diplomat(k, c);
    A.changed(); if (g.owned(c).length) this.country(c); else this.states();
  },
  treaty(b, keep) {
    const g = this.g, me = g.s.me, t = this.terms = keep || { want: { land: [] }, give: { land: [] } }, score = g.warScore(me, b);
    const box = (side, k, name, off) => `<button data-t="${side}:${k}" aria-pressed="${!!t[side][k]}" ${off ? 'disabled' : ''}>${name}</button>`;
    const land = (side, L) => L.map((p) => `<button data-l="${side}:${p}" aria-pressed="${t[side].land.includes(p)}">${g.P[p].name}</button>`).join('');
    const no = g.treatyNo(b, t), [want, give] = g.weigh(t), gold = g.goldDeal(), v = t.want.vassal || t.give.vassal;
    this.dlg.open("Peace talks", `<p>${g.s.c[b].n}. Course of the war: <b class="${score > 8 ? 'up' : score < -8 ? 'down' : ''}">${score > 25 ? "you are winning" : score > 8 ? "you are slightly stronger" : score < -25 ? "the enemy is winning" : score < -8 ? "the enemy is slightly stronger" : "you are equally strong"}</b>, it has lasted ${years(Math.max(0, Math.floor(g.warAge(b) / 2)))}.</p>
<div class="scale"><i class="${no ? 'bad' : ''}" style="width:${Math.max(4, Math.min(100, 50 + (score + give - want) / 2))}%"></i><b></b></div>
<div class="two-col terms"><div><h3>You demand</h3>${v ? '' : land('want', g.claims(me, b))}${box('want', 'gold', `Gold: ${Math.min(gold, g.s.c[b].res[3])}`, v)}${box('want', 'dues', "Tribute: 8 gold per turn, 10 years", v)}${box('want', 'vassal', "Become your vassal", t.give.vassal || g.vassals(me).length >= MAX_VASSAL || g.lordOf(b) || g.lordOf(me))}</div>
<div><h3>You give</h3>${v ? '' : land('give', g.claims(b, me))}${box('give', 'gold', `Gold: ${gold}`, v || !g.can(me, [0, 0, 0, gold]))}${box('give', 'dues', "Tribute: 8 gold per turn, 10 years", v)}${box('give', 'vassal', "Become a vassal: you will be protected", t.want.vassal || g.lordOf(me) || g.lordOf(b))}</div></div>
<p class="${no ? 'down' : 'up'}">${no || "The enemy agrees to these terms."}</p><div class="go stick">${btn('data-sign', "Sign peace for 6 years", !!no, 'act')}${btn('data-back', "Back")}</div>`, (d) => {
      if ('back' in d) return this.country(b);
      if (d.t) { const [s, k] = d.t.split(':'); t[s][k] = !t[s][k]; if (k === 'vassal' && t[s][k]) { t.want = { land: [] }; t.give = { land: [] }; t[s].vassal = true; } else if (t[s][k]) t[s === 'want' ? 'give' : 'want'][k] = false; }
      if (d.l) { const [s, p] = d.l.split(':'), L = t[s].land, i = L.indexOf(p); if (i < 0) L.push(p); else L.splice(i, 1); }
      if ('sign' in d) { if (g.treaty(b, t)) { this.app.did('peace'); this.app.sound.play('win'); this.app.toast.show("The peace treaty is signed."); this.dlg.close(); return this.app.changed(); } }
      this.app.sound.play('tap'); this.treaty(b, t);
    });
  },
  peaceOffer(o) {
    const g = this.g, t = g.theirTerms(o), gold = g.goldDeal();
    const text = t.give.vassal ? "They demand that you become a vassal. You will pay tribute, but the overlord will protect you" : t.give.dues ? "They want tribute: 8 gold per turn, 10 years" : t.give.gold ? `They want ${gold} gold` : t.want.gold ? `They are ready to pay: ${Math.min(gold, g.s.c[o].res[3])} gold` : "They offer to part without any terms";
    this.dlg.open("🕊️ Peace offer", `<p>${g.s.c[o].n}: envoys ask to end the war. ${text}.</p><div class="go">${btn('data-v="1"', "Agree", false, 'act')}${btn('data-v="2"', "Offer your own terms")}${btn('data-v="0"', "Keep fighting")}</div>`, (d) => {
      if (!d.v) return;
      if (d.v === '1') g.settle(g.s.me, o, t);
      this.dlg.close(); this.app.changed(); if (d.v === '2') this.treaty(o);
    }, true);
  },
  reply(q) {
    const g = this.g, n = (c) => g.s.c[c].n, me = g.s.me, alive = (c) => c && g.owned(c).length;
    const pick = (title, text, list, run) => this.dlg.open(title, `<p>${text}</p><div class="vote">${list.map((x, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${x[2] ? 'disabled' : ''}><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div>`, (d) => { if (!d.v) return; run(+d.v); this.answered(); }, true);
    if (q.k === 'call') {
      if (!alive(q.by) || !alive(q.foe) || !g.bound(me, q.by) || g.atWar(me, q.foe)) return this.answered();
      const lord = g.lordOf(me) === q.by; this.app.sound.play('war');
      return pick(lord ? "👑 Your overlord calls you to war" : "🛡️ An ally calls for help", `${n(q.by)} is at war. Enemy: ${n(q.foe)}, ${units(g.power(q.foe))}. You have: ${units(g.power(me))}.`, [["Join the war", "You keep your word"], ["Refuse", lord ? "Your overlord will go to war with you" : "The alliance will end, and you will be trusted less"]], (v) => g.answerCall(q, !v));
    }
    if (q.k === 'ally') {
      if (!alive(q.by) || g.atWar(me, q.by) || g.bound(me, q.by)) return this.answered();
      return pick("🛡️ Alliance offer", `${n(q.by)}: ${provs(g.owned(q.by).length)}, ${units(g.power(q.by))}. Allies help each other in wars.`, [["Sign an alliance", "Help in war, but you will be called too"], ["Refuse", "Nothing will change"]], (v) => { if (!v) { g.befriend(q.by, me); this.app.did('ally'); } });
    }
    if (q.k === 'protect') {
      if (!alive(q.by) || !g.canVassal(q.by)) return this.answered();
      return pick("🤲 A request for protection", `${n(q.by)} is at war and asks you for protection. Enemies: ${g.foesOf(q.by).map(n).join(', ')}.`, [["Take under protection", "The country will become your vassal and pay tribute"], ["Refuse", "Let them manage alone"]], (v) => { if (!v) g.makeVassal(q.by, me); });
    }
    if (q.k === 'due') {
      if (g.lordOf(me) !== q.by) return this.answered();
      const land = q.land && g.s.prov[q.land].o === me && g.owned(me).length > 1, cost = g.dueCost()[3], L = [[`Pay ${cost} gold`, "The overlord will calm down", !g.can(me, g.dueCost())], ...(land ? [[`Give up the province ${g.P[q.land].name}`, "It will change hands"]] : []), ["Declare independence", "War will begin"]];
      return pick("👑 Demand of your overlord", `${n(q.by)} wants more than the usual tribute.`, L, (v) => g.answerDue(q, v === 0 ? 'gold' : land && v === 1 ? 'land' : 'war'));
    }
    if (q.k === 'great') return this.great(q);
    if (q.k === 'new') return this.fresh(q);
    if (q.k === 'eco') return this.economy(q);
    if (q.k === 'council') return this.council4(q);
    if (q.k === 'captive') return this.captive(q);
    return pick("Changes in religion", `The court and part of the people are taking a new religion: ${FAITH[q.to]}. The state religion now is: ${FAITH[this.me.rel]}.`, [["Take the new religion", "Half of the provinces will change religion, order −10%"], ["Stay with our own", "Order −6%"]], (v) => { if (v) g.addSt(me, -6); else g.newFaith(me, q.to); });
  },
  laws() {
    const g = this.g, id = g.s.me, wait = g.reformWait(id), cost = g.reformCost(id), poor = !g.can(id, cost), odd = g.strangers(id);
    this.dlg.open("Laws", `<p class="small">A reform costs ${cost[3]} gold and 6% of order. ${wait ? `The next one is possible in ${turns(wait)}.` : "There are 5 years between reforms."}</p><div class="two-col">${Object.keys(LAWS).map((k) => {
      const now = g.law(id, k), L = LAWS[k];
      return `<div class="law"><h3>${L.n}</h3>${k === 'faith' ? `<p class="small">State religion: ${FAITH[this.me.rel]}. ${odd ? `Provinces with another religion: ${odd}.` : "The whole country has one religion."}</p>` : ''}${L.o.map((o, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${i === now}" ${i !== now && (wait || poor) ? 'disabled' : ''}><b>${o}</b><small>${L.t[i]}</small></button>`).join('')}</div>`;
    }).join('')}</div>`, (d) => { if (d.k && g.reform(id, d.k, +d.v)) { this.app.did('law', 'build'); this.app.changed(); this.laws(); } }, false, () => this.power());
  }
});
