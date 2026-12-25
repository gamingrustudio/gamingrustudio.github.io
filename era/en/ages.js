/* English version of ages.js. Built by a script: edit the Russian file instead. */
const ad = (y) => (y > 0 ? `${y}` : `${1 - y} BC`);
const inner = (y) => (y < 0 ? y + 1 : y);
const yearTag = (y) => (y > 0 ? `${y}` : `${1 - y} BC`);
STARTS.forEach((S) => { S.y = inner(S.y); S.end = inner(S.end); });
const PRE = { land: ['irrig', 'coins'], arms: ['bronze', 'iron'], mind: ['write', 'alpha'], sea: ['sails', 'trirem'] };
const POST = { land: ['electr', 'green'], arms: ['motor', 'radar'], mind: ['antib', 'comp', 'net'], sea: ['subm', 'contain'] };
Object.assign(INV, {
  irrig: { n: "Field canals", y: -5499, b: { food: 0.06 }, t: "food +6%" }, coins: { n: "Coins", y: -599, b: { gold: 0.07 }, t: "gold +7%" },
  bronze: { n: "Bronze", y: -3299, b: { att: 0.05 }, t: "attack +5%" }, iron: { n: "Iron", y: -1199, b: { att: 0.06, craft: 0.04 }, t: "attack +6%, wood and stone +4%" },
  write: { n: "Writing", y: -3199, b: { study: 1 }, t: "research one turn faster" }, alpha: { n: "Alphabet", y: -1049, b: { order: 0.15, like: 4 }, t: "order grows, relations +4" },
  sails: { n: "Sail", y: -3199, b: { trade: 1 }, t: "each trade treaty +1 gold" }, trirem: { n: "Trireme", y: -599, b: { ship: 2 }, t: "much stronger ships" },
  electr: { n: "Electricity", y: 1882, b: { gold: 0.08, craft: 0.06 }, t: "gold +8%, wood and stone +6%" }, green: { n: "Green revolution", y: 1965, b: { food: 0.2 }, t: "food +20%" },
  motor: { n: "Engines and armour", y: 1916, b: { att: 0.08 }, t: "attack +8%" }, radar: { n: "Radar", y: 1935, b: { def: 0.08 }, t: "defence +8%" },
  antib: { n: "Antibiotics", y: 1941, b: { heal: 0.15, order: 0.15 }, t: "diseases are harmless, order grows" }, comp: { n: "Computer", y: 1951, b: { study: 1, gold: 0.05 }, t: "research is one turn faster, gold +5%" }, net: { n: "Internet", y: 1991, b: { like: 8, gold: 0.05 }, t: "relations +8, gold +5%" },
  subm: { n: "Submarine", y: 1900, b: { ship: 3 }, t: "much stronger ships" }, contain: { n: "Shipping container", y: 1956, b: { trade: 3 }, t: "each trade treaty +3 gold" }
});
const OLD_Y = { field: 780, bow: -399, paper: 105, rudder: 100 };
const ANCIENT = {
  henge: { n: "Stonehenge", y: -2499, p: 'england', b: { order: 0.2 }, t: "order grows" }, giza: { n: "Pyramids of Giza", y: -2559, p: 'egypt', b: { like: 6 }, t: "relations +6" },
  zigg: { n: "Ziggurat of Ur", y: -2099, p: 'iraq', b: { order: 0.3 }, t: "order grows" }, parth: { n: "Parthenon", y: -446, p: 'greece', b: { study: 1 }, t: "research one turn faster" },
  gwall: { n: "Great Wall", y: -220, p: 'gansu', b: { def: 0.08 }, t: "defence +8%" }, colis: { n: "Colosseum", y: 80, p: 'rome', b: { order: 0.3 }, t: "order grows" },
  sunpyr: { n: "Pyramid of the Sun", y: 200, p: 'tula', b: { food: 0.05 }, t: "food +5%" }, sofia: { n: "Hagia Sophia", y: 537, p: 'thrace', b: { order: 0.2, gold: 0.04 }, t: "order grows, gold +4%" }, borob: { n: "Borobudur", y: 800, p: 'java', b: { like: 6 }, t: "relations +6" }
};
const MODERN = {
  panama: { n: "Panama Canal", y: 1914, p: 'central', b: { trade: 4 }, t: "each trade treaty +4 gold" }, opera: { n: "Sydney Opera House", y: 1973, p: 'eora', b: { gold: 0.05, like: 4 }, t: "gold +5%, relations +4" },
  iss: { n: "Space station", y: 1998, p: '-', b: { study: 1, like: 6 }, t: "research is one turn faster, relations +6" }
};
Object.assign(WONDERS, ANCIENT, MODERN);
Object.assign(GOODS.silk.at, { sogdia: 100, persia: 500, bengal: 0, thrace: 552, andalus: 850 });
Object.assign(FAITH, { chr: "Christianity", zoro: "Zoroastrianism", sec: "Free choice of religion" });
const LAND_OLD = {};
{
  const put = (list, ids) => ids.split(' ').forEach((p) => { LAND_OLD[p] = [[-9999, 'trad'], ...list]; });
  put([[380, 'chr']], 'rome lombardy naples sicily sardinia france aquitaine burgundy castile aragon portugal greece thrace anatolia ifriqiya');
  put([[380, 'chr'], [900, 'isl']], 'andalus'); put([[380, 'chr'], [900, 'isl']], 'levant egypt'); put([[380, 'chr'], [850, 'isl']], 'tripoli algeria morocco iraq');
  put([[450, 'chr']], 'ireland neth'); put([[340, 'chr']], 'ethiopia'); put([[320, 'chr']], 'caucasus'); put([[600, 'chr']], 'nubia england'); put([[750, 'chr']], 'saxony bavaria austria scotland'); put([[865, 'chr']], 'serbia wallachia croatia bohemia');
  put([[966, 'chr']], 'poland denmark hungary'); put([[988, 'chr']], 'kiev novgorod');
  put([[-549, 'zoro'], [850, 'isl']], 'persia khorasan'); put([[-499, 'zoro'], [800, 'isl']], 'sogdia khwarezm'); put([[632, 'isl']], 'arabia yemen');
  put([[-499, 'hind'], [-249, 'budd'], [400, 'hind']], 'ganges'); put([[-499, 'hind']], 'punjab gujarat deccan tamil'); put([[-499, 'hind'], [700, 'budd']], 'bengal'); put([[-249, 'budd']], 'ceylon'); put([[100, 'budd']], 'tarim'); put([[500, 'budd']], 'burma'); put([[600, 'budd']], 'siam sumatra malaya'); put([[400, 'hind']], 'khmer java'); put([[640, 'budd']], 'tibet');
  put([[-135, 'conf']], 'nchina cchina sichuan gansu'); put([[200, 'conf']], 'schina viet'); put([[528, 'budd']], 'korea'); put([[552, 'shin']], 'japan');
}
const STATE_OLD = { caliph: 'isl', abbasid: 'isl', emirate: 'isl', idrisid: 'isl', rustamid: 'isl', aghlab: 'isl', sasan: 'zoro', parthia: 'zoro', kushan: 'budd', armenia: 'chr', iberiak: 'chr' };
const SECULAR = 'usa0 usa ussr prc roc chinar turkey india yugo mexico france uruguayr cuba gdr czecho'.split(' ');
{
  const later = (f, ids) => ids.split(' ').forEach((c) => { if (!STATE_FAITH[c]) STATE_FAITH[c] = [[-9999, f]]; });
  later('cath', 'latin sicilyk swordb burgdy milan laplata chilecap italyn savoy warsaw venezuela ecuador perur bolivia chiler paraguay centralam congofree polandr lithuan austriar hungaryr irishfs philipp bavariak rhine');
  later('prot', 'canada australia nzealand safrica buren csa finlandr balticr frg icelandr'); later('orth', 'vladimir kievp georgia kartli wallach romania greecek');
  later('isl', 'rum almohad khorezms ghurid ayyubid gujsul bahmani qara uzbekn khanyar deccans johor aceh mataram makassar brunei ajuran kano timbuktu saudi yemeni egyptp sokoto tunis afghan kokand zanzibar toucoul rashidi egyptk iraqk pakistan indones levantst');
  later('hind', 'sena yadava chaul mysore nayak'); later('budd', 'xixia pagan polonn ava kotte kandy tibetg tibetk siam mongolb ceylonr burmau'); later('conf', 'nguyen tayson koreae koreas'); later('sec', 'taiping');
}
Object.assign(NAMES, {
  egy: "Amenemhat Nefret Senusret Meritamun Ahmose Renpet Khufer", mes: "Ilushuma Shammuramat Nabu Belit Sinmubal Erishti Attar", punic: "Hamilcar Arisat Bomilcar Sophonisba Mago Elissa", rom: "Lucius Cornelia Marcus Livia Gaius Julia Quintus Publius", kelt: "Brennus Boudica Connall Finola Cassivel Eithne", germ: "Adalric Freda Theodoric Gisela Alaric Amalasuntha Wulfila",
  kush: "Taharqa Amanirenas Aspelta Shanakdakhete Natakamani", kush2: "Kanishka Nana Huvishka Ardoksho Vasudeva", arm: "Artashes Satenik Tigran Ashkhen Trdat", geo: "Vakhtang Rusudan Pharnavaz Tamar Mirian", tib: "Tride Drokma Songtsen Pema Namri", hun: "Lajos Katalin Andras Ilona Istvan"
});
"Nefret Meritamun Renpet Shammuramat Belit Erishti Arisat Sophonisba Elissa Cornelia Livia Julia Boudica Finola Eithne Freda Amalasuntha Amanirenas Shanakdakhete Nana Ardoksho Satenik Ashkhen Rusudan Tamar Drokma Pema".split(' ').forEach((n) => WOMEN.add(n));
for (const id in FOLK) if (FOLK[id].cult && !CULT_OF[id]) CULT_OF[id] = { hun: 'hung' }[FOLK[id].cult] || FOLK[id].cult;
const GOV_AT = [
  [-600, 100, 'el', 'rome hellas carthage etrusc magna'], [1100, 1799, 'el', 'novgorod venice papal neth poland'],
  [1780, 9999, 'rep', 'usa0 usa csa mexico colombia venezuela ecuador perur bolivia chiler argentina uruguayr paraguay centralam cuba buren'],
  [1890, 9999, 'rep', 'france brazil'], [1911, 9999, 'rep', 'portugal chinar'], [1919, 1932, 'rep', 'germany'], [1918, 9999, 'rep', 'turkey ussr polandr finlandr balticr lithuan austriar czecho frg gdr india pakistan indones philipp koreas prc roc icelandr levantst burmau'], [1924, 9999, 'rep', 'greecek mongolb'], [1933, 9999, 'rep', 'germany spain'], [1945, 9999, 'rep', 'yugo hungaryr romania italy']
];
const COME_NEW = `
-1650|as|hittite|w|anatolia|A Hittite king united Anatolia and made Hattusa his capital.|18
-1600|as|shang|w|nchina|The Shang dynasty won power on the Yellow River.|18
-1046|as|zhou=Zhou|b|nchina|The Zhou army defeated Shang in the Battle of Muye.|22
-911|as|assyria=Assyria|w|iraq|Assyria gathers an army again and begins its campaigns.|26
-336|eu|macedon|w|greece|Alexander, twenty years old, became king in Macedon.|34
-321|as|maurya|b|ganges|Chandragupta founded the Maurya Empire.|26
-247|as|parthia|w|khorasan|The Parthians broke away from the Seleucids.|20
-221|as|qin|w|gansu|Qin defeated the last of the kingdoms of China.|40
-202|as|han|b|nchina|Liu Bang, a peasant's son, founded the Han dynasty.|34
220|as|wei|w|nchina|Han fell, and the age of the Three Kingdoms began.|24
224|as|sasan|w|persia|Ardashir defeated the Parthians and founded the Sasanian Empire.|30
320|as|gupta|b|ganges|The rule of the Guptas began.|24
370|eu|huns=Huns|w|don|The Huns came from the east, and the peoples of Europe began to move.|40
486|eu|franks|w|france|Clovis took the last Roman lands in Gaul.|24
552|as|turks=Turkic Khaganate|w|mongolia|The Turks defeated the Rouran.|34
568|eu|lombards|w|lombardy|The Lombards crossed the Alps.|20
581|as|sui=Sui|b|nchina|Yang Jian founded the Sui dynasty and will soon unite China.|34
618|as|tang|t|nchina|The Tang era began.|34
650|eu|khazar|t|nogai|The Khazars became masters of the Lower Volga.|22
661|as|caliph=Umayyad Caliphate|w|levant|Muawiya became caliph. Damascus became the capital.|34
750|as|abbasid|b|iraq|The Abbasids took power. Soon they will build Baghdad.|30
882|eu|rus=Rus|t|kiev|Oleg, according to the chronicle, took Kyiv.|24
911|eu|norman=Normans|w|france|Rollo's Vikings were given land on the lower Seine.|14
960|as|song|b|nchina|General Zhao Kuangyin founded the Song dynasty.|34
969|af|fatimid=Fatimids|t|egypt|The Fatimids took Egypt and founded Cairo.|26
1867|na|canada|t|dawn|Canada became a dominion.|18
1901|oc|australia|f|eora|The Australian colonies joined in one union.|18
1910|af|safrica|t|cape|The Union of South Africa was created.|18
1911|as|mongolb|w|mongolia|Mongolia declared independence.|12
1912|as|chinar|b|cchina|China became a republic.|30
1917|eu|finlandr|d|finland|Finland declared independence.|14
1918|eu|polandr|w|poland|Poland returned to the map.|22
1918|eu|czecho|b|bohemia|Czechoslovakia was proclaimed.|16
1922|eu|ussr|b|moscow|The Soviet Union was created.|46
1923|eu|turkey|b|anatolia|Turkey became a republic.|24
1945|as|indones|t|java|Indonesia declared independence.|22
1946|as|philipp|t|philippines|The Philippines became independent.|16
1947|as|india|b|ganges|India became independent.|36
1947|as|pakistan|w|punjab|Pakistan was created.|22
1949|as|prc|b|nchina|The People's Republic of China was proclaimed.|44
1956|af|sudanr=Sudan|f|nubia|Sudan became independent.|14
1957|af|ghanar=Ghana|t|gold|Ghana became independent, one of the first in Africa south of the Sahara.|14
1960|af|nigeria=Nigeria|t|benin|1960 is called the Year of Africa: 17 countries became independent.|18
1960|af|congor=Congo|t|kongo|Congo became independent.|16
1960|af|malir=Mali|t|mali|Mali became independent.|12
1960|af|madagr=Madagascar|f|madagascar|Madagascar became independent.|12
1961|af|tanzania=Tanzania|f|swahili|Tanganyika became independent and three years later united with Zanzibar.|14
1962|af|algeriar=Algeria|w|algeria|Algeria became independent after a long war.|18
1975|af|angolar=Angola|w|angola|Angola became independent.|14
1980|af|zimbabr=Zimbabwe|b|zimbabwe|The country took the name of an ancient stone city.|12
1991|as|kazakr=Kazakhstan|b|steppe|Kazakhstan became independent.|18
1991|eu|ukraine=Ukraine|f|kiev|Ukraine became independent.|22`.trim().split('\n').map((l) => { const [y, r, i, tr, p, t, w] = l.split('|'), [id, n] = i.split('='); return [inner(+y), id, n || PEOPLE(id).n, tr, p, t, +w, r]; });
for (const e of COME_NEW) for (const m of [e[7], 'world']) COMING[m].push([...e.slice(0, 7), 1]);
const HIST_NEW = `
-4000|as|*|note|Uruk, one of the first cities in the world, grew in the south of Mesopotamia.
-3500|as|*|note|Somewhere between Mesopotamia and the steppe the first wheeled carts appeared.
-3200|as|sumer|boom|The scribes of Uruk draw the first signs of writing on clay.
-2686|af|egypt|boom|The Old Kingdom begins. The first pyramid will soon be built here.
-2560|af|egypt|boom|The Great Pyramid is built.
-1650|af|egypt|weak|Hyksos newcomers took the north of the country.
-1628|eu|minoan|weak|The volcano on Santorini erupted. Scientists are still working out the exact year.
-1550|af|egypt|boom|The Hyksos are driven out, and the New Kingdom begins.
-1595|as|babylon|weak|The Hittites suddenly attacked Babylon.
-1450|eu|minoan|fall|The palaces of Crete are destroyed.
-1259|af|egypt|boom|Ramesses II and the Hittites made peace. Its text has survived to our day.
-1180|as|hittite|fall|Hattusa is abandoned. Kingdoms are falling all around the Mediterranean.
-1177|af|egypt|weak|The Sea Peoples attacked the Nile Delta.
-1100|eu|mycenae|fall|The Mycenaean palaces are empty.
-479|eu|hellas|boom|The Greeks defeated the Persians at Plataea.
-479|as|persia0|weak|The campaign against Greece ended in failure.
-431|eu|hellas|weak|Athens and Sparta began a long war.
-390|eu|rome|weak|The Gauls burned Rome.
-331|as|persia0|fall|Alexander defeated Darius III at Gaugamela.
-323|eu|macedon|fall|Alexander died in Babylon, and his generals divide his empire.
-206|as|qin|fall|The Qin Empire collapsed four years after the death of the First Emperor.
-185|as|maurya|fall|The last Maurya ruler was killed at a parade.
-146|af|carthage|fall|The Romans destroyed Carthage.
-146|eu|macedon|fall|Macedon became a Roman province.
-44|eu|rome|weak|Julius Caesar was killed on the Ides of March.
-27|eu|rome|boom|Octavian received the name Augustus. The empire began.
23|as|xin|fall|Wang Mang died in an uprising, and the Han dynasty returned.
43|eu|briton|weak|Roman legions landed in Britain.
79|eu|*|note|Mount Vesuvius buried Pompeii in ash.
105|as|*|note|Cai Lun presented paper to the emperor of China.
165|eu|rome|weak|Soldiers brought a plague back from a campaign.
220|as|han|fall|The Han dynasty ended, and China split into three kingdoms.
235|eu|rome|weak|Fifty years began in which more than twenty emperors came and went.
274|eu|gallic|fall|Emperor Aurelian returned Gaul to Rome.
313|eu|rome|boom|The Edict of Milan allowed Christianity.
378|eu|rome|weak|The Goths defeated the Roman army at Adrianople.
410|eu|rome|weak|Alaric's Goths took Rome.
476|eu|rome|fall|The last emperor of the West lost his throne.
536|na|*|note|Volcanic ash hid the sun. The coldest years in two thousand years.
542|eu|byzant0|weak|Plague came to Constantinople.
550|na|teotih|fall|The great city is empty, its palaces burned.
651|as|sasan|fall|The last Sasanian king died.
755|as|tang|weak|The An Lushan rebellion began.
843|eu|franks8|weak|Charlemagne's grandsons divided the empire at Verdun.
907|as|tang|fall|The Tang dynasty ended.
909|na|maya|weak|The southern Maya cities are emptying.
1903|eu|*|note|The Wright brothers flew an aeroplane for the first time.
1905|as|japan|boom|Japan won its war with Russia.
1905|eu|russia|weak|The first Russian revolution began.
1912|as|qing|fall|The last emperor of China gave up the throne.
1914|eu|*|note|The First World War began. About 17 million people will die in four years.
1917|eu|russia|fall|A revolution ended the rule of the tsars.
1918|eu|austria|fall|Austria-Hungary broke up.
1918|eu|*|note|The First World War ended. A severe flu swept the world.
1922|eu|ottoman|fall|The sultanate was abolished.
1928|eu|*|note|Alexander Fleming noticed a mould that kills microbes: penicillin was discovered.
1929|na|usa|weak|The stock market crashed, and the Great Depression began.
1939|eu|*|note|The Second World War began, the most terrible in history. More than 50 million people will die.
1945|eu|germany|fall|Nazi Germany was defeated and surrendered.
1945|eu|*|note|The Second World War ended. The United Nations was created.
1957|eu|ussr|boom|The first artificial satellite of the Earth was launched.
1961|eu|ussr|boom|Yuri Gagarin became the first person in space.
1969|na|usa|boom|People walked on the Moon for the first time.
1978|as|prc|boom|China began reforms and opened to trade.
1980|eu|*|note|Doctors announced: smallpox has been defeated all over the world.
1989|eu|gdr|fall|The Berlin Wall was opened.
1991|eu|ussr|fall|The Soviet Union broke up into 15 countries.
1994|af|safrica|boom|The first elections in which every resident could vote were held.
2008|na|*|note|The world financial crisis began.
2015|eu|*|note|Almost every country in the world signed the Paris climate agreement.
2020|as|*|note|The coronavirus pandemic stopped the world.`.trim().split('\n').map((l) => { const [y, r, id, k, t] = l.split('|'); return [inner(+y), r, id, k, t]; });
for (const [y, r, id, k, t] of HIST_NEW) for (const m of [r, 'world']) HIST[m].push([y, id, k, t]);
const BONDS = {
  '-489': 'persia0!hellas carthage+etrusc', '-333': 'macedon!persia0 rome+carthage', '-217': 'rome!carthage carthage:celts macedon+seleucid', 9: 'rome!jastorf rome:mauret', 117: 'rome!parthia han+kushan', 260: 'rome!sasan wei!shu3 shu3:wu3', 632: 'byzantium+franks sasan!caliph', 800: 'franks8!avar franks8+abbasid tang!tibetemp',
  1206: 'mongolemp!xixia latin!bulgaria england!france song+goryeo', 1402: 'timur!ottoman castile:france poland:lithuania', 1453: 'ottoman!byzantium poland:lithuania crimea:ottoman england!france', 1600: 'spain!neth neth:england france+ottoman', 1700: 'russia!sweden russia:denmark poland!sweden russia:poland',
  1789: 'usa0:france austria:russia russia!ottoman sweden!russia', 1812: 'france!russia france!britain usa!britain france:warsaw russia:britain', 1861: 'usa!csa qing!taiping britain+usa', 1904: 'japan!russia japan:britain france:russia germany:austria', 1914: 'germany!france germany!russia austria!serbia france:russia germany:austria britain!germany britain:france',
  1922: 'france:polandr britain+usa', 1939: 'germany!polandr germany!france germany!britain britain:france britain:polandr japan!chinar', 1949: 'usa:britain usa:canada ussr:prc ussr:gdr france:frg indones+india'
};
Object.assign(Game.prototype, {
  last() { return this.s.end || RULES.LAST_YEAR; },
  further() { const e = this.last(); this.s.end = e < 1500 ? e + 500 : e < 2026 ? 2026 : 99999; return this.s.end; },
  nextEnd() { const e = this.last(); return e < 1500 ? ad(e + 500, ",") : e < 2026 ? "2026" : ''; },
  old() { return this.s.start < 1000; },
  branch(b) { return [...(this.old() ? PRE[b] : []), ...TREE[b].o, ...(this.last() > 1900 ? POST[b] : [])]; },
  invY(i) { return this.old() && OLD_Y[i] !== undefined ? OLD_Y[i] : INV[i].y; },
  invNext(c) { const y = this.year(); return Object.keys(TREE).map((b) => this.branch(b).find((i) => !this.knows(c, i))).filter((i) => i && this.invY(i) <= y); },
  invStep(i) { for (const b in TREE) { const n = this.branch(b).indexOf(i); if (n >= 0) return Math.min(n, 6); } return 0; },
  oldKnow() {
    const s = this.s, lim = this.old() ? s.start - 400 : s.start >= 1780 ? s.start - 60 : -99999, L = Object.keys(TREE).flatMap((b) => this.branch(b)).filter((i) => this.invY(i) <= lim);
    if (L.length) for (const c of s.order) { const k = s.c[c]; k.inv = { ...k.inv }; const late = this.old() && 'na sa oc'.includes(k.reg); L.forEach((i) => { if (!late || i === 'irrig') k.inv[i] = 1; }); }
  },
  hasWonder(w) { const W = WONDERS[w]; return W.y < 1000 ? this.old() : W.y > 1900 ? this.last() > 1900 : true; },
  oldWonders() { const s = this.s; for (const w in WONDERS) { const W = WONDERS[w]; if (this.hasWonder(w) && W.y + 15 <= s.start && s.prov[W.p]) s.wond[w] = { p: W.p, left: 0 }; } },
  setAge() {
    const s = this.s; if (s.list || s.era < 4) return;
    if (s.map === 'now') { const mon = 'gb nl be dk no se es jo sa kw qa ae om ma bt th kh my bn jp ls sz to au ca nz pg jm bs sb'.split(' '); for (const c of s.order) if (!mon.includes(c)) { s.c[c].gov = 'rep'; s.c[c].heir = null; } }
    for (const c of s.order) { const g = GOV_AT.find((x) => s.start >= x[0] && s.start <= x[1] && x[3].split(' ').includes(c)); if (g) { s.c[c].gov = g[2]; s.c[c].heir = null; } if (this.owned(c).length > 9) s.c[c].rise = 200; }
    for (const t of (BONDS[s.start] && s.map !== 'now' ? BONDS[s.start].split(' ') : [])) {
      const [, a, z, b] = t.match(/^(\w+)([:!+])(\w+)$/), k = this.key(a, b); if (!s.c[a] || !s.c[b]) continue;
      if (z === '!') s.war[k] = 1; else if (z === '+') s.trade[k] = 1; else s.ally[k] = 1;
    }
    this.oldKnow(); this.telling = 1; this.note(`${STARTS[s.era].e}.`, 2); this.telling = 0;
  },
  setFaith() {
    const s = this.s, y = this.year();
    for (const c of s.order) this.giveFaith(c);
    for (const p in s.prov) {
      const x = s.prov[p]; if (x.rel) continue;
      x.rel = this.landFaith(p, y);
      if (s.map !== 'now' && !LAND_FAITH[p] && x.o && ((y >= 1750 && /^(newspain|peru|granada|brazil|guarani)$/.test(x.o)) || (y >= 1780 && ['na', 'sa', 'oc'].includes(this.regOf(p))))) { const f = s.c[x.o].rel; x.rel = f === 'sec' ? (this.regOf(p) === 'sa' || /^(mexico|cuba)$/.test(x.o) ? 'cath' : 'prot') : /^(cath|prot|orth)$/.test(f) ? f : x.rel; }
    }
  },
  regOf(p) { return this.P[p].reg || this.s.map; },
  landFaith(p, y) { if (y < 1000) return LAND_OLD[p] ? faithAt(LAND_OLD[p], y) : 'trad'; return this.P[p].rel || faithAt(LAND_FAITH[p], y); },
  giveFaith(c) {
    const k = this.s.c[c], y = this.year(), cap = this.s.prov[k.cap]; if (k.rel) return;
    if (c.includes('_') && cap.rel) k.rel = cap.rel;
    else if (y < 1000) k.rel = STATE_OLD[c] || this.landFaith(k.cap, y);
    else if (this.s.map === 'now') k.rel = 'sec';
    else if (y >= 1780 && SECULAR.includes(c) && (c !== 'france' || y > 1900)) k.rel = 'sec';
    else if (STATE_FAITH[c] && !k.iso) k.rel = faithAt(STATE_FAITH[c], y);
    else k.rel = FOLK[c] || k.iso ? this.landFaith(k.cap, y) : 'trad';
  },
  unitNames() {
    const y = this.year(), e = this.eraNow(), m = this.regOf(this.s.c[this.s.me] ? this.s.c[this.s.me].cap : this.map.provinces[0].id), noHorse = m === 'oc' || ((m === 'na' || m === 'sa') && y < 1500);
    if (y >= 1916) return ["Infantry", "Artillery", "Tanks"];
    if (noHorse && y < 1860) return [e < 2 ? "Spearmen" : e === 2 ? "Pikemen" : "Infantry", e < 2 ? (m === 'oc' ? "Slingers" : "Archers") : e === 2 ? "Musketeers" : "Riflemen", "Raiders"];
    if (y < 1000) return ["Spearmen", "Archers", y < -1899 ? "Raiders" : y < -799 ? "Chariots" : "Cavalry"];
    return [e < 2 ? "Spearmen" : e === 2 ? "Pikemen" : "Infantry", e < 2 ? "Archers" : e === 2 ? "Musketeers" : "Riflemen", "Cavalry"];
  }
});
