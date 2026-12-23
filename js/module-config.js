/* Module catalogue, the configuration workspace: its values, drafts, checks and scenarios. js/module-config-pages.js draws it.
   A configuration is { profile, org, fac }. org and fac hold only values someone set themselves, so where a value comes from is recorded, never guessed. */
(function () {
  const C = PH.CAT.C, KD = PH.CAT.KD, D = PH.CFG_DATA, focusOn = PH.catFocus, can = PH.catCan, clone = PH.clone;

  /* ---------- What can be configured ---------- */
  const GROUPS = [
    { h: 'Configuration', items: [['overview', 'Overview'], ['setup', 'Guided setup'], ['features', 'Features'], ['capabilities', 'Clinical capabilities']] },
    { h: 'Workflow', items: [['workflows', 'Patient entry'], ['steps', 'Steps and owners'], ['fields', 'Pages and fields']] },
    { h: 'Forms and approvals', items: [['signoff', 'Sign-off and approvals'], ['notes', 'Note templates'], ['forms', 'Forms and messages'], ['ownership', 'Ownership']] },
    { h: 'More settings', items: [['scheduling', 'Scheduling'], ['billing', 'Billing'], ['experience', 'Patient experience'], ['reports', 'Reports']] },
    { h: 'Review and publication', items: [['preview', 'Preview'], ['review', 'Review changes'], ['history', 'Publish history']] }
  ];
  const SECTIONS = GROUPS.reduce((a, g) => a.concat(g.items.map((x) => ({ id: x[0], l: x[1] }))), []);
  const { SETTINGS, CAPS, FIRST, DESK, CENTRAL, COORD, STEPS } = D, byId = new Map(SETTINGS.map((s) => [s.id, s])), setOf = (id) => byId.get(id);
  const inCat = (c) => CAPS.filter((x) => x.cat === c).map((x) => x.id), DISC = inCat('Disciplines'), CARE = inCat('Care settings'), OPS = inCat('Operations'), NO_IPD = 'No, OPD only';

  /* ---------- Provider profiles ---------- */
  /* care includes Day Care, which the old cards list with the care settings */
  const profile = (id, kind, l, disc, care, first, more) => {
    const v = { first }, on = (ids, has) => ids.forEach((k) => { v[k] = has.indexOf(k) > -1; });
    on(DISC, disc); on(CARE, care); v.day = care.indexOf('day') > -1;
    if (!v.ipd) v.q7 = NO_IPD;
    return { id, kind, l, disc, care, first, v: Object.assign(v, more) };
  };
  const PROFILES = [
    profile('hospital', 'Hospital rehab', 'Hospital Rehab Department', DISC, CARE.concat(['day']), FIRST[0], OPS.reduce((a, k) => Object.assign(a, { [k]: true }), {})),
    profile('centre', 'Rehab centre', 'Multidisciplinary Rehab Centre', ['physio', 'ot', 'speech', 'psych'], ['opd', 'home', 'day'], FIRST[0]),
    profile('physio', 'Physio clinic', 'Physiotherapy Clinic', ['physio'], ['opd'], FIRST[1]),
    profile('ot', 'Variant', 'Occupational Therapy Clinic', ['ot'], ['opd'], FIRST[1]),
    profile('swallow', 'Variant', 'Physio and Swallowing Service', ['physio', 'swallow'], ['opd', 'ipd'], FIRST[0])
  ];
  const profOf = (id) => PROFILES.find((p) => p.id === id) || null;

  /* ---------- Working out a value ---------- */
  const base = (d, id) => { const p = profOf(d.profile), s = setOf(id); if (p && id in p.v) return { v: p.v[id], src: 'prof' }; return { v: d.old && id === 'prem' ? false : s.tpl, src: 'tpl' }; };
  /* The value at a scope ('all' or a facility), where it comes from, and whether this scope set it itself */
  const eff = (d, id, at) => {
    if (!d) return { v: null, src: '', own: false };
    if (at !== 'all' && d.fac[at] && id in d.fac[at]) return { v: d.fac[at][id], src: 'fac', own: true };
    if (id in d.org) return { v: d.org[id], src: 'org', own: at === 'all' };
    return Object.assign(base(d, id), { own: false });
  };
  const srcText = (e, at) => ({ fac: 'Facility override', org: at === 'all' ? 'Organisation override' : 'Inherited from organisation', prof: 'From profile', tpl: 'Inherited from platform', '': '' }[e.src]);
  /* A list is one added step or field a line, its parts split by a bar and its name first */
  const rowsIn = (v) => (v ? v.split('\n').map((x) => x.split('|')) : []);
  const show = (v, id) => {
    if (v === true || v === false) return v ? 'On' : 'Off';
    if (v === null || v === undefined) return 'Not published';
    const k = id && setOf(id).k;
    return k === 'list' ? rowsIn(v).map((x) => x[0]).join(', ') || 'None' : k === 'ways' ? v || 'Not sent' : k === 'pick' ? named(v) : v;
  };
  /* A value or a question can hold the provider's name */
  const named = (v) => v.replace('{name}', (PH.provOf(cfg.prov) || {}).name);
  const facName = (at, facs) => (at === 'all' ? 'All facilities' : (facs.find((f) => f.id === at) || { name: at }).name);
  /* Every setting that differs between two configurations, at each scope that sets it. With nothing published to compare with, what is off or empty isn’t news. */
  const diffs = (a, b, facs) => {
    const out = [];
    if (((a && a.profile) || null) !== b.profile) out.push({ key: 'profile', id: 'profile', l: 'Provider profile', at: 'all', a: a && a.profile ? profOf(a.profile).l : 'Not chosen', b: b.profile ? profOf(b.profile).l : 'Not chosen', src: '', sec: 'overview' });
    SETTINGS.forEach((s) => {
      ['all'].concat(facs.map((f) => f.id)).forEach((at) => {
        const x = eff(a, s.id, at), y = eff(b, s.id, at);
        if (at !== 'all' && !x.own && !y.own) return;
        if (!a && !y.v && !y.own) return;
        if (x.v !== y.v || x.own !== y.own) out.push({ key: s.id + '@' + at, id: s.id, l: s.l, at, a: show(x.v, s.id), b: show(y.v, s.id), from: x.v, to: y.v, src: srcText(y, at), sec: s.sec });
      });
    });
    return out;
  };

  /* ---------- What each provider has published and drafted ---------- */
  const fresh = () => ({ profile: null, org: {}, fac: {} });
  /* KD chose its own care plan sign-off, so every version and draft of theirs holds it */
  const own = (org) => Object.assign({ signoff: 'Rehab consultant' }, org), kdDraft = (org, fac) => ({ profile: 'hospital', org: own(org), fac: fac || {} });
  const PSYCH = kdDraft({ psych: false });
  const asDraft = (d, b) => ({ data: clone(d), at: '09:12', by: 'You', from: b.pub ? b.pub.ver : 0 });
  const seedBook = (id) => {
    if (id !== KD) return { pub: null, draft: null, next: null, hist: [] };
    const at = kdDraft;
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
    edit: [S('progress', 'Draft in progress'), S('clean', 'Nothing changed'), S('unsaved', 'Unsaved changes'), S('scope', 'Changing scope with unsaved changes'), S('facility', 'Facility with its own values'), S('profile', 'Profile that changes overrides'), S('template', 'Platform template updated'), S('conflict', 'Two people editing'), S('savefail', 'Draft couldn’t be saved'), S('invalid', 'Validation errors'), S('answers', 'Central reception instead of a rehab desk'), S('missing', 'A dependency is missing'), S('first', 'Never published'), S('notentitled', 'Module not assigned'), S('lost', 'Module taken away'), S('beta', 'Module in beta'), S('readonly', 'Read-only'), S('loading', 'Loading'), S('error', 'Couldn’t load')],
    preview: [S('progress', 'Preview the draft'), S('clean', 'Nothing changed')],
    review: [S('progress', 'A warning to review'), S('answers', 'Central reception instead of a rehab desk'), S('info', 'Ready, no approval needed'), S('invalid', 'Blocked'), S('missing', 'Blocked by a dependency'), S('clean', 'Nothing to review'), S('approval', 'Ready to send for approval'), S('waiting', 'Waiting for approval'), S('approved', 'Approved'), S('noperm', 'Can’t publish'), S('confirm', 'Confirm publishing'), S('pubfail', 'Publishing failed'), S('published', 'Published'), S('scheduled', 'Scheduled')],
    signoff: [S('progress', 'Draft in progress'), S('signer', 'Someone else signs the care plan'), S('facility', 'Facility with its own values'), S('first', 'Never published'), S('readonly', 'Read-only')],
    forms: [S('progress', 'Draft in progress'), S('letters', 'Forms and messages changed'), S('facility', 'Facility with its own values'), S('first', 'Never published'), S('readonly', 'Read-only')],
    notes: [S('progress', 'Version 2.1 is a draft'), S('inreview', 'Version 2.1 is in review'), S('released', 'Version 2.1 is published'), S('readonly', 'Read-only')],
    ownership: [S('progress', 'Every setting'), S('overridden', 'Only what the hospital changed'), S('nomatch', 'Search finds nothing')],
    history: [S('progress', 'Four versions'), S('compare', 'Comparing two versions'), S('restored', 'Restoring a version'), S('first', 'Never published')]
  };
  const kindOf = (sec) => (SCEN[sec] ? sec : 'edit');
  const ownStart = () => ({ q: '', by: 'all', only: false });
  /* The one note template that can be edited here. It belongs to the platform, so it stays out of the provider's draft and is saved as it changes. */
  const ntStart = () => ({ open: '', st: 'draft', eff: D.NOTE_LATER, view: 'desktop', fields: D.NOTE_FIELDS.map((f) => ({ id: f.id, req: f.req })) });
  /* The workspace itself. work is what is on the page now; the saved draft and the published version live in the provider's book. */
  const blank = () => ({ scenario: 'progress', prov: null, fac: 'all', sec: 'overview', status: 'ready', retrying: false, work: fresh(), q: '', cat: 'all', only: false, find: '', goal: '', start: D.STARTS[0], journey: 'opd', app: 'rehab', pg: 'Registration', form: 'draft', pick: null, drawer: null, dialog: null, saving: false, saveErr: false, saveFails: false, pubFails: false, approval: 'none', effective: PH.TODAY, note: '', autoNote: '', noteBad: false, seen: false, done: null, conflict: null, own: ownStart(), tplNew: false, lost: false, denied: false, as: 'therapist', of: 'draft', from: 'overview' });
  const cfg = Object.assign(C.cfg, blank(), { run: 0, roleSet: false, nt: ntStart() });
  const facs = () => PH.provFacs(cfg.prov);
  const saved = () => { const b = book(cfg.prov); return b.draft ? b.draft.data : b.pub ? b.pub.data : fresh(); };
  const unsaved = () => diffs(saved(), cfg.work, facs());
  const changes = () => { const b = book(cfg.prov); return diffs(b.pub && b.pub.data, cfg.work, facs()); };
  const now = () => new Date().toTimeString().slice(0, 5);
  /* Who has to approve what changed, as the Sign-off page says. The approver is the published one, so nobody new can approve themselves in. */
  const CLIN = ['workflows', 'steps', 'signoff'], COMM = ['f_pack', 'f_ins', 'q5'];
  const approvalKind = (d) => (d.id === 'profile' || CLIN.indexOf(d.sec) > -1 || d.id === 'q2' || d.id === 'q3' || /^(Disciplines|Care settings)$/.test(setOf(d.id).cat) ? 'clinical' : d.sec === 'billing' || COMM.indexOf(d.id) > -1 ? 'commercial' : '');
  const needs = Vue.computed(() => {
    if (!cfg.prov) return [];
    const kd = cfg.prov === KD, b = book(cfg.prov), has = changes().map(approvalKind), role = eff(b.pub ? b.pub.data : cfg.work, 'approver', 'all').v;
    return [
      has.indexOf('clinical') > -1 && { k: 'clinical', role, who: kd ? D.APPROVERS.find((a) => a.id === role).who : '' },
      has.indexOf('commercial') > -1 && { k: 'commercial', role: 'Finance head', who: kd ? D.FINANCE : '' }
    ].filter(Boolean).map((x) => Object.assign(x, { name: x.who || x.role }));
  });
  /* none: nothing to approve. ask: still to be sent. wait, ok, back: what came of it. */
  const approval = Vue.computed(() => (!needs.value.length ? 'none' : cfg.approval === 'none' ? 'ask' : cfg.approval));
  const approverNames = () => needs.value.map((x) => x.name).join(' and ');
  /* Someone at the hospital answers after a few seconds, so the whole way can be clicked through */
  const sendForApproval = () => {
    const run = cfg.run, who = approverNames();
    cfg.approval = 'wait';
    PH.toast('Sent to ' + who + '.', 'success');
    PH.later(PH.delay(6000), () => { if (cfg.run === run && cfg.approval === 'wait') { cfg.approval = 'ok'; PH.toast(who + ' approved the changes.', 'success'); } });
  };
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
      if (is('scope', 'savefail', 'unsaved')) work = kdDraft({ psych: false, home: false });
      if (s === 'first') Object.assign(b, { pub: null, hist: [] });
      if (s === 'template') b.pub.data.old = true;
      if (s === 'facility') { b.pub.data.fac = { ahmedabad: { swallow: false } }; draft(kdDraft({}, { ahmedabad: { swallow: false, nutrition: false } })); }
      if (s === 'profile') { b.pub.data.fac = { ahmedabad: { nutrition: true } }; draft(kdDraft({ psych: false }, { ahmedabad: { nutrition: true } })); }
      if (s === 'info') { b.pub.data.org = own({ f_mgmt: false }); draft(kdDraft({})); }
      if (s === 'answers') draft(kdDraft({ q1: 'No, use central reception', q2: CENTRAL, q3: CENTRAL, s1_dob: true, s2_e2: true, r_emergency: 'Required' }));
      if (s === 'signer') draft(kdDraft({ signoff: D.SIGNERS[1], approver: D.APPROVERS[1].id }));
      if (s === 'letters') draft(kdDraft({ letterhead: 'Plain', fm_swallow: false, ms_feedback: 'WhatsApp' }));
      if (s === 'invalid') draft(kdDraft({ opd: false, ipd: false, home: false, day: false }));
    }
    open(prov, r.sec);
    cfg.scenario = s;
    if (work) cfg.work = work;
    if (s === 'facility') cfg.fac = 'ahmedabad';
    if (s === 'template') cfg.tplNew = true;
    if (s === 'savefail') Object.assign(cfg, { saveFails: true, saveErr: true });
    if (s === 'conflict') cfg.conflict = { by: 'Ananya Rao', at: '09:20', data: kdDraft({ speech: false }) };
    if (s === 'scope') cfg.dialog = { k: 'leave', to: 'KD Hospital, Ahmedabad', go: () => { cfg.fac = 'ahmedabad'; } };
    if (s === 'profile') { cfg.pick = 'physio'; openProfile('physio'); }
    cfg.nt = Object.assign(ntStart(), { open: r.sub || '' });
    if (is('inreview', 'released')) cfg.nt.st = s === 'inreview' ? 'review' : 'pub';
    if (s === 'overridden') cfg.own.only = true;
    if (s === 'nomatch') cfg.own.q = 'parking';
    if (s === 'notentitled') cfg.denied = true;
    if (s === 'lost') cfg.lost = true;
    if (is('loading', 'error')) cfg.status = s;
    cfg.approval = s === 'waiting' ? 'wait' : is('approved', 'noperm', 'confirm', 'pubfail', 'published', 'scheduled') ? 'ok' : 'none';
    if (is('approval', 'waiting', 'approved', 'noperm', 'confirm', 'pubfail', 'published', 'scheduled')) cfg.seen = true;
    if (s === 'scheduled') cfg.effective = '2026-12-10';
    setNote();
    if (is('confirm', 'pubfail')) cfg.dialog = { k: 'publish', busy: false, err: s === 'pubfail' ? PUB_ERR : '' };
    if (s === 'pubfail') cfg.pubFails = true;
    if (is('published', 'scheduled')) finish();
    if (s === 'compare') cfg.drawer = { k: 'compare', a: 3, b: 4 };
    if (s === 'restored') cfg.dialog = { k: 'restore', ver: 3 };
  }
  /* The publication notes start with the changes in words, and stay as typed once someone edits them */
  const line = (d) => (d.id === 'profile' ? 'Profile changed to ' + d.b : d.l + (d.from === d.to ? ' set separately' : typeof d.to === 'boolean' ? (d.to ? ' turned on' : ' turned off') : ' changed to ' + d.b)) + (d.at === 'all' ? '' : ' at ' + facName(d.at, facs()));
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
  const edit = (fn) => { const w = clone(cfg.work); fn(w); Object.assign(cfg, { work: w, seen: false, approval: 'none' }); };
  const dropFac = (w, at, id) => { delete w.fac[at][id]; if (!Object.keys(w.fac[at]).length) delete w.fac[at]; };
  const setVal = (id, v) => edit((w) => { if (cfg.fac === 'all') w.org[id] = v; else (w.fac[cfg.fac] = w.fac[cfg.fac] || {})[id] = v; });
  /* Sets several values at once. One that matches what it would inherit goes back to inheriting. */
  const putAll = (map) => edit((w) => Object.keys(map).forEach((id) => {
    const at = cfg.fac, box = at === 'all' ? w.org : (w.fac[at] = w.fac[at] || {});
    delete box[id];
    if (eff(w, id, at).v !== map[id]) box[id] = map[id];
    if (at !== 'all' && !Object.keys(box).length) delete w.fac[at];
  }));
  const val = (id) => eff(cfg.work, id, cfg.fac).v;
  const resetVal = (s) => { edit((w) => { if (cfg.fac === 'all') delete w.org[s.id]; else dropFac(w, cfg.fac, s.id); }); focusSet(s.id); };
  /* A setting may be a switch, a dropdown or a group of choices. The one in use gets the focus. */
  function focusSet(id) {
    Vue.nextTick(() => requestAnimationFrame(() => {
      const box = document.getElementById('set-' + id), el = box && (box.matches('input,select,button') ? box : box.querySelector('input:checked,[aria-checked="true"],input,button'));
      if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); }
    }));
  }

  /* ---------- Guided setup and the workflow ---------- */
  /* Question 1 takes 2 and 3 with it: without a rehab desk, central reception does the work */
  const answer = (id, v) => {
    if (id !== 'q1') { setVal(id, v); return; }
    const no = v[0] === 'N', map = { q1: v }, was = no ? DESK : CENTRAL, to = no ? CENTRAL : DESK, moved = ['q2', 'q3'].filter((k) => val(k) === was);
    moved.forEach((k) => { map[k] = to; });
    if (no && val('q5') === DESK) map.q5 = setOf('q5').tpl;
    putAll(map);
    if (moved.length) PH.toast(to + ' now ' + (moved.length > 1 ? 'registers, books, checks in and hands over' : moved[0] === 'q2' ? 'registers and books' : 'checks in and hands over') + '.', 'info');
  };
  /* The template a workflow follows is the one whose desk does both halves of the front office work */
  const flowOf = () => { const f = D.FLOWS.find((x) => x[1] === val('q2') && x[1] === val('q3')); return f ? f[0] : ''; };
  const setFlow = (l) => { const who = D.FLOWS.find((x) => x[0] === l)[1], map = { q2: who, q3: who }; if (who !== COORD) map.q1 = setOf('q1').opts[who === DESK ? 0 : 1]; if (who === CENTRAL && val('q5') === DESK) map.q5 = setOf('q5').tpl; putAll(map); };
  /* The steps in order, with any added ones where they belong */
  const flow = (d) => {
    const v = (id) => eff(d, id, cfg.fac).v, extra = rowsIn(v('newsteps')), out = [];
    STEPS.forEach((s) => {
      out.push(Object.assign({}, s, { who: s.by ? v(s.by) : s.who, need: s.id === 's1' ? D.NEEDS.filter((n) => v('s1_' + n[0])).length : s.need, todo: s.act ? D.EFFECTS.filter((e, i) => v(s.id + '_e' + i)).length : 0 }));
      extra.forEach((x, i) => { if (x[3] === s.id) out.push({ id: 'n' + i, n: i, from: x[0], act: x[1], who: x[2], added: true }); });
    });
    return out;
  };
  const openStep = (id) => { const v = {}, s = STEPS.find((x) => x.id === id); SETTINGS.filter((x) => x.step === id).concat(s.by ? [setOf(s.by)] : []).forEach((x) => { v[x.id] = val(x.id); }); cfg.drawer = { k: 'step', id, v }; };
  const said = (text, before) => PH.toast(text, 'success', { label: 'Undo', run: () => { cfg.work = before; } });
  const applyStep = () => {
    const d = cfg.drawer, map = {}, before = clone(cfg.work);
    Object.keys(d.v).forEach((k) => { if (d.v[k] !== val(k)) map[k] = d.v[k]; });
    cfg.drawer = null;
    if (Object.keys(map).length) { putAll(map); said('“' + STEPS.find((x) => x.id === d.id).act + '” updated in the draft.', before); }
    focusOn('#set-' + d.id);
  };
  /* Adding or removing one line of a list */
  const addLine = (id, parts, text) => { const before = clone(cfg.work); putAll({ [id]: rowsIn(val(id)).map((x) => x.join('|')).concat([parts.map((x) => String(x).replace(/[|\n]/g, ' ').trim()).join('|')]).join('\n') }); said(text, before); };
  const dropLine = (id, i) => { const before = clone(cfg.work), l = rowsIn(val(id)), gone = l.splice(i, 1)[0]; putAll({ [id]: l.map((x) => x.join('|')).join('\n') }); said('“' + gone[0] + '” removed from the draft.', before); focusOn('#sec-h'); };
  const saveNew = () => {
    const d = cfg.drawer, step = d.k === 'newstep', name = d.name.trim();
    const taken = step ? flow(cfg.work).some((x) => x.from.toLowerCase() === name.toLowerCase()) : D.FIELDS.map((f) => f.l).concat(rowsIn(val('newfields')).map((x) => x[0])).some((x) => x.toLowerCase() === name.toLowerCase());
    d.err = { name: !name ? 'Enter a name.' : taken ? 'This name is already used.' : '', act: step && !d.act.trim() ? 'Say what moves the patient on.' : '' };
    if (d.err.name || d.err.act) { focusOn('.pd [aria-invalid="true"]'); return; }
    cfg.drawer = null;
    addLine(step ? 'newsteps' : 'newfields', step ? [name, d.act, d.who, d.after] : [name, d.need], '“' + name + '” added to the draft.');
    focusOn(step ? '#b-step' : '#b-field');
  };

  /* ---------- One setting, as every page shows it ---------- */
  const rowOf = (s) => {
    const b = book(cfg.prov), pub = b.pub && b.pub.data, at = cfg.fac, o = eff(pub, s.id, at), n = eff(cfg.work, s.id, at), m = eff(saved(), s.id, at), un = m.v !== n.v || m.own !== n.own, changed = un || (!!pub && (o.v !== n.v || o.own !== n.own));
    return Object.assign({}, s, { pub: show(o.v, s.id), v: n.v, own: n.own, src: srcText(n, at), changed, un, tag: un ? 'Unsaved' : changed ? 'Draft' : '' });
  };
  /* Goes to the page a setting is on, and to the setting itself */
  const reveal = () => {
    const s = setOf(cfg.goal);
    if (!s) { const id = cfg.goal; Object.assign(cfg, { goal: '', own: ownStart() }); Vue.nextTick(() => requestAnimationFrame(() => { const el = document.getElementById(id); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } })); return; }
    Object.assign(cfg, { goal: '', q: '', cat: 'all', only: false, start: D.STARTS[0], journey: 'opd', app: 'rehab', pg: 'Registration' });
    if (s.step) openStep(s.step);
    focusSet(s.id);
  };
  /* Search also finds note templates and the settings only the Ownership page lists */
  const find = (id) => {
    const x = D.EXTRA.find((e) => e.id === id) || setOf(id);
    cfg.find = '';
    if (x.sec === 'notes') { go('notes/' + id); return; }
    cfg.goal = id;
    if (cfg.sec === x.sec) reveal(); else go(x.sec);
  };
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
      /* Answers in Guided setup that don't fit the rest of the draft */
      const bed = eff(w, 'q7', at).v !== NO_IPD, ipd = eff(w, 'ipd', at).v;
      if (bed !== ipd) out.warn.push({ setup: true, t: ipd ? 'IPD is on ' + name(at) + ', but Guided setup says OPD only.' : 'IPD is off ' + name(at) + ', but Guided setup says inpatients are seen at the bedside.', how: 'Change question 7, or turn IPD ' + (ipd ? 'off.' : 'on.'), act: link('setup') });
      ['q2', 'q3'].filter((k) => /^No/.test(eff(w, 'q1', at).v) && eff(w, k, at).v === DESK).slice(0, 1).forEach(() => out.warn.push({ setup: true, t: 'There is no rehab front desk ' + name(at) + ', but it still has work to do.', how: 'Choose who does it in questions 2 and 3.', act: link('setup') }));
    });
    PH.depsFor(cfg.prov).filter((x) => !x.ok).forEach((x) => out[x.d.req ? 'block' : 'warn'].push({ t: x.d.name + ' isn’t set up for this provider.', how: x.d.gap, act: can.assign() ? { l: 'Set up', go: () => PH.fixDep(cfg.prov, x.d.id) } : null }));
    if (b.pub) {
      l.filter((d) => d.from === true && d.to === false && USE[d.id]).forEach((d) => { const u = USE[d.id]; out.warn.push({ t: d.l + ' is turned off ' + name(d.at) + '.', how: u[0] + ' active treatment plans and ' + u[1] + ' future appointments use it. Started plans stay on v' + b.pub.ver + '. Move or cancel the appointments, or turn it back on.', smp: true, act: link(d.sec) }); });
      if (l.some((d) => d.id === 'profile')) out.warn.push({ t: 'The provider profile changes to ' + profOf(w.profile).l + '.', how: 'The provider’s name, type and clinical records stay the same.', act: link('overview') });
      l.filter((d) => d.id === 'first').forEach((d) => out.warn.push({ t: 'New patients ' + name(d.at) + ' start ' + d.b.toLowerCase() + '.', how: 'Tell the team before it starts.', act: link('workflows') }));
      const plain = l.filter((d) => ['capabilities', 'features', 'signoff', 'forms', 'scheduling', 'billing', 'experience', 'reports'].indexOf(d.sec) > -1);
      plain.filter((d) => d.from === false && d.to === true).forEach((d) => out.info.push({ t: d.l + ' is turned on ' + name(d.at) + '.', how: 'It’s available for new work from the effective date.' }));
      plain.filter((d) => d.from === true && d.to === false && !USE[d.id]).forEach((d) => out.info.push({ t: d.l + ' is turned off ' + name(d.at) + '.', how: 'New work stops. Nothing already started is removed.' }));
      if (l.some((d) => d.sec === 'fields')) out.info.push({ t: 'The Registration page changes.', how: 'Records already saved keep their fields.' });
    }
    out.info.push({ t: 'New work only.', how: 'Started episodes keep their version. Clinical records and issued invoices don’t change.' });
    fs.filter((f) => w.fac[f.id]).forEach((f) => { const n = Object.keys(w.fac[f.id]).length; out.info.push({ t: f.name + ' keeps ' + n + (n === 1 ? ' value' : ' values') + ' of its own.', how: 'Organisation changes don’t replace them.' }); });
    return out;
  };

  PH.CFG = {
    D, GROUPS, SECTIONS, SETTINGS, PROFILES, DISC, USE, cfg, book, setOf, profOf, eff, srcText, show, facName, diffs, facs, saved, unsaved, changes, checks, nextVer, now,
    val, rowOf, rowsIn, flow, flowOf, setFlow, answer, openStep, applyStep, addLine, dropLine, saveNew, find,
    needs, approval, approverNames, sendForApproval, named,
    go, setVal, putAll, resetVal, save, discard, review, publish, openProfile, proposed, applyDrawer, apply,
    scenarios: (sec) => SCEN[kindOf(sec)],
    reset() { C.books = {}; Object.assign(cfg, blank(), { roleSet: false, nt: ntStart() }); },
    enter(r, s, was) {
      if (s) { apply(s, r); return; }
      const moved = cfg.prov !== r.prov, from = cfg.sec;
      cfg.nt.open = r.sub;
      if (moved) open(r.prov, r.sec);
      else if (from !== r.sec) {
        if (from !== 'preview') cfg.from = from;
        Object.assign(cfg, { sec: r.sec, q: '', cat: 'all', only: false, own: ownStart(), drawer: null, seen: cfg.seen && (r.sec === 'preview' || r.sec === 'review') });
      }
      if (was.step !== 'configure') Object.assign(cfg, { drawer: null, dialog: null });
      if (cfg.done && (r.sec !== 'review' || was.step !== 'configure')) cfg.done = null;
      if (!SCEN[kindOf(r.sec)].some((x) => x.id === cfg.scenario)) cfg.scenario = 'progress';
      if (r.sec === 'review' && !cfg.done) setNote();
      if (cfg.goal) reveal();
    }
  };
})();
