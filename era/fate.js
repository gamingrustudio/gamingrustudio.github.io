/* Судьба державы: цели, достижения, совет стран, заклятый враг, пленные,
   неизвестные земли и короткие сценарии. Дополняет класс Game. */
/* цели для земель: название, провинции, чьи страны её получают */
const GOALS = [
  ['Собрать Италию', 'lombardy rome naples sicily', 'naples venice papal'], ['Объединить Пиренеи', 'castile aragon andalus portugal', 'castile aragon leon cordoba spain portugal'],
  ['Земли от Парижа до Бургундии', 'france aquitaine burgundy', 'france'], ['Один остров, одна корона', 'england scotland', 'england scotland britain'],
  ['Союз трёх северных корон', 'denmark norway sweden', 'denmark norway sweden'], ['Большой Дунай', 'austria hungary', 'austria hungary'], ['Берега Босфора', 'thrace greece anatolia', 'byzantium ottoman'],
  ['Две великие реки', 'nchina cchina', 'song liao yuan ming mongol'], ['От Инда до Ганга', 'punjab ganges', 'delhi lodi mughal ghazni maratha'], ['Берега Меконга и Менама', 'khmer siam', 'khmer sukhothai ayutthaya'],
  ['Морские острова', 'java sumatra borneo', 'srivijaya majapahit malacca voc'], ['Золотая дорога', 'ghana mali songhai', 'ghana gao mali songhai'], ['Верховья Нила', 'ethiopia nubia', 'ethiopia makuria sennar'],
  ['Дорога Анд', 'cusco quito chimor tiwanaku', 'inca chimor sican wari tiwanaku aymara kitu peru'], ['Две земли пирамид', 'tula yucatan', 'aztec nahua toltec maya newspain'], ['Вся Миссисипи', 'cahokia delta', 'cahokia mounds france'],
  ['Острова одного моря', 'tonga samoa fiji', 'tonga samoa fiji']
];
const AIMS = {
  land: { t: (q) => q.n, how: (q, g) => `Владеть провинциями: ${q.p.map((p) => `${g.P[p].name}${g.s.prov[p].o === g.s.me ? ' ✓' : ''}`).join(', ')}`, ok: (q, g, c) => q.p.every((p) => g.s.prov[p].o === c) },
  grow: { t: () => 'Большая держава', how: (q, g) => `Собрать ${q.v} провинций, сейчас ${g.owned(g.s.me).length}`, ok: (q, g, c) => g.owned(c).length >= q.v },
  wonder: { t: () => 'Чудо в своей стране', how: () => 'Построить любое чудо', ok: (q, g, c) => Object.values(g.s.wond).some((x) => !x.left && x.by0 === c) },
  trade: { t: () => 'Перекрёсток дорог', how: (q, g) => `Торговать сразу с ${q.v} странами, сейчас ${g.mates(g.s.me).length}`, ok: (q, g, c) => g.mates(c).length >= q.v },
  hero: { t: () => 'Школа полководцев', how: () => 'Вырастить полководца третьей ступени', ok: (q, g, c) => g.generals(c).some((p) => g.s.prov[p].g.lv >= 3) },
  folk: { t: () => 'Полные города', how: (q, g) => `Дорасти до ${bigMen(q.v)} жителей, сейчас ${bigMen(g.folk(g.s.me))}`, ok: (q, g, c) => g.folk(c) >= q.v },
  years: { t: () => 'Сто лет истории', how: () => 'Продержаться 100 лет', ok: (q, g) => g.s.turn >= 200 },
  inv: { t: () => 'Страна мастеров', how: (q, g) => `Сделать ${q.v} открытий, сейчас ${Object.keys(g.s.c[g.s.me].inv || {}).length}`, ok: (q, g, c) => Object.keys(g.s.c[c].inv || {}).length >= q.v }
};
/* достижения хранятся вне партии; ok смотрит на текущую игру */
const FEATS = {
  y50: ['Полвека', 'Продержаться 50 лет', (g) => g.s.turn >= 100], y100: ['Век', 'Продержаться 100 лет', (g) => g.s.turn >= 200], y300: ['Три века', 'Продержаться 300 лет', (g) => g.s.turn >= 600], y500: ['Пятьсот лет', 'Продержаться 500 лет', (g) => g.s.turn >= 1000],
  end: ['Свидетель истории', 'Дойти до 1900 или 2026 года', (g) => g.year() >= Math.max(1900, g.s.start + 100)], p5: ['Пять провинций', 'Собрать 5 провинций', (g) => g.owned(g.s.me).length >= 5], p15: ['Империя', 'Собрать 15 провинций', (g) => g.owned(g.s.me).length >= 15],
  st90: ['Народ доволен', 'Поднять порядок до 90%', (g) => g.s.c[g.s.me].st >= 90], ally: ['Верный друг', 'Иметь двух союзников', (g) => g.allies(g.s.me).length >= 2], lord: ['Сюзерен', 'Иметь трёх вассалов', (g) => g.vassals(g.s.me).length >= 3],
  free: ['Свобода', 'Сбросить чужую власть', (g) => g.s.did.free > 0], wond: ['Каменщик', 'Построить чудо', (g) => Object.values(g.s.wond).some((x) => !x.left && x.by0 === g.s.me)], wond3: ['Город чудес', 'Владеть тремя чудесами', (g) => Object.values(g.s.wond).filter((x) => !x.left && g.s.prov[x.p].o === g.s.me).length >= 3],
  inv10: ['Изобретатель', 'Сделать 10 открытий', (g) => Object.keys(g.s.c[g.s.me].inv || {}).length >= 10], tree: ['Всё изучено', 'Сделать все открытия', (g) => Object.keys(g.s.c[g.s.me].inv || {}).length >= 20], gen5: ['Великий полководец', 'Вырастить полководца пятой ступени', (g) => g.generals(g.s.me).some((p) => g.s.prov[p].g.lv >= 5)],
  fleet: ['Владыка морей', 'Построить 10 кораблей', (g) => g.ships(g.s.me) >= 10], silk: ['Купеческая страна', 'Торговать с пятью странами', (g) => g.mates(g.s.me).length >= 5], goods: ['Всего вдоволь', 'Иметь руду, коней, пряности и шёлк', (g) => Object.keys(GOODS).every((k) => g.hasGood(g.s.me, k))],
  mercy: ['Милосердие', 'Отпустить пленного правителя', (g) => g.s.did.mercy > 0], peace: ['Бывший враг', 'Помириться с заклятым врагом', (g) => g.s.did.nempeace > 0], sail: ['Новые берега', 'Открыть неизвестные земли', (g) => g.s.did.sail > 0], goal: ['Цель достигнута', 'Выполнить цель страны', (g) => (g.s.goals || []).some((q) => q.done)], all3: ['Судьба исполнена', 'Выполнить все три цели страны', (g) => (g.s.goals || []).length > 0 && g.s.goals.every((q) => q.done)]
};
/* короткие сценарии: своя цель и срок */
const TASKS = {
  mound: { n: 'Город у большой реки', map: 'na', era: 0, me: 'cahokia', diff: 0, turns: 60, t: 'Постройте «Пирамиду Монахов» за 30 лет.', ok: (g) => g.s.wond.monks && !g.s.wond.monks.left && g.s.prov[g.s.wond.monks.p].o === g.s.me },
  sea: { n: 'Острова одного моря', map: 'oc', era: 0, me: 'tonga', diff: 0, turns: 60, t: 'Объедините Тонгу, Самоа и Фиджи за 30 лет.', ok: (g) => ['tonga', 'samoa', 'fiji'].every((p) => g.s.prov[p].o === g.s.me) },
  italy: { n: 'Собрать Италию', map: 'eu', era: 2, me: 'venice', diff: 1, turns: 100, t: 'Займите Ломбардию, Рим, Неаполь и Сицилию за 50 лет.', ok: (g) => ['lombardy', 'rome', 'naples', 'sicily'].every((p) => g.s.prov[p].o === g.s.me) },
  andes: { n: 'Дорога Анд', map: 'sa', era: 1, me: 'inca', diff: 0, turns: 100, t: 'Соедините Куско, Кито, Чимор и Альтиплано за 50 лет.', ok: (g) => ['cusco', 'quito', 'chimor', 'tiwanaku'].every((p) => g.s.prov[p].o === g.s.me) },
  gold: { n: 'Купцы Мали', map: 'af', era: 1, me: 'mali', diff: 1, turns: 60, t: 'Торгуйте с шестью странами и постройте любое чудо за 30 лет.', ok: (g) => g.mates(g.s.me).length >= 6 && Object.values(g.s.wond).some((x) => !x.left && x.by0 === g.s.me) },
  wall: { n: 'Последний оплот', map: 'eu', era: 1, me: 'byzantium', diff: 2, turns: 100, hold: 1, t: 'Удержите Фракию 50 лет на трудном уровне.', ok: (g) => g.s.turn >= 100 && g.s.prov.thrace.o === g.s.me, fail: (g) => g.s.prov.thrace.o !== g.s.me },
  /* эти открываются по одной: need — сколько коротких игр надо пройти */
  lakes: { need: 1, n: 'Народы пяти озёр', map: 'na', era: 0, me: 'iroquois', diff: 0, turns: 40, land: 'iroquois lakes dawn appal hudson cahokia florida nplains', t: 'Соберите 8 земель на востоке материка за 20 лет.' },
  winds: { need: 2, n: 'Край ветров', map: 'sa', era: 0, me: 'mapuche', diff: 0, turns: 50, land: 'mapuche chile patagonia pampa fuego uruguay chaco guarani', t: 'Соберите 8 южных земель за 25 лет.' },
  woods: { need: 3, n: 'Леса и реки', map: 'eu', era: 0, me: 'rus', diff: 1, turns: 60, land: 'kiev novgorod moscow lithuania pomor don galicia crimea volga baltic', t: 'Соберите 10 земель вокруг Киева за 30 лет.' },
  peace: { need: 4, n: 'Золотой век', map: 'as', era: 2, me: 'joseon', diff: 1, turns: 100, t: 'Через 20 лет или позже поднимите порядок до 80%. Срок 50 лет.', ok: (g) => g.s.turn >= 40 && g.s.c[g.s.me].st >= 80 },
  steppe: { need: 5, n: 'Ветер степи', map: 'as', era: 1, me: 'jochi', diff: 1, turns: 80, land: 'steppe khwarezm wsiberia sogdia semirech tarim esiberia', t: 'Займите Мавераннахр, Семиречье, Кашгарию и Восточную Сибирь. Срок 40 лет.' },
  tenoch: { need: 6, n: 'Город на озере', map: 'na', era: 2, me: 'aztec', diff: 2, turns: 100, hold: 1, t: 'Удержите столицу ацтеков 50 лет на трудном уровне.', ok: (g) => g.s.turn >= 100 && g.s.prov.tula.o === g.s.me, fail: (g) => g.s.prov.tula.o !== g.s.me }
};
for (const k in TASKS) if (TASKS[k].land) TASKS[k].ok = (g) => TASKS[k].land.split(' ').every((p) => g.s.prov[p].o === g.s.me);
const NICK = ['Железный Волк', 'Чёрный Ястреб', 'Гроза', 'Буря', 'Старый Лис', 'Каменный Барс', 'Молния', 'Северный Ветер'];
/* прибавка к силе заклятого врага зависит от сложности */
const NEM_UP = [0, 0.03, 0.06];
const COUNCIL_EVERY = 50, OLD_WORLD = ['eu', 'as', 'af'];

Object.assign(Game.prototype, {
  /* ---------- Цели ---------- */
  goals() {
    const s = this.s, c = s.me; if (s.watch) return [];
    if (s.goals) { for (const q of s.goals) if (q.k === 'folk' && !q.h) { q.h = 1; q.v = +(this.folk(c) * 1.5).toFixed(2); } return s.goals; }
    const L = [], has = this.owned(c), row = GOALS.find((x) => x[2].split(' ').includes(c) && x[1].split(' ').every((p) => s.prov[p]) && !x[1].split(' ').every((p) => has.includes(p)));
    L.push(row ? { k: 'land', n: row[0], p: row[1].split(' ') } : { k: 'grow', v: Math.min(has.length + 4, this.map.provinces.length - 2) });
    const k = { t: 'trade', b: 'wonder', w: 'hero', f: 'folk', d: 'years' }[s.c[c].tr];
    L.push(k === 'trade' ? { k, v: Math.max(2, Math.min(4, this.alive().length - 2)) } : k === 'folk' ? { k, v: +(this.folk(c) * 1.8).toFixed(2), h: 1 } : { k });
    L.push({ k: 'inv', v: Math.max(3, Math.min(8, 4 + this.eraNow() * 2)) });
    return (s.goals = L);
  },
  goalTurn() {
    const c = this.s.me;
    for (const q of this.goals()) if (!q.done && AIMS[q.k].ok(q, this, c)) { q.done = this.year(); this.addSt(c, 12); for (let i = 0; i < 4; i++) this.give(c, i, 90); this.note(`Цель достигнута: ${AIMS[q.k].t(q)}! Порядок +12%, по 90 каждого ресурса.`, true); }
  },

  /* ---------- Неизвестные земли (только на карте мира) ---------- */
  startFog() { const s = this.s; if (!this.world || s.watch || s.start >= 1780) return; const r = s.c[s.me].reg; s.known = {}; for (const x of OLD_WORLD.includes(r) ? OLD_WORLD : [r]) s.known[x] = 1; },
  seenP(p) { return !this.s.known || this.s.watch || !!this.s.known[this.P[p].reg]; },
  seenC(c) { return !this.s.known || this.s.watch || this.owned(c).some((p) => this.seenP(p)); },
  dark() { return this.s.known ? [...new Set(this.map.provinces.map((p) => p.reg))].filter((r) => !this.s.known[r]) : []; },
  reveal(r, how) { if (this.s.known[r]) return; this.s.known[r] = 1; if (!this.dark().length) delete this.s.known; this.note(`${how} ${MAPS[r].name}: теперь эти земли видны на карте.`, true); },
  tripCost: [80, 60, 0, 90],
  tripNo() { const me = this.s.me; return !this.dark().length ? 'Все земли уже известны' : this.s.trip ? `Экспедиция вернётся через ${this.s.trip} ходов` : this.year() < 1400 && !this.knows(me, 'compass') ? 'Нужен компас или 1400 год' : !this.ships(me) ? 'Нужен хотя бы один корабль' : null; },
  sendTrip() { const me = this.s.me; if (this.tripNo() || !this.can(me, this.tripCost)) return false; this.pay(me, this.tripCost); this.s.trip = 6; return true; },
  fogTurn() {
    const s = this.s; if (!s.known) { s.trip = 0; return; }
    for (const p of this.owned(s.me)) for (const q of this.P[p].adj) if (s.known && !s.known[this.P[q].reg] && (s.prov[q].o || this.P[p].reg !== this.P[q].reg)) this.reveal(this.P[q].reg, 'Соседи рассказали о дальней стороне.');
    if (s.known && this.year() >= 1550) { for (const r of this.dark()) if (s.known) this.reveal(r, 'Моряки со всего света привезли карты.'); return; }
    if (s.trip && --s.trip === 0 && s.known) {
      if (this.rnd() < 0.75) { const D = this.dark(); this.reveal(D[this.int(D.length)], 'Экспедиция вернулась!'); this.give(s.me, 3, 70); this.addSt(s.me, 6); s.did.sail = 1; } else { const C = this.court(s.me), k = ['ship', 'big', 'sub', 'car'].find((x) => C[x] > 0); if (k) C[k]--; this.note('Экспедиция попала в шторм: один корабль потерян. Можно попробовать снова.', true); }
    }
  },
  /* договориться со свободными жителями о присоединении без боя */
  joinCost() { return [40, 40, 0, Math.round(45 + 12 * this.size(this.s.me))]; },
  askJoin(p) {
    const s = this.s, me = s.me, x = s.prov[p];
    if (x.o || this.askedNow(p, 'j') || !this.can(me, this.joinCost()) || !this.P[p].adj.some((q) => s.prov[q].o === me)) return null;
    s.asked[p + 'j'] = s.turn; const cost = this.joinCost();
    if (this.rnd() > 0.35 + (s.c[me].st > 60 ? 0.25 : 0) + (x.rel === this.faithOf(me) ? 0.15 : 0)) { this.pay(me, cost.map((v) => Math.round(v / 4))); return false; }
    this.pay(me, cost); x.o = me; x.t = [2, 1, 0]; x.a = [0, 0, 0]; x.u = 15; x.r = 99; this.own = null;
    this.note(`${this.P[p].name}: жители согласились жить с вами в одной стране.`, 2, p); return true;
  },

  /* ---------- Большой совет стран ---------- */
  councilTurn() {
    const s = this.s; if (!this.open('sly') || s.turn < COUNCIL_EVERY || s.turn % COUNCIL_EVERY || s.q.length) return;
    const L = this.alive().filter((c) => c !== s.me && this.seenC(c)).sort((a, b) => this.owned(b).length - this.owned(a).length).slice(0, 9); if (L.length < 3) return;
    const big = [s.me, ...L].sort((a, b) => this.greedy(b) - this.greedy(a) || this.owned(b).length - this.owned(a).length)[0], wars = Object.keys(s.war).length;
    const k = this.sick().length > 2 ? 'health' : this.greedy(big) > 0 && !this.banOn(big) ? 'ban' : wars > 2 ? 'peace' : 'fair';
    const q = { k: 'council', w: k, on: k === 'ban' ? big : null, v: L.map((c) => [c, this.weight(c), this.wish(c, k, big) ? 1 : 0]) };
    s.q.push(q); this.stop = true;
  },
  weight(c) { return 1 + Math.floor(this.size(c) / 4); },
  wish(c, k, on) { if (k === 'ban') return c !== on && !this.bound(c, on) && (this.like(c, on) < 40 || this.near2(c, on)); if (k === 'peace') return this.foesOf(c).length > 0 ? this.s.c[c].st < 55 : this.rnd() < 0.8; if (k === 'health') return this.rnd() < 0.8; return this.mates(c).length > 0 || this.rnd() < 0.5; },
  councilCost: [0, 0, 0, 45],
  /* a: 0 за, 1 против, 2 за и уговорить троих */
  vote(q, a) {
    const s = this.s, me = s.me; let yes = 0, no = 0, talk = a === 2 && this.can(me, this.councilCost) ? 3 : 0; if (talk) this.pay(me, this.councilCost);
    for (const [c, w, v] of q.v) { if (!this.owned(c).length) continue; if (v) yes += w; else if (talk > 0) { talk--; yes += w; } else no += w; }
    if (a === 1) no += this.weight(me); else yes += this.weight(me);
    const ok = yes > no, name = q.on && s.c[q.on] ? s.c[q.on].n : '';
    if (ok && q.w === 'ban' && q.on && this.owned(q.on).length) { const by = q.v.filter((x) => x[2] && x[0] !== q.on && this.owned(x[0]).length).map((x) => x[0]).slice(0, 5); if (a !== 1 && q.on !== me) by.unshift(me); for (const o of by) delete s.trade[this.key(o, q.on)]; s.ban[q.on] = { by, until: s.turn + 20 }; }
    if (ok && q.w === 'peace') for (const w in s.war) { const [x, y] = w.split('|'); if (s.gain[w]) delete s.gain[w]; delete s.war[w]; s.pact[w] = s.turn + 10; if (s.offer === x || s.offer === y) s.offer = null; }
    if (ok && q.w === 'fair') for (const [c] of [...q.v, [me]]) if (this.owned(c).length) this.give(c, 3, 45);
    if (ok && q.w === 'health') for (const p in s.prov) if (!s.prov[p].ill && s.prov[p].o) s.prov[p].imm = s.turn + 20;
    const what = { ban: `санкции, ${name}`, peace: 'общий мир на 5 лет', fair: 'большая ярмарка, всем по 45 золота', health: 'общая борьба с болезнью' }[q.w];
    this.note(`Совет стран: ${what}. За ${yes}, против ${no}. ${ok ? 'Принято.' : 'Не принято.'}`, 2); return ok;
  },

  /* ---------- Пленный правитель ---------- */
  captive(q, a) {
    const s = this.s, me = s.me, c = q.c;
    if (!s.c[c] || !this.owned(c).length) return;
    if (a === 0) { s.did.mercy = 1; delete s.grudge[this.key(me, c)]; s.thanks[this.key(me, c)] = s.turn + 80; this.addSt(me, 4); if (this.atWar(me, c)) this.makePeace(me, c); if (s.nem && s.nem.c === c) this.nemEnd('благодарность оказалась сильнее обиды.'); }
    if (a === 1) { const v = Math.min(140, 50 + 12 * this.owned(c).length); this.give(me, 3, v); this.give(c, 3, -Math.min(v, s.c[c].res[3])); }
    if (a === 2) { this.addSt(c, -18); this.addSt(me, -3); if (!s.nem) this.nemStart(c); }
  },

  /* ---------- Заклятый враг ---------- */
  nemStart(c) { const s = this.s; s.nemWas = 1; s.nem = { c, nick: NICK[this.int(NICK.length)], lv: 0, no: s.c[c].no, calm: 0 }; this.note(`Заклятый враг! ${s.c[c].n}: ${this.who(c)} по прозвищу «${s.nem.nick}» поклялся отомстить вам.`, true, s.c[c].cap); },
  nemEnd(t) { const n = this.s.nem; this.s.nem = null; this.s.aim = null; if (n) { this.s.did.nempeace = 1; this.note(`«${n.nick}» больше не враг: ${t}`, 2); } },
  nemTurn() {
    const s = this.s, me = s.me;
    for (const o of this.alive()) { if (o === me) continue; const w = this.atWar(me, o), d = s.duel[o]; if (w && !(d && d.on)) s.duel[o] = { n: ((d && d.n) || 0) + 1, on: 1 }; else if (!w && d && d.on) d.on = 0; }
    const n = s.nem;
    if (!n) { const c = Object.keys(s.duel).find((o) => s.duel[o].on && s.duel[o].n >= (s.nemWas ? 3 : 2) && s.c[o] && this.owned(o).length); if (c) { this.nemStart(c); s.duel[c].n = 0; } return; }
    if (!s.c[n.c] || !this.owned(n.c).length) { s.nem = s.aim = null; this.note(`«${n.nick}» потерял свою страну. Вражда окончена.`, 2); return; }
    if (this.allied(me, n.c)) return this.nemEnd('теперь вы союзники.');
    if (s.c[n.c].no !== n.no) { n.no = s.c[n.c].no; n.calm = Math.floor(n.calm / 2); this.note(`Наследник помнит всё: ${this.who(n.c)} продолжит дело «${n.nick}».`, 2, s.c[n.c].cap); }
    if (this.atWar(me, n.c)) n.calm = 0; else { s.aim = null; if (++n.calm >= 50) this.nemEnd('за 25 лет обида остыла.'); }
    if (s.aim && (s.prov[s.aim.to].o !== me || s.prov[s.aim.from].o !== n.c)) s.aim = null;
  },
  isNem(c) { return !this.s.watch && !!this.s.nem && this.s.nem.c === c; },
  /* удар по намеченной цели через ход после предупреждения; true — ход потрачен */
  nemStrike(c) {
    const s = this.s, A = s.aim; if (!A || A.at >= s.turn) return false;
    s.aim = null; const x = s.prov[A.from]; if (!x || x.o !== c || s.prov[A.to].o !== s.me || this.sum(x.a) < 3) return false;
    const go = x.a.slice(); if (this.odds(c, go, A.to, A.from) < 1.05) { this.note(`«${s.nem.nick}» передумал: защита слишком сильна.`, 2, A.to); return true; }
    this.strike(c, A.from, A.to, go); if (s.prov[A.to].o === c) s.nem.lv = Math.min(3, s.nem.lv + 1); return true;
  },

  /* ---------- Строить везде ---------- */
  buildAll(k) { let n = 0; for (const p of this.owned(this.s.me).sort((a, b) => (this.s.prov[a].b[k] || 0) - (this.s.prov[b].b[k] || 0))) if (this.build(p, k)) n++; return n; },

  fateTurn() { if (this.s.watch) return; this.fogTurn(); this.nemTurn(); this.goalTurn(); if (!this.s.over) this.councilTurn(); }
});
