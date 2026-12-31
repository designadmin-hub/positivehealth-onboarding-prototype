/* Plans and Pricing, under Commercial and Support: the three plans, the drawer that edits one, and the add-ons.
   Everything it says comes from the old app's screens. The module overview and Subscriptions read the plans from here. */
(function () {
  const inr = PH.inr;

  /* ---------- The plans, as the old page lists them ---------- */
  /* An empty users, extra or fac is agreed in each contract. setup 0 is quoted. from puts “From” before the price. */
  const START = [
    { id: 'starter', l: 'Starter', who: 'Physio and rehab clinics', ver: 3, online: true, fee: 45000, users: 25, extra: 1500, fac: 1, setup: 150000 },
    { id: 'professional', l: 'Professional', who: 'Rehab centres and mid-size hospitals', ver: 3, online: true, fee: 125000, users: 100, extra: 1200, fac: 5, setup: 400000 },
    { id: 'enterprise', l: 'Enterprise', who: 'Hospitals and hospital groups', ver: 2, online: false, from: true, contract: true, fee: 300000, users: '', extra: '', fac: '', setup: 0 }
  ];
  const SOLD = [{ v: true, l: 'Online and sales' }, { v: false, l: 'Sales only' }];
  const soldAs = (p) => SOLD.find((x) => x.v === p.online).l;
  const orContract = (v) => (v === '' ? 'Per contract' : v.toLocaleString('en-IN'));

  const S = Vue.reactive({ ready: false, scenario: 'default', status: 'ready', retrying: false, plans: PH.clone(START), drawer: null, e: {} });

  /* What the page and the module overview show for a plan */
  const shown = Vue.computed(() => S.plans.map((p) => ({
    id: p.id, l: p.l, who: p.who, ver: 'v' + p.ver, online: p.online, price: (p.from ? 'From ' : '') + inr(p.fee), was: p.was ? 'v' + p.was : '',
    rows: [
      ['Users', orContract(p.users), p.extra === '' ? '' : inr(p.extra) + ' per extra'],
      ['Facilities', orContract(p.fac)],
      ['Setup', p.setup ? inr(p.setup) : 'Quoted', p.setup && p.online ? 'Waived online' : ''],
      ['Sold', soldAs(p)]
    ]
  })));
  const addons = Vue.computed(() => [
    ['Extra staff user', S.plans.filter((p) => p.extra !== '').map((p) => p.l + ' ' + inr(p.extra)).join(' · ') + ' a month'],
    ['Extra facility', inr(15000) + ' a month'], ['Patient engagement app', 'Included in all plans'],
    ['Branded patient app', inr(250000) + ' one-time + ' + inr(20000) + ' a month'], ['Dedicated deployment', 'Quoted per contract']
  ]);
  const planOf = (id) => S.plans.find((p) => p.id === id);
  /* The plan's next version, with what changed in it */
  const release = (p, to) => Object.assign(p, to, { was: p.ver, ver: p.ver + 1 });
  /* MODULE is what one more module costs a month, from the old module overview.
     publish and restore are for Subscriptions, where a plan's price can change too. */
  PH.PRICING = {
    get PLANS() { return shown.value; }, get ADDONS() { return addons.value; }, MODULE: 25000,
    publish(id, fee) { release(planOf(id), { fee }); Object.assign(S, { ready: true, scenario: 'published', status: 'ready' }); },
    restore() { S.plans = PH.clone(START); if (S.scenario === 'published') S.scenario = 'default'; }
  };

  /* ---------- Editing a plan ---------- */
  const edit = (id) => { const p = planOf(id); S.e = {}; S.drawer = { id, l: p.l, ver: p.ver, contract: !!p.contract, fee: String(p.fee), users: String(p.users), extra: String(p.extra), online: p.online }; };
  const publish = () => {
    const d = S.drawer, val = (v) => (v === '' ? '' : Number(v));
    release(planOf(d.id), { fee: val(d.fee), users: val(d.users), extra: val(d.extra), online: d.online });
  };
  const wrong = (d) => {
    const e = {};
    if (!Number(d.fee)) e.fee = 'Enter the price a month.';
    /* A plan sold by contract can leave these two to the contract */
    if (d.users === '' ? !d.contract : !Number(d.users)) e.users = 'Enter the number of staff users.';
    if (d.extra === '' && !d.contract) e.extra = 'Enter the price per extra user.';
    return e;
  };

  /* ---------- Scenarios ---------- */
  const SCENARIOS = [{ id: 'default', label: 'The page' }, { id: 'edit', label: 'Editing a plan' }, { id: 'missing', label: 'Editing, details missing' }, { id: 'published', label: 'New version published' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const setUrl = (s) => { S.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(S, { ready: true, scenario: s, status: 'loading', retrying: false, plans: PH.clone(START), drawer: null, e: {} });
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 500 : 280), () => {
      S.status = s === 'error' ? 'error' : 'ready';
      if (s === 'edit' || s === 'missing' || s === 'published') edit('starter');
      if (s === 'missing') { S.drawer.fee = ''; S.e = wrong(S.drawer); }
      if (s === 'published') { publish(); S.drawer = null; }
    });
  };

  const PricingScreen = {
    name: 'PricingScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, Seg: PH.Seg, SideDrawer: PH.SideDrawer },
    template: `
<main class="page cat prc" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Plans and Pricing</h1>
<crumbs :items="[['Commercial and Support'], ['Plans and Pricing']]"></crumbs>
</div></div>
<section v-if="S.status === 'error'" class="card"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the plans</h3><button type="button" class="b1" :disabled="S.retrying" @click="retry"><span v-if="S.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ S.retrying ? 'Trying again…' : 'Try again' }}</button></div></section>
<template v-else>
<div class="prc-w"><section v-if="S.status === 'loading'" class="pr" aria-label="Plans" aria-busy="true">
<div v-for="n in 3" :key="n" class="card pr-c"><div class="pr-t"><span class="sk" style="width:42%;height:14px;margin:9px 0"></span><span class="sk" style="width:66%;margin:4px 0"></span></div><span class="sk" style="width:50%;height:24px;margin:19px 0"></span><div class="prc-sk"><span v-for="k in 4" :key="k" class="sk" style="width:78%"></span></div></div>
</section>
<section v-else class="pr" aria-label="Plans">
<article v-for="p in plans" :key="p.id" class="card pr-c" :aria-labelledby="'p-' + p.id">
<header class="pr-t"><div class="pr-h"><h2 :id="'p-' + p.id">{{ p.l }}</h2><span class="tag">{{ p.ver }}</span><button v-if="can.edit()" type="button" class="b2 sm" :id="'ed-' + p.id" :aria-label="'Edit plan, ' + p.l" @click="edit(p.id)">Edit plan</button></div>
<p class="sub-t">{{ p.who }}</p></header>
<p class="pr-p"><b>{{ p.price }}</b> a month</p>
<dl><div v-for="r in p.rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd><span><span v-if="r[0] === 'Sold'" class="dot" :style="{background: p.online ? '#2E9E6A' : '#4650C6'}"></span>{{ r[1] }}</span><span v-if="r[2]" class="sub-t">{{ r[2] }}</span></dd></div></dl>
<p v-if="p.was" class="prc-n" data-fx>Current customers stay on {{ p.was }} until renewal</p>
</article></section></div>
<section class="card pr-a" aria-labelledby="ad-h"><div class="blk-h pr-t"><h2 id="ad-h">Add-ons</h2><span class="by">Prices exclude GST</span></div>
<dl class="kv wide-k"><div v-for="x in addons" :key="x[0]"><dt>{{ x[0] }}</dt><dd><span v-if="S.status === 'loading'" class="sk" style="width:46%;margin:5px 0"></span><template v-else>{{ x[1] }}</template></dd></div></dl></section>
</template>
<span class="sr" role="status">{{ S.status === 'loading' ? 'Loading plans' : '' }}</span>
<transition name="pd"><side-drawer v-if="d" :title="'Edit plan, ' + d.l" :close="close" :submit="save">
<div v-for="f in FIELDS" :key="f.k"><label class="lb" :for="'prc-' + f.k">{{ f.l }}</label>
<input class="f" :id="'prc-' + f.k" inputmode="numeric" autocomplete="off" :placeholder="d.contract && f.k !== 'fee' ? 'Per contract' : null" :class="{bad: S.e[f.k]}" :aria-invalid="S.e[f.k] ? 'true' : null" :aria-describedby="S.e[f.k] ? 'prc-e-' + f.k : null" :value="d[f.k]" @input="type(f, $event)" />
<div v-if="S.e[f.k]" class="ferr" :id="'prc-e-' + f.k" data-fx>{{ S.e[f.k] }}</div></div>
<div><span class="lb" aria-hidden="true">Sold</span><seg v-model="d.online" label="Sold" :options="SOLD"></seg></div>
<p class="prc-v">Publishing creates v{{ d.ver + 1 }} · current customers stay on v{{ d.ver }} until renewal</p>
<template #foot><span class="pd-acts"><button type="button" class="b2" @click="close">Cancel</button><button type="submit" class="b1">Publish</button></span></template>
</side-drawer></transition>
</main>`,
    setup() {
      const shut = (to) => { const id = S.drawer && S.drawer.id; Object.assign(S, { drawer: null, e: {} }); setUrl(to); PH.catFocus('#ed-' + id); };
      return {
        S, SOLD, plans: shown, addons, can: PH.catCan, edit, d: Vue.computed(() => S.drawer),
        FIELDS: [{ k: 'fee', l: 'Price a month (₹)', max: 8 }, { k: 'users', l: 'Staff users included', max: 5 }, { k: 'extra', l: 'Price per extra user a month (₹)', max: 6 }],
        type: (f, ev) => { const v = ev.target.value.replace(/[^0-9]/g, '').slice(0, f.max); ev.target.value = v; S.drawer[f.k] = v; delete S.e[f.k]; },
        close: () => shut(S.plans.some((p) => p.was) ? 'published' : 'default'),
        save: () => {
          S.e = wrong(S.drawer);
          const first = ['fee', 'users', 'extra'].find((k) => S.e[k]);
          if (first) { PH.catFocus('#prc-' + first); return; }
          const d = S.drawer;
          publish();
          shut('published');
          PH.toast(d.l + ' v' + (d.ver + 1) + ' published.', 'success');
        },
        retry: () => { S.retrying = true; PH.later(PH.delay(900), () => { Object.assign(S, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast('Plans loaded.', 'success'); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="C.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ C: PH.CAT.C })
  };

  PH.defineFlow({
    id: 'pricing', menu: 'plans-and-pricing', path: 'pricing',
    screens: { PricingScreen },
    title: () => 'Plans and Pricing',
    parse: () => ({ step: 'plans' }),
    screen: () => 'PricingScreen',
    key: () => 'pricing',
    roleName: () => (PH.CAT.C.role === 'viewer' ? 'Read-only viewer' : ''),
    /* A plan published earlier is still there when you come back to the page */
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!S.ready || (ok && r.s !== S.scenario)) apply(ok ? r.s : 'default', true); else { S.drawer = null; S.e = {}; } },
    scenarios: () => SCENARIOS,
    scenario: () => S.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(S.scenario); },
    reset() { Object.assign(S, { ready: false, scenario: 'default', status: 'ready', retrying: false, plans: PH.clone(START), drawer: null, e: {} }); },
    proto: { name: 'Commercial and Support', items: [{ id: 'pricing', label: 'Plans and Pricing', hash: () => '#/pricing', match: (r) => r.name === 'pricing' }] },
    Controls
  });
})();
