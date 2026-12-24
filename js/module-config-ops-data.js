/* Module catalogue: what the pages after Forms and approval hold, from Scheduling to Publish history. The wording and the values come from the screens of the old app.
   It adds to what js/module-config-data.js holds, and js/module-config-ops.js draws it. */
(function () {
  const D = PH.CFG_DATA, short = (id) => D.CAPS.find((x) => x.id === id).l;
  const sw = (sec, cat) => (id, l, about) => ({ id, l, k: 'sw', tpl: true, about, cat, sec });
  /* pick: one of a few. multi: any of them, kept as one line of text. text: typed in. */
  const pick = (id, l, opts, tpl) => ({ id, l, k: 'pick', opts, tpl }), multi = (id, l, opts, n) => ({ id, l, k: 'multi', opts, tpl: opts.slice(0, n).join(', ') }), text = (id, l, tpl) => ({ id, l, k: 'text', tpl });
  const at = (sec, rows) => rows.map((x) => Object.assign(x, { sec }));

  /* ---------- Scheduling ---------- */
  const SCHED = at('scheduling', [pick('slot', 'Default session length', ['30 min', '45 min', '60 min'], '45 min'), pick('repeat', 'Recurring sessions', ['Weekly pattern', 'Book one at a time'], 'Weekly pattern'), pick('buffer', 'Room turnaround buffer', ['0 min', '10 min', '15 min'], '10 min')]);
  const ROOMS = [['Gym A', '3 bays, parallel bars, treadmill 2'], ['Gym B', '2 bays, tilt table'], ['OT room', 'ADL kitchen, hand therapy'], ['Speech room', 'Shared by speech and swallowing'], ['Consult room 1', 'Rehab consultant']];

  /* ---------- Billing options ---------- */
  const pay = sw('billing', 'How patients pay'), PAY = [pay('pay_visit', 'Pay per visit'), pay('pay_pack', 'Packages'), pay('pay_ins', 'Insurance and pre-authorisation')];
  /* What new patients are offered. A line goes when the way to pay or the discipline behind it is off, and the last package needs two disciplines. */
  const FROM = 'sessions from the KD rate list', DISC = ['physio', 'ot', 'speech', 'swallow', 'psych', 'nutrition'];
  const OFFERS = [{ l: 'Pay per visit', by: 'price from the KD rate list', pay: 'pay_visit' }]
    .concat(DISC.map((d) => ({ l: short(d) + ' package', by: FROM, pay: 'pay_pack', disc: d })), [{ l: 'Multidisciplinary package', by: 'only services in the plan', pay: 'pay_pack', many: true }, { l: 'Insurance pre-authorisation tracking', by: '', pay: 'pay_ins' }]);

  /* ---------- Rates and packages ---------- */
  const TH = 'Therapies and session types';
  const RATES = [[TH, 8], ['Condition templates', 6], ['Goal library', 6], ['Precautions', 8], ['Outcome measures', 6], ['Exercise library', 6], ['Packages', 3]];
  const THERAPIES = [
    ['t_physio', 'Physiotherapy', 45, 1500, '1:1, physiotherapist'], ['t_ot', 'Occupational therapy', 45, 1400, '1:1, occupational therapist'], ['t_speech', 'Speech therapy', 45, 1200, '1:1, speech therapist'],
    ['t_cog', 'Cognitive therapy', 45, 1200, '1:1, occupational therapist or psychologist'], ['t_swallow', 'Swallow therapy', 30, 1000, '1:1, swallowing therapist'], ['t_psych', 'Psychology', 50, 1500, '1:1, psychologist'],
    ['t_diet', 'Nutrition consult', 30, 800, '1:1, nutritionist'], ['t_group', 'Group class', 60, 600, 'up to 8, led by a physiotherapist']
  ].map((x) => ({ id: x[0], l: x[1], len: x[0] + '_len', rate: x[0] + '_rate', by: x[4], mins: x[2], price: x[3] }));
  const THERAPY_SETS = at('rates', THERAPIES.reduce((a, x) => a.concat({ id: x.id, l: TH + ': ' + x.l, k: 'sw', tpl: true }, { id: x.len, l: x.l + ': session length', k: 'num', unit: 'min', inc: 5, min: 5, tpl: x.mins }, { id: x.rate, l: x.l + ': session rate', k: 'num', unit: '₹', inc: 100, min: 0, tpl: x.price }), []));

  /* ---------- Billing rules ---------- */
  /* fix: a line that can only be read. The next number starts with the prefix. */
  const RULES = [
    { h: 'Collection', rows: [multi('modes', 'Payment modes', ['UPI', 'Card', 'Cash', 'Net banking'], 3), pick('gateway', 'Gateway', ['Razorpay', 'PayU', 'Hospital POS'], 'Razorpay'), text('merchant', 'Merchant ID', 'rzp_live_KDH4471'), { l: 'Status', ok: true, fix: () => 'Test payment ₹1, passed Sat 14 Nov 2026' }, { l: 'Settlement account', fix: () => 'HDFC Bank ••4471, from the cancelled cheque in KYC' }] },
    { h: 'Invoices and receipts', rows: [text('prefix', 'Invoice prefix', 'KDH/RH/26-27/'), { l: 'Next number', mono: true, fix: (v) => v('prefix') + '00041' }, { l: 'Tax treatment', fix: () => 'Healthcare services, GST exempt (SAC 9993)' }, multi('receipts', 'Send receipts by', ['WhatsApp', 'Email', 'Print'], 2)] },
    { h: 'Packages and refunds', rows: [pick('valid', 'Package valid for', ['30 days', '60 days', '90 days'], '90 days'), pick('unused', 'Unused sessions', ['Refund', 'Keep as credit', 'Ask each time'], 'Ask each time'), pick('refund', 'Refund approval above', ['₹2,000', '₹5,000', '₹10,000'], '₹5,000'), pick('cashdiff', 'Cash difference limit', ['₹200', '₹500', '₹1,000'], '₹500')] },
    { h: 'Insurance', rows: [multi('tpas', 'Accepted TPAs', ['Medi Assist', 'Star Health', 'MD India', 'Paramount Health', 'Vidal Health'], 2), pick('preauth', 'Pre-auth before first session', ['Required', 'Optional'], 'Required')] }
  ];
  const RULE_SETS = at('billrules', RULES.reduce((a, g) => a.concat(g.rows.filter((x) => x.id)), []));

  /* ---------- Patient experience and Reports ---------- */
  const app = sw('experience', 'Patient app and communications'), rep = sw('reports', 'Reports');
  const APP = [app('x_home', 'Home exercises with approved media', 'Session note offers “send home programme”'), app('x_prom', 'Outcome questionnaires (PROM)', 'Progress tab can send questionnaires'), app('x_prem', 'Experience survey (PREM)', 'After session 3 and at discharge'), app('x_feed', 'Therapist feedback', 'Patient feedback page and patient-app form')];
  const REPORTS = [rep('rp_dash', 'Department dashboard', 'Drop-out, outcomes, experience, capacity'), rep('rp_use', 'Therapist utilisation', 'Booked and delivered minutes'), rep('rp_out', 'Outcome reports', 'Per discipline measure'), rep('rp_fin', 'Financial reports', 'Revenue, collections, packages')];
  const MEASURES = [['physio', 'Berg balance, 10 m walk, pain'], ['ot', 'Barthel index'], ['speech', 'Aphasia severity (BDAE)'], ['swallow', 'Functional oral intake scale (FOIS)'], ['psych', 'PHQ-9, synthetic example'], ['nutrition', 'MUST screen, synthetic example']].map((x) => ({ id: x[0], l: short(x[0]), by: x[1] }));

  /* ---------- Preview ---------- */
  const PREVIEWS = [['Physio Clinic', 'Walkthrough 1, Sunrise Physio Clinic'], ['Physio and Swallowing', 'Walkthrough 2, Lakeview Neuro Rehab'], ['Hospital Rehab, KD gaps', 'Walkthrough 3, Hospital Rehab profile'], ['Multidisciplinary Rehab Centre', 'Harbour Rehab Centre']];
  const COMBOS = ['Physio only', 'OT only', 'Physio and swallowing', 'Multidisciplinary centre'];

  /* ---------- Publish history ---------- */
  const OLDER = [['Meera Patel', 3], ['Lata Desai', 3]];
  const VERSIONS = [
    { ver: 4, on: '2026-11-03', who: 'Dr Saril V.S', what: 'Swallowing therapy added as its own discipline' }, { ver: 3, on: '2026-10-15', who: 'Dr Saril V.S', what: 'Home visits enabled' },
    { ver: 2, on: '2026-10-01', who: 'Vishwas Karulkar', what: 'IPD bedside assessment and IPD-to-OPD handover' }, { ver: 1, on: '2026-09-20', who: 'Vishwas Karulkar', what: 'Started from the Hospital Rehab Department preset' }
  ];

  D.SETTINGS.push(...SCHED, ...PAY, ...THERAPY_SETS, ...RULE_SETS, ...APP, ...REPORTS);
  Object.assign(D, { SCHED, ROOMS, OFFERS, RATES, THERAPIES, RULES, MEASURES, PREVIEWS, COMBOS, OLDER, VERSIONS, /* What every provider profile switches on */ PRESET: PAY.concat(APP, REPORTS).map((x) => x.id) });
})();
