/* Board 121.5 — audio.js: Sound — щелчки, удары и сигналы считает телефон, а гул двигателей, ветер, море, дождь и гром — настоящие записи.
   Они лежат в voice/snd.js, все CC0 с freesound: mffm, laribum, UncleSigmund, klangfabrik, toiletrolltube, monotraum, vibe_crc, chrscrwfrd18, kijjaz */
'use strict';

class Sound {
  /* сюда voice/snd.js складывает записи */
  static pack(p) {
    Sound.REC = p;
    if (Sound.one) Sound.one.bank();
  }
  constructor(cfg) {
    this.cfg = cfg;
    this.c = null;
    this.rec = {};
    this.wait = [];
    Sound.one = this;
    document.addEventListener('visibilitychange', () => {
      if (this.c) document.hidden ? this.c.suspend() : this.c.resume();
    });
  }
  /* звук разрешён только после касания */
  wake() {
    if (this.cfg.mute) return;
    if (this.c) {
      this.c.resume();
      return;
    }
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    const c = (this.c = new A());
    this.out = c.createGain();
    this.level();
    this.rich(c);
    /* гул, ветер и моторы идут через общую ручку: когда герой говорит, они стихают */
    this.bed = c.createGain();
    this.bed.connect(this.out);
    const b = (this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    /* гул и воздух для заставки, машины и прогулки */
    this.hum = this.real('jet', 'lowpass', 420, 0.5, 0.7);
    this.air = this.real('wind', 'lowpass', 1200, 0.4, 1.1);
    this.w = c.createOscillator();
    this.w.type = 'triangle';
    this.w.frequency.value = 74;
    this.wg = c.createGain();
    this.wg.gain.value = 0;
    this.w.connect(this.wg).connect(this.out);
    this.w.start();
    this.bank();
  }
  /* раскодировать записи по одной, чтобы игра не дёрнулась */
  async bank() {
    if (!this.c || !Sound.REC || this.busy) return;
    this.busy = 1;
    for (const n of Object.keys(Sound.REC)) {
      try {
        const b = await this.c.decodeAudioData(Uint8Array.from(atob(Sound.REC[n]), (x) => x.charCodeAt(0)).buffer);
        this.rec[n] = /^thun/.test(n) ? b : this.weave(b);
        this.wait = this.wait.filter((q) => q.n !== n || this.play(q));
      } catch (e) {
        /* запись не открылась: останется шум, который считает телефон */
      }
      Sound.REC[n] = '';
    }
    Sound.REC = null;
  }
  /* бесшовная петля: конец записи плавно переходит в начало */
  weave(b) {
    const r = b.sampleRate,
      k = Math.floor(r * 0.45),
      cut = Math.floor(r * 0.06),
      n = b.length - k - cut * 2,
      o = this.c.createBuffer(1, n, r),
      A = b.getChannelData(0),
      B = o.getChannelData(0);
    for (let i = 0; i < n; i++) B[i] = A[cut + i];
    for (let i = 0; i < k; i++) {
      const t = i / k;
      B[i] = A[cut + i] * Math.sqrt(t) + A[cut + n + i] * Math.sqrt(1 - t);
    }
    return o;
  }
  /* притушить гул на sec секунд */
  duck(sec) {
    if (!this.bed) return;
    const g = this.bed.gain,
      t = this.c.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.42, t, 0.07);
    g.setTargetAtTime(1, t + sec, 0.35);
  }
  play(q) {
    const s = this.c.createBufferSource();
    s.buffer = this.rec[q.n];
    s.loop = true;
    s.playbackRate.value = q.rate;
    s.connect(q.to);
    s.start(0, Math.random() * s.buffer.duration);
    q.out.r = s.playbackRate;
    return false;
  }
  /* вечный звук из записи n через фильтр. Пока запись не готова, он молчит */
  real(n, type, f, q, rate, pan) {
    const c = this.c,
      k = c.createBiquadFilter(),
      g = c.createGain(),
      out = { g: g.gain, f: k.frequency, now: -1 },
      z = { n, to: k, rate: rate || 1, out };
    k.type = type;
    k.frequency.value = f;
    k.Q.value = q;
    g.gain.value = 0;
    k.connect(g);
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(this.bed);
    } else g.connect(this.bed);
    if (this.rec[n]) this.play(z);
    else this.wait.push(z);
    return out;
  }
  /* запись один раз, с эхом */
  once(n, vol, rate, echo) {
    const c = this.c;
    if (!c || !this.rec[n] || this.cfg.mute) return false;
    const s = c.createBufferSource(),
      g = c.createGain();
    s.buffer = this.rec[n];
    s.playbackRate.value = rate || 1;
    g.gain.value = vol;
    s.connect(g).connect(this.out);
    if (echo && this.echo) {
      const e = c.createGain();
      e.gain.value = echo;
      g.connect(e).connect(this.echo);
    }
    s.start();
    return true;
  }
  /* сочность. Маленький динамик не играет низкие ноты, поэтому добавляем к ним призвуки повыше: ухо само достраивает бас.
     Потом чуть поднимаем низ и верх и мягко прижимаем громкие места. Отдельно эхо большого аэродрома */
  rich(c) {
    const sum = c.createGain(),
      eq = (type, f, g) => {
        const k = c.createBiquadFilter();
        k.type = type;
        k.frequency.value = f;
        k.gain.value = g;
        return k;
      },
      l = c.createDynamicsCompressor(),
      low = eq('lowpass', 190, 0),
      cut = eq('highpass', 170, 0),
      w = c.createWaveShaper(),
      g = c.createGain(),
      d = c.createGain(),
      K = new Float32Array(1025);
    for (let i = 0; i < K.length; i++) {
      const x = i / 512 - 1;
      K[i] = Math.tanh(3.2 * x + 0.35) - Math.tanh(0.35);
    }
    w.curve = K;
    d.gain.value = 1.6;
    g.gain.value = 0.34;
    this.out.connect(sum);
    this.out.connect(low).connect(d).connect(w).connect(cut).connect(g).connect(sum);
    l.threshold.value = -16;
    l.knee.value = 18;
    l.ratio.value = 4;
    l.attack.value = 0.006;
    l.release.value = 0.22;
    sum.connect(eq('lowshelf', 120, 5)).connect(l);
    l.connect(eq('highshelf', 5200, 2.5)).connect(c.destination);
    /* эхо: затухающий шум, слева и справа разный */
    const n = Math.floor(c.sampleRate * 2.2),
      b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const q = b.getChannelData(ch);
      let s = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        s += (Math.random() * 2 - 1 - s) * (0.55 - 0.45 * t);
        q[i] = s * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1);
      }
    }
    const v = c.createConvolver(),
      vg = c.createGain();
    v.buffer = b;
    vg.gain.value = 0.55;
    v.connect(vg).connect(sum);
    this.echo = v;
  }
  level() {
    if (this.c) this.out.gain.value = this.cfg.vol === undefined ? 0.5 : this.cfg.vol * 0.72;
  }
  /* power — тяга от 0 до 1, wind — шум воздуха */
  fly(power, wind) {
    if (!this.c) return;
    const t = this.c.currentTime,
      on = this.cfg.mute ? 0 : 1;
    this.hum.g.setTargetAtTime(on * Math.max(0, 0.35 + power * 0.5) * 0.42, t, 0.2);
    this.hum.f.setTargetAtTime(300 + Math.max(0, power) * 700, t, 0.3);
    this.air.g.setTargetAtTime(on * wind * 0.5, t, 0.2);
    this.air.f.setTargetAtTime(600 + wind * 1500, t, 0.3);
    this.w.frequency.setTargetAtTime(62 + power * 46, t, 0.4);
    this.wg.gain.setTargetAtTime(on * Math.max(0, power < -0.7 ? 0 : 0.01 + power * 0.012), t, 0.2);
  }
  /* echo — сколько звука уходит в эхо */
  burst(f0, f1, len, vol, at, echo) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + (at || 0),
      s = c.createBufferSource(),
      k = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = this.nb;
    k.type = 'lowpass';
    k.frequency.setValueAtTime(f0, t);
    k.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    s.connect(k).connect(g).connect(this.out);
    if (echo && this.echo) {
      const e = c.createGain();
      e.gain.value = echo * (this.cfg.vol === undefined ? 0.7 : this.cfg.vol);
      g.connect(e).connect(this.echo);
    }
    s.start(t, Math.random());
    s.stop(t + len + 0.05);
  }
  beep(f, len, vol, at) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + (at || 0),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.setValueAtTime(vol, t + len - 0.03);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  /* шум, который летит мимо: частота и сторона плавно меняются */
  pass(at, len, f, vol) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + at,
      s = c.createBufferSource(),
      k = c.createBiquadFilter(),
      g = c.createGain(),
      p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    s.buffer = this.nb;
    s.loop = true;
    k.type = 'bandpass';
    k.Q.value = 0.6;
    k.frequency.setValueAtTime(f * 0.5, t);
    k.frequency.exponentialRampToValueAtTime(f * 1.6, t + len * 0.5);
    k.frequency.exponentialRampToValueAtTime(f * 0.3, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + len * 0.52);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    if (p.pan) {
      p.pan.setValueAtTime(-1, t);
      p.pan.linearRampToValueAtTime(1, t + len);
    }
    s.connect(k).connect(g).connect(p).connect(this.out);
    s.start(t);
    s.stop(t + len + 0.1);
  }
  /* протяжная нота с мягким началом */
  note(f, at, len, vol, type) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + at,
      g = c.createGain(),
      k = c.createBiquadFilter();
    k.type = 'lowpass';
    k.frequency.setValueAtTime(700, t);
    k.frequency.linearRampToValueAtTime(2600, t + len * 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.35, len * 0.3));
    g.gain.setTargetAtTime(0.0001, t + len * 0.55, len * 0.2);
    for (const d of [-4, 4]) {
      const o = c.createOscillator();
      o.type = type || 'sawtooth';
      o.frequency.value = f;
      o.detune.value = d;
      o.connect(k);
      o.start(t);
      o.stop(t + len + 0.6);
    }
    k.connect(g).connect(this.out);
  }
  /* заставка: низкий гул, щелчки радио, пролёт самолёта и тёплый аккорд на названии */
  splash() {
    for (const f of [55, 82.4]) this.note(f, 0, 4, 0.11, 'triangle');
    this.note(220, 0.25, 1.6, 0.028);
    this.note(329.6, 0.45, 1.5, 0.022);
    for (let i = 0; i < 8; i++) {
      this.burst(5200, 1500, 0.05, 0.16, 1.95 + i * 0.125);
      this.beep(520 + i * 38, 0.05, 0.03, 1.95 + i * 0.125);
    }
    this.beep(1215, 0.16, 0.09, 2.95);
    this.beep(1620, 0.22, 0.07, 3.08);
    this.pass(2.7, 2.5, 950, 0.95);
    this.pass(2.85, 2.7, 240, 1.3);
    this.burst(300, 40, 1.5, 0.8, 3.55);
    [
      [110, 0.1],
      [164.8, 0.05],
      [220, 0.05],
      [277.2, 0.042],
      [329.6, 0.036],
      [440, 0.026]
    ].forEach(([f, v], i) => this.note(f, 3.55 + i * 0.045, 3.1, v));
    [880, 1108.7, 1318.5].forEach((f, i) => this.beep(f, 0.5, 0.022, 4.1 + i * 0.14));
  }
  /* сирены вдали: два голоса плавают вверх и вниз */
  siren(v) {
    if (!this.c) return;
    const c = this.c,
      t = c.currentTime;
    if (!this.sr) {
      if (!v) return;
      const g = (this.sr = c.createGain()),
        k = c.createBiquadFilter();
      g.gain.value = 0;
      k.type = 'lowpass';
      k.frequency.value = 1500;
      for (const [f, w, d] of [
        [760, 0.42, 230],
        [610, 0.95, 120]
      ]) {
        const o = c.createOscillator(),
          l = c.createOscillator(),
          q = c.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        l.frequency.value = w;
        q.gain.value = d;
        l.connect(q).connect(o.frequency);
        o.connect(k);
        o.start();
        l.start();
      }
      k.connect(g).connect(this.out);
    }
    this.sr.gain.setTargetAtTime(this.cfg.mute ? 0 : v * 0.07, t, 0.5);
  }
  /* удар: нота быстро падает вниз, как большой барабан */
  thump(f, len, vol, at) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + (at || 0),
      o = c.createOscillator(),
      g = c.createGain();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.32, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + len + 0.03);
  }
  /* визг резины: узкий шум, который быстро съезжает вниз */
  squeal(vol, at, pan) {
    if (!this.c || this.cfg.mute) return;
    const c = this.c,
      t = c.currentTime + (at || 0);
    for (const [f, q, v] of [
      [1500, 14, 1],
      [2300, 18, 0.55],
      [860, 6, 0.7]
    ]) {
      const s = c.createBufferSource(),
        k = c.createBiquadFilter(),
        g = c.createGain(),
        p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      s.buffer = this.nb;
      s.loop = true;
      k.type = 'bandpass';
      k.Q.value = q;
      k.frequency.setValueAtTime(f * (1.1 + Math.random() * 0.1), t);
      k.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.34);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * v * 3, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.36);
      if (p.pan) p.pan.value = pan || 0;
      s.connect(k).connect(g).connect(p).connect(this.out);
      s.start(t, Math.random());
      s.stop(t + 0.4);
    }
  }
  boom(k) {
    this.thump(95, 0.9, 1.3 * k);
    this.burst(1600, 45, 1.5 * k, 1.5 * k, 0, 0.9);
    this.burst(7000, 300, 0.35, 0.8 * k);
    this.burst(240, 38, 2.4 * k, 1.3 * k, 0.05);
  }
  thunder() {
    if (this.once(Math.random() < 0.5 ? 'thun1' : 'thun2', 2.2, 0.8 + Math.random() * 0.3, 0.5)) return;
    this.burst(5200, 120, 0.5, 1.3);
    this.burst(420, 50, 2.6, 1.5, 0.08, 1);
    this.thump(70, 1.4, 0.8, 0.1);
  }
  alarm() {
    this.beep(820, 0.16, 0.11);
    this.beep(620, 0.2, 0.11, 0.2);
  }
  click() {
    this.burst(3800, 900, 0.05, 0.35);
  }
  touch(vs) {
    const k = Math.min(1.4, 0.5 + vs * 0.2);
    /* шлепок, удар в стойках, визг двух тележек по очереди, потом носовое колесо и дребезг полок */
    this.thump(120, 0.28, k * 0.9);
    this.burst(900 + vs * 200, 70, 0.55, k, 0, 0.25);
    if (vs > 0.55) {
      this.squeal(Math.min(0.5, 0.16 + vs * 0.08), 0.01, -0.4);
      this.squeal(Math.min(0.45, 0.13 + vs * 0.08), 0.09, 0.4);
      this.thump(95, 0.2, k * 0.45, 0.85);
    }
    for (let i = 0; i < 5; i++) this.burst(3800 + Math.random() * 2600, 1800, 0.03, 0.05 * k, 0.06 + i * 0.05 + Math.random() * 0.03);
  }
  radio() {
    this.beep(1250, 0.05, 0.045);
  }
}
