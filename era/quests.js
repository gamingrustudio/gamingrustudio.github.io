/* Советник: короткие задания учат играть и дают небольшую награду. */
const QUESTS = [
  { t: 'Наймите войска', how: 'Нажмите на свою провинцию, вкладка «Войска», «Нанять»', ok: (g) => g.s.did.hire > 0 },
  { t: 'Начните любую стройку', how: 'Вкладка «Стройка» в своей провинции', ok: (g) => g.s.did.build > 0 },
  { t: 'Займите ещё одну провинцию', how: 'Нажмите «Идти или напасть» и подсвеченного соседа. Серые земли свободны', ok: (g) => g.s.did.take > 0 },
  { f: 'tech', t: 'Начните изучать знания', how: 'Кнопка «Знания» внизу', ok: (g) => g.s.did.study > 0 },
  { t: 'Откройте окно «Держава»', how: 'Кнопка с короной внизу. Там всё о вашей стране', ok: (g) => g.s.did.power > 0 },
  { t: 'Продержитесь 10 лет', how: 'Нажимайте «Конец хода»', ok: (g) => g.s.turn >= 20 },
  { t: 'Договоритесь о торговле', how: 'Нажмите на соседнюю страну', ok: (g) => g.s.order.some((c) => g.s.trade[g.key(g.s.me, c)]) },
  { t: 'Соберите 5 провинций', how: 'Не спешите: большой страной труднее управлять', ok: (g) => g.owned(g.s.me).length >= 5 },
  { t: 'Поднимите порядок до 65%', how: 'Мир, полные амбары, низкие налоги, праздники', ok: (g) => g.s.c[g.s.me].st >= 65 },
  { t: 'Обменяйте лишнее в казне', how: 'Нажмите на запасы вверху экрана', ok: (g) => g.s.did.swap > 0 || g.s.did.work > 0 },
  { f: 'talks', t: 'Заключите союз', how: 'Нужно отношение 50. Поможет торговля, одна вера или общий враг', ok: (g) => g.allies(g.s.me).length > 0 },
  { f: 'laws', t: 'Проведите реформу', how: '«Держава», затем «Законы и вера»', ok: (g) => g.s.did.law > 0 },
  { f: 'court', t: 'Наймите советника', how: '«Держава», затем «Двор и армия»', ok: (g) => g.s.did.adv > 0 },
  { f: 'court', t: 'Дайте советнику поручение', how: '«Двор и армия»: он сам возьмёт на себя рутину', ok: (g) => g.s.did.auto > 0 },
  { f: 'inv', t: 'Начните изучать открытие', how: '«Знания», вкладка «Открытия»', ok: (g) => g.s.did.invent > 0 || Object.keys(g.s.c[g.s.me].inv || {}).length > 0 },
  { t: 'Выберите свой флаг', how: '«Держава», кнопка «Сменить флаг»', ok: (g) => g.s.did.flag > 0 || !!g.s.c[g.s.me].fl },
  { t: 'Продержитесь 50 лет', how: 'Следите за наследником и порядком', ok: (g) => g.s.turn >= 100 },
  { f: 'tech', t: 'Изучите 5 ступеней знаний', how: 'Знания остаются с вами навсегда', ok: (g) => Object.values(g.s.c[g.s.me].tech).reduce((a, b) => a + b, 0) >= 5 },
  { f: 'wond', t: 'Постройте чудо', how: 'Нажмите на запасы вверху, вкладка «Чудеса»', ok: (g) => Object.keys(g.s.wond).some((w) => !g.s.wond[w].left && g.s.prov[g.s.wond[w].p].o === g.s.me) },
  { f: 'arch', t: 'Улучшите архитектуру', how: '«Держава», вкладка «Архитектура». Очки копятся сами', ok: (g) => g.archAll(g.s.me) > 0 },
  { t: 'Продержитесь 100 лет', how: 'Ни одна империя не вечна. А ваша?', ok: (g) => g.s.turn >= 200 }
];
const ADVISER = '<img src="assets/adviser.webp" alt="">';
/* где лежит нужная кнопка: [кнопка, вкладка панели или окно] */
const QUEST_AT = { 0: ['#sheet [data-rec]', 0], 1: ['#sheet [data-build]', 1], 2: ['#sheet [data-move]', 0], 3: ['[data-open=tech]', 'tech'], 4: ['[data-open=power]', 'power'], 5: ['#b-end'], 9: ['#res'] };
class Quests {
  constructor(app) { this.app = app; this.el = $('quest'); this.el.addEventListener('click', () => { const q = this.now(); const T = app.g.s.task && TASKS[app.g.s.task]; if (this.hungry && !app.g.s.task) { const g = app.g, S = g.s.prov, L = g.owned(g.s.me).filter((x) => !S[x].q && (S[x].b.farm || 0) < RULES.MAX_LVL).sort((a, b) => (S[a].b.farm || 0) - (S[b].b.farm || 0)); if (L[0]) { app.panel.tab = 1; app.view.go(L[0]); app.select(L[0]); } return app.coach.tip('Еда кончается. Постройте ферму или обменяйте лишнее в казне: нажмите на запасы вверху экрана.'); } if (this.full && app.g.s.turn > 3 && !app.g.s.task) { const g = app.g, L = g.owned(g.s.me), cap = g.s.c[g.s.me].cap, p = L.find((x) => x === cap && !g.s.prov[x].q) || L.find((x) => !g.s.prov[x].q) || cap; app.panel.tab = 1; app.view.go(p); app.select(p); return; } if (T && T.land) return app.coach.tip(`Осталось занять: ${this.rest(T).join(', ')}.`); if (app.g.s.task === 'week') return app.coach.tip(T.t); const A = app.g.s.task ? null : QUEST_AT[app.g.s.quest]; if (A && typeof A[1] === 'number') { app.panel.tab = A[1]; const c = app.g.s.quest === 2 ? this.edge() : app.g.s.c[app.g.s.me].cap; if (app.g.s.quest === 2 && app.sel !== c) { app.view.go(c); app.select(c); } else if (!app.sel || app.g.s.prov[app.sel].o !== app.g.s.me) { app.view.go(c); app.select(c); } else app.panel.draw(); } if (q) app.coach.tip(`${q.t}. ${q.how}.`); }); }
  /* нужная для задания кнопка мягко светится */
  glow() {
    for (const e of document.querySelectorAll('.glow')) e.classList.remove('glow'); const g = this.app.g; if (!g || this.el.hidden || g.s.task || g.s.watch || !this.now()) return;
    const A = QUEST_AT[g.s.quest], e = A && document.querySelector(A[0]); if (e && !e.disabled) e.classList.add('glow'); else if (A) this.el.classList.add('glow');
  }
  /* своя земля с войсками, рядом с которой есть свободная */
  edge() { const g = this.app.g, S = g.s.prov, free = (p) => g.P[p].adj.some((q) => !S[q].o); return g.owned(g.s.me).filter(free).sort((a, b) => g.sum(S[b].a) - g.sum(S[a].a))[0] || g.s.c[g.s.me].cap; }
  now() { return QUESTS[this.app.g.s.quest]; }
  /* в короткой игре советник показывает её цель */
  rest(T) { const g = this.app.g; return T.land.split(' ').filter((p) => g.s.prov[p].o !== g.s.me).map((p) => g.P[p].name); }
  check() {
    const g = this.app.g;
    if (g.s.watch || g.s.lesson) { this.el.hidden = true; return; }
    while (this.now() && this.now().ok(g)) {
      /* первая своя победа: награда больше */
      const n = g.s.quest === 2 ? 60 : 25, done = this.now().t.toLowerCase(); this.app.sound.play('coins');
      for (let i = 0; i < 4; i++) g.give(g.s.me, i, n);
      g.s.quest++; const next = this.now();
      this.app.toast.show(`Задание выполнено: ${done}. Награда: по ${n} каждого ресурса.${next && !next.ok(g) && !(next.f && !g.open(next.f)) ? ` Дальше: ${next.t.toLowerCase()}.` : ''}`, 5200);
    }
    const q = this.now(); this.el.hidden = !q || !this.app.cfg.quests || !!(q.f && !g.open(q.f));
    if (q) this.el.innerHTML = `${ADVISER}<span><b>Задание</b> ${q.t}</span>`;
    /* золото лежит без дела: советник напоминает о стройке, но не закрывает задание */
    this.full = this.app.cfg.quests && !g.s.over ? (g.s.c[g.s.me].res[3] >= g.cap(g.s.me) ? 3 : 0) : 0;
    if (this.full && !q && g.s.turn > 3) { this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Совет</b> Казна полна, можно строить</span>`; }
    /* голод важнее всего остального */
    const need = g.income(g.s.me)[0], food = g.s.c[g.s.me].res[0]; this.hungry = this.app.cfg.quests && !g.s.over && g.s.turn > 1 && need < 0 && food < -need * 5;
    if (this.hungry) { this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Совет</b> Еда кончается, нужны фермы</span>`; }
    const T = g.s.task && TASKS[g.s.task];
    if (g.s.task === 'week') { this.el.hidden = false; const w = T.w; this.el.innerHTML = `${ADVISER}<span><b>Цель</b> ${WEEK_WORD[w.aim]}: ${weekGoal(g)}</span>`; }
    if (T && T.land) { const L = this.rest(T); this.el.hidden = !L.length; this.el.innerHTML = `${ADVISER}<span><b>Цель</b> Осталось занять: ${L.slice(0, 2).join(', ')}${L.length > 2 ? ` и ещё ${L.length - 2}` : ''}</span>`; }
  }
}
