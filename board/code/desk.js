/* Board 121.5 — desk.js: Desk — всё, что можно нажать в кабине пальцем: потолок, пульт автопилота, радио, рычаги.
   Ловит палец и двигает рычажки. Что от этого меняется, решают Jobs (рейс) и Aboard (свободный полёт) */
'use strict';

/* потолок: три ряда по пять тумблеров */
const SWITCH = [
  ['power', 'Питание'],
  ['gen', 'Генератор'],
  ['pumpL', 'Насос левый'],
  ['pumpR', 'Насос правый'],
  ['hyd', 'Гидравлика'],
  ['belts', 'Ремни'],
  ['call', 'Салон'],
  ['lights', 'Фары'],
  ['nav', 'Огни'],
  ['dome', 'Свет'],
  ['ice', 'Антилёд'],
  ['heat', 'Обогрев стекла'],
  ['wiper', 'Дворники'],
  ['park', 'Стояночный тормоз'],
  ['test', 'Проверка ламп']
];
/* пульт автопилота под козырьком: ключ и подпись */
const PILOT = [
  ['ap', 'АП'],
  ['headDn', '−'],
  ['headUp', '+'],
  ['altDn', '−'],
  ['altUp', '+'],
  ['spdDn', '−'],
  ['spdUp', '+']
];
/* что не включено само в начале свободного полёта */
const COLD = new Set(['ice', 'heat', 'wiper', 'call', 'park', 'test']);

class Desk {
  constructor(pit) {
    this.pit = pit;
    pit.desk = this;
    this.hits = [];
    this.lamps = {};
    this.caps = {};
    this.sw = {};
    this.ray = new THREE.Raycaster();
    this.v2 = new THREE.Vector2();
    this.eye = new THREE.Vector3(-0.5, 1.3, -0.14);
    this.hold = { head: 0, alt: 900, spd: 380, on: false };
    this.overhead();
    this.pilot();
    this.radio();
    this.levers();
    this.reset();
  }

  /* потолочный щит повёрнут лицом к левому креслу: сверху пожарные ручки, ниже тумблеры */
  overhead() {
    const U = (this.up = this.pit.pivot(-0.34, 1.8, -0.6));
    U.lookAt(this.eye);
    this.face(U, 'up', 0.74, 0.62, 740, 620);
    SWITCH.forEach(([k], i) =>
      this.toggle(k, U, -0.288 + (i % 5) * 0.144, 0.075 - Math.floor(i / 5) * 0.165)
    );
    for (const [k, x, c] of [
      ['fireL', -0.2, 0xc4242f],
      ['ext', 0, 0xe0a21a],
      ['fireR', 0.2, 0xc4242f]
    ]) {
      const g = this.pit.pivot(x, 0.215, 0.012, U);
      this.pit.box(k === 'ext' ? 0.1 : 0.14, 0.075, 0.022, 0, 0, 0, c, g);
      if (k !== 'ext') this.pit.box(0.1, 0.022, 0.05, 0, 0, 0.03, 0xf4f4ee, g);
      this.lampOf(k, g, 0, 0.05, 0.011);
      this.caps[k] = g;
      this.hit(k, U, x, 0.215, 0.18, 0.13);
    }
  }

  /* пульт автопилота: курс, высота и скорость, которые он держит */
  pilot() {
    const R = (this.mcp = this.pit.pivot(-0.2, 1.045, -0.855));
    R.rotation.x = -0.32;
    this.face(R, 'mcp', 0.86, 0.088, 1032, 106);
    PILOT.forEach(([k], i) => {
      const x = i === 0 ? -0.37 : -0.245 + Math.floor((i - 1) / 2) * 0.27 + ((i - 1) % 2) * 0.17,
        g = this.pit.pivot(x, 0, 0.012, R);
      this.lampOf(k, g, 0, i ? -0.035 : 0.035, 0.007);
      this.caps[k] = g;
      this.hit(k, R, x, 0, i ? 0.075 : 0.11, 0.11);
    });
  }

  /* радио на тумбе между креслами */
  radio() {
    const S = (this.side = this.pit.pivot(0, 0.54, 0.02));
    S.rotation.x = -Math.PI / 2 + 0.55;
    this.face(S, 'side', 0.36, 0.17, 540, 255);
    this.knob = this.pit.pivot(0.115, 0.0, 0.012, S);
    const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.034, 18), this.pit.m(0xd5dade));
    kn.rotation.x = Math.PI / 2;
    this.knob.add(kn);
    this.pit.box(0.007, 0.026, 0.006, 0, 0.016, 0.02, 0x20262c, this.knob);
    this.hit('freqDn', S, -0.02, 0, 0.13, 0.19);
    this.hit('freqUp', S, 0.13, 0, 0.13, 0.19);
  }

  /* рычаги: места, где их можно схватить */
  levers() {
    const P = this.pit;
    this.grab('th', P.th, 0, 0.17, 0.12, 0.2);
    this.grab('flap', P.flap, 0.02, 0.12, 0.09, 0.2);
    this.grab('spoil', P.spoil, -0.02, 0.12, 0.09, 0.2);
    this.grab('gear', P.gear.parent, 0, 0.0, 0.14, 0.34);
    this.grab('park', P.park, 0, 0.02, 0.12, 0.12);
    this.lampOf('spoil', P.spoil, 0, 0.155, 0.008);
  }
  /* невидимый щиток, который всегда смотрит на глаза пилота */
  grab(k, to, x, y, w, h) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0.06);
    m.key = k;
    to.add(m);
    to.updateWorldMatrix(true, false);
    m.lookAt(this.eye);
    this.hits.push(m);
  }

  /* плоская картинка с подписями */
  face(g, k, w, h, pw, ph) {
    const cv = document.createElement('canvas');
    cv.width = pw;
    cv.height = ph;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    g.add(m);
    this.pit.box(w + 0.025, h + 0.025, 0.02, 0, 0, -0.012, 0x3d4650, g);
    this[k + 'C'] = { c: cv.getContext('2d'), t, w: pw, h: ph, k: pw / w, m };
  }
  hit(k, g, x, y, w, h) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, 0.04);
    m.key = k;
    g.add(m);
    this.hits.push(m);
  }
  lampOf(k, g, x, y, r) {
    this.lamps[k] = this.pit.box(
      r * 2.2,
      r * 1.1,
      0.008,
      x,
      y,
      0.006,
      new THREE.MeshBasicMaterial({ color: 0x20262c }),
      g
    );
  }
  toggle(k, g, x, y) {
    const p = this.pit;
    p.box(0.05, 0.05, 0.008, x, y, 0.004, 0x20262c, g);
    const s = p.pivot(x, y, 0.008, g);
    p.box(0.017, 0.02, 0.046, 0, 0, 0.026, 0xe6e9ec, s);
    this.sw[k] = s;
    this.lampOf(k, g, x, y + 0.044, 0.011);
    this.hit(k, g, x, y - 0.012, 0.138, 0.16);
  }

  reset(all) {
    this.on = {};
    for (const [k] of SWITCH) this.on[k] = !!all && !COLD.has(k);
    this.on.dome = true;
    Object.assign(this.on, { ap: !all, spoil: !!all, fireL: false, fireR: false, ext: false });
    this.freq = all ? 121.5 : 118;
    this.want = {};
    this.burn = '';
    this.hold.on = false;
    this.draw();
  }
  get tuned() {
    return Math.abs(this.freq - 121.5) < 0.05;
  }
  /* что под пальцем: x, y в точках экрана. Вместе с ключом помним точку на картинке планшета */
  pick(x, y, cam) {
    this.v2.set((x / Stage.w) * 2 - 1, 1 - (y / Stage.h) * 2);
    this.ray.setFromCamera(this.v2, cam);
    /* щитки рычагов заходят друг на друга: берём тот, чья середина ближе к пальцу */
    const near = (q) => {
      const c = q.object.getWorldPosition(this.v3 || (this.v3 = new THREE.Vector3())).project(cam);
      return Math.hypot((c.x - this.v2.x) * 2, c.y - this.v2.y);
    };
    const L = this.ray.intersectObjects(this.hits, false),
      h = L.length > 1 ? L.map((q) => [near(q), q]).sort((a, b) => a[0] - b[0])[0][1] : L[0];
    this.uv = h ? h.uv : null;
    return h ? h.object.key : '';
  }
  press(k) {
    const H = this.hold;
    if (k === 'freqUp' || k === 'freqDn')
      this.freq = clamp(Math.round((this.freq + (k === 'freqUp' ? 0.5 : -0.5)) * 10) / 10, 118, 136.5);
    else if (k === 'headUp' || k === 'headDn') H.head = (H.head + (k === 'headUp' ? 10 : 350)) % 360;
    else if (k === 'altUp' || k === 'altDn') H.alt = clamp(H.alt + (k === 'altUp' ? 100 : -100), 100, 3200);
    else if (k === 'spdUp' || k === 'spdDn') H.spd = clamp(H.spd + (k === 'spdUp' ? 20 : -20), 200, 900);
    else if (k === 'ext') this.on.ext = true;
    else if (!['th', 'gear', 'flap', 'tab'].includes(k)) this.on[k] = !this.on[k];
    this.draw();
    return k;
  }

  /* подписи */
  draw() {
    this.drawUp();
    this.drawPilot();
    this.drawRadio();
  }
  drawUp() {
    const U = this.upC,
      c = U.c;
    c.fillStyle = '#4d5760';
    c.fillRect(0, 0, U.w, U.h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.font = "700 25px 'PT Narrow', 'Arial Narrow', sans-serif";
    c.fillText('Огонь левый', 170, 158);
    c.fillText('Тушить', 370, 158);
    c.fillText('Огонь правый', 570, 158);
    SWITCH.forEach(([, n], i) => {
      const x = 82 + (i % 5) * 144,
        y = 292 + Math.floor(i / 5) * 165,
        w = n.split(' ');
      if (w.length > 1) {
        c.fillText(w[0], x, y);
        c.fillText(w.slice(1).join(' '), x, y + 25);
      } else c.fillText(n, x, y + 8);
    });
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (let r = 0; r < 3; r++) c.fillRect(14, 178 + r * 165, 712, 2);
    U.t.needsUpdate = true;
  }
  drawPilot() {
    const S = this.mcpC,
      c = S.c,
      H = this.hold,
      X = (x) => (x + 0.43) * S.k;
    c.fillStyle = '#4d5760';
    c.fillRect(0, 0, S.w, S.h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    /* сами кнопки: подпись видно всегда */
    PILOT.forEach(([k, n], i) => {
      const x = X(i === 0 ? -0.37 : -0.245 + Math.floor((i - 1) / 2) * 0.27 + ((i - 1) % 2) * 0.17),
        w = i ? 58 : 96;
      c.fillStyle = i === 0 && H.on ? '#1f7a43' : '#20272d';
      c.beginPath();
      c.roundRect(x - w / 2, 14, w, 78, 12);
      c.fill();
      c.fillStyle = '#fff';
      c.font = "700 " + (i ? 58 : 46) + "px 'PT Narrow', sans-serif";
      c.fillText(n, x, 54);
    });
    [
      ['Курс', Math.round(H.head) + '°'],
      ['Высота', H.alt],
      ['км/ч', H.spd]
    ].forEach(([n, v], i) => {
      const x = X(-0.16 + i * 0.27);
      c.fillStyle = '#0c1013';
      c.fillRect(x - 58, 34, 116, 58);
      c.fillStyle = H.on ? '#49e07c' : '#ffb000';
      c.font = "400 38px 'PT Mono', monospace";
      c.fillText(v, x, 64);
      c.fillStyle = '#fff';
      c.font = "700 22px 'PT Narrow', sans-serif";
      c.fillText(n, x, 18);
    });
    S.t.needsUpdate = true;
  }
  drawRadio() {
    const S = this.sideC,
      c = S.c;
    c.fillStyle = '#4d5760';
    c.fillRect(0, 0, S.w, S.h);
    c.fillStyle = '#0c1013';
    c.fillRect(24, 74, 300, 108);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = this.tuned ? '#49e07c' : '#ffb000';
    c.font = "400 84px 'PT Mono', monospace";
    c.fillText(this.freq.toFixed(1), 174, 132);
    c.fillStyle = '#fff';
    c.font = "700 38px 'PT Narrow', sans-serif";
    c.fillText('Радио', 174, 38);
    c.fillText('−', 240, 218);
    c.fillText('+', 446, 218);
    S.t.needsUpdate = true;
  }

  step(dt, time) {
    const q = Math.min(1, dt * 14),
      blink = time % 0.7 < 0.36,
      on = this.on;
    for (const k in this.sw) this.sw[k].rotation.x += ((on[k] ? -0.6 : 0.6) - this.sw[k].rotation.x) * q;
    this.knob.rotation.z += (-(this.freq - 118) * 0.6 - this.knob.rotation.z) * q;
    for (const k in this.caps) {
      const g = this.caps[k],
        deep = k === 'ext' ? !on.ext : k.startsWith('fire') ? on[k] : !on[k],
        z = k.startsWith('fire') ? (deep ? 0.05 : 0.012) : deep ? 0.012 : 0.003;
      g.position.z += (z - g.position.z) * q;
    }
    for (const k in this.lamps) {
      let c = 0x20262c;
      if (k === this.burn) c = blink ? 0xff2a1a : 0x551510;
      else if (this.want[k]) c = blink ? 0xffb000 : 0x4a3500;
      else if (on.test || (on[k] && !k.startsWith('fire'))) c = 0x49e07c;
      this.lamps[k].material.color.set(c);
    }
    /* проверка ламп сама гаснет */
    if (on.test && (this.tt = (this.tt || 0) + dt) > 2.5) {
      on.test = false;
      this.tt = 0;
    }
  }
}
