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
class Quests {
  constructor(app) { this.app = app; this.el = $('quest'); this.el.addEventListener('click', () => { const q = this.now(); const T = app.g.s.task && TASKS[app.g.s.task]; if (T && T.land) return app.coach.tip(`Осталось занять: ${this.rest(T).join(', ')}.`); if (app.g.s.task === 'week') return app.coach.tip(T.t); if (q) app.coach.tip(`${q.t}. ${q.how}.`); }); }
  now() { return QUESTS[this.app.g.s.quest]; }
  /* в короткой игре советник показывает её цель */
  rest(T) { const g = this.app.g; return T.land.split(' ').filter((p) => g.s.prov[p].o !== g.s.me).map((p) => g.P[p].name); }
  check() {
    const g = this.app.g;
    if (g.s.watch || g.s.lesson) { this.el.hidden = true; return; }
    while (this.now() && this.now().ok(g)) {
      this.app.toast.show(`Задание выполнено: ${this.now().t.toLowerCase()}. Награда: по 25 каждого ресурса.`, 4200);
      for (let i = 0; i < 4; i++) g.give(g.s.me, i, 25);
      g.s.quest++;
    }
    const q = this.now(); this.el.hidden = !q || !this.app.cfg.quests || !!(q.f && !g.open(q.f));
    if (q) this.el.innerHTML = `${ADVISER}<span><b>Задание</b> ${q.t}</span>`;
    const T = g.s.task && TASKS[g.s.task];
    if (g.s.task === 'week') { this.el.hidden = false; const w = T.w; this.el.innerHTML = `${ADVISER}<span><b>Цель</b> ${WEEK_WORD[w.aim]}: ${weekGoal(g)}</span>`; }
    if (T && T.land) { const L = this.rest(T); this.el.hidden = !L.length; this.el.innerHTML = `${ADVISER}<span><b>Цель</b> Осталось занять: ${L.slice(0, 2).join(', ')}${L.length > 2 ? ` и ещё ${L.length - 2}` : ''}</span>`; }
  }
}
