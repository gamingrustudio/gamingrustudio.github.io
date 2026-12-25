/* English version of windows.js. Built by a script: edit the Russian file instead. */
class Windows {
  constructor(app) { this.app = app; this.dlg = app.dialog; }
  get g() { return this.app.g; }
  get me() { return this.g.s.c[this.g.s.me]; }
  face(p, big) { return p.age < 16 ? '' : this.g && this.g.year() >= 1850 ? `<i class="face noface${big ? ' big' : ''}">${pic('medal')}</i>` : `<img class="face${big ? ' big' : ''}" src="assets/faces/${p.tr}.webp" alt="" width="256" height="256">`; }
  name(p, fallback) { return `${p.age < 16 ? '👶 ' : ''}${p.n || fallback || "New ruler"}, aged ${Math.floor(p.age)}`; }
  votes(list) { return `<div class="vote">${list.map((p, i) => `<button data-v="${i}" class="faced">${this.face(p)}<b>${this.name(p)}. ${ROLES[p.tr][0]}</b><small>${ROLES[p.tr][1]}. Support of the people: ${p.vote}%</small></button>`).join('')}</div>`; }
  election() {
    const g = this.g;
    this.dlg.ask("Call an election?", `${g.who(g.s.me)} will leave power. The heir will lose the right to the throne.`, "Call it", () => {
      const list = g.candidates(g.s.me);
      this.dlg.open("Election", `<p>Who will you become?</p>${this.votes(list)}`, (d) => { if (!d.v) return; g.succeed(+d.v, list); this.app.sound.play('win'); this.dlg.close(); this.app.changed(); }, true);
    });
  }
  crown(q) {
    const k = this.me, h = k.heir;
    const kin = h ? `<button class="${h.age < 16 ? '' : 'act faced'}" data-v="heir">${this.face(h)}<b>Heir: ${this.name(h)}. ${ROLES[h.tr][0]}</b><small>${ROLES[h.tr][1]}. ${h.age < 16 ? "Still a child: order −14% at once" : "A calm change of ruler: order −4%"}</small></button>`
      : "<button data-v=\"noble\"><b>A relative from a noble family</b><small>There is no heir. Order −20%, character unknown</small></button>";
    this.app.sound.play('lose');
    this.dlg.open(q.plot ? "The plot succeeded" : "The ruler has died", `<p>${q.t}</p><p>Who will lead the country? You will go on playing as this person.</p><div class="vote">${kin}</div>
<h3>Or hold elections</h3><p class="small">The more support, the higher the order. ${k.gov === 'mon' ? "Rich families will be against the first election: order −8%." : ''}</p>${this.votes(q.list)}`, (d) => {
      if (!d.v) return;
      this.g.succeed(d.v === 'heir' || d.v === 'noble' ? d.v : +d.v, q.list); this.app.sound.play('win'); this.answered();
    }, true);
  }
  revolution(q) {
    this.app.sound.play('war');
    this.dlg.open("Revolution!", `<p>Order has collapsed and the capital has risen. Whose side are you on?</p><div class="vote"><button class="act" data-v="old"><b>🏰 Keep the old rulers</b><small>Half of the provinces will break away, order will rise to 38%</small></button></div>
<h3>Or lead the revolution</h3><p class="small">You keep the provinces but lose half of the supplies and part of the army. The former ruler is banished.</p>${this.votes(q.list)}`, (d) => {
      if (!d.v) return;
      this.g.revChoose(d.v === 'old' ? 'old' : +d.v, q.list); this.answered();
    }, true);
  }
  answered() { this.g.s.q.shift(); this.dlg.close(); this.app.changed(); this.app.queue(); }
  event() {
    const g = this.g, e = EVENTS[g.s.event];
    const st = this.me.study, fast = st && st.left > 1;
    const word = (k, v) => (k === 'know' && !fast ? `gold +${15 * v}` : k === 'ally' && g.allies(g.s.me).includes(g.s.evC) ? "you are already allies: the friendship is stronger" : k === 'ally' && !g.sagaBond(g.s.evC) ? "peace for 10 years, no room for an alliance" : k === 'trade' ? (g.tradeFull() ? "no free trade routes" : "trade") : Windows.effect(k, v));
    const say = (r, i) => (i && g.poorAnswer() ? "nothing to pay with: order −3%" : Object.keys(r).map((k) => word(k, r[k])).filter(Boolean).join(', ') || "nothing will change");
    this.dlg.open(`${e.e} ${e.t}`, `${scene(g.s.event)}<p>${this.memo(1)}${e.d}${this.memo(0)}</p><div class="vote">${[e.a, e.b].map((o, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${g.canAnswer(i) ? '' : 'disabled'}><b>${o[0]}</b><small>${say(o[1], i)}</small></button>`).join('')}</div>`, (d) => {
      if (d.v && g.answer(+d.v)) { this.dlg.close(); this.app.changed(); this.app.queue(); }
    }, true);
  }
  memo(top) {
    const g = this.g, s = g.s, c = s.evC && s.c[s.evC], w = s.evWas;
    if (top) return c ? `<span class="saga">${flagOf(g, s.evC)}<b>${c.n}</b></span>` : '';
    return w ? `<span class="saga was">Your decision, ${ad(w[0], "year")}: “${w[1]}”</span>` : '';
  }
  static effect(k, v) {
    if (k === 'fork') return "this will be remembered years later";
    if (k === 'like') return v > 0 ? "friendship with this country" : "a grudge of this country";
    if (k === 'ally') return "an alliance of two countries"; if (k === 'war') return "war will begin";
    const names = { f: "food", w: "wood", s: "stone", g: "gold", st: "order", army: "units in the capital" };
    return k === 'know' ? "faster research" : k === 'next' ? "there will be a sequel" : !names[k] ? '' : `${names[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}${k === 'st' ? '%' : ''}`;
  }
  bank() {
    if (this.bankTab && this.tabOpen(this.bankTab)) return this.bankPage(this.bankTab);
    const g = this.g, id = g.s.me, k = this.me, gain = g.swapGain(id), R = RULES.RES;
    const from = this.swapFrom === undefined ? 1 : this.swapFrom;
    const to = R.map((r, i) => (i === from ? '' : btn(`data-to="${i}"`, `${ico(r)} +${gain}`, k.res[from] < SWAP))).join('');
    this.dlg.open("Treasury", `${this.bankTabs(0)}${this.ecoLine()}<p class="small">${ico('f')} Food per turn: the lands give <b>${g.income(id)[0] + g.eats(id)}</b>, the troops eat <b>${g.eats(id)}</b>. ${ico('g')} Troops and officials cost <b>${Math.round(g.upkeep(id))}</b> gold.${id === g.s.me && !g.s.sand ? ` Units: <b class="${g.power(id) > g.hostMax(id) ? 'down' : ''}">${g.power(id)}</b> of ${g.hostMax(id)}${g.power(id) > g.hostMax(id) ? `, of which ${Math.round(g.hostCost(id))} gold goes on the extra ones` : ''}.` : ''}</p><div class="two-col"><div>
<h3 class="first">Exchange</h3><p class="small">Give ${SWAP}:</p><div class="seg" role="group">${R.map((r, i) => `<button data-from="${i}" aria-pressed="${i === from}" aria-label="${RULES.RES_NAME[r]}">${ico(r)} ${much(k.res[i])}</button>`).join('')}</div>
<p class="small">Get:</p><div class="go">${to}</div>
<p class="small">Markets and trade improve the rate. Supplies have no limit.</p></div><div>
<h3 class="first">Mercenaries</h3>${row(`Free company`, `${units(HIRED)} to the capital`, costs(g.hireCost(), k.res), btn('data-hire', "Hire", !g.can(id, g.hireCost())))}<p class="small">Large projects are now in the “State” window, tab “Architecture”.</p></div></div>`, (d) => {
      if (d.bt) { this.bankTab = +d.bt; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.bank(); }
      if (d.from) { this.swapFrom = +d.from; this.app.sound.play('tap'); return this.bank(); }
      if (d.to && g.swap(id, from, +d.to)) this.app.did('swap', 'tap');
      if ('hire' in d && g.hireBand()) this.app.did('hire', 'build');
      this.app.changed(); this.bank();
    });
  }
  menu() {
    this.root = null;
    this.dlg.open("Menu", `<div class="grid2">${[['saves', "💾 Saves"], ['settings', "⚙️ Settings"], ['goals', "🏆 How to win"], ['help', "❓ How to play"], ['mine', "🏠 To my country"], ['fit', "🗺️ Whole map"], ['layers', "🎨 Map layers"], ['stats', "📊 All countries"], ['film', "🎬 Replay of the game"], ['poster', ":horn: Summary picture"], ['museum', ":temple: Museum"], ['feedback', "📜 Feedback or bug"], ['home', "🚪 Quit"]].map((x) => btn(`data-m="${x[0]}"`, x[1])).join('')}</div><p class="small">The game saves itself after every action.</p>`, (d) => {
      this.root = () => this.menu();
      if (d.m === 'film') { this.dlg.close(); return this.app.film.open(); }
      if (d.m === 'mine') { this.dlg.close(); return this.app.goHome(); }
      if (d.m === 'layers') { this.dlg.close(); return this.app.layers.toggle(); }
      if (d.m === 'fit') { this.dlg.close(); this.app.select(null); this.app.view.fit(); } else if (d.m === 'home') this.leave(); else if (d.m) this[d.m]();
    });
  }
  leave() {
    const g = this.g;
    this.dlg.ask("Quit to the main menu?", g.s.lesson ? "The tutorial will stop. You can take it again at any time." : g.s.watch ? "The world will stop, but you can come back to it." : `${g.s.c[g.s.me].n}, ${ad(g.year())}. The game will save itself: to return, press “Continue”.`, "Quit", () => this.app.home());
  }
  saves() {
    const S = this.app.saves, playing = !!this.g;
    const line = (slot, title, manual) => {
      const m = S.info(slot);
      const note = m ? `${m.name}, ${ad(m.year)}. ${MAPS[m.map].name}, lasting ${years(m.year - m.start)}. Saved: ${Windows.when(m.when)}` : "Empty";
      const put = manual && playing ? btn(`data-put="${slot}"`, m ? "Replace" : "Store it") : '';
      return `<div class="save"><div><b>${title}</b><span class="small">${note}</span></div><div class="pair">${put}${m ? btn(`data-get="${slot}"`, "Load") : ''}${m && manual ? btn(`data-del="${slot}" aria-label="Delete: ${title}"`, ico('x')) : ''}</div></div>`;
    };
    const autos = ['auto', ...Object.keys(Saves.EXTRA), ...Saves.RING].filter((k) => S.info(k)).sort((a, b) => (a === 'auto' ? -1 : b === 'auto' ? 1 : S.info(b).when - S.info(a).when));
    this.dlg.open("Saves", `<h3>Your own</h3>${Saves.SLOTS.map((k, i) => line(k, `Slot ${i + 1}`, true)).join('')}
<h3>Automatic</h3><p class="small">The latest is updated after every action, three more once in 10 years.</p>${autos.map((k) => line(k, k === 'auto' ? "Latest game" : Saves.EXTRA[k] || "Autosave")).join('') || "<p class=\"small\">None yet.</p>"}`, (d) => {
      const ask = (t, x, y, f) => this.dlg.ask(t, x, y, () => { f(); });
      if (d.put) { const go = () => { this.app.toast.show(S.write(d.put, this.g.s) ? "Game saved." : "It did not work: the browser storage is full or closed."); this.saves(); }; return S.info(d.put) ? ask("Replace the save?", `The old one (${S.info(d.put).name}, ${ad(S.info(d.put).year)}) will be lost.`, "Replace", go) : go(); }
      if (d.get) { const go = () => { this.dlg.close(); this.app.load(d.get); }; return playing && d.get !== 'auto' ? ask("Load this game?", "The current game will stay in the save “Previous game”.", "Load", go) : go(); }
      if (d.del) return ask("Delete the save?", `${S.info(d.del).name}, ${ad(S.info(d.del).year)}. It cannot be restored.`, "Delete", () => { S.remove(d.del); this.saves(); });
    });
  }
  static when(t) { return new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  settings() {
    const A = this.app, C = A.cfg, vol = ["Off", "Quiet", "Medium", "Loud"];
    const line = (i, c, t, end) => `<div class="set"><b>${tile(i, c)}${t}</b>${end}</div>`, flat = (i, c, t, k, on) => `<div class="set flat"><b>${tile(i, c)}${t}</b>${sw(k, on, t)}</div>`;
    this.dlg.open("Settings", `${A.offline ? A.offline.row() : ''}${this.g && this.g.s.easy ? `<div class="go">${btn('data-all', "Simple mode: open everything at once")}</div>` : ''}<div class="more"><div>
      <div class="group">${line('note', '#d8456b', "Music", seg('music', vol, C.music))}${line('loud', '#e0791f', "Sounds", seg('sound', vol, C.sound))}${line('skip', '#3f7fe0', "“Skip” button", seg('skip', SKIPS.map((n) => years(n)), SKIPS.indexOf(C.skip)))}</div></div><div><div class="group">
      ${flat('talk', '#2f9e6e', "Voice", 'voice', C.voice !== false)}
      ${flat('buzz', '#8a5bd6', "Vibration", 'buzz', C.buzz)}${flat('task', '#b98a1d', "Adviser's tasks", 'quests', C.quests)}${flat('shield', '#4b8f3a', "Warrior's tips", 'guide', C.guide)}</div>
      <div class="group"><button data-lang="1">${tile('globe', '#2b8fc2')}<span>${"Language"}<small>${"English"}</small></span>${ico('go')}</button></div></div></div>`, (d) => {
      if (d.lang) return $('b-lang').click();
      if ('dl' in d) { A.sound.play('tap'); return A.offline.begin(); }
      if ('all' in d) { this.g.openAll(); A.changed(); }
      if (d.music) C.music = +d.music; if (d.sound) C.sound = +d.sound; if (d.voice) { C.voice = d.voice === '1'; if (!C.voice) A.voice.stop(); } if (d.buzz) C.buzz = d.buzz === '1';
      if (d.skip) C.skip = SKIPS[+d.skip]; if (d.quests) C.quests = d.quests === '1'; if (d.guide) { C.guide = d.guide === '1'; if (C.guide) A.store.set('tours', {}); }
      A.applySettings(); A.sound.play('tap'); this.settings();
    });
  }
  help(tab) {
    const g = this.g, n = g ? g.unitNames() : ["Infantry", "Archers", "Cavalry"], low = n.map((t) => AGAINST[t]), t = tab || 0;
    this.dlg.open("How to play", tabs('ht', ["Start", "War", "Country", "The world"], t) + [() => `<div class="two-col"><div><h3 class="first">First 5 turns</h3><ol class="steps"><li>Tap your province: it has your flag in a golden frame.</li><li>In the “Troops” tab press “Recruit”.</li><li>In the “Building” tab build a farm or a market.</li><li>Press “Move or attack” and choose a grey neighbour.</li><li>Press “End turn”. Half a year will pass.</li></ol></div>
<div><h3 class="first">What is where</h3><div class="where">${[['i-menu', "Menu", "saves and settings"], ['i-g', "Supplies at the top", "exchange and mercenaries"], ['i-bal', "Order", "are people happy"], ['i-crown', "State", "name, flag, taxes, architecture"], ['i-flag', "Countries", "peace, alliances and wars"], ['i-bulb', "Research", "new technologies"], ['i-book', "Chronicle", "what happened, and goals"]].map((x) => `<p><svg aria-hidden="true"><use href="#${x[0]}"/></svg><b>${x[1]}</b><span>${x[2]}</span></p>`).join('')}</div></div></div>
<p class="hint">You can win in different ways: ${g ? `take ${provs(g.need())} of ${g.map.provinces.length} and hold them for ${RULES.HOLD / 2} years` : "take most of the map and hold it"}, keep your capital for two hundred years, build a Wonder or last until ${ad(g ? g.last() : 1900, ",")}. After winning you can play on.</p>`,
      () => `<div class="log"><p><b>Marching.</b> Tap your province, then “Move or attack” and a highlighted neighbour. Troops move once per turn. Grey lands can be attacked without declaring war.</p>
<p><b>Battle.</b> Who is good against whom: ${n[0].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())} against ${low[2]}, ${n[2].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())} against ${low[1]}, ${n[1].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())} against ${low[0]}. Walls, mountains and forests help the defender.</p>
<p><b>Siege.</b> If you have fewer troops at the border than the enemy, he lays siege: he destroys buildings and scares people. Keep troops there and build walls.</p>
<p><b>Militia.</b> People defend their own province even without troops. The larger the country, the more of them there are. In the first 10 years a lost land is easier to win back: people remember you.</p>
<p><b>Conquest.</b> For ten years new lands give half of their income and rebel easily. Many conquests in a row shake order.</p>
<p><b>Peace.</b> Open talks and choose the terms: lands, gold, tribute or a vassal. The scale shows at once whether the enemy agrees. The better the war goes, the more you can ask for.</p>
<p><b>Cause for war.</b> Take back your lands, help an ally, answer an offence. Without a cause the people are unhappy.</p>
<p><b>Army and fleet.</b> A general makes the army stronger, guns break walls, ships protect coasts and trade.</p>
<p><b>Sworn enemy.</b> Whoever fights you twice gets a nickname and takes revenge. A red arrow shows where he will strike next turn.</p>
<p><b>Enemies.</b> A long peace makes neighbours bolder: they attack or gather a coalition. Trade and gifts hold them back. In wartime enemies send assassins, so strengthen the guard: “State”, tab “Order”.</p></div>`,
      () => `<div class="log"><p><b>Order.</b> Wars, famine, high taxes and too large a country make people angry. Uprisings begin, then a revolution. Peace, full granaries, low taxes and festivals help.</p>
<p><b>Ruler.</b> He grows old and dies. The heir takes the throne, or you hold elections and become the one you choose.</p>
<p><b>Food.</b> Troops eat every turn. If the supply runs out, some units leave.</p>
<p><b>Treasury.</b> Troops and buildings need gold every turn. Tap the supplies at the top to exchange what you do not need. Where the gold goes is shown in “State”, tab “Budget”.</p>
<p><b>Laws and religion.</b> They are in the “State” window. All religions are equal in the game. What matters is that the state and the people share one, or that there is freedom of religion. The map of religions is simplified.</p>
<p><b>Court.</b> Advisers build, lead troops, trade and warn of attacks by themselves. The ruler gains new traits from your decisions.</p>
<p><b>People and goods.</b> The more people, the higher the income. Ore makes troops stronger, horses make the third troop type cheaper, spices and silk bring gold. Golden lines on the map show your trade routes.</p>
<p><b>Diseases.</b> They go from neighbour to neighbour and travel with merchants. Quarantine, closed borders and the discovery “Vaccination” help.</p>
<p><b>Booms and crises.</b> Trade, order and full granaries bring rich years: income +18%. A long war, diseases, debts and a blockade lead to a crisis. Helping the craftsmen makes it twice as short.</p>
<p><b>Form of government and ideology.</b> You can change them in the “State” window once in 10 years. Each has its own pros and cons, and none is right for everyone.</p>
<p><b>Architecture.</b> Points are added every turn. New lands and payments from the treasury speed it up. When there is enough for an upgrade, a golden dot appears on the “State” button.</p></div>`,
      () => `<div class="log"><p><b>Alliances.</b> With relations of 50 and above you can sign an alliance. Allies help each other in wars, so they will call you too.</p>
<p><b>Vassals.</b> A weak country pays tribute and fights beside you. If it grows strong, it will rebel, and after 20 years you can join it peacefully. You can become a vassal too: you will be protected but asked for more.</p>
<p><b>Goals.</b> The “Chronicle” has your country's goals and achievements. Once in 25 years a council of nations meets.</p>
<p><b>World map.</b> Distant lands are hidden at first. Send expeditions from the “Chronicle”, tab “Goals”.</p>
<p><b>Map layers.</b> The 🎨 button shows where more people live, where it is richer, and where the troops and unrest are. A table of all countries is there too.</p>
<p><b>History.</b> Famous events come in their own year: neighbours weaken and vanish, and trouble can reach you too. The names of rulers are invented, the borders are approximate.</p></div>`][t](), (d) => { if (!d.ht) return; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; this.help(+d.ht); });
  }
  finish(o, best) {
    const g = this.g, me = this.me, lived = this.app.lived();
    const why = { watch: `It is ${ad(g.year())}. This is what the world became without you.`, wonder: "The Wonder is complete, and the whole world talks about it. You can play on: how much longer will your country last?", land: "You held most of the map for twenty years. Almost nobody has ever done it!", dead: `The last province is lost. ${(g.s.peak || 0) > 8 ? "Tip: a large country is hard to hold. Take lands one by one and wait until they calm down." : "Tip: build walls, keep troops in the capital and buy peace if the enemy is stronger."}${g.s.diff > 0 ? " You can also start on Easy." : ''}`, time: `It is ${ad(g.year())}, and your country is still on the map!`, task: g.s.task ? `The task “${TASKS[g.s.task].n}” is complete!` : '', late: g.s.task ? `The task “${TASKS[g.s.task].n}” did not work out. Try again!` : '' }[o.why];
    this.app.sound.play(o.win ? 'win' : 'lose');
    this.dlg.open(o.why === 'watch' ? "🏁 End of history" : o.win ? "🏆 Victory!" : o.why === 'late' ? "⌛ Not this time" : "Your country has fallen", `<p>${why}</p>${o.why === 'watch' ? `<p>The largest countries: ${g.alive().sort((a, b) => g.owned(b).length - g.owned(a).length).slice(0, 5).map((c) => `${g.s.c[c].n} (${g.owned(c).length})`).join(', ')}.</p>` : `<p>${me.n}: ${years(lived)}, from ${ad(g.s.start, ",")} to ${ad(g.year())}. Rulers: ${me.no}. ${g.s.task || g.s.list ? '' : lived > best ? "This is your new record!" : `Record: ${years(best)}.`}</p>`}
    <div class="go">${btn('data-m="film"', "🎬 History of the game")}${o.win && (g.year() < g.last() || g.nextEnd()) ? btn('data-m="free"', g.year() < g.last() ? "Play on" : `Play on until ${g.nextEnd()}`, false, 'act') : ''}${o.win || ![...Saves.RING, ...Saves.SLOTS].some((k) => this.app.saves.info(k)) ? '' : btn('data-m="saves"', "Load a save")}${o.win && o.why !== 'watch' ? '' : btn('data-m="again"', "Start again", false, 'act')}${btn('data-m="home"', "To the main menu")}</div>`, (d) => {
      if (d.m === 'film') { this.dlg.close(); return this.app.film.open(() => this.app.queue()); }
      if (d.m === 'again') { this.dlg.close(); const s = g.s, n = Game.create(s.map, s.era, s.me, (Date.now() % 1e9) + 1, s.diff, s.list); if (s.sand) n.s.sand = 1; if (s.watch) { n.s.watch = 1; delete n.s.known; } if (s.task) n.s.task = s.task; if (s.c[s.me] && s.c[s.me].fl && !s.watch) n.s.c[s.me].fl = s.c[s.me].fl; if (!s.task && this.app.store.get('mode', 1) === 0 && !s.list && !s.watch) n.s.easy = 1; return this.app.play(n, true); }
      if (d.m === 'home') { this.dlg.close(); this.app.home(); }
      if (d.m === 'free') { g.s.over = null; g.s.free = 1; if (g.year() >= g.last()) g.further(); g.s.task = null; this.dlg.close(); this.app.changed(); }
      if (d.m === 'saves') { this.dlg.close(); this.app.home(); this.saves(); }
    }, true);
  }
}
const SKIPS = [1, 5, 10];
