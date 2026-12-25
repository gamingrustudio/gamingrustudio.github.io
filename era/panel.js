/* Панель выбранной провинции: войска, стройка, нападение. */
class Panel {
  constructor(app) {
    this.app = app; this.el = $('sheet'); this.tab = 0; this.many = 0;
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      /* касание, которым открыли панель, не должно нажать кнопку под пальцем */
      if (b && app.g && performance.now() - app.tapAt > 380) this.click(b.dataset);
    });
  }
  get width() { return this.el.hidden ? 0 : this.el.offsetWidth; }

  draw() {
    const g = this.app.g, id = this.app.sel;
    if (!id) { this.el.hidden = true; return; }
    const x = g.s.prov[id], y = this.seen === id ? this.el.scrollTop : 0, mine = g.hero(x.o);
    if (!g.seenP(id)) { this.el.innerHTML = `<div class="top"><h2>Неизвестные земли</h2><button class="x" data-shut aria-label="Закрыть">${ico('x')}</button></div><p>О них пока никто не слышал. Отправьте экспедицию: «Хроника», вкладка «Цели».</p>`; this.el.hidden = false; return; }
    this.el.innerHTML = art((this.app.undo ? `<div class="go undo">${btn('data-undo', '↩️ Вернуть войска назад')}</div>` : '') + this.head(g, id, x) + (this.app.march ? this.marching(g, x) : mine ? this.own(g, id, x) : this.foreign(g, id, x) + this.facts(g, id, x)));
    this.seen = id; this.el.hidden = false; this.el.scrollTop = y; if (this.app.quests) this.app.quests.glow();
  }
  head(g, id, x) {
    const p = g.P[id], names = g.unitNames();
    const owner = x.o ? flagOf(g, x.o) + g.s.c[x.o].n : dot(NEUTRAL) + 'Независимые жители';
    const army = g.troops(id).map((v, i) => `<span title="${names[i]}">${ico('u' + i)}${v}</span>`).join('');
    const til = (t) => g.s.start + Math.floor(t / 2), rule = x.o === g.s.me && x.f > g.s.turn ? `<p class="small">Новая земля: половина дохода до ${ad(til(x.f), 'года')}</p>` : g.mine(id, g.s.me) ? `<p class="small up">Ваша бывшая земля: до ${ad(til(x.back), 'года')} отбить её легче</p>` : '';
    const anger = x.o === g.s.me && x.u >= 25 ? `<p class="small ${x.u >= 50 ? 'down' : ''}">Бунт в этой земле: ${Math.round(x.u)}%${g.unrest(id) > 0 ? ', растёт. Поднимите порядок или приведите войска' : ', снижается'}</p>` : '';
    const ill = x.ill ? `<p class="down">🤒 Болезнь: ещё ${turns(x.ill)}. Люди и войска гибнут</p>` : '';
    return `<div class="top"><div><h2>${p.name}</h2><p class="own">${owner}</p></div><button class="x" data-shut aria-label="Закрыть">${ico('x')}</button></div><p class="army">${army}</p>${ill}${rule}${anger}`;
  }
  /* всё, что полезно знать, но не нужно каждый ход */
  facts(g, id, x) {
    const land = RULES.LAND[g.P[id].land]; const good = g.goodAt(id), won = Object.keys(g.s.wond).find((w) => g.s.wond[w].p === id);
    const men = x.o && !g.mine(id, g.s.me) ? `. Жители с оружием: ещё ${units(Math.round(g.militia(id)))}` : '';
    const creed = !g.open('laws') ? '' : `<p class="small">Вера жителей: ${FAITH[x.rel].toLowerCase()}${x.o && x.rel !== g.faithOf(x.o) ? `. У державы другая: ${FAITH[g.faithOf(x.o)].toLowerCase()}` : ''}</p>`;
    const rich = `<p class="small">${x.o ? `Жителей: ${good || won ? bigMen(g.heads(id)).replace(/\.$/, '') : bigMen(g.heads(id))}` : ''}${good ? `${x.o ? '. ' : ''}${GOODS[good].e} ${GOODS[good].n}` : ''}${won ? `. 🏛️ ${WONDERS[won].n}${g.s.wond[won].left ? ', строится' : ''}` : ''}</p>`;
    const lead = x.g ? `<p class="small">🎖️ ${g.genTitle(x.g)}, полководец: сила +${5 * x.g.lv}%</p>` : '';
    return `<div class="facts">${lead}${rich}${creed}<p class="small">Земля: ${land.n}${land.d > 1 ? `. Защита +${Math.round(land.d * 100 - 100)}%` : ''}${men}</p></div>`;
  }
  marching(g, x) {
    return `<div class="hint">Нажмите на подсвеченную землю или на любую далёкую: туда армия пойдёт сама. Готово к походу: ${units(g.sum(x.a))}.</div>${g.s.c[g.s.me].cap === this.app.march.from ? `<p class="small ${this.app.march.share ? '' : 'down'}">${this.app.march.share ? 'Половина останется беречь столицу' : 'Осторожно: столица останется без войск!'}</p>` : ''}${seg('share', ['Все', 'Половина'], this.app.march.share)}<div class="go">${btn('data-stop', 'Отмена')}</div>`;
  }

  /* ---------- Своя земля ---------- */
  own(g, id, x) {
    const ready = g.sum(x.a), w = g.wayAt(id), L = w && g.wayFind(id, w.to);
    return `${w ? `<div class="hint">Отряд идёт к провинции ${g.P[w.to].name}${L ? `, ещё ${turns(L.length - 1)}` : ''}.</div><div class="go">${btn('data-halt', 'Остановить поход')}</div>` : ''}<div class="go">${btn('data-move', `${ico('sword')} ${ready ? 'Идти или напасть' : 'Войска отдыхают до конца хода'}`, !ready, 'act')}${this.again(g, id, x)}</div>${seg('tab', ['Войска', 'Стройка', 'Сведения'], this.tab)}${[() => this.recruitList(g, id), () => this.buildList(g, id, x), () => this.facts(g, id, x)][this.tab]()}`;
  }
  recruitList(g, id) {
    const names = g.unitNames(), beats = [2, 0, 1], have = g.s.c[g.s.me].res;
    const N = [1, 5, 99][this.many];
    return `${seg('many', ['По 1', 'По 5', 'Максимум'], this.many)}<p class="small"><b>Осталось нанять в этом ходу: ${g.recruitMax(id)}</b>. В поход они пойдут со следующего хода.</p>${names.map((t, i) => {
      const can = g.recruitCan(id, i), n = Math.max(1, Math.min(N, can));
      return row(`${ico('u' + i)} ${t}`, `Хороши против ${AGAINST[names[beats[i]]]}`, costs(g.unitCost(g.s.me, i).map((v) => v * n), have), btn(`data-rec="${i}" data-n="${n}"`, `Нанять ${n}`, can < 1));
    }).join('')}${this.crowd(g, names, N)}`;
  }
  /* сразу для многих земель: меньше нажатий, когда держава выросла */
  crowd(g, names, N) {
    if (g.s.lesson || g.owned(g.s.me).length < 3) return '';
    return `<h3>Сразу на всех границах</h3><p class="small">${N > 5 ? 'Сколько хватит запасов, поровну' : `По ${N} в каждую пограничную землю`}. Число выбирается наверху.</p><div class="go six">${names.map((t, i) => btn(`data-crowd="${i}" data-n="${N}"`, `${ico('u' + i)} ${t}`)).join('')}</div><div class="go">${btn('data-gather', 'Собрать сюда войска из спокойных земель')}</div>`;
  }
  /* повторить прошлый приказ в этой земле */
  again(g, id, x) {
    const L = this.last; if (!L || L.at === id || L.g !== g) return '';
    if (L.k) { const max = x.b[L.k] >= RULES.MAX_LVL; return max ? '' : btn('data-again', `Повторить: ${RULES.BUILD[L.k].n}`, x.q || !g.can(g.s.me, g.buildCost(id, L.k))); }
    const n = Math.min(L.n, g.recruitCan(id, L.i)); return btn('data-again', `Повторить: ${g.unitNames()[L.i]}, ${Math.max(1, n)}`, n < 1);
  }
  buildList(g, id, x) {
    const c = g.s.c[g.s.me];
    const rows = Object.keys(RULES.BUILD).map((k) => {
      const b = RULES.BUILD[k], l = x.b[k], max = l >= RULES.MAX_LVL, cost = max ? null : g.buildCost(id, k);
      return row(`${b.n} ${pips(l, RULES.MAX_LVL)}`, max ? b.t : `${b.t}, ${turns(l + 1)}`, max ? '' : costs(cost, c.res), btn(`data-build="${k}"`, max ? 'Готово' : 'Строить', max || x.q || !g.can(g.s.me, cost)));
    }).join('');
    const now = x.q ? `<div class="hint">Строится: ${RULES.BUILD[x.q.k].n}. Осталось: ${turns(x.q.left)}.</div>${!g.s.lesson && g.rushCost(id) ? `<div class="go">${btn('data-rush', `:purse: Достроить за ход: ${g.rushCost(id)} золота`, !g.can(g.s.me, [0, 0, 0, g.rushCost(id)]))}</div>` : ''}` : '';
    return `<p class="cost">За ход: ${g.yieldOf(id).map((v, i) => `<span>${ico(RULES.RES[i])} ${v}</span>`).join('')}</p>${now}${rows}<h3>Сразу везде</h3><p class="small">Во всех свободных провинциях, на сколько хватит запасов.</p><div class="go six">${Object.keys(RULES.BUILD).map((k) => btn(`data-all="${k}"`, RULES.BUILD[k].n)).join('')}</div>${c.cap === id && g.open('wond') ? this.wonder(g, c) : ''}`;
  }
  wonder(g, c) {
    const few = g.owned(g.s.me).length < g.wonderNeed();
    if (c.glory) return row('Чудо света', 'Построено. Народ гордится: порядок растёт', '', '<span></span>');
    const note = c.wonder ? `Осталось: ${turns(c.wonder)}. Удержите столицу!` : `${few ? `Нужно владеть: ${provs(g.wonderNeed())}. ` : ''}Особая победа через ${turns(RULES.WONDER_TURNS)}, если удержать столицу`;
    return row('Чудо света', note, c.wonder ? '' : costs(g.wonderCost(), c.res), btn('data-wonder', c.wonder ? 'Строится' : 'Начать', c.wonder || few || !g.can(g.s.me, g.wonderCost())));
  }

  /* сколько войск встретит нападающий: ополчение и стены видны сразу */
  guard(g, id, x) {
    const n = g.sum(g.troops(id)), men = x.o && !g.mine(id, g.s.me) ? Math.round(g.militia(id)) : 0, wall = Math.round(g.defenceMul(id, g.breach(g.s.me, id)) * 100 - 100);
    return `<div class="hint">Защита: ${men ? `войска ${n} + жители с оружием ${men} = <b>${n + men}</b>` : `<b>${units(n)}</b>`}${wall > 0 ? `. Стены и земля: ещё +${wall}%` : ''}</div>`;
  }

  /* ---------- Чужая земля ---------- */
  foreign(g, id, x) {
    if (g.s.watch) return x.o ? `<div class="go">${btn('data-talk', 'О стране')}</div>` : '<div class="hint">Здесь живут свободные люди без большой державы.</div>';
    const me = g.s.me, war = x.o && g.atWar(me, x.o), from = g.P[id].adj.filter((q) => g.s.prov[q].o === me).sort((a, b) => g.sum(g.s.prov[b].a) - g.sum(g.s.prov[a].a));
    if (x.o && !war) return this.diplomacy(g, x.o);
    const join = !x.o && from.length ? row('Договориться с жителями', 'Мирно, без боя. При отказе пропадёт четверть цены', costs(g.joinCost(), g.s.c[me].res), btn('data-join', 'Предложить', g.askedNow(id, 'j') || !g.can(me, g.joinCost()))) : '';
    const hits = from.map((q) => {
      const a = g.s.prov[q].a, n = g.sum(a), c = n ? Panel.chance(g.odds(me, a, id, q)) : null;
      const k = n ? g.odds(me, a, id, q) : 0, need = k && k < 1.14 ? `. Нужно примерно ${units(Math.max(n + 1, Math.ceil(n * 1.25 / k)))}` : '';
      return row(`Из провинции ${g.P[q].name}`, n ? `${units(n)}. ${c.text}${need}` : 'нет готовых войск', '', btn(`data-hit="${q}"`, 'Атаковать', !n, c && c.good ? 'act' : ''));
    }).join('');
    const far = '<div class="hint">Отсюда далеко до ваших границ. Нападать можно только на соседние провинции.</div>';
    return this.guard(g, id, x) + (hits || far) + join + (war ? `<div class="go">${btn('data-treaty', ':dove: Мирные переговоры')}${btn('data-ransom', `:purse: Купить мир: ${g.ransom(x.o)[3]} золота`, !g.can(me, g.ransom(x.o)))}</div>` : '');
  }
  diplomacy(g, o) {
    const me = g.s.me, like = g.like(me, o), pact = g.hasPact(me, o) || g.lordOf(me), deal = g.s.trade[g.key(me, o)];
    return `<div class="hint">Сейчас: ${this.app.windows.linkOf(o)}. Отношение: ${like} из 100</div><div class="go">${btn('data-talk', ':table: Переговоры', false, 'act')}${btn('data-trade', deal ? ':trade: Уже торгуем' : ':trade: Предложить торговлю', deal || g.askedNow(o, 't'))}${btn('data-war', pact ? 'Напасть нельзя' : ':swords: Объявить войну', pact)}</div>`;
  }
  static chance(k) {
    if (k >= 99) return { text: 'Провинция не защищена', good: true };
    if (k > 1.5) return { text: 'Победа почти точно', good: true };
    if (k > 1.14) return { text: 'Победа вероятна', good: true };
    if (k > 0.88) return { text: 'Опасно: можно проиграть', good: false };
    return { text: 'Скорее всего поражение', good: false };
  }

  click(d) {
    if (!this.app.sel) return; /* окно земли уже закрывается */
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
    if ('rush' in d && g.rush(id)) { A.sound.play('build'); A.toast.show('Золото помогло: стройка закончится в конце хода.'); }
    if (d.crowd) { const n = g.hireAll(+d.crowd, +d.n); A.toast.show(n ? `На границы нанято: ${units(n)}. В поход они пойдут со следующего хода.` : 'Нанять никого не получилось: не хватает запасов или мест.'); if (n) A.did('hire', 'latch'); }
    if ('gather' in d) { const n = g.gather(id); A.undo = null; A.toast.show(n ? `Сюда идут: ${units(n)}. Столица и опасные границы остались под охраной.` : 'Свободных войск в спокойных землях нет.'); if (n) A.sound.play('march'); }
    if (d.all) { const n = g.buildAll(d.all); A.toast.show(n ? `${RULES.BUILD[d.all].n}: начато строек ${n}.` : 'Сейчас строить негде или не хватает запасов.'); if (n) A.did('build', 'build'); }
    if ('undo' in d) return A.undoMove();
    if ('join' in d) { const r = g.askJoin(id); if (r) { A.did('take', 'peace'); A.toast.show(`${g.P[id].name}: жители согласны!`); } else A.toast.show('Жители отказались. Помогают высокий порядок и общая вера.'); }
    if ('wonder' in d && g.startWonder(me)) { A.did('wonder', 'build'); A.toast.show('Стройка Чуда началась. Соседи могут напасть!'); }
    if ('war' in d) return A.windows.askWar(o);
    if ('treaty' in d) return A.windows.treaty(o);
    if ('talk' in d) return A.windows.country(o);
    if ('trade' in d) A.diplomat('trade', o);
    if ('ransom' in d) A.diplomat('ransom', o);
    if ('gift' in d) A.diplomat('gift', o);
    A.changed();
  }
}
