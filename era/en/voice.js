/* English version of voice.js. Built by a script: edit the Russian file instead. */
const PACKS = { guide1: 'uzat6i 1mao9vd 13b2as6 ik78ca ll256e 11ly1ic lylgv1 kg34so', guide2: 'yivv3i 15twjuv 1v48zwa wd0hev 1dcnwit p6m0py', guide3: '1hthlso 1v95200 pf8l54 1k31wnb 5b41y2 1azcxsd 1ofy3ae', guide4: 'jn8d3f 1mk3nuv qft6rx vmj222 1l6a83g 1x50h0c', guide5: 'd0g257 482fg6 i5fd15 ig3x0o c0cpuc ixtjko 1a0wcwh 108ihm3', guide6: 'vzkhh0 9zxt7b pobfno 30g43g 1xhnws zgwnx8', guide7: '1humobv ejkt0h 1l8c45r jjdbbo 1kj0jtg 1num95x 1g3h7bp', guide8: '17a2gm9 yjq38c 1dzz2k rhzwwb 1xuw8s8 enbx3w a9j3ww', guide9: '1x8p4k 9v3b6s 10ssou4 1ekx0c0 16fstwz', events1: '18kz5bz bnqqba 11thjrf 41lks0 h01v0n 1oy11rt 12d209r omj54r', events2: '1ay8s6b 1n7rixx 1wtv63u 1730bl 12zo0wn 1f9me2j 9ry94p 1yz5tdb 1gxdvli 16g5m6g', events3: '1jsz1oz 1snafnq lh3dum h0dhpi rs8s8 1tonal3 19p14cc 6gkfwu z7vul5 mn24t', events4: '181kh15 1y5wy07 gi2jqz rd8myx 1046rwh 1lc4im1 ouc1gf 1kca4ps 35x5bb', events5: '1moph2u 14uljhx ll0deo nk0w62 x3gv3q 1lebzbz 582thw uw46yq 1rs31fb', events6: '1olue5m ro62bx 129xa8k njt07r 11qef7s 1a8sco9 a576il 1f2v05d v34i9u', events7: '19n1zyv kad8cx 1gwo646 fezgq1 lkxp3n 1uu0kdr 10p762e 1w2mhnw gspwkn vg9h8h', events8: 'ndov5r yrwlzs 6qn37l 146yi8g 1q3j2ee 19se7dl v5o8oz 1f7p13n', events9: 'y757hi 12k2n0l yjxsa0 1fk29q9 7vhzt7 1nr57a7', events10: 'jaeih5 k34vhp 1hs3oml 1b48rr3 15f9wir 14af9eb', events11: '1cp6oy2 izd475 13fm7pj 16r4zoa 1b7dkgw 1iwrka7', events12: 'y4jkxr ni0ei6 ca8t6z 150cs7y k3iz64 h0h69r', events13: '1rxkgpu 1cf1gf1 1kc6c7k 72jahz i18044 nd1cll lq1iln', events14: '1b4uavy 1rhwt17 1d9re2p r1gqt9 f88qit 9ug78d', events15: 'hwmgwi 1i9sxg4 19wsvn0 1dc8w9l 1lrzdi5', events16: 'sby32q 15l2kt8 wnl6d9 18709eb 1cgit7d 17om4f', events17: '9hn1br 1m92els 1ua44rm kl2735 1exn4ek 1mgxcs2', events18: 'hv6fo 1uqv3v8 txsw0s gwn5qy 1xxwo3z 1g5bxd7', events19: 'l8xoem zg8hwr 1h4vi4w 9vq0wn 2wblqc 11wfja9', events20: '1p6ceqq 15gkahl 11ni66 zq0w9i 1wdxfm0', events21: '10y69p0 1mgvc6n i6kmag 8ar1ky be5jqu j8egeb t8gu1x', events22: '1ysw00k 1gtm29d 1niaubp 1y0rw07 tx9flg aus0aw bhx3p', events23: 'g1qbts 19ejng8 1pbssgr 1p68s0 1qxsrb6 1d0n0fd 1xu9zkd', events24: 'm1qs3s 9ac9mx 1ok1rrh 149b8yl k8rhmg', calls: '19gxv10 119ff0l 1a4zrfi 1n017ga 1n60udy 15t7djd vbhflc 1mf1e7w 1gfuejb 1rfrm1a 1o3ng8l 4hix11 1ib7aan 1glbpi0', calls: '1s3a7p3' }, VOICED = new Map();
for (const g in PACKS) for (const k of PACKS[g].split(' ')) VOICED.set(k, g);
const CALLS = {
  'war': [
    "War has begun! To arms!",
    "An enemy has declared war on us. Defend the capital!"
  ],
  'hit': [
    "Attack!",
    "Forward, to victory!",
    "Hold the line!"
  ],
  'won': [
    "Victory! The land is ours.",
    "Excellent work, ruler."
  ],
  'fail': [
    "We are retreating. We need more troops.",
    "There are too many enemies. Gather your strength."
  ],
  'lost': [
    "The enemy has captured our land!",
    "We lost a province. Win it back!"
  ],
  'peace': [
    "Peace has come. The people are glad."
  ],
  'end': [
    "A great victory! Your name will be remembered."
  ],
  'fall': [
    "The country has fallen. But history can begin again."
  ],
  'start': [
    "Ruler, the country awaits your decisions."
  ]
};
const voiceKey = (t) => { let v = 5381; for (const c of t) v = (Math.imul(v, 33) + c.codePointAt(0)) >>> 0; return v.toString(36); };
class Voice {
  constructor(app) { this.app = app; this.src = null; this.on = false;
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop(); }); }
  static pack(o) { Object.assign(Voice.data, o); }
  load(g, done) {
    const P = this.packs || (this.packs = {}); if (P[g] === 'ok') return done && done(); if (P[g]) { if (done) P[g].push(done); return; }
    P[g] = done ? [done] : []; let n = 0;
    const go = () => {
      const s = document.createElement('script'); s.src = `assets/voice/en/${g}.js${n ? `?r=${n}` : ''}`;
      s.onload = () => { const L = P[g]; P[g] = 'ok'; L.forEach((f) => f()); };
      s.onerror = () => { s.remove(); if (++n < 4) setTimeout(go, 1200 * n); else delete P[g]; }; document.head.append(s);
    };
    go();
  }
  warm(list) {
    const C = this.app.cfg; if (C.voice === false || !C.sound) return; const L = list.filter((g) => PACKS[g] && !(this.packs && this.packs[g])); if (!L.length) return;
    this.load(L[0], () => setTimeout(() => this.warm(L), 400));
  }
  say(t) {
    const C = this.app.cfg; if (C.voice === false || !C.sound || document.hidden) return false;
    const k = voiceKey(t); if (!VOICED.has(k)) return false;
    this.stop(); this.wait = k; this.load(VOICED.get(k), () => { if (this.wait === k && !document.hidden) this.start(k); }); return true;
  }
  start(k) {
    const c = this.app.core.wake(); if (!c) return; const t = atob(Voice.data[k]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i);
    c.decodeAudioData(a.buffer, (b) => {
      if (this.wait !== k) return; this.wait = null; const s = c.createBufferSource(), g = c.createGain(); g.gain.value = [0, 0.45, 0.75, 1][this.app.cfg.sound] || 0.75;
      s.buffer = b; s.connect(g).connect(this.app.core.out); s.onended = () => { if (this.src === s) { this.src = null; this.hush(false); } }; this.src = s; this.hush(true); s.start();
    }, () => { this.wait = null; });
  }
  call(kind, chance) { if (this.on || Math.random() > (chance || 1)) return; const L = CALLS[kind]; this.say(L[Math.floor(Math.random() * L.length)]); }
  stop() { this.wait = null; const s = this.src; this.src = null; if (s) try { s.stop(); } catch (e) {  } this.hush(false); }
  hush(on) { this.on = on; this.app.music.duck = on ? 0.35 : 1; }
}
Voice.data = {};
{
  const wrap = (P, name, f) => { const old = P[name]; P[name] = function (...a) { return f.call(this, old, a); }; };
  wrap(Coach.prototype, 'next', function (old, a) { this.app.voice.stop(); old.apply(this, a); const S = this.L && this.L[this.i]; if (S && S.say) this.app.voice.say(S.say); });
  wrap(Coach.prototype, 'stop', function (old, a) { if (this.L) this.app.voice.stop(); return old.apply(this, a); });
  const all = Object.keys(PACKS), tips = all.filter((g) => g.startsWith('guide')), news = all.filter((g) => /^(events|saga)/.test(g));
  wrap(App.prototype, 'play', function (old, a) { const r = old.apply(this, a), g = this.g; setTimeout(() => { if (this.g === g) { this.voice.warm(g.s.lesson ? [...tips, 'calls', ...news] : ['calls', ...news, ...tips]); if (!this.shown) { this.shown = 1; for (const n of new Set(Object.values(SCENES))) new Image().src = `assets/events/${n}.webp`; } } }, 1500); return r; });
  wrap(Windows.prototype, 'event', function (old, a) { old.apply(this, a); const e = EVENTS[this.g.s.event]; if (e && this.app.voice.say(`${e.t}. ${e.d}`)) this.dlg.quiet = () => this.app.voice.stop(); });
  wrap(Windows.prototype, 'finish', function (old, a) { old.apply(this, a); if (a[0].why !== 'watch') this.app.voice.call(a[0].win ? 'end' : 'fall'); });
  wrap(App.prototype, 'attack', function (old, a) {
    const g = this.g; this.fought = ''; old.apply(this, a); const end = this.fought;
    if (end && !(this.coach && this.coach.lesson)) setTimeout(() => { if (this.g === g && !this.dialog.isOpen) this.voice.call(end, 0.6); }, 1400);
  });
  wrap(App.prototype, 'endTurn', function (old, a) {
    const g = this.g, me = g.s.me, n = g.owned(me).length, foes = g.foes().length; const r = old.apply(this, a);
    if (this.g === g && !g.s.watch && !this.dialog.isOpen) { if (g.foes().length > foes) this.voice.call('war'); else if (g.owned(me).length < n) this.voice.call('lost'); }
    return r;
  });
  wrap(App.prototype, 'did', function (old, a) { old.apply(this, a); if (a[0] === 'peace') this.voice.call('peace'); });
  wrap(App.prototype, 'home', function (old, a) { this.voice.stop(); return old.apply(this, a); });
  wrap(Dialog.prototype, 'close', function (old, a) { old.apply(this, a); if (this.quiet) { this.quiet(); this.quiet = null; } });
}
