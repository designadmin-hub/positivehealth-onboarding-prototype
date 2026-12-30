/* Masters and Terminology: the shared code lists, the release each one is on, and publishing a new release to the providers.
   Everything the pages say comes from the old app's screens. */
(function () {
  const { computed } = Vue;

  /* ---------- The masters, as the old screens list them ---------- */
  /* upd is a newer release. Its counts are only known where an old screen shows them. miss is what the "finds nothing" scenario looks for. */
  const LISTS = [
    { id: 'icd-10', l: 'ICD-10', ver: '2019 edition', by: 'WHO · diagnoses', codes: '14,000+', on: 'Thu 2 Apr 2026', used: 'Rehabilitation, OPD', local: 'KD Hospitals · 2 local terms', miss: 'Migraine', rows: [
      ['I63.9', 'Cerebral infarction, unspecified', 'Stroke, ischaemic'], ['I61.9', 'Intracerebral haemorrhage, unspecified', 'Haemorrhagic stroke'], ['G81.9', 'Hemiplegia, unspecified', 'Hemiparesis'], ['R13', 'Dysphagia', 'Swallowing difficulty'],
      ['R47.0', 'Dysphasia and aphasia', 'Speech loss'], ['S72.0', 'Fracture of neck of femur', 'Hip fracture'], ['G20', 'Parkinson disease', ''], ['M54.5', 'Low back pain', 'Lumbago']] },
    { id: 'snomed-ct', l: 'SNOMED CT', ver: 'Mar 2026 release', by: 'India edition via NRCeS · clinical terms', codes: '3,60,000+', on: 'Mon 6 Apr 2026', used: 'Rehabilitation, OPD', local: 'None', miss: 'Migraine',
      upd: { ver: 'Sep 2026 release', counts: [['new', 'New', '+412'], ['chg', 'Changed', '38'], ['ret', 'Retired', '6']], note: 'Goes to 4 providers · retired codes stay on old records' }, rows: [
        ['230690007', 'Cerebrovascular accident', 'Stroke'], ['50582007', 'Hemiplegia', ''], ['40739000', 'Dysphagia', ''], ['87486003', 'Aphasia', ''], ['129839007', 'At risk for falls', 'Fall risk']] },
    { id: 'loinc', l: 'LOINC', ver: 'Version 2.80', by: 'Lab tests and observations', codes: '1,00,000+', on: 'Fri 13 Mar 2026', used: 'OPD, Laboratory', local: 'Heart Institute · 4 local tests', miss: 'Vitamin D', rows: [
      ['2345-7', 'Glucose [Mass/volume] in Serum or Plasma', 'Blood sugar'], ['718-7', 'Hemoglobin [Mass/volume] in Blood', 'Hb'], ['2160-0', 'Creatinine [Mass/volume] in Serum or Plasma', ''], ['4548-4', 'Hemoglobin A1c/Hemoglobin.total in Blood', 'HbA1c'], ['2093-3', 'Cholesterol [Mass/volume] in Serum or Plasma', 'Total cholesterol']] },
    { id: 'drug-catalogue', l: 'Drug catalogue', ver: 'Oct 2026', by: 'PositiveHealth curated · generic and brand', codes: '18,250', on: 'Thu 1 Oct 2026', used: 'Pharmacy, OPD, Rehabilitation', local: 'None', miss: 'Insulin', upd: { ver: 'Nov 2026' }, rows: [
      ['PH-D-00412', 'Aspirin 75 mg tablet', 'Antiplatelet'], ['PH-D-00988', 'Clopidogrel 75 mg tablet', 'Antiplatelet'], ['PH-D-01207', 'Atorvastatin 40 mg tablet', 'Statin'], ['PH-D-02311', 'Baclofen 10 mg tablet', 'Muscle relaxant'], ['PH-D-00715', 'Amlodipine 5 mg tablet', 'Antihypertensive']] },
    { id: 'units', l: 'Units', ver: 'Version 2.1', by: 'UCUM', codes: '310', on: 'Mon 12 Jan 2026', used: 'All modules', local: 'None', miss: 'hertz', rows: [
      ['mg', 'milligram', 'Mass'], ['mL', 'millilitre', 'Volume'], ['mm[Hg]', 'millimetre of mercury', 'Pressure'], ['kg', 'kilogram', 'Mass'], ['/min', 'per minute', 'Rate']] },
    { id: 'outcome-scales', l: 'Outcome scales', ver: 'Set v4', by: 'Validated clinical scales', codes: '12', on: 'Tue 4 Aug 2026', used: 'Rehabilitation', local: 'None', miss: 'Barthel', rows: [
      ['BBS', 'Berg Balance Scale', '0 to 56'], ['FIM', 'Functional Independence Measure', '18 to 126'], ['MoCA', 'Montreal Cognitive Assessment', '0 to 30'], ['mRS', 'Modified Rankin Scale', '0 to 6'], ['6MWT', '6-minute walk test', 'Metres'], ['EQ-5D-5L', 'EuroQol 5 dimensions, 5 levels', 'Index and VAS']] },
    /* A module's own lists: the name comes first here, then how many items it has */
    { id: 'rehabilitation', l: 'Rehabilitation', sub: 'Therapies, packages, care plan lists…', ver: 'Template', by: 'Module masters · edited in Module Configuration', codes: '31 items in 5 lists', on: 'Sat 14 Nov 2026', used: 'Rehabilitation', local: 'KD Hospitals · uses template', module: true, miss: 'Equipment', rows: [
      ['Therapies and session types', '8 items', 'Physiotherapy, Occupational therapy, Speech therapy…'], ['Condition templates', '6 items', 'Stroke · right side, Stroke · left side, Knee replacement…'],
      ['Goal library', '6 items', 'Walk indoors with a stick, Walk outdoors without help, Self-care with set-up only…'], ['Precautions', '8 items', 'Fall risk, No traction on affected arm, BP limit…'], ['Packages', '3 items', 'Stroke rehab OPD · 4 weeks, Knee replacement · 6 weeks, Back pain · 2 weeks']] }
  ];
  const GROUPS = [{ items: LISTS.filter((x) => !x.module) }, { h: 'Module masters', items: LISTS.filter((x) => x.module) }];
  const find = (id) => LISTS.find((x) => x.id === id) || LISTS[0];

  /* ---------- State ---------- */
  /* done holds the masters whose new release has been published. busy is the one being published now. */
  const pageStart = () => ({ status: 'ready', retrying: false, q: '', sort: -1, dir: 1, review: false });
  const start = () => Object.assign({ ready: false, page: LISTS[0].id, scenario: 'default', done: {}, busy: '' }, pageStart());
  const M = PH.store.mas = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const waiting = (x) => !!x.upd && !M.done[x.id];
  const verOf = (x) => (M.done[x.id] ? x.upd.ver : x.ver);

  const scenariosOf = (x) => [{ id: 'default', label: x.upd ? 'Update available' : x.module ? 'Template' : 'Up to date' }]
    .concat(x.upd ? [{ id: 'review', label: 'Reviewing the update' }] : [], x.upd && x.upd.counts ? [{ id: 'published', label: 'Update published' }] : [])
    .concat([{ id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }]);
  let turn = 0;
  const apply = (id, s, first) => {
    PH.bumpGen();
    const x = find(id), t = ++turn;
    Object.assign(M, pageStart(), { ready: true, page: x.id, scenario: s, status: 'loading', busy: '' });
    if (x.upd) M.done = Object.assign({}, M.done, { [x.id]: s === 'published' });
    if (s === 'nomatch') M.q = x.miss;
    if (s === 'review') M.review = true;
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { if (t === turn) M.status = s === 'error' ? 'error' : 'ready'; });
  };
  /* Where a master stands on its own, when it is opened from the menu */
  const natural = (id) => (M.done[id] ? 'published' : 'default');
  const url = (s) => location.hash.split('?')[0] + (s && s !== 'default' ? '?s=' + s : '');
  const setUrl = (s) => { M.scenario = s; history.replaceState(null, '', url(s)); PH.store.route.s = s === 'default' ? null : s; };

  /* ---------- Search ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /* The words that were found, marked where they are. A hit is often in the last column, so this shows why a row is there. */
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((p, i) => (i % 2 ? Vue.h('mark', p) : p));
    }
  };

  const MastersScreen = {
    name: 'MastersScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, Hit },
    template: `
<main class="page cat ms" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Masters and Terminology</h1>
<crumbs :items="[['Products'], ['Masters and Terminology']]"></crumbs>
</div></div>
<section class="card split-c" aria-label="Masters">
<div class="ms-g">
<div class="ms-top"><b>Masters</b><span v-if="updates" class="ms-n">{{ updates }} {{ updates === 1 ? 'update' : 'updates' }}</span></div>
<div class="sn">
<nav class="sn-l" aria-label="Masters"><div v-for="g in GROUPS" :key="g.h || 'all'" role="group" :aria-label="g.h || null"><div v-if="g.h" class="sn-h" aria-hidden="true">{{ g.h }}</div>
<a v-for="x in g.items" :key="x.id" class="sn-i ms-i" :class="{on: x.id === m.id}" :href="'#/masters/' + x.id" :aria-current="x.id === m.id ? 'page' : null"><span>{{ x.l }}<span class="sub-t">{{ x.sub || verOf(x) }}</span></span><span v-if="waiting(x)" class="pl pl-pend">Update</span></a></div></nav>
<label class="sn-s"><span class="sr">Master</span><select class="sel" :value="m.id" @change="go($event.target.value)"><template v-for="g in GROUPS" :key="g.h || 'all'"><optgroup v-if="g.h" :label="g.h"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}</option></optgroup><template v-else><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}{{ waiting(x) ? ' (update)' : '' }}</option></template></template></select></label>
<span v-if="updates" class="ms-n ms-n2">{{ updates }} {{ updates === 1 ? 'update' : 'updates' }}</span>
</div>
<div class="hb ms-hb" :key="'h' + m.id">
<div class="ms-h"><h2 tabindex="-1" id="ms-h">{{ m.l }}</h2><p class="sub-t">{{ m.by }}</p></div>
<div class="tgs"><span class="tg">{{ verOf(m) }}</span>
<template v-if="M.status === 'ready'">
<a v-if="m.module && can" class="b2 sm" :href="editHref">Edit in Module Configuration<icon n="chevR" :size="14"></icon></a>
<button v-else-if="waiting(m) && can && !M.review" type="button" class="b1 sm" id="ms-rev" data-fx @click="review">Review {{ m.upd.ver }}</button>
<span v-else-if="waiting(m) && !can" class="tg"><span class="dot" style="background:#C27803"></span>Update</span>
<span v-else-if="!m.module && !waiting(m)" class="tg" :key="'ok'" data-fx><span class="dot" style="background:#2E9E6A"></span>Up to date</span>
</template></div>
</div>
<div class="split-m pad ms-m" :key="m.id">
<div v-if="M.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load {{ m.l }}</h3><button type="button" class="b1" :disabled="M.retrying" @click="retry"><span v-if="M.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ M.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<template v-else>
<section v-if="M.status === 'ready' && M.review && waiting(m) && can" class="ms-r" aria-labelledby="ms-rh" data-fx>
<div class="ms-rt"><h3 id="ms-rh" tabindex="-1">{{ m.upd.ver }}</h3>
<dl v-if="m.upd.counts" class="ms-c"><div v-for="c in m.upd.counts" :key="c[0]" :class="c[0]"><dt>{{ c[1] }}</dt><dd>{{ c[2] }}</dd></div></dl></div>
<div class="ms-rf"><p>{{ m.upd.note || 'What changes in this update isn’t part of this redesign yet.' }}</p>
<div class="ms-ra"><button type="button" class="b2" :disabled="!!M.busy" @click="later">Later</button><button v-if="m.upd.counts" type="button" class="b1" :disabled="!!M.busy" @click="publish"><span v-if="M.busy" class="spin"></span>{{ M.busy ? 'Publishing…' : 'Publish to providers' }}</button></div></div>
</section>
<dl class="ms-f" :aria-busy="M.status === 'loading' ? 'true' : null"><div v-for="f in facts" :key="f[0]"><dt>{{ f[0] }}</dt><dd><span v-if="M.status === 'loading'" class="sk" style="width:58%;height:13px;margin:3px 0"></span><template v-else>{{ f[1] }}</template></dd></div></dl>
<div class="blk-h ms-s"><h3><span v-if="M.status === 'loading'" class="sk" style="width:120px;height:13px"></span><span v-else role="status">{{ count }}</span></h3>
<label class="search"><icon n="search"></icon><span class="sr">Search {{ m.module ? 'lists' : 'sample codes' }}</span><input type="search" v-model="M.q" placeholder="Search" :disabled="M.status === 'loading'" @keydown.esc="M.q = ''"><button v-if="M.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label></div>
<div class="tw">
<div v-if="M.status === 'ready' && !rows.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No {{ m.module ? 'lists' : 'sample codes' }} match “{{ M.q.trim() }}”</h3><button type="button" class="b2" @click="clear">Clear search</button></div>
<table v-else class="t ms-t" :class="{mod: m.module}">
<thead><tr><th v-for="(h, i) in heads" :key="h" scope="col" :aria-sort="M.sort === i ? (M.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: M.sort === i}" :disabled="M.status === 'loading'" @click="sort(i)">{{ h }}<svg class="ic" :class="{up: M.sort === i && M.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></th></tr></thead>
<tbody v-if="M.status === 'loading'" aria-busy="true"><tr v-for="n in 5" :key="n" class="skr"><th scope="row"><span class="sk" style="width:52%"></span></th><td><span class="sk" :style="{width: 70 - n * 6 + '%'}"></span></td><td><span class="sk" style="width:44%"></span></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="r in rows" :key="r[0]"><th scope="row"><b :class="{mono: !m.module}"><hit :t="r[0]" :w="w"></hit></b></th><td class="ms-2"><hit :t="r[1]" :w="w"></hit></td><td class="ms-3" :class="{none: !r[2]}" :data-l="heads[2]"><hit :t="r[2] || '—'" :w="r[2] ? w : []"></hit></td></tr>
</transition-group>
</table></div>
<span class="sr" role="status">{{ M.status === 'loading' ? 'Loading ' + m.l : '' }}</span>
</template>
</div>
</div>
</section>
</main>`,
    setup() {
      const m = computed(() => find(M.page)), w = computed(() => words(M.q)), can = computed(() => M.role !== 'viewer');
      const rows = computed(() => {
        const all = m.value.rows.filter((r) => { const s = r.join(' ').toLowerCase(); return w.value.every((x) => s.indexOf(x) > -1); });
        const k = M.sort;
        /* Rows without another name stay at the end, whichever way the column runs */
        return k < 0 ? all : all.slice().sort((a, b) => (!a[k] !== !b[k] ? (a[k] ? -1 : 1) : a[k].localeCompare(b[k], 'en', { numeric: true, sensitivity: 'base' }) * M.dir));
      });
      return {
        M, m, w, can, rows, GROUPS, waiting, verOf,
        updates: computed(() => LISTS.filter(waiting).length),
        heads: computed(() => (m.value.module ? ['List', 'Items', 'Examples'] : ['Code', 'Term', 'Also known as'])),
        facts: computed(() => [[m.value.module ? 'Size' : 'Codes', m.value.codes], ['Last updated', M.done[m.value.id] ? 'Today' : m.value.on], ['Used by', m.value.used], ['Local additions', m.value.local]]),
        count: computed(() => { const n = m.value.rows.length, all = n + (m.value.module ? ' lists' : ' sample codes'); return w.value.length ? rows.value.length + ' of ' + all : all; }),
        editHref: PH.cfgHash(PH.CAT.KD, 'rates'),
        go: (id) => PH.go('#/masters/' + id),
        /* Up, down, then back to the list's own order */
        sort: (i) => { if (M.sort !== i) Object.assign(M, { sort: i, dir: 1 }); else if (M.dir > 0) M.dir = -1; else Object.assign(M, { sort: -1, dir: 1 }); },
        clear: () => { M.q = ''; if (M.scenario === 'nomatch') setUrl(natural(M.page)); PH.catFocus('.ms .search input'); },
        review: () => { M.review = true; setUrl('review'); PH.catFocus('#ms-rh'); },
        later: () => { M.review = false; setUrl('default'); PH.catFocus('#ms-rev'); },
        publish: () => {
          const x = m.value;
          M.busy = x.id;
          PH.later(PH.delay(900), () => {
            M.done = Object.assign({}, M.done, { [x.id]: true });
            M.busy = '';
            PH.toast(x.l + ' is now on the ' + x.upd.ver + '.', 'success');
            if (M.page !== x.id || PH.store.route.name !== 'masters') return;
            M.review = false;
            setUrl('published');
            PH.catFocus('#ms-h');
          });
        },
        retry: () => { const t = turn; M.retrying = true; PH.later(PH.delay(900), () => { if (t !== turn) return; Object.assign(M, { retrying: false, status: 'ready' }); setUrl(natural(M.page)); PH.toast(m.value.l + ' loaded.', 'success'); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="M.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ M })
  };

  PH.defineFlow({
    id: 'masters', menu: 'masters-and-terminology', path: 'masters',
    screens: { MastersScreen },
    title: (r) => find(r.page).l + ' · Masters and Terminology',
    parse: (p) => ({ step: 'list', page: find(p[1]).id }),
    screen: () => 'MastersScreen',
    key: () => 'masters',
    roleName: () => (M.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r, entered) {
      const asked = scenariosOf(find(r.page)).some((x) => x.id === r.s);
      if (!M.ready || asked) apply(r.page, asked ? r.s : 'default', true);
      else {
        turn++;
        if (entered) M.busy = '';
        Object.assign(M, pageStart(), { page: r.page, scenario: natural(r.page) });
        if (M.scenario !== 'default') { r.s = M.scenario; history.replaceState(null, '', url(r.s)); }
      }
      if (!entered) window.scrollTo(0, 0);
    },
    scenarios: (r) => scenariosOf(find(r.page)),
    scenario: () => M.scenario,
    setScenario(s, r) { apply(r.page, s); setUrl(s); },
    restart(r) { apply(r.page, M.scenario); },
    reset() { Object.assign(M, start(), { role: 'admin' }); },
    proto: { name: 'Masters and Terminology', items: LISTS.map((x) => ({ id: 'mas-' + x.id, label: x.module ? x.l + ' masters' : x.l, hash: () => '#/masters/' + x.id, match: (r) => r.name === 'masters' && r.page === x.id })) },
    Controls
  });
})();
