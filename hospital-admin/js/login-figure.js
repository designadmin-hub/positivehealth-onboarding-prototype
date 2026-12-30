/* The anatomical figure of variations 11 and 12: loads models/figure.bin (credit in models/CREDITS.txt), turns joint
   angles into a pose, and holds the movements. Angles are in degrees; a positive one does what its name says. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
const { sin, cos, PI, max, min, floor, abs, acos, asin } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const keys = (t, L) => { for (let i = 1; i < L.length; i++) if (t < L[i][0]) return mix(L[i - 1][1], L[i][1], ease((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };

/* ---------- the file ---------- */
let file;
const open = () => file = file || fetch(new URL('../models/figure.bin', import.meta.url)).then((r) => { if (!r.ok) throw new Error('figure ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then((b) => {
  const u = new Uint8Array(b), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))); let at = 4 + n;
  const take = (K, N, c) => { const s = K.BYTES_PER_ELEMENT * c, o = new Uint8Array(N * s); for (let q = 0; q < s; q++) for (let i = 0; i < N; i++) o[i * s + q] = u[at++]; return new K(o.buffer); };
  head.parts = head.parts.map(([name, N, M]) => {
    const p = take(Int16Array, N, 3), nor = take(Int8Array, N, 3), ji = take(Uint8Array, N, 4), w = take(Uint8Array, N, 4), z = take(Uint32Array, M, 1), pos = new Float32Array(N * 3), ix = new Uint32Array(M);
    for (let c = 0; c < 3; c++) { let l = 0; for (let i = 0; i < N; i++) { l += p[i * 3 + c]; pos[i * 3 + c] = l * head.scale; } }
    let l = 0; for (let i = 0; i < M; i++) { l += (z[i] >>> 1) ^ -(z[i] & 1); ix[i] = l; } return { name, N, pos, nor, ji, w, ix };
  }); return head;
});

/* ---------- joints ---------- */
const X = [1, 0, 0], NX = [-1, 0, 0], NZ = [0, 0, -1], Y = [0, 1, 0], SPINE = { flexion: X, side_bend: NZ, rotation: Y };
/* Axes of the right side; the left mirrors them. */
const DOF = {
  root: SPINE, pelvis: SPINE, spine_01: SPINE, spine_02: SPINE, spine_03: SPINE, spine_04: SPINE, spine_05: SPINE, neck_01: SPINE, neck_02: SPINE, head: SPINE,
  girdle: { lift: [-.5713, -.0852, -.8163] }, acromion: { turn: [-.6822, .712, .1662] },
  upper_arm: { horizontal: [0, 1, 0], flexion: NX, abduction: NZ, rotation: 'bone' }, forearm: { flexion: [-.985, .17, 0] }, radius: { supination: 'bone' }, hand: { flexion: [-.977, .182, .117] },
  thigh: { flexion: NX, abduction: NZ, rotation: 'bone' }, shin: { flexion: X }, foot: { dorsiflexion: NX }, toes: { extension: NX }, thumb_01: { flexion: Y }, thumb_02: { flexion: [.163, .372, .914] },
  index_01: { flexion: [-.93, .247, -.272] }, index_02: { flexion: [-.946, .053, -.32] }, index_03: { flexion: [-.99, -.067, -.121] }, middle_01: { flexion: [-.979, .043, -.2] }, middle_02: { flexion: [-.982, .006, -.189] }, middle_03: { flexion: [-.982, .002, -.188] },
  ring_01: { flexion: [-.991, -.053, -.121] }, ring_02: { flexion: [-.987, -.062, -.15] }, ring_03: { flexion: [-.981, -.093, -.169] }, little_01: { flexion: [-.987, -.153, -.05] }, little_02: { flexion: [-.979, -.203, -.005] }, little_03: { flexion: [-.99, -.138, -.003] },
};
const EASE = { upper_arm: 2, thigh: 2, radius: 2, forearm: 1, shin: 1 }, NEXT = { upper_arm: 'forearm', radius: 'hand', thigh: 'shin' };
/* Small joints that hold the muscles across the shoulder keep the direction of another joint. */
const KEEPS = { pectoral_inner: 'clavicle', pectoral_outer: 'clavicle', pectoral_upper: 'upper_arm_ease1', pectoral_middle: 'spine_05', pectoral_lower: 'spine_05', latissimus_arm: 'spine_05', teres_major_arm: 'scapula', coracoid: 'upper_arm_ease1', coracobrachialis_arm: 'upper_arm', biceps_arm: 'upper_arm_ease2', triceps_blade: 'upper_arm_ease2', triceps_arm: 'upper_arm_ease2', blade_angle: 'spine_05', blade_root: 'spine_05', blade_top: 'spine_05', trapezius_middle: 'spine_05', trapezius_outer: 'spine_05', trapezius_clavicle: 'spine_05' };

export async function figure(parent) {
  const F = await open(), J = F.joints.map(([name, up, x, y, z], i) => ({ name, up, i, off: V(x, y, z), rest: V(x, y, z), q: new T.Quaternion(), wq: new T.Quaternion(), wp: V(0, 0, 0) })), by = {};
  J.forEach((j) => { by[j.name] = j; if (j.up >= 0) j.rest.add(J[j.up].rest); });
  J.forEach((j) => {
    const m = /^(.*?)(?:_ease(\d))?(_[rl])?$/.exec(j.name), b = m[1], L = m[3] === '_l', side = m[3] || '';
    if (m[2]) { j.of = by[b + side]; j.share = +m[2] / (EASE[b] + 1); } else if (KEEPS[b]) j.keep = by[KEEPS[b] === 'spine_05' ? 'spine_05' : KEEPS[b] + side];
    else if (DOF[b]) j.dof = Object.entries(DOF[b]).map(([k, a]) => { const v = a === 'bone' ? by[NEXT[b] + side].rest.clone().sub(j.rest) : V(...a); if (a === 'bone' && b !== 'radius') v.negate(); v.normalize(); if (L) a === 'bone' ? v.negate() : v.set(v.x, -v.y, -v.z); return [k, v]; });
  });
  const q0 = new T.Quaternion(), q1 = new T.Quaternion(), I = new T.Quaternion(), v0 = V(0, 0, 0), D = PI / 180;
  const arms = ['_r', '_l'].map((s) => ({ a: by['upper_arm' + s], g: by['girdle' + s], c: by['acromion' + s], bone: by['forearm' + s].rest.clone().sub(by['upper_arm' + s].rest).normalize() }));
  const soles = ['_r', '_l'].map((s) => { const x = s === '_r' ? -1 : 1; return [['foot', .075, -.071, .02], ['foot', .1, -.071, .15], ['toes', .12, -.071, .215]].map(([j, a, b, c]) => { const k = by[j + s]; return { k, at: V(a * x, b, c).sub(k.rest) }; }); });

  /* Turns angles into joint rotations and places every joint. The lowest part of the feet stands on the floor. */
  function solve(p) {
    for (const j of J) { j.q.identity(); const a = p.a[j.name]; if (a && j.dof) for (const [k, ax] of j.dof) if (a[k]) j.q.multiply(q0.setFromAxisAngle(ax, a[k] * D)); }
    /* A raised arm takes the shoulder blade and the collarbone with it. */
    for (const { a, g, c, bone } of arms) { const d = v0.copy(bone).applyQuaternion(a.q), r = (x) => clamp((x - 30) * .36, 0, 55), t = r(acos(clamp(bone.dot(d), -1, 1)) / D) - 2 * r(asin(clamp(-d.z)) / D); g.q.setFromAxisAngle(g.dof[0][1], t * .6913 * D); c.q.setFromAxisAngle(c.dof[0][1], t * .8243 * D); a.q.premultiply(q0.copy(g.q).multiply(c.q).invert()); }
    for (const j of J) {
      if (j.of) j.q.slerpQuaternions(I, j.of.q, j.share);
      const u = J[j.up]; if (!u) { j.wq.copy(j.q); j.wp.copy(j.off); continue; }
      if (j.keep) { j.wq.copy(j.keep.wq); j.q.copy(q1.copy(u.wq).invert().multiply(j.wq)); } else j.wq.copy(u.wq).multiply(j.q);
      j.wp.copy(j.off).applyQuaternion(u.wq).add(u.wp);
    }
    const low = soles.map((L) => min(...L.map(({ k, at }) => v0.copy(at).applyQuaternion(k.wq).y + k.wp.y))), sh = V(0, -min(...low), 0);
    if (p.plant) { let n = 0; ['r', 'l'].forEach((s) => { if (p.plant.includes(s)) { const f = by['foot_' + s]; sh.x += f.rest.x - f.wp.x; sh.z += f.rest.z - f.wp.z; n++; } }); sh.x /= n; sh.z /= n; }
    if (p.at) sh.add(p.at); J.forEach((j) => j.wp.add(sh)); J[0].shift = sh; J.low = low; return J;
  }

  /* ---------- the skinned body ---------- */
  const bones = J.map((j) => { const b = new T.Bone(); b.position.copy(j.off); return b; }); J.forEach((j) => { if (j.up >= 0) bones[j.up].add(bones[j.i]); });
  const G = new T.Group(); G.add(bones[0]); parent.add(G); G.updateMatrixWorld(true); const skeleton = new T.Skeleton(bones), parts = {};
  F.parts.forEach((p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(p.nor, 3, true)); g.setAttribute('skinIndex', new T.BufferAttribute(p.ji, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(p.w, 4, true)); g.setIndex(new T.BufferAttribute(p.ix, 1)); parts[p.name] = { g, p }; });
  const skin = (name, mat, order = 0) => { const m = new T.SkinnedMesh(parts[name].g, mat); m.frustumCulled = false; m.renderOrder = order; G.add(m); m.bind(skeleton, new T.Matrix4()); return m; };
  function show(p) { solve(p); J.forEach((j) => bones[j.i].quaternion.copy(j.q)); bones[0].position.copy(J[0].wp); return J; }

  /* A movement sampled once: where the named joints are at each moment, and how far the walk has gone. */
  const RATE = 40; const bake = (fn, D, names) => { const n = D * RATE + 1, o = { d: new Float32Array(n) }; names.forEach((k) => { o[k] = []; }); let last = null; for (let i = 0; i < n; i++) { const p = fn(i / RATE); solve(p); names.forEach((k) => o[k].push(by[k].wp.clone())); const z = ['r', 'l'].map((s) => by['foot_' + s].wp.z), st = J.low[0] < J.low[1] ? 0 : 1; o.d[i] = i && p.walk ? o.d[i - 1] + max(0, last[st] - z[st]) : i ? o.d[i - 1] : 0; last = z; } const read = (L, t) => { const x = clamp(t * RATE, 0, n - 1.001), i = floor(x); return typeof L[i] === 'number' ? mix(L[i], L[i + 1], x - i) : L[i].clone().lerp(L[i + 1], x - i); }; return { at: (k, t) => read(o[k], t), dist: (t) => read(o.d, t) }; };
  return { T, G, J, by, parts, skeleton, skin, show, bake };
}

/* ---------- movements ---------- */
const FING = ['index', 'middle', 'ring', 'little'];
const relaxed = () => { const a = { spine_05: { flexion: 2 }, neck_01: { flexion: 2 } }; ['_r', '_l'].forEach((s) => { a['upper_arm' + s] = { abduction: -8, rotation: -38 }; a['forearm' + s] = { flexion: 12 }; a['radius' + s] = { supination: -45 }; a['thumb_01' + s] = { flexion: 8 }; FING.forEach((f, i) => { a[f + '_01' + s] = { flexion: 14 + i * 3 }; a[f + '_02' + s] = { flexion: 20 + i * 2 }; a[f + '_03' + s] = { flexion: 10 }; }); }); return a; };
const spine = (a, o, k = 1) => { for (let i = 1; i <= 5; i++) { const j = a['spine_0' + i] = Object.assign({}, a['spine_0' + i]); for (const n in o) j[n] = (j[n] || 0) + o[n] / 5 * k; } };
/* Joint angles through one walking cycle, from heel strike to heel strike. */
const cyc = (P) => { const n = P.length; return (u) => { u = (u - floor(u)); let i = n - 1; for (let k = 0; k < n; k++) if (P[k][0] <= u) i = k; const g = (k) => { const m = ((k % n) + n) % n; return [P[m][0] + floor(k / n), P[m][1]]; }, [x0, y0] = g(i - 1), [x1, y1] = g(i), [x2, y2] = g(i + 1), [x3, y3] = g(i + 2), h = x2 - x1, s = (u - x1) / h, m1 = (y2 - y0) / (x2 - x0) * h, m2 = (y3 - y1) / (x3 - x1) * h; return (2 * s ** 3 - 3 * s * s + 1) * y1 + (s ** 3 - 2 * s * s + s) * m1 + (3 * s * s - 2 * s ** 3) * y2 + (s ** 3 - s * s) * m2; }; };
const HIP = cyc([[0, 26], [.12, 22], [.3, 6], [.5, -11], [.6, -4], [.73, 17], [.86, 28]]), KNEE = cyc([[0, 4], [.13, 17], [.27, 9], [.4, 5], [.5, 13], [.61, 38], [.72, 60], [.84, 32], [.94, 5]]), ANK = cyc([[0, 1], [.07, -5], [.2, 3], [.42, 10], [.52, 3], [.62, -17], [.74, -3], [.87, 2]]), TOE = cyc([[0, 8], [.1, 0], [.4, 0], [.56, 28], [.64, 14], [.75, 4], [.9, 8]]);
export const CYCLE = 1.55, D = 10;
/* w: how much of a walk there is; ph: the point in the cycle. */
export function walk(ph, w) {
  const a = relaxed(), c = cos(ph * 2 * PI);
  [['_r', ph], ['_l', ph + .5]].forEach(([s, u]) => { a['thigh' + s] = { flexion: HIP(u) * w, abduction: -1.5 * w }; a['shin' + s] = { flexion: KNEE(u) * w }; a['foot' + s] = { dorsiflexion: ANK(u) * w }; a['toes' + s] = { extension: TOE(u) * w }; const sw = -cos((u + .02) * 2 * PI); a['upper_arm' + s] = { abduction: -8 + 2 * w, flexion: (4 + 21 * sw) * w, rotation: -38 }; a['forearm' + s] = { flexion: 12 + (14 + 12 * sw) * w }; });
  a.pelvis = { rotation: 4.5 * c * w, side_bend: 3 * sin((ph - .02) * 2 * PI) * w, flexion: 2 * w }; spine(a, { rotation: -10 * c, side_bend: -3 * sin((ph - .02) * 2 * PI), flexion: 2 }, w); a.neck_01 = { rotation: 4 * c * w, flexion: 2 };
  return { a, walk: w > .02, at: V(.018 * sin((ph + .02) * 2 * PI) * -w, 0, 0) };
}
const gone = (u) => u <= 0 ? 0 : u < 1.2 ? u * u / 2.4 : u - .6;
export const walking = (t) => walk((gone(t - .5) - gone(t - 8.4)) / CYCLE + .3, ease((t - .5) / 1.3) * (1 - ease((t - 8.3) / 1.4)));
export function knee(t) {
  const a = relaxed(), k = keys(t, [[.7, 0], [2.9, 112], [3.9, 112], [5.7, 0], [6.1, 0], [7.8, 92], [8.4, 92], [9.8, 0]]), h = keys(t, [[.7, 0], [2.9, 10], [3.9, 10], [5.7, 0], [6.1, 0], [7.8, 78], [8.4, 78], [9.8, 0]]), up = keys(t, [[.4, 0], [1.2, 1], [5, 1], [5.6, .6], [6.4, 1], [8.9, 1], [9.9, 0]]);
  a.thigh_r = { flexion: h }; a.shin_r = { flexion: k }; a.foot_r = { dorsiflexion: -14 * clamp(k / 60) }; a.pelvis = { side_bend: 2.5 * up }; spine(a, { side_bend: -3 * up, flexion: h * .06 }); a.thigh_l = { abduction: -2.5 * up };
  a.upper_arm_l = { abduction: -8 + 6 * up, flexion: h * .22, rotation: -38 }; a.upper_arm_r = { abduction: -8 + 8 * up, flexion: -h * .15, rotation: -38 }; return { a, plant: 'l', at: V(0, 0, 0) };
}
export function shoulder(t) {
  const a = relaxed(), u = keys(t, [[.7, 0], [4.1, 1], [5.6, 1], [9.2, 0]]), ab = mix(-8, 166, u);
  a.upper_arm_r = { abduction: ab, rotation: mix(-38, 28, clamp(u * 1.5)) }; a.forearm_r = { flexion: mix(12, 3, u) }; a.radius_r = { supination: mix(-45, 0, clamp(u * 1.5)) }; FING.forEach((f) => { ['_01_r', '_02_r', '_03_r'].forEach((s) => { a[f + s].flexion *= 1 - .75 * u; }); });
  spine(a, { side_bend: 7 * ease((u - .55) / .45), flexion: -5 * u }); a.neck_01 = { side_bend: -3 * u, rotation: -8 * u, flexion: 0 }; return { a, plant: 'rl' };
}
export function bend(t) {
  const a = relaxed(), u = keys(t, [[.5, 0], [2.8, 1], [7.4, 1], [9.6, 0]]), b = keys(t, [[2.8, 0], [4, 1], [4.3, 1], [5.9, -1], [6.2, -1], [7.4, 0]]);
  ['_r', '_l'].forEach((s) => { a['upper_arm' + s] = { abduction: mix(-8, 160, u), rotation: mix(-38, 25, clamp(u * 1.5)) }; a['forearm' + s] = { flexion: mix(12, 10, u) }; a['radius' + s] = { supination: mix(-45, 0, clamp(u * 1.5)) }; });
  spine(a, { side_bend: 34 * b, flexion: -6 * u }); a.neck_01 = { side_bend: 6 * b }; a.pelvis = { side_bend: -3 * b }; ['_r', '_l'].forEach((s, i) => { a['thigh' + s] = { abduction: 5 + (i ? -3 : 3) * -b }; }); return { a, plant: 'rl' };
}
export function squat(t) {
  const a = relaxed(), u = keys(t, [[.5, 0], [2.7, 1], [3.6, 1], [5.4, 0], [5.6, 0], [7.4, .8], [7.9, .8], [9.7, 0]]);
  ['_r', '_l'].forEach((s) => { a['thigh' + s] = { flexion: 98 * u, abduction: 3 + 9 * u, rotation: 6 }; a['shin' + s] = { flexion: 104 * u }; a['foot' + s] = { dorsiflexion: 24 * u }; a['upper_arm' + s] = { flexion: 84 * u, abduction: -8 * (1 - u), rotation: -38 }; });
  a.pelvis = { flexion: 28 * u }; spine(a, { flexion: 8 * u }); a.neck_01 = { flexion: -14 * u }; a.neck_02 = { flexion: -8 * u }; return { a, plant: 'rl' };
}

/* ---------- things both scenes use ---------- */
/* A floor of fine lines that fades out with distance and slides under a walk. */
export function floorOf(parent, o) {
  const m = new T.Mesh(new T.PlaneGeometry(5, 5), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { d: { value: 0 }, t: { value: 0 }, c: { value: new T.Color(o.color) }, r: { value: o.r }, g: { value: o.grid }, a: { value: o.alpha }, rings: { value: o.rings ? 1 : 0 } },
    vertexShader: 'varying vec2 p; void main(){ p=vec2(position.x,-position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float d,t,r,g,a,rings; uniform vec3 c; float ln(float x,float w){ float f=abs(fract(x-.5)-.5)/fwidth(x); return 1.-smoothstep(w-.5,w+.6,f); }
      void main(){ float l=length(p), fade=smoothstep(r,r*.15,l); float k=max(ln(p.x/g,.5),ln((p.y+d)/g,.5))*.55*fade; float e=ln(l/r*3.,.7)*step(l,r*1.02)*step(r*.2,l)*mix(.25,.9,smoothstep(r*.7,r,l)); float w=fract(t*.16)*r; float pulse=exp(-pow((l-w)/.035,2.))*(1.-w/r)*.5; k=mix(k,k*.6+e+pulse,rings)+.16*exp(-l*l*5.); gl_FragColor=vec4(c,k*a);
      #include <colorspace_fragment>
      }` })); m.material.extensions = { derivatives: true }; m.rotation.x = -PI / 2; m.position.y = .002; m.renderOrder = -5; parent.add(m); return m.material.uniforms;
}
export { mix, clamp, ease, V };
