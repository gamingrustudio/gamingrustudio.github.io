/* Board 121.5 — slim.js: Slim — рисуем только то, что видно. Одинаковые вещи (дома, деревья, машины, люди) лежат большими списками.
   Перед каждым кадром из списка берём лишь те, что попали в окно и не меньше пары точек на экране. Сами списки не меняются */
'use strict';

const Slim = {
  L: [],
  on: true,
  one: false,
  f: new THREE.Frustum(),
  m: new THREE.Matrix4(),
  wide: new THREE.PerspectiveCamera(),
  q: new THREE.Quaternion(),
  p: new THREE.Vector3(),
  turn: 0,
  /* какие вещи копируются вместе с матрицей: цвет, стиль стен, краска */
  setup(o) {
    let g = o.geometry;
    const X = [];
    {
      let own = false;
      for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) own = true;
      /* у дома и его тени фигура общая, а списки разные: второму даём свою обёртку */ if (
        own &&
        g.slimBy &&
        g.slimBy !== o
      ) {
        const q = new THREE.BufferGeometry(),
          A = g.slimOwn;
        for (const k in g.attributes) q.setAttribute(k, A[k] || g.attributes[k]);
        q.setIndex(g.index);
        q.boundingSphere = g.boundingSphere;
        q.groups = g.groups;
        o.geometry = g = q;
      }
      if (own && !g.slimBy) {
        g.slimBy = o;
        g.slimOwn = Object.assign({}, g.attributes);
      }
    }
    for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) X.push(k);
    if (!g.boundingSphere) g.computeBoundingSphere();
    const b = g.boundingSphere,
      M = o.instanceMatrix,
      n = M.count,
      mk = (a) => {
        const q = new THREE.InstancedBufferAttribute(new Float32Array(a.array.length), a.itemSize);
        q.setUsage(THREE.DynamicDrawUsage);
        return q;
      };
    return (o.slim = {
      D: mk(M),
      C: null,
      X: X.map((k) => [k, mk(g.attributes[k]), null]),
      mk,
      v: -1,
      n: -1,
      S: new Float32Array(n * 4),
      at: new THREE.Vector3(1e9, 0, 0),
      dir: new THREE.Quaternion(0, 0, 0, 0),
      b,
      k: 0,
      src: null,
      dark: o.renderOrder === 38,
      far: this.fine(g),
      pad: o.material.key === 'crew' || g.attributes.skinIndex || g.attributes.aJ ? 1.5 : 1.06,
      id: this.turn++
    });
  },
  /* во сколько раз раньше убирать вещь вдали: тонкий забор и сложная мелочь пропадают из виду раньше простого дома */
  fine(g) {
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox,
      d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].sort((x, y) => y - x),
      t = (g.index ? g.index.count : g.attributes.position.count) / 3;
    return clamp(d[0] / Math.max(0.01, d[1]) / 2, 1, 2.4) * clamp(Math.sqrt(t / 250), 1, 1.35);
  },
  /* вещь убирают: подставляем списки, которые лежат в видеокарте, чтобы Three.js удалил именно их */
  free(o) {
    const s = o.slim;
    o.instanceMatrix = s.D;
    if (s.C) o.instanceColor = s.C;
    for (const X of s.X) o.geometry.attributes[X[0]] = X[1];
    delete o.slim;
  },
  /* середина и размер каждой вещи */
  measure(o, s) {
    const A = o.instanceMatrix.array,
      S = s.S,
      c = s.b.center,
      r = s.b.radius * s.pad;
    for (let i = 0, n = Math.min(o.count, o.instanceMatrix.count); i < n; i++) {
      const k = i * 16,
        j = i * 4,
        a = A[k] * A[k] + A[k + 1] * A[k + 1] + A[k + 2] * A[k + 2],
        b = A[k + 4] * A[k + 4] + A[k + 5] * A[k + 5] + A[k + 6] * A[k + 6],
        d = A[k + 8] * A[k + 8] + A[k + 9] * A[k + 9] + A[k + 10] * A[k + 10];
      S[j] = A[k] * c.x + A[k + 4] * c.y + A[k + 8] * c.z + A[k + 12];
      S[j + 1] = A[k + 1] * c.x + A[k + 5] * c.y + A[k + 9] * c.z + A[k + 13];
      S[j + 2] = A[k + 2] * c.x + A[k + 6] * c.y + A[k + 10] * c.z + A[k + 14];
      S[j + 3] = Math.sqrt(Math.max(a, b, d)) * r;
    }
  },
  take(o, s, cam) {
    const n = Math.min(o.count, o.instanceMatrix.count),
      S = s.S,
      A = o.instanceMatrix.array,
      D = s.D.array,
      P = this.P,
      cx = cam.position.x,
      cy = cam.position.y,
      cz = cam.position.z,
      min = (s.dark ? 0.01 : o.small || 0.0029) * (Paint.lite ? 1.45 : 1) * (1 + Kit.eco * 0.7) * this.zoom * s.far,
      C = o.instanceColor,
      c = C && s.C.array;
    let w = 0;
    for (let i = 0; i < n; i++) {
      const j = i * 4,
        x = S[j],
        y = S[j + 1],
        z = S[j + 2],
        r = S[j + 3] * (s.dark ? 1.8 : 1),
        dx = x - cx,
        dy = y - cy,
        dz = z - cz;
      if (this.one ? w > 0 : r * r < min * min * (dx * dx + dy * dy + dz * dz)) continue;
      /* near — для настоящих теней: рядом с героем не убираем ничего */
      if (!this.one && !(this.near && dx * dx + dy * dy + dz * dz < this.near * this.near)) {
        let out = false;
        for (let k = 0; k < 20; k += 4)
          if (P[k] * x + P[k + 1] * y + P[k + 2] * z + P[k + 3] < -r - s.slack) {
            out = true;
            break;
          }
        if (out) continue;
      }
      const a = i * 16,
        b = w * 16;
      for (let k = 0; k < 16; k++) D[b + k] = A[a + k];
      if (c) {
        const e = i * 3,
          f = w * 3,
          q = C.array;
        c[f] = q[e];
        c[f + 1] = q[e + 1];
        c[f + 2] = q[e + 2];
      }
      for (const X of s.X) {
        const u = X[2].itemSize,
          q = X[2].array,
          t = X[1].array;
        for (let k = 0; k < u; k++) t[w * u + k] = q[i * u + k];
      }
      w++;
    }
    s.k = w;
    const up = (a) => {
      a.clearUpdateRanges();
      a.addUpdateRange(0, w * a.itemSize);
      a.needsUpdate = true;
    };
    if (w) {
      up(s.D);
      if (c) up(s.C);
      for (const X of s.X) up(X[1]);
    }
  },
  /* одна краска на разных вещах заставляет Three.js каждый раз заново проверять программу. Даём каждому виду вещей свою тень краски: числа общие, проверка одна */
  forms: 0,
  form(o) {
    const m = o.material;
    if (!m || Array.isArray(m)) return;
    const b = m.base || m,
      c = o.geometry.attributes.color,
      k =
        (o.isInstancedMesh ? 1 : 0) +
        (o.instanceColor ? 2 : 0) +
        (o.isSkinnedMesh ? 4 : 0) +
        (c && c.itemSize === 4 ? 8 : 0),
      F = b.forms || (b.forms = {});
    let v = F[k];
    if (!v) {
      v = b;
      for (const q in F) if (F[q] === b) v = null;
      if (!v) {
        v = Object.create(b);
        Object.defineProperty(v, 'id', { value: 1e6 + this.forms++ });
        v.uuid = THREE.MathUtils.generateUUID();
        v.base = b;
        v._listeners = {};
      }
      F[k] = v;
    }
    if (v !== m) o.material = v;
  },
  /* перед кадром: подменяем списки короткими */
  pre(scene, cam) {
    if (!this.on) return;
    if (this.scene !== scene || (this.age = (this.age || 0) + 1) % 20 === 1 || this.dirty) {
      this.scene = scene;
      this.dirty = false;
      this.all = [];
      this.solo = [];
      scene.traverse((o) => {
        if (o.isMesh) this.form(o);
        if (o.isInstancedMesh && !o.whole) this.all.push(o);
        /* отдельные вещи: если она меньше пары точек или её тень уже растаяла, не рисуем */
        else if (o.isMesh && !o.isInstancedMesh && (o.frustumCulled || o.renderOrder === 38) && !o.whole && o.geometry.attributes.position) {
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          this.solo.push(o);
        }
      });
    }
    /* чем быстрее летим, тем больше запас по краям и тем реже пересчёт */
    const go = this.was ? this.was.distanceTo(cam.position) : 0;
    (this.was || (this.was = new THREE.Vector3())).copy(cam.position);
    this.run = go > 40 ? 0 : mix(this.run || 0, go, 0.2);
    const slack = clamp(this.run * 26, 6, 60),
      far2 = slack * slack * 0.8,
      soon = slack * slack * 0.2;
    this.beat = (this.beat || 0) + 1;
    const w = this.wide;
    w.fov = cam.fov + 12;
    w.aspect = cam.aspect;
    w.near = cam.near;
    w.far = cam.far;
    w.updateProjectionMatrix();
    this.zoom = Math.tan((cam.fov * RAD) / 2) / 0.6;
    this.f.setFromProjectionMatrix(
      this.m.multiplyMatrices(w.projectionMatrix, this.m.copy(cam.matrixWorld).invert())
    );
    const P = this.P || (this.P = new Float32Array(20));
    let k = 0;
    for (let i = 0; i < 6; i++) {
      if (i === 4) continue;
      const q = this.f.planes[i];
      P[k++] = q.normal.x;
      P[k++] = q.normal.y;
      P[k++] = q.normal.z;
      P[k++] = q.constant;
    }
    const H = this.H || (this.H = []),
      c0 = this.c0 || (this.c0 = new THREE.Vector3()),
      lost = Paint.u.uFar.value.x * 1.2,
      tiny = 0.0034 * (1 + Kit.eco * 0.6) * (Paint.lite ? 1.45 : 1) * this.zoom;
    H.length = 0;
    for (const o of this.solo) {
      if (!o.visible) continue;
      const b = o.geometry.boundingSphere,
        d = c0.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position),
        r = b.radius * o.matrixWorld.getMaxScaleOnAxis();
      let off = r < tiny * d;
      if (!off && o.renderOrder === 38) {
        /* тень длиннее самой вещи, поэтому запас по краю большой */
        off = d - r > lost;
        for (let i = 0; i < 20 && !off; i += 4) off = P[i] * c0.x + P[i + 1] * c0.y + P[i + 2] * c0.z + P[i + 3] < -r * 2.6 - 20;
      }
      if (off) {
        o.visible = false;
        H.push(o);
      }
    }
    const L = this.L;
    L.length = 0;
    for (const o of this.all) {
      if (!o.visible || !o.count || o.instanceMatrix.count < 2) continue;
      let up = o.parent,
        show = true;
      while (up) {
        if (!up.visible) {
          show = false;
          break;
        }
        up = up.parent;
      }
      if (!show) continue;
      const E = o.matrixWorld.elements;
      if (E[0] !== 1 || E[5] !== 1 || E[12] || E[13] || E[14]) continue;
      const s = o.slim || this.setup(o),
        M = o.instanceMatrix;
      for (const X of s.X) X[2] = o.geometry.attributes[X[0]];
      if (o.instanceColor && !s.C) {
        s.C = s.mk(o.instanceColor);
        s.v = -1;
      }
      const v =
          M.version * 1e4 +
          (o.instanceColor ? o.instanceColor.version : 0) +
          s.X.reduce((a, X) => a + X[2].version, 0),
        fresh = v !== s.v || o.count !== s.n || M !== s.src || this.one !== s.one;
      if (fresh) {
        if (M !== s.src && s.src && M.count * 16 > s.D.array.length) {
          delete o.slim;
          continue;
        }
        this.measure(o, s);
        s.v = v;
        s.n = o.count;
        s.src = M;
        s.one = this.one;
      }
      /* стоячее пересчитываем, когда камера сдвинулась или повернулась */
      const gone = s.at.distanceToSquared(cam.position),
        turn = Math.abs(s.dir.dot(cam.quaternion)),
        mine = (this.beat + s.id) % 9 === 0;
      s.slack = slack;
      if (
        fresh ||
        gone > far2 ||
        turn < 0.99915 ||
        (mine && (gone > soon || turn < 0.9998)) ||
        s.fov !== cam.fov
      ) {
        this.take(o, s, cam);
        s.at.copy(cam.position);
        s.dir.copy(cam.quaternion);
        s.fov = cam.fov;
      }
      L.push([o, M, o.instanceColor, o.count, s.X.length ? s.X.map((X) => X[2]) : null]);
      if (!s.k) {
        o.visible = false;
        continue;
      }
      o.instanceMatrix = s.D;
      if (o.instanceColor) o.instanceColor = s.C;
      o.count = s.k;
      for (const X of s.X) o.geometry.attributes[X[0]] = X[1];
    }
  },
  post() {
    if (this.H) for (const o of this.H) o.visible = true;
    for (const [o, M, C, n, X] of this.L) {
      o.visible = true;
      o.instanceMatrix = M;
      if (C) o.instanceColor = C;
      o.count = n;
      if (X)
        o.slim.X.forEach((q, i) => {
          o.geometry.attributes[q[0]] = X[i];
        });
    }
    this.L.length = 0;
  }
};
