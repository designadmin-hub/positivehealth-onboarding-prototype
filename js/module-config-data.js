/* Module catalogue: what the Rehabilitation configuration holds. The wording and the values come from the screens of the old app,
   so nothing is added here that they don't show. js/module-config.js works out the values, and the two page files draw them. */
(function () {
  const DESK = 'Rehab front desk', CENTRAL = 'Central reception', COORD = 'Rehab coordinator';
  const sw = (id, l, more) => Object.assign({ id, l, k: 'sw', tpl: true }, more), pick = (id, l, opts, tpl, more) => Object.assign({ id, l, k: 'pick', opts, tpl }, more);

  /* ---------- Capabilities ---------- */
  const SERVICES = 'Walk-in and referral services, assessment requests, care-plan therapies';
  const NOTE = 'structured session note v3.1';
  const disc = (id, l, short, about, staff, forms, tip) => sw(id, l, { short, about, staff, forms, tip, cat: 'Disciplines', sec: 'capabilities', where: SERVICES });
  const cap = (cat) => (id, l, about, where) => sw(id, l, { about, where, cat, sec: 'settings' });
  const care = cap('Care settings'), op = cap('Operations');
  const CAPS = [
    disc('physio', 'Physiotherapy', 'Physio', 'Assessment, gait and balance, strengthening, electrotherapy', 'Neha Shah, Ravi Patel, Anil Rao', 'Physio assessment, KD Physio SOAP v1.0'),
    disc('ot', 'Occupational therapy', 'OT', 'ADL assessment, hand therapy, splinting, home adaptation advice', 'Divya Menon', 'OT assessment (Barthel), ' + NOTE),
    disc('speech', 'Speech therapy', 'Speech', 'Aphasia and dysarthria assessment and therapy', 'Sana Khan', 'Speech assessment (BDAE), ' + NOTE, 'Separate from swallowing'),
    disc('swallow', 'Swallowing therapy', 'Swallow', 'Bedside swallow screen, FOIS, diet texture advice', 'Ritu Sharma', 'Swallow screen (FOIS), ' + NOTE, 'Separate from speech, own assessment, staff and outcome measure'),
    disc('psych', 'Psychology', 'Psychology', 'Mood screening, adjustment counselling', 'Dr Meenal Rao', 'Psychology intake, ' + NOTE),
    disc('nutrition', 'Nutrition', 'Nutrition', 'Nutrition screening, diet plans', 'Farah Ali', 'Nutrition screen, ' + NOTE),
    care('opd', 'OPD', 'Front desk check-in, gym and room sessions', 'Front desk check-in and OPD booking'),
    care('ipd', 'IPD', 'Bedside assessments, IPD-to-OPD handover', 'Ward queue in Qline and bedside assessment'),
    care('home', 'Home care', 'Visit times and optional location check', 'Home visits menu and booking'),
    op('qline', 'Qline, tokens and display', 'Kiosk, counters and the waiting-area display. Package from PositiveHealth.', 'Qline header tab, kiosk, counters, display'),
    op('day', 'Day Care', 'Day programmes with check-in and Day Care billing', 'Day Care on the kiosk and Day Care check-in'),
    op('demo', 'Paid demo session', 'Consultant-authorised same-day demo. Fee before the session.', 'Same-day demo action on the consultant and front desk'),
    op('coord', 'Rehab coordinator', 'Coordinator schedules multidisciplinary plans', 'Coordinator desk and scheduling tasks'),
    op('head', 'Head therapist delegation', 'Consultant refers to the head therapist, who assigns therapists', 'Head therapist route after the consultation'),
    op('store', 'Rehab Store', 'Braces, splints and consumables issued to the patient bill', 'Inventory menu and store issue'),
    op('pharm', 'Pharmacy handoff', 'Medicine requests go to the hospital pharmacy. No dispensing in Rehab.', 'Pharmacy request from the episode')
  ];

  /* ---------- Features ---------- */
  const feat = (id, l, about, hosp) => sw(id, l, { about, hosp: !!hosp, cat: 'Optional features', sec: 'features' });
  const FEATURES = [
    feat('f_pack', 'Packages, payment and settlement', 'Sell session packages, take payment and settle at discharge.'),
    feat('f_ins', 'Insurance pre-authorisation', 'Request and track insurer approval before treatment.'),
    feat('f_tab', 'Tablet session documentation', 'Therapists record sessions on a tablet at the bedside or gym.', true),
    feat('f_app', 'Patient app and self check-in', 'Home exercises, reminders and self check-in on the patient’s phone.', true),
    feat('f_mgmt', 'Management overview', 'Throughput, outcomes and revenue for rehab leadership.', true)
  ];
  const PLANNED = [{ id: 'f_kiosk', l: 'Self check-in kiosk', about: 'A touch kiosk at the rehab entrance.', k: 'planned', cat: 'Optional features' }];
  const CORE = [
    ['Physician consultation and referral', 'Required', 'Every rehab case starts from a signed physician referral.'],
    ['Registration and booking', 'Required', 'A patient must be registered and booked before treatment. Choose who does it in Setup, question 2.'],
    ['Assessment, care plan and therapist worklist', 'Required', 'Core clinical record of the module.'],
    ['Clinical signing', 'Protected', 'Clinical control. Care plans and discharge summaries must be signed by a physician.'],
    ['Audit trail', 'Protected', 'Required for NABH and medico-legal review.'],
    ['Exceptions and escalations', 'Required', 'Patient safety. Adverse events must always reach a clinician.']
  ];

  /* ---------- Ways to start, and guided setup ---------- */
  const DESKS = [DESK, CENTRAL, COORD];
  const ask = (id, l, q, opts, tpl) => pick(id, l, opts, tpl || opts[0], { q, sec: 'features' });
  const QUESTIONS = [
    ask('q1', 'Rehab front desk', 'Does KD Hospitals have a dedicated Rehab front desk?', ['Yes, rehab desk', 'No, use central reception']),
    ask('q2', 'Who registers and books', 'Who verifies, registers and books the patient?', DESKS),
    ask('q3', 'Who checks in and hands over', 'Who checks the patient in and hands them over?', DESKS),
    ask('q4', 'Worklist', 'Which worklist receives the patient?', ['Assigned therapist, My day', 'Shared rehab queue']),
    ask('q5', 'Who collects package payment', 'Who collects package payment?', [DESK, 'Billing desk', 'Central billing'], 'Billing desk'),
    /* The old screen also offered 'No, therapist plan is enough'. A physician always approves, so this one only says so. */
    { id: 'q6', q: 'Does a physician approve the care plan before sessions start?', fixed: 'Yes, approval first' },
    ask('q7', 'Inpatients', 'Are inpatients seen at the bedside?', ['Yes, same team', 'Yes, separate IPD team', 'No, OPD only']),
    ask('q8', 'Missed session follow-up', 'Who follows up missed sessions?', ['Front desk', COORD, 'Assigned therapist'])
  ];
  const STARTS = ['Guided setup', 'Copy from a provider', 'Template', 'Advanced', 'Describe in words'];
  const START_FOR = ['', 'Start from a provider that already works the same way, then change only the differences.', 'Pick one of three ready-made ways a rehab department runs.', 'Go straight to the editors when you already know the setup.', 'Write how the hospital works in plain words; a draft setup is proposed for you to check.'];
  const WORDS = 'We use the main hospital reception for registration and booking. Our rehab coordinator checks patients in and hands them to the therapist on duty. A physician signs every care plan.';
  const EDITORS = [['canvas', 'Workflow canvas', 'Statuses, transitions, who does each step, required fields'], ['roles', 'Roles and permissions', 'Which role can do which step, on which screen'], ['features', 'Feature switches', 'Optional features per provider or facility, below on this page'], ['masters', 'Masters', 'Therapies, rates, packages, outcome measures']];
  /* The OPD journey the answers give. The second part is the question that says who does it. */
  const JOURNEY = [['Find or verify patient', 'q2'], ['Register new patient', 'q2'], ['Patient arrives', 'q2'], ['Book rehab visit', 'q2'], ['Check in', 'q3'], ['Hand over to therapist queue', 'q3']];
  const ALSO = [
    ['Package payment', (v) => v('q5')],
    ['Care plan', () => 'Physician approves before sessions'],
    ['Inpatients', (v) => ({ 'Yes, same team': 'Bedside, same team', 'Yes, separate IPD team': 'Bedside, separate IPD team' }[v('q7')] || 'OPD only')],
    ['Missed sessions', (v) => v('q8') + ' calls within 2 h']
  ];

  /* ---------- Workflow ---------- */
  const FIRST = ['Consultant first', 'Therapist first'];
  const ENTRY = [[FIRST[0], 'The rehab consultant sees every new patient and requests services.'], [FIRST[1], 'A therapist assesses first where KD policy and professional scope allow.']];
  const JOURNEYS = [['opd', 'OPD rehab'], ['ipd', 'IPD rehab'], ['home', 'Home visit', true], ['tele', 'Tele-rehab', true]];
  /* The ready-made ways a department runs: who registers and books, then who checks in and hands over */
  const FLOWS = [
    ['Rehab OPD, dedicated front desk', DESK, DESK, 'Rehab has its own front desk that registers, books, checks in and hands over.'],
    ['Rehab OPD, central reception', CENTRAL, DESK, 'Main hospital reception does registration and booking; rehab staff take over at check-in.'],
    ['Rehab OPD, coordinator-led', COORD, COORD, 'A rehab coordinator owns the patient from referral to the therapist’s worklist.']
  ];
  const COPIES = [{ l: 'Platform template', flow: FLOWS[0][0], about: '11 steps, 7 local changes', ver: 1 }, { l: 'Clinic Network', flow: FLOWS[1][0], about: '11 steps, 1 local change', ver: 2 }];
  /* by: the question that says who does the step. need: how many fields must be filled first. The old screens name them for the first step only. */
  const STEPS = [
    { id: 's1', from: 'Referred', act: 'Register patient', by: 'q2', screen: 'Register and book' },
    { id: 's2', from: 'Registered', act: 'Book visit', by: 'q2', need: 3 },
    { id: 's3', from: 'Booked', act: 'Check in', by: 'q3', need: 2 },
    { id: 's4', from: 'Checked in', act: 'Hand over to therapist', by: 'q3', need: 2 },
    { id: 's5', from: 'Waiting for therapist', act: 'Start assessment', who: 'Therapist', need: 3 },
    { id: 's6', from: 'In assessment', act: 'Submit care plan', who: 'Therapist', need: 3 },
    { id: 's7', from: 'Plan pending sign-off', act: 'Sign care plan', who: 'Physician', need: 1, lock: true, also: 'Send back for changes' },
    { id: 's8', from: 'In therapy', act: 'Discharge', who: 'Physician', need: 'Signature', lock: true, also: 'Record session' },
    { id: 's9', from: 'Discharged' }
  ];
  const ROLES = DESKS.concat(['Therapist', 'Physician']);
  const VIEWS = ['Canvas', 'Step list', 'Permissions'];
  const EFFECTS = ['Add to therapist worklist', 'Issue token number', 'SMS the patient', 'Notify the therapist', 'Notify the physician', 'Create billing task', 'Generate discharge summary', 'Send feedback request'];
  const NEEDS = [['mobile', 'Mobile', true], ['abha', 'ABHA ID', true], ['name', 'Name', true], ['dob', 'Date of birth', false]];
  const DONE = ['Patient matched', 'OTP verified'];
  const inStep = (s, k, l, x) => Object.assign(x, { id: s.id + '_' + k, l: s.act + ': ' + l, short: l, step: s.id, sec: 'steps' });
  const STEP_SETS = STEPS.filter((s) => s.act).reduce((a, s) => a.concat(
    s.id === 's1' ? NEEDS.map((n) => inStep(s, n[0], n[1] + ' required', { k: 'sw', tpl: n[2], need: true })).concat([inStep(s, 'self', 'Self check-in allowed', { k: 'sw', tpl: false }), inStep(s, 'done', 'Completed when', { k: 'pick', opts: DONE, tpl: DONE[0] })]) : [],
    EFFECTS.map((e, i) => inStep(s, 'e' + i, e, { k: 'sw', tpl: false, effect: true }))
  ), []);

  /* ---------- Pages and fields ---------- */
  const PAGES = [
    { h: 'Front desk', items: [['Registration', 12], ['Red-flag check', 3], ['Book appointment', 6], ['Reschedule or cancel', 4], ['Check in', 3], ['Add to waitlist', 3], ['Follow-up call', 3]] },
    { h: 'Billing', items: [['Sell package', 6], ['Collect payment', 4], ['Instalment plan', 3], ['Refund or credit', 4], ['Insurance pre-auth', 5], ['Day close', 3]] },
    { h: 'Physician', items: [['Consultation and referral', 8], ['Prescription', 6], ['Order', 4], ['Care plan approval', 3], ['Discharge summary', 5]] },
    /* The old screenshot ends at this heading */
    { h: 'Therapist', items: [] }
  ];
  const R = 'Required', O = 'Optional', H = 'Hidden', ID = 'Identity, consent or signature.', KEEP = 'Can’t be hidden, used for ';
  /* as: how the field looks in the preview */
  const FIELDS = [
    { id: 'name', l: 'Full name', lock: true, why: ID }, { id: 'uhid', l: 'UHID', lock: true, why: ID },
    { id: 'mobile', l: 'Mobile', opts: [R, O], tpl: R, why: KEEP + 'OTP sign-in and WhatsApp reminders.', as: 'tel' },
    { id: 'dob', l: 'Date of birth', opts: [R, O], tpl: R, why: KEEP + 'duplicate check and age.', as: 'date' },
    { id: 'gender', l: 'Gender', opts: [R, O, H], tpl: R, as: ['Male', 'Female', 'Other'] },
    { id: 'lang', l: 'Preferred language', opts: [R, O], tpl: R, why: KEEP + 'patient app and printed copies.', as: ['English', 'हिंदी', 'ગુજરાતી'] },
    { id: 'address', l: 'Address', opts: [R, O, H], tpl: O }, { id: 'emergency', l: 'Emergency contact', opts: [R, O, H], tpl: O },
    { id: 'abha', l: 'ABHA number', opts: [R, O, H], tpl: O }, { id: 'job', l: 'Occupation', opts: [R, O, H], tpl: H },
    { id: 'source', l: 'Referral source', opts: [R, O], tpl: R, why: KEEP + 'referrer letters and reports.' },
    { id: 'consent', l: 'Consent', lock: true, why: ID, as: 'check' }
  ];
  const FIELD_SETS = FIELDS.filter((f) => !f.lock).map((f) => pick('r_' + f.id, f.l + ' on Registration', f.opts, f.tpl, { sec: 'fields', field: f.id }));

  /* ---------- Who decides what ---------- */
  const OWNED = ['Patient identity and UHID', 'Signatures and signed records', 'Addenda instead of edits', 'Tenant isolation', 'Audit history', 'Outcome measure scoring', 'One deduction per session'];

  /* The two people the old "Acting as" list was seen with */
  const ACTORS = ['Jeeva Kumar, PositiveHealth, Platform Super Admin', 'Vishwas Karulkar, KD Hospital administrator'];

  PH.CFG_DATA = {
    DESK, CENTRAL, COORD, CAPS, PLANNED, CORE, QUESTIONS, STARTS, START_FOR, WORDS, EDITORS, COPIES, JOURNEY, ALSO, FIRST, ENTRY, JOURNEYS, FLOWS, VIEWS, ACTORS, STEPS, ROLES, EFFECTS, NEEDS, DONE, PAGES, PAGE_COUNT: 42, FIELDS, OWNED,
    /* Added steps and fields are kept as text, one a line, so two drafts compare like any other value */
    SETTINGS: [].concat(QUESTIONS.filter((q) => !q.fixed), FEATURES, CAPS, [pick('first', 'How new patients start', FIRST, FIRST[0], { sec: 'workflows' })], STEP_SETS, [{ id: 'newsteps', l: 'Added steps', k: 'list', tpl: '', sec: 'steps' }], FIELD_SETS, [{ id: 'newfields', l: 'Added fields on Registration', k: 'list', tpl: '', sec: 'fields' }])
  };
})();
