/* English version of coach.js. Built by a script: edit the Russian file instead. */
const FACES = { guide: ['assets/guide.webp', "Warrior"], adviser: ['assets/adviser.webp', "Adviser"] };
const TOURS = {
  play: [
    { say: "Greetings, ruler! At the top are your supplies: food, wood, stone and gold. The small number shows how much you gain per turn.", at: '#res' },
    { say: "This is order. The higher it is, the calmer the country. Below 40% people will start to rebel.", at: '#b-power' },
    { say: "Tap your land on the map to recruit troops or start a building.", map: (g) => g.s.c[g.s.me].cap },
    { say: "And I am your adviser. My tasks are always here. Not sure what to do? Tap, and I will help.", at: '#quest', who: 'adviser' }
  ],
  setup: [
    { say: "This is your country. Next to it are the easier ones to begin with. You can choose another below or on the map.", at: '#setup .pick' },
    { say: "Time. Move the slider from the first villages to our own days. The event that starts the game is written under the year.", at: '#setup .chap' },
    { say: "For your first game “Easy” and “Simple mode” are best. Ready? Press “Start”.", at: '#setup .seg' }
  ],
  editor: [
    { say: "Here you draw your own world. First choose a map and a time.", at: '#setup .pick' },
    { say: "Then choose a country and tap lands: they become its own. You can send the finished world to a friend as a code.", at: '#setup [data-brush="0"]' }
  ],
  ties: [
    { say: "This is the map of relations. Green countries are friends of the chosen one, red ones are at war with it, blue ones trade.", at: '#layers .legend' },
    { say: "Tap another country on the map, and the colours will show its friends and enemies.", at: '#layers .tiebox' }
  ],
  layers: [{ say: "These are map layers. They show people, order, religion and more. The cross brings back the normal map.", at: '#layers .chips' }],
  'Держава|Страна': [
    { say: "This is your state. Here you can change its name and flag.", at: '#dlg .flagnow' },
    { say: "Here you see who is your friend and who is at war with you. Tap a flag to talk to that country.", at: '#dlg .ties' },
    { say: "Everything important opens from here: government, ideology, research, laws, court and army.", at: '#dlg .list.big button' },
    { say: "At the top are the sections: order, budget, architecture and all your lands.", at: '#dlg .tabs' }
  ],
  'Держава|Порядок': [
    { say: "The bar shows whether people are happy. Keep it above 40%.", at: '#dlg .gauge' },
    { say: "Here you see what raises order and what lowers it.", at: '#dlg .why' },
    { say: "Is order falling? Hold a festival, it helps quickly.", at: '#dlg [data-feast]' }
  ],
  'Держава|Бюджет': [
    { say: "High taxes give more gold but make people angry. Low taxes please them.", at: '#dlg .seg:not(.tabs)' },
    { say: "Watch the total. If it is negative, the treasury will soon be empty.", at: '#dlg .sum' }
  ],
  'Держава|Архитектура': [{ say: "Architecture points grow by themselves every turn. Spend them: cities, fortresses and temples strengthen the country forever.", at: '#dlg .row' }],
  'Держава|Земли': [
    { say: "With one button you can start building in all lands at once.", at: '#dlg .six' },
    { say: "And these are all your lands. Red marks the places where people are unhappy. Tap one, and the map will show it.", at: '#dlg .lots' }
  ],
  'Страны': [{ say: "Type a name to find a country. Next to it is the map of relations: who is friends or at war with whom.", at: '#dlg .findrow' }, { say: "These are all the neighbours. On the right you see who is a friend and who is an enemy. Tap a country to talk to it.", at: '#dlg .list button:nth-child(2)' }],
  country: [
    { say: "This is their attitude to you. The higher it is, the easier it is to agree.", at: '#dlg .two-col>div:nth-child(2)>p' },
    { say: "Here is everything you can do: trade, make friends or declare war. Start with trade.", at: '#dlg .acts' }
  ],
  'Знания|Навыки': [{ say: "Knowledge makes the country stronger forever. You can study one thing at a time, so keep your scientists busy.", at: '#dlg .wood' }, { say: "Tap any node, and you will see here what it gives and how much it costs.", at: '#dlg .info' }],
  'Знания|Открытия': [{ say: "Discoveries go from top to bottom: one leads to another. From the three-field system to the railway.", at: '#dlg .wood' }],
  'Хроника|Хроника': [{ say: "Everything that happened is written here. Your goals and achievements are in the sections next to it.", at: '#dlg .seg' }, { say: "These buttons leave only the news you need: wars, alliances or your country.", at: '#dlg .chips' }],
  'Хроника|Цели': [{ say: "The goals of your country. Each one gives supplies and order.", at: '#dlg .man' }],
  'Хроника|Достижения': [{ say: "Achievements are shared by all your games. Unlocked ones are bright, the rest are behind a lock.", at: '#dlg .feats' }],
  'Казна': [{ say: "You can exchange what you do not need. First choose what to give, then what to get.", at: '#dlg .two-col .seg' }, { say: "Need troops urgently? Hire a company for gold.", at: '#dlg [data-hire]' }],
  'Казна|Люди': [{ say: "Here you see how many people live in the country, what goods they have and whether they are ill.", at: '#dlg .two-col' }],
  'Казна|Чудеса': [{ say: "Each wonder is the only one in the world. The one who builds it first gets it.", at: '#dlg .row' }],
  'Законы': [{ say: "A law changes the whole country. A reform costs gold and order, so choose without haste.", at: '#dlg .two-col' }],
  'Двор и армия|Советники': [{ say: "An adviser helps the country. Put him in charge, and he will build or lead troops by himself.", at: '#dlg .man' }],
  'Двор и армия|Армия и флот': [{ say: "Generals make units stronger, guns break walls, and ships carry troops overseas.", at: '#dlg .two-col' }],
  'Объявить войну?': [{ say: "First look who is stronger. The enemy's allies will join the war too.", at: '#dlg .scale' }],
  'Мирные переговоры': [{ say: "The better the war goes, the more you can ask for in return for peace.", at: '#dlg .top' }],
  'Флаг страны': [{ say: "Choose a ready flag or find one by name. It will appear on the map.", at: '#dlg .flagbox' }],
  'Статистика': [{ say: "Here you see what place your country takes among all.", at: '#dlg .seg' }],
  'Сохранения': [{ say: "The game saves itself. In these slots you can store a game you want to come back to.", at: '#dlg .save' }]
};
const near = (a) => a.g.s.prov.bohemia.o === a.g.s.me;
const LESSON = [
  { say: "Greetings, ruler! I am an old warrior. In two minutes I will teach you the main things: to build, recruit troops and fight." },
  { say: "At the top are your supplies: food, wood, stone and gold. The small number shows how much you gain per turn.", at: '#res' },
  { say: "You rule Poland. Tap it.", map: () => 'poland', do: (a) => a.sel === 'poland' },
  { say: "Your province is open. Press “Recruit”, and you will have more troops.", at: '#sheet [data-rec="0"]', do: (a) => a.g.s.did.hire > 0 },
  { say: "Now open the “Building” section.", at: '#sheet [data-tab="1"]', do: (a) => a.panel.tab === 1 },
  { say: "A farm gives food. Press “Build”.", at: '#sheet [data-build="farm"]', do: (a) => a.g.s.did.build > 0 },
  { say: "One turn lasts half a year. Meanwhile building goes on and new supplies arrive. End the turn.", at: '#b-end', do: (a) => a.g.s.turn > 0 },
  { say: "Grey lands are free, you can take them. Press “Move or attack”.", at: '#sheet [data-move]', do: (a) => !!a.march || near(a), sel: 'poland' },
  { say: "Tap Bohemia. Half of the troops will go there, half will stay to guard the capital.", map: () => 'bohemia', do: near, march: 'poland' },
  { say: "Victory, Bohemia is yours! Now a foreign country. Tap Hungary.", map: () => 'hungary', go: 'hungary', do: (a) => a.sel === 'hungary' },
  { say: "You are at peace with Hungary. You cannot just attack: first you declare war.", at: '#sheet [data-war]', do: (a) => a.g.atWar('poland', 'hungary') || (a.dialog.isOpen && a.dialog.title === "Declare war?") },
  { say: "Here you see who is stronger and who will stand up for whom. You are much stronger: declare it!", at: '#dlg [data-yes]', do: (a) => a.g.atWar('poland', 'hungary') },
  { say: "At the top you see how many defenders will meet you. The militia joins the troops. Attack!", at: '#sheet [data-hit=poland]', do: (a) => a.g.s.prov.hungary.o === 'poland' },
  { say: "An excellent victory! Attack only when you are stronger, and never leave the capital empty." },
  { say: "And I am your adviser. My tasks will be at the top left. When you open a new window, the warrior will briefly explain it.", who: 'adviser' }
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
  window(title) {
    const d = this.app.dialog.el, now = d.querySelector('.seg button[aria-pressed=true]');
    const k = d.querySelector('.acts [data-do]') ? 'country' : [`${title}|${now ? now.textContent.trim() : ''}`, title].find((x) => TOURS[x]);
    if (!k) return; const top = d.querySelector('.top'), x = top.querySelector('.x');
    if (x && !top.querySelector('.why')) x.insertAdjacentHTML('beforebegin', "<button class=\"why\" data-why aria-label=\"Explain this window\">?</button>");
    this.app.dialog.onWhy = () => this.again(k); this.tour(k);
  }
  tour(k) {
    const g = this.app.g; if (this.on || !this.app.cfg.guide || this.seen()[k] || (g && (g.s.watch || g.s.lesson))) return;
    const now = performance.now(), calm = !['play', 'setup', 'editor'].includes(k); if (calm && this.lastTour && now - this.lastTour < 60000) return;
    if (calm) this.lastTour = now;
    const S = TOURS[k], one = { play: [2, 3], setup: [0], 'Держава|Страна': [2], 'Держава|Порядок': [2], "Countries": [1], country: [1], ties: [1] }[k] || (k === 'editor' ? [0, 1] : [0]);
    this.mark(k); this.run(one.map((i) => S[i]));
  }
  again(k) { if (this.on) return; this.app.sound.play('tap'); this.run(TOURS[k].slice()); }
  tip(text) { if (this.on) return; this.run([{ say: text, who: 'adviser' }], { light: 1 }); this.bye = setTimeout(() => this.light && this.stop(), 9000); }
  start() {
    const A = this.app, g = Game.create('eu', 0, 'poland', (Date.now() % 1e9) + 1, 0);
    g.s.lesson = 1; g.s.prov.poland.a = [22, 14, 12]; g.s.prov.hungary.b.wall = 0; g.s.c.poland.res = [220, 220, 220, 220]; g.s.prov.hungary.a = [1, 1, 0]; {  const x = g.s.prov.bohemia, o = x.o; x.o = null; x.a = [2, 1, 0]; x.b.wall = 0; g.own = null; if (o) g.wipe(o); }
    A.panel.tab = 0; A.play(g); A.toast.clear();
    this.run(LESSON.flatMap((x) => { if (!x.tour) return [x]; this.mark(x.tour); return TOURS[x.tour]; }), { lesson: 1 });
  }
  run(L, o) {
    clearTimeout(this.bye); this.app.toast.clear(); this.L = L; this.i = -1; this.light = !!(o && o.light); this.lesson = !!(o && o.lesson); this.N = L.filter((x) => x.say).length;
    this.next(); clearInterval(this.t); this.t = setInterval(() => this.tick(), 160);
  }
  stop() { clearInterval(this.t); clearTimeout(this.bye); this.L = null; this.i = -1; this.el.hidden = this.shade.hidden = true; }
  out() { this.app.sound.play('tap'); if (!this.lesson) return this.stop();
    const A = this.app, L = this.L, i = this.i; this.stop(); A.dialog.close();
    A.dialog.open("Stop the tutorial?", `<p>You can take it again at any time.</p><div class="go">${btn('data-yes', "Quit")}${btn('data-no', "Continue", false, 'act')}</div>`, (d) => {
      A.dialog.close(); if ('yes' in d) return A.home();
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
    this.el.innerHTML = `<img src="${F[0]}" alt=""><div><b>${F[1]}</b><p>${S.say}</p><div class="nav">${this.N > 1 ? `<span>${n} of ${this.N}</span>` : ''}${this.light ? '' : `<button data-out>${this.lesson ? "Quit" : "Skip"}</button>`}${S.do ? '' : `<button class="act" data-ok>${n === this.N ? "Got it" : "Next"}</button>`}</div></div>`;
    this.shade.hidden = this.light; this.tick();
  }
  tap() { const S = this.L && this.L[this.i]; if (!S || performance.now() - this.at < 260) return; if (S.do) return; this.app.sound.play('tap'); this.next(); }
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
    const w = Math.min(470, (this.light ? W - A.panel.width : W) - 16), e = this.el; e.style.width = w + 'px'; const h = e.offsetHeight, m = 8;
    const C = [[m, H - h - m], [W - w - m, H - h - m], [m, m], [W - w - m, m], [(W - w) / 2, H - h - m], [(W - w) / 2, m], [m, (H - h) / 2], [W - w - m, (H - h) / 2]];
    if (this.light) { e.style.left = m + 'px'; e.style.top = '64px'; return; }
    const over = ([x, y]) => (s ? Math.max(0, Math.min(x + w, s.x2 + 6) - Math.max(x, s.x - 6)) * Math.max(0, Math.min(y + h, s.y2 + 6) - Math.max(y, s.y - 6)) : 0);
    const best = C.reduce((a, c) => (over(c) < over(a) - 1 ? c : a), s ? C[0] : C[4]); e.style.left = best[0] + 'px'; e.style.top = best[1] + 'px';
  }
  finish() {
    const A = this.app, last = A.saves.info('auto'); A.store.set('learned', 1); this.mark('play');
    A.dialog.open("Tutorial complete!", `<p>Now you know the main things. When you open a new window for the first time, the warrior will explain it too.</p>${last ? `<p class="small">If you play on, the game “${last.name}, ${ad(last.year)}” will stay in the save “Previous game”.</p>` : ''}<div class="go">${btn('data-new', "New game", false, 'act')}${btn('data-on', "Play on as Poland")}</div>`, (d) => {
      if ('new' in d) { A.dialog.close(); A.home(); return A.menu.page('lands'); }
      if ('on' in d) { A.dialog.close(); A.keepOld(); delete A.g.s.lesson; A.g.s.easy = 1; A.changed(); A.queue(); }
    }, true);
  }
}
