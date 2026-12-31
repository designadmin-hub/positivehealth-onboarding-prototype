/* Colours the hospital picks under Branding: the primary colour, the header and the sidebar.
   The header and the sidebar follow the primary colour until they get one of their own. */
(function () {
  window.PH = window.PH || {};
  const KEY = 'ph-hospital-colours';
  PH.TEAL = '#0F766E';
  /* [name, colour, its sidebar shade] */
  PH.SWATCHES = [
    ['Teal', PH.TEAL, '#0C2B2E'], ['Green', '#2E7034', '#142B18'], ['Blue', '#1F66C1', '#10264A'], ['Navy', '#27457A', '#121F38'],
    ['Purple', '#7A3EA8', '#2A1640'], ['Plum', '#A1316B', '#3A1229'], ['Orange', '#C04A0C', '#3B1B0A'], ['Slate', '#475569', '#1C2430']
  ];
  PH.NEW_COLOURS = () => ({ p: PH.TEAL, h: null, s: null });

  /* Works out every shade from the three colours, and keeps text readable on any of them.
     Uses nothing from outside, because the canvas boards run a copy of it. */
  PH.themeVars = function (pick) {
    const DEEP = { '#0F766E': '#0C2B2E', '#2E7034': '#142B18', '#1F66C1': '#10264A', '#27457A': '#121F38', '#7A3EA8': '#2A1640', '#A1316B': '#3A1229', '#C04A0C': '#3B1B0A', '#475569': '#1C2430' };
    const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };
    const lum = (c) => rgb(c).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const W = '#FFFFFF', K = '#05060F';
    const on = (c) => (con(W, c) >= 4.5 || con(W, c) >= con(K, c) ? W : K);
    /* the nearest shade on the way from a to b that stands out enough on bg */
    const until = (a, b, bg, need) => { for (let t = 0; t < 1; t += .04) { const c = mix(a, b, t); if (con(c, bg) >= need) return c; } return b; };
    const p = pick.p.toUpperCase(), h = (pick.h || p).toUpperCase(), s = (pick.s || DEEP[p] || mix(p, '#05070F', .68)).toUpperCase();
    const v = { p, 'p-on': on(p), h, 'h-on': on(h), s, 's-on': on(s) };
    if (p === '#0F766E') Object.assign(v, { 'p-h': '#0B5F59', 'p-e': p, 'p-t': '#0F6B64', 'p-d': '#0B5A54', 'p-dd': '#084540', 'p-50': '#F0FAF8', 'p-75': '#E6F5F3', 'p-100': '#DDF1EE', 'p-l': '#CFE4E2', 'p-200': '#A9D8D2', 'p-300': '#86BDB7', 'p-400': '#6FB3AC', 'p-i': '#7FD6CC', bg: '#EFF4F4', track: '#E8EEEE' });
    else {
      const e = until(p, K, W, 3.2), tint = mix(W, e, .14);
      Object.assign(v, { 'p-h': mix(p, v['p-on'] === W ? K : W, .2), 'p-e': e, 'p-t': until(p, K, tint, 4.8), 'p-d': until(p, K, tint, 6.2), 'p-dd': until(p, K, tint, 8.5), 'p-50': mix(W, e, .06), 'p-75': mix(W, e, .1), 'p-100': tint, 'p-l': mix(W, e, .2), 'p-200': mix(W, e, .36), 'p-300': mix(W, e, .5), 'p-400': mix(W, e, .6), 'p-i': until(p, W, '#1B1F3B', 6), bg: mix('#F2F4F7', p, .03), track: mix('#EAEDF1', p, .03) });
    }
    if (h === '#0F766E') Object.assign(v, { 'h-2': '#D9EFEC', 'h-u': s === '#0C2B2E' ? s : h });
    else Object.assign(v, { 'h-2': until(mix(h, v['h-on'], .8), v['h-on'], h, 4.5), 'h-u': h });
    v['h-b'] = con(h, W) < 1.35 ? '#D5D9E6' : h;
    v['s-b'] = con(s, W) < 1.35 ? '#D5D9E6' : s;
    /* the open menu takes the primary colour, unless that would vanish into the sidebar */
    v['s-a'] = con(p, s) >= 1.4 ? p : mix(s, v['s-on'], .2);
    v['s-a-on'] = on(v['s-a']);
    v['s-n'] = v['s-a'] === '#0F766E' ? '#0F6B64' : v['s-a'];
    if (s === '#0C2B2E') Object.assign(v, { 's-1': '#E0EEED', 's-2': '#BFDAD8', 's-3': '#93BDBB', 's-f': '#5EEAD4', 's-tip': '#071E20', 's-nb': '#14857C' });
    else {
      const o = v['s-on'], step = (t, need) => until(mix(s, o, t), o, s, need);
      Object.assign(v, { 's-1': step(.88, 7), 's-2': step(.74, 5.5), 's-3': step(.56, 4.6), 's-f': step(.7, 4.5), 's-tip': o === W ? mix(s, '#000000', .35) : '#1B1F3B', 's-nb': mix(s, o, .25) });
    }
    return v;
  };

  PH.HEX = /^#[0-9A-F]{6}$/i;
  PH.paint = (pick) => { const v = PH.themeVars(pick); Object.keys(v).forEach((k) => document.documentElement.style.setProperty('--' + k, v[k])); };
  PH.savedColours = () => {
    const was = PH.NEW_COLOURS();
    try {
      const got = JSON.parse(localStorage.getItem(KEY)) || {};
      if (PH.HEX.test(got.p)) was.p = got.p;
      ['h', 's'].forEach((k) => { if (PH.HEX.test(got[k])) was[k] = got[k]; });
    } catch (e) { /* storage is off, or holds something else */ }
    return was;
  };
  PH.saveColours = (pick) => { try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (e) { /* storage is off */ } };
  PH.paint(PH.savedColours());
})();
