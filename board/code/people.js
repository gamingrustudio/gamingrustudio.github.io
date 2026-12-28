/* Board 121.5 — people.js: Person — живой человек с костями, Folk — застывшие фигуры пассажиров.
   Модели: Microsoft Rocketbox, лицензия MIT. Сами данные лежат в people-data.js */
'use strict';

const PeopleBox = {
  made: {},
  bytes(s) {
    const b = atob(s),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  },
  /* сетка из данных: точки в миллиметрах. У людей есть нормали и место на картинке, у вещей цвет номером в списке красок */
  geo(d, paint) {
    const g = new THREE.BufferGeometry(),
      p = new Int16Array(this.bytes(d.p)),
      n = p.length / 3,
      P = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) P[i] = p[i] / 1000;
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(this.bytes(d.i)), 1));
    if (d.t) {
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.bytes(d.m)), 3, true));
      g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(this.bytes(d.t)), 2, true));
    } else {
      const c = new Uint8Array(this.bytes(d.c)),
        C = new Float32Array(n * 3),
        k = new THREE.Color(),
        L = d.k.map((q) => {
          const h = typeof paint === 'function' ? paint(q[0], q[1], q[2], q[3]) : paint && paint[q[0]];
          if (h !== undefined) k.set(h);
          else k.setRGB(q[1], q[2], q[3]);
          return [k.r, k.g, k.b];
        });
      for (let i = 0; i < n; i++) C.set(L[c[i]], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    }
    if (d.j) {
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.bytes(d.j)), 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(this.bytes(d.w)), 4, true));
    }
    return g;
  },
  /* краска человека: одна картинка на одежду, лицо и волосы. Загружается, когда человек понадобился */
  mats: {},
  wait: [],
  mat(k) {
    if (this.mats[k]) return this.mats[k];
    const m = (this.mats[k] = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        alphaTest: 0.45,
        side: THREE.DoubleSide
      })),
      s = typeof FACES !== 'undefined' && FACES[k];
    if (!s) return m;
    const i = new Image(),
      t = new THREE.Texture(i);
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 2;
    m.map = t;
    this.wait.push(
      new Promise((ok) => {
        i.onload = () => {
          t.needsUpdate = true;
          ok();
        };
        i.onerror = ok;
      })
    );
    i.src = s;
    return m;
  }
};

class Person extends THREE.Group {
  constructor(name) {
    super();
    this.live = name !== 'me';
    const d = PEOPLE[name],
      B = (this.b = {}),
      list = [],
      inv = [];
    for (const [n, up, x, y, z] of d.b) {
      const b = new THREE.Bone(),
        q = up ? d.b.find((o) => o[0] === up) : null;
      b.position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0));
      if (q) B[up].add(b);
      B[n] = b;
      list.push(b);
      inv.push(new THREE.Matrix4().makeTranslation(-x, -y, -z));
    }
    this.hip = d.b[0][3];
    this.neck = d.b.find((q) => q[0] === 'Neck')[3];
    const m = new THREE.SkinnedMesh(PeopleBox.geo(d), PeopleBox.mat(d.x));
    m.frustumCulled = false;
    this.inner = new THREE.Group();
    this.inner.add(B.Hips, m);
    this.add(this.inner);
    m.bind(new THREE.Skeleton(list, inv), new THREE.Matrix4());
    this.arms = [B.ArmR, B.ArmL];
    this.legs = [B.LegR, B.LegL];
    this.elbows = [B.ForeR, B.ForeL];
    this.l1 = Math.abs(B.ForeL.position.x);
    this.l2 = Math.abs(B.HandL.position.x);
    this.knees = [B.ShinR, B.ShinL];
    this.rest();
  }
  /* руки вниз: в исходной модели они разведены в стороны */
  rest() {
    this.arms.forEach((a, i) => {
      a.rotation.set(0, 0, i ? -1.3 : 1.3);
      this.bend(i, 0.25);
    });
    this.legs.forEach((a) => a.rotation.set(0, 0, 0));
    this.knees.forEach((a) => a.rotation.set(0, 0, 0));
    for (const n of ['HandL', 'HandR', 'Neck', 'Belly']) this.b[n].rotation.set(0, 0, 0);
    this.b.Chest.rotation.set(0, 0, 0);
  }
  bend(i, v) {
    this.elbows[i].rotation.y = i ? -v : v;
  }
  /* сесть: k от 0 до 1 */
  sit(k) {
    this.legs.forEach((a, i) => {
      a.rotation.set(-1.5 * k, (i ? 0.1 : -0.1) * k, 0);
    });
    this.knees.forEach((a) => {
      a.rotation.x = 1.45 * k;
    });
  }
  /* дотянуться кистью до точки: плечо и локоть считаются сами. i: 0 правая, 1 левая. at — где запястье, dir — куда смотрят пальцы, palm — куда смотрит ладонь */
  reach(i, at, dir, palm) {
    const T = Person.T || (Person.T = Array.from({ length: 12 }, () => new THREE.Vector3())),
      Q = Person.Q || (Person.Q = Array.from({ length: 6 }, () => new THREE.Quaternion())),
      M = Person.M || (Person.M = new THREE.Matrix4()),
      [S, u, f, z, y, x, h, n, d] = T,
      g = i ? 1 : -1,
      A = this.arms[i],
      F = this.elbows[i],
      H = this.b[i ? 'HandL' : 'HandR'];
    const set = (b, X, Y, Z, Pq, out) => {
      M.makeBasis(X, Y, Z);
      out.setFromRotationMatrix(M);
      b.quaternion.copy(Pq).invert().multiply(out);
    };
    A.parent.updateWorldMatrix(true, false);
    A.parent.getWorldQuaternion(Q[0]);
    S.copy(A.position).applyMatrix4(A.parent.matrixWorld);
    F.position.x = g * this.l1;
    H.position.x = g * this.l2;
    d.copy(at).sub(S);
    let L = Math.max(0.12, d.length());
    const k = clamp(L / (this.l1 + this.l2 - 0.012), 1, 1.5),
      a = this.l1 * k,
      b = this.l2 * k;
    F.position.x = g * a;
    H.position.x = g * b;
    L = Math.min(L, a + b - 0.004);
    d.normalize();
    /* локоть смотрит вниз и чуть наружу */
    h.set(g * 0.55, -1, 0.1).applyQuaternion(Q[0]);
    h.addScaledVector(d, -h.dot(d)).normalize();
    const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1),
      s = Math.sqrt(1 - c * c);
    u.copy(d).multiplyScalar(c).addScaledVector(h, s).normalize();
    f.copy(d).multiplyScalar(L).addScaledVector(u, -a).normalize();
    z.copy(h).negate().addScaledVector(u, h.dot(u)).normalize();
    x.copy(u).multiplyScalar(g);
    y.crossVectors(z, x).normalize();
    set(A, x, y, z, Q[0], Q[1]);
    /* предплечье поворачивается за ладонью наполовину */
    n.copy(palm).negate();
    x.copy(f).multiplyScalar(g);
    T[9].copy(y).multiplyScalar(0.55).addScaledVector(n, 0.6);
    T[9].addScaledVector(x, -T[9].dot(x));
    if (T[9].lengthSq() < 0.01) T[9].copy(y);
    T[9].normalize();
    T[10].crossVectors(x, T[9]);
    set(F, x, T[9], T[10], Q[1], Q[2]);
    x.copy(dir).normalize().multiplyScalar(g);
    n.addScaledVector(x, -n.dot(x));
    if (n.lengthSq() < 0.01) n.copy(T[9]).addScaledVector(x, -T[9].dot(x));
    n.normalize();
    z.crossVectors(x, n);
    set(H, x, n, z, Q[2], Q[3]);
  }
  /* пальцы: v от 0 (ладонь раскрыта) до 1 (кулак), idx отдельно для указательного */
  fist(i, v, idx) {
    const q = i ? 'L' : 'R',
      g = i ? -1 : 1;
    this.b['Kn' + q].rotation.z = g * v * 1.35;
    this.b['Ti' + q].rotation.z = g * v * 1.5;
    const w = idx === undefined ? v : idx;
    this.b['Id' + q].rotation.z = g * w * 1.35;
    this.b['It' + q].rotation.z = g * w * 1.5;
  }
  /* движение актёра: имя, доля от 0 до 1 и сила. Сила меньше единицы подмешивает его к тому, что уже стоит */
  play(n, ph, w) {
    const A = ANIM[n],
      Q = Crew.quats(n),
      B = Person.names || (Person.names = PEOPLE.c_p1.b.map((q) => q[0])),
      a = Person.qa || (Person.qa = new THREE.Quaternion()),
      b = Person.qb || (Person.qb = new THREE.Quaternion()),
      m = B.length;
    let k = A.s
      ? (((ph % 1) + 1) % 1) * A.n
      : (1 - Math.abs(((((ph * 0.5) % 1) + 1) % 1) * 2 - 1)) * (A.n - 1);
    const i = Math.floor(k) % A.n,
      j = A.s ? (i + 1) % A.n : Math.min(i + 1, A.n - 1);
    k -= Math.floor(k);
    for (let q = 0; q < m; q++) {
      const o = this.b[B[q]];
      if (!o) continue;
      a.fromArray(Q, (i * m + q) * 4);
      b.fromArray(Q, (j * m + q) * 4);
      a.slerp(b, k);
      w === undefined || w >= 1 ? o.quaternion.copy(a) : o.quaternion.slerp(a, w);
    }
    this.moved = true;
    return mix(A.h[i][1], A.h[j][1], k);
  }
  walk(on, t, big) {
    if (this.live) {
      if (on) {
        this.play((big || 0.7) > 0.95 ? 'run' : 'walk', (t * 9) / 6.2832 - 0.1);
        return;
      }
      if (this.moved) {
        this.moved = false;
        for (const n of ['Hips', 'Torso', 'Head', 'FootL', 'FootR']) this.b[n].rotation.set(0, 0, 0);
        this.rest();
      }
    }
    const A = big || 0.7;
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(t * 9 + i * Math.PI);
      this.arms[i].rotation.x = on ? s * A : -0.06;
      this.bend(i, on ? 0.9 : 0.25);
      this.legs[i].rotation.x = on ? -s * A * 0.9 : 0;
      this.knees[i].rotation.x = on ? Math.max(0, Math.cos(t * 9 + i * Math.PI)) * 1.1 + 0.1 : 0;
    }
    this.b.Chest.rotation.x = on ? 0.1 : 0;
  }
}
