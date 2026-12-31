/* Subscriptions, under Commercial and Support: what each provider pays PositiveHealth, and the plan catalogue where a plan gets a new version.
   Everything the pages say comes from the old app's screens. The plans, their versions and prices are the ones in js/pricing.js. */
(function () {
  const { computed } = Vue;
  const inr = PH.inr;

  /* ---------- The subscriptions, as the old screen lists them ---------- */
  /* due is the unpaid amount. late says how an overdue one stands. */
  const ROWS = [
    { id: 'SUB-1021', prv: 'PRV-10021', name: 'Clinic Network', plan: 'starter', by: 'Monthly', fee: 45000, st: 'active', next: '2026-12-03', end: '2027-02-02' },
    { id: 'SUB-1034', prv: 'PRV-10034', name: 'Heart Institute', plan: 'professional', by: 'Yearly', fee: 1350000, st: 'active', next: '2027-08-18', end: '2028-08-17', due: 212400, late: 'in grace' },
    { id: 'SUB-1042', prv: 'PRV-10042', name: 'Metro Physio Clinics', plan: 'professional', by: 'Yearly', fee: 1350000, st: 'active', next: '2027-08-03', end: '2028-08-02', due: 17700 },
    { id: 'SUB-1029', prv: 'PRV-10029', name: 'Eye Hospital', plan: 'starter', by: 'Quarterly', fee: 128250, st: 'suspended', next: '2026-12-11', end: '2027-06-08', due: 151335, late: 'grace ended' },
    { id: 'SUB-1047', prv: 'PRV-10047', name: 'KD Hospitals', plan: 'enterprise', custom: true, by: 'Yearly', fee: 4200000, st: 'waiting', next: '2027-11-18', end: '2028-11-15' }
  ];
  const PER = { Monthly: ['mo', 1], Quarterly: ['qtr', 3], Yearly: ['yr', 12] };
  const STATUS = [['active', 'Active', '#2E9E6A'], ['waiting', 'Awaiting activation', '#4650C6'], ['grace', 'Grace period', '#C27803'], ['suspended', 'Suspended', '#C2410C'], ['cancelled', 'Cancelled', '#8C93AE']]
    .reduce((a, s) => Object.assign(a, { [s[0]]: { l: s[1], dot: s[2] } }), {});
  /* The filters keep the old screen's order */
  const FILTERS = ['all', 'waiting', 'active', 'grace', 'suspended', 'cancelled'];
  const HEADS = [['name', 'Provider'], ['plan', 'Plan'], ['by', 'Billing'], ['fee', 'Recurring'], ['next', 'Next invoice'], ['end', 'Contract end'], ['due', 'Outstanding']];

  /* ---------- The plans ---------- */
  /* What js/pricing.js doesn't list: the beds, the modules and the support */
  const MORE = {
    starter: { beds: 'Up to 50 beds', mods: '1 module', help: 'Email support' },
    professional: { beds: 'Up to 200 beds', mods: '3 modules', help: '4 h support' },
    enterprise: { beds: '200+ beds and groups', mods: 'All modules', help: 'Success manager · 99.9% SLA' }
  };
  /* A quarter takes 5% off, a year 10% */
  const quarter = (m) => Math.round(m * 3 * 0.95), year = (m) => Math.round(m * 12 * 0.9);
  const digits = (t) => Number(String(t).replace(/\D/g, ''));
  const many = (n, one, more) => n + ' ' + (n === '1' ? one : more);
  /* A new version goes to js/pricing.js, so Plans and Pricing shows it too. Without its publish(), it is kept here. */
  const own = Vue.reactive({ to: {} });
  const release = (id, fee) => { if (PH.PRICING.publish) PH.PRICING.publish(id, fee); else own.to = Object.assign({}, own.to, { [id]: { ver: planOf(id).ver + 1, fee } }); };
  const restore = () => { if (PH.PRICING.restore) PH.PRICING.restore(); own.to = {}; };
  const plans = computed(() => PH.PRICING.PLANS.map((p) => {
    const row = (k) => p.rows.find((r) => r[0] === k) || [], users = row('Users'), facs = row('Facilities'), setup = row('Setup'), m = MORE[p.id], n = digits(p.ver), fee = digits(p.price);
    const count = (v) => /^\d/.test(v || '');
    return Object.assign({
      id: p.id, l: p.l, ver: n, fee, from: /^From/.test(p.price), on: ROWS.filter((r) => r.plan === p.id).length,
      feats: [m.beds, count(users[1]) ? users[1] + ' users' + (users[2] ? ' · ' + users[2] : '') : 'Unlimited users', count(facs[1]) ? many(facs[1], 'facility', 'facilities') : 'Unlimited facilities', m.mods, m.help, digits(setup[1]) ? 'Setup ' + setup[1] + ' one-time' : 'Setup quoted per contract']
    }, own.to[p.id]);
  }));
  const planOf = (id) => plans.value.find((p) => p.id === id);

  /* ---------- State ---------- */
  const start = () => ({ status: 'ready', retrying: false, tab: 'all', q: '', sort: '', dir: 1, drawer: null, fresh: '' });
  const S = Vue.reactive(Object.assign({ ready: false, page: 'list', scenario: 'default', role: 'admin' }, start()));
  const SCENARIOS = {
    list: [{ id: 'default', label: 'Five subscriptions' }, { id: 'suspended', label: 'Suspended only' }, { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }],
    plans: [{ id: 'default', label: 'Three plans' }, { id: 'edit', label: 'Editing a draft' }, { id: 'changed', label: 'Editing, price changed' }, { id: 'missing', label: 'Editing, price missing' }, { id: 'published', label: 'New version published' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }]
  };
  const edit = (id, fee) => { S.fresh = ''; S.drawer = { id, fee: fee == null ? String(planOf(id).fee) : fee, busy: false }; };
  const setUrl = (s) => { S.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };
  /* first: the page opened by itself, so versions published on the Plans and Pricing page stay */
  const apply = (page, s, first) => {
    PH.bumpGen();
    if (!first || s === 'published') restore();
    Object.assign(S, start(), { ready: true, page, scenario: s, status: 'loading' });
    if (s === 'suspended') S.tab = 'suspended';
    if (s === 'nomatch') S.q = 'Apollo';
    if (s === 'published') release('starter', 48000);
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => {
      S.status = s === 'error' ? 'error' : 'ready';
      if (s === 'edit') edit('starter');
      if (s === 'changed') edit('starter', '48000');
      if (s === 'missing') edit('starter', '');
    });
  };

  /* ---------- Search ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /* A number also counts without its dash, so “sub1034” finds SUB-1034 */
  const hits = (r, w) => { const t = [r.name, r.id, r.prv].join(' ').toLowerCase(), all = t + ' ' + t.replace(/-/g, ''); return w.every((x) => all.indexOf(x) > -1); };
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((p, i) => (i % 2 ? Vue.h('mark', p) : p));
    }
  };

  const SubscriptionsScreen = {
    name: 'SubscriptionsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, Hit },
    template: `
<main class="page cat sbs" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<div class="h1-r"><h1 class="h1">Subscriptions</h1><info-tip about="subscriptions" text="Platform billing · what hospitals pay PositiveHealth. Patient bills live in each hospital’s Rehab module and are not shown here."></info-tip></div>
<crumbs :items="[['Commercial and Support'], ['Subscriptions']]"></crumbs>
</div></div>
<nav class="sbs-n" aria-label="Subscriptions pages"><a v-for="x in PAGES" :key="x.id" :href="x.href" :aria-current="S.page === x.id ? 'page' : null">{{ x.l }}</a></nav>

<section v-if="S.status === 'error'" class="card state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the {{ S.page === 'list' ? 'subscriptions' : 'plans' }}</h3><button type="button" class="b1" :disabled="S.retrying" @click="retry"><span v-if="S.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ S.retrying ? 'Trying again…' : 'Try again' }}</button></section>

<section v-else-if="S.page === 'list'" key="list" class="card tw" aria-label="Subscriptions">
<div class="tbar">
<div class="tabs" role="group" aria-label="Status"><button v-for="f in filters" :key="f.id" type="button" class="fb" :aria-pressed="S.tab === f.id ? 'true' : 'false'" :disabled="busy || (!f.n && S.tab !== f.id)" @click="S.tab = f.id">{{ f.l }} <span class="fb-n">{{ busy ? '' : f.n }}</span></button></div>
<label class="search"><icon n="search"></icon><span class="sr">Search provider, SUB or PRV</span><input type="search" v-model="S.q" placeholder="Search provider, SUB or PRV" :disabled="busy" @keydown.esc="S.q = ''"><button v-if="S.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label>
</div>
<div v-if="!busy && !rows.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No subscriptions match{{ S.q.trim() ? ' “' + S.q.trim() + '”' : '' }}</h3><p v-if="S.tab !== 'all'">Only {{ STATUS[S.tab].l }} is shown.</p><button type="button" class="b2" @click="clear(true)">{{ S.tab === 'all' ? 'Clear search' : 'Show all' }}</button></div>
<table v-else class="t sbs-t">
<thead><tr><th v-for="h in HEADS" :key="h[0]" scope="col" :aria-sort="S.sort === h[0] ? (S.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: S.sort === h[0]}" :disabled="busy" @click="sort(h[0])">{{ h[1] }}<svg class="ic" :class="{up: S.sort === h[0] && S.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="n in 5" :key="n" class="skr"><th scope="row"><span class="sk" style="width:62%;height:13px"></span><span class="sk" style="width:40%;margin-top:9px"></span></th><td><span class="sk" style="width:48%;height:13px"></span><span class="sk" style="width:74%;margin-top:9px"></span></td><td v-for="k in 5" :key="k"><span class="sk" style="width:64%"></span></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(r, i) in rows" :key="r.id" :style="{'--i': i}">
<th scope="row"><b><hit :t="r.name" :w="w"></hit></b><span class="st"><span class="dot" :style="{background: STATUS[r.st].dot}"></span>{{ STATUS[r.st].l }}</span></th>
<td data-l="Plan"><span class="sbs-v">{{ planOf(r.plan).l }}<template v-if="r.custom"> · <span>custom contract</span></template></span><span class="sub-t mono"><span><hit :t="r.id" :w="w"></hit></span> · <span><hit :t="r.prv" :w="w"></hit></span></span></td>
<td data-l="Billing">{{ r.by }}</td>
<td data-l="Recurring"><b>{{ inr(r.fee) }} / {{ PER[r.by][0] }}</b></td>
<td data-l="Next invoice">{{ fmtDay(r.next) }}</td>
<td data-l="Contract end">{{ fmtDay(r.end) }}</td>
<td data-l="Outstanding"><b v-if="r.due" :class="{bad: r.late}">{{ inr(r.due) }}</b><span v-else class="z"><span aria-hidden="true">—</span><span class="sr">None</span></span><span v-if="r.late" class="sbs-o"><icon n="warn" :size="14"></icon>Overdue · {{ r.late }}</span></td>
</tr>
</transition-group>
</table>
<span class="sr" role="status">{{ busy ? 'Loading subscriptions' : filtered ? rows.length + ' of ' + ROWS.length + ' subscriptions' : '' }}</span>
</section>

<section v-else key="plans" class="sbs-c" aria-label="Plan catalogue" :aria-busy="busy ? 'true' : null">
<div class="pr">
<template v-if="busy"><div v-for="n in 3" :key="n" class="card pr-c"><div class="pr-t"><span class="sk" style="width:38%;height:13px;margin:6px 0"></span></div><span class="sk" style="width:52%;height:22px;margin:18px 0 20px"></span><span class="sk" style="height:58px;border-radius:12px"></span><span v-for="k in 6" :key="k" class="sk" :style="{width: 70 - k * 5 + '%', margin: '14px 0 0'}"></span></div></template>
<article v-for="p in plans" v-else :key="p.id" class="card pr-c" :aria-labelledby="'sbs-' + p.id">
<header class="pr-t"><div class="pr-h"><h2 :id="'sbs-' + p.id">{{ p.l }}</h2><span class="tg" :key="p.ver" :data-fx="S.fresh === p.id ? '' : null"><span class="dot" style="background:#2E9E6A"></span>v{{ p.ver }} · Published</span></div></header>
<p class="pr-p"><b>{{ p.from ? 'From ' : '' }}{{ inr(p.fee) }}</b> a month</p>
<dl class="sbs-p"><div><dt>Quarterly · 5% off</dt><dd>{{ inr(quarter(p.fee)) }}</dd></div><div><dt>Yearly · 10% off</dt><dd>{{ inr(year(p.fee)) }}</dd></div></dl>
<ul class="sbs-f"><li v-for="f in p.feats" :key="f"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{{ f }}</li></ul>
<div class="sbs-b"><span class="by">{{ p.on }} {{ p.on === 1 ? 'provider' : 'providers' }} on this plan</span><button v-if="S.role !== 'viewer'" type="button" class="b2" :id="'sbs-ed-' + p.id" :aria-label="'Edit draft, ' + p.l + ' plan'" @click="edit(p.id)">Edit draft</button></div>
</article>
</div>
<p class="sbs-nb">Published plans apply to new contracts. Existing provider contracts keep their terms unless a change is approved for that provider.</p>
<span class="sr" role="status">{{ busy ? 'Loading plans' : '' }}</span>
</section>

<transition name="pd"><side-drawer v-if="S.drawer" :title="'Edit draft · ' + D.l + ' plan'" :close="shut" :submit="publish">
<p class="pd-p sbs-dl"><span class="tag">Draft</span>The published plan stays live until you publish</p>
<div><label class="lb" for="sbs-fee">Monthly price (₹) <small>illustrative</small></label><input class="f" id="sbs-fee" inputmode="numeric" autocomplete="off" maxlength="11" :disabled="S.drawer.busy" :class="{bad: err}" :aria-invalid="err ? 'true' : null" :aria-describedby="err ? 'sbs-fe' : null" :value="S.drawer.fee" @input="type"><div v-if="err" class="ferr" id="sbs-fe" data-fx>{{ err }}</div></div>
<div class="tw"><table class="sbs-d"><caption class="sr">Prices now and after the change</caption>
<thead><tr><td></td><th scope="col">Now</th><th scope="col">After</th></tr></thead>
<tbody><tr v-for="x in prices" :key="x[0]"><th scope="row">{{ x[0] }}</th><td>{{ inr(x[1]) }}</td><td :class="{new: x[1] !== x[2]}">{{ x[2] ? inr(x[2]) : '—' }}</td></tr></tbody></table></div>
<p class="note"><icon n="info"></icon><span>Applies to new contracts only. {{ D.on === 1 ? '1 existing provider keeps its contracted price until a change is approved.' : D.on + ' existing providers keep their contracted price until a change is approved for each.' }}</span></p>
<template #foot><button type="button" class="lnk" @click="shut">Cancel</button><button type="submit" class="b1" :disabled="!ok || S.drawer.busy"><span v-if="S.drawer.busy" class="spin"></span>{{ S.drawer.busy ? 'Publishing…' : 'Publish v' + (D.ver + 1) }}</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(S.q)), busy = computed(() => S.status === 'loading');
      const found = computed(() => ROWS.filter((r) => hits(r, w.value)));
      const by = {
        name: (a, b) => a.name.localeCompare(b.name), plan: (a, b) => planOf(a.plan).fee - planOf(b.plan).fee || a.id.localeCompare(b.id), by: (a, b) => PER[a.by][1] - PER[b.by][1],
        /* What it comes to a month, so a yearly price compares with a monthly one */
        fee: (a, b) => a.fee / PER[a.by][1] - b.fee / PER[b.by][1],
        next: (a, b) => a.next.localeCompare(b.next), end: (a, b) => a.end.localeCompare(b.end), due: (a, b) => a.due - b.due
      };
      const rows = computed(() => {
        const list = found.value.filter((r) => S.tab === 'all' || r.st === S.tab);
        /* Nothing outstanding stays at the end, whichever way the column runs */
        return S.sort ? list.sort((a, b) => (S.sort === 'due' && !a.due !== !b.due ? (a.due ? -1 : 1) : by[S.sort](a, b) * S.dir || ROWS.indexOf(a) - ROWS.indexOf(b))) : list;
      });
      /* The drawer keeps its plan while it slides away */
      let last = null;
      const D = computed(() => { if (S.drawer) last = planOf(S.drawer.id); return last; });
      const to = computed(() => (S.drawer ? digits(S.drawer.fee) : 0));
      const err = computed(() => (!S.drawer || to.value ? '' : S.drawer.fee ? 'Enter a price above ₹0' : 'Enter the monthly price'));
      const shut = () => { if (!S.drawer || S.drawer.busy) return; const id = S.drawer.id; S.drawer = null; if (S.scenario !== 'default' && S.scenario !== 'published') setUrl('default'); PH.catFocus('#sbs-ed-' + id); };
      return {
        S, D, STATUS, HEADS, PER, ROWS, w, busy, rows, plans, planOf, inr, quarter, year, err, edit, shut, fmtDay: PH.fmtDay,
        PAGES: [{ id: 'list', l: 'Subscriptions', href: '#/subscriptions' }, { id: 'plans', l: 'Plan catalogue', href: '#/subscriptions/plan-catalogue' }],
        filters: computed(() => FILTERS.map((id) => ({ id, l: id === 'all' ? 'All' : STATUS[id].l, n: found.value.filter((r) => id === 'all' || r.st === id).length }))),
        filtered: computed(() => S.tab !== 'all' || w.value.length > 0),
        /* Up, down, then back to the list's own order */
        sort: (k) => { if (S.sort !== k) Object.assign(S, { sort: k, dir: 1 }); else if (S.dir > 0) S.dir = -1; else Object.assign(S, { sort: '', dir: 1 }); },
        clear: (all) => { S.q = ''; if (all === true) S.tab = 'all'; if (S.scenario === 'nomatch') setUrl('default'); PH.catFocus('.sbs .search input'); },
        type: (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 9); S.drawer.fee = v; e.target.value = v; },
        ok: computed(() => !!S.drawer && !err.value && to.value !== D.value.fee),
        prices: computed(() => { const a = D.value.fee, b = to.value; return [['Monthly', a, b], ['Quarterly · 5% off', quarter(a), quarter(b)], ['Yearly · 10% off', year(a), year(b)]]; }),
        publish: () => {
          const d = S.drawer;
          if (!d || d.busy || err.value || to.value === D.value.fee) return;
          const fee = to.value;
          d.busy = true;
          PH.later(PH.delay(800), () => {
            release(d.id, fee);
            d.busy = false;
            S.fresh = d.id;
            shut();
            const p = planOf(d.id);
            PH.toast(p.l + ' v' + p.ver + ' is published.', 'success');
          });
        },
        retry: () => { S.retrying = true; PH.later(PH.delay(900), () => { Object.assign(S, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast(S.page === 'list' ? 'Subscriptions loaded.' : 'Plans loaded.', 'success'); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="S.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ S })
  };

  PH.defineFlow({
    id: 'subscriptions', menu: 'subscriptions', path: 'subscriptions',
    screens: { SubscriptionsScreen },
    title: (r) => (r.step === 'plans' ? 'Plan catalogue · Subscriptions' : 'Subscriptions'),
    parse: (p) => ({ step: p[1] === 'plan-catalogue' ? 'plans' : 'list' }),
    screen: () => 'SubscriptionsScreen',
    key: () => 'subscriptions',
    roleName: () => (S.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r) {
      const asked = SCENARIOS[r.step].some((x) => x.id === r.s);
      if (!S.ready || asked) { apply(r.step, asked ? r.s : 'default', true); return; }
      /* The search, the filter and the order stay while you look at the other page */
      PH.bumpGen();
      Object.assign(S, { page: r.step, scenario: 'default', status: 'ready', retrying: false, drawer: null, fresh: '' });
    },
    scenarios: (r) => SCENARIOS[r.step],
    scenario: () => S.scenario,
    setScenario(s, r) { apply(r.step, s); setUrl(s); },
    restart(r) { apply(r.step, S.scenario); },
    reset() { restore(); Object.assign(S, start(), { ready: false, page: 'list', scenario: 'default', role: 'admin' }); },
    proto: { name: 'Subscriptions', items: [
      { id: 'sub-list', label: 'Subscriptions', hash: () => '#/subscriptions', match: (r) => r.name === 'subscriptions' && r.step === 'list' },
      { id: 'sub-plans', label: 'Plan catalogue', hash: () => '#/subscriptions/plan-catalogue', match: (r) => r.name === 'subscriptions' && r.step === 'plans' }
    ] },
    Controls
  });
})();
