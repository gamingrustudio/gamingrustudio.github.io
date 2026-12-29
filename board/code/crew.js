/* Board 121.5 — crew.js: Crew — толпа с живыми движениями. Сетка человека одна, а кости для каждого кадра лежат в маленькой картинке:
   видеокарта сама ставит ноги и руки. Шаг считается от пройденного пути, поэтому ступни не скользят */
'use strict';

const Crew = {
  /* имя: кто, что делает, во сколько раз быстрее. sit — таз стоит в точке, still — движение по часам, даже если это ходьба */
  K: {
    n1: ['p1', 'fwalk'],
    n2: ['p2', 'walk'],
    n3: ['p4', 'fwalk'],
    n4: ['p6', 'walk'],
    n5: ['p7', 'stroll'],
    n6: ['p9', 'walk'],
    n7: ['p5', 'talk'],
    n8: ['p3', 'idle'],
    n9: ['a1', 'fwalk'],
    n10: ['a2', 'fwalk'],
    n11: ['a3', 'walk'],
    n12: ['a4', 'stroll'],
    n13: ['a5', 'walk'],
    n14: ['a6', 'walk'],
    n15: ['a7', 'fwalk'],
    n16: ['a8', 'walk'],
    n17: ['a3', 'talk'],
    n18: ['a2', 'phone'],
    n19: ['a5', 'photo'],
    k1: ['sp', 'run'],
    k2: ['sp', 'fast'],
    r1: ['p2', 'run'],
    r2: ['a5', 'run'],
    u1: ['p6', 'cheer'],
    u2: ['a1', 'fcheer'],
    h1: ['p7', 'photo'],
    h2: ['p4', 'text'],
    s1: ['p9', 'sit'],
    s2: ['p8', 'sit'],
    s3: ['p1', 'sit'],
    s4: ['p2', 'sit'],
    s5: ['p4', 'sit'],
    s6: ['p7', 'sit'],
    s7: ['a5', 'sit'],
    s8: ['a7', 'sit'],
    q1: ['po', 'docs'],
    q2: ['po', 'run'],
    t1: ['gr', 'walk'],
    runner: ['gr', 'run'],
    goback: ['gr', 'walk'],
    t2: ['gr', 'work'],
    d1: ['a2', 'dance'],
    d2: ['a6', 'dance2'],
    d3: ['p8', 'dance'],
    d4: ['p6', 'dance2'],
    c1: ['p2', 'clap'],
    w1: ['a4', 'wave']
  },
  far: { value: 1e6 },
  near: { value: 18 },
  none: { value: 0 },
  twins: [],
  Q: {},
  geos: {},
  mats: {},
  /* повороты костей одного движения: массив чисел от −1 до 1 */
  quats(n) {
    return (
      this.Q[n] ||
      (this.Q[n] = Float32Array.from(new Int16Array(PeopleBox.bytes(ANIM[n].q)), (v) => v / 32767))
    );
  },
  /* картинка: строка — кадр, по три точки на кость */
  bones(av, an, sit) {
    const d = PEOPLE['c_' + ((Family.K[av] || 0)[0] || av)],
      A = ANIM[an],
      q = this.quats(an),
      B = d.b,
      m = B.length,
      T = new Float32Array(A.n * m * 3 * 4),
      D = B.map(() => new THREE.Quaternion()),
      P = B.map(() => new THREE.Vector3()),
      v = new THREE.Vector3(),
      M = new THREE.Matrix4(),
      hip = B[0][3];
    for (let f = 0; f < A.n; f++)
      for (let k = 0; k < m; k++) {
        const [, up, x, y, z] = B[k],
          o = (f * m + k) * 4,
          w = up ? B.findIndex((e) => e[0] === up) : -1;
        D[k].set(q[o], q[o + 1], q[o + 2], q[o + 3]);
        if (w < 0) P[k].set(x + A.h[f][0], sit ? 0.08 : hip * A.h[f][1], z + A.h[f][2]);
        else {
          const b = B[w];
          v.set(x - b[2], y - b[3], z - b[4]).applyQuaternion(D[w]);
          P[k].copy(P[w]).add(v);
          D[k].premultiply(D[w]);
        }
        M.makeRotationFromQuaternion(D[k]);
        const e = M.elements,
          t = (f * m + k) * 12;
        v.set(x, y, z).applyQuaternion(D[k]);
        for (let r = 0; r < 3; r++) {
          T[t + r * 4] = e[r];
          T[t + r * 4 + 1] = e[4 + r];
          T[t + r * 4 + 2] = e[8 + r];
          T[t + r * 4 + 3] = P[k].getComponent(r) - v.getComponent(r);
        }
      }
    const t = new THREE.DataTexture(T, m * 3, A.n, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  },
  geo(av, fine) {
    const id = fine ? 'm_' + av : av;
    if (this.geos[id]) return this.geos[id];
    if (Family.K[av]) return (this.geos[id] = Family.geo(av, fine));
    const g = PeopleBox.geo(PEOPLE[fine ? id : 'c_' + av]),
      j = g.attributes.skinIndex,
      w = g.attributes.skinWeight;
    g.setAttribute('aJ', j);
    g.setAttribute('aW', w);
    g.deleteAttribute('skinIndex');
    g.deleteAttribute('skinWeight');
    return (this.geos[id] = g);
  },
  mat(k, fine) {
    const id = fine ? k + '+' : k;
    if (this.mats[id]) return this.mats[id];
    const [av, an] = this.K[k],
      A = ANIM[an],
      base = PeopleBox.mat(PEOPLE['c_' + ((Family.K[av] || 0)[0] || av)].x),
      m = base.clone(),
      B = this.B || (this.B = {});
    m.map = base.map;
    m.vertexColors = !!Family.K[av];
    return (this.mats[id] = this.wear(
      m,
      B[k] || (B[k] = this.bones(av, an, an === 'sit')),
      A,
      fine ? 'crewN' : 'crew'
    ));
  },
  /* одеть краску в движение: B — картинка с костями, A — кадры, длина, шаг. loop — движение по кругу, а не туда и обратно */
  wear(m, B, A, key) {
    const U = {
      tB: { value: B },
      uA: { value: new THREE.Vector4(A.n, A.t, A.s || 0, A.s || A.loop ? 0 : 1) }
    };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, {
        uT: Paint.u.uT,
        uFade: this.far,
        uNear: key === 'crew' || key === 'crewN' ? this.near : this.none,
        tL: Paint.u.tL,
        uLit: Paint.u.uLit
      });
      s.vertexShader =
        `uniform highp sampler2D tB; uniform vec4 uA; uniform float uNear; uniform float uT; attribute vec4 aJ; attribute vec4 aW; varying float vFar; varying vec2 vLt; mat4 bn(float j, int f) { int c = int(j + 0.5) * 3; vec4 a = texelFetch(tB, ivec2(c, f), 0), b = texelFetch(tB, ivec2(c + 1, f), 0), d = texelFetch(tB, ivec2(c + 2, f), 0); return mat4(a.x, b.x, d.x, 0.0, a.y, b.y, d.y, 0.0, a.z, b.z, d.z, 0.0, a.w, b.w, d.w, 1.0); }\n` +
        s.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
        mat4 WM = modelMatrix * instanceMatrix; vec2 fw = WM[2].xz; vec3 at = WM[3].xyz; float sc = max(length(fw), 0.001), rn = fract(sin(dot(floor(at.xz * 3.0), vec2(12.98, 78.23))) * 43758.5), ph = uA.z > 0.0 ? dot(at.xz, fw / sc) / (uA.z * sc) : uT / uA.y + rn * 7.0; if (uA.w > 0.5) ph = 1.0 - abs(fract(ph * 0.5) * 2.0 - 1.0); else ph = fract(ph); float ff = ph * (uA.w > 0.5 ? uA.x - 1.0 : uA.x), f0 = floor(ff), kf = ff - f0; int i0 = int(f0) % int(uA.x), i1 = (i0 + 1) % int(uA.x); if (uA.w > 0.5) i1 = min(i0 + 1, int(uA.x) - 1);
        float w2 = aW.x + aW.y + 0.0001; mat4 SK = (bn(aJ.x, i0) * (1.0 - kf) + bn(aJ.x, i1) * kf) * (aW.x / w2); if (aW.y > 0.03) SK += (bn(aJ.y, i0) * (1.0 - kf) + bn(aJ.y, i1) * kf) * (aW.y / w2); else SK *= w2 / aW.x; objectNormal = mat3(SK) * objectNormal; vFar = length(at - cameraPosition); if (${key === 'crewN' ? 'vFar >= uNear' : 'vFar < uNear'}) SK *= 0.0; vLt = (at.xz - vec2(-4096.0, -4600.0)) / vec2(8192.0, 16384.0);`
          )
          .replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n transformed = (SK * vec4(transformed, 1.0)).xyz;'
          );
      s.fragmentShader =
        'uniform float uFade; uniform float uLit; uniform sampler2D tL; varying vec2 vLt; varying float vFar;\n' +
        s.fragmentShader
          .replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n if (uLit > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.64, 0.30) * texture2D(tL, vLt).r * uLit * 2.2;'
          )
          .replace(
            '#include <map_fragment>',
            '#include <map_fragment>\n { float a = 1.0 - smoothstep(uFade * 0.72, uFade, vFar); if (a < 0.999) { vec2 g = floor(mod(gl_FragCoord.xy, 4.0)); float b = fract((g.x * 5.0 + g.y * 7.0) / 16.0 + 0.03); if (b > a) discard; } }'
          );
    };
    m.customProgramCacheKey = () => key;
    return m;
  },
  /* один человек с теми же движениями: его можно двигать как обычную вещь */
  one(k) {
    const q = this.mesh(k, 1);
    q.setMatrixAt(0, new THREE.Matrix4());
    q.count = 1;
    return q;
  },
  /* набор одинаковых людей */
  mesh(k, n) {
    const own = this.K[k],
      q = own
        ? new THREE.InstancedMesh(this.geo(own[0]), this.mat(k), n)
        : new THREE.InstancedMesh(PeopleBox.geo(PEOPLE[k]), PeopleBox.mat(PEOPLE[k].x), n);
    q.count = 0;
    q.frustumCulled = false;
    q.renderOrder = 10;
    if (own) this.twin(q, k);
    return q;
  },
  /* рядом с камерой вместо простой фигуры стоит подробная. Кого показать, решает видеокарта: и там и там одно и то же расстояние */
  twin(q, k) {
    const n = new THREE.InstancedMesh(this.geo(this.K[k][0], 1), this.mat(k, 1), 20);
    n.count = 0;
    n.visible = false;
    n.matrixAutoUpdate = false;
    n.whole = true;
    q.seat = this.K[k][1] === 'sit';
    n.frustumCulled = false;
    n.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    q.add(n);
    q.fine = n;
    this.twins.push(q);
  },
  /* каждый кадр: список ближних. me — герой пешком: люди сторонятся и не проходят сквозь него */
  /* тени людей рядом: мягкое пятно от ног в сторону от солнца. Все сразу за один вызов */
  dusk(c, me) {
    const w = app.walk,
      m =
        this.sh ||
        (this.sh = (() => {
          const g = new THREE.PlaneGeometry(1, 1);
          g.rotateX(-Math.PI / 2);
          g.translate(0, 0, 0.5);
          const M = Paint.shadow().clone();
          M.uniforms = { uK: Paint.u.uK };
          M.vertexShader =
            'varying vec2 q; varying float d; void main() { q = uv; vec4 w = instanceMatrix * vec4(position, 1.0); d = length(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }';
          M.fragmentShader =
            'uniform float uK; varying vec2 q; varying float d; void main() { float t = 1.0 - q.y, x = abs(q.x - 0.5) * 2.0, legs = mix(0.42, 1.0, smoothstep(0.05, 0.45, t)) * (1.0 - 0.45 * smoothstep(0.72, 0.80, t)), a = (1.0 - smoothstep(legs * 0.55, legs, x)) * (1.0 - smoothstep(0.86, 1.0, t)) * smoothstep(0.0, 0.03, t); if (a < 0.04) discard; gl_FragColor = vec4(0.012, 0.022, 0.045, uK * a * (1.0 - smoothstep(38.0, 58.0, d))); }';
          M.stencilWrite = true;
          const q = new THREE.InstancedMesh(g, M, 64);
          q.frustumCulled = false;
          q.whole = true;
          q.renderOrder = 38.5;
          return q;
        })()),
      S = app.world.scene,
      U = Paint.u.uSun.value,
      D = m.instanceMatrix.array;
    if (m.parent !== S) S.add(m);
    m.visible = Paint.u.uK.value > 0 && !app.view.room;
    if (!m.visible) return;
    const k = 1.72 / Math.max(0.35, U.y),
      L = Math.hypot(U.x, U.z) * k,
      dx = -U.x * k,
      dz = -U.z * k,
      l = L || 1;
    let n = 0;
    const put = (x, y, z, s) => {
      if (n >= 64) return;
      const b = n++ * 16,
        W = 0.62 * s;
      D[b] = (dz / l) * W;
      D[b + 1] = 0;
      D[b + 2] = (-dx / l) * W;
      D[b + 3] = 0;
      D[b + 4] = 0;
      D[b + 5] = 1;
      D[b + 6] = 0;
      D[b + 7] = 0;
      D[b + 8] = dx * s;
      D[b + 9] = 0;
      D[b + 10] = dz * s;
      D[b + 11] = 0;
      D[b + 12] = x;
      D[b + 13] = y + 0.02;
      D[b + 14] = z;
      D[b + 15] = 1;
    };
    if (w && w.on && w.place === 'out' && !w.ride && w.man.visible) put(w.x, w.air ? 0 : w.h || 0, w.z, 1);
    for (const q of this.twins) {
      if (!q.visible || !q.count || q.seat || q.parent !== S) continue;
      const A = q.instanceMatrix.array;
      for (let j = 0; j < q.count && n < 64; j++) {
        const a = j * 16,
          x = A[a + 12] - c.x,
          z = A[a + 14] - c.z;
        if (x * x + z * z > 3300) continue;
        put(A[a + 12], A[a + 13], A[a + 14], Math.hypot(A[a + 4], A[a + 5], A[a + 6]));
      }
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
  },
  step(c, me) {
    this.dusk(c, me);
    const R = (this.near.value = [18, 12, 8][Kit.eco] || 8),
      R2 = (R + 2) * (R + 2);
    for (let i = this.twins.length - 1; i >= 0; i--) {
      const q = this.twins[i],
        n = q.fine;
      if (!q.parent) {
        if (q.was) this.twins.splice(i, 1);
        continue;
      }
      q.was = 1;
      let w = 0;
      if (q.visible && q.count) {
        const A = q.instanceMatrix.array,
          D = n.instanceMatrix.array,
          E = q.matrixWorld.elements,
          C = q.instanceColor;
        if (C && !n.instanceColor) n.setColorAt(0, new THREE.Color(1, 1, 1));
        const own = E[0] !== 1 || E[12] || E[13] || E[14],
          sat = q.seat;
        for (let j = 0; j < q.count && w < 20; j++) {
          const a = j * 16;
          let x = A[a + 12],
            y = A[a + 13],
            z = A[a + 14];
          if (me && !own && !sat) {
            let X = x - me.x,
              Z = z - me.z,
              d = Math.hypot(X, Z);
            if (d < 1.15) {
              if (d < 0.02) {
                X = 1;
                Z = 0;
                d = 1;
              }
              const f = d < 0.62 ? 0.62 - d + 0.2 : (1.15 - d) * 0.37;
              const sx = -A[a + 10],
                sz = A[a + 8],
                s = X * sx + Z * sz < 0 ? -1 : 1;
              /* идущий обходит сбоку, стоящий отступает */ let ux = (X / d) * 0.45 + sx * s,
                uz = (Z / d) * 0.45 + sz * s;
              const l = Math.hypot(ux, uz) || 1;
              ux /= l;
              uz /= l;
              x += ux * f;
              z += uz * f;
              {
                const q2 = Math.hypot(x - me.x, z - me.z) || 1;
                if (q2 < 0.62) {
                  x = me.x + ((x - me.x) / q2) * 0.62;
                  z = me.z + ((z - me.z) / q2) * 0.62;
                }
              }
              A[a + 12] = x;
              A[a + 14] = z;
              q.instanceMatrix.needsUpdate = true;
            }
          }
          if (own) {
            const X = E[0] * x + E[4] * y + E[8] * z + E[12],
              Z = E[2] * x + E[6] * y + E[10] * z + E[14];
            y = E[1] * x + E[5] * y + E[9] * z + E[13];
            x = X;
            z = Z;
          }
          x -= c.x;
          y -= c.y;
          z -= c.z;
          if (x * x + y * y + z * z > R2) continue;
          const b = w * 16;
          for (let e = 0; e < 16; e++) D[b + e] = A[a + e];
          if (C) for (let e = 0; e < 3; e++) n.instanceColor.array[w * 3 + e] = C.array[j * 3 + e];
          w++;
        }
        if (w) {
          n.instanceMatrix.needsUpdate = true;
          if (C) n.instanceColor.needsUpdate = true;
        }
      }
      n.count = w;
      n.visible = w > 0;
      n.renderOrder = q.renderOrder;
    }
  }
};

Family.join();
