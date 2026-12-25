/* Era of Provinces — ещё 16 лет начала (версия 4.1).
   Каждый год собран из соседнего: пишем только, что изменилось.
   «код=Имя>земли» — страна забирает земли, «-код» — страны ещё или уже нет, «free>земли» — ничья земля.
   Номера стартов хранятся в сохранениях: новые годы добавлять только в конец. */
/* код|название|особенность|рассказ */
const FOLK2 = {};
`assyria|Ассирия|w|Воинственное царство на реке Тигр. Столица Калху, позже Ниневия.
urartu|Урарту|b|Горное царство у озера Ван. Строило крепости и каналы.
phrygia|Фригия|t|Царство в сердце Анатолии. Из него легенды о царе Мидасе.
medes|Мидийские племена|w|Народ горных пастухов и всадников. Через сто с лишним лет создаст свою державу.
kimmer|Киммерийцы|w|Кочевники степей к северу от Чёрного моря.
tartess|Тартесс|t|Богатый край на юге Испании: серебро и торговля с финикийцами.
zhou|Восточное Чжоу|b|Царь правит лишь по имени: князья почти независимы.
cappa|Каппадокия|d|Горное царство в центре Анатолии, союзник Рима.
kalinga|Калинга|t|Царство мореходов на восточном берегу Индии.
buyeo|Пуё|f|Царство на равнинах Маньчжурии.
jin4|Восточная Цзинь|t|Южный Китай. Сюда бежал двор, когда север захватили кочевники.
hzhao|Поздняя Чжао|w|Северный Китай под властью народа цзе.
cheng|Чэн-Хань|d|Царство в горной котловине Сычуани.
liang|Ранняя Лян|t|Царство у ворот Шёлкового пути.
ostgot|Королевство остготов|b|Италией правят готы. Недавно умер их великий король Теодорих.
maitrak|Майтрака|t|Царство в Гуджарате с портами и монастырями.
rai|Династия Рай|f|Царство в долине Инда.
liang5|Южная Лян|b|Южный Китай. Император У-ди строит сотни буддийских монастырей.
kadamba|Кадамба|d|Царство на Декане, в южной Индии.
aquit|Герцогство Аквитания|d|Край на юго-западе Франции. Герцог Эд просит франков о помощи.
umayyad|Омейядский халифат|w|Огромная держава от Испании до Индии. Столица Дамаск.
turk2|Восточнотюркский каганат|w|Держава степняков. Её помнят по каменным надписям на реке Орхон.
kannauj|Каннаудж|t|Город на Ганге, за который спорили все сильные цари Индии.
karkota|Каркота|b|Царство в Кашмире. Царь Лалитадитья строит храм Солнца.
turgesh|Тюргеши|w|Степной народ Семиречья. Воюет с халифатом за Среднюю Азию.
seljuk|Сельджуки|w|Тюркские султаны, хозяева Ирана и Багдада.
norman|Норманны Южной Италии|w|Рыцари с севера Франции. Захватили юг Италии и идут на Сицилию.
taifa|Тайфы|t|Десятки маленьких мавританских княжеств на месте Кордовского халифата.
almorav|Альморавиды|w|Воины пустыни. Около 1070 года основали Марракеш.
hammad|Хаммадиды|b|Берберское царство в горах Алжира.
chandela|Чандела|b|Царство, построившее храмы Кхаджурахо.
mongolt|Монгольские племена|w|Роды степняков спорят друг с другом. Среди них растёт Темуджин.
chauhan|Чаухан|w|Княжество воинов в Раджастане. Правит Притхвирадж.
gahad|Гахадавала|t|Царство на Ганге со священным городом Варанаси.
singas|Сингасари|w|Царство на Яве, которое сменило Кедири.
jalair|Джалаириды|t|Осколок монгольской державы в Багдаде.
muzaf|Музаффариды|b|Князья Ирана. В их городе Ширазе жил поэт Хафиз.
sarbad|Сарбадары|d|Восставшие жители Хорасана. Их имя значит «готовые на виселицу».
mewar|Мевар|d|Княжество раджпутов. Их крепости стоят на скалах.
gujsult|Гуджаратский султанат|t|Богатые порты на западе Индии.
haiti|Гаити|d|Первая страна, где рабы сами добились свободы. Независима с 1804 года.
talpur|Талпуры|t|Эмиры в низовьях Инда.
yakub|Йеттишар|w|Государство Якуб-бека в Кашгаре, на Шёлковом пути.
senegr|Сенегал|t|Независим с 1960 года. Столица Дакар.
ivoryr|Берег Слоновой Кости|f|Независим с 1960 года. Живёт какао и кофе.
chadr|Чад|d|Независим с 1960 года. Страна между пустыней и озером.
camerr|Камерун|f|Независим с 1960 года.
gabonr|Габон|f|Независим с 1960 года. Леса вдоль экватора.
nigerr|Нигер|d|Независим с 1960 года. Почти вся страна — Сахара.
mauritr|Мавритания|d|Независима с 1960 года. Страна кочевников.
somalir|Сомали|t|Независимо с 1960 года. Самый длинный берег в Африке.
ugandar|Уганда|f|Независима с 9 октября 1962 года.
libyar|Ливия|t|Королевство, независимое с 1951 года. Здесь только что нашли нефть.
vietn|Северный Вьетнам|w|Столица Ханой. Страна разделена с 1954 года.
viets|Южный Вьетнам|f|Столица Сайгон. Ему помогают США.
medang|Матарам|b|Царство на Яве. Здесь строят первые большие каменные храмы.
pecheneg|Печенеги|w|Кочевники степей у Дуная и Днепра.
cambodia|Камбоджа|f|Королевство, независимое с 1953 года.
malayar|Малайя|t|Независима с 1957 года.`.split('\n').forEach((l) => { const [id, n, tr, t] = l.split('|'); FOLK2[id] = { n, tr, t }; });
{
  const where = {}; for (const r of ['eu', 'as', 'af', 'na', 'sa', 'oc']) for (const p of MAPS[r].provinces) if (!(p.id in where)) where[p.id] = r;
  const bad = [];
  /* y — год (−2560 значит 2560 год до н. э.), base — номер соседнего старта, tale — новые рассказы */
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
  more(-2560, 0, -2000, 'Строится пирамида Хеопса', 5, `-agroup,hongshan,tripolye,funnel,ozieri,watson; kerma=Ранняя Керма>nubia sennar; indus=Хараппа; longshan=Культура Луншань; byblos=Библ и Эбла; corded>denmark saxony galicia volhynia`,
`egypt|Фараон Хуфу, или Хеопс, строит в Гизе самую большую пирамиду.
indus|Мохенджо-Даро и Хараппа: прямые улицы, кирпичные дома и водостоки.
sumer|Города-государства Ур, Киш и Лагаш спорят за воду и поля.`);
  more(-753, 0, -300, 'По легенде, основан Рим', 8, `-persia0,scythia,magna,magadha,avanti,jin0,gojoseon,dongson,sinhala,zapotec,jastorf,celtiber; assyria>jazira syria; babylon=Вавилония>iraq; byblos=Финикия и Израиль>levant; egypt=Египет>egypt upegypt; urartu>armenia atropat; phrygia>anatolia cappad; medes>persia; elam=Элам>fars; colchis=Колхида>caucasus georgia; yaz>khorasan merv; vedic=Ведийские царства>ganges bihar punjab kashmir; thrace0=Фракийцы>thrace macedon; hellas=Греческие города; rome=Рим и латины; carthage=Карфаген; nuragic>sardinia; etrusc=Этруски; kimmer>don crimea kiev poltava voronezh zaporozh; tartess>andalus; nordicb>denmark sweden gotaland; mumun>korea pyongan; olmec>tula oaxaca; zhou>nchina shandong; free>france brittany provence`,
`rome|По преданию, Ромул основал город на холме Палатин в 753 году до н. э. Пока это деревня пастухов.
hellas|В 776 году до н. э. прошли первые записанные Олимпийские игры. Города только растут.
carthage|Город, который основали мореходы из Финикии. Скоро станет хозяином западного моря.
egypt|Страна поделена между несколькими царями. С юга идут правители Куша.
kush|Цари Куша из города Напата вскоре станут фараонами Египта.
babylon|Древний город учёных и храмов. Соседняя Ассирия хочет им править.
byblos|Города мореходов Тир и Сидон, рядом царства Израиль и Иудея.
celts|Племена железного века у Альп. Добывают соль и куют мечи.`);
  more(-44, 0, 400, 'Убийство Юлия Цезаря', 10, `-carthage,macedon,seleucid,pergam,bactria,maurya,qin,gojoseon,aulac,baiyue,donghu,celts,celtiber,lusitan,khwar0,paracas; rome=Римская республика>lombardy france aquitaine languedoc brittany provence burgundy aragon andalus castile portugal croatia greece macedon ifriqiya constant anatolia levant syria cyrenaica; ptolemy=Египет Клеопатры; parthia=Парфия>persia iraq khorasan merv jazira fars atropat; armenia=Армения>armenia; cappa>cappad; mauri=Мавретания>morocco sous algeria; -numid; indosc>punjab kashmir sindh gujarat rajput; magadha=Магадха>ganges bihar bengal; kalinga>orissa; kushan=Юэчжи>sogdia ghazni kabul ferghana; kangju>khwarezm mangysh semirech; han=Западная Хань>nchina cchina sichuan schina gansu ordos shandong shaanxi jiangnan yunnan fujian viet korea pyongan liaodong; xianbei>khingan; buyeo>manchuria amur; bosporus>crimea; nazca>cusco lima; free>baluch gallaecia`,
`rome|15 марта 44 года до н. э. сенаторы убили Цезаря. За власть спорят Антоний и Октавиан.
ptolemy|Царица Клеопатра правит последним большим царством греков.
han|Огромная империя. Шёлк по дорогам уходит до самого Рима.
dacia|Царь Буребиста объединил даков, но погиб в том же году, что и Цезарь.
parthia|Конные лучники. Девять лет назад разбили римлян при Каррах.
armenia|Горное царство между Римом и Парфией.
mauri|Царства берберов, союзники Рима.`);
  more(330, 1, 800, 'Константинополь становится столицей', 13, `-gallic,palmyra,wei,shu3,wu3,yamatai,lichch; rome=Римская империя>france aquitaine burgundy england castile andalus aragon portugal gallaecia languedoc brittany provence levant syria; goths>wallachia moldavia; armenia=Армения>armenia; iberiak=Царства Кавказа>caucasus georgia; gupta=Гупты>ganges bihar; jin4>jiangnan cchina schina fujian viet; hzhao>nchina shaanxi shandong ordos; cheng>sichuan yunnan; liang>gansu; xianbei>liaodong; goguryeo>pyongan; yamato=Ранний Ямато>japan kyushu`,
`rome|Император Константин освятил новую столицу на Босфоре. Империя снова едина.
gupta|Чандрагупта I начал новую эпоху: скоро расцветут наука и искусство Индии.
aksum|Царь Эзана принимает христианство. Аксум чеканит золотые монеты.
goths|Народ, перешедший с Балтики к Чёрному морю и Дунаю.
sasan|Держава персов. Молодой царь Шапур II будет править семьдесят лет.
armenia|Одна из первых стран, принявших христианство, в начале IV века.`);
  more(527, 1, 1000, 'Юстиниан становится императором', 14, `-odoacer,nepos,soisson,liusong,vakataka; ostgot>rome lombardy naples sicily croatia provence; franks=Франкские королевства>france aquitaine brittany; maitrak>gujarat; rai>sindh baluch; hephthal>punjab kashmir; liang5>jiangnan cchina schina sichuan viet yunnan fujian; silla=Силла и Пэкче>korea; kadamba>deccan telingana`,
`byzant0|Юстиниан хочет вернуть Рим и построить собор Святой Софии.
franks|Сыновья короля Хлодвига поделили его королевство, но воюют вместе.
visig|Готы потеряли юг Франции и правят из Испании.
gupta|Некогда великая держава слабеет под ударами эфталитов.`);
  more(732, 1, 1200, 'Битва при Пуатье', 16, `-franks8,abbasid,emirate,aghlab,idrisid,rustamid,volgabul,ladoga,pala,rashtra,uyghur,abkhaz,sailendra,khmer; franks=Франкское королевство>france neth burgundy brittany; aquit>aquitaine; saxonb=Саксы>saxony; lombards=Королевство лангобардов>lombardy; byzantium>rome macedon; umayyad>syria levant iraq jazira persia fars atropat khorasan merv sogdia khwarezm mangysh egypt upegypt cyrenaica ifriqiya tripoli constant algeria morocco sous andalus portugal aragon languedoc arabia hejaz bahrayn oman yemen armenia sindh; iberiak=Царства Кавказа>caucasus georgia; turk2>mongolia gobi khovd; tang>tarim khotan gansu ordos; kannauj>ganges bihar; gauda>bengal; chalukya>deccan telingana; karkota>kashmir punjab; turgesh>semirech irtysh ferghana; chenla>khmer mekong; medang=Матарам>java; yamato=Япония Нара; free>bavaria austria provence`,
`yamato|Столица в городе Нара. По всей стране строят буддийские храмы.
franks|Майордом Карл Мартелл остановил войско халифата между Туром и Пуатье.
tang|Золотой век: в столице Чанъань живёт около миллиона человек, император Сюаньцзун любит поэзию.
byzantium|Император Лев III недавно отбил осаду Константинополя.
khazar|Степная держава на Волге. Воюет с халифатом за Кавказ.
bulgaria|Болгары за Дунаем живут вместе со славянами.
asturia|Горное королевство христиан на севере Испании.`);
  more(1066, 2, 1900, 'Битва при Гастингсе', 0, `-bulgaria,cordoba,buyid,armenia,khorezms,pratihara,arles; england=Англия; norman>naples; byzantium>macedon serbia; hre>burgundy provence; pecheneg=Печенеги>wallachia; cuman=Половцы>don zaporozh voronezh steppe emba; seljuk>persia fars atropat iraq jazira khorasan merv khwarezm armenia; ghazni>punjab; taifa>andalus portugal aragon; almorav>morocco sous; hammad>algeria constant; xixia=Западное Ся>gansu ordos; pagan=Паган>shan; medang=Кедири и Джанггала; chandela>ganges; free>moldavia`,
`england|14 октября 1066 года Вильгельм из Нормандии победил короля Гарольда и стал править Англией.
byzantium|Сильная страна, но с востока подходят сельджуки.
seljuk|Султан Алп-Арслан правит Ираном и Багдадом и идёт на Византию.
rus|Русью правят сыновья Ярослава Мудрого.
song|Самая богатая страна мира: бумажные деньги, компас и порох.
norway|Король Харальд Суровый погиб в Англии за три недели до Гастингса.
zirid|Берберские правители Туниса. Недавно по стране прошли кочевники.
leon|Короли Леона и Кастилии. Среди их рыцарей Родриго Диас, будущий Сид.`);
  more(1187, 2, 1900, 'Саладин берёт Иерусалим', 17, `-latin,swordb,delhi,mongolemp; byzantium>thrace greece macedon; balts=Балтские и эстонские племена>baltic estland; mongolt>mongolia gobi khovd; khorezms>khorasan merv; seljuk=Последние сельджуки>persia fars atropat; ghurid>punjab sindh; chauhan>rajput; gahad>ganges bihar`,
`ayyubid|Султан Салах ад-Дин, или Саладин, победил крестоносцев при Хаттине и взял Иерусалим.
byzantium|Империя слабеет. Через семнадцать лет её столицу возьмут крестоносцы.
hre|Правит Фридрих Барбаросса. Он готовит новый крестовый поход.
england|Генрих II владеет и половиной Франции. Его сын Ричард Львиное Сердце пойдёт на Саладина.
france|Король Филипп II хочет отнять у англичан свои земли.
vladimir|Княжество Всеволода Большое Гнездо.
kievp|Князь Игорь недавно ходил на половцев. Об этом расскажет «Слово о полку Игореве».
georgia|Правит царица Тамара. Это золотой век Грузии.
chola|Старая держава юга Индии. Соседи становятся сильнее.
song|Южная половина Китая. Здесь книги уже печатают.
khorezms|Молодая держава на Амударье. Быстро растёт.
khmer|Царь Джаяварман VII строит город Ангкор-Тхом.`);
  more(1242, 2, 1900, 'Ледовое побоище', 17, `-swordb,volgabul,cuman,jin,xixia,qarakhit,khorezms,ghurid,sosso,sena,kediri; teutons=Тевтонский орден>baltic estland prussia; horde=Улус Джучи>volga samara vyatka bashkir nogai don crimea steppe emba voronezh zaporozh poltava mangysh khwarezm; mongolemp>nchina shandong shaanxi manchuria amur liaodong khingan gansu ordos semirech tarim sogdia ferghana altai irtysh dzungar khotan khorasan merv persia fars atropat armenia ghazni kabul baluch; delhi>bengal rajput; castile=Кастилия>andalus; hafsid>ifriqiya constant; zayyanid>algeria; sukhothai>siam; mali>ghana mali senegal; singas>java`,
`novgorod|5 апреля 1242 года князь Александр Невский победил рыцарей на льду Чудского озера.
teutons|Немецкие рыцари крестят Прибалтику силой.
mongolemp|Самая большая сухопутная держава в истории. Хан Угэдэй недавно умер.
horde|Хан Батый вернулся из похода на Европу и ставит столицу на Волге.
vladimir|Княжество разорено, князья ездят к хану за ярлыком.
kievp|Киев разрушен Батыем в 1240 году.
hungary|Монголы только что прошли через страну. Король Бела IV строит каменные замки.
mali|Держава, которую создал Сундьята Кейта.
delhi|Султаны Дели отбиваются от монголов.
almohad|Державу теснят христиане в Испании и берберы в Марокко.
ayyubid|Потомки Саладина спорят за Египет и Сирию.
rum|Султанат перед битвой с монголами в 1243 году.
song|Держится против монголов уже много лет.
khmer|Великий Ангкор теряет западные земли.
bulgaria|Недавно умер царь Иван Асень II, при котором страна была сильнее всех на Балканах.`);
  more(1337, 2, 1900, 'Начало Столетней войны', 1, `-ilkhan,pandya; jalair>iraq jazira atropat; muzaf>persia fars; sarbad>khorasan merv; georgia=Грузия>georgia caucasus armenia; aragon>sardinia sicily; papal=Папская область>rome; poland=Польша>poland mazovia; wallach=Валахия>wallachia; delhi>deccan telingana; bengal=Бенгалия>bengal; vijay=Виджаянагар>tamil; free>cappad`,
`france|Король Филипп VI и Эдуард III оба хотят французскую корону. Война продлится 116 лет.
england|Эдуард III объявил себя королём Франции. Его лучники лучшие в Европе.
ottoman|Султан Орхан взял Бурсу и Никею. Держава растёт на глазах.
serbia|Король Стефан Душан быстро расширяет страну.
moscow|Князь Иван Калита собирает земли вокруг Москвы.
horde|Хан Узбек правит от Дуная до Иртыша. Это время расцвета Орды.
yuan|Монгольская династия слабеет: по Китаю идут восстания и голод.
mali|Мансса Муса, один из богатейших людей в истории, ходил в Мекку с караваном золота.
nahua|Ацтеки недавно основали город Теночтитлан на острове посреди озера.
poland|Казимир III строит города и университет.
byzantium|От империи осталась лишь малая часть.
delhi|Султан Мухаммед Туглак владеет почти всей Индией.`);
  more(1526, 3, 1900, 'Бабур основывает державу Моголов', 2, `-mamluk,oghuz,timurid,uzbek,lodi,aztec,bengal; ottoman=Османская империя>levant syria egypt upegypt cyrenaica hejaz jazira; spain>naples tula jalisco oaxaca; persia=Сефевиды>persia iraq fars atropat khorasan merv; bukhara>sogdia ferghana khwarezm; mughal>ghazni kabul ganges punjab; mewar>rajput; gujsult>gujarat sindh; bengal=Бенгалия>bengal bihar; deccans>deccan telingana; portugal>malaya; moscow>smolensk; georgia=Грузинские царства>georgia caucasus armenia; -malacca`,
`mughal|Бабур, потомок Тимура, разбил делийского султана при Панипате пушками и конницей.
ottoman|Сулейман Великолепный разбил венгров при Мохаче.
hungary|29 августа 1526 года король Лайош II погиб в битве при Мохаче.
spain|Карл V владеет Испанией, Неаполем и землями ацтеков, которые захватил Кортес.
inca|Самая большая страна Америки. О чужаках за морем здесь ещё только слышали.
persia|Шахи из рода Сефевидов объединили Иран.
sweden|Густав Васа освободил страну от датчан в 1523 году.
moscow|Василий III взял Псков, Рязань и Смоленск.
hre|Мартин Лютер спорит с папой, и страна делится на католиков и протестантов.
portugal|Моряки Португалии дошли до Индии, Малакки и Китая.
france|Король Франциск I воюет с Карлом V за Италию.`);
  more(1618, 3, 1900, 'Начало Тридцатилетней войны', 20, `england=Англия и Шотландия>scotland; bohemia=Восставшая Чехия>bohemia; france>quebec acadia; persia>georgia armenia atropat caucasus; poland>smolensk; -scotland; free>wallachia moldavia; ottoman>moldavia wallachia`,
`bohemia|23 мая 1618 года чехи выбросили наместников императора из окна Пражского замка.
austria|Габсбурги хотят вернуть всю империю в католическую веру.
sweden|Молодой король Густав Адольф готовит лучшую армию севера.
manchu|Нурхаци объявил войну империи Мин.
russia|Кончилась Смута. Правит первый царь из рода Романовых, Михаил.
france|Самуэль де Шамплен основал город Квебек в 1608 году.
england|Одним королём правятся Англия, Шотландия и Ирландия.
persia|Шах Аббас вернул Кавказ и строит Исфахан.
neth|Молодая республика моряков и купцов. Перемирие с Испанией скоро кончится.
japan|Сёгуны Токугава объединили страну после долгих войн.
hre|Сотни княжеств: одни за католиков, другие за протестантов.
spain|Самая большая империя мира, но войны съедают её серебро.`);
  more(1830, 4, 2026, 'Июльская революция во Франции', 23, `-italyn,sicilyk,warsaw,rhine,tecumseh,newspain,peru,granada,chilecap,laplata,maratha,durrani,sennar; france=Франция>algeria; neth=Нидерланды>neth java palembang; papal=Папская область>rome; austria>lombardy croatia; naples=Королевство Обеих Сицилий>naples sicily; bavariak=Бавария>bavaria; russia>poland mazovia armenia; sweden=Швеция и Норвегия>norway halogaland; greecek=Греция>greece; egyptp>nubia sennar beja kordofan hejaz; usa>lakes wisconsin florida creek; mexico=Мексика>tula sonora yucatan pueblo california nevada arizona baja coahuila jalisco oaxaca texas; centralam=Центральная Америка>central guatemala; colombia=Великая Колумбия>muisca panama quito caribe orinoco llanos popayan; haiti>hispan; perur=Перу>lima cusco chimor; chiler=Чили>chile; bolivia=Боливия>charcas tiwanaku atacama; argentina=Аргентина>pampa cuyo tucuman; uruguayr=Уругвай>uruguay; britain>gujarat deccan telingana rajput assam tasmania noongar; sikh>kashmir; talpur>sindh; afghan=Афганские эмиры>ghazni kabul baluch; persia>khorasan; bukhara>merv; kokand=Коканд>ferghana; zulu>natal; free>goldfields; serbia=Сербское княжество; denmark=Дания; brazil=Бразильская империя; zulu=Зулу`,
`france|В июле 1830 года парижане свергли короля Карла X. В том же году французы взяли Алжир.
greecek|Греция стала независимой после девяти лет войны.
colombia|Страна Боливара распадается: отделяются Венесуэла и Эквадор.
usa|Президент Эндрю Джексон. Строится первая железная дорога.
mexico|Независима с 1821 года. Владеет Техасом и Калифорнией.
russia|Правит Николай I. В Польше в ноябре начнётся восстание.
britain|Открылась дорога Ливерпуль – Манчестер: поезда возят людей по расписанию.
egyptp|Мухаммед Али строит заводы и новую армию.
perur|Независимо с 1821 года.
argentina|Провинции спорят, кто будет главным: Буэнос-Айрес или все вместе.
uruguayr|Независим с 1828 года.
brazil|Империя, независимая от Португалии с 1822 года.
sikh|Правит Ранджит Сингх. В его казне алмаз «Кохинур».
zulu|Воинственное королевство, которое создал вождь Чака.
centralam|Союз пяти маленьких стран.
serbia|Княжество с собственной властью внутри Османской империи.
prussia|Быстро растущее королевство с заводами на Рейне.
chiler|Независима с 1818 года.
naples|Самое большое королевство Италии.
neth|Осенью 1830 года от страны отделится Бельгия.
spain|Потеряла почти всю Америку. Остались Куба и Филиппины.`);
  more(1871, 4, 2026, 'Создание Германской империи', 24, `-saxony,bavariak,csa,rusam,taiping,hbc,papal; germany=Германская империя>prussia saxony bavaria; -prussia; france=Франция>mekong; italy=Италия>rome; usa=США>appal delta florida carolina creek arkansas texas alaska aleut; canada=Канада>quebec dawn acadia manitoba hudson ungava athabasca saskatch mackenzie; qing>cchina jiangnan; russia>semirech; yakub>tarim khotan; japan>ezo; austria=Австро-Венгрия; free>splains`,
`germany|18 января 1871 года в Версале Вильгельма Прусского провозгласили императором. Страну собрал Бисмарк.
france|Проиграла войну пруссакам. Весной 1871 года в Париже власть взяла Коммуна.
italy|Рим стал столицей объединённой Италии.
canada|Союз британских колоний с 1867 года. Растёт на запад.
japan|С 1868 года страна учится у Запада: железные дороги, школы, заводы.
usa|Война между Севером и Югом кончилась в 1865 году, рабства больше нет.
russia|Крестьяне свободны с 1861 года. Русские войска идут в Среднюю Азию.
qing|Восстание тайпинов подавлено, но страна ослабла.
austria|С 1867 года у страны две столицы: Вена и Будапешт.
mexico|Республику вернул президент Бенито Хуарес.
paraguay|Страна потеряла большую часть жителей в войне с тремя соседями.
buren|Две республики потомков голландцев. Здесь только что нашли алмазы.
egyptp|В 1869 году открылся Суэцкий канал.
britain|Правит королева Виктория. Каждая пятая земля мира входит в империю.`);
  more(1962, 5, 2062, 'Карибский кризис', 29, `sudanr=Судан>nubia sennar beja kordofan darfur bahr; ghanar=Гана>gold; nigeria=Нигерия>benin hausa nupe; congofree=Конго; malir=Мали>mali songhai; madagr=Мадагаскар>madagascar sakalava; tanzania=Танганьика>tabora; algeriar=Алжир>algeria constant tuat; senegr>senegal futa; ivoryr>ivory mossi; chadr>kanem tibesti bagirmi; camerr>cameroon; gabonr>gabon teke ubangi; nigerr>air sahara; mauritr>ghana adrar; somalir>somali juba zeila; ugandar>greatlakes; libyar>tripoli cyrenaica fezzan; morocco=Марокко>morocco sous; tunis=Тунис>ifriqiya; vietn>viet; viets>mekong; cambodia>khmer; malayar>malaya; prc>tibet guge; samoa=Самоа>samoa; free>wpapua rwanda; -tibetk`,
`cuba|Осенью 1962 года СССР поставил на острове ракеты. Мир тринадцать дней ждал ядерной войны.
usa|Президент Джон Кеннеди объявил морскую блокаду Кубы.
ussr|Никита Хрущёв согласился убрать ракеты. Год назад полетел в космос Юрий Гагарин.
sudanr|Независим с 1956 года.
ghanar|Независима с 1957 года.
nigeria|Независима с 1960 года. Самая населённая страна Африки.
congofree|Независимо с 1960 года. После бельгийцев началась смута.
malir|Независимо с 1960 года.
madagr|Независим с 1960 года.
tanzania|Независима с 1961 года. Скоро объединится с Занзибаром.
algeriar|5 июля 1962 года стал независимым после восьми лет войны.
france|Президент Шарль де Голль. Почти все колонии получили свободу.
morocco|Независимо с 1956 года.
tunis|Независим с 1956 года.
egyptk|Президент Насер забрал у иностранцев Суэцкий канал.
iraqk|Республика: короля свергли в 1958 году.
gdr|В 1961 году в Берлине построили стену.
frg|Страна быстро богатеет: это назвали экономическим чудом.
prc|Кончился «Большой скачок», который принёс голод.
india|Независима с 1947 года. Первый глава правительства Джавахарлал Неру.
britain|Империя становится союзом свободных стран.
samoa|Независимо с 1 января 1962 года.
japan|Страна быстро строится и готовится к Олимпиаде 1964 года.
yugo|Страна Тито: не с Западом и не с СССР.`);
  /* 2008: сегодняшняя карта без Южного Судана и со спорными землями того года */
  {
    const fact = HISTORY.now[STARTS.findIndex((S) => S.v === 'fact')], law = HISTORY.now[STARTS.findIndex((S) => S.v === 'law')], one = (c) => fact.find((d) => d[0] === c);
    const lend = { tw: 'cn', xk: 'rs' }, ss = law.find((d) => d[0] === 'ss');
    const L = law.filter((d) => d[0] !== 'ss').map((d) => { const x = d.slice(), away = Object.keys(lend).filter((c) => lend[c] === d[0]).map((c) => one(c)[3]); x[3] = x[3].split(' ').filter((p) => !away.includes(p)).concat(d[0] === 'sd' ? ss[3].split(' ') : []).join(' '); x[4] = x[4].replace(/ (?:\u0416\u0438\u0442\u0435\u043b\u0435\u0439 \S+|About) [\d.,]+ \S+(?: people)?\./, ''); return x; });
    Object.keys(lend).forEach((c) => { const x = one(c).slice(); x[4] = x[4].replace(/ (?:\u0416\u0438\u0442\u0435\u043b\u0435\u0439 \S+|About) [\d.,]+ \S+(?: people)?\./, ''); L.push(x); });
    const then = { qa: 'Столица: Доха. Живёт нефтью и газом.', sd: 'Столица: Хартум. На западе страны война в Дарфуре, а юг готовится отделиться.', ua: 'Столица: Киев. Большая страна полей и чернозёма.', gq: 'Столица: Малабо. Единственная страна Африки, где говорят по-испански.', rs: 'Столица: Белград. В феврале 2008 года Косово объявило о независимости, но Сербия её не признала.', cn: 'Столица: Пекин. Летом 2008 года здесь прошли Олимпийские игры.' }; L.forEach((d) => { if (then[d[0]]) d[4] = then[d[0]]; });
    STARTS.push({ y: 2008, ch: 6, end: 2108, e: 'Мировой финансовый кризис', map: 'now', v: '' }); HISTORY.now[STARTS.length - 1] = L;
  }
  CHAPTERS[6][1] = 'Годы 2008–2026';
  if (bad.length) console.warn('starts2:', bad.join('; '));
}
