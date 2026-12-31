/* App state, routing, toasts and scenario switching. */
(function () {
  const reduceDefault = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The side menu stays the way it was left */
  let navMin = false;
  try { navMin = localStorage.getItem('ph-nav') === 'min'; } catch (e) { /* storage is off */ }

  PH.store = Vue.reactive({
    route: { name: null, id: null, step: null, s: null },
    proto: { open: false, slow: false, reduce: reduceDefault },
    ui: { menu: false, nav: false, navMin, toasts: [], modal: null },
    list: { ready: false, scenario: 'default', role: 'admin', createFails: false, gone: [], providers: [], status: 'loading', tab: 'all', q: '', lead: 'Anyone', sort: 'golive', filterOpen: false, exiting: null, retrying: false },
    /* The open onboarding step. state is that step's answers; kept holds the other steps' while you move between them. run goes up each time a scenario starts. */
    org: { step: 'organisation', scenario: 'progress', provider: null, state: {}, kept: {}, run: 0, save: 'saved', saveBy: '', savedAt: '09:12', saveMode: 'auto', checkResult: 'ok', docCheck: 'pass', flash: null, ready: false }
  });

  /* Flows outside onboarding add themselves here with their routes, screens and scenarios. js/catalogue.js is the first.
     id, menu (its slug in the side menu), path (first part of the address), title(r), parse(parts, q), screen(r), key(r),
     enter(r, entered), scenarios(r), scenario(r), setScenario(s, r), restart(r), reset(), proto (its rows in the Screen dropdown), Controls,
     and badge() (the number beside its name in the side menu; 0 hides it). */
  PH.FLOWS = [];
  PH.defineFlow = (f) => { PH.FLOWS.push(f); };
  PH.flowOf = (name) => PH.FLOWS.find((f) => f.id === name) || null;
  /* A page with unsaved edits sets this. It gets the new address, and returns true to stay. */
  PH.guard = null;

  PH.setNavMin = (v) => {
    PH.store.ui.navMin = v;
    try { localStorage.setItem('ph-nav', v ? 'min' : 'full'); } catch (e) { /* storage is off */ }
  };

  /* Timers belong to the scenario that started them, so switching scenario cancels them. */
  let gen = 0;
  PH.bumpGen = () => { gen++; };
  PH.delay = (ms) => (PH.store.proto.slow ? Math.round(ms * 2.8) : ms);
  PH.later = (ms, fn) => { const g = gen; setTimeout(() => { if (g === gen) fn(); }, ms); };

  /* Toasts */
  let toastId = 0;
  PH.toast = function (text, kind, action) {
    const t = { id: ++toastId, text, kind: kind || 'info', action: action || null, ms: kind === 'error' ? 6500 : 4200 };
    const list = PH.store.ui.toasts;
    list.push(t);
    if (list.length > 3) list.shift();
    t.timer = setTimeout(() => PH.dismissToast(t.id), t.ms);
  };
  /* Copy text, with a fallback for browsers that block the clipboard API */
  PH.copyText = (text) => {
    const old = () => {
      const el = document.createElement('textarea');
      el.value = text; el.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(el); el.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      el.remove();
      return ok;
    };
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).then(() => true, old) : Promise.resolve(old());
  };
  PH.dismissToast = (id) => {
    const list = PH.store.ui.toasts;
    const i = list.findIndex((t) => t.id === id);
    if (i > -1) list.splice(i, 1);
  };
  PH.soon = (label) => PH.toast(label + ' isn’t part of this prototype.', 'info');
  PH.go = (hash) => { if (location.hash === hash) onRoute(); else location.hash = hash; };

  /* ---------- Onboarding list scenarios ---------- */
  PH.LIST_SCENARIOS = [
    { id: 'default', label: 'Mixed progress' },
    { id: 'calm', label: 'All on track' },
    { id: 'loading', label: 'Loading' },
    { id: 'error', label: 'Couldn’t load' },
    { id: 'empty', label: 'No providers yet' },
    { id: 'nomatch', label: 'Search finds nothing' }
  ];
  function calmData() {
    return PH.clone(PH.PROVIDERS).map((p) => Object.assign(p, {
      status: p.status === 'ready' ? 'ready' : 'ontrack', overdue: 0, conflict: false,
      next: Object.assign({}, p.next, { blocked: false }),
      golive: p.id === 'PRV-10047' ? '2026-12-16' : p.golive,
      stages: p.stages.map((s) => (s[0] === 'overdue' || s[0] === 'blocked' ? ['progress', s[1]] : s))
    }));
  }
  PH.applyListScenario = function (name, opts) {
    const L = PH.store.list;
    PH.bumpGen();
    Object.assign(L, { scenario: name, ready: true, filterOpen: false, tab: 'all', q: '', lead: 'Anyone', exiting: null, retrying: false });
    /* A provider created in Final review has left the list by the time you get back to it */
    const left = (p) => !(opts && opts.entering && L.gone.indexOf(p.id) > -1);
    const data = (name === 'calm' ? calmData() : name === 'empty' ? [] : PH.clone(PH.PROVIDERS)).filter(left);
    if (name === 'nomatch') L.q = 'Apollo';
    L.status = 'loading';
    if (name === 'loading') { L.providers = data; return; }
    PH.later(PH.delay(opts && opts.firstLoad ? 750 : 380), () => {
      if (name === 'error') { L.status = 'error'; return; }
      L.providers = data;
      L.status = 'ready';
    });
  };
  PH.retryList = function () {
    const L = PH.store.list;
    L.retrying = true;
    PH.later(PH.delay(1000), () => {
      L.retrying = false;
      L.scenario = 'default';
      PH.setUrlScenario('default');
      L.providers = PH.clone(PH.PROVIDERS);
      L.status = 'ready';
      PH.toast('Providers loaded.', 'success');
    });
  };

  /* ---------- Onboarding step scenarios ---------- */
  /* keep: the step opened by itself, so what the other steps hold stays. A scenario picked by name starts afresh. */
  PH.applyOrgScenario = function (name, keep) {
    const O = PH.store.org;
    PH.bumpGen();
    if (!keep && O.step !== 'review') PH.dropReview();
    Object.assign(O, FRESH, { scenario: name, savedAt: '09:12', run: O.run + 1 });
    O.state = PH.stepOf(O.step).preset(name, O.provider, keep);
  };
  const FRESH = { save: 'saved', saveBy: '', saveMode: 'auto', checkResult: 'ok', docCheck: 'pass', flash: null, ready: false };
  /* Moving between steps: put this one's answers aside, and pick up where the other one was left */
  function keepStep(O) {
    Object.assign(O.state, { drawer: null, view: null, checking: false });
    /* A save still on its way counts as done */
    O.kept[O.step] = { scenario: O.scenario, state: O.state, savedAt: O.save === 'saving' ? new Date().toTimeString().slice(0, 5) : O.savedAt };
  }
  function resumeStep(O, was) {
    PH.bumpGen();
    /* A step whose state moved on while it was away says which scenario it is in now */
    const d = PH.stepOf(O.step);
    Object.assign(O, FRESH, { scenario: d.now ? d.now(was.state) : was.scenario, state: was.state, savedAt: was.savedAt, run: O.run + 1 });
  }

  /* ---------- Scenario in the URL, so a link opens the same state ---------- */
  PH.setUrlScenario = function (s) {
    const r = PH.store.route;
    if (PH.flowOf(r.name)) return;
    const path = r.name === 'org' ? PH.stepHash(r.id, r.step) : '#/onboarding';
    const isDefault = r.name === 'org' ? s === PH.stepOf(r.step).def(PH.store.org.provider) : s === 'default';
    history.replaceState(null, '', path + (isDefault ? '' : '?s=' + s));
    r.s = isDefault ? null : s;
  };
  PH.setScenario = function (s) {
    const flow = PH.flowOf(PH.store.route.name);
    if (flow) { flow.setScenario(s, PH.store.route); return; }
    if (PH.store.route.name === 'org') PH.applyOrgScenario(s);
    else PH.applyListScenario(s);
    PH.setUrlScenario(s);
  };

  /* Put the current scenario back to its starting point. On the list this also replays the page load. */
  PH.restartScenario = function () {
    const flow = PH.flowOf(PH.store.route.name);
    if (flow) { flow.restart(PH.store.route); return; }
    if (PH.store.route.name === 'org') PH.applyOrgScenario(PH.store.org.scenario);
    else PH.applyListScenario(PH.store.list.scenario, { firstLoad: true });
  };

  /* ---------- Router ---------- */
  const LIST_IDS = PH.LIST_SCENARIOS.map((x) => x.id);
  function parseHash() {
    /* KD Hospitals had another number until 31 Dec 2026. Links copied before then still open. */
    const raw = location.hash.replace(/^#/, '').replace('PRV-10048', 'PRV-10047') || '/onboarding';
    const qi = raw.indexOf('?');
    const path = qi > -1 ? raw.slice(0, qi) : raw;
    const q = new URLSearchParams(qi > -1 ? raw.slice(qi + 1) : '');
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'onboarding' && parts[1] && PH.STEPS.some((x) => x.id === parts[2])) return { name: 'org', id: decodeURIComponent(parts[1]), step: parts[2], s: q.get('s') };
    const flow = PH.FLOWS.find((f) => f.path === parts[0] || (parts[0] === 'menu' && f.menu === parts[1]));
    if (flow) return Object.assign({ name: flow.id, id: null, step: null, s: q.get('s') }, flow.parse(parts[0] === 'menu' ? [flow.path] : parts, q));
    if (parts[0] === 'menu' && PH.findMenu(parts[1])) return { name: 'menu', id: parts[1], step: null, s: null };
    return { name: 'list', id: null, step: null, s: q.get('s') };
  }
  function onRoute() {
    const S = PH.store;
    const r = parseHash(), flow = PH.flowOf(r.name);
    if (PH.guard && PH.guard(r, location.hash)) return;
    const prev = S.route;
    const entered = r.name !== prev.name || r.id !== prev.id, screenChanged = entered || r.step !== prev.step;
    let resumed = false;
    S.ui.menu = false;
    S.ui.nav = false;
    if (flow) flow.enter(r, entered, screenChanged);
    else if (r.name === 'list') {
      const scen = LIST_IDS.indexOf(r.s) > -1 ? r.s : 'default';
      if (!S.list.ready) PH.applyListScenario(scen, { firstLoad: true, entering: true });
      else if (scen !== S.list.scenario && (r.s || !screenChanged)) PH.applyListScenario(scen);
    } else if (r.name === 'org') {
      const p = PH.findProvider(r.id);
      if (!p) { location.replace('#/onboarding'); return; }
      const O = S.org, d = PH.stepOf(r.step), asked = d.scenarios.some((x) => x.id === r.s);
      if (entered) Object.assign(O, { provider: p, kept: {} });
      else if (screenChanged) keepStep(O);
      O.step = r.step;
      const scen = asked ? r.s : d.def(p), was = O.kept[r.step];
      if (screenChanged && !asked && was) { resumeStep(O, was); resumed = true; }
      else if (screenChanged || scen !== O.scenario) PH.applyOrgScenario(scen, !asked);
    }
    S.route = r;
    document.title = (flow ? flow.title(r) : 'Provider onboarding') + ' · PositiveHealth prototype';
    if (resumed) PH.setUrlScenario(S.org.scenario);
    if (screenChanged) window.scrollTo(0, 0);
  }
  PH.startRouter = function () {
    window.addEventListener('hashchange', onRoute);
    onRoute();
  };

  PH.resetPrototype = function () {
    const S = PH.store;
    Object.assign(S.list, { ready: false, role: 'admin', createFails: false, gone: [], sort: 'golive' });
    Object.assign(S.proto, { slow: false });
    PH.FLOWS.forEach((f) => f.reset());
    PH.setNavMin(false);
    S.route = { name: null, id: null, step: null, s: null };
    S.ui.modal = null;
    if (location.hash === '#/onboarding') onRoute(); else location.hash = '#/onboarding';
    PH.toast('Prototype reset.', 'info');
  };
})();
