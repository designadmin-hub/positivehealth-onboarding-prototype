/* Module catalogue: the list of modules, and the overview page of one module. js/module-config.js has its configuration workspace.
   js/catalogue-modules.js has the 96 modules. Anything made up is labelled as a sample on the page. */
(function () {
  const { computed } = Vue;
  const arrow = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>';

  /* ---------- What is in the catalogue ---------- */
  const MODULES = PH.CAT_MODULES, CATS = PH.CAT_CATS, TYPES = PH.CAT_TYPES;
  const STATUS = { live: { l: 'Live', dot: '#2E9E6A' }, beta: { l: 'Beta', dot: '#4650C6' }, planned: { l: 'Planned', dot: '#8C93AE' } };
  /* Rehabilitation is the only module with pages of its own. The others show what the list says about them. */
  const hasPage = (m) => m.id === 'rehabilitation';
  const builtFor = (m) => (m.types.length === TYPES.length ? 'All provider types' : m.types.join(', '));
  /* Most releases are known by their month only */
  const released = (d) => (d.length > 7 ? PH.fmtDay(d) : PH.fmtDay(d + '-01').replace(/^1 /, ''));
  /* What Rehabilitation can do, in four groups, as the old overview lists it. What a provider can configure is in js/module-config-data.js. */
  PH.REHAB_CAPS = [
    { h: 'Clinical disciplines', items: [['physio', 'Physiotherapy'], ['ot', 'Occupational therapy'], ['speech', 'Speech therapy'], ['swallow', 'Swallowing therapy'], ['psych', 'Psychology'], ['nutrition', 'Nutrition']] },
    { h: 'Care settings', items: [['opd', 'OPD'], ['ipd', 'IPD bedside'], ['home', 'Home visits'], ['day', 'Day care']] },
    { h: 'Clinical management', items: [['consult', 'Consultant review'], ['plan', 'Shared care plan'], ['soap', 'SOAP documentation'], ['outcomes', 'Clinical outcomes'], ['prom', 'PROM'], ['prem', 'PREM']] },
    { h: 'Operations', items: [['sessions', 'Therapy sessions'], ['sched', 'Scheduling'], ['packages', 'Packages'], ['billint', 'Billing integration', 'Works with the Billing module']] }
  ];
  MODULES.find(hasPage).caps = PH.REHAB_CAPS.reduce((a, g) => a.concat(g.items.map((x) => x[1])), []);
  /* The five it depends on come from the old screen. What each is for, and which are required, are sample rules. */
  const DEPS = [
    { id: 'registration', name: 'Registration', why: 'Patient details for each episode', req: true, gap: 'Rehabilitation can’t be published without it.' },
    { id: 'appointments', name: 'Appointments', why: 'Booking therapy sessions', req: true, gap: 'Rehabilitation can’t be published without it.' },
    { id: 'billing', name: 'Billing', why: 'Charging sessions and packages', req: false, gap: 'Sessions and packages can’t be charged.' },
    { id: 'inventory', name: 'Inventory', why: 'Therapy equipment and supplies', req: false, gap: 'Equipment and supplies aren’t tracked.' },
    { id: 'communications', name: 'Communications', why: 'Messages to patients', req: false, gap: 'Patients don’t get messages.' }
  ];
  const PLANS = [['Included module allowance', '1 module', '3 modules', 'As contracted'], [null, 'Within allowance', 'Within allowance', 'As contracted'], ['Additional module', '₹25,000/month', '₹25,000/month', 'Contract-based']];
  const REHAB_TYPES = ['Multispeciality hospitals', 'Speciality hospitals', 'Rehabilitation centres', 'Clinics'];
  /* The module's other pages, as the old side menu had them. They stay reachable; this redesign covers the overview and the configuration. */
  const PAGES = [
    { h: 'Module', items: [['overview', 'Module overview'], ['features', 'Features and capabilities'], ['assignments', 'Provider assignments']] },
    { h: 'Configuration', items: [['providers-configure', 'What providers configure'], ['template', 'Platform template'], ['configure', 'Module configuration'], ['library', 'Rehab library'], ['front-desk', 'Front desk features'], ['how', 'How configuration works']] },
    { h: 'Build', items: [['workflows', 'Workflows'], ['fields', 'Fields and forms'], ['rules', 'Rules'], ['roles', 'Roles']] },
    { h: 'Operations', items: [['usage', 'Usage and adoption'], ['releases', 'Releases']] }
  ];
  const PAGE_IDS = PAGES.reduce((a, g) => a.concat(g.items.map((x) => x[0])), []).filter((x) => x !== 'configure');

  /* ---------- State ---------- */
  const KD = 'PRV-10048';
  const listStart = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, q: '', tab: 'all', cat: 'all', type: 'all', sort: '', dir: 1, drawer: null });
  const modStart = () => ({ run: 0, id: 'rehabilitation', page: 'overview', scenario: 'default', status: 'ready', retrying: false, prov: '', drawer: null });
  const C = PH.store.cat = Vue.reactive({ role: 'admin', list: listStart(), mod: modStart(), given: [KD], gaps: {}, beta: false, betaOn: { rehabilitation: [KD] }, cfg: {} });
  PH.CAT = { MODULES, DEPS, KD, C };
  PH.modOf = (id) => { const m = MODULES.find((x) => x.id === id); return m && hasPage(m) && C.beta ? Object.assign({}, m, { status: 'beta' }) : m || null; };
  PH.provOf = (id) => PH.PROVIDERS.find((p) => p.id === id) || null;
  /* The two scope names the brief gives for KD Hospitals; other providers use the facilities on the onboarding list */
  PH.provFacs = (id) => (id === KD ? [{ id: 'ahmedabad', name: 'KD Hospital, Ahmedabad' }] : ((PH.provOf(id) || { fac: [] }).fac || []).map((f) => ({ id: f.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: PH.provOf(id).name + ', ' + f })));
  PH.hasRehab = (id) => C.given.indexOf(id) > -1;
  /* 3 assigned providers in the old screen. Only KD Hospitals is named there. */
  const assignedCount = () => 2 + C.given.length;
  /* Each dependency for one provider. A provider without the module has nothing set up yet. */
  PH.depsFor = (prov) => DEPS.map((d) => ({ d, ok: prov ? (C.gaps[prov] || (prov === KD ? [] : ['appointments', 'billing', 'inventory', 'communications'])).indexOf(d.id) < 0 : null }));
  PH.fixDep = (prov, id) => { C.gaps = Object.assign({}, C.gaps, { [prov]: PH.depsFor(prov).filter((x) => !x.ok && x.d.id !== id).map((x) => x.d.id) }); PH.toast(DEPS.find((d) => d.id === id).name + ' set up for ' + PH.provOf(prov).name + '.', 'success'); };
  const can = { assign: () => C.role === 'admin', edit: () => C.role !== 'viewer', publish: () => C.role === 'admin' };
  PH.catCan = can;
  const cfgHash = PH.cfgHash = (prov, sec) => '#/modules/rehabilitation/configure/' + prov + '/' + (sec || 'overview');
  const focusOn = PH.catFocus = (sel) => Vue.nextTick(() => requestAnimationFrame(() => { const el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }); }));

  /* ---------- Shared pieces ---------- */
  /* Status: a small dot and a word */
  PH.RelStatus = { props: { s: String }, setup: () => ({ STATUS }), template: '<span class="st"><span class="dot" :style="{background: STATUS[s].dot}"></span>{{ STATUS[s].l }}</span>' };
  PH.Crumbs = {
    props: { items: Array },
    template: `<nav aria-label="Breadcrumb" class="crumbs"><ol><li v-for="(x, i) in items" :key="x[0]"><template v-if="i">${arrow}</template><a v-if="x[1]" :href="x[1]">{{ x[0] }}</a><span v-else-if="i === items.length - 1" aria-current="page" style="color:#3A3F5C">{{ x[0] }}</span><template v-else>{{ x[0] }}</template></li></ol></nav>`
  };
  /* The menu down the left of a page. On narrow screens it becomes a dropdown. */
  PH.SideNav = {
    props: { groups: Array, at: String, label: String, back: Object },
    emits: ['go'],
    mounted() { this.see(); },
    watch: { at() { this.$nextTick(this.see); } },
    /* A long menu scrolls on its own, so the page that is open is brought into sight */
    methods: { see() { const l = this.$el.querySelector('.sn-l'), b = l.querySelector('.on'); if (b && (b.offsetTop < l.scrollTop || b.offsetTop + b.offsetHeight > l.scrollTop + l.clientHeight * .8)) l.scrollTop = b.offsetTop - l.clientHeight / 2; } },
    template: `<div class="sn"><a v-if="back" class="sn-back" :href="back.href"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>{{ back.l }}</a><slot></slot>
<nav class="sn-l" :aria-label="label"><div v-for="g in groups" :key="g.h || 'all'" role="group" :aria-label="g.h || null"><div v-if="g.h" class="sn-h" aria-hidden="true">{{ g.h }}</div>
<button v-for="x in g.items" :key="x.id" type="button" class="sn-i" :class="{on: x.id === at}" :aria-current="x.id === at ? 'true' : null" @click="$emit('go', x.id)"><span>{{ x.l }}</span><span v-if="x.n != null && x.n !== ''" class="sn-n" :class="{hot: x.hot}">{{ x.n }}<span v-if="x.nl" class="sr"> {{ x.nl }}</span></span></button></div></nav>
<label class="sn-s"><span class="sr">{{ label }}</span><select class="sel" :value="at" @change="$emit('go', $event.target.value)"><template v-for="g in groups" :key="g.h || 'all'"><optgroup v-if="g.h" :label="g.h"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}</option></optgroup><template v-else><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}{{ x.n != null ? ' (' + x.n + ')' : '' }}</option></template></template></select></label></div>`
  };
  /* Dependencies, with what each means for the provider when one is chosen */
  PH.DepTable = {
    props: { prov: String, ro: Boolean, live: { type: Boolean, default: true } },
    setup(p) {
      return { rows: computed(() => PH.depsFor(p.prov)), name: computed(() => (PH.provOf(p.prov) || {}).name), fix: (id) => PH.fixDep(p.prov, id) };
    },
    template: `<div class="tw"><table class="t dt"><thead><tr><th scope="col">Module</th><th scope="col">Needed</th><th scope="col">Availability</th><th v-if="prov" scope="col">{{ name }}</th></tr></thead>
<tbody><tr v-for="x in rows" :key="x.d.id"><th scope="row"><b>{{ x.d.name }}</b><span class="sub-t">{{ x.d.why }}</span></th>
<td data-l="Needed">{{ x.d.req ? 'Required' : 'Optional' }}</td>
<td data-l="Availability">Available</td>
<td v-if="prov" :data-l="name"><div class="dep-r"><span class="st"><svg v-if="x.ok" class="ic ok-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg><svg v-else class="ic" :class="x.d.req ? 'bad-c' : 'amb-c'" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17h.01" /></svg>{{ x.ok ? 'Ready' : 'Not set up' }}</span><button v-if="!x.ok && !ro" type="button" class="lnk" :aria-label="'Set up ' + x.d.name + ' for ' + name" @click="fix(x.d.id)">Set up</button></div>
<span v-if="!x.ok" class="sub-t">{{ x.d.gap }}</span></td></tr></tbody></table></div>`
  };
  const SAMPLE = '<span class="smp">Sample rules</span>';

  /* ---------- Screen 1: the catalogue ---------- */
  const LIST_SCENARIOS = [
    { id: 'default', label: 'All modules' }, { id: 'category', label: 'One category' }, { id: 'combined', label: 'Filters combined' }, { id: 'beta', label: 'Modules in beta' },
    { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const applyList = (s, first) => {
    PH.bumpGen();
    Object.assign(C.list, listStart(), { ready: true, scenario: s, status: 'loading' });
    C.beta = false;
    if (s === 'category') C.list.cat = 'Specialities';
    if (s === 'beta') C.list.tab = 'beta';
    if (s === 'combined') Object.assign(C.list, { tab: 'planned', type: 'Clinics', q: 'lab' });
    if (s === 'nomatch') C.list.q = 'Veterinary';
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { C.list.status = s === 'error' ? 'error' : 'ready'; });
  };

  const CatalogueScreen = {
    name: 'CatalogueScreen',
    components: { Icon: PH.Icon, InfoTip: PH.InfoTip, SideNav: PH.SideNav, RelStatus: PH.RelStatus, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer },
    template: `
<main class="page cat" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Module catalogue</h1>
<crumbs :items="[['Products'], ['Module catalogue']]"></crumbs>
<p class="lead">Every healthcare module on the PositiveHealth platform.</p>
</div></div>
<section class="card split-c" aria-label="Modules">
<div class="tbar">
<div class="tabs" role="group" aria-label="Release status"><button v-for="t in tabs" :key="t.id" type="button" class="fb" :aria-pressed="L.tab === t.id ? 'true' : 'false'" @click="L.tab = t.id">{{ t.l }} <span class="fb-n">{{ t.n }}</span></button></div>
<div class="tools">
<label class="search"><icon n="search"></icon><span class="sr">Search modules</span><input type="search" v-model="L.q" placeholder="Search modules or capabilities" @keydown.esc="L.q = ''"><button v-if="L.q" type="button" class="clr" aria-label="Clear search" @click="L.q = ''"><icon n="x" :size="14"></icon></button></label>
<label class="sort"><span class="sr">Provider type</span><select class="sel" v-model="L.type"><option value="all">All provider types</option><option v-for="t in types" :key="t.l" :value="t.l">{{ t.l }} ({{ t.n }})</option></select></label>
</div>
</div>
<div class="split">
<side-nav label="Module categories" :groups="cats" :at="L.cat" @go="L.cat = $event"></side-nav>
<div class="split-m">
<div class="res"><span role="status" class="res-n" tabindex="-1">{{ count }}</span><button v-if="filtered" type="button" class="lnk" @click="clear">Clear filters</button></div>
<div v-if="L.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>We couldn’t load the modules</h3><p>The catalogue didn’t respond. Try again in a moment.</p><button type="button" class="b1" :disabled="L.retrying" @click="retry"><span v-if="L.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ L.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<div v-else-if="L.status === 'ready' && !rows.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No modules match</h3><p>{{ none }}</p><button type="button" class="b2" @click="clear(true)">{{ other ? 'Look in all modules' : 'Clear filters' }}</button></div>
<div v-else class="tw"><table class="t mt">
<thead><tr><th v-for="h in heads" :key="h.l" scope="col" :style="{width: h.w}" :aria-sort="h.k && L.sort === h.k ? (L.dir > 0 ? 'ascending' : 'descending') : null"><button v-if="h.k" type="button" class="th-b" :class="{on: L.sort === h.k}" @click="sort(h.k)">{{ h.l }}<svg class="ic" :class="{up: L.sort === h.k && L.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button><template v-else>{{ h.l }}</template></th></tr></thead>
<tbody v-if="L.status === 'loading'" aria-busy="true"><tr v-for="n in 7" :key="n" class="skr"><th scope="row"><span class="sk" style="width:45%;height:13px"></span><span class="sk" style="width:80%;margin-top:7px"></span></th><td v-for="k in 5" :key="k"><span class="sk" :style="{width: 40 + k * 8 + '%'}"></span></td></tr></tbody>
<template v-else><transition-group v-for="g in groups" :key="g.id" tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-if="g.h" key="h" class="gh"><th scope="rowgroup" colspan="6">{{ g.h }} <span class="fb-n">{{ g.items.length }}</span></th></tr>
<tr v-for="(m, i) in g.items" :key="m.id" :style="{'--i': Math.min(i, 8)}" @click="openRow($event, m)">
<th scope="row"><a v-if="hasPage(m)" class="pn" :href="'#/modules/' + m.id">{{ m.name }}</a><span v-else class="pn">{{ m.name }}</span><span class="sub-t">{{ m.about }}</span><span v-if="m.hit" class="sub-t hit">{{ m.hit }}</span></th>
<td data-l="Provider types">{{ builtFor(m) }}</td>
<td data-l="Release status"><rel-status :s="m.status"></rel-status></td>
<td data-l="Version"><template v-if="m.ver">{{ m.ver }}</template><span v-else class="z"><span aria-hidden="true">–</span><span class="sr">None</span></span></td>
<td data-l="Release date"><template v-if="m.date">{{ released(m.date) }}</template><span v-else-if="m.status === 'planned'" class="z">Not released</span><span v-else class="z"><span aria-hidden="true">–</span><span class="sr">None</span></span></td>
<td><button type="button" class="lnk" :id="'act-' + m.id" :aria-label="act(m) + ': ' + m.name" @click.stop="open(m, true)">{{ act(m) }}</button></td>
</tr>
</transition-group></template>
</table></div>
</div>
</div>
</section>
<transition name="pd"><side-drawer v-if="L.drawer" :title="D.name" :close="close" :submit="saveBeta">
<template v-if="L.drawer.k === 'details'">
<dl class="kv bx"><div><dt>Status</dt><dd><rel-status :s="D.status"></rel-status></dd></div><div><dt>Category</dt><dd>{{ D.cat }}</dd></div><div><dt>Covers</dt><dd>{{ D.about }}</dd></div><div><dt>Built for</dt><dd>{{ builtFor(D) }}</dd></div><div v-if="D.ver"><dt>Version</dt><dd>{{ D.ver }}</dd></div><div v-if="D.date || D.status === 'planned'"><dt>Release</dt><dd>{{ D.date ? released(D.date) : 'Not released' }}</dd></div></dl>
<div class="note"><icon n="info"></icon><span>{{ D.status === 'planned' ? 'A planned module can’t be assigned or configured until it is released.' : 'This module’s own page isn’t designed yet. Only Rehabilitation has one.' }}</span></div>
</template>
<fieldset v-else class="cks"><legend class="lb">Providers with beta access</legend><div class="opts one"><label v-for="p in provs" :key="p.id"><input type="checkbox" :value="p.id" v-model="L.drawer.on" /><span>{{ p.name }}</span></label></div></fieldset>
<template #foot><button v-if="L.drawer.k === 'details'" type="button" class="b2" style="margin-left:auto" @click="close">Close</button><template v-else><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">Save access</button></span></template></template>
</side-drawer></transition>
</main>`,
    setup() {
      const L = C.list, rank = { live: 0, beta: 1, planned: 2 };
      const all = computed(() => MODULES.map((m) => PH.modOf(m.id)));
      const has = (x, q) => x.toLowerCase().indexOf(q) > -1;
      /* Every module the search finds, with where it was found. The name counts most, then the description, a capability, the category and who it is built for. */
      const found = computed(() => {
        const q = L.q.trim().replace(/\s+/g, ' ').toLowerCase();
        return all.value.map((m, i) => {
          const caps = q ? m.caps.filter((c) => has(c, q)) : [], who = builtFor(m);
          const at = !q || m.name.toLowerCase().indexOf(q) === 0 ? 0 : has(m.name, q) ? 1 : has(m.about, q) ? 2 : caps.length ? 3 : has(m.cat, q) ? 4 : has(who, q) || has(who.replace('Rehab ', 'Rehabilitation '), q) ? 5 : -1;
          return at < 0 ? null : Object.assign({ i, at, hit: at === 3 ? 'Includes ' + caps.slice(0, 3).join(', ') : at === 4 ? 'In ' + m.cat : '' }, m);
        }).filter(Boolean);
      });
      const pass = (m, skip) => (skip === 'cat' || L.cat === 'all' || m.cat === L.cat) && (skip === 'tab' || L.tab === 'all' || m.status === L.tab) && (skip === 'type' || L.type === 'all' || m.types.indexOf(L.type) > -1);
      const rows = computed(() => {
        const by = { name: (a, b) => a.name.localeCompare(b.name), status: (a, b) => rank[a.status] - rank[b.status], date: (a, b) => b.date.localeCompare(a.date) }[L.sort];
        /* Modules without a release date stay at the end, whichever way the dates run */
        return found.value.filter((m) => pass(m)).sort((a, b) => (by ? (L.sort === 'date' && !a.date !== !b.date ? (a.date ? -1 : 1) : by(a, b) * L.dir) : a.at - b.at) || a.i - b.i);
      });
      /* All modules come under their category. A search or a sort makes one list of them, best match or first in order at the top. */
      const groups = computed(() => {
        if (L.cat !== 'all' || L.sort || L.q.trim()) return [{ id: L.cat, items: rows.value }];
        return CATS.map((c) => ({ id: c, h: c, items: rows.value.filter((m) => m.cat === c) })).filter((g) => g.items.length);
      });
      /* How many modules each choice would show, given the search and the other filters */
      const tally = (skip, test) => found.value.filter((m) => pass(m, skip) && (!test || test(m))).length;
      const other = computed(() => (L.cat === 'all' ? 0 : tally('cat')));
      const word = (n) => n + (n === 1 ? ' module' : ' modules');
      const clear = (empty) => { if (empty === true && other.value) L.cat = 'all'; else Object.assign(L, { q: '', tab: 'all', type: 'all' }); focusOn('.cat .res-n'); };
      /* A shorter list would leave the page scrolled past its end, so a new category starts at the top */
      Vue.watch(() => L.cat, () => Vue.nextTick(() => { const el = document.querySelector('.cat .split'), y = el ? el.getBoundingClientRect().top : 0; if (y < 0) window.scrollTo(0, window.scrollY + y - 57); }));
      const act = (m) => (m.status === 'live' ? 'Open module' : m.status === 'planned' ? 'View details' : can.assign() ? 'Manage access' : 'View module');
      const open = (m, fromAct) => {
        if (fromAct && m.status === 'beta' && can.assign()) L.drawer = { k: 'beta', id: m.id, on: (C.betaOn[m.id] || []).slice() };
        else if (hasPage(m)) PH.go('#/modules/' + m.id);
        else L.drawer = { k: 'details', id: m.id };
      };
      const close = () => { const id = L.drawer && L.drawer.id; L.drawer = null; focusOn('#act-' + id); };
      const D = computed(() => (L.drawer ? PH.modOf(L.drawer.id) : null) || {});
      return {
        L, C, D, rows, groups, other, clear, act, open, close, hasPage, builtFor, released, provs: PH.PROVIDERS,
        tabs: computed(() => [{ id: 'all', l: 'All', n: tally('tab') }].concat(Object.keys(STATUS).map((k) => ({ id: k, l: STATUS[k].l, n: tally('tab', (m) => m.status === k) })))),
        types: computed(() => TYPES.map((t) => ({ l: t, n: tally('type', (m) => m.types.indexOf(t) > -1) }))),
        cats: computed(() => [{ items: [{ id: 'all', l: 'All modules', n: tally('cat') }].concat(CATS.map((c) => ({ id: c, l: c, n: tally('cat', (m) => m.cat === c) }))) }]),
        heads: [{ l: 'Module', k: 'name', w: '30%' }, { l: 'Provider types', w: '20.5%' }, { l: 'Status', k: 'status', w: '10.5%' }, { l: 'Version', w: '9.5%' }, { l: 'Release date', k: 'date', w: '13.5%' }, { l: 'Action', w: '16%' }],
        /* A third press goes back to the catalogue's own order */
        sort: (k) => { if (L.sort !== k) Object.assign(L, { sort: k, dir: 1 }); else if (L.dir > 0) L.dir = -1; else Object.assign(L, { sort: '', dir: 1 }); },
        filtered: computed(() => !!L.q.trim() || L.tab !== 'all' || L.type !== 'all'),
        count: computed(() => (L.status === 'loading' ? 'Loading modules…' : L.status === 'error' ? '' : word(rows.value.length))),
        none: computed(() => {
          const q = L.q.trim(), what = (q ? '“' + q + '”' : '') + (L.tab !== 'all' || L.type !== 'all' ? (q ? ' with these filters' : 'these filters') : ''), n = other.value;
          return n ? 'Nothing in ' + L.cat + ' matches ' + what + '. ' + word(n) + (n === 1 ? ' in another category does.' : ' in other categories do.') : 'Nothing matches ' + what + '. Try another word or clear the filters.';
        }),
        openRow: (e, m) => { if (!e.target.closest('a,button')) open(m); },
        saveBeta: () => { if (L.drawer.k !== 'beta') return; C.betaOn[L.drawer.id] = L.drawer.on.slice(); const n = L.drawer.on.length; close(); PH.toast('Beta access saved for ' + n + (n === 1 ? ' provider.' : ' providers.'), 'success'); },
        retry: () => { L.retrying = true; PH.later(PH.delay(900), () => { Object.assign(L, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); PH.toast('Modules loaded.', 'success'); }); }
      };
    }
  };

  /* ---------- Screen 2: one module ---------- */
  const MOD_SCENARIOS = [
    { id: 'default', label: 'No provider chosen' }, { id: 'provider', label: 'KD Hospitals chosen' }, { id: 'missing', label: 'A dependency is missing' }, { id: 'new', label: 'Provider without the module' },
    { id: 'beta', label: 'Module in beta' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const applyMod = (s) => {
    PH.bumpGen();
    Object.assign(C.mod, modStart(), { run: C.mod.run + 1, scenario: s, id: 'rehabilitation' });
    C.gaps = s === 'missing' ? { [KD]: ['appointments', 'inventory'] } : {};
    C.beta = s === 'beta';
    if (s === 'provider' || s === 'missing') C.mod.prov = KD;
    if (s === 'new') C.mod.prov = 'PRV-10044';
    if (s === 'loading' || s === 'error') C.mod.status = s;
  };

  const ModuleScreen = {
    name: 'ModuleScreen',
    components: { Icon: PH.Icon, InfoTip: PH.InfoTip, SideNav: PH.SideNav, RelStatus: PH.RelStatus, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, DepTable: PH.DepTable },
    template: `
<main class="page cat" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<div class="h1-s"><h1 class="h1">{{ m.name }}</h1><rel-status :s="m.status"></rel-status></div>
<crumbs :items="[['Products'], ['Module catalogue', '#/modules'], [m.name]]"></crumbs>
<p class="lead">{{ m.about }}</p>
</div>
<div v-if="M.status === 'ready'" class="ph-a"><button v-if="may.assign()" type="button" class="b2" id="b-assign" @click="assign()">Assign to provider</button><button v-if="may.edit()" type="button" class="b1" id="b-configure" @click="configure">Configure module</button></div></div>
<section class="card split-c" :aria-label="m.name">
<div class="split">
<side-nav :label="m.name + ' pages'" :groups="pages" :at="M.page" :back="{l: 'All modules', href: '#/modules'}" @go="goPage"></side-nav>
<div class="split-m pad" v-if="M.status === 'loading'" aria-busy="true"><span class="sr" role="status">Loading the module</span><span class="sk" style="width:26%;height:16px"></span><div class="sum4"><div v-for="n in 4" :key="n"><span class="sk" style="width:60%"></span><span class="sk" style="width:40%;height:16px;margin-top:10px"></span></div></div><span v-for="n in 6" :key="n" class="sk" :style="{width: 95 - n * 6 + '%'}"></span></div>
<div class="split-m" v-else-if="M.status === 'error'"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>We couldn’t load this module</h3><p>The catalogue didn’t respond. Try again in a moment.</p><button type="button" class="b1" :disabled="M.retrying" @click="retry"><span v-if="M.retrying" class="spin"></span>{{ M.retrying ? 'Trying again…' : 'Try again' }}</button></div></div>
<div class="split-m" v-else-if="M.page !== 'overview'" :key="M.page"><div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ pageName }}</h3><p>This page keeps its place in the menu. It isn’t part of this redesign yet.</p><button type="button" class="b2" @click="goPage('overview')">Back to module overview</button></div></div>
<div class="split-m pad" v-else>
<section class="blk" aria-labelledby="ov-h">
<div class="blk-h"><h2 id="ov-h">Module overview</h2><label class="sort pick-p">Provider <select class="sel" id="ov-prov" v-model="M.prov"><option value="">Not selected</option><optgroup label="Assigned"><option v-for="p in given" :key="p.id" :value="p.id">{{ p.name }}</option></optgroup><optgroup label="Not assigned"><option v-for="p in others" :key="p.id" :value="p.id">{{ p.name }}</option></optgroup></select></label></div>
<dl class="sum4">
<div><dt>Module readiness</dt><dd>{{ m.status === 'beta' ? 'Beta providers only' : 'Ready for production' }}</dd></div>
<div><dt>Assigned providers<info-tip about="assigned providers" text="Assigned means the provider may use the module. It doesn’t mean the module is set up or in use there. Deployment figures aren’t available yet."></info-tip></dt><dd>{{ count }}</dd></div>
<div><dt>Configuration readiness</dt><dd :class="{none: !M.prov}" :key="M.prov" data-fx>{{ ready }}</dd></div>
<div><dt>Current release</dt><dd>{{ m.ver }}<small>{{ fmtDay(m.date) }}</small></dd></div>
</dl>
<div v-if="M.prov && !has" class="note" data-fx><icon n="info"></icon><span>{{ prov.name }} doesn’t have {{ m.name }} yet.</span><button v-if="may.assign()" type="button" class="lnk" @click="assign(M.prov)">Assign it</button></div>
</section>
<section class="blk" aria-labelledby="dep-h"><div class="blk-h"><h2 id="dep-h">Module dependencies</h2><info-tip about="dependencies" text="What each module is for, and which are required, are sample rules until the real ones are agreed."></info-tip>${SAMPLE}</div>
<dep-table :prov="M.prov" :ro="!may.assign()"></dep-table></section>
<section class="blk" aria-labelledby="plan-h"><div class="blk-h"><h2 id="plan-h">Plan availability</h2><info-tip about="plans" text="A plan decides whether a provider may use the module. It still has to be assigned, configured and published."></info-tip><a class="lnk end" href="#/menu/plans-and-pricing">Plans and Pricing</a></div>
<div class="tw"><table class="t dt pt"><thead><tr><th scope="col"><span class="sr">What</span></th><th scope="col">Starter</th><th scope="col">Professional</th><th scope="col">Enterprise</th></tr></thead><tbody><tr v-for="r in PLANS" :key="r[0]"><th scope="row">{{ r[0] || m.name }}</th><td data-l="Starter">{{ r[1] }}</td><td data-l="Professional">{{ r[2] }}</td><td data-l="Enterprise">{{ r[3] }}</td></tr></tbody></table></div></section>
<section class="blk" aria-labelledby="cap-h"><div class="blk-h"><h2 id="cap-h">Main capabilities</h2></div>
<div class="caps"><div v-for="g in CAPS" :key="g.h"><h3>{{ g.h }}</h3><ul><li v-for="x in g.items" :key="x[0]">{{ x[1] }}<info-tip v-if="x[2]" :about="x[1]" text="An integration: it connects Rehabilitation to the Billing module. The other capabilities are part of Rehabilitation."></info-tip></li></ul></div></div></section>
<section class="blk" aria-labelledby="typ-h"><div class="blk-h"><h2 id="typ-h">Supported provider types</h2></div><p class="inl"><span v-for="t in REHAB_TYPES" :key="t">{{ t }}</span></p></section>
</div>
</div>
</section>
<transition name="pd"><side-drawer v-if="M.drawer" :title="M.drawer.k === 'assign' ? 'Assign ' + m.name : 'Configure ' + m.name" :close="close" :submit="submit">
<template v-if="M.drawer.k === 'assign'">
<div><label class="lb" for="as-p">Provider</label><select class="f" id="as-p" :class="{ph: !M.drawer.p, bad: M.drawer.tried && !M.drawer.p}" :aria-invalid="M.drawer.tried && !M.drawer.p ? 'true' : null" :value="M.drawer.p" @change="pickProv($event.target.value)"><option value="" disabled>Choose a provider</option><option v-for="p in others" :key="p.id" :value="p.id">{{ p.name }}</option></select><div v-if="M.drawer.tried && !M.drawer.p" class="ferr" data-fx>Choose a provider.</div></div>
<fieldset v-if="M.drawer.p" class="cks" data-fx><legend class="lb">Facilities</legend><div class="opts one"><label v-for="f in facs" :key="f.id"><input type="checkbox" :value="f.id" v-model="M.drawer.f" /><span>{{ f.name }}</span></label></div><div v-if="M.drawer.tried && !M.drawer.f.length" class="ferr" data-fx>Keep at least one facility.</div></fieldset>
<div><div class="lb-r"><span class="lb">Plan</span><info-tip about="the plan" text="On Enterprise, modules follow the signed contract."></info-tip></div><div class="calc"><span>Uses one module from the plan’s allowance, or adds ₹25,000/month</span></div></div>
<div class="note"><icon n="info"></icon><span>Assigning doesn’t set the module up. Configure and publish it next.</span></div>
</template>
<fieldset v-else class="cks"><legend class="lb">Which provider are you configuring?</legend><div class="obs"><label v-for="p in given" :key="p.id" class="ob"><input type="radio" name="cf-p" :value="p.id" v-model="M.drawer.p" /><span>{{ p.name }}<small>{{ stateOf(p.id) }}</small></span></label></div><p class="hn">{{ count }} providers have this module. Only the ones listed are in this prototype.</p></fieldset>
<template #foot><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">{{ M.drawer.k === 'assign' ? 'Assign module' : 'Open configuration' }}</button></span></template>
</side-drawer></transition>
</main>`,
    setup() {
      const M = C.mod;
      const m = computed(() => PH.modOf(M.id) || PH.modOf('rehabilitation'));
      const others = computed(() => PH.PROVIDERS.filter((p) => !PH.hasRehab(p.id)));
      const stateOf = (id) => { const b = PH.cfgBook(id); return (b.pub ? 'Configuration v' + b.pub.ver + ' published' : 'Not configured yet') + (b.draft ? ', draft in progress' : ''); };
      const close = () => { const k = M.drawer && M.drawer.k; M.drawer = null; focusOn(k === 'assign' ? '#b-assign' : '#b-configure'); };
      const pickProv = (p) => Object.assign(M.drawer, { p, f: PH.provFacs(p).map((x) => x.id) });
      const assign = (p) => { M.drawer = { k: 'assign', p: '', f: [], tried: false }; if (p) pickProv(p); };
      const configure = () => { if (M.prov && PH.hasRehab(M.prov)) PH.go(cfgHash(M.prov)); else if (M.prov) assign(M.prov); else M.drawer = { k: 'configure', p: KD }; };
      const goPage = (id) => { if (id === 'configure') { M.page = 'overview'; configure(); } else PH.go('#/modules/' + M.id + (id === 'overview' ? '' : '/' + id)); };
      return {
        M, C, m, others, stateOf, close, pickProv, assign, configure, goPage, may: can, PLANS, REHAB_TYPES, CAPS: PH.REHAB_CAPS, fmtDay: PH.fmtDay,
        given: computed(() => PH.PROVIDERS.filter((p) => PH.hasRehab(p.id))), prov: computed(() => PH.provOf(M.prov) || {}), has: computed(() => PH.hasRehab(M.prov)), count: computed(assignedCount),
        facs: computed(() => PH.provFacs(M.drawer && M.drawer.p)),
        ready: computed(() => {
          if (!M.prov) return 'Choose a provider';
          if (!PH.hasRehab(M.prov)) return 'Not assigned';
          return PH.depsFor(M.prov).some((x) => x.d.req && !x.ok) ? 'Dependency missing' : PH.cfgBook(M.prov).pub ? 'Configured' : 'Not configured yet';
        }),
        pages: computed(() => PAGES.map((g) => ({ h: g.h, items: g.items.filter((x) => x[0] !== 'configure' || can.edit()).map((x) => ({ id: x[0], l: x[1], n: x[0] === 'assignments' ? assignedCount() : null })) }))),
        pageName: computed(() => { let n = ''; PAGES.forEach((g) => g.items.forEach((x) => { if (x[0] === M.page) n = x[1]; })); return n; }),
        submit: () => {
          const d = M.drawer;
          if (d.k === 'configure') { M.drawer = null; M.prov = d.p; PH.go(cfgHash(d.p)); return; }
          if (!d.p || !d.f.length) { d.tried = true; focusOn('.pd [aria-invalid="true"]'); return; }
          C.given = C.given.concat([d.p]); M.prov = d.p; close();
          PH.toast(m.value.name + ' assigned to ' + PH.provOf(d.p).name + '.', 'success', { label: 'Configure', run: () => PH.go(cfgHash(d.p)) });
        },
        retry: () => { M.retrying = true; PH.later(PH.delay(900), () => { Object.assign(M, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); }); }
      };
    }
  };

  /* ---------- Finer prototype controls ---------- */
  const Controls = {
    components: { Seg: PH.Seg },
    template: `<section class="pp-sec">
<label class="pp-f">Signed in as<select class="sel" v-model="C.role"><option value="admin">Super admin</option><option value="editor">Admin who can’t publish</option><option value="viewer">Read-only viewer</option></select></label>
<template v-if="cfg">
<label v-if="C.cfg.sec === 'review'" class="pp-f">Approval<select class="sel" v-model="C.cfg.approval"><option value="none">Not asked yet</option><option value="wait">Waiting</option><option value="ok">Approved</option><option value="back">Sent back</option></select></label>
<div class="pp-f">Saving a draft<seg v-model="C.cfg.saveFails" label="Saving a draft" :options="[{v: false, l: 'Works'}, {v: true, l: 'Fails'}]"></seg></div>
<div class="pp-f">Publishing<seg v-model="C.cfg.pubFails" label="Publishing" :options="[{v: false, l: 'Works'}, {v: true, l: 'Fails'}]"></seg></div>
</template>
</section>`,
    setup: () => ({ C, cfg: computed(() => PH.store.route.step === 'configure') })
  };

  /* ---------- Hook into the app ---------- */
  const setUrl = PH.catUrl = (s) => { const r = PH.store.route, base = location.hash.split('?')[0]; history.replaceState(null, '', base + (s ? '?s=' + s : '')); r.s = s || null; };
  const R = () => PH.store.route;
  PH.defineFlow({
    id: 'catalogue', menu: 'module-catalogue', path: 'modules',
    get screens() { return { CatalogueScreen, ModuleScreen, ConfigScreen: PH.ConfigScreen }; },
    title: (r) => (r.step === 'list' ? 'Module catalogue' : r.step === 'configure' ? 'Configure Rehabilitation' : 'Rehabilitation'),
    parse(p) {
      if (p[1] === 'rehabilitation' && p[2] === 'configure' && PH.provOf(p[3])) return { id: p[1], step: 'configure', prov: p[3], sec: PH.CFG.SECTIONS.some((x) => x.id === p[4]) ? p[4] : 'overview', sub: p[4] === 'notes' && PH.CFG.D.NOTES.some((x) => x.id === p[5]) ? p[5] : '' };
      if (p[1] === 'rehabilitation') return { id: p[1], step: 'module', page: PAGE_IDS.indexOf(p[2]) > -1 ? p[2] : 'overview' };
      return { step: 'list' };
    },
    screen: (r) => ({ list: 'CatalogueScreen', module: 'ModuleScreen', configure: 'ConfigScreen' }[r.step]),
    key: (r) => 'cat:' + r.step + (r.step === 'module' ? C.mod.run : r.step === 'configure' ? r.prov + C.cfg.run : ''),
    roleName: () => ({ admin: '', editor: 'Platform Admin', viewer: 'Read-only viewer' }[C.role]),
    enter(r, entered, changed) {
      const was = R(), ok = this.scenarios(r).some((x) => x.id === r.s);
      if (r.step === 'list') { if (!C.list.ready || ok) applyList(ok ? r.s : 'default', true); else C.list.drawer = null; }
      else if (r.step === 'module') { if (ok) applyMod(r.s); else if (changed) Object.assign(C.mod, { drawer: null, status: 'ready' }); C.mod.page = r.page; }
      else PH.CFG.enter(r, ok ? r.s : null, was);
      if (was.sec !== r.sec || was.page !== r.page || (was.sub || '') !== (r.sub || '')) window.scrollTo(0, 0);
    },
    scenarios: (r) => (r.step === 'list' ? LIST_SCENARIOS : r.step === 'module' ? MOD_SCENARIOS : PH.CFG.scenarios(r.sec)),
    scenario: (r) => (r.step === 'list' ? C.list.scenario : r.step === 'module' ? C.mod.scenario : C.cfg.scenario),
    setScenario(s, r) {
      if (r.step === 'list') applyList(s); else if (r.step === 'module') { applyMod(s); C.mod.page = 'overview'; } else PH.CFG.apply(s, r);
      setUrl(s === this.scenarios(R())[0].id ? '' : s);
    },
    restart(r) { this.setScenario(this.scenario(r), r); },
    reset() { Object.assign(C, { role: 'admin', given: [KD], gaps: {}, beta: false, betaOn: { rehabilitation: [KD] } }); Object.assign(C.list, listStart()); Object.assign(C.mod, modStart()); PH.CFG.reset(); },
    proto: {
      name: 'Module catalogue',
      items: [
        { id: 'cat-list', label: 'Module catalogue', hash: () => '#/modules', match: (r) => r.step === 'list' && r.name === 'catalogue' },
        { id: 'cat-mod', label: 'Module overview', hash: () => '#/modules/rehabilitation', match: (r) => r.step === 'module' },
        { id: 'cat-cfg', label: 'Module configuration', hash: () => cfgHash(KD), match: (r) => r.step === 'configure' && ['setup', 'steps', 'fields', 'signoff', 'notes', 'forms', 'ownership', 'preview', 'review', 'history'].indexOf(r.sec) < 0 },
        { id: 'cat-set', label: 'Guided setup', hash: () => cfgHash(KD, 'setup'), match: (r) => r.step === 'configure' && r.sec === 'setup' },
        { id: 'cat-stp', label: 'Steps and owners', hash: () => cfgHash(KD, 'steps'), match: (r) => r.step === 'configure' && r.sec === 'steps' },
        { id: 'cat-fld', label: 'Pages and fields', hash: () => cfgHash(KD, 'fields'), match: (r) => r.step === 'configure' && r.sec === 'fields' },
        { id: 'cat-sgn', label: 'Sign-off and approvals', hash: () => cfgHash(KD, 'signoff'), match: (r) => r.step === 'configure' && r.sec === 'signoff' },
        { id: 'cat-nts', label: 'Note templates', hash: () => cfgHash(KD, 'notes'), match: (r) => r.step === 'configure' && r.sec === 'notes' && !r.sub },
        { id: 'cat-nt', label: 'One note template', hash: () => cfgHash(KD, 'notes/soap-2-1'), match: (r) => r.step === 'configure' && r.sec === 'notes' && !!r.sub },
        { id: 'cat-frm', label: 'Forms and messages', hash: () => cfgHash(KD, 'forms'), match: (r) => r.step === 'configure' && r.sec === 'forms' },
        { id: 'cat-own', label: 'Ownership', hash: () => cfgHash(KD, 'ownership'), match: (r) => r.step === 'configure' && r.sec === 'ownership' },
        { id: 'cat-pre', label: 'Preview', hash: () => cfgHash(KD, 'preview'), match: (r) => r.step === 'configure' && r.sec === 'preview' },
        { id: 'cat-rev', label: 'Review changes', hash: () => cfgHash(KD, 'review'), match: (r) => r.step === 'configure' && r.sec === 'review' },
        { id: 'cat-his', label: 'Publish history', hash: () => cfgHash(KD, 'history'), match: (r) => r.step === 'configure' && r.sec === 'history' }
      ]
    },
    Controls
  });
})();
