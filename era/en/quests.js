/* English version of quests.js. Built by a script: edit the Russian file instead. */
const QUESTS = [
  { t: "Recruit troops", how: "Tap your province, tab “Troops”, “Recruit”", ok: (g) => g.s.did.hire > 0 },
  { t: "Start any building", how: "Tab “Building” in your province", ok: (g) => g.s.did.build > 0 },
  { t: "Take one more province", how: "Press “Move or attack” and a highlighted neighbour. Grey lands are free", ok: (g) => g.s.did.take > 0 },
  { f: 'tech', t: "Start research", how: "The “Research” button at the bottom", ok: (g) => g.s.did.study > 0 },
  { t: "Open the “State” window", how: "The button with a crown at the bottom. Everything about your country is there", ok: (g) => g.s.did.power > 0 },
  { t: "Last for 10 years", how: "Press “End turn”", ok: (g) => g.s.turn >= 20 },
  { t: "Agree on trade", how: "Tap a neighbouring country", ok: (g) => g.s.order.some((c) => g.s.trade[g.key(g.s.me, c)]) },
  { t: "Gather 5 provinces", how: "Take your time: a large country is harder to rule", ok: (g) => g.owned(g.s.me).length >= 5 },
  { t: "Raise order to 65%", how: "Peace, full granaries, low taxes, festivals", ok: (g) => g.s.c[g.s.me].st >= 65 },
  { t: "Exchange spare supplies in the treasury", how: "Tap the supplies at the top of the screen", ok: (g) => g.s.did.swap > 0 || g.s.did.work > 0 },
  { f: 'talks', t: "Sign an alliance", how: "You need relations of 50. Trade, the same religion or a common enemy will help", ok: (g) => g.allies(g.s.me).length > 0 },
  { f: 'laws', t: "Pass a reform", how: "“State”, then “Laws and religion”", ok: (g) => g.s.did.law > 0 },
  { f: 'court', t: "Hire an adviser", how: "“State”, then “Court and army”", ok: (g) => g.s.did.adv > 0 },
  { f: 'court', t: "Put an adviser in charge", how: "“Court and army”: he will take care of the routine", ok: (g) => g.s.did.auto > 0 },
  { f: 'inv', t: "Start studying a discovery", how: "“Research”, tab “Discoveries”", ok: (g) => g.s.did.invent > 0 || Object.keys(g.s.c[g.s.me].inv || {}).length > 0 },
  { t: "Choose your flag", how: "“State”, button “Change flag”", ok: (g) => g.s.did.flag > 0 || !!g.s.c[g.s.me].fl },
  { t: "Last for 50 years", how: "Watch the heir and order", ok: (g) => g.s.turn >= 100 },
  { f: 'tech', t: "Research 5 levels", how: "What you research stays with you forever", ok: (g) => Object.values(g.s.c[g.s.me].tech).reduce((a, b) => a + b, 0) >= 5 },
  { f: 'wond', t: "Build a wonder", how: "Tap the supplies at the top, tab “Wonders”", ok: (g) => Object.keys(g.s.wond).some((w) => !g.s.wond[w].left && g.s.prov[g.s.wond[w].p].o === g.s.me) },
  { f: 'arch', t: "Improve your architecture", how: "“State”, tab “Architecture”. Points grow by themselves", ok: (g) => g.archAll(g.s.me) > 0 },
  { t: "Last for 100 years", how: "No empire is eternal. What about yours?", ok: (g) => g.s.turn >= 200 }
];
const ADVISER = '<img src="assets/adviser.webp" alt="">';
const QUEST_AT = { 0: ['#sheet [data-rec]', 0], 1: ['#sheet [data-build]', 1], 2: ['#sheet [data-move]', 0], 3: ['[data-open=tech]', 'tech'], 4: ['[data-open=power]', 'power'], 5: ['#b-end'], 9: ['#res'] };
class Quests {
  constructor(app) { this.app = app; this.el = $('quest'); this.el.addEventListener('click', () => { const q = this.now(); const T = app.g.s.task && TASKS[app.g.s.task]; if (this.hungry && !app.g.s.task) { const g = app.g, S = g.s.prov, L = g.owned(g.s.me).filter((x) => !S[x].q && (S[x].b.farm || 0) < RULES.MAX_LVL).sort((a, b) => (S[a].b.farm || 0) - (S[b].b.farm || 0)); if (L[0]) { app.panel.tab = 1; app.view.go(L[0]); app.select(L[0]); } return app.coach.tip("Food is running out. Build a farm or exchange spare supplies in the treasury: tap the supplies at the top of the screen."); } if (this.full && app.g.s.turn > 3 && !app.g.s.task) { const g = app.g, L = g.owned(g.s.me), cap = g.s.c[g.s.me].cap, p = L.find((x) => x === cap && !g.s.prov[x].q) || L.find((x) => !g.s.prov[x].q) || cap; app.panel.tab = 1; app.view.go(p); app.select(p); return; } if (T && T.land) return app.coach.tip(`Still to take: ${this.rest(T).join(', ')}.`); if (app.g.s.task === 'week') return app.coach.tip(T.t); const A = app.g.s.task ? null : QUEST_AT[app.g.s.quest]; if (A && typeof A[1] === 'number') { app.panel.tab = A[1]; const c = app.g.s.quest === 2 ? this.edge() : app.g.s.c[app.g.s.me].cap; if (app.g.s.quest === 2 && app.sel !== c) { app.view.go(c); app.select(c); } else if (!app.sel || app.g.s.prov[app.sel].o !== app.g.s.me) { app.view.go(c); app.select(c); } else app.panel.draw(); } if (q) app.coach.tip(`${q.t}. ${q.how}.`); }); }
  glow() {
    for (const e of document.querySelectorAll('.glow')) e.classList.remove('glow'); const g = this.app.g; if (!g || this.el.hidden || g.s.task || g.s.watch || !this.now()) return;
    const A = QUEST_AT[g.s.quest], e = A && document.querySelector(A[0]); if (e && !e.disabled) e.classList.add('glow'); else if (A) this.el.classList.add('glow');
  }
  edge() { const g = this.app.g, S = g.s.prov, free = (p) => g.P[p].adj.some((q) => !S[q].o); return g.owned(g.s.me).filter(free).sort((a, b) => g.sum(S[b].a) - g.sum(S[a].a))[0] || g.s.c[g.s.me].cap; }
  now() { return QUESTS[this.app.g.s.quest]; }
  rest(T) { const g = this.app.g; return T.land.split(' ').filter((p) => g.s.prov[p].o !== g.s.me).map((p) => g.P[p].name); }
  check() {
    const g = this.app.g;
    if (g.s.watch || g.s.lesson) { this.el.hidden = true; return; }
    while (this.now() && this.now().ok(g)) {
      const n = g.s.quest === 2 ? 60 : 25, done = this.now().t.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase()); this.app.sound.play('coins');
      for (let i = 0; i < 4; i++) g.give(g.s.me, i, n);
      g.s.quest++; const next = this.now();
      this.app.toast.show(`Task complete: ${done}. Reward: ${n} of each resource.${next && !next.ok(g) && !(next.f && !g.open(next.f)) ? ` Next: ${next.t.replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}.` : ''}`, 5200);
    }
    const q = this.now(); this.el.hidden = !q || !this.app.cfg.quests || !!(q.f && !g.open(q.f));
    if (q) this.el.innerHTML = `${ADVISER}<span><b>Task</b> ${q.t}</span>`;
    this.full = this.app.cfg.quests && !g.s.over ? (g.s.c[g.s.me].res[3] >= g.cap(g.s.me) ? 3 : 0) : 0;
    if (this.full && !q && g.s.turn > 3) { this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Tip</b> The treasury is full, time to build</span>`; }
    const need = g.income(g.s.me)[0], food = g.s.c[g.s.me].res[0]; this.hungry = this.app.cfg.quests && !g.s.over && g.s.turn > 1 && need < 0 && food < -need * 5;
    if (this.hungry) { this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Tip</b> Food is running out, build farms</span>`; }
    const T = g.s.task && TASKS[g.s.task];
    if (g.s.task === 'week') { this.el.hidden = false; const w = T.w; this.el.innerHTML = `${ADVISER}<span><b>Goal</b> ${WEEK_WORD[w.aim]}: ${weekGoal(g)}</span>`; }
    if (T && T.land) { const L = this.rest(T); this.el.hidden = !L.length; this.el.innerHTML = `${ADVISER}<span><b>Goal</b> Still to take: ${L.slice(0, 2).join(', ')}${L.length > 2 ? ` and ${L.length - 2} more` : ''}</span>`; }
  }
}
