/* Board 121.5 — glass.js: Glass — экраны кабины в свободном полёте: режимы автопилота и директор на главном экране,
   навигационный экран с маршрутом и рельефом, экран двигателей со списком сообщений */
'use strict';

const Glass = {
  M: "'PT Mono', monospace",
  N: "'PT Narrow', sans-serif",
  /* поверх главного экрана: строка режимов, курс внизу и розовый крест директора */
  pfd(c, p, app) {
    const H = app.desk.hold,
      L = app.leg,
      cy = '#49e07c';
    c.fillStyle = '#080b0e';
    c.fillRect(186, 0, 336, 30);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 20px ' + this.N;
    const T = [
      [H.at ? 'СКОР' : 'РУЧН', H.at],
      [H.on ? { hdg: 'КУРС', nav: 'НАВ', app: 'КУРС-ЗАХ' }[H.lat] : 'ДИР', H.on],
      [H.on ? { alt: 'ВЫСОТА', vs: 'ВЕРТ', app: 'ГЛИССАДА' }[H.ver] : app.desk.on.fd ? 'ДИР' : '—', H.on]
    ];
    T.forEach(([t, on], i) => {
      c.fillStyle = on ? cy : '#dfe7ec';
      c.fillText(t, 242 + i * 112, 16);
      if (i) c.fillRect(186 + i * 112, 4, 1, 22);
    });
    /* заданные скорость и высота над лентами */
    c.fillStyle = '#ff7be0';
    c.font = '400 21px ' + this.M;
    const V = L.on && L.vref ? Math.round(L.vref * KMH) : H.spd;
    c.fillText(V, 88, 12);
    c.fillText(L.on && L.halt ? Math.round(L.halt) : H.alt, 632, 12);
    /* курс снизу */
    c.fillStyle = '#1b232b';
    c.fillRect(186, 366, 336, 18);
    c.fillStyle = '#fff';
    c.font = '400 16px ' + this.M;
    for (let a = -30; a <= 30; a += 10) {
      const q = Math.round((p.head + a) / 10) * 10,
        x = 354 + (q - p.head) * 5;
      if (x > 200 && x < 508) c.fillText(String((((q % 360) + 360) % 360) / 10).padStart(2, '0'), x, 376);
    }
    c.fillStyle = '#ffd400';
    c.fillRect(353, 362, 2, 8);
    /* директор: сведи крест с самолётом */
    const D = app.desk.on.fd && !p.gnd && L.lead(p);
    if (D) {
      c.save();
      c.beginPath();
      c.rect(190, 34, 328, 320);
      c.clip();
      c.fillStyle = '#ff5ad0';
      c.fillRect(354 + clamp(D[0] * 2.6, -110, 110) - 2, 112, 4, 160);
      c.fillRect(274, 192 - clamp(D[1] * 9, -100, 100) - 2, 160, 4);
      c.restore();
    }
    if (app.sys.on.gpws && L.shout) {
      c.fillStyle = '#d8201a';
      c.fillRect(264, 282, 180, 38);
      c.fillStyle = '#fff';
      c.font = '700 26px ' + this.N;
      c.fillText(L.shout, 354, 302);
    }
  },
  /* навигационный экран */
  nav(q, p, app) {
    const c = q.c,
      L = app.leg,
      S = app.sys,
      cx = 256,
      cyy = 400,
      R = 330,
      far = [5000, 10000, 20000][this.zoom === undefined ? 1 : this.zoom],
      k = R / far,
      cos = Math.cos(-p.head * RAD),
      sin = Math.sin(-p.head * RAD),
      to = (x, z) => {
        const a = (x - p.x) * k,
          b = (z - p.z) * k;
        return [cx + a * cos - b * sin, cyy + a * sin + b * cos];
      };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#05080b';
    c.fillRect(0, 0, 512, 512);
    if (p.power === false) return;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (S.irs < 1) {
      c.fillStyle = '#ffb000';
      c.font = '700 40px ' + this.N;
      c.fillText('НЕТ КООРДИНАТ', 256, 230);
      c.font = '400 26px ' + this.M;
      c.fillText(S.on.irs ? 'ИНС: ' + Math.round(S.irs * 100) + '%' : 'ВКЛЮЧИ ИНС', 256, 276);
      return;
    }
    /* рельеф: зелёный ниже нас, жёлтый рядом, красный выше */
    c.save();
    c.beginPath();
    c.arc(cx, cyy, R, 0, 7);
    c.clip();
    this.ter(p, far);
    const T = this.T;
    if (T) {
      const s = T.s * k + 1.5;
      c.globalAlpha = 0.5;
      for (const [x, z, h] of T.L) {
        const d = h - p.y;
        if (d < -900) continue;
        const [a, b] = to(x, z);
        c.fillStyle = d > 60 ? '#c8281e' : d > -300 ? '#b89a14' : '#1f6b35';
        c.fillRect(a - s / 2, b - s / 2, s, s);
      }
      c.globalAlpha = 1;
    }
    /* полосы своего и южного аэропорта */
    c.strokeStyle = '#5fe3ff';
    c.lineWidth = 5;
    c.fillStyle = '#5fe3ff';
    c.font = '700 20px ' + this.N;
    for (const [x, a, b, n] of [
      [0, 0, -3000, PORTS[Region.cur].code],
      [100, 10350, 8750, 'ЮЖН']
    ]) {
      const A = to(x, a),
        B = to(x, b);
      c.beginPath();
      c.moveTo(...A);
      c.lineTo(...B);
      c.stroke();
      c.fillText(n, (A[0] + B[0]) / 2 + 34, (A[1] + B[1]) / 2);
    }
    /* другие самолёты: белый ромб и разница высот в сотнях метров */
    c.font = '400 17px ' + this.M;
    for (const o of app.others.L) {
      const [a, b] = to(o.x, o.z),
        d = Math.round((o.y - p.y) / 100),
        near = Math.hypot(o.x - p.x, o.z - p.z) < 2500 && Math.abs(o.y - p.y) < 250;
      c.fillStyle = near ? '#ffb000' : '#fff';
      c.beginPath();
      c.moveTo(a, b - 10);
      c.lineTo(a + 9, b);
      c.lineTo(a, b + 10);
      c.lineTo(a - 9, b);
      c.fill();
      c.fillText((d > 0 ? '+' : '') + d, a, b + (d > 0 ? -20 : 22));
    }
    /* маршрут */
    if (L.on) {
      const P = L.L.slice(Math.max(0, L.i - 1)).map((w) => [...to(L.lx(w[0]), w[1]), w]);
      const Q = to(L.lx(L.R.X), L.R.z);
      c.strokeStyle = '#ff5ad0';
      c.lineWidth = 4;
      c.beginPath();
      if (!L.i) c.moveTo(cx, cyy);
      P.forEach((w, i) => (i || !L.i ? c.lineTo(w[0], w[1]) : c.moveTo(w[0], w[1])));
      c.lineTo(...Q);
      c.stroke();
      for (const [a, b, w] of P) {
        const on = w === L.L[L.i];
        c.strokeStyle = c.fillStyle = on ? '#ff5ad0' : '#fff';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(a, b - 11);
        c.lineTo(a + 5, b - 4);
        c.lineTo(a + 12, b);
        c.lineTo(a + 5, b + 4);
        c.lineTo(a, b + 11);
        c.lineTo(a - 5, b + 4);
        c.lineTo(a - 12, b);
        c.lineTo(a - 5, b - 4);
        c.closePath();
        c.stroke();
        c.textAlign = 'left';
        c.fillText(w[3], a + 17, b - 2);
        c.font = '400 16px ' + this.M;
        c.fillText(w[2], a + 17, b + 17);
        c.font = '700 20px ' + this.N;
        c.textAlign = 'center';
      }
    }
    c.restore();
    /* дуга компаса */
    c.strokeStyle = '#e8edf1';
    c.fillStyle = '#e8edf1';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(cx, cyy, R, Math.PI * 1.13, Math.PI * 1.87);
    c.stroke();
    c.font = '400 22px ' + this.M;
    for (let a = 0; a < 360; a += 5) {
      const d = ((a - p.head + 540) % 360) - 180;
      if (Math.abs(d) > 64) continue;
      const r = (d - 90) * RAD,
        l = a % 10 ? 7 : 14;
      c.beginPath();
      c.moveTo(cx + Math.cos(r) * R, cyy + Math.sin(r) * R);
      c.lineTo(cx + Math.cos(r) * (R - l), cyy + Math.sin(r) * (R - l));
      c.stroke();
      if (a % 30 === 0) c.fillText({ 0: 'С', 90: 'В', 180: 'Ю', 270: 'З' }[a] || a / 10, cx + Math.cos(r) * (R - 28), cyy + Math.sin(r) * (R - 28));
    }
    c.setLineDash([5, 8]);
    c.strokeStyle = 'rgba(232,237,241,.55)';
    c.beginPath();
    c.arc(cx, cyy, R / 2, Math.PI * 1.13, Math.PI * 1.87);
    c.stroke();
    c.setLineDash([]);
    c.font = '400 17px ' + this.M;
    c.fillText(far / 2000, cx - R / 2 - 2, cyy - 8);
    /* выбранный курс */
    const h = ((app.desk.hold.head - p.head + 540) % 360) - 180;
    if (Math.abs(h) < 64) {
      const r = (h - 90) * RAD;
      c.strokeStyle = '#ff7be0';
      c.lineWidth = 3;
      c.strokeRect(cx + Math.cos(r) * R - 8, cyy + Math.sin(r) * R - 8, 16, 12);
    }
    /* самолёт */
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx, cyy - 16);
    c.lineTo(cx + 11, cyy + 14);
    c.lineTo(cx - 11, cyy + 14);
    c.closePath();
    c.stroke();
    /* углы: скорость, ветер, следующая точка */
    c.textAlign = 'left';
    c.fillStyle = '#fff';
    c.font = '400 19px ' + this.M;
    c.fillText('ПС ' + Math.round(Math.abs(p.v) * KMH), 10, 18);
    const w = L.wind || [0, 0];
    c.fillText(String(w[0]).padStart(3, '0') + '°/' + w[1], 10, 42);
    const u = L.on && L.L[L.i];
    if (L.on) {
      const X = u ? L.lx(u[0]) : L.lx(L.R.X),
        Z = u ? u[1] : L.R.z,
        d = Math.hypot(X - p.x, Z - p.z);
      c.textAlign = 'right';
      c.fillStyle = '#ff7be0';
      c.fillText(u ? u[3] : L.R.code, 502, 18);
      c.fillStyle = '#fff';
      c.fillText((d / 1000).toFixed(1) + ' КМ', 502, 42);
      c.fillText(p.v > 20 ? Math.floor(d / p.v / 60) + ':' + String(Math.floor((d / p.v) % 60)).padStart(2, '0') : '--:--', 502, 66);
    }
  },
  /* рельеф вокруг: считаем редко и понемногу */
  ter(p, far) {
    const now = performance.now();
    if (this.T && this.T.far === far && this.T.reg === Region.cur && (now - this.T.t < 2500 || Math.hypot(p.x - this.T.x, p.z - this.T.z) < far * 0.03)) return;
    const n = 26,
      s = (far * 2.1) / n,
      L = [],
      x0 = Math.round(p.x / s) * s,
      z0 = Math.round(p.z / s) * s;
    for (let i = -n / 2; i <= n / 2; i++)
      for (let j = -n / 2; j <= n / 2; j++) {
        const x = x0 + i * s,
          z = z0 + j * s;
        if (Math.abs(x) > 6500) continue;
        const h = Alps.at(x, z);
        if (h > 30) L.push([x, z, h]);
      }
    this.T = { t: now, x: p.x, z: p.z, far, s, L, reg: Region.cur };
  },
  /* двигатели и сообщения */
  eng(c, p, app) {
    const S = app.sys,
      M = this.M,
      N = this.N;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#05080b';
    c.fillRect(0, 0, 512, 512);
    if (p.power === false) return;
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    [96, 248].forEach((x, i) => {
      const dial = (y, r, v, top, t, red) => {
        const a0 = Math.PI * 0.75,
          a1 = a0 + Math.PI * 1.4;
        c.lineWidth = 3;
        c.strokeStyle = '#dfe7ec';
        c.beginPath();
        c.arc(x, y, r, a0, a1);
        c.stroke();
        c.strokeStyle = '#ff3b30';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(x, y, r, mix(a0, a1, 0.95), a1);
        c.stroke();
        const a = mix(a0, a1, clamp(v, 0, 1));
        c.strokeStyle = red ? '#ff5a4a' : '#fff';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3));
        c.stroke();
        c.strokeStyle = '#8b97a1';
        c.lineWidth = 2;
        c.strokeRect(x + 2, y + 6, 66, 28);
        c.fillStyle = red ? '#ff6a58' : '#fff';
        c.font = '400 23px ' + M;
        c.fillText(t, x + 35, y + 21);
      };
      dial(64, 50, S.n1[i], 1, (S.n1[i] * 100).toFixed(0));
      dial(182, 50, S.egt[i] / 800, 1, S.egt[i].toFixed(0), S.egt[i] > 740);
      c.fillStyle = '#fff';
      c.font = '400 27px ' + M;
      c.fillText((S.n2[i] * 100).toFixed(0), x, 268);
      c.fillText(S.run[i] ? (0.3 + S.n1[i] * 2.4).toFixed(1) : '0.0', x, 306);
      c.fillText(p.hyd ? '210' : '0', x, 344);
    });
    c.fillStyle = '#5fe3ff';
    c.font = '700 21px ' + N;
    [
      ['ОБ 1', 64],
      ['ТЕМП', 182],
      ['ОБ 2', 268],
      ['РАСХ', 306],
      ['ГИДР', 344]
    ].forEach(([t, y]) => c.fillText(t, 172, y));
    c.fillStyle = '#28323a';
    c.fillRect(322, 8, 2, 496);
    c.fillRect(10, 370, 304, 2);
    c.textAlign = 'left';
    const line = (y, a, b, bad) => {
      c.textAlign = 'left';
      c.fillStyle = '#5fe3ff';
      c.font = '700 21px ' + N;
      c.fillText(a, 16, y);
      c.textAlign = 'right';
      c.fillStyle = bad ? '#ffb000' : '#fff';
      c.font = '400 23px ' + M;
      c.fillText(b, 306, y);
    };
    line(394, 'ТОПЛИВО', Math.round((p.fuel === undefined ? 5200 : p.fuel) / 10) * 10, p.fuel < 900);
    line(422, 'ЗАКРЫЛКИ', p.flap + ' / 3');
    line(450, 'ШАССИ', p.gear >= 1 ? 'ВЫП' : p.gear > 0 ? '...' : 'УБР', p.gear > 0 && p.gear < 1);
    line(478, 'САЛОН М', Math.round(S.cabin / 10) * 10, S.cabin > 2700);
    c.textAlign = 'left';
    c.font = '700 21px ' + N;
    S.msg.slice(0, 16).forEach(([t, l], i) => {
      c.fillStyle = l === 2 ? '#ff4a3a' : l ? '#ffb000' : '#dfe7ec';
      c.fillText(t, 332, 22 + i * 30, 174);
    });
    if (!S.msg.length) {
      c.fillStyle = '#49e07c';
      c.fillText('НОРМА', 332, 22);
    }
  }
};
