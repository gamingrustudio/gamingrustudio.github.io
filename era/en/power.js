/* English version of power.js. Built by a script: edit the Russian file instead. */
const ROLES = {
  war: ["General", "attack +8%"], gold: ["Merchant", "gold +12%"], just: ["Just", "order grows"],
  build: ["Builder", "buildings 10% cheaper"], wise: ["Sage", "research is faster"], guard: ["Cautious", "plots fail more often"], harsh: ["Stern", "troops hold provinces better, but order falls"]
};
const HERS = ['just', 'guard'];
const WOMEN = new Set("Gudrid Sigrid Astrid Olga Anna Maria Jadwiga Agnieszka Isabella Juana Leonor Blanche Margarita Matilda Margaret Elizabeth Gisela Irene Zoe Katalin Ilona Fatima Zaynab Aisha Gulshan Mandukhai Bopai Shirin Parvin Lian Mei Masako Tomoe Seonhui Linh Lakshmi Durga Putri Chitra Aissata Kumba Abena Yaa Eleni Mentewab Nzinga Ocllo Xochitl Citlali Ixchel".split(' '));
const GOV = { mon: "Hereditary rule", el: "Elected rule", rep: "Rule of the people" };
const NAMES = {
  norse: "Thorstein Gudrid Snorri Sigrid Olaf Astrid Einar Harald", slav: "Yaroslav Vsevolod Olga Mstislav Anna Svyatoslav Maria Yuri", wslav: "Casimir Jadwiga Boleslaw Wladyslaw Agnieszka Vaclav",
  lat: "Alfonso Isabella Pedro Juana Diego Maria Fernando Leonor", fra: "Louis Philip Blanche Charles Anna Henry Margarita", eng: "Edward Matilda Henry Margaret William Elizabeth Thomas", ger: "Heinrich Otto Friedrich Gisela Konrad Maria Rudolf",
  greek: "Alexios Michael Anna Constantine Irene John Zoe", hung: "Laszlo Bela Katalin Matyas Ilona Andras", arab: "Ahmad Yusuf Omar Fatima Idris Ibrahim Zaynab Hasan", turk: "Arslan Aisha Murad Bakhtiyar Gulshan Selim Toghrul", mong: "Yesugei Mandukhai Toghon Altan Esen Batmunkh", kaz: "Zhanibek Kasym Abylai Bopai Khaknazar",
  pers: "Rustam Bahram Shirin Farhad Parvin Ismail", chi: "Wei Lian Zheng Yuan Mei Rong", jap: "Yoshinobu Masako Nobuhiro Tomoe Haruki Takauji", kor: "Jeongho Minsu Seonhui Yeonsu Hyeondeok", viet: "Thanh Hoang Linh Trung Duc", ind: "Vijay Arjun Lakshmi Harsha Ravindra Durga Kumar", sea: "Surya Jaya Raden Putri Indra Chitra",
  wafr: "Mamadou Musa Aissata Suleyman Kumba Umar", guin: "Adebayo Abena Kofi Olu Yaa Osei", eth: "Dawit Eleni Amda Zara Tekle Mentewab", kong: "Afonso Nzinga Pedro Joao Alvaro", ande: "Amaru Mayta Cusi Ocllo Tupac Chasca", nah: "Itzcoatl Xochitl Chimalpopoca Citlali Tlacaelel", may: "Kinich Balam Pakal Ixchel"
};
const CULT = {
  norse: 'norse norway sweden denmark', slav: 'rus galicia novgorod moscow lithuania serbia bulgaria russia rusam', wslav: 'poland bohemia', lat: 'spain newspain peru granada brazil portugal leon castile aragon naples venice papal italy mexico argentina colombia', fra: 'france norman', eng: 'england britain scotland usa hbc eic', ger: 'hre austria prussia saxony teutons neth germany voc cape guiana',
  greek: 'byzantium', hung: 'hungary', arab: 'fatimid mamluk zirid marinid hafsid morocco oman cordoba zayyanid adal darfur sennar', turk: 'ottoman ghazni qarakhan volgabul horde jochi kazan crimea oghuz uzbek chagatai bukhara khiva timur moghul', mong: 'mongol mongolemp yuan ilkhan liao dzungar', kaz: 'kazakh', pers: 'buyid timurid persia durrani bengal', chi: 'song jin ming qing', jap: 'japan', kor: 'goryeo joseon', viet: 'viet',
  ind: 'chola pala delhi pandya lodi vijay mughal maratha', sea: 'khmer srivijaya majapahit sukhothai ayutthaya malacca burma', wafr: 'ghana gao mali songhai kanem bornu', guin: 'benin asante oyo', eth: 'ethiopia makuria', kong: 'kongo', ande: 'inca aymara chimor sican', nah: 'nahua aztec toltec', may: 'maya'
};
const CULT_OF = {};
for (const k in CULT) CULT[k].split(' ').forEach((c) => { CULT_OF[c] = k; });
const HIST = {
  na: [[1021, 'norse', 'boom', "Wood is being cut for new houses in Vinland: scientists have dated the logs to the exact year."], [1050, 'cahokia', 'boom', "The city is rebuilt to a new plan and grows fast."], [1130, 'pueblo', 'weak', "A drought of many years has come to the plateau."], [1150, 'toltec', 'fall', "Tula is destroyed and abandoned."], [1200, 'maya', 'weak', "Chichen Itza gives way to Mayapan."], [1350, 'cahokia', 'fall', "The people finally leave the city of pyramids."], [1410, 'norse', 'fall', "The last news from the Viking settlements in Greenland."], [1441, 'maya', 'fall', "A revolt of the nobles destroyed Mayapan."], [1520, 'aztec', 'weak', "A smallpox epidemic reached Tenochtitlan."], [1521, 'aztec', 'fall', "Tenochtitlan fell after a long siege."], [1680, 'spain', 'weak', "The Pueblo revolt drove the Spanish out of New Mexico for 12 years."], [1697, 'maya', 'fall', "Nojpeten, the last independent Maya capital, was taken."], [1763, 'france', 'fall', "By the Treaty of Paris France gives up its lands on the mainland."], [1810, 'newspain', 'weak', "The priest Hidalgo calls the people to rise."]],
  sa: [[1020, 'wari', 'fall', "The Wari cities empty one after another."], [1100, 'tiwanaku', 'fall', "Tiwanaku is abandoned."], [1375, 'sican', 'fall', "The Sican valleys are taken by Chimor."], [1438, 'inca', 'boom', "Pachacuti beat back the Chanka attack and began to build an empire."], [1470, 'chimor', 'fall', "The Inca blocked the canals and took Chan Chan."], [1527, 'inca', 'weak', "After the death of Huayna Capac his sons began a war for the throne."], [1533, 'inca', 'fall', "The Spanish executed Atahualpa and entered Cusco."], [1537, 'muisca', 'fall', "The party of Jimenez de Quesada entered the lands of the Muisca."], [1598, 'mapuche', 'boom', "The Mapuche won at Curalaba and took back the lands south of the Bio-Bio."], [1754, 'guarani', 'weak', "The Guarani missions refused to move, and war began."], [1780, 'peru', 'weak', "The revolt of Tupac Amaru II spread across the Andes."], [1810, 'granada', 'weak', "Bogota formed its own junta."], [1822, 'brazil', 'boom', "Brazil declared independence."], [1824, 'peru', 'fall', "The Battle of Ayacucho ended Spanish rule."]],
  oc: [[1100, 'tonga', 'boom', "Sea voyages spread the influence of the Tu'i Tonga."], [1250, 'tonga', 'weak', "Samoa, according to tradition, freed itself from Tonga."], [1799, 'tonga', 'weak', "A long civil war began."], [1829, 'noongar', 'weak', "A British colony was founded on the Swan River."], [1840, 'maori', 'weak', "The Treaty of Waitangi was signed, and the two sides understood it differently."], [1845, 'tonga', 'boom', "Taufa'ahau united the islands."], [1853, 'kanak', 'fall', "France declared New Caledonia its own."], [1874, 'fiji', 'fall', "The chiefs of Fiji handed the islands to Britain."]],
  af: [[1048, 'zirid', 'weak', "The Zirids broke with Cairo, and the Banu Hilal nomads moved into the Maghreb."], [1076, 'ghana', 'weak', "The Almoravids press Ghana."], [1171, 'fatimid', 'fall', "Saladin ended the rule of the Fatimids."], [1235, 'ghana', 'fall', "The lands of Ghana become part of Mali."], [1324, 'mali', 'boom', "The pilgrimage of Mansa Musa made Mali famous across the world."], [1347, 'mamluk', 'weak', "Plague came to Egypt."], [1433, 'mali', 'weak', "The Tuareg took Timbuktu."], [1450, 'zimbabwe', 'fall', "The stone city is emptying."], [1505, 'swahili', 'weak', "A Portuguese fleet sacked Kilwa."], [1517, 'mamluk', 'fall', "The Ottomans entered Cairo."], [1529, 'ethiopia', 'weak', "Imam Ahmad began a great war against Ethiopia."], [1543, 'adal', 'fall', "The army of Adal was defeated at Lake Tana."], [1591, 'songhai', 'fall', "Moroccans with muskets won at Tondibi."], [1665, 'kongo', 'weak', "The king of Kongo died in the Battle of Mbwila."], [1798, 'ottoman', 'weak', "Napoleon landed in Egypt."], [1821, 'sennar', 'fall', "Egyptian troops took Sennar."], [1835, 'oyo', 'fall', "The capital of Oyo was abandoned."], [1868, 'ethiopia', 'weak', "The British took the fortress of Magdala."], [1874, 'darfur', 'fall', "Darfur was joined to Egypt."], [1896, 'ethiopia', 'boom', "The victory at Adwa kept the country independent."]],
  as: [[1025, 'srivijaya', 'weak', "The Chola fleet attacked the ports of Srivijaya."], [1040, 'ghazni', 'weak', "The Seljuks defeated the Ghaznavids at Dandanaqan."], [1055, 'buyid', 'fall', "The Seljuk Toghrul Beg entered Baghdad."], [1071, 'byzantium', 'weak', "The defeat at Manzikert opened Anatolia."], [1125, 'liao', 'fall', "The Jurchens destroyed the Liao state."], [1127, 'song', 'weak', "The Jurchens took Kaifeng, and the court left for the south."], [1141, 'qarakhan', 'weak', "Defeat on the Qatwan steppe."], [1279, 'song', 'fall', "The last Song fleet was lost at Yamen."], [1279, 'chola', 'fall', "The Chola state gave way to the Pandyas."], [1333, 'japan', 'weak', "The Kamakura shogunate fell."], [1335, 'ilkhan', 'fall', "With the death of Abu Sa'id the state broke apart."], [1347, 'chagatai', 'weak', "The ulus split in two."], [1368, 'yuan', 'fall', "The rebels took Beijing and founded the Ming."], [1392, 'goryeo', 'fall', "General Yi Seong-gye founded Joseon."], [1398, 'delhi', 'weak', "Timur took Delhi."], [1501, 'oghuz', 'fall', "Ismail Safavi was crowned in Tabriz."], [1507, 'timurid', 'fall', "The Shaybanids took Herat."], [1510, 'uzbek', 'weak', "Muhammad Shaybani died near Merv."], [1511, 'malacca', 'fall', "The Portuguese took Malacca."], [1517, 'mamluk', 'fall', "The Ottomans defeated the Mamluks."], [1526, 'lodi', 'fall', "Ibrahim Lodi died at Panipat."], [1565, 'vijay', 'fall', "Vijayanagara was defeated at Talikota."], [1592, 'joseon', 'weak', "Hideyoshi's troops landed at Busan."], [1600, 'japan', 'boom', "Tokugawa won at Sekigahara."], [1644, 'ming', 'fall', "Beijing was taken by rebels, then by the Manchus."], [1757, 'dzungar', 'fall', "The Dzungar Khanate was destroyed."], [1757, 'eic', 'boom', "The victory at Plassey opened Bengal to the Company."], [1761, 'maratha', 'weak', "The Marathas were defeated at Panipat."], [1767, 'ayutthaya', 'fall', "The Burmese destroyed Ayutthaya."], [1772, 'durrani', 'weak', "Ahmad Shah died."], [1842, 'qing', 'weak', "The First Opium War ended."], [1857, 'mughal', 'fall', "After the sepoy uprising the last Mughal lost his throne."], [1868, 'japan', 'boom', "The Meiji Restoration."], [1885, 'burma', 'fall', "The British took Mandalay."], [1898, 'spain', 'fall', "Spain lost the Philippines."]],
  eu: [[1013, 'england', 'weak', "Sweyn Forkbeard seized the English throne."], [1018, 'bulgaria', 'fall', "Basil II conquered Bulgaria."], [1031, 'cordoba', 'fall', "The Caliphate broke up into many taifas."], [1054, 'rus', 'weak', "Yaroslav the Wise died, and his sons divided the land."], [1071, 'byzantium', 'weak', "Bari was lost, and the defeat at Manzikert opened Anatolia."], [1077, 'hre', 'weak', "Henry IV asks the pope for forgiveness at Canossa."], [1204, 'byzantium', 'fall', "The Crusaders took Constantinople."], [1236, 'volgabul', 'fall', "The Mongols laid waste to Volga Bulgaria."], [1240, 'rus', 'fall', "Batu's army took Kyiv."], [1314, 'scotland', 'boom', "Bruce won at Bannockburn."], [1348, '*', 'weak', "The Black Death spreads across Europe."], [1371, 'serbia', 'weak', "Defeat on the Maritsa river."], [1380, 'moscow', 'boom', "Victory on Kulikovo Field."], [1402, 'ottoman', 'weak', "Timur defeated the sultan near Ankara."], [1410, 'teutons', 'weak', "The Order was defeated at Grunwald."], [1415, 'france', 'weak', "Defeat at Agincourt."], [1453, 'byzantium', 'fall', "Mehmed II took Constantinople."], [1478, 'novgorod', 'fall', "Ivan III took the assembly bell to Moscow."], [1480, 'horde', 'fall', "The Stand on the Ugra: the Horde withdrew."], [1517, 'hre', 'weak', "Luther published his 95 theses: the Reformation began."], [1526, 'hungary', 'fall', "Defeat at Mohacs."], [1552, 'kazan', 'fall', "Ivan IV took Kazan."], [1569, 'poland', 'boom', "The Union of Lublin joined Poland and Lithuania."], [1571, 'venice', 'boom', "A victory of the fleet at Lepanto."], [1580, 'portugal', 'weak', "The crown of Portugal passed to the king of Spain."], [1588, 'spain', 'weak', "The Invincible Armada was lost."], [1605, 'moscow', 'weak', "The Time of Troubles began."], [1618, 'hre', 'weak', "The Thirty Years' War began."], [1709, 'sweden', 'weak', "The army of Charles XII was defeated at Poltava."], [1772, 'poland', 'weak', "The first partition of the Polish-Lithuanian Commonwealth."], [1783, 'crimea', 'fall', "The Crimean Khanate was annexed by Russia."], [1789, 'france', 'weak', "The Bastille was stormed in Paris."], [1795, 'poland', 'fall', "The third partition: the country vanished from the map."], [1809, 'sweden', 'weak', "Sweden lost Finland."], [1812, 'russia', 'boom', "Napoleon's army was driven out."], [1815, 'france', 'weak', "Defeat at Waterloo."], [1860, 'naples', 'fall', "Garibaldi entered Naples."], [1861, 'russia', 'boom', "Serfdom was abolished."], [1876, 'ottoman', 'weak', "Uprisings in the Balkans."]]
};
Object.assign(Game.prototype, {
  person(c, age, role) {
    const s = this.s, pool = s.start >= 1900 || this.year() > 1920 ? null : NAMES[CULT_OF[c] || (s.c[c] && s.c[c].cult)], k = Object.keys(ROLES);
    s.people = (s.people || 0) + 1;
    const tr = role || k[this.int(k.length)], L = pool ? pool.split(' ').filter((x) => WOMEN.has(x) === HERS.includes(tr)) : [];
    return { n: L.length ? L[this.int(L.length)] : null, no: s.people, age, tr };
  },
  who(c) { const k = this.s.c[c]; return k.r.n || (k.gov !== 'mon' && this.year() > 1900 ? `Head of state no. ${k.no || 1}` : `Ruler no. ${k.no || 1}`); },
  initPower(c, st) {
    const k = this.s.c[c];
    Object.assign(k, { st: st || 58, gov: 'mon', no: 1, guard: 0, tax: 1, feast: -9, since: this.s.turn, r: null, heir: null });
    k.r = this.person(c, 24 + this.int(24)); k.heir = this.rnd() < 0.75 ? this.person(c, 4 + this.int(16)) : null;
  },
  ruler(c, tr) { return this.s.c[c].r && this.s.c[c].r.tr === tr; },
  crown(c, r, gov) { const k = this.s.c[c]; k.r = r; k.heir = null; if (k.court) { k.court.hab = {}; k.court.tr = []; } k.no++; k.since = this.s.turn; if (gov) k.gov = gov; },
  addSt(c, v) { const k = this.s.c[c]; k.st = Math.max(0, Math.min(100, k.st + v)); },
  mood(c) {
    const k = this.s.c[c], n = this.owned(c).length, wars = this.foesOf(c).length, L = [];
    if (wars) L.push([`Wars: ${wars}`, -0.45 * Math.min(4, wars)]); else L.push(["Peace", 0.5]);
    const w = n / (this.map.k || 1) * 28 / Math.min(64, this.map.provinces.length / (this.map.k || 1));
    if (w > 5) L.push([`Large country: ${n} provinces`, -0.1 * (w - 5) - 0.0022 * w * w]);
    if (k.rise > 0 && w > 5) L.push(["The country flourishes", (0.1 * (w - 5) + 0.0022 * w * w + 0.2) * k.rise / 200]);
    if (k.res[0] <= 0) L.push(["Famine", -2]); else if (k.res[0] > 150) L.push(["Plenty of food", 0.3]);
    if (k.tax !== 1) L.push(k.tax ? ["High taxes", -0.9] : ["Low taxes", 0.7]);
    if (k.r.tr === 'just') L.push(["A just ruler", 0.6]);
    if (k.r.tr === 'harsh') L.push(["A stern ruler", -0.4]);
    if (k.r.age < 16) L.push(["The ruler is still a child", -0.6]);
    if (k.gov !== 'mon') L.push(["The people chose their own rulers", 0.35]);
    L.push(...this.lawMood(c), ...this.stateMood(c));
    if (this.lordOf(c)) L.push(["Foreign rule", -0.3]);
    if (this.work(c, 'palace')) L.push(["Palace", 0.25 * this.workEff(c, 'palace')]);
    if (this.greedy(c)) L.push(["Frequent conquests", -[0.25, 0.4, 0.6][c === this.s.me ? this.s.diff : 1] * this.greedy(c)]);
    if (this.ecoMul(c) !== 1) L.push(this.ecoMul(c) > 1 ? ["Booming economy", 0.25] : ["Economic crisis", -0.35]);
    if (this.trait(c, 'loved')) L.push(["The people love the ruler", 0.4]);
    if (this.trait(c, 'tired')) L.push(["The ruler is tired of war", -0.3]);
    { const v = this.boon(c, 'order') + 0.12 * Math.min(2, this.ownGoods(c, 'silk')); if (v) L.push(["Wonders, inventions, silk", v]); }
    if (this.great(c, 'muse')) L.push(["Poets and artists", 0.15 * Math.min(4, this.great(c, 'muse'))]);
    if (k.wonder) L.push(["Hard work on the Wonder", -0.4]);
    if (k.glory) L.push(["Pride in the Wonder", 0.6]);
    return L;
  },
  feastCost: [60, 0, 0, 35],
  feast(c) {
    const k = this.s.c[c];
    if (this.s.turn - k.feast < 6 || !this.can(c, this.feastCost)) return false;
    this.pay(c, this.feastCost); k.feast = this.s.turn; this.addSt(c, 12); return true;
  },
  guardCost(c) { return [0, 0, 0, 40 * (this.s.c[c].guard + 1)]; },
  hireGuard(c) { const k = this.s.c[c]; if (k.guard >= 3 || !this.can(c, this.guardCost(c))) return false; this.pay(c, this.guardCost(c)); k.guard++; return true; },
  dieChance(a) { return a < 50 ? 0.004 : a < 60 ? 0.014 : a < 70 ? 0.035 : a < 80 ? 0.085 : 0.2; },
  death(c, why) {
    const s = this.s, k = s.c[c], name = this.who(c), age = Math.floor(k.r.age);
    if (this.hero(c)) {
      if (s.q.some((x) => x.k === 'crown')) return;
      this.note(`${name}: end of the reign. ${why}`, true);
      s.q.push({ k: 'crown', t: `${name}, aged ${age}. ${why}`, plot: why.startsWith("A plot"), list: this.candidates(c) }); this.stop = true;
      return;
    }
    if (this.near(c)) this.note(`${k.n}: a new ruler. ${why}`);
    if (k.heir) { const h = k.heir; this.crown(c, h); this.addSt(c, h.age < 16 ? -16 : -6); } else { this.crown(c, this.person(c, 28 + this.int(20))); this.addSt(c, -22); }
  },
  candidates(c) {
    const keys = Object.keys(ROLES).sort(() => this.rnd() - 0.5).slice(0, 3), v = keys.map(() => 15 + this.int(60)), sum = v.reduce((a, b) => a + b, 0);
    const used = [this.s.c[c].r.n, this.s.c[c].heir && this.s.c[c].heir.n];
    return keys.map((t, i) => { let p = this.person(c, 26 + this.int(26), t); for (let j = 0; j < 9 && p.n && used.includes(p.n); j++) p = this.person(c, 26 + this.int(26), t); used.push(p.n); p.vote = Math.round(v[i] / sum * 100); return p; });
  },
  succeed(pick, list) {
    const me = this.s.me, k = this.s.c[me];
    if (pick === 'heir') { const h = k.heir; this.crown(me, h, 'mon'); this.addSt(me, h.age < 16 ? -14 : -4); } else if (pick === 'noble') { this.crown(me, this.person(me, 30 + this.int(20)), 'mon'); this.addSt(me, -20); } else {
      const p = list[pick], first = k.gov === 'mon'; this.crown(me, p, this.eraNow() >= 3 ? 'rep' : 'el');
      this.addSt(me, Math.round((p.vote - 33) / 2.5) - (first ? 8 : 0));
      this.note(`Elections: ${this.who(me)}, ${ROLES[p.tr][0].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}. Votes for: ${p.vote}%.`);
    }
    this.note(`New government: ${this.who(me)}.`);
  },
  near(c) { const me = this.s.me; return this.owned(c).some((p) => this.P[p].adj.some((q) => this.s.prov[q].o === me)); },
  plotCost: [0, 0, 0, 70],
  plot(b) {
    const me = this.s.me, k = this.s.c[b];
    if (this.askedNow(b, 'k') || !this.can(me, this.plotCost)) return null;
    this.s.asked[b + 'k'] = this.s.turn; this.pay(me, this.plotCost);
    if (this.rnd() < 0.4 + (this.adviser(me, 'spy') ? 0.12 : 0) - (this.ruler(b, 'guard') ? 0.2 : 0)) { this.death(b, "A plot in the palace."); this.addSt(b, -22); return true; }
    this.addSt(me, -4); if (!this.atWar(me, b)) { delete this.s.pact[this.key(me, b)]; if (this.bound(me, b)) { delete this.s.ally[this.key(me, b)]; delete this.s.lord[b]; delete this.s.lord[me]; } this.declare(b, me); }
    return false;
  },
  demand(b) {
    const me = this.s.me;
    if (this.askedNow(b, 'd') || !this.atWar(me, b)) return null;
    this.s.asked[b + 'd'] = this.s.turn;
    const r = this.power(me) / Math.max(1, this.power(b));
    if (this.rnd() < Math.min(0.75, (r - 1.8) * 0.25) + (this.s.c[b].st < 30 ? 0.2 : 0)) { this.surrender(b, me); return true; }
    return false;
  },
  surrender(b, c) {
    const all = this.owned(b), n = this.s.c[b].n, part = all.length > 3;  if (c === this.s.me) this.gave = { n, part };
    const near = (p) => (this.P[p].adj.some((q) => this.s.prov[q].o === c) ? 0 : 1);
    const L = part ? all.filter((p) => p !== this.s.c[b].cap).sort((x, y) => near(x) - near(y)).slice(0, Math.floor(all.length / 2)) : all;
    for (const p of L) { const x = this.s.prov[p]; x.f = this.s.turn + 20; this.own = null; x.o = c; x.a = [0, 0, 0]; x.t = [1, 0, 0]; x.q = null; x.r = 99; x.u = 60; delete x.g; }
    this.note(`${n}: surrender. ${part ? "Half of the lands" : "Lands"} now ruled by: ${this.s.c[c].n}.`, c === this.s.me || this.map.provinces.some((p) => L.includes(p.id) && p.adj.some((q) => this.s.prov[q].o === this.s.me)));
    if (part) { delete this.s.war[this.key(b, c)]; this.s.pact[this.key(b, c)] = this.s.turn + 12; } else this.wipe(b);
  },
  wipe(b) { this.untie(b); for (const o of this.s.order) { delete this.s.war[this.key(o, b)]; delete this.s.trade[this.key(o, b)]; } },
  unrest(p) {
    const x = this.s.prov[p], k = this.s.c[x.o];
    if (!k) return 0;
    let d = (46 - k.st) * 0.13 - 1.1 - Math.min(3, this.sum(this.troops(p)) * 0.22) * (k.r.tr === 'harsh' ? 1.6 : 1);
    if (x.f > this.s.turn) d += [0.5, 0.8, 1.1][x.o === this.s.me ? this.s.diff : 1];
    d += this.faithAnger(p);
    if (k.cap === p) d -= 1.5; else { const a = this.P[p], b = this.P[k.cap]; d += Math.min(1.6, Math.max(0, Math.hypot(a.x - b.x, a.y - b.y) / 1000 * 4 - 0.8)); }
    return d;
  },
  breakAway(p, from, army) {
    const s = this.s, x = s.prov[p], kin = x.was && x.was !== from && x.back > s.turn && s.c[x.was] && this.owned(x.was).length ? x.was : null, mate = kin || this.P[p].adj.map((q) => s.prov[q].o).find((o) => o && o !== from && s.c[o].reb === from && s.turn - s.c[o].since0 < 16);
    let id = mate;
    if (!id) {
      id = 'r_' + p;
      if (s.order.includes(id) && this.owned(id).length) id = 'r2_' + p;
      if (!s.order.includes(id)) s.order.push(id); else this.wipe(id);
      this.own = null;
      const tr = Object.keys(RULES.TRAIT)[this.int(5)];
      s.c[id] = { n: this.freeName(p), tr, cap: p, txt: `The country appeared after an uprising. ${ad(this.year())}.`, color: this.paint(this.alive().map((o) => s.c[o].color)), reg: s.c[from].reg, res: [90, 70, 40, 50], tech: { ...s.c[from].tech }, study: null, wonder: 0, reb: from, since0: s.turn, cult: CULT_OF[from] || s.c[from].cult };
      this.initPower(id, 66); this.giveFaith(id);
    }
    this.own = null; x.o = id; x.a = army; x.t = [0, 0, 0]; x.q = null; x.u = 0; delete x.g;
    if (s.c[from].cap === p) { const rest = this.owned(from); if (rest.length) s.c[from].cap = rest[0]; s.c[from].wonder = 0; }
    if (!this.owned(from).length) this.wipe(from); else if (this.rnd() < 0.5 || mate) { if (!mate) s.pact[this.key(id, from)] = s.turn + 24; } else { delete s.ally[this.key(id, from)]; s.war[this.key(id, from)] = s.turn + 1; }
    return id;
  },
  freeName(p) { const n = this.P[p].name; return this.alive().some((c) => this.s.c[c].n === n) ? "Free land: " + n : n; },
  revolt(p) {
    const s = this.s, x = s.prov[p], c = x.o, k = s.c[c], mine = this.hero(c), d = this.troops(p);
    const n = 5 + this.int(5) + Math.round((60 - Math.min(60, k.st)) / 8), army = [Math.ceil(n * 0.6), Math.floor(n * 0.3), Math.floor(n * 0.1)];
    const r = this.strength(army, d) * (0.85 + this.rnd() * 0.3) / Math.max(0.1, this.strength(d, army));
    if (this.sum(d) && r < 1) {
      const left = d.map((v) => Math.round(v * (1 - Math.pow(r, 1.4) * 0.8))); x.a = left; x.t = [0, 0, 0]; x.u = 45;
      if (mine) this.note(`${this.P[p].name}: uprising put down. Losses: ${this.sum(d) - this.sum(left)}.`, true, p);
      return;
    }
    const id = this.breakAway(p, c, army);
    this.addSt(c, -5);
    this.note(mine ? `Uprising! ${this.P[p].name} breaks away. New rulers: ${s.c[id].n}.` : `${k.n}: uprising, the province ${this.P[p].name} broke away.`, mine, p);
  },
  revolution(c) {
    const s = this.s, k = s.c[c];
    if (this.hero(c)) { if (!s.q.some((x) => x.k === 'rev')) { s.q.push({ k: 'rev', list: this.candidates(c) }); this.stop = true; } return; }
    this.note(`${k.n}: revolution! The country is splitting.`, this.near(c));
    this.splitOff(c, 0.5); this.crown(c, this.person(c, 30 + this.int(15)), this.eraNow() >= 3 ? 'rep' : 'el'); k.st = 52;
  },
  splitOff(c, share) {
    const k = this.s.c[c], L = this.owned(c).filter((p) => p !== k.cap).sort((a, b) => (this.s.prov[b].u || 0) - (this.s.prov[a].u || 0)).slice(0, Math.floor(this.owned(c).length * share));
    for (const p of L) this.breakAway(p, c, [3 + this.int(3), 2, 1]);
    return L.length;
  },
  revChoose(pick, list) {
    const s = this.s, me = s.me, k = s.c[me];
    if (pick === 'old') { const n = this.splitOff(me, 0.5); this.addSt(me, 38 - k.st); this.note(`Revolution: the capital held, provinces lost: ${n}.`, true); return; }
    this.crown(me, list[pick], this.eraNow() >= 3 ? 'rep' : 'el'); k.st = 58; k.guard = 0;
    k.res = k.res.map((v) => Math.floor(v / 2));
    for (const p of this.owned(me)) { const x = s.prov[p]; x.a = x.a.map((v) => Math.ceil(v * 0.6)); x.u = 10; }
    this.note(`The revolution won. New leader: ${this.who(me)}.`, true);
  },
  tidy() {
    const s = this.s, dead = s.order.filter((c) => c.startsWith('r') && c.includes('_') && !this.owned(c).length);
    for (const c of dead) { this.wipe(c); delete s.c[c]; }
    s.order = s.order.filter((c) => s.c[c]); this.own = null;
    for (const k in s.pact) if (s.pact[k] <= s.turn) delete s.pact[k];
    for (const k in s.asked) if (s.asked[k] < s.turn) delete s.asked[k];
  },
  powerTurn() {
    const s = this.s;
    if (s.turn % 40 === 0) this.tidy();
    this.telling = 1; this.history(); this.telling = 0;
    for (const c of this.alive()) {
      const k = s.c[c], mine = this.hero(c);
      k.st = Math.max(0, Math.min(100, k.st + this.mood(c).reduce((a, x) => a + x[1], 0) + (55 - k.st) * 0.045));
      k.r.age += 0.5; if (k.heir) k.heir.age += 0.5;
      if (!k.heir && k.gov === 'mon' && k.r.age > 20 && k.r.age < 58 && this.rnd() < 0.09) { k.heir = this.person(c, 0); if (mine) this.note(`An heir is born${k.heir.n ? ': ' + k.heir.n : ''}.`, true); }
      if (this.rnd() < this.dieChance(k.r.age) && !(mine && s.turn < (s.easy ? 40 : 16))) this.death(c, "Natural death.");
      else if (mine) this.enemyPlot();
      if (!mine && k.st < 40 && this.rnd() < 0.15) this.addSt(c, 7);
      if (k.st < 12 && this.owned(c).length > 1 && this.rnd() < 0.14) this.revolution(c);
    }
    for (const p in s.prov) {
      const x = s.prov[p]; if (!x.o) { x.u = 0; continue; }
      x.u = Math.max(0, Math.min(100, (x.u || 0) + this.unrest(p)));
      if (x.u >= 100) this.revolt(p);
      else if (this.hero(x.o) && x.u >= 70 && x.u - this.unrest(p) < 70) this.note(`${this.P[p].name}: people are unhappy, an uprising is near.`, true, p);
    }
    for (const c of s.order) if (s.c[c].rise > 0) s.c[c].rise--;
    const y = this.year() - s.start;
    if (!s.watch && s.turn % 2 === 1 && [49, 99, 199, 299, 499, 699, 999].includes(y)) this.note(`Your country has lasted ${y + 1} years!`, 2);
  },
  enemyPlot() {
    const s = this.s, me = s.me, k = s.c[me];
    const foes = this.foesOf(me);
    if (s.turn < 16 || !foes.length || this.rnd() > 0.012 * Math.min(4, foes.length) * [0.5, 1, 1.5][s.diff]) return;
    const o = foes[this.int(foes.length)], safe = 0.35 + 0.17 * k.guard + (this.adviser(me, 'spy') ? 0.2 : 0) + (k.r.tr === 'guard' ? 0.2 : 0);
    if (this.rnd() < safe) this.note(`A plot was uncovered! The assassins were sent by: ${s.c[o].n}.`, true);
    else { this.addSt(me, -8); this.death(me, `A plot. Behind it: ${s.c[o].n}.`); }
  },
  history() {
    const s = this.s, y = this.year();
    if (s.turn % 2 || s.list) return;
    HIST[s.map].forEach((e, i) => {
      if (e[0] !== y || s.came['h' + i]) return;
      s.came['h' + i] = 1;
      const L = e[2] === 'note' ? [1] : e[1] === '*' ? this.alive() : e[1] === '*eu' ? this.alive().filter((c) => s.c[c].reg === 'eu') : [e[1]].filter((c) => s.order.includes(c) && this.owned(c).length);
      if (!L.length) return;
  this.note(`${e[1][0] === '*' ? '' : s.c[e[1]].n + '. '}${e[3]}`, e[1][0] === '*' || this.loud(s.c[e[1]].cap), e[1][0] === '*' ? null : s.c[e[1]].cap);
      if (e[2] === 'note') return;
      if (e[0] === 1348) for (const c of L.slice(0, 3)) this.outbreak(s.c[c].cap);
      if (e[0] === 1520) this.outbreak(s.c[e[1]].cap);
      for (const c of L) {
        const mine = this.hero(c), cut = e[2] === 'fall' ? 0.45 : e[2] === 'weak' ? 0.75 : 1.25;
        for (const p of this.owned(c)) s.prov[p].a = s.prov[p].a.map((v) => (cut > 1 ? Math.ceil(v * cut) : Math.floor(v * (mine ? (cut + 1) / 2 : cut))));
        this.addSt(c, e[2] === 'boom' ? 20 : e[2] === 'weak' ? -18 : mine ? -28 : -45);
        if (e[2] === 'boom') for (let r = 0; r < 4; r++) this.give(c, r, 60);
        if (e[2] === 'fall' && !mine) this.splitOff(c, 0.6);
        if (e[2] === 'fall' && !mine && this.owned(c).length === 1) { const p = s.c[c].cap; this.breakAway(p, c, [4, 2, 1]); }
      }
    });
  }
});
