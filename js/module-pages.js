/* Module catalogue: the pages of the module that only tell how it is set up: Features and capabilities, Provider assignments, What providers configure,
   Platform template and How configuration works. PH.MODX also collects the pages of the other js/module-*.js files, which js/catalogue.js puts on the screen.
   Everything here comes from the old screens. */
(function () {
  const { ICON, Pic } = PH.MODP, svg = (d, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const M = () => PH.store.cat.mod;

  /* PAGES holds a component per page, DRAWERS one per kind of drawer, SCEN the extra scenarios of a page. start gives each page the state it begins with. */
  const X = PH.MODX = {
    S: Vue.reactive({}), start: {}, PAGES: {}, DRAWERS: {}, SCEN: {},
    reset() { Object.keys(X.start).forEach((k) => { X.S[k] = X.start[k](); }); },
    open: (kind, from, more) => { M().drawer = Object.assign({ kind, from }, more); },
    close: () => { const from = M().drawer.from; M().drawer = null; PH.catFocus('#' + from); },
    /* A button whose page or drawer the old screens don't show */
    later: (title, about, from) => { M().drawer = { title, about, from }; },
    href: (page) => '#/modules/rehabilitation/' + page, cfg: (sec) => PH.cfgHash(PH.CAT.KD, sec)
  };

  /* A short question in the middle of the screen */
  X.Ask = {
    props: { title: String, close: Function, busy: Boolean, big: Boolean },
    mounted() { this.back = document.activeElement; this.$nextTick(() => { const el = this.$el.querySelector('.m-foot button:last-child'); if (el) el.focus(); }); },
    unmounted() { if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); },
    methods: { trap: PH.trapTab, shut() { if (!this.busy) this.close(); } },
    template: `<div class="mback" @keydown.tab="trap" @mousedown.self="shut"><div class="modal md" :class="{big}" role="dialog" aria-modal="true" aria-labelledby="cd-t"><div class="md-h"><h2 id="cd-t">{{ title }}</h2><button type="button" class="pp-x" data-esc aria-label="Close" :disabled="busy" @click="shut"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div><slot></slot><div class="m-foot"><slot name="foot"></slot></div></div></div>`
  };

  Object.assign(ICON, {
    intake: '<path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6M12 4v11M8 11l4 4 4-4"/>', loop: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
    leave: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M9 12h10"/>', receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
    hospital: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2.5 21h19M12 7v5M9.5 9.5h5M10 21v-4h4v4"/>', special: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
    clinic: '<path d="M4 10l8-6 8 6v10H4zM12 11v5M9.5 13.5h5"/>'
  });
  const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'lk'), TICK = svg('<path d="M5 12l5 5 9-10"/>', 'ok-c');

  /* ---------- Parts ---------- */
  /* A set of names, each with its icon. They only tell, so nothing here opens. */
  const Names = { components: { Pic }, props: { rows: Array, by: String }, template: '<ul class="tiles" :aria-labelledby="by"><li v-for="x in rows" :key="x[0]" class="tile"><span class="tile-i"><pic :n="x[1]"></pic></span><b class="tile-t">{{ x[0] }}</b></li></ul>' };
  const DOT = { ok: '#2E9E6A', wait: '#D08A12', blue: '#4650C6', off: '#8C93AE' };
  const Dot = X.Dot = { props: { s: String }, setup: () => ({ DOT }), template: '<span class="st"><span class="dot" :style="{background: DOT[s || \'ok\']}"></span><slot></slot></span>' };

  const FEATS = [['Physiotherapy', 'physio'], ['Occupational therapy', 'ot'], ['Speech', 'speech'], ['Swallowing', 'swallow'], ['Psychology and nutrition as independent disciplines', 'psych'], ['Consultant review', 'consult'], ['IPD bedside', 'bed'],
    ['Shared care plan', 'plan'], ['Sessions', 'clock'], ['SOAP', 'note'], ['Outcomes', 'bars'], ['Packages', 'pack'], ['Home visits', 'home'], ['PROM and PREM', 'smile']];
  const SWITCH = 'Turn on or off per provider and per department';

  /* ---------- Features and capabilities ---------- */
  X.PAGES.features = {
    components: { Names }, setup: () => ({ FEATS }),
    template: `<div class="hb"><h2 tabindex="-1">Features and capabilities</h2></div>
<section class="blk" aria-labelledby="fc-h"><div class="blk-h"><h3 id="fc-h">Capabilities</h3></div><ul class="mx-tk" aria-labelledby="fc-h"><li v-for="x in FEATS" :key="x[0]">${TICK}{{ x[0] }}</li></ul></section>
<section class="blk" aria-labelledby="fs-h"><div class="blk-h"><h3 id="fs-h">Features providers switch on</h3><span class="by">${SWITCH}</span></div><names :rows="FEATS" by="fs-h"></names></section>`
  };

  /* ---------- Provider assignments ---------- */
  const ASSIGNED = [
    { id: 'kd', l: 'KD Hospital', kind: 'Multispeciality hospital', scope: 'KD Hospital, Ahmedabad', on: true, ver: 'v4', last: '3 Nov 2026', by: 'Dr Saril V.S' },
    { id: 'cn', l: 'Clinic Network', kind: 'Clinic network', scope: '3 clinics in Mumbai' },
    { id: 'mp', l: 'Metro Physio Clinics', kind: 'Clinic network', scope: '6 clinics in Pune' }
  ];
  X.PAGES.assignments = {
    components: { Dot, InfoTip: PH.InfoTip }, setup: () => ({ ASSIGNED, X, can: PH.catCan }),
    template: `<div class="hb"><h2 tabindex="-1">Provider assignments</h2><info-tip about="this list" text="Hospital staff configure their own settings in their hospital administration. This list is for the PositiveHealth team."></info-tip></div>
<div class="blk"><div class="tw"><table class="t dt lm mx-as"><thead><tr><th scope="col">Provider</th><th scope="col">Scope</th><th scope="col">Status</th><th scope="col">Published</th><th scope="col">Draft</th><th scope="col">Last change</th><th scope="col"><span class="sr">Open</span></th></tr></thead><tbody>
<tr v-for="x in ASSIGNED" :key="x.id"><th scope="row"><b>{{ x.l }}</b><span class="sub-t">{{ x.kind }}</span></th><td data-l="Scope">{{ x.scope }}<span class="sub-t">Rehabilitation</span></td>
<td data-l="Status"><dot :s="x.on ? 'ok' : 'off'">{{ x.on ? 'Enabled' : 'Entitled' }}</dot><span class="sub-t mx-in">{{ x.on ? 'Configured' : 'Not configured' }}</span></td>
<td data-l="Published">{{ x.ver || '—' }}</td><td data-l="Draft">—</td><td data-l="Last change">{{ x.last || '—' }}<span v-if="x.by" class="sub-t">{{ x.by }}</span></td>
<td><a v-if="x.on" class="lnk" :href="X.cfg()" :aria-label="'Open configuration, ' + x.l">Open configuration</a><button v-else-if="can.edit()" type="button" class="lnk" :id="'as-' + x.id" :aria-label="'Set up, ' + x.l" @click="X.later('Set up ' + x.l, 'Rehabilitation, ' + x.scope, 'as-' + x.id)">Set up</button></td></tr></tbody></table></div></div>`
  };

  /* ---------- What providers configure ---------- */
  const FLOWS = [['Referral and intake', 'intake'], ['Consultant review', 'consult'], ['Assessment and shared summary', 'note'], ['Care plan and approval', 'plan'], ['Sessions and SOAP notes', 'clock'], ['Reassessment and outcomes', 'loop'], ['Discharge and follow-up', 'leave'], ['Packages and billing', 'receipt']];
  const KINDS = [['Multispeciality hospital', 'hospital'], ['Speciality hospital', 'special'], ['Rehabilitation centre', 'physio'], ['Clinic', 'clinic']];
  X.PAGES['providers-configure'] = {
    components: { Names, InfoTip: PH.InfoTip }, setup: () => ({ FEATS, FLOWS, KINDS, DISC: PH.MODP.DISC }),
    template: `<div class="hb"><h2 tabindex="-1">What providers configure</h2></div>
<section class="blk" aria-labelledby="ps-h"><div class="blk-h"><h3 id="ps-h">Services offered</h3><info-tip about="services offered" text="Services offered are chosen per provider. Patients get only the services they need."></info-tip><span class="by">Each service can be offered or not, per provider and department</span></div><ul class="chips" aria-labelledby="ps-h"><li v-for="d in DISC" :key="d.id">{{ d.l }}</li></ul></section>
<section class="blk" aria-labelledby="pf-h"><div class="blk-h"><h3 id="pf-h">Features</h3><info-tip about="features" text="Each provider turns features on per facility and department."></info-tip><span class="by">${SWITCH}</span></div><names :rows="FEATS" by="pf-h"></names></section>
<section class="blk" aria-labelledby="pw-h"><div class="blk-h"><h3 id="pw-h">Workflows</h3><info-tip about="workflows" text="Workflow steps, owners and approvals are configured per provider and versioned. Clinical changes go to the provider’s own clinical approver."></info-tip><span class="by">Steps, owners, approvals and notifications set by each provider</span></div><names :rows="FLOWS" by="pw-h"></names></section>
<section class="blk" aria-labelledby="pt-h"><div class="blk-h"><h3 id="pt-h">Starting presets by provider type</h3><span class="by">Fully editable</span></div><names :rows="KINDS" by="pt-h"></names></section>
<p class="mx-lk">${LOCK}Protected controls (identity, signatures, audit, tenant isolation) cannot be changed</p>`
  };

  /* ---------- Platform template ---------- */
  const PRESETS = [
    ['Hospital Rehab Department', 'Physio, OT, Speech, Swallow, Psychology, Nutrition', 'Consultant first', 'OPD, IPD, home'],
    ['Multidisciplinary Rehab Centre', 'Physio, OT, Speech, Psychology', 'Consultant first', 'OPD, home'],
    ['Physiotherapy Clinic', 'Physio', 'Therapist first', 'OPD'],
    ['Occupational Therapy Clinic', 'OT', 'Therapist first', 'OPD'],
    ['Physio and Swallowing Service', 'Physio, Swallow', 'Consultant first', 'OPD, IPD']
  ];
  const TEMPLATES = [
    ['SOAP progress note', [['v2.0', 'Published', 'ok'], ['v2.1', 'Draft', 'blue']]], ['Structured session note', [['v3.1', 'Published', 'ok']]], ['OT daily note', [['v1.2', 'Published', 'ok']]], ['Speech session note', [['v1.0', 'In review', 'wait']]],
    ['Discipline assessments', [], 'Physio, OT, speech, swallowing, psychology, nutrition']
  ];
  const PROTECTED = ['Patient identity and UHID', 'Signatures and signed records', 'Addenda instead of edits', 'Tenant isolation', 'Audit history', 'Outcome measure scoring', 'One deduction per session'];
  X.PAGES.template = {
    components: { Dot }, setup: () => ({ PRESETS, TEMPLATES, PROTECTED }),
    template: `<div class="hb"><h2 tabindex="-1">Platform template</h2><span class="tgs"><span class="by">Only the PositiveHealth product team can edit the platform template</span></span></div>
<p class="own-p">Defaults every provider starts from. Providers change their own copy. The template itself is owned by PositiveHealth.</p>
<section class="blk" aria-labelledby="tp-h"><div class="blk-h"><h3 id="tp-h">Presets</h3><span class="by">Editable starting points</span></div>
<div class="tw"><table class="t dt lm mx-pr"><thead><tr><th scope="col">Preset</th><th scope="col">Disciplines</th><th scope="col">Pathway</th><th scope="col">Care settings</th></tr></thead><tbody><tr v-for="x in PRESETS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="Disciplines">{{ x[1] }}</td><td data-l="Pathway">{{ x[2] }}</td><td data-l="Care settings">{{ x[3] }}</td></tr></tbody></table></div></section>
<section class="blk" aria-labelledby="td-h"><div class="blk-h"><h3 id="td-h">Default templates</h3></div>
<dl class="kv bx wide-k"><div v-for="x in TEMPLATES" :key="x[0]"><dt>{{ x[0] }}</dt><dd><span class="mx-vs"><dot v-for="v in x[1]" :key="v[0]" :s="v[2]">{{ v[0] }} {{ v[1] }}</dot></span>{{ x[2] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="tc-h"><div class="blk-h"><h3 id="tc-h">Protected controls</h3></div><ul class="chips mx-pc" aria-labelledby="tc-h"><li v-for="x in PROTECTED" :key="x">${LOCK}{{ x }}</li></ul></section>`
  };

  /* ---------- How configuration works ---------- */
  const GET = ['Who registers and books patients, and who checks them in', 'Who collects payment', 'The price list: sessions and packages', 'Who approves price, clinical and staffing changes', 'Languages patients read (English, Hindi, Gujarati)'];
  /* at is the page in Module configuration, as its menu names it. The old guide used names its own menu no longer had: Setup, Journey, Money and Rules. */
  const STEPS = [
    { l: 'Answer 8 questions', at: ['features', 'Guided setup'], t: 'Tick the answers that match how the hospital works: who registers patients, who collects money, and so on.', done: 'The journey on the right looks like the hospital’s real day.' },
    { l: 'Check who does each step', at: ['steps', 'Steps and owners'], t: 'Your answers already filled this in. Click any step only if something is different.', done: 'Every step shows a person or team, with no red marks.' },
    { l: 'Choose what each screen asks for', at: ['fields', 'Pages and fields'], t: 'Pick a screen, then mark each box Required, Optional or Hidden. The picture on the right shows what staff will see.', done: 'Screens ask only what this hospital needs.' },
    { l: 'Try it as each person', at: ['preview', 'Preview'], t: 'Walk through a patient visit as front desk, therapist and doctor.', done: 'Each handoff lands on the right person’s screen.' },
    { l: 'Enter prices and packages', at: ['rates', 'Rates and packages'], t: 'Type session prices and package prices, or import the hospital’s price list.', done: 'Every therapy and package has a price.' },
    { l: 'Set who may change what', at: ['ownership', 'Ownership'], t: 'Decide what the hospital can change on its own and who approves the rest. Pick languages and message wording.', done: 'Each kind of change has a named approver.' },
    { l: 'Check, then publish', at: ['review', 'Review & publish'], t: 'Look at the readiness bar at the top. Fix anything marked red, open Changes to read the summary, then press Review and publish.', done: 'The readiness bar is full and the status says Published.' }
  ];
  const STARTS = [
    ['Guided setup', 'First-time users', 'Answer 8 questions; the journey updates live.'], ['Copy from a provider', 'Hospital groups, repeat onboarding', 'Bring another provider’s setup into the draft and change only the differences.'],
    ['Template', 'Known patterns', 'Dedicated front desk, central reception or coordinator-led.'], ['Advanced', 'Solutions team', 'Straight to the workflow canvas, permissions, switches and masters.'],
    ['Describe in words', 'Notes from a call', 'Write how the hospital works; a draft is proposed with confidence levels. Simulated AI.']
  ];
  const LAYERS = [['Platform template', 'Starting point for everyone'], ['Provider', 'e.g. KD Hospitals'], ['Facility', 'e.g. KD Hospital'], ['Draft', 'Your changes, not live'], ['Checks', 'Owners, paths, screens'], ['Published', 'Live, versioned']];
  const WORDS = [
    ['Template', 'The starting setup PositiveHealth gives every hospital.'], ['Provider', 'One hospital or clinic group, for example KD Hospitals.'], ['Facility', 'One building or branch of that provider.'], ['Draft', 'Your changes. Staff don’t see them yet.'],
    ['Publish', 'Makes the draft live for staff. The old version is kept.'], ['Step and owner', 'A task in the patient’s visit, and the person or team who does it.'], ['Required, Optional, Hidden', 'Must be filled, can be skipped, or not shown on the screen.'], ['Protected', 'Set by PositiveHealth for safety or law. You can’t change it.']
  ];
  const ASKED = [
    ['Can I break something?', 'No. You work on a draft. Checks stop you publishing anything that would leave a patient stuck.'], ['What if I make a mistake?', 'Use Undo on a page, or open history and go back to an earlier version.'],
    ['Do staff see changes straight away?', 'Only after you publish. Records already saved keep their old fields.'], ['Not sure what the hospital wants?', 'In Guided setup, use Ask the hospital. It sends the 8 questions to their administrator.']
  ];
  X.start.guide = () => ({ got: [] });
  X.PAGES.how = {
    setup: () => ({ GET, STEPS, STARTS, LAYERS, WORDS, ASKED, X, G: Vue.computed(() => X.S.guide) }),
    template: `<div class="hb"><h2 tabindex="-1">How module configuration works</h2><a class="b1 sm end" :href="X.cfg()">Open configuration</a></div>
<div class="mx-top"><h3>Set up how a hospital’s rehab department works, without code</h3><p class="own-p">Here you decide who does each task, what each screen asks for, what things cost and who approves changes. You click options, never write code. Nothing changes for staff until you press Publish. It takes about an hour for a new hospital.</p></div>
<section class="blk" aria-labelledby="hg-h"><div class="blk-h"><h3 id="hg-h">Before you start</h3><span class="by">Get these from the hospital</span></div><div class="mx-ck" role="group" aria-labelledby="hg-h"><label v-for="(x, i) in GET" :key="x" class="ck"><input type="checkbox" :value="i" v-model="G.got" />{{ x }}</label></div></section>
<section class="blk" aria-labelledby="hs-h"><div class="blk-h"><h3 id="hs-h">Step by step</h3><span class="by">7 steps, in order</span></div>
<ol class="mx-st"><li v-for="(x, i) in STEPS" :key="x.l"><span class="lc-n" aria-hidden="true">{{ i + 1 }}</span><div class="mx-st-t"><b>{{ x.l }}</b><p><span>{{ x.at[1] }}.</span> {{ x.t }}</p></div><p class="mx-st-d"><b>Done when</b>{{ x.done }}</p><a class="lnk" :href="X.cfg(x.at[0])" :aria-label="'Go to ' + x.at[1]">Go there</a></li></ol></section>
<section class="blk" aria-labelledby="hf-h"><div class="blk-h"><h3 id="hf-h">Five ways to start</h3><span class="by">Pick one in <a class="lnk" :href="X.cfg('features')">Features</a></span></div>
<div class="tw"><table class="t dt lm mx-wy"><thead><tr><th scope="col">Way to start</th><th scope="col">For</th><th scope="col">What happens</th></tr></thead><tbody><tr v-for="x in STARTS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="For">{{ x[1] }}</td><td data-l="What happens">{{ x[2] }}</td></tr></tbody></table></div><p class="hn">Every way lands in the same draft, checks and Review and publish.</p></section>
<section class="blk" aria-labelledby="hl-h"><div class="blk-h"><h3 id="hl-h">How settings are layered</h3></div><ol class="lc mx-l6" aria-labelledby="hl-h"><li v-for="(x, i) in LAYERS" :key="x[0]"><span class="lc-n">{{ i + 1 }}</span><b>{{ x[0] }}<span class="sub-t">{{ x[1] }}</span></b></li></ol>
<p class="hn">A facility setting overrides the provider, which overrides the template. The source of each setting is shown on the configuration page.</p></section>
<section class="blk" aria-labelledby="hw-h"><div class="blk-h"><h3 id="hw-h">Words you will see</h3></div><dl class="kv bx wide-k"><div v-for="x in WORDS" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="hq-h"><div class="blk-h"><h3 id="hq-h">Common questions</h3></div><div class="mx-qa"><details v-for="x in ASKED" :key="x[0]"><summary>{{ x[0] }}${svg('<path d="M6 9l6 6 6-6"/>')}</summary><p>{{ x[1] }}</p></details></div></section>
<section class="blk dep mx-dm"><h3>For sales and demos</h3><button type="button" class="b2 sm end" id="hd-b" @click="X.later('For sales and demos', 'How module configuration works', 'hd-b')">Show</button></section>`
  };
})();
