/* Colours the hospital picks under Branding: the primary and secondary colours, the header and the sidebar.
   The secondary colour, the header and the sidebar can follow the primary colour instead of having one of their own. */
(function () {
  window.PH = window.PH || {};
  const KEY = PH.COLOUR_KEY = 'ph-hospital-colours';
  PH.TEAL = '#0F766E';
  /* [name, colour, its sidebar shade] */
  PH.SWATCHES = [
    ['Teal', PH.TEAL, '#0C2B2E'], ['Green', '#2E7034', '#142B18'], ['Blue', '#1F66C1', '#10264A'], ['Navy', '#27457A', '#121F38'],
    ['Purple', '#7A3EA8', '#2A1640'], ['Plum', '#A1316B', '#3A1229'], ['Orange', '#C04A0C', '#3B1B0A'], ['Slate', '#475569', '#1C2430']
  ];
  PH.NEW_COLOURS = () => ({ p: PH.TEAL, x: '#1F66C1', h: null, s: null });

  /* Works out every shade from the four colours, and keeps text readable on any of them.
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
    /* containers are neutral greys, whatever the primary colour is */
    const G = { 'p-50': '#F7F8FA', 'p-75': '#F0F1F5', 'p-100': '#E8EAEF', bg: '#F4F5F7', track: '#E8EAEF' };
    const v = { ...G, p, 'p-on': on(p), h, 'h-on': on(h), s, 's-on': on(s) };
    if (p === '#0F766E') Object.assign(v, { 'p-h': '#0B5F59', 'p-e': p, 'p-t': '#0F6B64', 'p-d': '#0B5A54', 'p-dd': '#084540', 'p-l': '#CFE4E2', 'p-200': '#A9D8D2', 'p-300': '#86BDB7', 'p-400': '#6FB3AC', 'p-i': '#7FD6CC' });
    else {
      const e = until(p, K, W, 3.2), tint = G['p-100'];
      Object.assign(v, { 'p-h': mix(p, v['p-on'] === W ? K : W, .2), 'p-e': e, 'p-t': until(p, K, tint, 4.8), 'p-d': until(p, K, tint, 6.2), 'p-dd': until(p, K, tint, 8.5), 'p-l': mix(W, e, .2), 'p-200': mix(W, e, .36), 'p-300': mix(W, e, .5), 'p-400': mix(W, e, .6), 'p-i': until(p, W, '#1B1F3B', 6) });
    }
    if (h === '#0F766E') Object.assign(v, { 'h-2': '#D9EFEC', 'h-u': s === '#0C2B2E' ? s : h });
    else Object.assign(v, { 'h-2': until(mix(h, v['h-on'], .8), v['h-on'], h, 4.5), 'h-u': h });
    /* the secondary colour: x-e for lines and solid fills, x-t for text, x-50 to x-100 behind it. Without one, all is as the primary colour has it. */
    if (pick.x) {
      const x = pick.x.toUpperCase(), e = until(x, K, W, 3.2), tint = (t) => mix(W, e, t);
      Object.assign(v, { x, 'x-e': e, 'x-on': on(e), 'x-50': tint(.05), 'x-75': tint(.09), 'x-100': tint(.15) });
      v['x-t'] = until(x, K, v['x-100'], 5.5);
    } else Object.assign(v, { x: p, 'x-e': v['p-e'], 'x-on': on(v['p-e']), 'x-50': v['p-50'], 'x-75': v['p-75'], 'x-100': v['p-100'], 'x-t': v['p-t'] });
    /* the avatar: the secondary colour on a light header, white on a coloured one */
    Object.assign(v, v['h-on'] === W ? { ua: W, 'ua-on': v['h-u'] } : con(v['x-e'], h) >= 1.8 ? { ua: v['x-e'], 'ua-on': v['x-on'] } : { ua: W, 'ua-on': v['x-t'] });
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
    /* for the menu styles (js/menu-style.js): the sidebar moved towards another colour, as far as the text on it stays readable */
    const white = con(s, W) < 1.35, sa = v['s-a'], dark = v['s-on'] === W, T = '#5A78B4';
    const go = (to, max, ink, need) => { for (let t = max; t > .01; t -= .03) { const c = mix(s, to, t); if (con(ink, c) >= (need || 4.5)) return c; } return s; };
    const s1 = v['s-1'], s2 = v['s-2'];
    Object.assign(v, { 's-k': white ? 'white' : dark && lum(s) < .035 ? 'dark' : 'mid', 's-a2': mix(sa, v['s-a-on'] === W ? K : W, .1) });
    Object.assign(v, white
      ? { 's-g1': go(sa, .17, s2), 's-g2': go(T, .04, s2), 's-gm': go(T, .1, s2), 's-g3': go(T, .17, s2), 's-g4': go(T, .17, s2) }
      : dark ? { 's-g1': go(mix(sa, W, .06), .85, s1), 's-g2': go(sa, .4, s2), 's-gm': s, 's-g3': go('#000000', .26, s2), 's-g4': go(sa, .6, s2) }
      /* dark text on a bright sidebar: lighter glows only, as another colour could turn muddy between the two */
      : { 's-g1': go(W, .4, s1), 's-g2': go(W, .2, s2), 's-gm': s, 's-g3': s, 's-g4': go(W, .3, s2) });
    /* the search box sits where the glow has half faded */
    let q = .15;
    while (q > 0 && [s, mix(v['s-g2'], v['s-g1'], .5)].some((c) => con(s1, mix(c, v['s-on'], q)) < 4.5)) q -= .01;
    v['s-q'] = Math.round(Math.max(q, 0) * 100) + '%';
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
      if (got.x === null || PH.HEX.test(got.x)) was.x = got.x;
    } catch (e) { /* storage is off, or holds something else */ }
    return was;
  };
  PH.saveColours = (pick) => { try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (e) { /* storage is off */ } };
  PH.paint(PH.savedColours());
})();
