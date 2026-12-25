/* English version of starts2.js. Built by a script: edit the Russian file instead. */
const FOLK2 = {};
`assyria|Assyria|w|A warlike kingdom on the Tigris. Its capital was Kalhu, later Nineveh.
urartu|Urartu|b|A mountain kingdom by Lake Van that built fortresses and canals.
phrygia|Phrygia|t|A kingdom in the heart of Anatolia. The legends of King Midas come from here.
medes|Median tribes|w|Mountain herders and horsemen. In just over a century they will build an empire of their own.
kimmer|Cimmerians|w|Nomads of the steppes north of the Black Sea.
tartess|Tartessos|t|A rich land in southern Spain: silver and trade with the Phoenicians.
zhou|Eastern Zhou|b|The king rules in name only: the princes are almost independent.
cappa|Cappadocia|d|A mountain kingdom in central Anatolia, an ally of Rome.
kalinga|Kalinga|t|A seafaring kingdom on the east coast of India.
buyeo|Buyeo|f|A kingdom on the plains of Manchuria.
jin4|Eastern Jin|t|Southern China. The court fled here when nomads took the north.
hzhao|Later Zhao|w|Northern China under the rule of the Jie people.
cheng|Cheng Han|d|A kingdom in the mountain basin of Sichuan.
liang|Former Liang|t|A kingdom at the gates of the Silk Road.
ostgot|Ostrogothic Kingdom|b|Goths rule Italy. Their great king Theodoric has just died.
maitrak|Maitraka|t|A kingdom in Gujarat with ports and monasteries.
rai|Rai dynasty|f|A kingdom in the Indus valley.
liang5|Southern Liang|b|Southern China. Emperor Wu is building hundreds of Buddhist monasteries.
kadamba|Kadamba|d|A kingdom on the Deccan, in southern India.
aquit|Duchy of Aquitaine|d|A land in south-western France. Duke Odo asks the Franks for help.
umayyad|Umayyad Caliphate|w|A vast empire from Spain to India. Its capital is Damascus.
turk2|Eastern Turkic Khaganate|w|An empire of the steppe, remembered for its stone inscriptions on the Orkhon.
kannauj|Kannauj|t|A city on the Ganges that every strong king of India fought for.
karkota|Karkota|b|A kingdom in Kashmir. King Lalitaditya is building a temple of the Sun.
turgesh|Turgesh|w|A steppe people of Semirechye, fighting the Caliphate for Central Asia.
seljuk|Seljuks|w|Turkic sultans, masters of Iran and Baghdad.
norman|Normans of Southern Italy|w|Knights from northern France. They took southern Italy and are moving into Sicily.
taifa|Taifas|t|Dozens of small Moorish states where the Caliphate of Cordoba used to be.
almorav|Almoravids|w|Warriors of the desert. They founded Marrakesh around 1070.
hammad|Hammadids|b|A Berber kingdom in the mountains of Algeria.
chandela|Chandela|b|The kingdom that built the temples of Khajuraho.
mongolt|Mongol tribes|w|Steppe clans quarrel with each other. Among them Temujin is growing up.
chauhan|Chauhan|w|A warrior state in Rajasthan, ruled by Prithviraj.
gahad|Gahadavala|t|A kingdom on the Ganges with the holy city of Varanasi.
singas|Singhasari|w|The kingdom on Java that replaced Kediri.
jalair|Jalayirids|t|A fragment of the Mongol empire in Baghdad.
muzaf|Muzaffarids|b|Princes of Iran. The poet Hafez lived in their city of Shiraz.
sarbad|Sarbadars|d|Rebels of Khorasan. Their name means “ready for the gallows”.
mewar|Mewar|d|A Rajput state with fortresses on the cliffs.
gujsult|Gujarat Sultanate|t|Rich ports in western India.
haiti|Haiti|d|The first country where slaves won their own freedom. Independent since 1804.
talpur|Talpurs|t|Emirs of the lower Indus.
yakub|Yettishar|w|The state of Yakub Beg in Kashgar, on the Silk Road.
senegr|Senegal|t|Independent since 1960. The capital is Dakar.
ivoryr|Ivory Coast|f|Independent since 1960. Lives on cocoa and coffee.
chadr|Chad|d|Independent since 1960. A land between the desert and the lake.
camerr|Cameroon|f|Independent since 1960.
gabonr|Gabon|f|Independent since 1960. Forests along the equator.
nigerr|Niger|d|Independent since 1960. Almost all of it is the Sahara.
mauritr|Mauritania|d|Independent since 1960. A land of nomads.
somalir|Somalia|t|Independent since 1960. The longest coastline in Africa.
ugandar|Uganda|f|Independent since 9 October 1962.
libyar|Libya|t|A kingdom, independent since 1951. Oil has just been found here.
vietn|North Vietnam|w|The capital is Hanoi. The country has been divided since 1954.
viets|South Vietnam|f|The capital is Saigon. The USA supports it.
medang|Mataram|b|A kingdom on Java where the first great stone temples are being built.
pecheneg|Pechenegs|w|Nomads of the steppes by the Danube and the Dnieper.
cambodia|Cambodia|f|A kingdom, independent since 1953.
malayar|Malaya|t|Independent since 1957.`.split('\n').forEach((l) => { const [id, n, tr, t] = l.split('|'); FOLK2[id] = { n, tr, t }; });
{
  const where = {}; for (const r of ['eu', 'as', 'af', 'na', 'sa', 'oc']) for (const p of MAPS[r].provinces) if (!(p.id in where)) where[p.id] = r;
  const bad = [];
  const more = (y, ch, end, e, base, list, tale) => {
    const by = {}, order = [], take = (id, L) => { for (const c in by) if (c !== id) by[c].L = by[c].L.filter((p) => !L.includes(p)); if (!by[id]) { by[id] = { L: [] }; order.push(id); } L.forEach((p) => { if (!where[p]) bad.push(`${y} land ${p}`); if (!by[id].L.includes(p)) by[id].L.push(p); }); };
    for (const d of HISTORY.world[base]) { take(d[0], d[3].split(' ')); by[d[0]].d = d; }
    for (const t of list.split(';').map((x) => x.trim()).filter(Boolean)) {
      if (t[0] === '-') { t.slice(1).split(',').forEach((c) => { if (!by[c]) bad.push(`${y} none ${c}`); else by[c].L = []; }); continue; }
      const [a, b] = t.split('>'), [id, n] = a.split('=');
      if (b) take(id, b.trim().split(' ')); else if (!by[id]) bad.push(`${y} none ${id}`);
      if (n) by[id].n = n;
    }
    const T = {}; (tale || '').split('\n').filter(Boolean).forEach((l) => { const [id, t] = l.split('|'); if (!by[id]) bad.push(`${y} tale ${id}`); T[id] = t; });
    const out = order.filter((id) => id !== 'free' && by[id].L.length).map((id) => { const f = FOLK2[id] || PEOPLE(id), d = by[id].d; const n = by[id].n || (d && d[1]) || f.n; if (n === id) bad.push(`${y} name ${id}`); return [id, n, d ? d[2] : f.tr, by[id].L.join(' '), T[id] || (d && d[4]) || f.t, where[by[id].L[0]]]; });
    const i = STARTS.length; STARTS.push({ y: inner(y), ch, end: inner(end), e }); HISTORY.world[i] = out;
    for (const m of ['eu', 'as', 'af', 'na', 'sa', 'oc']) { const own = new Set(MAPS[m].provinces.map((p) => p.id)); HISTORY[m][i] = out.map((d) => { const L = d[3].split(' ').filter((p) => own.has(p)); return L.length ? [d[0], d[1], d[2], L.join(' '), d[4]] : null; }).filter(Boolean); }
  };
  more(-2560, 0, -2000, "The Pyramid of Cheops is being built", 5, `-agroup,hongshan,tripolye,funnel,ozieri,watson; kerma=Early Kerma>nubia sennar; indus=Harappa; longshan=Longshan culture; byblos=Byblos and Ebla; corded>denmark saxony galicia volhynia`,
`egypt|Pharaoh Khufu, or Cheops, is building the largest pyramid at Giza.
indus|Mohenjo-daro and Harappa: straight streets, brick houses and drains.
sumer|The city-states of Ur, Kish and Lagash fight over water and fields.`);
  more(-753, 0, -300, "Rome is founded, legend says", 8, `-persia0,scythia,magna,magadha,avanti,jin0,gojoseon,dongson,sinhala,zapotec,jastorf,celtiber; assyria>jazira syria; babylon=Babylonia>iraq; byblos=Phoenicia and Israel>levant; egypt=Egypt>egypt upegypt; urartu>armenia atropat; phrygia>anatolia cappad; medes>persia; elam=Elam>fars; colchis=Colchis>caucasus georgia; yaz>khorasan merv; vedic=Vedic kingdoms>ganges bihar punjab kashmir; thrace0=Thracians>thrace macedon; hellas=Greek cities; rome=Rome and the Latins; carthage=Carthage; nuragic>sardinia; etrusc=Etruscans; kimmer>don crimea kiev poltava voronezh zaporozh; tartess>andalus; nordicb>denmark sweden gotaland; mumun>korea pyongan; olmec>tula oaxaca; zhou>nchina shandong; free>france brittany provence`,
`rome|Legend says Romulus founded the city on the Palatine Hill in 753 BC. For now it is a village of shepherds.
hellas|The first recorded Olympic Games were held in 776 BC. The cities are only growing.
carthage|A city founded by sailors from Phoenicia. It will soon rule the western sea.
egypt|The country is split between several kings. The rulers of Kush are coming from the south.
kush|The kings of Kush from the city of Napata will soon become pharaohs of Egypt.
babylon|An ancient city of scholars and temples. Its neighbour Assyria wants to rule it.
byblos|The seafaring cities of Tyre and Sidon, with the kingdoms of Israel and Judah nearby.
celts|Iron Age tribes near the Alps. They mine salt and forge swords.`);
  more(-44, 0, 400, "The murder of Julius Caesar", 10, `-carthage,macedon,seleucid,pergam,bactria,maurya,qin,gojoseon,aulac,baiyue,donghu,celts,celtiber,lusitan,khwar0,paracas; rome=Roman Republic>lombardy france aquitaine languedoc brittany provence burgundy aragon andalus castile portugal croatia greece macedon ifriqiya constant anatolia levant syria cyrenaica; ptolemy=Egypt of Cleopatra; parthia=Parthia>persia iraq khorasan merv jazira fars atropat; armenia=Armenia>armenia; cappa>cappad; mauri=Mauretania>morocco sous algeria; -numid; indosc>punjab kashmir sindh gujarat rajput; magadha=Magadha>ganges bihar bengal; kalinga>orissa; kushan=Yuezhi>sogdia ghazni kabul ferghana; kangju>khwarezm mangysh semirech; han=Western Han>nchina cchina sichuan schina gansu ordos shandong shaanxi jiangnan yunnan fujian viet korea pyongan liaodong; xianbei>khingan; buyeo>manchuria amur; bosporus>crimea; nazca>cusco lima; free>baluch gallaecia`,
`rome|On 15 March 44 BC senators killed Caesar. Antony and Octavian fight for power.
ptolemy|Queen Cleopatra rules the last great kingdom of the Greeks.
han|A huge empire. Its silk travels all the way to Rome.
dacia|King Burebista united the Dacians but died in the same year as Caesar.
parthia|Horse archers. Nine years ago they beat the Romans at Carrhae.
armenia|A mountain kingdom between Rome and Parthia.
mauri|Berber kingdoms, allies of Rome.`);
  more(330, 1, 800, "Constantinople becomes the capital", 13, `-gallic,palmyra,wei,shu3,wu3,yamatai,lichch; rome=Roman Empire>france aquitaine burgundy england castile andalus aragon portugal gallaecia languedoc brittany provence levant syria; goths>wallachia moldavia; armenia=Armenia>armenia; iberiak=Kingdoms of the Caucasus>caucasus georgia; gupta=Guptas>ganges bihar; jin4>jiangnan cchina schina fujian viet; hzhao>nchina shaanxi shandong ordos; cheng>sichuan yunnan; liang>gansu; xianbei>liaodong; goguryeo>pyongan; yamato=Early Yamato>japan kyushu`,
`rome|Emperor Constantine has consecrated a new capital on the Bosphorus. The empire is one again.
gupta|Chandragupta I began a new age: the science and art of India will soon flourish.
aksum|King Ezana adopts Christianity. Aksum mints gold coins.
goths|A people who moved from the Baltic to the Black Sea and the Danube.
sasan|The empire of the Persians. The young king Shapur II will rule for seventy years.
armenia|One of the first countries to adopt Christianity, early in the 4th century.`);
  more(527, 1, 1000, "Justinian becomes emperor", 14, `-odoacer,nepos,soisson,liusong,vakataka; ostgot>rome lombardy naples sicily croatia provence; franks=Frankish kingdoms>france aquitaine brittany; maitrak>gujarat; rai>sindh baluch; hephthal>punjab kashmir; liang5>jiangnan cchina schina sichuan viet yunnan fujian; silla=Silla and Baekje>korea; kadamba>deccan telingana`,
`byzant0|Justinian wants to win back Rome and build the church of Hagia Sophia.
franks|The sons of King Clovis divided his kingdom but fight side by side.
visig|The Goths lost southern France and rule from Spain.
gupta|A once great empire is weakening under attacks by the Hephthalites.`);
  more(732, 1, 1200, "The Battle of Tours", 16, `-franks8,abbasid,emirate,aghlab,idrisid,rustamid,volgabul,ladoga,pala,rashtra,uyghur,abkhaz,sailendra,khmer; franks=Frankish Kingdom>france neth burgundy brittany; aquit>aquitaine; saxonb=Saxons>saxony; lombards=Kingdom of the Lombards>lombardy; byzantium>rome macedon; umayyad>syria levant iraq jazira persia fars atropat khorasan merv sogdia khwarezm mangysh egypt upegypt cyrenaica ifriqiya tripoli constant algeria morocco sous andalus portugal aragon languedoc arabia hejaz bahrayn oman yemen armenia sindh; iberiak=Kingdoms of the Caucasus>caucasus georgia; turk2>mongolia gobi khovd; tang>tarim khotan gansu ordos; kannauj>ganges bihar; gauda>bengal; chalukya>deccan telingana; karkota>kashmir punjab; turgesh>semirech irtysh ferghana; chenla>khmer mekong; medang=Mataram>java; yamato=Nara Japan; free>bavaria austria provence`,
`yamato|The capital is the city of Nara. Buddhist temples are being built all over the country.
franks|The mayor of the palace, Charles Martel, stopped the army of the Caliphate between Tours and Poitiers.
tang|A golden age: about a million people live in the capital Chang'an, and Emperor Xuanzong loves poetry.
byzantium|Emperor Leo III recently beat back a siege of Constantinople.
khazar|A steppe empire on the Volga, fighting the Caliphate for the Caucasus.
bulgaria|Bulgars beyond the Danube live side by side with Slavs.
asturia|A mountain kingdom of Christians in northern Spain.`);
  more(1066, 2, 1900, "The Battle of Hastings", 0, `-bulgaria,cordoba,buyid,armenia,khorezms,pratihara,arles; england=England; norman>naples; byzantium>macedon serbia; hre>burgundy provence; pecheneg=Pechenegs>wallachia; cuman=Cumans>don zaporozh voronezh steppe emba; seljuk>persia fars atropat iraq jazira khorasan merv khwarezm armenia; ghazni>punjab; taifa>andalus portugal aragon; almorav>morocco sous; hammad>algeria constant; xixia=Western Xia>gansu ordos; pagan=Pagan>shan; medang=Kediri and Janggala; chandela>ganges; free>moldavia`,
`england|On 14 October 1066 William of Normandy defeated King Harold and became ruler of England.
byzantium|A strong country, but the Seljuks are coming from the east.
seljuk|Sultan Alp Arslan rules Iran and Baghdad and is marching on Byzantium.
rus|The sons of Yaroslav the Wise rule Rus.
song|The richest country in the world: paper money, the compass and gunpowder.
norway|King Harald Hardrada died in England three weeks before Hastings.
zirid|Berber rulers of Tunisia. Nomads recently swept through the country.
leon|Kings of Leon and Castile. Among their knights is Rodrigo Diaz, the future El Cid.`);
  more(1187, 2, 1900, "Saladin takes Jerusalem", 17, `-latin,swordb,delhi,mongolemp; byzantium>thrace greece macedon; balts=Baltic and Estonian tribes>baltic estland; mongolt>mongolia gobi khovd; khorezms>khorasan merv; seljuk=Last Seljuks>persia fars atropat; ghurid>punjab sindh; chauhan>rajput; gahad>ganges bihar`,
`ayyubid|Sultan Salah ad-Din, or Saladin, defeated the crusaders at Hattin and took Jerusalem.
byzantium|The empire is weakening. In seventeen years crusaders will take its capital.
hre|Frederick Barbarossa rules. He is preparing a new crusade.
england|Henry II also holds half of France. His son Richard the Lionheart will march against Saladin.
france|King Philip II wants to take his lands back from the English.
vladimir|The principality of Vsevolod the Big Nest.
kievp|Prince Igor recently marched against the Cumans. “The Tale of Igor's Campaign” will tell the story.
georgia|Queen Tamar rules. This is the golden age of Georgia.
chola|An old power of southern India. Its neighbours are growing stronger.
song|The southern half of China. Books are already printed here.
khorezms|A young power on the Amu Darya, growing fast.
khmer|King Jayavarman VII is building the city of Angkor Thom.`);
  more(1242, 2, 1900, "The Battle on the Ice", 17, `-swordb,volgabul,cuman,jin,xixia,qarakhit,khorezms,ghurid,sosso,sena,kediri; teutons=Teutonic Order>baltic estland prussia; horde=Ulus of Jochi>volga samara vyatka bashkir nogai don crimea steppe emba voronezh zaporozh poltava mangysh khwarezm; mongolemp>nchina shandong shaanxi manchuria amur liaodong khingan gansu ordos semirech tarim sogdia ferghana altai irtysh dzungar khotan khorasan merv persia fars atropat armenia ghazni kabul baluch; delhi>bengal rajput; castile=Castile>andalus; hafsid>ifriqiya constant; zayyanid>algeria; sukhothai>siam; mali>ghana mali senegal; singas>java`,
`novgorod|On 5 April 1242 Prince Alexander Nevsky defeated the knights on the ice of Lake Peipus.
teutons|German knights are converting the Baltic lands by force.
mongolemp|The largest land empire in history. Khan Ogedei has recently died.
horde|Khan Batu has returned from his campaign in Europe and is founding a capital on the Volga.
vladimir|The principality is in ruins, and its princes travel to the khan for permission to rule.
kievp|Kiev was destroyed by Batu in 1240.
hungary|The Mongols have just swept through the country. King Bela IV is building stone castles.
mali|The empire created by Sundiata Keita.
delhi|The sultans of Delhi are fighting off the Mongols.
almohad|The empire is pressed by Christians in Spain and Berbers in Morocco.
ayyubid|Saladin's heirs quarrel over Egypt and Syria.
rum|The sultanate on the eve of its battle with the Mongols in 1243.
song|It has held out against the Mongols for many years.
khmer|Great Angkor is losing its western lands.
bulgaria|Tsar Ivan Asen II has recently died. Under him the country was the strongest in the Balkans.`);
  more(1337, 2, 1900, "The Hundred Years' War begins", 1, `-ilkhan,pandya; jalair>iraq jazira atropat; muzaf>persia fars; sarbad>khorasan merv; georgia=Georgia>georgia caucasus armenia; aragon>sardinia sicily; papal=Papal States>rome; poland=Poland>poland mazovia; wallach=Wallachia>wallachia; delhi>deccan telingana; bengal=Bengal>bengal; vijay=Vijayanagara>tamil; free>cappad`,
`france|King Philip VI and Edward III both want the French crown. The war will last 116 years.
england|Edward III has declared himself king of France. His archers are the best in Europe.
ottoman|Sultan Orhan has taken Bursa and Nicaea. The state is growing before everyone's eyes.
serbia|King Stefan Dusan is expanding the country fast.
moscow|Prince Ivan Kalita is gathering lands around Moscow.
horde|Khan Uzbek rules from the Danube to the Irtysh. The Horde is at its height.
yuan|The Mongol dynasty is weakening: revolts and famine spread across China.
mali|Mansa Musa, one of the richest people in history, travelled to Mecca with a caravan of gold.
nahua|The Aztecs have recently founded the city of Tenochtitlan on an island in a lake.
poland|Casimir III is building towns and a university.
byzantium|Only a small part of the empire is left.
delhi|Sultan Muhammad Tughluq holds almost all of India.`);
  more(1526, 3, 1900, "Babur founds the Mughal Empire", 2, `-mamluk,oghuz,timurid,uzbek,lodi,aztec,bengal; ottoman=Ottoman Empire>levant syria egypt upegypt cyrenaica hejaz jazira; spain>naples tula jalisco oaxaca; persia=Safavids>persia iraq fars atropat khorasan merv; bukhara>sogdia ferghana khwarezm; mughal>ghazni kabul ganges punjab; mewar>rajput; gujsult>gujarat sindh; bengal=Bengal>bengal bihar; deccans>deccan telingana; portugal>malaya; moscow>smolensk; georgia=Georgian kingdoms>georgia caucasus armenia; -malacca`,
`mughal|Babur, a descendant of Timur, defeated the sultan of Delhi at Panipat with cannon and cavalry.
ottoman|Suleiman the Magnificent defeated the Hungarians at Mohacs.
hungary|On 29 August 1526 King Louis II died in the battle of Mohacs.
spain|Charles V holds Spain, Naples and the Aztec lands taken by Cortes.
inca|The largest country in the Americas. Here people have only heard of strangers beyond the sea.
persia|Shahs of the Safavid family have united Iran.
sweden|Gustav Vasa freed the country from the Danes in 1523.
moscow|Vasily III took Pskov, Ryazan and Smolensk.
hre|Martin Luther argues with the Pope, and the country splits into Catholics and Protestants.
portugal|Portuguese sailors have reached India, Malacca and China.
france|King Francis I is fighting Charles V over Italy.`);
  more(1618, 3, 1900, "The Thirty Years' War begins", 20, `england=England and Scotland>scotland; bohemia=Bohemia in revolt>bohemia; france>quebec acadia; persia>georgia armenia atropat caucasus; poland>smolensk; -scotland; free>wallachia moldavia; ottoman>moldavia wallachia`,
`bohemia|On 23 May 1618 the Czechs threw the emperor's governors out of a window of Prague Castle.
austria|The Habsburgs want to bring the whole empire back to the Catholic faith.
sweden|The young king Gustavus Adolphus is training the best army in the north.
manchu|Nurhaci has declared war on the Ming empire.
russia|The Time of Troubles is over. The first tsar of the Romanov family, Michael, rules.
france|Samuel de Champlain founded the city of Quebec in 1608.
england|One king rules England, Scotland and Ireland.
persia|Shah Abbas has won back the Caucasus and is building Isfahan.
neth|A young republic of sailors and merchants. Its truce with Spain will soon end.
japan|The Tokugawa shoguns united the country after long wars.
hre|Hundreds of principalities: some for the Catholics, others for the Protestants.
spain|The largest empire in the world, but wars are eating up its silver.`);
  more(1830, 4, 2026, "The July Revolution in France", 23, `-italyn,sicilyk,warsaw,rhine,tecumseh,newspain,peru,granada,chilecap,laplata,maratha,durrani,sennar; france=France>algeria; neth=Netherlands>neth java palembang; papal=Papal States>rome; austria>lombardy croatia; naples=Kingdom of the Two Sicilies>naples sicily; bavariak=Bavaria>bavaria; russia>poland mazovia armenia; sweden=Sweden and Norway>norway halogaland; greecek=Greece>greece; egyptp>nubia sennar beja kordofan hejaz; usa>lakes wisconsin florida creek; mexico=Mexico>tula sonora yucatan pueblo california nevada arizona baja coahuila jalisco oaxaca texas; centralam=Central America>central guatemala; colombia=Gran Colombia>muisca panama quito caribe orinoco llanos popayan; haiti>hispan; perur=Peru>lima cusco chimor; chiler=Chile>chile; bolivia=Bolivia>charcas tiwanaku atacama; argentina=Argentina>pampa cuyo tucuman; uruguayr=Uruguay>uruguay; britain>gujarat deccan telingana rajput assam tasmania noongar; sikh>kashmir; talpur>sindh; afghan=Afghan emirs>ghazni kabul baluch; persia>khorasan; bukhara>merv; kokand=Kokand>ferghana; zulu>natal; free>goldfields; serbia=Principality of Serbia; denmark=Denmark; brazil=Empire of Brazil; zulu=Zulu`,
`france|In July 1830 Parisians overthrew King Charles X. That same year the French took Algiers.
greecek|Greece became independent after nine years of war.
colombia|Bolivar's country is falling apart: Venezuela and Ecuador are breaking away.
usa|Andrew Jackson is president. The first railway is being built.
mexico|Independent since 1821. It holds Texas and California.
russia|Nicholas I rules. In November an uprising will begin in Poland.
britain|The Liverpool and Manchester Railway has opened: trains carry people on a timetable.
egyptp|Muhammad Ali is building factories and a new army.
perur|Independent since 1821.
argentina|The provinces argue over who will be in charge: Buenos Aires or all of them together.
uruguayr|Independent since 1828.
brazil|An empire, independent from Portugal since 1822.
sikh|Ranjit Singh rules. His treasury holds the Koh-i-Noor diamond.
zulu|A warlike kingdom created by the chief Shaka.
centralam|A union of five small countries.
serbia|A principality with its own government inside the Ottoman Empire.
prussia|A fast-growing kingdom with factories on the Rhine.
chiler|Independent since 1818.
naples|The largest kingdom in Italy.
neth|In the autumn of 1830 Belgium will break away.
spain|It has lost almost all of America. Cuba and the Philippines remain.`);
  more(1871, 4, 2026, "The German Empire is created", 24, `-saxony,bavariak,csa,rusam,taiping,hbc,papal; germany=German Empire>prussia saxony bavaria; -prussia; france=France>mekong; italy=Italy>rome; usa=USA>appal delta florida carolina creek arkansas texas alaska aleut; canada=Canada>quebec dawn acadia manitoba hudson ungava athabasca saskatch mackenzie; qing>cchina jiangnan; russia>semirech; yakub>tarim khotan; japan>ezo; austria=Austria-Hungary; free>splains`,
`germany|On 18 January 1871 William of Prussia was proclaimed emperor at Versailles. Bismarck brought the country together.
france|It lost the war against the Prussians. In the spring of 1871 the Commune took power in Paris.
italy|Rome has become the capital of a united Italy.
canada|A union of British colonies since 1867, growing to the west.
japan|Since 1868 the country has been learning from the West: railways, schools, factories.
usa|The war between North and South ended in 1865, and slavery is gone.
russia|The peasants have been free since 1861. Russian troops are moving into Central Asia.
qing|The Taiping rebellion has been crushed, but the country is weaker.
austria|Since 1867 the country has had two capitals: Vienna and Budapest.
mexico|President Benito Juarez has restored the republic.
paraguay|The country lost most of its people in a war with three neighbours.
buren|Two republics of the descendants of the Dutch. Diamonds have just been found here.
egyptp|The Suez Canal opened in 1869.
britain|Queen Victoria rules. A fifth of the world's land belongs to the empire.`);
  more(1962, 5, 2062, "The Cuban Missile Crisis", 29, `sudanr=Sudan>nubia sennar beja kordofan darfur bahr; ghanar=Ghana>gold; nigeria=Nigeria>benin hausa nupe; congofree=Kongo; malir=Mali>mali songhai; madagr=Madagascar>madagascar sakalava; tanzania=Tanganyika>tabora; algeriar=Algeria>algeria constant tuat; senegr>senegal futa; ivoryr>ivory mossi; chadr>kanem tibesti bagirmi; camerr>cameroon; gabonr>gabon teke ubangi; nigerr>air sahara; mauritr>ghana adrar; somalir>somali juba zeila; ugandar>greatlakes; libyar>tripoli cyrenaica fezzan; morocco=Morocco>morocco sous; tunis=Tunisia>ifriqiya; vietn>viet; viets>mekong; cambodia>khmer; malayar>malaya; prc>tibet guge; samoa=Samoa>samoa; free>wpapua rwanda; -tibetk`,
`cuba|In the autumn of 1962 the USSR placed missiles on the island. For thirteen days the world waited for nuclear war.
usa|President John Kennedy declared a naval blockade of Cuba.
ussr|Nikita Khrushchev agreed to remove the missiles. A year ago Yuri Gagarin flew into space.
sudanr|Independent since 1956.
ghanar|Independent since 1957.
nigeria|Independent since 1960. The most populous country in Africa.
congofree|Independent since 1960. Turmoil began after the Belgians left.
malir|Independent since 1960.
madagr|Independent since 1960.
tanzania|Independent since 1961. It will soon unite with Zanzibar.
algeriar|On 5 July 1962 it became independent after eight years of war.
france|Charles de Gaulle is president. Almost all the colonies have gained their freedom.
morocco|Independent since 1956.
tunis|Independent since 1956.
egyptk|President Nasser took the Suez Canal from foreign owners.
iraqk|A republic: the king was overthrown in 1958.
gdr|In 1961 a wall was built in Berlin.
frg|The country is quickly growing rich: it is called the economic miracle.
prc|The Great Leap Forward, which brought famine, is over.
india|Independent since 1947. Jawaharlal Nehru is the first prime minister.
britain|The empire is becoming a union of free countries.
samoa|Independent since 1 January 1962.
japan|The country is building fast and preparing for the 1964 Olympics.
yugo|Tito's country: neither with the West nor with the USSR.`);
  {
    const fact = HISTORY.now[STARTS.findIndex((S) => S.v === 'fact')], law = HISTORY.now[STARTS.findIndex((S) => S.v === 'law')], one = (c) => fact.find((d) => d[0] === c);
    const lend = { tw: 'cn', xk: 'rs' }, ss = law.find((d) => d[0] === 'ss');
    const L = law.filter((d) => d[0] !== 'ss').map((d) => { const x = d.slice(), away = Object.keys(lend).filter((c) => lend[c] === d[0]).map((c) => one(c)[3]); x[3] = x[3].split(' ').filter((p) => !away.includes(p)).concat(d[0] === 'sd' ? ss[3].split(' ') : []).join(' '); x[4] = x[4].replace(/ (?:\u0416\u0438\u0442\u0435\u043b\u0435\u0439 \S+|About) [\d.,]+ \S+(?: people)?\./, ''); return x; });
    Object.keys(lend).forEach((c) => { const x = one(c).slice(); x[4] = x[4].replace(/ (?:\u0416\u0438\u0442\u0435\u043b\u0435\u0439 \S+|About) [\d.,]+ \S+(?: people)?\./, ''); L.push(x); });
    const then = { qa: "Capital: Doha. It lives on oil and gas.", sd: "Capital: Khartoum. There is war in Darfur in the west, and the south is preparing to break away.", ua: "Capital: Kyiv. A large country of fields and black soil.", gq: "Capital: Malabo. The only country of Africa where people speak Spanish.", rs: "Capital: Belgrade. In February 2008 Kosovo declared independence, but Serbia did not recognise it.", cn: "Capital: Beijing. The Olympic Games were held here in the summer of 2008." }; L.forEach((d) => { if (then[d[0]]) d[4] = then[d[0]]; });
    STARTS.push({ y: 2008, ch: 6, end: 2108, e: "The global financial crisis", map: 'now', v: '' }); HISTORY.now[STARTS.length - 1] = L;
  }
  CHAPTERS[6][1] = "The years 2008–2026";
  if (bad.length) console.warn('starts2:', bad.join('; '));
}
