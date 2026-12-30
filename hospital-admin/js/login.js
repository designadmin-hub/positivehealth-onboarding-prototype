/* Sign-in page: the variation picker, the slide player and the form. */
(function () {
  const $ = (id) => document.getElementById(id), { V, ICONS } = LOGIN;
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || n}</svg>`;
  const PLAY = '<path d="M7 4.5v15l12-7.5z"/>', PAUSE = '<path d="M8 5v14M16 5v14"/>';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let v = 0, s = 0, t = 0, playing = !still.matches, last = 0;
  const art = $('art'), sel = $('var'), nav = $('nav');

  sel.innerHTML = V.map((x, i) => `<option value="${i}">${i + 1}. ${x.name}</option>`).join('');

  function draw() {
    const S = V[v].slides[s], o = playing ? Math.min(1, t / .5, Math.max(0, (S.d - t) / .4)) : 1;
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
    nav.querySelectorAll('[data-s]').forEach((b) => { const i = +b.dataset.s; b.classList.toggle('on', i === s); b.classList.toggle('done', i < s); if (i === s) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function go(i, first) { const L = V[v].slides; s = (i + L.length) % L.length; t = playing ? 0 : L[s].still; words(first); draw(); }
  function pick(i) {
    v = i; const X = V[v], L = X.slides; sel.value = v;
    document.body.dataset.v = v + 1;
    nav.className = 'nav-' + (X.nav || 'none');
    $('tabs').innerHTML = X.nav === 'stages' ? L.map((x, k) => `<button type="button" class="stage" data-s="${k}"><i></i>${ic(x.ic)}${x.tab}</button>`).join('')
      : X.nav ? L.map((x, k) => `<button type="button" class="dot" data-s="${k}" aria-label="Slide ${k + 1} of ${L.length}"><i></i></button>`).join('') : '';
    $('foot').hidden = !X.foot;
    history.replaceState(null, '', '?v=' + (v + 1));
    go(0, true);
  }
  function setPlay(on) { playing = on; const b = $('play'); b.innerHTML = ic(on ? PAUSE : PLAY); b.setAttribute('aria-label', on ? 'Pause animation' : 'Play animation'); b.title = b.getAttribute('aria-label'); draw(); }

  sel.addEventListener('change', () => pick(+sel.value));
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) go(+b.dataset.s); });
  $('prev').addEventListener('click', () => go(s - 1));
  $('next').addEventListener('click', () => go(s + 1));
  $('play').addEventListener('click', () => setPlay(!playing));
  still.addEventListener('change', () => { setPlay(!still.matches); go(s); });
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (playing) { t += dt; if (t >= V[v].slides[s].d) go(s + 1); else draw(); }
    requestAnimationFrame(frame);
  }

  /* ---------- form ---------- */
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
    else location.href = './'; /* Prototype: nothing is checked or sent. */
  });

  setPlay(playing);
  pick(Math.max(0, Math.min(V.length, parseInt(new URLSearchParams(location.search).get('v'), 10) || 1) - 1));
  requestAnimationFrame((n) => { last = n; frame(n); });
})();
