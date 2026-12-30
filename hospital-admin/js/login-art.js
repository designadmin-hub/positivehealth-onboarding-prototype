/* Sign-in page: the animated illustrations. Every scene is a plain function of time that returns SVG,
   so a paused or reduced-motion page shows a complete still picture. */
(function (root) {
  /* One look per variation: panel colour, accent and, for 3D, a second colour at the top of the panel.
     Every other colour is mixed from these. look(i) also switches the drawings, so call it before drawing. */
  const LOOKS = [
    { bg: '#0C4544', accent: '#9BE8D6' },                                   /* 1 recovery: hospital teal */
    { bg: '#29275E', accent: '#C6BCFF' },                                   /* 2 team: indigo */
    { bg: '#E2F3EE', accent: '#0F766E', light: 1 },                         /* 3 lifecycle: pale mint */
    { bg: '#0F2F57', accent: '#9AD4FF' },                                   /* 4 anatomy: blueprint blue */
    { bg: '#123F2E', accent: '#A9E9B4' },                                   /* 5 outcomes: growth green */
    { bg: '#E4EDFB', accent: '#2F5FB3', light: 1 },                         /* 6 workspace: pale blue */
    { bg: '#1B2430', accent: '#9BE3D3' },                                   /* 7 combined: navy */
    { bg: '#E6F5FD', top: '#ADDCF6', accent: '#0B6E99', light: 1 },         /* 8 path: open sky */
    { bg: '#FFF2E2', top: '#FFDDB5', accent: '#A8480F', light: 1 },         /* 9 world: warm peach */
    { bg: '#1E0F45', top: '#45248C', accent: '#FFD98A' },                   /* 10 body: violet, so the joints glow */
    { bg: '#062730', top: '#0E4650', accent: '#7FE6D6' },                   /* 11 glass: deep sea green */
    { bg: '#080B1D', top: '#151C42', accent: '#8FE3EA' }                    /* 12 motion capture: a dark lab */
  ];
  const blend = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const C = {};
  function look(i) {
    const L = LOOKS[i], w = L.light, ink = w ? '#17223B' : '#FFFFFF', m = (k) => blend(L.bg, L.accent, k), q = (k) => blend(L.bg, ink, k);
    Object.assign(C, { bg: L.bg, mint: L.accent, mid: m(.66), dim: m(w ? .45 : .38), line: m(w ? .32 : .24), fill: m(.1), card: w ? '#FFFFFF' : m(.05), amber: w ? '#D97A1E' : '#F0B45A', text: q(.9), soft: q(.72), ink });
    return { light: !!w, css: { '--bg': L.bg, '--top': L.top || L.bg, '--ink': ink, '--soft': q(w ? .74 : .72), '--body': q(w ? .82 : .78), '--accent': L.accent, '--mid': C.mid, '--track': q(w ? .3 : .34), '--rule': q(.18), '--field': w ? '#FFFFFF' : q(.09), '--edge': q(.5) } };
  }
  look(0);
  const { sin, cos, PI, min, max, sqrt, atan2, acos, floor, hypot } = Math;
  const rad = (d) => d * PI / 180, clamp = (v) => max(0, min(1, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const mix2 = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)];
  const n = (v) => +v.toFixed(2);
  /* Value at time t on a list of [time, value] keys, eased between them. */
  const keys = (t, list) => { for (let i = 1; i < list.length; i++) if (t < list[i][0]) return mix(list[i - 1][1], list[i][1], seg(t, list[i - 1][0], list[i][0])); return list[list.length - 1][1]; };

  /* ---------- drawing ---------- */
  const line = (pts, c, w, x) => `<polyline points="${pts.map((p) => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x || ''}/>`;
  const ring = (p, r, c, w, f, x) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(max(0, r))}" fill="${f || 'none'}" stroke="${c}" stroke-width="${w}" ${x || ''}/>`;
  const dot = (p, r, c, x) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(max(0, r))}" fill="${c}" ${x || ''}/>`;
  const box = (x, y, w, h, r, c, f, sw) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f || 'none'}" stroke="${c}" stroke-width="${sw || 2}"/>`;
  const text = (s, x, y, size, c, x2) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${c}" ${x2 || ''}>${s}</text>`;
  const g = (o, s, x) => o <= 0.004 ? '' : `<g opacity="${n(o)}" ${x || ''}>${s}</g>`;
  const at = (x, y, k, s) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k)})">${s}</g>`;
  const part = (a, b, k) => [a, mix2(a, b, k)];
  /* Range-of-motion arc. Angles run from straight down, positive to the right. */
  const arc = (o, r, a, b, c, x) => { const pts = []; for (let i = 0; i <= 24; i++) { const v = rad(mix(a, b, i / 24)); pts.push([o[0] + r * sin(v), o[1] + r * cos(v)]); } return line(pts, c, 2.5, x || 'stroke-dasharray="1 8"'); };

  const ICONS = {
    physio: '<circle cx="13" cy="4" r="2"/><path d="M8 21l3-7 3 3v4M11 14l1.5-5.5L8.5 10.5 7.5 14M12.5 8.5l2.5 3.5 3 .8"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    speech: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 8h8M8 12h5"/>',
    brain: '<path d="M12 5a3 3 0 1 0-5.99.13 4 4 0 0 0-2.53 5.77 4 4 0 0 0 .56 6.59A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.99.13 4 4 0 0 1 2.53 5.77 4 4 0 0 1-.56 6.59A4 4 0 1 1 12 18Z"/>',
    apple: '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06ZM10 2c1 .5 2 2 2 5"/>',
    clip: '<path d="M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
    plan: '<path d="M20 11V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4M14 2v5h6M20.4 14.6a1.9 1.9 0 0 0-2.8 0L12 20.2V23h2.8l5.6-5.6a2 2 0 0 0 0-2.8z"/>',
    treat: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 12h4.5l2-4 4 8 2-4H21"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16M7 15l4-5 4 3 6-8"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    record: '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="10.5" r="2"/><path d="M5 16c.4-1.6 1.6-2.3 3-2.3s2.6.7 3 2.3M14.5 9h4M14.5 13h4"/>',
    cal: '<path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
    home: '<path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>'
  };
  const icon = (name, p, size, c, w) => `<g transform="translate(${n(p[0] - size / 2)} ${n(p[1] - size / 2)}) scale(${n(size / 24)})" fill="none" stroke="${c}" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`;

  /* ---------- people ---------- */
  const TH = 62, SH = 60, TO = 88, UA = 46, FA = 44, HR = 21;
  const dir = (a, l) => [sin(rad(a)) * l, cos(rad(a)) * l], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  /* Middle joint of a two-part limb that reaches from a to b. */
  const ik = (a, b, l1, l2, s) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = max(1, min(hypot(dx, dy), l1 + l2 - .05));
    const v = atan2(dy, dx) + s * acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const u = atan2(dy, dx), j = [a[0] + l1 * cos(v), a[1] + l1 * sin(v)];
    return [j, [a[0] + d * cos(u), a[1] + d * sin(u)]];
  };
  /* A person from the side, facing right. Arms are [shoulder, elbow] angles or {to: point};
     legs are [hip, knee, foot] angles or {to: ankle}. Without `hip`, the lower foot rests on the ground. */
  function side(o) {
    const c = o.c || C.mint, f = o.far || C.mid, w = o.w || 7, lean = o.lean || 0;
    const leg = (hip, L) => {
      let k, a, ft = 0;
      if (L.to) [k, a] = ik(hip, L.to, TH, SH, -1);
      else { k = add(hip, dir(L[0], TH)); a = add(k, dir(L[0] - L[1], SH)); ft = L[2] || 0; }
      return [hip, k, a, [a[0] + 19 * cos(rad(ft)), a[1] - 19 * sin(rad(ft))]];
    };
    let hip = o.hip;
    if (!hip) { const low = max(...[o.lN, o.lF].map((L) => { const p = leg([o.x, 0], L); return max(p[2][1], p[3][1]); })); hip = [o.x, o.gy - low]; }
    const sh = add(hip, [sin(rad(lean)) * TO, -cos(rad(lean)) * TO]);
    const hl = lean * .6 + (o.nod || 0), head = add(sh, [sin(rad(hl)) * 36, -cos(rad(hl)) * 36]);
    const arm = (A) => { if (A.to) { const r = ik(sh, A.to, UA, FA, 1); return [sh, r[0], r[1]]; } const e = add(sh, dir(A[0], UA)); return [sh, e, add(e, dir(A[0] + A[1], FA))]; };
    const aN = arm(o.aN), aF = arm(o.aF), lN = leg(hip, o.lN), lF = leg(hip, o.lF);
    const j = (p) => o.joints ? ring(p, 6, c, 3.5, C.bg) : '';
    const neck = add(head, [-sin(rad(hl)) * HR, cos(rad(hl)) * HR]);
    return { hip, sh, head, hand: aN[2], handF: aF[2], knee: lN[1], elbow: aN[1],
      svg: line(aF, f, w) + line(lF, f, w) + line([hip, sh, neck], c, w) + ring(head, HR, c, w - 1, C.bg) + line(lN, c, w) + line(aN, c, w) + j(hip) + j(sh) + j(lN[1]) + j(aN[1]) };
  }
  /* A person from the front. Angles open outwards. */
  function front(o) {
    const c = o.c || C.mint, w = o.w || 7, ll = o.legs || [9, 9], up = (TH + SH) * cos(rad(min(...ll.map(Math.abs)))), tilt = rad(o.lean || 0);
    const hip = [o.x + (o.dx || 0), o.gy - up], rot = (x, y) => [hip[0] + x * cos(tilt) - y * sin(tilt), hip[1] + x * sin(tilt) + y * cos(tilt)];
    const sh = rot(0, -TO), head = rot(0, -TO - 38), pts = { hip, sh, head };
    let s = line([hip, sh, rot(0, -TO - 38 + HR)], c, w) + ring(head, HR, c, w - 1, C.bg), js = [hip, sh];
    [-1, 1].forEach((m, i) => {
      const a = o.arms[i], S = rot(m * 24, -TO + 5), e = add(S, dir(m * a[0], UA)), h = add(e, dir(m * (a[0] + a[1]), FA));
      const H = [hip[0] + m * 12, hip[1]], bend = (o.knee || [0, 0])[i], k = add(H, dir(m * ll[i], TH)), an = add(k, dir(m * (ll[i] - bend), SH));
      s += line([sh, S, e, h], c, w) + line([hip, H, k, an], c, w);
      js.push(S, e, k); pts[m < 0 ? 'L' : 'R'] = { S, e, h, k, an };
    });
    pts.joints = js;
    if (o.joints) s += js.slice(0, 1).concat(js.slice(2)).map((p, i) => ring(p, o.jr || 6, o.lit && o.lit(i) ? C.amber : c, 3.5, C.bg)).join('');
    pts.svg = s; return pts;
  }

  /* One walking cycle for a leg: hip, knee and foot angles by phase. */
  const loop = (list, p) => {
    p = ((p % 1) + 1) % 1; const m = list.length; let i = 0; while (i < m - 1 && list[i + 1][0] <= p) i++;
    const P = (q) => { const r = ((q % m) + m) % m, z = floor(q / m); return [list[r][0] + z, list[r][1]]; };
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), h = c[0] - b[0], u = (p - b[0]) / h;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2;
  };
  const GH = [[0, 25], [.12, 21], [.3, 5], [.5, -15], [.6, -8], [.75, 20], [.87, 28]], GK = [[0, 4], [.12, 14], [.3, 5], [.5, 9], [.6, 34], [.73, 58], [.87, 24]], GF = [[0, 16], [.1, 0], [.25, 0], [.42, 0], [.55, -28], [.65, -42], [.8, -4], [.9, 12]];
  const gait = (p, k) => [loop(GH, p) * k, loop(GK, p) * k, loop(GF, p) * k];
  const swing = (p, k) => [-20 * cos(2 * PI * p) * k + 2, 10 + 14 * k + 6 * sin(2 * PI * p) * k];
  const STRIDE = 156, SPEED = 82;
  const walker = (x, gy, p, k, o) => side(Object.assign({ x, gy, lN: gait(p, k), lF: gait(p + .5, k), aN: swing(p, k), aF: swing(p + .5, k), lean: 3 * k }, o));
  /* Distance walked, easing in from standing. */
  const gone = (u) => u <= 0 ? 0 : u < 1 ? SPEED * u * u / 2 : SPEED * (u - .5);

  const ground = (gy, d, x0, x1) => {
    let s = line([[x0, gy + 5], [x1, gy + 5]], C.line, 2.5);
    for (let i = 0; i < 9; i++) { const w = x1 - x0, x = x0 + ((((i * w / 9 - d) % w) + w) % w), o = min(1, (x - x0) / 60, (x1 - x) / 60); s += g(max(0, o), line([[x, gy + 17], [x + 16, gy + 17]], C.line, 2.5)); }
    return s;
  };
  const stool = (x, gy, c) => line([[x - 34, gy - 53], [x + 26, gy - 53]], c || C.dim, 7) + line([[x - 24, gy - 50], [x - 28, gy + 1]], c || C.dim, 5) + line([[x + 16, gy - 50], [x + 20, gy + 1]], c || C.dim, 5);
  /* Sitting to standing, k from 0 to 1. The feet stay put. */
  const rise = (x, gy, k, o) => {
    const ank = [x + 56, gy], hip = [mix(x, x + 56, ease(k * 1.05)), mix(gy - 62, gy - TH - SH + .2, ease((k - .12) / .88))];
    return side(Object.assign({ hip, lean: 4 + 34 * sin(PI * clamp(k * 1.05)) * (1 - k * .3) - 4 * k, lN: { to: ank }, lF: { to: [ank[0] + 1, ank[1]] }, aN: [mix(38, 2, k) + 26 * sin(PI * k), mix(30, 10, k)], aF: [mix(44, 2, k) + 26 * sin(PI * k), mix(26, 10, k)] }, o));
  };
  const seated = (x, gy, o) => side(Object.assign({ hip: [x, gy - 62], lN: { to: [x + 58, gy] }, lF: { to: [x + 66, gy] }, aN: [30, 34], aF: [38, 30], lean: 0 }, o));

  /* ---------- 1. Patient recovery journey ---------- */
  function standToWalk(t) {
    const gy = 360, x = 330, k = seg(t, 1, 3.2), u = t - 3.8, d = gone(u), a = ease(u / 1.1), p = d / STRIDE + .3;
    const patient = u > 0 ? walker(x, gy, p, a) : rise(x - 56, gy, k);
    const back = add(mix2(patient.hip, patient.sh, .72), [-6, 0]);
    const helper = walker(x - 86, gy, p + .5, a, { c: C.mid, far: C.dim, aN: { to: back }, aF: { to: add(back, [2, 24]) }, lean: 5 });
    return ground(gy, d, 60, 580) + g(clamp(1 - d / 190), at(-d, 0, 1, stool(x - 56, gy))) + helper.svg + patient.svg + dot(back, 5.5, C.amber);
  }
  function armRaise(t) {
    const gy = 360, x = 270, K = [[.5, 14], [1.8, 58], [2.9, 26], [4.3, 104], [5.3, 58], [7, 158], [9, 158]], a = keys(t, K);
    let top = 14; for (let q = 0; q <= t; q += .1) top = max(top, keys(q, K)); top = max(top, a);
    const p = seated(x, gy, { aN: [a, mix(26, 2, clamp(a / 150))], lean: -2 }), S = p.sh, R = 116;
    return ground(gy, 0, 110, 530) + stool(x, gy) + arc(S, R, 12, 158, C.line) + arc(S, R, 12, top, C.mint, 'stroke-dasharray="none"') + p.svg + ring(S, 7, C.mint, 3.5, C.bg) + dot(add(S, dir(top, R)), 7, C.amber);
  }
  function everyday(t) {
    const gy = 360, x = 240, ty = gy - 94, rest = [x + 84, ty - 14], S = [x, gy - 150], mouth = [x + 33, gy - 178];
    const lift = seg(t, 2.1, 3.7) - seg(t, 4.9, 6.5), reach = seg(t, .5, 1.8) - seg(t, 6.8, 7.8);
    const cup = add(mix2(rest, mouth, lift), [10 * sin(PI * lift), 0]), lap = [x + 46, gy - 80];
    const hand = lift > 0 ? cup : mix2(lap, rest, reach);
    const p = seated(x, gy, { aN: { to: add(hand, [-5, 2]) }, aF: { to: [x + 78, ty - 5] }, nod: -7 * lift });
    const tip = -24 * seg(lift, .75, 1);
    const mug = `<g transform="translate(${n(cup[0] + 5)} ${n(cup[1])}) rotate(${n(tip)})">${box(-8, -11, 20, 22, 4, C.amber, C.bg, 3.5)}<path d="M12 -5h4a4 4 0 0 1 0 10h-4" fill="none" stroke="${C.amber}" stroke-width="3.5"/></g>`;
    const bowl = `<path d="M${x + 138} ${ty - 22}h44a22 18 0 0 1-44 0z" fill="none" stroke="${C.mid}" stroke-width="4" stroke-linejoin="round"/>`;
    return ground(gy, 0, 90, 550) + stool(x, gy) + p.svg.replace(/^/, '') + line([[x + 54, ty + 2], [x + 214, ty + 2]], C.dim, 7) + line([[x + 200, ty + 4], [x + 200, gy + 1]], C.dim, 5) + bowl + mug;
  }
  const tree = (x, gy, s) => line([[x, gy + 2], [x, gy - 44 * s]], C.line, 4) + ring([x, gy - 66 * s], 24 * s, C.line, 4);
  function walkFree(t) {
    const gy = 360, d = SPEED * t; let bg = '';
    [[40, 1], [230, 1.35], [420, .9], [610, 1.2]].forEach(([x, s]) => { const q = ((x - d * .45) % 720 + 720) % 720 - 40; bg += g(clamp(min((q - 60) / 70, (580 - q) / 70)), tree(q, gy, s)); });
    return dot([490, 104], 26 + sin(t) * 1.5, C.amber) + ring([490, 104], 40 + sin(t) * 2.5, C.amber, 1.5, '', 'opacity=".35"') + bg + ground(gy, d, 60, 580) + walker(310, gy, d / STRIDE, 1).svg;
  }

  /* ---------- 2. Multidisciplinary ---------- */
  const TEAM = [['Physiotherapy', 'physio', 320, 50], ['Occupational therapy', 'hand', 532, 172], ['Speech therapy', 'speech', 460, 356], ['Psychology', 'brain', 180, 356], ['Nutrition', 'apple', 108, 172]];
  function team(t) {
    const O = [320, 232], R = 62, r = 35, all = seg(t, 6.1, 7); let s = '', lines = '';
    TEAM.forEach(([l, ic, x, y], i) => {
      const s0 = .3 + i * 1.1, on = seg(t, s0, s0 + .5), ln = seg(t, s0 + .35, s0 + 1), focus = on * (1 - seg(t, s0 + 1.1, s0 + 1.5)) , P = [x, y], a = atan2(O[1] - y, O[0] - x);
      const off = i ? r + 7 : 76, A = [x + cos(a) * off, y + sin(a) * off], B = [O[0] - cos(a) * (R + 7), O[1] - sin(a) * (R + 7)];
      lines += line([A, B], C.line, 2, 'stroke-dasharray="2 7"') + (ln > .01 ? line(part(A, B, ln), C.mint, 2.5, 'stroke-dasharray="7 7"') : '');
      if (all > .5) { const q = (t * .45 + i * .2) % 1; lines += g(min(1, q * 6, (1 - q) * 6), dot(mix2(A, B, q), 4.5, C.amber)); }
      s += g(.42 + .58 * on, ring(P, r + 7 * focus, C.mint, 1.5, '', `opacity="${n(.5 * focus)}"`) + ring(P, r, on > .5 ? C.mint : C.mid, 2.5, C.fill) + icon(ic, P, 32, on > .5 ? C.mint : C.mid) + text(l, x, y + r + 23, 15, C.text, 'text-anchor="middle" font-weight="600"'));
    });
    const k = seg(t, 6.3, 7.4), pul = (t * .5) % 1;
    const man = front({ x: 0, gy: 122, arms: [[mix(16, 128, k), mix(6, 12, k)], [mix(16, 128, k), mix(6, 12, k)]], w: 9 }).svg;
    return lines + (all ? g(all * (1 - pul) * .5, ring(O, R + pul * 30, C.mint, 2)) : '') + ring(O, R, C.mint, 3, C.fill) + at(O[0], O[1] + 5, .37, man) + s;
  }

  /* ---------- lifecycle scenes, shared by 3 and 7 ---------- */
  const halo = (t, cx, cy, r) => ring([cx, cy], r, C.line, 1.5) + dot([cx, cy], r - 14, C.card) + `<g transform="rotate(${n(t * 9)} ${cx} ${cy})">${ring([cx, cy], r, C.mint, 2.5, '', `stroke-dasharray="${n(r * .5)} ${n(r * 5.7832)}" stroke-linecap="round" opacity=".8"`)}</g>`;
  const tick = (x, y, k, c) => k > .02 ? line(k < .4 ? part([x, y], [x + 5, y + 5], k / .4) : [[x, y], [x + 5, y + 5], mix2([x + 5, y + 5], [x + 14, y - 6], (k - .4) / .6)], c, 3.5) : '';
  function assess(t) {
    const step = (i) => seg(t, .9 + i * 1.15, 1.5 + i * 1.15), gy = 318, bx = 338, by = 106;
    const lit = [1, 4, 0, 6].map((v, i) => [v, step(i) * (1 - seg(t, 2.05 + i * 1.15, 2.4 + i * 1.15))]);
    const man = front({ x: 226, gy, arms: [[18, 4], [18, 4]], joints: 1 }), sy = 118 + 196 * ((1 - cos(t * .9)) / 2);
    const J = [man.hip, man.L.S, man.L.e, man.L.k, man.R.S, man.R.e, man.R.k];
    let rows = '';
    for (let i = 0; i < 4; i++) { const y = by + 54 + i * 34, k = step(i); rows += box(bx + 20, y - 9, 18, 18, 5, k > .5 ? C.mint : C.dim, '', 2.5) + tick(bx + 22.5, y, k, C.mint) + line([[bx + 52, y], [bx + 124, y]], C.line, 5) + (k > .01 ? line(part([bx + 52, y], [bx + [124, 108, 118, 98][i], y], k), C.mid, 5) : ''); }
    return halo(t, 320, 206, 178) + man.svg + g(.5, line([[176, sy], [276, sy]], C.mint, 2)) + lit.map(([v, k]) => g(k, dot(J[v], 6.5, C.amber) + ring(J[v], 9 + 7 * k, C.amber, 2))).join('')
      + box(bx, by, 146, 192, 14, C.mint, C.bg, 4) + box(bx + 47, by - 11, 52, 22, 7, C.mint, C.bg, 4) + rows;
  }
  function plan(t) {
    const bx = 204, by = 88, ys = [150, 206, 262], st = (i) => seg(t, .6 + i * 1.7, 2 + i * 1.7); let s = '', pen = [bx + 92, ys[0]];
    ys.forEach((y, i) => {
      const k = st(i), A = [bx + 82, y - 7], B = [bx + 196, y - 7], A2 = [bx + 82, y + 9], B2 = [bx + 158, y + 9], k1 = clamp(k * 1.7), k2 = clamp((k - .6) / .4);
      if (i < 2) { s += line([[bx + 46, y + 17], [bx + 46, ys[i + 1] - 17]], C.line, 3); const q = seg(t, 1.7 + i * 1.7, 2.3 + i * 1.7); if (q > .01) s += line(part([bx + 46, y + 17], [bx + 46, ys[i + 1] - 17], q), C.mint, 3); }
      s += line([A, B], C.line, 5) + line([A2, B2], C.line, 5) + (k > .01 ? line(part(A, B, k1), C.mint, 5) : '') + (k2 > .01 ? line(part(A2, B2, k2), C.mid, 5) : '') + ring([bx + 46, y], 14, k > .02 ? C.mint : C.dim, 3, k > .9 ? C.fill : C.bg) + tick(bx + 39, y + 1, seg(k, .8, 1), i === 2 ? C.amber : C.mint);
      if (k > 0) pen = k2 > 0 ? mix2(A2, B2, k2) : mix2(A, B, k1);
    });
    const nib = `<g transform="translate(${n(pen[0] + 2)} ${n(pen[1] - 2)}) rotate(40)" fill="${C.bg}" stroke="${C.amber}" stroke-width="3.5" stroke-linejoin="round"><path d="M0 0l-7-13v-46h14v46zM-7-13h14"/></g>`;
    return halo(t, 320, 206, 178) + box(bx, by, 232, 236, 16, C.mint, C.bg, 4) + g(1 - seg(t, 5.6, 6.3), nib) + s.replace(/$/, '');
  }
  function treat(t) {
    const k = (1 - cos(t * PI / 2)) / 2, a = mix(22, 150, ease(k)), m = front({ x: 320, gy: 330, arms: [[a, mix(10, 0, k)], [a, mix(10, 0, k)]], joints: 1 });
    const w = [m.L, m.R].map((v, i) => arc(v.S, 106, (i ? 1 : -1) * 24, (i ? 1 : -1) * 150, C.dim) + arc(v.S, 106, (i ? 1 : -1) * 24, (i ? 1 : -1) * max(25, a), C.mint, 'opacity=".75"') + dot(add(v.S, dir((i ? 1 : -1) * a, 106)), 5.5, C.amber)).join('');
    return halo(t, 320, 206, 178) + w + m.svg;
  }
  /* The recovery curve: smooth, and always going up. */
  const PT = [[0, 0], [.25, .2], [.5, .45], [.75, .76], [1, 1]];
  const curve = (q) => { const i = min(3, floor(q * 4)), a = PT[max(0, i - 1)], b = PT[i], c = PT[i + 1], d = PT[min(4, i + 2)], u = q * 4 - i, m1 = i ? (c[1] - a[1]) / 2 : .1, m2 = i < 3 ? (d[1] - b[1]) / 2 : .2; return (2 * u ** 3 - 3 * u * u + 1) * b[1] + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * c[1] + (u ** 3 - u * u) * m2; };
  function graph(x, y, w, h, k, plain) {
    let s = '', pts = []; const P = (q) => [x + w * q, y + h - h * curve(q)];
    for (let i = 0; i < 4; i++) s += line([[x, y + h * i / 3], [x + w, y + h * i / 3]], C.line, 1.5);
    for (let q = 0; q < k; q += .0125) pts.push(P(q)); pts.push(P(k));
    if (k > .002) s += `<path d="M${pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L')}L${n(pts[pts.length - 1][0])} ${n(y + h + 22)}L${x} ${n(y + h + 22)}Z" fill="${C.mint}" opacity=".1"/>` + line(pts, C.mint, 5);
    PT.forEach(([q]) => { const o = seg(k, q - .02, q + .05); if (q === 0 || o > 0) s += dot(P(q), 8.5 * (q ? o : 1), C.mint); });
    return { svg: s + (k > .01 && !plain ? ring(P(k), 13, C.amber, 2.5) + dot(P(k), 6, C.amber) : ''), P };
  }
  const track = (t) => halo(t, 320, 206, 178) + box(196, 106, 248, 196, 16, C.mint, C.bg, 4) + graph(222, 140, 196, 112, seg(t, .5, 5.2)).svg;
  function recover(t) {
    const gy = 320, d = SPEED * t, b = 1 + .07 * max(0, sin(t * 3.2));
    return halo(t, 320, 206, 178) + ground(gy, d, 176, 464) + walker(306, gy, d / STRIDE, 1).svg + `<g transform="translate(412 128) scale(${n(b)})">${icon('heart', [0, 0], 46, C.amber, 1.9)}</g>`;
  }

  /* ---------- 4. Human movement ---------- */
  const grid = () => { let s = ''; for (let x = 10; x <= 650; x += 40) s += `<path d="M${x} 0V420"/>`; for (let y = 10; y <= 420; y += 40) s += `<path d="M0 ${y}H660"/>`; return `<defs><radialGradient id="lg-f"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="lg-m"><rect width="660" height="420" fill="url(#lg-f)"/></mask></defs><g stroke="#2F4852" stroke-width="1.2" mask="url(#lg-m)">${s}</g>`; };
  const three = (t, fn) => grid() + [[120, C.dim, 1.5], [330, C.mid, .75], [540, C.mint, 0]].map(([x, c, lag]) => fn(x, t - lag, c, (1 - cos((t - lag) * 2 * PI / 4)) / 2)).join('');
  const small = (x, s) => at(x * .2, 372 * .2, .8, s);
  const MOVES = {
    shoulder: (x, t, c, k) => { const a = mix(24, 100, k), m = front({ x, gy: 372, arms: [[a, mix(20, -4, k)], [a, mix(20, -4, k)]], c, joints: 1 }); return small(x, arc(m.R.S, 80, 24, 104, c) + arc(m.L.S, 80, -24, -104, c) + m.svg); },
    knee: (x, t, c, k) => { x -= 34; const m = side({ hip: [x, 292], c, far: C.dim, aN: [14, 30], aF: [20, 26], lN: [86, mix(84, 6, k), mix(0, 68, k)], lF: { to: [x + 54, 354] }, joints: 1 }); return arc(m.knee, 78, -2, 84, c) + stool(x, 345, C.line) + m.svg; },
    sit: (x, t, c, k) => stool(x - 40, 372, C.line) + rise(x - 40, 372, k, { c, far: C.dim, joints: 1 }).svg,
    gait: (x, t, c) => walker(x, 372, t / 1.9, 1, { c, far: C.dim, joints: 1 }).svg + line([[x - 70, 378], [x + 70, 378]], C.line, 2.5),
    hand: (x, t, c, k) => {
      const seg3 = (o, a, ls, b) => { const p = [o]; ls.forEach((l, i) => { a += b[i]; p.push(add(p[p.length - 1], dir(a, l))); }); return p; };
      const W = [x - 14, 300], K = [x - 26, 214]; let s = dot([x + 24, 226], 25, C.bg) + ring([x + 24, 226], 25, k > .85 ? C.amber : C.line, 4);
      for (let i = 3; i >= 0; i--) { const b = mix(4, 62, k); s += g(i ? .45 : 1, line(seg3(add(K, [i * 5, -i * 2]), 176 - i * 7, [44, 32, 24], [-b * .8, -b * 1.05, -b * .9]), c, 9)); }
      s += line(seg3([x - 8, 274], mix(112, 118, k), [36, 30], [0, mix(18, 44, k)]), c, 9) + line([[x - 18, 384], W, K], c, 9);
      return s + ring(W, 7, c, 3.5, C.bg) + ring(K, 7, c, 3.5, C.bg);
    },
    balance: (x, t, c, k) => { const m = front({ x, gy: 372, dx: -9 * k, lean: 7 * k, legs: [mix(8, -4, k), mix(8, 34, k)], arms: [[mix(20, 84, k), 4], [mix(20, 84, k), 4]], c, joints: 1 }); return small(x, line([[x - 60, 378], [x + 60, 378]], C.line, 2.5) + arc(m.hip, 128, 8, 40, c) + m.svg); }
  };

  /* ---------- 5. Outcomes ---------- */
  function outcomes(t) {
    const k = seg(t, .5, 6.6), G = graph(46, 40, 548, 220, k); let s = '';
    ['Functional mobility', 'Treatment goals', 'Session adherence'].forEach((l, i) => { const o = seg(t, 1.9 + i * 1.6, 2.4 + i * 1.6), x = [34, 236, 414][i]; s += g(.5 + .5 * o, ring([x + 12, 368], 12, o > .5 ? C.mint : C.mid, 2.5, C.fill) + `<g transform="translate(${x + 5.5} 368.5) scale(.88)">${tick(0, 0, o, C.mint)}</g>` + text(l, x + 33, 373, 15, C.text, 'font-weight="600"')); });
    return G.svg + text('Initial assessment', 46, 312, 15, C.soft) + text('Progress review', 594, 312, 15, C.soft, 'text-anchor="end"') + s;
  }

  /* ---------- 6. Connected workspace ---------- */
  const PARTS = [['Patient records', 'One connected patient journey', 'record'], ['Care plans', 'Personalised treatment strategies', 'plan'], ['Therapy scheduling', 'Simplified clinical operations', 'cal'], ['Clinical documentation', 'Consistent and structured records', 'doc'], ['Home exercise programmes', 'Care beyond the hospital', 'home'], ['Outcomes', 'Informed clinical decisions', 'chart']];
  function workspace(t) {
    const O = [345, 205], W = 250, H = 116; let s = '', l = '';
    PARTS.forEach(([a, b, ic], i) => {
      const right = i % 2, x = right ? 438 : 2, y = 2 + floor(i / 2) * 145, s0 = .3 + i * 1.05, on = seg(t, s0, s0 + .5), ln = seg(t, s0 + .3, s0 + 1), f = on * (1 - seg(t, s0 + 1.05, s0 + 1.5));
      const P = [right ? x : x + W, y + H / 2], m = right ? 1 : -1, bend = [O[0] + m * 70, P[1]], E = [O[0] + m * 70, O[1]], e2 = [O[0] + m * 50, O[1]];
      const path = P[1] === O[1] ? [P, e2] : [P, bend, E, e2], len = path.slice(1).reduce((q, p, z) => q + hypot(p[0] - path[z][0], p[1] - path[z][1]), 0);
      const along = (q) => { let d = q * len; for (let z = 1; z < path.length; z++) { const L = hypot(path[z][0] - path[z - 1][0], path[z][1] - path[z - 1][1]); if (d <= L) return [path.slice(0, z), mix2(path[z - 1], path[z], d / L)]; d -= L; } return [path, path[path.length - 1]]; };
      l += line(path, C.line, 2); if (ln > .01) { const q = along(ln); l += line(q[0].concat([q[1]]), C.mint, 2.5); }
      if (t > 7) { const q = (t * .5 + i * .17) % 1; l += g(min(1, q * 6, (1 - q) * 6), dot(along(q)[1], 4.5, C.amber)); }
      s += g(.5 + .5 * on, box(x, y, W, H, 14, f > .4 ? C.mint : on > .5 ? C.mid : C.line, f > .4 ? C.fill : C.card, 2) + icon(ic, [x + 28, y + 30], 25, C.mint) + text(a, x + 16, y + 69, 16, C.ink, 'font-weight="700"') + text(b, x + 16, y + 93, 13.5, C.soft));
    });
    const pul = (t * .5) % 1;
    return l + (t > 7 ? g((1 - pul) * .5, ring(O, 48 + pul * 16, C.mint, 2)) : '') + ring(O, 48, C.mint, 3, C.fill) + at(O[0], O[1] + 4, .29, front({ x: 0, gy: 122, arms: [[20, 6], [20, 6]], w: 10 }).svg) + s;
  }

  /* ---------- 7. Combined ---------- */
  function motion(t) {
    const gy = 340, d = SPEED * t, p = d / STRIDE; let s = '';
    [[3, .13], [2, .24], [1, .42]].forEach(([i, o]) => { s += g(o, walker(400 - i * 78, gy, p - i * .16, 1, { c: C.mint, far: C.mid }).svg); });
    const m = walker(400, gy, p, 1, { joints: 1 });
    return at(-10, -10, 1, grid()) + ground(gy, d, 60, 580) + s + arc(m.hip, 104, -20, 34, C.amber) + m.svg;
  }
  function climb(t) {
    const k = seg(t, .4, 6.4), G = graph(70, 166, 500, 170, k, 1), P = G.P(k), walk = gone(t - .4) / STRIDE * .8, a = seg(t, .4, 1) * (1 - seg(t, 5.9, 6.4));
    return G.svg + ring(P, 15, C.amber, 2.5) + at(P[0], P[1] - 7, .52, walker(0, 0, walk, a, { joints: 0, w: 8 }).svg);
  }

  const J = 'Enable personalised rehabilitation journeys that help patients regain function, confidence and independence.';
  const EMPOWER = 'Empower your clinical teams to restore function and improve quality of life through personalised rehabilitation.';
  const TRACK = 'Track clinical outcomes, monitor recovery and make informed treatment decisions.';
  const ONE = 'Bring your rehabilitation teams together through coordinated care, shared goals and connected patient records.';
  const V = [
    { name: 'Patient recovery journey', nav: 'dots', slides: [
      { d: 9, still: 6.35, h: 'Every step is progress.', p: J, art: standToWalk, alt: 'A patient stands up with support and starts to walk' },
      { d: 8.5, still: 7.4, h: 'Restoring movement. Rebuilding confidence.', p: J, art: armRaise, alt: 'A seated patient raises an arm higher each time' },
      { d: 8.5, still: 4, h: 'Bringing independence back to everyday life.', p: J, art: everyday, alt: 'A patient at a table lifts a cup to drink' },
      { d: 8, still: 1.98, h: 'From recovery to rediscovery.', p: J, art: walkFree, alt: 'A patient walks outdoors without help' }] },
    { name: 'Multidisciplinary rehabilitation', slides: [
      { d: 13, still: 8.7, h: 'Different disciplines. One recovery journey.', p: ONE, box: '0 -4 640 430', art: team, alt: 'Physiotherapy, occupational therapy, speech therapy, psychology and nutrition connect to one patient' }] },
    { name: 'Complete rehabilitation lifecycle', nav: 'stages', slides: [
      { d: 7.5, still: 5.2, tab: 'Assess', ic: 'clip', e: 'PositiveHealth · Rehabilitation', h: 'Understand every patient’s needs.', p: 'Capture clinical assessments and establish a baseline for recovery.', art: assess, alt: 'A patient is assessed joint by joint while a checklist fills in' },
      { d: 7.5, still: 4.9, tab: 'Plan', ic: 'plan', e: 'PositiveHealth · Rehabilitation', h: 'Personalised treatment strategies.', p: 'Assess individual needs and create meaningful rehabilitation goals.', art: plan, alt: 'A care plan is written goal by goal' },
      { d: 8, still: 1.5, tab: 'Treat', ic: 'treat', e: 'PositiveHealth · Rehabilitation', h: 'Every movement matters.', p: EMPOWER, art: treat, alt: 'A patient raises both arms through their range of motion' },
      { d: 7.5, still: 6, tab: 'Track', ic: 'chart', e: 'PositiveHealth · Rehabilitation', h: 'Make every improvement visible.', p: TRACK, art: track, alt: 'A progress line rises' },
      { d: 7.6, still: 1.98, tab: 'Recover', ic: 'heart', e: 'PositiveHealth · Rehabilitation', h: 'From recovery to rediscovery.', p: J, art: recover, alt: 'A patient walks independently' }] },
    { name: 'Human movement and anatomy', nav: 'dots', box: '0 0 660 420', slides: [['shoulder', 'Shoulder flexion and extension'], ['knee', 'Knee bending and straightening'], ['sit', 'Sit-to-stand movement'], ['gait', 'Walking gait cycle'], ['hand', 'Hand gripping and releasing'], ['balance', 'Balance and coordination movements']].map(([k, l]) => ({ d: 8, still: k === 'gait' ? 1.6 : 2.1, cap: l, same: 1, e: 'Movement · Function · Independence', h: 'Movement is more than motion.', p: EMPOWER, art: (t) => three(t, MOVES[k]), alt: l })) },
    { name: 'Clinical outcomes and progress', slides: [
      { d: 10, still: 8, top: 'Illustrative patient progress', h: 'Make every improvement visible.', p: TRACK, art: outcomes, alt: 'An illustrative progress line rises from initial assessment to progress review' }] },
    { name: 'Connected rehabilitation workspace', box: '0 0 690 412', slides: [
      { d: 13, still: 8.6, h: 'Everything your rehabilitation team needs. Connected.', p: 'Manage rehabilitation episodes, care plans, therapy sessions and clinical outcomes within one unified workspace.', art: workspace, alt: PARTS.map((p) => p[0] + ': ' + p[1]).join('. ') }] },
    { name: 'Combined: lifecycle and movement', nav: 'dots', foot: 1, slides: [
      { d: 8, still: 5.2, e: 'Personalised care', h: 'Every recovery begins with understanding.', p: 'Assess individual needs and create meaningful rehabilitation goals.', art: assess, alt: 'A patient is assessed joint by joint while a checklist fills in' },
      { d: 8, still: 1.98, e: 'Movement · Function · Independence', h: 'Movement is more than motion.', p: EMPOWER, art: motion, alt: 'A patient walks, leaving a trail of earlier steps' },
      { d: 10, still: 8.7, e: 'Connected care', h: 'Different disciplines. One recovery journey.', p: ONE, box: '0 -4 640 430', art: team, alt: 'Five disciplines connect to one patient' },
      { d: 8, still: 5.2, e: 'Measurable outcomes', h: 'Make every improvement visible.', p: TRACK, art: climb, alt: 'A patient walks up a rising progress line' }] },
    /* Drawn by login-3d.js. The flat scenes stand in where 3D isn't available. */
    { name: 'Recovery path in 3D', nav: 'dots', three: 'login-3d', slides: [
      { d: 10, still: 2.7, h: 'Every step is progress.', p: J, art: standToWalk, alt: 'A patient stands up from a chair with a therapist’s help and sets off along a colourful path' },
      { d: 10, still: 3.6, h: 'Restoring movement. Rebuilding confidence.', p: J, art: armRaise, alt: 'The patient walks between parallel bars while a therapist looks on' },
      { d: 10, still: 3.3, h: 'Bringing independence back to everyday life.', p: J, art: everyday, alt: 'The patient climbs a small flight of stairs beside a house' },
      { d: 10, still: 5.35, h: 'From recovery to rediscovery.', p: J, art: walkFree, alt: 'The patient reaches a park with trees, flowers and a rainbow, and celebrates' }] },
    { name: 'Little rehab world in 3D', three: 'login-3d-world', slides: [
      { d: 17.5, still: 15.2, box: '0 -4 640 430', h: 'Different disciplines. One recovery journey.', p: ONE, art: team, alt: 'A toy hospital where physiotherapy, occupational therapy, speech therapy, psychology and nutrition rooms light up in turn and join around one patient' }] },
    { name: 'Body in motion in 3D', nav: 'dots', three: 'login-3d-motion', slides: [
      { d: 10, still: 4.3, box: '0 0 660 420', e: 'Movement · Function · Independence', h: 'Every movement matters.', p: EMPOWER, art: (t) => three(t, MOVES.shoulder), alt: 'A glossy figure with glowing joints stretches, trailing ribbons of colour' },
      { d: 10, still: 5, box: '0 0 660 420', e: 'Movement · Function · Independence', h: 'Restoring function. Transforming lives.', p: EMPOWER, art: (t) => three(t, MOVES.balance), alt: 'The figure balances on one leg with arms spread' },
      { d: 10, still: 4.55, box: '0 0 660 420', e: 'Movement · Function · Independence', h: 'Movement is more than motion.', p: EMPOWER, art: (t) => three(t, MOVES.gait), alt: 'The figure walks, trailing ribbons from hands and feet' }] },
    { name: 'Glass anatomy in 3D', nav: 'dots', three: 'login-3d-glass', credit: 1, slides: [
      { d: 10, still: 3.4, box: '0 0 660 420', h: 'Every recovery begins with understanding.', p: 'Assess individual needs and create meaningful rehabilitation goals.', art: (t) => three(t, MOVES.knee), alt: 'A glass figure with a visible skeleton bends one knee while the joint glows and an arc traces its movement' },
      { d: 10, still: 3.6, box: '0 0 660 420', h: 'Restoring movement. Rebuilding confidence.', p: J, art: (t) => three(t, MOVES.shoulder), alt: 'The glass figure raises one arm overhead while the shoulder glows' },
      { d: 10, still: 4.6, box: '0 0 660 420', h: 'Every step is progress.', p: J, art: (t) => three(t, MOVES.gait), alt: 'The glass figure walks while its hips and knees glow in turn' }] },
    { name: 'Motion capture in 3D', nav: 'dots', three: 'login-3d-mocap', credit: 1, slides: [
      { d: 10, still: 4.6, box: '0 0 660 420', e: 'Movement · Function · Independence', h: 'Movement is more than motion.', p: EMPOWER, art: (t) => three(t, MOVES.gait), alt: 'A figure made of points of light walks, with markers on its joints and the paths of its hands and feet behind it' },
      { d: 10, still: 4.2, box: '0 0 660 420', e: 'Movement · Function · Independence', h: 'Every movement matters.', p: EMPOWER, art: (t) => three(t, MOVES.shoulder), alt: 'The figure raises both arms and bends to each side' },
      { d: 10, still: 3, box: '0 0 660 420', e: 'Measurable outcomes', h: 'Make every improvement visible.', p: TRACK, art: (t) => three(t, MOVES.sit), alt: 'The figure lowers into a squat and rises again' }] }
  ];
  const api = { V, look, ICONS };
  if (typeof module !== 'undefined') module.exports = api; else root.LOGIN = api;
})(this);
