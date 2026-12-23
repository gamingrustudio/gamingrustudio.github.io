/* Весь мир: сценарии собираются из историй материков.
   Одна и та же держава на разных материках становится одной страной. */
{
  const SAME = { jochi: 'horde', voc: 'neth', eic: 'britain' };
  /* столицы держав, которые есть сразу на двух материках */
  const HOME = { mamluk: 'egypt', fatimid: 'egypt' };
  /* потеря далёких колоний — удар, но не конец всей страны */
  const COLONY = { '1763france': 1, '1898spain': 1 };
  const REG = ['eu', 'as', 'af', 'na', 'sa', 'oc'];
  HISTORY.world = ERAS.map((e, i) => {
    const by = {}, list = [], taken = new Set();
    for (const r of REG) for (const d of HISTORY[r][i]) {
      const id = SAME[d[0]] || d[0], free = d[3].split(' ').filter((p) => !taken.has(p));
      free.forEach((p) => taken.add(p));
      if (by[id]) { by[id][3] = (by[id][3] + ' ' + free.join(' ')).trim(); continue; }
      if (!free.length) continue;
      by[id] = [id, d[1], d[2], free.join(' '), d[4], r]; list.push(by[id]);
    }
    for (const c of list) {
      const h = HOME[c[0]], own = c[3].split(' ');
      if (!h || !own.includes(h)) continue;
      c[3] = [h, ...own.filter((p) => p !== h)].join(' ');
      c[4] = HISTORY.af[i].find((d) => d[0] === c[0])[4];
    }
    return list;
  });
  const join = (src, key) => { const seen = new Set(), out = []; for (const r of REG) for (const e of src[r]) { const x = e.slice(); x[1] = SAME[x[1]] || x[1]; const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); } } return out.sort((a, b) => a[0] - b[0]); };
  COMING.world = join(COMING, (x) => x[0] + x[1]);
  HIST.world = join(HIST, (x) => x[0] + x[1]).map((x) => {
    if (x[1] === '*') return [x[0], '*eu', x[2], x[3]];
    return COLONY[x[0] + x[1]] ? [x[0], x[1], 'weak', x[3]] : x;
  });
}
