/* The front desk's shared data, and every action that changes it. One list of bookings runs through all menus:
   Appointments makes one, Registration gives it a UHID, Waiting room marks it arrived.
   Values come from the recording of the old app; the people, doctors and numbers are made up. */
(function () {
  PH.HOSPITAL = 'KD Hospitals';
  PH.ME = { f: 'Divya', l: 'Rao', role: 'Front desk', dept: 'Rehab' };
  PH.TODAY = '2026-12-31';
  PH.DEPARTMENTS = [
    { id: 'rehab', name: 'Rehabilitation', on: true }, { id: 'ortho', name: 'Orthopaedics' }, { id: 'neuro', name: 'Neurology' },
    { id: 'cardio', name: 'Cardiology' }, { id: 'medicine', name: 'General Medicine' }
  ];
  PH.SOURCES = ['Walk-in', 'Phone call', 'Website', 'Referral'];
  PH.SERVICES = { new: { name: 'New consultation', min: 30, fee: 800 }, follow: { name: 'Follow-up consultation', min: 30, fee: 500 } };
  PH.clone = (x) => JSON.parse(JSON.stringify(x));
  PH.initials = (p) => (typeof p === 'string' ? p.split(' ') : [p.f, p.l]).filter(Boolean).map((w) => w.charAt(0)).filter((c, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();

  /* ---------- people ---------- */
  /* books: takes consultations. first: earliest free time today when it is later than the next quarter of an hour. */
  PH.DOCTORS = [
    { id: 'rane', name: 'Dr Aditya Rane', field: 'Physiatry · PM&R', room: 'OPD room 1', waiting: 2, books: true },
    { id: 'shetty', name: 'Dr Nandini Shetty', field: 'Neuro rehabilitation', room: 'OPD room 2', waiting: 1, books: true, note: 'Clinic fully booked · not taking walk-ins today' },
    { id: 'mathur', name: 'Dr Vivek Mathur', field: 'Stroke and neuro rehabilitation', room: 'OPD room 3', waiting: 0, books: true },
    { id: 'deshmukh', name: 'Dr Ira Deshmukh', field: 'Musculoskeletal rehabilitation', room: 'OPD room 4', waiting: 0, books: true },
    { id: 'khan', name: 'Dr Samina Khan', field: 'Paediatric rehabilitation', room: 'OPD room 6', waiting: 0, books: true },
    { id: 'bhide', name: 'Dr Kunal Bhide', field: 'Sports medicine', room: 'OPD room 7', waiting: 0, books: true },
    { id: 'varier', name: 'Dr Lalitha Varier', field: 'Cardio-pulmonary rehabilitation', room: 'OPD room 8', waiting: 0, books: true },
    { id: 'pandit', name: 'Dr Ashok Pandit', field: 'Geriatric rehabilitation', room: 'OPD room 9', waiting: 0, books: true, note: 'Ward rounds today · not taking walk-ins' },
    { id: 'pinto', name: 'Dr Rosy Pinto', field: 'Women’s health', room: 'OPD room 10', waiting: 0, books: true },
    { id: 'hegde', name: 'Dr Girish Hegde', field: 'Amputee and prosthetics', room: 'OPD room 11', waiting: 0, books: true, note: 'Prosthetic clinic · by appointment only' },
    { id: 'bhagat', name: 'Dr Tara Bhagat', field: 'Hand and upper limb', room: 'OPD room 12', waiting: 0, books: true },
    { id: 'oza', name: 'Dr Neel Oza', field: '', room: '', waiting: 0, books: true },
    { id: 'kamat', name: 'Dr Suresh Kamat', field: 'Spine and pain rehabilitation', room: 'OPD room 5', waiting: 0, books: true, away: true },
    { id: 'sood', name: 'Ritika Sood', field: 'Therapy sessions', room: '', waiting: 0 },
    { id: 'thomas', name: 'Joel Thomas', field: 'Therapy sessions', room: '', waiting: 0 }
  ];
  const NAMES = ['Anjali Mehra', 'Rajiv Sinha', 'Pooja Bhandari', 'Dinesh Rawat', 'Latha Menon', 'Mahesh Solanki', 'Shobha Trivedi', 'Arvind Saxena', 'Geeta Raman', 'Imran Qureshi', 'Nafisa Merchant', 'Harish Bose', 'Varsha Naik', 'Devendra Rathod', 'Kamala Joshi', 'Subir Dutta', 'Priti Agrawal', 'Jignesh Parmar', 'Rekha Pillai', 'Yusuf Ansari', 'Maria D’Souza', 'Sulabha Kelkar', 'Mohan Tiwari', 'Senthil Murugan', 'Ajit Verma', 'Bhavin Shah'];
  const uh = (n) => '20260' + String(n).padStart(5, '0');
  const PATIENTS = NAMES.map((name, i) => ({ uhid: uh(i + 1), name, mobile: '90000' + String(10101 + i * 37) }));

  /* ---------- bookings ---------- */
  const D = PH.TODAY, Y = '2026-12-30';
  /* n: number in APT-26-n; who: UHID number, or [provisional number, name] */
  const bk = (n, who, doctor, date, time, o) => {
    const reg = typeof who === 'number';
    return Object.assign({
      id: n ? 'APT-26-' + n : 'VISIT-' + who, ref: n ? 'APT-26-' + n : null, dept: 'rehab',
      uhid: reg ? uh(who) : null, prv: reg ? null : 'PRV-26-' + who[0], name: reg ? NAMES[who - 1] : who[1], mobile: reg ? '90000' + (10101 + (who - 1) * 37) : '90000' + (20000 + who[0]),
      contact: 'Patient mobile', doctor, consultant: null, service: 'New consultation', kind: 'consult', date, time, min: 30,
      source: 'Phone call', campaign: '', fee: 800, pay: 'due', status: 'Confirmed',
      reason: '', mobility: '', interpreter: '', companion: '', collect: 'On arrival at the desk', sendBy: 'WhatsApp', cancelReason: '', caseId: null, arrival: null
    }, o);
  };
  const REVIEW = { service: 'Rehabilitation', source: '', pay: 'desk', fee: null };
  const PLAN = { service: 'Therapy sessions from the care plan', source: 'Care plan', pay: 'none', fee: 0, kind: 'therapy' };
  const here = (at, state, vitals, token) => ({ at, state, vitals, token: token || '' });
  const X = { status: 'Cancelled' };

  function seed() {
    const list = [
      /* today */
      bk(1070, 23, 'oza', D, '06:00', { service: 'Follow-up consultation', source: 'Referral', fee: 500, consultant: 'oza' }),
      bk(1071, 8, 'pinto', D, '08:31', { ...REVIEW, status: 'Arrived', consultant: 'mathur', arrival: here('08:31', 'In consultation', true, 'R-8') }),
      bk(1072, 9, 'hegde', D, '08:31', { ...REVIEW, status: 'Arrived', arrival: here('08:31', 'Waiting', true, 'R-9') }),
      bk(1073, 10, 'bhagat', D, '08:31', { ...REVIEW, status: 'Arrived', arrival: here('08:31', 'Waiting', true, 'R-10') }),
      bk(1074, 11, 'rane', D, '08:31', { ...REVIEW, status: 'Arrived', arrival: here('08:31', 'Waiting', true, 'R-11') }),
      bk(1075, 12, 'shetty', D, '08:31', { ...REVIEW, status: 'Arrived', arrival: here('08:31', 'Waiting', false, 'R-12') }),
      bk(1076, 14, 'khan', D, '08:31', { ...REVIEW, status: 'Arrived', arrival: here('08:31', 'Waiting', false, 'R-14') }),
      bk(1077, 15, 'bhide', D, '08:31', { ...REVIEW }),
      bk(1078, 16, 'varier', D, '08:31', { ...REVIEW }),
      bk(1079, 17, 'pandit', D, '09:00'),
      bk(1081, [518, 'Prakash Nanda'], 'shetty', D, '09:00'),
      bk(1060, [513, 'Tina Fernandes'], 'bhide', D, '09:00', { ...X, source: 'Referral' }),
      bk(1080, [517, 'Zara Sayed'], 'rane', D, '09:00'),
      bk(1055, [508, 'Omkar Jadhav'], 'oza', D, '09:00', X),
      bk(1068, [514, 'Cyrus Daruwala'], 'deshmukh', D, '09:15'),
      bk(1056, [509, 'Lina Mathai'], 'oza', D, '10:00', X),
      bk(1069, [515, 'Cyrus Daruwala'], 'deshmukh', D, '10:45'),
      bk(1057, [510, 'Rahul Chawla'], 'mathur', D, '11:00', X),
      bk(1052, 21, null, D, '11:00', { team: 'Radiology team', service: 'MRI', source: 'Walk-in', fee: 6500, kind: 'scan' }),
      bk(1067, 22, 'sood', D, '11:00', PLAN),
      bk(1061, 22, 'sood', D, '11:00', { ...PLAN, ...X }),
      bk(1058, [511, 'Rahul Chawla'], 'deshmukh', D, '11:00', X),
      bk(1059, [512, 'Vandana Iyengar'], 'oza', D, '12:00', X),
      bk(1082, 24, 'oza', D, '12:30', { status: 'Completed', consultant: 'oza', arrival: here('12:34', 'Seen', true) }),
      bk(1087, 25, 'oza', D, '14:30', { status: 'Arrived', consultant: 'oza', arrival: here('14:24', 'Waiting', false) }),
      bk(1088, 26, 'oza', D, '15:00', { status: 'Arrived', consultant: 'oza', arrival: here('14:28', 'Waiting', false, 'K2') }),
      /* seen in the night, without a booking: only in the waiting room */
      bk(0, 23, 'oza', D, '00:23', { status: 'Completed', consultant: 'oza', source: 'Walk-in', arrival: here('00:23', 'Seen', true) })
    ];
    /* yesterday */
    [[1001, 1, 'rane'], [1008, 2, 'shetty'], [1015, 3, 'deshmukh'], [1022, 4, 'khan'], [1023, 5, 'bhide'], [1024, 6, 'varier'], [1025, 7, 'pandit']]
      .forEach(([n, p, d]) => list.push(bk(n, p, d, Y, '15:54', { ...REVIEW, status: 'Completed' })));
    [[1026, 13, 'mathur', '16:00'], [1027, 18, 'pinto', '16:15'], [1028, 19, 'hegde', '16:30'], [1029, 20, 'bhagat', '16:45']]
      .forEach(([n, p, d, t]) => list.push(bk(n, p, d, Y, t, { status: 'Completed' })));
    list.push(bk(1032, 4, 'sood', Y, '17:00', { ...PLAN, status: 'Completed' }), bk(1033, 5, 'thomas', Y, '17:00', { ...PLAN, status: 'Completed' }), bk(1034, 6, 'sood', Y, '17:30', { ...PLAN, status: 'Completed' }),
      bk(1038, [504, 'Vinay Desai'], 'oza', Y, '17:45'), bk(1039, [505, 'Sonal Gupta'], 'khan', Y, '18:00'), bk(1036, [503, 'Farhan Lakdawala'], 'mathur', Y, '18:15', X));
    /* the therapy sessions that are planned from tomorrow */
    [[24, 1083, 4, '09:00', 'sood'], [21, 1040, 9, '10:00', 'sood'], [22, 1062, 5, '11:00', 'thomas'], [2, 1009, 6, '15:00', 'thomas'], [1, 1002, 6, '16:00', 'thomas'], [3, 1016, 6, '17:00', 'thomas']]
      .forEach(([p, first, count, time, who]) => { for (let i = 0; i < count; i++) list.push(bk(first + i, p, who, PH.addDays(D, 1 + i), time, PLAN)); });
    return list;
  }

  /* ---------- dates, times and money ---------- */
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  PH.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const at = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  PH.isoDay = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  PH.addDays = (iso, n) => { const x = at(iso); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  PH.weekday = (iso) => DAYS[at(iso).getUTCDay()];
  /* day('2027-01-01') → "Fri 1 Jan", and "Today" for today; dayFull → "Thu 31 Dec 2026"; dayShort → "Thu 31 Dec" */
  PH.dayShort = (iso) => { const x = at(iso); return DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()]; };
  PH.dayFull = (iso) => PH.dayShort(iso) + ' ' + iso.slice(0, 4);
  PH.day = (iso) => (iso === PH.TODAY ? 'Today' : PH.dayShort(iso));
  PH.week = () => { const back = (at(PH.TODAY).getUTCDay() + 6) % 7, from = PH.addDays(PH.TODAY, -back); return [from, PH.addDays(from, 6)]; };
  PH.ageOn = (dob) => { const [y, m, d] = dob.split('-').map(Number), [a, b, c] = PH.TODAY.split('-').map(Number); return a - y - (b < m || (b === m && c < d) ? 1 : 0); };
  PH.rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');
  PH.mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const clock = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');

  /* ---------- the side menu ---------- */
  const I = {
    star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
    idCard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.5-1.500 1.600-2.200 3-2.200s2.500.7 3 2.200M14.500 10h4M14.500 14h4"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.8-3.600 3.400-5.500 6.500-5.500s5.700 1.900 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 7M18 14.800c1.800.7 3 2.500 3.500 5.200"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    chair: '<path d="M7 12V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7M5 12h14v4H5zM7 16v5M17 16v5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.600-2.200C13 17 14 16 15.500 16H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12h.01M9.500 7.500h.01M15 7.500h.01"/>',
    calTick: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2.200 2.200L15.500 13"/>'
  };
  PH.MENUS = [['My day', 'star', 'amber'], ['Registration', 'idCard', 'cyan'], ['Patients', 'people', 'violet'], ['Calendar', 'cal', 'blue'], ['Waiting room', 'chair', 'orange'], ['Packages and payments', 'card', 'rose'], ['Appointments', 'calTick', 'green'], ['Branding', 'palette', 'cyan']]
    .map(([l, i, tone]) => { const slug = l.toLowerCase().replace(/[^a-z0-9]+/g, '-'); return { l, slug, tone, i: I[i], href: '#/' + slug }; });
  /* The order when Small groups is on under Branding */
  PH.MENU_GROUPS = [['Today', ['my-day', 'waiting-room']], ['Patients', ['registration', 'patients']], ['Bookings', ['calendar', 'appointments']], ['Billing', ['packages-and-payments']], ['Organisation', ['branding']]];
  PH.menu = (slug) => PH.MENUS.find((m) => m.slug === slug);
  /* Each menu's script puts its page here: PH.screens['waiting-room'] = component. Without one the app says it isn't designed yet. */
  PH.screens = { branding: PH.BrandingCards };

  /* ---------- state ---------- */
  let navMin = false;
  try { navMin = localStorage.getItem('ph-frontdesk-nav') === 'min'; } catch (e) { /* storage is off */ }
  const S = PH.store = Vue.reactive({
    page: PH.MENUS[0].slug, sub: '', query: {}, scenario: null, run: 0, load: 'ready',
    time: '14:30', patients: [], bookings: [], next: { apt: 1089, prv: 522, uhid: 27, caseNo: 542 },
    banner: null, handoff: null, queue: [], emergencies: 0,
    proto: { open: false, reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches },
    ui: { nav: false, menu: false, navMin, toasts: [], dialog: null, quick: null, emergency: false }
  });
  PH.setNavMin = (v) => { S.ui.navMin = v; try { localStorage.setItem('ph-frontdesk-nav', v ? 'min' : 'full'); } catch (e) { /* storage is off */ } };

  /* ---------- looking things up ---------- */
  PH.doctor = (id) => PH.DOCTORS.find((d) => d.id === id) || null;
  PH.booking = (id) => S.bookings.find((b) => b.id === id) || null;
  PH.patient = (uhid) => S.patients.find((p) => p.uhid === uhid) || null;
  /* Who the booking is with, as Appointments shows it */
  PH.withWhom = (b) => b.team || (PH.doctor(b.doctor) || { name: 'Any consultant' }).name;
  /* Who will see the patient, as the waiting room shows it */
  PH.consultantOf = (b) => (PH.doctor(b.consultant) || { name: 'Any consultant' }).name;
  PH.payLine = (b) => (b.pay === 'none' ? 'Nothing to pay' : b.pay === 'desk' ? 'Fee at the Rehab desk' : PH.rupees(b.fee) + ' due on arrival');
  PH.feeLabel = (b) => (b.pay === 'due' ? 'Fee due' : b.pay === 'desk' ? 'Not known' : 'Nothing to pay');
  PH.when = (b) => PH.day(b.date) + ' · ' + b.time;
  const byTime = (a, b) => (a.date + a.time < b.date + b.time ? -1 : a.date + a.time > b.date + b.time ? 1 : 0);
  /* Everything that has a booking reference. range: 'today' | 'upcoming' | 'week' | an ISO day. Cancelled ones are in the list but not in the counts. */
  PH.listed = (range) => {
    const [from, to] = PH.week();
    const ok = { today: (b) => b.date === PH.TODAY, upcoming: (b) => b.date > PH.TODAY, week: (b) => b.date >= from && b.date <= to }[range] || ((b) => b.date === range);
    return S.bookings.filter((b) => b.ref && ok(b)).sort(byTime);
  };
  PH.count = (range) => PH.listed(range).filter((b) => b.status !== 'Cancelled').length;
  /* Today's rehab consultations */
  const consults = () => S.bookings.filter((b) => b.date === PH.TODAY && b.kind === 'consult' && b.dept === 'rehab').sort(byTime);
  PH.expected = () => consults().filter((b) => b.status === 'Confirmed');
  PH.here = () => consults().filter((b) => b.arrival);
  /* Finds registered patients, and bookings of people who aren't registered. By name, mobile, UHID or APT reference. */
  PH.find = (q, only) => {
    const w = q.trim().toLowerCase(), n = w.replace(/\s/g, '');
    if (w.length < 2) return [];
    const hit = (x) => x.name.toLowerCase().includes(w) || (/^\d{3,}$/.test(n) && ((x.mobile || '').includes(n) || (x.uhid || '').includes(n)));
    const byRef = S.bookings.filter((b) => b.ref && b.ref.toLowerCase().includes(n));
    const people = S.patients.filter((p) => hit(p) || byRef.some((b) => b.uhid === p.uhid)).map((p) => ({ kind: 'patient', name: p.name, uhid: p.uhid, mobile: p.mobile }));
    if (only === 'patients') return people;
    return people.concat(S.bookings.filter((b) => b.prv && (hit(b) || byRef.includes(b))).map((b) => ({ kind: 'booking', name: b.name, prv: b.prv, ref: b.ref, mobile: b.mobile, id: b.id })));
  };

  /* ---------- free times ---------- */
  /* A quarter of an hour apart, 06:00 to 23:15, today and the six days after it */
  PH.BOOK_DAYS = [0, 1, 2, 3, 4, 5, 6].map((n) => PH.addDays(PH.TODAY, n));
  const bookable = () => PH.DOCTORS.filter((d) => d.books && !d.away);
  PH.freeTimes = (doctor, date, min) => {
    if (doctor === 'any') { const set = new Set(); bookable().forEach((d) => PH.freeTimes(d.id, date, min).forEach((t) => set.add(t))); return [...set].sort(); }
    const d = PH.doctor(doctor), out = [];
    if (!d || d.away || !PH.BOOK_DAYS.includes(date)) return out;
    const taken = S.bookings.filter((b) => b.doctor === doctor && b.date === date && b.status !== 'Cancelled').map((b) => [PH.mins(b.time), PH.mins(b.time) + b.min]);
    for (let t = 360; t <= 1395; t += 15) if ((date !== PH.TODAY || t > PH.mins(S.time)) && !taken.some(([a, z]) => t < z && t + (min || 30) > a)) out.push(clock(t));
    return out;
  };
  PH.nextFree = (doctor) => { for (const date of PH.BOOK_DAYS) { const t = PH.freeTimes(doctor, date)[0]; if (t) return { date, time: t }; } return null; };
  /* The doctor who takes an "any available consultant" booking */
  PH.whoIsFree = (date, time) => bookable().find((d) => PH.freeTimes(d.id, date).includes(time)) || null;
  PH.firstFree = () => { let best = null; bookable().forEach((d) => { const n = PH.nextFree(d.id); if (n && (!best || n.date + n.time < best.date + best.time)) best = { doctor: d, date: n.date, time: n.time }; }); return best; };

  /* ---------- what the front desk does ---------- */
  /* Appointments. x: { uhid } or { name, contact, mobile }, doctor (an id or 'any'), date, time, source, campaign, reason, mobility, interpreter, companion, collect, sendBy, service ('new') */
  PH.book = (x) => {
    const s = PH.SERVICES[x.service || 'new'], p = x.uhid ? PH.patient(x.uhid) : null, any = x.doctor === 'any', doc = any ? PH.whoIsFree(x.date, x.time) : PH.doctor(x.doctor);
    const ref = 'APT-26-' + S.next.apt++;
    const b = {
      id: ref, ref, dept: 'rehab', uhid: p ? p.uhid : null, prv: p ? null : 'PRV-26-' + S.next.prv++, name: p ? p.name : x.name.trim(), mobile: p ? p.mobile : x.mobile, contact: x.contact || 'Patient mobile',
      doctor: doc.id, consultant: any ? null : doc.id, service: s.name, kind: 'consult', date: x.date, time: x.time, min: s.min, source: x.source, campaign: x.campaign || '', fee: s.fee, pay: 'due', status: 'Confirmed',
      reason: x.reason || '', mobility: x.mobility || '', interpreter: x.interpreter || '', companion: x.companion || '', collect: x.collect || 'On arrival at the desk', sendBy: x.sendBy || 'WhatsApp', cancelReason: '', caseId: null, arrival: null
    };
    S.bookings.push(b);
    return PH.booking(ref);
  };
  PH.cancel = (id, reason) => { const b = PH.booking(id); b.status = 'Cancelled'; b.cancelReason = reason; return b; };
  PH.linkPatient = (id, uhid) => { const b = PH.booking(id), p = PH.patient(uhid); Object.assign(b, { uhid, prv: null, name: p.name, mobile: p.mobile }); return b; };
  /* Registration. form: everything on the form, kept on the patient; it needs name and mobile. id: the booking it came from.
     Without a booking, visit = { doctor, date, time, reason } makes one. Returns { patient, booking }. */
  PH.register = (form, id, visit) => {
    const uhid = uh(S.next.uhid++), caseId = 'RH-OPD-26-0' + S.next.caseNo++;
    S.patients.push(Object.assign({}, form, { uhid, caseId }));
    const b = id ? PH.booking(id) : PH.book(Object.assign({ source: 'Walk-in', name: form.name, mobile: form.mobile }, visit));
    Object.assign(b, { uhid, prv: null, name: form.name, mobile: form.mobile, caseId, reason: form.reason || b.reason });
    return { patient: PH.patient(uhid), booking: b };
  };
  /* Waiting room */
  PH.markArrived = (id, token) => { const b = PH.booking(id); b.status = 'Arrived'; b.arrival = { at: S.time, token: (token || '').trim(), state: 'Waiting', vitals: false }; return b; };
  PH.undoArrival = (id) => { const b = PH.booking(id); b.status = 'Confirmed'; b.arrival = null; return b; };
  PH.setConsultant = (id, doctor) => { PH.booking(id).consultant = doctor || null; };

  /* ---------- messages ---------- */
  let toastId = 0;
  PH.dismissToast = (id) => { const i = S.ui.toasts.findIndex((t) => t.id === id); if (i > -1) S.ui.toasts.splice(i, 1); };
  PH.toast = (text, kind, act) => {
    const t = { id: ++toastId, text, kind: kind || 'info', ms: act ? 8000 : 4200, act };
    S.ui.toasts.push(t);
    if (S.ui.toasts.length > 3) S.ui.toasts.shift();
    setTimeout(() => PH.dismissToast(t.id), t.ms);
  };
  /* A button whose screen the recording doesn't show */
  PH.notYet = (label) => { S.ui.dialog = { title: label, body: 'Not part of this redesign yet.', ok: 'Close' }; };
  /* A question before something is done: { title, body, yes, bad, run } */
  PH.ask = (d) => { S.ui.dialog = d; };

  /* ---------- scenarios and addresses ---------- */
  /* Every menu has these. A menu adds its own: PH.scenarios['waiting-room'] = [{ id, label, run() {} }], where run changes the fresh data or the page. */
  PH.SCENARIOS = [{ id: 'day', label: 'Working day' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  PH.scenarios = {};
  PH.scenariosOf = (slug) => PH.SCENARIOS.concat(PH.scenarios[slug] || []);
  PH.applyScenario = (id) => {
    const all = PH.scenariosOf(S.page), s = all.find((x) => x.id === id) || all[0];
    Object.assign(S, { scenario: s.id, load: s.id === 'loading' || s.id === 'error' ? s.id : 'ready', time: '14:30', patients: PH.clone(PATIENTS), bookings: seed(), next: { apt: 1089, prv: 522, uhid: 27, caseNo: 542 }, banner: null, handoff: null, run: S.run + 1 });
    S.ui.dialog = null;
    PH.seedDesk();
    if (s.run) s.run();
  };
  PH.setScenario = (id) => { PH.applyScenario(id); history.replaceState(null, '', PH.link(S.page, S.sub, Object.assign({}, S.query, { s: id === 'day' ? null : id }))); };
  /* link('appointments', 'new', { ref: 'APT-26-1089' }) → "#/appointments/new?ref=APT-26-1089". The page reads S.sub and S.query. */
  PH.link = (slug, sub, query) => {
    const q = new URLSearchParams();
    Object.keys(query || {}).forEach((k) => { if (query[k] != null && query[k] !== '') q.set(k, query[k]); });
    return '#/' + slug + (sub ? '/' + sub : '') + (String(q) ? '?' + q : '');
  };
  PH.go = (slug, sub, query) => { const to = PH.link(slug, sub, query); location.hash = to; onRoute(); };
  /* go() opens the page at once, so what follows it already sees the new one; the browser's own event for it is then skipped */
  let seen = null;
  function onRoute(e) {
    if (e && location.hash === seen) return;
    seen = location.hash;
    const [path, q] = location.hash.replace(/^#\/?/, '').split('?'), [slug, sub] = path.split('/'), query = Object.fromEntries(new URLSearchParams(q || ''));
    const was = S.page, page = (PH.menu(slug) || PH.MENUS[0]).slug, asked = query.s;
    delete query.s;
    Object.assign(S, { page, sub: sub || '', query });
    if (!S.scenario || (asked && asked !== S.scenario)) PH.applyScenario(asked);
    else if (was !== page && S.load !== 'ready') PH.applyScenario('day');
    else if (!PH.scenariosOf(page).some((x) => x.id === S.scenario)) S.scenario = 'day';
    if (was !== page && S.banner && S.banner.on !== page) S.banner = null;
    S.ui.dialog = null; S.ui.nav = false; S.ui.quick = null; S.ui.emergency = false;
    document.title = PH.menu(page).l + ' · Front desk · ' + PH.HOSPITAL;
    window.scrollTo(0, 0);
  }
  PH.startRouter = () => { window.addEventListener('hashchange', onRoute); onRoute(); };
})();
