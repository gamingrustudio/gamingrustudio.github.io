/* Board 121.5 — charts.js: бумажные карты пилота. Маршрутная карта всех четырёх долин, схема захода и схема аэродрома.
   Всё нарисовано по настоящим высотам и берегам игры: горизонтали, берега, города, трассы, точки, частоты */
'use strict';

const Paper = {
  bg: '#f3eedd',
  ink: '#1c2a3a',
  blue: '#1f5fa8',
  mag: '#b0206a',
  pic: [],
  S: 26,
  /* бумажная картинка одной долины: рельеф тонами и горизонталями */
  sheet(i) {
    if (this.pic[i]) return this.pic[i];
    const was = Region.cur,
      keep = Alps.H;
    if (i !== was) Region.set(i);
    const S = this.S,
      W = Math.round(Region.span / S),
      H = Math.round(20400 / S),
      cv = document.createElement('canvas'),
      x = cv.getContext('2d'),
      sea = Sea.of(i),
      T = Region.towns(i).map((t) => [t.x0, t.z0 - t.nz * t.bz, t.nx * t.bx, t.nz * t.bz]),
      D = x.createImageData(W, H),
      F = new Float32Array(W * H),
      tone = [
        [0, 243, 238, 221],
        [150, 226, 232, 200],
        [500, 214, 222, 178],
        [900, 236, 220, 168],
        [1500, 228, 200, 146],
        [2200, 212, 176, 126],
        [3000, 196, 154, 112]
      ];
    cv.width = W;
    cv.height = H;
    for (let b = 0; b < H; b++)
      for (let a = 0; a < W; a++) {
        const X = (a + 0.5) * S - Region.span / 2,
          Z = (b + 0.5) * S - 8700,
          k = b * W + a,
          d = sea ? sea(X, Z) : 99,
          h = (F[k] = d > 0 ? Math.max(0, Alps.at(X, Z)) : -1);
        let c = [168, 208, 232];
        if (d > 0) {
          let q = 0;
          while (q < tone.length - 1 && h >= tone[q + 1][0]) q++;
          c = tone[q].slice(1);
          if (h < 30 && T.some((t) => X > t[0] && X < t[0] + t[2] && Z > t[1] && Z < t[1] + t[3])) c = [250, 222, 128];
        } else if (d > -30) c = [60, 110, 160];
        const o = k * 4;
        D.data[o] = c[0];
        D.data[o + 1] = c[1];
        D.data[o + 2] = c[2];
        D.data[o + 3] = 255;
      }
    /* горизонтали через 300 метров */
    for (let b = 1; b < H; b++)
      for (let a = 1; a < W; a++) {
        const k = b * W + a,
          l = Math.floor(F[k] / 300);
        if (F[k] > 0 && (l !== Math.floor(F[k - 1] / 300) || l !== Math.floor(F[k - W] / 300))) {
          const o = k * 4,
            q = l % 3 ? 0.78 : 0.55;
          D.data[o] *= q;
          D.data[o + 1] *= q * 0.94;
          D.data[o + 2] *= q * 0.86;
        }
      }
    /* сначала размер, потом точки */
    x.putImageData(D, 0, 0);
    if (i !== was) {
      Region.set(was);
      Alps.H = keep;
    }
    return (this.pic[i] = cv);
  },
  text(x, t, a, b, f, c, al) {
    x.font = f;
    x.textAlign = al || 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.strokeStyle = 'rgba(243,238,221,.85)';
    x.lineWidth = 3;
    x.strokeText(t, a, b);
    x.fillStyle = c || this.ink;
    x.fillText(t, a, b);
  },
  /* роза маяка */
  rose(x, a, b, r) {
    x.strokeStyle = this.blue;
    x.lineWidth = 1;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.stroke();
    for (let i = 0; i < 36; i++) {
      const q = i * 10 * RAD,
        l = i % 3 ? 4 : 8;
      x.beginPath();
      x.moveTo(a + Math.sin(q) * r, b - Math.cos(q) * r);
      x.lineTo(a + Math.sin(q) * (r - l), b - Math.cos(q) * (r - l));
      x.stroke();
    }
    x.lineWidth = 2;
    x.beginPath();
    for (let i = 0; i < 6; i++) x.lineTo(a + Math.cos(i * 60 * RAD) * 7, b + Math.sin(i * 60 * RAD) * 7);
    x.closePath();
    x.stroke();
  },
  runway(x, a, b, w, h, c) {
    x.fillStyle = c || this.ink;
    x.fillRect(a - w / 2, b, w, h);
  },
  /* рамка листа с названием */
  frame(x, W, H, a, b, r) {
    x.fillStyle = this.bg;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = this.ink;
    x.lineWidth = 1.5;
    x.strokeRect(8, 8, W - 16, H - 16);
    x.fillStyle = this.ink;
    x.font = '700 19px "PT Narrow", sans-serif';
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.fillText(a, 16, 23);
    x.textAlign = 'right';
    x.fillText(b, W - 16, 23);
    x.font = '400 11px "PT Mono", monospace';
    x.textAlign = 'center';
    x.fillText(r || 'ТОЛЬКО ДЛЯ ИГРЫ', W / 2, 23);
    x.beginPath();
    x.moveTo(8, 38);
    x.lineTo(W - 8, 38);
    x.stroke();
  },
  /* схема захода: вид сверху, вид сбоку, числа */
  plate(x, W, H, R, me) {
    const mono = (n) => `400 ${n}px "PT Mono", monospace`,
      nar = (n) => `700 ${n}px "PT Narrow", sans-serif`,
      s = R.head ? -1 : 1,
      rw = R.head ? '18' : '36';
    this.frame(x, W, H, R.code + '  ' + R.n.toUpperCase(), 'ЗАХОД ПО МАЯКУ  ' + rw);
    /* шапка */
    const cell = [
      ['ВЫШКА', R.freq.toFixed(1)],
      ['МАЯК', (R.freq - 10).toFixed(1)],
      ['КУРС', String(R.head).padStart(3, '0') + '°'],
      ['ГЛИССАДА', '3°'],
      ['РЕШЕНИЕ', '60 М'],
      ['ПОЛОСА', R.len + ' М']
    ];
    cell.forEach(([a, b], i) => {
      const w = (W - 16) / 6,
        q = 8 + i * w;
      x.strokeRect(q, 38, w, 32);
      this.text(x, a, q + w / 2, 47, nar(11), this.ink);
      this.text(x, b, q + w / 2, 61, mono(14), this.ink);
    });
    /* вид сверху, посадка всегда вверх листа */
    const pw = W * 0.56,
      y0 = 76,
      y1 = H - 12,
      k = (y1 - y0) / 11500,
      cx = 8 + pw / 2,
      ty = y0 + (y1 - y0) * 0.24,
      to = (side, along) => [cx + side * k, ty + along * k],
      off = Region.cur * Region.span;
    x.save();
    x.beginPath();
    x.rect(9, y0, pw - 2, y1 - y0);
    x.clip();
    const pic = this.sheet(R.reg);
    x.save();
    x.translate(cx, ty);
    x.scale((k * this.S) * s, (k * this.S) * s);
    x.globalAlpha = 0.75;
    x.drawImage(pic, -((R.X - R.reg * Region.span + Region.span / 2) / this.S), -((R.z + 8700) / this.S));
    x.globalAlpha = 1;
    x.restore();
    /* клин маяка */
    const [a0, b0] = to(0, 0);
    x.fillStyle = 'rgba(31,95,168,.16)';
    x.strokeStyle = this.blue;
    x.beginPath();
    x.moveTo(a0, b0);
    x.lineTo(...to(-520, 8200));
    x.lineTo(...to(0, 7800));
    x.lineTo(...to(520, 8200));
    x.closePath();
    x.fill();
    x.stroke();
    this.runway(x, a0, b0 - R.len * k, 7, R.len * k);
    x.strokeStyle = this.ink;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(a0, b0);
    x.lineTo(...to(0, 9200));
    x.stroke();
    /* второй круг пунктиром */
    x.setLineDash([7, 5]);
    x.beginPath();
    x.moveTo(a0, b0 - R.len * k);
    x.quadraticCurveTo(a0 - 10, y0 + 4, a0 - 900 * k * 2, y0 + 20);
    x.stroke();
    x.setLineDash([]);
    for (const [d, n, h] of [
      [1200, 'БЛИЖН', 78],
      [4000, 'ДАЛЬН', 224],
      [8000, 'ТОЧКА 3', 434]
    ]) {
      const [a, b] = to(0, d);
      x.fillStyle = this.ink;
      x.beginPath();
      x.moveTo(a, b - 7);
      x.lineTo(a + 7, b + 6);
      x.lineTo(a - 7, b + 6);
      x.fill();
      this.text(x, n, a + 13, b - 5, nar(13), this.ink, 'left');
      this.text(x, h + ' м', a + 13, b + 8, mono(11), this.ink, 'left');
    }
    this.rose(x, a0 + 62, b0 + 34, 26);
    this.text(x, R.code, a0 + 62, b0 + 70, nar(13), this.blue);
    /* где мы сейчас */
    if (me) {
      const side = (me.x + off - R.X) * s,
        al = (me.z - R.z) * s;
      const [a, b] = to(side, al);
      x.save();
      x.translate(clamp(a, 16, pw - 6), clamp(b, y0 + 8, y1 - 8));
      x.rotate((me.head + (R.head ? 180 : 0)) * RAD);
      x.fillStyle = '#d8201a';
      x.scale(0.62, 0.62);
      x.fill(Atlas.plane());
      x.restore();
    }
    x.restore();
    x.strokeStyle = this.ink;
    x.lineWidth = 1.5;
    x.strokeRect(8, y0, pw, y1 - y0);
    /* профиль снижения */
    const qx = 8 + pw + 10,
      qw = W - qx - 12,
      base = y0 + 118,
      kx = qw / 9000;
    this.text(x, 'ВИД СБОКУ', qx + qw / 2, y0 + 10, nar(13), this.ink);
    x.fillStyle = this.ink;
    x.fillRect(qx, base, qw, 1.5);
    x.fillRect(qx + 6, base - 3, 26, 4);
    x.strokeStyle = this.ink;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(qx + 32, base);
    x.lineTo(qx + 32 + 7400 * kx, base - 86);
    x.lineTo(qx + qw, base - 86);
    x.stroke();
    for (const [d, h] of [
      [1200, 78],
      [4000, 224],
      [7400, 420]
    ]) {
      const a = qx + 32 + d * kx,
        b = base - (h / 420) * 86;
      x.setLineDash([3, 3]);
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(a, base);
      x.lineTo(a, b);
      x.stroke();
      x.setLineDash([]);
      this.text(x, h + '', a, b - 10, mono(12), this.ink);
      this.text(x, (d / 1000).toFixed(1), a, base + 10, mono(11), this.ink);
    }
    this.text(x, 'до торца, км', qx + qw / 2, base + 25, nar(12), this.ink);
    /* таблица скоростей снижения */
    const y2 = base + 38;
    [
      ['СКОРОСТЬ КМ/Ч', '220', '250', '280'],
      ['СНИЖЕНИЕ М/С', '3.2', '3.6', '4.1'],
      ['ДО КАСАНИЯ ОТ 4 КМ', '1:05', '0:58', '0:51']
    ].forEach((r, j) =>
      r.forEach((t, i) => {
        const w0 = qw * 0.46,
          w = (qw - w0) / 3,
          a = i ? qx + w0 + (i - 1) * w : qx,
          ww = i ? w : w0;
        x.lineWidth = 1;
        x.strokeRect(a, y2 + j * 20, ww, 20);
        this.text(x, t, a + ww / 2, y2 + j * 20 + 11, i ? mono(12) : nar(11), this.ink);
      })
    );
    /* порядок */
    const N = ['1. На 8 км высота 434 м, шасси убраны', '2. На 4 км закрылки 3, шасси', '3. На 60 м видно полосу? Садись', '4. Не видно: тяга вверх, второй круг'];
    N.forEach((t, i) => this.text(x, t, qx, y2 + 72 + i * 14.5, nar(13), i === 3 ? this.mag : this.ink, 'left'));
  },
  /* схема аэродрома: полоса, дорожки, стоянки */
  field(x, W, H, i, me) {
    const R = PORTS[i],
      nar = (n) => `700 ${n}px "PT Narrow", sans-serif`,
      mono = (n) => `400 ${n}px "PT Mono", monospace`;
    this.frame(x, W, H, R.code + '  ' + R.n.toUpperCase(), 'СХЕМА АЭРОДРОМА');
    /* лежит на боку: север слева, так полоса помещается во весь лист */
    const k = (W - 60) / 3300,
      to = (X, Z) => [30 + (Z + 3150) * k, H * 0.66 - X * k],
      line = (P, w, c) => {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.lineJoin = 'round';
        x.beginPath();
        P.forEach((q) => x.lineTo(...to(q[0], q[1])));
        x.stroke();
      },
      g = '#9aa0a0';
    line([[-430, -3140], [-430, 120]], 1, '#7b8a6a');
    line([[470, -3140], [470, 120]], 1, '#7b8a6a');
    line([[130, -2900], [130, -200], [22, -200]], 9, g);
    line([[205, -410], [350, -430], [350, -2100]], 9, g);
    line([[130, -390], [205, -410]], 9, g);
    line([[118, -1500], [0, -1475]], 9, g);
    line([[118, -1500], [350, -1500]], 9, g);
    line([[-285, -2300], [-285, -432], [-30, -420]], 8, g);
    line([[0, -3000], [0, 0]], 15, this.ink);
    x.setLineDash([12, 10]);
    line([[0, -2900], [0, -100]], 1.5, '#fff');
    x.setLineDash([]);
    this.text(x, '36', ...to(0, 60), nar(16));
    this.text(x, '18', ...to(0, -3070), nar(16));
    this.text(x, '3000 × 60 М', ...to(-50, -1750), mono(12));
    x.fillStyle = '#c9b98e';
    const [a, b] = to(480, -2050);
    x.fillRect(a, b - 14, 1500 * k, 16);
    this.text(x, 'ЗДАНИЕ АЭРОПОРТА', a + 750 * k, b - 6, nar(13));
    STANDS.forEach((z, n) => {
      const [u, v] = to(424, z);
      x.strokeStyle = this.mag;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(u, v, 6, 0, 7);
      x.stroke();
      this.text(x, String(n + 1), u, v + 15, nar(12), this.mag);
    });
    x.setLineDash([5, 5]);
    line(TAXI, 2.5, '#138a3c');
    x.setLineDash([]);
    [
      ['А', 150, -1200],
      ['Б', 372, -1100],
      ['В', 60, -1500],
      ['Г', 60, -165]
    ].forEach(([t, X, Z]) => {
      const [u, v] = to(X, Z);
      x.fillStyle = '#ffd24a';
      x.fillRect(u - 9, v - 9, 18, 18);
      this.text(x, t, u, v + 1, nar(14));
    });
    this.text(x, 'РУЛЕНИЕ ' + (R.freq + 0.5).toFixed(1) + '   ВЫШКА ' + R.freq.toFixed(1) + '   ПО ЗЕМЛЕ ДО 50 КМ/Ч   СТОЙ ПЕРЕД ПОЛОСОЙ', W / 2, H - 22, nar(14));
    this.text(x, 'С ←', 30, 54, nar(14));
    if (me && i === Region.cur && onPort(me.x, me.z) && me.z < 1000) {
      const [u, v] = to(me.x, me.z);
      x.save();
      x.translate(u, v);
      x.rotate((me.head - 90) * RAD);
      x.scale(0.7, 0.7);
      x.fillStyle = '#d8201a';
      x.fill(Atlas.plane());
      x.restore();
    }
  }
};

/* большая карта становится бумажной и получает три листа */
Object.assign(Atlas.prototype, {
  tabs() {
    return `<div class="sh">${[
      ['way', 'Маршрут'],
      ['plate', 'Заход'],
      ['field', 'Аэродром']
    ]
      .map(([k, n]) => `<button data-do="sheet:${k}" aria-pressed="${this.sh === k}">${n}</button>`)
      .join('')}</div>`;
  },
  turn(k) {
    this.sh = k;
    this.panel();
    this.draw();
  },
  panel() {
    const i = this.pick,
      r = REGIONS[i],
      P = PORTS[i],
      L = this.app.leg,
      d = Math.hypot(P.X - (Region.cur * Region.span + this.app.p.x), P.z - this.app.p.z) / 1000,
      R = L.on ? L.R : P;
    this.sh = this.sh || 'way';
    $('#a-info').innerHTML =
      this.tabs() +
      (this.sh === 'way'
        ? `<h2>${P.code} ${r.n}</h2><p class="d">${d.toFixed(1).replace('.', ',')} км, ${P.freq.toFixed(1)}</p><p>${r.t}</p>`
        : this.sh === 'plate'
          ? `<h2>${R.code}</h2><p>${L.on ? 'Сюда летим. Красный самолёт: ты' : 'Выбери город на листе «Маршрут»'}</p>`
          : `<h2>${P.code}</h2><p>Зелёным показана дорога от стоянки к полосе</p>`);
    const b = $('#a-go');
    b.hidden = L.on || this.sh !== 'way' || (this.app.p.gnd && i === Region.cur);
    b.querySelector('b').textContent = 'Пусть летит сам';
  },
  draw() {
    const x = this.x,
      W = this.w,
      H = this.h,
      p = this.app.p,
      L = this.app.leg;
    x.setTransform(this.q, 0, 0, this.q, 0, 0);
    if (this.sh === 'plate') return Paper.plate(x, W, H, L.on ? L.R : PORTS[this.pick], p);
    if (this.sh === 'field') return Paper.field(x, W, H, this.pick, p);
    const span = Region.span,
      n = REGIONS.length,
      nar = (s) => `700 ${s}px "PT Narrow", sans-serif`,
      mono = (s) => `400 ${s}px "PT Mono", monospace`,
      z = this.z;
    x.fillStyle = Paper.bg;
    x.fillRect(0, 0, W, H);
    const V = (n * span - W / z) / 2;
    this.cx = V > 0 ? clamp(this.cx, (span * n) / 2 - V, (span * n) / 2 + V) : (span * n) / 2;
    const V2 = (20400 - H / z) / 2;
    this.cy = V2 > 0 ? clamp(this.cy, 1500 - V2, 1500 + V2) : 1500;
    for (let i = 0; i < n; i++) {
      const [a, b] = this.to(i * span, -8700);
      if (Paper.pic[i]) x.drawImage(Paper.pic[i], a, b, span * z + 0.6, 20400 * z);
      else Paper.text(x, 'Печатаю карту…', a + (span * z) / 2, H / 2, nar(16));
    }
    /* сетка координат */
    x.strokeStyle = 'rgba(28,42,58,.35)';
    x.lineWidth = 1;
    const st = z > 0.05 ? 2500 : 5000;
    for (let X = 0; X <= n * span; X += st) {
      const [a] = this.to(X, 0);
      if (a < 0 || a > W) continue;
      x.beginPath();
      x.moveTo(a, 0);
      x.lineTo(a, H);
      x.stroke();
      Paper.text(x, 68 + Math.floor(X / 5000) + '°' + String((X % 5000) / 100).padStart(2, '0') + "'", a + 3, 9, mono(10), Paper.ink, 'left');
    }
    for (let Z = -7500; Z <= 12500; Z += st) {
      const [, b] = this.to(0, Z);
      if (b < 0 || b > H) continue;
      x.beginPath();
      x.moveTo(0, b);
      x.lineTo(W, b);
      x.stroke();
      Paper.text(x, 40 - Math.floor(Z / 5000) + "°", 3, b - 7, mono(10), Paper.ink, 'left');
    }
    /* вершины с высотами */
    REGIONS.forEach((r, i) =>
      (r.more || r.horns).forEach((h, k) => {
        if (z < 0.03 && k % 2) return;
        const [a, b] = this.to((i + 0.5) * span + h[0], h[1]);
        x.fillStyle = Paper.ink;
        x.beginPath();
        x.moveTo(a, b - 4);
        x.lineTo(a + 4, b + 3);
        x.lineTo(a - 4, b + 3);
        x.fill();
        Paper.text(x, String(Math.round(h[2] / 10) * 10), a + 6, b, mono(10), Paper.ink, 'left');
      })
    );
    /* запретная зона над крепостью ветров */
    PORTS.forEach((P, i) => {
      const [a, b] = this.to(P.X + span / 2 - 4600, 7600),
        r = 900 * z;
      x.strokeStyle = Paper.mag;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.stroke();
      if (r > 14) Paper.text(x, 'ЗР-' + (i + 1), a, b, nar(11), Paper.mag);
    });
    /* трассы между аэропортами */
    PORTS.slice(1).forEach((P, i) => {
      const Q = PORTS[i],
        A = this.to(Q.X + span / 2, -1500),
        B = this.to(P.X + span / 2, -1500);
      x.strokeStyle = Paper.blue;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(...A);
      x.lineTo(...B);
      x.stroke();
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      x.fillStyle = Paper.bg;
      x.fillRect(m[0] - 26, m[1] - 10, 52, 20);
      x.strokeRect(m[0] - 26, m[1] - 10, 52, 20);
      Paper.text(x, 'Т ' + (121 + i), m[0], m[1] + 1, nar(14), Paper.blue);
      Paper.text(x, '13 км   3400 м', m[0], m[1] + 19, mono(10), Paper.blue);
      Paper.text(x, '090°', A[0] + 44, A[1] - 9, mono(10), Paper.blue);
      Paper.text(x, '270°', B[0] - 44, B[1] - 9, mono(10), Paper.blue);
    });
    /* аэропорты: роза, полоса, подпись */
    PORTS.forEach((P, i) => {
      const [a, b] = this.to(P.X + span / 2, -1500),
        r = clamp(1500 * z, 24, 70);
      Paper.rose(x, a, b, r);
      const u = this.to(P.X + span / 2, -3000),
        v = this.to(P.X + span / 2 + 100, 8750);
      Paper.runway(x, u[0], u[1], 5, 3000 * z);
      Paper.runway(x, v[0], v[1], 4, 1600 * z);
      if (i === this.pick) {
        x.strokeStyle = '#d8201a';
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(a, b, r + 6, 0, 7);
        x.stroke();
      }
      Paper.text(x, `${P.code} ${P.n}`, a, b - r - 26, nar(17), Paper.ink);
      Paper.text(x, `${P.freq.toFixed(1)}  36/18  3000`, a, b - r - 11, mono(11), Paper.blue);
      Paper.text(x, 'ЮЖН 121.0', v[0] + 8, v[1] + 800 * z, mono(10), Paper.blue, 'left');
    });
    /* наш маршрут */
    if (L.on) {
      const Q = L.L.map((w) => [...this.to(w[0] + span / 2, w[1]), w]),
        E = this.to(L.R.X + span / 2, L.R.z),
        S0 = this.to(L.D.X + span / 2, L.D.head ? 10300 : -300);
      x.strokeStyle = Paper.mag;
      x.lineWidth = 3;
      x.beginPath();
      if (!/^КРУГ/.test((L.L[0] || [])[3])) x.moveTo(...S0);
      Q.forEach((w) => x.lineTo(w[0], w[1]));
      x.lineTo(...E);
      x.stroke();
      for (const [a, b, w] of Q) {
        x.fillStyle = Paper.mag;
        x.beginPath();
        x.moveTo(a, b - 7);
        x.lineTo(a + 6, b + 5);
        x.lineTo(a - 6, b + 5);
        x.fill();
        if (z > 0.028) Paper.text(x, w[3], a + 9, b - 4, nar(12), Paper.mag, 'left');
        if (z > 0.028) Paper.text(x, w[2] + ' м', a + 9, b + 8, mono(10), Paper.mag, 'left');
      }
    }
    const [mx, my] = this.to(...this.me);
    x.save();
    x.translate(mx, my);
    x.rotate(p.head * RAD);
    x.fillStyle = '#d8201a';
    x.strokeStyle = '#fff';
    x.lineWidth = 4;
    x.stroke(Atlas.plane());
    x.fill(Atlas.plane());
    x.restore();
    /* легенда */
    x.fillStyle = Paper.bg;
    x.fillRect(8, H - 34, 236, 26);
    x.strokeStyle = Paper.ink;
    x.lineWidth = 1;
    x.strokeRect(8, H - 34, 236, 26);
    const km = 5000 * z;
    x.fillStyle = Paper.ink;
    x.fillRect(16, H - 18, Math.min(150, km), 3);
    Paper.text(x, '5 км', 24 + Math.min(150, km), H - 17, mono(11), Paper.ink, 'left');
    Paper.text(x, 'МАРШРУТНАЯ КАРТА', 16, H - 27, nar(11), Paper.ink, 'left');
  },
  /* открыть: листы печатаются по одному, чтобы игра не вставала */
  open(sh) {
    const p = this.app.p,
      L = this.app.leg;
    this.el.hidden = false;
    const w = this.cv.clientWidth,
      h = this.cv.clientHeight,
      q = Math.min(2, devicePixelRatio || 1);
    Object.assign(this, { w, h, q });
    this.cv.width = w * q;
    this.cv.height = h * q;
    this.z0 = Math.min(w / (Region.span * REGIONS.length), h / 20400) * 0.98;
    this.z = Math.max(this.z0, h / 20400);
    this.me = [(Region.cur + 0.5) * Region.span + p.x, p.z];
    this.cx = this.me[0];
    this.cy = 1500;
    this.pick = L.on ? L.R.reg : Region.cur;
    if (sh || !this.sh) this.sh = sh || 'way';
    this.panel();
    this.draw();
    const order = [Region.cur, 0, 1, 2, 3].filter((v, i, a) => a.indexOf(v) === i),
      next = () => {
        if (this.el.hidden) return;
        const i = order.find((k) => !Paper.pic[k]);
        if (i === undefined) return;
        Paper.sheet(i);
        this.draw();
        setTimeout(next, 40);
      };
    setTimeout(next, 40);
  }
});
