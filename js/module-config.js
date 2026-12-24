/* Module catalogue, the configuration workspace: its values, the draft and its scenarios. js/module-config-pages.js draws it.
   A configuration is { profile, org, fac }. org and fac hold only the values that were set locally, so where a value comes from is recorded, never guessed. */
(function () {
  const C = PH.CAT.C, KD = PH.CAT.KD, FACS = PH.CAT.PROV.facs, D = PH.CFG_DATA, focusOn = PH.catFocus, can = PH.catCan, clone = PH.clone;

  /* ---------- What can be configured: the tabs of the old app ---------- */
  /* The ten main tabs are the main menu, and the tabs under them their sub menus */
  const main = (l, ...kids) => ({ id: 'm-' + l, l, kids: kids.map((x) => ({ id: x[0], l: x[1] })) }), page = (id, l) => ({ id, l });
  const MENU = [
    main('Provider profiles', ['overview', 'Profile and readiness'], ['features', 'Features']),
    main('Capabilities', ['capabilities', 'Disciplines'], ['settings', 'Care settings and operations']),
    main('Workflow', ['workflows', 'Patient entry'], ['steps', 'Steps and owners'], ['fields', 'Pages and fields']),
    main('Forms and approval', ['signoff', 'Sign-off and approvals'], ['notes', 'Note templates'], ['forms', 'Forms and messages'], ['ownership', 'Ownership']),
    page('scheduling', 'Scheduling'), main('Billing', ['billing', 'Billing options'], ['rates', 'Rates and packages'], ['billrules', 'Billing rules']), page('experience', 'Patient experience'), page('reports', 'Reports'),
    main('Preview', ['preview', 'Configuration previews'], ['screens', 'Screen preview']), main('Publish history', ['history', 'Draft, publish and history'], ['structure', 'Module structure changes'])
  ];
  /* Review & publish is a button in the old app, so the menu leaves it out */
  const SECTIONS = MENU.reduce((a, x) => a.concat(x.kids || x), []).concat(page('review', 'Review & publish'));
  /* These pages show what they apply to and who is acting. The others have the search and the comparison instead. */
  const PLACED = ['overview', 'capabilities', 'settings', 'workflows', 'signoff', 'scheduling', 'billing', 'experience', 'reports', 'preview', 'history'];
  /* Pages whose old screens haven't been shared, so they only keep their place */
  const LATER = ['screens', 'structure'];
  const { SETTINGS, CAPS, FIRST, STEPS } = D, byId = new Map(SETTINGS.map((s) => [s.id, s])), setOf = (id) => byId.get(id);
  const inCat = (c) => CAPS.filter((x) => x.cat === c).map((x) => x.id), DISC = inCat('Disciplines'), CARE = inCat('Care settings'), OPS = inCat('Operations');

  /* ---------- Provider profiles ---------- */
  /* care includes Day Care, which the old cards list with the care settings */
  const profile = (id, kind, l, disc, care, first, more) => {
    const v = { first }, on = (ids, has) => ids.forEach((k) => { v[k] = has.indexOf(k) > -1; });
    on(DISC, disc); on(CARE, care); v.day = care.indexOf('day') > -1; on(D.PRESET, D.PRESET);
    return { id, kind, l, disc, care, first, v: Object.assign(v, more) };
  };
  const PROFILES = [
    profile('hospital', 'Hospital rehab, KD', 'Hospital Rehab Department', DISC, CARE.concat(['day']), FIRST[0], OPS.reduce((a, k) => Object.assign(a, { [k]: true }), {})),
    profile('centre', 'Rehab centre', 'Multidisciplinary Rehab Centre', ['physio', 'ot', 'speech', 'psych'], ['opd', 'home', 'day'], FIRST[0]),
    profile('physio', 'Physio clinic', 'Physiotherapy Clinic', ['physio'], ['opd'], FIRST[1]),
    profile('ot', 'Variant', 'Occupational Therapy Clinic', ['ot'], ['opd'], FIRST[1]),
    profile('swallow', 'Variant', 'Physio and Swallowing Service', ['physio', 'swallow'], ['opd', 'ipd'], FIRST[0])
  ];
  const profOf = (id) => PROFILES.find((p) => p.id === id);

  /* ---------- Working out a value ---------- */
  const base = (d, id) => { const p = profOf(d.profile); return id in p.v ? { v: p.v[id], src: 'From preset' } : { v: setOf(id).tpl, src: 'Template' }; };
  /* The value at a scope ('all' or a facility), where it comes from, and whether this scope set it itself */
  const eff = (d, id, at) => {
    if (at !== 'all' && d.fac[at] && id in d.fac[at]) return { v: d.fac[at][id], src: 'Local change', own: true };
    if (id in d.org) return { v: d.org[id], src: 'Local change', own: at === 'all' };
    return Object.assign(base(d, id), { own: false });
  };
  /* A list is one added step or field a line, its parts split by a bar and its name first */
  const rowsIn = (v) => (v ? v.split('\n').map((x) => x.split('|')) : []);
  const show = (v, id) => (v === true ? 'On' : v === false ? 'Off' : setOf(id).k === 'list' ? rowsIn(v).map((x) => x[0]).join(', ') || '–' : setOf(id).k === 'num' ? (setOf(id).unit === '₹' ? PH.inr(v) : v + ' ' + setOf(id).unit) : v || '–');
  const facName = (at) => (at === 'all' ? 'All facilities' : FACS.find((f) => f.id === at).name);
  /* Every setting that differs between two configurations, at each scope that sets it */
  const diffs = (a, b) => {
    const out = [];
    if (a.profile !== b.profile) out.push({ key: 'profile', id: 'profile', l: 'Provider profile', at: 'all', a: profOf(a.profile).l, b: profOf(b.profile).l, src: '', sec: 'overview' });
    SETTINGS.forEach((s) => ['all'].concat(FACS.map((f) => f.id)).forEach((at) => {
      const x = eff(a, s.id, at), y = eff(b, s.id, at);
      if (at !== 'all' && !x.own && !y.own) return;
      if (x.v !== y.v || x.own !== y.own) out.push({ key: s.id + '@' + at, id: s.id, l: s.l, at, a: show(x.v, s.id), b: show(y.v, s.id), src: y.src, sec: s.sec });
    }));
    return out;
  };

  /* ---------- What is published, and the draft ---------- */
  /* KD's care-plan sign-off is a local change in the old app, so what is published holds it */
  const live = (org) => ({ profile: 'hospital', org: Object.assign({ signoff: 'Rehab consultant' }, org), fac: {} });
  const seedBook = () => ({ pub: { ver: 4, effective: '2026-11-03', data: live() }, draft: null, past: D.VERSIONS });

  const S = (id, label) => ({ id, label });
  const SCEN = {
    edit: [S('start', 'No draft'), S('draft', 'Draft, not published'), S('unsaved', 'Unsaved changes'), S('readonly', 'Read-only'), S('loading', 'Loading'), S('error', 'Couldn’t load')],
    notes: [S('start', 'Version 2.1 is a draft'), S('inreview', 'Version 2.1 is in review'), S('readonly', 'Read-only')],
    ownership: [S('start', 'Every setting'), S('overridden', 'Overridden'), S('nomatch', 'Search finds nothing')],
    review: [S('start', 'No draft'), S('draft', 'Approval required before publishing'), S('approved', 'Approved'), S('routine', 'Publishes directly'), S('confirm', 'Confirm publishing'), S('published', 'Published'), S('readonly', 'Read-only')]
  };
  const kindOf = (sec) => (SCEN[sec] ? sec : 'edit');
  const ownStart = () => ({ q: '', by: 'all' });
  /* The one note template that can be edited here. It belongs to the platform, so it stays out of the provider's draft and is saved as it changes. */
  const ntStart = () => ({ open: '', st: 'draft', eff: D.NOTE_LATER, view: 'desktop', fields: D.NOTE_FIELDS.map((f) => ({ id: f.id, req: f.req })) });
  /* The workspace itself. work is what is on the page now; the saved draft and what is published live in the book. */
  const blank = () => ({ scenario: 'start', fac: 'all', sec: 'overview', status: 'ready', retrying: false, book: seedBook(), work: live(), find: '', goal: '', start: D.STARTS[0], words: D.WORDS, actor: D.ACTORS[0], journey: 'opd', view: D.VIEWS[0], app: 'rehab', pg: 'Registration', rate: D.RATES[0][0], combo: '', form: 'draft', drawer: null, dialog: null, saving: false, approved: false, done: null, own: ownStart() });
  const cfg = Object.assign(C.cfg, blank(), { run: 0, roleSet: false, ready: false, nt: ntStart() });
  const saved = () => (cfg.book.draft || cfg.book.pub.data);
  const unsaved = () => diffs(saved(), cfg.work), changes = () => diffs(cfg.book.pub.data, cfg.work);

  /* ---------- Who approves what: the four rows of the old Sign-off page ---------- */
  const COMM = ['f_pack', 'f_ins', 'q5'], BILL = ['billing', 'rates', 'billrules'];
  const kindOfChange = (d) => (d.id === 'profile' || ['workflows', 'steps', 'signoff'].indexOf(d.sec) > -1 || d.id === 'q2' || d.id === 'q3' || /^(Disciplines|Care settings)$/.test(setOf(d.id).cat) ? 'clinical' : COMM.indexOf(d.id) > -1 || BILL.indexOf(d.sec) > -1 ? 'commercial' : 'routine');
  /* The clinical approver is the published one, so nobody new can approve themselves in */
  const rules = (d) => {
    const role = eff(d, 'approver', 'all').v, NEED = 'Approval required before publishing';
    return [
      { id: 'routine', l: 'Routine local settings', who: 'KD hospital administrator', then: 'Publishes directly, no PositiveHealth ticket' },
      { id: 'clinical', l: 'Clinical changes', eg: 'Disciplines, settings, pathways, sign-off', who: 'KD clinical approver, ' + D.APPROVERS.find((a) => a.id === role).who, then: NEED },
      { id: 'commercial', l: 'Commercial changes', eg: 'Billing options', who: 'KD finance head, ' + D.FINANCE, then: NEED },
      { id: 'protected', l: 'Protected controls', who: 'PositiveHealth', then: 'Cannot be changed by a hospital' }
    ];
  };
  const needs = Vue.computed(() => { const has = changes().map(kindOfChange); return rules(cfg.book.pub.data).filter((x) => has.indexOf(x.id) > -1); });
  const waits = Vue.computed(() => !cfg.approved && needs.value.some((x) => x.id !== 'routine'));

  function apply(s, r) {
    const is = (...l) => l.indexOf(s) > -1;
    PH.bumpGen();
    if (s === 'readonly') C.role = 'viewer'; else if (cfg.roleSet) C.role = 'admin';
    Object.assign(cfg, blank(), { run: cfg.run + 1, ready: true, roleSet: s === 'readonly', sec: r.sec, scenario: s, nt: Object.assign(ntStart(), { open: r.sub || '' }) });
    if (is('draft', 'approved', 'confirm', 'published')) cfg.book.draft = live({ psych: false });
    if (s === 'routine') cfg.book.draft = live({ f_mgmt: false });
    cfg.work = clone(saved());
    if (s === 'unsaved') cfg.work = live({ psych: false });
    if (s === 'inreview') cfg.nt.st = 'review';
    if (s === 'overridden') cfg.own.by = 'O';
    if (s === 'nomatch') cfg.own.q = 'parking';
    if (is('loading', 'error')) cfg.status = s;
    if (is('approved', 'confirm', 'published')) cfg.approved = true;
    if (s === 'confirm') cfg.dialog = { k: 'publish', busy: false };
    if (s === 'published') finish();
  }

  /* ---------- Unsaved edits are safe while moving about ---------- */
  const here = () => PH.store.route.name === 'catalogue' && PH.store.route.step === 'configure';
  PH.guard = (r, hash) => {
    if (!here() || (r.name === 'catalogue' && r.step === 'configure') || !unsaved().length) return false;
    history.replaceState(null, '', PH.cfgHash(KD, cfg.sec));
    cfg.dialog = { k: 'leave', go: () => PH.go(hash) };
    return true;
  };
  window.addEventListener('beforeunload', (e) => { if (here() && unsaved().length) e.preventDefault(); });

  /* ---------- Actions ---------- */
  const go = (sec) => PH.go(PH.cfgHash(KD, sec));
  /* Any edit makes an earlier approval out of date */
  const edit = (fn) => { const w = clone(cfg.work); fn(w); Object.assign(cfg, { work: w, approved: false }); };
  /* Sets values at the scope that is open. One that matches what it would have anyway is no longer a local change. */
  const putAll = (map) => edit((w) => Object.keys(map).forEach((id) => {
    const at = cfg.fac, box = at === 'all' ? w.org : (w.fac[at] = w.fac[at] || {});
    delete box[id];
    if (eff(w, id, at).v !== map[id]) box[id] = map[id];
    if (at !== 'all' && !Object.keys(box).length) delete w.fac[at];
  }));
  const put = (id, v) => putAll({ [id]: v }), val = (id) => eff(cfg.work, id, cfg.fac).v;
  /* A setting may be a switch, a dropdown or a group of choices. The one in use gets the focus. */
  function focusSet(id) {
    Vue.nextTick(() => requestAnimationFrame(() => {
      const box = document.getElementById('set-' + id), el = box && (box.matches('input,select,button') ? box : ['input:checked,[aria-checked="true"]', 'input', 'button'].reduce((a, q) => a || box.querySelector(q), null));
      if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); }
    }));
  }

  /* ---------- The workflow ---------- */
  /* Questions 2 and 3 say who does the first four steps, and a workflow template answers both */
  const flowOf = () => { const f = D.FLOWS.find((x) => x[1] === val('q2') && x[2] === val('q3')); return f ? f[0] : ''; };
  const ownersIn = (l) => { const f = D.FLOWS.find((x) => x[0] === l); return { q2: f[1], q3: f[2] }; };
  const setFlow = (l) => putAll(ownersIn(l));
  /* The steps in order. Added ones come before the last. */
  const flow = (d) => {
    const v = (id) => eff(d, id, cfg.fac).v;
    const own = STEPS.map((s) => Object.assign({}, s, { who: s.by ? v(s.by) : s.who, need: s.id === 's1' ? D.NEEDS.filter((n) => v('s1_' + n[0])).length : s.need, todo: s.act ? D.EFFECTS.filter((e, i) => v(s.id + '_e' + i)).length : 0 }));
    return own.slice(0, -1).concat(rowsIn(v('newsteps')).map((x, i) => ({ id: 'n' + i, n: i, from: x[0], act: x[1], who: x[2], need: 0, todo: 0, added: true })), own.slice(-1));
  };
  const openStep = (id) => { const v = {}, s = STEPS.find((x) => x.id === id); SETTINGS.filter((x) => x.step === id).concat(s.by ? [setOf(s.by)] : []).forEach((x) => { v[x.id] = val(x.id); }); cfg.drawer = { k: 'step', id, v }; };
  const said = (text, before) => PH.toast(text, 'success', { label: 'Undo', run: () => { cfg.work = before; } });
  /* ---------- Other ways to start: each one fills the same draft ---------- */
  const useFlow = (l) => { const before = clone(cfg.work); setFlow(l); said('“' + l + '” fills the draft.', before); };
  /* The old app doesn't show which local changes a provider has, so its template's values are copied */
  const copyFrom = (x) => {
    const before = clone(cfg.work), map = ownersIn(x.flow);
    SETTINGS.forEach((s) => { if (s.step || s.id === 'newsteps' || s.cat === 'Optional features') map[s.id] = s.tpl; });
    putAll(map);
    if (diffs(before, cfg.work).length) said(x.l + ' copied into the draft.', before); else PH.toast(x.l + ' copied. Nothing changes in the draft.', 'success');
  };
  /* Stands in for the AI: finds who registers and books, and who checks in and hands over. A physician always signs, so that part needs no reading. */
  const WHO = [[/coordinator/g, D.COORD], [/reception/g, D.CENTRAL], [/front desk|rehab desk/g, D.DESK]], TASKS = [['q2', /regist|\bbook/], ['q3', /\bcheck(s|ed|ing)?\b.*\bin\b|\bcheck-?in|\bhand(s|ed|ing)?\b/]];
  const readWords = (text) => {
    const map = {};
    text.toLowerCase().split(/[.;\n]+/).forEach((line) => {
      let last = '';
      line.split(/,| then | but | while /).forEach((part) => {
        const who = WHO.reduce((a, w) => a.concat([...part.matchAll(w[0])].map((m) => ({ at: m.index, w: w[1] }))), []).sort((a, b) => a.at - b.at);
        TASKS.forEach(([id, re]) => {
          const m = re.exec(part);
          if (!m || map[id]) return;
          const next = who.find((x) => x.at > m.index), prev = who.filter((x) => x.at < m.index).pop(), by = next && /\bby\b[^,]{0,24}$/.test(part.slice(m.index, next.at));
          const got = by ? next.w : prev ? prev.w : last || (next && next.w);
          if (got) map[id] = got;
        });
        if (who.length) last = who[who.length - 1].w;
      });
    });
    return map;
  };
  const draftWords = () => {
    const map = readWords(cfg.words), before = clone(cfg.work);
    if (!Object.keys(map).length) return false;
    putAll(map);
    cfg.start = D.STARTS[0];
    said('A draft setup is ready for you to check.', before);
    focusOn('#gs-h');
    return true;
  };
  const applyStep = () => {
    const d = cfg.drawer, map = {}, before = clone(cfg.work);
    Object.keys(d.v).forEach((k) => { if (d.v[k] !== val(k)) map[k] = d.v[k]; });
    cfg.drawer = null;
    if (Object.keys(map).length) { putAll(map); said('“' + STEPS.find((x) => x.id === d.id).act + '” changed in the draft.', before); }
    focusOn('#set-' + d.id);
  };
  /* Adding or removing one line of a list */
  const addLine = (id, parts, text) => { const before = clone(cfg.work); put(id, rowsIn(val(id)).map((x) => x.join('|')).concat([parts.map((x) => String(x).replace(/[|\n]/g, ' ').trim()).join('|')]).join('\n')); said(text, before); };
  const dropLine = (id, i) => { const before = clone(cfg.work), l = rowsIn(val(id)), gone = l.splice(i, 1)[0]; put(id, l.map((x) => x.join('|')).join('\n')); said('“' + gone[0] + '” removed from the draft.', before); focusOn('#sec-h'); };
  const saveNew = () => {
    const d = cfg.drawer, step = d.k === 'newstep', name = d.name.trim();
    const taken = step ? flow(cfg.work).some((x) => x.from.toLowerCase() === name.toLowerCase()) : D.FIELDS.map((f) => f.l).concat(rowsIn(val('newfields')).map((x) => x[0])).some((x) => x.toLowerCase() === name.toLowerCase());
    d.err = { name: !name ? 'Enter a name.' : taken ? 'This name is already used.' : '', act: step && !d.act.trim() ? 'Enter what moves the patient on.' : '' };
    if (d.err.name || d.err.act) { focusOn('.pd [aria-invalid="true"]'); return; }
    cfg.drawer = null;
    addLine(step ? 'newsteps' : 'newfields', step ? [name, d.act, d.who] : [name, d.need], '“' + name + '” added to the draft.');
    focusOn(step ? '#b-step' : '#b-field');
  };

  /* ---------- One setting, as every page shows it ---------- */
  const rowOf = (s) => {
    const o = eff(cfg.book.pub.data, s.id, cfg.fac), n = eff(cfg.work, s.id, cfg.fac);
    return Object.assign({}, s, { live: show(o.v, s.id), v: n.v, src: n.src, local: n.src === 'Local change', changed: o.v !== n.v || o.own !== n.own });
  };
  /* Goes to the page a setting is on, and to the setting itself */
  const reveal = () => {
    const s = setOf(cfg.goal);
    if (!s) { const id = cfg.goal; Object.assign(cfg, { goal: '', own: ownStart() }); Vue.nextTick(() => requestAnimationFrame(() => { const el = document.getElementById(id); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } })); return; }
    Object.assign(cfg, { goal: '', start: D.STARTS[0], journey: 'opd', view: D.VIEWS[0], app: 'rehab', pg: 'Registration', rate: D.RATES[0][0] });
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
    cfg.saving = true;
    setTimeout(() => {
      cfg.saving = false;
      cfg.book.draft = changes().length ? clone(cfg.work) : null;
      if (!quiet) PH.toast('Draft saved.', 'success');
      if (then) then();
    }, PH.delay(550));
  };
  const review = () => (unsaved().length ? save(() => go('review'), true) : go('review'));
  /* A profile fills the draft. What was changed locally stays. */
  const applyProfile = (id) => {
    const before = clone(cfg.work);
    edit((w) => { w.profile = id; });
    said(profOf(id).l + ' fills the draft.', before);
  };
  function finish() {
    const ver = cfg.book.pub.ver + 1, l = changes().map((x) => x.l + ' ' + x.b), what = l.slice(0, 3).join(', ') + (l.length > 3 ? ' and ' + (l.length - 3) + ' more' : '');
    cfg.book = { pub: { ver, effective: PH.TODAY, data: clone(cfg.work) }, draft: null, past: [{ ver, on: PH.TODAY, who: cfg.actor.split(',')[0], what }].concat(cfg.book.past) };
    Object.assign(cfg, { done: ver, dialog: null, approved: false });
  }
  const publish = () => {
    const d = cfg.dialog;
    d.busy = true;
    setTimeout(() => { if (cfg.dialog !== d) return; finish(); window.scrollTo(0, 0); focusOn('#done-h'); }, PH.delay(1000));
  };

  PH.CFG = {
    D, MENU, PLACED, SECTIONS, LATER, PROFILES, DISC, cfg, setOf, profOf, eff, show, facName, diffs, saved, unsaved, changes, val, put, rowOf, rowsIn, flow, flowOf, setFlow, useFlow, copyFrom, draftWords, openStep, applyStep, addLine, dropLine, saveNew, find,
    rules, needs, waits, go, save, review, publish, applyProfile, apply,
    scenarios: (sec) => SCEN[kindOf(sec)],
    reset() { Object.assign(cfg, blank(), { roleSet: false, ready: false, nt: ntStart() }); },
    enter(r, s, was) {
      if (s) { apply(s, r); return; }
      cfg.nt.open = r.sub;
      if (!cfg.ready) Object.assign(cfg, { ready: true, sec: r.sec });
      else if (cfg.sec !== r.sec) Object.assign(cfg, { sec: r.sec, own: ownStart(), drawer: null, dialog: null });
      if (was.step !== 'configure') Object.assign(cfg, { drawer: null, dialog: null });
      if (cfg.done && (r.sec !== 'review' || was.step !== 'configure')) cfg.done = null;
      if (!SCEN[kindOf(r.sec)].some((x) => x.id === cfg.scenario)) cfg.scenario = 'start';
      if (cfg.goal) reveal();
    }
  };
})();
