/* Era of Provinces — власть: правители, наследники, выборы, порядок,
   восстания, революции, заговоры и события настоящей истории.
   Дополняет класс Game из engine.js. */
const ROLES = {
  war: ['Полководец', 'атака +8%'], gold: ['Купец', 'золото +12%'], just: ['Справедливый нрав', 'порядок растёт'],
  build: ['Строитель', 'постройки дешевле на 10%'], wise: ['Мудрец', 'знания изучаются быстрее'], guard: ['Осторожный нрав', 'заговоры чаще срываются'], harsh: ['Суровый нрав', 'войска крепче держат провинции, но порядок падает']
};
/* портреты: две роли женские, остальные мужские, поэтому имя подбираем под лицо */
const HERS = ['just', 'guard'];
const WOMEN = new Set('Гудрид Сигрид Астрид Ольга Анна Мария Ядвига Агнешка Изабелла Хуана Леонора Бланка Маргарита Матильда Маргарет Элизабет Гизела Ирина Зоя Каталин Илона Фатима Зайнаб Айше Гульшан Мандухай Бопай Ширин Парвин Лянь Мэй Масако Томоэ Сонхи Линь Лакшми Дурга Путри Читра Айссата Кумба Абена Яа Елени Ментеваб Нзинга Окльо Шочитль Ситлали Ишчель'.split(' '));
const GOV = { mon: 'Наследная власть', el: 'Выборная власть', rep: 'Народное правление' };
const NAMES = {
  norse: 'Торстейн Гудрид Снорри Сигрид Олаф Астрид Эйнар Харальд', slav: 'Ярослав Всеволод Ольга Мстислав Анна Святослав Мария Юрий', wslav: 'Казимир Ядвига Болеслав Владислав Агнешка Вацлав',
  lat: 'Альфонсо Изабелла Педро Хуана Диего Мария Фернандо Леонора', fra: 'Людовик Филипп Бланка Карл Анна Генрих Маргарита', eng: 'Эдвард Матильда Генрих Маргарет Уильям Элизабет Томас', ger: 'Генрих Оттон Фридрих Гизела Конрад Мария Рудольф',
  greek: 'Алексей Михаил Анна Константин Ирина Иоанн Зоя', hung: 'Ласло Бела Каталин Матьяш Илона Андраш', arab: 'Ахмад Юсуф Омар Фатима Идрис Ибрагим Зайнаб Хасан', turk: 'Арслан Айше Мурад Бахтияр Гульшан Селим Тогрул', mong: 'Есугей Мандухай Тогон Алтан Эсэн Батмунх', kaz: 'Жанибек Касым Абылай Бопай Хакназар',
  pers: 'Рустам Бахрам Ширин Фархад Парвин Исмаил', chi: 'Вэй Лянь Чжэн Юань Мэй Жун', jap: 'Ёсинобу Масако Нобухиро Томоэ Харуки Такаудзи', kor: 'Чонхо Минсу Сонхи Ёнсу Хёндок', viet: 'Тхань Хоанг Линь Чунг Дык', ind: 'Виджай Арджун Лакшми Харша Равиндра Дурга Кумар', sea: 'Сурья Джая Раден Путри Индра Читра',
  wafr: 'Мамаду Мусса Айссата Сулейман Кумба Умар', guin: 'Адебайо Абена Кофи Олу Яа Осеи', eth: 'Давид Елени Амда Зара Текле Ментеваб', kong: 'Афонсу Нзинга Педру Жуан Альвару', ande: 'Амару Майта Куси Окльо Тупак Часка', nah: 'Ицкоатль Шочитль Чимальпопока Ситлали Тлакаэлель', may: 'Кинич Балам Пакаль Ишчель'
};
const CULT = {
  norse: 'norse norway sweden denmark', slav: 'rus galicia novgorod moscow lithuania serbia bulgaria russia rusam', wslav: 'poland bohemia', lat: 'spain newspain peru granada brazil portugal leon castile aragon naples venice papal italy mexico argentina colombia', fra: 'france norman', eng: 'england britain scotland usa hbc eic', ger: 'hre austria prussia saxony teutons neth germany voc cape guiana',
  greek: 'byzantium', hung: 'hungary', arab: 'fatimid mamluk zirid marinid hafsid morocco oman cordoba zayyanid adal darfur sennar', turk: 'ottoman ghazni qarakhan volgabul horde jochi kazan crimea oghuz uzbek chagatai bukhara khiva timur moghul', mong: 'mongol mongolemp yuan ilkhan liao dzungar', kaz: 'kazakh', pers: 'buyid timurid persia durrani bengal', chi: 'song jin ming qing', jap: 'japan', kor: 'goryeo joseon', viet: 'viet',
  ind: 'chola pala delhi pandya lodi vijay mughal maratha', sea: 'khmer srivijaya majapahit sukhothai ayutthaya malacca burma', wafr: 'ghana gao mali songhai kanem bornu', guin: 'benin asante oyo', eth: 'ethiopia makuria', kong: 'kongo', ande: 'inca aymara chimor sican', nah: 'nahua aztec toltec', may: 'maya'
};
const CULT_OF = {};
for (const k in CULT) CULT[k].split(' ').forEach((c) => { CULT_OF[c] = k; });

/* [год, страна, что случилось: fall — крах, weak — беда, boom — подъём, рассказ] ; '*' — весь материк */
const HIST = {
  na: [[1021, 'norse', 'boom', 'В Винланде рубят лес для новых домов: возраст брёвен учёные определили с точностью до года.'], [1050, 'cahokia', 'boom', 'Город перестроен по новому плану и быстро растёт.'], [1130, 'pueblo', 'weak', 'На плато пришла многолетняя засуха.'], [1150, 'toltec', 'fall', 'Тула разрушена и покинута.'], [1200, 'maya', 'weak', 'Чичен-Ица уступает первенство Майяпану.'], [1350, 'cahokia', 'fall', 'Жители окончательно оставляют город пирамид.'], [1410, 'norse', 'fall', 'Последние вести из поселений викингов в Гренландии.'], [1441, 'maya', 'fall', 'Восстание знати разрушило Майяпан.'], [1520, 'aztec', 'weak', 'В Теночтитлан пришла эпидемия оспы.'], [1521, 'aztec', 'fall', 'Теночтитлан пал после долгой осады.'], [1680, 'spain', 'weak', 'Восстание пуэбло на 12 лет изгнало испанцев из Нью-Мексико.'], [1697, 'maya', 'fall', 'Взят Нохпетен, последняя независимая столица майя.'], [1763, 'france', 'fall', 'По Парижскому миру Франция отдаёт свои земли на материке.'], [1810, 'newspain', 'weak', 'Священник Идальго поднимает народ на восстание.']],
  sa: [[1020, 'wari', 'fall', 'Города уари пустеют один за другим.'], [1100, 'tiwanaku', 'fall', 'Тиуанако покинут.'], [1375, 'sican', 'fall', 'Долины Сикана захватывает Чимор.'], [1438, 'inca', 'boom', 'Пачакутек отбил нападение чанка и начал строить империю.'], [1470, 'chimor', 'fall', 'Инки перекрыли каналы и взяли Чан-Чан.'], [1527, 'inca', 'weak', 'После смерти Уайна Капака его сыновья начали войну за трон.'], [1533, 'inca', 'fall', 'Испанцы казнили Атауальпу и вошли в Куско.'], [1537, 'muisca', 'fall', 'Отряд Хименеса де Кесады вошёл в земли муисков.'], [1598, 'mapuche', 'boom', 'Мапуче победили при Куралабе и вернули земли к югу от Био-Био.'], [1754, 'guarani', 'weak', 'Миссии гуарани отказались переселяться, началась война.'], [1780, 'peru', 'weak', 'Восстание Тупака Амару II охватило Анды.'], [1810, 'granada', 'weak', 'В Боготе создана своя хунта.'], [1822, 'brazil', 'boom', 'Бразилия объявила независимость.'], [1824, 'peru', 'fall', 'Битва при Аякучо закончила власть Испании.']],
  oc: [[1100, 'tonga', 'boom', 'Морские походы расширили влияние Туи-Тонга.'], [1250, 'tonga', 'weak', 'Самоа, по преданию, освободилась от Тонги.'], [1799, 'tonga', 'weak', 'Началась долгая междоусобная война.'], [1829, 'noongar', 'weak', 'На реке Суон основана британская колония.'], [1840, 'maori', 'weak', 'Подписан договор Вайтанги, который две стороны поняли по-разному.'], [1845, 'tonga', 'boom', 'Тауфаахау объединил острова.'], [1853, 'kanak', 'fall', 'Франция объявила Новую Каледонию своей.'], [1874, 'fiji', 'fall', 'Вожди Фиджи передали острова Британии.']],
  af: [[1048, 'zirid', 'weak', 'Зириды порвали с Каиром, в Магриб двинулись кочевники бану хиляль.'], [1076, 'ghana', 'weak', 'Альморавиды теснят Гану.'], [1171, 'fatimid', 'fall', 'Салах ад-Дин закончил правление Фатимидов.'], [1235, 'ghana', 'fall', 'Земли Ганы входят в державу Мали.'], [1324, 'mali', 'boom', 'Паломничество Мансы Мусы прославило Мали на весь мир.'], [1347, 'mamluk', 'weak', 'В Египет пришла чума.'], [1433, 'mali', 'weak', 'Туареги заняли Томбукту.'], [1450, 'zimbabwe', 'fall', 'Каменный город пустеет.'], [1505, 'swahili', 'weak', 'Португальский флот разграбил Килву.'], [1517, 'mamluk', 'fall', 'Османы вошли в Каир.'], [1529, 'ethiopia', 'weak', 'Имам Ахмад начал большую войну против Эфиопии.'], [1543, 'adal', 'fall', 'Войско Адала разбито у озера Тана.'], [1591, 'songhai', 'fall', 'Марокканцы с мушкетами победили при Тондиби.'], [1665, 'kongo', 'weak', 'Царь Конго погиб в битве при Амбуиле.'], [1798, 'ottoman', 'weak', 'Наполеон высадился в Египте.'], [1821, 'sennar', 'fall', 'Войска Египта заняли Сеннар.'], [1835, 'oyo', 'fall', 'Столица Ойо оставлена.'], [1868, 'ethiopia', 'weak', 'Британцы взяли крепость Мэкдэла.'], [1874, 'darfur', 'fall', 'Дарфур присоединён к Египту.'], [1896, 'ethiopia', 'boom', 'Победа при Адуа сохранила независимость.']],
  as: [[1025, 'srivijaya', 'weak', 'Флот Чола напал на порты Шривиджаи.'], [1040, 'ghazni', 'weak', 'Сельджуки разбили Газневидов при Данданакане.'], [1055, 'buyid', 'fall', 'Сельджук Тогрул-бек вошёл в Багдад.'], [1071, 'byzantium', 'weak', 'Поражение при Манцикерте открыло Анатолию.'], [1125, 'liao', 'fall', 'Чжурчжэни уничтожили державу Ляо.'], [1127, 'song', 'weak', 'Чжурчжэни взяли Кайфын, двор ушёл на юг.'], [1141, 'qarakhan', 'weak', 'Поражение в Катванской степи.'], [1279, 'song', 'fall', 'Последний флот Сун погиб при Яймэне.'], [1279, 'chola', 'fall', 'Держава Чола уступила Пандья.'], [1333, 'japan', 'weak', 'Сёгунат Камакура пал.'], [1335, 'ilkhan', 'fall', 'Со смертью Абу Саида держава распалась.'], [1347, 'chagatai', 'weak', 'Улус раскололся на две части.'], [1368, 'yuan', 'fall', 'Повстанцы заняли Пекин и основали Мин.'], [1392, 'goryeo', 'fall', 'Полководец Ли Сонге основал Чосон.'], [1398, 'delhi', 'weak', 'Тимур взял Дели.'], [1501, 'oghuz', 'fall', 'Исмаил Сефеви короновался в Тебризе.'], [1507, 'timurid', 'fall', 'Шейбаниды взяли Герат.'], [1510, 'uzbek', 'weak', 'Мухаммед Шейбани погиб под Мервом.'], [1511, 'malacca', 'fall', 'Португальцы взяли Малакку.'], [1517, 'mamluk', 'fall', 'Османы победили мамлюков.'], [1526, 'lodi', 'fall', 'Ибрахим Лоди погиб при Панипате.'], [1565, 'vijay', 'fall', 'Виджаянагар разбит при Таликоте.'], [1592, 'joseon', 'weak', 'Войска Хидэёси высадились в Пусане.'], [1600, 'japan', 'boom', 'Токугава победил при Сэкигахаре.'], [1644, 'ming', 'fall', 'Пекин взяли восставшие, затем маньчжуры.'], [1757, 'dzungar', 'fall', 'Джунгарское ханство уничтожено.'], [1757, 'eic', 'boom', 'Победа при Плесси открыла компании Бенгалию.'], [1761, 'maratha', 'weak', 'Маратхи разбиты при Панипате.'], [1767, 'ayutthaya', 'fall', 'Бирманцы разрушили Аютию.'], [1772, 'durrani', 'weak', 'Умер Ахмад-шах.'], [1842, 'qing', 'weak', 'Закончилась Первая опиумная война.'], [1857, 'mughal', 'fall', 'После восстания сипаев последний Могол лишён трона.'], [1868, 'japan', 'boom', 'Реставрация Мэйдзи.'], [1885, 'burma', 'fall', 'Британцы заняли Мандалай.'], [1898, 'spain', 'fall', 'Испания потеряла Филиппины.']],
  eu: [[1013, 'england', 'weak', 'Свен Вилобородый захватил английский трон.'], [1018, 'bulgaria', 'fall', 'Василий II подчинил Болгарию.'], [1031, 'cordoba', 'fall', 'Халифат распался на множество тайф.'], [1054, 'rus', 'weak', 'Умер Ярослав Мудрый, сыновья поделили землю.'], [1071, 'byzantium', 'weak', 'Потерян Бари, а поражение при Манцикерте открыло Анатолию.'], [1077, 'hre', 'weak', 'Генрих IV просит прощения у папы в Каноссе.'], [1204, 'byzantium', 'fall', 'Крестоносцы взяли Константинополь.'], [1236, 'volgabul', 'fall', 'Монголы разорили Волжскую Булгарию.'], [1240, 'rus', 'fall', 'Войско Батыя взяло Киев.'], [1314, 'scotland', 'boom', 'Брюс победил при Бэннокбёрне.'], [1348, '*', 'weak', 'Чёрная смерть идёт по Европе.'], [1371, 'serbia', 'weak', 'Поражение на реке Марице.'], [1380, 'moscow', 'boom', 'Победа на Куликовом поле.'], [1402, 'ottoman', 'weak', 'Тимур разбил султана под Анкарой.'], [1410, 'teutons', 'weak', 'Орден разбит при Грюнвальде.'], [1415, 'france', 'weak', 'Поражение при Азенкуре.'], [1453, 'byzantium', 'fall', 'Мехмед II взял Константинополь.'], [1478, 'novgorod', 'fall', 'Иван III увёз вечевой колокол в Москву.'], [1480, 'horde', 'fall', 'Стояние на Угре: Орда отступила.'], [1517, 'hre', 'weak', 'Лютер выступил с 95 тезисами: началась Реформация.'], [1526, 'hungary', 'fall', 'Поражение при Мохаче.'], [1552, 'kazan', 'fall', 'Иван IV взял Казань.'], [1569, 'poland', 'boom', 'Люблинская уния объединила Польшу и Литву.'], [1571, 'venice', 'boom', 'Победа флота при Лепанто.'], [1580, 'portugal', 'weak', 'Корона Португалии перешла к королю Испании.'], [1588, 'spain', 'weak', 'Погибла Непобедимая армада.'], [1605, 'moscow', 'weak', 'Началось Смутное время.'], [1618, 'hre', 'weak', 'Началась Тридцатилетняя война.'], [1709, 'sweden', 'weak', 'Армия Карла XII разбита под Полтавой.'], [1772, 'poland', 'weak', 'Первый раздел Речи Посполитой.'], [1783, 'crimea', 'fall', 'Крымское ханство присоединено к России.'], [1789, 'france', 'weak', 'В Париже взята Бастилия.'], [1795, 'poland', 'fall', 'Третий раздел: страна исчезла с карты.'], [1809, 'sweden', 'weak', 'Швеция потеряла Финляндию.'], [1812, 'russia', 'boom', 'Армия Наполеона изгнана.'], [1815, 'france', 'weak', 'Поражение при Ватерлоо.'], [1860, 'naples', 'fall', 'Гарибальди вошёл в Неаполь.'], [1861, 'russia', 'boom', 'Отменено крепостное право.'], [1876, 'ottoman', 'weak', 'Восстания на Балканах.']]
};

Object.assign(Game.prototype, {
  /* ---------- Правители ---------- */
  person(c, age, role) {
    const s = this.s, pool = s.start >= 1900 || this.year() > 1920 ? null : NAMES[CULT_OF[c] || (s.c[c] && s.c[c].cult)], k = Object.keys(ROLES);
    s.people = (s.people || 0) + 1;
    const tr = role || k[this.int(k.length)], L = pool ? pool.split(' ').filter((x) => WOMEN.has(x) === HERS.includes(tr)) : [];
    return { n: L.length ? L[this.int(L.length)] : null, no: s.people, age, tr };
  },
  who(c) { const k = this.s.c[c]; return k.r.n || (k.gov !== 'mon' && this.year() > 1900 ? `${k.no || 1}-й глава государства` : `${k.no || 1}-й правитель`); },
  initPower(c, st) {
    const k = this.s.c[c];
    Object.assign(k, { st: st || 58, gov: 'mon', no: 1, guard: 0, tax: 1, feast: -9, since: this.s.turn, r: null, heir: null });
    k.r = this.person(c, 24 + this.int(24)); k.heir = this.rnd() < 0.75 ? this.person(c, 4 + this.int(16)) : null;
  },
  ruler(c, tr) { return this.s.c[c].r && this.s.c[c].r.tr === tr; },
  crown(c, r, gov) { const k = this.s.c[c]; k.r = r; k.heir = null; if (k.court) { k.court.hab = {}; k.court.tr = []; } k.no++; k.since = this.s.turn; if (gov) k.gov = gov; },
  addSt(c, v) { const k = this.s.c[c]; k.st = Math.max(0, Math.min(100, k.st + v)); },

  /* почему порядок растёт или падает */
  mood(c) {
    const k = this.s.c[c], n = this.owned(c).length, wars = this.foesOf(c).length, L = [];
    if (wars) L.push([`Войны: ${wars}`, -0.45 * Math.min(4, wars)]); else L.push(['Мир', 0.5]);
    /* большими державами трудно управлять: на больших картах порог выше */
    const w = n / (this.map.k || 1) * 28 / Math.min(64, this.map.provinces.length / (this.map.k || 1));
    if (w > 5) L.push([`Большая страна: ${n} провинций`, -0.1 * (w - 5) - 0.0022 * w * w]);
    if (k.rise > 0 && w > 5) L.push(['Расцвет державы', (0.1 * (w - 5) + 0.0022 * w * w + 0.2) * k.rise / 200]);
    if (k.res[0] <= 0) L.push(['Голод', -2]); else if (k.res[0] > 150) L.push(['Много еды', 0.3]);
    if (k.tax !== 1) L.push(k.tax ? ['Высокие налоги', -0.9] : ['Низкие налоги', 0.7]);
    if (k.r.tr === 'just') L.push(['Справедливый правитель', 0.6]);
    if (k.r.tr === 'harsh') L.push(['Суровый правитель', -0.4]);
    if (k.r.age < 16) L.push(['Правитель ещё ребёнок', -0.6]);
    if (k.gov !== 'mon') L.push(['Люди выбрали власть сами', 0.35]);
    L.push(...this.lawMood(c), ...this.stateMood(c));
    if (this.lordOf(c)) L.push(['Чужая власть', -0.3]);
    if (this.work(c, 'palace')) L.push(['Дворец', 0.25 * this.workEff(c, 'palace')]);
    if (this.greedy(c)) L.push(['Частые захваты', -[0.25, 0.4, 0.6][c === this.s.me ? this.s.diff : 1] * this.greedy(c)]);
    if (this.ecoMul(c) !== 1) L.push(this.ecoMul(c) > 1 ? ['Хозяйство на подъёме', 0.25] : ['Кризис в хозяйстве', -0.35]);
    if (this.trait(c, 'loved')) L.push(['Народ любит правителя', 0.4]);
    if (this.trait(c, 'tired')) L.push(['Правитель устал от войны', -0.3]);
    { const v = this.boon(c, 'order') + 0.12 * Math.min(2, this.ownGoods(c, 'silk')); if (v) L.push(['Чудеса, открытия, шёлк', v]); }
    if (this.great(c, 'muse')) L.push(['Поэты и художники', 0.15 * Math.min(4, this.great(c, 'muse'))]);
    if (k.wonder) L.push(['Тяжёлая стройка Чуда', -0.4]);
    if (k.glory) L.push(['Гордость за Чудо света', 0.6]);
    return L;
  },
  feastCost: [40, 0, 0, 35],
  feast(c) {
    const k = this.s.c[c];
    if (this.s.turn - k.feast < 6 || !this.can(c, this.feastCost)) return false;
    this.pay(c, this.feastCost); k.feast = this.s.turn; this.addSt(c, 12); return true;
  },
  guardCost(c) { return [0, 0, 0, 40 * (this.s.c[c].guard + 1)]; },
  hireGuard(c) { const k = this.s.c[c]; if (k.guard >= 3 || !this.can(c, this.guardCost(c))) return false; this.pay(c, this.guardCost(c)); k.guard++; return true; },

  /* ---------- Смерть и передача власти ---------- */
  dieChance(a) { return a < 50 ? 0.004 : a < 60 ? 0.014 : a < 70 ? 0.035 : a < 80 ? 0.085 : 0.2; },
  death(c, why) {
    const s = this.s, k = s.c[c], name = this.who(c), age = Math.floor(k.r.age);
    if (this.hero(c)) {
      if (s.q.some((x) => x.k === 'crown')) return;
      this.note(`${name}: конец правления. ${why}`, true);
      s.q.push({ k: 'crown', t: `${name}, возраст ${age}. ${why}`, plot: why.startsWith('Заговор'), list: this.candidates(c) }); this.stop = true;
      return;
    }
    if (this.near(c)) this.note(`${k.n}: сменился правитель. ${why}`);
    if (k.heir) { const h = k.heir; this.crown(c, h); this.addSt(c, h.age < 16 ? -16 : -6); } else { this.crown(c, this.person(c, 28 + this.int(20))); this.addSt(c, -22); }
  },
  candidates(c) {
    const keys = Object.keys(ROLES).sort(() => this.rnd() - 0.5).slice(0, 3), v = keys.map(() => 15 + this.int(60)), sum = v.reduce((a, b) => a + b, 0);
    const used = [this.s.c[c].r.n, this.s.c[c].heir && this.s.c[c].heir.n];
    return keys.map((t, i) => { let p = this.person(c, 26 + this.int(26), t); for (let j = 0; j < 9 && p.n && used.includes(p.n); j++) p = this.person(c, 26 + this.int(26), t); used.push(p.n); p.vote = Math.round(v[i] / sum * 100); return p; });
  },
  /* выбор игрока: 'heir', 'noble' или номер кандидата */
  succeed(pick, list) {
    const me = this.s.me, k = this.s.c[me];
    if (pick === 'heir') { const h = k.heir; this.crown(me, h, 'mon'); this.addSt(me, h.age < 16 ? -14 : -4); } else if (pick === 'noble') { this.crown(me, this.person(me, 30 + this.int(20)), 'mon'); this.addSt(me, -20); } else {
      const p = list[pick], first = k.gov === 'mon'; this.crown(me, p, this.eraNow() >= 3 ? 'rep' : 'el');
      this.addSt(me, Math.round((p.vote - 33) / 2.5) - (first ? 8 : 0));
      this.note(`Выборы: ${this.who(me)}, ${ROLES[p.tr][0].toLowerCase()}. За: ${p.vote}%.`);
    }
    this.note(`Новое правление: ${this.who(me)}.`);
  },
  near(c) { const me = this.s.me; return this.owned(c).some((p) => this.P[p].adj.some((q) => this.s.prov[q].o === me)); },

  /* ---------- Заговоры ---------- */
  plotCost: [0, 0, 0, 70],
  plot(b) {
    const me = this.s.me, k = this.s.c[b];
    if (this.askedNow(b, 'k') || !this.can(me, this.plotCost)) return null;
    this.s.asked[b + 'k'] = this.s.turn; this.pay(me, this.plotCost);
    if (this.rnd() < 0.4 + (this.adviser(me, 'spy') ? 0.12 : 0) - (this.ruler(b, 'guard') ? 0.2 : 0)) { this.death(b, 'Заговор во дворце.'); this.addSt(b, -22); return true; }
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
    const all = this.owned(b), n = this.s.c[b].n, part = all.length > 3; /* окно боя скажет, откуда взялись новые земли */ if (c === this.s.me) this.gave = { n, part };
    /* большая страна отдаёт половину земель, ближних к победителю, и выходит из войны */
    const near = (p) => (this.P[p].adj.some((q) => this.s.prov[q].o === c) ? 0 : 1);
    const L = part ? all.filter((p) => p !== this.s.c[b].cap).sort((x, y) => near(x) - near(y)).slice(0, Math.floor(all.length / 2)) : all;
    for (const p of L) { const x = this.s.prov[p]; x.f = this.s.turn + 20; this.own = null; x.o = c; x.a = [0, 0, 0]; x.t = [1, 0, 0]; x.q = null; x.r = 99; x.u = 60; delete x.g; }
    this.note(`${n}: капитуляция. ${part ? 'Половина земель' : 'Земли'} под властью: ${this.s.c[c].n}.`, c === this.s.me || this.map.provinces.some((p) => L.includes(p.id) && p.adj.some((q) => this.s.prov[q].o === this.s.me)));
    if (part) { delete this.s.war[this.key(b, c)]; this.s.pact[this.key(b, c)] = this.s.turn + 12; } else this.wipe(b);
  },
  wipe(b) { this.untie(b); for (const o of this.s.order) { delete this.s.war[this.key(o, b)]; delete this.s.trade[this.key(o, b)]; } },

  /* ---------- Восстания ---------- */
  unrest(p) {
    const x = this.s.prov[p], k = this.s.c[x.o];
    if (!k) return 0;
    let d = (46 - k.st) * 0.13 - 1.1 - Math.min(3, this.sum(this.troops(p)) * 0.22) * (k.r.tr === 'harsh' ? 1.6 : 1);
    if (x.f > this.s.turn) d += [0.5, 0.8, 1.1][x.o === this.s.me ? this.s.diff : 1];
    d += this.faithAnger(p);
    if (k.cap === p) d -= 1.5; else { const a = this.P[p], b = this.P[k.cap]; d += Math.min(1.6, Math.max(0, Math.hypot(a.x - b.x, a.y - b.y) / 1000 * 4 - 0.8)); }
    return d;
  },
  /* провинция отделяется: примыкает к восставшим соседям или создаёт своё государство */
  breakAway(p, from, army) {
    const s = this.s, x = s.prov[p], kin = x.was && x.was !== from && x.back > s.turn && s.c[x.was] && this.owned(x.was).length ? x.was : null, mate = kin || this.P[p].adj.map((q) => s.prov[q].o).find((o) => o && o !== from && s.c[o].reb === from && s.turn - s.c[o].since0 < 16);
    let id = mate;
    if (!id) {
      id = 'r_' + p;
      if (s.order.includes(id) && this.owned(id).length) id = 'r2_' + p;
      if (!s.order.includes(id)) s.order.push(id); else this.wipe(id);
      this.own = null;
      const tr = Object.keys(RULES.TRAIT)[this.int(5)];
      s.c[id] = { n: this.freeName(p), tr, cap: p, txt: `Государство появилось после восстания. ${ad(this.year())}.`, color: this.paint(this.alive().map((o) => s.c[o].color)), reg: s.c[from].reg, res: [90, 70, 40, 50], tech: { ...s.c[from].tech }, study: null, wonder: 0, reb: from, since0: s.turn, cult: CULT_OF[from] || s.c[from].cult };
      this.initPower(id, 66); this.giveFaith(id);
    }
    this.own = null; x.o = id; x.a = army; x.t = [0, 0, 0]; x.q = null; x.u = 0; delete x.g;
    if (s.c[from].cap === p) { const rest = this.owned(from); if (rest.length) s.c[from].cap = rest[0]; s.c[from].wonder = 0; }
    /* половину новых государств прежняя власть признаёт */
    if (!this.owned(from).length) this.wipe(from); else if (this.rnd() < 0.5 || mate) { if (!mate) s.pact[this.key(id, from)] = s.turn + 24; } else { delete s.ally[this.key(id, from)]; s.war[this.key(id, from)] = s.turn + 1; }
    return id;
  },
  freeName(p) { const n = this.P[p].name; return this.alive().some((c) => this.s.c[c].n === n) ? 'Вольная земля: ' + n : n; },
  revolt(p) {
    const s = this.s, x = s.prov[p], c = x.o, k = s.c[c], mine = this.hero(c), d = this.troops(p);
    const n = 5 + this.int(5) + Math.round((60 - Math.min(60, k.st)) / 8), army = [Math.ceil(n * 0.6), Math.floor(n * 0.3), Math.floor(n * 0.1)];
    const r = this.strength(army, d) * (0.85 + this.rnd() * 0.3) / Math.max(0.1, this.strength(d, army));
    if (this.sum(d) && r < 1) {
      const left = d.map((v) => Math.round(v * (1 - Math.pow(r, 1.4) * 0.8))); x.a = left; x.t = [0, 0, 0]; x.u = 45;
      if (mine) this.note(`${this.P[p].name}: восстание подавлено. Потери: ${this.sum(d) - this.sum(left)}.`, true, p);
      return;
    }
    const id = this.breakAway(p, c, army);
    this.addSt(c, -5);
    this.note(mine ? `Восстание! ${this.P[p].name} отделяется. Новая власть: ${s.c[id].n}.` : `${k.n}: восстание, от неё отделилась провинция ${this.P[p].name}.`, mine, p);
  },
  /* ---------- Революция ---------- */
  revolution(c) {
    const s = this.s, k = s.c[c];
    if (this.hero(c)) { if (!s.q.some((x) => x.k === 'rev')) { s.q.push({ k: 'rev', list: this.candidates(c) }); this.stop = true; } return; }
    this.note(`${k.n}: революция! Страна раскалывается.`, this.near(c));
    this.splitOff(c, 0.5); this.crown(c, this.person(c, 30 + this.int(15)), this.eraNow() >= 3 ? 'rep' : 'el'); k.st = 52;
  },
  splitOff(c, share) {
    const k = this.s.c[c], L = this.owned(c).filter((p) => p !== k.cap).sort((a, b) => (this.s.prov[b].u || 0) - (this.s.prov[a].u || 0)).slice(0, Math.floor(this.owned(c).length * share));
    for (const p of L) this.breakAway(p, c, [3 + this.int(3), 2, 1]);
    return L.length;
  },
  revChoose(pick, list) {
    const s = this.s, me = s.me, k = s.c[me];
    if (pick === 'old') { const n = this.splitOff(me, 0.5); this.addSt(me, 38 - k.st); this.note(`Революция: столица удержана, отделилось провинций: ${n}.`, true); return; }
    this.crown(me, list[pick], this.eraNow() >= 3 ? 'rep' : 'el'); k.st = 58; k.guard = 0;
    k.res = k.res.map((v) => Math.floor(v / 2));
    for (const p of this.owned(me)) { const x = s.prov[p]; x.a = x.a.map((v) => Math.ceil(v * 0.6)); x.u = 10; }
    this.note(`Революция победила. Во главе: ${this.who(me)}.`, true);
  },

  /* ---------- Каждый ход ---------- */
  /* исчезнувшие повстанческие земли убираем из памяти, чтобы сохранение не росло */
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
      if (!k.heir && k.gov === 'mon' && k.r.age > 20 && k.r.age < 58 && this.rnd() < 0.09) { k.heir = this.person(c, 0); if (mine) this.note(`Родился наследник${k.heir.n ? ': ' + k.heir.n : ''}.`, true); }
      if (this.rnd() < this.dieChance(k.r.age) && !(mine && s.turn < (s.easy ? 40 : 16))) this.death(c, 'Естественная смерть.');
      else if (mine) this.enemyPlot();
      if (!mine && k.st < 40 && this.rnd() < 0.15) this.addSt(c, 7);
      if (k.st < 12 && this.owned(c).length > 1 && this.rnd() < 0.14) this.revolution(c);
    }
    for (const p in s.prov) {
      const x = s.prov[p]; if (!x.o) { x.u = 0; continue; }
      x.u = Math.max(0, Math.min(100, (x.u || 0) + this.unrest(p)));
      if (x.u >= 100) this.revolt(p);
      else if (this.hero(x.o) && x.u >= 70 && x.u - this.unrest(p) < 70) this.note(`${this.P[p].name}: люди недовольны, назревает восстание.`, true, p);
    }
    for (const c of s.order) if (s.c[c].rise > 0) s.c[c].rise--;
    const y = this.year() - s.start;
    if (!s.watch && s.turn % 2 === 1 && [49, 99, 199, 299, 499, 699, 999].includes(y)) this.note(`Ваша держава держится уже ${y + 1} лет!`, 2);
  },
  enemyPlot() {
    const s = this.s, me = s.me, k = s.c[me];
    const foes = this.foesOf(me);
    if (s.turn < 16 || !foes.length || this.rnd() > 0.012 * Math.min(4, foes.length) * [0.5, 1, 1.5][s.diff]) return;
    const o = foes[this.int(foes.length)], safe = 0.35 + 0.17 * k.guard + (this.adviser(me, 'spy') ? 0.2 : 0) + (k.r.tr === 'guard' ? 0.2 : 0);
    if (this.rnd() < safe) this.note(`Заговор раскрыт! Убийц подослали: ${s.c[o].n}.`, true);
    else { this.addSt(me, -8); this.death(me, `Заговор. За ним стоят: ${s.c[o].n}.`); }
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
