/* Sign-in page, variation 12: a figure of fine points of light, moving like a recording from a gait lab,
   with markers on the joints and the path of the hands and feet behind it. */
const { figure, walking, bend, squat, floorOf, mix, clamp, ease, V, D } = await import('./login-figure.js' + new URL(import.meta.url).search);
const { sin, cos, PI, max, min, sqrt, floor } = Math;

export async function create(canvas, base) {
  const K = base.kit(canvas, [2.42, 1.7], 24), { T, R, S } = K; R.shadowMap.enabled = false;
  K.cam.position.set(0, 1, 8); const stage = new T.Group(); S.add(stage); const F = await figure(stage); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* Points spread evenly over the body. */
  function scatter(names, n) {
    const L = []; let sum = 0; names.forEach((k) => { const { pos, ix } = F.parts[k].p; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]; sum += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); L.push([sum, k, i]); } });
    const p = new Float32Array(n * 3), q = new Float32Array(n * 3), ji = new Uint8Array(n * 4), w = new Uint8Array(n * 4), r = new Float32Array(n * 2); let at = 0;
    for (let i = 0; i < n; i++) { const x = (i + rnd()) / n * sum; while (L[at][0] < x && at < L.length - 1) at++; const g = F.parts[L[at][1]].p, t = [0, 1, 2].map((e) => g.ix[L[at][2] + e]); let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const W = [1 - a - b, a, b], m = t[W.indexOf(max(...W))]; for (let c = 0; c < 3; c++) { p[i * 3 + c] = W[0] * g.pos[t[0] * 3 + c] + W[1] * g.pos[t[1] * 3 + c] + W[2] * g.pos[t[2] * 3 + c]; q[i * 3 + c] = g.nor[m * 3 + c] / 127; } for (let c = 0; c < 4; c++) { ji[i * 4 + c] = g.ji[m * 4 + c]; w[i * 4 + c] = g.w[m * 4 + c]; } r[i * 2] = rnd(); r[i * 2 + 1] = rnd(); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('normal', new T.BufferAttribute(q, 3)); G.setAttribute('ji', new T.BufferAttribute(ji, 4)); G.setAttribute('jw', new T.BufferAttribute(w, 4, true)); G.setAttribute('r', new T.BufferAttribute(r, 2)); return G;
  }
  F.skeleton.computeBoneTexture(); F.skeleton.update();
  const U = { bones: { value: F.skeleton.boneTexture }, t: { value: 0 }, px: { value: 1 }, scan: { value: -1 }, back: { value: V(0, 0, 0) } };
  const cloud = (G, shed) => { const m = new T.Points(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U,
    vertexShader: `uniform highp sampler2D bones; uniform float t,px,scan; uniform vec3 back; attribute vec4 ji,jw; attribute vec2 r; varying vec4 c;
      mat4 bone(float i){ int k=int(i+.5)*4, w=textureSize(bones,0).x; return mat4(texelFetch(bones,ivec2(k%w,k/w),0),texelFetch(bones,ivec2((k+1)%w,k/w),0),texelFetch(bones,ivec2((k+2)%w,k/w),0),texelFetch(bones,ivec2((k+3)%w,k/w),0)); }
      void main(){ mat4 m=bone(ji.x)*jw.x+bone(ji.y)*jw.y+bone(ji.z)*jw.z+bone(ji.w)*jw.w; vec3 p=(m*vec4(position,1.)).xyz, n=normalize(mat3(m)*normal); float a=1.,z=1.;
      ${shed ? 'float g=fract(r.x+t*(.35+.3*r.y)); p+=n*.012+back*g*(.5+.9*r.y)+vec3(sin(r.y*40.+g*5.),cos(r.x*50.+g*4.)*.8+g*.4,sin(r.x*33.+g*3.))*.045*g; a=(1.-g)*smoothstep(0.,.12,g)*.8; z=.85;' : 'p+=n*.0015;'}
      vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; vec3 nv=normalize(normalMatrix*n), e=normalize(-v.xyz); float f=1.-clamp(dot(nv,e),0.,1.), l=clamp(dot(nv,normalize(vec3(.45,.6,.65))),0.,1.);
      float s=exp(-pow((p.y-scan)/.03,2.)); vec3 q=mix(vec3(.05,.42,.52),vec3(.36,.95,.86),clamp(l*1.1+.15,0.,1.)); q=mix(q,vec3(.86,1.,.98),clamp(f*f*.7+l*l*.35,0.,1.)); q=mix(q,vec3(1.),s*.8);
      ${shed ? 'q=mix(q,vec3(.3,.8,.85),.6);' : 'a=.44+.46*l+.42*f*f+s*.5; a*=.7+.3*r.x;'} c=vec4(q,min(a,1.)); gl_PointSize=max(1.,px*(.0056+.0024*r.y+s*.002)*z/-v.z); }`,
    fragmentShader: 'varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.28,.5,d)));\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = shed ? 3 : 2; S.add(m); return m; };
  /* The body itself is not drawn; it only hides the points on its far side. */
  const hide = new T.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 }); ['muscles', 'connective', 'shell'].forEach((n) => F.skin(n, hide, 0));
  cloud(scatter(['muscles', 'connective', 'shell'], 62000)); cloud(scatter(['muscles', 'shell'], 3600), true);

  /* ---------- markers ---------- */
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.95)'); g.addColorStop(.3, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return new T.CanvasTexture(c); })();
  const MARK = { head: [0, .1, .02], neck_01: [0, 0, 0], upper_arm: [0, 0, 0], forearm: [0, 0, 0], hand: [0, 0, 0], pelvis: [0, 0, 0], thigh: [0, 0, 0], shin: [0, 0, 0], foot: [0, 0, 0], toes: [0, 0, 0] }, one = ['head', 'neck_01', 'pelvis'];
  const list = Object.keys(MARK).flatMap((k) => one.includes(k) ? [k] : [k + '_r', k + '_l']), dots = {}; list.forEach((k) => { const m = new T.Sprite(new T.SpriteMaterial({ map: halo, color: '#FFFFFF', transparent: true, depthTest: false, depthWrite: false })); m.scale.setScalar(.05); m.renderOrder = 6; stage.add(m); dots[k] = m; });
  const pairs = [['head', 'neck_01'], ['neck_01', 'pelvis']]; ['_r', '_l'].forEach((s) => pairs.push(['neck_01', 'upper_arm' + s], ['upper_arm' + s, 'forearm' + s], ['forearm' + s, 'hand' + s], ['pelvis', 'thigh' + s], ['thigh' + s, 'shin' + s], ['shin' + s, 'foot' + s], ['foot' + s, 'toes' + s]));
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(pairs.length * 6), 3)); const links = new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#E8FFFB', transparent: true, opacity: .5, depthTest: false, depthWrite: false })); links.frustumCulled = false; links.renderOrder = 5; stage.add(links);

  /* ---------- paths of the hands and feet ---------- */
  const TN = 90, TR = [['hand_r', '#FFC46B'], ['hand_l', '#5FE9D3'], ['foot_r', '#FFC46B'], ['foot_l', '#5FE9D3'], ['shin_r', '#FFC46B'], ['shin_l', '#5FE9D3'], ['head', '#DFFCF7']], USE = [['hand_r', 'hand_l', 'foot_r', 'foot_l'], ['hand_r', 'hand_l'], ['shin_r', 'shin_l', 'hand_r', 'hand_l']];
  const trails = TR.map(([k, c]) => { const g = new T.BufferGeometry(), col = new T.Color(c), a = new Float32Array(TN * 8); for (let i = 0; i < TN * 2; i++) a.set([col.r, col.g, col.b, 0], i * 4); g.setAttribute('position', new T.BufferAttribute(new Float32Array(TN * 6), 3)); g.setAttribute('color', new T.BufferAttribute(a, 4)); const ix = []; for (let i = 0; i < TN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 4; stage.add(m); return { k, m, g }; });
  const ground = floorOf(stage, { color: '#5CCFD6', r: 1.75, grid: .22, alpha: .8 }), tapes = [], FN = [walking, bend, squat], YAW = [.98, .1, .8], N = V(0, 0, 0);
  function render(s, t) {
    const fn = FN[s], tape = tapes[s] = tapes[s] || F.bake(fn, D, TR.map((x) => x[0])); F.show(fn(t)); stage.rotation.y = mix(YAW[(s + 2) % 3], YAW[s], ease(t / 1.1)); stage.updateMatrixWorld(true); F.skeleton.update();
    list.forEach((k) => { const o = MARK[k.replace(/_[rl]$/, '')] || MARK[k]; dots[k].position.copy(F.by[k].wp); dots[k].position.y += o[1]; dots[k].position.z += o[2]; const amber = USE[s].includes(k) && k.endsWith('_r'); dots[k].material.color.set(amber ? '#FFC46B' : '#FFFFFF'); dots[k].scale.setScalar(USE[s].includes(k) ? .066 : .046); });
    pairs.forEach(([a, b], i) => { lg.attributes.position.setXYZ(i * 2, ...dots[a].position.toArray()); lg.attributes.position.setXYZ(i * 2 + 1, ...dots[b].position.toArray()); }); lg.attributes.position.needsUpdate = true;
    const d = s ? 0 : tape.dist(t), sp = s ? 0 : (tape.dist(t) - tape.dist(t - .1)) / .1, view = stage.worldToLocal(K.cam.position.clone().setY(1)).normalize(), LONG = s ? 2.6 : 2.1;
    trails.forEach(({ k, m, g }) => { m.visible = USE[s].includes(k); if (!m.visible) return; const P = []; for (let i = 0; i < TN; i++) { const u = max(0, t - i / (TN - 1) * LONG), p = tape.at(k, u); if (!s) p.z -= d - tape.dist(u); if (k === 'head') p.y += .1; P.push(p); }
      let run = 0; P.forEach((p, i) => { const a = P[max(0, i - 1)], b = P[min(TN - 1, i + 1)]; N.copy(b).sub(a); if (i) run += P[i].distanceTo(P[i - 1]); N.cross(view); if (N.lengthSq() < 1e-10) N.set(0, 1e-5, 0); N.normalize().multiplyScalar(.0036 * (1 - .6 * i / TN)); g.attributes.position.setXYZ(i * 2, p.x + N.x, p.y + N.y, p.z + N.z); g.attributes.position.setXYZ(i * 2 + 1, p.x - N.x, p.y - N.y, p.z - N.z); const al = (1 - i / (TN - 1)) ** 1.3 * clamp(run * 12) * .95; g.attributes.color.setW(i * 2, al); g.attributes.color.setW(i * 2 + 1, al); }); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; });
    ground.d.value = d; ground.t.value = t; U.t.value = s * D + t; U.back.value.set(0, 0, -min(1, sp)).applyAxisAngle(V(0, 1, 0), stage.rotation.y); U.scan.value = ((s * D + t) % 5) / 3.2 * 2.3 - .1; U.px.value = canvas.height / (2 * Math.tan(K.cam.fov * PI / 360));
    /* Closer while the arms are down. */
    const near = ease(t / 1.1), up = s === 1 ? near : s === 2 ? 1 - near : 0; K.shoot(V(0, mix(.8, .97, up), 0), .07 * sin((s * D + t) * .23), .11 + .015 * sin(t * .3), mix(1.2, 1, up));
  }
  return { render, size: K.size, tilt: K.tilt };
}
