/* Змейка — audio.js: звуки делает сам телефон, файлов нет */
'use strict';

class Sound {
  constructor(store) { this.d = store.d; this.c = null; this.up = 0; this.last = 0; }
  ctx() { if (!this.c) try { this.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } if (this.c.state === 'suspended' && !document.hidden) this.c.resume(); return this.c; }
  /* свернули игру: замолчать сразу, а не когда дотянутся последние ноты */
  sleep(on) { if (!this.c) return; try { if (on) this.c.suspend(); else this.c.resume(); } catch (e) { /* телефон не дал */ } }
  /* отдельная ручка музыки: выключили — тает за четверть секунды */
  tune(on) { const c = this.c; if (!c) return null; if (!this.mg) { this.mg = c.createGain(); this.mg.connect(this.out(c)); this.mon = true; } if (this.mon !== on) { this.mon = on; const t = c.currentTime; this.mg.gain.cancelScheduledValues(t); this.mg.gain.setTargetAtTime(on ? 1 : 0, t, 0.07); } return this.mg; }
  /* общая громкость: всё идёт через неё, резкий верх срезан */
  out(c) { if (!this.m) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5200; this.m = c.createGain(); this.m.connect(f).connect(c.destination); } this.m.gain.value = Math.pow((this.d.vol === undefined ? 50 : this.d.vol) / 100, 2); return this.m; }
  /* одна волна: мягко появляется за сотую секунды и плавно тает */
  tone(f, to, len, vol, type, at) { const c = this.d.sound && this.ctx(); if (!c) return; const t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(this.out(c)); o.start(t); o.stop(t + len + 0.02); }
  /* мягкий долгий звук для музыки */
  pad(f, len, vol, at) { const c = this.d.sound && this.c; if (!c) return; const t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + len); this.out(c); o.connect(g).connect(this.tune(true)); o.start(t); o.stop(t + len + 0.02); }
  /* набор «Живые»: записи раскладываем один раз. Пока не готовы, звучат капли */
  load() { const c = this.c; if (c && !this.clips) { this.clips = {}; for (const n in CLIPS) { const s = atob(CLIPS[n]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); c.decodeAudioData(a.buffer, (b) => { this.clips[n] = b;}, () => {}); } } }
  clip(k, vol, rate, at) {
    const c = this.d.sound && this.ctx(); if (!c) return true; this.load(); const b = this.clips[k]; if (!b) return false;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; const t = c.currentTime + (at || 0), L = b.duration / (rate || 1); /* края записи сглажены: без щелчка */ g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.setValueAtTime(vol, Math.max(t + 0.003, t + L - 0.012)); g.gain.linearRampToValueAtTime(0, t + L); s.connect(g).connect(this.out(c)); s.start(t); return true;
  }
  get live() { return this.d.snd === 'live'; }
  /* нота выбранным набором: капли, дерево или звон */
  note(f, vol, at, k) {
    k = k || 1; if (this.live && this.clip('note', vol * 2.4, f / 523, at)) return; if (this.d.snd === 'wood') { this.tone(f, f, 0.24 * k, vol * 1.1, 'sine', at); this.tone(f * 3.9, f * 3.9, 0.06, vol * 0.3, 'sine', at); }
    else if (this.d.snd === 'bell') { this.tone(f * 2, f * 2, 0.5 * k, vol * 0.6, 'sine', at); this.tone(f * 5.4, f * 5.4, 0.14, vol * 0.12, 'sine', at); }
    else this.tone(f * 0.8, f * 1.25, 0.13 * k, vol * 1.1, 'sine', at);
  }
  /* шум — основа шипения и шороха, готовится один раз */
  noise() { const c = this.c; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = this.nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; return s; }
  /* тихое «ссс»: только когда погладили змею, подкрался соперник или целится хозяин. pan: -1 слева, 1 справа */
  hiss(vol, len, pan) {
    const c = this.d.sound && this.ctx(); if (!c || (this.live && this.clip('hiss', vol * 1.2, 1.05 - len * 0.1, 0))) return; const t = c.currentTime, s = this.noise(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.setValueAtTime(3600, t); b.frequency.linearRampToValueAtTime(4600, t + len * 0.4); b.frequency.linearRampToValueAtTime(3400, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.3); g.gain.exponentialRampToValueAtTime(0.0004, t + len); let o = s.connect(b).connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan)); o = o.connect(p); } o.connect(this.out(c)); s.start(t, Math.random()); s.stop(t + len + 0.05);
  }
  /* птица на поляне */
  /* природа: запись играет сама с собой внахлёст, стык не слышен */
  nature(k, on) {
    const c = this.c, go = on && this.d.nature && this.d.sound && c && c.state === 'running' && !document.hidden, N = [['birds', 0.075, 1], ['birds', 0.045, 0.72], ['wind', 0.09, 1], ['wind', 0.11, 1.35]][k] || ['birds', 0.075, 1];
    if (!go || this.nk !== k) { if (this.ng) { const g = this.ng, t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25); this.nl.forEach((s) => { try { s.stop(t + 1.5); } catch (e) { /* уже кончилась */ } }); this.ng = null; } this.nk = k; this.nt = 0; if (!go) return; }
    this.load(); const b = this.clips[N[0]]; if (!b) return; if (!this.ng) { this.ng = c.createGain(); this.ng.connect(this.out(c)); this.nl = []; this.nt = c.currentTime + 0.05; } if (this.nt > c.currentTime + 1) return;
    const s = c.createBufferSource(), g = c.createGain(), t = this.nt, L = b.duration / N[2]; s.buffer = b; s.playbackRate.value = N[2]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(N[1], t + 1.8); g.gain.setValueAtTime(N[1], t + L - 1.9); g.gain.linearRampToValueAtTime(0.0001, t + L - 0.1); s.connect(g).connect(this.ng); s.start(t); s.stop(t + L); this.nl = [this.nl[this.nl.length - 1], s].filter(Boolean); this.nt = t + L - 1.9;
  }
  bird() { const f = 1500 + Math.random() * 500; for (let i = 0, n = 2 + Math.floor(Math.random() * 2); i < n; i++) this.tone(f * (1 + i * 0.06), f * 1.2, 0.1, 0.02, 'sine', i * 0.16); }
  /* чем быстрее ешь подряд, тем выше звук */
  eat() { const n = performance.now(); if (n - this.last < 45) return; this.up = n - this.last < 700 ? Math.min(14, this.up + 1) : 0; this.last = n; if (this.live && this.clip('eat' + (1 + Math.floor(Math.random() * 6)), 0.16, 0.95 + this.up * 0.03)) return; const f = 330 * Math.pow(2, [0, 2, 4, 7, 9][this.up % 5] / 12 + Math.floor(this.up / 5)); this.note(f, 0.07); }
  row(L, vol, gap, k) { L.forEach((f, i) => this.note(f, vol, i * gap, k)); }
  win() { if (this.live && this.clip('win', 0.13)) return; this.row([392, 523, 659], 0.09, 0.08, 1.3); }
  /* рывок: мягкий взлёт без шума */
  dash() { if (this.live && this.d.nature && this.clip('grass', 0.16)) return; this.tone(170, 380, 0.26, 0.09, 'sine'); }
  /* хозяин: низкий гул, удар и победа */
  roar(v) { if (this.live) this.clip('hiss', 0.22 * v, 0.55); this.tone(130, 62, 0.8, 0.2 * v, 'triangle'); this.tone(98, 48, 0.9, 0.2 * v, 'sine'); }
  /* крик орла: высокий и короткий, падает вниз */
  screech(v) { this.tone(1500, 1020, 0.3, 0.05 * v, 'triangle'); this.tone(1220, 760, 0.42, 0.045 * v, 'triangle', 0.16); }
  wind() { this.tone(300, 170, 0.9, 0.05, 'sine'); }
  thud() { if (this.live && this.clip('thud', 0.4)) return; this.tone(180, 50, 0.24, 0.28, 'sine'); }
  fanfare() { if (this.live && this.clip('fan', 0.18)) return; this.row([392, 523, 659, 784, 1047], 0.1, 0.12, 1.6); }
  coin() { if (this.live && this.clip('coin', 0.26, 1.1)) return; this.row([784, 1175], 0.07, 0.07, 1.2); }
  save() { if (this.live && this.clip('save', 0.16)) return; this.row([330, 494, 740], 0.1, 0.06, 1.2); }
  no() { if (this.live && this.clip('no', 0.14)) return; this.row([247, 208], 0.09, 0.09); }
  lose() { if (this.live && this.clip('lose', 0.2, 0.8)) return; this.row([392, 311, 233], 0.11, 0.13, 1.6); this.tone(130, 55, 0.6, 0.12, 'sine', 0.3); }
  tap() { if (this.live && this.clip('tap', 0.14)) return; this.note(523, 0.04); }
  /* касание на заставке: мягкий аккорд вверх */
  start() { this.row([262, 330, 392, 523, 659], 0.09, 0.075, 1.8); this.pad(196, 1.6, 0.05, 0); this.pad(262, 1.6, 0.04, 0.05); }
  sample() { this.row([330, 370, 415, 494, 554], 0.08, 0.13); }
  buzz(p) { if (this.d.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* нельзя */ } }
}
