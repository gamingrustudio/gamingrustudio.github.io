/* Board 121.5 — desk.js: Desk — всё, что можно нажать в кабине: тумблеры на потолке и пульт справа.
   Рисует, ловит палец и двигает рычажки. Что от этого меняется, решает Jobs */
'use strict';

/* потолок: два ряда тумблеров. Пульт: радио, автопилот, пожарные ручки, щитки */
const SWITCH = [['power', 'Питание'], ['gen', 'Генератор'], ['pumpL', 'Насос левый'], ['pumpR', 'Насос правый'], ['hyd', 'Гидравлика'], ['belts', 'Ремни'], ['lights', 'Фары'], ['ice', 'Антилёд'], ['wiper', 'Дворники'], ['call', 'Салон']];

class Desk {
  constructor(pit) {
    this.pit = pit; this.at = {}; this.hits = []; this.ray = new THREE.Raycaster(); this.v2 = new THREE.Vector2(); this.dirty = {}; const eye = new THREE.Vector3(-0.5, 1.3, -0.14);
    /* потолочный щиток повёрнут лицом к левому креслу */
    const U = this.up = pit.pivot(-0.36, 1.82, -0.62); U.lookAt(eye); this.face(U, 'up', 0.72, 0.36, 720, 360); SWITCH.forEach(([k], i) => this.toggle(k, U, -0.288 + (i % 5) * 0.144, 0.085 - (i > 4 ? 1 : 0) * 0.175));
    /* пульт на панели приборов справа от экрана */
    const R = this.side = pit.pivot(0.44, 0.02, 0.05, pit.panel); this.face(R, 'side', 0.62, 0.4, 744, 480); this.knob = pit.pivot(-0.2, 0.1, 0.012, R); const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.04, 18), pit.m(0xd5dade)); kn.rotation.x = Math.PI / 2; this.knob.add(kn); pit.box(0.008, 0.036, 0.006, 0, 0.022, 0.022, 0x20262c, this.knob); this.hit('freqDn', R, -0.262, 0.1, 0.105, 0.13); this.hit('freqUp', R, -0.138, 0.1, 0.105, 0.13);
    this.caps = {}; for (const [k, x, y, w, h, c] of [['ap', 0.18, 0.115, 0.16, 0.07, 0x39424c], ['spoil', -0.2, -0.11, 0.17, 0.075, 0x39424c], ['fireL', 0.03, -0.09, 0.1, 0.1, 0xc4242f], ['fireR', 0.15, -0.09, 0.1, 0.1, 0xc4242f], ['ext', 0.258, -0.09, 0.08, 0.1, 0xe0a21a]]) { const g = pit.pivot(x, y, 0.012, R); pit.box(w, h, 0.022, 0, 0, 0, c, g); if (k.startsWith('fire')) pit.box(0.07, 0.022, 0.05, 0, 0, 0.03, 0xf4f4ee, g); this.lampOf(k, g, 0, h / 2 + 0.012, 0.011); this.caps[k] = g; this.hit(k, R, x, y, w + 0.03, h + 0.05); }
    this.reset();
  }
  /* плоская картинка с подписями */
  face(g, k, w, h, pw, ph) { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); g.add(m); this.pit.box(w + 0.03, h + 0.03, 0.02, 0, 0, -0.012, 0x3d4650, g); this[k + 'C'] = { c: cv.getContext('2d'), t, w: pw, h: ph, k: pw / w, m }; }
  hit(k, g, x, y, w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, 0.04); m.key = k; g.add(m); this.hits.push(m); }
  lampOf(k, g, x, y, r) { const l = this.pit.box(r * 2.2, r * 1.1, 0.008, x, y, 0.006, new THREE.MeshBasicMaterial({ color: 0x20262c }), g); (this.lamps = this.lamps || {})[k] = l; }
  toggle(k, g, x, y) { const p = this.pit; p.box(0.05, 0.05, 0.008, x, y, 0.004, 0x20262c, g); const s = p.pivot(x, y, 0.008, g); p.box(0.017, 0.05, 0.017, 0, 0.0, 0.022, 0xe6e9ec, s); s.children[0].position.set(0, 0, 0.026); s.children[0].scale.set(1, 0.4, 2.6); (this.sw = this.sw || {})[k] = s; this.lampOf(k, g, x, y + 0.046, 0.011); this.hit(k, g, x, y - 0.012, 0.138, 0.165); }
  reset(all) { this.on = {}; for (const [k] of SWITCH) this.on[k] = !!all && k !== 'ice' && k !== 'wiper' && k !== 'call'; Object.assign(this.on, { ap: !all, spoil: !!all, fireL: false, fireR: false, ext: false }); this.freq = all ? 121.5 : 118; this.want = {}; this.burn = ''; this.draw(); }
  get tuned() { return Math.abs(this.freq - 121.5) < 0.05; }
  /* что под пальцем: x, y в точках экрана */
  pick(x, y, cam) { this.v2.set(x / Stage.w * 2 - 1, 1 - y / Stage.h * 2); this.ray.setFromCamera(this.v2, cam); const h = this.ray.intersectObjects(this.hits, false)[0]; return h ? h.object.key : ''; }
  press(k) { if (k === 'freqUp' || k === 'freqDn') { this.freq = clamp(Math.round((this.freq + (k === 'freqUp' ? 0.5 : -0.5)) * 10) / 10, 118, 136.5); } else if (k === 'ext') this.on.ext = true; else this.on[k] = !this.on[k]; this.draw(); return k; }
  draw() {
    const f = "700 %px 'PT Narrow', 'Arial Narrow', sans-serif", U = this.upC, c = U.c; c.fillStyle = '#59636d'; c.fillRect(0, 0, U.w, U.h); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = f.replace('%', 25); SWITCH.forEach(([, n], i) => { const x = 72 + (i % 5) * 144, y = (i > 4 ? 175 : 0) + 146, w = n.split(' '); if (w.length > 1) { const a = w.slice(0, -1).join(' '); c.fillText(a, x, y + 6); c.fillText(w[w.length - 1], x, y + 29); } else c.fillText(n, x, y + 14); c.fillStyle = 'rgba(255,255,255,.16)'; if (i % 5) c.fillRect(x - 73, i > 4 ? 192 : 16, 2, 156); c.fillStyle = '#fff'; }); U.t.needsUpdate = true;
    const S = this.sideC, d = S.c, X = (x) => (x + 0.31) * S.k, Y = (y) => (0.2 - y) * S.k; d.fillStyle = '#59636d'; d.fillRect(0, 0, S.w, S.h); d.fillStyle = '#0f1214'; d.fillRect(X(-0.29), Y(0.033), 0.18 * S.k, 0.055 * S.k); d.textAlign = 'center'; d.fillStyle = this.tuned ? '#49e07c' : '#ffb000'; d.font = "400 48px 'PT Mono', monospace"; d.fillText(this.freq.toFixed(1), X(-0.2), Y(0.033) + 50); d.fillStyle = '#fff'; d.font = f.replace('%', 32); d.fillText('−', X(-0.275), Y(0.09)); d.fillText('+', X(-0.125), Y(0.09)); d.font = f.replace('%', 27); d.fillText('Радио', X(-0.2), Y(-0.05)); d.fillText('Автопилот', X(0.18), Y(0.052)); d.fillText('Щитки', X(-0.2), Y(-0.175)); d.fillText('Огонь Л', X(0.03), Y(-0.17)); d.fillText('Огонь П', X(0.15), Y(-0.17)); d.fillText('Тушить', X(0.258), Y(-0.17)); S.t.needsUpdate = true;
  }
  step(dt, time) {
    const q = Math.min(1, dt * 14), blink = time % 0.7 < 0.36; for (const k in this.sw) this.sw[k].rotation.x += ((this.on[k] ? -0.6 : 0.6) - this.sw[k].rotation.x) * q; this.knob.rotation.z += (-(this.freq - 118) * 0.6 - this.knob.rotation.z) * q; for (const k in this.caps) { const g = this.caps[k], z = k === 'ext' ? (this.on.ext ? -0.004 : 0.012) : k.startsWith('fire') ? (this.on[k] ? 0.05 : 0.012) : this.on[k] ? 0.004 : 0.014; g.position.z += (z - g.position.z) * q; }
    for (const k in this.lamps) { const w = this.want[k], c = k === this.burn ? (blink ? 0xff2a1a : 0x551510) : w ? (blink ? 0xffb000 : 0x4a3500) : this.on[k] && !k.startsWith('fire') ? 0x49e07c : 0x20262c; this.lamps[k].material.color.set(c); }
  }
}
