/* Sign-in page, variation 9: a toy hospital seen from above. Each discipline's room lights up and lifts in turn,
   then the rooms slide together around one patient. */
const { sin, cos, PI, max, min, abs } = Math;

export function create(canvas, base) {
  const K = base.kit(canvas, [7.7, 9.7], 18), { T, S, C, V, UP, mat, scope, mesh, ball, box, rod, disc, person, stand, REST, shoot, clamp, mix, seg, pop } = K;
  Object.assign(K.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  const P = .42, H = 1.02, SZ = 1.98, PALE = new T.Color('#F6E3CF');
  const adult = (o, to, x, z, y = 0) => { const f = person(o); to.add(f.group); f.group.scale.setScalar(P); f.group.position.set(x, y, z); return f; };
  /* Sitting on something of height h, facing yaw. */
  const sit = (yaw, h, hands, o) => { const F = V(cos(yaw), 0, -sin(yaw)), Z = V(sin(yaw), 0, cos(yaw)); return Object.assign({ hip: V(0, h + .2, 0), yaw, hands, feet: [1, -1].map((s) => ({ p: F.clone().multiplyScalar(.46).addScaledVector(Z, s * .13) })) }, o); };

  /* ---------- the grounds ---------- */
  scope({});
  box(8.3, .42, 6.2, .2, '#4FCB93', [0, -.21, .1]); box(7.9, .5, 5.8, .24, '#A8683F', [0, -.55, .1]);
  box(7.4, .04, .62, .02, '#8E86C9', [0, .02, 2.72]); for (let i = 0; i < 7; i++) box(.5, .02, .06, .009, C.white, [-3 + i, .05, 2.72]);
  const tree = (x, z, k, c) => { rod(V(x, 0, z), V(x, .5 * k, z), .05 * k, C.wood); [[0, .82, 0, .3], [-.17, .64, .04, .2], [.18, .66, .02, .21]].forEach(([a, b, d, r], i) => ball(r * k, i ? c : C.mint, [x + a * k, b * k, z + d * k])); };
  tree(-3.75, -2.3, 1.05, C.leaf); tree(3.75, -2.35, .9, '#7BD957'); tree(-3.75, 1.9, .75, '#7BD957'); tree(3.8, 1.8, .85, C.leaf); tree(-3.8, -.1, .7, C.leaf);
  const van = new T.Group(); S.add(van); box(.74, .36, .36, .07, C.white, [-.06, .32, 0], van); box(.3, .26, .35, .07, C.white, [.38, .26, 0], van); box(.05, .13, .27, .02, C.sky, [.515, .3, 0], van); box(1.02, .07, .37, .03, C.coral, [.04, .22, 0], van);
  box(.16, .05, .02, .009, C.coral, [-.1, .37, .185], van); box(.05, .16, .02, .009, C.coral, [-.1, .37, .185], van); const lamp = box(.1, .07, .2, .03, mat(C.sky, { emissive: C.sky, emissiveIntensity: 1 }), [.18, .53, 0], van);
  [[-.26, .19], [.32, .19], [-.26, -.19], [.32, -.19]].forEach(([x, z]) => { const w = mesh(new T.CylinderGeometry(.095, .095, .07, 20), C.ink, [x, .12, z], van); w.rotation.x = PI / 2; });

  /* ---------- labels ---------- */
  const label = (txt, to, y) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 640; c.height = 128; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const paint = () => { x.clearRect(0, 0, 640, 128); x.font = '700 50px "Plus Jakarta Sans", system-ui, sans-serif'; const w = x.measureText(txt).width + 72; x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(320 - w / 2, 14, w, 100, 50); x.fill(); x.fillStyle = '#1B1F3B'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 320, 67); map.needsUpdate = true; };
    paint(); if (document.fonts) document.fonts.load('700 50px "Plus Jakarta Sans"').then(paint, () => {});
    const m = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false })); m.renderOrder = 9; m.position.y = y; m.position.x = m.position.z = -.35; to.add(m); return m;
  };

  /* ---------- rooms ---------- */
  const room = (name, x, z, y, wall, wall2, floor) => {
    const g = new T.Group(), set = scope({}); S.add(g);
    box(SZ, y + .1, SZ, .05, wall2, [0, -(y + .1) / 2, 0], g); box(SZ - .16, .03, SZ - .16, .01, floor, [.03, .012, .03], g);
    box(SZ, H, .09, .035, wall, [0, H / 2, -SZ / 2 + .045], g); box(.09, H, SZ, .035, wall2, [-SZ / 2 + .045, H / 2, 0], g);
    box(.5, .4, .03, .012, C.white, [.45, .62, -SZ / 2 + .1], g); box(.42, .32, .03, .012, '#BFE9FF', [.45, .62, -SZ / 2 + .112], g);
    return { g, x, z, y, set, tag: label(name, g, 1.62) };
  };
  const nurse = (o) => Object.assign({ shoe: C.white, skin: C.brown, hair: C.ink, legs: '#2C5FD0', top: C.sky }, o), rooms = [];
  const add = (r, act) => { r.act = act; rooms.push(r); };
  const wave = (g, n) => ({ f: .1, u: .84, z: .44 + .1 * sin(g * 6 + n), bend: V(0, -1, 0) });

  { const r = room('Physiotherapy', -2.02, -1, .72, C.coral, '#E8534A', '#FFB9A8'), g = r.g;
    box(1.05, .05, .62, .02, C.violet, [.2, .05, .32], g); ball(.21, C.yellow, [-.58, .22, .62], g); const d = new T.Group(); d.position.set(.72, .1, -.45); d.rotation.y = .5; g.add(d); rod(V(-.12, 0, 0), V(.12, 0, 0), .025, C.white, d); [-1, 1].forEach((s) => { const w = mesh(new T.CylinderGeometry(.085, .085, .08, 20), C.mint, [s * .15, 0, 0], d); w.rotation.z = PI / 2; });
    box(.05, .62, .5, .02, C.wood, [-.86, .42, -.2], g); for (let i = 0; i < 4; i++) rod(V(-.8, .2 + i * .15, -.4), V(-.8, .2 + i * .15, 0), .018, C.yellow, g);
    const a = adult({ top: C.yellow, legs: '#5461E8', shoe: C.white, skin: C.skin, hair: '#8A4B2A' }, g, .25, .34, .07), b = adult(nurse({ top: C.mint, legs: '#1FA58A', bun: 1 }), g, -.38, -.1);
    add(r, (t, k) => { const u = (1 - cos(t * 2.6)) / 2 * k, q = mix(.15, 1.5, u), arm = { f: .02, u: .47 - .56 * cos(q * 1.75), z: .24 + .5 * abs(sin(q * 1.75)), bend: V(0, -1, 0) }; a(stand(0, 0, 0, -.95, [arm, arm])); b(stand(0, 0, 0, -.5, [k > .5 ? wave(t, 0) : REST, REST])); }); }
  { const r = room('Occupational therapy', 0, -1, .72, C.yellow, '#F0AE1E', '#FFDD8A'), g = r.g;
    box(.95, .06, .5, .025, C.white, [.12, .42, .2], g); [[-.28, .03], [.52, .03], [-.28, .37], [.52, .37]].forEach(([x, z]) => rod(V(x, .03, z), V(x, .4, z), .025, C.wood, g)); box(.62, .5, .24, .03, C.orange, [-.4, .25, -.78], g); [C.sky, C.coral, C.mint].forEach((c, i) => ball(.06, c, [-.58 + i * .18, .56, -.78], g));
    const blocks = [C.coral, C.sky, C.violet].map((c, i) => box(.15, .15, .15, .025, c, [0, 0, 0], g)); const a = adult({ top: C.violet, legs: '#3B3F9C', shoe: C.coral, skin: C.brown, hair: C.ink }, g, .12, -.22), b = adult(nurse({ top: C.pink, legs: '#C95A8A', skin: C.skin, hair: '#5A3327', bun: 1 }), g, -.62, .3);
    add(r, (t, k) => { const u = (t * .55) % 1, lift = sin(PI * clamp(u * 1.4)) * k, sl = seg(u, .1, .6) * k, x3 = mix(.4, .12, sl), y3 = mix(.53, .83, sl) + lift * .1 * (sl < 1 ? 1 : 0); blocks[0].position.set(.12, .53, .24); blocks[1].position.set(.12, .68, .24); blocks[2].position.set(x3, y3, .24);
      a(stand(0, 0, 0, -PI / 2, [{ w: V((x3 - .12) / P + .12, y3 / P + .06, .9) }, { w: V(-.25, 1.18, .72) }].reverse().reverse(), { lean: .12, nod: -.1 })); b(stand(0, 0, 0, .25, [REST, { f: .3, u: .4, z: .12 }], { nod: -.05 })); }); }
  { const r = room('Speech therapy', 2.02, -1, .72, C.sky, '#1F94DE', '#9EDBFF'), g = r.g;
    [[-.42, .2], [.5, .2]].forEach(([x, z], i) => { box(.36, .08, .36, .03, i ? C.coral : C.yellow, [x, .24, z], g); rod(V(x, .03, z), V(x, .22, z), .05, C.white, g); }); disc(.62, .03, C.white, [.04, .045, .25], g, .012);
    const bub = (c, x, y, s) => { const b = new T.Group(); b.position.set(x, y, .15); g.add(b); box(.5, .34, .14, .07, c, [0, .2, 0], b); const q = mesh(new T.ConeGeometry(.08, .17, 16), c, [s * .13, .01, 0], b); q.rotation.z = PI + s * .35; [-1, 0, 1].forEach((i) => ball(.034, c === C.white ? C.sky : C.white, [i * .12, .2, .075], b)); return b; }, b1 = bub(C.white, -.32, 1.02, -1), b2 = bub(C.coral, .5, 1.02, 1);
    const a = adult({ top: C.orange, legs: '#5461E8', shoe: C.white, skin: C.skin, hair: '#F0B048' }, g, -.42, .2), b = adult(nurse({ top: C.white, legs: '#5B3FCB' }), g, .5, .2);
    add(r, (t, k) => { const u = (t * .5) % 1, p1 = pop(clamp(u * 5)) * (1 - seg(u, .42, .5)) * k, p2 = pop(clamp((u - .5) * 5)) * (1 - seg(u, .92, 1)) * k; b1.scale.setScalar(max(.001, p1)); b2.scale.setScalar(max(.001, p2)); b1.visible = p1 > .01; b2.visible = p2 > .01;
      const say = (q) => [{ f: .34, u: .3 + .09 * sin(t * 7) * q, z: .22 }, { f: .3, u: .16, z: .2 }]; a(sit(-.25, .62, say(p1), { nod: .05 * sin(t * 8) * p1 })); b(sit(PI + .5, .62, say(p2), { nod: .05 * sin(t * 8) * p2 })); }); }
  { const r = room('Psychology', -2.02, 1, .1, C.violet, '#7253E3', '#C9BBFF'), g = r.g;
    box(1.02, .2, .44, .08, C.pink, [.02, .2, -.5], g); box(1.02, .36, .16, .07, C.pink, [.02, .42, -.72], g); [-.52, .56].forEach((x) => box(.14, .3, .46, .06, '#F56FA3', [x, .28, -.5], g)); disc(.5, .03, C.yellow, [.05, .045, .25], g, .012);
    rod(V(-.76, .03, .5), V(-.76, .72, .5), .02, C.white, g); mesh(new T.CylinderGeometry(.08, .15, .17, 24), mat(C.yellow, { emissive: C.orange, emissiveIntensity: .4 }), [-.76, .78, .5], g);
    box(.34, .24, .34, .06, C.mint, [.55, .15, .42], g); const shp = new T.Shape(); shp.moveTo(0, -.16); shp.bezierCurveTo(-.3, .04, -.17, .24, 0, .1); shp.bezierCurveTo(.17, .24, .3, .04, 0, -.16); const heart = mesh(new T.ExtrudeGeometry(shp, { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 5 }), C.coral, [-.12, 1.15, -.4], g);
    const a = adult({ top: C.mint, legs: '#3B3F9C', shoe: C.yellow, skin: C.brown, hair: '#5A3327' }, g, -.12, -.42), b = adult(nurse({ top: C.yellow, legs: '#B9774A', skin: C.skin, hair: C.ink, bun: 1 }), g, .55, .42);
    add(r, (t, k) => { heart.scale.setScalar(max(.001, pop(clamp(k * 1.2)) * (1 + .1 * sin(t * 5)))); heart.visible = k > .02; heart.position.y = 1.2 + .04 * sin(t * 2); heart.rotation.y = .6 + .3 * sin(t * 1.5); a(sit(-PI / 2 + .3, .6, [{ f: .3, u: .1, z: .12 }, { f: .3, u: .1 + .1 * abs(sin(t * 2)) * k, z: .14 }], { nod: .04 * sin(t * 3) })); b(sit(PI * .75, .58, [{ f: .34, u: .18, z: .1 }, { f: .34, u: .2 + .1 * sin(t * 3) * k, z: .12 }], { nod: -.05 + .05 * sin(t * 4) * k })); }); }
  { const r = room('Nutrition', 2.02, 1, .1, C.mint, '#22BD94', '#A5EBD6'), g = r.g;
    box(1.25, .46, .4, .04, C.white, [.08, .23, .22], g); box(1.33, .05, .48, .02, C.wood, [.08, .48, .22], g); [C.coral, C.yellow, C.sky].forEach((c, i) => box(.16, .2, .14, .03, c, [-.5 + i * .2, .8, -.83], g)); box(.72, .04, .2, .015, C.wood, [-.3, .68, -.82], g);
    const ap = new T.Group(); g.add(ap); const body = ball(.15, '#FF5A52', [0, 0, 0], ap); body.scale.set(1, .92, 1); rod(V(0, .1, 0), V(.02, .2, 0), .013, C.wood, ap); const lf = ball(.05, '#7BD957', [.07, .19, 0], ap); lf.scale.set(1.3, .5, .7);
    const car = mesh(new T.ConeGeometry(.065, .32, 18), C.orange, [.5, .57, .28], g); car.rotation.set(0, .5, PI / 2 + .1); ball(.06, '#35C48D', [.33, .58, .36], g); mesh(new T.SphereGeometry(.17, 26, 14, 0, PI * 2, PI / 2, PI / 2), mat(C.sky, { side: T.DoubleSide }), [-.32, .67, .22], g); [[-.38, .67, .2, C.leaf], [-.28, .68, .17, C.coral], [-.3, .68, .27, C.yellow]].forEach(([x, y, z, c]) => ball(.065, c, [x, y, z], g));
    const a = adult(nurse({ top: C.white, legs: '#1FA58A', skin: C.skin, hair: '#8A4B2A' }), g, .1, -.24);
    add(r, (t, k) => { const u = max(0, sin(t * 2.6)) * k; ap.position.set(.12, .65 + .34 * u, .27); ap.rotation.y = t * 2 * k; a(stand(0, 0, 0, -PI / 2, [{ w: V(.3, 1.25 + .2 * u, .78) }, { w: V(-.22, 1.25 + .2 * u, .78) }], { nod: .1 * u })); }); }

  /* ---------- the patient in the middle ---------- */
  scope({}); const yard = new T.Group(); yard.position.set(0, 0, 1); S.add(yard); disc(.86, .06, C.white, [0, .06, 0], yard, .02); disc(.66, .06, C.pink, [0, .075, 0], yard, .02);
  const patient = adult({ top: C.coral, legs: '#5461E8', shoe: C.yellow, skin: C.skin, hair: '#5A3327' }, yard, 0, 0, .08);
  const big = new T.Shape(); big.moveTo(0, -.3); big.bezierCurveTo(-.62, .1, -.34, .5, 0, .2); big.bezierCurveTo(.34, .5, .62, .1, 0, -.3);
  const heart = mesh(new T.ExtrudeGeometry(big, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 7, curveSegments: 20 }), mat(C.coral, { emissive: C.coral, emissiveIntensity: .25, roughness: .3 }), [0, 1.55, 1]); heart.geometry.center();
  const beads = []; for (let i = 0; i < 20; i++) beads.push(ball(.055, mat([C.coral, C.yellow, C.sky, C.violet, C.mint][i % 5], { emissive: [C.coral, C.yellow, C.sky, C.violet, C.mint][i % 5], emissiveIntensity: .6 }), null, S, true));
  const sky = [[-3.6, -1.7, 2.2], [3.2, 1.5, -4.6], [5, -1.2, -.5]].map(([x, y, z], i) => { const g = new T.Group(); g.position.set(x, y, z); S.add(g); [[0, 0, .42], [-.45, -.08, .3], [.46, -.07, .33], [.1, .2, .3]].forEach(([a, b, r]) => ball(r, mat('#D9D3FF', { roughness: .9 }), [a, b, 0], g, true)); return g; });

  const START = 1, EACH = 2.1, JOIN = START + 5 * EACH, c0 = new T.Color();
  function render(_, t) {
    const join = seg(t, JOIN, JOIN + 1.3), focus = V(.05, .2, .35); let zoom = 1 + .1 * join;
    rooms.forEach((r, i) => {
      const a = START + i * EACH, on = seg(t, a, a + .45), up = on * (1 - seg(t, a + EACH - .25, a + EACH + .25)), lit = on, gap = mix(1.17, 1, join), bump = .1 * sin(PI * clamp((t - JOIN - 1.1) / .45)) * (t > JOIN ? 1 : 0);
      r.g.position.set(r.x * gap, r.y + .42 * pop(up) + bump, r.z * gap + (gap - 1) * .2);
      if (r.lit !== lit) { r.lit = lit; Object.values(r.set).forEach((m) => { m.userData.c = m.userData.c || m.color.clone(); m.color.copy(m.userData.c).lerp(PALE, .72 * (1 - lit)); }); }
      const tag = max(up, join); r.tag.visible = tag > .02; r.tag.scale.set(2.3 * pop(tag) * mix(1.2, .98, join), .46 * pop(tag) * mix(1.2, .98, join), 1); r.tag.position.y = mix(1.62, 1.5, join); r.act(t, max(up, join) * lit);
      focus.x += r.x * .16 * up; focus.z += r.z * .1 * up; focus.y += (r.y ? .1 : -.05) * up; zoom += .1 * up;
    });
    const joy = seg(t, JOIN + 1.1, JOIN + 1.7), hop = joy * max(0, sin((t - JOIN - 1.7) * 4.2)) * .2 * (t > JOIN + 1.7 && t < JOIN + 4 ? 1 : 0), hi = (s) => ({ f: .03, u: mix(-.07, .93, joy), z: mix(.3, .5, joy) + .05 * sin(t * 7 + s) * joy, bend: V(0, -1, 0) });
    let look = 0; rooms.forEach((r, i) => { const a = START + i * EACH, k = seg(t, a, a + .5) * (1 - seg(t, a + EACH - .2, a + EACH + .3)); look += k * [1.05, .2, -.75, 1, -.9][i]; });
    const p = stand(0, hop, 0, -PI / 2 + .35, [hi(0), hi(1)], { look, nod: .06 }); patient(p);
    const hk = pop(seg(t, JOIN + 1, JOIN + 1.8)); heart.visible = hk > .01; heart.scale.setScalar(max(.001, hk * (1 + .07 * sin(t * 5)))); heart.position.set(0, 1.62 + .06 * sin(t * 2), 1); heart.rotation.y = .62 + .35 * sin(t * 1.3);
    beads.forEach((b, i) => { const r = rooms[i % 5], k = joy, q = (t * .55 + Math.floor(i / 5) / 4) % 1; b.visible = k > .02; const y0 = r.y + .5; b.position.set(mix(r.x, 0, q), mix(y0, 1.55, q) + .75 * sin(PI * q), mix(r.z, 1, q)); b.scale.setScalar(max(.01, k * min(1, q * 6, (1 - q) * 6))); });
    van.position.set(((t * .75 + 3) % 8.4) - 4.2, .03, 2.72); van.scale.setScalar(max(.01, min(1, (4.2 - abs(van.position.x)) * 2))); lamp.material.emissiveIntensity = .5 + 1.2 * abs(sin(t * 5));
    sky.forEach((g, i) => { g.position.y = [-1.7, 1.5, -1.2][i] + .12 * sin(t * .6 + i * 2); });
    shoot(focus, .56 + .06 * sin(t * .36), .66, zoom);
  }
  return { render, size: K.size, tilt: K.tilt };
}
