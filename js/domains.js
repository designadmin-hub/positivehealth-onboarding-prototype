/* Domains and Deployments, under Healthcare Providers: the web address and hosting each provider uses, and the drawer for one provider.
   Everything the page says comes from the old app's screens. */
(function () {
  const { computed } = Vue;

  /* ---------- The figures and the providers, as the old screens list them ---------- */
  const FIGS = [
    ['Custom domains live', 1, 'Hospital’s own address in use'],
    ['Needs action', 0, 'Waiting on PositiveHealth'],
    ['Dedicated in progress', 0, 'Request to recovery window'],
    ['Certificates renewing', 1, 'In the next 30 days · automatic']
  ];
  /* In the order of the old provider list. own: the hospital's own address. home: its default one, where an old screen shows it.
     The addresses are plain text everywhere, never links. The IDs of Heart Institute and Clinic Network come from the old Providers page. */
  const SHARED = 'Shared SaaS';
  const LIST = [
    { id: 'PRV-10047', name: 'KD Hospitals', home: 'kdh.positivehealth.com' },
    { id: 'PRV-10042', name: 'Metro Physio Clinics', own: 'book.metrophysio.in', home: 'metrophysio.positivehealth.com', st: 'Active', tone: 'pl-ok', next: 'Certificate renews Fri\u00a011\u00a0Dec\u00a02026\u00a0· automatic' },
    { id: 'PRV-10034', name: 'Heart Institute' },
    { id: 'PRV-10021', name: 'Clinic Network' }
  ].map((p) => Object.assign({ st: 'Standard', tone: 'pl-grey', host: SHARED }, p));
  const OWN = LIST.filter((p) => p.own), STANDARD = LIST.filter((p) => !p.own);
  /* The old screen calls this the next maintenance, although its header says 2 December */
  const MAINT = 'Tue 1 Dec 2026, 01:00', REL = 'Release 2.4.1';
  const KINDS = [{ v: 'domain', l: 'Custom domain' }, { v: 'deployment', l: 'Dedicated deployment' }];
  const TABS = [['domain', 'Domain'], ['deployment', 'Deployment'], ['history', 'History']];
  const REQUEST = 'Record a domain request';

  /* ---------- State ---------- */
  /* drawer: add (kind, who, err) or view (id, tab, ask). fold: the providers on the standard setup are showing. */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, q: '', fold: false, drawer: null });
  const S = Vue.reactive(start());
  const SCENARIOS = [
    { id: 'default', label: 'The page' }, { id: 'standard', label: 'Standard setup open' }, { id: 'add', label: 'Adding a domain or deployment' }, { id: 'missing', label: 'Adding, no provider chosen' },
    { id: 'provider', label: 'KD Hospitals' }, { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const adding = (err) => ({ k: 'add', kind: 'domain', who: '', err: !!err }), viewing = (id, tab) => ({ k: 'view', id, tab: tab || 'domain', ask: false });
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(S, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'nomatch') S.q = 'Apollo';
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      S.status = s === 'error' ? 'error' : 'ready';
      S.fold = s === 'standard';
      if (s === 'add' || s === 'missing') S.drawer = adding(s === 'missing');
      if (s === 'provider') S.drawer = viewing(LIST[0].id);
    });
  };
  const setUrl = (s) => { S.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };

  /* ---------- Search ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /* A number also counts without its dash, so “prv10042” finds PRV-10042 */
  const hits = (p, w) => { const t = [p.name, p.id, p.own, p.home].filter(Boolean).join(' ').toLowerCase(), all = t + ' ' + p.id.toLowerCase().replace('-', ''); return w.every((x) => all.indexOf(x) > -1); };
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((x, i) => (i % 2 ? Vue.h('mark', x) : x));
    }
  };

  /* One provider in the table. The whole row opens it, and so does its name. */
  const Row = {
    props: { p: Object, w: Array },
    emits: ['open'],
    components: { Hit, Icon: PH.Icon },
    methods: { row(e) { if (!e.target.closest('button') && !String(window.getSelection())) this.$emit('open'); } },
    template: `<tr @click="row">
<th scope="row"><button type="button" class="lnk" :id="'dom-' + p.id" @click="$emit('open')"><hit :t="p.name" :w="w"></hit></button><span class="mono dom-id"><hit :t="p.id" :w="w"></hit></span></th>
<td data-l="Address"><template v-if="p.own"><span class="mono dom-a"><hit :t="p.own" :w="w"></hit></span><span class="sub-t">Default · <span class="dom-nb"><hit :t="p.home" :w="w"></hit></span></span></template>
<template v-else><span v-if="p.home" class="mono dom-a"><hit :t="p.home" :w="w"></hit></span><span class="sub-t">Default address only</span></template></td>
<td data-l="Hosting">{{ p.host }}</td>
<td data-l="Status"><span class="pl" :class="p.tone">{{ p.st }}</span></td>
<td data-l="Next step" class="dom-nx"><template v-if="p.next">{{ p.next }}</template><span v-else class="z"><span aria-hidden="true">—</span><span class="sr">None</span></span></td>
<td class="dom-go"><icon n="chevR"></icon></td>
</tr>`
  };

  const DomainsScreen = {
    name: 'DomainsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, CountUp: PH.CountUp, InfoTip: PH.InfoTip, Pick: PH.Pick, SideDrawer: PH.SideDrawer, ProviderRow: Row },
    template: `
<main class="page cat dom" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Domains and Deployments</h1>
<crumbs :items="[['Healthcare Providers'], ['Domains and Deployments']]"></crumbs>
</div>
<button type="button" class="b1" id="dom-add" :disabled="S.status !== 'ready'" @click="add"><icon n="plus"></icon>Add domain or deployment</button>
</div>
<span class="sr" role="status">{{ busy ? 'Loading domains and deployments' : w.length ? (n === 1 ? '1 provider' : n + ' providers') + ' found' : '' }}</span>

<section v-if="S.status === 'error'" class="card state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load domains and deployments</h3><button type="button" class="b1" :disabled="S.retrying" @click="retry"><span v-if="S.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ S.retrying ? 'Trying again…' : 'Try again' }}</button></section>

<template v-else>
<div class="dom-w"><dl class="dom-k">
<div v-for="f in FIGS" :key="f[0]" class="card"><dt>{{ f[0] }}</dt>
<dd class="dom-n"><span v-if="busy" class="sk" style="width:28px;height:22px"></span><count-up v-else :value="f[1]"></count-up></dd>
<dd class="sub-t">{{ f[2] }}</dd></div>
</dl></div>

<section class="card tw" aria-labelledby="dom-h">
<div class="tbar"><div class="dom-h"><h2 id="dom-h" tabindex="-1">Providers</h2><info-tip about="addresses and deployments" text="Every address and deployment stays on the tenant ID"></info-tip></div>
<label class="search"><icon n="search"></icon><span class="sr">Search provider, tenant ID or address</span><input type="search" v-model="S.q" placeholder="Search provider, tenant ID or address" :disabled="busy" @keydown.esc="S.q = ''"><button v-if="S.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label></div>
<div v-if="!busy && !n" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No providers match “{{ S.q.trim() }}”</h3><button type="button" class="b2" @click="clear">Clear search</button></div>
<table v-else class="t dom-t" aria-labelledby="dom-h">
<thead><tr><th v-for="h in HEADS" :key="h" scope="col">{{ h }}</th><td></td></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr class="skr"><th scope="row"><span class="sk" style="width:58%;height:13px"></span><span class="sk" style="width:34%;margin-top:9px"></span></th><td><span class="sk" style="width:52%;height:13px"></span><span class="sk" style="width:76%;margin-top:9px"></span></td><td v-for="k in 3" :key="k"><span class="sk" style="width:64%"></span></td><td></td></tr></tbody>
<template v-else>
<tbody v-if="own.length"><provider-row v-for="p in own" :key="p.id" :p="p" :w="w" @open="view(p)"></provider-row></tbody>
<tbody v-if="standard.length" class="dom-s"><tr class="dom-f"><th colspan="6" scope="rowgroup"><button type="button" id="dom-fold" :aria-expanded="S.fold ? 'true' : 'false'" @click="S.fold = !S.fold"><span><b>Standard setup</b> · {{ many }} · default address, shared hosting</span><icon n="chevD" :class="{up: S.fold}"></icon></button></th></tr>
<template v-if="S.fold"><provider-row v-for="p in standard" :key="p.id" :p="p" :w="w" data-fx @open="view(p)"></provider-row></template></tbody>
</template>
</table>
</section>

<section class="card" aria-labelledby="dom-rh">
<div class="tbar"><div class="dom-h"><h2 id="dom-rh">Release windows</h2></div></div>
<p class="dom-r"><span v-if="busy" class="sk" style="width:min(560px,90%);margin:5px 0"></span><template v-else>Next maintenance <b>{{ MAINT }}</b>&nbsp;· {{ REL }} for all shared tenants&nbsp;· dedicated tenants follow the same release</template></p>
</section>
</template>

<transition name="pd"><side-drawer v-if="S.drawer" class="wide" :class="{'dom-v': P, 'dom-ask': S.drawer.ask}" :title="title" :close="shut" :submit="next">
<template v-if="S.drawer.k === 'add'">
<pick id="dom-kind" label="Custom domain or dedicated deployment" :options="KINDS" v-model="S.drawer.kind"></pick>
<div><label class="lb" for="dom-who">Provider</label><select class="f" id="dom-who" :class="{ph: !S.drawer.who, bad: S.drawer.err}" :aria-invalid="S.drawer.err ? 'true' : null" :aria-describedby="S.drawer.err ? 'dom-who-e' : null" v-model="S.drawer.who" @change="S.drawer.err = false"><option value="" disabled>Choose a provider</option><option v-for="p in LIST" :key="p.id" :value="p.id">{{ p.name }}</option></select>
<div v-if="S.drawer.err" class="ferr" id="dom-who-e" data-fx>Choose a provider.</div></div>
</template>
<template v-else>
<div class="dom-p"><p><span class="mono">{{ P.id }}</span><span class="pl" :class="P.tone">{{ P.st }}</span></p><p><template v-if="P.own || P.home"><span class="mono dom-a">{{ P.own || P.home }}</span> · </template>{{ P.host }}</p></div>
<div v-if="S.drawer.ask" key="ask" class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ REQUEST }}</h3><p>Not part of this redesign yet.</p></div>
<template v-else>
<div class="dom-tabs" role="tablist" :aria-label="P.name" @keydown="keys"><button v-for="t in TABS" :key="t[0]" type="button" role="tab" :id="'dom-t-' + t[0]" :aria-selected="S.drawer.tab === t[0] ? 'true' : 'false'" aria-controls="dom-tp" :tabindex="S.drawer.tab === t[0] ? 0 : -1" @click="S.drawer.tab = t[0]">{{ t[1] }}</button></div>
<div id="dom-tp" role="tabpanel" :aria-labelledby="'dom-t-' + S.drawer.tab" class="dom-tp">
<template v-if="S.drawer.tab === 'domain' && !P.own">
<div class="dom-d"><p><span>Default address only</span><b v-if="P.home" class="mono dom-a">{{ P.home }}</b></p><button type="button" class="b2" id="dom-req" @click="ask(true)">{{ REQUEST }}</button></div>
<section class="dom-rw" aria-labelledby="dom-rw-h"><h3 id="dom-rw-h">Release windows</h3><p><span>{{ MAINT }}</span><b>Platform maintenance · {{ REL }}</b><span>All shared tenants</span></p></section>
</template>
<div v-else class="state" :key="S.drawer.tab" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ TABS.find((t) => t[0] === S.drawer.tab)[1] }}</h3><p>Not part of this redesign yet.</p></div>
</div>
</template>
</template>
<template #foot><template v-if="S.drawer.k === 'add'"><button type="button" class="lnk" @click="shut">Cancel</button><button type="submit" class="b1">Continue</button></template>
<button v-else-if="S.drawer.ask" type="button" class="b2" id="dom-back" style="margin-left:auto" @click="ask(false)">Back to {{ P.name }}</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(S.q)), busy = computed(() => S.status === 'loading');
      const own = computed(() => OWN.filter((p) => hits(p, w.value))), standard = computed(() => STANDARD.filter((p) => hits(p, w.value)));
      const P = computed(() => (S.drawer && S.drawer.k === 'view' ? LIST.find((p) => p.id === S.drawer.id) : null));
      /* A search opens the standard setup, so what it finds there shows. Clearing it puts the line back as it was. */
      let was = S.fold;
      Vue.watch(() => w.value.length > 0, (on) => { if (on) { was = S.fold; S.fold = true; } else S.fold = was; });
      let back = '#dom-add';
      const calm = () => { if (S.scenario !== 'default') setUrl('default'); };
      return {
        S, P, w, busy, own, standard, FIGS, LIST, MAINT, REL, KINDS, TABS, REQUEST,
        HEADS: ['Provider', 'Address', 'Hosting', 'Status', 'Next step'],
        n: computed(() => own.value.length + standard.value.length),
        many: computed(() => (standard.value.length < STANDARD.length ? standard.value.length + ' of ' : '') + STANDARD.length + ' providers'),
        title: computed(() => (P.value ? P.value.name : 'Add domain or deployment')),
        add: () => { back = '#dom-add'; S.drawer = adding(); },
        view: (p) => { back = '#dom-' + p.id; S.drawer = viewing(p.id); },
        /* What was chosen opens on the provider: a domain on its first tab, a deployment on its second */
        next: () => {
          const d = S.drawer;
          if (!d || d.k !== 'add') return;
          if (!d.who) { d.err = true; PH.catFocus('#dom-who'); return; }
          S.drawer = viewing(d.who, d.kind);
          calm();
          PH.catFocus('.dom-tabs [aria-selected=true]');
        },
        ask: (on) => { S.drawer.ask = on; PH.catFocus(on ? '#dom-back' : '#dom-req'); },
        shut: () => { S.drawer = null; calm(); PH.catFocus(document.querySelector(back) ? back : '#dom-add'); },
        /* The arrow keys, Home and End move between the tabs */
        keys: (e) => {
          const at = TABS.findIndex((t) => t[0] === S.drawer.tab), to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[e.key];
          if (to == null) return;
          e.preventDefault();
          S.drawer.tab = TABS[to][0];
          PH.catFocus('#dom-t-' + TABS[to][0]);
        },
        clear: () => { S.q = ''; if (S.scenario === 'nomatch') calm(); PH.catFocus('.dom .search input'); },
        retry: () => { S.retrying = true; PH.later(PH.delay(900), () => { Object.assign(S, { retrying: false, status: 'ready' }); setUrl('default'); PH.catFocus('#dom-h'); PH.toast('Domains and deployments loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'domains', menu: 'domains-and-deployments', path: 'domains',
    screens: { DomainsScreen },
    title: () => 'Domains and Deployments',
    parse: () => ({ step: 'list' }),
    screen: () => 'DomainsScreen',
    key: () => 'domains',
    roleName: () => '',
    enter(r) {
      const asked = SCENARIOS.some((x) => x.id === r.s);
      if (!S.ready || asked) apply(asked ? r.s : 'default', true); else S.drawer = null;
    },
    scenarios: () => SCENARIOS,
    scenario: () => S.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(S.scenario); },
    reset() { Object.assign(S, start()); },
    proto: { name: 'Domains and Deployments', items: [{ id: 'domains', label: 'Domains and Deployments', hash: () => '#/domains', match: (r) => r.name === 'domains' }] },
    Controls: { render: () => null }
  });
})();
