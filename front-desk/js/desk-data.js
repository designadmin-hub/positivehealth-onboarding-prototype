/* What the recording of 2 January 2027 adds to the store: the people at the desk today, who is in, the short record behind each patient,
   and the actions of My day. Loaded right after store.js, and filled again with every scenario. Only the Front desk session edits this file.
   The content follows the recording; people and numbers are made up, and its 11:15 is 14:30 here. */
(function () {
  const S = PH.store, D = PH.TODAY, Y = PH.addDays(D, -1);
  const uh = (n) => '2026000' + n, mob = (n) => '90000' + (30000 + n);

  /* ---------- who is in today ---------- */
  /* state: 'In' | 'Away part of the day' | 'On leave' */
  PH.STAFF = [
    { name: 'Farida Ansari', role: 'Nutritionist', state: 'On leave', when: 'On leave today' },
    { name: 'Neelam Gokhale', role: 'Physiotherapist', state: 'Away part of the day', when: 'Away 15:30–17:00' },
    { name: 'Saira Contractor', role: 'Speech therapist', state: 'On leave', when: 'On leave today' },
    { name: 'Anita Deshpande', role: 'Yoga therapist', state: 'In', when: '09:00–17:00' },
    { name: 'Dhruv Mistry', role: 'Occupational therapist', state: 'In', when: '09:00–17:00' },
    { name: 'Dr Mridula Sen', role: 'Psychological counsellor', state: 'In', when: '11:00–17:00' },
    { name: 'Rohan Pawar', role: 'Physiotherapist', state: 'In', when: '09:00–17:00' },
    { name: 'Rita Sequeira', role: 'Swallowing therapist', state: 'In', when: '09:00–17:00' }
  ];

  /* ---------- the short record of a patient ---------- */
  /* What the quick view shows. The Patients page has the rest of it. consents: [name, 'Needed' | 'Optional', when it was signed, 'Signed' | 'Not asked'] */
  const signed = (a, b) => [
    ['Rehabilitation treatment consent', 'Needed', 'At intake', a || 'Signed'], ['General registration consent', 'Needed', 'At intake', 'Signed'],
    ['Photography consent', 'Optional', '', 'Not asked'], ['Patient data sharing consent', 'Optional', '', 'Not asked'], ['Caregiver access consent', 'Optional', b === 'Not asked' ? '' : 'At intake', b || 'Signed']
  ];
  const rec = (n, name, age, sex, o) => Object.assign({ uhid: uh(n), name, mobile: mob(n), age, sex, stage: 'Active', emergency: '', caregiver: '', package: '', paying: 'Self-pay', vitals: '', consents: signed() }, o);
  const PEOPLE = [
    rec(931, 'Raghav Nambiar', 67, 'Male', { next: 'Run and sign the session note · Occupational therapy · session 1', does: 'Dhruv Mistry · Occupational therapist', area: 'Navrangpura, Ahmedabad', pin: '380009', caregiver: 'Lata Nambiar (Wife) · 90000 30935', paying: 'Inpatient account', caseId: 'RH-IPD-26-0115' }),
    rec(932, 'Sunita Bhosale', 54, 'Female', { next: 'Run and sign the session note · Physiotherapy', does: 'Neelam Gokhale · Physiotherapist', area: 'Paldi, Ahmedabad', pin: '380007', caregiver: 'Amol Bhosale (Son) · 90000 30942', message: true }),
    rec(933, 'Bilal Ghouse', 41, 'Male', { next: 'Day care check-in', does: 'Day Care Desk', area: 'Sarkhej, Ahmedabad', pin: '382210', consents: signed('', 'Not asked') }),
    rec(934, 'Hansa Vora', 62, 'Female', { next: 'Consultation', does: 'Dr Vivek Mathur · Consultant', area: 'Satellite, Ahmedabad', pin: '380015', caregiver: 'Jay Vora (Son) · 90000 30944' }),
    rec(935, 'Usha Kurup', 58, 'Female', { next: 'Therapy session', does: 'Rohan Pawar · Physiotherapist', area: 'Bopal, Ahmedabad', pin: '380058', paying: 'Insurance · pre-authorisation pending', consents: signed('', 'Not asked') }),
    rec(936, 'Gauri Shenoy', 49, 'Female', { next: 'Home visit', does: 'Rohan Pawar · Physiotherapist', area: 'Vastrapur, Ahmedabad', pin: '380054', caregiver: 'Kiran Shenoy (Husband) · 90000 30946' }),
    rec(937, 'Irfan Shaikh', 36, 'Male', { next: 'Consultation', does: 'Dr Ira Deshmukh · Consultant', area: 'Juhapura, Ahmedabad', pin: '380055', consents: signed('Not asked', 'Not asked') })
  ];

  /* ---------- who is at the desk ---------- */
  /* state: 'In session' | 'Not arrived' | 'Called' | 'Arrived' | 'Waiting for consultation' | 'Waiting for therapy' | 'Emergency'
     act: 'record' | 'token' | 'ticket' | 'call' | 'register' | 'waiting'. Without a uhid the person isn't registered, and has no quick view. */
  const row = (id, at, how, name, line, state, act, o) => Object.assign({ id, at, how, name, line, state, act, uhid: null, source: 'Online', detail: '', flags: [], pending: false, late: 0 }, o);
  const queue = () => [
    row('R-020', '13:10', 'from ward', 'Raghav Nambiar', 'R-020 · slot 13:30', 'In session', 'record', { uhid: uh(931), source: 'Referral', detail: 'With Dhruv Mistry' }),
    row('R-019', '13:22', 'arrived · kiosk', 'Sunita Bhosale', 'R-019 · slot 13:30', 'In session', 'record', { uhid: uh(932), source: 'Phone', detail: 'With Neelam Gokhale' }),
    row('PRN-26-01033', '14:00', 'due · late', 'Nikhil Sawant', 'PRN-26-01033 · Neck pain · desk work', 'Not arrived', 'token', { late: 30 }),
    row('F021', '14:07', 'arrived · kiosk', 'Bilal Ghouse', 'F021 · Follow-Up Patient · Day Care · token issued 14:07 at the kiosk', 'Called', 'ticket', { uhid: uh(933), source: 'Walk-in', detail: 'Called to Day Care Desk' }),
    row('W009', '14:13', 'arrived · kiosk', 'Token W009 · not yet verified', 'W009 · Walk-In · OPD (to verify) · token issued 14:13 at the kiosk', 'Arrived', 'call', { source: 'Walk-in' }),
    row('R-022', '14:13', 'arrived · kiosk', 'Hansa Vora', 'R-022 · slot 13:45', 'Waiting for consultation', 'record', { uhid: uh(934), source: 'Phone' }),
    row('R-023', '14:17', 'arrived · QR', 'Om Prakash Verma', 'R-023 · slot 14:15', 'Arrived', 'register', {}),
    row('R-024', '14:24', 'arrived · desk', 'Usha Kurup', 'R-024 · slot 15:15', 'Waiting for therapy', 'record', { uhid: uh(935), source: 'Referral', flags: ['Pre-authorisation pending'], pending: true }),
    row('R-025', '14:26', 'arrived · kiosk', 'Gauri Shenoy', 'R-025', 'Arrived', 'waiting', { uhid: uh(936), source: 'Phone' }),
    row('R-026', '14:27', 'arrived · kiosk', 'Irfan Shaikh', 'R-026 · slot 14:30', 'Waiting for consultation', 'record', { uhid: uh(937) })
  ];
  /* Tabs the recording never opens. Only their numbers are known; `dot` is the red dot beside them. */
  PH.DESK_TABS = [{ id: 'referrals', l: 'Referrals and callbacks', n: 7, dot: true }, { id: 'ready', l: 'Ready to schedule', n: 12 }, { id: 'changes', l: 'Changes and no-shows', n: 7, dot: true }];

  /* ---------- their bookings ---------- */
  const person = (n) => { const p = PEOPLE.find((x) => x.uhid === uh(n)); return { uhid: p.uhid, prv: null, name: p.name, mobile: p.mobile }; };
  const book = (id, who, time, o) => Object.assign({
    id, ref: id, dept: 'rehab', contact: 'Patient mobile', doctor: null, consultant: null, service: 'New consultation', kind: 'consult', date: D, time, min: 30, source: 'Phone call', campaign: '', fee: 800, pay: 'due',
    status: 'Confirmed', reason: '', mobility: '', interpreter: '', companion: '', collect: 'On arrival at the desk', sendBy: 'WhatsApp', cancelReason: '', caseId: null, arrival: null, place: '', todo: ''
  }, who, o);
  const ward = (kind, team, min, o) => Object.assign({ service: 'Ward therapy · ' + kind, team, min, kind: 'therapy', place: 'Ward 4A · bed 9', source: 'Care plan', fee: 0, pay: 'none', caseId: 'RH-IPD-26-0115', plan: 'Care plan v1' }, o);
  const bookings = () => {
    const r = person(931);
    return [
      book('AP-IPD-26-0115-1', r, '13:30', ward('Occupational therapy', 'Dhruv Mistry', 90, { status: 'In session', session: 1, todo: 'Therapist signs the note' })),
      book('AP-IPD-26-0115-2', r, '15:15', ward('Swallowing therapy', 'Rita Sequeira', 30, { session: 2, todo: 'Bedside session' })),
      book('AP-IPD-26-0115-3', r, '15:45', ward('Speech therapy', 'Saira Contractor', 30, { session: 3, todo: 'Bedside session' })),
      book('AP-IPD-26-0115-4', r, '16:30', ward('Psychological counselling', 'Dr Mridula Sen', 60, { session: 4, place: 'Counselling room' })),
      book('APT-26-1101', person(932), '13:30', { service: 'Physiotherapy session', team: 'Neelam Gokhale', place: 'Gym A', kind: 'therapy', fee: 0, pay: 'none', status: 'In session', todo: 'Therapist signs the note' }),
      book('APT-26-1102', person(935), '15:15', { service: 'Physiotherapy session', team: 'Rohan Pawar', place: 'Gym A', kind: 'therapy', source: 'Referral', fee: 0, pay: 'none' }),
      book('APT-26-1103', person(936), '16:00', { service: 'Home therapy · Physiotherapy', team: 'Rohan Pawar', place: 'Home · Vastrapur, Ahmedabad', kind: 'therapy', fee: 0, pay: 'none', todo: 'Home visit' }),
      book('APT-26-1104', { uhid: null, prv: 'PRV-26-531', name: 'Nilima Rathi', mobile: mob(951) }, '11:30', { doctor: 'mathur', consultant: 'mathur', status: 'No-show' }),
      book('DRAFT-1', { uhid: null, prv: null, name: 'Tejas Limaye', mobile: mob(952) }, '', { doctor: 'shetty', status: 'Not booked yet', todo: 'Finish the booking', started: '14:05', by: PH.ME.f + ' ' + PH.ME.l })
    ];
  };

  /* Called by store.js with every scenario, once the patients and bookings are fresh */
  PH.seedDesk = () => {
    PH.clone(PEOPLE).forEach((p) => S.patients.push(p));
    bookings().forEach((b) => S.bookings.push(b));
    Object.assign(S, { queue: queue(), called: '', emergencies: 0 });
    S.ui.quick = null; S.ui.emergency = false;
  };

  /* ---------- reading ---------- */
  const wait = (r) => PH.mins(S.time) - PH.mins(r.at);
  const HERE = ['Arrived', 'Waiting for consultation', 'Waiting for therapy', 'Emergency'];
  PH.queueRow = (id) => S.queue.find((r) => r.id === id) || null;
  /* The line under a status: "With Dhruv Mistry", "30 min late", "Next to call · 17 min wait" */
  PH.queueLine = (r) => r.detail || (r.state === 'Not arrived' ? r.late + ' min late' : (r.act === 'call' ? 'Next to call · ' : '') + wait(r) + ' min wait');
  PH.nextToCall = () => S.queue.find((r) => r.act === 'call') || null;
  PH.deskFigures = () => {
    const here = S.queue.filter((r) => HERE.includes(r.state));
    return {
      booked: PH.count('today'), arrived: S.queue.filter((r) => r.state !== 'Not arrived').length,
      wait: here.length ? Math.round(here.reduce((n, r) => n + wait(r), 0) / here.length) : 0,
      noShows: S.bookings.filter((b) => b.date === D && b.status === 'No-show').length,
      open: S.queue.length + PH.DESK_TABS.reduce((n, t) => n + t.n, 0), toCall: S.queue.filter((r) => r.act === 'call').length, pending: S.queue.filter((r) => r.pending).length
    };
  };
  /* A patient's booked visits, soonest first: { id, day: 'Today · 13:30', line, status } */
  PH.visitsOf = (uhid) => S.bookings.filter((b) => b.uhid === uhid && b.date >= D && b.status !== 'Cancelled').sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1))
    .map((b) => ({ id: b.id, day: PH.when(b), line: b.service + ' · ' + PH.withWhom(b), status: b.status === 'In session' ? 'Checked in' : b.status, place: b.place || '', plan: b.plan || '' }))
    .concat(uhid === uh(931) ? [{ id: 'RV-2', day: 'At the next visit', line: 'Consultant review · requested · Dr Nandini Shetty', status: 'Requested', place: '', plan: 'Consultant review request · Dhruv Mistry' }] : []);
  const needs = (p) => (p.consents || []).some((c) => c[1] === 'Needed' && c[3] !== 'Signed');
  /* Which quick view icons a person has, and the dot on them */
  PH.quickOf = (uhid) => {
    const p = uhid ? PH.patient(uhid) : null, v = p ? PH.visitsOf(uhid) : [], today = v.filter((x) => x.day.startsWith('Today')).map((x) => x.day.slice(8));
    return [
      { id: 'record', l: 'Patient record', i: 'form', on: !!p },
      { id: 'appointments', l: 'Appointments' + (today.length ? ' · today ' + today.join(', ') : ''), i: 'cal', on: v.length > 0, dot: today.length ? 'ok' : '' },
      { id: 'billing', l: 'Billing', i: 'bill', on: !!p }, { id: 'consents', l: 'Consents' + (p && needs(p) ? ' · one is needed' : ''), i: 'docOk', on: !!p, dot: p && needs(p) ? 'bad' : '' },
      { id: 'messages', l: 'Messages', i: 'chat', on: !!(p && p.message) }, { id: 'vitals', l: 'Vitals', i: 'pulse', on: !!p }
    ];
  };

  /* ---------- doing ---------- */
  PH.callToken = (id) => {
    const r = PH.queueRow(id);
    Object.assign(r, { state: 'Called', detail: 'Called to Registration Desk 1', act: 'register' });
    PH.toast(r.id + ' → Registration Desk 1 · on the public display', 'success');
  };
  let token = 27;
  const nextToken = () => 'R-0' + token++;
  /* Someone who was due is here: they get a token, and still need registering */
  PH.giveToken = (id) => {
    const r = PH.queueRow(id), t = nextToken();
    Object.assign(r, { at: S.time, how: 'arrived · desk', state: 'Arrived', act: 'register', late: 0, line: t + ' · ' + r.line });
    PH.toast(r.name + ' · token ' + t, 'success');
    return t;
  };
  /* The header's Emergency. x: { what, where, name, sex } → what the message after it shows */
  PH.raiseEmergency = (x) => {
    const id = 'E-0' + (22 + S.emergencies++), t = nextToken(), name = (x.name || '').trim() || 'Unknown person';
    S.queue.unshift(row(id, S.time, 'arrived · emergency', name, id + ' · ' + t + ' · ' + x.where, 'Emergency', 'register', { source: 'Walk-in', detail: x.what, pending: true }));
    return { id, token: t, name, where: x.where, what: x.what, at: S.time };
  };
  PH.dropEmergency = (id) => { const i = S.queue.findIndex((r) => r.id === id); if (i > -1) S.queue.splice(i, 1); };
  /* tab: 'record' | 'appointments' | 'billing' | 'consents' | 'vitals' */
  PH.quickView = (uhid, tab) => { if (tab === 'messages') PH.notYet('Messages'); else S.ui.quick = { uhid, tab: tab || 'record' }; };
})();
