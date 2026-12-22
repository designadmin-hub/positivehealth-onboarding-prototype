/* Step 3, Modules: what the provider gets switched on. */
(function () {
  const INCLUDED = ['Sign-in and identity', 'Users and roles', 'Audit log', 'Notifications'];
  const LIVE = [
    {
      id: 'rehab', name: 'Rehabilitation', about: 'For physiotherapy and rehabilitation teams.',
      icon: '<circle cx="12" cy="4.500" r="2"/><path d="M12 8v6M7 9.500h10M12 14l-3.500 6.500M12 14l3.500 6.500"/>',
      parts: ['Front desk', 'Registration', 'Booking calendar', 'Consultation', 'Therapy plans', 'Sessions', 'Packages', 'Billing', 'Outcomes']
    },
    {
      id: 'engage', name: 'Patient Engagement', about: 'One app shared by patients and their caregivers.',
      icon: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M12 13.800s-2.700-1.700-2.700-3.500a1.450 1.450 0 0 1 2.700-.8 1.450 1.450 0 0 1 2.700.8c0 1.800-2.700 3.500-2.700 3.500zM11 18.500h2"/>',
      parts: ['Visits', 'Care', 'Questionnaires', 'Records', 'Payments', 'Requests', 'Caregiver access']
    }
  ];
  /* Placeholder names until the product team shares the real list */
  const SOON = [
    ['Clinical care', ['Outpatient', 'Inpatient', 'Emergency', 'Intensive care', 'Operation theatre', 'Nursing', 'Maternity', 'Neonatal care', 'Oncology', 'Cardiology', 'Dialysis', 'Dental', 'Eye care', 'Mental health']],
    ['Diagnostics and pharmacy', ['Laboratory', 'Radiology', 'Image viewer', 'Pathology', 'Blood bank', 'Pharmacy', 'Medicine stock', 'Vaccination']],
    ['Patient services', ['Appointments', 'Telehealth', 'Home care', 'Ambulance', 'Diet and nutrition', 'Feedback', 'Medical records', 'Discharge']],
    ['Finance', ['Billing', 'Insurance and TPA', 'Packages', 'Payments', 'Accounts', 'Purchasing', 'Assets', 'Revenue reports']],
    ['Operations', ['Inventory', 'Housekeeping', 'Equipment care', 'Staff rota', 'Payroll', 'Human resources', 'Visitors']],
    ['Quality and insight', ['Incident reports', 'Infection control', 'Clinical audits', 'Research', 'Analytics']]
  ];
  const SOON_N = SOON.reduce((a, g) => a + g[1].length, 0);
  const trim = (x) => String(x || '').trim();

  const SCENARIOS = [
    { id: 'complete', label: 'Two modules selected' },
    { id: 'fresh', label: 'Nothing selected yet' },
    { id: 'soon', label: 'Coming soon list open' },
    { id: 'nomatch', label: 'Search finds nothing' },
    { id: 'loading', label: 'Loading' },
    { id: 'error', label: 'Couldn’t load' },
    { id: 'errors', label: 'Validation errors' },
    { id: 'readonly', label: 'Submitted (read-only)' }
  ];
  /* Every feature, at every facility, until someone narrows it down */
  const every = () => ({ on: true, parts: null, facs: null });
  const preset = function (name) {
    const none = name === 'fresh' || name === 'errors';
    return PH.stepBase({
      mods: { rehab: Object.assign(every(), { on: !none }), engage: Object.assign(every(), { on: !none }) },
      status: name === 'loading' ? 'loading' : name === 'error' ? 'error' : 'ready', retrying: false,
      tab: 'all', q: name === 'nomatch' ? 'Veterinary' : '', soon: name === 'soon', need: name === 'errors', ro: name === 'readonly'
    });
  };

  function vals(me) {
    const st = me.state, f = PH.facts(), mods = st.mods, facs = PH.facilityNames();
    const q = trim(st.q).toLowerCase(), hit = (x) => !q || x.toLowerCase().indexOf(q) > -1;
    const picked = LIVE.filter((m) => mods[m.id].on).length, total = LIVE.length + SOON_N;
    const change = (id, o) => me.put({ mods: Object.assign({}, st.mods, { [id]: Object.assign({}, st.mods[id], o) }) });
    const some = (list, n, word) => (list ? list.length + ' of ' + n + ' ' + word : n + ' ' + word);

    /* The Configure drawer works on a copy, so Cancel leaves everything as it was */
    const dw = st.drawer;
    const back = (id) => Vue.nextTick(() => { const el = document.querySelector('#mod-' + id + ' [data-cfg]'); if (el) el.focus({ preventScroll: true }); });
    const close = () => { const id = st.drawer && st.drawer.id; me.set({ drawer: null }); if (id) back(id); };
    const tick = (k, all) => (v) => {
      const d = st.drawer, has = d[k].indexOf(v) > -1;
      me.set({ drawer: Object.assign({}, d, { [k]: all.filter((x) => (x === v ? !has : d[k].indexOf(x) > -1)) }) });
    };
    let drawer = null;
    if (dw) {
      const m = LIVE.find((x) => x.id === dw.id), group = (k, all) => ({ all: dw[k].length === all.length, none: !dw[k].length, toggleAll: () => me.set({ drawer: Object.assign({}, st.drawer, { [k]: st.drawer[k].length === all.length ? [] : all.slice() }) }), items: all.map((v) => ({ v, on: dw[k].indexOf(v) > -1, pick: () => tick(k, all)(v) })) });
      drawer = {
        title: 'Configure ' + m.name, parts: group('parts', m.parts), facs: group('facs', facs), tried: dw.tried,
        save: () => {
          const d = st.drawer;
          if (!d.parts.length || (facs.length && !d.facs.length)) { me.set({ drawer: Object.assign({}, d, { tried: true }) }); return; }
          me.set({ drawer: null });
          change(m.id, { parts: d.parts.length === m.parts.length ? null : d.parts, facs: d.facs.length === facs.length ? null : d.facs });
          PH.toast(m.name + ' updated.', 'success');
          back(m.id);
        }
      };
    }

    const live = LIVE.filter((m) => (st.tab === 'all' || st.tab === 'live' || (st.tab === 'on' && mods[m.id].on)) && (hit(m.name) || m.parts.some(hit))).map((m) => {
      const c = mods[m.id], fs = c.facs && c.facs.filter((x) => facs.indexOf(x) > -1);
      return {
        id: m.id, name: m.name, icon: m.icon, on: c.on, tip: m.about + ' It covers ' + m.parts.join(', ').toLowerCase() + '.',
        sum: some(c.parts, m.parts.length, 'features') + (!facs.length ? '' : ' · ' + (fs ? fs.length + ' of ' + facs.length : facs.length) + (facs.length === 1 ? ' facility' : ' facilities')),
        flip: (ev) => { change(m.id, { on: ev.target.checked }); if (ev.target.checked) me.set({ need: false }); },
        configure: () => me.set({ drawer: { id: m.id, parts: (c.parts || m.parts).slice(), facs: (fs || facs).slice(), tried: false } })
      };
    });
    const soon = st.tab === 'all' || st.tab === 'soon' ? SOON.map((g) => ({ h: g[0], items: g[1].filter((x) => hit(x)) })).filter((g) => g.items.length) : [];
    const need = st.need && !picked;
    const tabs = [['all', 'All', total], ['on', 'Selected', picked], ['live', 'Live', LIVE.length], ['soon', 'Coming soon', SOON_N]].map((t) => ({ id: t[0], l: t[1], n: t[2], on: st.tab === t[0], pick: () => me.set({ tab: t[0] }) }));

    const ready = st.status === 'ready';
    const page = PH.shell(me, {
      step: 'modules', title: f.name, can: ready && picked > 0,
      left: !ready ? 'Modules not loaded' : picked ? picked + (picked === 1 ? ' module' : ' modules') + ' selected' : 'Select at least one module',
      check: () => {
        if (!ready) { PH.toast(st.status === 'error' ? 'The modules didn’t load. Try again, then continue.' : 'The modules are still loading.', 'warn'); return false; }
        if (picked) return true;
        me.set({ need: true, tab: 'all', q: '' });
        PH.toast('Select at least one module to continue.', 'warn');
        return false;
      }
    });
    return Object.assign(page, {
      status: st.status, retrying: st.retrying, tabs, q: st.q, live, soon, included: st.tab === 'all' && !q ? INCLUDED : null, soonN: soon.reduce((a, g) => a + g.items.length, 0),
      /* Searching, or the Coming soon tab, opens the list by itself */
      soonOpen: st.soon || !!q || st.tab === 'soon', setSoon: (v) => me.set({ soon: v }), need, drawer, close,
      onQ: (ev) => me.set({ q: ev.target.value }), clear: () => me.set({ q: '', tab: 'all' }),
      empty: !live.length && !soon.length, emptyOn: st.tab === 'on' && !q,
      retry: () => { me.set({ retrying: true }); setTimeout(() => me.set({ retrying: false, status: 'ready' }), PH.delay(1000)); }
    });
  }

  PH.ModulesScreen = {
    name: 'ModulesScreen',
    components: { StepShell: PH.StepShell, InfoTip: PH.InfoTip, Icon: PH.Icon, Fold: PH.Fold, SideDrawer: PH.SideDrawer },
    template: `<step-shell :v="V" about="Switch on what this provider has bought. Only live modules can be switched on.">
<section class="card tcard" aria-label="Modules">
<div class="tbar">
<div class="tabs" role="group" aria-label="Show modules"><button v-for="t in V.tabs" :key="t.id" type="button" class="fb" :aria-pressed="t.on ? 'true' : 'false'" @click="t.pick">{{ t.l }}<span class="fb-n">{{ t.n }}</span></button></div>
<label class="search"><icon n="search" :size="15"></icon><span class="sr">Search modules</span><input type="search" placeholder="Search modules" :value="V.q" @input="V.onQ" /><button v-if="V.q" type="button" class="clr" aria-label="Clear search" @click="V.clear"><icon n="x" :size="12"></icon></button></label>
</div>
<div v-if="V.status === 'loading'" class="sb sb-0" aria-busy="true"><span class="sr" role="status">Loading modules</span><span class="sk" style="width:38%"></span><div class="gr"><span v-for="i in 2" :key="i" class="mcard"><span class="sk" style="width:60%"></span><span class="sk" style="width:85%"></span></span></div></div>
<div v-else-if="V.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the modules</h3><p>The module catalogue didn’t respond. Nothing you picked is lost.</p><button type="button" class="b1" :disabled="V.retrying" @click="V.retry"><span v-if="V.retrying" class="spin"></span>{{ V.retrying ? 'Loading…' : 'Try again' }}</button></div>
<div v-else-if="V.empty" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>{{ V.emptyOn ? 'Nothing selected yet' : 'No modules match' }}</h3><p>{{ V.emptyOn ? 'Modules you switch on show up here.' : 'Nothing matches “' + V.q + '”. Try another word.' }}</p><button type="button" class="b2" @click="V.clear">{{ V.emptyOn ? 'Show all modules' : 'Clear search' }}</button></div>
<fieldset v-else class="clps-in" :disabled="V.readOnly"><div class="sb sb-0">
<div v-if="V.included" class="inc"><b>Included with every provider</b><span v-for="x in V.included" :key="x"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{{ x }}</span></div>
<div v-if="V.live.length" class="sub" id="live">
<div class="sub-h"><h3>Live now</h3></div>
<div class="gr">
<div v-for="m in V.live" :key="m.id" :id="'mod-' + m.id" class="mcard" :class="{on: m.on, bad: V.need}">
<div class="mc-top"><span class="av sq" :class="{off: !m.on}" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24" v-html="m.icon"></svg></span><b>{{ m.name }}</b><info-tip :about="m.name" :text="m.tip"></info-tip>
<label class="tog"><span class="sr">{{ m.name }}</span><input type="checkbox" role="switch" :checked="m.on" :aria-invalid="V.need ? 'true' : null" @change="m.flip" /><span class="tog-t" aria-hidden="true"></span></label></div>
<div class="mc-foot"><span>{{ m.on ? m.sum : 'Off' }}</span><button v-if="m.on && !V.readOnly" type="button" class="addb" data-cfg :aria-label="'Configure ' + m.name" @click="m.configure" data-fx>Configure</button></div>
</div>
</div>
<div v-if="V.need" class="ferr" style="margin:0" role="alert" data-fx>Select at least one module.</div>
</div>
<div v-if="V.soon.length" class="sub">
<fold id="soon" label="Coming soon" :count="V.soonN" :model-value="V.soonOpen" @update:model-value="V.setSoon">
<div class="gr soon"><div v-for="g in V.soon" :key="g.h"><h4>{{ g.h }}</h4><ul><li v-for="x in g.items" :key="x">{{ x }}</li></ul></div></div>
</fold>
</div>
</div></fieldset>
</section>
<template #over><transition name="pd"><side-drawer v-if="V.drawer" :title="V.drawer.title" :close="V.close" :submit="V.drawer.save">
<fieldset v-for="g in [{k: 'parts', l: 'Features', d: V.drawer.parts, e: 'Keep at least one feature.'}, {k: 'facs', l: 'Facilities', d: V.drawer.facs, e: 'Keep at least one facility.'}].filter((g) => g.d.items.length)" :key="g.k" class="cks"><legend class="sr">{{ g.l }}</legend>
<div class="lb-r"><span class="lb" aria-hidden="true">{{ g.l }}</span><button type="button" class="addb" @click="g.d.toggleAll">{{ g.d.all ? 'Clear all' : 'Select all' }}</button></div>
<div class="opts" :class="{one: g.k === 'facs'}"><label v-for="o in g.d.items" :key="o.v"><input type="checkbox" :checked="o.on" @change="o.pick" /><span>{{ o.v }}</span></label></div>
<div v-if="V.drawer.tried && g.d.none" class="ferr" data-fx>{{ g.e }}</div>
</fieldset>
<template #foot><button type="button" class="lnk" @click="V.close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">Save changes</button></span></template>
</side-drawer></transition></template>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  const recap = (st) => {
    const facs = PH.facilityNames(), on = LIVE.filter((m) => st.mods[m.id].on), at = (m) => { const l = st.mods[m.id].facs; return l ? l.filter((x) => facs.indexOf(x) > -1) : facs; }, parts = (m) => st.mods[m.id].parts || m.parts;
    const n = on.map((m) => at(m).length), many = (k) => (!facs.length ? 'None yet' : k === facs.length ? 'All ' + k : k + ' of ' + facs.length);
    return {
      names: on.map((m) => m.name),
      rows: LIVE.map((m) => [m.name, !st.mods[m.id].on ? 'Off' : parts(m).length === m.parts.length ? 'All ' + m.parts.length + ' features' : parts(m).length + ' of ' + m.parts.length + ' features']).concat([['Facilities', !on.length ? 'None yet' : n.every((x) => x === n[0]) ? many(n[0]) : 'Set for each module']]),
      groups: LIVE.map((m) => [m.name, !st.mods[m.id].on ? [['Status', 'Off']] : [['Features', parts(m).join(', ')], ['Facilities', at(m).join('\n')]]]).concat([['With every provider', [['Included', INCLUDED.join(', ')]]]])
    };
  };

  PH.defineStep('modules', { screen: 'ModulesScreen', scenarios: SCENARIOS, preset, page: vals, recap, def: (p) => (!p.isNew && PH.stageOf(p, 'modules') === 'done' ? 'complete' : 'fresh') });
})();
