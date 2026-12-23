/* Звук и музыка. Мелодии эпох лежат в assets/music; если файл не открылся, музыку сочиняет сам браузер. */
class AudioCore {
  constructor() { this.ctx = null; this.dead = false; }
  /* браузер разрешает звук только после первого касания */
  wake() {
    if (this.dead) return null;
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
        this.fx = this.bus(); this.song = this.bus();
        /* мягкое эхо, как в большом зале */
        const d = this.ctx.createDelay(1), fb = this.ctx.createGain(), wet = this.ctx.createGain();
        d.delayTime.value = 0.34; fb.gain.value = 0.32; wet.gain.value = 0.3;
        this.song.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(this.out);
      }
      if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
      return this.ctx;
    } catch (e) { this.dead = true; return null; }
  }
  bus() { const g = this.ctx.createGain(); g.connect(this.out); return g; }
  tone(bus, f, t, len, vol, type, to) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
  }
}

/* Короткие звуки: [частота, задержка, длина, громкость, тембр, куда скользит] */
const SOUNDS = {
  tap: [[520, 0, 0.06, 0.07, 'triangle']],
  turn: [[196, 0, 0.24, 0.14, 'triangle'], [294, 0.08, 0.26, 0.1, 'triangle']],
  build: [[300, 0, 0.08, 0.09, 'square', 160], [300, 0.13, 0.08, 0.09, 'square', 160]],
  win: [[392, 0, 0.25, 0.13, 'triangle'], [494, 0.09, 0.25, 0.13, 'triangle'], [587, 0.18, 0.25, 0.13, 'triangle'], [784, 0.27, 0.4, 0.13, 'triangle']],
  lose: [[330, 0, 0.3, 0.13, 'triangle'], [262, 0.13, 0.3, 0.13, 'triangle'], [196, 0.26, 0.45, 0.13, 'triangle']],
  war: [[110, 0, 0.35, 0.16, 'sawtooth', 70], [110, 0.25, 0.45, 0.14, 'sawtooth', 58]]
};
/* громкость записанных звуков: частые тише редких */
const SOUND_VOL = { tap: 0.45, tab: 0.5, page: 0.9, turn: 0.55, build: 0.6, march: 0.7, sword: 0.75, gun: 0.55, boom: 0.6, nuke: 0.8, bell: 0.5, plane: 0.4, rocket: 0.6, coins: 0.8, no: 0.35, know: 0.4, peace: 0.45, latch: 0.6, creak: 0.7 };
class Sound {
  constructor(core, level) { this.core = core; this.level = level; }
  /* записанный звук; пока он не готов, играет собранный браузером */
  sample(c, name) {
    if (!this.buf) { this.buf = {}; for (const k in SAMPLES) try { const t = atob(SAMPLES[k]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); c.decodeAudioData(a.buffer, (b) => { this.buf[k] = b; }, () => {}); } catch (e) { /* останется простой звук */ } }
    return this.buf[name === 'war' ? 'bell' : name];
  }
  play(name) {
    if (!this.level) return;
    const c = this.core.wake(); if (!c) return;
    this.core.fx.gain.value = this.level / 3;
    const b = this.sample(c, name); if (b) { const s = c.createBufferSource(), g = c.createGain(); g.gain.value = SOUND_VOL[name] || 0.7; s.buffer = b; s.connect(g).connect(this.core.fx); s.start(); }
    for (const [f, at, len, vol, type, to] of (b && name !== 'war' ? [] : SOUNDS[name] || SOUNDS.tap)) this.core.tone(this.core.fx, f, c.currentTime + at, len, vol, type, to);
  }
}

/* Музыка сочиняется на ходу: короткий мотив повторяется и немного меняется.
   Лад зависит от части света, темп — от того, мир сейчас или война. */
const SCALES = {
  eu: [0, 2, 3, 5, 7, 9, 10], as: [0, 2, 4, 7, 9], af: [0, 2, 3, 7, 9],
  na: [0, 3, 5, 7, 10], sa: [0, 3, 5, 7, 10], oc: [0, 2, 4, 7, 9]
};
const MOODS = {
  menu: { bpm: 66, drum: 0, dens: 0.55 }, peace: { bpm: 74, drum: 0, dens: 0.6 },
  war: { bpm: 100, drum: 1, dens: 0.75 }, crisis: { bpm: 58, drum: 0, dens: 0.42 }
};
/* Записанные мелодии, все с лицензией CC0: RandomMind (war1, inn, explore, dance), Spring Spring (war2, war3),
   Tozan (asia), yd (desert), Indieteur и JamMusix (tribe), yoiyami core theme (night). Файлы лежат в assets/music */
const TRACKS = (mood, reg, y, east) => {
  if (mood === 'menu') return ['inn', 'explore'];
  if (mood === 'crisis') return [];
  if (mood === 'war') return y < 1500 ? ['war1'] : y < 1900 ? ['war2'] : ['war3'];
  if (y >= 1900) return ['night', 'explore'];
  if (east) return ['asia'];
  if ('na sa oc'.includes(reg) && y < 1600) return ['tribe'];
  if (reg === 'af' && y < 1800) return ['tribe', 'desert'];
  if (y < 500 || reg === 'as') return ['desert'];
  return y < 1700 ? ['inn', 'explore', 'dance'] : ['explore', 'dance'];
};
class Music {
  constructor(core, level) {
    this.core = core; this.level = level; this.mood = 'menu'; this.reg = 'eu'; this.timer = 0; this.step = 0; this.mix = 1; this.list = TRACKS('menu'); this.bad = {};
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.file) this.file.pause(); });
  }
  start() {
    if (this.timer || !this.level || this.hold) return;
    const c = this.core.wake(); if (!c) return;
    this.next = c.currentTime + 0.15; this.step = 0; this.compose();
    this.timer = setInterval(() => this.pump(), 120);
  }
  stop() { clearInterval(this.timer); this.timer = 0; if (this.file) this.file.pause(); }
  setLevel(v) { this.level = v; if (v) { this.stop(); this.start(); } else this.stop(); }
  scene(mood, reg, y, east) { this.mood = mood; this.reg = SCALES[reg] ? reg : 'eu'; this.list = TRACKS(mood, this.reg, y, east); }
  /* какую запись играть сейчас: своя для эпохи, по кругу; если файла нет, играет музыка браузера */
  want() { const L = this.list.filter((n) => !this.bad[n]); return L.includes(this.name) ? this.name : L[Math.floor(Math.random() * L.length)]; }
  load(name) {
    const f = this.file || (this.file = new Audio());
    this.name = name; f.volume = 0; f.src = `assets/music/${name}.mp3`;
    f.onerror = () => { this.bad[name] = 1; this.name = ''; };
    f.onended = () => { const L = this.list.filter((n) => !this.bad[n]), i = L.indexOf(name); if (L.length < 2) { f.currentTime = 0; f.play().catch(() => {}); } else this.load(L[(i + 1) % L.length]); };
  }
  /* одна мелодия плавно стихает, потом начинается другая. Ответ: сколько громкости оставить музыке браузера */
  blend() {
    if (document.hidden) return this.mix;
    const w = this.want(), max = this.level / 3 * 0.55; let f = this.file;
    if (w && w !== this.name && (!f || f.paused || f.volume < 0.02)) { this.load(w); f = this.file; }
    const on = !!w && w === this.name, top = max * (this.duck || 1);
    if (f) {
      if (on && f.paused) { const p = f.play(); if (p) p.catch(() => {}); }
      if (on ? f.readyState > 2 : !f.paused) f.volume = (on && f.volume > top ? Math.max(top, f.volume - 0.06) : Math.max(0, Math.min(top, f.volume + (on ? 0.02 : -0.03))));
      if (!w && f.volume < 0.02 && !f.paused) f.pause();
    }
    const to = w && f && !f.paused && (f.readyState > 2 || this.mix < 0.1) ? 0 : 1;
    return this.mix = Math.max(0, Math.min(1, this.mix + Math.max(-0.06, Math.min(0.06, to - this.mix))));
  }
  compose() {
    const line = (n) => Array.from({ length: n }, (_, i) => (i === 0 || Math.random() < MOODS[this.mood].dens ? Math.round((Math.random() + Math.random()) * 3.5) : null));
    const a = line(8), b = line(8);
    /* форма ААБА: ухо узнаёт повтор */
    this.tune = [a, a.map((v, i) => (i > 5 && v !== null ? Math.max(0, v - 1) : v)), b, a];
    this.bass = [0, [3, 2, 4][Math.floor(Math.random() * 3)], [4, 1][Math.floor(Math.random() * 2)], 0];
  }
  hz(degree, octave) {
    const s = SCALES[this.reg], n = s.length;
    return 146.83 * Math.pow(2, (s[((degree % n) + n) % n] + 12 * (Math.floor(degree / n) + octave)) / 12);
  }
  pump() {
    const c = this.core.ctx, mix = this.blend(); if (!c || document.hidden) return;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.1;
    this.core.song.gain.value = this.level / 3 * 0.8 * mix; if (mix < 0.01) return; /* не тратим силы телефона на неслышное */
    const M = MOODS[this.mood], beat = 30 / M.bpm;
    while (this.next < c.currentTime + 0.4) { this.note(this.step, this.next, beat, M); this.next += beat; this.step++; if (this.step % 64 === 0) this.compose(); }
  }
  note(step, t, beat, M) {
    const bar = Math.floor(step / 8) % 4, i = step % 8, v = this.tune[bar][i], C = this.core;
    if (i === 0) { C.tone(C.song, this.hz(this.bass[bar], -1), t, beat * 7.5, 0.09, 'sine'); C.tone(C.song, this.hz(this.bass[bar] + 2, -1) * 1.003, t, beat * 7, 0.035, 'triangle'); }
    if (v !== null) { const f = this.hz(v, 1); C.tone(C.song, f, t, 0.9, 0.075, 'triangle'); C.tone(C.song, f * 2.001, t, 0.35, 0.016, 'sine'); }
    if (M.drum && (i === 0 || i === 3 || i === 6)) C.tone(C.song, i ? 95 : 120, t, 0.2, i ? 0.09 : 0.15, 'sine', 45);
  }
}
