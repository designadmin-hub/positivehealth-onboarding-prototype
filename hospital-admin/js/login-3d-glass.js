/* Sign-in page, variation 11: a glass figure with the skeleton inside. The working joint lights up and an arc
   traces how far it has moved. */
const { figure, walking, knee, shoulder, floorOf, mix, clamp, ease, V, D } = await import('./login-figure.js' + new URL(import.meta.url).search);
const { sin, cos, PI, max, min, abs, acos } = Math;

export async function create(canvas, base) {
  const K = base.kit(canvas, [2.42, 1.7], 24), { T, R, S } = K; R.shadowMap.enabled = false; K.sun.intensity = 2.3; K.sun.color.set('#FFFFFF'); K.rim.color.set('#7FE8D8'); K.rim.intensity = 2.2; S.children.find((o) => o.isHemisphereLight).intensity = .9;
  const col = (h) => new T.Color(h), stage = new T.Group(); S.add(stage); const F = await figure(stage);

  const HOT = 3, hot = { value: Array.from({ length: HOT }, () => new T.Vector4(0, -9, 0, 0)) };
  const HOTS = `uniform vec4 hot[${HOT}]; float heat(vec3 p,float r){ float h=0.; for(int i=0;i<${HOT};i++){ vec3 q=p-hot[i].xyz; h+=hot[i].w*exp(-dot(q,q)/(r*r)); } return min(h,1.); }`;
  const bone = new T.MeshStandardMaterial({ color: '#F2F7F7', roughness: .45, metalness: 0 });
  bone.onBeforeCompile = (s) => { s.uniforms.hot = hot; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + HOTS).replace('#include <emissivemap_fragment>', 'float ht=heat(vW,.095); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.55,.16),ht); totalEmissiveRadiance+=vec3(1.,.42,.08)*ht*.75;'); };
  F.skin('bones', bone, 0);
  const VS = 'varying vec3 vW,vN;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz; vN=normalize(mat3(modelMatrix)*objectNormal); }';
  const veil = new T.ShaderMaterial({ colorWrite: false, vertexShader: VS, fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' });
  const glass = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: T.LessEqualDepth, uniforms: { hot }, vertexShader: VS, fragmentShader: `varying vec3 vW,vN; ${HOTS}
    float sp(vec3 n,vec3 v,vec3 l,float k){ return pow(max(dot(n,normalize(l+v)),0.),k); }
    void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vW); float nv=clamp(dot(n,v),0.,1.), f=pow(1.-nv,1.7), h=heat(vW,.15);
      float s=sp(n,v,normalize(vec3(.5,.9,.7)),70.)*.75+sp(n,v,normalize(vec3(-.9,.35,.35)),40.)*.4;
      vec3 c=mix(vec3(.06,.33,.38),vec3(.62,.97,.94),f); c=mix(c,vec3(.16,.86,.74),h*.75); c+=s;
      gl_FragColor=vec4(c,clamp(.22+.68*f+s*.7+h*(.10+.3*f),0.,.92));
      #include <colorspace_fragment>
    }` });
  ['muscles', 'connective', 'shell'].forEach((n) => { F.skin(n, veil, 1); }); ['muscles', 'connective', 'shell'].forEach((n) => { F.skin(n, glass, 2); });

  /* ---------- the arc ---------- */
  const N = 72, strip = (c, o, order) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3)); const ix = []; for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = order; stage.add(m); return m; };
  const fill = strip('#3FD9C2', .13, 5), full = strip('#BFEFE8', .3, 6), line = strip('#58EBD3', 1, 7), dot = new T.Mesh(new T.SphereGeometry(.0135, 24, 16), new T.MeshBasicMaterial({ color: '#FFC46B', depthTest: false, transparent: true })), pin = new T.Mesh(new T.SphereGeometry(.0095, 24, 16), new T.MeshBasicMaterial({ color: '#FFFFFF', depthTest: false, transparent: true })), arm = strip('#FFFFFF', .55, 7); dot.renderOrder = pin.renderOrder = 8; stage.add(dot, pin);
  const lay = (m, c, from, ax, a, b, r0, r1) => { const p = m.geometry.attributes.position, v = V(0, 0, 0); for (let i = 0; i <= N; i++) { v.copy(from).applyAxisAngle(ax, mix(a, b, i / N)); p.setXYZ(i * 2, c.x + v.x * r0, c.y + v.y * r0, c.z + v.z * r0); p.setXYZ(i * 2 + 1, c.x + v.x * r1, c.y + v.y * r1, c.z + v.z * r1); } p.needsUpdate = true; };
  /* c: the joint. from: the direction at zero. a: the angle now. lo, hi: the whole range. */
  function arc(c, from, ax, a, lo, hi, r, k) {
    from.normalize(); lay(fill, c, from, ax, 0, a, .02, r); lay(full, c, from, ax, lo, hi, r - .0016, r + .0016); lay(line, c, from, ax, 0, a, r - .0042, r + .0042); const d = from.clone().applyAxisAngle(ax, a); dot.position.copy(c).addScaledVector(d, r); pin.position.copy(c);
    const p = arm.geometry.attributes.position, s = d.clone().cross(ax).multiplyScalar(.0014); for (let i = 0; i <= N; i++) { const q = mix(.02, r, i / N); p.setXYZ(i * 2, c.x + d.x * q + s.x, c.y + d.y * q + s.y, c.z + d.z * q + s.z); p.setXYZ(i * 2 + 1, c.x + d.x * q - s.x, c.y + d.y * q - s.y, c.z + d.z * q - s.z); } p.needsUpdate = true;
    [[fill, .13], [full, .3], [line, 1], [arm, .5], [dot, 1], [pin, 1]].forEach(([m, o]) => { m.visible = k > .01; m.material.opacity = o * k; });
  }

  const ground = floorOf(stage, { color: '#5FD6C4', r: 1.02, grid: .17, alpha: .75, rings: 1 }); let tr = null;
  const AX = V(1, 0, 0), YAW = [1.12, .16, .92], turn = (s, t) => mix(YAW[(s + 2) % 3], YAW[s], ease(t / 1.1));
  const ang = (a, b) => acos(clamp(a.dot(b), -1, 1)), aim = (n, m) => F.by[m].wp.clone().sub(F.by[n].wp).normalize();
  function render(s, t) {
    const fn = [knee, shoulder, walking][s]; F.show(fn(t)); stage.rotation.y = turn(s, t); stage.updateMatrixWorld(true);
    const put = (i, j, w) => { const p = F.by[j].wp.clone(); if (j.startsWith('shin')) p.z += .01; stage.localToWorld(p); hot.value[i].set(p.x, p.y, p.z, w); }, breathe = .9 + .1 * sin(t * 2.4), on = ease((t - .3) / .9) * (1 - ease((t - 9.1) / .8));
    if (s === 0) {
      const th = aim('thigh_r', 'shin_r'), a = ang(th, aim('shin_r', 'foot_r')); put(0, 'shin_r', on * breathe); put(1, 'thigh_r', ease((t - 6) / .9) * (1 - ease((t - 8.8) / .9)) * .8); put(2, 'shin_r', 0); arc(F.by.shin_r.wp, th, AX, a, 0, 2.05, .34, on);
    } else if (s === 1) {
      const from = V(-.187, -.98, -.03).normalize(), d = aim('upper_arm_r', 'hand_r'), ax = V(0, 0, -1); from.z = 0; d.z = 0; d.normalize(); put(0, 'upper_arm_r', on * breathe); put(1, 'upper_arm_r', 0); put(2, 'upper_arm_r', 0); arc(F.by.upper_arm_r.wp, from, ax, ang(from.normalize(), d) * (d.x > .12 && d.y < 0 ? 0 : 1), 0, 2.92, .6, on);
    } else {
      const d = aim('thigh_r', 'shin_r'), a = d.z >= 0 ? -ang(V(0, -1, 0), d.setX(0).normalize()) : ang(V(0, -1, 0), d.setX(0).normalize()); const kn = (s) => clamp(ang(aim('thigh_' + s, 'shin_' + s), aim('shin_' + s, 'foot_' + s)) / .9); put(0, 'shin_r', on * (.25 + .75 * kn('r'))); put(1, 'shin_l', on * (.25 + .75 * kn('l'))); put(2, 'thigh_r', on * .7); arc(F.by.thigh_r.wp, V(0, -1, 0), AX, a, -.5, .22, .36, on);
      tr = tr || F.bake(walking, D, []); ground.d.value = tr.dist(t);
    }
    ground.t.value = t + s * D; /* Closer while the arms are down. */
    const near = ease(t / 1.1), up = s === 1 ? near : s === 2 ? 1 - near : 0; K.shoot(V(0, mix(.8, .97, up), 0), .05 * sin((s * D + t) * .21), .1 + .015 * sin(t * .3), mix(1.2, 1, up));
  }
  return { render, size: K.size, tilt: K.tilt };
}
