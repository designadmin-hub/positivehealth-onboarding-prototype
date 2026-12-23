/* Module catalogue, the configuration workspace: its values, drafts, checks and scenarios. js/module-config-pages.js draws it.
   A configuration is { profile, org, fac }. org and fac hold only values someone set themselves, so where a value comes from is recorded, never guessed. */
(function () {
  const C = PH.CAT.C, KD = PH.CAT.KD, focusOn = PH.catFocus, can = PH.catCan, clone = PH.clone;

  /* ---------- What can be configured ---------- */
  const SECTIONS = [
    { id: 'overview', l: 'Overview' }, { id: 'capabilities', l: 'Clinical capabilities' }, { id: 'workflows', l: 'Workflows' }, { id: 'forms', l: 'Forms and approvals' }, { id: 'scheduling', l: 'Scheduling' }, { id: 'billing', l: 'Billing' }, { id: 'experience', l: 'Patient experience' }, { id: 'reports', l: 'Reports' },
    { id: 'preview', l: 'Preview' }, { id: 'review', l: 'Review changes' }, { id: 'history', l: 'Publish history' }
  ];
  /* The page each capability is set on. Every one of the twenty has exactly one place. */
  const AT = { consult: 'workflows', plan: 'workflows', soap: 'forms', sessions: 'scheduling', sched: 'scheduling', packages: 'billing', billint: 'billing', prom: 'experience', prem: 'experience', outcomes: 'reports' };
  const WHERE = 'Walk-in and referral services, assessment requests, care-plan therapies';
  const FIRST = ['Consultant-first', 'Therapist-first'];
  const SETTINGS = [{ id: 'first', l: 'Workflow type', cat: 'Workflow', sec: 'workflows', k: 'pick' }];
  PH.REHAB_CAPS.forEach((g) => g.items.forEach((x) => SETTINGS.push({ id: x[0], l: x[1], cat: g.h, sec: AT[x[0]] || 'capabilities', k: 'sw', where: g.h === 'Clinical disciplines' ? WHERE : '' })));
  const setOf = (id) => SETTINGS.find((s) => s.id === id);
  const DISC = PH.REHAB_CAPS[0].items.map((x) => x[0]), CARE = PH.REHAB_CAPS[1].items.map((x) => x[0]);

  /* ---------- Provider profiles ---------- */
  const profile = (id, l, disc, care, first) => ({ id, l, disc, care, first, v: Object.assign({ first }, DISC.reduce((a, k) => Object.assign(a, { [k]: disc.indexOf(k) > -1 }), {}), CARE.reduce((a, k) => Object.assign(a, { [k]: care.indexOf(k) > -1 }), {})) });
  const PROFILES = [
    profile('hospital', 'Hospital Rehab Department', DISC, CARE, FIRST[0]),
    profile('centre', 'Multidisciplinary Rehab Centre', ['physio', 'ot', 'speech', 'psych'], ['opd', 'home', 'day'], FIRST[0]),
    profile('physio', 'Physiotherapy Clinic', ['physio'], ['opd'], FIRST[1]),
    profile('ot', 'Occupational Therapy Clinic', ['ot'], ['opd'], FIRST[1]),
    profile('swallow', 'Physio and Swallowing Service', ['physio', 'swallow'], ['opd', 'ipd'], FIRST[0])
  ];
  const profOf = (id) => PROFILES.find((p) => p.id === id) || null;

  /* ---------- Working out a value ---------- */
  const base = (d, id) => { const p = profOf(d.profile); if (p && id in p.v) return p.v[id]; return id === 'first' ? FIRST[0] : !(d.old && id === 'prem'); };
  /* The value at a scope ('all' or a facility), where it comes from, and whether this scope set it itself */
  const eff = (d, id, at) => {
    if (!d) return { v: null, src: '', own: false };
    if (at !== 'all' && d.fac[at] && id in d.fac[at]) return { v: d.fac[at][id], src: 'fac', own: true };
    if (id in d.org) return { v: d.org[id], src: 'org', own: at === 'all' };
    return { v: base(d, id), src: 'tpl', own: false };
  };
  const srcText = (e, at) => ({ fac: 'Facility override', org: at === 'all' ? 'Organisation override' : 'Inherited from organisation', tpl: 'Inherited from platform', '': '' }[e.src]);
  const show = (v) => (v === true ? 'On' : v === false ? 'Off' : v === null || v === undefined ? 'Not published' : v);
  const facName = (at, facs) => (at === 'all' ? 'All facilities' : (facs.find((f) => f.id === at) || { name: at }).name);
  /* Every setting that differs between two configurations, at each scope that sets it */
  const diffs = (a, b, facs) => {
    const out = [];
    if (((a && a.profile) || null) !== b.profile) out.push({ key: 'profile', id: 'profile', l: 'Provider profile', at: 'all', a: a && a.profile ? profOf(a.profile).l : 'Not chosen', b: b.profile ? profOf(b.profile).l : 'Not chosen', src: '', sec: 'overview' });
    SETTINGS.forEach((s) => {
      ['all'].concat(facs.map((f) => f.id)).forEach((at) => {
        const x = eff(a, s.id, at), y = eff(b, s.id, at);
        if (at !== 'all' && !x.own && !y.own) return;
        if (x.v !== y.v || x.own !== y.own) out.push({ key: s.id + '@' + at, id: s.id, l: s.l, at, a: show(x.v), b: show(y.v), from: x.v, to: y.v, src: srcText(y, at), sec: s.sec });
      });
    });
    return out;
  };

  /* ---------- What each provider has published and drafted ---------- */
  const fresh = () => ({ profile: null, org: {}, fac: {} });
  const PSYCH = { profile: 'hospital', org: { psych: false }, fac: {} };
  const asDraft = (d, b) => ({ data: clone(d), at: '09:12', by: 'You', from: b.pub ? b.pub.ver : 0 });
  const seedBook = (id) => {
    if (id !== KD) return { pub: null, draft: null, next: null, hist: [] };
    const at = (org) => ({ profile: 'hospital', org, fac: {} });
    const row = (ver, by, on, effective, sum, data) => ({ ver, by, on, effective, at: 'all', sum, data });
    /* v4 and its date come from the old screen. The versions before it, and who published them, are samples. */
    const hist = [
      row(4, 'Jeeva Kumar', '2 Nov 2026, 17:20', '2026-11-03', 'Nutrition turned on', at({})),
      row(3, 'Meghna Pillai', '5 Oct 2026, 11:05', '2026-10-05', 'Psychology turned on', at({ nutrition: false })),
      row(2, 'Jeeva Kumar', '7 Sep 2026, 15:40', '2026-09-08', 'PREM turned on', at({ nutrition: false, psych: false })),
      row(1, 'Meghna Pillai', '10 Aug 2026, 10:15', '2026-08-10', 'First publication', at({ nutrition: false, psych: false, prem: false }))
    ];
    const b = { pub: { ver: 4, effective: '2026-11-03', data: clone(hist[0].data) }, draft: null, next: null, hist };
    b.draft = asDraft(PSYCH, b);
    return b;
  };
  C.books = {};
  const book = PH.cfgBook = (id) => { if (!C.books[id]) C.books[id] = seedBook(id); return C.books[id]; };

  /* Active treatment plans and future appointments for each service: sample figures, labelled so wherever they show */
  const USE = { physio: [48, 36], ot: [21, 17], speech: [14, 11], swallow: [9, 6], psych: [12, 9], nutrition: [16, 10], opd: [52, 41], ipd: [19, 8], home: [11, 13], day: [15, 12] };

  /* ---------- Scenarios ---------- */
  const S = (id, label) => ({ id, label });
  const SCEN = {
    edit: [S('progress', 'Draft in progress'), S('clean', 'Nothing changed'), S('unsaved', 'Unsaved changes'), S('scope', 'Changing scope with unsaved changes'), S('facility', 'Facility with its own values'), S('profile', 'Profile that changes overrides'), S('template', 'Platform template updated'), S('conflict', 'Two people editing'), S('savefail', 'Draft couldn’t be saved'), S('invalid', 'Validation errors'), S('missing', 'A dependency is missing'), S('first', 'Never published'), S('notentitled', 'Module not assigned'), S('lost', 'Module taken away'), S('beta', 'Module in beta'), S('readonly', 'Read-only'), S('loading', 'Loading'), S('error', 'Couldn’t load')],
    preview: [S('progress', 'Preview the draft'), S('clean', 'Nothing changed')],
    review: [S('progress', 'Ready, with a warning'), S('info', 'Ready, nothing to check'), S('invalid', 'Blocked'), S('missing', 'Blocked by a dependency'), S('clean', 'Nothing to review'), S('approval', 'Needs approval'), S('waiting', 'Waiting for approval'), S('approved', 'Approved'), S('noperm', 'Can’t publish'), S('confirm', 'Confirm publishing'), S('pubfail', 'Publishing failed'), S('published', 'Published'), S('scheduled', 'Scheduled')],
    history: [S('progress', 'Four versions'), S('compare', 'Comparing two versions'), S('restored', 'Restoring a version'), S('first', 'Never published')]
  };
  const kindOf = (sec) => (SCEN[sec] ? sec : 'edit');
  /* The workspace itself. work is what is on the page now; the saved draft and the published version live in the provider's book. */
  const blank = () => ({ scenario: 'progress', prov: null, fac: 'all', sec: 'overview', status: 'ready', retrying: false, work: fresh(), q: '', cat: 'all', only: false, pick: null, drawer: null, dialog: null, saving: false, saveErr: false, saveFails: false, pubFails: false, approval: 'none', effective: PH.TODAY, note: '', autoNote: '', noteBad: false, seen: false, done: null, conflict: null, tplNew: false, lost: false, denied: false, as: 'therapist', of: 'draft', from: 'overview' });
  const cfg = Object.assign(C.cfg, blank(), { run: 0, roleSet: false });
  const facs = () => PH.provFacs(cfg.prov);
  const saved = () => { const b = book(cfg.prov); return b.draft ? b.draft.data : b.pub ? b.pub.data : fresh(); };
  const unsaved = () => diffs(saved(), cfg.work, facs());
  const changes = () => { const b = book(cfg.prov); return diffs(b.pub && b.pub.data, cfg.work, facs()); };
  const now = () => new Date().toTimeString().slice(0, 5);
  const PUB_ERR = 'Couldn’t publish. The live environment hasn’t changed and your draft is safe. Try again.';

  /* Opens a provider as it was left */
  function open(prov, sec) {
    Object.assign(cfg, blank(), { run: cfg.run + 1, prov, sec });
    cfg.work = clone(saved());
    if (!PH.hasRehab(prov)) cfg.scenario = 'notentitled'; else if (!book(prov).pub) cfg.scenario = 'first';
  }
  function apply(s, r) {
    const prov = r.prov, is = (...l) => l.indexOf(s) > -1;
    PH.bumpGen();
    if (is('readonly', 'noperm')) C.role = s === 'readonly' ? 'viewer' : 'editor'; else if (cfg.roleSet) C.role = 'admin';
    cfg.roleSet = is('readonly', 'noperm');
    C.gaps = s === 'missing' ? { [prov]: ['appointments', 'inventory'] } : {};
    C.beta = s === 'beta';
    C.books[prov] = seedBook(prov);
    const b = C.books[prov], draft = (d) => { b.draft = asDraft(d, b); };
    let work = null;
    if (prov === KD) {
      if (is('clean', 'scope', 'savefail', 'template', 'first', 'notentitled', 'lost', 'beta')) b.draft = null;
      if (is('scope', 'savefail', 'unsaved')) work = { profile: 'hospital', org: { psych: false, home: false }, fac: {} };
      if (s === 'first') Object.assign(b, { pub: null, hist: [] });
      if (s === 'template') b.pub.data.old = true;
      if (s === 'facility') { b.pub.data.fac = { ahmedabad: { swallow: false } }; draft({ profile: 'hospital', org: {}, fac: { ahmedabad: { swallow: false, nutrition: false } } }); }
      if (s === 'profile') { b.pub.data.fac = { ahmedabad: { nutrition: true } }; draft({ profile: 'hospital', org: { psych: false }, fac: { ahmedabad: { nutrition: true } } }); }
      if (s === 'info') { b.pub.data.org = { nutrition: false }; draft({ profile: 'hospital', org: {}, fac: {} }); }
      if (s === 'invalid') draft({ profile: 'hospital', org: { opd: false, ipd: false, home: false, day: false }, fac: {} });
    }
    open(prov, r.sec);
    cfg.scenario = s;
    if (work) cfg.work = work;
    if (s === 'facility') cfg.fac = 'ahmedabad';
    if (s === 'template') cfg.tplNew = true;
    if (s === 'savefail') Object.assign(cfg, { saveFails: true, saveErr: true });
    if (s === 'conflict') cfg.conflict = { by: 'Ananya Rao', at: '09:20', data: { profile: 'hospital', org: { speech: false }, fac: {} } };
    if (s === 'scope') cfg.dialog = { k: 'leave', to: 'KD Hospital, Ahmedabad', go: () => { cfg.fac = 'ahmedabad'; } };
    if (s === 'profile') { cfg.pick = 'physio'; openProfile('physio'); }
    if (s === 'notentitled') cfg.denied = true;
    if (s === 'lost') cfg.lost = true;
    if (is('loading', 'error')) cfg.status = s;
    cfg.approval = { approval: 'ask', waiting: 'wait', approved: 'ok' }[s] || 'none';
    if (is('approval', 'waiting', 'approved', 'confirm', 'pubfail', 'published', 'scheduled')) cfg.seen = true;
    if (s === 'scheduled') cfg.effective = '2026-12-10';
    setNote();
    if (is('confirm', 'pubfail')) cfg.dialog = { k: 'publish', busy: false, err: s === 'pubfail' ? PUB_ERR : '' };
    if (s === 'pubfail') cfg.pubFails = true;
    if (is('published', 'scheduled')) finish();
    if (s === 'compare') cfg.drawer = { k: 'compare', a: 3, b: 4 };
    if (s === 'restored') cfg.dialog = { k: 'restore', ver: 3 };
  }
  /* The publication notes start with the changes in words, and stay as typed once someone edits them */
  const line = (d) => (d.id === 'profile' ? 'Profile changed to ' + d.b : d.id === 'first' ? 'Workflow changed to ' + d.b : d.l + (d.from === d.to ? ' set separately' : d.to ? ' turned on' : ' turned off')) + (d.at === 'all' ? '' : ' at ' + facName(d.at, facs()));
  const setNote = () => {
    const l = changes(), n = !book(cfg.prov).pub ? 'First publication' : l.slice(0, 3).map(line).join(', ') + (l.length > 3 ? ' and ' + (l.length - 3) + ' more' : '');
    if (cfg.note === cfg.autoNote) cfg.note = n;
    cfg.autoNote = n;
  };

  /* ---------- Unsaved edits are safe while moving about ---------- */
  const here = () => PH.store.route.name === 'catalogue' && PH.store.route.step === 'configure';
  PH.guard = (r, hash) => {
    if (!here() || (r.name === 'catalogue' && r.step === 'configure' && r.prov === cfg.prov) || !unsaved().length) return false;
    history.replaceState(null, '', PH.cfgHash(cfg.prov, cfg.sec));
    cfg.dialog = { k: 'leave', to: r.step === 'configure' ? PH.provOf(r.prov).name : '', go: () => PH.go(hash) };
    return true;
  };
  window.addEventListener('beforeunload', (e) => { if (here() && unsaved().length) e.preventDefault(); });

  /* ---------- Actions ---------- */
  const go = (sec) => PH.go(PH.cfgHash(cfg.prov, sec));
  /* Any edit makes an earlier approval or tick out of date */
  const edit = (fn) => { const w = clone(cfg.work); fn(w); Object.assign(cfg, { work: w, seen: false, approval: cfg.approval === 'none' ? 'none' : 'ask' }); };
  const dropFac = (w, at, id) => { delete w.fac[at][id]; if (!Object.keys(w.fac[at]).length) delete w.fac[at]; };
  const setVal = (id, v) => edit((w) => { if (cfg.fac === 'all') w.org[id] = v; else (w.fac[cfg.fac] = w.fac[cfg.fac] || {})[id] = v; });
  const resetVal = (s) => { edit((w) => { if (cfg.fac === 'all') delete w.org[s.id]; else dropFac(w, cfg.fac, s.id); }); focusOn('#set-' + s.id); };
  const save = (then, quiet) => {
    if (cfg.conflict) { cfg.dialog = null; cfg.drawer = { k: 'conflict' }; return; }
    cfg.saving = true;
    setTimeout(() => {
      cfg.saving = false;
      if (cfg.saveFails) { cfg.saveErr = true; if (cfg.dialog) cfg.dialog.err = 'Couldn’t save the draft. Your changes are still here.'; else PH.toast('Couldn’t save the draft. Your changes are still here.', 'error'); return; }
      const b = book(cfg.prov);
      cfg.saveErr = false;
      b.draft = changes().length ? { data: clone(cfg.work), at: now(), by: 'You', from: b.draft ? b.draft.from : b.pub ? b.pub.ver : 0 } : null;
      if (!quiet) PH.toast('Draft saved.', 'success');
      if (then) then();
    }, PH.delay(550));
  };
  const discard = () => { const before = clone(cfg.work), n = unsaved().length; cfg.work = clone(saved()); cfg.saveErr = false; PH.toast(n + (n === 1 ? ' change' : ' changes') + ' discarded.', 'info', { label: 'Undo', run: () => { cfg.work = before; } }); };
  const review = () => (unsaved().length ? save(() => go('review'), true) : go('review'));
  function openProfile(id) {
    const w = cfg.work, keep = {};
    Object.keys(w.org).forEach((k) => { keep[k + '@all'] = true; });
    Object.keys(w.fac).forEach((f) => Object.keys(w.fac[f]).forEach((k) => { keep[k + '@' + f] = true; }));
    cfg.drawer = { k: 'profile', id, keep };
  }
  /* The configuration a profile or a new platform template would give, with the overrides that were kept */
  const proposed = (d) => {
    const w = clone(cfg.work);
    if (d.k === 'template') { delete w.old; return w; }
    w.profile = d.id;
    Object.keys(d.keep).forEach((k) => { if (d.keep[k]) return; const [id, at] = k.split('@'); if (at === 'all') delete w.org[id]; else dropFac(w, at, id); });
    return w;
  };
  const applyDrawer = () => {
    const d = cfg.drawer, before = clone(cfg.work), next = proposed(d), was = { pick: cfg.pick, tplNew: cfg.tplNew };
    Object.assign(cfg, { drawer: null, pick: null, tplNew: d.k === 'template' ? false : cfg.tplNew });
    edit((w) => { Object.assign(w, next); if (!next.old) delete w.old; });
    PH.toast((d.k === 'template' ? 'Template changes' : profOf(d.id).l) + ' added to the draft.', 'success', { label: 'Undo', run: () => { cfg.work = before; Object.assign(cfg, was); } });
    focusOn('#sec-h');
  };
  const nextVer = () => Math.max(0, ...book(cfg.prov).hist.map((h) => h.ver)) + 1;
  function finish() {
    const b = book(cfg.prov), l = changes(), ver = nextVer(), later = cfg.effective > PH.TODAY, data = clone(cfg.work);
    const ats = l.map((d) => d.at).filter((x, i, a) => a.indexOf(x) === i);
    b.hist = [{ ver, by: PH.ME, on: PH.fmtDay(PH.TODAY) + ', ' + now(), effective: cfg.effective, at: ats.length === 1 ? ats[0] : 'all', sum: cfg.note.trim(), data }].concat(b.hist);
    cfg.done = { ver, later, effective: cfg.effective, was: b.pub ? b.pub.ver : 0 };
    b.draft = null;
    if (later) b.next = { ver, effective: cfg.effective }; else Object.assign(b, { pub: { ver, effective: cfg.effective, data: clone(data) }, next: null });
    Object.assign(cfg, { work: clone(saved()), dialog: null, seen: false, approval: 'none', note: '', autoNote: '' });
  }
  const publish = () => {
    const d = cfg.dialog;
    Object.assign(d, { busy: true, err: '' });
    setTimeout(() => {
      if (cfg.dialog !== d) return;
      d.busy = false;
      if (cfg.pubFails) { d.err = PUB_ERR; return; }
      finish(); window.scrollTo(0, 0); focusOn('#done-h');
    }, PH.delay(1300));
  };

  /* ---------- Checks before publishing ---------- */
  const checks = () => {
    const w = cfg.work, l = changes(), fs = facs(), b = book(cfg.prov), out = { block: [], warn: [], info: [] };
    const link = (sec) => ({ l: 'Open ' + SECTIONS.find((s) => s.id === sec).l, go: () => go(sec) });
    const name = (at) => (at === 'all' ? 'for all facilities' : 'at ' + facName(at, fs));
    if (!w.profile) out.block.push({ t: 'No provider profile is chosen.', how: 'Choose the one that fits this provider.', act: link('overview') });
    ['all'].concat(fs.map((f) => f.id)).forEach((at) => {
      if (at !== 'all' && !w.fac[at]) return;
      if (!DISC.some((k) => eff(w, k, at).v)) out.block.push({ cap: true, t: 'No clinical discipline is on ' + name(at) + '.', how: 'Turn on at least one.', act: link('capabilities') });
      if (!CARE.some((k) => eff(w, k, at).v)) out.block.push({ cap: true, t: 'No care setting is on ' + name(at) + '.', how: 'Turn on at least one.', act: link('capabilities') });
    });
    PH.depsFor(cfg.prov).filter((x) => !x.ok).forEach((x) => out[x.d.req ? 'block' : 'warn'].push({ t: x.d.name + ' isn’t set up for this provider.', how: x.d.gap, act: can.assign() ? { l: 'Set up', go: () => PH.fixDep(cfg.prov, x.d.id) } : null }));
    if (b.pub) {
      l.filter((d) => d.from === true && d.to === false && USE[d.id]).forEach((d) => { const u = USE[d.id]; out.warn.push({ t: d.l + ' is turned off ' + name(d.at) + '.', how: u[0] + ' active treatment plans and ' + u[1] + ' future appointments use it. Started plans stay on v' + b.pub.ver + '. Move or cancel the appointments, or turn it back on.', smp: true, act: link(d.sec) }); });
      if (l.some((d) => d.id === 'profile')) out.warn.push({ t: 'The provider profile changes to ' + profOf(w.profile).l + '.', how: 'The provider’s name, type and clinical records stay the same.', act: link('overview') });
      l.filter((d) => d.id === 'first').forEach((d) => out.warn.push({ t: 'New episodes ' + name(d.at) + ' become ' + d.b.toLowerCase() + '.', how: 'Tell the team before it starts.', act: link('workflows') }));
      l.filter((d) => d.from === false && d.to === true).forEach((d) => out.info.push({ t: d.l + ' is turned on ' + name(d.at) + '.', how: 'It’s available for new work from the effective date.' }));
    }
    out.info.push({ t: 'New work only.', how: 'Started episodes keep their version. Clinical records and issued invoices don’t change.' });
    fs.filter((f) => w.fac[f.id]).forEach((f) => { const n = Object.keys(w.fac[f.id]).length; out.info.push({ t: f.name + ' keeps ' + n + (n === 1 ? ' value' : ' values') + ' of its own.', how: 'Organisation changes don’t replace them.' }); });
    return out;
  };

  PH.CFG = {
    SECTIONS, SETTINGS, PROFILES, FIRST, DISC, WHERE, USE, cfg, book, setOf, profOf, eff, srcText, show, facName, diffs, facs, saved, unsaved, changes, checks, nextVer, now,
    go, setVal, resetVal, save, discard, review, publish, openProfile, proposed, applyDrawer, apply,
    scenarios: (sec) => SCEN[kindOf(sec)],
    reset() { C.books = {}; Object.assign(cfg, blank(), { roleSet: false }); },
    enter(r, s, was) {
      if (s) { apply(s, r); return; }
      const moved = cfg.prov !== r.prov, from = cfg.sec;
      if (moved) open(r.prov, r.sec);
      else if (from !== r.sec) {
        if (from !== 'preview') cfg.from = from;
        Object.assign(cfg, { sec: r.sec, q: '', cat: 'all', only: false, drawer: null, seen: cfg.seen && (r.sec === 'preview' || r.sec === 'review') });
      }
      if (was.step !== 'configure') Object.assign(cfg, { drawer: null, dialog: null });
      if (cfg.done && (r.sec !== 'review' || was.step !== 'configure')) cfg.done = null;
      if (!SCEN[kindOf(r.sec)].some((x) => x.id === cfg.scenario)) cfg.scenario = 'progress';
      if (r.sec === 'review' && !cfg.done) setNote();
    }
  };
})();
