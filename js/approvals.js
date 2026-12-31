/* Approvals, under Overview: what waits for your decision, what you raised yourself, and what has been decided.
   Everything the page says comes from the old app's screen. */
(function () {
  const { computed } = Vue;
  const OTHER = 'Harish Nambiar';

  /* ---------- The requests, as the old screen lists them ---------- */
  /* who: whose request it is. from and to: what changes. what: the rest of that line. why: the reason, in the two parts it is written in. k names the change in the drawer. */
  const NEEDS = [
    { id: 'bank', t: 'Change invoice bank account', who: 'KD Hospitals', k: 'Bank account', from: 'HDFC ••4417', to: 'ICICI ••0921', why: ['Bank changed after treasury move', 'single hospital administrator, so PositiveHealth approves'], by: 'Vishwas Karulkar', at: 'Sat 14 Nov 2026, 08:05' },
    { id: 'support', t: 'Support access · 24 hours', who: 'Heart Institute', k: 'Ticket', what: 'ticket SR-2317', val: 'SR-2317', why: ['billing export failing for the finance team', 'read-only access'], by: OTHER, at: 'Sat 14 Nov 2026, 08:40' },
    { id: 'seats', t: 'Seats above contract', who: 'Clinic Network', k: 'Staff users', from: '25', to: '35 staff users until renewal', val: '35 until renewal', why: ['new satellite clinic opening Wed 18 Nov 2026', 'billed pro rata'], by: OTHER, at: 'Sat 14 Nov 2026, 11:05' }
  ];
  const MINE = [
    { id: 'restore', t: 'Restore deleted records', who: 'Heart Institute', what: '3 patient records', why: ['deleted by mistake on Thu 12 Nov 2026', 'hospital request letter attached'], by: PH.ME, at: 'Fri 13 Nov 2026, 16:30', wait: OTHER },
    { id: 'super', t: 'Add Super Admin', who: 'Meera Iyer', what: 'PositiveHealth Compliance', why: ['compliance lead joining the on-call rota'], by: PH.ME, at: 'Thu 12 Nov 2026, 09:50', wait: OTHER }
  ];
  const HISTORY = [
    { id: 'h-admin', t: 'Replace hospital administrator', who: 'Eye Hospital', from: 'Dr Kavya Iyer', to: 'Dr Rohit Pai', by: OTHER, at: 'Thu 5 Nov 2026, 11:20', ok: true, dec: PH.ME },
    { id: 'h-seats', t: 'Seats above contract', who: 'Heart Institute', from: '100', to: '150 staff users', by: PH.ME, at: 'Fri 30 Oct 2026, 16:45', ok: true, dec: OTHER },
    { id: 'h-support', t: 'Support access · 48 hours', who: 'Clinic Network', what: 'ticket SR-2291', by: OTHER, at: 'Mon 26 Oct 2026, 09:05', ok: false, dec: PH.ME }
  ];

  /* ---------- State ---------- */
  /* done: what you decided, the latest first. The three lists and their counts follow from it. */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, done: [], reminded: {}, open: null, fresh: '' });
  const A = Vue.reactive(start());
  const needs = computed(() => NEEDS.filter((r) => !A.done.some((x) => x.id === r.id)));
  const history = computed(() => A.done.map((x) => Object.assign({}, NEEDS.find((r) => r.id === x.id), { ok: x.ok, dec: PH.ME })).concat(HISTORY));

  const SCENARIOS = [{ id: 'default', label: 'Three to approve' }, { id: 'open', label: 'A request open' }, { id: 'approved', label: 'One approved' }, { id: 'none', label: 'Nothing left to approve' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(A, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'approved') A.done = [{ id: 'bank', ok: true }];
    if (s === 'none') A.done = NEEDS.map((r) => ({ id: r.id, ok: true })).reverse();
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { A.status = s === 'error' ? 'error' : 'ready'; if (s === 'open') A.open = 'bank'; });
  };
  /* Once something is pressed, the page is no longer the scenario that was picked */
  const moved = () => { if (A.scenario !== 'default') { A.scenario = 'default'; PH.catUrl(''); } };

  /* What a request is about: whose it is, then what changes */
  const Line = {
    props: { r: Object },
    template: '<p class="apv-d">{{ r.who }}&nbsp;· <template v-if="r.from">{{ r.from }}&nbsp;<span aria-hidden="true">→</span><span class="sr">to</span> {{ r.to }}</template><template v-else>{{ r.what }}</template></p>'
  };

  const ApprovalsScreen = {
    name: 'ApprovalsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, ReqLine: Line },
    template: `
<main class="page cat apv" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Approvals</h1>
<crumbs :items="[['Overview'], ['Approvals']]"></crumbs>
</div></div>
<span class="sr" role="status">{{ A.status === 'loading' ? 'Loading approvals' : '' }}</span>

<section v-if="A.status === 'error'" class="card" aria-label="Approvals"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the approvals</h3><button type="button" class="b1" :disabled="A.retrying" @click="retry"><span v-if="A.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ A.retrying ? 'Trying again…' : 'Try again' }}</button></div></section>

<template v-else>
<section v-for="g in groups" :key="g.id" class="card tw" :aria-labelledby="'apv-' + g.id">
<div class="apv-h"><h2 :id="'apv-' + g.id" tabindex="-1">{{ g.h }} <span v-if="A.status === 'ready'" class="apv-n" :class="{hot: g.id === 'needs' && g.rows.length}">{{ g.rows.length }}</span></h2><info-tip v-if="g.tip" about="requests that need your approval" :text="g.tip"></info-tip></div>
<ul v-if="A.status === 'loading'" class="apv-l" aria-busy="true"><li v-for="n in g.sk" :key="n" class="apv-r"><div class="apv-m"><span class="sk" style="width:38%;height:13px;margin:4px 0"></span><span class="sk" style="width:58%;margin:9px 0 5px"></span></div><div class="apv-by"><span class="sk" style="width:80%;margin:5px 0"></span><span class="sk" style="width:62%;margin:9px 0 4px"></span></div><div class="apv-x"><span class="sk" style="width:120px;height:30px;border-radius:8px"></span></div></li></ul>
<p v-else-if="!g.rows.length" class="apv-0">Nothing needs your approval.</p>
<transition-group v-else tag="ul" name="row" class="apv-l" @leave="(el, done) => done()">
<li v-for="r in g.rows" :key="r.id" class="apv-r" :class="{fresh: A.fresh === r.id}">
<div class="apv-m"><h3>{{ r.t }}</h3><req-line :r="r"></req-line><p v-if="r.why && g.id !== 'history'" class="sub-t">Reason: {{ r.why[0] }}<template v-if="r.why[1]">&nbsp;· <span class="apv-w">{{ r.why[1] }}</span></template></p></div>
<p class="apv-by"><span>Raised by <b>{{ r.by }}</b></span><span class="sub-t">{{ r.at }}</span></p>
<div v-if="g.id === 'needs'" class="apv-x">
<button type="button" class="b2 sm" :id="'apv-o-' + r.id" :aria-label="'Open ' + name(r)" @click="open(r)">Open</button>
<button type="button" class="b2 sm apv-no" :aria-label="'Reject ' + name(r)" @click="decide(r, false)">Reject</button>
<button type="button" class="b1 sm" :aria-label="'Approve ' + name(r)" @click="decide(r, true)">Approve</button></div>
<div v-else-if="g.id === 'mine'" class="apv-x"><span class="pl pl-pend">Waiting for {{ r.wait }}</span>
<button type="button" class="b2 sm apv-re" :class="{sent: A.reminded[r.id]}" :aria-disabled="A.reminded[r.id] ? 'true' : null" :aria-label="(A.reminded[r.id] ? 'Reminded ' : 'Remind ') + r.wait + ' about ' + name(r)" @click="remind(r)">{{ A.reminded[r.id] ? 'Reminded' : 'Remind' }}</button></div>
<div v-else class="apv-x"><span class="pl" :class="r.ok ? 'pl-ok' : 'pl-bad'">{{ r.ok ? 'Approved' : 'Rejected' }} by {{ r.dec }}</span></div>
</li>
</transition-group>
</section>
</template>

<transition name="pd"><side-drawer v-if="one" :title="one.t" :close="close" :submit="close">
<dl class="kv bx apv-kv"><div><dt>Provider</dt><dd>{{ one.who }}</dd></div>
<div><dt>{{ one.k }}</dt><dd><template v-if="one.from">{{ one.from }}&nbsp;<span aria-hidden="true">→</span><span class="sr">to</span>&nbsp;</template>{{ one.val || one.to }}</dd></div>
<div><dt>Reason</dt><dd>{{ reason(one.why) }}</dd></div>
<div><dt>Raised by</dt><dd>{{ one.by }}</dd></div>
<div><dt>Raised on</dt><dd>{{ one.at }}</dd></div></dl>
<template #foot><span class="pd-acts"><button type="button" class="b2 apv-no" @click="decide(one, false)">Reject</button><button type="button" class="b1" @click="decide(one, true)">Approve</button></span></template>
</side-drawer></transition>
</main>`,
    setup() {
      return {
        A,
        one: computed(() => NEEDS.find((r) => r.id === A.open) || null),
        groups: computed(() => [
          { id: 'needs', h: 'Needs your approval', rows: needs.value, sk: 3, tip: 'Requests that wait for your decision. Once you approve or reject one, it moves to History.' },
          { id: 'mine', h: 'Raised by you', rows: MINE, sk: 2 },
          { id: 'history', h: 'History', rows: history.value, sk: 3 }
        ]),
        name: (r) => r.t + ', ' + r.who,
        reason: ([a, b]) => a.charAt(0).toUpperCase() + a.slice(1) + '\u00a0· ' + b,
        open: (r) => { A.open = r.id; },
        close: () => { const id = A.open; A.open = null; if (A.scenario === 'open') moved(); PH.catFocus('#apv-o-' + id); },
        decide(r, ok) {
          A.open = null;
          moved();
          A.done = [{ id: r.id, ok }].concat(A.done);
          A.fresh = r.id;
          PH.catFocus('#apv-needs');
          PH.toast(r.t + (ok ? ' approved.' : ' rejected.'), 'success', { label: 'Undo', run: () => { A.done = A.done.filter((x) => x.id !== r.id); A.fresh = ''; PH.catFocus('#apv-o-' + r.id); } });
        },
        remind(r) {
          if (A.reminded[r.id]) return;
          A.reminded = Object.assign({}, A.reminded, { [r.id]: true });
          PH.toast('Reminder sent to ' + r.wait + '.', 'success');
        },
        retry: () => { A.retrying = true; PH.later(PH.delay(900), () => { Object.assign(A, { retrying: false, status: 'ready' }); moved(); PH.catFocus('#apv-needs'); PH.toast('Approvals loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'approvals', menu: 'approvals', path: 'approvals',
    screens: { ApprovalsScreen },
    title: () => 'Approvals',
    parse: () => ({ step: 'list' }),
    screen: () => 'ApprovalsScreen',
    key: () => 'approvals',
    roleName: () => '',
    badge: () => needs.value.length,
    /* What you decided is still there when you come back to the page */
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); A.open = null; A.fresh = ''; if (!A.ready || ok) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => A.scenario,
    setScenario(s) { apply(s); PH.catUrl(s === 'default' ? '' : s); },
    restart() { apply(A.scenario); },
    reset() { Object.assign(A, start()); },
    proto: { name: 'Approvals', items: [{ id: 'approvals', label: 'Approvals', hash: () => '#/approvals', match: (r) => r.name === 'approvals' }] },
    Controls: { render: () => null }
  });
})();
