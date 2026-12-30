/* Sign-in page, variation 10: one glossy figure with glowing joints stretches, balances and walks,
   leaving ribbons of colour behind each movement. */
const { sin, cos, PI, max, min, floor, abs, sqrt } = Math;

export function create(canvas, base) {
  const K = base.kit(canvas, [2.72, 2.5], 26), { T, R, S, C, V, UP, mesh, ball, disc, shoot, clamp, mix, ease, seg } = K;
  const col = (h) => new T.Color(h), GLOW = '#FFC94D';

  /* A small studio of coloured lights for the glossy surfaces to reflect. */
  { const E = new T.Scene(); E.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: '#2B2A5E', side: T.BackSide })));
    [['#FFFFFF', 5, [4, 9, 6], [5, 3]], ['#FF7AB8', 3, [-9, 3, 4], [3, 7]], ['#5CC8FF', 3.2, [9, 2, -3], [3, 8]], ['#FFC46B', 2.4, [0, 4, -10], [8, 3]], ['#A98BFF', 2, [-3, -6, 7], [8, 3]]].forEach(([c, k, p, s]) => { const m = new T.Mesh(new T.PlaneGeometry(...s), new T.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); E.add(m); });
    const G = new T.PMREMGenerator(R); S.environment = G.fromScene(E, .03).texture; G.dispose(); }
  K.sun.intensity = 1.5;

  /* ---------- the body ---------- */
  const skin = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .2, metalness: .05, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .95 });
  /* A smooth form along Y from [position, half width, half depth, forward shift] rings, coloured from one end to the other. */
  function form(rings, c1, c2, N = 30, M = 32) {
    const pos = [], colr = [], idx = [], a = col(c1), b = col(c2), L = rings.length - 1, y0 = rings[0][0], y1 = rings[L][0];
    const get = (u, q) => { const i = min(L - 1, floor(u * L)), f = u * L - i, P = (j) => rings[max(0, min(L, j))][q] || 0, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3); };
    for (let i = 0; i <= N; i++) { const u = i / N, y = get(u, 0), w = max(.0005, get(u, 1)), d = max(.0005, get(u, 2)), s = get(u, 3), c = a.clone().lerp(b, clamp((y - y0) / (y1 - y0))); for (let j = 0; j < M; j++) { const v = j / M * PI * 2; pos.push(cos(v) * d + s, y, sin(v) * w); colr.push(c.r, c.g, c.b); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * M + j, q = i * M + (j + 1) % M; idx.push(p, p + M, q, q, p + M, q + M); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = new T.Mesh(G, skin); m.castShadow = m.receiveShadow = true; S.add(m); return m;
  }
  const B = new T.Matrix4(), put = (m, a, b, side) => { const y = b.clone().sub(a).normalize(), z = side.clone().addScaledVector(y, -side.dot(y)).normalize(), x = y.clone().cross(z); B.makeBasis(x, y, z); m.quaternion.setFromRotationMatrix(B); m.position.copy(a); };
  const TH = .45, SHN = .44, UA = .29, FA = .26, SP = .5;
  const cyan = '#19C8F0', blue = '#3D7BFF', vio = '#8152F5', mag = '#D53FE0', pink = '#FF4F93', coral = '#FF6B57', amber = '#FFAE1F', sun = '#FFD84A';
  const limb = (c1, c2, r) => form(r, c1, c2);
  const two = (f) => [f(), f()];
  const thigh = two(() => limb(vio, blue, [[-.05, 0, 0], [-.035, .06, .065], [.06, .087, .098], [.2, .08, .09, .008], [.34, .06, .066, .004], [.44, .05, .054], [.49, .03, .034], [.5, 0, 0]]));
  const shin = two(() => limb(blue, cyan, [[-.045, 0, 0], [-.03, .036, .04], [.03, .051, .054], [.12, .055, .062, -.014], [.24, .043, .047, -.008], [.36, .03, .034], [.44, .031, .036], [.475, 0, 0]]));
  const foot = two(() => limb(cyan, '#3BE8D0', [[-.075, 0, 0], [-.065, .025, .022], [-.03, .036, .034, .004], [.05, .037, .032, .008], [.13, .044, .022, -.002], [.18, .036, .015, -.008], [.2, 0, 0, -.01]]));
  const upper = two(() => limb(pink, coral, [[-.045, 0, 0], [-.03, .04, .042], [.03, .053, .056], [.12, .046, .05], [.22, .036, .038], [.29, .034, .035], [.32, 0, 0]]));
  const fore = two(() => limb(coral, amber, [[-.03, 0, 0], [-.015, .028, .028], [.05, .039, .04], [.13, .033, .034], [.22, .022, .024], [.265, .021, .024], [.28, 0, 0]]));
  const hand = two(() => limb(amber, sun, [[-.02, 0, 0], [-.01, .018, .015], [.04, .036, .016], [.09, .035, .014], [.14, .024, .011], [.175, .012, .008], [.185, 0, 0]]));
  const thumb = two(() => limb(amber, sun, [[-.01, 0, 0], [0, .01, .01], [.04, .011, .011], [.075, .008, .008], [.082, 0, 0]]));
  const pelvis = form([[-.13, 0, 0], [-.115, .05, .05], [-.05, .135, .1, -.012], [.03, .15, .103, -.01], [.11, .13, .092], [.17, .11, .08], [.2, 0, 0]], vio, mag), chest = form([[-.06, 0, 0], [-.045, .08, .06], [.02, .112, .082], [.12, .136, .098, .006], [.22, .158, .108, .008], [.3, .15, .092], [.355, .1, .066, -.006], [.39, .052, .05, -.006], [.4, 0, 0]], mag, pink);
  const neck = form([[-.03, 0, 0], [-.01, .046, .048], [.05, .041, .044], [.12, .044, .046], [.14, 0, 0]], pink, coral), head = form([[-.005, 0, 0, .03], [.006, .03, .034, .034], [.04, .058, .066, .022], [.1, .077, .092, .008], [.16, .08, .098, 0], [.215, .066, .08, -.004], [.245, .035, .044, -.006], [.255, 0, 0, -.006]], coral, sun);

  /* ---------- glowing joints ---------- */
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,240,190,.95)'); q.addColorStop(.25, 'rgba(255,205,120,.42)'); q.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = new T.MeshBasicMaterial({ color: GLOW, toneMapped: false }), joints = {};
  const joint = (k, r) => { const m = new T.Mesh(new T.SphereGeometry(r, 28, 20), glow), h = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .5 })); h.scale.setScalar(r * 6.5); S.add(m, h); joints[k] = [m, h, r]; };
  [['S', .062], ['E', .043], ['W', .03], ['H', .078], ['N', .06], ['A', .041]].forEach(([k, r]) => [0, 1].forEach((i) => joint(k + i, r)));

  /* ---------- poses ---------- */
  const STEP = .6, SPEED = 1.02, D = 10;
  const ik = (a, b, l1, l2, bend) => { const v = b.clone().sub(a), d = max(.05, min(v.length(), l1 + l2 - .0015)); v.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - x * x)), n = bend.clone().addScaledVector(v, -bend.dot(v)).normalize(); return [a.clone().addScaledVector(v, x).addScaledVector(n, h), a.clone().addScaledVector(v, d)]; };
  const keys = (t, L) => { for (let i = 1; i < L.length; i++) if (t < L[i][0]) return mix(L[i - 1][1], L[i][1], seg(t, L[i - 1][0], L[i][0])); return L[L.length - 1][1]; };
  const gone = (u) => u <= 0 ? 0 : u < 1 ? SPEED * u * u / 2 : SPEED * (u - .5);
  const walked = (t) => gone(t - .7) - gone(t - 8.2);
  const YAW = [-1.05, -.5, -.32];
  function pose(s, t) {
    const yaw = s ? mix(YAW[s - 1], YAW[s], seg(t, 0, .9))  : mix(YAW[2], YAW[0], seg(t, 0, .9)), F = V(cos(yaw), 0, -sin(yaw)), Z = V(sin(yaw), 0, cos(yaw)), o = {}, br = .012 * sin(t * 1.9);
    let lean = 0, bend = 0, hip = V(0, TH + SHN + .065, 0), feet = [], ab = [.14, .14], fl = [.05, .05], el = [.22, .22], back = 0, turn = 0;
    if (s === 0) { /* Arms up through the full range, then a long side bend each way. */
      const a = keys(t, [[.5, .14], [3, 2.98], [7.4, 2.98], [9.6, .14]]); ab = [a, a]; el = [mix(.22, .1, clamp(a)), mix(.22, .1, clamp(a))]; bend = keys(t, [[3, 0], [4.3, .46], [5.9, -.46], [7.2, 0]]); hip.addScaledVector(Z, bend * .16); hip.y += .02 * seg(t, 2.4, 3.2) * (1 - seg(t, 7, 8)) - .02;
    } else if (s === 1) { /* A forward balance on one leg. */
      back = keys(t, [[.7, 0], [3.4, 1], [7.1, 1], [9.4, 0]]); const wob = .02 * sin(t * 2.3) * back; lean = 1.16 * back + wob; ab = [mix(.14, 1.52, ease(back * 1.3)) + wob, mix(.14, 1.52, ease(back * 1.3)) - wob]; el = [mix(.22, .06, back), mix(.22, .06, back)]; hip.y -= .012 * sin(PI * back); hip.addScaledVector(Z, .075 * back).addScaledVector(F, -.05 * back);
    } else { lean = .05; }
    const w = s === 2 ? seg(t, .7, 1.7) * (1 - seg(t, 8.2, 9.2)) : 0, d = s === 2 ? walked(t) : 0;
    const f0 = (i) => { const q = i ? -1 : 1; if (s === 2) { const u = d / (2 * STEP) + i / 2 + .3, m = floor(u), fr = u - m, home = (m + .3 - i / 2 - .3) * 2 * STEP, sw = clamp((fr - .6) / .4), x = (home + ease(sw) * 2 * STEP - d) * w; return { p: F.clone().multiplyScalar(x).addScaledVector(Z, q * mix(.1, .065, w)).add(V(0, .065 + w * (sin(PI * sw) * .1 + .05 * seg(fr, .42, .6) * (1 - seg(sw, 0, .5))), 0)), r: w * (-.6 * seg(fr, .42, .62) * (1 - seg(sw, .25, .7)) + .32 * seg(sw, .65, 1) + .32 * (1 - seg(fr, 0, .1)) * (fr < .1 ? 1 : 0)) }; } return { p: Z.clone().multiplyScalar(q * (s ? mix(.1, .075, back) : .13)).add(V(0, .065, 0)), r: 0 }; };
    feet = [f0(0), f0(1)];
    if (s === 2) { hip.y -= w * (.045 - .018 * cos(d / STEP * 2 * PI)); ab = [.12, .12]; const p = d / STEP * PI; fl = [-.5 * cos(p) * w + .04, .5 * cos(p) * w + .04]; el = [.22 + .3 * w + .16 * w * -cos(p), .22 + .3 * w + .16 * w * cos(p)]; turn = .16 * cos(p) * w; }
    const up = UP.clone().multiplyScalar(cos(lean) * cos(bend)).addScaledVector(F, sin(lean)).addScaledVector(Z, sin(bend)).normalize();
    const mid = UP.clone().lerp(up, .55).normalize(), fr = F.clone().addScaledVector(up, -F.dot(up)).normalize(), sd = Z.clone().multiplyScalar(cos(turn)).addScaledVector(fr, sin(turn)); const sz = sd.addScaledVector(up, -sd.dot(up)).normalize(), fz = up.clone().cross(sz).normalize();
    o.hip = hip; o.waist = hip.clone().addScaledVector(mid, .15); o.neck = o.waist.clone().addScaledVector(up, .37 + br * .3); o.pz = Z; o.cz = sz; o.up = up;
    const lookUp = UP.clone().lerp(up, s === 1 ? .35 : .75).addScaledVector(F, s === 1 ? .55 * back : 0).normalize(); o.skull = o.neck.clone().addScaledVector(up.clone().lerp(lookUp, .5).normalize(), .1); o.crown = o.skull.clone().addScaledVector(lookUp, .2);
    [0, 1].forEach((i) => { const q = i ? -1 : 1, rise = clamp((ab[i] - 1.2) / 1.6);
      const Sh = o.waist.clone().addScaledVector(up, .295 + rise * .045 + br).addScaledVector(sz, q * (.185 - rise * .03)), arm = (a, f) => up.clone().multiplyScalar(-cos(a) * cos(f)).addScaledVector(fz, sin(f)).addScaledVector(sz, q * sin(a) * cos(f)).normalize();
      const E = Sh.clone().addScaledVector(arm(ab[i], fl[i]), UA), Wd = s === 0 ? arm(ab[i] + el[i] * mix(-.3, 1, rise), fl[i] + .1) : arm(ab[i], fl[i] + el[i]), Wr = E.clone().addScaledVector(Wd, FA); o['S' + i] = Sh; o['E' + i] = E; o['W' + i] = Wr; o['T' + i] = Wr.clone().addScaledVector(Wd, .17); o['af' + i] = fz;
      const H = hip.clone().addScaledVector(Z, q * .088).add(V(0, -.035, 0)); let k, a, toe;
      if (s === 1 && i === 1 && back > 0) { const g = mix(0, 1.62, back), dir = V(0, -cos(g), 0).addScaledVector(F, -sin(g)), kn = .5 * sin(PI * clamp(back)) , g2 = g + kn, d2 = V(0, -cos(g2), 0).addScaledVector(F, -sin(g2)); k = H.clone().addScaledVector(dir, TH); a = k.clone().addScaledVector(d2, SHN); const pt = seg(back, .15, .8); toe = F.clone().multiplyScalar(1 - pt).addScaledVector(d2, pt).normalize(); }
      else { [k, a] = ik(H, feet[i].p.clone().add(V(0, 0, 0)), TH, SHN, F); toe = F.clone().multiplyScalar(cos(feet[i].r)).add(V(0, sin(feet[i].r), 0)); }
      o['H' + i] = H; o['N' + i] = k; o['A' + i] = a; o['F' + i] = toe; });
    o.d = d; o.w = w; o.F = F; return o;
  }

  /* ---------- ribbons ---------- */
  const NR = 64, ribbons = [['T0', [sun, amber, pink], .13], ['T1', ['#3BE8D0', cyan, blue], .13], ['A0', [cyan, vio, mag], .1], ['A1', [pink, mag, vio], .1]].map(([k, c, wd]) => {
    const g = new T.BufferGeometry(), p = new Float32Array(NR * 6), q = new Float32Array(NR * 8), idx = []; for (let i = 0; i < NR - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(q, 4)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; S.add(m); return { k, c: c.map(col), wd, g, p, q };
  });
  const c0 = new T.Color();
  function trail(s, t, view) {
    const LONG = s === 2 ? 1.5 : 2.4, P = []; for (let i = 0; i < NR; i++) { const age = i / (NR - 1) * LONG, u = max(0, t - age), o = pose(s, u); P.push([o, age, t - age < 0 ? 0 : 1]); } const d = P[0][0].d, F = P[0][0].F;
    ribbons.forEach((r) => {
      const pts = P.map(([o, age]) => { const v = o[r.k].clone(); if (s === 2) v.addScaledVector(F, o.d - d); else v.addScaledVector(view, -.16 * age).add(V(0, r.k[0] === 'A' ? 0 : .035 * age, 0)); return v; }); let len = 0;
      for (let i = 0; i < NR; i++) { const a = pts[max(0, i - 1)], b = pts[min(NR - 1, i + 1)], tn = b.clone().sub(a), sp = tn.length(); if (i) len += pts[i].distanceTo(pts[i - 1]); const n = tn.cross(view); if (n.lengthSq() < 1e-9) n.set(0, 1, 0); n.normalize(); const u = i / (NR - 1), w = r.wd * sin(PI * min(1, u * 1.6 + .12) ** .8 * .98) ** .8 * .5 * clamp(sp * 40 + .15), e = n.multiplyScalar(w || 0); r.p.set([pts[i].x + e.x, pts[i].y + e.y, pts[i].z + e.z, pts[i].x - e.x, pts[i].y - e.y, pts[i].z - e.z], i * 6); const q = u * 2, z = min(1, floor(q)); c0.copy(r.c[z]).lerp(r.c[z + 1], q - z); const al = (1 - u) ** 1.1 * .85 * P[i][2] * clamp(len * 9); r.q.set([c0.r, c0.g, c0.b, al, c0.r, c0.g, c0.b, al], i * 8); }
      r.g.attributes.position.needsUpdate = r.g.attributes.color.needsUpdate = true;
    });
  }

  /* ---------- stage ---------- */
  const glossy = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .32, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .55 }, o));
  disc(.86, .12, glossy('#5B3FD6'), [0, 0, 0], S, .05); disc(1.02, .1, glossy('#2A9BE8'), [0, -.12, 0], S, .05); disc(1.18, .1, glossy('#FF5F8F'), [0, -.22, 0], S, .05);
  const rings = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(.97, 1, 72), new T.MeshBasicMaterial({ color: '#C9B8FF', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .006; S.add(m); return m; });
  const pads = [0, 1, 2, 3].map((i) => { const m = new T.Mesh(new T.CircleGeometry(.13, 32), new T.MeshBasicMaterial({ color: i % 2 ? '#5CE1FF' : '#FFD66B', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .009; S.add(m); return m; });
  const orbs = [[-1.1, 1.4, -.7, .13, coral], [1.15, 1.9, -.9, .1, cyan], [-1.2, .6, -.5, .075, sun], [1.2, .62, -.3, .12, vio], [1.3, 2.12, -1.2, .06, pink], [-1.3, 1.95, -1.2, .07, '#3BE8D0'], [-1.05, .3, .5, .05, blue]].map(([x, y, z, r, c]) => { const m = mesh(new T.SphereGeometry(r, 32, 24), glossy(c), [x, y, z], S, true); return { m, y }; });

  function render(s, t) {
    const o = pose(s, t), A = .32 + .1 * sin((s * D + t) * .25), view = V(sin(A), .15, cos(A)).normalize();
    put(pelvis, o.hip, o.waist, o.pz); put(chest, o.waist, o.neck, o.cz); put(neck, o.neck.clone().addScaledVector(o.up, -.02), o.skull, o.cz); put(head, o.skull, o.crown, o.cz);
    [0, 1].forEach((i) => { const q = i ? -1 : 1; put(thigh[i], o['H' + i], o['N' + i], o.pz); put(shin[i], o['N' + i], o['A' + i], o.pz); put(foot[i], o['A' + i].clone().add(V(0, 0, 0)).addScaledVector(UP, -.022), o['A' + i].clone().addScaledVector(o['F' + i], .2).addScaledVector(UP, -.022), o.pz); put(upper[i], o['S' + i], o['E' + i], o.cz); put(fore[i], o['E' + i], o['W' + i], o.cz); put(hand[i], o['W' + i], o['T' + i], o['af' + i]); const dv = o['T' + i].clone().sub(o['W' + i]).normalize(); put(thumb[i], o['W' + i].clone().addScaledVector(dv, .025).addScaledVector(o['af' + i], .022), o['W' + i].clone().addScaledVector(dv, .085).addScaledVector(o['af' + i], .062), o.cz); });
    const beat = 1 + .1 * sin(t * 3.2); Object.keys(joints).forEach((k) => { const [m, h, r] = joints[k]; m.position.copy(o[k]); h.position.copy(o[k]).addScaledVector(view, r); h.scale.setScalar(r * 6 * beat); });
    trail(s, t, view);
    rings.forEach((m, i) => { const q = (t * .22 + i / 3) % 1; m.scale.setScalar(.2 + q * .6); m.material.opacity = .5 * min(1, q * 5) * (1 - q); });
    pads.forEach((m, i) => { m.visible = s === 2 && o.w > .05; if (!m.visible) return; const n = floor(o.d / STEP) - 1 + ((i - (floor(o.d / STEP) - 1)) % 4 + 4) % 4, x = n * STEP - o.d; m.position.set(0, .009, 0).addScaledVector(o.F, x).addScaledVector(o.pz, (n % 2 ? -1 : 1) * .065); m.material.opacity = .75 * o.w * clamp((1 - abs(x)) * 3) * (x > .35 ? .35 : 1); });
    orbs.forEach((b, i) => { b.m.position.y = b.y + .07 * sin(t * .8 + i * 1.9); });
    shoot(V(0, .96, 0), A, .13 + .02 * sin(t * .3));
  }
  return { render, size: K.size, tilt: K.tilt };
}
