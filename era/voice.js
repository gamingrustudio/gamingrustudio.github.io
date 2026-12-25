/* Озвучка: воин и советник читают вслух обучение, события и команды.
   Голос «denis» (Piper), записи для него отданы в общее пользование (CC0). Записи лежат пакетами в assets/voice.
   Номер записи считается из самой фразы: изменили текст, значит, старая запись просто не играет. */
/* какие фразы в каком пакете: пакет загружается, когда понадобится */
const PACKS = { calls: 'oqzkk0 1iz8qxi 1mj5r13 9zxike 9xfm65 5atepe 1cbnf31 1pddkeu 1msjbl 1y5qu93 eyic9m vqkcbi une7we 1idr579 l7qxga', guide1: '1mne4pz 2j3qh6 1hkyyyu j73n47 1tm2lc7 s05ezo 13obbcb 1cy8p9v', guide2: 'c8d891 5s6djr 11iqg6 1sw9bu9 ko1gyz svq963', guide3: '1gn5nbj', guide4: '1jc9pcm 13ar3ia xfu1sa 1uecn74 ts92yu o9qpn1', guide5: '18jwndb 1ilm7t8 3uml6m 59mrby 18wftym cse2qu 1e6b15v', guide6: '1gyptxs 1xc2uad 82zqv8 1v9ymcg zonyhj 16y7vg9 18opj3v 18maahh', guide7: 'sb7ra2 1x1ocvl qdf4qc og68lw 110tans q85wuy', guide8: '18mdzko j3s24z b91rbm 1c04ate 13t2w4e 1xhn5zx phbr93', guide9: '1i2hibv 1660w83 1fmmccw 17sv0w1 97lrw5 5q6nq7 1s0durz', guide10: '13eji77 14oi1k8 e9vr8b 5xxgqm 1ac8h92 bk5ix5', events1: 'xca5fi 14c6ixl 15fkvqb 11asjff 1u8iv7o 1haum3k 159fldc g3zfre 6z6jct 17vmjnw xuj7o', events2: '5t0107 c8et92 bse7df 1381qdl 1hxeley 2gqz6a 1lx6e5y 1n2ji7b 1205jzc 1pjqp4l', events3: '1jf8k7s 8lav6p jxm0gy nynen3 1jwdw12 11g0ynx 1agteim vhf2r2 s63d5i qi0e3e', events4: 'cy3nkj 1w3n24p 1c5m9dy 1ssk41z urfeth hal02k 59tqhg 1dpe56v 175xdsz', events5: 'swjbzn 1v0mrpz o40y5u 1ox6gk6 1ef2dop 1iwqrf7 pob1ih maku0w 1hbsgto', events6: '1hzv786 zcvt5c 1la6jwn 2dahx3 17qn0cf vzwbob 12hjuff 16vju6e 48ntjx yzkpd2', events7: 'd6o53b jiol5o 11mzspy 1c6n9mz 19a4ryc im6yd3 cwqtbj wx0ihn e2yiav', saga1: 'k8dutj ujlkgs f3x61e ybu57r 2g7dv 12xwyde 11jzx2i', saga2: '1uo0ch7 18vas8n 1xahihj 1tijpp3 1ihreg4 dxml5h', saga3: 'uma0p vc081n 1vwde7m 4jo8of 1pe34tc s5k1gv 93dqkt', saga4: '1xyo0xz 1q32l8w gyuvrn u7209p 1d5z4ju 16vrgo0', saga5: '1898dcf 9jywd9 1b24f0n 1mqkpof 18qysje muo1ap 1r3035c', saga6: 'adtih6 1xkrx9o', saga7: 'lku7ns 1y26z5x 1c8zzm8 1e9syuo m4jgc', saga8: 'xxyr2y mmsbn9 s3hgzo ka4p7u yvybz4 1c43lrb', saga9: '1ds5ugw y9b1vz d7iz4j vfigzn a5qlhg fkox3t 12pphpo', saga10: '1by21eq 4w2gxn pz7ux4 144yus0 1apuzjl wf6k4f', saga11: '10ii7o7 4xfcwi 15qfgpf 4uqjjf 13socio 119zo32', saga12: '1nl0eah 50hbxn 1ua1g30 1mhqkrv 1uesw72', saga13: '1gsrnop svz6sv 108scui 1tzrb2o 16mhhze', saga14: 'wx1hio 15inxs2 1kbni8c ac9k77 ngjxsd 1d5fxee', saga15: 'qdzlip 1u0bd0d 14xwk8d 6pfl1a 1um6pdv rj6pxg 18s364f', saga16: '1frxeyf xvqucu h209wu xmjd86 3fku8k 1vhmtvb 16dr8lp', saga17: 'wpsbn7 14rc66x ppk3tz 1qijzz9 r2wewe' }, VOICED = new Map();
for (const g in PACKS) for (const k of PACKS[g].split(' ')) VOICED.set(k, g);
const CALLS = {
  'war': [
    'Началась война! К оружию!',
    'Враг объявил нам войну. Защищайте столицу!'
  ],
  'hit': [
    'В атаку!',
    'Вперёд, за победу!',
    'Держать строй!'
  ],
  'won': [
    'Победа! Земля наша.',
    'Отличная работа, правитель.'
  ],
  'fail': [
    'Мы отступаем. Нужно больше войск.',
    'Врагов слишком много. Соберите силы.'
  ],
  'lost': [
    'Враг захватил нашу землю!',
    'Мы потеряли провинцию. Верните её!'
  ],
  'peace': [
    'Наступил мир. Люди рады.'
  ],
  'end': [
    'Великая победа! Ваше имя запомнят.'
  ],
  'fall': [
    'Держава пала. Но историю можно начать заново.'
  ],
  'start': [
    'Правитель, страна ждёт ваших решений.'
  ]
};
const voiceKey = (t) => { let v = 5381; for (const c of t) v = (Math.imul(v, 33) + c.codePointAt(0)) >>> 0; return v.toString(36); };

class Voice {
  constructor(app) { this.app = app; this.src = null; this.on = false;
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop(); }); }
  static pack(o) { Object.assign(Voice.data, o); }
  /* пакет подключаем как обычный скрипт: так работает и без сервера. Не скачался: пробуем ещё, до 4 раз */
  load(g, done) {
    const P = this.packs || (this.packs = {}); if (P[g] === 'ok') return done && done(); if (P[g]) { if (done) P[g].push(done); return; }
    P[g] = done ? [done] : []; let n = 0;
    const go = () => {
      const s = document.createElement('script'); s.src = `assets/voice/${g}.js${n ? `?r=${n}` : ''}`;
      s.onload = () => { const L = P[g]; P[g] = 'ok'; L.forEach((f) => f()); };
      s.onerror = () => { s.remove(); if (++n < 4) setTimeout(go, 1200 * n); else delete P[g]; }; document.head.append(s);
    };
    go();
  }
  /* заранее, по одному и без спешки: к событию запись уже на месте */
  warm(list) {
    const C = this.app.cfg; if (C.voice === false || !C.sound) return; const L = list.filter((g) => PACKS[g] && !(this.packs && this.packs[g])); if (!L.length) return;
    this.load(L[0], () => setTimeout(() => this.warm(L), 400));
  }
  /* фраза целиком; если её не записывали, молчим */
  say(t) {
    const C = this.app.cfg; if (C.voice === false || !C.sound || document.hidden) return false;
    const k = voiceKey(t); if (!VOICED.has(k)) return false;
    this.stop(); this.wait = k; this.load(VOICED.get(k), () => { if (this.wait === k && !document.hidden) this.start(k); }); return true;
  }
  /* играем там же, где и звуки: этот выход телефон уже разрешил первым касанием */
  start(k) {
    const c = this.app.core.wake(); if (!c) return; const t = atob(Voice.data[k]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i);
    c.decodeAudioData(a.buffer, (b) => {
      if (this.wait !== k) return; this.wait = null; const s = c.createBufferSource(), g = c.createGain(); g.gain.value = [0, 0.45, 0.75, 1][this.app.cfg.sound] || 0.75;
      s.buffer = b; s.connect(g).connect(this.app.core.out); s.onended = () => { if (this.src === s) { this.src = null; this.hush(false); } }; this.src = s; this.hush(true); s.start();
    }, () => { this.wait = null; });
  }
  /* команда воина; новая не перебивает ту, что уже звучит */
  call(kind, chance) { if (this.on || Math.random() > (chance || 1)) return; const L = CALLS[kind]; this.say(L[Math.floor(Math.random() * L.length)]); }
  stop() { this.wait = null; const s = this.src; this.src = null; if (s) try { s.stop(); } catch (e) { /* уже закончилась */ } this.hush(false); }
  /* пока говорят, музыка тише */
  hush(on) { this.on = on; this.app.music.duck = on ? 0.35 : 1; }
}

Voice.data = {};

/* ---------- Где звучит голос ---------- */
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
