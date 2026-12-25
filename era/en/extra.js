/* English version of extra.js. Built by a script: edit the Russian file instead. */
{
  const calm = (g) => g.foes().length === 0, from = (y) => (g) => g.year() >= y, till = (y) => (g) => g.year() < y, n0 = EVENTS.length, NEXT = (i) => n0 + i;
  EVENTS.push(
    /* 0 */ { e: ':tent:', t: "Great fair", d: "Craftsmen from the whole country came to the capital. How to adorn it?", when: calm, a: ["Hold contests", { g: -25, st: 9 }], b: ["Charge for places", { g: 45 }] },
    /* 1 */ { e: ':trade:', t: "Quarrel of two cities", d: "Both want to build a new market.", when: calm, a: ["Build in both", { w: -40, s: -20, st: 6, g: 20 }], b: ["Draw lots", { st: -3, g: 25 }] },
    /* 2 */ { e: ':horse:', t: "Messengers on the roads", d: "News travels too slowly. We could set up houses with fresh horses.", when: calm, a: ["Build them", { w: -35, g: -20, next: [NEXT(3), 6] }], b: ["Let them walk", {}] },
    /* 3 */ { e: ':scroll:', t: "Letters travel fast", d: "Now the capital learns the news in days, not months.", chain: 1, a: ["Carry everyone's letters", { st: 8, g: 20 }], b: ["Only merchants, for a fee", { g: 70 }] },
    /* 4 */ { e: ':well:', t: "Clean water", d: "People ask to dig wells in every street.", when: calm, a: ["Dig them", { s: -35, st: 7 }], b: ["Later", { st: -2 }] },
    /* 5 */ { e: ':sheep:', t: "The herds have grown", d: "The herders ask for new meadows.", when: calm, a: ["Give them meadows", { f: 45 }], b: ["Protect the forest", { w: 35 }] },
    /* 6 */ { e: ':fish:', t: "A big catch", d: "There are so many fish that the boats barely stay afloat.", when: calm, a: ["Salt it", { f: 50 }], b: ["Treat the whole capital", { f: 15, st: 6 }] },
    /* 7 */ { e: ':elders:', t: "Wise old people", d: "They remember the old ways to build and to heal.", when: calm, a: ["Write down what they know", { g: -15, know: 1 }], b: ["Invite them to the council", { st: 5 }] },
    /* 8 */ { e: ':silk:', t: "A caravan from afar", d: "Merchants brought cloth and spices. They ask for guards.", when: calm, a: ["Give guards", { army: -2, g: 60 }], b: ["Let them travel alone", { g: 20 }] },
    /* 9 */ { e: ':drum:', t: "The neighbours' festival", d: "The neighbours came with music and gifts.", when: calm, a: ["Give gifts in return", { g: -30, st: 8 }], b: ["Just say thank you", { st: 3 }] },
    /* 10 */ { e: ':windmill:', t: "Master of mills", d: "He promises to grind grain twice as fast.", when: (g) => calm(g) && g.year() >= 1150, a: ["Hire", { g: -30, next: [NEXT(11), 5] }], b: ["We can do without it", {}] },
    /* 11 */ { e: ':windmill:', t: "The mills are working", d: "There is enough flour for people and for sale.", chain: 1, a: ["Store the flour", { f: 90 }], b: ["Sell the flour", { g: 75 }] },
    /* 12 */ { e: ':castle:', t: "Old fortress", d: "The enemies are long gone, and the tower stands empty.", when: calm, a: ["Take it apart for stone", { s: 60, st: -2 }], b: ["Repair it just in case", { s: -30, army: 3 }] },
    /* 13 */ { e: ':dry:', t: "Hot summer", d: "The rivers are shallow, the fields are drying up.", a: ["Dig canals", { w: -30, s: -20, f: 15, st: 4 }], b: ["Pray for rain", { f: -40 }] },
    /* 14 */ { e: ':library:', t: "A school for everyone", d: "Teachers ask for a house and a little money.", when: calm, a: ["Give a house", { w: -25, g: -25, know: 1, st: 4 }], b: ["Teach only the rich", { g: 30, st: -4 }] },
    /* 15 */ { e: ':ledger:', t: "Census", d: "All the people were counted for the first time. Some had not been paying.", when: calm, a: ["Collect the debts", { g: 60, st: -5 }], b: ["Forgive them", { st: 7 }] },
    /* 16 */ { e: ':ship:', t: "A ship ran aground", d: "A foreign vessel with goods lies near the shore.", when: (g) => calm(g) && g.coast(g.s.me), a: ["Help the sailors", { w: -15, st: 5, g: 20 }], b: ["Take the goods", { g: 65, st: -6 }] },
    /* 17 */ { e: ':cradle:', t: "A year of children", d: "Children's laughter is heard in every village.", when: calm, a: ["Hold a festival", { f: -25, st: 9 }], b: ["Enlarge the fields", { f: 35 }] },
    /* 18 */ { e: ':smith:', t: "A new alloy", d: "A smith found a way to make metal stronger.", a: ["Give him a workshop", { w: -25, g: -20, know: 1 }], b: ["Buy finished swords", { g: -25, army: 4 }] },
    /* 19 */ { e: ':paper:', t: "The newspapers praise you", d: "People read about building sites and new roads.", when: (g) => calm(g) && g.year() >= 1700, a: ["Tell them about mistakes too", { st: 6 }], b: ["Print more", { g: -20, st: 9 }] },
    /* 20 */ { e: ':station:', t: "A train to the backwoods", d: "Distant villages ask for a railway.", when: (g) => calm(g) && g.year() >= 1840, a: ["Lay the line", { w: -60, s: -40, g: 25, st: 8 }], b: ["Too early", { st: -2 }] },
    /* 21 */ { e: ':power:', t: "Light in the houses", d: "Engineers are ready to light the first lamps.", when: (g) => calm(g) && g.year() >= 1885, a: ["Light the streets", { g: -50, st: 11 }], b: ["Factories first", { w: 45, s: 45 }] },
    /* 22 */ { e: ':hospital:', t: "Doctors ask for help", d: "There are not enough hospitals.", when: from(1860), a: ["Build them", { s: -45, g: -35, st: 10 }], b: ["Put it off", { st: -5 }] },
    /* 23 */ { e: ':airport:', t: "First flight", d: "A pilot invites you for a ride above the capital.", when: (g) => calm(g) && g.year() >= 1925, a: ["Fly", { g: -20, st: 8 }], b: ["Carry mail", { g: 45 }] },
    /* 24 */ { e: ':oil:', t: "Oil spill", d: "A black patch has reached the shore.", when: (g) => g.year() >= 1930 && g.coast(g.s.me), a: ["Clean the shore", { g: -55, st: 8 }], b: ["It will pass by itself", { f: -45, st: -7 }] },
    /* 25 */ { e: ':lab:', t: "Great discovery", d: "Scientists ask for a new instrument.", when: (g) => calm(g) && g.year() >= 1945, a: ["Buy the instrument", { g: -60, know: 1, next: [NEXT(26), 6] }], b: ["No money", {}] },
    /* 26 */ { e: ':medal:', t: "Our scientists became famous", d: "They are written about in every country.", chain: 1, a: ["Reward him", { g: 40, st: 10 }], b: ["Sell the invention", { g: 120 }] },
    /* 27 */ { e: ':road:', t: "Traffic jams in the capital", d: "There are too many cars.", when: (g) => calm(g) && g.year() >= 1955, a: ["Build a metro", { s: -60, g: -40, st: 10 }], b: ["Charge for entry", { g: 55, st: -4 }] },
    /* 28 */ { e: ':search:', t: "Ancient treasure", d: "Builders found old things.", when: (g) => calm(g) && g.year() >= 1700, a: ["Give them to a museum", { st: 9 }], b: ["Sell them", { g: 70, st: -3 }] },
    /* 29 */ { e: ':wolf:', t: "Animals near the villages", d: "The forest nearby was cut down, and wolves came to the people.", when: (g) => calm(g) && till(1900)(g), a: ["Protect the forest", { w: -25, st: 5 }], b: ["Hold a hunt", { f: 25, army: -1 }] }
  );
}
const HEROES = `
egypt|-2680|-2600|arch|Imhotep|Said to be the builder of the first Egyptian pyramid.
greece|-600|-540|sage|Thales|One of the first Greek scholars. According to tradition, he predicted an eclipse.
greece|-460|-400|muse|Sophocles|He wrote tragedies that are still staged today.
greece|-360|-322|sage|Aristotle|He taught Alexander the Great and described everything the world knew.
sicily|-260|-212|sage|Archimedes|He explained the power of the lever and defended Syracuse with his machines.
nchina|-520|-479|sage|Confucius|He taught people to respect their elders and serve others honestly.
ifriqiya|-230|-200|hero|Hannibal|He led an army with elephants across the Alps.
rome|-60|-20|arch|Vitruvius|He wrote a book on how to build beautifully and solidly.
rome|-40|-19|muse|Virgil|He composed the Aeneid, the main poem of Rome.
nchina|95|121|sage|Cai Lun|The invention of paper is linked with his name.
egypt|130|170|sage|Ptolemy|He drew a map of the known world and described the motion of the planets.
bihar|490|530|sage|Aryabhata|He said that the Earth turns, a thousand years before Copernicus.
thrace|530|560|arch|Anthemius of Tralles|One of the two builders of Hagia Sophia.
iraq|810|850|sage|Al-Khwarizmi|The word “algorithm” comes from his name.
sogdia|890|940|muse|Rudaki|He is called the father of Persian and Tajik poetry.
khorasan|990|1020|muse|Ferdowsi|He spent thirty years writing the poem Shahnameh.
persia|1010|1037|sage|Ibn Sina|For centuries doctors of the East and of Europe read his book on medicine.
ghazni|1020|1048|sage|Al-Biruni|He calculated the size of the Earth very precisely.
japan|1005|1025|muse|Murasaki Shikibu|She wrote The Tale of Genji, one of the first novels in the world.
kiev|1095|1115|muse|Nestor the Chronicler|The Primary Chronicle is linked with his name.
khorasan|1075|1125|sage|Omar Khayyam|A poet and mathematician who made a very precise calendar.
caucasus|1170|1209|muse|Nizami Ganjavi|The author of five famous poems.
fars|1255|1291|muse|Saadi|A poet from Shiraz, the author of the Gulistan.
lombardy|1290|1324|trade|Marco Polo|A merchant of Venice who told Europe about China.
morocco|1345|1369|trade|Ibn Battuta|He travelled through more countries than any traveller of his time.
nchina|1405|1433|trade|Zheng He|He led a huge Chinese fleet to the shores of Africa.
moscow|1400|1430|muse|Andrei Rublev|The best-known icon painter of Rus.
sogdia|1410|1449|sage|Ulugh Beg|A ruler and astronomer who built an observatory in Samarkand.
france|1428|1431|hero|Joan of Arc|A peasant girl who led an army.
saxony|1440|1468|sage|Johannes Gutenberg|He began to print books with movable type in Europe.
lombardy|1480|1515|arch|Leonardo da Vinci|An artist and inventor who even drew flying machines.
rome|1505|1564|muse|Michelangelo|He painted the ceiling of the Sistine Chapel.
prussia|1510|1543|sage|Nicolaus Copernicus|He showed that the Earth moves around the Sun.
thrace|1540|1588|arch|Mimar Sinan|He built hundreds of buildings, the Suleymaniye Mosque among them.
england|1590|1616|muse|William Shakespeare|The author of Hamlet and Romeo and Juliet.
rome|1605|1642|sage|Galileo Galilei|He saw the moons of Jupiter through a telescope.
castile|1605|1616|muse|Miguel de Cervantes|He invented Don Quixote.
punjab|1628|1650|arch|Ustad Ahmad Lahori|He is considered the main architect of the Taj Mahal.
neth|1642|1669|muse|Rembrandt|A master of light and shadow.
england|1680|1727|sage|Isaac Newton|He discovered the law of universal gravitation.
saxony|1715|1750|muse|Johann Sebastian Bach|One of the greatest composers.
pomor|1740|1765|sage|Mikhail Lomonosov|A fisherman's son from the north who became a great scientist.
austria|1775|1791|muse|Wolfgang Amadeus Mozart|He composed music from the age of five.
scotland|1765|1800|sage|James Watt|He made the steam engine truly useful.
moscow|1770|1800|hero|Alexander Suvorov|A general who did not lose a single major battle.
austria|1800|1827|muse|Ludwig van Beethoven|He wrote great music even after losing his hearing.
novgorod|1815|1837|muse|Alexander Pushkin|The best-loved poet of Russia.
england|1840|1859|sage|Ada Lovelace and Charles Babbage|They thought up a program and a machine before there were computers.
england|1855|1882|sage|Charles Darwin|He explained how living things change.
novgorod|1865|1900|sage|Dmitri Mendeleev|He made the table of chemical elements.
france|1865|1895|sage|Louis Pasteur|He proved that diseases are spread by microbes.
iroquois|1880|1920|sage|Nikola Tesla|He gave the world alternating current.
france|1875|1889|arch|Gustave Eiffel|He built the most famous tower in the world.
bengal|1900|1941|muse|Rabindranath Tagore|The first non-European with the Nobel Prize in Literature.
france|1900|1934|sage|Marie Curie|She received two Nobel Prizes in different sciences.
bavaria|1905|1932|sage|Albert Einstein|He changed our idea of time and space.
moscow|1903|1935|sage|Konstantin Tsiolkovsky|He worked out how a rocket could reach space.
cyrenaica|1911|1931|hero|Omar al-Mukhtar|A teacher who defended his native Libya for twenty years.
moscow|1957|1968|sage|Sergei Korolev|Under his leadership the first satellite and the first person were sent into space.
`.trim().split('\n').map((l) => { const [p, a, b, g, n, t] = l.split('|'); return { p, a: inner(+a), b: inner(+b), g, n, t }; });
{
  const own = (p) => (g) => g.s.prov[p] && g.s.prov[p].o === g.s.me, T = {
    normans: { n: "Crown of the North", map: 'eu', era: 0, me: 'denmark', diff: 0, turns: 100, land: 'denmark norway gotaland sweden', t: "Unite Denmark, Norway, Gotaland and Sweden within 50 years." },
    silkroad: { n: "Silk Road", map: 'as', era: 1, me: 'ilkhan', diff: 0, turns: 60, t: "Trade with five countries and save up 280 gold within 30 years.", ok: (g) => g.mates(g.s.me).length >= 5 && g.s.c[g.s.me].res[3] >= 280 },
    sunqueen: { n: "High towers", map: 'af', era: 0, me: 'ethiopia', diff: 0, turns: 70, t: "Raise order to 75% and build 20 levels of buildings within 35 years.", ok: (g) => g.s.c[g.s.me].st >= 75 && g.owned(g.s.me).reduce((n, p) => n + g.levels(p), 0) >= 20 },
    iberia: { n: "Four crowns", map: 'eu', era: 1, me: 'castile', diff: 0, turns: 120, land: 'castile aragon andalus portugal gallaecia', t: "Unite the whole Iberian Peninsula within 60 years." },
    delta: { n: "Land of two rivers", map: 'as', era: 0, me: 'buyid', diff: 0, turns: 70, land: 'iraq jazira syria persia', t: "Take Mesopotamia, Jazira, Syria and Persia within 35 years." },
    grain: { n: "Full granaries", map: 'eu', era: 2, me: 'poland', diff: 1, turns: 60, t: "Save up 250 each of food, wood and stone within 30 years.", ok: (g) => g.s.c[g.s.me].res.slice(0, 3).every((v) => v >= 250) },
    friends: { n: "Reliable friends", map: 'eu', era: 1, me: 'hungary', diff: 1, turns: 80, t: "Sign two alliances and trade with four countries within 40 years.", ok: (g) => g.allies(g.s.me).length >= 2 && g.mates(g.s.me).length >= 4 },
    maori: { n: "Two large islands", map: 'oc', era: 1, me: 'maori', diff: 1, turns: 70, t: "Build 18 levels of buildings and keep order at 70% within 35 years.", ok: (g) => g.s.c[g.s.me].st >= 70 && g.owned(g.s.me).reduce((n, p) => n + g.levels(p), 0) >= 18 },
    andean: { n: "Mountains and coast", map: 'sa', era: 2, me: 'muisca', diff: 1, turns: 80, land: 'muisca llanos popayan caribe quito', t: "Take Bogota, Llanos, Popayan, the Caribbean Coast and Quito within 40 years." },
    korea: { n: "Wise court", map: 'as', era: 2, me: 'joseon', diff: 1, turns: 80, t: "Research 6 discoveries or skills within 40 years.", ok: (g) => { const k = g.s.c[g.s.me]; return Object.values(k.tech).reduce((a, b) => a + b, 0) + Object.keys(k.inv || {}).length >= 6; } },
    fleet: { n: "Masters of the sea", map: 'eu', era: 2, me: 'england', diff: 1, turns: 80, t: "Gather a fleet of 8 ships and keep England within 40 years.", ok: (g) => g.ships(g.s.me) >= 8 && own('england')(g) },
    mansa: { n: "Gold of the desert", map: 'af', era: 2, me: 'songhai', diff: 1, turns: 80, land: 'songhai mossi mali hausa gold nupe', t: "Take Gao, Mossi, the Upper Niger, the Hausa Lands, the Gold Coast and Nupe within 40 years." },
    maya: { n: "Cities in the jungle", map: 'na', era: 1, me: 'maya', diff: 1, turns: 80, land: 'yucatan guatemala central panama oaxaca', t: "Take Yucatan, Guatemala, Central America, Panama and Oaxaca within 40 years." },
    prussia: { n: "Small and brave", map: 'eu', era: 3, me: 'prussia', diff: 1, turns: 80, t: "Gather 5 lands within 40 years.", ok: (g) => g.owned(g.s.me).length >= 5 },
    rails: { n: "Age of trains", map: 'world', era: 24, me: 'usa', diff: 1, turns: 60, t: "Lay railways in 12 lands within 30 years.", ok: (g) => g.owned(g.s.me).filter((p) => g.lvl(p, 'rail')).length >= 12 },
    wings: { n: "The sky is calling", map: 'world', era: 27, me: 'france', diff: 1, turns: 60, t: "Build 2 airfields and 6 aircraft within 30 years.", ok: (g) => g.owned(g.s.me).filter((p) => g.lvl(p, 'airfield')).length >= 2 && g.air(g.s.me) >= 6 },
    union: { n: "Stronger together", map: 'now', era: 31, me: 'uy', diff: 1, turns: 60, t: "Create your own bloc and gather 5 countries in it within 30 years.", ok: (g) => { const b = g.myBloc(); return !!b && b.m.length >= 5; } },
    calm: { n: "Hard years", map: 'eu', era: 2, me: 'hungary', diff: 2, turns: 80, hold: 1, t: "Hold Hungary for 40 years on Hard.", ok: (g) => g.s.turn >= 80 && own('hungary')(g), fail: (g) => !own('hungary')(g) }
  };
  let i = 0; for (const k in T) { T[k].need = 7 + Math.floor(i++ * 0.7); TASKS[k] = T[k]; if (T[k].land) T[k].ok = (g) => T[k].land.split(' ').every((p) => g.s.prov[p].o === g.s.me); }
  Object.assign(TASKS.lakes, { turns: 80, land: 'iroquois lakes dawn appal hudson ohio quebec', t: "Gather 7 lands in the east of the continent within 40 years." }); Object.assign(TASKS.tenoch, { diff: 0, t: "Hold the Aztec capital for 50 years. In 1519 Cortes will come with his men: keep troops there." }); Object.assign(TASKS.winds, { turns: 80, t: "Gather 8 southern lands within 40 years." });
  Object.assign(TASKS.woods, { turns: 90, t: "Gather 10 lands around Kyiv within 45 years." });
}
const WEEK_AIM = {
  land: { t: (v) => `Add to your country: ${provs(v)}`, now: (g, w) => [g.owned(g.s.me).length - w.base, w.v], v: (r) => 3 + r(3) },
  gold: { t: () => "Make your gold income 2.5 times larger", now: (g, w) => [g.income(g.s.me)[3], Math.max(45, Math.round(w.inc * 2.5))], v: (r) => 2 + r(1) },
  trade: { t: (v) => `Trade with ${v} countries at once`, now: (g, w) => [g.mates(g.s.me).length, w.v], v: (r) => 7 + r(2) },
  build: { t: (v) => `Build ${v} new levels of buildings`, now: (g, w) => [g.owned(g.s.me).reduce((n, p) => n + g.levels(p), 0) - w.lv, w.v], v: (r) => 14 + 2 * r(4) },
  calm: { t: (v) => `Raise order to ${v}%`, now: (g, w) => [Math.round(g.s.c[g.s.me].st), w.v], v: (r) => 80 + 2 * r(3) }
};
const weekNow = () => Math.floor((Date.now() / 864e5 + 3) / 7);
const weekOf = (n) => {
  let s = n * 48271 % 2147483647; const r = (k) => { s = s * 48271 % 2147483647; return s % k; }; r(9); r(9);
  const eras = STARTS.map((x, i) => i).filter((i) => HISTORY.world[i] && STARTS[i].y >= -500 && !STARTS[i].map), era = eras[r(eras.length)], L = HISTORY.world[era].filter((d) => { const k = d[3].split(' ').length; return k >= 2 && k <= 14; }), d = L[r(L.length)], K = Object.keys(WEEK_AIM), aim = K[r(K.length)], v = WEEK_AIM[aim].v(r);
  return { no: n, era, me: d[0], n: d[1], aim, v, base: d[3].split(' ').length };
};
const WEEK_WORD = { land: "New lands", gold: "Gold income", trade: "Trade", build: "New buildings", calm: "Order" };
const weekState = (g, w) => { const x = g.s.week || (g.s.week = { base: w.base, lv: 0, v: w.v }); if (x.inc === undefined) x.inc = g.s.turn < 2 ? g.income(g.s.me)[3] : 20; return x; };
const weekGoal = (g) => { const w = TASKS.week.w, x = weekState(g, w), [a, b] = WEEK_AIM[w.aim].now(g, { ...w, ...x }); return a >= b ? `done! Hold it for another ${turns(Math.max(0, Math.max(12, (x.from === undefined ? g.s.turn : x.from) + 4) - g.s.turn))}` : `${Math.max(0, a)} of ${b}`; };
const setWeek = (n) => {
  const w = weekOf(n), A = WEEK_AIM[w.aim]; w.lv = 0;
  Object.defineProperty(TASKS, 'week', { enumerable: false, configurable: true, value: { n: "Challenge of the week", map: 'world', era: w.era, me: w.me, diff: 1, turns: 80, w, t: `${A.t(w.v)} within 40 years and hold it for 2 years.`, ok: (g) => { const x = weekState(g, w), [a, b] = A.now(g, { ...w, ...x }); if (a < b) { delete x.from; return false; } if (x.from === undefined) x.from = g.s.turn; return g.s.turn >= 12 && g.s.turn - x.from >= 4; } } });
  return TASKS.week;
};
{
  const P = Game.prototype, old = { defenceMul: P.defenceMul, courtTurn: P.courtTurn, happen: P.happen };
  Object.assign(P, {
    season(p) {
      const q = this.P[p], a = q.la || 0, first = this.s.turn % 2 === 0, north = a >= 0; if (q.land === 'ice') return 'snow';
      const cold = Math.abs(a) >= 47 || q.land === 'tundra' || (q.land === 'mount' && Math.abs(a) >= 35); if (cold) return first === north ? 'snow' : null;
      return q.land === 'jungle' ? (first !== north ? 'rain' : null) : null;
    },
    seasonMul(p) { const s = this.season(p); return s === 'snow' ? 1.1 : s === 'rain' ? 1.06 : 1; },
    defenceMul(p, b) { return old.defenceMul.call(this, p, b) * this.seasonMul(p); },
    heroNow() { const y = this.year(), s = this.s; return HEROES.findIndex((h, i) => y >= h.a && y <= h.b && s.prov[h.p] && s.prov[h.p].o === s.me && !(s.met || []).includes(i)); },
    courtTurn() {
      old.courtTurn.call(this); const s = this.s; if (s.watch || s.over || s.map === 'now' || s.turn < 3 || s.q.length) return; const i = this.heroNow();
      if (i >= 0 && this.rnd() < 0.22) { s.met = (s.met || []).concat(i); s.greatAt = s.turn; s.q.push({ k: 'great', g: HEROES[i].g, h: i, n: HEROES[i].n }); this.stop = true; }
    },
    happen() {
      const s = this.s; old.happen.call(this); if (s.event !== null) { s.evAt = s.turn; return; }
      if (s.over || s.q.length || s.turn < 6 || s.lesson || this.foes().length || s.turn - (s.evAt || 0) < 5 || this.rnd() > 0.3) return;
      const ok = EVENTS.map((e, i) => i).filter((i) => !EVENTS[i].chain && !s.seen.includes(i) && (!EVENTS[i].when || EVENTS[i].when(this))); if (!ok.length) return;
      s.event = ok[this.int(ok.length)]; s.seen.push(s.event); if (s.seen.length > 24) s.seen.shift(); s.evAt = s.turn; this.stop = true;
    }
  });
}
