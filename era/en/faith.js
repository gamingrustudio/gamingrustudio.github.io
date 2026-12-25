/* English version of faith.js. Built by a script: edit the Russian file instead. */
const FAITH = {
  cath: "Catholicism", orth: "Orthodox and Eastern Churches", prot: "Protestantism", isl: "Islam", hind: "Hinduism",
  budd: "Buddhism", conf: "Confucianism", shin: "Shinto and Buddhism", trad: "Traditional beliefs"
};
const STATE_FAITH = {};
{
  const put = (f, ids) => ids.split(' ').forEach((c) => { STATE_FAITH[c] = [[0, f]]; });
  put('cath', 'hre france england denmark norway sweden poland hungary leon castile aragon naples portugal spain scotland bohemia teutons venice papal austria norman italy norse newspain peru granada brazil kongo argentina colombia mexico guarani');
  put('orth', 'byzantium rus bulgaria novgorod moscow serbia galicia russia rusam ethiopia makuria');
  put('prot', 'britain prussia saxony neth usa hbc cape guiana germany');
  put('isl', 'cordoba volgabul ghazni qarakhan buyid fatimid zirid gao kanem swahili ottoman mamluk ilkhan delhi mali marinid hafsid zayyanid kazan crimea oghuz uzbek timurid kazakh moghul lodi malacca bengal songhai morocco bornu adal bukhara durrani persia mughal khiva sennar darfur oman timur');
  put('hind', 'chola pandya majapahit vijay maratha khmer');
  put('budd', 'pala srivijaya liao goryeo sukhothai ayutthaya burma yuan dzungar');
  put('conf', 'song ming qing jin joseon viet');
  put('shin', 'japan');
  const later = { england: [1534, 'prot'], sweden: [1527, 'prot'], denmark: [1536, 'prot'], scotland: [1560, 'prot'], khmer: [1290, 'budd'], horde: [1313, 'isl'], chagatai: [1330, 'isl'], lithuania: [1387, 'cath'], mongol: [1578, 'budd'] };
  for (const c in later) (STATE_FAITH[c] = STATE_FAITH[c] || [[0, 'trad']]).push(later[c]);
}
const LAND_FAITH = {};
{
  const put = (list, ids) => ids.split(' ').forEach((p) => { LAND_FAITH[p] = list; });
  put([[0, 'cath']], 'ireland portugal castile aragon aquitaine france burgundy bavaria bohemia austria lombardy rome naples sicily sardinia poland hungary croatia');
  put([[0, 'cath'], [1560, 'prot']], 'iceland scotland england norway sweden denmark neth saxony');
  put([[0, 'trad'], [1200, 'cath'], [1560, 'prot']], 'finland baltic prussia');
  put([[0, 'isl'], [1250, 'cath']], 'andalus');
  put([[0, 'trad'], [1387, 'cath']], 'lithuania');
  put([[0, 'orth']], 'serbia greece thrace wallachia galicia kiev novgorod pomor moscow caucasus ethiopia');
  put([[0, 'orth'], [1200, 'isl']], 'anatolia');
  put([[0, 'orth'], [1400, 'isl']], 'nubia');
  put([[0, 'isl']], 'volga levant iraq arabia yemen persia khorasan khwarezm sogdia ghazni semirech tarim morocco algeria ifriqiya tripoli egypt wsahara sahara somali songhai kanem swahili');
  put([[0, 'trad'], [1320, 'isl']], 'don crimea nogai ncaucasus steppe hausa');
  put([[0, 'trad'], [1080, 'isl']], 'senegal ghana mali');
  put([[0, 'trad'], [1600, 'isl']], 'darfur sulawesi');
  put([[0, 'hind']], 'ganges gujarat deccan tamil');
  put([[0, 'hind'], [1350, 'isl']], 'punjab bengal');
  put([[0, 'hind'], [1290, 'budd']], 'khmer');
  put([[0, 'hind'], [1500, 'isl']], 'java');
  put([[0, 'budd'], [1400, 'isl']], 'malaya sumatra');
  put([[0, 'budd']], 'ceylon burma siam tibet');
  put([[0, 'budd'], [1392, 'conf']], 'korea');
  put([[0, 'conf']], 'gansu nchina cchina sichuan schina viet');
  put([[0, 'shin']], 'japan');
  put([[0, 'trad'], [1578, 'budd']], 'mongolia');
  put([[0, 'trad'], [1570, 'cath']], 'philippines');
  put([[0, 'trad'], [1491, 'cath']], 'kongo');
}
const faithAt = (list, year) => (list || [[0, 'trad']]).filter((x) => x[0] <= year).pop()[1];
const LAWS = {
  land: { n: "Peasants", o: ["Bound to the land", "Pay rent", "Free"], t: ["Food +20%, but order falls", "Normal order", "Gold +8%, order grows, food −8%"] },
  army: { n: "Army", o: ["Militia", "Recruitment", "Mass draft"], t: ["Cheaper upkeep, but 2 fewer recruits", "Normal order", "4 more recruits, but order falls"] },
  trade: { n: "Trade", o: ["Close the borders", "Customs duties", "Free"], t: ["Wood and stone +12%, treaties give +2 gold", "Each treaty gives +5 gold", "Each treaty gives +9 gold, wood and stone −8%"] },
  faith: { n: "Religion", o: ["Freedom of religion", "As it is", "One religion"], t: ["Nobody rebels over religion, the nobles grumble", "People of other religions rebel more often", "In time all will take the state religion, but revolts are stronger"] },
  school: { n: "Schools", o: ["Only for nobles", "In cities", "For everyone"], t: ["The nobles are pleased, but research takes 2 turns longer", "Normal order", "Research is 2 turns faster, gold −8%"] }
};
const REFORM_WAIT = 10;
Object.assign(Game.prototype, {
  law(c, k) { const l = this.s.c[c].law; return l && l[k] !== undefined ? l[k] : 1; },
  reformCost(c) { return [0, 0, 0, Math.round(50 + 6 * this.size(c))]; },
  reformWait(c) { const k = this.s.c[c]; return Math.max(0, (k.lawAt || -99) + REFORM_WAIT - (this.trait(c, 'wise') ? 4 : 0) - this.s.turn); },
  reform(c, k, v) {
    const x = this.s.c[c];
    if (!LAWS[k] || v === this.law(c, k) || this.reformWait(c) || !this.can(c, this.reformCost(c))) return false;
    this.pay(c, this.reformCost(c)); x.law = x.law || {}; x.law[k] = v; x.lawAt = this.s.turn; this.habit(c, 'wise', 1); this.addSt(c, -6);
    if (this.hero(c)) this.note(`Reform. ${LAWS[k].n}: ${LAWS[k].o[v].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}.`);
    return true;
  },
  lawMood(c) {
    const L = [], land = this.law(c, 'land'), f = this.law(c, 'faith');
    if (land !== 1) L.push(land ? ["Law: peasants are free", 0.35] : ["Law: peasants are not free", -0.5]);
    if (this.law(c, 'army') === 2) L.push(["Law: mass draft", -0.5]);
    if (this.law(c, 'school') === 0) L.push(["Law: schools for nobles", 0.2]);
    if (f === 0) L.push(["Law: freedom of religion", -0.2]);
    return L;
  },
  faithOf(c) { return this.s.c[c].rel; },
  strangers(c) { const r = this.faithOf(c); return r === 'sec' ? 0 : this.owned(c).filter((p) => this.s.prov[p].rel !== r).length; },
  faithAnger(p) {
    const x = this.s.prov[p];
    return x.o && this.faithOf(x.o) !== 'sec' && x.rel !== this.faithOf(x.o) ? [0, 0.35, 0.9][this.law(x.o, 'faith')] : 0;
  },
  faithTurn() {
    const s = this.s, y = this.year();
    for (const p in s.prov) {
      const x = s.prov[p];
      if (!x.o || this.law(x.o, 'faith') !== 2 || x.rel === this.faithOf(x.o) || this.faithOf(x.o) === 'sec' || this.rnd() > 0.025) continue;
      x.rel = this.faithOf(x.o); if (this.hero(x.o)) this.note(`${this.P[p].name}: the people took the state religion.`, 2, p);
    }
    if (s.turn % 2) return;
    if (y >= 1000) for (const c of this.alive()) {
      const next = (STATE_FAITH[c] || []).find((x) => x[0] === y);
      if (!next || next[1] === this.faithOf(c)) continue;
      if (this.hero(c)) { s.q.push({ k: 'faith', to: next[1] }); this.stop = true; } else this.newFaith(c, next[1]);
    }
  },
  newFaith(c, to) {
    const old = this.faithOf(c); this.s.c[c].rel = to;
    for (const p of this.owned(c)) if (this.s.prov[p].rel === old && (p === this.s.c[c].cap || this.rnd() < 0.5)) this.s.prov[p].rel = to;
    this.addSt(c, -10); this.note(`${this.s.c[c].n}: the country changed its religion. Now it is ${FAITH[to]}.`, this.hero(c) || this.near(c));
  }
});
