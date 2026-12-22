/* Step 2, Facilities: one section for each place the provider runs. */
(function () {
  const TYPES = ['Hospital', 'Clinic', 'Diagnostic centre', 'Day-care centre', 'Rehabilitation centre', 'Pharmacy'];
  const ACC = [['NABH', 'India’s national hospital accreditation'], ['NABL', 'India’s accreditation for testing labs'], ['JCI', 'Joint Commission International, the international one']];
  const trim = (x) => String(x || '').trim();
  const MAX = 25;

  /* ---------- Starting values ---------- */
  let n = 0;
  const blank = (o) => Object.assign({ id: 'fac-' + (++n), name: '', city: '', type: '', ce: '', acc: [], same: true, ent: '', chk: '' }, o);
  /* The areas some providers list belong to a city */
  const CITY_OF = { Bandra: 'Mumbai', Andheri: 'Mumbai', 'Main facility': '' };
  const TYPE_OF = { 'Clinic or clinic chain': 'Clinic', 'Diagnostic centre': 'Diagnostic centre' };
  const LETTERS = { Gujarat: 'GJ', Maharashtra: 'MH', 'Tamil Nadu': 'TN', Karnataka: 'KA', Puducherry: 'PY', Rajasthan: 'RJ' };
  const inCities = (c) => (PH.CITIES.some((x) => x[0] === c) ? c : '');
  const sample = (f, i, area) => {
    const city = inCities(area in CITY_OF ? CITY_OF[area] : area) || inCities(f.city), state = PH.stateOfCity(city), away = !!state && state !== f.state;
    return blank({
      name: f.name + ', ' + area, city, type: TYPE_OF[f.p.orgType] || 'Hospital',
      /* The first facility starts with the organisation's own registration */
      ce: i ? [LETTERS[state] || 'GJ', area.slice(0, 3).toUpperCase(), 'CE', 2019 + i, String(f.p.id).slice(-3) + i].join('/') : f.ce,
      acc: i ? (i === 1 ? ['NABH'] : []) : f.acc.slice(), same: !away, ent: away ? '1' : '', chk: away ? '7' : ''
    });
  };

  const SCENARIOS = [
    { id: 'progress', label: 'In progress' },
    { id: 'fresh', label: 'Just started' },
    { id: 'state', label: 'Facility in another state' },
    { id: 'filled', label: 'All fields correct' },
    { id: 'complete', label: 'All facilities complete' },
    { id: 'errors', label: 'Validation errors' },
    { id: 'readonly', label: 'Submitted (read-only)' }
  ];
  const preset = function (name) {
    const f = PH.facts();
    n = 0;
    if (name === 'fresh') { const one = blank({ city: inCities(f.city), ce: f.ce, acc: f.acc.slice() }); return PH.stepBase({ list: [one], open: one.id }); }
    const list = f.p.fac.map((a, i) => sample(f, i, a));
    const s = PH.stepBase({ list });
    const all = {};
    list.forEach((x) => { all[x.id] = true; });
    const last = list[list.length - 1];
    if (name === 'progress') { Object.assign(last, { type: '', ce: '' }); delete all[last.id]; Object.assign(s, { confirmed: all, open: last.id }); }
    if (name === 'state') {
      const away = PH.CITIES.find((c) => c[0] === (f.state === 'Maharashtra' ? 'Surat' : 'Pune'));
      const x = blank({ name: f.name + ', ' + away[0], city: away[0], type: 'Clinic', ce: (LETTERS[away[1]] || 'MH') + '/' + away[0].slice(0, 3).toUpperCase() + '/CE/2023/0918', same: false });
      list.push(x);
      Object.assign(s, { confirmed: all, open: x.id });
    }
    if (name === 'filled') Object.assign(s, { confirmed: all, open: 'all' });
    if (name === 'complete' || name === 'readonly') s.confirmed = all;
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') {
      if (list.length < 2) list.push(blank({ city: inCities(f.city) }));
      Object.assign(list[0], { name: '', city: '' });
      Object.assign(list[1], { ce: list[0].ce, type: '' });
      const tried = {};
      list.forEach((x) => { tried[x.id] = true; });
      Object.assign(s, { tried, open: list[0].id });
    }
    return s;
  };

  /* ---------- Values for the page ---------- */
  function vals(me) {
    const st = me.state, f = PH.facts(), list = st.list;
    const change = (id, o) => me.put({ list: st.list.map((x) => (x.id === id ? Object.assign({}, x, o) : x)) });
    const title = (x, i) => trim(x.name) || 'Facility ' + (i + 1);
    const errs = {}, found = {}, names = {}, sums = {};
    /* The later of two that match is the one to change */
    const taken = (k, x, i) => (trim(x[k]) ? list.findIndex((y, n) => n < i && trim(y[k]).toLowerCase() === trim(x[k]).toLowerCase()) : -1);
    const info = list.map((x, i) => {
      const state = PH.stateOfCity(x.city), code = PH.gstCode(state);
      /* GST is registered state by state, so the organisation's GSTIN only covers facilities in its own state */
      const away = f.gst === 'reg' && !!state && !!f.state && state !== f.state, own = f.gst === 'reg' && (away || !x.same);
      const e = {}, dupName = taken('name', x, i), dupCe = taken('ce', x, i);
      if (!trim(x.name)) e.name = 'Enter the facility name.'; else if (dupName > -1) e.name = 'Facility ' + (dupName + 1) + ' has the same name.';
      if (!x.city) e.city = 'Choose a city from the list.';
      if (!x.type) e.type = 'Choose a type.';
      if (!trim(x.ce)) e.ce = 'Enter the registration number.'; else if (dupCe > -1) e.ce = 'Already used for ' + title(list[dupCe], dupCe) + '.';
      if (own && !/^[1-9A-Z]$/.test(x.ent)) e.ent = 'x';
      if (own && !/^[0-9A-Z]$/.test(x.chk)) e.chk = 'x';
      errs[x.id] = Object.keys(e).length; found[x.id] = e; names[x.id] = title(x, i);
      sums[x.id] = [x.city, x.type, x.ce].filter(Boolean).join(' · ');
      return { x, i, state, code, away, own };
    });
    const S = PH.sections(me, { order: list.map((x) => x.id), names, errs, sums, next: 'Modules', doneText: list.length === 1 ? 'The facility is complete.' : 'All facilities are complete.' });

    const remove = (x, i) => () => {
      const before = { list: st.list, confirmed: st.confirmed, open: st.open };
      me.put({ list: st.list.filter((y) => y.id !== x.id) });
      PH.toast(title(x, i) + ' removed.', 'info', { label: 'Undo', run: () => me.put(before) });
    };
    const cards = info.map(({ x, i, state, code, away, own }) => {
      const s = S.sec[x.id], e = s.seen ? found[x.id] : {};
      if (!st.ro && list.length > 1) s.remove = remove(x, i);
      /* The organisation's GSTIN, or this facility's own number as it is typed */
      const full = own ? (code || '__') + (f.pan || '__________') + (x.ent || '_') + 'Z' + (x.chk || '_') : f.gstin || 'Not added yet';
      return {
        x, s, n: i + 1, title: title(x, i), e, state, code, pan: f.pan, away, own,
        reg: f.gst === 'reg', gstNote: f.gst === 'none' ? 'Not registered for GST' : 'GST registration applied for',
        full, fullOk: own ? /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(full) : !!f.gstin,
        on: (k) => (ev) => change(x.id, { [k]: ev.target.value }),
        onCe: (ev) => change(x.id, { ce: ev.target.value.toUpperCase() }),
        onCity: (c) => { if (c !== x.city) change(x.id, { city: c }); },
        onSame: (ev) => { change(x.id, { same: ev.target.checked }); if (!ev.target.checked) Vue.nextTick(() => { const el = document.getElementById(x.id + '-g-ent'); if (el) el.focus({ preventScroll: true }); }); },
        onGst: (o) => change(x.id, o),
        acc: ACC.map((a) => ({ v: a[0], on: x.acc.indexOf(a[0]) > -1, pick: () => change(x.id, { acc: ACC.map((b) => b[0]).filter((b) => (b === a[0] ? x.acc.indexOf(b) < 0 : x.acc.indexOf(b) > -1)) }) }))
      };
    });
    const add = () => {
      const x = blank();
      me.put({ list: st.list.concat([x]) });
      if (st.open === 'all') me.set({ shut: Object.assign({}, st.shut, { [x.id]: false }) });
      PH.scrollToSection(x.id);
      setTimeout(() => { const el = document.getElementById(x.id + '-name'); if (el) el.focus({ preventScroll: true }); }, 500);
    };
    const count = list.length + (list.length === 1 ? ' facility' : ' facilities');
    const page = PH.shell(me, { step: 'facilities', title: f.name, left: S.todo.length ? (list.length > 1 ? S.todo.length + ' of ' : '') + count + ' left to fill' : count + ' complete', can: !S.todo.length, check: S.check });
    return Object.assign(page, { cards, add: list.length < MAX ? add : null, types: TYPES, accTip: ACC });
  }

  PH.FacilitiesScreen = {
    name: 'FacilitiesScreen',
    components: { StepShell: PH.StepShell, SecCard: PH.SecCard, InfoTip: PH.InfoTip, FullNo: PH.FullNo, CityField: PH.CityField, GstinField: PH.GstinField },
    template: `<step-shell :v="V" about="Add every place this provider runs, like its hospitals, clinics and labs.">
<sec-card v-for="c in V.cards" :key="c.x.id" :s="c.s" :n="c.n" :title="c.title" :ro="V.readOnly" :flash="V.flash" data-fx>
<div class="gr">
<div>
<div class="lb-r"><label class="lb" :for="c.x.id + '-name'">Facility name</label><info-tip about="the facility name" text="The name patients see when they book."></info-tip></div>
<input class="f" :id="c.x.id + '-name'" autocomplete="off" placeholder="KD Hospital" :class="{bad: c.e.name}" :aria-invalid="c.e.name ? 'true' : null" :value="c.x.name" @input="c.on('name')($event)" />
<div v-if="c.e.name" class="ferr" data-fx>{{ c.e.name }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" :for="c.x.id + '-city'">City</label></div>
<city-field :id="c.x.id + '-city'" :bad="!!c.e.city" :model-value="c.x.city" @update:model-value="c.onCity"></city-field>
<div v-if="c.e.city" class="ferr" data-fx>{{ c.e.city }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" :for="c.x.id + '-type'">Type</label></div>
<select class="f" :id="c.x.id + '-type'" :class="{ph: !c.x.type, bad: c.e.type}" :aria-invalid="c.e.type ? 'true' : null" :value="c.x.type" @change="c.on('type')($event)"><option value="" disabled>Choose type</option><option v-for="t in V.types" :key="t" :value="t">{{ t }}</option></select>
<div v-if="c.e.type" class="ferr" data-fx>{{ c.e.type }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" :for="c.x.id + '-ce'">Registration no. <small>CE Act</small></label><info-tip about="the registration number" text="From this facility’s own Clinical Establishments Act certificate. The first facility starts with the number from the Organisation step."></info-tip></div>
<input class="f mono" :id="c.x.id + '-ce'" autocomplete="off" spellcheck="false" placeholder="GJ/AMC/CE/2019/0457" :class="{bad: c.e.ce}" :aria-invalid="c.e.ce ? 'true' : null" :value="c.x.ce" @input="c.onCe" />
<div v-if="c.e.ce" class="ferr" data-fx>{{ c.e.ce }}</div>
</div>
<div role="group" :aria-labelledby="c.x.id + '-acc-l'">
<div class="lb-r"><span class="lb" :id="c.x.id + '-acc-l'">Accreditation <small>(optional)</small></span><info-tip about="accreditation" text="Tick each one this facility holds. Leave them empty if there is none." :parts="V.accTip"></info-tip></div>
<div class="opts three"><label v-for="o in c.acc" :key="o.v"><input type="checkbox" :id="c.x.id + '-' + o.v" :checked="o.on" @change="o.pick" />{{ o.v }}</label></div>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>GST registration</h3><info-tip about="GST registration" text="GST is registered state by state, so a facility in another state needs its own GSTIN."></info-tip></div>
<label v-if="c.reg && !c.away" class="ck"><input type="checkbox" :checked="c.x.same" @change="c.onSame" />Same as the organisation</label>
<p v-else-if="c.away" class="hn amb" style="margin:-6px 0 0" data-fx>{{ c.state }} needs its own GSTIN.</p>
<div class="gr">
<template v-if="c.own"><div data-fx>
<div class="lb-r"><span class="lb" :id="c.x.id + '-g-l'">GSTIN</span><info-tip about="GSTIN" text="Paste the full GSTIN into any box to fill them all." :parts="[['State', 'From the city'], ['PAN', 'From the Organisation step'], ['Entity', '1 character'], ['Z', 'Always the letter Z'], ['Check', '1 character']]"></info-tip></div>
<gstin-field :id="c.x.id + '-g'" :code="c.code" :state="c.state" :pan="c.pan" :ent="c.x.ent" :chk="c.x.chk" :bad-ent="!!c.e.ent" :bad-chk="!!c.e.chk" @set="c.onGst"></gstin-field></div>
<full-no label="Full GSTIN" what="GSTIN" :text="c.full" :ok="c.fullOk"></full-no></template>
<full-no v-else label="GSTIN" what="GSTIN" :text="c.reg ? c.full : c.gstNote" :ok="c.reg && c.fullOk"></full-no>
</div>
</div>
</sec-card>
<button v-if="V.add && !V.readOnly" type="button" class="islot wide" id="add-fac" @click="V.add"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><b>Add facility</b></button>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  PH.defineStep('facilities', {
    screen: 'FacilitiesScreen', scenarios: SCENARIOS, preset,
    def: (p) => { const k = PH.stageOf(p, 'facilities'); return p.isNew || k === 'todo' ? 'fresh' : k === 'done' ? 'complete' : 'progress'; }
  });
})();
