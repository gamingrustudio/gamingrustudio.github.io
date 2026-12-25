/* English version of borders.js. Built by a script: edit the Russian file instead. */
{
  const MOVE = { portugal: 'cordoba', galicia: 'rus', nizhny: '-', vyatka: '-', bashkir: '-', altai: '-', irtysh: '-', dzungar: '-' };
  const NEW = [
    ['croatia', "Croatia", 'd', 'croatia', "King Tomislav united the country in 925. The Croats had a strong fleet on the Adriatic.", 'cath', 'c:plain:b:w:w:crown:w'],
    ['bohemia', "Czechia", 't', 'bohemia', "The principality of the Premyslid family. Prague was already a large trading city built of stone.", 'cath'],
    ['arles', "Burgundy", 'b', 'burgundy provence', "A country from the Jura to Marseille. In 1032 it will pass to the Holy Roman Empire.", 'cath', 'c:v2:r:y:y:none:w'],
    ['scotland', "Scotland", 'd', 'scotland', "The Kingdom of Alba: this is what the Scots and Picts called their common country.", 'cath'],
    ['ireland', "Ireland", 'f', 'ireland', "Many small kingdoms. In 1002 Brian Boru will become High King.", 'cath', 'c:plain:e:y:y:ring:y'],
    ['papal', "Papal States", 'b', 'rome', "The lands of the popes of Rome. Pope Sylvester II was one of the most learned people in Europe.", 'cath'],
    ['kalbid', "Sicily", 't', 'sicily', "Palermo was famous for its gardens, markets and hundreds of mosques.", 'isl', 'c:plain:g:w:w:moon:w'],
    ['georgia', "Georgia", 'd', 'georgia', "Bagrat III was gathering the Georgian lands into one kingdom and finished in 1008.", 'orth'],
    ['armenia', "Kingdom of Ani", 'b', 'armenia', "The Armenian capital Ani, “the city of a thousand and one churches”, was flourishing.", 'orth', 'c:plain:r:y:y:sun:y'],
    ['kimek', "Kimeks", 'w', 'irtysh altai', "Nomads of the Irtysh. The Cumans will soon leave their lands for the west.", 'trad'],
    ['qocho', "Uyghur Kingdom", 't', 'dzungar', "The Uyghurs settled in the oases near Turfan, built monasteries and traded on the Silk Road.", 'budd', 'c:h2:s:y:y:none:w'],
    ['khorezms', "Khwarazm", 't', 'khwarezm', "A country of scholars: Biruni lived here and Avicenna worked here.", 'isl'],
    ['pagan', "Pagan", 'b', 'burma', "A city in the Irrawaddy valley. In half a century people will begin to build thousands of pagodas here.", 'budd'],
    ['medang', "Mataram", 'b', 'java', "A kingdom on Java, the rival of Srivijaya. Its descendants will build Kediri.", 'hind', 'c:band:r:w:w:none:w'],
    ['pratihara', "Pratiharas", 'w', 'ganges', "The last years of a once great state. In 1018 Mahmud of Ghazni will take Kannauj.", 'hind'],
    ['chalukya', "Chalukyas", 'w', 'deccan', "Rulers of the Deccan and the main rivals of the Cholas.", 'hind'],
    ['chaul', "Chaulukyas", 't', 'gujarat', "The ports of Gujarat traded with Arabia and East Africa.", 'hind'],
    ['dali', "Dali", 'b', 'yunnan', "A Buddhist mountain kingdom in the south of today's China. It lived in peace with the Song Empire.", 'budd', 'c:plain:n:w:w:peak:w'],
    ['pecheneg', "Pechenegs", 'w', 'don zaporozh', "Steppe riders by the Dnieper rapids. Vladimir built fortresses against them.", 'trad', 'c:plain:c:y:y:horsetail:y']
  ];
  for (const m of ['world', 'eu', 'as']) {
    if (!HISTORY[m] || !HISTORY[m][0]) continue; const list = HISTORY[m][0], land = new Set(MAPS[m].provinces.map((p) => p.id)), ids = new Set(list.map((d) => d[0]));
    for (const d of list) d[3] = d[3].split(' ').filter((p) => !(p in MOVE) || (MOVE[p] !== '-' && !ids.has(MOVE[p]))).join(' ');
    for (const p in MOVE) if (land.has(p) && ids.has(MOVE[p])) { const d = list.find((x) => x[0] === MOVE[p]); if (!d[3].split(' ').includes(p)) d[3] += ' ' + p; }
    const busy = new Set(list.flatMap((d) => d[3].split(' ')));
    for (const [id, n, tr, L, txt, f, fl] of NEW) {
      const P = L.split(' ').filter((p) => land.has(p) && !busy.has(p)); if (!P.length || ids.has(id)) continue;
      list.push([id, n, tr, P.join(' '), txt, (list.find((d) => d[5]) && MAPS.world.provinces.find((q) => q.id === P[0]).reg) || undefined, fl]);
      if (!STATE_FAITH[id]) STATE_FAITH[id] = [[-9999, f]];
    }
  }
}
