/* Providers, under Healthcare Providers: every hospital and clinic on the platform, what each one needs from us, and the drawer that adds one.
   Everything the page says comes from the old app's screens. */
(function () {
  const { computed } = Vue;

  /* ---------- The providers, as the old screen lists them ---------- */
  /* kyc: its words, whether they need attention, and what the old screen says when you point at it.
     act: what the provider needs from us, how many more things wait behind it, and where it leads. hot is what the old screen has in red.
     A link without an address opens something no old screen shows. */
  const ROWS = [
    { id: 'PRV-10021', name: 'Clinic Network', type: 'Clinic network', who: 'Priya Nair', kyc: ['1 KYC pending', true, 'KYC pending: accreditation certificate missing. Open Documents to resolve.'], act: { l: 'Renew contract', more: 2, hot: true, to: 'renewals' }, plan: 'Starter', by: 'Monthly', used: 21, of: 25, live: ['Live', 'on'], last: 'Today, 08:35', on: '2025-02-01', end: '2027-02-02', st: 'active' },
    { id: 'PRV-10034', name: 'Heart Institute', type: 'Specialty hospital', who: 'Dr Arun Shah', kyc: ['NABH expired', true], act: { l: 'Overdue ₹2,12,400', more: 1, hot: true, to: 'platform-billing' }, plan: 'Professional', by: 'Yearly', used: 58, of: 100, live: ['Live', 'on'], last: 'Today, 08:50', on: '2026-08-18', end: '2028-08-17', st: 'active' },
    { id: 'PRV-10042', name: 'Metro Physio Clinics', type: 'Clinic network', who: 'Rakesh Jain', kyc: ['KYC'], act: { l: 'Bank transfer to verify', to: 'platform-billing' }, plan: 'Professional', by: 'Yearly', used: 36, of: 50, live: ['Live', 'on'], last: 'Today, 09:02', on: '2026-08-03', end: '2028-08-02', st: 'active' },
    { id: 'PRV-10029', name: 'Eye Hospital', type: 'Specialty hospital', who: 'Dr Rohit Pai', kyc: ['KYC'], act: { l: 'Overdue ₹1,51,335', more: 1, hot: true, to: 'platform-billing' }, plan: 'Starter', by: 'Quarterly', used: 0, of: 25, live: ['Paused', 'off'], last: '17 days ago', on: '2025-06-09', end: '2027-06-08', st: 'suspended' },
    { id: 'PRV-10047', name: 'KD Hospitals', type: 'Multi-specialty hospital', who: 'Vishwas Karulkar', kyc: ['KYC'], act: { l: 'Finish go-live · 5 of 11 done' }, plan: 'Enterprise', by: 'Yearly', used: 1, of: 250, live: ['5 of 11', 'part'], last: 'Just now', on: '2026-11-18', end: '2028-11-17', st: 'waiting' }
  ];
  /* The old screen counts the two closed providers. It doesn't show who they are. */
  const CLOSED = 2, CLOSED_AS = '1 archived · 1 cancelled';
  const STATUS = { active: ['Active', 'pl-ok'], suspended: ['Suspended', 'pl-pend'], onboarding: ['Onboarding', 'pl-ind'], waiting: ['Not active yet', 'pl-grey'] }, ORDER = Object.keys(STATUS);
  /* The filters keep the old screen's order. A provider that isn't active yet, because its quote isn't paid, counts as onboarding. */
  const FILTERS = [
    { id: 'needs', l: 'Needs us', is: (r) => !!r.act }, { id: 'open', l: 'Open', is: () => true }, { id: 'onboarding', l: 'Onboarding', is: (r) => r.st === 'onboarding' || r.st === 'waiting' },
    { id: 'active', l: 'Active', is: (r) => r.st === 'active' }, { id: 'suspended', l: 'Suspended', is: (r) => r.st === 'suspended' }, { id: 'closed', l: 'Closed' }
  ];
  /* sort: only the columns the old screen lets you sort */
  const HEADS = [{ l: 'Provider', k: 'name' }, { l: 'Plan' }, { l: 'Users' }, { l: 'Go-live' }, { l: 'Last active' }, { l: 'Onboarded', k: 'on' }, { l: 'Contract end', k: 'end', tip: true }, { l: 'Status', k: 'st' }];
  /* The types the Organisation step offers. The old screen's own list isn't shown. */
  const TYPES = ['Multi-speciality hospital', 'Single-speciality hospital', 'Clinic or clinic chain', 'Diagnostic centre', 'Hospital network'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const fmt = (d) => DAYS[new Date(d + 'T00:00:00').getDay()] + ' ' + PH.fmtDay(d);
  /* The old screen marks a contract that ends within 90 days, and a provider close to its number of users */
  const due = (r) => !!r.end && PH.daysFromToday(r.end) <= 90, full = (r) => r.used / r.of >= 0.8;

  /* ---------- State ---------- */
  /* made: the providers created here. d: the form in the drawer. later: what a drawer without an old screen is about. */
  const start = () => ({ status: 'ready', retrying: false, tab: 'open', q: '', sort: '', dir: 1, made: [], d: null, ask: false, later: null, closed: false, fresh: '' });
  const S = Vue.reactive(Object.assign({ ready: false, scenario: 'default' }, start()));
  const SCENARIOS = [
    { id: 'default', label: 'Five providers' }, { id: 'add', label: 'Adding a provider' }, { id: 'missing', label: 'Adding, name missing' }, { id: 'created', label: 'Provider created' }, { id: 'closed', label: 'Closed providers' },
    { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const blank = () => ({ name: '', type: '', plan: '', city: '', tried: false, busy: false });
  const setUrl = (s) => { S.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };
  /* A new provider takes the next free number. What isn't known yet has a dash. */
  const add = (d) => {
    const id = 'PRV-' + (Number(PH.newProvider().id.slice(4)) + S.made.length);
    S.made = S.made.concat({ id, name: d.name.trim().replace(/\s+/g, ' '), type: d.type, plan: d.plan, st: 'onboarding' });
    S.fresh = id;
  };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(S, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'closed') S.tab = 'closed';
    if (s === 'nomatch') S.q = 'Apollo';
    if (s === 'created') { const p = PH.newProvider(); add({ name: p.sample.name, type: p.orgType, plan: 'Professional' }); }
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => {
      S.status = s === 'error' ? 'error' : 'ready';
      if (s === 'add' || s === 'missing') S.d = Object.assign(blank(), { tried: s === 'missing' });
    });
  };

  /* ---------- Search ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /* A number also counts without its dash, so “prv10034” finds PRV-10034 */
  const hits = (r, w) => { const t = (r.name + ' ' + r.id).toLowerCase(), all = t + ' ' + t.replace(/-/g, ''); return w.every((x) => all.indexOf(x) > -1); };
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((p, i) => (i % 2 ? Vue.h('mark', p) : p));
    }
  };
  /* What isn't known yet. It is read out as "None". */
  const Dash = { template: '<span class="z"><span aria-hidden="true">—</span><span class="sr">None</span></span>' };

  const ProvidersScreen = {
    name: 'ProvidersScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, Hit, Dash },
    template: `
<main class="page cat prv" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Providers</h1>
<crumbs :items="[['Healthcare Providers'], ['Providers']]"></crumbs>
</div>
<div class="prv-top"><a class="b2" href="#/onboarding"><icon n="plus"></icon>Onboard provider</a><button type="button" class="b1" id="prv-add" :disabled="S.status !== 'ready'" @click="open"><icon n="plus"></icon>Add a provider</button></div>
</div>

<section v-if="S.status === 'error'" class="card state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h2>Couldn’t load the providers</h2><button type="button" class="b1" :disabled="S.retrying" @click="retry"><span v-if="S.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ S.retrying ? 'Trying again…' : 'Try again' }}</button></section>

<section v-else class="card tw" aria-label="Providers">
<div class="tbar">
<div class="tabs" role="group" aria-label="Status"><button v-for="f in filters" :key="f.id" type="button" class="fb" :aria-pressed="S.tab === f.id ? 'true' : 'false'" :disabled="busy || (!f.n && S.tab !== f.id)" @click="pick(f.id)"><span v-if="f.id === 'needs'" class="dot"></span>{{ f.l }} <span class="fb-n">{{ busy ? '' : f.n }}</span></button></div>
<label class="search"><icon n="search"></icon><span class="sr">Search name or provider ID</span><input type="search" v-model="S.q" placeholder="Search name or provider ID" :disabled="busy" @keydown.esc="S.q = ''"><button v-if="S.q" type="button" class="clr" aria-label="Clear search" @click="clear(false)"><icon n="x" :size="14"></icon></button></label>
</div>

<div v-if="!busy && S.tab === 'closed'" key="closed" class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h2>{{ CLOSED }} closed providers</h2><p>{{ CLOSED_AS }}<br>Not part of this redesign yet.</p></div>
<div v-else-if="!busy && !rows.length" key="none" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h2>No providers match “{{ S.q.trim() }}”</h2><p v-if="S.tab !== 'open'">Only {{ FILTERS.find((f) => f.id === S.tab).l }} is shown.</p><button type="button" class="b2" @click="clear(true)">{{ S.tab === 'open' ? 'Clear search' : 'Show all' }}</button></div>

<table v-else class="t prv-t" aria-label="Providers">
<thead><tr><th v-for="h in HEADS" :key="h.l" scope="col" :aria-sort="h.k && S.sort === h.k ? (S.dir > 0 ? 'ascending' : 'descending') : null"><span class="prv-h"><button v-if="h.k" type="button" class="th-b" :class="{on: S.sort === h.k}" :disabled="busy" @click="sort(h.k)">{{ h.l }}<svg class="ic" :class="{up: S.sort === h.k && S.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path :d="S.sort === h.k ? 'M12 5v14M6 13l6 6 6-6' : 'M8 9.5L12 5l4 4.5M8 14.5l4 4.5 4-4.5'" /></svg></button><template v-else>{{ h.l }}</template><info-tip v-if="h.tip" about="contract end" text="End date of the current contract." :parts="[['Within 90 days', 'renewal due']]"></info-tip></span></th><th scope="col"><span class="sr">More</span></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="n in 5" :key="n" class="skr"><th scope="row"><span class="sk" style="width:150px;height:13px"></span><span class="sk" style="width:76%;margin-top:11px"></span><span class="sk" style="width:110px;margin-top:11px"></span></th><td v-for="k in 7" :key="k"><span class="sk" style="width:66%"></span></td><td></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(r, i) in rows" :key="r.id" :class="{fresh: r.id === S.fresh}" :style="{'--i': i}">
<th scope="row"><span class="prv-n"><b><hit :t="r.name" :w="w"></hit></b><template v-if="r.kyc"><span v-if="r.kyc[1]" class="pl pl-pend">{{ r.kyc[0] }}</span><span v-else class="prv-ok">{{ r.kyc[0] }}<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="done"><path d="M5 12.5l4.6 4.6L19 7.5" /></svg></span><info-tip v-if="r.kyc[2]" :about="'the KYC of ' + r.name" :text="r.kyc[2]"></info-tip></template></span>
<span class="sub-t prv-id"><span><span class="mono"><hit :t="r.id" :w="w"></hit></span>{{ r.type ? ' ·' : '' }}</span> <span v-if="r.type">{{ r.type }}{{ r.who ? ' ·' : '' }}</span> <span v-if="r.who">{{ r.who }}</span></span>
<a v-if="r.act && r.act.to" class="prv-a" :class="{hot: r.act.hot}" :href="'#/' + r.act.to" :aria-label="r.name + ', ' + r.act.l + (r.act.more ? ', and ' + r.act.more + ' more' : '')"><icon v-if="r.act.hot" n="warn" :size="14"></icon><span>{{ r.act.l }}<template v-if="r.act.more"> +{{ r.act.more }}</template></span><icon n="chevR" :size="13"></icon></a>
<button v-else-if="r.act" type="button" class="prv-a" :id="'act-' + r.id" :aria-label="r.name + ', ' + r.act.l" @click="openLater('Finish go-live', r.name + ' · 5 of 11 done', '#act-' + r.id)"><span>{{ r.act.l }}</span><icon n="chevR" :size="13"></icon></button></th>
<td data-l="Plan"><template v-if="r.plan"><b>{{ r.plan }}</b><span v-if="r.by" class="sub-t">{{ r.by }}</span></template><dash v-else></dash></td>
<td data-l="Users"><template v-if="r.of"><span class="prv-u" :class="{near: full(r)}">{{ r.used }} / {{ r.of }}</span><span class="prv-m" :class="{near: full(r)}" aria-hidden="true"><i :style="{width: r.used / r.of * 100 + '%'}"></i></span></template><dash v-else></dash></td>
<td data-l="Go-live"><span v-if="r.live" class="st"><span class="dot" :class="r.live[1]"></span>{{ r.live[0] }}</span><dash v-else></dash></td>
<td data-l="Last active"><template v-if="r.last">{{ r.last }}</template><dash v-else></dash></td>
<td data-l="Onboarded"><template v-if="r.on">{{ fmt(r.on) }}</template><dash v-else></dash></td>
<td data-l="Contract end"><template v-if="r.end"><span :class="{'prv-e': due(r)}">{{ fmt(r.end) }}</span><span v-if="due(r)" class="prv-d">Renewal due</span></template><dash v-else></dash></td>
<td data-l="Status"><span class="pl" :class="STATUS[r.st][1]">{{ STATUS[r.st][0] }}</span></td>
<td class="prv-mo"><button type="button" class="pib" :id="'mo-' + r.id" :aria-label="'More for ' + r.name" title="More" @click="openLater(r.name, 'More', '#mo-' + r.id)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg></button></td>
</tr>
</transition-group>
</table>

<div v-if="!busy && S.tab === 'open' && rows.length" class="prv-c"><button type="button" class="prv-cb" :aria-expanded="S.closed ? 'true' : 'false'" aria-controls="prv-cl" @click="S.closed = !S.closed"><icon n="chevD" :size="14"></icon>{{ S.closed ? 'Hide' : 'Show' }} closed providers <span class="fb-n">{{ CLOSED }}</span></button><span class="sub-t">{{ CLOSED_AS }}</span>
<p v-if="S.closed" id="prv-cl" data-fx>Not part of this redesign yet.</p></div>
<span class="sr" role="status">{{ busy ? 'Loading providers' : w.length && S.tab !== 'closed' ? (rows.length === 1 ? '1 provider' : rows.length + ' providers') + ' found' : '' }}</span>
</section>

<transition name="pd"><side-drawer v-if="S.d" title="Add a provider" :close="close" :submit="create">
<p class="prv-p">Create the provider with its package and starter settings. PositiveHealth sets up its modules and takes it live. Providers do not sign in here.</p>
<div><label class="lb" for="prv-name">Provider name</label><input class="f" id="prv-name" autocomplete="off" maxlength="80" :disabled="S.d.busy" :class="{bad: err}" :aria-invalid="err ? 'true' : null" :aria-describedby="err ? 'prv-ne' : null" v-model="S.d.name"><div v-if="err" class="ferr" id="prv-ne" data-fx>{{ err }}</div></div>
<div><label class="lb" for="prv-type">Provider type</label><select class="f" id="prv-type" :class="{ph: !S.d.type}" :disabled="S.d.busy" v-model="S.d.type"><option value="" disabled>Select provider type</option><option v-for="t in TYPES" :key="t" :value="t">{{ t }}</option></select></div>
<div><label class="lb" for="prv-plan">Package</label><select class="f" id="prv-plan" :class="{ph: !S.d.plan}" :disabled="S.d.busy" v-model="S.d.plan"><option value="" disabled>Select package</option><option v-for="p in plans" :key="p" :value="p">{{ p }}</option></select></div>
<div><label class="lb" for="prv-city">City</label><input class="f" id="prv-city" autocomplete="off" maxlength="40" :disabled="S.d.busy" v-model="S.d.city"></div>
<template #foot><template v-if="S.ask"><b role="alert">Discard these details?</b><span class="pd-acts"><button type="button" class="b2" id="prv-keep" @click="S.ask = false">Keep editing</button><button type="button" class="b1 bad" @click="shut">Discard</button></span></template>
<template v-else><button type="button" class="lnk" @click="close">Cancel</button><button type="submit" class="b1" :disabled="S.d.busy"><span v-if="S.d.busy" class="spin"></span>{{ S.d.busy ? 'Creating…' : 'Create provider' }}</button></template></template>
</side-drawer></transition>

<transition name="pd"><side-drawer v-if="S.later" :title="S.later.t" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ S.later.what }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(S.q)), busy = computed(() => S.status === 'loading');
      const all = computed(() => ROWS.concat(S.made));
      const by = { name: (a, b) => a.name.localeCompare(b.name), on: (a, b) => a.on.localeCompare(b.on), end: (a, b) => a.end.localeCompare(b.end), st: (a, b) => ORDER.indexOf(a.st) - ORDER.indexOf(b.st) };
      const rows = computed(() => {
        const f = FILTERS.find((x) => x.id === S.tab), k = S.sort;
        const list = f.is ? all.value.filter((r) => f.is(r) && hits(r, w.value)) : [];
        /* A provider without the date yet stays at the end, whichever way the column runs */
        return k ? list.sort((a, b) => (!a[k] !== !b[k] ? (a[k] ? -1 : 1) : a[k] ? by[k](a, b) * S.dir : 0)) : list;
      });
      const err = computed(() => (S.d && S.d.tried && !S.d.name.trim() ? 'Enter the provider’s name' : ''));
      const calm = () => { if (S.scenario !== 'default') setUrl('default'); };
      let back = '#prv-add';
      const shut = () => { Object.assign(S, { d: null, ask: false, later: null }); calm(); PH.catFocus(back); };
      return {
        S, w, busy, rows, err, shut, fmt, due, full, HEADS, FILTERS, STATUS, TYPES, CLOSED, CLOSED_AS,
        plans: computed(() => PH.PRICING.PLANS.map((p) => p.l)),
        filters: computed(() => FILTERS.map((f) => ({ id: f.id, l: f.l, n: f.is ? all.value.filter(f.is).length : CLOSED }))),
        pick: (id) => { S.tab = id; if (S.scenario === 'closed') calm(); },
        /* Up, down, then back to the list's own order */
        sort: (k) => { if (S.sort !== k) Object.assign(S, { sort: k, dir: 1 }); else if (S.dir > 0) S.dir = -1; else Object.assign(S, { sort: '', dir: 1 }); },
        clear: (every) => { S.q = ''; if (every) S.tab = 'open'; if (S.scenario === 'nomatch') calm(); PH.catFocus('.prv .search input'); },
        open: () => { back = '#prv-add'; S.d = blank(); },
        openLater: (t, what, from) => { back = from; S.later = { t, what }; },
        close: () => { const d = S.d; if (!d || d.busy) return; if (S.ask) { S.ask = false; return; } if ((d.name + d.type + d.plan + d.city).trim()) { S.ask = true; PH.catFocus('#prv-keep'); } else shut(); },
        create: () => {
          const d = S.d;
          if (!d || d.busy) return;
          d.tried = true;
          if (err.value) { PH.catFocus('#prv-name'); return; }
          d.busy = true;
          PH.later(PH.delay(700), () => {
            add(d);
            Object.assign(S, { tab: 'open', q: '', sort: '', dir: 1 });
            back = '#prv-add';
            shut();
            PH.toast(S.made[S.made.length - 1].name + ' created.', 'success');
            Vue.nextTick(() => { const el = document.querySelector('.prv-t .fresh'); if (el) el.scrollIntoView({ block: 'center', behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }); });
          });
        },
        retry: () => { S.retrying = true; PH.later(PH.delay(900), () => { Object.assign(S, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast('Providers loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'providers', menu: 'providers', path: 'providers',
    screens: { ProvidersScreen },
    title: () => 'Providers',
    parse: () => ({ step: 'list' }),
    screen: () => 'ProvidersScreen',
    key: () => 'providers',
    /* A provider created earlier is still there when you come back to the page */
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!S.ready || ok || S.status !== 'ready') apply(ok ? r.s : 'default', true); else Object.assign(S, { scenario: 'default', d: null, ask: false, later: null, fresh: '' }); },
    scenarios: () => SCENARIOS,
    scenario: () => S.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(S.scenario); },
    reset() { Object.assign(S, start(), { ready: false, scenario: 'default' }); },
    proto: { name: 'Providers', items: [{ id: 'providers', label: 'Providers', hash: () => '#/providers', match: (r) => r.name === 'providers' }] },
    Controls: { render: () => null }
  });
})();
