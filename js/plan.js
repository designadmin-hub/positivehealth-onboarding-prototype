/* Step 4, Plan and billing: the plan, where invoices go, how they are paid, and the commercial terms. */
(function () {
  const PLANS = [
    { id: 'starter', name: 'Starter', price: 45000, setup: 150000, users: 25, extra: 1500, fac: 1, uptime: '99.5%', rows: [['Beds', 'Up to 50'], ['Staff users', 'Up to 25'], ['Facilities', '1'], ['Support', 'Email'], ['Setup', '₹1,50,000 once']] },
    { id: 'pro', name: 'Professional', price: 125000, setup: 400000, users: 100, extra: 1200, fac: 5, uptime: '99.5%', rows: [['Beds', 'Up to 200'], ['Staff users', 'Up to 100'], ['Facilities', 'Up to 5'], ['Support', '4-hour response'], ['Setup', '₹4,00,000 once']] },
    { id: 'ent', name: 'Enterprise', price: 300000, from: true, setup: 600000, users: 0, extra: 0, fac: 0, uptime: '99.9%', rows: [['Beds', '200 and above'], ['Staff users', 'Unlimited'], ['Facilities', 'Unlimited'], ['Support', 'Success manager'], ['Setup', 'Quoted']] }
  ];
  const MONTHLY = [['mod', 'Additional module', 25000], ['sms', 'SMS and WhatsApp pack', 5000], ['store', 'Extra storage, 500 GB', 8000], ['sup', 'Premium support, 24×7', 20000]];
  const EXTRA_FAC = 15000;
  const ONCE = [['mig', 'Data migration', 75000], ['integ', 'Integration, per system', 50000], ['abdm', 'ABDM integration', 40000], ['train', 'Onsite training, 3 days', 60000], ['forms', 'Custom forms and reports', 45000]];
  const CYCLES = [{ v: 'm', l: 'Monthly', months: 1, per: 'month' }, { v: 'q', l: 'Quarterly', months: 3, per: 'quarter' }, { v: 'y', l: 'Yearly', months: 12, per: 'year' }];
  const METHODS = [['bank', 'Bank transfer', 'NEFT or RTGS, to the account printed on each invoice.'], ['mandate', 'Auto-debit e-mandate', 'The billing contact approves it once. After that, invoices are paid on their due date.'], ['card', 'Card', 'Card payments carry a 2% processing charge.']];
  const YEARLY_OFF = 0.1, GST = 0.18;
  const trim = (x) => String(x || '').trim();
  const num = (x) => (x === '' || x == null ? 0 : Number(x));
  PH.PLANS = PLANS;

  /* ---------- The price ----------
     Yearly billing takes 10% off the plan's own price. A discount comes off everything that repeats. GST goes on top of both. */
  PH.planCalc = function (st, f, facN) {
    const P = PLANS.find((x) => x.id === st.plan);
    const custom = st.basis === 'custom', cy = CYCLES.find((x) => x.v === st.cycle), m = cy.months;
    const fee = custom ? num(st.fee) : P.price, setup = custom ? num(st.setup) : P.setup;
    const moreUsers = P.users ? Math.max(0, num(st.users) - P.users) : 0, moreFacs = P.fac ? Math.max(0, facN - P.fac) : 0;
    const row = (l, v) => ({ l, v });
    const repeat = [row(P.name + ' plan', fee * m)];
    if (st.cycle === 'y' && fee) repeat.push(row('10% off for yearly billing', -fee * m * YEARLY_OFF));
    if (moreUsers) repeat.push(row(moreUsers + ' extra ' + (moreUsers === 1 ? 'user' : 'users'), moreUsers * P.extra * m));
    if (moreFacs) repeat.push(row(moreFacs + ' extra ' + (moreFacs === 1 ? 'facility' : 'facilities'), moreFacs * EXTRA_FAC * m));
    MONTHLY.forEach((x) => { if (st.add.indexOf(x[0]) > -1) repeat.push(row(x[1], x[2] * m)); });
    const gross = repeat.reduce((a, x) => a + x.v, 0);
    if (st.disc) repeat.push(row(st.disc + '% discount', -gross * st.disc / 100));
    const once = [row('Implementation', setup)].concat(ONCE.filter((x) => st.add.indexOf(x[0]) > -1).map((x) => row(x[1], x[2])));
    const each = repeat.reduce((a, x) => a + x.v, 0), one = once.reduce((a, x) => a + x.v, 0), tax = (each + one) * GST;
    const start = st.bill === 'golive' && f.golive > st.start ? f.golive : st.start;
    const from = start && PH.addDays(start, st.trial === 'trial' ? 14 : 0);
    return {
      P, cy, custom, fee, setup, moreUsers, moreFacs, repeat, once, each, one, tax, first: each + one + tax,
      month: each / m, planMonth: fee * (st.cycle === 'y' ? 1 - YEARLY_OFF : 1) + moreUsers * P.extra + moreFacs * EXTRA_FAC,
      end: st.start ? PH.addDays(PH.addYears(st.start, st.term), -1) : '',
      due: from ? PH.addDays(from, st.net + (st.trial === 'credit' ? 30 : 0)) : ''
    };
  };
  /* What is still missing or wrong in each section. Also tells the KYC step whether an agreement can be drawn up. */
  PH.planErrors = function (st) {
    const e = { plan: {}, invoicing: {}, payment: {}, terms: {} };
    if (!st.start) e.plan.start = 'Pick the start date.'; else if (st.start < PH.TODAY) e.plan.start = 'This date has passed. Pick today or later.';
    if (!num(st.users)) e.plan.users = 'Enter the number of staff users.';
    if (!st.sameAddr) { if (!trim(st.bAddr)) e.invoicing.addr = 'Enter the billing address.'; if (!st.bCity) e.invoicing.city = 'Choose a city from the list.'; if (!/^[0-9]{6}$/.test(st.bPin)) e.invoicing.pin = st.bPin ? 'Enter all 6 digits.' : 'Enter the PIN code.'; }
    if (!st.sameContact && !trim(st.bName)) e.invoicing.name = 'Enter the billing contact.';
    if (!PH.emailOk(st.bEmail)) e.invoicing.email = trim(st.bEmail) ? 'Enter a full email, like accounts@hospital.com.' : 'Enter the billing email.';
    if (st.basis === 'custom') { if (st.setup === '') e.terms.setup = 'Enter the fee, or 0 for none.'; if (!num(st.fee)) e.terms.fee = 'Enter the monthly fee.'; }
    return e;
  };

  const SCENARIOS = [
    { id: 'progress', label: 'In progress' },
    { id: 'fresh', label: 'Just started' },
    { id: 'over', label: 'More than the plan includes' },
    { id: 'custom', label: 'Enterprise, custom contract' },
    { id: 'filled', label: 'All fields correct' },
    { id: 'complete', label: 'All sections complete' },
    { id: 'errors', label: 'Validation errors' },
    { id: 'readonly', label: 'Submitted (read-only)' }
  ];
  /* Every choice starts with the usual answer picked, so only what differs needs a click: Professional, billed yearly for a year
     from the first of next month, paid by bank transfer within 30 days. */
  const usual = () => ({ plan: 'pro', cycle: 'y', term: 1, start: nextMonth(PH.TODAY), users: PLANS[1].users, method: 'bank', net: 30 });
  const nextMonth = (s) => { const y = Number(s.slice(0, 4)), m = Number(s.slice(5, 7)); return (m === 12 ? y + 1 : y) + '-' + String(m % 12 + 1).padStart(2, '0') + '-01'; };
  const preset = function (name) {
    const f = PH.facts(), all = { plan: true, invoicing: true, payment: true, terms: true };
    const s = PH.stepBase(Object.assign(usual(), {
      po: '', sameAddr: true, bAddr: '', bCity: '', bPin: '', sameContact: true, bName: '', bEmail: '',
      basis: 'standard', setup: '', fee: '', add: [], disc: 0, act: 'paid', bill: 'start', trial: 'none', ifs: false, open: 'plan'
    }));
    if (name === 'fresh') return s;
    const inv = { po: String(f.p.slug || 'riverside').split('-')[0].toUpperCase().slice(0, 6) + '/PO/2026/118', bEmail: 'accounts@' + f.domain };
    if (name === 'progress') return Object.assign(s, { term: 2, confirmed: { plan: true }, open: 'invoicing' });
    Object.assign(s, inv, { term: 2, add: ['mig', 'abdm'], confirmed: Object.assign({}, all), open: null });
    /* A finished contract starts on the day the provider goes live */
    if (f.p.golive > PH.TODAY) s.start = f.p.golive;
    if (name === 'over') Object.assign(s, { plan: 'starter', cycle: 'm', users: 30, confirmed: {}, open: 'plan' });
    if (name === 'custom') Object.assign(s, { plan: 'ent', users: 250, basis: 'custom', setup: 600000, fee: 300000, add: ['sup', 'mig', 'integ'], disc: 10, bill: 'golive', confirmed: { plan: true, invoicing: true, payment: true }, open: 'terms' });
    if (name === 'filled') s.open = 'all';
    if (name === 'readonly') s.ro = true;
    if (name === 'errors') Object.assign(s, { start: '2026-11-12', users: '', bEmail: 'accounts@' + String(f.domain).split('.')[0], sameContact: false, bName: '', basis: 'custom', setup: '', fee: '', confirmed: {}, tried: Object.assign({}, all), open: 'plan' });
    return s;
  };

  /* ---------- Values for the page ---------- */
  const NAMES = { plan: 'Plan and contract', invoicing: 'Invoicing', payment: 'Payment', terms: 'Commercial terms' };
  function vals(me) {
    const st = me.state, f = PH.facts(), facs = PH.facilityNames(), C = PH.planCalc(st, f, facs.length), all = PH.planErrors(st);
    const errs = {};
    Object.keys(all).forEach((k) => { errs[k] = Object.keys(all[k]).length; });
    const contact = f.contact || { name: '', role: '', email: '' };
    const who = st.sameContact ? contact.name : trim(st.bName), method = METHODS.find((x) => x[0] === st.method);
    const S = PH.sections(me, {
      order: ['plan', 'invoicing', 'payment', 'terms'], names: NAMES, errs, next: 'KYC', doneText: 'Plan and billing is complete.',
      sums: {
        plan: [C.P.name, C.cy.l, st.term + (st.term === 1 ? ' year' : ' years') + (st.start ? ' from ' + PH.fmtDay(st.start) : ''), st.users + ' users'].join(' · '),
        invoicing: [who, st.bEmail].filter(Boolean).join(' · '),
        payment: method[1] + ' · Net ' + st.net,
        terms: (C.custom ? 'Custom contract' : 'Standard plan') + ' · First invoice ' + PH.inr(C.first)
      }
    });
    const put = (k) => (v) => me.put({ [k]: v }), typed = (k) => (ev) => me.put({ [k]: ev.target.value });
    const e = {};
    ['plan', 'invoicing', 'payment', 'terms'].forEach((k) => { e[k] = S.sec[k].seen ? all[k] : {}; });
    /* A new plan brings its own number of users, unless someone typed another number, and its own prices. Enterprise is always quoted. */
    const choose = (P) => {
      const keep = !P.users || (st.users !== '' && !PLANS.some((x) => x.users === num(st.users)));
      me.put(Object.assign({ plan: P.id, users: keep ? st.users : P.users }, P.from ? { basis: 'custom', setup: P.setup, fee: P.price } : { basis: 'standard', setup: '', fee: '' }));
    };
    const toggle = (id) => () => me.put({ add: st.add.indexOf(id) > -1 ? st.add.filter((x) => x !== id) : st.add.concat([id]) });
    const boxes = (list) => list.map((x) => ({ id: x[0], l: x[1], v: PH.inr(x[2]), on: st.add.indexOf(x[0]) > -1, pick: toggle(x[0]) }));
    const extra = C.moreFacs;
    const monthly = [{ id: 'fac', l: extra > 1 ? 'Extra facility × ' + extra : 'Extra facility', v: PH.inr(EXTRA_FAC * (extra || 1)), on: !!extra, auto: true }].concat(boxes(MONTHLY));
    const over = [C.moreUsers ? C.moreUsers + (C.moreUsers === 1 ? ' user' : ' users') : '', C.moreFacs ? C.moreFacs + (C.moreFacs === 1 ? ' facility' : ' facilities') : ''].filter(Boolean).join(' and ');
    const page = PH.shell(me, { step: 'plan', title: f.name, left: S.left, can: !S.todo.length, check: S.check });
    return Object.assign(page, {
      st, sec: S.sec, e, C, inr: PH.inr, day: (s) => (s ? PH.fmtDay(s) : ''), put, typed,
      plans: PLANS.map((P) => ({ id: P.id, name: P.name, from: !!P.from, price: PH.inr(P.price), rows: P.rows, on: st.plan === P.id, pick: () => choose(P), tip: P.extra ? 'Each user over ' + P.users + ' costs ' + PH.inr(P.extra) + ' a month.' : 'Prices are agreed in the contract. These are the starting points.' })),
      cycles: CYCLES, terms: [1, 2, 3].map((v) => ({ v, l: v + (v === 1 ? ' year' : ' years') })), nets: [15, 30, 45, 60].map((v) => ({ v, l: 'Net ' + v })), discs: [0, 5, 10, 15].map((v) => ({ v, l: v ? v + '%' : 'None' })),
      bases: [{ v: 'standard', l: 'Standard plan' }, { v: 'custom', l: 'Custom contract' }], bills: [{ v: 'start', l: 'Contract start' }, { v: 'golive', l: 'Go-live' }],
      onUsers: (ev) => { const v = ev.target.value.replace(/[^0-9]/g, '').slice(0, 5); ev.target.value = v; me.put({ users: v === '' ? '' : Number(v) }); },
      over, overCost: PH.inr(C.moreUsers * C.P.extra + C.moreFacs * EXTRA_FAC), facN: facs.length,
      estimate: PH.inr(C.planMonth) + ' a month',
      gst: f.gst, gstin: f.gstin, addr: f.addr, contact,
      onPin: (ev) => { const v = ev.target.value.replace(/[^0-9]/g, '').slice(0, 6); ev.target.value = v; me.put({ bPin: v }); },
      methods: METHODS.map((x) => ({ id: x[0], l: x[1], tip: x[2], on: st.method === x[0], pick: () => me.put({ method: x[0] }) })),
      monthly, once: boxes(ONCE), setBasis: (v) => me.put(v === 'custom' ? { basis: v, setup: st.setup === '' ? C.P.setup : st.setup, fee: st.fee === '' ? C.P.price : st.fee } : { basis: v }),
      stdSetup: C.custom && num(st.setup) !== C.P.setup ? PH.inr(C.P.setup) : '', stdFee: C.custom && num(st.fee) !== C.P.price ? PH.inr(C.P.price) : '',
      onAct: typed('act'), onTrial: typed('trial'), ifs: st.ifs, setIfs: (v) => me.set({ ifs: v }),
      triggered: [['Late payment', '1.5% a month on overdue invoices'], ['Reactivation', '₹25,000 after a suspension'], ['Card payments', '2% processing'], ['Onsite visits', 'Travel at actuals'], ['Extra users', C.P.extra ? PH.inr(C.P.extra) + ' a month each' : 'As per the contract']]
    });
  }

  PH.PlanScreen = {
    name: 'PlanScreen',
    components: { StepShell: PH.StepShell, SecCard: PH.SecCard, InfoTip: PH.InfoTip, DateField: PH.DateField, CityField: PH.CityField, MoneyField: PH.MoneyField, Pick: PH.Pick, Fold: PH.Fold, FullNo: PH.FullNo },
    template: `<step-shell :v="V" about="Pick the plan first. The prices and commercial terms follow from it.">
<sec-card :s="V.sec.plan" :n="1" title="Plan and contract" desc="Plan, billing cycle, term, start date and users" :ro="V.readOnly" :flash="V.flash">
<div class="gr" role="radiogroup" aria-label="Plan">
<label v-for="x in V.plans" :key="x.id" class="pcard" :class="{on: x.on}"><span class="pc-top"><input type="radio" name="plan" :id="'plan-' + x.id" :checked="x.on" @change="x.pick" /><b>{{ x.name }}</b><info-tip :about="'the ' + x.name + ' plan'" :text="x.tip"></info-tip></span>
<span class="pc-price"><small v-if="x.from">From </small><b>{{ x.price }}</b><small> a month</small></span>
<span class="pc-rows"><span v-for="r in x.rows" :key="r[0]"><span>{{ r[0] }}</span><b>{{ r[1] }}</b></span></span></label>
</div>
<div class="gr">
<div>
<div class="lb-r"><span class="lb">Billing cycle</span><info-tip about="the billing cycle" text="Yearly billing takes 10% off the plan price."></info-tip></div>
<pick id="f-cycle" label="Billing cycle" :options="V.cycles" :model-value="V.st.cycle" @update:model-value="V.put('cycle')($event)"></pick>
</div>
<div>
<div class="lb-r"><span class="lb">Contract term</span></div>
<pick id="f-term" label="Contract term" :options="V.terms" :model-value="V.st.term" @update:model-value="V.put('term')($event)"></pick>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-users">Licensed staff users</label><info-tip about="staff users" text="Everyone at the provider who signs in to work. Patients don’t count."></info-tip></div>
<input class="f" id="f-users" inputmode="numeric" autocomplete="off" placeholder="100" :class="{bad: V.e.plan.users}" :aria-invalid="V.e.plan.users ? 'true' : null" :value="V.st.users" @input="V.onUsers" />
<div v-if="V.e.plan.users" class="ferr" data-fx>{{ V.e.plan.users }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-start">Contract start</label></div>
<date-field id="f-start" label="Contract start" placeholder="Pick a date" :bad="!!V.e.plan.start" :model-value="V.st.start" @update:model-value="V.put('start')($event)"></date-field>
<div v-if="V.e.plan.start" class="ferr" data-fx>{{ V.e.plan.start }}</div>
</div>
<div>
<div class="lb-r"><span class="lb">Contract ends</span><info-tip about="the end date" text="Worked out from the start date and the contract term."></info-tip></div>
<div class="calc" :class="{none: !V.C.end}"><span>{{ V.C.end ? V.day(V.C.end) : 'Needs a start date' }}</span></div>
</div>
<div>
<div class="lb-r"><span class="lb">Estimated price</span><info-tip about="the estimated price" text="The plan, plus users and facilities over its limits. Additional charges, discounts and 18% GST are worked out under Commercial terms."></info-tip></div>
<div class="calc"><b :key="V.estimate" data-fx>{{ V.estimate }}</b></div>
</div>
</div>
<div v-if="V.over" class="note" :key="V.over" data-fx><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg><span>{{ V.over }} more than {{ V.C.P.name }} includes. That adds {{ V.overCost }} a month.</span></div>
</sec-card>

<sec-card :s="V.sec.invoicing" :n="2" title="Invoicing" desc="Where invoices go and who gets them" :ro="V.readOnly" :flash="V.flash">
<div class="gr">
<full-no label="GSTIN on invoices" what="GSTIN" tip="From the Organisation step. Change it there." :text="V.gst === 'none' ? 'Not registered for GST' : V.gst === 'pending' ? 'GST registration applied for' : V.gstin || 'Not added yet'" :ok="V.gst === 'reg' && !!V.gstin"></full-no>
<div>
<div class="lb-r"><label class="lb" for="f-po">Purchase order no. <small>(optional)</small></label><info-tip about="the purchase order number" text="Printed on every invoice if the provider needs it."></info-tip></div>
<input class="f mono" id="f-po" autocomplete="off" spellcheck="false" placeholder="KDH/PO/2026/118" :value="V.st.po" @input="V.typed('po')($event)" />
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Billing address</h3></div>
<label class="ck"><input type="checkbox" :checked="V.st.sameAddr" @change="V.put('sameAddr')($event.target.checked)" />Same as the registered address</label>
<div v-if="V.st.sameAddr" class="gr"><div class="s2"><div class="calc" :class="{none: !V.addr}"><span>{{ V.addr || 'Not added yet' }}</span></div></div></div>
<div v-else class="gr" data-fx>
<div><div class="lb-r"><label class="lb" for="f-baddr">Building, street and area</label></div><input class="f" id="f-baddr" autocomplete="off" :class="{bad: V.e.invoicing.addr}" :aria-invalid="V.e.invoicing.addr ? 'true' : null" :value="V.st.bAddr" @input="V.typed('bAddr')($event)" /><div v-if="V.e.invoicing.addr" class="ferr" data-fx>{{ V.e.invoicing.addr }}</div></div>
<div><div class="lb-r"><label class="lb" for="f-bcity">City</label></div><city-field id="f-bcity" :bad="!!V.e.invoicing.city" :model-value="V.st.bCity" @update:model-value="V.put('bCity')($event)"></city-field><div v-if="V.e.invoicing.city" class="ferr" data-fx>{{ V.e.invoicing.city }}</div></div>
<div><div class="lb-r"><label class="lb" for="f-bpin">PIN code</label></div><input class="f" id="f-bpin" inputmode="numeric" autocomplete="off" :class="{bad: V.e.invoicing.pin}" :aria-invalid="V.e.invoicing.pin ? 'true' : null" :value="V.st.bPin" @input="V.onPin" /><div v-if="V.e.invoicing.pin" class="ferr" data-fx>{{ V.e.invoicing.pin }}</div></div>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Billing contact</h3></div>
<label class="ck"><input type="checkbox" :checked="V.st.sameContact" @change="V.put('sameContact')($event.target.checked)" />Same as the primary contact</label>
<div class="gr">
<div><div class="lb-r"><label class="lb" for="f-bname">Name</label></div><input class="f" id="f-bname" autocomplete="off" placeholder="Kiran Patel" :disabled="V.st.sameContact" :class="{bad: V.e.invoicing.name}" :aria-invalid="V.e.invoicing.name ? 'true' : null" :value="V.st.sameContact ? V.contact.name : V.st.bName" @input="V.typed('bName')($event)" /><div v-if="V.e.invoicing.name" class="ferr" data-fx>{{ V.e.invoicing.name }}</div></div>
<div><div class="lb-r"><label class="lb" for="f-bemail">Billing email</label><info-tip about="the billing email" text="Invoices and payment reminders go here. A shared inbox works best."></info-tip></div><input class="f" type="email" id="f-bemail" autocomplete="off" spellcheck="false" placeholder="accounts@hospital.com" :class="{bad: V.e.invoicing.email}" :aria-invalid="V.e.invoicing.email ? 'true' : null" :value="V.st.bEmail" @input="V.typed('bEmail')($event)" /><div v-if="V.e.invoicing.email" class="ferr" data-fx>{{ V.e.invoicing.email }}</div></div>
</div>
</div>
</sec-card>

<sec-card :s="V.sec.payment" :n="3" title="Payment" desc="Payment method and terms" :ro="V.readOnly" :flash="V.flash">
<div>
<div class="lb-r"><span class="lb" id="pay-l">Payment method</span></div>
<div class="gr" role="radiogroup" aria-labelledby="pay-l"><label v-for="x in V.methods" :key="x.id" class="ob"><input type="radio" name="method" :checked="x.on" @change="x.pick" /><span>{{ x.l }}</span><info-tip :about="x.l" :text="x.tip"></info-tip></label></div>
</div>
<div class="gr"><div>
<div class="lb-r"><span class="lb">Payment terms</span><info-tip about="payment terms" text="How many days they have to pay after the invoice date."></info-tip></div>
<pick id="f-net" label="Payment terms" :options="V.nets" :model-value="V.st.net" @update:model-value="V.put('net')($event)"></pick>
</div></div>
</sec-card>

<sec-card :s="V.sec.terms" :n="4" title="Commercial terms" desc="Fees, additional charges, discount and the first invoice" :ro="V.readOnly" :flash="V.flash">
<div class="gr">
<div>
<div class="lb-r"><span class="lb">Pricing basis</span><info-tip about="the pricing basis" text="A custom contract lets you change the fees. Enterprise is always a custom contract."></info-tip></div>
<pick v-if="V.C.P.id !== 'ent'" id="f-basis" label="Pricing basis" :options="V.bases" :model-value="V.st.basis" @update:model-value="V.setBasis"></pick>
<div v-else class="calc"><span>Custom contract</span></div>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-setup">Implementation fee <small>once</small></label></div>
<money-field v-if="V.C.custom" id="f-setup" :bad="!!V.e.terms.setup" :model-value="V.st.setup" @update:model-value="V.put('setup')($event)"></money-field><div v-else class="calc"><span>{{ V.inr(V.C.setup) }}</span></div>
<div v-if="V.e.terms.setup" class="ferr" data-fx>{{ V.e.terms.setup }}</div><div v-else-if="V.stdSetup" class="hn" data-fx>Standard is {{ V.stdSetup }}</div>
</div>
<div>
<div class="lb-r"><label class="lb" for="f-fee">Recurring fee <small>a month</small></label></div>
<money-field v-if="V.C.custom" id="f-fee" :bad="!!V.e.terms.fee" :model-value="V.st.fee" @update:model-value="V.put('fee')($event)"></money-field><div v-else class="calc"><span>{{ V.inr(V.C.fee) }}</span></div>
<div v-if="V.e.terms.fee" class="ferr" data-fx>{{ V.e.terms.fee }}</div><div v-else-if="V.stdFee" class="hn" data-fx>Standard is {{ V.stdFee }}</div>
</div>
</div>
<div class="sub">
<div class="sub-h"><h3>Additional charges</h3></div>
<div role="group" aria-label="Monthly charges"><div class="lb-r"><span class="lb">Every month</span><info-tip about="monthly charges" :text="'Extra facility is worked out from the ' + V.facN + ' in the Facilities step and what the plan includes.'"></info-tip></div>
<div class="gr tight"><label v-for="x in V.monthly" :key="x.id" class="ob" :class="{auto: x.auto}"><input type="checkbox" :checked="x.on" :disabled="x.auto" @change="x.pick" /><span>{{ x.l }}</span><b>{{ x.v }}</b></label></div></div>
<div role="group" aria-label="One-time charges"><div class="lb-r"><span class="lb">One-time</span></div>
<div class="gr tight"><label v-for="x in V.once" :key="x.id" class="ob"><input type="checkbox" :checked="x.on" @change="x.pick" /><span>{{ x.l }}</span><b>{{ x.v }}</b></label></div></div>
<fold id="ifs" label="Charged only if they apply" :count="5" :model-value="V.ifs" @update:model-value="V.setIfs"><dl class="gr ifs"><div v-for="x in V.triggered" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></fold>
</div>
<div class="sub">
<div class="sub-h"><h3>Discount and dates</h3></div>
<div class="gr">
<div><div class="lb-r"><span class="lb">Discount</span><info-tip about="the discount" text="Comes off the recurring charges. One-time fees aren’t discounted."></info-tip></div><pick label="Discount" :options="V.discs" :model-value="V.st.disc" @update:model-value="V.put('disc')($event)"></pick></div>
<div><div class="lb-r"><span class="lb">Billing starts</span></div><pick label="Billing starts" :options="V.bills" :model-value="V.st.bill" @update:model-value="V.put('bill')($event)"></pick></div>
<div><div class="lb-r"><label class="lb" for="f-act">Service activation</label><info-tip about="service activation" text="When staff can start using the modules."></info-tip></div><select class="f" id="f-act" :value="V.st.act" @change="V.onAct"><option value="paid">After the first payment</option><option value="golive">On go-live</option><option value="credit">On approved credit terms</option></select></div>
<div><div class="lb-r"><label class="lb" for="f-trial">Trial or credit</label></div><select class="f" id="f-trial" :value="V.st.trial" @change="V.onTrial"><option value="none">None</option><option value="trial">14-day trial</option><option value="credit">30-day credit</option></select></div>
<div><div class="lb-r"><span class="lb">First invoice due</span><info-tip about="the due date" text="When billing starts, plus any trial or credit, plus the payment terms."></info-tip></div><div class="calc" :class="{none: !V.C.due}"><span>{{ V.C.due ? V.day(V.C.due) : 'Needs a start date' }}</span></div></div>
</div>
</div>
<div class="psum" role="group" aria-label="First invoice">
<div><h4>Every {{ V.C.cy.per }}</h4><dl><div v-for="x in V.C.repeat" :key="x.l"><dt>{{ x.l }}</dt><dd :class="{off: x.v < 0}">{{ x.v < 0 ? '−' + V.inr(-x.v) : V.inr(x.v) }}</dd></div></dl></div>
<div><h4>One-time</h4><dl><div v-for="x in V.C.once" :key="x.l"><dt>{{ x.l }}</dt><dd>{{ V.inr(x.v) }}</dd></div></dl></div>
<div class="tot"><h4>First invoice</h4><dl><div><dt>Every {{ V.C.cy.per }}</dt><dd>{{ V.inr(V.C.each) }}</dd></div><div><dt>One-time</dt><dd>{{ V.inr(V.C.one) }}</dd></div><div><dt>GST, 18%</dt><dd>{{ V.inr(V.C.tax) }}</dd></div><div class="sum"><dt>Total</dt><dd :key="V.C.first" data-fx>{{ V.inr(V.C.first) }}</dd></div></dl></div>
</div>
</sec-card>
</step-shell>`,
    setup() { const me = PH.stepSelf(); return { V: Vue.computed(() => vals(me)) }; }
  };

  const ACT = { paid: 'After the first payment', golive: 'On go-live', credit: 'On approved credit terms' }, TRIAL = { none: 'None', trial: '14-day trial', credit: '30-day credit' };
  const recap = (st, V) => {
    const C = V.C, years = st.term + (st.term === 1 ? ' year' : ' years'), money = (x) => [x.l, x.v < 0 ? '−' + PH.inr(-x.v) : PH.inr(x.v)];
    return {
      rows: [['Plan', C.P.name + ' · ' + C.cy.l], ['Contract', years + (st.start ? ' from ' + PH.fmtDay(st.start) : '')], ['First invoice', PH.inr(C.first)]],
      groups: [
        ['Plan and contract', [['Plan', C.P.name], ['Billing cycle', C.cy.l], ['Term', years], ['Starts', V.day(st.start)], ['Ends', V.day(C.end)], ['Staff users', String(st.users)]]],
        ['Invoicing', [
          ['GSTIN', st.gst === 'none' ? 'Not registered for GST' : V.gstin, !!V.gstin], ['Purchase order', st.po || 'None', !!st.po], ['Billing address', st.sameAddr ? V.addr : [st.bAddr, st.bCity, st.bPin].map(trim).filter(Boolean).join(', ')],
          ['Billing contact', st.sameContact ? V.contact.name : trim(st.bName)], ['Billing email', trim(st.bEmail)]
        ]],
        ['Payment', [['Method', V.methods.find((x) => x.on).l], ['Terms', 'Net ' + st.net]]],
        ['Commercial terms', [['Pricing', C.custom ? 'Custom contract' : 'Standard plan'], ['Discount', st.disc ? st.disc + '%' : 'None'], ['Billing starts', st.bill === 'golive' ? 'Go-live' : 'Contract start'], ['Activation', ACT[st.act]], ['Trial or credit', TRIAL[st.trial]]]],
        ['First invoice', C.repeat.concat(C.once).map(money).concat([['GST, 18%', PH.inr(C.tax)], ['Total', PH.inr(C.first)], ['Due', V.day(C.due)]])]
      ]
    };
  };

  PH.defineStep('plan', {
    screen: 'PlanScreen', scenarios: SCENARIOS, preset, page: vals, recap,
    def: (p) => { const k = PH.stageOf(p, 'plan'); return p.isNew ? 'fresh' : k === 'done' ? 'complete' : k === 'progress' ? 'progress' : 'fresh'; }
  });
})();
