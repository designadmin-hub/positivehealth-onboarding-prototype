/* Plans and Pricing, under Commercial and Support: the three plans and the add-ons. The module overview reads the plans from here. */
(function () {
  const { computed } = Vue;
  const inr = PH.inr;

  const PLANS = [
    { id: 'starter', l: 'Starter', who: 'Physio and rehab clinics', ver: 'v3', online: true, price: inr(45000), rows: [['Users', '25', inr(1500) + ' per extra'], ['Facilities', '1'], ['Setup', inr(150000), 'Waived online']] },
    { id: 'professional', l: 'Professional', who: 'Rehab centres and mid-size hospitals', ver: 'v3', online: true, price: inr(125000), rows: [['Users', '100', inr(1200) + ' per extra'], ['Facilities', '5'], ['Setup', inr(400000), 'Waived online']] },
    { id: 'enterprise', l: 'Enterprise', who: 'Hospitals and hospital groups', ver: 'v2', online: false, price: 'From ' + inr(300000), rows: [['Users', 'Per contract'], ['Facilities', 'Per contract'], ['Setup', 'Quoted']] }
  ];
  const ADDONS = [
    ['Extra staff user', 'Starter ' + inr(1500) + ', Professional ' + inr(1200) + ' a month'], ['Extra facility', inr(15000) + ' a month'], ['Patient engagement app', 'Included in all plans'],
    ['Branded patient app', inr(250000) + ' one-time + ' + inr(20000) + ' a month'], ['Dedicated deployment', 'Quoted per contract']
  ];
  /* MODULE is what one more module costs a month, from the old module overview */
  PH.PRICING = { PLANS, ADDONS, MODULE: 25000 };

  const S = Vue.reactive({ drawer: null });
  const PricingScreen = {
    name: 'PricingScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer },
    template: `
<main class="page cat" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Plans and Pricing</h1>
<crumbs :items="[['Commercial and Support'], ['Plans and Pricing']]"></crumbs>
</div></div>
<section class="pr" aria-label="Plans">
<article v-for="p in PLANS" :key="p.id" class="card pr-c" :aria-labelledby="'p-' + p.id">
<header class="pr-t"><div class="pr-h"><h2 :id="'p-' + p.id">{{ p.l }}</h2><span class="tag">{{ p.ver }}</span><span class="tg"><span class="dot" :style="{background: p.online ? '#2E9E6A' : '#4650C6'}"></span>{{ p.online ? 'Online and sales' : 'Sales only' }}</span></div>
<p class="sub-t">{{ p.who }}</p></header>
<p class="pr-p"><b>{{ p.price }}</b> a month</p>
<dl><div v-for="r in p.rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}<span v-if="r[2]" class="sub-t">{{ r[2] }}</span></dd></div></dl>
<button v-if="can.edit()" type="button" class="b2" :id="'ed-' + p.id" :aria-label="'Edit plan, ' + p.l" @click="S.drawer = p">Edit plan</button>
</article></section>
<section class="card pr-a" aria-labelledby="ad-h"><div class="blk-h pr-t"><h2 id="ad-h">Add-ons</h2><span class="by">Prices exclude GST</span></div>
<dl class="kv wide-k"><div v-for="x in ADDONS" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<transition name="pd"><side-drawer v-if="S.drawer" :title="'Edit plan, ' + S.drawer.l" :close="close" :submit="close">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ S.drawer.l }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="close">Close</button></template>
</side-drawer></transition>
</main>`,
    setup: () => ({ PLANS, ADDONS, S, can: PH.catCan, close: () => { const id = S.drawer && S.drawer.id; S.drawer = null; PH.catFocus('#ed-' + id); } })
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
    enter() { S.drawer = null; },
    scenarios: () => [{ id: 'default', label: 'Plans and Pricing' }],
    scenario: () => 'default',
    setScenario() { S.drawer = null; },
    restart() { S.drawer = null; },
    reset() { S.drawer = null; },
    proto: { name: 'Commercial and Support', items: [{ id: 'pricing', label: 'Plans and Pricing', hash: () => '#/pricing', match: (r) => r.name === 'pricing' }] },
    Controls
  });
})();
