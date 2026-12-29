/* Module catalogue: what the Rehabilitation module's own pages show. The overview, and the six pages under Configure this module.
   js/catalogue.js puts them on the page. The plans and their prices are in js/pricing.js. */
(function () {
  const { computed } = Vue;
  const svg = (d, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const GO = svg('<path d="M9 6l6 6-6 6" />', 'go');

  /* ---------- Icons used only here ---------- */
  const ICON = {
    physio: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M6.8 12.6h2.3l2-4 2.5 7 1.7-3h1.9"/>',
    ot: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    speech: '<path d="M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.16-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.66 3.05 1 4.55a5.77 5.77 0 0 1 .03 2.76L2 20"/><path d="M19.8 17.8a7.5 7.5 0 0 0 0-10.6M17 15a3.5 3.5 0 0 0 0-4.98"/>',
    swallow: '<path d="M5.2 3h13.6l-1.6 16.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8zM6 11.5a5 5 0 0 1 6 0 5 5 0 0 0 6 0"/>',
    psych: '<path d="M12 5a3 3 0 1 0-6 .13 4 4 0 0 0-2.52 5.77 4 4 0 0 0 .55 6.58A4 4 0 1 0 12 18z"/><path d="M12 5a3 3 0 1 1 6 .13 4 4 0 0 1 2.52 5.77 4 4 0 0 1-.55 6.58A4 4 0 1 1 12 18z"/>',
    food: '<path d="M12 20.9c1.5 0 2.75 1.1 4 1.1 3 0 6-8 6-12.2A4.9 4.9 0 0 0 17 5c-2.2 0-4 1.4-5 2-1-.6-2.8-2-5-2a4.9 4.9 0 0 0-5 4.8C2 14 5 22 8 22c1.25 0 2.5-1.1 4-1.1z"/><path d="M10 2c1 .5 2 2 2 5"/>',
    pack: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    up: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    consult: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3 20c.7-3.6 3.3-5.5 6.5-5.5 1.3 0 2.5.3 3.5.9M15 18l2.2 2.2L21.5 16"/>',
    plan: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4.5V6H9zM9 11h6M9 15h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    note: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>',
    bars: '<path d="M4 20h16M7 16v-4M12 16V6M17 16V9"/>',
    opd: '<path d="M4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15M3 21h18M9.5 21v-4.5h5V21M12 7.5v5M9.5 10h5"/>',
    bed: '<path d="M3 6v13M3 16h18v3M21 16v-2.5A3.5 3.5 0 0 0 17.5 10H10v6"/><circle cx="6.7" cy="11.7" r="1.7"/>',
    home: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.2 14.2a4.6 4.6 0 0 0 7.6 0M9 9.5h.01M15 9.5h.01"/>',
    layers: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    screens: '<path d="M12 17H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v3M7 20.5h5"/><rect x="15" y="11" width="6" height="10" rx="1.5"/>',
    flow: '<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h1.5A2.5 2.5 0 0 1 13 9.5v5A2.5 2.5 0 0 0 15 17"/>',
    pie: '<path d="M20.6 14.5A9 9 0 1 1 9.5 3.4"/><path d="M21 11a8 8 0 0 0-8-8v8z"/>',
    desk: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    rules: PH.ICONS.sliders, eye: PH.ICONS.eye, tasks: PH.ICONS.list
  };
  const Pic = { props: { n: String }, setup: () => ({ ICON }), template: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="ICON[n]"></svg>' };

  /* ---------- What the module can do, in four groups. k is what a tile opens, and one without it only explains itself. ---------- */
  const DISC = [
    { id: 'pt', code: 'RX-PT', l: 'Physiotherapy', i: 'physio', t: 'Movement, strength, balance and mobility', eg: 'Recovery after knee replacement surgery', does: 'Gait, balance, strength', lead: 'Physiotherapist' },
    { id: 'ot', code: 'RX-OT', l: 'Occupational therapy', i: 'ot', t: 'Independence in everyday activities', eg: 'A stroke patient learning to dress independently', does: 'Daily living, hand function', lead: 'Occupational therapist' },
    { id: 'sp', code: 'RX-SP', l: 'Speech therapy', i: 'speech', t: 'Speech, language and communication', eg: 'A patient regaining speech after a stroke', does: 'Language, voice', lead: 'Speech therapist' },
    { id: 'sw', code: 'RX-SW', l: 'Swallowing therapy', i: 'swallow', t: 'Difficulty swallowing food and liquids', eg: 'Support for patients with dysphagia', does: 'Dysphagia', lead: 'Speech therapist' },
    { id: 'ps', code: 'RX-PS', l: 'Psychology', i: 'psych', t: 'Emotions, cognition and behaviour', eg: 'Managing psychological difficulties during recovery', does: 'Mood, cognition', lead: 'Psychologist' },
    { id: 'nu', code: 'RX-NU', l: 'Nutrition', i: 'food', t: 'Dietary needs and recovery', eg: 'A nutrition plan for a recovering patient', does: 'Diet plans', lead: 'Dietitian' }
  ];
  const CARE = [
    { l: 'Consultant review', i: 'consult', t: 'Checks condition and treatment' },
    { l: 'Shared care plan', i: 'plan', t: 'One treatment plan for all therapists' },
    { l: 'Sessions', i: 'clock', t: 'Schedule, run and document each one' },
    { l: 'SOAP', i: 'note', t: 'A standard structure for clinical notes', k: 'soap' },
    { l: 'Outcomes', i: 'bars', t: 'Measure how the patient improves' }
  ];
  const PLACES = [
    { l: 'OPD', i: 'opd', t: 'Patient visits and goes home' },
    { l: 'IPD bedside', i: 'bed', t: 'Therapist treats an admitted patient' },
    { l: 'Home visits', i: 'home', t: 'Therapist visits the patient at home' },
    { l: 'Day care', i: 'sun', t: 'Care in the day, no overnight stay' }
  ];
  const VALUE = [
    { l: 'Packages', i: 'pack', t: 'Several therapy sessions sold together', k: 'pack' },
    { l: 'PROM', i: 'up', t: 'Patients rate their health and progress', k: 'prom' },
    { l: 'PREM', i: 'smile', t: 'Patients rate the care they received', k: 'prom' }
  ];
  const GROUPS = [
    { l: 'Clinical disciplines', id: 'd-', rows: DISC }, { l: 'Clinical management', id: 'cm-', rows: CARE },
    { l: 'Care delivery settings', id: 'cs-', rows: PLACES }, { l: 'Commercial and patient experience', id: 'v-', rows: VALUE }
  ];
  const SOAP = [
    ['S', 'Subjective', 'What the patient reports', 'Patient reports knee pain of 6/10 while walking.'],
    ['O', 'Objective', 'What the therapist observes or measures', 'Knee flexion measured at 90°.'],
    ['A', 'Assessment', 'What the clinician makes of the findings', 'Limited mobility following surgery.'],
    ['P', 'Plan', 'The next steps in treatment', 'Continue supervised mobility and strengthening exercises.']
  ];
  const PROMS = [
    { l: 'PROM', full: 'Patient-Reported Outcome Measure', rows: [['Measures', 'Health and functional improvement'], ['Example question', 'Has your ability to walk improved?'], ['Shows', 'How well the treatment works']] },
    { l: 'PREM', full: 'Patient-Reported Experience Measure', rows: [['Measures', 'The experience of receiving care'], ['Example question', 'Was your therapist’s explanation clear?'], ['Shows', 'The quality of the service']] }
  ];
  const PACK = { l: 'Post-operative rehabilitation package', price: 8000, total: 10, done: 4 };
  const NEEDS = ['Registration', 'Appointments', 'Billing', 'Inventory', 'Communications'];
  const TYPES = ['Multispeciality hospitals', 'Speciality hospitals', 'Rehabilitation centres', 'Clinics'];
  /* How each plan includes the module. n is how many modules the plan has. */
  const FIT = { Starter: { n: 1, l: 'Uses the plan’s 1 module' }, Professional: { n: 3, l: 'One of the plan’s 3 modules' }, Enterprise: { n: 0, l: 'Included as per the signed contract' } };

  /* ---------- Configure this module: the limits every provider works within ---------- */
  const PAGES = [
    { id: 'disciplines', l: 'Disciplines', i: 'layers', by: 'Each provider switches on the ones it offers, with its own rates and therapists' },
    { id: 'channels', l: 'Referral channels', i: 'screens', by: 'Where this module’s work comes from' },
    { id: 'lifecycle', l: 'Workflows and lifecycle', i: 'flow' },
    { id: 'therapy-rules', l: 'Therapy rules', i: 'rules' },
    { id: 'reports', l: 'Reports', i: 'pie' },
    { id: 'screens', l: 'Screen preview', i: 'eye', by: 'The screens providers get. They open in a provider’s workspace, here the demo provider, KD Hospitals.' }
  ];
  const VER = { v: 'v3', on: 'Mon 30 Nov 2026, 12:00' };
  const CHANNELS = [['Consultant referral', 'Consultant', 'From the consultation or a ward round', 1], ['Walk-in or phone', 'Front desk', 'Registration and a consultation first', 1], ['External referral', 'Referring doctor', 'Referral letter', 1], ['Patient app request', 'Patient', 'Registered patient', 0]];
  const LIFE = ['Referred', 'Consultation', 'Assessment', 'Care plan signed', 'Sessions', 'Reassessment', 'Discharge'];
  const EXITS = [['On hold', 'Sessions', 'Clinical hold, treatment paused, reason recorded'], ['Package ended', 'Sessions', 'Renew or discharge'], ['Did not attend', 'Sessions', 'Follow-up call from the front desk']];
  const RULES = [['Care plan first', 'Therapy is booked only after a signed care plan, unless the provider allows direct therapy'], ['Clinical hold', 'Always blocks treatment, not tied to payment'], ['Packages', 'Sold after the plan, sessions counted on attendance'], ['Discharge', 'Needs financial clearance']];
  const REPORTS = [['Daily operations', 'Sessions done, missed, rooms in use'], ['Referrals and conversion', 'Referral to care plan to package'], ['Outcomes', 'Measure change from assessment to discharge'], ['Utilisation', 'Therapist and room use']];
  const SCREENS = [['Front desk calendar', 'Bookings and arrivals', 'desk'], ['Therapist worklist', 'Today’s patients and notes', 'tasks'], ['Reports', 'Head of Rehab', 'pie']];

  const M = () => PH.store.cat.mod;
  const isOn = (d) => !M().off[d.id];
  const show = (k, from, id) => { M().drawer = { k, id, from }; };
  const href = (id) => '#/modules/rehabilitation/' + id;

  /* ---------- Parts ---------- */
  /* A plan, and how the module comes with it */
  const PlanFit = {
    setup: () => ({ plans: computed(() => PH.PRICING.PLANS.map((p) => Object.assign({ fit: FIT[p.l] }, p))), add: PH.inr(PH.PRICING.MODULE) }),
    template: `<ul class="mpls"><li v-for="p in plans" :key="p.l" class="mpl"><h3>{{ p.l }}</h3><span class="sub-t">{{ p.who }}</span><p class="mpl-p"><b>{{ p.price }}</b> a month</p>
<span class="slots" aria-hidden="true"><i v-for="n in p.fit.n || 1" :key="n" :class="{on: n === 1}">${svg('<path d="M5 12l5 5 9-10" />')}</i></span><span class="mpl-f">{{ p.fit.l }}</span></li></ul>
<div class="mpl-n"><p class="sub-t">Starter and Professional can also take it as an additional module at {{ add }} a month</p><p class="sub-t">Developed end to end for KD Hospital</p></div>`
  };
  /* One group of what the module can do. Every group looks the same, and a tile with an arrow opens more about it. */
  const Group = {
    components: { Pic }, props: { g: Object }, setup: (p) => ({ isOn, show, idOf: (x, i) => p.g.id + (x.id || i) }),
    template: `<div class="cg"><h3 :id="g.id + 'h'">{{ g.l }}</h3><ul class="tiles" :aria-labelledby="g.id + 'h'"><li v-for="(x, i) in g.rows" :key="x.l"><component :is="x.k || x.id ? 'button' : 'div'" class="tile" :type="x.k || x.id ? 'button' : null" :id="idOf(x, i)" @click="(x.k || x.id) && show(x.k || 'disc', idOf(x, i), x.id)"><span class="tile-i"><pic :n="x.i"></pic></span><span class="tile-t"><b>{{ x.l }}<span v-if="x.id && !isOn(x)" class="tag">Off</span></b><span>{{ x.t }}</span></span><template v-if="x.k || x.id">${GO}</template></component></li></ul></div>`
  };

  const Overview = {
    components: { Pic, PlanFit, Group },
    template: `
<div class="hb"><h2 id="ov-h">Module overview</h2><span class="tgs"><span class="tg"><span class="dot" style="background:#2E9E6A"></span>Live</span><span class="tg">3 providers</span></span></div>
<div class="dep"><h3 id="dep-h">Depends on</h3><ul class="chips" aria-labelledby="dep-h"><li v-for="x in NEEDS" :key="x">{{ x }}</li></ul></div>
<section class="blk" aria-labelledby="plan-h"><div class="blk-h"><h2 id="plan-h">Plan availability</h2><a class="lnk end" href="#/pricing">Plans and Pricing</a></div><plan-fit></plan-fit></section>
<section class="blk" aria-labelledby="cap-h"><div class="blk-h"><h2 id="cap-h">Main capabilities</h2></div><group v-for="g in GROUPS" :key="g.id" :g="g"></group></section>
<section class="blk" aria-labelledby="typ-h"><div class="blk-h"><h2 id="typ-h">Provider types</h2></div><ul class="chips" aria-labelledby="typ-h"><li v-for="t in TYPES" :key="t">{{ t }}</li></ul></section>
<section class="blk" aria-labelledby="cf-h"><div class="blk-h"><h2 id="cf-h">Configure this module</h2></div>
<ul class="tiles t1" aria-labelledby="cf-h"><li v-for="p in PAGES" :key="p.id"><a class="tile" :href="href(p.id)"><span class="tile-i"><pic :n="p.i"></pic></span><b class="tile-t">{{ p.l }}</b>${GO}</a></li></ul>
<div class="dep in"><h3 id="in-h">Independent disciplines</h3><ul class="chips" aria-labelledby="in-h"><li v-for="d in DISC.filter(isOn)" :key="d.id">{{ d.l }}</li></ul><p class="sub-t">The rehab consultant is a clinical role, not a discipline</p></div></section>`,
    setup: () => ({ DISC, GROUPS, NEEDS, TYPES, PAGES, isOn, href })
  };

  /* One page of Configure this module */
  const Limits = {
    components: { Pic }, props: { page: String },
    template: `
<div class="hb"><h2 tabindex="-1">{{ P.l }}</h2><span class="tgs"><span class="tg">{{ VER.v }}</span><span class="by">Published {{ VER.on }}</span></span></div>
<p class="own-p">{{ P.by ? P.by.replace(/\\.$/, '') + '. ' : '' }}Providers configure within these limits.</p>
<div v-if="page === 'disciplines'" class="blk"><div class="tw"><table class="t dt lm d4"><thead><tr><th scope="col">Discipline</th><th scope="col">Typical sessions</th><th scope="col">Lead role</th><th scope="col">Active</th></tr></thead><tbody>
<tr v-for="d in DISC" :key="d.id"><th scope="row"><b>{{ d.l }}</b><span class="sub-t">{{ d.code }}</span></th><td data-l="Typical sessions">{{ d.does }}</td><td data-l="Lead role">{{ d.lead }}</td>
<td><label class="tog"><input type="checkbox" role="switch" :checked="isOn(d)" :disabled="!can.edit()" :aria-label="d.l" @change="turn(d, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ isOn(d) ? 'On' : 'Off' }}</span></label></td></tr></tbody></table></div></div>
<div v-else-if="page === 'channels'" class="blk"><div class="tw"><table class="t dt lm"><thead><tr><th scope="col">Channel</th><th scope="col">Who</th><th scope="col">Needs</th><th scope="col">In the prototype</th></tr></thead><tbody>
<tr v-for="x in CHANNELS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="Who">{{ x[1] }}</td><td data-l="Needs">{{ x[2] }}</td><td data-l="In the prototype"><span class="st"><span class="dot" :style="{background: x[3] ? '#2E9E6A' : '#8C93AE'}"></span>{{ x[3] ? 'Working' : 'Planned' }}</span></td></tr></tbody></table></div></div>
<template v-else-if="page === 'lifecycle'"><section class="blk" aria-labelledby="lc-h"><div class="blk-h"><h3 id="lc-h">Common lifecycle</h3><span class="by">Each step records who and when</span></div>
<ol class="lc" aria-labelledby="lc-h"><li v-for="(x, i) in LIFE" :key="x"><span class="lc-n">{{ i + 1 }}</span><b>{{ x }}</b></li></ol></section>
<section class="blk" aria-labelledby="ex-h"><div class="blk-h"><h3 id="ex-h">Exits and side states</h3><span class="by">Each records a reason</span></div>
<div class="tw"><table class="t dt lm d3"><thead><tr><th scope="col">State</th><th scope="col">From</th><th scope="col">Rule</th></tr></thead><tbody><tr v-for="x in EXITS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="From">{{ x[1] }}</td><td data-l="Rule">{{ x[2] }}</td></tr></tbody></table></div></section></template>
<section v-else-if="page === 'therapy-rules'" class="blk" aria-labelledby="ru-h"><div class="blk-h"><h3 id="ru-h">Rules and platform limits</h3><span class="by">Providers choose values inside these limits</span></div>
<dl class="ru"><div v-for="x in RULES" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<template v-else-if="page === 'reports'"><section class="blk" aria-labelledby="lf-h"><div class="blk-h"><h3 id="lf-h">Live figures</h3><span class="by">From the prototype’s records</span></div>
<dl class="figs"><div v-for="x in figs" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="rp-h"><div class="blk-h"><h3 id="rp-h">Reports</h3><span class="by">Available to providers with Reporting</span></div>
<div class="tw"><table class="t dt lm d2"><thead><tr><th scope="col">Report</th><th scope="col">Purpose</th></tr></thead><tbody><tr v-for="x in REPORTS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="Purpose">{{ x[1] }}</td></tr></tbody></table></div></section></template>
<div v-else class="blk"><ul class="tiles"><li v-for="(x, i) in SCREENS" :key="x[0]"><button type="button" class="tile" :id="'sc-' + i" @click="show('later', 'sc-' + i, i)"><span class="tile-i"><pic :n="x[2]"></pic></span><span class="tile-t"><b>{{ x[0] }}</b><span>{{ x[1] }}</span></span>${GO}</button></li></ul></div>`,
    setup: (p) => ({
      DISC, CHANNELS, LIFE, EXITS, RULES, REPORTS, SCREENS, VER, isOn, show, can: PH.catCan, P: computed(() => PAGES.find((x) => x.id === p.page)),
      turn: (d, on) => { M().off = Object.assign({}, M().off, { [d.id]: !on }); },
      figs: computed(() => [['Patients at the demo provider', 21], ['Disciplines', DISC.filter(isOn).length], ['Providers', 4], ['Platform version', VER.v]])
    })
  };

  /* What opens on the right */
  const Drawer = {
    components: { SideDrawer: PH.SideDrawer, Icon: PH.Icon },
    template: `<side-drawer :title="title" :close="close" :submit="close">
<template v-if="W.k === 'disc'"><p class="own-p">{{ d.t }}</p><dl class="kv bx mk"><div><dt>Example</dt><dd>{{ d.eg }}</dd></div><div><dt>Typical sessions</dt><dd>{{ d.does }}</dd></div><div><dt>Lead role</dt><dd>{{ d.lead }}</dd></div><div><dt>Code</dt><dd>{{ d.code }}</dd></div><div><dt>Status</dt><dd>{{ isOn(d) ? 'Active' : 'Off' }}</dd></div></dl></template>
<template v-else-if="W.k === 'soap'"><p class="own-p">A common structure for clinical notes. The lines below are an example.</p><ol class="soap"><li v-for="x in SOAP" :key="x[0]"><span class="tile-i" aria-hidden="true">{{ x[0] }}</span><div><b>{{ x[1] }}</b><span class="sub-t">{{ x[2] }}</span><p>{{ x[3] }}</p></div></li></ol></template>
<template v-else-if="W.k === 'prom'"><p class="own-p">Two ways to ask patients how it went.</p><section v-for="x in PROMS" :key="x.l" class="pm"><h3>{{ x.l }}</h3><span class="sub-t">{{ x.full }}</span><dl class="kv bx mk"><div v-for="r in x.rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl></section></template>
<template v-else-if="W.k === 'pack'"><p class="own-p">A provider can sell several therapy sessions as one package. This one is an example.</p><div class="pk"><h3>{{ PACK.l }}</h3><p class="mpl-p"><b>{{ inr(PACK.price) }}</b></p><div class="pk-b" aria-hidden="true"><i :style="{width: PACK.done / PACK.total * 100 + '%'}"></i></div><dl><div><dt>Total sessions</dt><dd>{{ PACK.total }}</dd></div><div><dt>Completed</dt><dd>{{ PACK.done }}</dd></div><div><dt>Remaining</dt><dd>{{ PACK.total - PACK.done }}</dd></div></dl></div></template>
<div v-else class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ SCREENS[W.id][1] }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><a v-if="W.k === 'disc'" class="lnk" :href="href('disciplines')">All disciplines</a><button type="button" class="b2" style="margin-left:auto" @click="close">Close</button></template>
</side-drawer>`,
    setup() {
      /* Fixed while it is open, so it doesn't change while it slides out */
      const W = Object.assign({}, M().drawer), d = DISC.find((x) => x.id === W.id);
      return {
        W, d, SOAP, PROMS, PACK, SCREENS, isOn, href, inr: PH.inr,
        title: { disc: d && d.l, soap: 'What is SOAP?', prom: 'PROM and PREM', pack: 'Packages', later: W.k === 'later' && SCREENS[W.id][0] }[W.k],
        close: () => { M().drawer = null; PH.catFocus('#' + W.from); }
      };
    }
  };

  /* What the catalogue's search looks through */
  const NAMES = [].concat(DISC, CARE, PLACES, VALUE).map((x) => x.l);
  PH.MODP = { NAMES, PAGES, Overview, Limits, Drawer };
})();
