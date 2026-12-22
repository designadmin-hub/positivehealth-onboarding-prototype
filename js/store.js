/* App state, routing, toasts and scenario switching. */
(function () {
  const reduceDefault = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  PH.store = Vue.reactive({
    route: { name: null, id: null, s: null },
    proto: { open: false, slow: false, reduce: reduceDefault, hotspots: false },
    ui: { menu: false, toasts: [], modal: null },
    list: { ready: false, scenario: 'default', role: 'admin', createFails: false, providers: [], status: 'loading', tab: 'all', q: '', lead: 'Anyone', sort: 'golive', filterOpen: false, exiting: null, retrying: false },
    org: { scenario: 'progress', provider: null, state: {}, save: 'saved', savedAt: '09:12', saveMode: 'auto', checkResult: 'ok', flash: null, ready: false }
  });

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
    { id: 'default', label: 'Mixed progress', hint: 'Eight providers: two at risk, two need attention, one ready to create.' },
    { id: 'calm', label: 'All on track', hint: 'Nothing overdue or at risk. Calm KPI tiles.' },
    { id: 'loading', label: 'Loading', hint: 'Skeleton tiles and rows while data loads.' },
    { id: 'error', label: 'Couldn’t load', hint: 'The service fails. Try again recovers.' },
    { id: 'empty', label: 'No providers yet', hint: 'First-run empty state with a call to action.' },
    { id: 'nomatch', label: 'Search finds nothing', hint: 'A search with no results and a way to clear it.' }
  ];
  function calmData() {
    return PH.clone(PH.PROVIDERS).map((p) => Object.assign(p, {
      status: p.status === 'ready' ? 'ready' : 'ontrack', overdue: 0, conflict: false,
      next: Object.assign({}, p.next, { blocked: false }),
      golive: p.id === 'PRV-10048' ? '2026-12-16' : p.golive,
      stages: p.stages.map((s) => (s[0] === 'overdue' || s[0] === 'blocked' ? ['progress', s[1]] : s))
    }));
  }
  PH.applyListScenario = function (name, opts) {
    const L = PH.store.list;
    PH.bumpGen();
    Object.assign(L, { scenario: name, ready: true, filterOpen: false, tab: 'all', q: '', lead: 'Anyone', exiting: null, retrying: false });
    const data = name === 'calm' ? calmData() : name === 'empty' ? [] : PH.clone(PH.PROVIDERS);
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

  /* ---------- Organisation step scenarios ---------- */
  PH.applyOrgScenario = function (name) {
    const O = PH.store.org;
    PH.bumpGen();
    Object.assign(O, { scenario: name, save: 'saved', saveMode: 'auto', checkResult: 'ok', flash: null, ready: false, savedAt: '09:12' });
    O.state = PH.orgPreset(name, O.provider);
  };

  /* ---------- Scenario in the URL, so a link opens the same state ---------- */
  PH.setUrlScenario = function (s) {
    const r = PH.store.route;
    const path = r.name === 'org' ? '#/onboarding/' + r.id + '/organisation' : '#/onboarding';
    const isDefault = r.name === 'org' ? s === PH.defaultOrgScenario(PH.store.org.provider) : s === 'default';
    history.replaceState(null, '', path + (isDefault ? '' : '?s=' + s));
    r.s = isDefault ? null : s;
  };
  PH.setScenario = function (s) {
    if (PH.store.route.name === 'org') PH.applyOrgScenario(s);
    else PH.applyListScenario(s);
    PH.setUrlScenario(s);
  };

  /* Put the current scenario back to its starting point. On the list this also replays the page load. */
  PH.restartScenario = function () {
    if (PH.store.route.name === 'org') PH.applyOrgScenario(PH.store.org.scenario);
    else PH.applyListScenario(PH.store.list.scenario, { firstLoad: true });
  };

  /* ---------- Router ---------- */
  const LIST_IDS = PH.LIST_SCENARIOS.map((x) => x.id);
  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/onboarding';
    const qi = raw.indexOf('?');
    const path = qi > -1 ? raw.slice(0, qi) : raw;
    const q = new URLSearchParams(qi > -1 ? raw.slice(qi + 1) : '');
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'onboarding' && parts[1] && parts[2] === 'organisation') return { name: 'org', id: decodeURIComponent(parts[1]), s: q.get('s') };
    return { name: 'list', id: null, s: q.get('s') };
  }
  function onRoute() {
    const S = PH.store;
    const r = parseHash();
    const prev = S.route;
    const screenChanged = r.name !== prev.name || r.id !== prev.id;
    S.ui.menu = false;
    if (r.name === 'list') {
      const scen = LIST_IDS.indexOf(r.s) > -1 ? r.s : 'default';
      if (!S.list.ready) PH.applyListScenario(scen, { firstLoad: true });
      else if (scen !== S.list.scenario && (r.s || !screenChanged)) PH.applyListScenario(scen);
    } else {
      const p = PH.findProvider(r.id);
      if (!p) { location.replace('#/onboarding'); return; }
      const ids = PH.ORG_SCENARIOS.map((x) => x.id);
      const scen = ids.indexOf(r.s) > -1 ? r.s : PH.defaultOrgScenario(p);
      if (screenChanged || scen !== S.org.scenario) { S.org.provider = p; PH.applyOrgScenario(scen); }
    }
    S.route = r;
    if (screenChanged) window.scrollTo(0, 0);
  }
  PH.startRouter = function () {
    window.addEventListener('hashchange', onRoute);
    onRoute();
  };

  PH.resetPrototype = function () {
    const S = PH.store;
    Object.assign(S.list, { ready: false, role: 'admin', createFails: false, sort: 'golive' });
    Object.assign(S.proto, { slow: false, hotspots: false });
    S.route = { name: null, id: null, s: null };
    S.ui.modal = null;
    if (location.hash === '#/onboarding') onRoute(); else location.hash = '#/onboarding';
    PH.toast('Prototype reset.', 'info');
  };
})();
