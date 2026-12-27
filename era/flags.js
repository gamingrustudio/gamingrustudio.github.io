/* Флаги. Запись флага — короткая строка:
   n:fr — готовый флаг из набора flag-icons (лицензия MIT, assets/flags-LICENSE.txt);
   c:узор:цвет1:цвет2:цвет3:знак:цвет_знака — нарисованный здесь. Цвет x — цвет страны на карте. */
const NAT = {}; "au Австралия|at Австрия|az Азербайджан|ax Аландские о-ва|al Албания|dz Алжир|as Американское Самоа|ai Ангилья|gb-eng Англия|ao Ангола|ad Андорра|aq Антарктида|ag Антигуа и Барбуда|ar Аргентина|am Армения|aw Аруба|af Афганистан|bs Багамы|bd Бангладеш|bb Барбадос|bh Бахрейн|by Беларусь|bz Белиз|be Бельгия|bj Бенин|bm Бермудские о-ва|bg Болгария|bo Боливия|bq Бонэйр, Синт-Эстатиус и Саба|ba Босния и Герцеговина|bw Ботсвана|br Бразилия|bn Бруней|bf Буркина-Фасо|bi Бурунди|bt Бутан|vu Вануату|va Ватикан|gb Великобритания|hu Венгрия|ve Венесуэла|vg Виргинские о-ва (Великобритания)|vi Виргинские о-ва (США)|tl Восточный Тимор|vn Вьетнам|ga Габон|ht Гаити|gy Гайана|gm Гамбия|gh Гана|gt Гватемала|gn Гвинея|gw Гвинея-Бисау|de Германия|gg Гернси|gi Гибралтар|hn Гондурас|hk Гонконг (САР)|gd Гренада|gl Гренландия|gr Греция|ge Грузия|gu Гуам|dk Дания|je Джерси|dj Джибути|dm Доминика|do Доминиканская Республика|eg Египет|zm Замбия|eh Западная Сахара|zw Зимбабве|il Израиль|in Индия|id Индонезия|jo Иордания|iq Ирак|ir Иран|ie Ирландия|is Исландия|es Испания|it Италия|ye Йемен|kp КНДР|cv Кабо-Верде|kz Казахстан|kh Камбоджа|cm Камерун|ca Канада|qa Катар|ke Кения|cy Кипр|kg Киргизия|ki Кирибати|cn Китай|cc Кокосовые о-ва|co Колумбия|km Коморы|cg Конго - Браззавиль|cd Конго - Киншаса|xk Косово|cr Коста-Рика|ci Кот-д’Ивуар|cu Куба|kw Кувейт|cw Кюрасао|la Лаос|lv Латвия|ls Лесото|lr Либерия|lb Ливан|ly Ливия|lt Литва|li Лихтенштейн|lu Люксембург|mu Маврикий|mr Мавритания|mg Мадагаскар|mo Макао (САР)|mw Малави|my Малайзия|ml Мали|mv Мальдивы|mt Мальта|ma Марокко|mh Маршалловы о-ва|mx Мексика|mz Мозамбик|md Молдова|mc Монако|mn Монголия|ms Монтсеррат|mm Мьянма (Бирма)|na Намибия|nr Наоэро (Науру)|np Непал|ne Нигер|ng Нигерия|nl Нидерланды|ni Никарагуа|nu Ниуэ|nz Новая Зеландия|nc Новая Каледония|no Норвегия|ae ОАЭ|om Оман|pk Пакистан|pw Палау|ps Палестинские территории|pa Панама|pg Папуа — Новая Гвинея|py Парагвай|pe Перу|pl Польша|pt Португалия|pr Пуэрто-Рико|kr Республика Корея|ru Россия|rw Руанда|ro Румыния|sv Сальвадор|ws Самоа|sm Сан-Марино|st Сан-Томе и Принсипи|sa Саудовская Аравия|mk Северная Македония|mp Северные Марианские о-ва|sc Сейшельские о-ва|sn Сенегал|vc Сент-Винсент и Гренадины|kn Сент-Китс и Невис|lc Сент-Люсия|rs Сербия|sg Сингапур|sx Синт-Мартен|sy Сирия|sk Словакия|si Словения|us Соединенные Штаты|sb Соломоновы о-ва|so Сомали|sd Судан|sr Суринам|sl Сьерра-Леоне|tj Таджикистан|th Таиланд|tw Тайвань|tz Танзания|tg Того|tk Токелау|to Тонга|tt Тринидад и Тобаго|tv Тувалу|tn Тунис|tm Туркменистан|tr Турция|tc Тёркс и Кайкос|ug Уганда|uz Узбекистан|ua Украина|uy Уругвай|gb-wls Уэльс|fo Фарерские о-ва|fm Федеративные Штаты Микронезии|fj Фиджи|ph Филиппины|fi Финляндия|fk Фолклендские о-ва|fr Франция|pf Французская Полинезия|tf Французские Южные территории|hr Хорватия|cf Центрально-Африканская Республика|td Чад|me Черногория|cz Чехия|cl Чили|ch Швейцария|se Швеция|gb-sct Шотландия|lk Шри-Ланка|ec Эквадор|gq Экваториальная Гвинея|er Эритрея|sz Эсватини|ee Эстония|et Эфиопия|gs Южная Георгия и Южные Сандвичевы о-ва|za Южно-Африканская Республика|ss Южный Судан|jm Ямайка|jp Япония|im о-в Мэн|nf о-в Норфолк|cx о-в Рождества|sh о-в Св. Елены|ky о-ва Кайман|ck о-ва Кука|pn о-ва Питкэрн".split('|').forEach((x, i) => { const k = x.indexOf(' '); NAT[x.slice(0, k)] = { i, n: x.slice(k + 1) }; });
/* с какого года действует современный флаг: список Википедии о датах принятия флагов */
const NAT_YEAR = {}; 'dk1625 nl1660 gb1801 ar1812 cl1817 pe1825 uy1828 fr1794 tn1831 be1831 py1842 tr1844 lu1845 lr1847 bo1851 co1861 sm1862 do1863 ad1866 jp1868 gt1871 to1875 mc1881 kr1883 ch1889 no1899 ec1900 au1901 nz1902 cu1902 se1906 cr1906 ni1908 pt1911 sv1912 al1912 ma1915 th1917 at1918 fi1918 ee1918 ie1919 de1919 pl1919 lv1921 pa1925 jo1928 tw1928 va1929 li1937 lb1943 is1944 id1945 vn1945 it1946 in1947 pk1947 kp1948 il1948 ws1949 cn1949 mg1958 gn1958 cf1958 bn1959 td1959 ne1959 ci1959 tg1960 so1960 us1960 ga1960 cy1960 sn1960 ng1960 ml1961 sl1961 kw1961 dz1962 jm1962 tt1962 ug1962 np1962 my1963 ke1963 tz1964 mt1964 zm1964 ca1965 gm1965 mv1965 sg1965 gh1966 gy1966 bw1966 bb1966 ag1967 bi1967 nr1968 mu1968 mx1968 sz1968 bt1969 sd1970 fj1970 qa1971 ae1971 bd1972 lk1972 sa1973 bs1973 gw1973 gd1974 cm1975 st1975 pg1975 nu1975 ao1975 sr1975 la1975 eh1976 dj1977 sb1977 fm1978 gr1978 lc1979 mh1979 ki1979 ck1979 gq1979 zw1980 ir1980 vu1980 pw1981 bz1981 es1981 mz1983 kn1983 bf1984 eg1984 vc1985 ht1986 ps1988 lt1988 ro1989 na1990 ye1990 hu1990 hr1990 bj1990 am1990 dm1990 md1990 bg1990 az1991 cg1991 si1991 ru1991 uz1991 mn1992 ua1992 tm1992 br1992 kz1992 sk1992 cv1992 hn2026 tj1992 cz1993 er1993 kh1993 za1994 om1995 by1995 mk1995 sc1996 et1996 tv1997 ba1998 ph1998 km2001 rw2001 bh2002 tl2002 ge2004 me2004 rs2004 cd2006 ve2006 ls2006 iq2008 xk2008 mm2010 ly2011 ss2011 mw2012 mr2017 sy2024'.split(' ').forEach((x) => { NAT_YEAR[x.slice(0, 2)] = +x.slice(2); });
const NAT_COLS = 16, NAT_ROWS = Math.ceil(Object.keys(NAT).length / NAT_COLS);
const FLAG_COLORS = { w: '#f4f1e6', k: '#22262a', r: '#c62f35', d: '#7c2430', o: '#dd7a2c', y: '#efc240', g: '#3c8c4c', e: '#1f5a3c', s: '#6db3d8', b: '#2f62ae', n: '#22356f', p: '#74498c', c: '#8a5a3a', a: '#8e9598' };
const FLAG_NAMES = { w: 'белый', k: 'чёрный', r: 'красный', d: 'бордовый', o: 'оранжевый', y: 'золотой', g: 'зелёный', e: 'тёмно-зелёный', s: 'голубой', b: 'синий', n: 'тёмно-синий', p: 'фиолетовый', c: 'коричневый', a: 'серый' };
/* узоры на поле 96×72; a, b, c — три цвета */
const R4 = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, P4 = (d, f) => `<path d="${d}" fill="${f}"/>`;
/* британский юнион (old — без косого красного креста Ирландии) и круг из тринадцати звёзд */
const UNION = (old, w, r) => P4('M0 0h12l36 27L84 0h12v9L60 36l36 27v9H84L48 45 12 72H0v-9l36-27L0 9z', w) + (old ? '' : P4('M0 0l36 27h-7L0 5zM96 0L67 22h-7L89 0zM0 72l29-22h7L7 72zM96 72L60 45h7l29 22z', r)) + R4(38, 0, 20, 72, w) + R4(0, 26, 96, 20, w) + R4(42, 0, 12, 72, r) + R4(0, 30, 96, 12, r);
const RING13 = (f) => Array.from({ length: 13 }, (x, i) => { const t = Math.PI * 2 * i / 13; return `<circle cx="${(22 + Math.sin(t) * 13).toFixed(1)}" cy="${(19.4 - Math.cos(t) * 13).toFixed(1)}" r="2" fill="${f}"/>`; }).join('');
const PATTERNS = {
  plain: ['Один цвет', (a) => R4(0, 0, 96, 72, a)], h2: ['Две полосы', (a, b) => R4(0, 0, 96, 36, a) + R4(0, 36, 96, 36, b)], h3: ['Три полосы', (a, b, c) => R4(0, 0, 96, 24, a) + R4(0, 24, 96, 24, b) + R4(0, 48, 96, 24, c)],
  v2: ['Две вдоль', (a, b) => R4(0, 0, 48, 72, a) + R4(48, 0, 48, 72, b)], v3: ['Три вдоль', (a, b, c) => R4(0, 0, 32, 72, a) + R4(32, 0, 32, 72, b) + R4(64, 0, 32, 72, c)],
  cant: ['Угол', (a, b) => R4(0, 0, 96, 72, a) + R4(0, 0, 44, 36, b)], many: ['Много полос', (a, b) => R4(0, 0, 96, 72, a) + [1, 3, 5, 7].map((i) => R4(0, i * 8, 96, 8, b)).join('')], cross: ['Прямой крест', (a, b) => R4(0, 0, 96, 72, a) + R4(39, 0, 18, 72, b) + R4(0, 27, 96, 18, b)], nordic: ['Северный крест', (a, b) => R4(0, 0, 96, 72, a) + R4(28, 0, 14, 72, b) + R4(0, 29, 96, 14, b)],
  edged: ['Крест с каймой', (a, b, c) => R4(0, 0, 96, 72, a) + R4(25, 0, 22, 72, c) + R4(0, 25, 96, 22, c) + R4(30, 0, 12, 72, b) + R4(0, 30, 96, 12, b)], salt: ['Косой крест', (a, b) => R4(0, 0, 96, 72, a) + P4('M0 0h13l35 26L83 0h13v10L61 36l35 26v10H83L48 46 13 72H0V62l35-26L0 10z', b)],
  diag: ['Наискосок', (a, b) => R4(0, 0, 96, 72, a) + P4('M96 0v72H0z', b)], band: ['Косая лента', (a, b) => R4(0, 0, 96, 72, a) + P4('M0 72V50L67 0h29v22L29 72z', b)], quart: ['Четверти', (a, b) => R4(0, 0, 96, 72, a) + R4(48, 0, 48, 36, b) + R4(0, 36, 48, 36, b)],
  tri: ['Треугольник', (a, b, c) => R4(0, 0, 96, 36, a) + R4(0, 36, 96, 36, b) + P4('M0 0l46 36L0 72z', c)], frame: ['Рамка', (a, b) => R4(0, 0, 96, 72, b) + R4(9, 9, 78, 54, a)], disc: ['Круг', (a, b) => R4(0, 0, 96, 72, a) + `<circle cx="48" cy="36" r="21" fill="${b}"/>`],
  loz: ['Ромбы', (a, b) => R4(0, 0, 96, 72, a) + P4([0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => `M${i * 24 + 12} ${j * 24}l12 12-12 12-12-12z`).join('')).join(''), b)], stcant: ['Полосы и угол', (a, b, c) => R4(0, 0, 96, 72, a) + [1, 3, 5, 7].map((i) => R4(0, i * 8, 96, 8, b)).join('') + R4(0, 0, 42, 40, c)],
  /* дальше — узоры настоящих исторических флагов: третье поле 1 прячет их из окна «Свой флаг» */
  union: ['Юнион до 1801 года', (a, b, c) => R4(0, 0, 96, 72, a) + UNION(1, b, c), 1], ens: ['Флаг с юнионом в углу', (a) => R4(0, 0, 96, 72, a) + `<g transform="scale(.46)">${R4(0, 0, 96, 72, FLAG_COLORS.n)}${UNION(0, FLAG_COLORS.w, FLAG_COLORS.r)}</g>`, 1], ensarm: ['Флаг с юнионом и щитом', (a, b, c) => PATTERNS.ens[1](a) + P4('M62 28h18v11c0 7-4 10-9 12-5-2-9-5-9-12z', c) + P4('M65 31h12v7H65z', b), 1],
  usa13: ['Тринадцать звёзд', (a, b, c) => R4(0, 0, 96, 72, a) + [1, 3, 5, 7, 9, 11].map((i) => R4(0, i * 72 / 13, 96, 72 / 13, b)).join('') + R4(0, 0, 44, 72 * 7 / 13, c) + RING13(b), 1], csa: ['Три полосы и угол', (a, b, c) => R4(0, 0, 96, 72, a) + R4(0, 24, 96, 24, b) + R4(0, 0, 40, 48, c), 1],
  five: ['Пять полос', () => ['r', 'y', 'b', 'w', 'k'].map((k, i) => R4(0, i * 14.4, 96, 14.6, FLAG_COLORS[k])).join(''), 1], vier: ['Три полосы и край', (a, b, c) => R4(0, 0, 96, 24, a) + R4(0, 24, 96, 24, b) + R4(0, 48, 96, 24, c) + R4(0, 0, 24, 72, FLAG_COLORS.g), 1],
  iraq: ['Три полосы и трапеция', (a, b, c) => R4(0, 0, 96, 24, a) + R4(0, 24, 96, 24, b) + R4(0, 48, 96, 24, c) + P4('M0 0l34 24v24L0 72z', FLAG_COLORS.r), 1], austh: ['Австро-Венгрия', (a, b, c) => R4(0, 0, 96, 24, a) + R4(0, 24, 96, 24, b) + R4(0, 48, 48, 24, a) + R4(48, 48, 48, 24, c), 1],
  nap: ['Ромб в поле', (a, b, c) => R4(0, 0, 96, 72, a) + P4('M48 0l48 36-48 36L0 36z', b) + R4(26, 18, 44, 36, c), 1]
};
const star = (n, R, r) => 'M' + Array.from({ length: n * 2 }, (x, i) => { const q = i % 2 ? r : R, t = Math.PI * i / n - Math.PI / 2; return `${(48 + Math.cos(t) * q).toFixed(1)} ${(36 + Math.sin(t) * q).toFixed(1)}`; }).join('L') + 'z';
/* знаки в центре */
const SIGNS = {
  none: ['Без знака', ''], star: ['Звезда', star(5, 19, 7.6)], sun: ['Солнце', star(12, 20, 12)], crown: ['Корона', 'M30 50l-3-24 12 10 9-17 9 17 12-10-3 24z'], tower: ['Башня', 'M34 54V28h-3V18h7v5h6v-5h8v5h6v-5h7v10h-3v26h-9V43a5 5 0 0 0-10 0v11z'],
  swords: ['Мечи', 'M31 17l22 24 5-5 3 3-4 5 8 8-4 4-8-8-5 4-3-3 4-5L29 20zM65 17l-15 17-4-4 17-14zM43 41l-4 3-4-3-3 3 5 4-8 8 4 4 8-8 4 5 3-3-4-5 3-3z'], shield: ['Щит', 'M31 18h34v18c0 11-8 17-17 21-9-4-17-10-17-21z'], tree: ['Дерево', 'M48 13l14 17h-7l11 14H52v13h-8V44H30l11-14h-7z'],
  moon: ['Полумесяц', 'M58 21a18 18 0 1 0 0 30 15 15 0 1 1 0-30z'], eagle: ['Орёл', 'M46 15l5-2 4 3-4 3v4l4-3 4 2 9-6 3 5-2 4 2 4-4 3-1 5-5 1-3 4-6-1 2 7 5 4-6 0-5 5-5-5-6 0 5-4 2-7-6 1-3-4-5-1-1-5-4-3 2-4-2-4 3-5 9 6 4-2 4 3v-5z'], tamga: ['Тамга', 'M28 18h40v7h-9v11h9v7H51.500v13h-7V43H28v-7h9V25h-9zM44 25v11h8V25z'],
  rings: ['Три кольца', 'M48 14a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM36 36a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM60 36a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'], disc: ['Круг', 'M48 20a16 16 0 1 1 0 32 16 16 0 0 1 0-32z'], horsetail: ['Бунчук', 'M46 10h4l2 6h-2v3c9 2 12 9 11 20-2-3-3-4-5-5 0 5-1 8-3 11-1-3-1-5-3-7v22h-4V38c-2 2-2 4-3 7-2-3-3-6-3-11-2 1-3 2-5 5-1-11 2-18 11-20v-3h-2z'],
  dragon: ['Дракон', 'M71 20l-8-4-3 3-8-3c-9-1-14 6-11 12 3 5 12 5 14 9 1 4-5 6-10 4-5-3-10-2-14 2l-6-2 3 5-4 4 7 0c3-3 6-4 10-2 9 5 21 1 21-8 0-9-11-9-14-13-1-3 2-5 6-4l5 4 8 1-3-4 5-1z'], key: ['Ключ', 'M48 12a10 10 0 0 1 3 19.500V56h-6v-3h-7v-5h7v-4h-5v-5h5v-7.500A10 10 0 0 1 48 12zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'], fish: ['Рыба', 'M26 36c8-13 24-15 34-5l10-8-3 13 3 13-10-8c-10 10-26 8-34-5zm8-3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z'],
  bow: ['Лук', 'M38 14c18 4 24 13 24 22s-6 18-24 22l-1-4c1-1 2-1 3-2V38H26v-4h14V20l-3-2zM44 21v13h13c-1-6-5-10-13-13zm0 17v13c8-3 12-7 13-13z'], mask: ['Маска', 'M34 16h28v22c0 10-7 16-14 19-7-3-14-9-14-19zm5 10v6h7v-6zm11 0v6h7v-6zM42 42v5h12v-5z'],
  ship: ['Корабль', 'M46 14h4v28h-4zM52 17c12 5 14 14 13 23H52zM44 20v20H31c2-9 6-16 13-20zM27 44h42c-2 8-7 12-12 13H39c-5-1-10-5-12-13z'], anchor: ['Якорь', 'M45 26a7 7 0 1 1 6 0v3h8v5h-8v17c6-1 10-4 12-9h-5l8-9 7 11h-4c-3 9-10 14-21 14s-18-5-21-14h-4l7-11 8 9h-5c2 5 6 8 12 9V34h-8v-5h8z'],
  lily: ['Лилия', 'M48 12c6 7 8 13 5 24h3c0-8 5-13 11-11 5 2 5 10-1 12 0-4-4-4-5 0-1 3-4 5-8 5v3h-3l3 11h-10l3-11h-3v-3c-4 0-7-2-8-5-1-4-5-4-5 0-6-2-6-10-1-12 6-2 11 3 11 11h3c-3-11-1-17 5-24z'], ring: ['Кольцо', 'M48 17a19 19 0 1 1 0 38 19 19 0 0 1 0-38zm0 7a12 12 0 1 0 0 24 12 12 0 0 0 0-24z'], gem: ['Ромб', 'M48 14l20 22-20 22-20-22z'], peak: ['Горы', 'M22 54l17-30 9 15 7-10 19 25z'], square: ['Квадрат', 'M33 21h30v30H33z'], tiger: ['Тигр', 'M20 33c0-5 3-9 8-9l1-3 3 3c3 1 5 3 7 5h22c5 0 8 2 10 5 3-1 4-4 3-8-1-3 0-6 4-6l1 3c-2 1-1 3 0 5 1 6-1 10-6 11l1 6 3 7h-6l-5-8-3 8h-6l2-10H44l-1 10h-6l0-9-4 9h-6l4-13c-1-2-2-3-3-5-4 1-8 0-8-4zM43 31l2 7 2-7zM51 31l2 7 2-7zM59 31l2 7 2-7z'], boar: ['Кабан', 'M21 38l6-5 1-7 5 3c8-7 24-8 33-2 4 2 5 6 5 10l3-3 1 3-4 5-2 9h-6l-1-8c-6 2-12 2-17 1l-2 7h-6l-1-9-8-1-6 3z'], peacock: ['Павлин', 'M34 17l4 2-1 5c1 5 5 8 9 9 8-9 19-12 29-9-2 11-11 20-24 22l-1 7h4v3H43v-3h3l1-7c-9-2-14-9-14-18l-5-3 4-2z'], elephant: ['Слон', 'M27 34c1-8 8-12 17-12h9c3-4 9-5 13-2 4 2 6 6 6 11v13c0 3 2 4 4 2l1 3c-4 4-9 2-9-4v-6c-2 2-4 2-6 2v15h-8V45H42v11h-8V44c-2-1-3-3-3-5l-3 9-2-1z'], wave: ['Волны', 'M24 30q6-8 12 0t12 0 12 0 12 0v7q-6 8-12 0t-12 0-12 0-12 0zM24 45q6-8 12 0t12 0 12 0 12 0v7q-6 8-12 0t-12 0-12 0-12 0z']
};
/* Флаги всех стран игры, 1000–1900 годы. Запись: код, насколько флаг настоящий, рисунок, затем «год рисунок», если флаг менялся.
   2 — настоящий, упрощён; 1 — по старым описаниям, картам и гербам; 0 — условный: как выглядел настоящий, неизвестно. */
const OLD_FLAGS = {};
const fullFlag = (t) => { if (t.startsWith('n:')) return t; const [p, c, sign, col] = t.split(':'); return `c:${p}:${c[0]}:${c[1] || c[0]}:${c[2] || c[1] || c[0]}:${sign || 'none'}:${col || 'w'}`; };
"england 2 cross:wr|scotland 2 salt:bw|britain 2 n:gb|france 2 plain:n:lily:y 1794 n:fr|castile 2 plain:r:tower:y|leon 1 quart:wr|spain 2 salt:wr 1785 h3:ryr|newspain 2 salt:wr|peru 2 salt:wr|granada 2 salt:wr|guarani 1 salt:wr|aragon 2 many:yr|portugal 2 plain:w:shield:b 1830 v2:bw:shield:r|brazil 1 plain:w:ring:y 1822 plain:g:gem:y|cordoba 1 h3:gwg|hre 2 plain:y:eagle:k|austria 2 h3:rwr|prussia 2 plain:w:eagle:k|saxony 2 many:yk 1815 h2:wg|germany 2 h3:kwr|teutons 2 cross:wk|poland 2 plain:r:eagle:w|lithuania 1 plain:r:swords:w|bohemia 2 h2:wr|hungary 2 many:rw 1848 h3:rwg|denmark 2 nordic:rw|norway 1 plain:r:crown:y 1821 edged:rbw|sweden 2 nordic:by|neth 2 h3:owb 1650 h3:rwb|voc 2 h3:rwb|guiana 2 h3:rwb|cape 2 h3:rwb 1806 n:gb|venice 1 frame:dy:tower:y|papal 1 v2:dy:key:w 1808 v2:yw:key:a|naples 1 plain:b:lily:y 1738 plain:w:shield:b|norman 1 band:br|italy 2 v3:gwr|serbia 1 plain:r:eagle:w 1835 h3:rbw|bulgaria 0 h2:ge 1878 h3:wgr|byzantium 1 cross:dy|galicia 1 plain:b:crown:y|rus 0 plain:r:shield:y|novgorod 0 frame:wb:tower:b|moscow 0 plain:d:sun:y|russia 2 h3:wbr|rusam 2 h3:wbr|kazan 0 frame:ge:moon:y|crimea 1 plain:s:tamga:y|jochi 1 plain:w:tamga:r|horde 1 plain:w:tamga:r|volgabul 0 h2:eg:moon:w|ottoman 1 plain:r:moon:w 1793 n:tr|ilkhan 1 plain:y:gem:r|chagatai 1 plain:y:moon:w|timur 1 plain:b:rings:y|timurid 1 plain:b:rings:y|mongol 0 plain:n:horsetail:w|mongolemp 0 plain:s:horsetail:w|yuan 0 plain:b:disc:y|ming 0 plain:r:sun:y|qing 1 plain:y:dragon:b|song 0 frame:ry|liao 0 plain:k:sun:y|jin 0 frame:yk:disc:k|goryeo 0 plain:e:gem:y|joseon 0 plain:b:sun:w 1883 n:kr|japan 2 disc:wr|viet 0 frame:yr:dragon:r|khmer 0 plain:d:tower:y|sukhothai 0 h2:dy|ayutthaya 1 plain:r|burma 0 frame:wg:sun:g|srivijaya 0 plain:n:ship:y|majapahit 1 many:rw|malacca 0 plain:w:ship:g|delhi 1 v3:wkw|lodi 0 plain:e:moon:w|mughal 1 plain:g:sun:y|bengal 0 h2:gw:moon:y|pala 0 plain:o:tree:e|chola 0 plain:r:bow:y|pandya 1 plain:r:fish:y|vijay 0 plain:o:swords:k|maratha 1 plain:o|eic 1 cant:rn|durrani 0 h3:keg|persia 1 frame:wg:sun:y|buyid 0 h2:kw|ghazni 0 plain:e:moon:y|qarakhan 0 plain:s:moon:w|oghuz 1 plain:w:tamga:k|uzbek 0 v2:bg:moon:w|kazakh 0 plain:s:horsetail:y|moghul 0 h2:ys|bukhara 0 plain:g:moon:y|khiva 0 frame:kg:moon:w|dzungar 0 plain:o:horsetail:n|oman 2 plain:r|fatimid 1 frame:wg|zirid 0 h2:wg:moon:r|mamluk 1 plain:y:moon:w|hafsid 1 plain:w:moon:p|zayyanid 1 plain:b:moon:w|marinid 1 frame:ry:star:y|morocco 2 plain:r|ethiopia 1 plain:y:crown:r 1897 h3:gyr|makuria 0 cross:oe|adal 0 h2:rw:moon:y|sennar 0 plain:g:swords:y|darfur 0 h2:we|kanem 0 plain:s:ring:w|bornu 0 h2:ns|ghana 0 plain:y:sun:d|gao 0 h2:yc|mali 0 frame:ye:sun:e|songhai 0 plain:n:sun:y|benin 0 plain:r:mask:y|asante 0 h3:yke|oyo 0 plain:c:bow:y|buganda 0 v3:rwr:shield:c|lunda 0 band:cy|rozvi 0 plain:a:tower:d|mutapa 0 plain:c:swords:y|zimbabwe 0 plain:g:tower:a|kongo 0 plain:n:star:y|zulu 0 plain:w:shield:k|swahili 0 plain:d:ship:w|cahokia 0 plain:c:peak:y|mounds 0 plain:o:peak:k|pueblo 0 disc:or|toltec 0 plain:d:sun:o|maya 0 plain:e:gem:s|nahua 0 quart:gr|aztec 0 plain:g:sun:r|iroquois 1 plain:p:tree:w|comanche 0 h2:oc|lakota 0 plain:w:sun:r|haida 0 v2:kr|inuit 0 h2:sw|thule 0 plain:w:gem:s|norse 0 plain:s:ship:w|hbc 1 cant:rn|usa 2 n:us|mexico 2 n:mx|argentina 2 n:ar|colombia 2 h3:ybr|sican 0 plain:y:gem:d|tiwanaku 0 plain:a:sun:y|wari 0 quart:do|muisca 0 disc:ey|marajo 0 many:cw|tupi 0 plain:g:bow:r|mapuche 1 plain:b:star:w|chimor 0 plain:o:wave:n|inca 0 frame:ry:sun:y|aymara 0 quart:gy|kitu 0 plain:n:peak:w|carib 0 plain:s:bow:r|tehuelche 0 h2:cs|tonga 1 plain:r:ring:w 1875 n:to|samoa 0 plain:e:star:w 1886 cross:rw:star:k|fiji 0 plain:c:ship:w 1871 v2:sw:shield:r|highlands 0 plain:e:peak:y|yolngu 0 plain:o:sun:w|noongar 0 plain:y:tree:k|kulin 0 plain:g:wave:w|maori 0 plain:d:wave:w 1834 cross:wr:star:n|kanak 0 plain:b:tree:y|vanuatu 0 plain:k:ring:y|papua 0 band:ry|eora 0 plain:s:fish:w".split('|').forEach((x) => { const [id, real, first, ...more] = x.split(' '), L = [[0, fullFlag(first)]]; for (let i = 0; i < more.length; i += 2) L.push([+more[i], fullFlag(more[i + 1])]); OLD_FLAGS[id] = { real: +real, L }; });
/* знаки новых стран берём из их словаря; до средних веков все они условные */
for (const id in FOLK) if (!OLD_FLAGS[id] && FOLK[id].fl) OLD_FLAGS[id] = { real: FOLK[id].fl.startsWith('n:') ? 2 : 0, L: [[0, fullFlag(FOLK[id].fl)]] };
OLD_FLAGS.germany.L.push([1919, fullFlag('h3:kry')], [1933, fullFlag('plain:a:eagle:k')], [1949, 'n:de']); OLD_FLAGS.chinar.L.push([1928, 'n:tw']); OLD_FLAGS.persia.L.push([1907, fullFlag('h3:gwr:sun:y')]); OLD_FLAGS.siam.L.push([1917, 'n:th']); OLD_FLAGS.canada.L.push([1965, 'n:ca']); OLD_FLAGS.safrica.L.push([1994, 'n:za']); OLD_FLAGS.iraqk.L.push([2008, 'n:iq']); OLD_FLAGS.spain.L.push([1981, 'n:es']); OLD_FLAGS.portugal.L.push([1911, 'n:pt']); OLD_FLAGS.brazil.L.push([1889, 'n:br']); OLD_FLAGS.saudi.L.push([1973, 'n:sa']); OLD_FLAGS.colombia.L.push([1861, 'n:co']); OLD_FLAGS.ethiopia.L.push([1996, 'n:et']); OLD_FLAGS.oman.L.push([1995, 'n:om']); OLD_FLAGS.italy.L.push([1946, 'n:it']); OLD_FLAGS.greecek.L.push([1978, 'n:gr']);
/* Проверка по истории (декабрь 2026): у каких стран флаг менялся и насколько каждый из рисунков настоящий.
   код|год точность рисунок;… — запись целиком заменяет строку выше. */
`usa|0 2 usa13:rwn;1795 2 n:us
usa0|0 2 usa13:rwn
britain|0 2 union:nwr;1801 2 n:gb
england|0 1 plain:r:dragon:y;1190 2 cross:wr
scotland|0 0 plain:b:crown:w;1385 2 salt:bw
france|0 2 plain:n:lily:y;1794 2 n:fr;1815 2 plain:w:lily:y;1830 2 n:fr
spain|0 1 quart:rw;1506 2 salt:wr;1785 2 h3:ryr;1931 2 h3:ryp;1939 2 h3:ryr:eagle:k;1981 2 n:es
laplata|0 2 salt:wr
chilecap|0 2 salt:wr
denmark|0 0 plain:r:eagle:k;1219 2 nordic:rw
norway|0 0 plain:r:ship:w;1280 1 plain:r:crown:y;1537 2 nordic:rw;1821 2 edged:rbw
sweden|0 0 plain:b:ship:y;1364 1 plain:b:crown:y;1562 2 nordic:by
hre|0 1 cross:rw;1250 2 plain:y:eagle:k
prussia|0 2 plain:w:eagle:r;1701 2 plain:w:eagle:k
poland|0 0 plain:r:eagle:w;1295 2 plain:r:eagle:w
polandr|0 2 h2:wr
bohemia|0 1 plain:w:eagle:k;1212 2 h2:wr
hungary|0 0 plain:r;1190 2 many:rw;1848 2 h3:rwg
hungaryr|0 2 h3:rwg
austriar|0 2 h3:rwr
lithuan|0 2 h3:ygr
balticr|0 1 h3:bkw
gdr|0 2 h3:kry
yugo|0 2 h3:bwr;1946 2 h3:bwr:star:r
romania|0 2 h3:ryb;1867 2 n:ro
greecek|0 2 cross:bw;1978 2 n:gr
serbia|0 1 plain:y:eagle:r;1835 2 h3:rbw
bulgaria|0 0 h2:ge;1878 2 h3:wgr
byzantium|0 0 cross:dy;1261 1 cross:ry
latin|0 1 cross:ry
papal|0 1 plain:r:key:w;1700 2 v2:ry:key:w;1808 2 v2:yw:key:a
italy|0 2 v3:gwr:shield:r;1946 2 n:it
italyn|0 2 nap:rwg
sicilyk|0 1 plain:w:eagle:k
savoy|0 2 cross:rw
bavariak|0 2 loz:wb
warsaw|0 1 plain:r:eagle:w
kalmar|0 2 nordic:yr
burgdy|0 2 salt:wr
milan|0 1 plain:w:dragon:b
swordb|0 1 cross:wr:swords:r
cordoba|0 1 plain:w
russia|0 0 plain:r:eagle:y;1693 2 h3:wbr;1858 2 h3:kyw;1896 2 h3:wbr
rusam|0 2 h3:wbr;1806 2 h3:wbr:eagle:k
ussr|0 2 plain:r:star:y
csa|0 2 csa:rwn
canada|0 2 ensarm:rwg;1965 2 n:ca
hbc|0 2 ens:r
eic|0 2 stcant:wrn
centralam|0 2 h3:bwb
portugal|0 1 cross:wb;1248 2 plain:w:shield:b;1830 2 v2:bw:shield:r;1911 2 n:pt
oman|0 2 plain:r;1995 2 n:om
ayyubid|0 1 plain:y:eagle:r
abbasid|0 1 plain:k
caliph|0 1 plain:w
egyptp|0 1 plain:r:moon:w
egyptk|0 2 plain:g:moon:w
tunis|0 2 n:tn
zanzibar|0 2 plain:r
buren|0 2 vier:rwb
congofree|0 2 plain:b:star:y
safrica|0 2 ensarm:rwo;1928 2 h3:owb;1994 2 n:za
ottoman|0 1 plain:r:moon:w;1793 2 plain:r:moon:w;1844 2 n:tr
afghan|0 2 plain:k;1901 2 plain:k:tower:w;1930 2 v3:kre:tower:w
saudi|0 1 plain:g:swords:w;1932 2 plain:g:swords:w;1973 2 n:sa
yemeni|0 0 plain:r;1918 2 plain:r;1927 2 plain:r:swords:w
iraqk|0 2 iraq:kwg;1959 1 h3:kwg;2008 2 n:iq
siam|0 2 plain:r:ring:w;1817 2 plain:r:elephant:w;1917 2 n:th
ceylonr|0 2 plain:d:swords:y
burmau|0 2 cant:rb:star:w
brunei|0 1 plain:y
aceh|0 1 plain:r:moon:w
japan|0 1 disc:wr;1854 2 disc:wr
qing|0 1 plain:y:dragon:b;1862 2 plain:y:dragon:b
chinar|0 2 five:r;1928 2 n:tw
mongolb|0 2 plain:y:horsetail:r;1921 2 plain:r:horsetail:y;1945 2 n:mn
tibetk|0 1 band:sr:peak:w
fiji|0 0 plain:c:ship:w;1871 2 v2:sw:shield:r;1970 2 n:fj
ethiopia|0 1 plain:y:crown:r;1897 2 h3:gyr;1996 2 n:et
paraguay|0 2 h3:rwb;1842 2 n:py
austria|0 2 h3:rwr;1804 2 h2:ky;1918 2 h3:rwr
almohad|0 1 plain:w
fatimid|0 1 plain:w
marinid|0 1 plain:w
morocco|0 1 plain:w;1666 2 plain:r;1915 2 n:ma
persia|0 1 plain:g:sun:y;1736 1 many:yr;1751 1 frame:wg:sun:y;1797 1 plain:w:sun:y;1896 2 frame:wg:sun:y;1907 2 h3:gwr:sun:y;1980 2 n:ir
durrani|0 1 plain:k
rashidi|0 2 plain:r:moon:y
sokoto|0 2 plain:g
ilkhan|0 1 plain:y:square:r
chagatai|0 1 plain:w:square:y
burma|0 1 plain:w:peacock:g
chola|0 1 plain:r:tiger:y
vijay|0 1 plain:y:boar:r
chalukya|0 0 plain:r:boar:y
maratha|0 2 plain:o
georgia|0 1 cross:wr
iberiak|0 0 cross:wr
tayson|0 1 plain:r
nguyen|0 0 plain:y
merina|0 1 plain:r;1810 2 h2:wr
sakalava|0 1 h3:rkw
colombia|0 2 h3:ybr;1834 2 v3:rby;1861 2 n:co
samoa|0 0 plain:e:star:w;1858 2 plain:r:moon:w;1886 1 cross:rw:star:k;1949 2 n:ws
brazil|0 1 plain:w:ring:y;1822 2 plain:g:gem:y;1889 2 n:br
joseon|0 0 plain:b:sun:w;1883 2 n:kr
maori|0 0 plain:d:wave:w;1834 2 cross:wr:star:n
tonga|0 1 plain:r:ring:w;1875 2 n:to`.split('\n').forEach((x) => { const [id, L] = x.split('|'); OLD_FLAGS[id] = { real: +L.split(' ')[1], L: L.split(';').map((q) => { const [y, r, f] = q.split(' '); return [+y, fullFlag(f), +r]; }) }; });
const GAIN = { ghanar: 'n:gh', nigeria: 'n:ng', congor: 'n:cd', malir: 'n:ml', madagr: 'n:mg', tanzania: 'n:tz', algeriar: 'n:dz', angolar: 'n:ao', zimbabr: 'n:zw', kazakr: 'n:kz', ukraine: 'n:ua', sudanr: 'n:sd' }; for (const id in GAIN) OLD_FLAGS[id] = { real: 2, L: [[0, GAIN[id]]] };
/* годы жизни страны: ~ примерно, p — народ */
const STATE_YEARS = {}; 'england:927-1707 scotland:843-1707 britain:1707- france:843- castile:1035-1479 leon:910-1230 spain:1479- newspain:1535-1821 peru:1542-1824 granada:1717-1819 guarani:p aragon:1035-1707 portugal:1139- brazil:1500- cordoba:929-1031 hre:962-1806 austria:1453-1918 prussia:1525-1918 saxony:1356-1918 germany:1871- teutons:1230-1525 poland:966- lithuania:1236-1795 bohemia:1198-1918 hungary:1000- denmark:~965- norway:~872- sweden:~970- neth:1581- voc:1602-1799 guiana:1667-1954 cape:1652-1910 venice:697-1797 papal:756-1870 naples:1282-1816 norman:911-1204 italy:1861- serbia:1217- bulgaria:681- byzantium:395-1453 galicia:1199-1349 rus:882-1240 novgorod:1136-1478 moscow:1263-1547 russia:1547- rusam:1799-1867 kazan:1438-1552 crimea:1441-1783 jochi:1242-1502 horde:1242-1502 volgabul:~900-1236 ottoman:1299-1922 ilkhan:1256-1335 chagatai:~1227-1347 timur:1370-1405 timurid:1405-1507 mongol:p mongolemp:1206-1368 yuan:1271-1368 ming:1368-1644 qing:1636-1912 song:960-1279 liao:916-1125 jin:1115-1234 goryeo:918-1392 joseon:1392-1897 japan:~600- viet:1054-1804 khmer:802-1431 sukhothai:1238-1438 ayutthaya:1351-1767 burma:849-1885 srivijaya:~670-~1290 majapahit:1293-1527 malacca:~1400-1511 delhi:1206-1526 lodi:1451-1526 mughal:1526-1857 bengal:1352-1576 pala:~750-~1161 chola:~848-1279 pandya:~590-~1345 vijay:1336-1646 maratha:1674-1818 eic:1600-1874 durrani:1747-1823 persia:1501- buyid:934-1062 ghazni:977-1186 qarakhan:840-1212 oghuz:1378-1501 uzbek:1500-1601 kazakh:~1465-1847 moghul:1347-~1680 bukhara:1500-1920 khiva:1511-1920 dzungar:1635-1758 oman:~751- fatimid:909-1171 zirid:972-1148 mamluk:1250-1517 hafsid:1229-1574 zayyanid:1235-1556 marinid:1244-1465 morocco:~789- ethiopia:1270- makuria:~500-~1500 adal:1415-1577 sennar:1504-1821 darfur:~1603-1916 kanem:~700-~1380 bornu:~1380-1893 ghana:~300-~1240 gao:~800-~1325 mali:~1235-~1670 songhai:1464-1591 benin:~1180-1897 asante:~1701-1901 oyo:~1300-1896 buganda:~1300- lunda:~1665-~1887 rozvi:~1684-~1834 mutapa:~1430-~1760 zimbabwe:~1220-~1450 kongo:~1390-1914 zulu:1816-1897 swahili:~957-1513 cahokia:~1050-~1350 mounds:p pueblo:p toltec:~900-~1150 maya:p nahua:p aztec:1428-1521 iroquois:p comanche:p lakota:p haida:p inuit:p thule:p norse:~985-~1450 hbc:1670- usa:1776- mexico:1821- argentina:1816- colombia:1819- sican:~750-1375 tiwanaku:~500-~1100 wari:~600-~1100 muisca:p marajo:~400-~1400 tupi:p mapuche:p chimor:~900-~1470 inca:~1200-1533 aymara:~1150-~1470 kitu:p carib:p tehuelche:p tonga:~950- samoa:p fiji:p highlands:p yolngu:p noongar:p kulin:p maori:p kanak:p vanuatu:p papua:p eora:p'.split(' ').forEach((x) => { const [k, v] = x.split(':'); STATE_YEARS[k] = v; });
const lifeOf = (id) => { const v = STATE_YEARS[id]; if (!v) return ''; if (v === 'p') return 'Народ с древней историей'; const [a, b] = v.split('-').map((t) => t.replace('~', 'около ')); return `Страна: ${a} — ${b || 'наши дни'}`; };
const OLD_NOTE = ['условный: каким был настоящий, неизвестно', 'по старым картам и гербам', 'настоящий, упрощён'];
const oldFlag = (id, year) => { const L = OLD_FLAGS[id].L; let f = L[0][1]; for (const [y, t] of L) if (y <= year) f = t; return f; };
/* список для окна выбора: имена берём из самой истории игры */
const oldList = () => { const N = {}, add = (id, n) => { if (!N[id]) N[id] = n; }; for (const m of MAP_ORDER) if (m !== 'now') { for (const e of HISTORY[m].slice(0, 4)) for (const c of e) add(c[0], c[1]); for (const e of COMING[m]) if (!e[7]) add(e[1], e[2]); } return Object.keys(N).filter((id) => Object.hasOwn(OLD_FLAGS, id)).flatMap((id) => OLD_FLAGS[id].L.map(([y, f], i, L) => [N[id] + (L.length > 1 ? (y ? `, с ${y} года` : `, до ${L[i + 1][0]} года`) : ''), f, OLD_NOTE[L[i][2] === undefined ? (y ? Math.max(1, OLD_FLAGS[id].real) : OLD_FLAGS[id].real) : L[i][2]], N[id], L.length > 1 ? (y ? `Флаг: с ${y} года` : `Флаг: до ${L[i + 1][0]} года`) : '', lifeOf(id)])).sort((a, b) => a[0].localeCompare(b[0], 'ru')); };
const goodFlag = (f) => { if (typeof f !== 'string') return false; const p = f.split(':'); return p[0] === 'n' ? p.length === 2 && Object.hasOwn(NAT, p[1]) : p[0] === 'c' && p.length === 7 && Object.hasOwn(PATTERNS, p[1]) && Object.hasOwn(SIGNS, p[5]) && [2, 3, 4, 6].every((i) => p[i] === 'x' || Object.hasOwn(FLAG_COLORS, p[i])); };
/* рисунок флага; x — цвет страны на карте */
const flagSvg = (f, x) => { const p = f.split(':'), C = (k) => (k === 'x' ? x || '#8f918b' : FLAG_COLORS[k]), s = SIGNS[p[5]][1]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72" width="96" height="72">${PATTERNS[p[1]][1](C(p[2]), C(p[3]), C(p[4]))}${s ? `<path d="${s}" fill="${C(p[6])}" stroke="rgba(20,26,28,.55)" stroke-width="1.6" fill-rule="evenodd"/>` : ''}</svg>`; };
/* флаг страны: выбранный, исторический или составленный из её цвета */
const flagSpec = (id, k, year) => {
  if (k && k.fl && goodFlag(k.fl)) return k.fl; if (Object.hasOwn(OLD_FLAGS, id)) return oldFlag(id, year === undefined ? 1000 : year);
  let h = 7; for (const ch of id) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const L = ['h2', 'h3', 'v3', 'plain', 'band', 'quart', 'frame', 'v2', 'diag', 'disc'], S = ['sun', 'star', 'crown', 'tower', 'shield', 'tree', 'gem', 'peak', 'swords', 'ring'], l = L[h % L.length], two = 'wykw'[(h >>> 4) % 4], sign = l === 'plain' || l === 'frame' ? S[(h >>> 7) % S.length] : 'none';
  return `c:${l}:x:${two}:${l === 'h3' || l === 'v3' ? 'x' : two}:${sign}:${two === 'k' ? 'w' : two}`;
};
const flagTag = (f, x, big) => { const p = f.split(':'), n = p[0] === 'n' && NAT[p[1]].i; return `<fl-g class="${big ? 'big' : ''}" ${x ? `style="--c:${x}"` : ''}>${p[0] === 'n' ? `<s style="background-position:${(n % NAT_COLS) / (NAT_COLS - 1) * 100}% ${Math.floor(n / NAT_COLS) / (NAT_ROWS - 1) * 100}%"></s>` : flagSvg(f, x)}</fl-g>`; };
const flagOf = (g, c, big) => { const k = g.s.c[c]; return flagTag(flagSpec(c, k, g.year()), k.color, big); };

/* флаги на карте: каждый рисуется один раз и хранится картинкой */
Object.assign(MapView.prototype, {
  flagPic(id, k, year) {
    const f = flagSpec(id, k, year), key = f + k.color, M = this.flagMap = this.flagMap || {}; if (key in M) return M[key];
    M[key] = null; const im = new Image(), p = f.split(':'), n = p[0] === 'n' && NAT[p[1]].i;
    im.onload = () => { const q = document.createElement('canvas'); q.width = 48; q.height = 36; const c = q.getContext('2d'); if (p[0] === 'n') c.drawImage(im, n % NAT_COLS * 96, Math.floor(n / NAT_COLS) * 72, 96, 72, 0, 0, 48, 36); else c.drawImage(im, 0, 0, 48, 36); M[key] = q; clearTimeout(this.flagT); this.flagT = setTimeout(() => this.draw(), 60); };
    im.src = p[0] === 'n' ? 'assets/flags.webp' : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(flagSvg(f, k.color)); return null;
  }
});

/* окно выбора: start — текущий флаг, x — цвет страны, done(новый флаг) */
Object.assign(Windows.prototype, {
  flags(name, start, x, done, back) {
    const S = { f: start, tab: start.startsWith('n:') ? 1 : 0, own: start.startsWith('c:') ? start : this.app.store.get('flag', 'c:h3:r:w:b:star:y'), q: '' }; if (!goodFlag(S.own)) S.own = 'c:h3:r:w:b:star:y';
    const cell = (f, n) => `<button data-f="${f}" data-n="${n}" title="${n}" aria-label="${n}" aria-pressed="${f === S.f}">${flagTag(f, x)}</button>`;
    const old = oldList(), low = (t) => t.toLowerCase().replace(/ё/g, 'е');
    const grid = () => {
      const q = low(S.q.trim()), L = S.tab ? Object.keys(NAT).map((k) => [NAT[k].n, 'n:' + k]) : old, R = L.filter((o) => !q || low(o[0]).includes(q));
      return R.length ? R.map((o) => cell(o[1], o[0])).join('') : '<p class="small">Такого флага нет. Попробуйте другое слово.</p>';
    };
    /* описание выбранного флага: страна, годы страны и годы флага */
    const label = () => {
      const p = S.f.split(':'), say = (n, L) => `<b class="flagname">${n}</b>${L.filter(Boolean).map((t) => `<span>${t}</span>`).join('')}`;
      if (S.tab === 2 && p[0] === 'c') return say('Свой рисунок', []);
      if (p[0] === 'n' && S.tab) return say(NAT[p[1]].n, ['Современный флаг', NAT_YEAR[p[1]] ? `Флаг: с ${NAT_YEAR[p[1]]} года` : '']);
      const L = old.filter((o) => o[1] === S.f), o = L.find((x) => x[0] === S.pick) || L.find((x) => x[3] === name) || L[0];
      return o ? say(o[3], [o[5], o[4], `Рисунок ${o[2]}`]) : say(p[0] === 'n' ? NAT[p[1]].n : 'Свой рисунок', []);
    };
    const maker = () => {
      const p = S.own.split(':'), dots = (i, t) => `<h3>${t}</h3><div class="paints">${Object.keys(FLAG_COLORS).map((k) => `<button data-p="${i}:${k}" aria-label="${FLAG_NAMES[k]}" aria-pressed="${p[i] === k}" style="background:${FLAG_COLORS[k]}"></button>`).join('')}</div>`, need = { plain: 1, h3: 3, v3: 3, edged: 3, tri: 3 }[p[1]] || 2;
      return `<h3>Узор</h3><div class="flags">${Object.keys(PATTERNS).filter((k) => !PATTERNS[k][2]).map((k) => { const q = p.slice(); q[1] = k; q[5] = 'none'; return `<button data-p="1:${k}" aria-label="${PATTERNS[k][0]}" aria-pressed="${p[1] === k}">${flagTag(q.join(':'))}</button>`; }).join('')}</div>${dots(2, 'Первый цвет')}${need > 1 ? dots(3, 'Второй цвет') : ''}${need > 2 ? dots(4, 'Третий цвет') : ''}<h3>Знак</h3><div class="flags">${Object.keys(SIGNS).map((k) => `<button data-p="5:${k}" aria-label="${SIGNS[k][0]}" aria-pressed="${p[5] === k}">${flagTag(`c:plain:e:e:e:${k}:w`)}</button>`).join('')}</div>${p[5] === 'none' ? '' : dots(6, 'Цвет знака')}`;
    };
    const draw = (top) => {
      const el = this.dlg.el;
      this.dlg.open('Флаг страны', `<div class="flagbox"><div class="flagnow">${flagTag(S.f, x, true)}<p class="small told" aria-live="polite">${label()}</p>${btn('data-yes', 'Поставить', S.f === start, 'act')}${btn('data-no', 'Отмена')}</div><div>${seg('ft', ['1000–1900', 'Страны мира', 'Свой флаг'], S.tab)}${S.tab < 2 ? `<input class="field" type="search" placeholder="Найти страну" value="${S.q.replace(/[^\p{L}\p{N} -]/gu, '')}" maxlength="24" autocomplete="off" aria-label="Найти страну"><div class="flags" id="flags">${grid()}</div>${S.tab ? '' : '<p class="small">Под большим флагом написано, настоящий он или условный. У многих народов флагов не было, поэтому знак для них придуман.</p>'}` : maker()}</div></div>`, (d) => {
        const A = this.app; if ('no' in d) { A.sound.play('tap'); return back(); }
        if ('yes' in d) { if (S.f.startsWith('c:')) A.store.set('flag', S.f); A.sound.play('build'); return done(S.f); }
        A.sound.play('tap');
        if (d.ft) { S.tab = +d.ft; S.q = ''; if (S.tab === 2) S.f = S.own; return draw(true); }
        if (d.f) { S.f = d.f; S.pick = d.n; }
        if (d.p) { const [i, v] = d.p.split(':'), p = S.own.split(':'); p[+i] = v; S.own = S.f = p.join(':'); }
        draw();
      });
      if (top) el.scrollTop = 0;
      const f = el.querySelector('.field'); if (f) f.addEventListener('input', () => { S.q = f.value; $('flags').innerHTML = grid(); });
    };
    draw(true);
  },
  /* смена флага во время партии */
  myFlag() {
    const g = this.g, id = g.s.me, k = this.me;
    this.flags(k.n, flagSpec(id, k, g.year()), k.color, (f) => { k.fl = f; this.dlg.close(); this.app.did('flag'); this.app.changed(); this.app.toast.show('Новый флаг поднят!'); }, () => this.power());
  }
});
