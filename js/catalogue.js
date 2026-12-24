/* Module catalogue: the list of modules, and the overview page of one module. js/module-config.js has its configuration workspace.
   js/catalogue-modules.js has the 96 modules. Everything these pages say comes from the screens of the old app. */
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
  /* The old overview of Rehabilitation, word for word */
  const CAPS = ['Physiotherapy', 'Occupational therapy', 'Speech', 'Swallowing', 'Psychology and nutrition as independent disciplines', 'Consultant review', 'IPD bedside', 'Shared care plan', 'Sessions', 'SOAP', 'Outcomes', 'Packages', 'Home visits', 'PROM and PREM'];
  const FACTS = [['Readiness', 'Live'], ['Providers', '3 providers'], ['Depends on', 'Registration, appointments, billing, inventory, communications']];
  const PLANS = [['Starter', 'Uses the plan’s 1 module, or an additional module at ₹25,000 a month'], ['Professional', 'One of the plan’s 3 modules, or an additional module at ₹25,000 a month'], ['Enterprise', 'Included as per the signed contract']];
  const REHAB_TYPES = ['Multispeciality hospitals', 'Speciality hospitals', 'Rehabilitation centres', 'Clinics'];
  MODULES.find(hasPage).caps = CAPS;
  /* The module's other pages, as the old side menu had them. They stay reachable; this redesign covers the overview and the configuration. */
  const PAGES = [
    { h: 'Module', items: [['overview', 'Module overview'], ['features', 'Features and capabilities'], ['assignments', 'Provider assignments', 3]] },
    { h: 'Configuration', items: [['providers-configure', 'What providers configure'], ['template', 'Platform template'], ['configure', 'Module configuration'], ['library', 'Rehab Library'], ['front-desk', 'Front desk features'], ['how', 'How configuration works']] },
    { h: 'Build', items: [['workflows', 'Workflows'], ['fields', 'Fields & Forms'], ['rules', 'Rules'], ['roles', 'Roles']] },
    { h: 'Operations', items: [['usage', 'Usage and adoption'], ['releases', 'Releases']] }
  ];
  const PAGE_IDS = PAGES.reduce((a, g) => a.concat(g.items.map((x) => x[0])), []).filter((x) => x !== 'configure');

  /* ---------- State ---------- */
  const KD = 'PRV-10048';
  const listStart = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, q: '', tab: 'all', cat: 'all', type: 'all', sort: '', dir: 1, drawer: null });
  const modStart = () => ({ run: 0, id: 'rehabilitation', page: 'overview', scenario: 'default', status: 'ready', retrying: false });
  const C = PH.store.cat = Vue.reactive({ role: 'admin', list: listStart(), mod: modStart(), cfg: {} });
  PH.CAT = { MODULES, KD, C };
  PH.modOf = (id) => MODULES.find((x) => x.id === id) || null;
  /* The old screens name one provider and one of its facilities */
  PH.CAT.PROV = { id: KD, name: 'KD Hospitals', facs: [{ id: 'ahmedabad', name: 'KD Hospital, Ahmedabad' }] };
  const can = { edit: () => C.role !== 'viewer' };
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
  /* Which module the pages belong to, at the top of the menu */
  PH.ModCard = { setup: () => ({ m: MODULES.find(hasPage), STATUS }), template: '<div class="sn-mod"><b>{{ m.name }}</b><span>PositiveHealth module</span><span class="st"><span class="dot" :style="{background: STATUS[m.status].dot}"></span>{{ STATUS[m.status].l }}, 3 providers</span></div>' };
  /* The menu down the left of a page. An item with kids is a main menu: it opens its first page and shows the others under it.
     On narrow screens the menu becomes a dropdown. now names the page that is open when the menu doesn't list it. */
  PH.SideNav = {
    props: { groups: Array, at: String, label: String, back: Object, now: String },
    emits: ['go'],
    data: () => ({ shut: false }),
    mounted() { this.see(); },
    watch: { at() { this.shut = false; this.$nextTick(this.see); } },
    computed: { flat() { return this.groups.reduce((a, g) => a.concat(g.items), []).map((x) => (x.kids ? { h: x.l, items: x.kids } : { items: [x] })); }, known() { return this.flat.some((g) => g.items.some((x) => x.id === this.at)); } },
    methods: { has(x) { return x.kids.some((k) => k.id === this.at); }, main(x) { if (this.has(x)) this.shut = !this.shut; else this.$emit('go', x.kids[0].id); },
    /* A long menu scrolls on its own, so the page that is open is brought into sight */
    see() { const l = this.$el.querySelector('.sn-l'), b = l.querySelector('.on'); if (b && (b.offsetTop < l.scrollTop || b.offsetTop + b.offsetHeight > l.scrollTop + l.clientHeight * .8)) l.scrollTop = b.offsetTop - l.clientHeight / 2; } },
    template: `<div class="sn"><a v-if="back" class="sn-back" :href="back.href"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>{{ back.l }}</a><slot></slot>
<nav class="sn-l" :aria-label="label"><div v-for="g in groups" :key="g.h || 'all'" role="group" :aria-label="g.h || null" :class="{'sn-x': !g.h}"><div v-if="g.h" class="sn-h" aria-hidden="true">{{ g.h }}</div>
<template v-for="x in g.items" :key="x.id"><div v-if="x.kids" class="sn-g" :class="{open: has(x) && !shut}"><button type="button" class="sn-i sn-p" :class="{in: has(x)}" :aria-expanded="has(x) && !shut ? 'true' : 'false'" @click="main(x)"><span>{{ x.l }}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
<div class="sn-k" role="group" :aria-label="x.l" :inert="!has(x) || shut"><div><button v-for="k in x.kids" :key="k.id" type="button" class="sn-i" :class="{on: k.id === at}" :aria-current="k.id === at ? 'true' : null" @click="$emit('go', k.id)"><span>{{ k.l }}</span></button></div></div></div>
<button v-else type="button" class="sn-i" :class="{on: x.id === at}" :aria-current="x.id === at ? 'true' : null" @click="$emit('go', x.id)"><span>{{ x.l }}</span><span v-if="x.n != null && x.n !== ''" class="sn-n">{{ x.n }}<span v-if="x.nl" class="sr"> {{ x.nl }}</span></span></button></template></div></nav>
<label class="sn-s"><span class="sr">{{ label }}</span><select class="sel" :value="at" @change="$emit('go', $event.target.value)"><option v-if="!known" :value="at">{{ now }}</option><template v-for="(g, i) in groups[0].h ? groups : flat" :key="i"><optgroup v-if="g.h" :label="g.h"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}</option></optgroup><template v-else><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.l }}{{ x.n != null ? ' (' + x.n + ')' : '' }}</option></template></template></select></label></div>`
  };
  /* ---------- Screen 1: the catalogue ---------- */
  const LIST_SCENARIOS = [
    { id: 'default', label: 'All modules' }, { id: 'category', label: 'One category' }, { id: 'combined', label: 'Filters combined' }, { id: 'beta', label: 'Modules in beta' },
    { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const applyList = (s, first) => {
    PH.bumpGen();
    Object.assign(C.list, listStart(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'category') C.list.cat = 'Specialities';
    if (s === 'beta') C.list.tab = 'beta';
    if (s === 'combined') Object.assign(C.list, { tab: 'planned', type: 'Clinics', q: 'lab' });
    if (s === 'nomatch') C.list.q = 'Veterinary';
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { C.list.status = s === 'error' ? 'error' : 'ready'; });
  };

  const CatalogueScreen = {
    name: 'CatalogueScreen',
    components: { Icon: PH.Icon, SideNav: PH.SideNav, RelStatus: PH.RelStatus, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer },
    template: `
<main class="page cat" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Module Catalogue</h1>
<crumbs :items="[['Products'], ['Module Catalogue']]"></crumbs>
</div></div>
<section class="card split-c" aria-label="Modules">
<div class="tbar">
<div class="tabs" role="group" aria-label="Release status"><button v-for="t in tabs" :key="t.id" type="button" class="fb" :aria-pressed="L.tab === t.id ? 'true' : 'false'" @click="L.tab = t.id">{{ t.l }} <span class="fb-n">{{ t.n }}</span></button></div>
<div class="tools">
<label class="search"><icon n="search"></icon><span class="sr">Search modules or features</span><input type="search" v-model="L.q" placeholder="Search modules or features, e.g. swallowing or claims" @keydown.esc="L.q = ''"><button v-if="L.q" type="button" class="clr" aria-label="Clear search" @click="L.q = ''"><icon n="x" :size="14"></icon></button></label>
<label class="sort">Built for<select class="sel" v-model="L.type"><option value="all">All provider types</option><option v-for="t in types" :key="t.l" :value="t.l">{{ t.l }} ({{ t.n }})</option></select></label>
</div>
</div>
<div class="split">
<side-nav label="Module categories" :groups="cats" :at="L.cat" @go="L.cat = $event"></side-nav>
<div class="split-m">
<div class="res"><span role="status" class="res-n" tabindex="-1">{{ count }}</span><button v-if="filtered" type="button" class="lnk" @click="clear">Clear filters</button></div>
<div v-if="L.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the modules</h3><button type="button" class="b1" :disabled="L.retrying" @click="retry"><span v-if="L.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ L.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<div v-else-if="L.status === 'ready' && !rows.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No modules match</h3><button type="button" class="b2" @click="clear(true)">Clear filters</button></div>
<div v-else class="tw"><table class="t mt">
<thead><tr><th v-for="h in heads" :key="h.l" scope="col" :style="{width: h.w}" :aria-sort="h.k && L.sort === h.k ? (L.dir > 0 ? 'ascending' : 'descending') : null"><button v-if="h.k" type="button" class="th-b" :class="{on: L.sort === h.k}" @click="sort(h.k)">{{ h.l }}<svg class="ic" :class="{up: L.sort === h.k && L.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button><template v-else-if="h.l">{{ h.l }}</template><span v-else class="sr">Open</span></th></tr></thead>
<tbody v-if="L.status === 'loading'" aria-busy="true"><tr v-for="n in 7" :key="n" class="skr"><th scope="row"><span class="sk" style="width:45%;height:13px"></span><span class="sk" style="width:80%;margin-top:7px"></span></th><td v-for="k in 4" :key="k"><span class="sk" :style="{width: 40 + k * 8 + '%'}"></span></td></tr></tbody>
<template v-else><transition-group v-for="g in groups" :key="g.id" tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-if="g.h" key="h" class="gh"><th scope="rowgroup" colspan="5">{{ g.h }} <span class="fb-n">{{ g.items.length }}</span></th></tr>
<tr v-for="(m, i) in g.items" :key="m.id" :style="{'--i': Math.min(i, 8)}" @click="openRow($event, m)">
<th scope="row"><a v-if="hasPage(m)" class="pn" :href="'#/modules/' + m.id">{{ m.name }}</a><span v-else class="pn">{{ m.name }}</span><span class="sub-t">{{ m.about }}</span><span v-if="m.hit" class="sub-t hit">{{ m.hit }}</span></th>
<td data-l="Provider types">{{ builtFor(m) }}</td>
<td data-l="Status"><rel-status :s="m.status"></rel-status></td>
<td data-l="Version" :class="{z: !m.ver}">{{ version(m) }}</td>
<td><button type="button" class="lnk" :id="'act-' + m.id" :aria-label="'Open module: ' + m.name" @click.stop="open(m)">Open module</button></td>
</tr>
</transition-group></template>
</table></div>
</div>
</div>
</section>
<transition name="pd"><side-drawer v-if="L.drawer" :title="D.name" :close="close" :submit="close">
<p class="pd-p">{{ D.about }}</p>
<dl class="kv bx"><div><dt>Category</dt><dd>{{ D.cat }}</dd></div><div><dt>Provider types</dt><dd>{{ builtFor(D) }}</dd></div><div><dt>Status</dt><dd><rel-status :s="D.status"></rel-status></dd></div><div><dt>Version</dt><dd>{{ version(D) }}</dd></div></dl>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="close">Close</button></template>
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
          return at < 0 ? null : Object.assign({ i, at, hit: at === 3 ? caps.slice(0, 3).join(', ') : at === 4 ? m.cat : '' }, m);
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
      const open = (m) => { if (hasPage(m)) PH.go('#/modules/' + m.id); else L.drawer = { id: m.id }; };
      const version = (m) => (m.ver ? m.ver + (m.date ? ', ' + released(m.date) : '') : 'Not released');
      const close = () => { const id = L.drawer && L.drawer.id; L.drawer = null; focusOn('#act-' + id); };
      const D = computed(() => (L.drawer ? PH.modOf(L.drawer.id) : null) || {});
      return {
        L, D, rows, groups, clear, open, close, hasPage, builtFor, version,
        tabs: computed(() => [{ id: 'all', l: 'All', n: tally('tab') }].concat(Object.keys(STATUS).map((k) => ({ id: k, l: STATUS[k].l, n: tally('tab', (m) => m.status === k) })))),
        types: computed(() => TYPES.map((t) => ({ l: t, n: tally('type', (m) => m.types.indexOf(t) > -1) }))),
        cats: computed(() => [{ items: [{ id: 'all', l: 'All capabilities', n: tally('cat') }].concat(CATS.map((c) => ({ id: c, l: c, n: tally('cat', (m) => m.cat === c) }))) }]),
        heads: [{ l: 'Module', k: 'name', w: '35%' }, { l: 'Provider types', w: '22%' }, { l: 'Status', k: 'status', w: '11%' }, { l: 'Version', k: 'date', w: '18%' }, { l: '', w: '14%' }],
        /* A third press goes back to the catalogue's own order */
        sort: (k) => { if (L.sort !== k) Object.assign(L, { sort: k, dir: 1 }); else if (L.dir > 0) L.dir = -1; else Object.assign(L, { sort: '', dir: 1 }); },
        filtered: computed(() => !!L.q.trim() || L.tab !== 'all' || L.type !== 'all'),
        count: computed(() => (L.status === 'loading' ? 'Loading modules…' : L.status === 'error' ? '' : word(rows.value.length))),
        openRow: (e, m) => { if (!e.target.closest('a,button')) open(m); },
        retry: () => { L.retrying = true; PH.later(PH.delay(900), () => { Object.assign(L, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); PH.toast('Modules loaded.', 'success'); }); }
      };
    }
  };

  /* ---------- Screen 2: one module ---------- */
  const MOD_SCENARIOS = [{ id: 'default', label: 'Module overview' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const applyMod = (s) => {
    PH.bumpGen();
    Object.assign(C.mod, modStart(), { run: C.mod.run + 1, scenario: s, id: 'rehabilitation' });
    if (s === 'loading' || s === 'error') C.mod.status = s;
  };

  const ModuleScreen = {
    name: 'ModuleScreen',
    components: { Icon: PH.Icon, SideNav: PH.SideNav, ModCard: PH.ModCard, RelStatus: PH.RelStatus, Crumbs: PH.Crumbs },
    template: `
<main class="page cat" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<div class="h1-s"><h1 class="h1">{{ m.name }}</h1><rel-status :s="m.status"></rel-status></div>
<crumbs :items="[['Products'], ['Module Catalogue', '#/modules'], [m.name]]"></crumbs>
<p class="lead">{{ m.about }}</p>
</div></div>
<section class="card split-c" :aria-label="m.name">
<div class="split">
<side-nav :label="m.name + ' pages'" :groups="pages" :at="M.page" :back="{l: 'Back to all modules', href: '#/modules'}" @go="goPage"><mod-card></mod-card></side-nav>
<div class="split-m pad" v-if="M.status === 'loading'" aria-busy="true"><span class="sr" role="status">Loading the module</span><span class="sk" style="width:26%;height:16px"></span><div class="sum3"><div v-for="n in 3" :key="n"><span class="sk" style="width:60%"></span><span class="sk" style="width:40%;height:16px;margin-top:10px"></span></div></div><span v-for="n in 6" :key="n" class="sk" :style="{width: 95 - n * 6 + '%'}"></span></div>
<div class="split-m" v-else-if="M.status === 'error'"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load this module</h3><button type="button" class="b1" :disabled="M.retrying" @click="retry"><span v-if="M.retrying" class="spin"></span>{{ M.retrying ? 'Trying again…' : 'Try again' }}</button></div></div>
<div class="split-m" v-else-if="M.page !== 'overview'" :key="M.page"><div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ pageName }}</h3><p>This page isn’t part of this redesign yet.</p></div></div>
<div class="split-m pad" v-else>
<section class="blk" aria-labelledby="ov-h"><div class="blk-h"><h2 id="ov-h">Module overview</h2></div>
<dl class="sum3"><div v-for="x in FACTS" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="plan-h"><div class="blk-h"><h2 id="plan-h">Plan availability</h2><a class="lnk end" href="#/menu/plans-and-pricing">Plans and Pricing</a></div>
<dl class="kv bx wide-k"><div v-for="x in PLANS" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl><p class="sub-t">Developed end to end for KD Hospital</p></section>
<section class="blk" aria-labelledby="cap-h"><div class="blk-h"><h2 id="cap-h">Main capabilities</h2></div>
<ul class="caps"><li v-for="x in CAPS" :key="x"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{{ x }}</li></ul></section>
<section class="blk" aria-labelledby="typ-h"><div class="blk-h"><h2 id="typ-h">Provider types</h2></div><p class="inl"><span v-for="t in REHAB_TYPES" :key="t">{{ t }}</span></p></section>
</div>
</div>
</section>
</main>`,
    setup() {
      const M = C.mod;
      return {
        M, FACTS, PLANS, REHAB_TYPES, CAPS, m: computed(() => PH.modOf(M.id) || PH.modOf('rehabilitation')),
        goPage: (id) => PH.go(id === 'configure' ? cfgHash(KD) : '#/modules/' + M.id + (id === 'overview' ? '' : '/' + id)),
        pages: PAGES.map((g) => ({ h: g.h, items: g.items.map((x) => ({ id: x[0], l: x[1], n: x[2], nl: 'providers' })) })),
        pageName: computed(() => PAGES.reduce((a, g) => a.concat(g.items), []).find((x) => x[0] === M.page)[1]),
        retry: () => { M.retrying = true; PH.later(PH.delay(900), () => { Object.assign(M, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); }); }
      };
    }
  };

  /* ---------- Finer prototype controls ---------- */
  const Controls = {
    template: `<section class="pp-sec">
<label class="pp-f">Signed in as<select class="sel" v-model="C.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label>
<label v-if="cfg && C.cfg.sec === 'review'" class="pp-f">Approval<select class="sel" v-model="C.cfg.approved"><option :value="false">Not approved yet</option><option :value="true">Approved</option></select></label>
</section>`,
    setup: () => ({ C, cfg: computed(() => PH.store.route.step === 'configure') })
  };

  /* ---------- Hook into the app ---------- */
  const setUrl = PH.catUrl = (s) => { const r = PH.store.route, base = location.hash.split('?')[0]; history.replaceState(null, '', base + (s ? '?s=' + s : '')); r.s = s || null; };
  const R = () => PH.store.route;
  PH.defineFlow({
    id: 'catalogue', menu: 'module-catalogue', path: 'modules',
    get screens() { return { CatalogueScreen, ModuleScreen, ConfigScreen: PH.ConfigScreen }; },
    title: (r) => (r.step === 'list' ? 'Module Catalogue' : r.step === 'configure' ? 'Module configuration' : 'Rehabilitation'),
    parse(p) {
      /* Guided setup used to have its own address. It is the first part of Features. */
      if (p[4] === 'setup') p[4] = 'features';
      if (p[4] === 'masters') p[4] = 'rates';
      if (p[1] === 'rehabilitation' && p[2] === 'configure' && p[3] === KD) return { id: p[1], step: 'configure', prov: p[3], sec: PH.CFG.SECTIONS.some((x) => x.id === p[4]) ? p[4] : 'overview', sub: p[4] === 'notes' && PH.CFG.D.NOTES.some((x) => x.id === p[5]) ? p[5] : '' };
      if (p[1] === 'rehabilitation') return { id: p[1], step: 'module', page: PAGE_IDS.indexOf(p[2]) > -1 ? p[2] : 'overview' };
      return { step: 'list' };
    },
    screen: (r) => ({ list: 'CatalogueScreen', module: 'ModuleScreen', configure: 'ConfigScreen' }[r.step]),
    key: (r) => 'cat:' + r.step + (r.step === 'module' ? C.mod.run : r.step === 'configure' ? r.prov + C.cfg.run : ''),
    roleName: () => ({ admin: '', viewer: 'Read-only viewer' }[C.role]),
    enter(r, entered, changed) {
      const was = R(), ok = this.scenarios(r).some((x) => x.id === r.s);
      if (r.step === 'list') { if (!C.list.ready || ok) applyList(ok ? r.s : 'default', true); else C.list.drawer = null; }
      else if (r.step === 'module') { if (ok) applyMod(r.s); else if (changed) C.mod.status = 'ready'; C.mod.page = r.page; }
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
    reset() { C.role = 'admin'; Object.assign(C.list, listStart()); Object.assign(C.mod, modStart()); PH.CFG.reset(); },
    proto: {
      name: 'Module Catalogue',
      items: [
        { id: 'cat-list', label: 'Module Catalogue', hash: () => '#/modules', match: (r) => r.step === 'list' && r.name === 'catalogue' },
        { id: 'cat-mod', label: 'Module overview', hash: () => '#/modules/rehabilitation', match: (r) => r.step === 'module' },
        { id: 'cat-cfg', label: 'Module configuration', hash: () => cfgHash(KD), match: (r) => r.step === 'configure' && ['notes', 'ownership', 'review'].indexOf(r.sec) < 0 },
        { id: 'cat-nts', label: 'Note templates', hash: () => cfgHash(KD, 'notes'), match: (r) => r.step === 'configure' && r.sec === 'notes' && !r.sub },
        { id: 'cat-nt', label: 'SOAP progress note v2.1', hash: () => cfgHash(KD, 'notes/soap-2-1'), match: (r) => r.step === 'configure' && r.sec === 'notes' && !!r.sub },
        { id: 'cat-own', label: 'Ownership', hash: () => cfgHash(KD, 'ownership'), match: (r) => r.step === 'configure' && r.sec === 'ownership' },
        { id: 'cat-rev', label: 'Review & publish', hash: () => cfgHash(KD, 'review'), match: (r) => r.step === 'configure' && r.sec === 'review' }
      ]
    },
    Controls
  });
})();
