/* Board 121.5 — slim.js: Slim — рисуем только то, что видно. Одинаковые вещи (дома, деревья, машины, люди) лежат большими списками.
   Перед каждым кадром из списка берём лишь те, что попали в окно и не меньше пары точек на экране. Сами списки не меняются */
'use strict';

const Slim = {
  L: [], on: true, one: false, f: new THREE.Frustum(), m: new THREE.Matrix4(), wide: new THREE.PerspectiveCamera(), q: new THREE.Quaternion(), p: new THREE.Vector3(), turn: 0,
  /* какие вещи копируются вместе с матрицей: цвет, стиль стен, краска */
  setup(o) {
    const g = o.geometry, X = []; for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) X.push(k); if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, M = o.instanceMatrix, n = M.count, mk = (a) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(a.array.length), a.itemSize); q.setUsage(THREE.DynamicDrawUsage); return q; };
    return (o.slim = { D: mk(M), C: null, X: X.map((k) => [k, mk(g.attributes[k]), null]), mk, v: -1, n: -1, S: new Float32Array(n * 4), at: new THREE.Vector3(1e9, 0, 0), dir: new THREE.Quaternion(0, 0, 0, 0), b, k: 0, src: null, dark: o.renderOrder === 8, pad: o.material.key === 'crew' || g.attributes.skinIndex || g.attributes.aJ ? 1.5 : 1.06, id: this.turn++ });
  },
  /* середина и размер каждой вещи */
  measure(o, s) { const A = o.instanceMatrix.array, S = s.S, c = s.b.center, r = s.b.radius * s.pad; for (let i = 0, n = Math.min(o.count, o.instanceMatrix.count); i < n; i++) { const k = i * 16, j = i * 4, a = A[k] * A[k] + A[k + 1] * A[k + 1] + A[k + 2] * A[k + 2], b = A[k + 4] * A[k + 4] + A[k + 5] * A[k + 5] + A[k + 6] * A[k + 6], d = A[k + 8] * A[k + 8] + A[k + 9] * A[k + 9] + A[k + 10] * A[k + 10]; S[j] = A[k] * c.x + A[k + 4] * c.y + A[k + 8] * c.z + A[k + 12]; S[j + 1] = A[k + 1] * c.x + A[k + 5] * c.y + A[k + 9] * c.z + A[k + 13]; S[j + 2] = A[k + 2] * c.x + A[k + 6] * c.y + A[k + 10] * c.z + A[k + 14]; S[j + 3] = Math.sqrt(Math.max(a, b, d)) * r; } },
  take(o, s, cam) {
    const n = Math.min(o.count, o.instanceMatrix.count), S = s.S, A = o.instanceMatrix.array, D = s.D.array, P = this.P, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, min = (s.dark ? 0.010 : o.small || 0.0024) * (1 + Kit.eco * 0.7) * this.zoom, C = o.instanceColor, c = C && s.C.array; let w = 0;
    for (let i = 0; i < n; i++) {
      const j = i * 4, x = S[j], y = S[j + 1], z = S[j + 2], r = S[j + 3] * (s.dark ? 1.8 : 1), dx = x - cx, dy = y - cy, dz = z - cz; if (this.one ? w > 0 : r * r < min * min * (dx * dx + dy * dy + dz * dz)) continue;
      if (!this.one) { let out = false; for (let k = 0; k < 20; k += 4) if (P[k] * x + P[k + 1] * y + P[k + 2] * z + P[k + 3] < -r - s.slack) { out = true; break; } if (out) continue; }
      const a = i * 16, b = w * 16; for (let k = 0; k < 16; k++) D[b + k] = A[a + k]; if (c) { const e = i * 3, f = w * 3, q = C.array; c[f] = q[e]; c[f + 1] = q[e + 1]; c[f + 2] = q[e + 2]; } for (const X of s.X) { const u = X[2].itemSize, q = X[2].array, t = X[1].array; for (let k = 0; k < u; k++) t[w * u + k] = q[i * u + k]; } w++;
    }
    s.k = w; const up = (a) => { a.clearUpdateRanges(); a.addUpdateRange(0, w * a.itemSize); a.needsUpdate = true; }; if (w) { up(s.D); if (c) up(s.C); for (const X of s.X) up(X[1]); }
  },
  /* перед кадром: подменяем списки короткими */
  pre(scene, cam) {
    if (!this.on) return; if (this.scene !== scene || (this.age = (this.age || 0) + 1) % 20 === 1 || this.dirty) { this.scene = scene; this.dirty = false; this.all = []; scene.traverse((o) => { if (o.isInstancedMesh && !o.whole) this.all.push(o); }); }
    const w = this.wide; w.fov = cam.fov + 5; w.aspect = cam.aspect; w.near = cam.near; w.far = cam.far; w.updateProjectionMatrix(); this.zoom = Math.tan(cam.fov * RAD / 2) / 0.6; this.f.setFromProjectionMatrix(this.m.multiplyMatrices(w.projectionMatrix, this.m.copy(cam.matrixWorld).invert())); const P = this.P || (this.P = new Float32Array(20)); let k = 0; for (let i = 0; i < 6; i++) { if (i === 4) continue; const q = this.f.planes[i]; P[k++] = q.normal.x; P[k++] = q.normal.y; P[k++] = q.normal.z; P[k++] = q.constant; }
    const L = this.L; L.length = 0; for (const o of this.all) {
      if (!o.visible || !o.count || o.instanceMatrix.count < 2) continue; let up = o.parent, show = true; while (up) { if (!up.visible) { show = false; break; } up = up.parent; } if (!show) continue; const E = o.matrixWorld.elements; if (E[0] !== 1 || E[5] !== 1 || E[12] || E[13] || E[14]) continue; const s = o.slim || this.setup(o), M = o.instanceMatrix; for (const X of s.X) X[2] = o.geometry.attributes[X[0]]; if (o.instanceColor && !s.C) { s.C = s.mk(o.instanceColor); s.v = -1; }
      const v = M.version * 1e4 + (o.instanceColor ? o.instanceColor.version : 0) + s.X.reduce((a, X) => a + X[2].version, 0), fresh = v !== s.v || o.count !== s.n || M !== s.src || this.one !== s.one; if (fresh) { if (M !== s.src && s.src && M.count * 16 > s.D.array.length) { delete o.slim; continue; } this.measure(o, s); s.v = v; s.n = o.count; s.src = M; s.one = this.one; }
      /* стоячее пересчитываем, когда камера сдвинулась или повернулась */
      s.slack = 6; if (fresh || s.at.distanceToSquared(cam.position) > 25 || Math.abs(s.dir.dot(cam.quaternion)) < 0.99985 || s.fov !== cam.fov) { this.take(o, s, cam); s.at.copy(cam.position); s.dir.copy(cam.quaternion); s.fov = cam.fov; }
      L.push([o, M, o.instanceColor, o.count, s.X.length ? s.X.map((X) => X[2]) : null]); if (!s.k) { o.visible = false; continue; } o.instanceMatrix = s.D; if (o.instanceColor) o.instanceColor = s.C; o.count = s.k; for (const X of s.X) o.geometry.attributes[X[0]] = X[1];
    }
  },
  post() { for (const [o, M, C, n, X] of this.L) { o.visible = true; o.instanceMatrix = M; if (C) o.instanceColor = C; o.count = n; if (X) o.slim.X.forEach((q, i) => { o.geometry.attributes[q[0]] = X[i]; }); } this.L.length = 0; }
};
