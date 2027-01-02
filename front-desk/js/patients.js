/* The page of this menu. Class names start with pt-. Only this menu's session edits this file.
   #/patients is one search. #/patients/<uhid>?tab=care-plan is a patient's record with 14 parts.
   Raghav Nambiar (2026000931) has the full record of the recording; anyone else gets the same page with what the store knows. */
(function () {
  const { computed, ref, reactive, watch, nextTick, onMounted, onBeforeUnmount } = Vue;
  const S = PH.store, T = PH.TODAY, Y = PH.addDays(T, -1);
  const TODAY = PH.dayFull(T), BEFORE = PH.dayFull(Y);

  Object.assign(PH.ICONS, {
    ptGrid: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
    ptBody: '<circle cx="12" cy="4.500" r="2"/><path d="M6.500 9.500L12 8.500l5.500 1M12 8.500V14M12 14l-2.500 7M12 14l2.500 7"/>',
    ptTarget: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    ptPast: '<path d="M3.500 12a8.500 8.500 0 1 0 2.700-6.200L3.500 8M3.500 3.500V8H8M12 7.500V12l3 2"/>',
    ptCase: '<path d="M9 4h6v3H9zM9 5.500H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6.500a1 1 0 0 0-1-1h-3M9 14l2 2 4-4.500"/>',
    ptSteth: '<path d="M6 3H4.500v5a4.500 4.500 0 0 0 9 0V3H12M9 12.500V15a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="11" r="2"/>',
    ptBox: '<path d="M12 3l8 4.300v9.400L12 21l-8-4.300V7.300zM4 7.300l8 4.400 8-4.400M12 11.700V21"/>',
    ptCam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>',
    ptSwap: '<path d="M4 8h15M15.500 4.500L19 8l-3.500 3.500M20 16H5M8.500 12.500L5 16l3.500 3.500"/>',
    ptTrend: '<path d="M4 17l5.500-5.500 4 4L20 9M15 8.500h5.500V14"/>',
    ptExit: '<path d="M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M4 12h10M10.500 8.500L14 12l-3.500 3.500"/>',
    ptFlask: '<path d="M9 3h6M10 3v6l-5 9.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>',
    ptPrint: '<path d="M7 9V3.500h10V9M7 17H4.500V9.500h15V17H17M7 14h10v6.500H7z"/>',
    ptPen: '<path d="M4 20l1-4.500L16 4.500 19.500 8l-11 11zM13.500 7L17 10.500"/>',
    ptTag: '<path d="M4 4h7.500L20 12.500 12.500 20 4 11.500zM8 8h.01"/>',
    ptShield: '<path d="M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15 10.300"/>',
    ptBed: '<path d="M3 6v13M3 16h18M21 19v-5a3 3 0 0 0-3-3h-7v5M7 12.500h.01"/>',
    ptMove: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>'
  });

  /* ---------- what a record holds ---------- */
  const OT = 'Dhruv Mistry', SP = 'Saira Contractor', SW = 'Rita Sequeira', PS = 'Dr Mridula Sen', DR = 'Dr Aditya Rane', NURSE = 'Sr Agnes Pereira', CASE = 'RH-IPD-26-0115';
  /* vals: [name, value]; an empty value was never documented */
  const ASSESS = [
    { k: 'ot', name: 'Occupational therapy', by: OT, role: 'Occupational therapist', vals: [['Barthel index (0–100)', '35'], ['Grip strength, affected hand (kg)', '7'], ['Upper-limb function (Fugl-Meyer UE 0–66)', ''], ['Cognition screen', '']] },
    { k: 'sp', name: 'Speech therapy', by: SP, role: 'Speech therapist', vals: [['Word-finding (0–10)', '6'], ['Understanding (comprehension 0–10)', ''], ['Expression (0–10)', ''], ['Speech clarity (dysarthria 0–3)', ''], ['Communication goal', '']] },
    { k: 'sw', name: 'Swallowing therapy', by: SW, role: 'Swallowing therapist', vals: [['Functional oral intake (FOIS 1–7)', '4'], ['Diet texture', 'Soft, bite-sized'], ['Liquid thickness', ''], ['Cough or choking on swallow', ''], ['Aspiration risk', '']] },
    { k: 'ps', name: 'Psychological counselling', by: PS, role: 'Psychological counsellor', vals: [['PHQ-9 (0–27)', '12'], ['Anxiety (GAD-7 0–21)', ''], ['Coping and mood', ''], ['Risk screen · concern found', '']] }
  ];
  const GOALS = [['Upper-body dressing with set-up only', 'Achieved', 'Achieved'], ['Safe soft diet', 'On track · about 70%', 'In progress', 70], ['Clear speech for short phrases', 'Behind plan · review at reassessment', 'Behind'], ['Mood screen improving', 'Behind plan · review at reassessment', 'Behind']];
  const PRECAUTIONS = ['Aspiration risk · upright for meals', 'Left-side neglect · approach from the left'];
  const RECORDS = {
    2026000931: {
      programme: 'Full programme · Active', payer: 'Self-pay', caseId: CASE, language: 'English',
      referral: ['Right MCA stroke', 'Left-sided weakness, dysarthria, low mood'], diagnosis: ['Right MCA stroke with left hemiparesis', 'ICD-10 I64'], kyc: 'Aadhaar verified',
      glance: [['Referral', 'Dr Mihir Bakshi, Neurology ward'], ['Episode', 'IPD · ' + CASE + ' · Active · treatment'], ['Vitals today', 'Due at the nursing station · token R-020'], ['Clinical alerts', 'None recorded'], ['Last signed update', 'No session yet']],
      body: { areas: ['head', 'shoulder', 'arm', 'hand', 'thigh', 'leg'], pain: { at: 'f-shoulder-l', name: 'Left shoulder', type: 'Aching', score: 4 } },
      plan: { v: 'v1', by: DR, on: BEFORE, sessions: 12, how: 'Daily at the bedside', again: 'After 6 sessions in this case, or 2 weeks after signing · the earliest applies', home: ['Mirror therapy 10 minutes, twice a day'] },
      precautions: PRECAUTIONS, goals: GOALS, assess: ASSESS,
      stay: { account: 'IP-26-10931', bed: 'Ward 4A · bed 9', status: 'In hospital' },
      review: { by: OT, when: 'At the next visit', what: 'Ready to step down from IPD · discharge plan', asked: '30 Dec · 16:05' },
      messages: 3, week: ['Week of Mon 28 Dec 2026', '1 due · 0 attended · 0 missed · 0%'],
      discharge: [['Clinical readiness', 'Not recorded', 'Record clinical readiness'], ['Financial clearance', 'Pending', 'Financial clearance'], ['Rehab discharge', 'Not finalised', 'Sign and finalise discharge'], ['Follow-up', '', 'Book follow-up'], ['Hospital discharge', 'In hospital', '']],
      past: [
        [Y, 'Signed care plan v1 · 4 goals · 12 sessions', DR, 'Rehab consultant'],
        ...ASSESS.slice().reverse().map((a) => [Y, 'Signed ' + a.name + ' assessment', a.by, a.role]),
        [Y, 'Consultant review · assigned ' + ASSESS.map((a) => a.name + ' (' + a.by + ')').join(', '), DR, 'Rehab consultant'],
        [Y, 'Referred for IPD rehab by Dr Mihir Bakshi, Neurology ward · IPD case opened', NURSE, 'Rehab nurse']
      ],
      linked: [['IPD encounter', CASE, '', 'Open'], ...ASSESS.map((a) => ['Therapist assessment · ' + a.name, CASE + '-ASM-' + a.k, a.by, 'Signed']), ['Care plan', CASE + '-PLAN-v1', DR, 'Signed']]
    }
  };

  /* Outcome measures the hospital has: [name, discipline, licence, small line] */
  const ANY = 'Any discipline', O = 'Occupational therapy', P = 'Speech therapy', W = 'Swallowing therapy', F = 'Free', L = 'Licensed', N = 'Licence needed';
  const MEASURES = [
    ['FIM · functional independence', ANY, L, 'Licensed to 31 Mar 2027 · certified raters only'], ['MoCA · cognitive screen', ANY, L, 'Expires in 15 days · certified raters only'], ['SF-36v2 · health-related quality of life', ANY, N], ['EQ-5D-5L · health status', ANY, L, 'Licensed to 31 Aug 2027'],
    ['Fugl-Meyer · upper extremity', O, F], ['QuickDASH', O, F], ['COPM · occupational performance', O, N], ['WHIM · head injury matrix', O, F], ['Voice Handicap Index', P, F], ['MMSE · cognitive screen', ANY, N],
    ['KD occupational therapy · neurological', O, F], ['KD swallowing assessment', W, F], ['KD stroke assessment', ANY, F], ['KD spinal cord injury assessment', ANY, F], ['KD brain injury assessment', ANY, F],
    ['KD occupational therapy · orthopaedic', O, F], ['KD occupational therapy · cardiopulmonary', O, F], ['KD coma stimulation', O, F], ['KD splinting', O, F],
    ['KD speech · neuro rehabilitation', P, F], ['KD language · adult', P, F], ['KD motor speech · adult', P, F], ['KD voice', P, F], ['KD fluency', P, F],
    ['KD occupational therapy · paediatric', O, F], ['KD occupational therapy · neonatal', O, F], ['KD speech and language · paediatric', P, F], ['KD speech sound disorders', P, F]
  ];
  const TREATMENTS = [['Electrotherapy · TENS, IFT, ultrasound', 'Burns, skin reaction · not over implants or pacemakers'], ['Dry needling', 'Pain, bruising, rarely fainting or pneumothorax'], ['Exercise testing after a cardiac event', 'Chest pain or rhythm problems · monitored with stop criteria'], ['Photos or video of sessions', 'Used for progress and exercise videos · not shared outside KD']];
  /* v: the version in use, s: its short name. Without `s` the recording has no button for it. */
  const CONSENTS = {
    'Rehabilitation treatment consent': { v: 'v2', s: 'treatment consent', who: ', witness (Intake staff)', how: 'paper consent recorded at intake' },
    'General registration consent': { v: 'v3', how: 'paper consent recorded at intake' },
    'Photography consent': { v: 'v1', s: 'photography consent' }, 'Patient data sharing consent': { v: 'v1', s: 'data sharing consent' },
    'Caregiver access consent': { v: 'v1', s: 'caregiver access', how: 'recorded at intake' }
  };
  const NOT_ASKED = [['Home Care consent', 'For Home Care'], ['Injection procedure consent', 'For OPD, Day Care'], ['Financial counselling acknowledgement', 'For OPD, Day Care']];

  /* The Rehab Store. Without a price the recording has no button to issue it. */
  const GOODS = [['Knee brace', 6, 1450], ['Wrist splint', 4, 900], ['Ankle-foot orthosis', 3], ['Theraband', 30, 120], ['Quad cane', 3]];
  const shop = reactive({ run: -1, stock: {}, out: {} });
  const fresh = () => { if (shop.run !== S.run) Object.assign(shop, { run: S.run, stock: Object.fromEntries(GOODS.map((g) => [g[0], g[1]])), out: {} }); };
  const issued = (uhid) => shop.out[uhid] || [];

  /* ---------- a record, put together ---------- */
  const five = (m) => (/^\d{10}$/.test(m || '') ? m.slice(0, 5) + ' ' + m.slice(5) : m || '');
  const clock = (n) => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const span = (b) => b.time + '–' + clock(PH.mins(b.time) + b.min);
  const cut = (t) => { const i = (t || '').indexOf(' · '); return i < 0 ? [t || '', ''] : [t.slice(0, i), t.slice(i + 3)]; };
  const join = (...x) => x.filter(Boolean).join(' · ');
  const statusOf = (b) => (b.status === 'In session' ? 'Checked in' : b.status);
  const read = (uhid) => {
    const p = PH.patient(uhid), r = RECORDS[uhid] || {}, row = S.queue.find((q) => q.uhid === uhid) || null;
    const all = S.bookings.filter((b) => b.uhid === uhid && b.status !== 'Cancelled').sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1));
    const sessions = all.filter((b) => b.kind === 'therapy').map((b) => ({
      b, title: join(b.service.replace('Ward therapy · ', ''), b.session ? 'session ' + b.session : ''), who: PH.withWhom(b), day: PH.dayFull(b.date), time: span(b), place: b.place, arrived: b.status === 'In session' && row ? row.at : '', status: statusOf(b)
    }));
    const booked = (x) => ({ date: x.b.date, what: join('Booked ' + x.title, x.day, x.time, x.who, x.place, 'confirmed'), who: NURSE, role: 'Rehab nurse' });
    const now = sessions.find((x) => x.b.status === 'In session') || null;
    const events = !r.past ? [] : [...(now ? [{ date: T, what: join('Checked in', now.title, now.who), who: NURSE, role: 'Rehab nurse' }] : []), ...sessions.slice().reverse().map(booked), ...r.past.map((e) => ({ date: e[0], what: e[1], who: e[2], role: e[3] }))];
    const contact = p.emergency || join(p.ecName, five(p.ecMobile)), giver = p.caregiver || (p.cgName ? p.cgName + (p.cgRelation ? ' (' + p.cgRelation + ')' : '') + ' · ' + five(p.cgMobile) : '');
    const need = (p.consents || []).filter((c) => c[1] === 'Needed');
    return {
      p, r, row, all, sessions, now, events, contact, giver, uhid, caseId: r.caseId || p.caseId || '',
      tags: [join(p.age ? p.age + ' yrs' : '', p.sex), 'UHID ' + p.uhid, five(p.mobile), p.area || p.city, r.payer || p.payer || (p.paying || '').split(' · ')[0], row ? 'Token ' + row.id : ''].filter(Boolean),
      stage: r.programme || p.stage || '', next: cut(p.next), does: p.does || '', reason: r.referral || [p.reason || (all.find((b) => b.reason) || {}).reason || '', ''], diagnosis: r.diagnosis || ['', ''],
      consented: need.length ? (need.every((c) => c[3] === 'Signed') ? 'Consent signed' : 'Consent needed') : '', missing: contact ? 0 : 1,
      photo: (p.consents || []).some((c) => c[0] === 'Photography consent' && c[3] === 'Signed'), soonest: sessions.find((x) => x.b.date >= T && x.b.status !== 'Completed') || null
    };
  };

  /* ---------- small parts ---------- */
  const TONE = { Signed: 'ok', Licensed: 'ok', Free: 'ok', Achieved: 'ok', Read: 'ok', 'All signed': 'ok', 'Consultant signed': 'ok', 'Checked in': 'inv', 'In session': 'inv', 'In progress': 'inv', Arrived: 'inv', Completed: 'ok', Behind: 'bad', 'Licence needed': 'bad', 'No-show': 'bad', Withdrawn: 'bad', Declined: 'pend', 'Waiting to book': 'pend', 'Consent needed': 'pend', Requested: 'pend' };
  const Tag = { props: { s: String, tone: String }, setup: () => ({ TONE }), template: '<span class="pl" :class="\'pl-\' + (tone || TONE[s] || \'grey\')">{{ s }}</span>' };
  /* Names over values, side by side */
  const Glance = { props: { rows: Array }, template: '<dl class="pt-gl"><div v-for="r in rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd :class="{none: !r[1]}">{{ r[1] || \'–\' }}</dd></div></dl>' };
  const GoTab = { props: { to: String }, setup: (p) => ({ href: computed(() => PH.link('patients', S.sub, { tab: p.to })) }), template: '<a class="fd-go" :href="href"><slot></slot><icon n="arrowR"></icon></a>' };
  /* A card whose only news is that there is nothing */
  const Bare = { props: { title: String, text: String, ico: String }, template: '<section class="card pt-bare"><ico v-if="ico" :i="ico"></ico><div><h3>{{ title }}</h3><p>{{ text }}</p></div><slot></slot></section>' };
  const BASE = { Tag, Glance, GoTab, Bare };
  const soon = (l) => PH.notYet(l);

  /* ---------- body chart ---------- */
  /* One figure, drawn once and mirrored. In front view the patient's left is on the right of the picture, in back view on the left. */
  const mir = (pts) => pts.map(([x, y]) => [200 - x, y]);
  const smooth = (pts) => {
    const n = pts.length, at = (i) => pts[(i + n) % n], f = (v) => Math.round(v * 10) / 10;
    let d = 'M' + pts[0].map(f).join(' ');
    for (let i = 0; i < n; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' '); }
    return d + 'Z';
  };
  const TRUNK = [[108, 46], [108.500, 60], [118, 68], [132, 74], [137, 88], [131, 108], [126, 130], [124, 150], [127, 172], [131, 196], [131, 226], [126.500, 264], [121, 298], [123, 328], [118.500, 364], [112.500, 392], [116, 405], [114, 412], [105, 412], [102.500, 398], [104, 366], [104.500, 330], [106, 300], [104, 260], [101.200, 216]];
  const ARM = [[120, 70], [133, 72.500], [142, 82], [146, 100], [148, 122], [152, 144], [155.500, 168], [159, 190], [164, 206], [164, 222], [159, 235], [154, 232], [152, 216], [149.500, 196], [144, 170], [139, 146], [135, 120], [130, 98], [120, 84]];
  const SHAPES = [smooth(TRUNK.concat(mir(TRUNK).reverse())), smooth(ARM), smooth(mir(ARM).reverse()), 'M100 8C111.500 8 118 17 118 29C118 43 109 54 100 54C91 54 82 43 82 29C82 17 88.500 8 100 8Z'];
  /* Areas that can be marked, on the patient's left in front view; the figure's outline cuts them to shape */
  const AREAS = {
    head: ['Head, speech and swallowing', '70,0 130,0 130,53 70,53'], shoulder: ['Left shoulder', '119,60 165,60 165,106 131,106 119,90'], arm: ['Left arm and elbow', '132,108 178,108 178,193 141,193'],
    hand: ['Left hand', '141,195.500 182,195.500 182,245 146,245'], thigh: ['Left thigh and knee', '100,213 145,203 145,303 100,303'], leg: ['Left lower leg and ankle', '100,305.500 145,305.500 145,420 100,420']
  };
  const two = (id, x, y, name) => [[id + '-l', x, y, name('left')], [id + '-r', 200 - x, y, name('right')]];
  const side = (t) => (s) => s.charAt(0).toUpperCase() + s.slice(1) + ' ' + t;
  const FRONT = [['head', 100, 30, 'Head'], ['neck', 100, 61, 'Neck'], ...two('shoulder', 133, 84, side('shoulder')), ['chest', 100, 94, 'Chest'], ['belly', 100, 142, 'Abdomen'], ...two('arm', 146, 146, side('arm and elbow')), ...two('hand', 158, 212, side('wrist and hand')), ...two('hip', 117, 192, side('hip')), ...two('thigh', 116, 258, side('thigh and knee')), ...two('leg', 113.500, 346, side('lower leg and ankle'))].map((a) => ['f-' + a[0], ...a.slice(1)]);
  const BACK = [['neck', 100, 61, 'Back of the neck'], ...two('blade', 82, 92, side('shoulder blade')), ['upper', 100, 108, 'Upper back'], ['lower', 100, 148, 'Lower back'], ['tail', 100, 176, 'Tailbone'], ...two('seat', 84, 200, side('buttock')), ...two('thigh', 84, 258, side('back of thigh')), ...two('calf', 86.500, 338, side('calf')), ...two('heel', 88, 401, side('heel'))].map((a) => ['b-' + a[0], ...a.slice(1)]);

  const Figure = {
    props: { name: String, points: Array, areas: { type: Array, default: () => [] }, pain: Object, ends: Array },
    setup(p) {
      const at = ref(0), tip = ref(-1), box = ref(null), dots = computed(() => p.points.map((d) => ({ id: d[0], x: d[1], y: d[2], name: d[3], pain: p.pain && p.pain.at === d[0] ? p.pain : null })));
      return {
        SHAPES, AREAS, at, tip, box, dots, id: 'pt-' + p.name, pct: (d) => ({ left: (d.x - 20) / 1.6 + '%', top: (d.y / 424) * 100 + '%' }), tell: (d) => d.name + (d.pain ? ' · ' + d.pain.type + ' · ' + d.pain.score + '/10' : ''),
        keys: (e) => { const n = dots.value.length, to = { ArrowRight: at.value + 1, ArrowDown: at.value + 1, ArrowLeft: at.value - 1, ArrowUp: at.value - 1, Home: 0, End: n - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); at.value = (to + n) % n; box.value.querySelectorAll('.pt-dot')[at.value].focus(); },
        esc: (e) => { if (tip.value > -1) { e.stopPropagation(); tip.value = -1; } }
      };
    },
    template: `<div class="pt-fg"><p :id="id + '-h'">{{ name }}</p><div class="pt-fg-b"><svg ref="box" viewBox="20 0 160 424" role="group" :aria-label="name + ' of the body. Arrow keys go from point to point.'" @keydown="keys" @keydown.esc="esc">
<defs><clipPath :id="id"><path v-for="(s, i) in SHAPES" :key="i" :d="s"/></clipPath></defs>
<g class="pt-ol"><path v-for="(s, i) in SHAPES" :key="i" :d="s"/></g><g class="pt-in"><path v-for="(s, i) in SHAPES" :key="i" :d="s"/></g>
<g :clip-path="'url(#' + id + ')'" class="pt-ar"><polygon v-for="a in areas" :key="a" :points="AREAS[a][1]"/></g>
<g v-for="(d, i) in dots" :key="d.id" class="pt-dot" :class="{pain: d.pain}" role="img" :tabindex="i === at ? 0 : -1" :aria-label="tell(d)" @focus="at = i; tip = i" @blur="tip = -1" @mouseenter="tip = i" @mouseleave="tip = -1"><circle class="hit" :cx="d.x" :cy="d.y" r="11"/><circle class="o" :cx="d.x" :cy="d.y" :r="d.pain ? 9 : 4.500"/><text v-if="d.pain" :x="d.x" :y="d.y + 4">1</text></g></svg>
<div v-if="tip > -1" class="pt-tip" aria-hidden="true" :style="pct(dots[tip])">{{ tell(dots[tip]) }}</div><div v-if="pain" class="pt-call" aria-hidden="true"><b>{{ pain.name }}</b>{{ pain.type }} · {{ pain.score }}/10</div></div>
<p class="pt-ends"><span><abbr :title="ends[0] === 'R' ? 'Right' : 'Left'">{{ ends[0] }}</abbr></span><span><abbr :title="ends[1] === 'R' ? 'Right' : 'Left'">{{ ends[1] }}</abbr></span></p></div>`
  };
  const BodyChart = {
    components: { ...BASE, Figure }, props: { d: Object },
    setup: (p) => ({ AREAS, FRONT, BACK, c: computed(() => p.d.r.body || { areas: [], pain: null }) }),
    template: `<panel title="Body chart" :note="d.r.body ? 'Marked at the consultation' : 'Nothing marked yet'" ico="ptBody green" class="pt-bc"><template #side><span v-if="c.areas.length" class="pl pl-bad">{{ c.areas.length }} areas</span></template>
<div class="pt-bc-g"><div class="pt-figs"><figure-view name="Front" :points="FRONT" :areas="c.areas" :pain="c.pain" :ends="['R', 'L']"></figure-view><figure-view name="Back" :points="BACK" :ends="['L', 'R']"></figure-view></div>
<div class="pt-bc-s"><dl v-if="c.pain" class="pt-tl"><div class="hot"><dt>Worst pain</dt><dd>{{ c.pain.score }}/10</dd><dd class="s">{{ c.pain.name }}</dd></div><div><dt>Pain points</dt><dd>1</dd><dd class="s">1 front · 0 back</dd></div><div><dt>Main type</dt><dd>{{ c.pain.type }}</dd><dd class="s">Only point recorded</dd></div></dl>
<div v-if="c.areas.length"><h4>Affected areas</h4><ul class="pt-af"><li v-for="a in c.areas" :key="a">{{ AREAS[a][0] }}</li></ul></div>
<div><h4>Severity</h4><ul class="pt-sv"><li><i></i>Not marked</li><li><i class="s1"></i>Mild 1–3</li><li><i class="s2"></i>Moderate 4–6</li><li><i class="s3"></i>Severe 7–10</li></ul></div>
<go-tab to="consultation">Open consultation</go-tab></div></div></panel>`
  };
  BodyChart.components.FigureView = Figure; delete BodyChart.components.Figure;

  /* ---------- Overview ---------- */
  const Overview = {
    components: { ...BASE, BodyChart }, props: { d: Object },
    setup: (p) => ({
      soon, TODAY, full: PH.dayFull,
      glance: computed(() => p.d.r.glance || [['Referral', ''], ['Episode', p.d.caseId], ['Vitals today', p.d.p.vitals || 'No vitals recorded today'], ['Clinical alerts', 'None recorded'], ['Last signed update', '']]),
      visit: computed(() => { const x = p.d.soonest; if (x) return { title: x.title, rows: [['When', x.day + ' · ' + x.time], ['With', x.who], ['Where', x.place]], status: x.status }; const b = p.d.all.find((y) => y.date >= T && !['Completed', 'No-show'].includes(y.status)); return b ? { title: b.service, rows: [['When', PH.dayFull(b.date) + ' · ' + b.time], ['With', PH.withWhom(b)], ['Where', b.place]], status: b.status } : null; }),
      msgs: computed(() => (p.d.r.messages ? p.d.sessions.slice(0, p.d.r.messages) : []))
    }),
    template: `<panel title="At a glance" ico="list cyan"><glance :rows="glance"></glance></panel>
<div class="pt-2 even"><panel v-if="d.r.review" title="Consultant review" :note="'Requested by ' + d.r.review.by + ' · ' + d.r.review.when + ' · waiting for the front desk to book'" ico="user violet" class="pt-fill"><template #side><tag s="Waiting to book"></tag></template>
<div class="pt-box"><b>{{ d.r.review.what }}</b><span>Asked by {{ d.r.review.by }} · {{ d.r.review.asked }} · {{ d.r.review.when }}</span></div><div class="pt-end"><button type="button" class="b1" @click="soon('Book in the consultant calendar')">Book in the consultant calendar</button></div></panel>
<bare v-else title="Consultant review" text="No review requested" ico="user violet"></bare>
<panel v-if="visit" title="Next appointment" :note="visit.title" ico="cal blue" class="pt-fill"><template #side><tag :s="visit.status"></tag></template><facts :rows="visit.rows"></facts><div class="pt-end"><go-tab to="sessions">Open sessions</go-tab></div></panel>
<bare v-else title="Next appointment" text="No appointments booked" ico="cal blue"></bare></div>
<body-chart :d="d"></body-chart>
<div class="pt-2"><div class="pt-col"><panel v-if="d.r.plan" title="Shared care plan" :note="d.caseId" ico="ptTarget green"><template #side><tag s="Consultant signed"></tag></template>
<dl class="fd-dl pt-dl"><div><dt>Goals</dt><dd><ul><li v-for="g in d.r.goals" :key="g[0]">{{ g[0] }}</li></ul></dd></div><div><dt>Assigned disciplines</dt><dd><ul><li v-for="a in d.r.assess" :key="a.k">{{ a.name }}<small>{{ a.by }}</small></li></ul></dd></div><div><dt>Progress</dt><dd>0 of {{ d.r.plan.sessions }} sessions completed</dd></div><div><dt>Signed</dt><dd>{{ d.r.plan.by }} · {{ d.r.plan.on }}</dd></div></dl><div class="pt-end"><go-tab to="care-plan">Open care plan</go-tab></div></panel>
<bare v-else title="Shared care plan" text="No care plan yet" ico="ptTarget green"></bare>
<panel v-if="d.r.stay" title="Hospital stay" ico="ptBed cyan"><facts :rows="[['IPD account', d.r.stay.account], ['Admission', d.r.stay.bed], ['Hospital status', d.r.stay.status]]"></facts><p class="pt-nt">Hospital discharge, rehab case closure and leaving the building are recorded separately</p><div class="pt-end"><button type="button" class="b2" disabled>Record hospital discharge</button></div></panel>
<bare v-else title="Hospital stay" text="Not in hospital" ico="ptBed cyan"></bare></div>
<div class="pt-col"><panel v-if="d.events.length" title="Episode timeline" :note="'Latest 5 events on ' + d.caseId" ico="ptPast cyan"><ol class="pt-ev"><li v-for="(e, i) in d.events.slice(0, 5)" :key="i"><b>{{ e.what }}</b><span>{{ full(e.date) }} · {{ e.who }}</span></li></ol><div class="pt-end"><go-tab to="timeline">Full timeline</go-tab></div></panel>
<bare v-else title="Episode timeline" text="Nothing recorded yet" ico="ptPast cyan"></bare>
<panel title="Messages" :note="msgs.length ? 'Last ' + msgs.length + ' · approved templates · caregiver gets a copy' : 'No messages yet'" ico="chat violet"><ul v-if="msgs.length" class="fd-ls"><li v-for="m in msgs" :key="m.b.id"><div><b>Session confirmed · {{ m.day }} · {{ m.time }}</b><span>WhatsApp · read</span></div><tag s="Read"></tag></li></ul><div class="pt-end"><button type="button" class="b2" @click="soon('Send a message')">Send a message</button></div></panel>
<bare title="ABDM · health records" :text="d.p.abha ? 'ABHA ' + d.p.abha : 'No ABHA linked · link it from the Registration desk or at registration (simulated ABDM)'" ico="link cyan"></bare></div></div>`
  };

  /* ---------- Orders, Assessments, Care plan ---------- */
  const Orders = { components: BASE, template: `<div class="pt-2 even"><bare title="Prescriptions · 0" text="Nothing prescribed yet · the consultant prescribes in the consultation" ico="form green"></bare><bare title="Lab and imaging · 0" text="No tests ordered yet" ico="ptFlask green"></bare></div>` };
  const Values = {
    props: { a: Object }, computed: { got() { return this.a.vals.filter((v) => v[1]); }, not() { return this.a.vals.filter((v) => !v[1]); } },
    template: `<div class="pt-va"><dl><div v-for="v in got" :key="v[0]"><dt>{{ v[0] }}</dt><dd>{{ v[1] }}</dd></div></dl><p v-if="not.length"><b>Not documented</b><span v-for="(v, i) in not" :key="v[0]">{{ v[0] }}{{ i < not.length - 1 ? ', ' : '' }}</span></p></div>`
  };
  const Assessments = {
    components: { ...BASE, Values }, props: { d: Object },
    setup() {
      const f = ref('all'), ds = [ANY, O, P, W], of = (x) => MEASURES.filter((m) => m[1] === x);
      return { BEFORE, soon, f, filters: [{ v: 'all', l: 'All · ' + MEASURES.length }, ...ds.map((x) => ({ v: x, l: x + ' · ' + of(x).length }))], groups: computed(() => ds.filter((x) => f.value === 'all' || f.value === x).map((x) => ({ l: x, n: of(x).length, items: of(x) }))) };
    },
    template: `<div v-if="d.r.assess" class="pt-2 even"><panel v-for="a in d.r.assess" :key="a.k" :title="a.name" :note="'Signed by ' + a.by + ' · ' + BEFORE" ico="ptCase green"><template #side><tag s="Signed"></tag></template><values :a="a"></values></panel></div>
<bare v-else title="Therapist assessments" text="Nothing recorded yet" ico="ptCase green"></bare>
<bare title="Structured history and examination" text="Optional · six sections · each value keeps a dated history" ico="list green"><button type="button" class="b2" @click="soon('Structured history and examination')">Open sections</button></bare>
<panel title="Outcome measures and questionnaires" note="Optional · add the ones that help the plan · turned on by your Head of Rehab · therapists and the consultant record these" ico="ptTrend green"><seg label="Show measures for" hide-label small :options="filters" v-model="f"></seg>
<section v-for="g in groups" :key="g.l" class="pt-ms"><h4>{{ g.l }}<span>{{ g.n }}</span></h4><ul><li v-for="m in g.items" :key="m[0]"><div><b>{{ m[0] }}</b><span>v1.0{{ m[3] ? ' · ' + m[3] : '' }}</span></div><tag :s="m[2]"></tag></li></ul></section></panel>`
  };
  const CarePlan = {
    components: { ...BASE, Values }, props: { d: Object }, setup: () => ({ BEFORE, soon }),
    template: `<template v-if="d.r.plan"><panel :title="'Shared care plan ' + d.r.plan.v" :note="'Signed by ' + d.r.plan.by + ' · ' + d.r.plan.on" ico="ptTarget green"><template #side><tag s="Signed"></tag></template>
<div class="pt-3"><section><h4>Goals</h4><ul class="pt-li"><li v-for="g in d.r.goals" :key="g[0]"><icon n="ptTarget"></icon>{{ g[0] }}</li></ul></section><section><h4>Precautions</h4><ul class="pt-li warn"><li v-for="x in d.r.precautions" :key="x"><icon n="warn"></icon>{{ x }}</li></ul></section><section><h4>Home activity</h4><ul class="pt-li"><li v-for="x in d.r.plan.home" :key="x"><icon n="ptMove"></icon>{{ x }}</li></ul></section></div>
<div class="pt-3 top"><section><h4>Disciplines</h4><ul class="pt-tm"><li v-for="a in d.r.assess" :key="a.k"><b>{{ a.name }}</b><span>{{ a.by }}</span></li></ul></section><section><h4>Sessions</h4><p>{{ d.r.plan.sessions }} · {{ d.r.plan.how }}</p></section><section><h4>Reassessment</h4><p>{{ d.r.plan.again }}</p></section></div></panel>
<panel title="Assessment summary" :note="'4 of 4 requested assessments signed · ' + d.caseId" ico="ptCase green"><template #side><tag s="All signed"></tag></template>
<ul class="pt-as"><li v-for="a in d.r.assess" :key="a.k"><div class="pt-as-h"><b>{{ a.name }}</b><span>Signed by {{ a.by }} · {{ BEFORE }}</span></div><values :a="a"></values><tag s="Signed"></tag></li></ul><div class="pt-end"><go-tab to="assessments">Open assessments</go-tab></div></panel>
<panel title="Exercise prescription · home programme" note="1 exercise · exercise videos in the patient app" ico="ptMove green"><ul class="fd-ls"><li v-for="x in d.r.plan.home" :key="x"><div><b>{{ x }}</b></div><tag s="Text only"></tag></li></ul><div class="pt-end"><button type="button" class="b2" @click="soon('Play first video')">Play first video</button><button type="button" class="b2" @click="soon('Request a new video')">Request a new video</button></div></panel></template>
<div v-else class="pt-2 even"><bare title="Shared care plan" text="No care plan yet" ico="ptTarget green"></bare><bare title="Exercise prescription · home programme" text="Nothing prescribed yet" ico="ptMove green"></bare></div>`
  };

  /* ---------- Rehab Store, on Sessions and on Billing ---------- */
  const Store = {
    components: BASE, props: { d: Object },
    setup(p) {
      fresh();
      const mine = computed(() => issued(p.d.uhid)), count = computed(() => { const c = {}; mine.value.forEach((g) => { c[g] = (c[g] || 0) + 1; }); return c; });
      return {
        GOODS, shop, mine, count, rupees: PH.rupees,
        give: (g) => { const u = p.d.uhid; shop.stock[g[0]]--; (shop.out[u] = shop.out[u] || []).push(g[0]); PH.toast(g[0] + ' issued · ' + PH.rupees(g[2]) + ' on ' + p.d.r.stay.account, 'success', { label: 'Undo', run: () => { const l = shop.out[u], i = l.lastIndexOf(g[0]); if (i > -1) { l.splice(i, 1); shop.stock[g[0]]++; } } }); }
      };
    },
    template: `<panel v-if="d.r.stay" title="Rehab Store" :note="'Issues are charged to IPD bill ' + d.r.stay.account + ' · stock is simulated'" ico="ptBox rose"><template #side><span class="pl" :class="mine.length ? 'pl-ok' : 'pl-grey'" role="status">{{ mine.length ? mine.length + ' issued' : 'Nothing issued' }}</span></template>
<ul class="fd-ls pt-st"><li v-for="g in GOODS" :key="g[0]"><div><b>{{ g[0] }}</b><span>{{ shop.stock[g[0]] }} in stock{{ count[g[0]] ? ' · ' + count[g[0]] + ' issued' : '' }}</span></div><button v-if="g[2]" type="button" class="b2 fd-rb" :disabled="!shop.stock[g[0]]" :aria-label="'Issue ' + g[0].toLowerCase() + ', ' + rupees(g[2])" @click="give(g)">Issue · {{ rupees(g[2]) }}</button></li></ul></panel>
<bare v-else title="Rehab Store" text="No IPD bill to charge" ico="ptBox rose"></bare>`
  };

  /* ---------- Sessions, Appointments, Queue, Billing ---------- */
  const Sessions = {
    components: { ...BASE, Store }, props: { d: Object },
    setup: (p) => ({ soon, TREATMENTS, join, goals: computed(() => (p.d.r.plan ? join(p.d.r.plan.v, p.d.r.goals[0][0], p.d.r.goals[1][0]) : '')), done: computed(() => p.d.sessions.filter((x) => x.b.status === 'Completed').length) }),
    template: `<div class="pt-2 wide"><div class="pt-col"><panel v-if="d.now" :title="'Session in progress · ' + d.now.title" :note="join(d.now.arrived ? 'Arrived ' + d.now.arrived : '', d.now.who, d.now.place)" ico="clock amber"><facts :rows="[['Care plan', goals], ['Precautions', (d.r.precautions || []).join(' · ')], ['Last signed note', d.r.plan ? 'First session in this case' : ''], ['With', d.now.who]]"></facts></panel>
<panel v-if="d.sessions.length" title="Sessions" :note="done + ' completed of ' + d.sessions.length" ico="cal blue"><ul class="fd-ls"><li v-for="x in d.sessions" :key="x.b.id"><div><b>{{ x.title }} · {{ x.who }}</b><span>{{ join(x.day, x.time, x.place, x.arrived ? 'arrived ' + x.arrived : '') }}</span></div><tag :s="x.status"></tag></li></ul></panel><bare v-else title="Sessions" text="No sessions booked" ico="cal blue"></bare>
<panel title="Treatment consents" note="Taken by the treating clinician before that treatment · the general consent was signed at registration" ico="ptShield rose"><ul class="fd-ls"><li v-for="x in TREATMENTS" :key="x[0]"><div><b>{{ x[0] }}</b><span>Risks explained · {{ x[1] }}</span></div><tag s="Not taken"></tag></li></ul></panel></div>
<div class="pt-col"><panel title="Visit observations" note="Arrival → session → departure · values as recorded, never copied" ico="pulse green"><facts :rows="[['Arrival', 'Not recorded yet']]"></facts><div class="pt-end"><button type="button" class="b2" @click="soon('Close visit')">Close visit</button><button type="button" class="b2" @click="soon('Close · patient left')">Close · patient left</button></div></panel>
<panel v-if="d.r.week" title="Attendance by week" note="0% attended over 1 week · 0 missed" ico="week blue"><template #side><span class="pl pl-pend">0%</span></template><p class="pt-wn"><icon n="warn"></icon>Attendance below 75% · dropout risk</p><facts :rows="[d.r.week]"></facts><p class="pt-nt">Counted from the bookings · a missed session sends the patient a message and puts a call on the front desk’s list</p></panel><bare v-else title="Attendance by week" text="Nothing recorded yet" ico="week blue"></bare>
<store :d="d"></store></div></div>`
  };
  const Appointments = {
    components: BASE, props: { d: Object },
    setup(p) {
      const f = ref('all'), kind = (id) => ((PH.booking(id) || {}).kind === 'therapy' ? 'therapy' : 'consult');
      const next = computed(() => PH.visitsOf(p.d.uhid).filter((v) => !['Completed', 'No-show'].includes(v.status)).map((v) => { const b = PH.booking(v.id); return { id: v.id, k: kind(v.id), title: v.line, line: join(v.day, b && !b.ref ? '' : v.id, v.plan), status: v.status }; }));
      const past = computed(() => p.d.all.filter((b) => b.status === 'Completed').reverse().map((b) => ({ id: b.id, k: kind(b.id), title: b.service + ' · ' + PH.withWhom(b), line: join(PH.when(b), b.ref), status: b.status })));
      const all = computed(() => next.value.concat(past.value)), n = (k) => all.value.filter((v) => k === 'all' || v.k === k).length, on = (v) => f.value === 'all' || v.k === f.value;
      return {
        f, all, upcoming: computed(() => next.value.filter(on)), ended: computed(() => past.value.filter(on)), to: PH.link('appointments'), filters: computed(() => [{ v: 'all', l: 'All · ' + n('all') }, { v: 'consult', l: 'Consultations · ' + n('consult') }, { v: 'therapy', l: 'Therapy · ' + n('therapy') }]),
        open: (v) => { const b = PH.booking(v.id); if (b && b.ref) PH.go('appointments', '', { id: v.id }); else soon(v.title); }
      };
    },
    template: `<panel :title="'Appointments · ' + all.length" note="Every booked visit across departments" ico="cal blue"><template #side><a class="fd-go" :href="to">Open in Appointments<icon n="arrowR"></icon></a></template><seg label="Show" hide-label small :options="filters" v-model="f"></seg>
<section class="pt-sec"><h4>Upcoming<span>{{ upcoming.length }}</span></h4><ul v-if="upcoming.length" class="fd-ls"><li v-for="v in upcoming" :key="v.id"><div><b>{{ v.title }}</b><span>{{ v.line }}</span></div><span class="pt-ra"><tag :s="v.status"></tag><button type="button" class="b2 fd-rb" :aria-label="'Open ' + v.title" @click="open(v)">Open</button></span></li></ul><p v-else class="pt-no">None</p></section>
<section class="pt-sec"><h4>Attended and completed<span>{{ ended.length }}</span></h4><ul v-if="ended.length" class="fd-ls"><li v-for="v in ended" :key="v.id"><div><b>{{ v.title }}</b><span>{{ v.line }}</span></div><span class="pt-ra"><tag :s="v.status"></tag><button type="button" class="b2 fd-rb" :aria-label="'Open ' + v.title" @click="open(v)">Open</button></span></li></ul><p v-else class="pt-no">None</p></section></panel>`
  };
  const Queue = {
    components: BASE, props: { d: Object }, setup: () => ({ soon }),
    template: `<div class="pt-2 even"><panel title="Today in the queue" note="No token today" ico="chair amber" class="pt-fill"><p class="fd-dt">When the patient takes a token at the kiosk or the desk issues one, their place in line, route and waits show here.</p><div class="pt-end"><button type="button" class="b2" @click="soon('Qline')">Open Qline</button></div></panel>
<panel title="Earlier queue visits · 0" note="Past tokens for this patient · route, total time in the centre and how the visit ended" ico="ptPast amber"><p class="fd-dt">No earlier tokens recorded for this patient</p></panel></div>`
  };
  PH.ICONS.chair = PH.ICONS.chair || '<path d="M7 12V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7M5 12h14v4H5zM7 16v5M17 16v5"/>';
  const Billing = {
    components: { ...BASE, Store }, props: { d: Object },
    setup(p) { fresh(); const sum = computed(() => issued(p.d.uhid).reduce((n, g) => n + GOODS.find((x) => x[0] === g)[2], 0)); return { money: computed(() => [['Billed', 0], ['Paid', 0], ['Outstanding', 0], ['Payers', 0], ['IPD', sum.value]].map((x) => [x[0], PH.rupees(x[1])])) }; },
    template: `<panel title="Account statement" note="Actions in Patient accounts" ico="bill rose"><glance :rows="money" class="big"></glance></panel>
<div class="pt-2"><panel v-if="d.r.stay" title="IPD billing" note="Rehab sessions are charged to the IPD account" ico="ptBed rose"><facts :rows="[['Account', d.r.stay.account], ['Sessions charged', '0']]"></facts></panel><panel v-else title="Paying by" ico="bill rose"><facts :rows="[['Package', d.p.package], ['Paying by', d.p.paying || d.p.payer]]" empty="Nothing recorded yet"></facts></panel><store :d="d"></store></div>`
  };

  /* ---------- Handover, Progress, Discharge ---------- */
  const Handover = { components: BASE, template: '<bare title="No handover" text="Handovers appear when the consultant moves the patient to another setting" ico="ptSwap cyan"></bare>' };
  const Progress = {
    components: BASE, props: { d: Object },
    setup: (p) => ({
      BEFORE, STEPS: ['Continue', 'Revise', 'Hold', 'Transfer to home care', 'Discharge', 'Transfer to OPD'],
      got: computed(() => (p.d.r.assess || []).flatMap((a) => a.vals.filter((v) => v[1]).map((v) => ({ n: v[0], v: v[1], by: a.by })))), not: computed(() => (p.d.r.assess || []).map((a) => ({ by: a.by, l: a.vals.filter((v) => !v[1]).map((v) => v[0]) }))),
      gaps: computed(() => (p.d.r.assess || []).reduce((n, a) => n + a.vals.filter((v) => !v[1]).length, 0))
    }),
    template: `<template v-if="d.r.assess"><panel title="Goals" note="Progress against each goal" ico="ptTarget green"><ul class="pt-tw2"><li v-for="g in d.r.goals" :key="g[0]"><div class="pt-gr"><b>{{ g[0] }}</b><span>Baseline {{ BEFORE }} · {{ g[1] }}</span><i v-if="g[3]" class="pt-br" aria-hidden="true"><i :style="{width: g[3] + '%'}"></i></i></div><tag :s="g[2]"></tag></li></ul></panel>
<panel title="Reassessment" note="Reassess any time it is needed · no fixed schedule · request or record one whenever you need" ico="refresh green"><template #side><tag s="As needed"></tag></template><ul class="pt-tw2"><li v-for="a in d.r.assess" :key="a.k"><div><b>{{ a.name }} · {{ a.by }}</b><span>Last {{ BEFORE }} · 0 reassessments</span></div><tag s="As needed"></tag></li></ul>
<glance class="pt-ln" :rows="[['Last outcome', ''], ['Sessions completed', '0'], ['In session now', d.now ? d.now.title + ' · ' + d.now.who : '']]"></glance><div class="pt-end"><button v-for="x in STEPS" :key="x" type="button" class="b2" disabled>{{ x }}</button></div></panel>
<panel title="Findings over time" note="Dated · with the case they came from" ico="list green"><div class="pt-tw"><table class="pt-tb"><thead><tr><th scope="col">Finding</th><th scope="col">Value</th><th scope="col">Date</th><th scope="col">By</th><th scope="col">Case</th></tr></thead><tbody><tr v-for="x in got" :key="x.n"><th scope="row">{{ x.n }}</th><td class="v">{{ x.v }}</td><td>{{ BEFORE }}</td><td>{{ x.by }}</td><td><span class="pl pl-inv">IPD</span></td></tr></tbody></table></div>
<section class="pt-sec"><h4>Not documented<span>{{ gaps }}</span></h4><p class="pt-nt first">IPD · {{ BEFORE }}</p><dl class="pt-nd"><div v-for="x in not" :key="x.by"><dt>{{ x.by }}</dt><dd>{{ x.l.join(', ') }}</dd></div></dl></section></panel></template>
<bare v-else title="Goals and findings" text="Nothing recorded yet" ico="ptTarget green"></bare>
<div class="pt-2 even"><panel title="Outcome measures" note="From the Rehab library · scheduled by KD rules · change compared with the smallest meaningful change (MCID)" ico="ptTrend green"><p class="fd-dt">No scores yet · the first set is recorded with the assessment</p></panel>
<panel title="Progress photos" :note="d.photo ? 'Photography consent signed' : 'Photo consent needed before taking photos'" ico="ptCam violet"><template #side><tag :s="d.photo ? 'Signed' : 'Consent needed'"></tag></template><p class="fd-dt">No photos yet</p><div v-if="!d.photo" class="pt-end"><go-tab to="consents">Open consents</go-tab></div></panel></div>`
  };
  const Discharge = {
    components: BASE, props: { d: Object },
    template: `<panel v-if="d.r.discharge" :title="'Rehab discharge · ' + d.caseId" ico="ptExit cyan"><template #side><tag s="Not started"></tag></template><ol class="pt-ds"><li v-for="(x, i) in d.r.discharge" :key="x[0]"><span class="n" aria-hidden="true">{{ i + 1 }}</span><div><b>{{ x[0] }}</b><span>{{ x[1] || '–' }}</span></div><button v-if="x[2]" type="button" class="b2" disabled>{{ x[2] }}</button></li></ol></panel>
<bare v-else title="Rehab discharge" text="Not started" ico="ptExit cyan"></bare>`
  };

  /* ---------- Consents ---------- */
  const Consents = {
    components: BASE, props: { d: Object },
    setup(p) {
      const rows = computed(() => (p.d.p.consents || []).map((c) => {
        const m = CONSENTS[c[0]] || {}, on = c[3] === 'Signed', who = 'Signed by patient (' + p.d.p.name + ')', intake = c[2] === 'At intake';
        return { c, m, on, title: c[0] + (on ? ' · ' + m.v : ''), status: c[3] === 'Not asked' ? 'Not requested' : c[3], line: on ? join(who + (intake && m.who ? m.who : ''), c[2], intake ? 'Demo data' : 'English', intake ? m.how : '') : join(c[1], c[3] === 'Not asked' ? 'not requested' : c[3].toLowerCase() + ' ' + c[2], m.s ? m.v + ' in English' : '') };
      }));
      const now = () => TODAY + ' · ' + S.time, set = (x, to) => { const was = [x.c[2], x.c[3]]; x.c[2] = now(); x.c[3] = to; const at = '[data-c="' + x.c[0] + '"] button'; setTimeout(() => { const b = document.querySelector(at); if (b) b.focus(); }, 60); PH.toast(x.c[0] + ' · ' + to.toLowerCase(), 'success', { label: 'Undo', run: () => { x.c[2] = was[0]; x.c[3] = was[1]; } }); };
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      return {
        rows, NOT_ASKED, lang: p.d.r.language || p.d.p.language || 'English',
        sign: (x) => PH.ask({ title: 'Patient signs ' + x.m.s + '?', body: p.d.p.name + ' signs ' + x.m.s + ' ' + x.m.v + ' in English. The signed version is kept exactly as signed.', yes: 'Patient signs', run: () => set(x, 'Signed') }),
        decline: (x) => PH.ask({ title: 'Patient declines ' + x.m.s + '?', body: cap(x.m.s) + ' is recorded as declined by ' + p.d.p.name + '.', yes: 'Patient declines', run: () => set(x, 'Declined') }),
        withdraw: (x) => PH.ask({ title: 'Withdraw ' + x.m.s + '?', body: 'The version ' + p.d.p.name + ' signed stays on record exactly as signed.', yes: 'Withdraw', bad: true, run: () => set(x, 'Withdrawn') })
      };
    },
    template: `<panel :title="'Consents · ' + d.p.name" :note="'Registration is not consent · each required person signs separately · the signed version is kept exactly as signed · patient language ' + lang" ico="docOk rose"><ul v-if="rows.length" class="fd-ls pt-cn"><li v-for="x in rows" :key="x.c[0]" :data-c="x.c[0]"><div><b>{{ x.title }}</b><span>{{ x.line }}</span></div><tag :s="x.status"></tag><span class="pt-ra"><template v-if="x.m.s"><button v-if="x.on" type="button" class="b2 fd-rb" :aria-label="'Withdraw ' + x.m.s" @click="withdraw(x)">Withdraw</button><template v-if="!x.on"><button type="button" class="b2 fd-rb" :aria-label="'Patient signs ' + x.m.s + ' ' + x.m.v + ', English'" @click="sign(x)">Patient signs</button><button v-if="x.c[3] !== 'Declined'" type="button" class="b2" :aria-label="'Patient declines ' + x.m.s" @click="decline(x)">Patient declines</button></template></template></span></li></ul><p v-else class="fd-dt">Nothing recorded yet</p></panel>
<panel v-if="d.r.stay" title="Not asked for this patient" note="Consents that do not apply to this care setting" ico="docOk cyan"><ul class="pt-na"><li v-for="x in NOT_ASKED" :key="x[0]"><div><b>{{ x[0] }}</b><span>{{ x[1] }}</span></div><tag s="Not applicable"></tag></li></ul></panel>`
  };

  /* ---------- Timeline ---------- */
  const Timeline = {
    components: BASE, props: { d: Object },
    setup: (p) => ({ BEFORE, join, full: PH.dayFull, days: computed(() => { const out = []; p.d.events.forEach((e) => { let g = out.find((x) => x.d === e.date); if (!g) out.push(g = { d: e.date, l: [] }); g.l.push(e); }); return out; }) }),
    template: `<div v-if="d.events.length" class="pt-2 wide"><panel title="Timeline · all cases" note="Who did what, when · newest first" ico="ptPast cyan"><section v-for="g in days" :key="g.d" class="pt-dy"><h4>{{ full(g.d) }}</h4><ol class="pt-ev"><li v-for="(e, i) in g.l" :key="i"><b>{{ e.what }}</b><span>{{ e.who }} · {{ e.role }} · IPD 0115</span></li></ol></section></panel>
<panel :title="'Linked records and clinical history · ' + d.r.linked.length" note="Original identifiers, authors, signature status and provenance are kept · a merge never rewrites signed documents" ico="link cyan"><p class="pt-pv">{{ d.uhid }} · {{ d.caseId }} · Rehabilitation · This record</p><ul class="fd-ls"><li v-for="x in d.r.linked" :key="x[1]"><div><b>{{ x[0] }}</b><span>{{ x[1] }}</span><span v-if="x[2]">{{ x[2] }} · {{ BEFORE }} · v1</span></div><tag :s="x[3]"></tag></li></ul></panel></div>
<div v-else class="pt-2 even"><bare title="Timeline · all cases" text="Nothing recorded yet" ico="ptPast cyan"></bare><bare title="Linked records and clinical history · 0" text="Nothing recorded yet" ico="link cyan"></bare></div>`
  };
  const Consultation = { template: '<soon-page slug="patients"></soon-page>' };

  /* ---------- the record: header, parts, page ---------- */
  const PARTS = [
    { items: [['overview', 'Overview', 'ptGrid', Overview], ['timeline', 'Timeline', 'ptPast', Timeline]] },
    { h: 'Visits', items: [['appointments', 'Appointments', 'cal', Appointments], ['sessions', 'Sessions', 'clock', Sessions], ['queue', 'Queue', 'chair', Queue]] },
    { h: 'Desk', items: [['billing', 'Billing', 'bill', Billing], ['consents', 'Consents', 'docOk', Consents]] },
    { h: 'Care', items: [['consultation', 'Consultation', 'ptSteth', Consultation], ['orders', 'Orders', 'form', Orders], ['assessments', 'Assessments', 'ptCase', Assessments], ['care-plan', 'Care plan', 'ptTarget', CarePlan], ['progress', 'Progress', 'ptTrend', Progress], ['handover', 'Handover', 'ptSwap', Handover], ['discharge', 'Discharge', 'ptExit', Discharge]] }
  ];
  const ALL = PARTS.flatMap((g) => g.items);

  const Record = {
    components: BASE, props: { uhid: String },
    setup(p) {
      const d = computed(() => read(p.uhid)), part = computed(() => ALL.find((x) => x[0] === S.query.tab) || ALL[0]), more = ref(false), kyc = ref(false), menu = ref(null), nav = ref(null);
      const shut = (e) => { if (more.value && menu.value && !menu.value.contains(e.target)) more.value = false; };
      const show = () => nextTick(() => { const n = nav.value, a = n && n.querySelector('[aria-current]'); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; });
      onMounted(() => { document.addEventListener('mousedown', shut); show(); }); onBeforeUnmount(() => document.removeEventListener('mousedown', shut));
      watch(() => S.query.tab, show); watch(() => p.uhid, () => { kyc.value = false; more.value = false; });
      const first = computed(() => (d.value.giver || '').split(' ')[0]);
      return {
        PARTS, d, part, more, kyc, menu, nav, soon, cut, link: (id) => PH.link('patients', p.uhid, { tab: id === 'overview' ? null : id }),
        acts: computed(() => [...(first.value ? [['Call ' + first.value + ' · caregiver', 'phone']] : []), ['Edit details', 'ptPen'], ['Assessment report', 'form'], ['Print labels', 'ptTag'], ['Print slip', 'ptPrint']]),
        toggle: () => { more.value = !more.value; if (more.value) nextTick(() => menu.value.querySelector('.mi').focus()); },
        pick: (l) => { more.value = false; menu.value.querySelector('button').focus(); soon(l); },
        keys: (e) => {
          if (!more.value) return; const l = [...menu.value.querySelectorAll('.mi')], i = l.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
          if (e.key === 'Escape') { e.stopPropagation(); more.value = false; menu.value.querySelector('button').focus(); } else if (to !== undefined) { e.preventDefault(); l[(to + l.length) % l.length].focus(); }
        },
        out: (e) => { if (e.relatedTarget && !menu.value.contains(e.relatedTarget)) more.value = false; }
      };
    },
    template: `<div class="pt-rec"><page-bar><template #actions><button type="button" class="b2" @click="soon('Call patient')"><icon n="phone"></icon>Call patient</button><div class="anchor" ref="menu" @keydown="keys" @focusout="out"><button type="button" class="b2 fd-ib" aria-label="More for this patient" title="More" aria-haspopup="menu" :aria-expanded="more ? 'true' : 'false'" @click="toggle"><icon n="dots"></icon></button>
<transition name="pop"><div v-if="more" class="popover menu" role="menu" aria-label="More for this patient"><button v-for="a in acts" :key="a[0]" type="button" role="menuitem" tabindex="-1" class="mi" @click="pick(a[0])"><icon :n="a[1]"></icon>{{ a[0] }}</button></div></transition></div></template></page-bar>
<section class="card pt-hd" aria-label="Patient details"><div class="pt-hd-t"><ul><li v-for="t in d.tags" :key="t">{{ t }}</li></ul><span v-if="d.stage" class="pl pl-ok">{{ d.stage }}</span></div>
<div class="pt-hd-r"><div class="pt-it now"><ico i="ptCase amber"></ico><div><span>Next action</span><b :class="{none: !d.next[0]}">{{ d.next[0] || 'Nothing planned' }}</b><small v-if="d.next[1]">{{ d.next[1] }}</small><small v-if="d.does">{{ d.does }}</small></div></div>
<div class="pt-it"><ico i="ptSwap cyan"></ico><div><span>Referral reason</span><b :class="{none: !d.reason[0]}">{{ d.reason[0] || 'Not recorded' }}</b><small v-if="d.reason[1]">{{ d.reason[1] }}</small></div></div>
<div class="pt-it"><ico i="pulse green"></ico><div><span>Diagnosis</span><b :class="{none: !d.diagnosis[0]}">{{ d.diagnosis[0] || 'Not recorded' }}</b><small v-if="d.diagnosis[1]">{{ d.diagnosis[1] }}</small></div></div></div>
<button type="button" class="pt-ky" :aria-expanded="kyc ? 'true' : 'false'" aria-controls="pt-ky" @click="kyc = !kyc">Contacts and KYC<span v-if="d.missing" class="pl pl-pend">{{ d.missing }} missing</span><icon n="chevD" class="chev" :class="{up: kyc}"></icon></button>
<div v-show="kyc" id="pt-ky" class="pt-hd-r"><div class="pt-it"><ico i="phone rose"></ico><div><span>Emergency contact</span><b :class="{none: !d.contact}">{{ d.contact || 'Not added' }}</b></div><button v-if="!d.contact" type="button" class="b2 sm" aria-label="Add emergency contact" @click="soon('Add emergency contact')"><icon n="plus"></icon>Add</button></div>
<div class="pt-it"><ico i="user violet"></ico><div><span>Caregiver</span><b :class="{none: !d.giver}">{{ cut(d.giver)[0] || 'Not added' }}</b><small v-if="cut(d.giver)[1]">{{ cut(d.giver)[1] }}</small></div></div>
<div class="pt-it"><ico i="ptShield green"></ico><div><span>KYC and consent</span><b :class="{none: !d.r.kyc}">{{ d.r.kyc || 'KYC not recorded' }}</b><small v-if="d.consented">{{ d.consented }}</small></div></div></div></section>
<div v-if="d.r.precautions" class="fd-bn warn pt-pc"><icon n="warn" :size="20"></icon><div><b>Precautions</b><ul><li v-for="x in d.r.precautions" :key="x">{{ x }}</li></ul><span>Signed care plan {{ d.r.plan.v }} · {{ d.r.plan.by }} · {{ d.r.plan.on }}</span></div></div>
<div class="pt-lay"><nav class="card pt-nav" ref="nav" aria-label="Parts of the record"><div v-for="(g, i) in PARTS" :key="i" role="group" :aria-labelledby="g.h ? 'pt-g' + i : null"><p v-if="g.h" :id="'pt-g' + i">{{ g.h }}</p><a v-for="x in g.items" :key="x[0]" :href="link(x[0])" :aria-current="x[0] === part[0] ? 'page' : null"><icon :n="x[2]" :size="18"></icon>{{ x[1] }}</a></div></nav>
<div class="pt-pg"><h2 class="sr">{{ part[1] }}</h2><component :is="part[3]" :d="d" :key="part[0] + uhid"></component></div></div></div>`
  };

  /* ---------- without a patient: one search ---------- */
  const Find = {
    props: { lost: String },
    setup() {
      const q = ref(''), box = ref(null), hits = computed(() => PH.find(q.value, 'patients')), asked = computed(() => q.value.trim().length > 1);
      onMounted(() => nextTick(() => { if (box.value && window.matchMedia('(min-width:820px)').matches) box.value.focus({ preventScroll: true }); }));
      const list = ref(null), step = (e, by) => { const l = [...list.value.querySelectorAll('a')], i = l.indexOf(document.activeElement) + by; e.preventDefault(); if (i < 0) box.value.focus(); else if (l[i]) l[i].focus(); };
      return { q, box, hits, asked, list, step, five, initials: PH.initials, toneOf: PH.toneOf, link: (u) => PH.link('patients', u), enter: () => { if (hits.value.length) PH.go('patients', hits.value[0].uhid); } };
    },
    template: `<div class="pt-rec"><banner v-if="lost" kind="warn" :title="'No patient has UHID ' + lost">Search by name, UHID or mobile.</banner>
<section class="card pt-fd" @keydown.down="step($event, 1)" @keydown.up="step($event, -1)"><div class="pt-fd-b" role="search"><label class="lb" for="pt-q">Find a patient</label><div><icon n="search" :size="18"></icon><input id="pt-q" ref="box" class="f" type="text" v-model="q" data-find placeholder="Name, UHID or mobile" autocomplete="off" spellcheck="false" maxlength="60" @keydown.enter.prevent="enter" @keydown.esc.stop="q = ''"></div></div>
<p class="sr" role="status">{{ asked ? hits.length + (hits.length === 1 ? ' patient found' : ' patients found') : '' }}</p>
<ul ref="list"><template v-if="asked"><li v-for="x in hits" :key="x.uhid"><a :href="link(x.uhid)"><span class="av" :class="toneOf(x.name)" aria-hidden="true">{{ initials(x.name) }}</span><span class="w"><b>{{ x.name }}</b><span>UHID {{ x.uhid }} · {{ five(x.mobile) }}</span></span><icon n="chevR"></icon></a></li></template></ul>
<p v-if="asked && !hits.length" class="pt-fd-0">No patient found</p></section></div>`
  };

  PH.screens.patients = {
    components: { Record, Find },
    setup: () => ({ S, known: computed(() => S.sub && !!PH.patient(S.sub)) }),
    template: '<record v-if="known" :uhid="S.sub" :key="S.sub"></record><find v-else :lost="S.sub"></find>'
  };
})();
