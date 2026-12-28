/* Board 121.5 — rescue.js: Rescue — после посадки к самолёту едут пожарные, скорая и полиция,
   подают трап, и пассажиры выходят. Пилоты без сознания, поэтому помощь нужна сразу */
'use strict';

/* интервью: вопрос, два ответа и что скажет корреспондент */
const TALK = [
  [
    'Мы в прямом эфире! Вы посадили лайнер. Вы лётчик?',
    ['Нет, я уборщик', 'Уборщик?! Вот это новость!'],
    ['Теперь, наверное, да', 'Скромно и честно!']
  ],
  [
    'Страшно было?',
    ['Очень. Но Марк помогал', 'Диспетчер Марк, вы тоже герой!'],
    ['Некогда было бояться', 'Вот это нервы!']
  ],
  [
    'Что сделаете теперь?',
    ['Домою пол. Там ведро осталось', 'Вот он, человек года!'],
    ['Пойду учиться на пилота', 'Ждём вас в кабине!']
  ]
];

class Rescue {
  constructor(app) {
    this.app = app;
    const G = Kit.geo,
      g = (this.g = new THREE.Group());
    app.world.scene.add(g);
    g.visible = false;
    /* машина: путь вокруг самолёта, когда выехала и за сколько доехала. Нос самолёта в сторону -z */
    this.cars = [
      {
        k: 'fire',
        t: 0,
        d: 5.2,
        p: [
          [74, 150],
          [44, 78],
          [27, 38],
          [24, 14]
        ],
        r: -0.2
      },
      {
        k: 'fire',
        t: 0.7,
        d: 5.6,
        p: [
          [86, 172],
          [30, 96],
          [-14, 56],
          [-21, 27]
        ],
        r: 0.5
      },
      {
        k: 'fire',
        t: 1.5,
        d: 6,
        p: [
          [98, 140],
          [70, 40],
          [40, -14],
          [17, -27]
        ],
        r: 2.2
      },
      {
        k: 'police',
        t: 0.2,
        d: 4.8,
        p: [
          [70, 120],
          [56, 30],
          [34, -26],
          [5, -37]
        ],
        r: 1.6
      },
      {
        k: 'police',
        t: 1.9,
        d: 5.6,
        p: [
          [90, 190],
          [20, 110],
          [-26, 60],
          [-34, 6]
        ],
        r: 0
      },
      {
        k: 'police',
        t: 2.6,
        d: 5,
        p: [
          [80, 210],
          [40, 120],
          [16, 70],
          [6, 42]
        ],
        r: 0
      },
      {
        k: 'amb',
        t: 2.1,
        d: 6,
        p: [
          [96, 110],
          [62, 0],
          [16, -46],
          [-15, -25]
        ],
        r: 2.5
      },
      {
        k: 'amb',
        t: 3.2,
        d: 6.2,
        p: [
          [110, 120],
          [66, -10],
          [14, -56],
          [-22, -19]
        ],
        r: 2.7
      },
      {
        k: 'stairs',
        t: 3.4,
        d: 5.6,
        p: [
          [60, -100],
          [10, -66],
          [-14, -34],
          [-5.05, -12.6]
        ],
        r: Math.PI / 2,
        s: 0.7,
        slow: 1,
        door: 1
      },
      {
        k: 'news',
        t: 8.4,
        d: 5.6,
        p: [
          [96, -130],
          [50, -110],
          [16, -70],
          [2, -45]
        ],
        r: 1.9
      },
      {
        k: 'news',
        t: 9.8,
        d: 6,
        p: [
          [110, -120],
          [40, -120],
          [-6, -80],
          [-17, -46]
        ],
        r: 1.2
      },
      {
        k: 'coach',
        t: 5.4,
        d: 6.4,
        p: [
          [90, -90],
          [40, -90],
          [-12, -76],
          [-24, -40]
        ],
        r: 2.9
      }
    ];
    for (const c of this.cars) {
      c.m = new THREE.Mesh(G[c.k], c.k === 'stairs' ? Kit.mat() : Forge.gloss());
      c.m.add(Paint.cast({ geometry: G[c.k] }, true));
      c.m.renderOrder = 11;
      c.m.scale.setScalar(c.s || 1);
      c.q = new THREE.CatmullRomCurve3(c.p.map(([x, z]) => new THREE.Vector3(x, 0, z)));
      g.add(c.m);
      c.lamp = { fire: 3.4, police: 1.6, amb: 2.62 }[c.k];
    }
    /* мигалки: мягкие пятна света */
    const n = (this.lit = this.cars.filter((c) => c.lamp)),
      cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const x = cv.getContext('2d'),
      q = x.createRadialGradient(32, 32, 1, 32, 32, 32);
    q.addColorStop(0, '#fff');
    q.addColorStop(0.18, 'rgba(255,255,255,.75)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 64, 64);
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n.length * 6), 3));
    b.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n.length * 6), 3));
    this.glow = new THREE.Points(
      b,
      new THREE.PointsMaterial({
        map: new THREE.CanvasTexture(cv),
        size: 5,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      })
    );
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 40;
    g.add(this.glow);
    /* спасатели у машин и пассажиры с Леной */
    this.men = [
      ['f1', 24, 6, 6.4],
      ['f2', -18, 22, 7],
      ['f1', 14, -22, 8],
      ['m1', -10, -20, 9],
      ['m2', -13, -17, 10],
      ['f2', 22, 3, 6.8],
      ['c1', 4, -33, 7.2],
      ['c1', -30, 2, 8.4]
    ].map(([k, X, Z, t]) => {
      const m = new THREE.Mesh(PeopleBox.geo(PEOPLE[k]), PeopleBox.mat(PEOPLE[k].x));
      m.renderOrder = 11;
      g.add(m);
      m.add(Paint.cast({ geometry: m.geometry }, true));
      return { m, x: X, z: Z, t };
    });
    /* журналисты: операторы с камерами и фотографы, корреспондент с микрофоном */
    const cam = Forge.camera();
    this.press = [
      ['h1', -12.6, -38.6, 1],
      ['h2', -5.6, -38.2, 0],
      ['h1', -4.2, -35.4, 0],
      ['h2', -13.8, -36, 1]
    ].map(([k, X, Z, tv], i) => {
      const m = Crew.one(k),
        c = new THREE.Mesh(cam, Kit.mat());
      c.position.set(tv ? -0.12 : 0, tv ? 1.56 : 1.4, tv ? 0.16 : 0.34);
      c.scale.setScalar(tv ? 1 : 0.5);
      c.renderOrder = m.renderOrder = 11;
      m.add(c);
      g.add(m);
      return { m, x: X, z: Z, t: 14 + i * 0.7 };
    });
    this.host = new Person('w4');
    this.host.traverse((o) => {
      o.renderOrder = 11;
    });
    g.add(this.host);
    this.mic = new THREE.Mesh(Forge.mic(), Kit.mat());
    this.mic.renderOrder = 11;
    g.add(this.mic);
    const F = ['lena', 'w1', 'w2', 'w3', 'guy'];
    this.out = F.map((k, i) => {
      const m = new Person(k);
      m.traverse((o) => {
        o.renderOrder = 11;
      });
      g.add(m);
      return {
        m,
        t: 10.6 + i * 1.25,
        x: [-10.5, -13.5, -15.5, -17, -8.35][i],
        z: [-15.5, -19, -16.4, -20, -34.6][i],
        v: i === 4 ? 2.7 : 1.75
      };
    });
    {
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
      this.shot = new THREE.Points(
        b,
        new THREE.PointsMaterial({
          map: this.glow.material.map,
          size: 9,
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false
        })
      );
      this.shot.frustumCulled = false;
      this.shot.renderOrder = 41;
      g.add(this.shot);
    }
    this.door = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.9, 0.95),
      new THREE.MeshBasicMaterial({ color: 0x0c1116 })
    );
    this.door.position.set(-1.93, 3.95, -12.6);
    this.door.renderOrder = 12;
    g.add(this.door);
  }
  start() {
    const a = this.app,
      p = a.p,
      d = (this.at = a.world.craft.door),
      c = this.cars.find((q) => q.door),
      s = (c.s = (0.7 * d[1]) / 2.92);
    c.m.scale.setScalar(s);
    c.q = new THREE.CatmullRomCurve3(
      [
        [60, -100],
        [10, -66],
        [-14, -34],
        [d[0] - (3.1 * s) / 0.7, d[2]]
      ].map(([x, z]) => new THREE.Vector3(x, 0, z))
    );
    this.door.position.set(d[0] + 0.02, d[1] + 1.03, d[2]);
    this.run = (5.55 * s) / 0.7;
    this.solo = !!FLEET[p.kind].solo;
    for (const q of this.cars) q.m.visible = !(this.solo && (q.door || q.k === 'coach'));
    this.t = 0;
    this.said = 0;
    this.on = true;
    this.talk = null;
    this.g.visible = true;
    a.state = 'rescue';
    a.input.stop();
    a.outside(false);
    a.view.ext = true;
    a.view.film = this.eye = { p: new THREE.Vector3(), a: new THREE.Vector3(), f: 46 };
    $('#hud').hidden = true;
    $('#skip').hidden = false;
    a.radio.clear();
    a.sound.siren(1);
    this.step(0);
  }
  stop() {
    if (!this.on) return;
    const a = this.app;
    this.on = false;
    this.g.visible = false;
    a.view.film = null;
    a.view.ext = false;
    a.sound.siren(0);
    a.radio.clear();
    $('#skip').hidden = $('#air').hidden = true;
  }
  /* слова: когда, кто, что */
  get lines() {
    const s = this.app.p.score();
    return [
      [0.4, '121.5', 'Борт 215, стойте на месте. К вам едут пожарные, скорая и полиция', 4.6],
      [6.2, 'Пожарные', 'Двигатели проверили. Дыма нет, огня нет', 3.4],
      [10.2, 'Лена', 'Выходим по одному. Врачи, пилоты в кабине, скорее!', 4.4],
      [15.4, 'Врач', 'Оба дышат. Успели вовремя', 3.4],
      [
        19.4,
        '121.5',
        s && s.soft ? 'Все живы. И посадил их уборщик. Спасибо тебе' : 'Жёстко, зато все живы. Спасибо тебе',
        4.4
      ]
    ];
  }
  step(dt) {
    const a = this.app,
      p = a.p,
      t = (this.t += dt);
    p.v = Math.max(0, p.v - dt * 4);
    p.z -= p.v * Math.cos(p.head * RAD) * dt;
    p.shake = 0;
    this.g.position.set(p.x, 0, p.z);
    this.g.rotation.y = -p.head * RAD;
    for (const c of this.cars) {
      let k = clamp((t - c.t) / c.d, 0, 1);
      const u = 1 - Math.pow(1 - k, c.slow ? 2.4 : 1.9),
        q = c.q.getPoint(u),
        w = c.q.getTangent(Math.min(u, 0.999)),
        h = Math.atan2(-w.x, -w.z);
      let r = c.r - h;
      r = Math.atan2(Math.sin(r), Math.cos(r));
      const e = clamp((u - 0.72) / 0.28, 0, 1),
        f = e * e * (3 - 2 * e);
      c.m.position.copy(q);
      c.m.rotation.y = h + r * f;
      c.m.rotation.x = k > 0 && k < 1 ? Math.sin(t * 9 + c.t) * 0.006 : 0;
    }
    const P = this.glow.geometry.attributes.position,
      C = this.glow.geometry.attributes.color,
      night = a.world.night ? 1 : 0.75;
    this.lit.forEach((c, i) => {
      const s = Math.sin(c.m.rotation.y),
        o = Math.cos(c.m.rotation.y),
        z = c.k === 'fire' ? -3.75 : c.k === 'amb' ? -1.0 : 0.2,
        b = (t * 2.6 + i * 0.37) % 1;
      for (const j of [0, 1]) {
        const x = j ? 0.55 : -0.55,
          v = (j ? b > 0.5 && b < 0.85 : b < 0.35) ? night : 0.04,
          red = c.k === 'fire' ? 0.15 : j;
        P.setXYZ(i * 2 + j, c.m.position.x + x * o + z * s, c.lamp, c.m.position.z - x * s + z * o);
        C.setXYZ(i * 2 + j, v * (red ? 1 : 0.12), v * 0.2, v * (red ? 0.15 : 1));
      }
    });
    P.needsUpdate = C.needsUpdate = true;
    /* спасатели выходят из-за машин */
    for (const m of this.men) {
      const k = clamp((t - m.t) / 2.4, 0, 1),
        X = m.x * (1 + (1 - k) * 0.4),
        Z = m.z * (1 + (1 - k) * 0.25);
      m.m.visible = t > m.t - 0.2;
      m.m.position.set(X, k < 1 ? Math.abs(Math.sin(t * 9)) * 0.05 : 0, Z);
      m.m.rotation.y = Math.atan2(-X, -Z) + (k < 1 ? Math.sin(t * 9) * 0.06 : 0);
    }
    /* по трапу вниз и к врачам */
    this.door.visible = t > 9.4;
    for (const o of this.out) {
      if (this.solo && o !== this.out[4] && o !== this.out[0]) {
        o.m.visible = false;
        continue;
      }
      const s = (t - o.t) * o.v,
        e = this.at,
        A = [e[0] - 0.2, e[1], e[2]],
        B = [e[0] - (1.5 * e[1]) / 2.92, e[1], e[2]],
        D = [e[0] - this.run, 0, e[2]],
        L = [A, B, D, [o.x, 0, o.z]];
      o.m.visible = s > 0;
      if (s <= 0) continue;
      let l = s,
        i = 0,
        q = null;
      for (; i < 3; i++) {
        const d = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1], L[i + 1][2] - L[i][2]);
        if (l < d) {
          q = L[i].map((v, n) => mix(v, L[i + 1][n], l / d));
          break;
        }
        l -= d;
      }
      const go = !!q;
      if (!q) {
        q = L[3];
        i = 2;
      }
      o.m.position.set(...q);
      const dx = L[i + 1][0] - L[i][0],
        dz = L[i + 1][2] - L[i][2],
        y = go ? Math.atan2(dx, dz) : Math.atan2(-o.x, -12 - o.z),
        k = Math.min(1, dt * 6 || 1),
        r = y - o.m.rotation.y;
      o.m.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * k;
      o.m.walk(go, t + o.t, 0.45);
    }
    const N = this.lines;
    if (this.said < N.length && t >= N[this.said][0]) {
      const [, w, s, d] = N[this.said++];
      a.radio.say(s, d, 0, w);
    }
    a.radio.step(dt, { end: 1 });
    a.sound.siren(t < 6.5 ? 1 : t < 9 ? 0.35 : 0);
    this.news(dt, t);
    if (this.talk) return this.speak(dt);
    this.camera(t);
    if (t > 24.6) this.begin();
    return false;
  }
  /* пресса подбегает, снимает, мигают вспышки */
  news(dt, t) {
    for (const m of this.press) {
      const k = clamp((t - m.t) / 3, 0, 1),
        X = m.x + (1 - k) * (m.x < -9 ? -8 : 7),
        Z = m.z - (1 - k) * 7;
      m.m.visible = t > m.t;
      m.m.position.set(X, k < 1 ? Math.abs(Math.sin(t * 9)) * 0.05 : 0, Z);
      const y = k < 1 ? Math.atan2(m.x - X, m.z - Z) : Math.atan2(-9 - X, -34.6 - Z);
      m.m.rotation.y = y;
    }
    const H = this.host,
      k = clamp((t - 15) / 4, 0, 1);
    H.visible = t > 15;
    H.position.set(-9.75 - (1 - k) * 6, 0, -34.6 - (1 - k) * 8);
    H.rotation.y = k < 1 ? 0.65 : 1.25;
    H.walk(k < 1, t, 0.5);
    this.mic.visible = k >= 1;
    this.fl = (this.fl || 0) - dt * 7;
    const S = this.shot;
    if (t > 16.5 && this.fl < -6 - Math.random() * 14) {
      this.fl = 1;
      const m = this.press[Math.floor(Math.random() * 4)];
      S.position.set(m.m.position.x, 1.6, m.m.position.z);
    }
    S.material.opacity = Math.max(0, this.fl) * 0.9;
  }
  begin() {
    this.talk = { i: 0, s: 'ask', t: 0 };
    const A = $('#air');
    A.hidden = false;
    A.innerHTML = `<p><i></i>Прямой эфир</p><div><b>${this.app.p.score() && this.app.p.score().soft ? 'Уборщик посадил самолёт' : 'Уборщик спас самолёт'}</b><span>Новости долины</span></div><nav></nav>`;
    this.app.radio.clear();
    this.put('ask');
  }
  put(s) {
    const T = this.talk,
      q = TALK[T.i],
      A = this.app,
      nav = $('#air nav');
    T.s = s;
    T.t = 0;
    nav.innerHTML = '';
    if (s === 'ask') {
      A.radio.say(q[0], 9, 0, 'Корреспондент');
      nav.innerHTML = [1, 2].map((n) => `<button data-do="say:${n}">${q[n][0]}</button>`).join('');
    } else A.radio.say(q[T.a][s === 'ans' ? 0 : 1], 3, 0, s === 'ans' ? 'Ты' : 'Корреспондент');
  }
  say(n) {
    if (this.talk && this.talk.s === 'ask') {
      this.talk.a = n;
      this.put('ans');
    }
  }
  /* игрок выбирает ответ; если молчит, герой отвечает сам */
  speak(dt) {
    const T = this.talk,
      H = this.host,
      U = this.out[4].m,
      E = this.eye,
      t = this.t,
      you = T.s === 'ans';
    T.t += dt;
    U.visible = true;
    U.position.set(-8.35, 0, -34.6);
    U.rotation.y = -2.35;
    U.walk(false, t);
    H.position.set(-9.75, 0, -34.6);
    H.rotation.y = 2.35;
    H.walk(false, t);
    U.b.Head.rotation.set(Math.sin(t * (you ? 7 : 1.3)) * 0.04, 0.35, 0);
    H.b.Head.rotation.set(Math.sin(t * (you ? 1.2 : 7)) * 0.04, -0.35, 0);
    this.g.updateMatrixWorld(true);
    const V = this.v3 || (this.v3 = [0, 1, 2, 3].map(() => new THREE.Vector3())),
      q = new THREE.Quaternion();
    this.g.getWorldQuaternion(q);
    const mx = you ? -9.0 : -9.42;
    this.mx = this.mx === undefined ? mx : this.mx + (mx - this.mx) * Math.min(1, dt * 6);
    this.mic.position.set(this.mx, 1.36, -34.86);
    this.mic.rotation.set(0.25, 0, you ? -0.5 : 0.25);
    V[0].set(this.mx - 0.06, 1.24, -34.84);
    this.g.localToWorld(V[0]);
    V[1].set(0.35, 1, 0).normalize().applyQuaternion(q);
    V[2].set(1, 0, 0.1).normalize().applyQuaternion(q);
    H.reach(1, V[0], V[1], V[2]);
    /* микрофон всегда в ладони */ const h = H.b.HandL;
    h.updateWorldMatrix(true, false);
    h.getWorldPosition(V[3]);
    this.g.worldToLocal(V[3]);
    this.mic.position.set(V[3].x + 0.07, V[3].y + 0.13, V[3].z - 0.02);
    const k = Math.min(1, T.t / 8) * 0.3;
    E.p.set(
      -9.05 + (you ? 0.35 : -0.3) + Math.sin(t * 0.4) * 0.05,
      1.58 + Math.sin(t * 0.7) * 0.015,
      -37.5 + k
    );
    E.a.set(-9.05, 1.36, -34.4);
    E.f = 38;
    this.g.localToWorld(E.p);
    this.g.localToWorld(E.a);
    if (T.s === 'ask' && T.t > 9) this.say(1);
    else if (T.s === 'ans' && T.t > 2.3) this.put('re');
    else if (T.s === 're' && T.t > 2.3) {
      if (++T.i >= TALK.length) {
        T.i--;
        return true;
      }
      this.put('ask');
    }
    return false;
  }
  /* четыре плана: сверху, у пожарной машины, у трапа, отъезд */
  camera(t) {
    const E = this.eye,
      S = [
        [0, 6.6, [-46, 21, 34], [-34, 12, 44], [12, 2, 10], [4, 2, 4], 48],
        [6.6, 10, [36, 2.2, -1], [33, 1.9, 6], [10, 2.6, 7], [6, 2.6, 5], 46],
        [10, 18.6, [-17.5, 2.1, -4.5], [-20, 2.4, -8], [-3, 2.7, -13], [-8, 1.5, -15], 44],
        [18.6, 25, [-30, 5, -36], [-52, 19, -50], [-6, 2.4, -8], [0, 3, 0], 46]
      ],
      q = S.find((s) => t < s[1]) || S[3],
      k = clamp((t - q[0]) / (q[1] - q[0]), 0, 1),
      e = k * k * (3 - 2 * k),
      m = (A, B) => A.map((v, i) => mix(v, B[i], e));
    E.p.set(...m(q[2], q[3]));
    E.a.set(...m(q[4], q[5]));
    E.f = q[6];
    this.g.updateMatrixWorld(true);
    this.g.localToWorld(E.p);
    this.g.localToWorld(E.a);
  }
}
