/* Время: счёт лет до нашей эры, древние и современные знания, чудеса, веры и события.
   Дополняет класс Game. Внутри игры 1 год до н. э. хранится как 0, а 3000 год до н. э. как −2999. */
const ad = (y, w) => (y > 0 ? `${y} ${w || 'год'}` : `${1 - y} ${w || 'год'} до н. э.`);
const inner = (y) => (y < 0 ? y + 1 : y);
const yearTag = (y) => (y > 0 ? `${y}` : `${1 - y} до н. э.`);
STARTS.forEach((S) => { S.y = inner(S.y); S.end = inner(S.end); });

/* ---------- Знания: древнее начало ветвей и современный конец ---------- */
const PRE = { land: ['irrig', 'coins'], arms: ['bronze', 'iron'], mind: ['write', 'alpha'], sea: ['sails', 'trirem'] };
const POST = { land: ['electr', 'green'], arms: ['motor', 'radar'], mind: ['antib', 'comp', 'net'], sea: ['subm', 'contain'] };
Object.assign(INV, {
  irrig: { n: 'Каналы для полей', y: -5499, b: { food: 0.06 }, t: 'еда +6%' }, coins: { n: 'Монеты', y: -599, b: { gold: 0.07 }, t: 'золото +7%' },
  bronze: { n: 'Бронза', y: -3299, b: { att: 0.05 }, t: 'атака +5%' }, iron: { n: 'Железо', y: -1199, b: { att: 0.06, craft: 0.04 }, t: 'атака +6%, дерево и камень +4%' },
  write: { n: 'Письменность', y: -3199, b: { study: 1 }, t: 'знания на ход быстрее' }, alpha: { n: 'Алфавит', y: -1049, b: { order: 0.15, like: 4 }, t: 'порядок растёт, отношения +4' },
  sails: { n: 'Парус', y: -3199, b: { trade: 1 }, t: 'каждый торговый договор +1 золото' }, trirem: { n: 'Трирема', y: -599, b: { ship: 2 }, t: 'корабли намного сильнее' },
  electr: { n: 'Электричество', y: 1882, b: { gold: 0.08, craft: 0.06 }, t: 'золото +8%, дерево и камень +6%' }, green: { n: 'Зелёная революция', y: 1965, b: { food: 0.2 }, t: 'еда +20%' },
  motor: { n: 'Моторы и броня', y: 1916, b: { att: 0.08 }, t: 'атака +8%' }, radar: { n: 'Радар', y: 1935, b: { def: 0.08 }, t: 'защита +8%' },
  antib: { n: 'Антибиотики', y: 1941, b: { heal: 0.15, order: 0.15 }, t: 'болезни не страшны, порядок растёт' }, comp: { n: 'Компьютер', y: 1951, b: { study: 1, gold: 0.05 }, t: 'знания на ход быстрее, золото +5%' }, net: { n: 'Интернет', y: 1991, b: { like: 8, gold: 0.05 }, t: 'отношения +8, золото +5%' },
  subm: { n: 'Подводная лодка', y: 1900, b: { ship: 3 }, t: 'корабли намного сильнее' }, contain: { n: 'Морской контейнер', y: 1956, b: { trade: 3 }, t: 'каждый торговый договор +3 золота' }
});
/* в древних партиях известные шаги тоже приходят в свой год */
const OLD_Y = { field: 780, bow: -399, paper: 105, rudder: 100 };

/* ---------- Чудеса ---------- */
const ANCIENT = {
  henge: { n: 'Стоунхендж', y: -2499, p: 'england', b: { order: 0.2 }, t: 'порядок растёт' }, giza: { n: 'Пирамиды Гизы', y: -2559, p: 'egypt', b: { like: 6 }, t: 'отношения +6' },
  zigg: { n: 'Зиккурат Ура', y: -2099, p: 'iraq', b: { order: 0.3 }, t: 'порядок растёт' }, parth: { n: 'Парфенон', y: -446, p: 'greece', b: { study: 1 }, t: 'знания на ход быстрее' },
  gwall: { n: 'Великая стена', y: -220, p: 'gansu', b: { def: 0.08 }, t: 'защита +8%' }, colis: { n: 'Колизей', y: 80, p: 'rome', b: { order: 0.3 }, t: 'порядок растёт' },
  sunpyr: { n: 'Пирамида Солнца', y: 200, p: 'tula', b: { food: 0.05 }, t: 'еда +5%' }, sofia: { n: 'Святая София', y: 537, p: 'thrace', b: { order: 0.2, gold: 0.04 }, t: 'порядок растёт, золото +4%' }, borob: { n: 'Боробудур', y: 800, p: 'java', b: { like: 6 }, t: 'отношения +6' }
};
const MODERN = {
  panama: { n: 'Панамский канал', y: 1914, p: 'central', b: { trade: 4 }, t: 'каждый торговый договор +4 золота' }, opera: { n: 'Сиднейская опера', y: 1973, p: 'eora', b: { gold: 0.05, like: 4 }, t: 'золото +5%, отношения +4' },
  iss: { n: 'Космическая станция', y: 1998, p: '-', b: { study: 1, like: 6 }, t: 'знания на ход быстрее, отношения +6' }
};
Object.assign(WONDERS, ANCIENT, MODERN);
Object.assign(GOODS.silk.at, { sogdia: 100, persia: 500, bengal: 0, thrace: 552, andalus: 850 });

/* ---------- Веры ---------- */
Object.assign(FAITH, { chr: 'Христианство', zoro: 'Зороастризм', sec: 'Свободный выбор веры' });
/* вера жителей до 1000 года; чего нет в списке, там традиционные верования */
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
/* держава, где правящие и жители верили по-разному */
const STATE_OLD = { caliph: 'isl', abbasid: 'isl', emirate: 'isl', idrisid: 'isl', rustamid: 'isl', aghlab: 'isl', sasan: 'zoro', parthia: 'zoro', kushan: 'budd', armenia: 'chr', iberiak: 'chr' };
const SECULAR = 'usa0 usa ussr prc roc chinar turkey india yugo mexico france uruguayr cuba gdr czecho'.split(' ');
{
  const later = (f, ids) => ids.split(' ').forEach((c) => { if (!STATE_FAITH[c]) STATE_FAITH[c] = [[-9999, f]]; });
  later('cath', 'latin sicilyk swordb burgdy milan laplata chilecap italyn savoy warsaw venezuela ecuador perur bolivia chiler paraguay centralam congofree polandr lithuan austriar hungaryr irishfs philipp bavariak rhine');
  later('prot', 'canada australia nzealand safrica buren csa finlandr balticr frg icelandr'); later('orth', 'vladimir kievp georgia kartli wallach romania greecek');
  later('isl', 'rum almohad khorezms ghurid ayyubid gujsul bahmani qara uzbekn khanyar deccans johor aceh mataram makassar brunei ajuran kano timbuktu saudi yemeni egyptp sokoto tunis afghan kokand zanzibar toucoul rashidi egyptk iraqk pakistan indones levantst');
  later('hind', 'sena yadava chaul mysore nayak'); later('budd', 'xixia pagan polonn ava kotte kandy tibetg tibetk siam mongolb ceylonr burmau'); later('conf', 'nguyen tayson koreae koreas'); later('sec', 'taiping');
}

/* ---------- Имена ---------- */
Object.assign(NAMES, {
  egy: 'Аменемхет Нефрет Сенусерт Меритамон Яхмос Ренпет Хуфер', mes: 'Илушума Шаммурамат Набу Белит Синмубал Эришти Аттар', punic: 'Гамилькар Арисат Бомилькар Софонисба Магон Элисса', rom: 'Луций Корнелия Марк Ливия Гай Юлия Квинт Публий', kelt: 'Бренн Боудика Коннал Финола Кассивел Эйтне', germ: 'Адальрик Фреда Теодерих Гизела Аларих Амаласунта Вульфила',
  kush: 'Тахарка Аманирена Аспелта Шанакдахета Натакамани', kush2: 'Канишка Нана Хувишка Ардохшо Васудева', arm: 'Арташес Сатеник Тигран Ашхен Трдат', geo: 'Вахтанг Русудан Фарнаваз Тамар Мириан', tib: 'Тридэ Дрокма Сонгцэн Пэма Намри', hun: 'Лайош Каталин Андраш Илона Иштван'
});
'Нефрет Меритамон Ренпет Шаммурамат Белит Эришти Арисат Софонисба Элисса Корнелия Ливия Юлия Боудика Финола Эйтне Фреда Амаласунта Аманирена Шанакдахета Нана Ардохшо Сатеник Ашхен Русудан Тамар Дрокма Пэма'.split(' ').forEach((n) => WOMEN.add(n));
for (const id in FOLK) if (FOLK[id].cult && !CULT_OF[id]) CULT_OF[id] = { hun: 'hung' }[FOLK[id].cult] || FOLK[id].cult;

/* ---------- Формы правления для новых лет ---------- */
const GOV_AT = [
  [-600, 100, 'el', 'rome hellas carthage etrusc magna'], [1100, 1799, 'el', 'novgorod venice papal neth poland'],
  [1780, 9999, 'rep', 'usa0 usa csa mexico colombia venezuela ecuador perur bolivia chiler argentina uruguayr paraguay centralam cuba buren'],
  [1890, 9999, 'rep', 'france brazil'], [1911, 9999, 'rep', 'portugal chinar'], [1919, 1932, 'rep', 'germany'], [1918, 9999, 'rep', 'turkey ussr polandr finlandr balticr lithuan austriar czecho frg gdr india pakistan indones philipp koreas prc roc icelandr levantst burmau'], [1924, 9999, 'rep', 'greecek mongolb'], [1933, 9999, 'rep', 'germany spain'], [1945, 9999, 'rep', 'yugo hungaryr romania italy']
];

/* ---------- Кто приходит на карту ---------- */
const COME_NEW = `
-1650|as|hittite|w|anatolia|Хеттский царь объединил Анатолию и сделал столицей Хаттусу.|18
-1600|as|shang|w|nchina|Династия Шан взяла верх у Жёлтой реки.|18
-1046|as|zhou=Чжоу|b|nchina|Войско Чжоу победило Шан в битве при Муе.|22
-911|as|assyria=Ассирия|w|iraq|Ассирия снова собирает войско и начинает походы.|26
-336|eu|macedon|w|greece|В Македонии стал царём двадцатилетний Александр.|34
-321|as|maurya|b|ganges|Чандрагупта основал державу Маурьев.|26
-247|as|parthia|w|khorasan|Парфяне отделились от Селевкидов.|20
-221|as|qin|w|gansu|Цинь победила последнее из царств Китая.|40
-202|as|han|b|nchina|Крестьянский сын Лю Бан основал династию Хань.|34
220|as|wei|w|nchina|Хань пала, началось время Троецарствия.|24
224|as|sasan|w|persia|Ардашир победил парфян и основал державу Сасанидов.|30
320|as|gupta|b|ganges|Началось правление Гуптов.|24
370|eu|huns=Гунны|w|don|С востока пришли гунны, и народы Европы сдвинулись с места.|40
486|eu|franks|w|france|Хлодвиг взял последние римские земли в Галлии.|24
552|as|turks=Тюркский каганат|w|mongolia|Тюрки победили жужаней.|34
568|eu|lombards|w|lombardy|Лангобарды перешли Альпы.|20
581|as|sui=Суй|b|nchina|Ян Цзянь основал династию Суй и скоро объединит Китай.|34
618|as|tang|t|nchina|Началась эпоха Тан.|34
650|eu|khazar|t|nogai|Хазары стали хозяевами Нижней Волги.|22
661|as|caliph=Омейядский халифат|w|levant|Муавия стал халифом. Столицей стал Дамаск.|34
750|as|abbasid|b|iraq|Аббасиды взяли власть. Скоро они построят Багдад.|30
882|eu|rus=Русь|t|kiev|Олег, по летописи, занял Киев.|24
911|eu|norman=Нормандцы|w|france|Викинги Роллона получили землю в низовьях Сены.|14
960|as|song|b|nchina|Полководец Чжао Куанъинь основал династию Сун.|34
969|af|fatimid=Фатимиды|t|egypt|Фатимиды взяли Египет и основали Каир.|26
1867|na|canada|t|dawn|Канада стала доминионом.|18
1901|oc|australia|f|eora|Австралийские колонии объединились в один союз.|18
1910|af|safrica|t|cape|Создан Южно-Африканский Союз.|18
1911|as|mongolb|w|mongolia|Монголия объявила о независимости.|12
1912|as|chinar|b|cchina|Китай стал республикой.|30
1917|eu|finlandr|d|finland|Финляндия объявила о независимости.|14
1918|eu|polandr|w|poland|Польша вернулась на карту.|22
1918|eu|czecho|b|bohemia|Провозглашена Чехословакия.|16
1922|eu|ussr|b|moscow|Создан Советский Союз.|46
1923|eu|turkey|b|anatolia|Турция стала республикой.|24
1945|as|indones|t|java|Индонезия объявила о независимости.|22
1946|as|philipp|t|philippines|Филиппины стали независимыми.|16
1947|as|india|b|ganges|Индия стала независимой.|36
1947|as|pakistan|w|punjab|Появился Пакистан.|22
1949|as|prc|b|nchina|Провозглашена Китайская Народная Республика.|44
1956|af|sudanr=Судан|f|nubia|Судан стал независимым.|14
1957|af|ghanar=Гана|t|gold|Гана стала независимой, одной из первых в Африке южнее Сахары.|14
1960|af|nigeria=Нигерия|t|benin|1960 год называют Годом Африки: независимыми стали 17 стран.|18
1960|af|congor=Конго|t|kongo|Конго стало независимым.|16
1960|af|malir=Мали|t|mali|Мали стало независимым.|12
1960|af|madagr=Мадагаскар|f|madagascar|Мадагаскар стал независимым.|12
1961|af|tanzania=Танзания|f|swahili|Танганьика стала независимой, а через три года объединилась с Занзибаром.|14
1962|af|algeriar=Алжир|w|algeria|Алжир стал независимым после долгой войны.|18
1975|af|angolar=Ангола|w|angola|Ангола стала независимой.|14
1980|af|zimbabr=Зимбабве|b|zimbabwe|Страна взяла имя древнего каменного города.|12
1991|as|kazakr=Казахстан|b|steppe|Казахстан стал независимым.|18
1991|eu|ukraine=Украина|f|kiev|Украина стала независимой.|22`.trim().split('\n').map((l) => { const [y, r, i, tr, p, t, w] = l.split('|'), [id, n] = i.split('='); return [inner(+y), id, n || PEOPLE(id).n, tr, p, t, +w, r]; });
for (const e of COME_NEW) for (const m of [e[7], 'world']) COMING[m].push([...e.slice(0, 7), 1]);

/* ---------- События истории для лет до 1000 и после 1900 ---------- */
const HIST_NEW = `
-4000|as|*|note|На юге Месопотамии вырос Урук, один из первых городов мира.
-3500|as|*|note|Где-то между Месопотамией и степью появились первые повозки на колёсах.
-3200|as|sumer|boom|Писцы Урука рисуют на глине первые знаки письма.
-2686|af|egypt|boom|Начинается Древнее царство. Скоро здесь построят первую пирамиду.
-2560|af|egypt|boom|Построена Великая пирамида.
-1650|af|egypt|weak|Север страны заняли пришельцы-гиксосы.
-1628|eu|minoan|weak|Извергся вулкан на острове Санторин. Точный год учёные ещё уточняют.
-1550|af|egypt|boom|Гиксосы изгнаны, начинается Новое царство.
-1595|as|babylon|weak|Хетты внезапно напали на Вавилон.
-1450|eu|minoan|fall|Дворцы Крита разрушены.
-1259|af|egypt|boom|Рамсес II и хетты заключили мир. Его текст дошёл до нас.
-1180|as|hittite|fall|Хаттуса покинута. По всему Средиземноморью рушатся царства.
-1177|af|egypt|weak|На дельту Нила напали народы моря.
-1100|eu|mycenae|fall|Микенские дворцы опустели.
-479|eu|hellas|boom|Греки победили персов при Платеях.
-479|as|persia0|weak|Поход в Грецию закончился неудачей.
-431|eu|hellas|weak|Афины и Спарта начали долгую войну.
-390|eu|rome|weak|Галлы сожгли Рим.
-331|as|persia0|fall|Александр победил Дария III при Гавгамелах.
-323|eu|macedon|fall|Александр умер в Вавилоне, полководцы делят его державу.
-206|as|qin|fall|Империя Цинь рухнула через четыре года после смерти первого императора.
-185|as|maurya|fall|Последний правитель Маурьев убит на параде.
-146|af|carthage|fall|Римляне разрушили Карфаген.
-146|eu|macedon|fall|Македония стала римской провинцией.
-44|eu|rome|weak|В мартовские иды убит Юлий Цезарь.
-27|eu|rome|boom|Октавиан получил имя Август. Началась империя.
23|as|xin|fall|Ван Ман погиб в восстании, вернулась династия Хань.
43|eu|briton|weak|Римские легионы высадились в Британии.
79|eu|*|note|Вулкан Везувий засыпал пеплом Помпеи.
105|as|*|note|Цай Лунь представил китайскому императору бумагу.
165|eu|rome|weak|Солдаты принесли из похода чуму.
220|as|han|fall|Династия Хань закончилась, Китай разделился на три царства.
235|eu|rome|weak|Начались пятьдесят лет, за которые сменилось больше двадцати императоров.
274|eu|gallic|fall|Император Аврелиан вернул Галлию Риму.
313|eu|rome|boom|Миланский эдикт разрешил христианство.
378|eu|rome|weak|Готы разбили римское войско при Адрианополе.
410|eu|rome|weak|Готы Алариха взяли Рим.
476|eu|rome|fall|Последний император Запада лишился трона.
536|na|*|note|Пепел вулканов закрыл солнце. Самые холодные годы за две тысячи лет.
542|eu|byzant0|weak|В Константинополь пришла чума.
550|na|teotih|fall|Большой город опустел, его дворцы сожжены.
651|as|sasan|fall|Погиб последний царь Сасанидов.
755|as|tang|weak|Началось восстание Ань Лушаня.
843|eu|franks8|weak|Внуки Карла Великого разделили империю в Вердене.
907|as|tang|fall|Династия Тан закончилась.
909|na|maya|weak|Южные города майя пустеют.
1903|eu|*|note|Братья Райт впервые поднялись в воздух на самолёте.
1905|as|japan|boom|Япония победила в войне с Россией.
1905|eu|russia|weak|Началась первая русская революция.
1912|as|qing|fall|Последний император Китая отрёкся от престола.
1914|eu|*|note|Началась Первая мировая война. За четыре года погибнет около 17 миллионов человек.
1917|eu|russia|fall|Революция закончила правление царей.
1918|eu|austria|fall|Австро-Венгрия распалась.
1918|eu|*|note|Первая мировая война закончилась. По миру прошёл тяжёлый грипп.
1922|eu|ottoman|fall|Султанат отменён.
1928|eu|*|note|Александр Флеминг заметил плесень, которая убивает микробов: открыт пенициллин.
1929|na|usa|weak|Биржа рухнула, началась Великая депрессия.
1939|eu|*|note|Началась Вторая мировая война, самая страшная в истории. Погибнет больше 50 миллионов человек.
1945|eu|germany|fall|Нацистская Германия разгромлена и капитулировала.
1945|eu|*|note|Вторая мировая война закончилась. Создана Организация Объединённых Наций.
1957|eu|ussr|boom|Запущен первый искусственный спутник Земли.
1961|eu|ussr|boom|Юрий Гагарин первым полетел в космос.
1969|na|usa|boom|Люди впервые прошли по Луне.
1978|as|prc|boom|Китай начал реформы и открылся для торговли.
1980|eu|*|note|Врачи объявили: чёрная оспа побеждена во всём мире.
1989|eu|gdr|fall|Открыта Берлинская стена.
1991|eu|ussr|fall|Советский Союз распался на 15 стран.
1994|af|safrica|boom|Прошли первые выборы, где могли голосовать все жители.
2008|na|*|note|Начался мировой финансовый кризис.
2015|eu|*|note|Почти все страны мира подписали Парижское соглашение о климате.
2020|as|*|note|Мир остановила пандемия коронавируса.`.trim().split('\n').map((l) => { const [y, r, id, k, t] = l.split('|'); return [inner(+y), r, id, k, t]; });
for (const [y, r, id, k, t] of HIST_NEW) for (const m of [r, 'world']) HIST[m].push([y, id, k, t]);

/* ---------- Союзы и войны, с которых начинается год ---------- */
/* a:b — союз, a!b — война, a+b — торговля */
const BONDS = {
  '-489': 'persia0!hellas carthage+etrusc', '-333': 'macedon!persia0 rome+carthage', '-217': 'rome!carthage carthage:celts macedon+seleucid', 9: 'rome!jastorf rome:mauret', 117: 'rome!parthia han+kushan', 260: 'rome!sasan wei!shu3 shu3:wu3', 632: 'byzantium+franks sasan!caliph', 800: 'franks8!avar franks8+abbasid tang!tibetemp',
  1206: 'mongolemp!xixia latin!bulgaria england!france song+goryeo', 1402: 'timur!ottoman castile:france poland:lithuania', 1453: 'ottoman!byzantium poland:lithuania crimea:ottoman england!france', 1600: 'spain!neth neth:england france+ottoman', 1700: 'russia!sweden russia:denmark poland!sweden russia:poland',
  1789: 'usa0:france austria:russia russia!ottoman sweden!russia', 1812: 'france!russia france!britain usa!britain france:warsaw russia:britain', 1861: 'usa!csa qing!taiping britain+usa', 1904: 'japan!russia japan:britain france:russia germany:austria', 1914: 'germany!france germany!russia austria!serbia france:russia germany:austria britain!germany britain:france',
  1922: 'france:polandr britain+usa', 1939: 'germany!polandr germany!france germany!britain britain:france britain:polandr japan!chinar', 1949: 'usa:britain usa:canada ussr:prc ussr:gdr france:frg indones+india'
};
/* ---------- Правила ---------- */
Object.assign(Game.prototype, {
  last() { return this.s.end || RULES.LAST_YEAR; },
  /* «играть дальше» после конца истории: сначала до 2026 года, потом без срока */
  further() { const e = this.last(); this.s.end = e < 1500 ? e + 500 : e < 2026 ? 2026 : 99999; return this.s.end; },
  nextEnd() { const e = this.last(); return e < 1500 ? ad(e + 500, 'года') : e < 2026 ? '2026 года' : ''; },
  old() { return this.s.start < 1000; },
  branch(b) { return [...(this.old() ? PRE[b] : []), ...TREE[b].o, ...(this.last() > 1900 ? POST[b] : [])]; },
  invY(i) { return this.old() && OLD_Y[i] !== undefined ? OLD_Y[i] : INV[i].y; },
  invNext(c) { const y = this.year(); return Object.keys(TREE).map((b) => this.branch(b).find((i) => !this.knows(c, i))).filter((i) => i && this.invY(i) <= y); },
  invStep(i) { for (const b in TREE) { const n = this.branch(b).indexOf(i); if (n >= 0) return Math.min(n, 6); } return 0; },
  /* что страны уже умеют к началу */
  oldKnow() {
    const s = this.s, lim = this.old() ? s.start - 400 : s.start >= 1780 ? s.start - 60 : -99999, L = Object.keys(TREE).flatMap((b) => this.branch(b)).filter((i) => this.invY(i) <= lim);
    if (L.length) for (const c of s.order) { const k = s.c[c]; k.inv = { ...k.inv }; const late = this.old() && 'na sa oc'.includes(k.reg); L.forEach((i) => { if (!late || i === 'irrig') k.inv[i] = 1; }); }
  },
  hasWonder(w) { const W = WONDERS[w]; return W.y < 1000 ? this.old() : W.y > 1900 ? this.last() > 1900 : true; },
  oldWonders() { const s = this.s; for (const w in WONDERS) { const W = WONDERS[w]; if (this.hasWonder(w) && W.y + 15 <= s.start && s.prov[W.p]) s.wond[w] = { p: W.p, left: 0 }; } },
  /* государства новых лет: власть, расцвет, запасы */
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
    if (y >= 1916) return ['Пехота', 'Артиллерия', 'Танки'];
    if (noHorse && y < 1860) return [e < 2 ? 'Копейщики' : e === 2 ? 'Пикинёры' : 'Пехота', e < 2 ? (m === 'oc' ? 'Метатели' : 'Лучники') : e === 2 ? 'Мушкетёры' : 'Стрелки', 'Налётчики'];
    if (y < 1000) return ['Копейщики', 'Лучники', y < -1899 ? 'Налётчики' : y < -799 ? 'Колесницы' : 'Конница'];
    return [e < 2 ? 'Копейщики' : e === 2 ? 'Пикинёры' : 'Пехота', e < 2 ? 'Лучники' : e === 2 ? 'Мушкетёры' : 'Стрелки', 'Конница'];
  }
});
