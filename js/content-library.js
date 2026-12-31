/* Clinical Content Library, under Products: the master assessment forms, goal sets and care plan templates, the licence register and the clinical alert lists.
   The tabs of the old app are the menu here, and its four alert cards are the sub menus of Clinical alerts. Everything the pages say comes from its screens.
   js/content-library-form.js has the page that edits a form, and its preview. */
(function () {
  const { computed } = Vue;
  const KD = 'KD Hospitals', { FORMS: OPEN, STATE, scenarios: FORM_SCENARIOS, saved, copyOf, blank, FormPreview, LibraryFormScreen } = PH.LIB;

  /* ---------- Specialities ---------- */
  /* The forms, goal sets, care plans and instruments belong to one. The clinical alerts are the same for all of them. */
  const SPECS = [['rehabilitation', 'Rehabilitation'], ['cardiology', 'Cardiology'], ['dentistry', 'Dentistry'], ['orthopaedics', 'Orthopaedics'], ['neurology', 'Neurology'], ['ophthalmology', 'Ophthalmology'], ['general-medicine', 'General Medicine']];
  const REHAB = SPECS[0][0], CARDIO = { sp: 'cardiology', used: false }, DENTAL = { sp: 'dentistry', used: false };

  /* ---------- Forms, goal sets and care plans ---------- */
  /* ID, name, what it is for. used: a provider works with it. lic: [what the old screen says, tone]. A licensed instrument can be viewed, not edited. */
  const t = (id, name, meta, x) => Object.assign({ id, name, meta, sp: REHAB, used: true, lic: null, view: false }, x);
  const lic = (text, tone, used) => ({ lic: [text, tone], used: used !== false, view: true });
  const FORMS = [
    t('P-A01', 'Physiotherapy initial · neurological', 'Physiotherapy · Neurological · 4 fields'),
    t('P-A02', 'Physiotherapy initial · musculoskeletal', 'Physiotherapy · Musculoskeletal · 4 fields'),
    t('P-A03', 'Physiotherapy initial · cardiac', 'Physiotherapy · Cardiac · 3 fields'),
    t('P-A04', 'Occupational therapy initial · daily activities', 'Occupational therapy · 2 fields'),
    t('P-A05', 'Speech and language screen', 'Speech therapy · 1 field'),
    t('P-A06', 'Swallow assessment', 'Swallowing therapy · 2 fields'),
    t('P-A07', 'Psychological screen', 'Psychological counselling · 1 field'),
    t('P-A08', 'Nutrition screen', 'Nutrition · 1 field'),
    t('P-A09', 'FIM · functional independence', 'Any discipline · 3 fields', lic('Licensed to 31 Mar 2027')),
    t('P-A10', 'MoCA · cognitive screen', 'Any discipline · 2 fields', lic('Expires in 15 days', 'warn')),
    t('P-A11', 'SF-36v2 · health-related quality of life', 'Any discipline · 2 fields', lic('Licence needed', 'bad', false)),
    t('P-A12', 'Oswestry Disability Index', 'Physiotherapy · Musculoskeletal · 1 field', lic('Expired 31 Oct 2026', 'bad', false)),
    t('P-A13', 'EQ-5D-5L · health status', 'Any discipline · 2 fields', lic('Licensed to 31 Aug 2027')),
    t('P-A14', 'Fugl-Meyer · upper extremity', 'Occupational therapy · Neurological · 1 field'),
    t('P-CA01', 'Cardiology OPD assessment', '6 fields', CARDIO), t('P-CA02', 'Cardiac rehab entry assessment', '4 fields', CARDIO),
    t('P-DA01', 'Dental examination', '5 fields', DENTAL), t('P-DA02', 'Orthodontic assessment', '3 fields', DENTAL)
  ];
  const GOALS = [
    t('P-G01', 'Stroke · mobility', 'Stroke · 4 goals'), t('P-G02', 'Stroke · arm and hand', 'Stroke · 3 goals'),
    t('P-G03', 'Knee replacement · return to walking', 'Knee replacement · 3 goals'), t('P-G04', 'Low back pain · function', 'Low back pain · 3 goals'),
    t('P-G05', 'Cardiac rehab · phase II', 'Cardiac · 2 goals'), t('P-G06', 'Swallowing · safe oral intake', 'Dysphagia · 2 goals'),
    t('P-CG01', 'After a heart attack · cardiac rehab', 'Post-MI · 3 goals', CARDIO), t('P-DG01', 'Gum health', 'Gingivitis · 2 goals', DENTAL)
  ];
  const PLANS = [
    t('P-C01', 'Stroke · right side', 'Stroke · Physiotherapy, Occupational therapy, Speech therapy · 12 sessions over 4 weeks'),
    t('P-C02', 'Knee replacement · after surgery', 'Knee replacement · Physiotherapy · 18 sessions over 6 weeks'),
    t('P-C03', 'Low back pain', 'Low back pain · Physiotherapy · 8 sessions over 4 weeks'),
    t('P-C04', 'Cardiac rehab · phase II', 'Cardiac · Physiotherapy, Nutrition · 24 sessions over 8 weeks'),
    t('P-CC01', 'Cardiac rehab phase II · 12 weeks', 'Post-MI · 24 sessions over 12 weeks', CARDIO), t('P-DC01', 'Root canal treatment · 3 sittings', 'Irreversible pulpitis · 3 sessions over 3 weeks', DENTAL)
  ];
  const STATUS = [['all', 'All'], ['published', 'Published'], ['draft', 'Draft'], ['review', 'In review'], ['retired', 'Retired']];

  /* ---------- Licence register ---------- */
  /* The first seven need a licence. Their holder's terms are to be confirmed before go-live, which the page says once for all of them. */
  const HELD = { l: KD + ' licensed', dot: '#4650C6' }, NONE = { l: 'No provider licence', dot: '#8C93AE' }, FREE = { l: 'Free to use', dot: '#2E9E6A' };
  const i = (name, by, langs, type, st, raters, sp) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, by, langs, type, st, raters: !!raters, sp: sp || REHAB });
  const REGISTER = [
    { id: 'paid', l: 'Needs a licence', note: 'Confirm current terms with the licence holder before go-live', items: [
      i('FIM instrument', 'UDS-MR', 'English', 'Per site', HELD, true), i('MoCA', 'MoCA Cognition', 'English, Hindi', 'Per rater', HELD, true),
      i('MMSE-2', 'PAR Inc.', 'English', 'Per use', NONE), i('SF-36v2', 'QualityMetric', 'English, Hindi', 'Per use', NONE),
      i('EQ-5D-5L', 'EuroQol Research Foundation', 'English, Hindi, Gujarati', 'Per site', HELD), i('Oswestry Disability Index', 'Mapi Research Trust', 'English', 'Per site', HELD),
      i('WOMAC', 'Licence holder', 'English', 'Per use', NONE)] },
    { id: 'free', l: 'Free', items: [
      i('Berg Balance Scale', '', 'English, Hindi, Gujarati', 'Free', FREE), i('Fugl-Meyer Assessment', 'University of Gothenburg', 'English', 'Free · registration', FREE),
      i('Barthel Index', '', 'English, Hindi', 'Free', FREE), i('PHQ-9', '', 'English, Hindi, Gujarati', 'Free', FREE),
      i('Lower Extremity Functional Scale', '', 'English', 'Free', FREE), i('Functional Oral Intake Scale', '', 'English', 'Free', FREE),
      i('MUST', 'BAPEN', 'English', 'Free · attribution', FREE),
      i('NYHA functional class', 'Public classification', 'English', 'Free', FREE, false, 'cardiology'), i('DMFT index', 'Public index', 'English', 'Free', FREE, false, 'dentistry')] }
  ];

  /* ---------- Clinical alerts ---------- */
  /* Term, how the alert reads, other words that find it, code, group */
  const ALLERGIES = [
    ['Penicillin', 'Allergy · penicillin', 'amoxicillin, ampicillin', '91936005', 'Drug'], ['NSAIDs', 'Allergy · NSAIDs', 'ibuprofen, diclofenac, naproxen', '', 'Drug'],
    ['Latex', 'Allergy · latex', 'rubber gloves', '300916003', 'Environmental'], ['Sulfonamides', 'Allergy · sulfonamides', 'sulfa, sulpha, cotrimoxazole', '91939003', 'Drug'],
    ['Aspirin', 'Allergy · aspirin', 'acetylsalicylic', '293586001', 'Drug'], ['Codeine', 'Allergy · codeine', 'opioid', '', 'Drug'],
    ['Iodinated contrast', 'Allergy · iodinated contrast', 'iodine, contrast dye, ct dye', '', 'Drug'], ['Adhesive tape', 'Allergy · adhesive tape', 'plaster, kinesio tape, electrode pads', '', 'Environmental'],
    ['Peanut', 'Allergy · peanut', 'groundnut', '91935009', 'Food'], ['Egg', 'Allergy · egg', '', '91930004', 'Food'],
    ['Shellfish', 'Allergy · shellfish', 'prawn, shrimp, crab', '300913006', 'Food'], ['Chlorhexidine', 'Allergy · chlorhexidine', 'antiseptic', '', 'Drug']
  ];
  const MEDICINES = [
    ['Blood thinner (unspecified)', 'On blood thinners', 'anticoagulant, blood thinner', 'PH-D-0001', 'Anticoagulant'], ['Warfarin', 'On warfarin', 'coumadin', 'PH-D-1180', 'Anticoagulant'],
    ['Apixaban', 'On apixaban', 'eliquis', 'PH-D-1192', 'Anticoagulant'], ['Rivaroxaban', 'On rivaroxaban', 'xarelto', 'PH-D-1193', 'Anticoagulant'],
    ['Dabigatran', 'On dabigatran', '', 'PH-D-1195', 'Anticoagulant'], ['Clopidogrel', 'On clopidogrel', 'plavix', 'PH-D-1210', 'Antiplatelet'],
    ['Aspirin (low dose)', 'On low-dose aspirin', 'ecosprin', 'PH-D-1205', 'Antiplatelet'], ['Insulin (unspecified)', 'On insulin', 'insulin', 'PH-D-0002', 'Insulin'],
    ['Insulin glargine', 'On insulin glargine', 'lantus', 'PH-D-2101', 'Insulin'], ['Levetiracetam', 'On levetiracetam', 'keppra', 'PH-D-3310', 'Antiepileptic'],
    ['Phenytoin', 'On phenytoin', 'eptoin', 'PH-D-3302', 'Antiepileptic'], ['Baclofen', 'On baclofen', '', 'PH-D-4105', 'Antispasticity']
  ];
  const CONDITIONS = [
    ['Type 2 diabetes', 'Diabetic', 'diabetes, diabetic, sugar', 'E11', 'Endocrine'], ['Type 1 diabetes', 'Type 1 diabetes', '', 'E10', 'Endocrine'],
    ['Hypertension', 'Hypertension', 'high bp, blood pressure', 'I10', 'Cardiovascular'], ['Atrial fibrillation', 'Atrial fibrillation', 'af', 'I48', 'Cardiovascular'],
    ['Cardiac pacemaker or implant in situ', 'Pacemaker or implant', 'pacemaker, icd, implant', 'Z95.0', 'Device'], ['Epilepsy or seizure history', 'Seizure history', 'seizure, fits, epilepsy', 'G40', 'Neurological'],
    ['Parkinson’s disease', 'Parkinson’s disease', 'parkinson', 'G20', 'Neurological'], ['Chronic kidney disease', 'Chronic kidney disease', 'ckd, kidney', 'N18', 'Renal'],
    ['COPD', 'COPD', 'lung, emphysema', 'J44', 'Respiratory'], ['Osteoporosis', 'Osteoporosis', 'brittle bones', 'M81', 'Musculoskeletal'],
    ['Dementia', 'Dementia', 'memory loss', 'F03', 'Cognitive'], ['Depression', 'Depression', 'low mood', 'F32', 'Mental health']
  ];
  const SAFETY = [
    ['Fall history', 'Fall history', 'falls', 'PH-S-01', 'Mobility'], ['Hard of hearing', 'Hard of hearing', 'deaf, hearing aid', 'PH-S-02', 'Communication'],
    ['Low vision', 'Low vision', 'blind, vision', 'PH-S-03', 'Communication'], ['Needs an interpreter', 'Needs an interpreter', 'language', 'PH-S-04', 'Communication'],
    ['Cognitive impairment', 'Cognitive impairment', 'confusion', 'PH-S-05', 'Cognition'], ['Wandering risk', 'Wandering risk', '', 'PH-S-06', 'Cognition'],
    ['Pressure injury risk', 'Pressure injury risk', 'bed sore, pressure sore', 'PH-S-07', 'Skin']
  ];

  /* ---------- Pages ---------- */
  /* one, many: what a row is called. miss: a search that finds nothing. The four alert lists sit under Clinical alerts. */
  const OWNER = 'Owner: PositiveHealth platform';
  const PAGES = [
    { id: 'assessment-forms', kind: 'tpl', l: 'Assessment forms', by: OWNER, rows: FORMS, one: 'assessment form', many: 'assessment forms', add: 'New assessment form', miss: 'Barthel', uploads: true },
    { id: 'goal-sets', kind: 'tpl', l: 'Goal sets', by: OWNER, rows: GOALS, one: 'goal set', many: 'goal sets', add: 'New goal set', miss: 'Shoulder', uploads: true },
    { id: 'care-plan-templates', kind: 'tpl', l: 'Care plan templates', by: OWNER, rows: PLANS, one: 'care plan template', many: 'care plan templates', add: 'New care plan template', miss: 'Shoulder', uploads: true },
    { id: 'licence-register', kind: 'lic', l: 'Licence register', rows: REGISTER.reduce((a, g) => a.concat(g.items), []), one: 'instrument', many: 'instruments', add: 'Add instrument', miss: 'Tinetti' },
    { id: 'allergies', kind: 'alert', l: 'Allergies', by: 'SNOMED CT International · Sep 2026 release · allergen subset', rows: ALLERGIES, one: 'term', many: 'terms', add: 'Add term', miss: 'Pollen', uploads: true },
    { id: 'medicines', kind: 'alert', l: 'Medicines', by: 'PositiveHealth drug dictionary · Nov 2026 · KD formulary layered on top', rows: MEDICINES, one: 'term', many: 'terms', add: 'Add term', miss: 'Metformin', uploads: true, eg: ['Enoxaparin', 'Anticoagulant'] },
    { id: 'conditions', kind: 'alert', l: 'Conditions', by: 'ICD-10 (WHO 2019) · problem list', rows: CONDITIONS, one: 'term', many: 'terms', add: 'Add term', miss: 'Migraine', uploads: true },
    { id: 'safety', kind: 'alert', l: 'Safety and communication', by: 'PositiveHealth fixed list · v1.2', rows: SAFETY, one: 'term', many: 'terms', add: 'Add term', miss: 'Allergy', uploads: true }
  ];
  const find = (id) => PAGES.find((x) => x.id === id) || PAGES[0];
  const href = (id) => '#/content-library' + (id === PAGES[0].id ? '' : '/' + id), formHref = (id) => '#/content-library/' + PAGES[0].id + '/' + id;

  /* ---------- State ---------- */
  /* more: the terms added to each alert list. add: the drawer for a new one. later: the drawer of something this redesign doesn't cover yet. fresh: the term to light up.
     sp: the speciality. form: the form being edited. forms: what was saved of each. view: the form in the preview. */
  const pageStart = () => ({ status: 'ready', retrying: false, q: '', tab: 'all', add: null, later: null, view: null, fresh: '' });
  const start = () => Object.assign({ ready: false, page: PAGES[0].id, scenario: 'default', sp: REHAB, form: null, forms: {}, more: {} }, pageStart());
  const L = PH.store.lib = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const termsOf = (p) => p.rows.concat(L.more[p.id] || []);
  /* A form that was changed here shows its new name, what it is for and its status */
  const now = (x) => { if (!OPEN[x.id]) return Object.assign({ st: 'published' }, x); const f = saved(x.id), n = f.fields.length; return Object.assign({}, x, { name: f.name, st: f.st, meta: [f.disc, f.group, n + (n === 1 ? ' field' : ' fields')].join(' · ') }); };
  const rowsOf = (p, sp) => (p.kind === 'alert' ? termsOf(p) : p.rows.filter((x) => x.sp === (sp || L.sp)));
  const newTerm = () => ({ term: '', code: '', group: '', tried: false });

  const BY_SP = { cardiology: 'cardiology', dentistry: 'dentistry', empty: 'orthopaedics' };
  const scenariosOf = (p) => [{ id: 'default', label: p.l }]
    .concat(p.kind === 'alert' ? [] : [{ id: 'cardiology', label: 'Cardiology' }, { id: 'dentistry', label: 'Dentistry' }, { id: 'empty', label: 'Nothing in the speciality' }])
    .concat(p.kind === 'tpl' ? [{ id: 'draft', label: 'No drafts' }] : p.kind === 'alert' ? [{ id: 'add', label: 'Adding a term' }, { id: 'missing', label: 'Adding, details missing' }] : [])
    .concat(p.eg ? [{ id: 'added', label: 'Term added' }] : [], [{ id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }]);
  /* The scenario that goes with the speciality that is picked */
  const natural = (p) => (p.kind === 'alert' || L.sp === REHAB ? 'default' : BY_SP[L.sp] || 'empty');
  let turn = 0;
  const apply = (id, s, first) => {
    PH.bumpGen();
    const p = find(id), n = ++turn;
    Object.assign(L, pageStart(), { ready: true, page: p.id, scenario: s, status: 'loading', form: null, forms: {} });
    if (p.kind !== 'alert') L.sp = BY_SP[s] || REHAB;
    L.more = Object.assign({}, L.more, { [p.id]: s === 'added' ? [[p.eg[0], '', '', '', p.eg[1]]] : [] });
    if (s === 'nomatch') L.q = p.miss;
    if (s === 'draft') L.tab = 'draft';
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      if (n !== turn) return;
      L.status = s === 'error' ? 'error' : 'ready';
      if (s === 'add' || s === 'missing') L.add = Object.assign(newTerm(), { tried: s === 'missing' });
    });
  };
  /* The page that edits a form. Without a scenario it opens the way it was left. */
  const applyForm = (id, s, first) => {
    PH.bumpGen();
    const n = ++turn;
    if (s) { L.form = null; L.forms = Object.assign({}, L.forms, { [id]: STATE[s] ? { st: s } : {} }); }
    if (!L.form || L.form.id !== id) L.form = copyOf(id);
    L.form.ask = false;
    Object.assign(L, pageStart(), { ready: true, page: PAGES[0].id, scenario: s || (L.form.st === 'published' ? 'default' : L.form.st), status: 'loading' });
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      if (n !== turn) return;
      L.status = s === 'error' ? 'error' : 'ready';
      if (s === 'preview') L.view = id;
      if (s === 'retire') L.form.ask = true;
      if (s === 'field' || s === 'missing') L.form.fields.push(blank());
      if (s === 'missing') L.form.tried = true;
    });
  };
  const setUrl = (s) => { L.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };

  const retry = (what) => { const k = turn; L.retrying = true; PH.later(PH.delay(900), () => { if (k !== turn) return; Object.assign(L, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast(what + ' loaded.', 'success'); }); };
  Object.assign(PH.LIB, { setUrl, retry });

  /* ---------- Parts ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = (text, w) => { const s = text.toLowerCase(); return w.every((x) => s.indexOf(x) > -1); };
  /* The words that were found, marked where they are */
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((x, n) => (n % 2 ? Vue.h('mark', x) : x));
    }
  };
  /* The shared menu, with a count beside each sub menu too */
  const LibNav = { extends: PH.SideNav, template: PH.SideNav.template.replace('<span>{{ k.l }}</span>', '<span>{{ k.l }}</span><span v-if="k.n != null" class="sn-n">{{ k.n }}<span class="sr"> {{ k.nl }}</span></span>') };

  const LibraryScreen = {
    name: 'LibraryScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, LibNav, Hit, FormPreview },
    template: `
<main class="page cat lib" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Clinical Content Library</h1>
<crumbs :items="trail"></crumbs>
<p class="lead">Masters for every provider. Licensed instruments are controlled here.</p>
</div></div>
<section class="card split-c" aria-label="Clinical content">
<div class="lib-g">
<label class="lib-sp"><span>Speciality</span><select class="sel" id="lib-sp" :value="L.sp" @change="pick($event.target.value)"><option v-for="x in specs" :key="x.id" :value="x.id">{{ x.l }}</option></select></label>
<lib-nav label="Library pages" :groups="menu" :at="p.id" @go="go"></lib-nav>
<div class="hb lib-hb" :key="'h' + p.id">
<div class="lib-h"><h2>{{ p.l }}</h2><p v-if="p.by" class="sub-t">{{ p.by }}</p></div>
<div class="tgs"><span v-if="p.kind === 'alert'" class="tg"><span class="dot" style="background:#2E9E6A"></span>Offered to every provider</span>
<template v-if="can"><button v-if="p.kind === 'tpl'" type="button" class="b2 sm" id="lib-up" @click="later('Upload masters', '', '#lib-up')">Upload masters</button>
<button type="button" class="b1 sm" id="lib-new" :disabled="L.status !== 'ready'" @click="create"><icon n="plus" :size="14"></icon>{{ p.add }}</button></template></div>
</div>
<div class="split-m pad lib-m" :key="p.id">
<div v-if="L.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load {{ p.l }}</h3><button type="button" class="b1" :disabled="L.retrying" @click="retry"><span v-if="L.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ L.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<template v-else>
<div class="lib-s">
<div v-if="p.kind === 'tpl'" class="tabs" role="group" aria-label="Status"><button v-for="s in tabs" :key="s.id" type="button" class="fb" :aria-pressed="L.tab === s.id ? 'true' : 'false'" :disabled="busy" @click="L.tab = s.id">{{ s.l }} <span class="fb-n">{{ busy ? '' : s.n }}</span></button></div>
<h3 v-else><span v-if="busy" class="sk" style="width:110px;height:13px"></span><template v-else>{{ count }}<info-tip v-if="p.kind === 'alert'" about="platform terms" text="Providers can’t change platform terms."></info-tip></template></h3>
<label class="search"><icon n="search"></icon><span class="sr">Search {{ p.l }}</span><input type="search" v-model="L.q" :placeholder="ph" :disabled="busy" @keydown.esc="L.q = ''"><button v-if="L.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label>
</div>
<div class="tw">
<div v-if="!busy && !n" class="state" data-fx><span class="state-ic"><icon :n="has && w.length ? 'searchX' : 'inbox'" :size="22"></icon></span><h3>{{ none }}</h3><button v-if="has" type="button" class="b2" @click="clear">{{ w.length ? 'Clear search' : 'Show all' }}</button></div>
<table v-else class="t dt pt lib-t" :class="'lib-' + p.kind" :aria-label="p.l">
<thead><tr><th v-for="h in heads" :key="h" scope="col"><span v-if="h === 'Actions'" class="sr">Actions</span><template v-else>{{ h }}</template></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="k in 6" :key="k" class="skr"><th scope="row"><span class="sk" :style="{width: 72 - k * 5 + '%', height: '13px'}"></span><span class="sk" style="width:52%;margin-top:9px"></span></th><td v-for="c in heads.length - 1" :key="c"><span class="sk" :style="{width: 74 - c * 8 + '%'}"></span></td></tr></tbody>

<transition-group v-else-if="p.kind === 'tpl'" tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="r in rows" :key="r.id">
<th scope="row"><b><hit :t="r.name" :w="w"></hit></b><span class="sub-t"><hit :t="r.meta" :w="w"></hit> · <span class="lib-id"><hit :t="r.id" :w="w"></hit></span></span></th>
<td data-l="Version">v1.0</td>
<td data-l="Status"><span class="st"><span class="dot" :style="{background: STATE[r.st][1]}"></span>{{ STATE[r.st][0] }}</span></td>
<td data-l="Providers"><span :class="{z: !r.used}">{{ r.used ? KD : 'Not adopted yet' }}</span><span v-if="r.lic" class="sub-t" :class="r.lic[1]">{{ r.lic[0] }}</span></td>
<td><div class="lib-a"><button type="button" class="lnk" :id="'pv-' + r.id" :aria-label="'Preview ' + r.name" @click="preview(r)">Preview</button><a v-if="can && OPEN[r.id]" class="lnk" :href="formHref(r.id)" :aria-label="'Edit ' + r.name">Edit</a><button v-else-if="can || r.view" type="button" class="lnk" :id="'ed-' + r.id" :aria-label="(r.view ? 'View ' : 'Edit ') + r.name" @click="later(r.view ? 'View' : 'Edit', r.name, '#ed-' + r.id)">{{ r.view ? 'View' : 'Edit' }}</button></div></td>
</tr></transition-group>

<template v-else-if="p.kind === 'lic'"><tbody v-for="g in groups" :key="g.id">
<tr class="gh"><th :colspan="heads.length" scope="rowgroup"><span>{{ g.l }} <span class="fb-n">{{ g.items.length }}</span></span><span v-if="g.note" class="sub-t">{{ g.note }}</span></th></tr>
<tr v-for="r in g.items" :key="r.id">
<th scope="row"><b><hit :t="r.name" :w="w"></hit></b><span class="sub-t"><hit :t="(r.by ? r.by + ' · ' : '') + r.langs" :w="w"></hit></span></th>
<td data-l="Licence type">{{ r.type }}<span v-if="r.raters" class="sub-t">Certified raters only</span></td>
<td data-l="Status"><span class="st"><span class="dot" :style="{background: r.st.dot}"></span>{{ r.st.l }}</span><span v-if="r.raters" class="sub-t lib-in">2 certified raters</span></td>
<td v-if="can"><div class="lib-a"><button type="button" class="lnk" :id="'ed-' + r.id" :aria-label="'Edit ' + r.name" @click="later('Edit', r.name, '#ed-' + r.id)">Edit</button></div></td>
</tr></tbody></template>

<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="r in rows" :key="r[0]" :class="{fresh: r[0] === L.fresh}">
<th scope="row"><b><hit :t="r[0]" :w="w"></hit></b><span v-if="r[2]" class="sub-t">Also finds <hit :t="r[2]" :w="w"></hit></span></th>
<td data-l="Shows as" :class="{z: !r[1]}"><hit :t="r[1] || '—'" :w="r[1] ? w : []"></hit></td>
<td data-l="Code" :class="{z: !r[3]}"><span :class="{mono: r[3]}"><hit :t="r[3] || 'Not coded'" :w="r[3] ? w : []"></hit></span></td>
<td data-l="Group">{{ r[4] }}</td>
</tr></transition-group>
</table></div>
<section v-if="p.uploads && !busy" class="blk lib-up" aria-labelledby="lib-uh"><div class="blk-h"><h3 id="lib-uh">Recent uploads</h3></div>
<div class="lib-f"><icon n="form" :size="18"></icon><span><b>ph_goal_masters_v1.xlsx</b><span class="sub-t">20 Oct 2026 · PositiveHealth clinical team</span></span><span class="by">6 imported</span></div></section>
<span class="sr" role="status">{{ busy ? 'Loading ' + p.l : w.length ? found : '' }}</span>
</template>
</div>
</div>
</section>
<transition name="pd"><side-drawer v-if="L.add" :title="'Add a term to ' + p.l" :close="shut" :submit="save">
<div><label class="lb" for="lib-t">Term</label><input class="f" id="lib-t" autocomplete="off" :placeholder="p.eg ? 'e.g. ' + p.eg[0] : ''" :class="{bad: errs.term}" :aria-invalid="errs.term ? 'true' : null" :aria-describedby="errs.term ? 'lib-te' : null" v-model="L.add.term"><div v-if="errs.term" class="ferr" id="lib-te" data-fx>{{ errs.term }}</div></div>
<div><label class="lb" for="lib-c">Code</label><input class="f" id="lib-c" autocomplete="off" placeholder="Optional" v-model="L.add.code"></div>
<div><label class="lb" for="lib-gr">Group</label><input class="f" id="lib-gr" autocomplete="off" list="lib-gl" :placeholder="p.eg ? 'e.g. ' + p.eg[1] : ''" :class="{bad: errs.group}" :aria-invalid="errs.group ? 'true' : null" :aria-describedby="errs.group ? 'lib-ge' : null" v-model="L.add.group"><datalist id="lib-gl"><option v-for="g in known" :key="g" :value="g"></option></datalist><div v-if="errs.group" class="ferr" id="lib-ge" data-fx>{{ errs.group }}</div></div>
<template #foot><button type="button" class="lnk" @click="shut">Cancel</button><button type="submit" class="b1">Add to the platform list</button></template>
</side-drawer></transition>
<transition name="pd"><form-preview v-if="L.view" :form="saved(L.view)" :close="shut"></form-preview></transition>
<transition name="pd"><side-drawer v-if="L.later" :title="L.later.t" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ L.later.what || 'Not part of this redesign yet' }}</h3><p v-if="L.later.what">Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const p = computed(() => find(L.page)), w = computed(() => words(L.q)), busy = computed(() => L.status === 'loading'), can = computed(() => L.role !== 'viewer');
      const all = computed(() => (p.value.kind === 'tpl' ? rowsOf(p.value).map(now) : rowsOf(p.value))), has = computed(() => all.value.length > 0);
      const groups = computed(() => REGISTER.map((g) => Object.assign({}, g, { items: g.items.filter((r) => r.sp === L.sp && hits([r.name, r.by, r.langs, r.type, r.st.l].join(' '), w.value)) })).filter((g) => g.items.length));
      const rows = computed(() => {
        if (p.value.kind === 'lic') return groups.value.reduce((a, g) => a.concat(g.items), []);
        if (p.value.kind === 'alert') return all.value.filter((r) => hits(r.join(' '), w.value));
        return all.value.filter((r) => (L.tab === 'all' || L.tab === r.st) && hits([r.name, r.meta, r.id].join(' '), w.value));
      });
      const n = computed(() => rows.value.length);
      const name = (k) => (k === 1 ? p.value.one : p.value.many);
      const known = computed(() => (p.value.kind === 'alert' ? all.value.map((r) => r[4]).filter((g, k, a) => a.indexOf(g) === k) : []));
      const errs = computed(() => {
        const a = L.add, e = {};
        if (!a || !a.tried) return e;
        const term = a.term.trim();
        if (!term) e.term = 'Enter the term';
        else if (all.value.some((r) => r[0].toLowerCase() === term.toLowerCase())) e.term = 'This term is already in the list';
        if (!a.group.trim()) e.group = 'Enter the group';
        return e;
      });
      let back = '#lib-new';
      const shut = () => { L.add = L.later = L.view = null; if (L.scenario === 'add' || L.scenario === 'missing') setUrl('default'); PH.catFocus(back); };
      const later = (what, of, from) => { back = from; L.later = { t: what, what: of }; };
      return {
        L, p, w, n, KD, OPEN, STATE, has, saved, formHref, busy, can, rows, groups, errs, known, shut, later,
        trail: computed(() => [['Products']].concat(p.value === PAGES[0] ? [['Clinical Content Library']] : [['Clinical Content Library', href(PAGES[0].id)]], p.value === PAGES[0] ? [] : p.value.kind === 'alert' ? [['Clinical alerts'], [p.value.l]] : [[p.value.l]])),
        menu: computed(() => {
          const item = (x) => ({ id: x.id, l: x.l, n: rowsOf(x).length, nl: x.many });
          return [{ items: PAGES.filter((x) => x.kind !== 'alert').map(item).concat({ id: 'clinical-alerts', l: 'Clinical alerts', kids: PAGES.filter((x) => x.kind === 'alert').map(item) }) }];
        }),
        tabs: computed(() => STATUS.map((s) => ({ id: s[0], l: s[1], n: all.value.filter((r) => s[0] === 'all' || s[0] === r.st).length }))),
        /* The number is the forms, goal sets and care plans together, as in the old app */
        specs: computed(() => SPECS.map((x) => ({ id: x[0], l: x[1] + ' · ' + PAGES.reduce((k, o) => k + (o.kind === 'tpl' ? rowsOf(o, x[0]).length : 0), 0) }))),
        pick: (id) => { Object.assign(L, { sp: id, q: '', tab: 'all' }); if (L.status === 'ready') setUrl(natural(p.value)); },
        preview: (r) => { back = '#pv-' + r.id; if (OPEN[r.id]) L.view = r.id; else later('Preview', r.name, back); },
        ph: computed(() => ({ tpl: 'Search name, ID, condition or discipline', lic: 'Search instrument or licence holder', alert: 'Search term, synonym or code' })[p.value.kind]),
        heads: computed(() => ({ tpl: ['Template', 'Version', 'Status', 'Providers', 'Actions'], lic: ['Instrument', 'Licence type and raters', 'Status and usage'].concat(can.value ? ['Actions'] : []), alert: ['Term', 'Shows as', 'Code', 'Group'] })[p.value.kind]),
        count: computed(() => { const k = all.value.length, of = (p.value.kind === 'alert' ? ' platform ' : ' ') + name(k); return (w.value.length ? n.value + ' of ' + k : k) + of; }),
        found: computed(() => n.value + ' ' + name(n.value) + ' found'),
        none: computed(() => (!has.value ? 'No ' + p.value.many + ' in ' + SPECS.find((x) => x[0] === L.sp)[1] + ' yet' : w.value.length ? 'No ' + p.value.many + ' match “' + L.q.trim() + '”' : 'No ' + p.value.many + ({ draft: ' in draft', review: ' in review', retired: ' retired' })[L.tab])),
        go: (id) => PH.go(href(id)),
        clear: () => { if (w.value.length || L.q) L.q = ''; else L.tab = 'all'; if (L.scenario === 'nomatch' || L.scenario === 'draft') setUrl(natural(p.value)); PH.catFocus('.lib .search input'); },
        create: () => { back = '#lib-new'; if (p.value.kind === 'alert') { L.add = newTerm(); return; } later(p.value.add, '', '#lib-new'); },
        save: () => {
          L.add.tried = true;
          if (errs.value.term || errs.value.group) { PH.catFocus(errs.value.term ? '#lib-t' : '#lib-gr'); return; }
          const a = L.add, x = p.value, term = a.term.trim();
          L.more = Object.assign({}, L.more, { [x.id]: (L.more[x.id] || []).concat([[term, '', '', a.code.trim(), a.group.trim()]]) });
          Object.assign(L, { q: '', add: null, fresh: term });
          if (L.scenario !== 'default') setUrl('default');
          PH.toast(term + ' added to ' + x.l + '.', 'success');
          PH.catFocus('#lib-new');
          Vue.nextTick(() => { const el = document.querySelector('.lib-t .fresh'); if (el) el.scrollIntoView({ block: 'center', behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }); });
        },
        retry: () => retry(p.value.l)
      };
    }
  };

  /* ---------- Hook into the app ---------- */
  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="L.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ L })
  };

  PH.defineFlow({
    id: 'content-library', menu: 'clinical-content-library', path: 'content-library',
    screens: { LibraryScreen, LibraryFormScreen },
    title: (r) => (r.form ? 'Edit assessment form' : find(r.page).l) + ' · Clinical Content Library',
    parse: (x) => { const form = x[1] === PAGES[0].id && OPEN[x[2]] ? x[2] : ''; return { step: form ? 'form' : 'list', page: find(x[1]).id, form }; },
    screen: (r) => (r.form ? 'LibraryFormScreen' : 'LibraryScreen'),
    key: (r) => 'content-library' + (r.form ? ':' + r.form : ''),
    roleName: () => (L.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r, entered) {
      const asked = this.scenarios(r).some((x) => x.id === r.s);
      if (r.form) applyForm(r.form, asked ? r.s : null, !L.ready);
      else if (!L.ready || asked) apply(r.page, asked ? r.s : 'default', true);
      else { turn++; Object.assign(L, pageStart(), { page: r.page, scenario: natural(find(r.page)) }); }
      if (!entered) window.scrollTo(0, 0);
    },
    scenarios: (r) => (r.form ? FORM_SCENARIOS : scenariosOf(find(r.page))),
    scenario: () => L.scenario,
    setScenario(s, r) { if (r.form) applyForm(r.form, s); else apply(r.page, s); setUrl(s); },
    restart(r) { this.setScenario(L.scenario, r); },
    reset() { Object.assign(L, start(), { role: 'admin' }); },
    proto: { name: 'Clinical Content Library', items: PAGES.map((x) => ({ id: 'lib-' + x.id, label: (x.kind === 'alert' ? 'Clinical alerts, ' : '') + x.l, hash: () => href(x.id), match: (r) => r.name === 'content-library' && r.page === x.id && !r.form })).concat({ id: 'lib-form', label: 'Edit assessment form', hash: () => formHref('P-A01'), match: (r) => r.name === 'content-library' && !!r.form }) },
    Controls
  });
})();
