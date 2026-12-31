/* Platform Billing, under Commercial and Support: what the hospitals pay PositiveHealth. Everything the page says comes from the old app's screens.
   The figures, the line under them, the counts and the Needs attention list are all worked out from the invoices and the bank transfer below. */
(function () {
  const { computed } = Vue;
  const inr = PH.inr;

  /* ---------- The invoices, newest first, as the old screen lists them ---------- */
  /* month: issued in the period the old screen calls This month. A paid invoice of that month was also collected in it. */
  const INVOICES = [
    { no: 'INV-2026-0415', who: 'Clinic Network', per: '3 Dec 2026 – 2 Jan 2027', due: '2026-12-18', total: 53100, st: 'draft', plan: 'scheduled 3 Dec 2026' },
    { no: 'INV-2026-0402', who: 'Metro Physio Clinics', per: '1 Oct 2026 – 2 Jan 2027', due: '2026-12-04', total: 17700, st: 'issued', month: true },
    { no: 'INV-2026-0381', who: 'Clinic Network', per: '3 Nov 2026 – 2 Dec 2026', due: '2026-11-18', total: 53100, st: 'paid', month: true },
    { no: 'INV-2026-0388', who: 'Heart Institute', per: '18 Aug 2026 – 19 Nov 2026', due: '2026-10-30', total: 212400, st: 'overdue' },
    { no: 'INV-2026-0311', who: 'Eye Hospital', per: '9 Sep 2026 – 10 Dec 2026', due: '2026-09-24', total: 151335, st: 'overdue' },
    { no: 'INV-2026-0290', who: 'Heart Institute', per: '18 Aug 2026 – 17 Aug 2027', due: '2026-09-02', total: 1593000, st: 'paid' },
    { no: 'INV-2026-0295', who: 'Metro Physio Clinics', per: '3 Aug 2026 – 2 Aug 2027', due: '2026-09-02', total: 1593000, st: 'paid' }
  ];
  const STATUS = { draft: ['Draft', '#8C93AE'], issued: ['Issued', '#4650C6'], overdue: ['Overdue', '#D92D20'], paid: ['Paid', '#2E9E6A'] };
  const ORDER = Object.keys(STATUS);

  /* The transfer that waits to be verified */
  const T = { id: 'OFF-3305', inv: 'INV-2026-0402', who: 'Metro Physio Clinics', amount: 17700, how: 'NEFT', utr: 'UTR SBIN26314455', by: 'Rakesh Jain' };
  const TRANSFER = [
    ['Amount', inr(T.amount), T.how], ['Reference', T.utr], ['Transfer date', 'Thu 12 Nov 2026'],
    ['Submitted', T.by, T.who, 'Thu 12 Nov 2026, 15:22'], ['Proof', 'cityrx-neft-advice.pdf', 'preview (simulated)'], ['Invoice balance', inr(T.amount)]
  ];
  const REASONS = ['UTR not found in bank statement', 'Amount does not match', 'Wrong beneficiary account'];

  /* What a draft can charge for. The old screens don't show the amount for additional users. */
  const PROVIDERS = ['Clinic Network', 'Heart Institute', 'Metro Physio Clinics', 'Eye Hospital'];
  const CHARGES = [{ id: 'users', l: 'Additional users' }, { id: 'sms', l: 'SMS pack', what: 'SMS and WhatsApp pack · 3 months', net: 15000 }, { id: 'data', l: 'Data migration', what: 'Data migration · one-time', net: 75000 }];
  const chargeOf = (id) => CHARGES.find((x) => x.id === id), withGst = (n) => Math.round(n * 1.18), TERMS = 'Net 15 after issue';

  /* The recording shows This month. Every invoice is from this year, so This year and All time follow from the list. Quarter and Custom have no old screen. */
  const PERIODS = [{ id: 'month', l: 'This month', has: (x) => !!x.month }, { id: 'quarter', l: 'This quarter' }, { id: 'year', l: 'This year', has: () => true }, { id: 'all', l: 'All time', has: () => true }, { id: 'custom', l: 'Custom' }];
  const LATER = 'Not part of this redesign yet';

  /* ---------- State ---------- */
  /* pay: where the transfer is. made: the drafts created here. drawer: verify, create or later. fresh: the invoice to light up. */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, per: 'month', q: '', tab: 'all', sort: '', dir: 1, pay: 'pending', made: [], drawer: null, fresh: '' });
  const B = PH.store.bill = Vue.reactive(start());
  const SCENARIOS = [
    { id: 'default', label: 'The page' }, { id: 'verify', label: 'Verifying the transfer' }, { id: 'reject', label: 'Rejecting the transfer' }, { id: 'verified', label: 'Transfer verified' }, { id: 'rejected', label: 'Transfer rejected' },
    { id: 'create', label: 'Creating a draft invoice' }, { id: 'sms', label: 'Creating a draft, SMS pack' }, { id: 'created', label: 'Draft invoice created' },
    { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const verifying = (choice) => ({ k: 'verify', choice, reason: REASONS[0] }), creating = (charge) => ({ k: 'create', who: PROVIDERS[0], charge });
  const addDraft = (who, id) => {
    const c = chargeOf(id), no = 'INV-2026-0' + (416 + B.made.length);
    B.made = [{ no, who, per: c.what, due: '', total: withGst(c.net), st: 'draft' }].concat(B.made);
    return no;
  };
  let turn = 0;
  const apply = (s, first) => {
    PH.bumpGen();
    const n = ++turn;
    Object.assign(B, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'verified' || s === 'rejected') B.pay = s;
    if (s === 'created') addDraft(PROVIDERS[0], 'sms');
    if (s === 'nomatch') B.q = 'Apollo';
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      if (n !== turn) return;
      B.status = s === 'error' ? 'error' : 'ready';
      B.drawer = s === 'verify' || s === 'reject' ? verifying(s) : s === 'create' ? creating('data') : s === 'sms' ? creating('sms') : null;
    });
  };
  const setUrl = (s) => { B.scenario = s; history.replaceState(null, '', location.hash.split('?')[0] + (s === 'default' ? '' : '?s=' + s)); PH.store.route.s = s === 'default' ? null : s; };

  /* ---------- What follows from the invoices ---------- */
  /* Verifying the transfer pays its invoice */
  const list = computed(() => B.made.concat(INVOICES).map((x) => {
    const st = x.no === T.inv && B.pay === 'verified' ? 'paid' : x.st;
    return Object.assign({}, x, { st, bal: st === 'issued' || st === 'overdue' ? x.total : 0, pending: x.no === T.inv && B.pay === 'pending' });
  }));
  const sum = (rows, k) => rows.reduce((n, x) => n + x[k], 0), many = (n, one, more) => n + ' ' + (n === 1 ? one : more);
  const totals = computed(() => {
    const out = list.value.filter((x) => x.st !== 'draft'), paid = out.filter((x) => x.st === 'paid'), owed = out.filter((x) => x.bal), late = owed.filter((x) => x.st === 'overdue');
    const P = PERIODS.find((x) => x.id === B.per), inn = P.has ? out.filter(P.has) : null;
    return {
      cards: [
        { l: 'Invoiced', v: inn && inr(sum(inn, 'total')), s: inn ? many(inn.length, 'invoice', 'invoices') + ' issued in the period' : LATER },
        { l: 'Collected', c: 'ok', v: inn && inr(sum(paid.filter(P.has), 'total')), s: inn ? 'Successful payments only · pending excluded' : LATER },
        { l: 'Outstanding', v: inr(sum(owed, 'bal')), s: many(owed.length, 'invoice', 'invoices') + ' with a balance · all periods' },
        { l: 'Overdue', c: 'bad', v: inr(sum(late, 'bal')), s: late.length + ' past the due date' }
      ],
      owed: inr(sum(owed, 'bal')), out: inr(sum(out, 'total')), paid: inr(sum(paid, 'total'))
    };
  });
  /* What needs attention: the transfer until it is decided, the two late invoices, the renewal, and every draft */
  const todo = computed(() => {
    const inv = (no) => list.value.find((x) => x.no === no), late = inv('INV-2026-0388');
    return [].concat(
      B.pay === 'pending' ? { id: 'verify', tag: 'Verify', tone: 'pl-pend', t: ['Bank transfer to verify', T.inv], d: [inr(T.amount), T.how + ' ' + T.utr, T.by, T.who], b: 'Review', about: 'the bank transfer for ' + T.inv, go: 'verify' } : [],
      { id: 'failed', tag: 'Failed', tone: 'pl-bad', t: ['Collection failed', 'INV-2026-0311'], d: ['Eye Hospital', 'Mandate rejected by bank', 'insufficient funds'], b: 'Resolve', about: 'INV-2026-0311' },
      { id: 'overdue', tag: 'Overdue', tone: 'pl-bad', t: ['Overdue', late.no, inr(late.bal)], d: [late.who, 'due ' + PH.fmtDay(late.due), 'grace until 14 Nov 2026', 'owner Sameer Khan'], b: 'Follow up', about: late.no },
      { id: 'renewal', tag: 'Renewal', tone: 'pl-ind', t: ['Renewal due', 'Clinic Network'], d: ['Contract ends Tue 2 Feb 2027'], b: 'Open subscription', about: 'Clinic Network', go: 'link' },
      list.value.filter((x) => x.st === 'draft').map((x) => ({ id: x.no, tag: 'Draft', tone: 'pl-grey', t: ['Draft ready to review', x.no], d: [x.who, inr(x.total)].concat(x.plan || []), b: 'Review', about: x.no })).reverse()
    );
  });

  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  /* The words the search found, marked where they are */
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((x, n) => (n % 2 ? Vue.h('mark', x) : x));
    }
  };

  /* Facts in a row with a dot between them. A line only ends after a dot. */
  const Dots = { props: { of: Array }, render() { return this.of.map((x, i) => [Vue.h('span', { class: 'bl-nw' }, x + (i < this.of.length - 1 ? ' ·' : '')), ' ']); } };

  /* ---------- The page ---------- */
  const BillingScreen = {
    name: 'BillingScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, Hit, Dots },
    template: `
<main class="page cat bl" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<div class="bl-h1"><h1 class="h1">Platform Billing</h1><info-tip about="platform billing" text="What hospitals pay PositiveHealth. Patient bills live in each hospital’s Rehab module and are not shown here."></info-tip></div>
<crumbs :items="[['Commercial and Support'], ['Platform Billing']]"></crumbs>
</div>
<button type="button" class="b1" id="bl-new" :disabled="B.status !== 'ready'" @click="open('#bl-new', creating('data'))"><icon n="plus"></icon>Create draft invoice</button>
</div>

<section v-if="B.status === 'error'" class="card state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load platform billing</h3><button type="button" class="b1" :disabled="B.retrying" @click="retry"><span v-if="B.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ B.retrying ? 'Trying again…' : 'Try again' }}</button></section>
<template v-else>
<section class="card" aria-labelledby="bl-ah">
<div class="bl-b"><h2 id="bl-ah" tabindex="-1">Needs attention</h2><span v-if="!busy" class="pl pl-pend" :key="todo.length" data-fx>{{ todo.length }}<span class="sr"> items</span></span></div>
<ul v-if="busy" class="bl-a" aria-busy="true"><li v-for="n in 5" :key="n"><span class="sk" style="width:58px;height:22px;border-radius:11px"></span><span class="bl-at"><span class="sk" :style="{width: 260 - n * 14 + 'px', maxWidth: '100%', height: '13px'}"></span></span><span class="sk" style="width:76px;height:32px;border-radius:8px"></span></li></ul>
<transition-group v-else tag="ul" name="row" class="bl-a" @leave="(el, done) => done()">
<li v-for="x in todo" :key="x.id" :class="{fresh: x.id === B.fresh}">
<span class="bl-tag"><span class="pl" :class="x.tone">{{ x.tag }}</span></span>
<span class="bl-at"><b><dots :of="x.t"></dots></b><span class="bl-d"><dots :of="x.d"></dots></span></span>
<a v-if="x.go === 'link'" class="b2 sm" :href="subs" :aria-label="x.b + ', ' + x.about">{{ x.b }}</a>
<button v-else type="button" class="b2 sm" :id="'bl-' + x.id" :aria-label="x.b + ' ' + x.about" @click="open('#bl-' + x.id, x.go === 'verify' ? verifying('verify') : later(x.b, x.t.join(' · ')))">{{ x.b }}</button>
</li></transition-group>
</section>

<section class="card bl-f" aria-label="Figures">
<div class="tbar"><div class="tabs" role="group" aria-label="Period"><button v-for="p in PERIODS" :key="p.id" type="button" class="fb" :aria-pressed="B.per === p.id ? 'true' : 'false'" :disabled="busy" @click="B.per = p.id">{{ p.l }}</button></div></div>
<dl class="bl-k"><div v-for="k in totals.cards" :key="k.l"><dt>{{ k.l }}</dt>
<dd v-if="busy"><span class="sk" style="width:112px;height:20px;margin:6px 0 11px"></span><span class="sk" style="width:70%"></span></dd>
<dd v-else><b :key="k.v" :class="k.v ? k.c : 'none'" data-fx>{{ k.v || '—' }}</b><span class="sub-t">{{ k.s }}</span></dd></div></dl>
<p class="bl-eq"><span v-if="busy" class="sk" style="width:52%;margin:5px 0"></span><template v-else>Outstanding <b>{{ totals.owed }}</b> = invoiced <b>{{ totals.out }}</b> – collected and allocated <b>{{ totals.paid }}</b> – credit notes <b>₹0</b> (all issued invoices to date).</template></p>
</section>

<section class="card tw" aria-label="Invoices">
<div class="tbar">
<div class="tabs" role="group" aria-label="Status"><button v-for="t in tabs" :key="t.id" type="button" class="fb" :aria-pressed="B.tab === t.id ? 'true' : 'false'" :disabled="busy || (!t.n && B.tab !== t.id)" @click="B.tab = t.id">{{ t.l }} <span class="fb-n">{{ busy ? '' : t.n }}</span></button></div>
<label class="search bl-q"><icon n="search"></icon><span class="sr">Search invoice or provider</span><input type="search" v-model="B.q" placeholder="Search invoice or provider" :disabled="busy" @keydown.esc="B.q = ''"><button v-if="B.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label>
</div>
<div v-if="!busy && !rows.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>{{ none }}</h3><button type="button" class="b2" @click="clear">{{ w.length ? 'Clear search' : 'Show all' }}</button></div>
<table v-else class="t bl-t" aria-label="Invoices">
<thead><tr><th v-for="h in HEADS" :key="h.k" scope="col" :class="{num: h.num}" :aria-sort="B.sort === h.k ? (B.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: B.sort === h.k}" @click="sort(h.k)">{{ h.l }}<svg class="ic" :class="{up: B.sort === h.k && B.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="n in 7" :key="n" class="skr"><th scope="row"><span class="sk" style="width:80%;height:13px"></span></th><td><span class="sk" style="width:38%;height:13px"></span><span class="sk" style="width:52%;margin-top:8px"></span></td><td v-for="k in 4" :key="k" :class="{num: k === 2 || k === 3}"><span class="sk" style="width:62%"></span></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(r, i) in rows" :key="r.no" :class="{fresh: r.no === B.fresh}" :style="{'--i': i}" @click="openRow($event, r)">
<th scope="row"><button type="button" class="lnk" :id="'bl-i-' + r.no" @click.stop="open('#bl-i-' + r.no, later(r.no, r.who))"><hit :t="r.no" :w="w"></hit></button></th>
<td><b><hit :t="r.who" :w="w"></hit></b><span class="sub-t">{{ r.per }}</span></td>
<td data-l="Due">{{ r.due ? PH.fmtDay(r.due) : TERMS }}</td>
<td data-l="Total" class="num">{{ inr(r.total) }}</td>
<td data-l="Balance" class="num" :class="r.bal ? r.st : 'z'"><b v-if="r.bal">{{ inr(r.bal) }}</b><template v-else>—</template></td>
<td data-l="Status"><span class="st"><span class="dot" :style="{background: STATUS[r.st][1]}"></span><span :class="r.st">{{ STATUS[r.st][0] }}</span></span><span v-if="r.pending" class="sub-t bl-p">1 pending</span></td>
</tr></transition-group>
</table>
<span class="sr" role="status">{{ busy ? 'Loading platform billing' : w.length ? (rows.length === 1 ? '1 invoice' : rows.length + ' invoices') + ' found' : '' }}</span>
</section>

<section class="card" aria-labelledby="bl-ph">
<div class="bl-b"><h2 id="bl-ph">Platform invoices</h2><span class="bl-by">Providers added by PositiveHealth <b v-if="!busy">0</b></span><info-tip about="platform invoices" text="Quotes and invoices raised from Plan and modules."></info-tip></div>
<div class="bl-0"><span v-if="busy" class="sk" style="width:240px;margin:5px 0"></span><template v-else><b>None yet</b><p>Add one in <a href="#/onboarding">Provider Onboarding</a>. It shows here once it has a plan.</p></template></div>
</section>

<div class="bl-v"><span>Viewing as <b>{{ PH.ME }}</b> · Super Admin</span><ul><li v-for="c in CAN" :key="c"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5" /></svg>{{ c }}</li></ul></div>
</template>

<transition name="pd"><side-drawer v-if="D && D.k === 'verify'" :title="'Verify bank transfer · ' + T.id" :close="shut" :submit="decide">
<p class="bl-s">{{ T.who }} · {{ T.inv }}</p>
<dl class="kv bx bl-kv"><div v-for="x in TRANSFER" :key="x[0]"><dt>{{ x[0] }}</dt><dd><dots :of="x.slice(1)"></dots></dd></div></dl>
<fieldset class="cks"><legend class="lb">Decision</legend><div class="pick"><label><input type="radio" name="bl-dec" value="verify" v-model="D.choice"><span>Verify and allocate</span></label><label><input type="radio" name="bl-dec" value="reject" v-model="D.choice"><span>Reject</span></label></div></fieldset>
<fieldset v-if="D.choice === 'reject'" class="cks" data-fx><legend class="lb">Reason</legend><div class="obs"><label v-for="r in REASONS" :key="r" class="ob"><input type="radio" name="bl-why" :value="r" v-model="D.reason"><span>{{ r }}</span></label></div></fieldset>
<p class="note bl-n" role="status">{{ D.choice === 'reject' ? 'The hospital is told why and the invoice stays unpaid.' : inr(T.amount) + ' is allocated and the invoice becomes Paid.' }}</p>
<template #foot><button type="button" class="lnk" @click="shut">Cancel</button><button type="submit" class="b1">{{ D.choice === 'reject' ? 'Reject submission' : 'Verify and allocate' }}</button></template>
</side-drawer></transition>

<transition name="pd"><side-drawer v-if="D && D.k === 'create'" title="Create draft invoice" :close="shut" :submit="create">
<p class="bl-s">Starts as a draft · nothing is sent</p>
<fieldset class="cks"><legend class="lb">Provider</legend><div class="obs two"><label v-for="p in PROVIDERS" :key="p" class="ob"><input type="radio" name="bl-who" :value="p" v-model="D.who"><span>{{ p }}</span></label></div></fieldset>
<fieldset class="cks"><legend class="lb">Charge</legend><div class="obs"><label v-for="c in CHARGES" :key="c.id" class="ob"><input type="radio" name="bl-what" :value="c.id" v-model="D.charge"><span>{{ c.l }}</span></label></div></fieldset>
<div role="status"><div v-if="charge.net" class="bl-c" :key="charge.id" data-fx><span><b>{{ charge.what }}</b><span class="sub-t">{{ inr(charge.net) }} + GST 18%</span></span><span><b>{{ inr(withGst(charge.net)) }}</b><span class="sub-t">Due {{ TERMS }}</span></span></div>
<p v-else class="note bl-n" key="none" data-fx>The amount for additional users isn’t part of this redesign yet.</p></div>
<template #foot><button type="button" class="lnk" @click="shut">Cancel</button><button type="submit" class="b1" :disabled="!charge.net">Create draft</button></template>
</side-drawer></transition>

<transition name="pd"><side-drawer v-if="D && D.k === 'later'" :title="D.t" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ D.what }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(B.q)), busy = computed(() => B.status === 'loading'), D = computed(() => B.drawer);
      const found = computed(() => list.value.filter((r) => { const s = (r.no + ' ' + r.who).toLowerCase(); return w.value.every((x) => s.indexOf(x) > -1); }));
      const rows = computed(() => {
        const by = { no: (a, b) => a.no.localeCompare(b.no), who: (a, b) => a.who.localeCompare(b.who), due: (a, b) => a.due.localeCompare(b.due), total: (a, b) => a.total - b.total, bal: (a, b) => a.bal - b.bal, st: (a, b) => ORDER.indexOf(a.st) - ORDER.indexOf(b.st) }[B.sort];
        const out = found.value.filter((r) => B.tab === 'all' || r.st === B.tab);
        /* A draft that has no due date yet stays at the end, whichever way the dates run */
        return by ? out.sort((a, b) => (B.sort === 'due' && !a.due !== !b.due ? (a.due ? -1 : 1) : by(a, b) * B.dir)) : out;
      });
      let back = '#bl-new';
      const calm = () => { if (B.scenario !== 'default') setUrl('default'); };
      const open = (from, d) => { back = from; B.drawer = d; };
      const shut = () => { B.drawer = null; calm(); PH.catFocus(back); };
      return {
        B, D, T, PH, inr, w, busy, rows, todo, totals, open, shut, verifying, creating, withGst, TRANSFER, REASONS, PROVIDERS, CHARGES, PERIODS, STATUS, TERMS,
        CAN: ['issue invoices', 'verify payments', 'change pricing', 'approve credits and refunds', 'change subscription status'],
        HEADS: [{ l: 'Invoice', k: 'no' }, { l: 'Provider', k: 'who' }, { l: 'Due', k: 'due' }, { l: 'Total', k: 'total', num: true }, { l: 'Balance', k: 'bal', num: true }, { l: 'Status', k: 'st' }],
        subs: PH.findMenu('subscriptions').href,
        charge: computed(() => (D.value && chargeOf(D.value.charge)) || {}),
        later: (t, what) => ({ k: 'later', t, what }),
        tabs: computed(() => [{ id: 'all', l: 'All', n: found.value.length }].concat(ORDER.map((k) => ({ id: k, l: STATUS[k][0], n: found.value.filter((r) => r.st === k).length })))),
        none: computed(() => (w.value.length ? 'No ' + (B.tab === 'all' ? '' : STATUS[B.tab][0].toLowerCase() + ' ') + 'invoices match “' + B.q.trim() + '”' : 'No ' + STATUS[B.tab === 'all' ? 'draft' : B.tab][0].toLowerCase() + ' invoices')),
        /* A third press goes back to the list's own order */
        sort: (k) => { if (B.sort !== k) Object.assign(B, { sort: k, dir: 1 }); else if (B.dir > 0) B.dir = -1; else Object.assign(B, { sort: '', dir: 1 }); },
        openRow: (e, r) => { if (!e.target.closest('a,button') && !String(window.getSelection())) open('#bl-i-' + r.no, { k: 'later', t: r.no, what: r.who }); },
        clear: () => { if (w.value.length || B.q) B.q = ''; else B.tab = 'all'; if (B.scenario === 'nomatch') calm(); PH.catFocus('.bl-q input'); },
        decide: () => {
          const no = B.drawer.choice === 'reject';
          Object.assign(B, { pay: no ? 'rejected' : 'verified', drawer: null });
          calm();
          PH.toast(no ? 'Submission rejected. ' + T.inv + ' stays unpaid.' : inr(T.amount) + ' allocated. ' + T.inv + ' is paid.', no ? 'info' : 'success');
          PH.catFocus('#bl-ah');
        },
        create: () => {
          if (!chargeOf(B.drawer.charge).net) return;
          const no = addDraft(B.drawer.who, B.drawer.charge);
          Object.assign(B, { drawer: null, q: '', tab: 'all', sort: '', dir: 1, fresh: no });
          calm();
          PH.toast(no + ' created as a draft.', 'success');
          PH.catFocus('#bl-new');
        },
        retry: () => { const n = turn; B.retrying = true; PH.later(PH.delay(900), () => { if (n !== turn) return; Object.assign(B, { retrying: false, status: 'ready' }); setUrl('default'); PH.toast('Platform billing loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'platform-billing', menu: 'platform-billing', path: 'platform-billing',
    screens: { BillingScreen },
    title: () => 'Platform Billing',
    parse: () => ({ step: 'list' }),
    screen: () => 'BillingScreen',
    key: () => 'platform-billing',
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); if (!B.ready || ok) apply(ok ? r.s : 'default', true); else B.drawer = null; },
    scenarios: () => SCENARIOS,
    scenario: () => B.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(B.scenario); },
    reset() { Object.assign(B, start()); },
    proto: { name: 'Platform Billing', items: [{ id: 'bill-list', label: 'Platform Billing', hash: () => '#/platform-billing', match: (r) => r.name === 'platform-billing' }] },
    Controls: { render: () => null }
  });
})();
