/* Renewals, under Commercial and Support: which subscriptions are up for renewal, and what happens next with each.
   Everything the page says comes from the old app's screen, except two dates: a subscription renews on the day its
   contract ends under Subscriptions. */
(function () {
  /* ---------- The figures and the subscriptions, as the old screen lists them ---------- */
  const FIGS = [
    ['Due in 90 days', 1, 'Notices go out at 60 days'],
    ['Needs action', 1, 'Changes, failed payments, suspensions'],
    ['Renewed this quarter', 0, 'Collected or paid'],
    ['Not renewing', 0, 'Offboarding and data export']
  ];
  /* quote: the next step waits for the provider's quote, so it leads there */
  const ROWS = [
    { id: 'PRV-10047', name: 'KD Hospitals', plan: 'Quote not paid yet', on: '', st: 'Not active yet', tone: 'pl-grey', next: 'Starts when KD pays its ', quote: true },
    { id: 'PRV-10021', name: 'Clinic Network', plan: 'Starter · monthly', on: 'Tue 2 Feb 2027', st: 'Notice sent', tone: 'pl-pend', next: 'Waiting for the customer · reminder in 7 days' },
    { id: 'PRV-10034', name: 'Heart Institute', plan: 'Professional · yearly', on: 'Thu 17 Aug 2028', st: 'Not due', tone: 'pl-grey', next: '' },
    { id: 'PRV-10029', name: 'Eye Hospital', plan: 'Starter · quarterly', on: 'Tue 8 Jun 2027', st: 'Suspended · read-only', tone: 'pl-bad', next: 'Payment failed · Finance to call' }
  ];
  const HEADS = ['Provider', 'Plan', 'Renews', 'Status', 'Next step'];

  /* ---------- State ---------- */
  const R = Vue.reactive({ ready: false, scenario: 'default', status: 'ready', retrying: false });
  const SCENARIOS = [{ id: 'default', label: 'Four subscriptions' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(R, { ready: true, scenario: s, status: 'loading', retrying: false });
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { R.status = s === 'error' ? 'error' : 'ready'; });
  };
  const setUrl = (s) => { history.replaceState(null, '', location.hash.split('?')[0] + (s ? '?s=' + s : '')); PH.store.route.s = s || null; };

  /* A dash where the old screen has one. It is read out as "None". */
  const Dash = { template: '<span aria-hidden="true">—</span><span class="sr">None</span>' };

  const RenewalsScreen = {
    name: 'RenewalsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, CountUp: PH.CountUp, Dash },
    template: `
<main class="page cat ren" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Renewals</h1>
<crumbs :items="[['Commercial and Support'], ['Renewals']]"></crumbs>
</div></div>
<div v-if="R.status !== 'error'" class="ren-w"><dl class="ren-k">
<div v-for="f in FIGS" :key="f[0]" class="card"><dt>{{ f[0] }}</dt>
<dd class="ren-n"><span v-if="R.status === 'loading'" class="sk" style="width:28px;height:22px"></span><count-up v-else :value="f[1]"></count-up></dd>
<dd class="sub-t">{{ f[2] }}</dd></div>
</dl></div>
<section class="card tw" aria-labelledby="ren-h">
<div class="ren-h"><h2 id="ren-h" tabindex="-1">Subscriptions up for renewal</h2></div>
<div v-if="R.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the renewals</h3><button type="button" class="b1" :disabled="R.retrying" @click="retry"><span v-if="R.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ R.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<table v-else class="t ren-t" aria-labelledby="ren-h">
<thead><tr><th v-for="h in HEADS" :key="h" scope="col">{{ h }}</th></tr></thead>
<tbody v-if="R.status === 'loading'" aria-busy="true"><tr v-for="n in 4" :key="n" class="skr"><th scope="row"><span class="sk" style="width:48%;height:13px"></span><span class="sk" style="width:34%;margin-top:9px"></span></th><td v-for="k in 4" :key="k"><span class="sk" style="width:62%;height:13px"></span></td></tr></tbody>
<tbody v-else>
<tr v-for="r in ROWS" :key="r.id">
<th scope="row"><a href="#/subscriptions" :aria-label="r.name + ', open Subscriptions'">{{ r.name }}</a><span class="mono">{{ r.id }}</span></th>
<td data-l="Plan">{{ r.plan }}</td>
<td data-l="Renews"><template v-if="r.on">{{ r.on }}</template><dash v-else></dash></td>
<td data-l="Status"><span class="pl" :class="r.tone">{{ r.st }}</span></td>
<td data-l="Next step"><template v-if="r.next">{{ r.next }}<a v-if="r.quote" href="#/orders">quote</a></template><dash v-else></dash></td>
</tr>
</tbody>
</table>
<p v-if="R.status === 'ready'" class="ren-f">KD’s subscription starts when it pays quote <a href="#/orders">Q-2026-0147</a>.</p>
<span class="sr" role="status">{{ R.status === 'loading' ? 'Loading renewals' : '' }}</span>
</section>
</main>`,
    setup: () => ({
      R, FIGS, ROWS, HEADS,
      retry: () => { R.retrying = true; PH.later(PH.delay(900), () => { Object.assign(R, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); PH.catFocus('#ren-h'); PH.toast('Renewals loaded.', 'success'); }); }
    })
  };

  PH.defineFlow({
    id: 'renewals', menu: 'renewals', path: 'renewals',
    screens: { RenewalsScreen },
    title: () => 'Renewals',
    parse: () => ({ step: 'list' }),
    screen: () => 'RenewalsScreen',
    key: () => 'renewals',
    roleName: () => '',
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!R.ready || ok) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => R.scenario,
    setScenario(s) { apply(s); setUrl(s === 'default' ? '' : s); },
    restart() { apply(R.scenario); },
    reset() { Object.assign(R, { ready: false, scenario: 'default', status: 'ready', retrying: false }); },
    proto: { name: 'Renewals', items: [{ id: 'renewals', label: 'Renewals', hash: () => '#/renewals', match: (r) => r.name === 'renewals' }] },
    Controls: { render: () => null }
  });
})();
