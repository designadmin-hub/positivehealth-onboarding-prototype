/* Sign-in page: the variation picker, the slide player and the form. */
(function () {
  const $ = (id) => document.getElementById(id), { V, ICONS, look } = LOGIN;
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || n}</svg>`;
  const PLAY = '<path d="M7 4.5v15l12-7.5z"/>', PAUSE = '<path d="M8 5v14M16 5v14"/>';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  /* 3D scenes by file name: null while loading, false where 3D isn't available. */
  const scenes = {}, gl = () => scenes[V[v].three]; let veil = 0;
  let v = 0, s = 0, t = 0, playing = !still.matches, last = 0;
  const panel = document.querySelector('.story'), art = $('art'), sel = $('var'), nav = $('nav');

  sel.innerHTML = V.map((x, i) => `<option value="${i}">${x.no}. ${x.name}</option>`).join('');

  function draw() {
    const S = V[v].slides[s], L = V[v].slides;
    if (V[v].three && gl() !== false) {
      art.innerHTML = '';
      if (gl()) { gl().render(s, t); gl().el.style.opacity = (Math.min(1, veil / .5) * (playing && s === L.length - 1 ? Math.min(1, (S.d - t) / .5) : 1)).toFixed(3); }
      nav.style.setProperty('--p', Math.min(1, t / S.d).toFixed(4));
      return;
    }
    const o = playing ? Math.min(1, t / .5, Math.max(0, (S.d - t) / .4)) : 1;
    art.innerHTML = `<g opacity="${o.toFixed(3)}">${S.art(t)}</g>`;
    nav.style.setProperty('--p', Math.min(1, t / S.d).toFixed(4));
  }
  function words(first) {
    const S = V[v].slides[s], el = $('words');
    $('eye').textContent = S.e || ''; $('head').textContent = S.h; $('sup').textContent = S.p;
    art.setAttribute('viewBox', S.box || V[v].box || '0 0 640 410');
    $('cap').textContent = S.cap || S.top || '';
    art.setAttribute('aria-label', S.alt);
    if (first || (!S.same && V[v].slides.length > 1)) { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); }
    nav.querySelectorAll('[data-s]').forEach((b) => { const i = +b.dataset.s; b.classList.toggle('on', i === s); if (i === s) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  /* The 3D scene fills the whole panel and centres itself in the free space above the text. */
  function fit() {
    if (!gl()) return;
    const p = document.querySelector('.story').getBoundingClientRect(), a = art.getBoundingClientRect();
    gl().size(p.width, p.height, a.left - p.left + a.width / 2, a.top - p.top + a.height / 2, a.width, a.height); draw();
  }
  function load(name) {
    $('deep').querySelectorAll('canvas').forEach((c) => { c.hidden = c.dataset.for !== name; });
    if (name in scenes) return;
    scenes[name] = null;
    const el = document.createElement('canvas'), get = (f) => import(new URL('js/' + f + '.js?v=' + (window.PH_V || ''), document.baseURI).href);
    el.dataset.for = name; $('deep').appendChild(el);
    Promise.all([get('login-3d'), get(name)]).then(async ([base, m]) => {
      scenes[name] = Object.assign(await m.create(el, base), { el });
      if (V[v].three === name) { veil = playing ? 0 : 1; t = playing ? 0 : V[v].slides[s].still; fit(); }
    }).catch((e) => { console.warn('3D scene not available', e); scenes[name] = false; el.remove(); draw(); });
  }
  function go(i, first, auto) { const L = V[v].slides; if (!auto || i >= L.length) veil = playing ? 0 : 1; s = (i + L.length) % L.length; t = playing ? 0 : L[s].still; words(first); draw(); }
  function pick(i) {
    v = i; const X = V[v], L = X.slides; sel.value = v;
    document.body.dataset.v = X.no;
    const K = look(X.no); Object.entries(K.css).forEach(([k, c]) => panel.style.setProperty(k, c)); panel.classList.toggle('light', K.light);
    nav.className = 'nav-' + (X.nav || 'none');
    $('tabs').innerHTML = X.nav ? L.map((x, k) => `<button type="button" class="dot" data-s="${k}" aria-label="Slide ${k + 1} of ${L.length}"><i></i></button>`).join('') : '';
    $('foot').hidden = !X.foot; $('by').hidden = !X.credit;
    document.body.classList.toggle('is3d', !!X.three); if (X.three) load(X.three);
    history.replaceState(null, '', '?v=' + X.no + (desk ? '&as=front-desk' : ''));
    go(0, true); fit();
  }
  function setPlay(on) { playing = on; veil = 1; const b = $('play'); b.innerHTML = ic(on ? PAUSE : PLAY); b.setAttribute('aria-label', on ? 'Pause animation' : 'Play animation'); b.title = b.getAttribute('aria-label'); draw(); }

  sel.addEventListener('change', () => pick(+sel.value));
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) go(+b.dataset.s); });
  $('prev').addEventListener('click', () => go(s - 1));
  $('next').addEventListener('click', () => go(s + 1));
  $('play').addEventListener('click', () => setPlay(!playing));
  still.addEventListener('change', () => { setPlay(!still.matches); go(s); });
  const aim = { x: 0, y: 0 };
  panel.addEventListener('pointermove', (e) => { const r = panel.getBoundingClientRect(); aim.x = (e.clientX - r.left) / r.width * 2 - 1; aim.y = (e.clientY - r.top) / r.height * 2 - 1; });
  panel.addEventListener('pointerleave', () => { aim.x = aim.y = 0; });
  new ResizeObserver(fit).observe(art);
  window.addEventListener('resize', fit);
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (playing && !(V[v].three && gl() === null)) { t += dt; veil += dt; if (gl()) { const k = gl().tilt; k.x += (aim.x - k.x) * Math.min(1, dt * 3); k.y += (aim.y - k.y) * Math.min(1, dt * 3); } if (t >= V[v].slides[s].d) go(s + 1, false, true); else draw(); }
    requestAnimationFrame(frame);
  }

  /* ---------- form ---------- */
  const desk = new URLSearchParams(location.search).get('as') === 'front-desk'; /* The front desk's Sign out leads here, and signing in leads back */
  const form = $('form'), mail = $('email'), pass = $('pass'), eye = $('see');
  const say = (el, msg) => { $(el.id + '-e').textContent = msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); return !msg; };
  const mailMsg = () => !mail.value.trim() ? 'Enter your email address.' : /^\S+@\S+\.\S+$/.test(mail.value.trim()) ? '' : 'Enter a valid email address.';
  mail.addEventListener('input', () => mail.hasAttribute('aria-invalid') && say(mail, mailMsg()));
  pass.addEventListener('input', () => say(pass, ''));
  eye.addEventListener('click', () => { const on = pass.type === 'password'; pass.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', on); eye.classList.toggle('on', on); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const a = say(mail, mailMsg()), b = say(pass, pass.value ? '' : 'Enter your password.');
    if (!a) mail.focus(); else if (!b) pass.focus();
    else location.href = desk ? '../front-desk/' : './'; /* Prototype: nothing is checked or sent. */
  });

  setPlay(playing);
  pick(Math.max(0, V.findIndex((x) => x.no === parseInt(new URLSearchParams(location.search).get('v'), 10))));
  requestAnimationFrame((n) => { last = n; frame(n); });
})();
