/* Board 121.5 — voice.js: Voice — голоса Марка, капитана, Лены и героя. Записи лежат в voice/ и подгружаются после запуска.
   Записи сделаны моделью Supertonic 3 (Supertone, код MIT, веса OpenRAIL-M), десять разных голосов: у каждого героя свой.
   Ключ записи считается из самой фразы, нет записи — звучит только сигнал рации */
'use strict';

const Voice = {
  P: {},
  B: {},
  n: { ru: 0, en: 0 },
  on: true,
  pack(p) {
    Object.assign(this.P, p);
  },
  /* файлы по одному, чтобы запуск не ждал */
  load(lang, count) {
    this.lang = lang;
    const next = (i) => {
      if (i > count) return;
      const s = document.createElement('script');
      s.src = `voice/${lang}${i}.js`;
      s.async = true;
      s.onload = () => setTimeout(() => next(i + 1), 60);
      s.dataset.soft = '1';
      document.body.appendChild(s);
    };
    next(1);
  },
  key(t) {
    let v = 5381,
      s = '';
    for (let i = 0; i < t.length; i++) v = (Math.imul(v, 33) + t.charCodeAt(i)) >>> 0;
    const k = '0123456789abcdefghijklmnopqrstuvwxyz';
    while (v) {
      s = k[v % 36] + s;
      v = Math.floor(v / 36);
    }
    return s;
  },
  stop() {
    if (this.now) {
      const n = this.now;
      this.now = null;
      try {
        n.g.gain.setTargetAtTime(0, n.g.context.currentTime, 0.03);
        n.s.stop(n.g.context.currentTime + 0.12);
      } catch (e) {
        /* уже закончил */
      }
    }
  },
  /* bad — радио не настроено: голос тонет в шуме */
  async say(sound, t, bad) {
    this.stop();
    const c = sound.c;
    if (!this.on || !c || sound.cfg.mute) return;
    const k = this.key(t),
      id = (this.id = (this.id || 0) + 1);
    let b = this.B[k];
    if (!b) {
      const d = this.P[k];
      if (!d) return;
      try {
        b = await c.decodeAudioData(Uint8Array.from(atob(d), (x) => x.charCodeAt(0)).buffer);
      } catch (e) {
        return;
      }
      const K = Object.keys(this.B);
      if (K.length > 24) delete this.B[K[0]];
      this.B[k] = b;
    }
    if (id !== this.id) return;
    sound.duck(b.duration);
    const s = c.createBufferSource(),
      g = c.createGain();
    s.buffer = b;
    g.gain.value = 1.35;
    if (bad) {
      const f = c.createBiquadFilter(),
        a = c.createGain(),
        l = c.createOscillator(),
        q = c.createGain();
      f.type = 'bandpass';
      f.frequency.value = 1500;
      f.Q.value = 2.2;
      a.gain.value = 0.55;
      l.type = 'square';
      l.frequency.value = 5.3;
      q.gain.value = 0.45;
      l.connect(q).connect(a.gain);
      s.connect(f).connect(a).connect(g);
      l.start();
      l.stop(c.currentTime + b.duration + 0.1);
      for (let i = 0; i < b.duration * 2; i++) sound.burst(5200, 2200, 0.32, 0.12, i * 0.5);
    } else s.connect(g);
    g.connect(sound.out);
    s.start(c.currentTime + 0.09);
    this.now = { s, g };
    s.onended = () => {
      if (this.now && this.now.s === s) this.now = null;
    };
    return b.duration;
  }
};
