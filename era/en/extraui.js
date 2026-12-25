/* English version of extraui.js. Built by a script: edit the Russian file instead. */
class Museum {
  constructor(app) { this.app = app; this.d = { c: {}, w: {}, h: {}, ...app.store.get('museum', {}) }; }
  save() { this.app.store.set('museum', this.d); }
  look(g) {
    if (!g || g.s.watch || g.s.lesson || g.s.sand || g.s.list) return; const D = this.d, me = g.s.me, k = g.s.c[me], y = g.year() - g.s.start; let fresh = 0;
    if (y >= 5 && me && !me.includes('_')) { const o = D.c[me], best = Math.max(y, (o && o.y) || 0); if (!o || best > o.y) { if (!o) fresh = 1; D.c[me] = { n: k.n0 || k.n, y: best, f: flagSpec(me, { ...k, fl: undefined }, g.s.start), t: k.txt || '', a: g.s.start }; } }
    for (const w in g.s.wond) if (!g.s.wond[w].left && g.s.prov[g.s.wond[w].p].o === me && !D.w[w]) { D.w[w] = 1; fresh = 1; }
    for (const i of g.s.met || []) if (!D.h[i]) { D.h[i] = 1; fresh = 1; }
    if (fresh || y % 10 === 0) this.save(); return fresh;
  }
  count() { return Object.keys(this.d.c).length + Object.keys(this.d.w).length + Object.keys(this.d.h).length; }
}
Object.assign(Windows.prototype, {
  museum(tab) {
    const D = this.app.museum.d, t = tab || 0, C = Object.entries(D.c).sort((a, b) => b[1].y - a[1].y), W = Object.keys(WONDERS);
    const card = (on, pic1, name, text) => `<div class="man mus ${on ? '' : 'off'}">${pic1}<b>${on ? name : "Not unlocked yet"}</b><span class="small">${text}</span></div>`;
    const body = [
      () => (C.length ? `<div class="muses">${C.map(([id, c]) => card(1, flagTag(c.f, '#8f918b', 1), c.n, `${c.t} <em>You ruled it for ${years(c.y)}, from ${ad(c.a, ",")}.</em>`)).join('')}</div>` : "<p>Countries you have ruled for at least 5 years will appear here.</p>"),
      () => `<div class="muses">${W.map((w) => card(D.w[w], pic('temple'), WONDERS[w].n, D.w[w] ? `${ad(WONDERS[w].y)}. Gives: ${WONDERS[w].t}.` : "Build this wonder or take the land where it stands.")).join('')}</div>`,
      () => `<div class="muses">${HEROES.map((h, i) => card(D.h[i], pic({ sage: 'lens', arch: 'compasses', trade: 'compass', hero: 'swords', muse: 'mask' }[h.g]), h.n, D.h[i] ? h.t : `Homeland: ${(MAPS.world.provinces.find((p) => p.id === h.p) || {}).name}. Years: ${yearTag(h.a)} — ${yearTag(h.b)}`)).join('')}</div>`
    ][t]();
    const n = [C.length, Object.keys(D.w).length, Object.keys(D.h).length];
    this.dlg.open("Museum", `${seg('mu', [`Countries: ${n[0]}`, `Wonders: ${n[1]} of ${W.length}`, `Heroes: ${n[2]} of ${HEROES.length}`], t)}${body}`, (d) => { if (d.mu) { this.app.sound.play('tab'); this.dlg.el.scrollTop = 0; this.museum(+d.mu); } });
  },
  week() {
    const A = this.app, T = setWeek(weekNow()), w = T.w, B = A.store.get('week', {}), mine = B.no === w.no ? B : null, left = Math.max(1, Math.ceil(((w.no + 1) * 7 - 3) - Date.now() / 864e5)), last = A.saves.info('auto'), demo = Game.create('world', w.era, w.me, w.no, 1);
    this.dlg.open("Challenge of the week", `<div class="flagbox"><div class="flagnow">${flagOf(demo, w.me, 1)}<p><b>${w.n}</b></p><p class="small">${ad(STARTS[w.era].y)}</p></div><div><p><b>Goal.</b> ${T.t}</p><p class="small">${demo.s.c[w.me].txt}</p><p>${mine ? `Your best result: <b class="up">${years(mine.t / 2)}</b>. Try to be faster!` : "You have not completed the challenge this week yet."}</p><p class="small">Everyone has the same country and goal. New challenge in ${plural(left, "day", "days", "days")}. Weeks completed: ${B.all || 0}.</p></div></div><div class="go">${btn('data-go', ":target: Start the challenge", false, 'act')}</div>${last ? `<p class="small">The game “${last.name}, ${ad(last.year)}” will stay in the save “Previous game”.</p>` : ''}`, (d) => {
      if (!('go' in d)) return; this.dlg.close(); if (last) A.keepOld(); const g = Game.create('world', w.era, w.me, w.no, 1); g.s.task = 'week'; g.s.wk = w.no; g.s.week = { base: g.owned(w.me).length, lv: g.owned(w.me).reduce((n, p) => n + g.levels(p), 0), v: w.v }; A.play(g, true);
    });
  }
});
const Poster = {
  map(c, g, F, i, x, y, w, h) {
    const M = g.map, ids = M.provinces, mine = F.k.findIndex((k) => k[0] === g.s.me), row = [...F.f[i]], own = ids.filter((p, n) => row[n] !== '.' && row[n].charCodeAt(0) - 161 === mine), at = own.length ? own : ids;
    const last = [...F.f[F.f.length - 1]], all = ids.filter((p, n) => (row[n] !== '.' && row[n].charCodeAt(0) - 161 === mine) || (last[n] !== '.' && last[n].charCodeAt(0) - 161 === mine) || ([...F.f[0]][n] !== '.' && [...F.f[0]][n].charCodeAt(0) - 161 === mine)), L = all.length ? all : at;
    const X = L.map((p) => p.x), Y = L.map((p) => p.y), pad = 190, x0 = Math.min(...X) - pad, x1 = Math.max(...X) + pad, y0 = Math.min(...Y) - pad, y1 = Math.max(...Y) + pad, z = Math.min(w / (x1 - x0), h / (y1 - y0), 2.2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#536b75'; c.fillRect(x, y, w, h); c.translate(x + w / 2, y + h / 2); c.scale(z, z); c.translate(-cx, -cy); c.lineJoin = 'round';
    ids.forEach((p, n) => { const P = new Path2D(p.d), k = row[n] === '.' ? null : F.k[row[n].charCodeAt(0) - 161]; c.fillStyle = k ? (k[0] === g.s.me ? '#efc56c' : k[2]) : '#8f918b'; c.globalAlpha = k && k[0] !== g.s.me ? 0.75 : 1; c.fill(P); c.globalAlpha = 1; c.strokeStyle = 'rgba(28,36,38,.7)'; c.lineWidth = 1.1 / z; c.stroke(P); }); c.restore();
    c.strokeStyle = '#4c5a5d'; c.lineWidth = 3; c.strokeRect(x, y, w, h); return own.length;
  },
  draw(app, plain) {
    const g = app.g, F = g.s.film, W = 1080, H = 1080, e = document.createElement('canvas'), c = e.getContext('2d'), k = g.s.c[g.s.me], f = (s, b) => { c.font = `${b || 700} ${s}px "Golos Text",sans-serif`; }; e.width = W; e.height = H;
    c.fillStyle = '#2b3336'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8702a'; c.fillRect(0, 0, W, 14); c.textBaseline = 'alphabetic';
    let tx = 60; const fl = !plain && app.view.flagPic(g.s.me, k, g.year()); if (fl) { c.drawImage(fl, 60, 60, 128, 96); tx = 214; }
    c.fillStyle = '#f1eee4'; let s = 60; f(s); while (c.measureText(k.n).width > W - tx - 60 && s > 30) f(s -= 3); c.fillText(k.n, tx, 112); c.fillStyle = '#bcc3bf'; f(30, 400); c.fillText(`${ad(g.s.start)} — ${ad(g.year())}`, tx, 155);
    const w = 465, h = 430, a = this.map(c, g, F, 0, 60, 215, w, h), b = this.map(c, g, F, F.f.length - 1, W - 60 - w, 215, w, h);
    c.fillStyle = '#efc56c'; f(28); c.fillText("Before", 60, 690); c.fillText("After", W - 60 - w, 690); c.fillStyle = '#f1eee4'; f(28, 400); c.fillText(provs(a), 145, 690); c.fillText(provs(b), W - 60 - w + 95, 690);
    const won = Object.values(g.s.wond).filter((x) => !x.left && g.s.prov[x.p].o === g.s.me).length, R = [[years(g.year() - g.s.start), "in power"], [String(g.s.did.take || 0), "lands taken"], [String(k.no || 1), "rulers"], [String(won), "wonders"]];
    R.forEach(([v, n], i) => { const X = 60 + i * 243; c.fillStyle = '#1f2628'; c.fillRect(X, 740, 231, 150); c.fillStyle = '#efc56c'; let z = 46; f(z); while (c.measureText(v).width > 205 && z > 22) f(z -= 2); c.fillText(v, X + 16, 808); c.fillStyle = '#bcc3bf'; f(25, 400); c.fillText(n, X + 16, 856); });
    c.fillStyle = '#f1eee4'; f(44); c.fillText('Era of Provinces', 60, 990); c.fillStyle = '#bcc3bf'; f(27, 400); c.fillText("And how many years will you last?", 60, 1032); return e;
  }
};
Object.assign(Windows.prototype, {
  poster(back) {
    const A = this.app, g = this.g, F = g.s.film, T = (t) => A.toast.show(t, 5000); if (!F || !F.f.length) return T("Play at least one turn first.");
    let e = Poster.draw(A), url = ''; try { url = e.toDataURL('image/png'); } catch (x) { e = Poster.draw(A, 1); try { url = e.toDataURL('image/png'); } catch (y) { url = ''; } }
    const name = `era-of-provinces-${g.s.me.replace(/[^a-z0-9]/g, '')}.png`; if (!url) return T("This browser does not allow saving the picture.");
    this.dlg.open("Summary picture", `<div class="poster"><img src="${url}" alt="Summary of the game: ${g.s.c[g.s.me].n}"><div><p>Show your friends what your country has become.</p><div class="acts">${btn('data-send', ":horn: Share", false, 'act')}<a class="btn" href="${url}" download="${name}">${pic('chest')}Save</a></div><p class="small">If the button does not work, hold your finger on the picture and choose “Save”.</p></div></div>`, (d) => {
      if (!('send' in d)) return; A.sound.play('tap');
      e.toBlob((b) => { const file = b && new File([b], name, { type: 'image/png' }), data = { files: [file], text: `Era of Provinces: ${g.s.c[g.s.me].n}, ${years(g.year() - g.s.start)} in power!` }; if (file && navigator.canShare && navigator.canShare(data)) navigator.share(data).catch(() => {}); else T("Sharing is not possible here. Save the picture and send it yourself."); });
    }, false, back || null);
  }
});
{
  const W = Windows.prototype, M = Menu.prototype, V = MapView.prototype, P = Panel.prototype, A = App.prototype;
  const old = { great: W.great, finish: W.finish, menu: W.menu, home: M.home, tasks: M.tasks, task: M.task, click: M.click, names: V.navy, facts: P.facts, guard: P.guard, endTurn: A.endTurn, load: A.load, queue: A.queue, refresh: A.refresh };
  W.great = function (q) {
    old.great.call(this, q); if (q.h === undefined) return; const h = HEROES[q.h], el = this.dlg.el; el.querySelector('h2').textContent = h.n; el.querySelector('.top').insertAdjacentHTML('afterend', `<p class="hint">Hero of history. ${h.t}</p>`); el.querySelectorAll('p')[1].textContent = "He lives in your time and in your country. What will he do?";
  };
  W.finish = function (o, best) {
    const g = this.g; if (g.s.task === 'week' && o.why === 'task') { const S = this.app.store, B = S.get('week', {}), old1 = B.no === g.s.wk ? B : null; if (!old1 || g.s.turn < old1.t) S.set('week', { no: g.s.wk, t: g.s.turn, all: (B.all || 0) + (old1 ? 0 : 1) }); const d = S.get('tasks', {}); if (d.week) { delete d.week; S.set('tasks', d); } }
    old.finish.call(this, o, best); if (o.why === 'watch') return; const go = this.dlg.el.querySelector('.go'), f = this.dlg.onPick; if (!go) return;
    go.insertAdjacentHTML('afterbegin', `<button data-poster>${pic('horn')} Summary picture</button>`); this.dlg.onPick = (d) => ('poster' in d ? this.poster(() => { this.dlg.close(); this.app.queue(); }) : f(d));
  };
  M.tasks = function () {
    old.tasks.call(this); const w = weekOf(weekNow()), B = this.app.store.get('week', {}), done = B.no === w.no;
    $('tasks').insertAdjacentHTML('afterbegin', `<button data-task="week" class="week"><span class="shot"><img src="assets/lands/world.webp" alt="" loading="lazy"></span><b>${done ? pic('goblet') : pic('target')} Challenge of the week</b><small>${w.n}, ${ad(STARTS[w.era].y)}. ${WEEK_AIM[w.aim].t(w.v)}.</small><em>${done ? `Completed: ${years(B.t / 2)}` : "The same for everyone"}</em></button>`);
  };
  M.task = function (k) { return k === 'week' ? this.app.windows.week() : old.task.call(this, k); };
  M.home = function () { old.home.call(this); const n = this.app.museum.count(); $('b-museum').textContent = "Museum"; };
  A.load = function (slot) { const s = this.saves.read(slot); if (s && s.wk) setWeek(s.wk); return old.load.call(this, slot); };
  A.endTurn = function (n) { const g = this.g; old.endTurn.call(this, n); if (g && this.g === g) this.museum.look(g); };
  const play0 = A.play; A.play = function (g, fresh) { if (g.s.task === 'week') { if (!g.s.wk) g.s.wk = weekNow(); const w = setWeek(g.s.wk).w; g.s.week = g.s.week || { base: g.owned(g.s.me).length, lv: g.owned(g.s.me).reduce((n, p) => n + g.levels(p), 0), v: w.v }; } return play0.call(this, g, fresh); };
  P.guard = function (g, id, x) { const s = g.season(id); return old.guard.call(this, g, id, x) + (s ? `<p class="small">${s === 'snow' ? ":snow: Winter: defending here is 10% easier, better wait half a year" : ":wave: Rainy season: defending here is 6% easier"}.</p>` : ''); };
  V.navy = function (c, G) { old.names.call(this, c, G); };
  V.snow = function (c, vis, G) { if (!G.season || !G.s.log) return; if (!this.flakes) this.flakes = snowGrain(c); c.fillStyle = this.flakes; for (const it of vis) if (!this.hidden(it.p.id) && G.season(it.p.id) === 'snow') c.fill(it.path); };
}
const snowGrain = (c) => {
  const e = document.createElement('canvas'), S = 96; e.width = e.height = S; const x = e.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 20; i++) { x.fillStyle = `rgba(255,255,255,${(0.55 + rnd() * 0.35).toFixed(2)})`; x.beginPath(); x.arc(3 + rnd() * (S - 6), 3 + rnd() * (S - 6), 0.8 + rnd() * 1.1, 0, 7); x.fill(); }
  return c.createPattern(e, 'repeat');
};
const SCENES = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 15: 17, 16: 14, 17: 15, 18: 16, 19: 12, 20: 13, 21: 13, 24: 8, 26: 18, 29: 21, 30: 15, 31: 2, 32: 19, 33: 20, 34: 20, 35: 21,
  11: 6, 13: 18, 14: 8, 25: 15, 37: 1, 39: 7, 40: 12, 41: 21, 44: 15, 52: 4, 53: 6, 54: 15, 55: 8, 60: 24, 66: 3, 67: 36,
  12: 25, 22: 26, 23: 27, 27: 28, 28: 28, 36: 29, 42: 30, 43: 31, 48: 32, 49: 32, 56: 33, 62: 34, 65: 35,
  68: 1, 69: 29, 70: 31, 71: 5, 72: 26, 73: 28, 74: 17, 75: 27, 76: 31, 77: 4, 78: 33, 79: 1, 80: 3, 81: 2, 82: 1, 83: 6, 84: 2, 85: 6, 86: 15, 87: 15, 88: 15, 89: 15, 90: 27, 91: 27, 92: 26, 93: 25, 94: 7, 95: 7, 96: 22, 97: 19, 98: 22, 99: 24, 100: 24, 101: 24, 102: 21, 103: 11, 104: 25, 105: 29, 106: 27, 107: 7,
  108: 20, 109: 20, 110: 5, 111: 20, 112: 41, 113: 41, 114: 19, 115: 19, 116: 23, 117: 23, 118: 23, 119: 23, 120: 37, 121: 37, 122: 21, 123: 37, 124: 38, 125: 38, 127: 38, 128: 19, 129: 42, 130: 1, 131: 39, 132: 39, 133: 39, 134: 39, 135: 40, 136: 40, 137: 40,
  126: 8, 138: 43, 139: 43, 140: 52, 141: 52, 142: 43, 143: 29, 144: 41, 145: 44, 146: 44, 147: 44, 148: 44, 149: 45, 150: 46, 151: 45, 152: 38, 153: 47, 154: 47, 155: 47, 156: 47, 157: 48, 158: 48, 159: 49, 160: 50, 161: 50, 162: 50, 163: 20, 164: 51, 165: 51, 166: 51, 167: 51,
  38: 7, 45: 17, 46: 12, 47: 8, 50: 18, 51: 1, 57: 21, 58: 20, 59: 22, 61: 23, 63: 24, 64: 24 };
const sceneAgain = (e) => { const n = +(e.dataset.n || 0) + 1; e.dataset.n = n; if (n > 2) return e.remove(); setTimeout(() => { e.src = e.src.replace(/\?.*/, '') + '?r=' + n; }, 900 * n); };
const scene = (i) => (SCENES[i] ? `<img class="scene" src="assets/events/${SCENES[i]}.webp" alt="" onerror="sceneAgain(this)">` : '');
Game.prototype.far = function (c) { const k = this.s.c[c], p = this.P[k.cap], b = this.P.burma || this.P.mm_n; return k.reg === 'as' && !!p && !!b && p.x >= b.x && p.la < 52; };
{
  const D = Dialog.prototype, open = D.open, close = D.close;
  D.open = function (title, html, onPick, must, back) { const W = window.epoha && epoha.windows, r = W && W.root; return open.call(this, title, html, onPick, must, back || (r && !must ? () => { epoha.sound.play('tap'); r(); } : undefined)); };
  D.close = function () { if (window.epoha) epoha.windows.root = null; return close.call(this); };
}
