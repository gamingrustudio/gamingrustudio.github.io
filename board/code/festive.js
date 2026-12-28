/* Board 121.5 — festive.js: Festive — Новый год. Когда идёт снег, на площадях стоят ёлки с огнями, над проспектами висят гирлянды,
   у фонарей снежинки, рядом с ёлкой снеговики и подарки. В другую погоду всё это спрятано */
'use strict';

const Festive = {
  /* огоньки горят сами и мигают, каждый по-своему */
  mat() {
    if (this.m) return this.m;
    const m = (this.m = new THREE.MeshBasicMaterial({ vertexColors: true }));
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = Paint.u.uT;
      s.vertexShader =
        'uniform float uT;\n' +
        s.vertexShader.replace(
          '#include <color_vertex>',
          '#include <color_vertex>\n { float h = fract(sin(dot(floor(position * 3.0), vec3(12.98, 78.23, 37.7))) * 4375.5); vColor.rgb *= 0.35 + 1.5 * smoothstep(-0.3, 0.7, sin(uT * (1.4 + h * 1.6) + h * 40.0)); }'
        );
    };
    m.customProgramCacheKey = () => 'festive';
    return m;
  },
  C: ['#ff3b30', '#ffcc33', '#3fd05a', '#3a9bff', '#ff7ad1', '#fff1c4'],
  /* ёлка 26 метров: шесть ярусов, снег на ветках, шары */
  tree() {
    const L = [
        [new THREE.CylinderGeometry(0.9, 1.2, 4, 10), '#5b3f28', 0, 2, 0],
        [new THREE.CylinderGeometry(6.6, 7.2, 1.1, 20), '#b0322c', 0, 0.55, 0],
        [new THREE.CylinderGeometry(6.8, 6.8, 0.2, 20), '#f3f6f8', 0, 1.15, 0]
      ],
      leaf = (c, v) => {
        const k = clamp(0.5 - v.y, 0, 1);
        c.setRGB(0.012 + 0.016 * k, 0.062 + 0.05 * k, 0.026 + 0.012 * k);
      };
    for (let i = 0; i < 7; i++) {
      const r = 7.6 - i * 1.02,
        y = 4.6 + i * 2.95,
        G = new THREE.ConeGeometry(r, 5.2, 18, 1);
      {
        const p = G.attributes.position;
        for (let q = 0; q < p.count; q++)
          if (p.getY(q) < 0) {
            const a = Math.atan2(p.getZ(q), p.getX(q)),
              w = 1 + 0.1 * Math.cos(a * 9 + i);
            p.setX(q, p.getX(q) * w);
            p.setZ(q, p.getZ(q) * w);
            p.setY(q, p.getY(q) - 0.4 * Math.cos(a * 9 + i));
          }
        G.computeVertexNormals();
      }
      L.push(
        [G, leaf, 0, y, 0, 0, i * 0.4],
        [new THREE.ConeGeometry(r * 0.62, 2.5, 18, 1, true), '#eaf1f6', 0, y + 1.5, 0, 0, i * 0.4]
      );
    }
    const B = new THREE.SphereGeometry(0.42, 10, 8),
      P = ['#d9302c', '#e6b030', '#c9d3da', '#2f7fc4'];
    for (let i = 0; i < 60; i++) {
      const t = (i + 0.5) / 60,
        a = i * 2.4,
        k = Math.floor(t * 7),
        r = (7.6 - k * 1.02) * 0.98;
      L.push([B, P[i % 4], Math.cos(a) * r, 2.1 + k * 2.95, Math.sin(a) * r]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + 0.2,
        s = 1 + (i % 3) * 0.45;
      L.push(
        [
          Paint.soft(s, s * 0.8, s, 0.06),
          ['#2f7fc4', '#d9302c', '#3a9a55', '#e6b030'][i % 4],
          Math.cos(a) * 9.2,
          s * 0.4,
          Math.sin(a) * 9.2,
          0,
          a
        ],
        [
          Paint.soft(s * 1.03, s * 0.82, 0.2, 0.02),
          '#f7f2e4',
          Math.cos(a) * 9.2,
          s * 0.4,
          Math.sin(a) * 9.2,
          0,
          a
        ]
      );
    }
    for (const [x, z] of [
      [14, 6],
      [-13, 9]
    ])
      L.push(
        [new THREE.SphereGeometry(1.3, 14, 10), '#eef4f8', x, 1.1, z],
        [new THREE.SphereGeometry(0.95, 14, 10), '#eef4f8', x, 2.9, z],
        [new THREE.SphereGeometry(0.66, 14, 10), '#eef4f8', x, 4.3, z],
        [new THREE.ConeGeometry(0.12, 0.7, 6), '#e8812a', x, 4.3, z + 0.9, Math.PI / 2],
        [new THREE.CylinderGeometry(0.5, 0.55, 0.7, 12), '#2a3038', x, 5.1, z],
        [new THREE.TorusGeometry(0.72, 0.14, 6, 14), '#c4302c', x, 3.65, z, Math.PI / 2]
      );
    return Forge.join(L);
  },
  /* огни ёлки спиралью и звезда */
  fire() {
    const L = [],
      S = new THREE.OctahedronGeometry(0.3, 0),
      c = this.C;
    for (let i = 0; i < 190; i++) {
      const t = i / 190,
        a = t * 6.283 * 8.5,
        y = 2.4 + t * 23,
        k = Math.min(6, Math.max(0, (y - 2.0) / 2.95)),
        f = k - Math.floor(k),
        r = (7.6 - Math.floor(k) * 1.02) * (1.03 - f * 0.5);
      L.push([S, c[i % 6], Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    const st = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283 + Math.PI / 2,
        r = i % 2 ? 0.75 : 1.8;
      i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const G = new THREE.ExtrudeGeometry(st, { depth: 0.4, bevelEnabled: false });
    G.translate(0, 0, -0.2);
    L.push([G, '#ffd84a', 0, 27.2, 0], [G, '#ffd84a', 0, 27.2, 0, 0, Math.PI / 2]);
    return Forge.join(L);
  },
  /* гирлянда над проспектом: провод провисает, лампочки и три снежинки */
  line() {
    const L = [],
      S = new THREE.OctahedronGeometry(0.26, 0),
      W = new THREE.BoxGeometry(1, 0.05, 0.05),
      n = 24,
      l = 55,
      y = (t) => 7.9 - 2.0 * (1 - (2 * t - 1) ** 2);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      L.push([S, this.C[i % 6], (t - 0.5) * l, y(t) - 0.2, 0]);
      if (i % 2 === 0) {
        const a = i / n,
          b = (i + 2) / n;
        L.push([
          W,
          '#30363a',
          ((a + b) / 2 - 0.5) * l,
          (y(a) + y(b)) / 2,
          0,
          0,
          0,
          Math.atan2(y(b) - y(a), (b - a) * l),
          (b - a) * l * 1.01,
          1,
          1
        ]);
      }
    }
    for (const t of [0.27, 0.5, 0.73])
      for (let k = 0; k < 3; k++)
        L.push([
          new THREE.BoxGeometry(2.0, 0.12, 0.06),
          '#d8f0ff',
          (t - 0.5) * l,
          y(t) - 1.4,
          0,
          0,
          0,
          (k * Math.PI) / 3
        ]);
    return Forge.join(L);
  },
  /* снежинка на фонарном столбе */
  flake() {
    const L = [];
    for (let k = 0; k < 3; k++)
      L.push([new THREE.BoxGeometry(1.7, 0.13, 0.08), '#cfeaff', 0, 5.8, 0, 0, 0, (k * Math.PI) / 3]);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      L.push([
        new THREE.BoxGeometry(0.5, 0.1, 0.08),
        '#ffffff',
        Math.cos(a) * 0.62,
        5.8 + Math.sin(a) * 0.62,
        0,
        0,
        0,
        a + 1.57
      ]);
    }
    return Forge.join(L);
  },
  /* места ёлок: все площади города и площадь перед зданием аэропорта */
  spots(towns) {
    const S = [[656, -1200]];
    for (const T of towns)
      for (const [k, a, b, w, l] of T.spots)
        if (k === 'square') S.push(Bend.at(T.x0 + (a + w / 2) * T.bx, T.z0 - (b + l / 2) * T.bz));
    return S;
  },
  build(scene, towns) {
    const G =
        this.geo ||
        (this.geo = { tree: this.tree(), fire: this.fire(), line: this.line(), flake: this.flake() }),
      S = this.spots(towns).map(([x, z]) => [x, 0, z, 0, 1]),
      lines = [],
      flakes = [];
    for (const T of towns) {
      if (T.low) continue;
      for (const [x, z] of T.arcs) {
        lines.push([x, 0, z - 24, Math.atan2(48, 27), 1]);
        flakes.push([x - 13.5, 0, z, 0, 1], [x + 13.5, 0, z - 48, 0, 1]);
      }
    }
    const put = (g, L, m) => {
      const q = Kit.put(g, L);
      q.material = m;
      q.visible = false;
      scene.add(q);
      return q;
    };
    this.L = [
      put(
        G.tree,
        S,
        this.bark ||
          (this.bark = Paint.mix(
            new THREE.MeshLambertMaterial({ vertexColors: true }),
            'float tw = texture2D(tA, vec2(atan(vW.x, vW.z) * 3.0 + vW.y * 0.7, vW.y * 0.9 + length(vW.xz) * 0.31)).r; diffuseColor.rgb *= 0.55 + 0.9 * tw;',
            { key: 'yolka' }
          ))
      ),
      put(G.fire, S, this.mat()),
      put(G.line, lines, this.mat()),
      put(G.flake, flakes, this.mat())
    ];
    this.on = false;
  },
  /* только в снег */
  set(w) {
    this.on = !!w.snow;
    if (this.L) for (const m of this.L) m.visible = this.on;
  }
};
