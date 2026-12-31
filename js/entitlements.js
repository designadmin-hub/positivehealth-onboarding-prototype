/* Module Entitlements: which provider has which module, how much it is used, and whether it is on.
   Everything the page says comes from the old app's screen. */
(function () {
  const { computed } = Vue;

  /* ---------- The providers and their modules, as the old screen lists them ---------- */
  /* lock says why the switch can't be changed. used is what the Usage column sorts by. */
  const ROWS = [
    { id: 'eye', name: 'Eye Hospital', plan: 'Starter · Quarterly', module: 'Rehabilitation', since: '2025-10-02', used: 0, usage: '0 active users', rest: 'provider suspended', last: 'Last used 17 days ago', lock: 'Paused' },
    { id: 'kd', name: 'KD Hospitals', plan: 'Enterprise', module: 'Rehabilitation', since: '2026-11-14', used: 1, usage: '1 of 250 staff users', rest: '1 facility', last: 'Set up in progress' },
    { id: 'clinic', name: 'Clinic Network', plan: 'Starter · Monthly', module: 'Rehabilitation', since: '2026-04-06', used: 21, usage: '21 of 25 staff users', rest: '3 facilities', last: 'Last used today, 08:35', lock: 'Contract' },
    { id: 'metro', name: 'Metro Physio Clinics', plan: 'Professional · Yearly', module: 'Rehabilitation', since: '2026-08-03', used: 36, usage: '36 of 50 staff users', rest: '6 facilities', last: 'Last used today, 09:02', lock: 'Contract' },
    { id: 'heart', name: 'Heart Institute', plan: 'Professional · Yearly', module: 'Rehabilitation', since: '2026-01-14', used: 58, usage: '58 of 100 staff users', rest: '1 facility', last: 'Last used today, 08:50', lock: 'Contract' }
  ];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const since = (d) => 'Since ' + DAYS[new Date(d + 'T00:00:00').getDay()] + ' ' + PH.fmtDay(d);

  /* ---------- State ---------- */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, sort: 'usage', dir: 1, off: {} });
  const E = PH.store.ent = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const SCENARIOS = [{ id: 'default', label: 'Five providers' }, { id: 'off', label: 'A module switched off' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(E, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'off') E.off = { kd: true };
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { E.status = s === 'error' ? 'error' : 'ready'; });
  };
  const setUrl = (s) => { history.replaceState(null, '', location.hash.split('?')[0] + (s ? '?s=' + s : '')); PH.store.route.s = s || null; };
  /* A paused module sorts between on and off */
  const rank = (r) => (E.off[r.id] ? 2 : r.lock === 'Paused' ? 1 : 0);

  const EntitlementsScreen = {
    name: 'EntitlementsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip },
    template: `
<main class="page cat ent" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Module Entitlements</h1>
<crumbs :items="[['Products'], ['Module Entitlements']]"></crumbs>
</div></div>
<section v-if="E.status !== 'error'" class="card" aria-labelledby="en-h">
<div class="en-h"><h2 id="en-h">Providers added by <span>PositiveHealth <span v-if="E.status === 'ready'" class="fb-n">0</span></span></h2><info-tip about="module entitlements" text="Core modules come with every plan. The others follow each provider’s Plan and modules."></info-tip></div>
<div v-if="E.status === 'loading'" class="en-0"><span class="sk" style="width:240px;margin:5px 0"></span></div>
<div v-else class="en-0"><b>None yet</b><p>Add one in <a href="#/onboarding">Provider Onboarding</a>. It shows here once it has a plan.</p></div>
</section>
<section class="card tw" aria-label="Modules by provider">
<div v-if="E.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the entitlements</h3><button type="button" class="b1" :disabled="E.retrying" @click="retry"><span v-if="E.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ E.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<table v-else class="t en-t">
<thead><tr><th v-for="h in heads" :key="h.k" scope="col" :aria-sort="E.sort === h.k ? (E.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: E.sort === h.k}" @click="sort(h.k)">{{ h.l }}<svg class="ic" :class="{up: E.sort === h.k && E.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></th></tr></thead>
<tbody v-if="E.status === 'loading'" aria-busy="true"><tr v-for="n in 5" :key="n" class="skr"><th scope="row"><span class="sk" style="width:46%;height:13px"></span><span class="sk" style="width:32%;margin-top:9px"></span></th><td v-for="k in 2" :key="k"><span class="sk" style="width:58%;height:13px"></span><span class="sk" style="width:42%;margin-top:9px"></span></td><td><span class="sk" style="width:36px;height:20px;margin-left:auto;border-radius:10px"></span></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(r, i) in rows" :key="r.id" :style="{'--i': i}">
<th scope="row"><b>{{ r.name }}</b><span class="sub-t">{{ r.plan }}</span></th>
<td data-l="Module"><span class="en-m">{{ r.module }}</span><span class="sub-t">{{ since(r.since) }}</span></td>
<td data-l="Usage"><span class="en-m" :class="{amb: r.lock === 'Paused'}">{{ r.usage }} · <span>{{ r.rest }}</span></span><span class="sub-t">{{ r.last }}</span></td>
<td><div class="en-s"><span v-if="r.lock" class="pl pl-grey" :id="'lk-' + r.id"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>{{ r.lock }}</span>
<label class="tog" :class="{held: r.lock, wait: r.lock === 'Paused'}"><input type="checkbox" role="switch" :checked="!E.off[r.id]" :disabled="!!r.lock || E.role === 'viewer'" :aria-label="r.module + ', ' + r.name" :aria-describedby="r.lock ? 'lk-' + r.id : null" @change="turn(r, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span></label></div></td>
</tr>
</transition-group>
</table>
<span class="sr" role="status">{{ E.status === 'loading' ? 'Loading entitlements' : '' }}</span>
</section>
</main>`,
    setup() {
      const by = { name: (a, b) => a.name.localeCompare(b.name), module: (a, b) => a.module.localeCompare(b.module) || a.since.localeCompare(b.since), usage: (a, b) => a.used - b.used, on: (a, b) => rank(a) - rank(b) };
      return {
        E, since,
        heads: [{ l: 'Provider and plan', k: 'name' }, { l: 'Module', k: 'module' }, { l: 'Usage', k: 'usage' }, { l: 'Enabled', k: 'on' }],
        rows: computed(() => ROWS.slice().sort((a, b) => by[E.sort](a, b) * E.dir || a.used - b.used)),
        sort: (k) => { if (E.sort === k) E.dir = -E.dir; else Object.assign(E, { sort: k, dir: 1 }); },
        turn: (r, on) => { E.off = Object.assign({}, E.off, { [r.id]: !on }); },
        retry: () => { E.retrying = true; PH.later(PH.delay(900), () => { Object.assign(E, { retrying: false, status: 'ready', scenario: 'default' }); setUrl(''); PH.toast('Entitlements loaded.', 'success'); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="E.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ E })
  };

  PH.defineFlow({
    id: 'entitlements', menu: 'module-entitlements', path: 'entitlements',
    screens: { EntitlementsScreen },
    title: () => 'Module Entitlements',
    parse: () => ({ step: 'list' }),
    screen: () => 'EntitlementsScreen',
    key: () => 'entitlements',
    roleName: () => (E.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!E.ready || ok) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => E.scenario,
    setScenario(s) { apply(s); setUrl(s === 'default' ? '' : s); },
    restart() { apply(E.scenario); },
    reset() { Object.assign(E, start(), { role: 'admin' }); },
    proto: { name: 'Module Entitlements', items: [{ id: 'ent-list', label: 'Module Entitlements', hash: () => '#/entitlements', match: (r) => r.name === 'entitlements' }] },
    Controls
  });
})();
