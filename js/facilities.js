/* Step 2, Facilities: a card for each place the provider runs, added and changed from a drawer. */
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
  /* The drawer works on a copy (d), so Cancel leaves the facility as it was. id is null for a new one. */
  let drafts = 0;
  const draft = (x, id, o) => Object.assign({ id, d: Object.assign({}, x), start: JSON.stringify(x), tried: false, ask: false, last: '', n: ++drafts }, o);
  /* The first facility starts with the organisation's own city, registration and accreditation */
  const starter = (f, list) => blank(list.length ? {} : { city: inCities(f.city), ce: f.ce, acc: f.acc.slice() });

  const preset = function (name) {
    const f = PH.facts();
    n = 0;
    if (name === 'fresh') return PH.stepBase({ list: [], need: false });
    const list = f.p.fac.map((a, i) => sample(f, i, a)), last = list[list.length - 1];
    const s = PH.stepBase({ list, need: false });
    if (name === 'progress') Object.assign(last, { type: '', ce: '' });
    if (name === 'state') {
      const away = PH.CITIES.find((c) => c[0] === (f.state === 'Maharashtra' ? 'Surat' : 'Pune'));
      const x = blank({ name: f.name + ', ' + away[0], city: away[0], type: 'Clinic', ce: (LETTERS[away[1]] || 'MH') + '/' + away[0].slice(0, 3).toUpperCase() + '/CE/2023/0918', same: false });
      s.drawer = draft(x, null, { start: '' });
    }
    if (name === 'filled') s.drawer = draft(list[0], list[0].id);
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') {
      if (list.length < 2) list.push(blank({ city: inCities(f.city) }));
      if (last !== list[1]) Object.assign(last, { city: '', ce: '' });
      Object.assign(list[1], { name: '', type: '', ce: list[0].ce });
      Object.assign(s, { need: true, drawer: draft(list[1], list[1].id, { tried: true }) });
    }
    return s;
  };

  /* ---------- Rules ----------
     What is missing or wrong with a facility. others(k): the ones it can't share a name or number (k) with. */
  const check = (f, x, others) => {
    const state = PH.stateOfCity(x.city), e = {};
    /* GST is registered state by state, so the organisation's GSTIN only covers facilities in its own state */
    const away = f.gst === 'reg' && !!state && !!f.state && state !== f.state, own = f.gst === 'reg' && (away || !x.same);
    const twin = (k) => (trim(x[k]) ? others(k).find((y) => trim(y[k]).toLowerCase() === trim(x[k]).toLowerCase()) : null);
    if (!trim(x.name)) e.name = 'Enter the facility name.'; else if (twin('name')) e.name = 'Another facility has this name.';
    if (!x.city) e.city = 'Choose a city from the list.';
    if (!x.type) e.type = 'Choose a type.';
    if (!trim(x.ce)) e.ce = 'Enter the registration number.'; else if (twin('ce')) e.ce = 'Already used for ' + (trim(twin('ce').name) || 'another facility') + '.';
    if (own && !/^[1-9A-Z]$/.test(x.ent)) e.ent = 'x';
    if (own && !/^[0-9A-Z]$/.test(x.chk)) e.chk = 'x';
    const code = PH.gstCode(state), full = own ? (code || '__') + (f.pan || '__________') + (x.ent || '_') + 'Z' + (x.chk || '_') : f.gstin || 'Not added yet';
    return { e, bad: Object.keys(e).length > 0, state, code, away, own, full, fullOk: own ? /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(full) : !!f.gstin };
  };
  /* The later of two that match is the one to change */
  const checkAll = (f, list) => list.map((x, i) => check(f, x, () => list.slice(0, i)));
  /* The same thing in a line or two, for the card: "Add the type and registration no." */
  const NEED = [['name', 'name'], ['city', 'city'], ['type', 'type'], ['ce', 'registration no.'], ['gst', 'GSTIN']];
  const todoLines = (x, c) => {
    const gone = NEED.filter(([k]) => (k === 'gst' ? c.e.ent || c.e.chk : c.e[k] && !trim(x[k]))).map((a) => a[1]), lines = [];
    if (gone.length) lines.push('Add the ' + (gone.length > 1 ? gone.slice(0, -1).join(', ') + ' and ' : '') + gone[gone.length - 1] + (/\.$/.test(gone[gone.length - 1]) ? '' : '.'));
    if (c.e.name && trim(x.name)) lines.push(c.e.name);
    if (c.e.ce && trim(x.ce)) lines.push('Registration no. already used for ' + c.e.ce.replace(/^Already used for /, ''));
    return lines;
  };
  const focusOn = (sel) => Vue.nextTick(() => requestAnimationFrame(() => { const el = document.querySelector(sel); if (el) el.focus({ preventScroll: !!el.closest('.pd') }); }));

  /* ---------- Values for the page ---------- */
  function vals(me) {
    const st = me.state, org = PH.store.org, f = PH.facts(), list = st.list, info = checkAll(f, list);
    const title = (x, i) => trim(x.name) || 'Facility ' + (i + 1);
    const todo = info.filter((c) => c.bad).length, count = list.length + (list.length === 1 ? ' facility' : ' facilities');
    const gstNote = f.gst === 'none' ? 'Not registered for GST' : 'GST registration applied for';

    const open = (x) => () => me.set({ drawer: draft(x, x.id) });
    /* Opens on the first thing that needs filling. The errors only show once Continue has been tried. */
    const fix = (x, c) => () => { me.set({ drawer: draft(x, x.id, { tried: st.need }) }); setTimeout(() => focusOn('#fd-' + (['name', 'city', 'type', 'ce'].find((k) => c.e[k]) || 'g-ent')), 30); };
    const add = () => me.set({ drawer: draft(starter(f, list), null) });
    const remove = (x, i) => () => {
      const before = st.list;
      me.put({ list: st.list.filter((y) => y.id !== x.id) });
      PH.toast(title(x, i) + ' removed.', 'info', { label: 'Undo', run: () => me.put({ list: before }) });
      focusOn('#add-fac');
    };
    const cards = list.map((x, i) => {
      const c = info[i], reg = f.gst === 'reg';
      return {
        id: x.id, title: title(x, i), sub: [x.type, x.city].filter(Boolean).join(' · ') || 'No type or city yet', ro: st.ro,
        rows: [
          { l: 'Registration no.', v: trim(x.ce) || 'Not added yet', none: !trim(x.ce), mono: !!trim(x.ce) },
          { l: 'GSTIN', v: !reg ? gstNote : c.fullOk ? c.full : 'Not added yet', none: !reg || !c.fullOk, mono: reg && c.fullOk },
          { l: 'Accreditation', v: x.acc.join(', ') || 'None', none: !x.acc.length }
        ],
        lines: todoLines(x, c), bad: c.bad && st.need, edit: open(x), fix: fix(x, c), remove: remove(x, i)
      };
    });

    /* Adding and changing a facility happens in a drawer on the right, like people */
    const dw = st.drawer;
    let drawer = null;
    if (dw) {
      const d = dw.d, at = list.findIndex((x) => x.id === dw.id);
      /* A new name or number must differ from every other facility's. One that was there already only from those before it, as on the cards. */
      const c = check(f, d, (k) => list.filter((y, i) => i !== at && (at < 0 || i < at || trim(d[k]) !== trim(list[at][k]))));
      const put = (o) => me.set({ drawer: Object.assign({}, st.drawer, o) });
      const val = (o) => put({ d: Object.assign({}, st.drawer.d, o), ask: false });
      const close = () => { me.set({ drawer: null }); focusOn(dw.id ? '#' + dw.id + ' [data-edit]' : '#add-fac'); };
      const save = (more) => {
        if (c.bad) { put({ tried: true, ask: false }); focusOn('.pd [aria-invalid="true"]'); return; }
        const row = Object.assign({}, d, { name: trim(d.name), ce: trim(d.ce) }), next = dw.id ? st.list.map((x) => (x.id === row.id ? row : x)) : st.list.concat([row]);
        me.put({ list: next });
        if (more) { me.set({ drawer: draft(starter(f, next), null, { last: row.name }) }); focusOn('#fd-name'); return; }
        me.set({ drawer: null });
        PH.toast(row.name + (dw.id ? ' updated.' : ' added.'), 'success');
        focusOn('#' + row.id + ' [data-edit]');
        if (!checkAll(f, next).some((x) => x.bad)) { org.ready = true; setTimeout(() => { org.ready = false; }, 2600); }
      };
      drawer = {
        d, n: dw.n, last: dw.last, ask: dw.ask, e: dw.tried ? c.e : {}, title: dw.id ? 'Edit ' + title(list[at], at) : 'Add facility',
        state: c.state, code: c.code, pan: f.pan, away: c.away, own: c.own, reg: f.gst === 'reg', gstNote, full: c.full, fullOk: c.fullOk,
        on: (k) => (ev) => val({ [k]: ev.target.value }), onCe: (ev) => val({ ce: ev.target.value.toUpperCase() }),
        onCity: (v) => { if (v !== st.drawer.d.city) val({ city: v }); },
        onSame: (ev) => { val({ same: ev.target.checked }); if (!ev.target.checked) focusOn('#fd-g-ent'); },
        onGst: val,
        acc: ACC.map((a) => ({ v: a[0], on: d.acc.indexOf(a[0]) > -1, pick: () => val({ acc: ACC.map((b) => b[0]).filter((b) => (b === a[0] ? d.acc.indexOf(b) < 0 : d.acc.indexOf(b) > -1)) }) })),
        isNew: !dw.id, save: () => save(false), saveMore: dw.id || list.length + 1 >= MAX ? null : () => save(true),
        close: () => { if (JSON.stringify(d) !== dw.start) { put({ ask: true }); focusOn('#fd-keep'); } else close(); },
        keep: () => { put({ ask: false }); focusOn('#fd-name'); }, discard: close
      };
    }

    const page = PH.shell(me, {
      step: 'facilities', title: f.name, can: !!list.length && !todo,
      left: !list.length ? 'Add at least one facility' : todo ? (list.length > 1 ? todo + ' of ' : '') + count + ' left to fill' : count + ' complete',
      check: () => {
        if (list.length && !todo) return true;
        const i = info.findIndex((c) => c.bad);
        me.set({ need: true });
        PH.toast(list.length ? 'Finish ' + title(list[i], i) + ' to continue.' : 'Add a facility to continue.', 'warn');
        focusOn(list.length ? '#' + list[i].id + ' [data-err]' : '#add-fac');
        return false;
      }
    });
    const status = !list.length ? null : !todo ? { t: 'Complete', cls: 'pl-ok' } : st.need ? { t: 'Needs fixing', cls: 'pl-bad' } : { t: todo + ' to finish', cls: 'pl-fill' };
    return Object.assign(page, { cards, status, add: st.ro || list.length >= MAX ? null : add, none: !list.length, needOne: !list.length && st.need, drawer, types: TYPES, accTip: ACC });
  }

  const PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>';
  PH.FacilitiesScreen = {
    name: 'FacilitiesScreen',
    components: { StepShell: PH.StepShell, SideDrawer: PH.SideDrawer, InfoTip: PH.InfoTip, FullNo: PH.FullNo, CityField: PH.CityField, GstinField: PH.GstinField },
    template: `<step-shell :v="V" about="Add every place this provider runs, like its hospitals, clinics and labs.">
<section class="card sec" aria-labelledby="fac-h">
<div class="fac-h"><h2 id="fac-h" class="sec-t">Facilities</h2><span v-if="V.cards.length" class="fb-n" aria-hidden="true">{{ V.cards.length }}</span>
<span v-if="V.status" class="pl" :class="V.status.cls" :key="V.status.t" data-fx>{{ V.status.t }}</span>
<button v-if="V.add && !V.none" type="button" class="b2" id="add-fac" @click="V.add">${PLUS}Add facility</button></div>
<div class="sb">
<div class="plist">
<div v-for="c in V.cards" :key="c.id" class="icard" :id="c.id" role="group" :aria-label="c.title" :class="{bad: c.bad}" data-fx>
<div class="ic-top"><span class="av sq" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M3 21h18M8 8h3M8 12h3M8 16h3" /></svg></span>
<div class="ic-id"><b>{{ c.title }}</b><span>{{ c.sub }}</span></div>
<div v-if="!c.ro" class="ic-act">
<button type="button" class="pib" data-edit :aria-label="'Edit ' + c.title" title="Edit" @click="c.edit"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg></button>
<button type="button" class="pib del" :aria-label="'Remove ' + c.title" title="Remove" @click="c.remove"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg></button>
</div></div>
<dl class="fc-dl"><div v-for="r in c.rows" :key="r.l"><dt>{{ r.l }}</dt><dd :class="{mono: r.mono, none: r.none}">{{ r.v }}</dd></div></dl>
<div v-if="c.lines.length && !c.ro" class="ic-err" :class="{calm: !c.bad}"><span><span v-for="x in c.lines" :key="x" class="ferr">{{ x }}</span></span><button type="button" class="lnk" data-err @click="c.fix">{{ c.bad ? 'Fix' : 'Fill in' }}</button></div>
</div>
<button v-if="V.none && V.add" type="button" class="islot" id="add-fac" :class="{bad: V.needOne}" :data-err="V.needOne ? '' : null" @click="V.add">${PLUS}<span><b>Add a facility</b><small>At least one is needed</small></span></button>
</div>
<div v-if="V.needOne" class="ferr" style="margin-top:-6px" data-fx>Add at least one facility.</div>
</div>
</section>
<template #over><transition name="pd"><side-drawer v-if="V.drawer" :title="V.drawer.title" :close="V.drawer.close" :submit="V.drawer.save">
<div aria-live="polite"><p v-if="V.drawer.last" class="pd-ok" :key="V.drawer.n" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>{{ V.drawer.last }} added</p></div>
<div>
<div class="lb-r"><label class="lb" for="fd-name">Facility name</label><info-tip about="the facility name" text="The name patients see when they book."></info-tip></div>
<input class="f" id="fd-name" autocomplete="off" placeholder="KD Hospital" :class="{bad: V.drawer.e.name}" :aria-invalid="V.drawer.e.name ? 'true' : null" :value="V.drawer.d.name" @input="V.drawer.on('name')($event)" />
<div v-if="V.drawer.e.name" class="ferr" data-fx>{{ V.drawer.e.name }}</div>
</div>
<div class="nm2">
<div>
<div class="lb-r"><label class="lb" for="fd-city">City</label></div>
<city-field id="fd-city" :bad="!!V.drawer.e.city" :model-value="V.drawer.d.city" @update:model-value="V.drawer.onCity"></city-field>
<div v-if="V.drawer.e.city" class="ferr" data-fx>{{ V.drawer.e.city }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="fd-type">Type</label></div>
<select class="f" id="fd-type" :class="{ph: !V.drawer.d.type, bad: V.drawer.e.type}" :aria-invalid="V.drawer.e.type ? 'true' : null" :value="V.drawer.d.type" @change="V.drawer.on('type')($event)"><option value="" disabled>Choose type</option><option v-for="t in V.types" :key="t" :value="t">{{ t }}</option></select>
<div v-if="V.drawer.e.type" class="ferr" data-fx>{{ V.drawer.e.type }}</div>
</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="fd-ce">Registration no. <small>CE Act</small></label><info-tip about="the registration number" text="From this facility’s own Clinical Establishments Act certificate. The first facility starts with the number from the Organisation step."></info-tip></div>
<input class="f mono" id="fd-ce" autocomplete="off" spellcheck="false" placeholder="GJ/AMC/CE/2019/0457" :class="{bad: V.drawer.e.ce}" :aria-invalid="V.drawer.e.ce ? 'true' : null" :value="V.drawer.d.ce" @input="V.drawer.onCe" />
<div v-if="V.drawer.e.ce" class="ferr" data-fx>{{ V.drawer.e.ce }}</div>
</div>
<div role="group" aria-labelledby="fd-acc-l">
<div class="lb-r"><span class="lb" id="fd-acc-l">Accreditation <small>(optional)</small></span><info-tip about="accreditation" text="Tick each one this facility holds. Leave them empty if there is none." :parts="V.accTip"></info-tip></div>
<div class="opts three"><label v-for="o in V.drawer.acc" :key="o.v"><input type="checkbox" :checked="o.on" @change="o.pick" />{{ o.v }}</label></div>
</div>
<div class="fd-gst">
<div class="sub-h"><h3>GST registration</h3><info-tip about="GST registration" text="GST is registered state by state, so a facility in another state needs its own GSTIN."></info-tip></div>
<label v-if="V.drawer.reg && !V.drawer.away" class="ck"><input type="checkbox" :checked="V.drawer.d.same" @change="V.drawer.onSame" />Same as the organisation</label>
<p v-else-if="V.drawer.away" class="hn amb" style="margin:0" data-fx>{{ V.drawer.state }} needs its own GSTIN.</p>
<template v-if="V.drawer.own"><div data-fx>
<div class="lb-r"><span class="lb" id="fd-g-l">GSTIN</span><info-tip about="GSTIN" text="Paste the full GSTIN into any box to fill them all." :parts="[['State', 'From the city'], ['PAN', 'From the Organisation step'], ['Entity', '1 character'], ['Z', 'Always the letter Z'], ['Check', '1 character']]"></info-tip></div>
<gstin-field id="fd-g" :code="V.drawer.code" :state="V.drawer.state" :pan="V.drawer.pan" :ent="V.drawer.d.ent" :chk="V.drawer.d.chk" :bad-ent="!!V.drawer.e.ent" :bad-chk="!!V.drawer.e.chk" @set="V.drawer.onGst"></gstin-field></div>
<full-no label="Full GSTIN" what="GSTIN" :text="V.drawer.full" :ok="V.drawer.fullOk"></full-no></template>
<full-no v-else label="GSTIN" what="GSTIN" :text="V.drawer.reg ? V.drawer.full : V.drawer.gstNote" :ok="V.drawer.reg && V.drawer.fullOk"></full-no>
</div>
<template #foot>
<template v-if="V.drawer.ask"><b role="alert">Discard these details?</b><span class="pd-acts"><button type="button" class="b2" id="fd-keep" @click="V.drawer.keep">Keep editing</button><button type="button" class="b1 bad" @click="V.drawer.discard">Discard</button></span></template>
<template v-else><button type="button" class="lnk" @click="V.drawer.close">Cancel</button><span class="pd-acts"><button v-if="V.drawer.saveMore" type="button" class="b2" @click="V.drawer.saveMore">Save and add another</button><button type="submit" class="b1">{{ V.drawer.isNew ? 'Save facility' : 'Save changes' }}</button></span></template>
</template>
</side-drawer></transition></template>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  const recap = (st, V) => {
    const uniq = (l) => l.filter((x, i) => x && l.indexOf(x) === i), acc = ACC.map((a) => a[0]).filter((k) => st.list.some((x) => x.acc.indexOf(k) > -1));
    return {
      rows: [['Facilities', st.list.length ? String(st.list.length) : ''], ['Cities', uniq(st.list.map((x) => x.city)).join(', ')], ['Accreditation', acc.join(', ') || 'None']],
      groups: !V.cards.length ? [['Facilities', [['Facilities', '']]]] : V.cards.map((c, i) => [c.title, [['Type', st.list[i].type], ['City', st.list[i].city]].concat(c.rows.map((r) => [r.l, r.v === 'Not added yet' ? '' : r.v, r.mono]))])
    };
  };

  PH.defineStep('facilities', {
    screen: 'FacilitiesScreen', scenarios: SCENARIOS, preset, page: vals, recap,
    def: (p) => { const k = PH.stageOf(p, 'facilities'); return p.isNew || k === 'todo' ? 'fresh' : k === 'done' ? 'complete' : 'progress'; }
  });
})();
