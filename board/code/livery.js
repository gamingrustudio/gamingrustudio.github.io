/* Board 121.5 — livery.js: силуэты и раскраски самолётов. У каждого своя, чтобы их не путать */
'use strict';

/* form — как меняется общий корпус (см. Jet.shape), n1 — цвет двигателей, sign — белые полосы на киле */
const LOOKS = {
  liner: { form: null, n1: '#ffffff', style: 'wave' },
  small: { form: { nose: 0.5, slim: 0.12 }, n1: '#0f5a58', style: 'belly', sign: [[0.18, 0.14, 0.7, 1.75], [0.4, 0.07, 0.7, 1.75], [0.53, 0.035, 0.7, 1.75]] },
  prop: { form: { nose: 0.35, slim: 0.1, sweep: 0.35 }, n1: '#ffffff', style: 'lines', sign: [[0.1, 0.5, 1.2, 1.3], [0.1, 0.5, 1.4, 1.5]] },
  giant: { form: { deck: 0.95, fat: 1.05 }, n1: '#2a2f52', style: 'big' },
  biz: { form: { nose: 1.5, slim: 0.3, fat: 0.92 }, n1: '#ffffff', style: 'thin', sign: [[0.3, 0.06, 0.8, 1.8]] },
  cargo: { form: { fat: 1.12, sweep: 1.05 }, n1: '#c9ced3', style: 'cargo' },
  sea: { form: { nose: 0.3, sweep: 0.8 }, n1: '#ffffff', style: 'sea', sign: [[0.16, 0.3, 0.6, 1.8]] },
  fire: { form: { fat: 1.04, sweep: 0.8 }, n1: '#d8281f', style: 'fire', sign: [[0.2, 0.1, 0.6, 1.8], [0.4, 0.1, 0.6, 1.8]] }
};
for (const k in LOOKS) if (FLEET[k]) Object.assign(FLEET[k], LOOKS[k]);

/* борта: верхняя половина картинки — один борт, нижняя — другой */
Jet.paint = function (f) {
  const w = 2048,
    h = 512,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (f.own) {
    c.width = c.height = 4;
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 4, 4);
  } else {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, w, h);
    for (const s of [0, 1]) Livery.side(x, f, s, w, h);
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, w, 6);
    x.fillRect(0, h - 6, w, 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

const Livery = {
  /* один борт. X — место вдоль корпуса в метрах, V — высота: 0 брюхо, 1 крыша */
  side(x, f, s, w, h) {
    const X = (z) => ((z - Jet.Z0) / Jet.LEN) * w,
      V = (k) => (0.03 + k * 0.47) * h;
    x.save();
    if (s) {
      x.translate(0, h);
      x.scale(1, -1);
    }
    (this[f.style] || this.wave).call(this, x, f, X, V, w);
    this.dirt(x, X, V, w);
    this.seams(x, X, V);
    this.windows(x, f, X, V);
    this.doors(x, f, X, V);
    x.restore();
    this.title(x, f, s, X, V, h);
  },
  /* залить область, ограниченную сверху кривой: L — точки [z, высота] */
  under(x, c, L, X, V, w) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(X(L[0][0]), 0);
    x.lineTo(X(L[0][0]), V(L[0][1]));
    for (let i = 1; i < L.length; i++) {
      const [a, p] = L[i - 1],
        [b, q] = L[i],
        m = (a + b) / 2;
      x.bezierCurveTo(X(m), V(p), X(m), V(q), X(b), V(q));
    }
    x.lineTo(X(L[L.length - 1][0]), 0);
    x.fill();
  },
  /* полоса между двумя кривыми */
  band(x, c, L, t, X, V) {
    x.fillStyle = c;
    x.beginPath();
    const run = (d, back) => {
      const Q = back ? [...L].reverse() : L;
      Q.forEach(([z, k], i) => {
        const y = V(k + d);
        if (!i) return back ? x.lineTo(X(z), y) : x.moveTo(X(z), y);
        const [a, p] = Q[i - 1],
          m = X((a + z) / 2);
        x.bezierCurveTo(m, V(p + d), m, y, X(z), y);
      });
    };
    run(0);
    run(t, true);
    x.fill();
  },
  wave(x, f, X, V, w) {
    this.under(x, '#c3cad1', [[-17.4, 0], [-13.5, 0.28], [19, 0.28]], X, V, w);
    this.under(x, f.b, [[1, 0], [7, 0.3], [15.5, 1.1], [19, 1.1]], X, V, w);
    this.under(x, f.a, [[2.4, 0], [8.4, 0.3], [16.8, 1.1], [19, 1.1]], X, V, w);
  },
  belly(x, f, X, V, w) {
    this.under(x, f.b, [[-18.6, 0.18], [-14, 0.45], [6, 0.47], [14, 1.1], [19, 1.1]], X, V, w);
    this.under(x, f.a, [[-18.6, 0.1], [-13, 0.39], [6, 0.41], [15.4, 1.1], [19, 1.1]], X, V, w);
  },
  lines(x, f, X, V, w) {
    this.under(x, '#cfd5da', [[-17, 0], [-13, 0.24], [19, 0.24]], X, V, w);
    this.band(x, f.b, [[-17.8, 0.4], [10, 0.44], [18, 0.95]], 0.07, X, V);
    this.band(x, f.a, [[-17.4, 0.33], [10, 0.36], [18, 0.8]], 0.035, X, V);
  },
  big(x, f, X, V, w) {
    this.under(x, '#d5dae0', [[-17.4, 0], [-13.5, 0.22], [19, 0.22]], X, V, w);
    this.under(x, f.b, [[3, 0], [9, 0.36], [13.4, 1.1], [19, 1.1]], X, V, w);
    this.under(x, f.a, [[4.4, 0], [10.4, 0.36], [14.6, 1.1], [19, 1.1]], X, V, w);
  },
  thin(x, f, X, V, w) {
    this.under(x, f.a, [[-18.6, 0.02], [-13, 0.3], [4, 0.32], [16, 0.5], [19, 0.5]], X, V, w);
    this.band(x, f.b, [[-18.6, 0.05], [-13, 0.34], [4, 0.36], [16, 0.56], [19, 0.56]], 0.022, X, V);
  },
  cargo(x, f, X, V, w) {
    x.fillStyle = '#dde1e5';
    x.fillRect(0, 0, w, V(1.05));
    this.under(x, '#a9b1b9', [[-17.8, 0], [-13.5, 0.34], [19, 0.34]], X, V, w);
    this.band(x, f.b, [[-18.6, 0.36], [-13, 0.36], [19, 0.36]], 0.04, X, V);
    /* большая грузовая дверь */
    x.strokeStyle = '#6f7a84';
    x.lineWidth = 3;
    x.strokeRect(X(-7.4), V(0.4), X(-3.6) - X(-7.4), V(0.88) - V(0.4));
  },
  sea(x, f, X, V, w) {
    this.under(x, '#1d6fa8', [[-18.6, 0.2], [-13, 0.36], [6, 0.36], [18, 0.95]], X, V, w);
    this.band(x, '#ffd34d', [[-18.6, 0.2], [-13, 0.36], [6, 0.36], [18, 0.95]], 0.04, X, V);
  },
  fire(x, f, X, V, w) {
    x.fillStyle = '#d8281f';
    x.fillRect(0, 0, w, V(1.05));
    this.under(x, '#f4f1ea', [[-18.6, 0.12], [-13, 0.33], [19, 0.33]], X, V, w);
    this.band(x, '#ffd34d', [[-18.6, 0.12], [-13, 0.33], [19, 0.33]], 0.05, X, V);
  },
  /* лёгкая тень у брюха и под крылом: корпус перестаёт быть пластмассовым */
  dirt(x, X, V, w) {
    const g = x.createLinearGradient(0, 0, 0, V(0.5));
    g.addColorStop(0, 'rgba(40,48,56,.34)');
    g.addColorStop(1, 'rgba(40,48,56,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, V(0.5));
    const t = x.createLinearGradient(X(6), 0, X(19), 0);
    t.addColorStop(0, 'rgba(30,30,34,0)');
    t.addColorStop(1, 'rgba(30,30,34,.22)');
    x.fillStyle = t;
    x.fillRect(X(6), 0, w - X(6), V(1.05));
  },
  /* стыки листов обшивки */
  seams(x, X, V) {
    x.strokeStyle = 'rgba(70,84,96,.26)';
    x.lineWidth = 1.5;
    x.beginPath();
    for (const z of [-17.55, -13.4, -11.6, -9.4, -7.2, -5, -2.6, 2.4, 4.4, 6.6, 8.8, 11, 13.6, 16]) {
      x.moveTo(X(z), 0);
      x.lineTo(X(z), V(1.05));
    }
    for (const k of [0.2, 0.5, 0.84]) {
      x.moveTo(X(-13.4), V(k));
      x.lineTo(X(13.6), V(k));
    }
    x.stroke();
  },
  windows(x, f, X, V) {
    const row = (z0, n, step, k, a, b) => {
      for (let i = 0; i < n; i++) {
        const z = z0 + i * step;
        x.fillStyle = 'rgba(120,132,142,.55)';
        x.beginPath();
        x.roundRect(X(z) - a - 2, V(k) - b - 2, a * 2 + 4, b * 2 + 4, a + 2);
        x.fill();
        x.fillStyle = i % 5 === 2 ? '#2a3a47' : '#0d161e';
        x.beginPath();
        x.roundRect(X(z) - a, V(k) - b, a * 2, b * 2, a);
        x.fill();
      }
    };
    if (f.style === 'thin') return row(-9.4, 8, 1.75, 0.61, 15, 16);
    if (f.bare) return row(-11.1, 4, 0.62, 0.62, 5, 11);
    if (f.style === 'big') {
      row(-11, 44, 0.5, 0.79, 4.5, 9);
      return row(-11, 42, 0.52, 0.55, 5, 10);
    }
    row(-11.1, f.R < 0.9 ? 36 : 44, 0.52, 0.61, 5, 11);
    /* аварийные выходы над крылом */
    x.strokeStyle = '#7d8790';
    x.lineWidth = 2;
    for (const z of [0.3, 1.9]) x.strokeRect(X(z) - 11, V(0.46), 22, V(0.74) - V(0.46));
  },
  doors(x, f, X, V) {
    for (const z of f.style === 'thin' ? [-12.4] : [-12.6, 12.4]) {
      x.strokeStyle = '#66717b';
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(X(z) - 23, V(0.36), 46, V(0.78) - V(0.36), 9);
      x.stroke();
      x.fillStyle = '#1d2a36';
      x.fillRect(X(z) - 5, V(0.6), 10, 12);
    }
    if (f.style === 'thin') return;
    /* багажные люки снизу */
    x.strokeStyle = '#7d8790';
    x.lineWidth = 2;
    for (const z of [-8.6, 8]) x.strokeRect(X(z) - 34, V(0.13), 68, V(0.3) - V(0.13));
  },
  /* название: на правом борту нос справа, на левом слева */
  title(x, f, s, X, V, h) {
    const T = {
        wave: ['GLADE AIR', -5.6, 0.79, 44],
        belly: ['GLADE', -8.4, 0.78, 46],
        lines: ['GLADE LINK', -8, 0.78, 42],
        big: ['GLADE WORLD', -7.4, 0.67, 34],
        thin: ['GLADE JET', 9.6, 0.68, 26],
        cargo: ['GLADE CARGO', 3.4, 0.54, 70],
        sea: ['GLADE SEA', -7.4, 0.79, 42],
        fire: ['ПОЖАРНАЯ ОХРАНА', -4, 0.62, 62]
      }[f.style] || ['GLADE AIR', -5.6, 0.79, 44];
    x.save();
    x.translate(X(T[1]), s ? h - V(T[2]) : V(T[2]));
    if (!s) x.scale(-1, -1);
    x.fillStyle = f.style === 'fire' ? '#ffffff' : f.a;
    x.font = 'italic bold ' + T[3] + 'px "PT Narrow", "Arial Narrow", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(T[0], 0, 0);
    x.restore();
  }
};
