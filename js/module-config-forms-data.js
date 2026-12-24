/* Module catalogue: what the four pages under Forms and approval hold. All of it comes from the screens of the old app.
   What a provider can change joins the settings in js/module-config-data.js. js/module-config-forms.js draws the pages. */
(function () {
  const D = PH.CFG_DATA;

  /* ---------- Sign-off and approvals ---------- */
  /* The old screen also offered the head therapist and the treating clinician. A physician always signs, so they are gone. */
  const SIGNERS = ['Rehab consultant', 'Rehab consultant or HOD'];
  /* no: why this person can't be chosen */
  const APPROVERS = [
    { id: 'Head of Rehab', who: 'Dr Saril V.S' },
    { id: 'Rehab consultant', who: 'Dr Anirudh Chirania' },
    { id: 'Clinical lead, Physiotherapy', who: 'Neha Shah', no: 'Not authorised to approve governance changes' },
    { id: 'KD medical director', who: 'Dr Adit Desai', no: 'On leave until 2 Dec 2026, unavailable' }
  ];
  const FINANCE = 'Sunil Mehra';

  /* ---------- Forms and messages ---------- */
  const FORMS = [
    ['physio', 'Physiotherapy assessment', 'OPD assessment', 'Therapist'], ['ot', 'OT assessment', 'OPD assessment', 'Therapist'],
    ['speech', 'Speech and language assessment', 'OPD assessment', 'Therapist'], ['swallow', 'Swallowing assessment', 'OPD assessment', 'Therapist'],
    ['consent', 'Therapy consent', 'Registration', 'Patient'], ['abdm', 'Data-sharing consent, ABDM', 'Registration', 'Patient'],
    /* Without it there would be nothing for the physician to approve */
    ['plan', 'Care plan', 'Care plan sign-off', 'Physician', true],
    ['discharge', 'Discharge summary', 'Discharge', 'Physician'], ['receipt', 'Receipt and invoice', 'Payment', 'Billing']
  ].map((x) => ({ id: 'fm_' + x[0], l: x[1], at: x[2], by: x[3], lock: !!x[4], k: 'sw', tpl: true, sec: 'forms', cat: '' }));
  const WAYS = ['SMS', 'WhatsApp', 'Email'];
  const MESSAGES = [
    ['booked', 'Booking confirmed', 'Book visit', 'SMS, WhatsApp'], ['reminder', 'Reminder, evening before', 'Each session', 'WhatsApp'],
    ['token', 'Token at check-in', 'Check in', 'SMS'], ['missed', 'Missed session follow-up', '2 h after a no-show', 'WhatsApp'],
    ['plan', 'Care plan shared', 'Care plan signed', 'WhatsApp, Email'], ['home', 'Home exercises sent', 'After each session', 'WhatsApp'],
    ['discharge', 'Discharge summary shared', 'Discharge signed', 'WhatsApp, Email'], ['feedback', 'Feedback request', '7 days after discharge', 'SMS, WhatsApp']
  ].map((x) => ({ id: 'ms_' + x[0], l: 'Message: ' + x[1], short: x[1], when: x[2], k: 'ways', tpl: x[3], sec: 'forms' }));

  D.SETTINGS = D.SETTINGS.concat([
    /* The old screen marks the sign-off as a local change and doesn't say what the template has */
    { id: 'signoff', l: 'Care-plan sign-off', k: 'pick', opts: SIGNERS, tpl: '', sec: 'signoff' },
    { id: 'approver', l: 'Clinical approver for configuration changes', k: 'pick', opts: APPROVERS.map((x) => x.id), tpl: APPROVERS[0].id, sec: 'signoff' },
    { id: 'letterhead', l: 'Letterhead', k: 'pick', opts: ['KD Hospitals letterhead', 'Plain'], tpl: 'KD Hospitals letterhead', sec: 'forms' },
    { id: 'doclang', l: 'Patient documents', k: 'pick', opts: ['English', 'English + Gujarati'], tpl: 'English + Gujarati', sec: 'forms' }
  ], FORMS.filter((x) => !x.lock), MESSAGES);

  /* ---------- Note templates ---------- */
  const THREE = 'Physio, OT, Speech', ALL = 'OPD, IPD, Home';
  const NOTES = [
    { id: 'soap-2-1', l: 'SOAP progress note', v: '2.1', s: 'draft', note: 'Effective 3 Dec 2026 when published', disc: THREE, care: ALL },
    { id: 'soap-2-0', l: 'SOAP progress note', v: '2.0', s: 'pub', note: 'Since 1 Oct 2026, used by 3 hospitals', disc: THREE, care: ALL },
    { id: 'session-3-1', l: 'Structured session note', v: '3.1', s: 'pub', note: 'Since 1 Aug 2026', disc: 'All disciplines', care: 'OPD' },
    { id: 'ot-1-2', l: 'OT daily note', v: '1.2', s: 'pub', note: 'Since 15 Sep 2026', disc: 'Occupational therapy', care: 'OPD, IPD' },
    { id: 'speech-1-0', l: 'Speech session note', v: '1.0', s: 'review', note: 'Reviewer, Dr Anita Kulkarni', disc: 'Speech therapy', care: 'OPD' },
    { id: 'legacy-1-4', l: 'Rehab progress note (legacy)', v: '1.4', s: 'retired', note: 'Retired 30 Sep 2026, history kept', disc: 'Physio', care: 'OPD' }
  ];
  const SHAPE = 'Relabel, add shortcuts';
  const NOTE_FIELDS = [
    { id: 'S', l: 'Subjective', why: 'What the patient or family reports', req: true, can: SHAPE, eg: 'Reports less pain on stairs.' },
    { id: 'O', l: 'Objective', why: 'Measured today, with source and time', req: true, can: SHAPE, eg: 'BP 132/84 mmHg, measured 10:18, Neha Shah' },
    { id: 'A', l: 'Assessment', why: 'Clinical interpretation', req: true, can: SHAPE, eg: 'Progressing as planned.' },
    { id: 'P', l: 'Plan', why: 'Next steps within the approved plan', req: true, can: SHAPE, eg: 'Continue current plan.' },
    { id: 'G', l: 'Goals reviewed', why: 'Care-plan goals touched today', req: false, can: 'Hide' },
    { id: 'H', l: 'Home programme changes', why: 'Exercises added or changed', req: false, can: 'Hide' }
  ];
  const NOTE_FIXED = ['Patient and episode identity', 'Author and role', 'Encounter reference', 'Signature', 'Timestamps', 'Audit history'];
  const NOTE_FOR = [['Tenants', 'All hospitals with Rehabilitation'], ['Facilities', 'Any'], ['Department', 'Rehabilitation'], ['Disciplines', 'Physiotherapy, OT, Speech'], ['Care settings', 'OPD, IPD, Home care'], ['Note type', 'Progress note']];
  const NOTE_WHO = [
    ['Platform clinical content', 'Create versions, edit fields, submit for review'],
    ['Platform clinical reviewer', 'Approve and publish platform templates'],
    ['Hospital clinical administrator', 'Create a local version within the editable fields'],
    ['Hospital clinical approver', 'Approve the hospital’s local version. PositiveHealth staff cannot approve for a hospital.'],
    ['Clinicians', 'Use the published version. Cannot change templates.']
  ];

  /* ---------- Ownership and permissions ---------- */
  /* Who may change a setting */
  const OWNERS = [
    { id: 'E', l: 'Editable by hospital', dot: '#2E9E6A' }, { id: 'A', l: 'Hospital approval required', dot: '#4650C6' },
    { id: 'C', l: 'Platform controlled', dot: '#8C93AE' }, { id: 'P', l: 'Platform approval required', dot: '#C27803' }
  ];
  const FM = 'Finance manager', HOD = 'Rehab HOD', FO = 'Front office manager', ADMIN = 'Hospital administrator', KADMIN = 'KD hospital administrator', FIN = 'Hospital finance approval', OPS = 'Hospital operational approval', NONE = 'None, saved with history';
  /* One row: setting, value, who may change it, who edits it, who approves, where the value comes from (O the hospital, I the platform,
     N the hospital can't replace it), its limit, and live, the settings on another page that the row follows. */
  const g = (h, rows) => ({ h, rows });
  const kd = (l, v, o, by, ok) => [l, v, o, by, ok, 'O'];
  const com = (l, v, lim) => kd(l, v, 'E', 'KD finance head', 'Finance head').concat(lim || ''), ope = (l, v, lim) => kd(l, v, 'E', KADMIN, ADMIN).concat(lim || '');
  const saf = (l, v, lim) => kd(l, v, 'A', 'KD clinical governance (Head of Rehab or medical director)', 'Clinical governance').concat(lim || ''), cap = (l, v) => [l, v, 'C', 'PositiveHealth Platform', 'Platform clinical safety review', 'N', 'Protected, a tenant cannot exceed it'];
  const OWNERSHIP = [
    g('Rates and packages', [
      ['Session rate', 'Template rates, physio {t_physio_rate}', 'A', FM + ', ' + HOD, FIN, 'I', '', 't_physio_rate'],
      ['Package price and inclusions', '3 template packages', 'A', FM, FIN, 'I'],
      ['How packages are consumed', 'One session per signed note, held sessions not charged', 'C', '', NONE, 'N', 'Shared billing logic. Protects what patients already bought.'],
      ['Complimentary service (₹0)', 'Not allowed without a reason', 'A', FM, 'Medical superintendent and finance', 'I'],
      ['Package consumption rule', 'Used once at completion', 'A', ADMIN, FIN, 'I', 'Changes when a package session counts as used.']
    ]),
    g('Services and sessions', [['Session length', 'Physio {t_physio_len}, speech {t_speech_len}, swallow {t_swallow_len}', 'A', HOD, OPS, 'I', '', 't_physio_len t_speech_len t_swallow_len']]),
    g('Messages and reminders', [
      ['Reminder timing', 'Evening before, 19:30', 'E', FO, NONE, 'O'], ['Reminder wording', 'KD wording, English and Gujarati', 'E', FO, NONE, 'O'],
      ['Consent and opt-out checks', 'Always applied', 'C', '', NONE, 'N', 'Patient communication preferences must always be respected.']
    ]),
    g('Clinical libraries', [
      ['Local goals and exercises', 'Template + 2 KD exercises', 'A', HOD + ', Senior therapist', 'Hospital clinical review', 'O'],
      ['Outcome measure scoring', 'Berg, FIM, MoCA, EQ-5D-5L, SIS-16', 'C', '', NONE, 'N', 'Validated instruments. Scoring can’t be changed locally.']
    ]),
    g('Workflow and tasks', [['Task owner per step', '{q3} owns check-in', 'A', 'Operations head', OPS, 'I', '', 'q3']]),
    g('Alerts and escalations', [
      ['Escalation response time', 'Physician replies within 15 min', 'E', HOD, NONE, 'I'],
      ['Session stop threshold', 'From the referral precaution, e.g. BP 160/100', 'A', 'Medical director', 'Hospital clinical governance', 'O']
    ]),
    g('Local terms', [
      ['Local name or synonym', '2 KD local terms', 'E', HOD + ', ' + FO, NONE, 'O'],
      ['New shared concept', 'Shared terminology catalogue', 'P', '', 'PositiveHealth terminology review', 'N', 'Shared standards affect every hospital.']
    ]),
    g('Billing and payments', [
      ['Gateway and settlement account', '{gateway}, HDFC ••4471', 'P', FM, 'PositiveHealth verification', 'O', 'Money movement needs a verified account.', 'gateway'],
      ['Refund approval limit', 'Above {refund}', 'A', FM, FIN, 'I', '', 'refund']
    ]),
    g('Features', [['Tablet session documentation', '', 'E', ADMIN, NONE, 'I', '', 'f_tab'], ['Patient app and self check-in', '', 'E', ADMIN, NONE, 'I', '', 'f_app'], ['Management overview', '', 'E', ADMIN, NONE, 'I', '', 'f_mgmt']]),
    g('Patient app', [['Reply targets for patient requests', '2 h, 24 h, 1 working day', 'E', ADMIN, NONE, 'I'], ['Languages and features', 'English, Hindi, Gujarati, all features', 'E', ADMIN, NONE, 'I']]),
    g('Subscription', [['Seats beyond contract', 'Per contract', 'P', '', 'PositiveHealth commercial review', 'N', 'Changes the contract and invoice.']]),
    g('Rehab operations, department', [ope('Department display name', 'HEAL', '2 to 40 characters. The Rehabilitation module and existing records are unchanged.')]),
    g('Rehab operations, commercial', [
      com('Demo session charge', '₹600'), com('Financial readiness before booking', 'Confirmed'), com('No-show policy', 'Fee'), com('No-show fee', '₹500'),
      com('Cancellation policy', 'Late fee'), com('Late cancellation fee', '₹300'), com('Partial-session policy', 'Billing review'), com('Partial-session threshold', '75%', '50 to 100%'),
      com('Refund admin deduction', '10%', 'Up to 20%'), com('What a flexible session package covers', 'Therapy'), com('Monetary credit packs', 'Rehab credit ₹10,000, Rehab credit ₹25,000', 'Value at least the amount paid')
    ]),
    g('Rehab operations, operations', [
      ope('Therapy break (no sessions)', '13:00, 14:00'), ope('Therapy rooms and capacity', '', '1 to 20 per room'),
      ope('Concurrent treatment capacity per therapist', '3', 'Up to 4'), ope('Robotic gait concurrent capacity', '2', 'Up to 3'), ope('Group session capacity', '8', 'Up to 12'),
      ope('Daycare bed count', '7', '1 to 30'), ope('Daycare beds open from', '09:00'), ope('Daycare beds open until', '18:00'), ope('Bed cleaning time', '15 min', '5 to 120 min'),
      ope('Rehab coordinators', 'Shalini Iyer, Arjun Nair'), ope('Patient experience role label', 'Patient Experience Officer', 'Platform role stays Patient Experience Officer'),
      ope('PEO interaction requirements', 'Initial patient interaction, consultation explanation, individual session counselling, programme counselling, concern resolution', 'Purposes from the platform PEO catalogue'),
      ope('Therapy operating hours', '09:00 to 17:00'), kd('Therapist rosters', '8 of 8 therapists with their own roster, the rest work department hours', 'E', 'Head therapist (department)', 'Head therapist')
    ]),
    g('Rehab operations, clinical safety', [
      saf('Tilt table observation interval', '5 min', 'Up to 15 min'), saf('Tilt table monitoring duration', '30 min', 'Up to 120 min'),
      saf('Tilt table, stop if systolic falls by', '20 mmHg', 'No more than 30'), saf('Tilt table, stop if SpO₂ below', '92%', 'Not below 88'),
      saf('Departure vitals for treatment visits', 'On'), saf('MDT review before plan signing', 'Recommended'), saf('Assessment and reassessment arrangement', 'Consultant decides'),
      saf('Escalation acknowledgement', '10 min', 'Up to 30 min'), saf('Cover consultant for escalations', 'Dr Nisha Kapoor', 'Must be a KD consultant'), saf('Local escalation assignment', 'Treating consultant, then cover consultant')
    ]),
    g('Rehab protected limits', [
      cap('Tilt table SpO₂ stop limit, lowest allowed', '88%'), cap('Tilt table systolic drop, highest allowed', '30 mmHg'), cap('Tilt table interval, longest allowed', '15 min'),
      cap('Concurrent capacity, ceiling', '4'), cap('Group capacity, ceiling', '12'), cap('Daycare beds, ceiling', '30'), cap('Payer discount, ceiling', '50%'), cap('Refund admin deduction, ceiling', '20%')
    ])
  ];
  let n = 0;
  OWNERSHIP.forEach((x) => { x.rows = x.rows.map((r) => ({ id: 'own-' + (++n), l: r[0], v: r[1], o: r[2], by: r[3], ok: r[4], from: r[5], lim: r[6] || '', live: r[7] || '' })); });

  Object.assign(D, {
    SIGNERS, APPROVERS, FINANCE, FORMS, WAYS, MESSAGES, NOTES, NOTE_FIELDS, NOTE_FIXED, NOTE_FOR, NOTE_WHO, NOTE_LATER: '2026-12-03', OWNERS, OWNERSHIP,
    /* What else the search finds, besides the settings */
    EXTRA: NOTES.map((x) => ({ id: x.id, l: x.l + ' v' + x.v, sec: 'notes', about: x.disc }))
      .concat(OWNERSHIP.reduce((a, x) => a.concat(x.rows.filter((r) => !r.live).map((r) => ({ id: r.id, l: r.l, sec: 'ownership', about: x.h + ' ' + r.v + (r.l === 'Session stop threshold' ? ' limit' : '') }))), []))
  });
})();
