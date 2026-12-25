/* Окна игры: власть, страны, знания, хроника, сохранения, настройки, события. */

class Windows {
  constructor(app) { this.app = app; this.dlg = app.dialog; }
  get g() { return this.app.g; }
  get me() { return this.g.s.c[this.g.s.me]; }

  /* ---------- Правители ---------- */
  /* портрет; ребёнок пока без портрета */
  /* портреты нарисованы для старых веков: с 1850 года вместо них медаль */
  face(p, big) { return p.age < 16 ? '' : this.g && this.g.year() >= 1850 ? `<i class="face noface${big ? ' big' : ''}">${pic('medal')}</i>` : `<img class="face${big ? ' big' : ''}" src="assets/faces/${p.tr}.webp" alt="" width="256" height="256">`; }
  name(p, fallback) { return `${p.age < 16 ? '👶 ' : ''}${p.n || fallback || 'Новый правитель'}, ${years(Math.floor(p.age))}`; }
  votes(list) { return `<div class="vote">${list.map((p, i) => `<button data-v="${i}" class="faced">${this.face(p)}<b>${this.name(p)}. ${ROLES[p.tr][0]}</b><small>${ROLES[p.tr][1]}. Поддержка народа: ${p.vote}%</small></button>`).join('')}</div>`; }
  election() {
    const g = this.g;
    this.dlg.ask('Объявить выборы?', `${g.who(g.s.me)} покинет власть. Наследник потеряет право на трон.`, 'Объявить', () => {
      const list = g.candidates(g.s.me);
      this.dlg.open('Выборы', `<p>Кем вы станете?</p>${this.votes(list)}`, (d) => { if (!d.v) return; g.succeed(+d.v, list); this.app.sound.play('win'); this.dlg.close(); this.app.changed(); }, true);
    });
  }
  crown(q) {
    const k = this.me, h = k.heir;
    const kin = h ? `<button class="${h.age < 16 ? '' : 'act faced'}" data-v="heir">${this.face(h)}<b>Наследник: ${this.name(h)}. ${ROLES[h.tr][0]}</b><small>${ROLES[h.tr][1]}. ${h.age < 16 ? 'Ещё ребёнок: порядок сразу −14%' : 'Спокойная передача власти: порядок −4%'}</small></button>`
      : '<button data-v="noble"><b>Родственник из знатной семьи</b><small>Наследника нет. Порядок −20%, характер неизвестен</small></button>';
    this.app.sound.play('lose');
    this.dlg.open(q.plot ? 'Заговор удался' : 'Правитель умер', `<p>${q.t}</p><p>Кто возглавит страну? Вы продолжите игру за этого человека.</p><div class="vote">${kin}</div>
    <h3>Или устроить выборы</h3><p class="small">Чем больше поддержка, тем выше порядок. ${k.gov === 'mon' ? 'Богатые семьи будут против первых выборов: порядок −8%.' : ''}</p>${this.votes(q.list)}`, (d) => {
      if (!d.v) return;
      this.g.succeed(d.v === 'heir' || d.v === 'noble' ? d.v : +d.v, q.list); this.app.sound.play('win'); this.answered();
    }, true);
  }
  revolution(q) {
    this.app.sound.play('war');
    this.dlg.open('Революция!', `<p>Порядок рухнул, столица восстала. На чьей вы стороне?</p><div class="vote"><button class="act" data-v="old"><b>🏰 Удержать старую власть</b><small>Половина провинций отделится, порядок поднимется до 38%</small></button></div>
    <h3>Или возглавить революцию</h3><p class="small">Провинции останутся, но пропадёт половина запасов и часть армии. Прежний правитель изгнан.</p>${this.votes(q.list)}`, (d) => {
      if (!d.v) return;
      this.g.revChoose(d.v === 'old' ? 'old' : +d.v, q.list); this.answered();
    }, true);
  }
  answered() { this.g.s.q.shift(); this.dlg.close(); this.app.changed(); this.app.queue(); }

  /* ---------- События ---------- */
  event() {
    const g = this.g, e = EVENTS[g.s.event];
    const st = this.me.study, fast = st && st.left > 1;
    /* обещаем только то, что случится на самом деле */
    const word = (k, v) => (k === 'know' && !fast ? `золото +${15 * v}` : k === 'ally' && g.allies(g.s.me).includes(g.s.evC) ? 'вы уже союзники: дружба крепче' : k === 'ally' && !g.sagaBond(g.s.evC) ? 'мир на 10 лет, место для союза занято' : k === 'trade' ? (g.tradeFull() ? 'торговые пути заняты' : 'торговля') : Windows.effect(k, v));
    const say = (r, i) => (i && g.poorAnswer() ? 'платить нечем: порядок −3%' : Object.keys(r).map((k) => word(k, r[k])).filter(Boolean).join(', ') || 'ничего не изменится');
    this.dlg.open(`${e.e} ${e.t}`, `${scene(g.s.event)}<p>${this.memo(1)}${e.d}${this.memo(0)}</p><div class="vote">${[e.a, e.b].map((o, i) => `<button data-v="${i}" class="${i ? '' : 'act'}" ${g.canAnswer(i) ? '' : 'disabled'}><b>${o[0]}</b><small>${say(o[1], i)}</small></button>`).join('')}</div>`, (d) => {
      if (d.v && g.answer(+d.v)) { this.dlg.close(); this.app.changed(); this.app.queue(); }
    }, true);
  }
  /* о ком история и что игрок решил много лет назад */
  memo(top) {
    const g = this.g, s = g.s, c = s.evC && s.c[s.evC], w = s.evWas;
    if (top) return c ? `<span class="saga">${flagOf(g, s.evC)}<b>${c.n}</b></span>` : '';
    return w ? `<span class="saga was">Ваше решение, ${ad(w[0], 'год')}: «${w[1]}»</span>` : '';
  }
  static effect(k, v) {
    if (k === 'fork') return 'это вспомнят через годы';
    if (k === 'like') return v > 0 ? 'дружба с этой страной' : 'обида этой страны';
    if (k === 'ally') return 'союз двух стран'; if (k === 'war') return 'начнётся война';
    const names = { f: 'еда', w: 'дерево', s: 'камень', g: 'золото', st: 'порядок', army: 'отряды в столице' };
    return k === 'know' ? 'знания быстрее' : k === 'next' ? 'позже будет продолжение' : !names[k] ? '' : `${names[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}${k === 'st' ? '%' : ''}`;
  }

  /* ---------- Казна ---------- */
  bank() {
    if (this.bankTab && this.tabOpen(this.bankTab)) return this.bankPage(this.bankTab);
    const g = this.g, id = g.s.me, k = this.me, gain = g.swapGain(id), R = RULES.RES;
    const from = this.swapFrom === undefined ? 1 : this.swapFrom;
    const to = R.map((r, i) => (i === from ? '' : btn(`data-to="${i}"`, `${ico(r)} +${gain}`, k.res[from] < SWAP))).join('');
    this.dlg.open('Казна', `${this.bankTabs(0)}${this.ecoLine()}<p class="small">${ico('f')} Еда за ход: земли дают <b>${g.income(id)[0] + g.eats(id)}</b>, войска едят <b>${g.eats(id)}</b>. ${ico('g')} Войска и чиновники стоят <b>${Math.round(g.upkeep(id))}</b> золота.${id === g.s.me && !g.s.sand ? ` Отрядов <b class="${g.power(id) > g.hostMax(id) ? 'down' : ''}">${g.power(id)}</b> из ${g.hostMax(id)}${g.power(id) > g.hostMax(id) ? `, из них ${Math.round(g.hostCost(id))} золота уходит на лишние` : ''}.` : ''}</p><div class="two-col"><div>
      <h3 class="first">Обмен</h3><p class="small">Отдать ${SWAP}:</p><div class="seg" role="group">${R.map((r, i) => `<button data-from="${i}" aria-pressed="${i === from}" aria-label="${RULES.RES_NAME[r]}">${ico(r)} ${much(k.res[i])}</button>`).join('')}</div>
      <p class="small">Получить:</p><div class="go">${to}</div>
      <p class="small">Рынки и торговля улучшают курс. Запасы копятся без предела.</p></div><div>
      <h3 class="first">Наёмники</h3>${row(`Вольная дружина`, `${units(HIRED)} в столицу`, costs(g.hireCost(), k.res), btn('data-hire', 'Нанять', !g.can(id, g.hireCost())))}<p class="small">Большие стройки теперь в окне «Держава», вкладка «Архитектура».</p></div></div>`, (d) => {
      if (d.bt) { this.bankTab = +d.bt; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; return this.bank(); }
      if (d.from) { this.swapFrom = +d.from; this.app.sound.play('tap'); return this.bank(); }
      if (d.to && g.swap(id, from, +d.to)) this.app.did('swap', 'tap');
      if ('hire' in d && g.hireBand()) this.app.did('hire', 'build');
      this.app.changed(); this.bank();
    });
  }

  /* ---------- Меню, сохранения, настройки ---------- */
  menu() {
    this.root = null;
    this.dlg.open('Меню', `<div class="grid2">${[['saves', '💾 Сохранения'], ['settings', '⚙️ Настройки'], ['goals', '🏆 Как победить'], ['help', '❓ Как играть'], ['mine', '🏠 К моей стране'], ['fit', '🗺️ Вся карта'], ['layers', '🎨 Слои карты'], ['stats', '📊 Все страны'], ['film', '🎬 Повтор партии'], ['poster', ':horn: Итог картинкой'], ['museum', ':temple: Музей'], ['feedback', '📜 Отзыв или баг'], ['home', '🚪 Выход']].map((x) => btn(`data-m="${x[0]}"`, x[1])).join('')}</div><p class="small">Игра сохраняется сама после каждого действия.</p>`, (d) => {
      /* из этих окон можно вернуться сюда кнопкой «Назад» */
      this.root = () => this.menu();
      if (d.m === 'film') { this.dlg.close(); return this.app.film.open(); }
      if (d.m === 'mine') { this.dlg.close(); return this.app.goHome(); }
      if (d.m === 'layers') { this.dlg.close(); return this.app.layers.toggle(); }
      if (d.m === 'fit') { this.dlg.close(); this.app.select(null); this.app.view.fit(); } else if (d.m === 'home') this.leave(); else if (d.m) this[d.m]();
    });
  }
  /* выход в главное меню только после подтверждения */
  leave() {
    const g = this.g;
    this.dlg.ask('Выйти в главное меню?', g.s.lesson ? 'Обучение прервётся. Его можно пройти заново в любое время.' : g.s.watch ? 'Мир остановится, но вы сможете к нему вернуться.' : `${g.s.c[g.s.me].n}, ${ad(g.year())}. Игра сохранится сама: чтобы вернуться, нажмите «Продолжить».`, 'Выйти', () => this.app.home());
  }
  saves() {
    const S = this.app.saves, playing = !!this.g;
    const line = (slot, title, manual) => {
      const m = S.info(slot);
      const note = m ? `${m.name}, ${ad(m.year)}. ${MAPS[m.map].name}, держится ${years(m.year - m.start)}. Записано: ${Windows.when(m.when)}` : 'Пусто';
      const put = manual && playing ? btn(`data-put="${slot}"`, m ? 'Заменить' : 'Сохранить') : '';
      return `<div class="save"><div><b>${title}</b><span class="small">${note}</span></div><div class="pair">${put}${m ? btn(`data-get="${slot}"`, 'Загрузить') : ''}${m && manual ? btn(`data-del="${slot}" aria-label="Удалить: ${title}"`, ico('x')) : ''}</div></div>`;
    };
    const autos = ['auto', ...Object.keys(Saves.EXTRA), ...Saves.RING].filter((k) => S.info(k)).sort((a, b) => (a === 'auto' ? -1 : b === 'auto' ? 1 : S.info(b).when - S.info(a).when));
    this.dlg.open('Сохранения', `<h3>Свои</h3>${Saves.SLOTS.map((k, i) => line(k, `Ячейка ${i + 1}`, true)).join('')}
      <h3>Автоматические</h3><p class="small">Последнее обновляется после каждого действия, ещё три раз в 10 лет.</p>${autos.map((k) => line(k, k === 'auto' ? 'Последняя игра' : Saves.EXTRA[k] || 'Автосохранение')).join('') || '<p class="small">Пока нет.</p>'}`, (d) => {
      const ask = (t, x, y, f) => this.dlg.ask(t, x, y, () => { f(); });
      if (d.put) { const go = () => { this.app.toast.show(S.write(d.put, this.g.s) ? 'Партия сохранена.' : 'Не получилось: память браузера переполнена или закрыта.'); this.saves(); }; return S.info(d.put) ? ask('Заменить сохранение?', `Старая запись (${S.info(d.put).name}, ${ad(S.info(d.put).year)}) пропадёт.`, 'Заменить', go) : go(); }
      if (d.get) { const go = () => { this.dlg.close(); this.app.load(d.get); }; return playing && d.get !== 'auto' ? ask('Загрузить эту партию?', 'Текущая игра останется в сохранении «Прошлая партия».', 'Загрузить', go) : go(); }
      if (d.del) return ask('Удалить сохранение?', `${S.info(d.del).name}, ${ad(S.info(d.del).year)}. Вернуть его будет нельзя.`, 'Удалить', () => { S.remove(d.del); this.saves(); });
    });
  }
  static when(t) { return new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
  settings() {
    const A = this.app, C = A.cfg, vol = ['Нет', 'Тихо', 'Средне', 'Громко'];
    const line = (i, c, t, end) => `<div class="set"><b>${tile(i, c)}${t}</b>${end}</div>`, flat = (i, c, t, k, on) => `<div class="set flat"><b>${tile(i, c)}${t}</b>${sw(k, on, t)}</div>`;
    this.dlg.open('Настройки', `${A.offline ? A.offline.row() : ''}${this.g && this.g.s.easy ? `<div class="go">${btn('data-all', 'Простой режим: открыть всё сразу')}</div>` : ''}<div class="more"><div>
      <div class="group">${line('note', '#d8456b', 'Музыка', seg('music', vol, C.music))}${line('loud', '#e0791f', 'Звуки', seg('sound', vol, C.sound))}${line('skip', '#3f7fe0', 'Кнопка «Пропустить»', seg('skip', SKIPS.map((n) => years(n)), SKIPS.indexOf(C.skip)))}</div></div><div><div class="group">
      ${flat('talk', '#2f9e6e', 'Голос', 'voice', C.voice !== false)}
      ${flat('buzz', '#8a5bd6', 'Вибрация', 'buzz', C.buzz)}${flat('task', '#b98a1d', 'Задания советника', 'quests', C.quests)}${flat('shield', '#4b8f3a', 'Подсказки воина', 'guide', C.guide)}</div>
      <div class="group"><button data-lang="1">${tile('globe', '#2b8fc2')}<span>${'Язык'}<small>${'Русский'}</small></span>${ico('go')}</button></div></div></div>`, (d) => {
      if (d.lang) return $('b-lang').click();
      if ('dl' in d) { A.sound.play('tap'); return A.offline.begin(); }
      if ('all' in d) { this.g.openAll(); A.changed(); }
      if (d.music) C.music = +d.music; if (d.sound) C.sound = +d.sound; if (d.voice) { C.voice = d.voice === '1'; if (!C.voice) A.voice.stop(); } if (d.buzz) C.buzz = d.buzz === '1';
      if (d.skip) C.skip = SKIPS[+d.skip]; if (d.quests) C.quests = d.quests === '1'; if (d.guide) { C.guide = d.guide === '1'; if (C.guide) A.store.set('tours', {}); }
      A.applySettings(); A.sound.play('tap'); this.settings();
    });
  }
  help(tab) {
    const g = this.g, n = g ? g.unitNames() : ['Пехота', 'Лучники', 'Конница'], low = n.map((t) => AGAINST[t]), t = tab || 0;
    this.dlg.open('Как играть', tabs('ht', ['Начало', 'Война', 'Страна', 'Мир вокруг'], t) + [() => `<div class="two-col"><div><h3 class="first">Первые 5 ходов</h3><ol class="steps"><li>Нажмите на свою провинцию: там ваш флаг в золотой рамке.</li><li>Во вкладке «Войска» нажмите «Нанять».</li><li>Во вкладке «Стройка» поставьте ферму или рынок.</li><li>Нажмите «Идти или напасть» и выберите серого соседа.</li><li>Нажмите «Конец хода». Пройдёт полгода.</li></ol></div>
      <div><h3 class="first">Что где</h3><div class="where">${[['i-menu', 'Меню', 'сохранения и настройки'], ['i-g', 'Запасы вверху', 'обмен и наёмники'], ['i-bal', 'Порядок', 'довольны ли люди'], ['i-crown', 'Держава', 'имя, флаг, налоги, архитектура'], ['i-flag', 'Страны', 'мир, союзы и войны'], ['i-bulb', 'Знания', 'новые технологии'], ['i-book', 'Хроника', 'что случилось и цели']].map((x) => `<p><svg aria-hidden="true"><use href="#${x[0]}"/></svg><b>${x[1]}</b><span>${x[2]}</span></p>`).join('')}</div></div></div>
      <p class="hint">Победить можно по-разному: ${g ? `занять ${provs(g.need())} из ${g.map.provinces.length} и удержать ${RULES.HOLD / 2} лет` : 'занять большую часть карты и удержать её'}, двести лет не терять столицу, построить Чудо света или дожить до ${ad(g ? g.last() : 1900, 'года')}. После победы можно играть дальше.</p>`,
      () => `<div class="log"><p><b>Поход.</b> Нажмите на свою провинцию, затем «Идти или напасть» и на подсвеченного соседа. Отряд ходит один раз за ход. На серые земли можно нападать без объявления войны.</p>
      <p><b>Бой.</b> Кто против кого хорош: ${n[0].toLowerCase()} против ${low[2]}, ${n[2].toLowerCase()} против ${low[1]}, ${n[1].toLowerCase()} против ${low[0]}. Стены, горы и леса помогают защитнику.</p>
      <p><b>Осада.</b> Если у границы войск меньше, чем у врага, он осаждает: рушит постройки и пугает людей. Держите там отряды и стройте стены.</p>
      <p><b>Ополчение.</b> Жители сами защищают свою провинцию, даже без войск. Чем больше страна, тем их больше. Потерянную землю первые 10 лет отбить легче: люди помнят вас.</p>
      <p><b>Захват.</b> Новые земли десять лет дают половину дохода и легко бунтуют. Много захватов подряд расшатывают порядок.</p>
      <p><b>Мир.</b> Откройте переговоры и выберите условия: земли, золото, дань или вассал. Шкала сразу показывает, согласен ли враг. Чем лучше идёт война, тем больше можно просить.</p>
      <p><b>Повод к войне.</b> Вернуть свои земли, помочь союзнику, ответить на обиду. Без повода народ недоволен.</p>
      <p><b>Армия и флот.</b> Полководец усиливает войско, орудия ломают стены, корабли защищают берега и торговлю.</p>
      <p><b>Заклятый враг.</b> Кто воюет с вами дважды, получает прозвище и мстит. Красная стрелка показывает, куда он ударит через ход.</p>
      <p><b>Враги.</b> Долгий покой делает соседей смелее: они нападают сами или собирают союз. Сдерживают торговля и дары. Во время войны враги подсылают убийц, поэтому усиливайте охрану: «Держава», вкладка «Порядок».</p></div>`,
      () => `<div class="log"><p><b>Порядок.</b> Войны, голод, высокие налоги и слишком большая страна злят народ. Начнутся восстания, а потом революция. Помогают мир, полные амбары, низкие налоги и праздники.</p>
      <p><b>Правитель.</b> Он стареет и умирает. Трон получит наследник, или вы устроите выборы и станете тем, кого выберете.</p>
      <p><b>Еда.</b> Войска едят каждый ход. Если запас кончился, часть отрядов разойдётся.</p>
      <p><b>Казна.</b> Войска и постройки каждый ход просят золото. Нажмите на запасы вверху, чтобы обменять лишнее. Куда уходит золото, видно в «Державе», вкладка «Бюджет».</p>
      <p><b>Законы и вера.</b> Они в окне «Держава». Все веры в игре равны. Важно лишь, чтобы вера державы и жителей совпадала или действовала свобода веры. Карта вер упрощённая.</p>
      <p><b>Двор.</b> Советники сами строят, водят войска, торгуют и предупреждают о нападении. Правитель получает новые черты от ваших решений.</p>
      <p><b>Люди и товары.</b> Чем больше жителей, тем выше доход. Руда усиливает войска, с конями дешевле третий вид войск, пряности и шёлк приносят золото. Золотые линии на карте показывают ваши торговые пути.</p>
      <p><b>Болезни.</b> Они идут от соседа к соседу и вместе с купцами. Помогают карантин, закрытые границы и открытие «Прививка».</p>
      <p><b>Подъёмы и кризисы.</b> Торговля, порядок и полные амбары приносят богатые годы: доход +18%. Долгая война, болезни, долги и блокада ведут к кризису. Помощь мастерам сокращает его вдвое.</p>
      <p><b>Форма правления и идеология.</b> Меняются в окне «Держава» раз в 10 лет. У каждой свои плюсы и минусы, правильной для всех нет.</p>
      <p><b>Архитектура.</b> Очки прибавляются сами каждый ход. Быстрее их копят новые земли и вклад из казны. Когда хватает на улучшение, у кнопки «Держава» горит золотая точка.</p></div>`,
      () => `<div class="log"><p><b>Союзы.</b> При отношении 50 и выше можно заключить союз. Союзники помогают друг другу в войнах, поэтому позовут и вас.</p>
      <p><b>Вассалы.</b> Слабая страна платит дань и воюет вместе с вами. Если она окрепнет, то восстанет, а через 20 лет её можно мирно присоединить. Вассалом можете стать и вы: вас защитят, но будут требовать своё.</p>
      <p><b>Цели.</b> В «Хронике» есть цели страны и достижения. Раз в 25 лет собирается совет стран.</p>
      <p><b>Карта мира.</b> Далёкие земли сначала скрыты. Отправляйте экспедиции из «Хроники», вкладка «Цели».</p>
      <p><b>Слои карты.</b> Кнопка 🎨 показывает, где живёт больше людей, где богаче, где войска и недовольство. Там же таблица всех стран.</p>
      <p><b>История.</b> Известные события приходят в свой год: соседи слабеют и исчезают, беда может прийти и к вам. Имена правителей в игре придуманы, границы условные.</p></div>`][t](), (d) => { if (!d.ht) return; this.app.sound.play('tap'); this.dlg.el.scrollTop = 0; this.help(+d.ht); });
  }
  finish(o, best) {
    const g = this.g, me = this.me, lived = this.app.lived();
    const why = { watch: `Наступил ${ad(g.year())}. Вот каким стал мир без вашего участия.`, wonder: 'Чудо света достроено, о нём говорит весь мир. Можно играть дальше: сколько ещё продержится держава?', land: 'Вы удержали большую часть карты двадцать лет. Такое не удавалось почти никому!', dead: `Последняя провинция потеряна. ${(g.s.peak || 0) > 8 ? 'Совет: большую страну трудно удержать. Берите земли по одной и ждите, пока они успокоятся.' : 'Совет: ставьте стены, держите войска в столице и покупайте мир, если враг сильнее.'}${g.s.diff > 0 ? ' Ещё можно начать на «Легко».' : ''}`, time: `Наступил ${ad(g.year())}, а ваша держава всё ещё на карте!`, task: g.s.task ? `Задание «${TASKS[g.s.task].n}» выполнено!` : '', late: g.s.task ? `Задание «${TASKS[g.s.task].n}» не получилось. Попробуйте ещё раз!` : '' }[o.why];
    this.app.sound.play(o.win ? 'win' : 'lose');
    this.dlg.open(o.why === 'watch' ? '🏁 Конец истории' : o.win ? '🏆 Победа!' : o.why === 'late' ? '⌛ Не вышло' : 'Держава пала', `<p>${why}</p>${o.why === 'watch' ? `<p>Самые большие страны: ${g.alive().sort((a, b) => g.owned(b).length - g.owned(a).length).slice(0, 5).map((c) => `${g.s.c[c].n} (${g.owned(c).length})`).join(', ')}.</p>` : `<p>${me.n}: ${years(lived)}, с ${ad(g.s.start, 'года')} по ${ad(g.year())}. Правителей сменилось: ${me.no}. ${g.s.task || g.s.list ? '' : lived > best ? 'Это ваш новый рекорд!' : `Рекорд: ${years(best)}.`}</p>`}
    <div class="go">${btn('data-m="film"', '🎬 История партии')}${o.win && (g.year() < g.last() || g.nextEnd()) ? btn('data-m="free"', g.year() < g.last() ? 'Играть дальше' : `Играть дальше, до ${g.nextEnd()}`, false, 'act') : ''}${o.win || ![...Saves.RING, ...Saves.SLOTS].some((k) => this.app.saves.info(k)) ? '' : btn('data-m="saves"', 'Загрузить сохранение')}${o.win && o.why !== 'watch' ? '' : btn('data-m="again"', 'Начать заново', false, 'act')}${btn('data-m="home"', 'В главное меню')}</div>`, (d) => {
      if (d.m === 'film') { this.dlg.close(); return this.app.film.open(() => this.app.queue()); }
      if (d.m === 'again') { this.dlg.close(); const s = g.s, n = Game.create(s.map, s.era, s.me, (Date.now() % 1e9) + 1, s.diff, s.list); if (s.sand) n.s.sand = 1; if (s.watch) { n.s.watch = 1; delete n.s.known; } if (s.task) n.s.task = s.task; if (s.c[s.me] && s.c[s.me].fl && !s.watch) n.s.c[s.me].fl = s.c[s.me].fl; if (!s.task && this.app.store.get('mode', 1) === 0 && !s.list && !s.watch) n.s.easy = 1; return this.app.play(n, true); }
      if (d.m === 'home') { this.dlg.close(); this.app.home(); }
      if (d.m === 'free') { g.s.over = null; g.s.free = 1; if (g.year() >= g.last()) g.further(); g.s.task = null; this.dlg.close(); this.app.changed(); }
      if (d.m === 'saves') { this.dlg.close(); this.app.home(); this.saves(); }
    }, true);
  }
}
const SKIPS = [1, 5, 10];
