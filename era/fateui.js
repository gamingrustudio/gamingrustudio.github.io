/* Окна судьбы: цели, достижения, совет стран, пленный правитель. */
const LOG_TABS = ['Хроника', 'Цели', 'Достижения'];
Object.assign(Windows.prototype, {
  logPage(t) {
    const g = this.g;
    const body = t === 1 ? this.goalList(g) : this.featList();
    this.dlg.open('Хроника', seg('lt', LOG_TABS, t) + body, (d) => { if (d.lt) return this.logTab(+d.lt); if ('trip' in d && g.sendTrip()) { this.app.sound.play('build'); this.app.changed(); this.log(); } }, false, this.logBack ? () => { this.logBack = 0; this.power(); } : null);
  },
  logTab(t) { this.logAt = t; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; this.log(); },
  goalList(g) {
    if (g.s.watch) return '<p>Зрителю цели не нужны: просто смотрите, как меняется мир.</p>';
    const n = g.s.nem, task = g.s.task && TASKS[g.s.task], id = g.s.me;
    const L = g.goals().slice().sort((a, b) => !!a.done - !!b.done).map((q) => `<div class="man"><b class="${q.done ? 'up' : ''}">${q.done ? '✅' : '🎯'} ${AIMS[q.k].t(q)}</b><span class="small">${q.done ? `Достигнута, ${ad(q.done)}` : AIMS[q.k].how(q, g)}.</span></div>`).join('');
    const foe = n && g.owned(n.c).length ? `<div class="man"><b class="down">🔥 «${n.nick}»: ${g.who(n.c)}</b><span class="small">Страна: ${g.s.c[n.c].n}. ${g.s.diff ? `Его войска сильнее против вас на ${Math.round(NEM_UP[g.s.diff] * 100) + 2 * n.lv}%. ` : ''}Перед ударом на карте появится красная стрелка. Обида остынет за 25 лет мира, а союз закончит её сразу.</span></div>` : '<p class="small">Заклятого врага нет. Он появляется, если воевать с одной страной дважды.</p>';
    const dark = g.dark(), no = dark.length && g.tripNo();
    const trip = g.world ? `<h3>Неизвестные земли</h3>${dark.length ? row(`Осталось открыть: ${dark.length}`, no || 'Шесть ходов пути. Успех в трёх случаях из четырёх', no ? '' : costs(g.tripCost, this.me.res), btn('data-trip', g.s.trip ? 'В пути' : 'Отправить', !!no || !g.can(id, g.tripCost))) : '<p class="small">Весь мир уже на вашей карте.</p>'}` : '';
    return `${task ? `<div class="hint"><b>${task.n}.</b> ${task.t} Осталось: ${years(Math.max(0, Math.ceil((task.turns - g.s.turn) / 2)))}.</div>` : ''}<div class="two-col"><div><h3>Цели страны</h3><p class="small">Каждая даёт порядок +12% и по 90 ресурсов.</p>${L}</div><div><h3>Заклятый враг</h3>${foe}${trip}<h3>Совет стран</h3><p class="small">Собирается раз в 25 лет. Большие страны имеют больше голосов.</p></div></div>`;
  },
  featList() {
    const have = this.app.feats, keys = Object.keys(FEATS), n = keys.filter((k) => have[k]).length, all = keys.filter((k) => !have[k]).concat(keys.filter((k) => have[k])); /* полученные внизу */
    return `<p>Открыто: <b>${n} из ${all.length}</b>. Достижения общие для всех партий.</p><div class="feats">${all.map((k) => `<div class="man ${have[k] ? '' : 'off'}"><b>${have[k] ? '🏅' : '🔒'} ${FEATS[k][0]}</b><span class="small">${FEATS[k][1]}</span></div>`).join('')}</div>`;
  },
  council4(q) {
    const g = this.g, me = g.s.me, n = (c) => g.s.c[c].n, L = q.v.filter((x) => g.owned(x[0]).length), yes = L.filter((x) => x[2]), no = L.filter((x) => !x[2]), sum = (A) => A.reduce((s, x) => s + x[1], 0);
    if (q.on && !g.owned(q.on).length) return this.answered();
    const text = { ban: `Предложение: перестать торговать на 10 лет. Страна: ${q.on && n(q.on)}, она слишком быстро захватывает земли.`, peace: 'Предложение: остановить все войны на 5 лет.', fair: 'Предложение: устроить большую ярмарку. Каждый участник получит 45 золота.', health: 'Предложение: вместе бороться с болезнью. Здоровые провинции 10 лет не заразятся.' }[q.w];
    const list = (A) => A.map((x) => `${n(x[0])} (${x[1]})`).join(', ') || 'никто', mine = g.weight(me);
    this.app.sound.play('turn');
    this.dlg.open('🏛️ Большой совет стран', `<p>${text}</p><div class="two-col"><div class="man"><b class="up">За: ${sum(yes)}</b><span class="small">${list(yes)}</span></div><div class="man"><b class="down">Против: ${sum(no)}</b><span class="small">${list(no)}</span></div></div><p class="small">Ваших голосов: ${mine}.${q.on === me ? ' Это предложение против вас!' : ''}</p><div class="vote"><button data-v="0" class="act"><b>Голосовать за</b></button><button data-v="1"><b>Голосовать против</b></button><button data-v="2" ${g.can(me, g.councilCost) && no.length ? '' : 'disabled'}><b>За и уговорить других: ${g.councilCost[3]} золота</b><small>До трёх стран поменяют голос</small></button></div>`, (d) => { if (!d.v) return; const ok = g.vote(q, +d.v); this.app.did('council'); this.app.toast.show(ok ? 'Совет принял предложение.' : 'Предложение не прошло.'); this.answered(); }, true);
  },
  captive(q) {
    const g = this.g; if (!g.s.c[q.c] || !g.owned(q.c).length) return this.answered();
    const gold = Math.min(140, 50 + 12 * g.owned(q.c).length);
    this.app.sound.play('win');
    this.dlg.open('👑 Правитель в плену', `<p>${g.s.c[q.c].n}: столица взята, и ${q.n} у вас в плену. Что решите?</p><div class="vote"><button data-v="0" class="act"><b>Отпустить с миром</b><small>Война закончится, порядок +4%, вам будут благодарны 40 лет</small></button><button data-v="1"><b>Взять выкуп: ${gold} золота</b><small>Война продолжится</small></button><button data-v="2"><b>Оставить в плену</b><small>У врага упадёт порядок, но он станет вашим заклятым врагом</small></button></div>`, (d) => { if (!d.v) return; g.captive(q, +d.v); this.answered(); }, true);
  }
});
