/* Sign-in page, variation 8: the recovery path in 3D. A patient walks from a chair, through parallel bars
   and over the stairs, to a park. Like the flat scenes, every picture depends only on the slide and the time,
   so it can be paused or shown still. Loaded only when the variation is opened. */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const { sin, cos, PI, min, max, floor, sqrt, abs } = Math;
const clamp = (v) => max(0, min(1, v)), mix = (a, b, k) => a + (b - a) * k, ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => ease((t - a) / (b - a));
const pop = (k) => { k = clamp(k); return k <= 0 ? 0 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; };
const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
const C = { coral: '#FF6F61', yellow: '#FFC93C', violet: '#8B6CF6', sky: '#38B6FF', mint: '#3DDBB0', pink: '#FF8FB8', orange: '#FF9A3D', white: '#F6F3FF', leaf: '#35C48D', skin: '#F4B78F', brown: '#C98A62', ink: '#2A2140', wood: '#B9774A' };
const D = 10; /* seconds on each stop */

/* What every 3D scene shares: the lights, simple rounded shapes, the people and the camera.
   span: how much of the scene, in height and width, must fit in the free space. */
export function kit(canvas, span = [4.3, 5.2], fov = 28) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 120);
  S.add(new T.HemisphereLight('#FFFFFF', '#6E62B8', 1.9));
  const sun = new T.DirectionalLight('#FFF1DC', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); S.add(sun, sun.target);
  const rim = new T.DirectionalLight('#8FA8FF', 1); rim.position.set(-6, 4, -8); S.add(rim);

  /* ---------- shapes ---------- */
  /* Each part of a scene can have its own set of materials, so it can be dimmed alone. */
  let mats = {}, extra = 0; const scope = (o) => { mats = o; return o; };
  const mat = (c, o) => o ? (mats['x' + extra++] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .5 }, o))) : (mats[c] = mats[c] || new T.MeshStandardMaterial({ color: c, roughness: .5 }));
  const mesh = (g, c, p, to, noShadow) => { const m = new T.Mesh(g, typeof c === 'string' ? mat(c) : c); if (p) m.position.set(...p); m.castShadow = m.receiveShadow = !noShadow; (to || S).add(m); return m; };
  const ball = (r, c, p, to, ns) => mesh(new T.SphereGeometry(r, 32, 24), c, p, to, ns);
  const box = (w, h, d, r, c, p, to) => {
    r = min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.absarc(x, y, .001, 0, PI / 2); s.absarc(-x, y, .001, PI / 2, PI); s.absarc(-x, -y, .001, PI, PI * 1.5); s.absarc(x, -y, .001, PI * 1.5, PI * 2);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 5, curveSegments: 3 }); g.translate(0, 0, -(d / 2 - r)); return mesh(g, c, p, to);
  };
  const rod = (a, b, r, c, to) => { const v = b.clone().sub(a), m = mesh(new T.CapsuleGeometry(r, v.length(), 8, 16), c, null, to); m.position.copy(a).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(UP, v.normalize()); return m; };
  const disc = (r, h, c, p, to, e = .08) => { const pts = [[0, 0], [r - e, 0]]; for (let i = 1; i <= 6; i++) pts.push([r - e + e * sin(i * PI / 12), -e + e * cos(i * PI / 12)]); pts.push([r, -h + e]); for (let i = 1; i <= 6; i++) pts.push([r - e + e * cos(i * PI / 12), -h + e - e * sin(i * PI / 12)]); pts.push([0, -h]); return mesh(new T.LatheGeometry(pts.reverse().map((q) => new T.Vector2(...q)), 56), c, p, to); };

  /* ---------- people ---------- */
  function person(o) {
    const G = new T.Group(); S.add(G);
    const cap = (r, l, c) => mesh(new T.CapsuleGeometry(r, l, 10, 20), c, null, G);
    const put = (m, a, b) => { const v = b.clone().sub(a); m.position.copy(a).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(UP, v.normalize()); };
    const body = cap(.2, .34, o.top), hips = ball(.205, o.legs, null, G), legs = [0, 1].map(() => [cap(.105, .4, o.legs), cap(.09, .38, o.legs), box(.34, .15, .2, .07, o.shoe, null, G)]);
    const arms = [0, 1].map(() => [cap(.08, .28, o.top), cap(.066, .25, o.skin), ball(.095, o.skin, null, G)]);
    const head = new T.Group(); G.add(head);
    ball(.31, o.skin, null, head); ball(.05, o.skin, [.3, -.03, 0], head);
    const hair = mesh(new T.SphereGeometry(.335, 36, 24, 0, PI * 2, 0, PI * .5), o.hair, [-.03, .03, 0], head); hair.rotation.z = .42;
    if (o.bun) ball(.14, o.hair, [-.26, .24, 0], head); else ball(.12, o.hair, [.12, .28, .04], head);
    [-1, 1].forEach((s) => { ball(.034, C.ink, [.275, .035, s * .11], head); ball(.05, C.pink, [.235, -.075, s * .175], head).scale.set(.5, .7, 1); ball(.06, o.skin, [-.02, -.02, s * .305], head); });
    const smile = mesh(new T.TorusGeometry(.07, .014, 8, 20, PI), C.ink, [.277, -.09, 0], head); smile.rotation.set(0, PI / 2, PI);
    const ik = (a, b, l1, l2, bend) => {
      const v = b.clone().sub(a), d = max(.05, min(v.length(), l1 + l2 - .002)); v.normalize(); const e = a.clone().addScaledVector(v, d), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - x * x));
      const n = bend.clone().addScaledVector(v, -bend.dot(v)); if (n.lengthSq() < 1e-6) n.copy(UP); return [a.clone().addScaledVector(v, x).addScaledVector(n.normalize(), h), e];
    };
    /* p: where the hips are, yaw, lean, feet [near, far], hands [near, far] */
    const pose = (p) => {
      const F = V(cos(p.yaw), 0, -sin(p.yaw)), Z = V(sin(p.yaw), 0, cos(p.yaw)), lean = p.lean || 0;
      const up = UP.clone().multiplyScalar(cos(lean)).addScaledVector(F, sin(lean)), off = (f, u, z) => p.hip.clone().addScaledVector(F, f).addScaledVector(up, u).addScaledVector(Z, z);
      hips.position.copy(p.hip); put(body, off(0, .06, 0), off(0, .52, 0));
      head.position.copy(off(.02 + lean * .1, .98, 0)); head.rotation.set(0, p.yaw + (p.look || 0), -(lean * .4 + (p.nod || 0)) + 0, 'YXZ');
      [1, -1].forEach((s, i) => {
        const h = off(0, -.02, s * .11), foot = p.feet[i], [k, a] = ik(h, foot.p.clone().addScaledVector(UP, .1), .4, .38, F);
        put(legs[i][0], h, k); put(legs[i][1], k, a); const sh = legs[i][2]; sh.position.copy(a).addScaledVector(F, .07).addScaledVector(UP, -.03); sh.rotation.set(0, p.yaw, foot.r || 0, 'YXZ');
        const S0 = off(0, .47, s * .235), H = p.hands[i], T0 = H.w ? H.w : off(H.f, H.u, s * H.z), [e, w] = ik(S0, T0, .29, .29, H.bend || F.clone().multiplyScalar(-1).addScaledVector(Z, s * .5).addScaledVector(UP, -.4));
        put(arms[i][0], S0, e); put(arms[i][1], e, w); arms[i][2].position.copy(w);
      });
    };
    pose.group = G; return pose;
  }
  const stand = (x, y, z, yaw, hands, o) => { const Z = V(sin(yaw), 0, cos(yaw)); return Object.assign({ hip: V(x, y + .845, z), yaw, feet: [1, -1].map((s) => ({ p: V(x, y, z).addScaledVector(Z, s * .13) })), hands }, o); };
  const REST = { f: .04, u: -.07, z: .3 };

  const tilt = { x: 0, y: 0 }, W = { w: 1, h: 1, k: 1 };
  /* Draws the scene looking at c, from an angle around it (a) and above it (e). */
  function shoot(c, a, e, zoom = 1) {
    a += tilt.x * .28; e += tilt.y * .12; const dist = W.h / (2 * Math.tan(cam.fov * PI / 360) * W.k * zoom);
    cam.position.set(c.x + sin(a) * cos(e) * dist, c.y + sin(e) * dist, c.z + cos(a) * cos(e) * dist); cam.lookAt(c);
    sun.position.set(c.x + 3.5, c.y + 8, c.z + 5.5); sun.target.position.copy(c); R.render(S, cam);
  }
  /* w, h: the whole panel. cx, cy: the middle of the free space. aw, ah: its size. */
  function size(w, h, cx, cy, aw, ah) {
    R.setPixelRatio(min(1.5, window.devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h); cam.updateProjectionMatrix();
    W.w = w; W.h = h; W.k = min(ah / span[0], aw / span[1]);
  }
  return { T, R, S, cam, sun, rim, C, V, UP, mat, scope, mesh, ball, box, rod, disc, person, stand, REST, shoot, size, tilt, clamp, mix, ease, seg, pop };
}

/* Variation 8: the recovery path. */
export function create(canvas) {
  const { S, mat, mesh, ball, box, rod, disc, person, stand, REST, shoot, size, tilt } = kit(canvas);
  /* ---------- the route ---------- */
  const ISL = [[0, 0, 0], [6.6, .5, -2], [13.2, 1.1, .3], [19.8, 1.7, -1.8]], RAD = 2.15;
  const way = []; ISL.forEach(([x, , z]) => [-1.9, -.9, 0, .9, 1.9].forEach((q) => way.push(V(x + q, 0, z))));
  const curve = new T.CatmullRomCurve3(way, false, 'centripetal'); curve.arcLengthDivisions = 1200; const LEN = curve.getLength();
  const at = (d) => curve.getPointAt(clamp(d / LEN)), dirAt = (d) => curve.getTangentAt(clamp(d / LEN));
  const mid = ISL.map(([x]) => { let a = 0, b = LEN; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (at(m).x < x) a = m; else b = m; } return a; });
  const stair = (q) => { q = abs(q); return q < .42 ? .48 : q < .76 ? .32 : q < 1.1 ? .16 : 0; };
  const floorAt = (d) => { for (let i = 0; i < 4; i++) { if (d <= mid[i] + 1.9) { if (i && d < mid[i] - 1.9) return mix(ISL[i - 1][1], ISL[i][1], ease((d - mid[i - 1] - 1.9) / (mid[i] - mid[i - 1] - 3.8))); return ISL[i][1] + (i === 2 ? stair(d - mid[2]) : 0); } } return ISL[3][1]; };
  const spot = (d) => { const p = at(d); p.y = floorAt(d); return p; };

  /* Distance walked by time: eased between keys without ever going backwards. */
  const K = [[0, mid[0] - .2], [3.6, mid[0] - .2], [10, mid[1] - 1.7], [16.2, mid[1] + 1.35], [20, mid[2] - 1.7], [26.4, mid[2] + 1.5], [30, mid[3] - 1.75], [33.4, mid[3] - .1], [41, mid[3] - .1]];
  const slope = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])), tan = K.map((_, i) => !i || i === K.length - 1 || slope[i - 1] * slope[i] <= 0 ? 0 : 2 * slope[i - 1] * slope[i] / (slope[i - 1] + slope[i]));
  const walked = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = clamp((t - K[i][0]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * tan[i] + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * tan[i + 1]; };

  const patient = person({ top: C.coral, legs: '#5461E8', shoe: C.yellow, skin: C.skin, hair: '#5A3327' });
  const nurse = person({ top: C.mint, legs: '#1FA58A', shoe: C.white, skin: C.brown, hair: C.ink, bun: 1 });
  const coach = person({ top: C.sky, legs: '#2C5FD0', shoe: C.white, skin: C.skin, hair: '#F0B048' });

  /* ---------- islands ---------- */
  const isles = ISL.map(([x, y, z], i) => {
    const g = new T.Group(); g.position.set(x, y, z); S.add(g);
    disc(RAD, .34, [C.pink, C.sky, C.violet, C.leaf][i], [0, 0, 0], g, .14);
    const under = []; for (let q = 0; q <= 14; q++) { const u = q / 14; under.push(new T.Vector2(max(.001, (RAD - .1) * cos(u * PI / 2) ** .7), -.28 - 1.15 * sin(u * PI / 2))); }
    mesh(new T.LatheGeometry(under.reverse(), 48), ['#D9568A', '#1E7FD0', '#5B3FCB', '#A8683F'][i], null, g); return g;
  });
  /* 1: a chair at home */
  { const g = isles[0]; disc(1.15, .05, C.white, [-.25, .05, .1], g, .02); disc(.92, .05, C.coral, [-.25, .065, .1], g, .02);
    const c = new T.Group(); c.position.set(-.7, 0, 0); g.add(c); box(.66, .13, .72, .06, C.yellow, [0, .5, 0], c); box(.13, .8, .72, .06, C.yellow, [-.32, .92, 0], c);
    [[-.25, -.27], [-.25, .27], [.23, -.27], [.23, .27]].forEach(([a, b]) => rod(V(a, .08, b), V(a, .42, b), .045, C.wood, c));
    mesh(new T.CylinderGeometry(.2, .15, .32, 28), C.violet, [-1.15, .17, -1.15], g); [[0, .78, 0, .24], [-.17, .6, .06, .18], [.17, .62, .04, .19], [.02, .56, .14, .17]].forEach(([a, b, d, r]) => ball(r, a ? C.leaf : C.mint, [-1.15 + a, b, -1.15 + d], g));
    rod(V(.95, .05, -1.35), V(.95, 1.75, -1.35), .035, C.white, g); disc(.22, .06, C.white, [.95, .07, -1.35], g, .03); mesh(new T.CylinderGeometry(.15, .3, .34, 32), mat(C.yellow, { emissive: C.orange, emissiveIntensity: .35 }), [.95, 1.86, -1.35], g); }
  /* 2: parallel bars */
  { const g = isles[1]; box(3, .07, 1.05, .03, C.violet, [0, .035, 0], g);
    [-.47, .47].forEach((z) => { rod(V(-1.25, .98, z), V(1.25, .98, z), .05, C.yellow, g); [-1, 1].forEach((x) => { rod(V(x, .05, z), V(x, .95, z), .045, C.white, g); disc(.15, .06, C.white, [x, .1, z], g, .03); }); });
    ball(.42, C.coral, [-1.15, .42, -1.15], g); const r = mesh(new T.TorusGeometry(.421, .02, 10, 48), C.white, [-1.15, .42, -1.15], g); r.rotation.set(.5, .4, 0);
    [[1.2, .95, .5, C.mint], [1.45, .72, .9, C.orange]].forEach(([x, z, a, c]) => { const d = new T.Group(); d.position.set(x, .13, z); d.rotation.y = a; g.add(d); rod(V(-.13, 0, 0), V(.13, 0, 0), .035, C.white, d); [-1, 1].forEach((s) => { const w = mesh(new T.CylinderGeometry(.13, .13, .11, 28), c, [s * .19, 0, 0], d); w.rotation.z = PI / 2; }); }); }
  /* 3: stairs */
  { const g = isles[2]; const col = [C.sky, C.mint, C.yellow, C.coral, C.pink];
    [[-.93, .16], [-.59, .32], [0, .48], [.59, .32], [.93, .16]].forEach(([x, h], i) => box(i === 2 ? .84 : .34, h, 1.15, .035, col[i], [x, h / 2, 0], g));
    const rail = [[-1.12, .95], [-.42, 1.4], [.42, 1.4], [1.12, .95]]; rail.forEach(([x, y], i) => { rod(V(x, abs(x) > 1 ? .05 : .5, -.5), V(x, y, -.5), .035, C.white, g); if (i) rod(V(rail[i - 1][0], rail[i - 1][1], -.5), V(x, y, -.5), .05, C.orange, g); });
    const h = new T.Group(); h.position.set(.2, 0, -1.42); g.add(h); box(1.15, .85, .6, .06, C.white, [0, .42, 0], h); const roof = mesh(new T.ConeGeometry(.92, .55, 4), C.coral, [0, 1.12, 0], h); roof.rotation.y = PI / 4; roof.scale.z = .75; box(.26, .5, .06, .025, C.sky, [-.22, .27, .31], h); box(.26, .24, .06, .025, C.yellow, [.24, .5, .31], h); }
  /* 4: the park */
  const bloom = []; let arch;
  { const g = isles[3]; const tree = (x, z, k, c) => { rod(V(x, 0, z), V(x, .7 * k, z), .075 * k, C.wood, g); [[0, 1.15, 0, .46], [-.27, .9, .05, .32], [.28, .92, .02, .33]].forEach(([a, b, d, r], i) => ball(r * k, i ? c : C.mint, [x + a * k, b * k, z + d * k], g)); };
    tree(-1.25, -1.05, 1.1, C.leaf); tree(1.4, -.85, .9, '#7BD957'); disc(1.95, .02, '#5FDDA6', [0, .012, 0], g, .005);
    box(.9, .08, .32, .035, C.orange, [.5, .4, -1.35], g); box(.9, .26, .07, .03, C.orange, [.5, .66, -1.5], g); [-.32, .32].forEach((x) => rod(V(.5 + x, .03, -1.35), V(.5 + x, .36, -1.35), .035, C.white, g));
    [[-1.2, .9, C.coral], [-.8, 1.35, C.yellow], [1.05, 1.15, C.violet], [1.5, .55, C.pink], [-1.6, .3, C.sky], [.55, 1.55, C.orange]].forEach(([x, z, c]) => { const f = new T.Group(); f.position.set(x, 0, z); g.add(f); rod(V(0, 0, 0), V(0, .2, 0), .016, '#1E9E6D', f); for (let i = 0; i < 5; i++) ball(.055, c, [cos(i * PI * .4) * .07, .26, sin(i * PI * .4) * .07], f); ball(.045, C.white, [0, .28, 0], f); bloom.push(f); });
    arch = new T.Group(); arch.position.set(-.75, -.25, -2.7); g.add(arch); [C.coral, C.orange, C.yellow, C.mint, C.sky, C.violet].forEach((c, i) => mesh(new T.TorusGeometry(2.75 - i * .17, .085, 14, 80, PI), c, null, arch));
    [-1, 1].forEach((s) => [[0, 0, .52], [-.5, -.06, .36], [.5, -.06, .38], [.1, .24, .36]].forEach(([a, b, r]) => ball(r, mat('#D9D3FF', { roughness: .9 }), [s * 2.32 + a, b, .1], arch))); }

  /* ---------- between the islands, and the sky ---------- */
  const stones = []; for (let i = 0; i < 3; i++) { const a = mid[i] + 2.3, b = mid[i + 1] - 2.3, m = Math.round((b - a) / .56); for (let q = 0; q <= m; q++) { const d = mix(a, b, q / m), p = spot(d), s = disc(.27, .16, [C.yellow, C.coral, C.mint, C.violet, C.sky, C.orange][(q + i * 2) % 6], [p.x, p.y, p.z], S, .06); stones.push({ s, d, y: p.y }); } }
  const float = []; const drift = (m, k) => { float.push({ m, y: m.position.y, k: k || 1, r: m.rotation.y }); return m; };
  [[-3.6, .9, -4.5], [3.5, 1.5, -6], [10.2, 2, -5.5], [16.4, 2.5, -6], [23.6, 2.4, -5], [7, -1.6, -5], [16.8, -1, -5]].forEach(([x, y, z], i) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(.8 + (i % 3) * .2); S.add(g); [[0, 0, .5], [-.55, -.1, .36], [.56, -.08, .4], [.15, .24, .38]].forEach(([a, b, r]) => ball(r, mat('#D9D3FF', { roughness: .9 }), [a, b, 0], g, true)); drift(g, .6); });
  [[-2.6, 1.7, -3, 0, C.violet], [3.3, 2.5, -3.6, 1, C.yellow], [3.4, -1.2, .6, 2, C.coral], [9.7, 3.1, -4.2, 0, C.pink], [9.9, -.7, .8, 1, C.mint], [16.4, 3.6, -3.8, 2, C.sky], [16.6, 0, 1, 0, C.orange], [22.7, 3.2, -3.4, 1, C.coral], [-2.4, -1.3, 1, 1, C.sky]].forEach(([x, y, z, k, c]) => drift(mesh(k === 0 ? new T.TorusGeometry(.24, .1, 18, 40) : k === 1 ? new T.SphereGeometry(.22, 28, 20) : new T.CapsuleGeometry(.13, .3, 10, 20), c, [x, y, z], S, true)));
  const stars = new Float32Array(240 * 3); for (let i = 0; i < 240; i++) { const r = (k) => { const v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v); }; stars.set([mix(-14, 36, r(1)), mix(-9, 13, r(2)), mix(-22, -11, r(3))], i * 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(stars, 3)); S.add(new T.Points(sg, new T.PointsMaterial({ color: '#B9C4FF', size: .07, transparent: true, opacity: .75 })));
  const bits = []; for (let i = 0; i < 46; i++) { const m = mesh(i % 2 ? new T.SphereGeometry(.05, 12, 10) : new T.BoxGeometry(.1, .1, .02), [C.coral, C.yellow, C.sky, C.pink, C.violet, C.white][i % 6], null, S, true); bits.push({ m, a: i * 2.4, v: 1.1 + (i * .37 % 1) * 1.3, h: 2.3 + (i * .61 % 1) * 1.3 }); }

  /* ---------- one picture ---------- */
  const STEP = .43;
  function pose(g) {
    const d = walked(g), v = (walked(g + .05) - walked(g - .05)) / .1, w = clamp(v / .3), sit = 1 - seg(g, 1.1, 3), cheer = seg(g, 34, 34.8), turn = seg(g, 33.2, 34.2);
    const p = spot(d), f = dirAt(d), yaw0 = Math.atan2(-f.z, f.x), yaw = mix(yaw0, -1.18, turn), hop = cheer * max(0, sin((g - 34.8) * PI * 1.25)) ** 1.5 * .26 * (g > 34.8 && g < 38 ? 1 : 0);
    const feet = [0, 1].map((i) => {
      const u = d / (2 * STEP) + i / 2, m = floor(u), fr = u - m, home = (m + .3 - i / 2) * 2 * STEP, sw = clamp((fr - .6) / .4), q = mix(d, home + ease(sw) * 2 * STEP, w);
      const pt = at(q), t = dirAt(q), ya = mix(Math.atan2(-t.z, t.x), yaw, turn), s = i ? -1 : 1, h0 = floorAt(home), h1 = floorAt(home + 2 * STEP);
      pt.y = mix(floorAt(d), sw > 0 ? mix(h0, h1, seg(sw, 0, .75)) + sin(PI * sw) * (.12 + abs(h1 - h0) * .5) : h0, w) + hop;
      pt.addScaledVector(V(sin(ya), 0, cos(ya)), s * .12); return { p: pt, r: w * (sw > 0 ? -.55 * sin(PI * min(1, sw * 1.5)) * (sw < .67 ? 1 : 0) + .25 * seg(sw, .6, 1) : 0) };
    });
    const hip = p.clone(); hip.y = min(feet[0].p.y, feet[1].p.y) * .5 + max(feet[0].p.y, feet[1].p.y) * .5 + .845 - .035 * w + .02 * w * cos(d / STEP * 2 * PI) - (hop ? .02 : 0);
    hip.y = min(hip.y, min(feet[0].p.y, feet[1].p.y) + .97); hip.y = mix(hip.y, .73, ease(sit)); hip.addScaledVector(f, -.46 * ease(sit));
    const ph = d / STEP * PI, arm = (s) => ({ f: s * sin(ph) * .26 * w + .05, u: -.05 + abs(sin(ph)) * .05 * w, z: .3 });
    let hands = [arm(-1), arm(1)];
    const blend = (h, i, to, k) => { if (k <= 0) return h; const Z = V(sin(yaw), 0, cos(yaw)), s = i ? -1 : 1, from = h.w || hip.clone().addScaledVector(f, h.f).addScaledVector(UP, h.u).addScaledVector(Z, s * h.z); return { w: from.clone().lerp(to, k) }; };
    if (sit > 0) hands[0] = blend(hands[0], 0, hip.clone().add(V(.3, .1, .14)), ease(sit));
    const hold = 1 - seg(g, 3.5, 4.3); hands[1] = blend(hands[1], 1, V(.2, 1.08, -.36), hold * seg(g, .2, 1.1) + 0);
    if (g > 9 && g < 19) { const q = d - mid[1], k = seg(q, -1.5, -1.15) * (1 - seg(q, 1.05, 1.4)); [0, 1].forEach((i) => { const u = d / .5 + i / 2, m = floor(u), fr = u - m, x = (m + .5 - i / 2) * .5 + .12 + seg(fr, .6, 1) * .5; hands[i] = blend(hands[i], i, V(ISL[1][0] + max(-1.2, min(1.2, x - mid[1])), ISL[1][1] + 1.06 + .1 * sin(PI * clamp((fr - .6) / .4)), ISL[1][2] + (i ? -.47 : .47)), k); }); }
    if (g > 19 && g < 29) { const q = d - mid[2] + .16, k = seg(q, -1.3, -1) * (1 - seg(q, 1.05, 1.35)), y = abs(q) < .42 ? 1.4 : mix(1.4, .95, clamp((abs(q) - .42) / .7)); hands[1] = blend(hands[1], 1, V(ISL[2][0] + q, ISL[2][1] + y + .07, ISL[2][2] - .47), k); }
    if (cheer > 0) hands = hands.map((h, i) => { const Z = V(sin(yaw), 0, cos(yaw)), s = i ? -1 : 1; return Object.assign(blend(h, i, hip.clone().addScaledVector(Z, s * (.46 + .07 * sin(g * 7 + i))).add(V(0, .93, 0)), cheer), { bend: Z.multiplyScalar(s) }); });
    patient({ hip, yaw, feet, hands, lean: .5 * sin(PI * clamp((g - 1.1) / 1.9)) + .05 * w + (g > 10 && g < 17 ? .05 : 0), look: turn ? 0 : -.35 * (1 - w * .4), nod: -.05 - .08 * cheer });
    return { p, d, g };
  }
  function render(s, t, still) {
    const g = s * D + t, A = pose(g), wave = (q) => .1 * sin(q * 6);
    nurse(stand(.72, .06, -.66, PI + .55, [{ w: V(.22, 1.05, -.36).lerp(V(.5, .85, -.36), seg(g, 3.6, 4.3)) }, g < 4 ? { w: V(.3, .98, -.5) } : { f: .12, u: .86 * seg(g, 4, 4.7), z: .42 + wave(g), bend: V(0, -1, 0) }].reverse(), { nod: .06, lean: .06 }));
    coach(stand(ISL[1][0] + .45, ISL[1][1], ISL[1][2] - 1.12, -PI / 2 + .35, g > 14.5 && g < 21 ? [{ f: .1, u: .84, z: .44 + wave(g), bend: V(0, -1, 0) }, REST] : [{ f: .28, u: .3 + .02 * sin(g * 9), z: .06 + .05 * abs(sin(g * 4)) }, { f: .28, u: .3, z: .06 + .05 * abs(sin(g * 4)) }], { look: .3 * cos(g * .5) }));
    stones.forEach((o) => { const k = pop((A.d - o.d + 2.3) / .9); o.s.visible = k > .01; o.s.scale.setScalar(max(.01, k)); o.s.position.y = o.y - (1 - min(1, k)) * .8 - .035 * max(0, 1 - abs(A.d - o.d) / .3); });
    float.forEach((o, i) => { o.m.position.y = o.y + .16 * sin(g * .7 * o.k + i * 1.7); o.m.rotation.y = o.r + (o.k === 1 ? g * .35 + i : 0); if (o.k === 1) o.m.rotation.x = .5 + g * .22; });
    const near = seg(A.d, mid[3] - 4.2, mid[3] - 1.6); arch.scale.setScalar(max(.01, pop(near))); bloom.forEach((f, i) => f.scale.setScalar(max(.01, 1.25 * pop((A.d - mid[3] + 2.6 - i * .22) / .8))));
    bits.forEach((b) => { const q = g - 34.4 - (b.a % .5), on = q > 0 && q < 3.4; b.m.visible = on; if (on) { const r = b.v * (1 - Math.exp(-q * 1.8)); b.m.position.set(ISL[3][0] + cos(b.a) * r * 1.3, ISL[3][1] + 1.4 + b.h * q - 1.9 * q * q * .75 + (q > 1.4 ? .35 * (q - 1.4) ** 2 : 0), ISL[3][2] + sin(b.a) * r * .7); b.m.rotation.set(q * 4 + b.a, q * 3, 0); b.m.scale.setScalar(1 - seg(q, 2.6, 3.4)); } });
    /* The camera looks at the island while something happens there, and travels with the patient in between. */
    const F = V(0, 0, 0); let tot = 0; ISL.forEach(([x, y, z], i) => { const q = max(0, 1 - abs(A.d - mid[i]) / 3.6) ** 2; F.addScaledVector(V(x, y, z), q); tot += q; }); const P0 = A.p.clone(); if (tot > 0) F.multiplyScalar(1 / tot); const c = P0.lerp(F, clamp(tot * 1.5) * .72); c.y += .72;
    shoot(c, .42 + .1 * sin(g * .22), .27 + .03 * sin(g * .31));
  }
  return { render, size, tilt };
}
