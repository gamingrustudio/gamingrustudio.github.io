/* English version of finale.js. Built by a script: edit the Russian file instead. */
const STAND = 400, LAST_TEAM = 5;
{
  const P = Game.prototype, old = { checkEnd: P.checkEnd, fear: P.fear };
  Object.assign(P, {
    fear() { return this.s.hold > 0 && !this.s.free ? Math.max(0.6, old.fear.call(this)) : old.fear.call(this); },
    standLeft() { return Math.max(0, STAND - (this.s.turn - (this.s.capAt0 || 0))); },
    lastWar() {
      const s = this.s, me = s.me, L = this.neighbours(me).filter((o) => !this.lordOf(o) && !this.hasPact(me, o) && !this.atWar(me, o)).sort((a, b) => this.power(b) - this.power(a)).slice(0, LAST_TEAM);
      s.plan = null; if (L.length) this.strikeTeam(L);
      s.q.push({ k: 'last', L }); this.stop = true;
    },
    checkEnd() {
      const s = this.s, k = s.c[s.me], plain = !s.watch && !s.task && !s.lesson && !s.sand;
      if (s.won && s.won.stand && !s.won.land && !s.won.time && !s.won.wonder) s.free = 0;
      const h0 = s.hold || 0; old.checkEnd.call(this);
      if (!s.over && plain && !s.free && !h0 && s.hold && !s.lastSaid) { s.lastSaid = 1; this.lastWar(); }
      if (plain) {
        if (s.capAt0 === undefined) { s.capAt0 = s.turn > 1 ? s.turn : 0; s.capWas = k.cap; }
        if (s.capWas !== k.cap) { const lost = s.prov[s.capWas] && s.prov[s.capWas].o !== s.me; s.capWas = k.cap; if (lost) { s.capAt0 = s.turn; this.note("The capital is lost. The years for the “Eternal city” victory start again from zero.", true); } }
        if (!s.over && !(s.won && s.won.stand) && !this.standLeft()) s.over = { win: true, why: 'stand', c: s.me };
      }
      if (s.over && s.over.win) s.won = { ...(s.won || {}), [s.over.why]: 1 };
    }
  });
  FEATS.landwin = ["The last war", "Stand against a coalition of all neighbours", (g) => !!(g.s.won && g.s.won.land)];
  FEATS.standwin = ["Eternal city", "Keep the capital for two hundred years", (g) => !!(g.s.won && g.s.won.stand)];
  const W = Windows.prototype;
  if (W.reply) {
    const reply = W.reply, fin = W.finish, check = Quests.prototype.check;
    const TITLE = { land: ["Conqueror of the age", "The neighbours united, but the country stood firm for all twenty years."], stand: ["Eternal city", "For two hundred years no enemy took the capital."], wonder: ["Creator of a Wonder", "The Wonder is complete, and the whole world talks about it."], time: ["Country of the ages", "Ages have passed, and the country is still on the map."] };
    W.reply = function (q) {
      if (q.k !== 'last') return reply.call(this, q);
      const g = this.g, L = q.L.filter((o) => g.owned(o).length); this.app.sound.play('war');
      this.dlg.open("⚔️ The last war of the age", `<p>You have ${provs(g.owned(g.s.me).length)}. The neighbours understood: a little more, and nobody will stop you.</p>${L.length ? `<p>Together against you: <b>${L.map((o) => g.s.c[o].n).join(', ')}</b>.</p>` : ''}<p>Hold ${provs(g.need())} for another <b>${years(Math.ceil((RULES.HOLD - g.s.hold) / 2))}</b>, and the game is won. If you have fewer lands, the years will count down.</p><div class="go">${btn('data-v="0"', "Stand firm", false, 'act')}</div>`, (d) => { if (d.v) { this.dlg.close(); this.answered(); } }, true);
    };
    W.goals = function () {
      const g = this.g, s = g.s, n = g.owned(s.me).length, left = g.standLeft(), row = (t, now, all, text, done) => `<div class="goal"><b>${t}${done ? ' <span class="gold">✓</span>' : ''}</b><i class="bar"><u style="width:${done ? 100 : Math.min(100, Math.round(now / all * 100))}%"></u></i><small>${text}</small></div>`, W0 = s.won || {};
      this.dlg.open("🏆 How to win", `${row("The last war", s.hold > 0 ? s.hold : n, s.hold > 0 ? RULES.HOLD : g.need(), s.hold > 0 ? `Holding lands: ${years(Math.floor(s.hold / 2))} of ${RULES.HOLD / 2}` : `Take ${provs(g.need())} and hold them for ${RULES.HOLD / 2} years. Now: ${n}`, W0.land)}
${row("Eternal city", STAND - left, STAND, `Keep the capital for two hundred years. Left: ${years(Math.ceil(left / 2))}. You do not need to conquer the world`, W0.stand)}
${row("Wonder", s.c[s.me].wonder ? RULES.WONDER_TURNS - s.c[s.me].wonder : 0, RULES.WONDER_TURNS, "Complete a Wonder in the capital", W0.wonder)}
<p class="small">One victory is enough. You can play on after it.</p>`, () => {});
    };
    Quests.prototype.check = function () {
      const g = this.app.g, s = g.s, wasOpen = s.opening; check.call(this); this.goalOn = false; this.openOn = false;
      if (s.watch || s.over || s.task || s.lesson || !this.app.cfg.quests) return;
      if (s.opening) {
        if (s.did.take > 0 || s.turn > 6 || s.prov[s.opening.to].o === s.me) { s.opening = null; if (wasOpen && s.did.take > 0) {  const say = (n) => { if (this.app.g !== g || n > 6) return; if (this.app.dialog.isOpen || performance.now() - (this.app.tapped || 0) < 4000) return void setTimeout(() => say(n + 1), 3000); this.app.coach.tour('play'); }; setTimeout(() => say(0), 2600); } } else { this.openOn = true; this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Battle</b> Take the province ${g.P[s.opening.to].name}</span>`; return; }
      }
      if (this.hungry || s.free) return;
      if (s.hold > 0) { this.goalOn = true; this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>The last war</b> ${years(Math.floor(s.hold / 2))} of ${RULES.HOLD / 2}</span>`; } else if (this.el.hidden && !this.deedOn && !this.now()) { this.goalOn = true; this.el.hidden = false; this.el.innerHTML = `${ADVISER}<span><b>Goal</b> Lands: ${g.owned(s.me).length} of ${g.need()}</span>`; }
    };
    document.addEventListener('click', (e) => {
      const A = window.epoha; if (!A || !A.g || !A.quests || !e.target.closest('#quest')) return;
      if (A.quests.openOn) { e.stopPropagation(); openingMove(A); } else if (A.quests.goalOn) { e.stopPropagation(); A.sound.play('tap'); A.windows.goals(); }
    }, true);
    W.winCard = function (o) {
      const g = this.g, s = g.s, me = s.c[s.me], V = this.app.view, c = document.createElement('canvas'), x = c.getContext('2d'), X = 1080, Y = 1080, T = TITLE[o.why] || TITLE.time; c.width = X; c.height = Y;
      x.fillStyle = '#1b2427'; x.fillRect(0, 0, X, Y);
      const m = g.map, z = Math.min(1000 / m.w, 560 / m.h), ox = (X - m.w * z) / 2, oy = 250 + (560 - m.h * z) / 2;
      x.fillStyle = '#46606b'; x.fillRect(40, 250, 1000, 560); x.save(); x.beginPath(); x.rect(40, 250, 1000, 560); x.clip(); x.translate(ox, oy); x.scale(z, z);
      for (const it of V.items) { const w = s.prov[it.p.id].o; x.fillStyle = w === s.me ? '#f0b63c' : w ? '#7f8a86' : '#69736f'; x.fill(it.path); x.lineWidth = 0.9 / z; x.strokeStyle = '#1b2427'; x.stroke(it.path); }
      x.restore(); x.textAlign = 'center';
      const say = (t, y, size, col) => { x.font = `700 ${size}px Golos, system-ui, sans-serif`; while (x.measureText(t).width > 1000 && size > 24) x.font = `700 ${--size}px Golos, system-ui, sans-serif`; x.fillStyle = col; x.fillText(t, X / 2, y); };
      say(T[0], 110, 84, '#f0c56c'); say(me.n, 190, 52, '#f6f1e2');
      say(`${ad(s.start)} – ${ad(g.year())}`, 890, 46, '#f6f1e2'); say(`${provs(g.owned(s.me).length)}, place among the countries: ${g.deedPlace(s.me)}`, 955, 40, '#c9d3d0'); say('Era of Provinces, gamingrustudio.github.io/era', 1035, 32, '#9fb0ad');
      return c;
    };
    W.shareWin = async function (c, b) {
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')); if (!blob) return;
      try { const f = new File([blob], 'era-pobeda.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: "My victory in Era of Provinces! https://gamingrustudio.github.io/era/" }); return; } } catch (e) { return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'era-pobeda.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); b.textContent = "Picture saved";
    };
    W.finish = function (o, best) {
      fin.call(this, o.why === 'stand' ? { ...o, why: 'land' } : o, best); const T = o.win && TITLE[o.why]; if (!T || this.g.s.watch) return;
      const el = this.dlg.el, p = el.querySelector('p'), c = this.winCard(o); if (p) p.innerHTML = `<b class="gold wintitle">${T[0]}</b>${T[1]}`;
      c.className = 'wincard'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Map: ${this.me.n} at the end of the game`); if (p) p.after(c);
      const go = el.querySelector('.go'); if (!go) return; const b = document.createElement('button'); b.textContent = "Share with them"; b.addEventListener('click', (e) => { e.stopPropagation(); this.shareWin(c, b); }); go.prepend(b);
    };
  }
}
function openingMove(A) { const o = A.g.s.opening; if (!o) return; A.sound.play('tap'); A.panel.tab = 0; if (A.march) A.stopMarch(); A.sel = null; A.select(o.from); A.startMarch(o.from); }
