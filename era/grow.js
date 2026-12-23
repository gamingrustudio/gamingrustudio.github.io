/* Новые земли версии 2.1. Каждая вырезана из старой (поле up у провинции), поэтому история,
   вера и население берутся у «матери», а отличия записаны в KID_OWN: годы|земли|страна или «-», если земля свободна. */
const KID_OWN = `
-3099|800|panama|-
800|1206|yunnan|-
-489|-333|shaanxi|qin0
-489|-489|shandong jiangnan constant|-
-333|-217|macedon|macedon
-333|-217|constant|numid
-489|476|oman|-
9|632|amur khingan|-
-489|1949|nepal|-
-333|1812|assam|-
476|1500|orissa|-
1789|1789|bihar|britain
-217|1861|ezo|-
-217|-217|cyrenaica|ptolemy
-217|-217|cappad armenia|-
117|117|liaodong pyongan|han
260|260|liaodong pyongan|wei
632|632|pyongan|goguryeo
800|800|pyongan|balhae
9|260|fezzan|garamant
632|1453|fezzan|-
117|1206|moldavia|-
632|632|armenia|byzantium
9|1812|tabora|-
1000|1000|polotsk volhynia|rus
1000|1000|cyrenaica hejaz|fatimid
1206|1206|cyrenaica hejaz|ayyubid
1300|1500|cyrenaica hejaz|mamluk
1206|1402|languedoc|france
1206|1500|kashmir|-
1300|1300|cappad|ilkhan
1300|1453|pskov|-
1402|1500|smolensk volhynia|lithuania
1402|1453|macedon|ottoman
1402|1453|moldavia rajput|-
1402|1600|liaodong|ming
1453|1453|cappad georgia provence vyatka|-
1700|1949|sofala mozambique|portugal
1600|1600|estland|sweden
1600|1600|minas baja palembang oman lunda|-
1700|1861|lunda|lunda
1600|1861|rwanda kikuyu mindanao|-
1600|1789|hejaz|ottoman
1861|1914|hejaz|ottoman
1922|1922|hejaz|-
1700|1812|oman|oman
1861|1949|oman|-
1700|1756|khovd|dzungar
1700|1756|kamchatka kolyma|russia
1756|1789|newfound|britain
1700|1756|quebec|france
1756|1756|acadia|britain
1789|1861|quebec|britain
1789|1861|manitoba|hbc
1861|1861|yukon|hbc
1904|1949|quebec manitoba yukon|canada
1700|1949|cayenne|france
1812|1812|cayenne|brazil
1789|1949|parana riogrande|brazil
1861|1861|panama|colombia
1861|1949|guatemala|centralam
1789|1789|missouri|newspain
1904|1949|hispan|-
1700|1812|xhosa|-
1904|1914|kordofan bahr|britain
1861|1861|namib futa sarawak merv bahr|-
1861|1861|transvaal|buren
1861|1861|constant|france
1861|1861|ferghana|kokand
1756|1861|irtysh|russia
1789|1861|altai|russia
1789|1789|mekong|tayson
1812|1861|mekong|nguyen
1789|1812|armenia|persia
1789|1789|polotsk|russia
1789|1789|volhynia|poland
1812|1914|volhynia|russia
1812|1904|macedon|ottoman
1861|1914|amur|russia
1904|1914|merv|russia
1922|1949|amur merv|ussr
1922|1939|polotsk|ussr
1922|1949|transylv|romania
1939|1939|shaanxi|chinar
1914|1939|amdo|chinar
1949|1949|amdo|prc
1904|1939|baluch zeila|britain
1949|1949|baluch|pakistan
1904|1949|adrar ivory teke|france
1904|1914|ubangi gabon|france
1904|1914|rwanda namib|germany
1922|1949|rwanda|congofree
1904|1949|sarawak|britain
1949|1949|fezzan|france
1756|1812|sindh kashmir|durrani
`.trim().split('\n').filter(Boolean).map((l) => { const [a, b, L, o] = l.split('|'); return { a: +a, b: +b, L: L.split(' '), o }; });
const KIDS = {}; /* KIDS[карта][старая земля] = [новые] */
for (const m in MAPS) { KIDS[m] = {}; for (const p of MAPS[m].provinces) if (p.up) (KIDS[m][p.up] = KIDS[m][p.up] || []).push(p.id); }
const kidRule = (id, y) => KID_OWN.filter((r) => y >= r.a && y <= r.b && r.L.includes(id)).pop();
{
  for (const m in HISTORY) for (const i in HISTORY[m]) {
    const list = HISTORY[m][i], y = STARTS[i] && STARTS[i].y; if (!Array.isArray(list) || y === undefined || m === 'now') continue;
    const named = new Set(list.flatMap((d) => d[3].split(' '))), ids = new Set(list.map((d) => d[0])), extra = {};
    for (const up in KIDS[m]) for (const k of KIDS[m][up]) {
      if (named.has(k)) continue;
      const r = kidRule(k, y), h = list.find((d) => d[3].split(' ').includes(up)), o = r ? (r.o === '-' ? null : ids.has(r.o) ? r.o : h && h[0]) : h && h[0];
      if (o) (extra[o] = extra[o] || []).push(k);
    }
    list.forEach((d) => { if (extra[d[0]]) d[3] += ' ' + extra[d[0]].join(' '); });
  }
  /* вера, население и время заселения — как у старой земли; на карте 2026 года население уже поделено */
  for (const m in KIDS) for (const up in KIDS[m]) {
    const L = KIDS[m][up], n = L.length + 1;
    for (const k of L) { if (up in EMPTY && !(k in EMPTY)) EMPTY[k] = EMPTY[up]; if (LAND_FAITH[up] && !LAND_FAITH[k]) LAND_FAITH[k] = LAND_FAITH[up]; if (LAND_OLD[up] && !LAND_OLD[k]) LAND_OLD[k] = LAND_OLD[up]; }
    if (m !== 'now' && !(L[0] in DENSE)) { const v = +((DENSE[up] || 0.3) / n).toFixed(3); DENSE[up] = v; for (const k of L) DENSE[k] = v; }
  }
}
/* во сколько раз карта стала подробнее: на это делим всё, что считается по числу земель */
for (const m in MAPS) MAPS[m].k = MAPS[m].provinces.length / MAPS[m].provinces.filter((p) => !p.up).length;

/* старые сохранения: новая земля достаётся тому, кто держит старую */
const growSave = (s) => {
  if (!s || !MAPS[s.map] || !s.prov || !s.c) return s;
  for (const p of MAPS[s.map].provinces) if (!s.prov[p.id] && p.up && s.prov[p.up]) {
    const u = s.prov[p.up], x = { o: u.o, a: [0, 0, 0], t: [0, 0, 0], b: {}, q: null, r: 0, u: u.u || 0 }; for (const k in u.b) x.b[k] = 0;
    for (const k of ['rel', 'was', 'back', 'f', 'pop']) if (u[k] !== undefined) x[k] = u[k]; s.prov[p.id] = x;
  }
  return s;
};
/* старый код редактора EP1 знал только прежние земли */
const growCode = (d) => {
  if (!d || !MAPS[d.m] || !Array.isArray(d.p)) return d; const P = MAPS[d.m].provinces, old = P.filter((p) => !p.up);
  if (d.p.length !== old.length || P.length === old.length) return d;
  const at = {}; old.forEach((p, i) => { at[p.id] = d.p[i]; }); d.p = P.map((p) => at[p.up || p.id]); return d;
};
Object.assign(Game.prototype, {
  /* размер страны в «старых» землях */
  size(c) { return this.owned(c).length / (this.map.k || 1); }
});
