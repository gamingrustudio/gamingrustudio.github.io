/* English version of history.js. Built by a script: edit the Russian file instead. */
const ERAS = [
  { year: 1000, name: "Early states" },
  { year: 1300, name: "Golden age" },
  { year: 1500, name: "Discoveries and gunpowder" },
  { year: 1750, name: "Revolutions and steam" }
];
const HISTORY = {
na: [
  [
    ['cahokia',"Cahokia",'b','cahokia',"A city of earthen pyramids by the Mississippi River. Around 1050 it quickly grew into the largest city north of Mexico, and by 1350 it was empty."],
    ['pueblo',"Pueblo",'d','pueblo',"The builders of Chaco Canyon. Stone “great houses” with hundreds of rooms and straight roads appeared here between 850 and 1150."],
    ['toltec',"Toltecs",'w','tula',"Their capital Tula was the main city of Central Mexico from about 900 to 1150. The Aztecs later saw the Toltecs as great ancestors."],
    ['maya',"Maya",'t','yucatan',"Around 1000 the strongest city of Yucatan was Chichen Itza with its pyramid of the Feathered Serpent."],
    ['iroquois',"Iroquois",'f','iroquois',"The peoples of the longhouses: maize and squash in the fields, a palisade around the villages. The union of tribes will appear later, and historians argue about its date."],
    ['norse',"Greenland Vikings",'w','greenland',"Erik the Red brought settlers here around 985. His son Leif sailed to Vinland, today's Newfoundland."]
  ],
  [
    ['nahua',"Nahua Cities",'w','tula',"After the fall of Tula rival cities shared the Valley of Mexico. According to tradition, in 1325 the Aztecs founded Tenochtitlan here."],
    ['maya',"Mayapan",'t','yucatan',"Mayapan became the main city of Yucatan after the decline of Chichen Itza."],
    ['cahokia',"Cahokia",'b','cahokia',"The city was living its last decades: in the 1200s a palisade stood around the centre, and people were slowly leaving."],
    ['mounds',"Southern Mounds",'f','florida delta',"Farmers of the Mississippian culture. Their large centres, Etowah and Moundville, built high mounds with temples."],
    ['iroquois',"Iroquois",'d','iroquois',"The villages grew, and beans joined maize and squash in the fields."],
    ['pueblo',"Pueblo",'d','pueblo',"After the great drought at the end of the 13th century people left Mesa Verde for the south, to the Rio Grande."],
    ['thule',"Thule Inuit",'t','arctic alaska',"Whale hunters who crossed from Alaska to Greenland on dog sleds."],
    ['norse',"Greenland Vikings",'w','greenland',"The climate was getting colder, and ships from Norway came less and less often."]
  ],
  [
    ['aztec',"Aztecs",'w','tula',"Tenochtitlan stood on an island in a lake and was one of the largest cities in the world. Hundreds of cities paid it tribute."],
    ['spain',"Spain",'w','antilles',"Columbus reached the islands in 1492. From here the Spanish set out for the mainland."],
    ['maya',"Maya Cities",'d','yucatan',"There was no single state any more, but the last independent Maya capital, Nojpeten, held out until 1697."],
    ['iroquois',"Iroquois League",'d','iroquois',"According to tradition, five peoples made the Great Law of Peace. A common council of chiefs decided important matters."],
    ['mounds',"Southern Chiefdoms",'f','florida delta',"Large villages with mounds and maize fields along the rivers of the southeast."],
    ['pueblo',"Pueblo",'b','pueblo',"Many-storeyed houses of clay. Some of them, in Taos for example, are lived in to this day."],
    ['haida',"Haida",'t','northwest',"Seafarers and carvers of totem poles. Their canoes of red cedar held dozens of people."],
    ['inuit',"Inuit",'t','arctic greenland',"By this time the Vikings had vanished from Greenland, but the Inuit stayed."]
  ],
  [
    ['newspain',"New Spain",'t','tula sonora yucatan antilles pueblo',"A viceroyalty with its capital in Mexico City. Silver from its mines travelled all over the world."],
    ['britain',"British Colonies",'t','appal',"Thirteen colonies along the ocean. In 1776 they will declare independence."],
    ['france',"New France",'t','dawn lakes delta',"From Quebec to Louisiana: forts along the rivers and the fur trade."],
    ['iroquois',"Six Nations",'d','iroquois',"In 1722 the Tuscarora joined the Iroquois League. The British and the French both sought its friendship."],
    ['comanche',"Comanche",'w','splains',"The best riders of the plains. Horses came here from the Spanish and changed all life on the steppe."],
    ['lakota',"Lakota",'w','nplains',"A people of the Sioux alliance who were moving to the plains and learning to hunt bison on horseback."],
    ['hbc',"Hudson's Bay Company",'t','hudson',"A trading company founded in 1670. It had its own forts, ships and lands."],
    ['haida',"Haida",'t','northwest',"Europeans will first see the islands and straits of the northwest only in 1774."]
  ]
],
sa: [
  [
    ['sican',"Sican",'t','chimor',"Masters of gold in the north of Peru. Their burial masks and tumi knives are known all over the world."],
    ['tiwanaku',"Tiwanaku",'b','tiwanaku',"A city by Lake Titicaca at a height of 3800 metres. Around 1000–1100 it was abandoned, probably because of drought."],
    ['wari',"Wari",'w','cusco',"The first large empire of the Andes, with roads and storehouses. By the year 1000 it was breaking apart."],
    ['muisca',"Muisca",'t','muisca',"Farmers of the highlands who traded salt, emeralds and gold. The legend of El Dorado began here."],
    ['marajo',"Marajoara",'f','marajo',"The people of Marajo Island at the mouth of the Amazon built mounds and made painted pottery."],
    ['tupi',"Tupi",'w','tupi',"They spread along the ocean in large canoes and planted cassava."],
    ['guarani',"Guarani",'f','guarani',"Relatives of the Tupi from the forests by the Parana River. The world learned of mate tea from them."],
    ['mapuche',"Mapuche",'d','mapuche',"A people of the southern forests of Chile whom nobody could conquer for centuries."]
  ],
  [
    ['chimor',"Chimor",'b','chimor',"The Chimu state with its capital Chan Chan, the largest clay city in the Americas."],
    ['inca',"Cusco",'w','cusco',"The small kingdom of the Inca. It will become a huge empire only after 1438."],
    ['aymara',"Aymara Kingdoms",'d','tiwanaku',"After Tiwanaku the kingdoms of the Colla and the Lupaca fought each other for Lake Titicaca."],
    ['muisca',"Muisca",'t','muisca',"Two main rulers, the zipa and the zaque, shared the highlands."],
    ['kitu',"Quitu-Cara",'f','quito',"Mountain communities of Ecuador. There are no written sources about them, only excavations and legends."],
    ['tupi',"Tupi",'w','tupi bahia',"By this time the Tupi held most of the coast."],
    ['guarani',"Guarani",'f','guarani',"Villages of long shared houses, fields of cassava and maize."],
    ['mapuche',"Mapuche",'d','mapuche',"They lived without a single ruler and chose a war chief for the time of war."]
  ],
  [
    ['inca',"Inca",'b','cusco chimor quito tiwanaku atacama chile',"Tawantinsuyu means “four parts together”. Under Huayna Capac the state stretched from Quito to Chile, joined by roads and chasqui runners."],
    ['muisca',"Muisca",'t','muisca',"A union of chiefdoms where a new ruler, according to tradition, covered himself in gold dust at Lake Guatavita."],
    ['mapuche',"Mapuche",'d','mapuche',"They stopped the Inca and later the Spanish."],
    ['tupi',"Tupi",'w','tupi bahia',"The Tupiniquim, one of the Tupi peoples, met Cabral's ships in 1500."],
    ['guarani',"Guarani",'f','guarani chaco',"They crossed the Gran Chaco as far as the borders of the Inca."],
    ['carib',"Caribs",'w','guiana caribe',"Seafarers who gave their name to the Caribbean Sea."]
  ],
  [
    ['peru',"Viceroyalty of Peru",'t','cusco chimor tiwanaku atacama chile',"The capital is Lima. Mount Potosi gave Spain its silver."],
    ['granada',"New Granada",'t','muisca quito caribe',"A viceroyalty finally created in 1739 with its capital in Bogota."],
    ['brazil',"Portuguese Brazil",'t','bahia tupi sertao marajo',"In 1750 the Treaty of Madrid recognised Portuguese lands far to the west. The gold of Minas Gerais was mined by enslaved Africans."],
    ['mapuche',"Mapuche",'d','mapuche pampa',"They kept their independence: Spain recognised a border along the Bio-Bio River."],
    ['guarani',"Guarani Missions",'f','guarani',"Towns where the Guarani lived together with the Jesuits. In the 1750s they rebelled against giving up their lands."],
    ['guiana',"Dutch Guiana",'t','guiana',"Plantations by the sea. Free communities of people who had escaped slavery, the Maroons, lived in the forests, and the colony will sign peace treaties with them in the 1760s."],
    ['tehuelche',"Tehuelche",'w','patagonia',"Hunters of Patagonia who learned to ride horses."]
  ]
],
oc: [
  [
    ['tonga',"Tonga",'w','tonga',"The Tu'i Tonga dynasty dates from about 950. In time its influence reached Samoa and Fiji."],
    ['samoa',"Samoa",'t','samoa',"The Tu'i Manu'a was held to be one of the oldest and most honoured titles of Polynesia."],
    ['fiji',"Fiji",'d','fiji',"A crossroads of Melanesia and Polynesia with fortified villages."],
    ['highlands',"Highlands",'f','highlands',"Farming in the highlands of New Guinea is among the oldest in the world: it is several thousand years old."],
    ['yolngu',"Yolngu",'t','arnhem',"A people of the northern coast with a complex system of clans, songs and paintings on bark."],
    ['noongar',"Noongar",'f','noongar',"The people of the southwest divided the year into six seasons and managed the land with fire."],
    ['kulin',"Peoples of the Murray",'f','murray',"They built fish traps along the river and lived in large communities."]
  ],
  [
    ['tonga',"Tonga",'w','tonga',"Around 1200 the Ha'amonga gate of huge stone slabs appeared. Later Samoa left the rule of Tonga."],
    ['samoa',"Samoa",'d','samoa',"According to tradition, the Samoans drove out the Tongans, and their chief received the title Malietoa, “brave warrior”."],
    ['maori',"Maori",'w','north south',"They came from Eastern Polynesia in large canoes around 1250–1300. Nobody had lived here before them."],
    ['fiji',"Fiji",'d','fiji',"The chiefs built ring fortresses with ditches."],
    ['kanak',"Kanaky",'f','kanaky',"The people of New Caledonia grew taro on watered terraces."],
    ['highlands',"Highlands",'f','highlands',"Gardens, ditches and pigs were the main wealth of the communities."],
    ['yolngu',"Yolngu",'t','arnhem',"They exchanged ochre, spears and news along ancient paths."],
    ['kulin',"Peoples of the Murray",'f','murray',"One of the most populated parts of ancient Australia."]
  ],
  [
    ['tonga',"Tonga",'t','tonga',"Several noble lines began to share power, but family ties linked Tonga with the neighbouring islands."],
    ['samoa',"Samoa",'d','samoa',"Four main titles. According to tradition, Salamasina was the first to hold all of them."],
    ['maori',"Maori",'w','north south',"They built pa: hill fortresses with ramparts and palisades."],
    ['fiji',"Fiji",'w','fiji',"They were famous for their huge double canoes, the drua."],
    ['kanak',"Kanaky",'f','kanaky',"The chief's great house stood in the centre of the village, with a carved spire on its roof."],
    ['vanuatu',"Vanuatu",'d','vanuatu',"More than a hundred languages were spoken on the islands."],
    ['papua',"Papua",'t','papua',"Trading voyages linked the islands off the eastern tip of New Guinea."],
    ['yolngu',"Yolngu",'t','arnhem',"Later traders from Sulawesi will sail here for sea cucumbers."],
    ['eora',"Eora",'f','eora',"Fishers of the large bay where Sydney stands today."]
  ],
  [
    ['tonga',"Tonga",'t','tonga',"Cook will visit in the 1770s and call the archipelago the Friendly Islands."],
    ['samoa',"Samoa",'d','samoa',"European sailors called these lands the Navigator Islands."],
    ['maori',"Maori",'w','north south',"Cook will sail around both islands in 1769–1770. There was no common state, the iwi tribes lived here."],
    ['fiji',"Fiji",'w','fiji',"The small island of Bau will later become the strongest power of the archipelago."],
    ['kanak',"Kanaky",'f','kanaky',"Cook will name the island New Caledonia in 1774."],
    ['yolngu',"Yolngu",'t','arnhem',"They traded with the Makassans: sea cucumbers for iron and cloth."],
    ['noongar',"Noongar",'f','noongar',"About 75 years were left before the colony appeared."],
    ['eora',"Eora",'d','eora',"In 1788 the British First Fleet will enter their bay."]
  ]
],
af: [
  [
    ['fatimid',"Fatimids",'t','egypt',"Caliphs who founded Cairo in 969 and the al-Azhar university."],
    ['zirid',"Zirids",'w','ifriqiya algeria',"A Berber dynasty that ruled the Maghreb in the name of the Fatimids."],
    ['ghana',"Ghana",'t','ghana',"“The land of gold” south of the Sahara. It shares only its name with today's Ghana."],
    ['gao',"Gao",'t','songhai',"A city on the Niger where caravans arrived across the desert."],
    ['kanem',"Kanem",'w','kanem',"A kingdom by Lake Chad. In the 11th century the Sefuwa dynasty will come to power and stay until the 19th."],
    ['makuria',"Makuria",'d','nubia',"A Christian kingdom of Nubia. For centuries it lived under a peace treaty with Egypt."],
    ['ethiopia',"Ethiopia",'d','ethiopia',"The heirs of ancient Aksum in the mountains, Christians since the 4th century."],
    ['swahili',"Kilwa",'t','swahili',"A young port of the Indian Ocean. Later the gold of Sofala will pass through it."]
  ],
  [
    ['mali',"Mali",'t','mali ghana senegal songhai',"A state founded by Sundiata Keita around 1235. In 1324 its ruler Mansa Musa amazed Cairo with his generosity."],
    ['mamluk',"Mamluks",'w','egypt',"Warrior sultans who stopped the Mongols at Ain Jalut in 1260."],
    ['marinid',"Marinids",'b','morocco',"A dynasty from Fez that adorned the city with madrasas."],
    ['hafsid',"Hafsids",'t','ifriqiya tripoli',"Under them Tunis was a great port of the Mediterranean."],
    ['kanem',"Kanem",'w','kanem',"The cavalry of Kanem controlled the routes from Lake Chad to Fezzan."],
    ['ethiopia',"Ethiopia",'d','ethiopia',"From 1270 the Solomonic dynasty ruled, which traced its line to King Solomon."],
    ['swahili',"Kilwa",'t','swahili',"Ibn Battuta, who was here in 1331, called the city one of the most beautiful."],
    ['zimbabwe',"Great Zimbabwe",'b','zimbabwe',"Stone walls without mortar, up to 11 metres high. The golden age was about 1200–1450."],
    ['benin',"Benin",'b','benin',"A city of masters of bronze casting with a huge system of ramparts and ditches."],
    ['zayyanid',"Zayyanids",'t','algeria',"The Berber dynasty of Tlemcen, a city of caravan trade."]
  ],
  [
    ['songhai',"Songhai",'w','songhai ghana mali',"Under Askia Muhammad the state was the largest in West Africa. People studied and copied books in Timbuktu."],
    ['mamluk',"Mamluks",'t','egypt',"The last years of the sultanate: in 1517 the Ottomans will take Egypt."],
    ['morocco',"Morocco",'d','morocco',"The Wattasids ruled here, and the Portuguese built forts on the coast."],
    ['hafsid',"Hafsids",'t','ifriqiya',"The old dynasty of Tunis between two rivals: Spain and the Ottomans."],
    ['bornu',"Bornu",'w','kanem',"The heir of Kanem, which moved its centre to the west of Lake Chad."],
    ['ethiopia',"Ethiopia",'d','ethiopia',"A hard war with Adal will begin soon."],
    ['adal',"Adal",'w','somali',"A sultanate of the Horn of Africa with the port of Zeila."],
    ['mutapa',"Mutapa",'t','zimbabwe',"A kingdom that arose around 1450 north of Great Zimbabwe and traded in gold."],
    ['kongo',"Kongo",'b','kongo',"In 1491 the king was baptised and began to write letters to Portugal."],
    ['benin',"Benin",'b','benin',"The oba (king) Ewuare and his heirs made the city one of the largest in Africa."],
    ['swahili',"Kilwa",'t','swahili',"In 1498 the ships of Vasco da Gama passed by."]
  ],
  [
    ['ottoman',"Ottoman Provinces",'w','egypt tripoli ifriqiya algeria',"Formally these were the sultan's lands, but local rulers were almost independent."],
    ['morocco',"Morocco",'d','morocco',"The Alaouite dynasty has ruled from the 17th century to our day."],
    ['asante',"Ashanti",'w','gold',"A union of Akan peoples around the Golden Stool. The capital is Kumasi."],
    ['oyo',"Oyo",'w','benin',"A Yoruba state, strong in cavalry. Neighbouring Dahomey paid it tribute."],
    ['bornu',"Bornu",'d','kanem',"One of the longest-lasting states of Africa."],
    ['sennar',"Sennar",'t','nubia',"The sultanate of the Funj on the Blue Nile, founded in 1504."],
    ['darfur',"Darfur",'t','darfur',"From here caravans went to Egypt along the “forty days' road”."],
    ['ethiopia',"Ethiopia",'b','ethiopia',"The capital is Gondar with its stone castles."],
    ['buganda',"Buganda",'f','greatlakes',"A kingdom on the shore of Lake Victoria, rich in banana gardens."],
    ['lunda',"Lunda",'t','luba',"A union of rulers of Central Africa joined by titles of kinship."],
    ['rozvi',"Rozvi",'w','zimbabwe',"They kept the Portuguese off the plateau and kept the tradition of stone capitals."],
    ['oman',"Oman",'t','swahili',"Sailors of Oman drove the Portuguese out of Mombasa in 1698."],
    ['cape',"Cape Colony",'t','cape',"A station of the Dutch East India Company founded in 1652. The lands of the Khoi herders were gradually taken away."],
    ['portugal',"Portuguese Angola",'t','angola',"Luanda was founded in 1576 and became one of the centres of the slave trade, a painful part of Africa's history."]
  ]
],
as: [
  [
    ['song',"Song",'t','cchina nchina sichuan schina',"Paper money, gunpowder, the compass and printing. The capital Kaifeng was one of the largest cities in the world."],
    ['liao',"Liao",'w','manchuria mongolia',"The state of the Khitans. The old name Cathay comes from their name."],
    ['ghazni',"Ghaznavids",'w','ghazni khorasan',"Mahmud of Ghazni made campaigns into India, and Biruni worked at his court. Ferdowsi dedicated the Shahnameh to him."],
    ['qarakhan',"Karakhanids",'t','sogdia semirech tarim',"In 999 they took Bukhara and ended the Samanid state."],
    ['buyid',"Buyids",'t','persia iraq',"They ruled Iran and Baghdad and left the caliph only honour."],
    ['byzantium',"Byzantium",'d','anatolia',"Basil II was leading the empire to the height of its power."],
    ['chola',"Chola",'t','tamil ceylon',"Rajaraja I built the great temple in Thanjavur and a strong fleet."],
    ['khmer',"Khmer",'b','khmer siam',"The capital is Angkor with its huge reservoirs. Angkor Wat will be built in the 12th century."],
    ['srivijaya',"Srivijaya",'t','sumatra malaya',"A sea power that controlled the route between India and China."],
    ['japan',"Japan",'d','japan',"The Heian era. Murasaki Shikibu is writing The Tale of Genji."],
    ['goryeo',"Goryeo",'d','korea',"The word “Korea” comes from the name of this state."],
    ['viet',"Dai Co Viet",'d','viet',"It had only recently won independence after a thousand years of Chinese rule."],
    ['pala',"Pala",'f','bengal',"Patrons of the Buddhist universities of Bihar and Bengal."],
    ['fatimid',"Fatimids",'t','levant',"The caliphs of Cairo. Their power in Syria was often disputed."]
  ],
  [
    ['yuan',"Yuan",'w','nchina cchina schina sichuan mongolia manchuria gansu tibet',"A Mongol dynasty founded by Kublai. Marco Polo was here."],
    ['ilkhan',"Ilkhanate",'t','persia iraq caucasus khorasan',"Descendants of Hulagu. Ghazan Khan carried out reforms and converted to Islam."],
    ['jochi',"Golden Horde",'w','steppe khwarezm wsiberia',"The Ulus of Jochi: steppes from the Irtysh to the Danube and rich cities on the Volga."],
    ['chagatai',"Chagatai Ulus",'w','sogdia semirech tarim',"Nomads and the ancient cities of Transoxiana in one state."],
    ['delhi',"Delhi Sultanate",'w','ganges punjab gujarat',"Alauddin Khalji beat back several Mongol raids."],
    ['pandya',"Pandya",'t','tamil',"The ports of southern India traded in pearls. Marco Polo wrote about them."],
    ['mamluk',"Mamluks",'d','levant',"In 1291 they took Acre, the main stronghold of the Crusaders."],
    ['sukhothai',"Sukhothai",'f','siam',"King Ramkhamhaeng is said to have created the Thai script."],
    ['khmer',"Khmer",'b','khmer',"Zhou Daguan, a member of a Chinese embassy, described Angkor in 1296."],
    ['viet',"Dai Viet",'d','viet',"It beat back three Mongol invasions. General Tran Hung Dao became famous."],
    ['majapahit',"Majapahit",'t','java',"Founded in 1293 after the Mongol army was driven off Java."],
    ['japan',"Japan",'d','japan',"The samurai of Kamakura twice beat back Kublai's fleet, in 1274 and 1281."],
    ['goryeo',"Goryeo",'b','korea',"Books were printed here with metal type before Gutenberg."]
  ],
  [
    ['ming',"Ming",'b','nchina cchina schina sichuan',"Builders of the Forbidden City and of the Great Wall that we see today."],
    ['mongol',"Mongols",'w','mongolia',"Dayan Khan was uniting the eastern Mongols again."],
    ['oghuz',"Aq Qoyunlu",'w','persia iraq',"The state of the White Sheep Turkmens. In 1501 Shah Ismail Safavi will take Tabriz."],
    ['uzbek',"Shaybanids",'w','sogdia',"Muhammad Shaybani took Samarkand in 1500. The young Babur fought him for the city."],
    ['timurid',"Timurids of Herat",'b','khorasan',"The court of Husayn Bayqara, where the poet Navoi and the painter Behzad lived."],
    ['kazakh',"Kazakh Khanate",'w','steppe',"Founded around 1465 by the khans Kerei and Zhanibek."],
    ['moghul',"Moghulistan",'d','tarim semirech',"Descendants of Chagatai ruled the oases of Kashgaria."],
    ['ottoman',"Ottomans",'w','anatolia',"After taking Constantinople in 1453 they were the main power of the Eastern Mediterranean."],
    ['mamluk',"Mamluks",'t','levant',"They held the spice route until the Portuguese sailed around Africa."],
    ['lodi',"Delhi Sultanate",'w','ganges punjab',"The Lodi dynasty. In 1526 Babur will defeat it."],
    ['vijay',"Vijayanagara",'b','tamil deccan',"The capital on the Tungabhadra River amazed travellers with its wealth."],
    ['ayutthaya',"Ayutthaya",'t','siam',"A city on an island where three rivers meet, a centre of the rice trade."],
    ['malacca',"Malacca",'t','malaya',"A port where merchants from Arabia to China met. In 1511 the Portuguese will capture it."],
    ['viet',"Dai Viet",'f','viet',"The golden age of the Le dynasty under Le Thanh Tong has just ended."],
    ['joseon',"Joseon",'b','korea',"The Korean alphabet, Hangul, appeared here in the 1440s."],
    ['japan',"Japan",'w','japan',"The age of warring provinces: the daimyo fought each other for more than a century."],
    ['bengal',"Bengal Sultanate",'t','bengal',"The ports of the Ganges delta were famous for the finest cloth."]
  ],
  [
    ['qing',"Qing",'b','nchina cchina schina sichuan manchuria mongolia tibet gansu formosa',"The Qianlong Emperor ruled for sixty years. The population grew fast."],
    ['russia',"Russia",'w','wsiberia esiberia yakutia',"Russian parties crossed Siberia to the Pacific Ocean during the 17th century. The Chukchi still defended their independence."],
    ['dzungar',"Dzungar Khanate",'w','semirech tarim',"The last great state of the nomads. The Qing will crush it in 1755–1757."],
    ['kazakh',"Kazakh Zhuzes",'w','steppe',"Three zhuzes. Abylai skilfully balanced between Russia and the Qing."],
    ['bukhara',"Bukhara",'t','sogdia',"Power was passing to the Manghit dynasty."],
    ['durrani',"Durrani Empire",'w','ghazni khorasan',"Ahmad Shah was elected ruler in Kandahar in 1747."],
    ['persia',"Persia",'d','persia',"After the death of Nader Shah the country was being gathered by Karim Khan Zand."],
    ['ottoman',"Ottomans",'d','anatolia levant iraq',"An empire on three continents with its capital in Istanbul."],
    ['mughal',"Mughals",'b','ganges',"The Taj Mahal was built a century earlier, and now the empire of Delhi was growing weak."],
    ['maratha',"Marathas",'w','deccan gujarat',"A union that grew out of Shivaji's state, the strongest power of India."],
    ['eic',"East India Company",'t','tamil',"British merchants of Madras. In 1757 the Battle of Plassey will open Bengal to them."],
    ['ayutthaya',"Ayutthaya",'t','siam',"In 1767 the city will fall to Burma."],
    ['burma',"Burma",'w','burma',"Alaungpaya will found the Konbaung dynasty in 1752."],
    ['viet',"Dai Viet",'d','viet',"The Trinh lords held the north, the Nguyen lords held the south."],
    ['voc',"Dutch East Indies",'t','java',"The Company ruled the spice trade from Batavia."],
    ['spain',"Spanish Philippines",'t','philippines',"The Manila galleons carried silver from Mexico and silk from China."],
    ['joseon',"Joseon",'b','korea',"The long and calm reign of King Yeongjo."],
    ['japan',"Japan",'d','japan',"The Tokugawa shoguns closed the country: only the Dutch and the Chinese in Nagasaki could trade."],
    ['khiva',"Khiva",'w','khwarezm',"A khanate on the lower Amu Darya with the ancient oases of Khwarazm."]
  ]
],
eu: [
  [
    ['byzantium',"Byzantium",'b','thrace greece anatolia naples',"Basil II ruled for half a century. Constantinople was the richest city of Europe."],
    ['hre',"Holy Roman Empire",'w','saxony bavaria austria lombardy neth',"Young Otto III dreamed of bringing Rome back to life."],
    ['rus',"Kyivan Rus",'t','kiev novgorod moscow',"Under Vladimir, son of Svyatoslav, Rus took Christianity in 988. The route “from the Varangians to the Greeks” ran through its cities."],
    ['cordoba',"Caliphate of Cordoba",'b','andalus aragon',"Libraries, fountains and the mosque of Cordoba. In 1031 the caliphate will break up."],
    ['france',"France",'f','france aquitaine',"The Capetian dynasty ruled from 987, but at first only the lands around Paris."],
    ['england',"England",'t','england',"King Aethelred paid the Vikings the “Danegeld”."],
    ['denmark',"Denmark",'w','denmark',"Sweyn Forkbeard. His son Cnut will gather a state of the North Sea."],
    ['norway',"Norway",'w','norway',"A land of fjords and ships from which Iceland was settled."],
    ['sweden',"Sweden",'t','sweden',"Olof Skotkonung was the first here to strike coins."],
    ['poland',"Poland",'w','poland',"Boleslaw the Brave received the emperor in Gniezno in 1000."],
    ['hungary',"Hungary",'f','hungary',"Stephen I was crowned at the turn of 1000 and 1001."],
    ['bulgaria',"Bulgaria",'d','serbia wallachia',"Tsar Samuel fought Byzantium for many years. The struggle will end in 1018."],
    ['leon',"Leon and Castile",'d','castile portugal',"The Kingdom of Leon and the County of Castile in the north of Spain."],
    ['volgabul',"Volga Bulgaria",'t','volga',"A trading crossroads on the Volga that converted to Islam in 922."]
  ],
  [
    ['france',"France",'b','france aquitaine',"Philip IV the Fair. Soon the popes will move to Avignon."],
    ['england',"England",'w','england',"Edward I was at war with Scotland. His longbows will yet become famous."],
    ['scotland',"Scotland",'d','scotland',"William Wallace and Robert Bruce fought for independence."],
    ['hre',"Holy Roman Empire",'f','saxony bavaria austria neth prussia',"Hundreds of principalities and free cities under one emperor."],
    ['bohemia',"Czechia",'t','bohemia',"Wenceslaus II struck the famous Prague groschen and also wore the crown of Poland."],
    ['horde',"Golden Horde",'w','nogai volga don crimea ncaucasus',"The capital was Sarai on the Volga. Russian princes came here for their letters of rule."],
    ['novgorod',"Novgorod",'t','novgorod pomor',"A merchant republic with a citizens' assembly. Letters on birch bark tell of the lives of ordinary people."],
    ['moscow',"Moscow",'f','moscow',"The small principality of Daniel, the youngest son of Alexander Nevsky."],
    ['lithuania',"Lithuania",'w','lithuania',"A grand duchy, the last pagan state of Europe."],
    ['teutons',"Teutonic Order",'w','baltic',"Knight-monks. Marienburg Castle is the largest brick castle in the world."],
    ['hungary',"Hungary",'f','hungary',"In 1301 the Arpad dynasty will die out."],
    ['byzantium',"Byzantium",'d','thrace greece',"It took Constantinople back in 1261, but its former strength was gone."],
    ['serbia',"Serbia",'w','serbia',"King Milutin built monasteries and enlarged the country."],
    ['ottoman',"Ottomans",'w','anatolia',"Osman ruled a small beylik. The empire takes its name from him."],
    ['castile',"Castile",'w','castile andalus',"It went on fighting Granada, the last Muslim emirate of Spain."],
    ['aragon',"Aragon",'t','aragon',"A sea power with the port of Barcelona."],
    ['naples',"Naples",'b','naples',"The Anjou dynasty ruled here, having lost Sicily in 1282."],
    ['norway',"Norway",'t','norway iceland',"Iceland accepted the king of Norway in 1262."],
    ['sweden',"Sweden",'w','sweden finland',"The lands of Finland joined the kingdom."],
    ['galicia',"Galicia-Volhynia",'t','galicia',"The heritage of Daniel of Galicia, crowned in 1253."],
    ['portugal',"Portugal",'f','portugal',"King Denis founded the country's first university in 1290."]
  ],
  [
    ['spain',"Spain",'w','castile andalus aragon sicily sardinia',"Isabella and Ferdinand. In 1492 Granada was taken and Columbus set sail."],
    ['portugal',"Portugal",'t','portugal',"Vasco da Gama has just returned from India."],
    ['france',"France",'w','france aquitaine burgundy',"Louis XII fought the Italian Wars."],
    ['england',"England",'t','england ireland',"Henry VII ended the Wars of the Roses and founded the Tudor dynasty."],
    ['scotland',"Scotland",'d','scotland',"James IV supported the sciences and built a large fleet."],
    ['hre',"Holy Roman Empire",'b','austria saxony bavaria neth prussia',"Maximilian I of Habsburg. Gutenberg's printed books were spreading through the cities."],
    ['venice',"Venice",'t','lombardy croatia',"A republic of canals, merchants and the Arsenal."],
    ['papal',"Papal States",'b','rome',"Soon Michelangelo will paint the Sistine Chapel."],
    ['ottoman',"Ottomans",'w','anatolia thrace greece serbia',"Bayezid II. The janissaries and the best artillery of its time."],
    ['hungary',"Hungary",'d','hungary',"It held the border against the Ottomans until the Battle of Mohacs in 1526."],
    ['poland',"Poland",'f','poland galicia',"The Jagiellonian dynasty. Copernicus studied in Krakow."],
    ['lithuania',"Lithuania",'w','lithuania kiev',"One of the largest states of Europe, in union with Poland."],
    ['moscow',"Muscovy",'w','moscow novgorod pomor',"Ivan III stopped paying tribute to the Horde in 1480 and rebuilt the Kremlin."],
    ['kazan',"Kazan Khanate",'t','volga',"The heir of the Horde on the Volga, with a great fair."],
    ['crimea',"Crimean Khanate",'w','crimea',"The Giray dynasty. Bakhchysarai will become the capital in 1532."],
    ['denmark',"Denmark",'t','denmark norway iceland',"Head of the Kalmar Union of three northern kingdoms."],
    ['sweden',"Sweden",'d','sweden finland',"It wanted to leave the union and will do so in 1523 under Gustav Vasa."]
  ],
  [
    ['russia',"Russian Empire",'w','moscow novgorod pomor volga ural don nogai baltic kiev',"Empress Elizabeth. In 1755 Moscow University will open."],
    ['britain',"Great Britain",'t','england scotland ireland',"The strongest fleet in the world. Watt's steam engine will soon appear."],
    ['france',"France",'b','france aquitaine burgundy',"Louis XV and the age of Enlightenment. From 1751 Diderot's Encyclopedie is published."],
    ['prussia',"Prussia",'w','prussia',"Frederick II, a king, a general and a flute player."],
    ['austria',"Austria",'d','austria hungary bohemia lombardy',"Maria Theresa carried out reforms and defended her throne."],
    ['spain',"Spain",'t','castile andalus aragon',"The Bourbon state with huge lands across the ocean."],
    ['portugal',"Portugal",'t','portugal',"In 1755 an earthquake will destroy Lisbon, and it will be built anew."],
    ['ottoman',"Ottomans",'d','anatolia thrace greece serbia wallachia',"The tulips, coffee and mosques of Istanbul. The empire held the Balkans."],
    ['crimea',"Crimean Khanate",'w','crimea',"A vassal and ally of the Ottomans by the Black Sea."],
    ['poland',"Polish-Lithuanian Commonwealth",'f','poland lithuania galicia',"The nobles elected the kings. At the end of the century the neighbours will divide the country."],
    ['sweden',"Sweden",'t','sweden finland',"The “Age of Liberty”: parliament played the main role. Linnaeus described plants."],
    ['denmark',"Denmark and Norway",'t','denmark norway iceland',"A time of peace when the merchant fleet grew fast."],
    ['naples',"Naples and Sicily",'b','naples sicily',"Under King Charles the excavation of Pompeii began."],
    ['neth',"Netherlands",'t','neth',"A republic of merchants, banks and windmills."],
    ['saxony',"Saxony",'b','saxony',"Dresden baroque and Meissen porcelain."]
  ]
]
};
const COMING = {
  na: [
    [1519,'spain',"Spain",'w','tula',"Cortes landed with his men. The enemies of the Aztecs supported him.",16],
    [1607,'britain',"British Colonies",'t','appal',"Jamestown, the first permanent English settlement, was founded.",12],
    [1608,'france',"New France",'t','dawn',"Champlain founded Quebec.",12],
    [1776,'usa',"USA",'w','appal',"Thirteen colonies declared independence.",26],
    [1784,'rusam',"Russian America",'t','alaska',"Shelikhov founded a settlement on Kodiak Island.",12],
    [1821,'mexico',"Mexico",'w','tula',"Mexico became independent.",30]
  ],
  sa: [
    [1532,'spain',"Spain",'w','chimor',"Pizarro's party marches on the Inca.",18],
    [1549,'brazil',"Portuguese Brazil",'t','bahia',"Salvador, the first capital of Brazil, was founded.",14],
    [1816,'argentina',"Argentina",'w','pampa',"The provinces of La Plata declared independence.",28],
    [1819,'colombia',"Gran Colombia",'w','muisca',"Bolivar won at Boyaca.",30]
  ],
  oc: [
    [1280,'maori',"Maori",'w','north',"Large canoes from Eastern Polynesia reached Aotearoa.",10],
    [1788,'britain',"British Colony",'t','eora',"The First Fleet entered the bay of Sydney. Nobody asked the Eora people for consent.",20]
  ],
  af: [
    [1235,'mali',"Mali",'t','mali',"Sundiata Keita founded the state of Mali.",18],
    [1652,'cape',"Cape Colony",'t','cape',"A Dutch company set up a station by Table Mountain.",12],
    [1816,'zulu',"Zulu",'w','natal',"Shaka became chief of the Zulu and created a new army.",26]
  ],
  as: [
    [1115,'jin',"Jin",'w','manchuria',"Aguda, chief of the Jurchens, proclaimed an empire.",34],
    [1206,'mongolemp',"Mongol Empire",'w','mongolia',"The kurultai proclaimed Temujin as Genghis Khan.",45],
    [1370,'timur',"Timur's Empire",'w','sogdia',"Timur made Samarkand his capital.",40],
    [1526,'mughal',"Mughals",'w','ganges',"Babur won at Panipat.",34]
  ],
  eu: [
    [1066,'norman',"Normans",'w','england',"William landed in England.",24],
    [1242,'horde',"Golden Horde",'w','nogai',"Returning from his campaign in Europe, Batu founded a state on the Volga.",45],
    [1861,'italy',"Italy",'w','rome',"The Kingdom of Italy was proclaimed.",34],
    [1871,'germany',"Germany",'w','saxony',"The German Empire was proclaimed.",40]
  ]
};
if (typeof module !== 'undefined') module.exports = { ERAS, HISTORY, COMING };
