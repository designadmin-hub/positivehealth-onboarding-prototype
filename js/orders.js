/* Orders and Quotes, under Commercial and Support: online checkouts and sales quotes in one list, and the drawer that writes a quote.
   Everything the page says comes from the old app's screens. */
(function () {
  const { computed } = Vue, inr = PH.inr;
  const ONLINE = 'Online checkout', SALES = 'Sales quote';

  /* ---------- The orders and quotes, as the old screen lists them ---------- */
  /* An order that is paid keeps its amount. A quote that isn't works it out from its own values. by: who wrote the draft. on: when it was sent or paid. */
  const ROWS = [
    { id: 'Q-2026-0147', ch: SALES, st: 'draft', by: 'Kavya Iyer', on: '', who: 'KD Hospitals', plan: 'Enterprise', users: '250', fac: '2', price: '350000', setup: '600000', off: '0', cycle: 'yearly', term: '2' },
    { id: 'ORD-2026-0139', ch: ONLINE, st: 'paid', on: '2026-10-05', who: 'Metro Physio Clinics', plan: 'Professional', users: '100', cycle: 'monthly', amount: 147500 },
    { id: 'Q-2026-0131', ch: SALES, st: 'paid', on: '2026-07-14', who: 'Heart Institute', plan: 'Professional', users: '140', cycle: 'yearly', amount: 1755800 },
    { id: 'ORD-2026-0102', ch: ONLINE, st: 'paid', on: '2026-04-02', who: 'Clinic Network', plan: 'Starter', users: '25', cycle: 'monthly', amount: 53100 }
  ];
  const KD = ROWS[0].id, CUSTOMERS = ROWS.map((r) => r.who);
  const STATE = { draft: ['Draft', 'pl-grey'], sent: ['Sent', 'pl-ind'], paid: ['Paid', 'pl-ok'] };
  const PLANS = ['Starter', 'Professional', 'Enterprise'].map((x) => ({ v: x, l: x }));
  const CYCLES = [{ v: 'monthly', l: 'Monthly', n: 1, per: 'month' }, { v: 'quarterly', l: 'Quarterly', n: 3, per: 'quarter' }, { v: 'yearly', l: 'Yearly', n: 12, per: 'year' }];
  const TERMS = [{ v: '1', l: '1 year' }, { v: '2', l: '2 years' }, { v: '3', l: '3 years' }];
  /* The old screen says November, although its header says 2 December */
  const MONTH = ['2026-11', 'November 2026'], AUTOPAY = 1;

  /* ---------- The first invoice ----------
     The monthly price for each month of the billing period, then the setup fee less its discount, then GST on both. */
  const GST = 18, has = (x) => x !== '' && x != null, num = (x) => (has(x) ? Number(x) : 0);
  const some = (n, one, many) => n + ' ' + (Number(n) === 1 ? one : many);
  const invoice = (q) => {
    const c = CYCLES.find((x) => x.v === q.cycle), off = Math.min(100, num(q.off)), known = !!c && num(q.price) > 0;
    const plan = known ? num(q.price) * c.n : 0, setup = Math.round(num(q.setup) * (100 - off) / 100), tax = Math.round((plan + setup) * GST / 100);
    return {
      known, plan, setup, tax, total: plan + setup + tax, off,
      what: [q.plan, has(q.users) && some(q.users, 'user', 'users'), has(q.fac) && some(q.fac, 'facility', 'facilities')].filter(Boolean).join(' · ') || 'Plan',
      sum: known ? inr(q.price) + ' × ' + c.n : '', less: off && num(q.setup) ? inr(q.setup) + ' − ' + off + '%' : '',
      covers: 'First invoice' + (c ? ' · first ' + c.per + ' and setup' : '')
    };
  };
  const amountOf = (r) => { if (r.amount) return r.amount; const v = invoice(r); return v.known ? v.total : 0; };
  const sizeOf = (r) => [has(r.users) && some(r.users, 'user', 'users'), r.cycle].filter(Boolean).join(' · ');
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const day = (d) => DAYS[new Date(d + 'T00:00:00').getDay()] + ' ' + PH.fmtDay(d);

  /* What a quote still needs before it can go out. A draft only needs a customer. */
  const missing = (q, draft) => {
    const e = {};
    if (!q.who) e.who = 'Choose the customer.';
    if (num(q.off) > 100) e.off = 'Enter 100 or less.';
    if (draft) return e;
    if (!q.plan) e.plan = 'Choose a plan.';
    if (!num(q.users)) e.users = 'Enter the staff users.';
    if (!num(q.fac)) e.fac = 'Enter the facilities.';
    if (!num(q.price)) e.price = 'Enter the monthly price.';
    if (!has(q.setup)) e.setup = 'Enter the fee, or 0.';
    if (!q.cycle) e.cycle = 'Choose the billing.';
    if (!q.term) e.term = 'Choose the term.';
    return e;
  };

  /* ---------- State ---------- */
  /* d is the open drawer: the quote's values, what they were, and which button was last pressed. busy is the quote being sent. fresh lights up the row that changed. */
  const FIELDS = ['who', 'plan', 'users', 'fac', 'price', 'setup', 'off', 'cycle', 'term'];
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, rows: PH.clone(ROWS), d: null, busy: '', fresh: '' });
  const O = PH.store.ord = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const SCENARIOS = [
    { id: 'default', label: 'A quote to send' }, { id: 'edit', label: 'Editing a quote' }, { id: 'new', label: 'New quote' }, { id: 'missing', label: 'New quote, details missing' },
    { id: 'sent', label: 'Quote sent' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const draftOf = (r) => { const q = {}; FIELDS.forEach((k) => { q[k] = r ? r[k] || '' : ''; }); return { id: r ? r.id : '', q, was: JSON.stringify(q), tried: '', ask: false }; };
  const send = (id) => { O.rows = O.rows.map((r) => (r.id === id ? Object.assign({}, r, { st: 'sent', on: PH.TODAY }) : r)); };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(O, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'sent') send(KD);
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      O.status = s === 'error' ? 'error' : 'ready';
      if (s === 'edit') O.d = draftOf(O.rows[0]);
      if (s === 'new' || s === 'missing') O.d = Object.assign(draftOf(), { tried: s === 'missing' ? 'send' : '' });
    });
  };
  const setUrl = (s) => { O.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };
  const natural = () => (O.rows.some((r) => r.id === KD && r.st === 'sent') ? 'sent' : 'default');
  const here = () => PH.store.route.name === 'orders';

  /* ---------- Parts ---------- */
  /* One choice out of a few, side by side in a box the height of a field */
  const Pick = {
    props: { modelValue: String, options: Array, label: String, id: String, err: String },
    emits: ['update:modelValue'],
    template: `<div class="od-f" :class="{'od-bad': err}"><span class="lb" :id="id + '-l'">{{ label }}</span>
<div class="pick" role="radiogroup" :aria-labelledby="id + '-l'" :aria-describedby="err ? id + '-e' : null"><label v-for="o in options" :key="o.v"><input type="radio" :name="id" :checked="modelValue === o.v" @change="$emit('update:modelValue', o.v)"><span>{{ o.l }}</span></label></div>
<div v-if="err" class="ferr" :id="id + '-e'" data-fx>{{ err }}</div></div>`
  };

  const OrdersScreen = {
    name: 'OrdersScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, Pick },
    template: `
<main class="page cat od" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Orders and Quotes</h1>
<crumbs :items="[['Commercial and Support'], ['Orders and Quotes']]"></crumbs>
</div></div>
<div v-if="O.status !== 'error'" class="od-w"><dl class="od-k">
<div v-for="f in figs" :key="f[0]" class="card"><dt>{{ f[0] }}</dt>
<dd class="od-n"><span v-if="busy" class="sk" style="width:56px;height:22px"></span><span v-else :key="f[1]" data-fx>{{ f[1] }}</span></dd>
<dd class="sub-t"><span v-if="busy && f[3]" class="sk" style="width:60px;margin:4px 0"></span><template v-else>{{ f[2] }}</template></dd></div>
</dl></div>
<section class="card tw" aria-labelledby="od-h">
<div class="od-h"><h2 id="od-h">Orders and quotes</h2><info-tip about="this list" text="Online checkouts and sales quotes in one list"></info-tip>
<button v-if="can" type="button" class="b1 sm" id="od-new" :disabled="O.status !== 'ready'" @click="open(null, '#od-new')"><icon n="plus" :size="14"></icon>New quote</button></div>
<div v-if="O.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the orders and quotes</h3><button type="button" class="b1" :disabled="O.retrying" @click="retry"><span v-if="O.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ O.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<table v-else class="t od-t" aria-labelledby="od-h">
<thead><tr><th scope="col">ID</th><th scope="col">Customer</th><th scope="col">Channel</th><th scope="col">Plan</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="n in 4" :key="n" class="skr"><td><span class="sk" style="width:72%"></span></td><th scope="row"><span class="sk" style="width:64%;height:13px"></span><span class="sk" style="width:46%;margin-top:9px"></span></th><td v-for="k in 5" :key="k"><span v-if="k < 5" class="sk" style="width:68%"></span></td></tr></tbody>
<transition-group v-else tag="tbody" name="row">
<tr v-for="r in O.rows" :key="r.id" :class="{fresh: r.id === O.fresh}">
<td class="mono od-id">{{ r.id }}</td>
<th scope="row"><b>{{ r.who }}</b><span class="sub-t">{{ r.st === 'draft' ? 'Draft by ' + r.by : day(r.on) }}</span></th>
<td data-l="Channel">{{ r.ch }}</td>
<td data-l="Plan"><b class="od-m" :class="{z: !r.plan}">{{ r.plan || '—' }}</b><span class="sub-t">{{ sizeOf(r) }}</span></td>
<td data-l="Amount" class="od-a" :class="{z: !amountOf(r)}">{{ amountOf(r) ? inr(amountOf(r)) : '—' }}</td>
<td data-l="Status"><span class="pl" :class="STATE[r.st][1]" :key="r.st">{{ STATE[r.st][0] }}</span></td>
<td class="od-b"><div v-if="r.st === 'draft' && can"><button type="button" class="lnk" :id="'ed-' + r.id" :aria-label="'Edit quote ' + r.id" :disabled="!!O.busy" @click="open(r, '#ed-' + r.id)">Edit</button><button type="button" class="b2 sm" :id="'sd-' + r.id" :aria-label="'Send quote ' + r.id + ' to ' + r.who" :disabled="!!O.busy" @click="sendRow(r)"><span v-if="O.busy === r.id" class="spin spin-d"></span>{{ O.busy === r.id ? 'Sending…' : 'Send quote' }}</button></div></td>
</tr>
</transition-group>
</table>
<span class="sr" role="status">{{ busy ? 'Loading orders and quotes' : '' }}</span>
</section>
<transition name="pd"><side-drawer v-if="O.d" class="wide od" :title="O.d.id ? 'Edit quote ' + O.d.id : 'New quote'" :close="close" :submit="() => {}">
<div class="od-g">
<div class="od-f" :class="{'od-bad': errs.who}"><label class="lb" for="od-who">Customer</label><select class="f" id="od-who" :class="{ph: !q.who, bad: errs.who}" :aria-invalid="errs.who ? 'true' : null" :aria-describedby="errs.who ? 'od-who-e' : null" v-model="q.who"><option value="" disabled>Choose a customer</option><option v-for="x in CUSTOMERS" :key="x" :value="x">{{ x }}</option></select><div v-if="errs.who" class="ferr" id="od-who-e" data-fx>{{ errs.who }}</div></div>
<pick id="od-plan" label="Plan" :options="PLANS" v-model="q.plan" :err="errs.plan"></pick>
<div v-for="n in NUMS" :key="n[0]" class="od-f od-3" :class="['od-' + n[0], {'od-bad': errs[n[0]]}]"><label class="lb" :for="'od-' + n[0]">{{ n[1] }}</label><input class="f" :id="'od-' + n[0]" inputmode="numeric" autocomplete="off" :maxlength="n[2]" :class="{bad: errs[n[0]]}" :aria-invalid="errs[n[0]] ? 'true' : null" :aria-describedby="errs[n[0]] ? 'od-' + n[0] + '-e' : null" :value="q[n[0]]" @input="type(n[0], $event)"><div v-if="errs[n[0]]" class="ferr" :id="'od-' + n[0] + '-e'" data-fx>{{ errs[n[0]] }}</div></div>
<pick id="od-cycle" label="Billing" :options="CYCLES" v-model="q.cycle" :err="errs.cycle"></pick>
<pick id="od-term" label="Term" :options="TERMS" v-model="q.term" :err="errs.term"></pick>
</div>
<dl class="od-i">
<div><dt>{{ v.what }}</dt><dd class="od-x">{{ v.sum }}</dd><dd>{{ v.known ? inr(v.plan) : '—' }}</dd></div>
<div><dt>Setup</dt><dd class="od-x">{{ v.less }}</dd><dd>{{ setupKnown ? inr(v.setup) : '—' }}</dd></div>
<div><dt>GST {{ GST }}%</dt><dd>{{ v.known ? inr(v.tax) : '—' }}</dd></div>
<div class="od-s"><dt>{{ v.covers }}</dt><dd aria-live="polite">{{ v.known ? inr(v.total) : '—' }}</dd></div>
</dl>
<p class="od-p">Valid 30 days · prices exclude GST · the customer accepts and pays from the quote link</p>
<template #foot><template v-if="O.d.ask"><b role="alert">Discard these changes?</b><span class="pd-acts"><button type="button" class="b2" id="od-keep" @click="keep">Keep editing</button><button type="button" class="b1 bad" @click="shut">Discard</button></span></template>
<span v-else class="pd-acts"><button type="button" class="b2" :disabled="!!O.busy" @click="save">Save draft</button><button type="button" class="b1" :disabled="!!O.busy" @click="sendDrawer"><span v-if="O.busy" class="spin"></span>{{ O.busy ? 'Sending…' : 'Send to customer' }}</button></span></template>
</side-drawer></transition>
</main>`,
    setup() {
      const q = computed(() => (O.d ? O.d.q : {})), v = computed(() => invoice(q.value));
      const errs = computed(() => (O.d && O.d.tried ? missing(q.value, O.d.tried === 'draft') : {}));
      const quotes = computed(() => O.rows.filter((r) => r.ch === SALES && r.st !== 'paid'));
      let back = '';
      const focusBad = () => PH.catFocus('.pd .od-bad select,.pd .od-bad input');
      const open = (r, from) => { back = from; O.d = draftOf(r); PH.catFocus('#od-who'); };
      const shut = () => { const to = back || (O.d && O.d.id ? '#ed-' + O.d.id : '#od-new'); back = ''; O.d = null; if (['edit', 'new', 'missing'].indexOf(O.scenario) > -1) setUrl(natural()); PH.catFocus(to); };
      const light = (id) => { O.fresh = id; PH.later(1800, () => { if (O.fresh === id) O.fresh = ''; }); };
      /* Puts the drawer's values in the list. A new quote takes the next number and goes on top. */
      const keepRow = () => {
        const d = O.d, vals = PH.clone(d.q);
        if (d.id) { O.rows = O.rows.map((r) => (r.id === d.id ? Object.assign({}, r, vals) : r)); return d.id; }
        const id = 'Q-2026-0' + (Math.max.apply(null, O.rows.map((r) => Number(r.id.slice(-4)))) + 1);
        O.rows = [Object.assign({ id, ch: SALES, st: 'draft', by: PH.ME, on: '' }, vals)].concat(O.rows);
        return id;
      };
      const sent = (id) => {
        send(id);
        O.busy = '';
        light(id);
        PH.toast('Quote ' + id + ' sent to ' + O.rows.find((r) => r.id === id).who + '.', 'success');
      };
      return {
        O, q, v, errs, inr, day, sizeOf, amountOf, open, shut, STATE, CUSTOMERS, PLANS, CYCLES, TERMS, GST,
        NUMS: [['users', 'Staff users', 6], ['fac', 'Facilities', 4], ['price', 'Monthly price (₹)', 9], ['setup', 'Setup fee (₹)', 9], ['off', 'Setup discount %', 3]],
        busy: computed(() => O.status === 'loading'), can: computed(() => O.role !== 'viewer'), setupKnown: computed(() => has(q.value.setup)),
        figs: computed(() => {
          const paid = O.rows.filter((r) => r.st === 'paid' && r.on.indexOf(MONTH[0]) === 0).reduce((a, r) => a + amountOf(r), 0);
          return [
            ['Open quotes', quotes.value.length, quotes.value.filter((r) => r.st === 'draft').length + ' to send', true], ['Paid this month', inr(paid), MONTH[1] + ' · incl. GST'],
            ['Online orders', O.rows.filter((r) => r.ch === ONLINE).length, 'Self-serve checkouts, all time'], ['Autopay on', some(AUTOPAY, 'customer', 'customers'), 'Renewals collected automatically']
          ];
        }),
        /* Digits only, without a zero in front */
        type: (k, e) => { const x = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''); e.target.value = x; q.value[k] = x; },
        close: () => { if (O.busy) return; if (O.d.ask) { O.d.ask = false; PH.catFocus('#od-who'); } else if (JSON.stringify(q.value) !== O.d.was) { O.d.ask = true; PH.catFocus('#od-keep'); } else shut(); },
        keep: () => { O.d.ask = false; PH.catFocus('#od-who'); },
        save: () => {
          O.d.tried = 'draft';
          if (Object.keys(missing(q.value, true)).length) { focusBad(); return; }
          const id = keepRow();
          back = '#ed-' + id;
          shut();
          light(id);
          PH.toast('Quote ' + id + ' saved as a draft.', 'success');
        },
        sendDrawer: () => {
          O.d.tried = 'send';
          if (Object.keys(missing(q.value)).length) { focusBad(); return; }
          O.busy = 'new';
          PH.later(PH.delay(700), () => {
            if (!O.d) return;
            const id = keepRow();
            send(id);
            back = '#od-new';
            shut();
            sent(id);
            if (id === KD && here()) setUrl('sent');
          });
        },
        /* A draft that isn't finished opens instead, and shows what is missing */
        sendRow: (r) => {
          if (Object.keys(missing(r)).length) { open(r, '#sd-' + r.id); O.d.tried = 'send'; focusBad(); return; }
          O.busy = r.id;
          PH.later(PH.delay(700), () => { if (O.busy !== r.id) return; sent(r.id); if (here()) { if (r.id === KD) setUrl('sent'); PH.catFocus('#od-new'); } });
        },
        retry: () => { O.retrying = true; PH.later(PH.delay(900), () => { Object.assign(O, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast('Orders and quotes loaded.', 'success'); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="O.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ O })
  };

  PH.defineFlow({
    id: 'orders', menu: 'orders-and-quotes', path: 'orders',
    screens: { OrdersScreen },
    title: () => 'Orders and Quotes',
    parse: () => ({ step: 'list' }),
    screen: () => 'OrdersScreen',
    key: () => 'orders',
    roleName: () => (O.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r) {
      const asked = SCENARIOS.some((x) => x.id === r.s);
      if (!O.ready || asked) { apply(asked ? r.s : 'default', true); return; }
      /* The list stays as it was left. A drawer that was open, or a quote on its way, doesn't. */
      Object.assign(O, { d: null, busy: '', fresh: '', scenario: natural() });
    },
    scenarios: () => SCENARIOS,
    scenario: () => O.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(O.scenario); },
    reset() { Object.assign(O, start(), { role: 'admin' }); },
    proto: { name: 'Orders and Quotes', items: [{ id: 'orders-list', label: 'Orders and Quotes', hash: () => '#/orders', match: (r) => r.name === 'orders' }] },
    Controls
  });
})();
