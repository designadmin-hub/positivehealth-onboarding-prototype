/* Platform Settings, under Settings: what has to be in place before PositiveHealth can sell online, in five cards.
   Everything it says comes from the old app's screens. */
(function () {
  const { computed } = Vue;
  const MAIL = '@positivehealth.example';

  /* ---------- State ---------- */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, whatsapp: false });
  const T = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const SCENARIOS = [{ id: 'default', label: '4 of 5 ready' }, { id: 'verified', label: 'WhatsApp verified, 5 of 5' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const setUrl = (s) => { T.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(T, start(), { ready: true, scenario: s, status: 'loading', whatsapp: s === 'verified' });
    if (s !== 'loading') PH.later(PH.delay(first ? 500 : 280), () => { T.status = s === 'error' ? 'error' : 'ready'; });
  };

  /* ---------- The five cards, as the old page lists them ---------- */
  /* How many plans there are, and how many are sold online, follows Plans and Pricing */
  const plans = () => { const all = PH.PRICING.PLANS; return all.length + ' plans · ' + all.filter((p) => p.online).length + ' sold online'; };
  const cards = computed(() => [
    { id: 'company', l: 'Company and tax', ok: true, rows: [
      ['Legal entity', 'PositiveHealth Technologies Pvt Ltd'], ['GSTIN', '24AAKCP4821M1Z6 · Gujarat'], ['PAN', 'AAKCP4821M'],
      ['Registered office', '4th floor, Shivalik Square, Ahmedabad\u00a0380015'], ['SAC code and GST', '998314 · 18%']
    ] },
    { id: 'invoicing', l: 'Invoicing', ok: true, rows: [
      ['Invoice series', 'INV-2026-#### · next 0412'], ['Due terms', 'Self-serve: paid at checkout · Sales: Net 30'],
      ['E-invoicing', 'IRN generated for B2B invoices'], ['Sent from', 'billing' + MAIL]
    ] },
    { id: 'gateway', l: 'Payment gateway', ok: true, rows: [
      ['Provider', 'Payment gateway · demo · UPI, cards, net banking, e-mandate'], ['Mode', 'Live'],
      ['Settlement account', 'Company bank account · demo'], ['Autopay', 'UPI AutoPay and NACH e-mandate']
    ] },
    { id: 'channels', l: 'Email, SMS and WhatsApp', ok: T.whatsapp, rows: [
      ['Email', 'Amazon SES · no-reply' + MAIL + ' · verified'], ['SMS', 'MSG91 · DLT templates approved'],
      ['WhatsApp', 'Gupshup · business ' + (T.whatsapp ? 'verified' : 'verification pending')]
    ] },
    { id: 'plans', l: 'Plans published', ok: true, rows: [['Plans', plans()], ['Public pricing', 'positivehealth.com/pricing']] }
  ]);
  const ready = computed(() => cards.value.filter((c) => c.ok).length);

  const PlatformSettingsScreen = {
    name: 'PlatformSettingsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs },
    template: `
<main class="page cat pst" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Platform Settings</h1>
<crumbs :items="[['Settings'], ['Platform Settings']]"></crumbs>
</div></div>
<section v-if="T.status === 'error'" class="card"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h2>Couldn’t load the settings</h2><button type="button" class="b1" :disabled="T.retrying" @click="retry"><span v-if="T.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ T.retrying ? 'Trying again…' : 'Try again' }}</button></div></section>
<template v-else>
<section class="card pst-r" aria-labelledby="pst-rh" :aria-busy="wait ? 'true' : null">
<div class="pst-rt"><h2 id="pst-rh">Ready to sell</h2>
<span v-if="wait" class="sk" style="width:min(420px,100%);margin:5px 0"></span>
<p v-else>{{ ready === cards.length ? 'Online checkout is on. Sales quotes work already.' : 'Finish the open items to switch on online checkout. Sales quotes work already.' }}</p></div>
<div class="pst-p"><span v-if="wait" class="sk" style="width:84px;margin:5px 0"></span><b v-else>{{ ready }} of {{ cards.length }} ready</b><span class="bar" aria-hidden="true"><i v-if="!wait" :style="{width: ready / cards.length * 100 + '%'}"></i></span></div>
</section>
<div class="pst-w"><div class="pst-g">
<section v-for="c in cards" :key="c.id" class="card pst-c" :class="'pst-' + c.id" :aria-labelledby="'pst-' + c.id">
<div class="pst-h"><h2 :id="'pst-' + c.id" tabindex="-1">{{ c.l }}</h2><span v-if="wait" class="sk" style="width:76px"></span><span v-else class="pl" :class="c.ok ? 'pl-ok' : 'pl-pend'" :key="c.ok">{{ c.ok ? 'Configured' : 'Pending' }}</span></div>
<dl :style="{'--n': c.rows.length}"><div v-for="r in c.rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd><span v-if="wait" class="sk" style="width:62%;margin:5px 0"></span><template v-else><template v-for="(x, i) in parts(r[1])" :key="i"><span class="pst-v">{{ x }}</span>{{ ' ' }}</template></template></dd></div></dl>
<div v-if="!wait && c.id === 'channels' && !T.whatsapp && T.role !== 'viewer'" class="pst-f"><button type="button" class="b2 sm" @click="verify">Mark WhatsApp verified</button></div>
<div v-if="!wait && c.id === 'plans'" class="pst-f"><a class="b2 sm" href="#/pricing">Open plans and pricing</a></div>
</section>
</div></div>
</template>
<span class="sr" role="status">{{ wait ? 'Loading settings' : '' }}</span>
</main>`,
    setup: () => ({
      T, cards, ready,
      /* A long value goes on to the next line at a dot, not in the middle of an email address */
      parts: (v) => v.split(' · ').map((x, i, a) => x + (i < a.length - 1 ? ' ·' : '')),
      wait: computed(() => T.status === 'loading'),
      /* The button goes away once it is pressed, so the focus moves to the card's heading */
      verify: () => { T.whatsapp = true; setUrl('verified'); PH.toast('WhatsApp marked as verified.', 'success'); PH.catFocus('#pst-channels'); },
      retry: () => { T.retrying = true; PH.later(PH.delay(900), () => { Object.assign(T, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast('Settings loaded.', 'success'); }); }
    })
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="T.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ T })
  };

  PH.defineFlow({
    id: 'platform-settings', menu: 'platform-settings', path: 'platform-settings',
    screens: { PlatformSettingsScreen },
    title: () => 'Platform Settings',
    parse: () => ({ step: 'settings' }),
    screen: () => 'PlatformSettingsScreen',
    key: () => 'platform-settings',
    roleName: () => (T.role === 'viewer' ? 'Read-only viewer' : ''),
    /* WhatsApp stays verified when you come back to the page */
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!T.ready || (ok && r.s !== T.scenario)) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => T.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(T.scenario); },
    reset() { Object.assign(T, start(), { role: 'admin' }); },
    proto: { name: 'Settings', items: [{ id: 'platform-settings', label: 'Platform Settings', hash: () => '#/platform-settings', match: (r) => r.name === 'platform-settings' }] },
    Controls
  });
})();
