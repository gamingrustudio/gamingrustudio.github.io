/* Board 121.5 — crew.js: Crew — толпа с живыми движениями. Сетка человека одна, а кости для каждого кадра лежат в маленькой картинке:
   видеокарта сама ставит ноги и руки. Шаг считается от пройденного пути, поэтому ступни не скользят */
'use strict';

const Crew = {
  /* имя: кто, что делает, во сколько раз быстрее. sit — таз стоит в точке, still — движение по часам, даже если это ходьба */
  K: { n1: ['p1', 'fwalk'], n2: ['p2', 'walk'], n3: ['p4', 'fwalk'], n4: ['p6', 'walk'], n5: ['p7', 'stroll'], n6: ['p9', 'walk'], n7: ['p5', 'talk'], n8: ['p3', 'idle'], n9: ['a1', 'fwalk'], n10: ['a2', 'fwalk'], n11: ['a3', 'walk'], n12: ['a4', 'stroll'], n13: ['a5', 'walk'], n14: ['a6', 'walk'], n15: ['a7', 'fwalk'], n16: ['a8', 'walk'], n17: ['a3', 'talk'], n18: ['a2', 'phone'], n19: ['a5', 'photo'], k1: ['sp', 'run'], k2: ['sp', 'fast'], r1: ['p2', 'run'], r2: ['a5', 'run'], u1: ['p6', 'cheer'], u2: ['a1', 'fcheer'], h1: ['p7', 'photo'], h2: ['p4', 'text'], s1: ['p9', 'sit'], s2: ['p8', 'sit'], q1: ['po', 'docs'], q2: ['po', 'run'], t1: ['gr', 'walk'], runner: ['gr', 'run'], goback: ['gr', 'walk'], t2: ['gr', 'work'], d1: ['a2', 'dance'], d2: ['a6', 'dance2'], d3: ['p8', 'dance'], d4: ['p6', 'dance2'], c1: ['p2', 'clap'], w1: ['a4', 'wave'] },
  far: { value: 1e6 }, Q: {}, geos: {}, mats: {},
  /* повороты костей одного движения: массив чисел от −1 до 1 */
  quats(n) { return this.Q[n] || (this.Q[n] = Float32Array.from(new Int16Array(PeopleBox.bytes(ANIM[n].q)), (v) => v / 32767)); },
  /* картинка: строка — кадр, по три точки на кость */
  bones(av, an, sit) {
    const d = PEOPLE['c_' + av], A = ANIM[an], q = this.quats(an), B = d.b, m = B.length, T = new Float32Array(A.n * m * 3 * 4), D = B.map(() => new THREE.Quaternion()), P = B.map(() => new THREE.Vector3()), v = new THREE.Vector3(), M = new THREE.Matrix4(), hip = B[0][3];
    for (let f = 0; f < A.n; f++) for (let k = 0; k < m; k++) { const [, up, x, y, z] = B[k], o = (f * m + k) * 4, w = up ? B.findIndex((e) => e[0] === up) : -1; D[k].set(q[o], q[o + 1], q[o + 2], q[o + 3]); if (w < 0) P[k].set(x + A.h[f][0], sit ? 0.08 : hip * A.h[f][1], z + A.h[f][2]); else { const b = B[w]; v.set(x - b[2], y - b[3], z - b[4]).applyQuaternion(D[w]); P[k].copy(P[w]).add(v); D[k].premultiply(D[w]); } M.makeRotationFromQuaternion(D[k]); const e = M.elements, t = (f * m + k) * 12; v.set(x, y, z).applyQuaternion(D[k]); for (let r = 0; r < 3; r++) { T[t + r * 4] = e[r]; T[t + r * 4 + 1] = e[4 + r]; T[t + r * 4 + 2] = e[8 + r]; T[t + r * 4 + 3] = P[k].getComponent(r) - v.getComponent(r); } }
    const t = new THREE.DataTexture(T, m * 3, A.n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
  },
  geo(av) { if (this.geos[av]) return this.geos[av]; const g = PeopleBox.geo(PEOPLE['c_' + av]), j = g.attributes.skinIndex, w = g.attributes.skinWeight; g.setAttribute('aJ', j); g.setAttribute('aW', w); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return (this.geos[av] = g); },
  mat(k) {
    if (this.mats[k]) return this.mats[k]; const [av, an] = this.K[k], A = ANIM[an], base = PeopleBox.mat(PEOPLE['c_' + av].x), m = base.clone(); m.map = base.map; return (this.mats[k] = this.wear(m, this.bones(av, an, an === 'sit'), A, 'crew'));
  },
  /* одеть краску в движение: B — картинка с костями, A — кадры, длина, шаг. loop — движение по кругу, а не туда и обратно */
  wear(m, B, A, key) {
    const U = { tB: { value: B }, uA: { value: new THREE.Vector4(A.n, A.t, A.s || 0, A.s || A.loop ? 0 : 1) } };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, { uT: Paint.u.uT, uFade: this.far, tL: Paint.u.tL, uLit: Paint.u.uLit }); s.vertexShader = `uniform highp sampler2D tB; uniform vec4 uA; uniform float uT; attribute vec4 aJ; attribute vec4 aW; varying float vFar; varying vec2 vLt; mat4 bn(float j, int f) { int c = int(j + 0.5) * 3; vec4 a = texelFetch(tB, ivec2(c, f), 0), b = texelFetch(tB, ivec2(c + 1, f), 0), d = texelFetch(tB, ivec2(c + 2, f), 0); return mat4(a.x, b.x, d.x, 0.0, a.y, b.y, d.y, 0.0, a.z, b.z, d.z, 0.0, a.w, b.w, d.w, 1.0); }\n` + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        mat4 WM = modelMatrix * instanceMatrix; vec2 fw = WM[2].xz; vec3 at = WM[3].xyz; float sc = max(length(fw), 0.001), rn = fract(sin(dot(floor(at.xz * 3.0), vec2(12.98, 78.23))) * 43758.5), ph = uA.z > 0.0 ? dot(at.xz, fw / sc) / (uA.z * sc) : uT / uA.y + rn * 7.0; if (uA.w > 0.5) ph = 1.0 - abs(fract(ph * 0.5) * 2.0 - 1.0); else ph = fract(ph); float ff = ph * (uA.w > 0.5 ? uA.x - 1.0 : uA.x), f0 = floor(ff), kf = ff - f0; int i0 = int(f0) % int(uA.x), i1 = (i0 + 1) % int(uA.x); if (uA.w > 0.5) i1 = min(i0 + 1, int(uA.x) - 1);
        float w2 = aW.x + aW.y + 0.0001; mat4 SK = (bn(aJ.x, i0) * (1.0 - kf) + bn(aJ.x, i1) * kf) * (aW.x / w2); if (aW.y > 0.03) SK += (bn(aJ.y, i0) * (1.0 - kf) + bn(aJ.y, i1) * kf) * (aW.y / w2); else SK *= w2 / aW.x; objectNormal = mat3(SK) * objectNormal; vFar = length(at - cameraPosition); vLt = (at.xz - vec2(-4096.0, -4600.0)) / vec2(8192.0, 16384.0);`).replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = (SK * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = 'uniform float uFade; uniform float uLit; uniform sampler2D tL; varying vec2 vLt; varying float vFar;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (uLit > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.64, 0.30) * texture2D(tL, vLt).r * uLit * 2.2;').replace('#include <map_fragment>', '#include <map_fragment>\n { float a = 1.0 - smoothstep(uFade * 0.72, uFade, vFar); if (a < 0.999) { vec2 g = floor(mod(gl_FragCoord.xy, 4.0)); float b = fract((g.x * 5.0 + g.y * 7.0) / 16.0 + 0.03); if (b > a) discard; } }'); }; m.customProgramCacheKey = () => key; return m;
  },
  /* один человек с теми же движениями: его можно двигать как обычную вещь */
  one(k) { const q = this.mesh(k, 1); q.setMatrixAt(0, new THREE.Matrix4()); q.count = 1; return q; },
  /* набор одинаковых людей */
  mesh(k, n) { const own = this.K[k], q = own ? new THREE.InstancedMesh(this.geo(own[0]), this.mat(k), n) : new THREE.InstancedMesh(PeopleBox.geo(PEOPLE[k]), PeopleBox.mat(PEOPLE[k].x), n); q.count = 0; q.frustumCulled = false; q.renderOrder = 10; return q; }
};
