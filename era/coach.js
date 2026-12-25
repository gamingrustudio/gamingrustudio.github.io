/* Проводник: воин показывает игру, советник даёт задания.
   Нужное место остаётся светлым, остальное темнеет. Два вида шагов:
   просто рассказ (касание в любом месте — дальше) и «сделай сам» (поле do: ждём действия игрока). */
const FACES = { guide: ['assets/guide.webp', 'Воин'], adviser: ['assets/adviser.webp', 'Советник'] };

/* Что рассказать, когда окно открыто впервые. Ключ: название окна или «окно|раздел». */
const TOURS = {
  play: [
    { say: 'Приветствую, правитель! Вверху ваши запасы: еда, дерево, камень и золото. Маленькое число показывает, сколько прибавится за ход.', at: '#res' },
    { say: 'Это порядок. Чем он выше, тем спокойнее в стране. Ниже 40% люди начнут бунтовать.', at: '#b-power' },
    { say: 'Нажмите на свою землю на карте, чтобы нанять войска или начать стройку.', map: (g) => g.s.c[g.s.me].cap },
    { say: 'А я ваш советник. Мои задания всегда здесь. Не знаете, что делать? Нажмите, я подскажу.', at: '#quest', who: 'adviser' }
  ],
  setup: [
    { say: 'Это ваша страна. Рядом те, за кого проще начать. Другую можно выбрать ниже или прямо на карте.', at: '#setup .pick' },
    { say: 'Время. Двигайте ползунок: от первых деревень до наших дней. Под годом написано событие, с которого начнётся игра.', at: '#setup .chap' },
    { say: 'Для первой игры лучше «Легко» и «Простой режим». Готово? Нажмите «Начать».', at: '#setup .seg' }
  ],
  editor: [
    { say: 'Здесь вы рисуете свой мир. Сначала выберите карту и время.', at: '#setup .pick' },
    { say: 'Потом выберите страну и нажимайте на земли: они станут её. Готовый мир можно отправить другу кодом.', at: '#setup [data-brush="0"]' }
  ],
  ties: [
    { say: 'Это карта отношений. Зелёные дружат с выбранной страной, красные с ней воюют, синие торгуют.', at: '#layers .legend' },
    { say: 'Нажмите на карте на другую страну, и цвета покажут её друзей и врагов.', at: '#layers .tiebox' }
  ],
  layers: [{ say: 'Это слои карты. Они показывают людей, порядок, веру и другое. Крестик вернёт обычную карту.', at: '#layers .chips' }],
  'Держава|Страна': [
    { say: 'Это ваша держава. Здесь можно сменить имя и флаг.', at: '#dlg .flagnow' },
    { say: 'Здесь видно, кто с вами дружит и кто воюет. Нажмите на флаг, чтобы поговорить с этой страной.', at: '#dlg .ties' },
    { say: 'Отсюда открывается всё важное: правление, идеология, знания, законы, двор и армия.', at: '#dlg .list.big button' },
    { say: 'Вверху разделы: порядок, бюджет, архитектура и все ваши земли.', at: '#dlg .tabs' }
  ],
  'Держава|Порядок': [
    { say: 'Полоска показывает, довольны ли люди. Держите её выше 40%.', at: '#dlg .gauge' },
    { say: 'Здесь видно, что поднимает порядок, а что его роняет.', at: '#dlg .why' },
    { say: 'Порядок падает? Устройте праздник, он быстро поможет.', at: '#dlg [data-feast]' }
  ],
  'Держава|Бюджет': [
    { say: 'Высокие налоги дают больше золота, но злят людей. Низкие радуют.', at: '#dlg .seg:not(.tabs)' },
    { say: 'Следите за итогом. Если он с минусом, казна скоро опустеет.', at: '#dlg .sum' }
  ],
  'Держава|Архитектура': [{ say: 'Очки архитектуры копятся сами каждый ход. Тратьте их: города, крепости и храмы усиливают страну навсегда.', at: '#dlg .row' }],
  'Держава|Земли': [
    { say: 'Одной кнопкой можно начать стройку сразу во всех землях.', at: '#dlg .six' },
    { say: 'А это все ваши земли. Красным отмечено, где людям плохо. Нажмите, и карта покажет это место.', at: '#dlg .lots' }
  ],
  'Страны': [{ say: 'Напишите имя, чтобы найти страну. Рядом карта отношений: кто с кем дружит и воюет.', at: '#dlg .findrow' }, { say: 'Это все соседи. Справа видно, кто друг, а кто враг. Нажмите на страну, чтобы поговорить с ней.', at: '#dlg .list button:nth-child(2)' }],
  country: [
    { say: 'Это отношение к вам. Чем оно выше, тем легче договориться.', at: '#dlg .two-col>div:nth-child(2)>p' },
    { say: 'Здесь всё, что можно сделать: торговать, дружить или объявить войну. Начните с торговли.', at: '#dlg .acts' }
  ],
  'Знания|Навыки': [{ say: 'Знания делают страну сильнее навсегда. Изучать можно что-то одно, поэтому пусть учёные всегда заняты.', at: '#dlg .wood' }, { say: 'Нажмите на любой узел, и здесь появится, что он даёт и сколько стоит.', at: '#dlg .info' }],
  'Знания|Открытия': [{ say: 'Открытия идут сверху вниз: одно ведёт к другому. От трёхполья до железной дороги.', at: '#dlg .wood' }],
  'Хроника|Хроника': [{ say: 'Здесь записано всё, что случилось. Рядом, в разделах, ваши цели и достижения.', at: '#dlg .seg' }, { say: 'Эти кнопки оставят только нужные новости: войны, союзы или вашу страну.', at: '#dlg .chips' }],
  'Хроника|Цели': [{ say: 'Цели вашей страны. За каждую дают ресурсы и порядок.', at: '#dlg .man' }],
  'Хроника|Достижения': [{ say: 'Достижения общие для всех ваших партий. Открытые светлые, остальные под замком.', at: '#dlg .feats' }],
  'Казна': [{ say: 'Лишнее можно обменять. Сначала выберите, что отдать, потом что получить.', at: '#dlg .two-col .seg' }, { say: 'Срочно нужны войска? Наймите дружину за золото.', at: '#dlg [data-hire]' }],
  'Казна|Люди': [{ say: 'Здесь видно, сколько людей в стране, чем они богаты и не болеют ли.', at: '#dlg .two-col' }],
  'Казна|Чудеса': [{ say: 'Каждое чудо одно на весь мир. Его получит тот, кто построит первым.', at: '#dlg .row' }],
  'Законы': [{ say: 'Закон меняет всю страну. Реформа стоит золота и порядка, поэтому выбирайте не спеша.', at: '#dlg .two-col' }],
  'Двор и армия|Советники': [{ say: 'Советник помогает стране. Дайте ему поручение, и он сам будет строить или вести войска.', at: '#dlg .man' }],
  'Двор и армия|Армия и флот': [{ say: 'Полководцы делают отряды сильнее, орудия ломают стены, а корабли везут войска за море.', at: '#dlg .two-col' }],
  'Объявить войну?': [{ say: 'Сначала посмотрите, кто сильнее. Союзники врага тоже придут на войну.', at: '#dlg .scale' }],
  'Мирные переговоры': [{ say: 'Чем лучше идёт война, тем больше можно попросить за мир.', at: '#dlg .top' }],
  'Флаг страны': [{ say: 'Выберите готовый флаг или найдите нужный по названию. Он появится на карте.', at: '#dlg .flagbox' }],
  'Статистика': [{ say: 'Здесь видно, какое место занимает ваша страна среди всех.', at: '#dlg .seg' }],
  'Сохранения': [{ say: 'Игра сохраняется сама. А в эти ячейки можно записать партию, к которой хочется вернуться.', at: '#dlg .save' }]
};
const near = (a) => a.g.s.prov.bohemia.o === a.g.s.me;
/* Обучение: настоящая маленькая партия за Польшу. Только главное: нанять, построить, занять землю, выиграть войну.
   Про остальные окна воин расскажет, когда игрок откроет их сам. */
const LESSON = [
  { say: 'Приветствую, правитель! Я старый воин. За две минуты научу главному: строить, нанимать войска и воевать.' },
  { say: 'Вверху запасы: еда, дерево, камень и золото. Маленькое число показывает, сколько прибавится за ход.', at: '#res' },
  { say: 'Вы правите Польшей. Нажмите на неё.', map: () => 'poland', do: (a) => a.sel === 'poland' },
  { say: 'Открылась ваша земля. Нажмите «Нанять», и войск станет больше.', at: '#sheet [data-rec="0"]', do: (a) => a.g.s.did.hire > 0 },
  { say: 'Теперь откройте раздел «Стройка».', at: '#sheet [data-tab="1"]', do: (a) => a.panel.tab === 1 },
  { say: 'Ферма даёт еду. Нажмите «Строить».', at: '#sheet [data-build="farm"]', do: (a) => a.g.s.did.build > 0 },
  { say: 'Один ход длится полгода. За это время идёт стройка и приходят новые запасы. Закончите ход.', at: '#b-end', do: (a) => a.g.s.turn > 0 },
  { say: 'Серые земли свободны, их можно занять. Нажмите «Идти или напасть».', at: '#sheet [data-move]', do: (a) => !!a.march || near(a), sel: 'poland' },
  { say: 'Нажмите на Богемию. Половина войск пойдёт туда, половина останется беречь столицу.', map: () => 'bohemia', do: near, march: 'poland' },
  { say: 'Победа, Богемия ваша! Теперь чужая страна. Нажмите на Венгрию.', map: () => 'hungary', go: 'hungary', do: (a) => a.sel === 'hungary' },
  { say: 'С Венгрией у вас мир. Просто так напасть нельзя, сначала объявляют войну.', at: '#sheet [data-war]', do: (a) => a.g.atWar('poland', 'hungary') || (a.dialog.isOpen && a.dialog.title === 'Объявить войну?') },
  { say: 'Здесь видно, кто сильнее и кто за кого вступится. Вы намного сильнее: объявляйте!', at: '#dlg [data-yes]', do: (a) => a.g.atWar('poland', 'hungary') },
  { say: 'Вверху написано, сколько защитников вас встретит. К войскам добавляются жители с оружием. Нападайте!', at: '#sheet [data-hit=poland]', do: (a) => a.g.s.prov.hungary.o === 'poland' },
  { say: 'Отличная победа! Нападайте, только когда вы сильнее, и не оставляйте столицу пустой.' },
  { say: 'А я ваш советник. Мои задания будут слева вверху. Открываете новое окно — воин коротко объяснит, что в нём.', who: 'adviser' }
];

class Coach {
  constructor(app) {
    this.app = app; this.el = $('talk'); this.shade = $('shade'); this.L = null;
    this.shade.innerHTML = '<i></i><i></i><i></i><i></i><u></u>';
    this.shade.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    this.shade.addEventListener('click', () => this.tap());
    this.el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && 'out' in b.dataset) return this.out(); this.tap(); });
    app.dialog.onShow = (title) => this.window(title);
  }
  get on() { return !!this.L; }
  seen() { return this.app.store.get('tours', {}); }
  mark(k) { const S = this.seen(); S[k] = 1; this.app.store.set('tours', S); }

  /* ---------- Когда говорить ---------- */
  /* окно открылось: если впервые, воин о нём расскажет */
  window(title) {
    const d = this.app.dialog.el, now = d.querySelector('.seg button[aria-pressed=true]');
    const k = d.querySelector('.acts [data-do]') ? 'country' : [`${title}|${now ? now.textContent.trim() : ''}`, title].find((x) => TOURS[x]);
    if (!k) return; const top = d.querySelector('.top'), x = top.querySelector('.x');
    /* знак вопроса: рассказать об этом окне ещё раз */
    if (x && !top.querySelector('.why')) x.insertAdjacentHTML('beforebegin', '<button class="why" data-why aria-label="Объяснить это окно">?</button>');
    this.app.dialog.onWhy = () => this.again(k); this.tour(k);
  }
  tour(k) {
    const g = this.app.g; if (this.on || !this.app.cfg.guide || this.seen()[k] || (g && (g.s.watch || g.s.lesson))) return;
    /* по одному главному шагу и не чаще раза в минуту: остальное расскажет знак вопроса */
    const now = performance.now(), calm = !['play', 'setup', 'editor'].includes(k); if (calm && this.lastTour && now - this.lastTour < 60000) return;
    if (calm) this.lastTour = now;
    const S = TOURS[k], one = { play: [2, 3], setup: [0], 'Держава|Страна': [2], 'Держава|Порядок': [2], Страны: [1], country: [1], ties: [1] }[k] || (k === 'editor' ? [0, 1] : [0]);
    this.mark(k); this.run(one.map((i) => S[i]));
  }
  again(k) { if (this.on) return; this.app.sound.play('tap'); this.run(TOURS[k].slice()); }
  /* совет помощника: коротко, игру не закрывает */
  tip(text) { if (this.on) return; this.run([{ say: text, who: 'adviser' }], { light: 1 }); this.bye = setTimeout(() => this.light && this.stop(), 9000); }

  start() {
    const A = this.app, g = Game.create('eu', 0, 'poland', (Date.now() % 1e9) + 1, 0);
    g.s.lesson = 1; g.s.prov.poland.a = [22, 14, 12]; g.s.prov.hungary.b.wall = 0; g.s.c.poland.res = [220, 220, 220, 220]; g.s.prov.hungary.a = [1, 1, 0]; { /* в уроке Богемия свободна: на ней учатся занимать серые земли */ const x = g.s.prov.bohemia, o = x.o; x.o = null; x.a = [2, 1, 0]; x.b.wall = 0; g.own = null; if (o) g.wipe(o); }
    A.panel.tab = 0; A.play(g); A.toast.clear();
    this.run(LESSON.flatMap((x) => { if (!x.tour) return [x]; this.mark(x.tour); return TOURS[x.tour]; }), { lesson: 1 });
  }

  /* ---------- Показ ---------- */
  run(L, o) {
    clearTimeout(this.bye); this.app.toast.clear(); this.L = L; this.i = -1; this.light = !!(o && o.light); this.lesson = !!(o && o.lesson); this.N = L.filter((x) => x.say).length;
    this.next(); clearInterval(this.t); this.t = setInterval(() => this.tick(), 160);
  }
  stop() { clearInterval(this.t); clearTimeout(this.bye); this.L = null; this.i = -1; this.el.hidden = this.shade.hidden = true; }
  out() { this.app.sound.play('tap'); if (!this.lesson) return this.stop();
    /* урок ждёт, пока игрок решает */
    const A = this.app, L = this.L, i = this.i; this.stop(); A.dialog.close();
    A.dialog.open('Прервать обучение?', `<p>Его можно пройти заново в любое время.</p><div class="go">${btn('data-yes', 'Выйти')}${btn('data-no', 'Продолжить', false, 'act')}</div>`, (d) => {
      A.dialog.close(); if ('yes' in d) return A.home();
      /* если окно было открыто, вернёмся к шагу, где его просили открыть */
      let k = i; while (k > 0 && (L[k].at || '').startsWith('#dlg')) k--; this.run(L, { lesson: 1 }); this.i = k - 1; this.next();
    }, true); }
  next() {
    const A = this.app; this.i++;
    while (this.L[this.i] && this.L[this.i].shut) { A.dialog.close(); this.i++; }
    const S = this.L[this.i];
    if (!S) { const was = this.lesson; this.stop(); if (was) this.finish(); return; }
    if (S.sel && A.sel !== S.sel) A.select(S.sel);
    if (S.go) A.view.go(S.go);
    this.shade.children[4].innerHTML = S.map ? `<b>${A.view.by[S.map(A.g)].p.name}</b>` : '';
    if (this.lesson) A.toast.clear();
    this.at = performance.now(); this.moved = false; this.pos = '';
    const n = this.L.slice(0, this.i + 1).filter((x) => x.say).length, F = FACES[S.who || 'guide'];
    this.el.hidden = false; this.el.className = this.light ? 'light' : '';
    this.el.innerHTML = `<img src="${F[0]}" alt=""><div><b>${F[1]}</b><p>${S.say}</p><div class="nav">${this.N > 1 ? `<span>${n} из ${this.N}</span>` : ''}${this.light ? '' : `<button data-out>${this.lesson ? 'Выйти' : 'Пропустить'}</button>`}${S.do ? '' : `<button class="act" data-ok>${n === this.N ? 'Понятно' : 'Дальше'}</button>`}</div></div>`;
    this.shade.hidden = this.light; this.tick();
  }
  tap() { const S = this.L && this.L[this.i]; if (!S || performance.now() - this.at < 260) return; if (S.do) return; this.app.sound.play('tap'); this.next(); }

  /* место на экране в координатах игры: на телефоне она повёрнута набок */
  box(el) {
    const r = el.getBoundingClientRect(), A = $('app').getBoundingClientRect();
    return this.app.view.turned ? { x: r.top - A.top, y: A.right - r.right, w: r.height, h: r.width } : { x: r.left - A.left, y: r.top - A.top, w: r.width, h: r.height };
  }
  spot(S) {
    if (S.map) { const v = this.app.view, it = v.by[S.map(this.app.g)], r = Math.max(26, Math.min(70, (it.box[2] - it.box[0]) * v.z / 2)), q = Math.max(24, Math.min(60, (it.box[3] - it.box[1]) * v.z / 2)); return { x: (it.p.x - v.x) * v.z - r, y: (it.p.y - v.y) * v.z - q, w: r * 2, h: q * 2 }; }
    const el = S.at && document.querySelector(S.at); if (!el || el.offsetParent === null) return null;
    const P = el.closest('#dlg,#sheet,#setup');
    if (P && !this.moved && !el.closest('.top')) { this.moved = true; const a = this.box(el), b = this.box(P); if (a.y < b.y + 50 || a.y + a.h > b.y + b.h - 10) P.scrollTop += a.h > b.h - 70 ? a.y - b.y - 56 : a.y + a.h / 2 - (b.y + b.h / 2 + 20); }
    const b = this.box(el); if (P) { const c = this.box(P), y = Math.max(b.y, c.y), e = Math.min(b.y + b.h, c.y + c.h); b.y = y; b.h = Math.max(0, e - y); }
    return b;
  }
  tick() {
    const A = this.app, S = this.L && this.L[this.i]; if (!S) return;
    if (this.lesson && (!A.g || !A.g.s.lesson)) return this.stop();
    if (S.do && S.do(A)) { A.sound.play('win'); return this.next(); }
    if (S.march && !A.march && !S.do(A)) { A.sel = A.view.sel = S.march; A.startMarch(S.march); }
    const W = $('app').clientWidth, H = $('app').clientHeight, b = this.spot(S), p = 5;
    const s = b ? { x: Math.max(0, b.x - p), y: Math.max(0, b.y - p), x2: Math.min(W, b.x + b.w + p), y2: Math.min(H, b.y + b.h + p) } : null;
    if (this.light && A.dialog.isOpen) return this.stop();
    const key = s ? [s.x, s.y, s.x2, s.y2, W, H].map(Math.round).join() : `-${W},${H},${this.light ? A.panel.width : 0}`; if (key === this.pos) return; this.pos = key;
    const R = s || { x: 0, y: 0, x2: 0, y2: 0 }, put = (n, x, y, w, h) => { const e = this.shade.children[n]; e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; };
    put(0, 0, 0, W, R.y); put(1, 0, R.y2, W, H - R.y2); put(2, 0, R.y, R.x, R.y2 - R.y); put(3, R.x2, R.y, W - R.x2, R.y2 - R.y); put(4, R.x, R.y, R.x2 - R.x, R.y2 - R.y);
    this.shade.classList.toggle('free', !!S.do); this.shade.children[4].hidden = !s;
    /* речь встаёт туда, где меньше всего закроет нужное место */
    const w = Math.min(470, (this.light ? W - A.panel.width : W) - 16), e = this.el; e.style.width = w + 'px'; const h = e.offsetHeight, m = 8;
    const C = [[m, H - h - m], [W - w - m, H - h - m], [m, m], [W - w - m, m], [(W - w) / 2, H - h - m], [(W - w) / 2, m], [m, (H - h) / 2], [W - w - m, (H - h) / 2]];
    if (this.light) { e.style.left = m + 'px'; e.style.top = '64px'; return; }
    const over = ([x, y]) => (s ? Math.max(0, Math.min(x + w, s.x2 + 6) - Math.max(x, s.x - 6)) * Math.max(0, Math.min(y + h, s.y2 + 6) - Math.max(y, s.y - 6)) : 0);
    const best = C.reduce((a, c) => (over(c) < over(a) - 1 ? c : a), s ? C[0] : C[4]); e.style.left = best[0] + 'px'; e.style.top = best[1] + 'px';
  }
  finish() {
    const A = this.app, last = A.saves.info('auto'); A.store.set('learned', 1); this.mark('play');
    A.dialog.open('Обучение пройдено!', `<p>Теперь вы знаете главное. Когда впервые откроете новое окно, воин расскажет и о нём.</p>${last ? `<p class="small">Если играть дальше, партия «${last.name}, ${ad(last.year)}» останется в сохранении «Прошлая партия».</p>` : ''}<div class="go">${btn('data-new', 'Новая игра', false, 'act')}${btn('data-on', 'Играть дальше за Польшу')}</div>`, (d) => {
      if ('new' in d) { A.dialog.close(); A.home(); return A.menu.page('lands'); }
      if ('on' in d) { A.dialog.close(); A.keepOld(); delete A.g.s.lesson; A.g.s.easy = 1; A.changed(); A.queue(); }
    }, true);
  }
}
