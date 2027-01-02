/* Appointments: the day's bookings with what is left to do, a new one in five steps, and the details of each. Only this menu's session edits this file.
   #/appointments?when=upcoming|week|date&date=…&status=…&clinician=…&service=…&dept=rehab&sort=patient&dir=down&page=2&id=APT-26-1089
   #/appointments/new   #/appointments/doctor-schedules   #/appointments/calendar|online|waitlist|changes|history|assessments|reports
   `id` opens the details beside whatever is on the page, so a booking found while making a new one can be read without losing what was typed. */
(function () {
  const { computed, reactive, ref, watch, nextTick, onMounted, onBeforeUnmount } = Vue;
  const S = PH.store, HERE = 'appointments';
  const at = (n) => PH.DEPARTMENTS.find((d) => d.id === n) || { name: '' };

  /* ---------- addresses ---------- */
  const query = (change) => {
    const q = Object.assign({}, S.query, change);
    if (q.when === 'today') q.when = null;
    if (q.when !== 'date') q.date = null;
    if (Number(q.page) === 1) q.page = null;
    return q;
  };
  /* Every address change starts the page at the top. What only changes the list, or opens the details, stays where the eye is. */
  const stay = (change) => { const y = window.scrollY; PH.go(HERE, S.sub, query(change)); nextTick(() => window.scrollTo(0, y)); };
  const openBooking = (id) => stay({ id });
  const who = (b) => (b.uhid ? 'UHID ' + b.uhid : 'Provisional · ' + b.prv);

  /* ---------- the booking being made ---------- */
  /* It is kept while the front desk looks something up in the list, and starts again after Confirm, Cancel or a new scenario. */
  const blank = () => ({ step: 'patient', from: '', source: 'Phone call', campaign: '', q: '', asNew: false, uhid: null, name: '', named: false, contact: 'Patient mobile', mobile: '', isNew: false, reason: '', service: '', doctor: '', date: '', time: '', collect: 'On arrival at the desk', mobility: '', interpreter: '', companion: '', sendBy: 'WhatsApp' });
  const draft = reactive(blank()), fresh = ref(null);
  const clear = () => Object.assign(draft, blank());
  watch(() => S.run, () => { clear(); fresh.value = null; }, { flush: 'sync' });

  const digits = (v) => { const d = v.replace(/\D/g, ''); return (d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d[0] === '0' ? d.slice(1) : d).slice(0, 10); };
  const isNumber = (q) => /^[\d\s+-]+$/.test(q.trim());
  const newPatientErrors = (d) => ({ name: d.name.trim() ? '' : 'Enter the patient’s name', mobile: !d.mobile ? 'Enter the mobile number' : d.mobile.length < 10 ? 'A mobile number has 10 digits' : '' });
  const service = (d) => PH.SERVICES[d.service] || null;
  const has = {
    patient: (d) => !!d.uhid || (d.isNew && !newPatientErrors(d).name && !newPatientErrors(d).mobile),
    purpose: (d) => !!d.service, clinician: (d) => !!d.doctor, time: (d) => !!d.time
  };
  const NEED = [['patient', 'Patient'], ['purpose', 'Purpose'], ['clinician', 'Clinician'], ['time', 'Date and time']];
  const nameOf = (d) => (d.uhid ? PH.patient(d.uhid).name : d.name.trim());
  const doctorOf = (d) => (!d.doctor ? '' : d.doctor === 'any' ? 'Any available consultant' : PH.doctor(d.doctor).name);
  /* With "any available consultant" the time decides who it is */
  const seenBy = (d) => { const x = d.doctor === 'any' && d.time ? PH.whoIsFree(d.date, d.time) : null; return x ? x.name : ''; };

  function confirm() {
    const s = service(draft), d = draft;
    const b = PH.book({ uhid: d.uhid, name: d.name, contact: d.contact, mobile: d.mobile, doctor: d.doctor, date: d.date, time: d.time, source: d.source, campaign: d.campaign, reason: d.reason.trim(), mobility: d.mobility, interpreter: d.interpreter, companion: d.companion.trim(), collect: d.collect, sendBy: d.sendBy, service: s === PH.SERVICES.new ? 'new' : 'follow' });
    /* One that was started earlier and is finished now takes the place of its unfinished row */
    const left = S.bookings.findIndex((x) => x.id === d.from);
    if (left > -1) S.bookings.splice(left, 1);
    clear();
    const now = b.date === PH.TODAY, page = Math.floor(PH.listed(b.date).findIndex((x) => x.id === b.id) / 20) + 1;
    PH.go(HERE, '', { when: now ? null : 'date', date: now ? null : b.date, page: page > 1 ? page : null });
    fresh.value = b.id;
    PH.flash(['Appointment ' + b.ref + ' confirmed', PH.when(b), PH.withWhom(b), b.sendBy + ' sent', 'simulated'].concat(b.uhid ? [] : ['registration link included']).join(' · '), { ref: b.ref, act: { label: 'Open booking', run: () => openBooking(b.id) } });
    nextTick(() => { const el = document.querySelector('.fd-bn .b2'); if (el && document.activeElement === document.body) el.focus({ preventScroll: true }); });
    return b;
  }

  /* ---------- the list ---------- */
  Object.assign(PH.ICONS, {
    apMulti: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M12 12.500v5M9.500 15h5"/>',
    apUp: '<path d="M12 15V4M8 8l4-4 4 4M4 15v4a1.500 1.500 0 0 0 1.500 1.500h13A1.500 1.500 0 0 0 20 19v-4"/>', apDown: '<path d="M12 4v11M8 11l4 4 4-4M4 15v4a1.500 1.500 0 0 0 1.500 1.500h13A1.500 1.500 0 0 0 20 19v-4"/>',
    apWait: '<path d="M6 3h12M6 21h12M7.500 3v3.500L12 12l4.500-5.500V3M7.500 21v-3.500L12 12l4.500 5.500V21"/>', apMissed: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.8-3.600 3.400-5.500 6.500-5.500s5.700 1.900 6.500 5.500M17 7l4 4M21 7l-4 4"/>',
    apSort: '<path d="M8 10l4-4 4 4M8 14l4 4 4-4"/>', apAsc: '<path d="M7 14l5-5 5 5"/>', apDesc: '<path d="M7 10l5 5 5-5"/>'
  });
  const isDraft = (b) => b.status === 'Not booked yet';
  const over = (b) => b.status === 'Cancelled' || b.status === 'Completed';
  const placeOf = (b) => b.place || (b.doctor && b.kind === 'consult' && PH.doctor(b.doctor).room) || '';
  /* What the front desk still has to do: [what, a line under it]. In the words of the recording; nothing when it shows none for that state. */
  const todo = (b) => {
    if (over(b)) return ['Done'];
    if (b.status === 'No-show') return null;
    if (b.todo) return [b.todo, b.started ? 'Started ' + b.started + ' · ' + b.by : b.todo === 'Home visit' ? 'Therapist travels' : ''];
    if (!b.uhid) return ['Register and verify identity', b.pay === 'due' ? 'Fee due' : ''];
    return b.pay === 'due' ? ['Fee due'] : null;
  };
  /* Carries on with a booking that was started and not finished, at the first step that has something missing */
  const resume = (b) => {
    const go = () => {
      clear();
      Object.assign(draft, { from: b.id, uhid: b.uhid, isNew: !b.uhid, name: b.name, named: true, q: b.name, mobile: b.mobile, source: b.source, service: 'new', doctor: b.doctor || '', reason: b.reason });
      draft.step = (NEED.find((n) => !has[n[0]](draft)) || ['confirm'])[0];
      PH.go(HERE, 'new');
    };
    const typed = draft.q || draft.name || draft.uhid;
    if (typed && draft.from === b.id) PH.go(HERE, 'new');
    else if (typed) PH.ask({ title: 'Leave the booking you started?', body: 'What was typed for ' + (nameOf(draft) || draft.q) + ' is not kept.', yes: 'Continue with ' + b.name, run: go });
    else go();
  };

  const COLS = [['time', 'Time'], ['patient', 'Patient'], ['for', 'Coming for'], ['status', 'Status'], ['todo', 'To do']];
  const KEY = { time: (b) => b.date + b.time, patient: (b) => b.name, for: (b) => b.service + ' ' + PH.withWhom(b), status: (b) => b.status, 
    /* What is still to do comes first, then Done, then the rows with nothing */
    todo: (b) => { const t = todo(b); return !t ? '2' : t[0] === 'Done' ? '1' : '0' + t[0]; } };
  const PICKS = [['status', 'Status', (b) => b.status], ['clinician', 'All clinicians', PH.withWhom], ['service', 'All services', (b) => b.service]];
  const AllAppointments = {
    setup() {
      const q = ref(''), top = ref(null);
      const when = computed(() => (['upcoming', 'week'].includes(S.query.when) ? S.query.when : S.query.when === 'date' && /^\d{4}-\d\d-\d\d$/.test(S.query.date || '') ? 'date' : 'today'));
      const day = computed(() => (when.value === 'date' ? S.query.date : when.value === 'today' ? PH.TODAY : ''));
      const list = (r) => PH.listed(r === 'date' ? S.query.date : r);
      const toDay = (d) => { if (d) stay(d === PH.TODAY ? { when: null, date: null, page: null } : { when: 'date', date: d, page: null }); };

      /* The seven days beside each other, a week at a time from today. The chosen day is always among them. */
      const weekOf = (d) => Math.floor((Date.parse(d) - Date.parse(PH.TODAY)) / 864e5 / 7);
      const off = ref(day.value ? weekOf(day.value) : 0);
      watch(day, (d) => { if (d) off.value = weekOf(d); });
      const days = computed(() => [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = PH.addDays(PH.TODAY, off.value * 7 + i), n = PH.count(d); return { d, n, wd: d === PH.TODAY ? 'Today' : PH.weekday(d), no: +d.slice(8) + ' ' + PH.MONTHS[+d.slice(5, 7) - 1].slice(0, 3), full: PH.dayFull(d), on: d === day.value }; }));

      /* ---------- filters ---------- */
      const pickers = PICKS.map(([id, all, of]) => ({
        id, all, of, v: computed({ get: () => S.query[id] || '', set: (v) => stay({ [id]: v || null, page: null }) }),
        options: computed(() => { const c = {}; list(when.value).forEach((b) => { c[of(b)] = (c[of(b)] || 0) + 1; }); if (S.query[id] && !c[S.query[id]]) c[S.query[id]] = 0; return Object.keys(c).sort().map((v) => ({ v, n: c[v] })); })
      }));
      const dept = computed({ get: () => (S.query.dept === 'rehab' ? 'rehab' : ''), set: (v) => stay({ dept: v || null, page: null }) });
      const date = computed({ get: () => day.value, set: toDay });
      const span = computed({ get: () => (when.value === 'week' ? 'week' : day.value ? 'day' : ''), set: (v) => (v === 'week' ? stay({ when: 'week', date: null, page: null }) : toDay(PH.TODAY)) });
      const extra = computed(() => (when.value === 'week') + !!dept.value), more = ref(extra.value > 0);
      const match = (b) => {
        const w = q.value.trim().toLowerCase(), n = w.replace(/\s/g, '');
        return !w || b.name.toLowerCase().includes(w) || (!isDraft(b) && b.ref.toLowerCase().includes(n)) || (b.uhid || b.prv || '').toLowerCase().includes(n) || (/^\d{3,}$/.test(n) && (b.mobile || '').includes(n));
      };
      const inRange = (r) => list(r).filter((b) => (!dept.value || b.dept === dept.value) && PICKS.every(([id, , of]) => !S.query[id] || of(b) === S.query[id]) && match(b));
      const filtered = computed(() => !!(q.value.trim() || dept.value || PICKS.some((x) => S.query[x[0]])));
      const clearAll = () => { q.value = ''; stay({ status: null, clinician: null, service: null, dept: null, page: null }); nextTick(() => document.querySelector('.ap-bar input').focus({ preventScroll: true })); };

      /* ---------- order and pages ---------- */
      const by = computed(() => (KEY[S.query.sort] ? S.query.sort : 'time')), down = computed(() => S.query.dir === 'down');
      const sort = (id) => stay({ sort: id === 'time' ? null : id, dir: by.value === id && !down.value ? 'down' : null, page: null });
      const rows = computed(() => {
        const k = KEY[by.value], s = down.value ? -1 : 1, a = inRange(when.value);
        return by.value === 'time' && !down.value ? a : a.map((b) => [k(b), b]).sort((x, y) => s * x[0].localeCompare(y[0])).map((x) => x[1]);
      });
      const last = computed(() => Math.max(1, Math.ceil(rows.value.length / 20)));
      const page = computed({
        get: () => Math.min(last.value, Math.max(1, parseInt(S.query.page, 10) || 1)),
        set: (v) => { PH.go(HERE, '', query({ page: v })); nextTick(() => { top.value.scrollIntoView(); top.value.focus({ preventScroll: true }); }); }
      });
      watch(q, () => { if (S.query.page) stay({ page: null }); });

      const many = (n) => n + (n === 1 ? ' appointment' : ' appointments');
      const act = (b) => (isDraft(b) ? resume(b) : openBooking(b.id));
      return {
        S, q, top, when, days, off, toDay, many, pickers, dept, date, span, extra, more, filtered, clearAll, by, down, sort, rows, page, fresh, act, todo, isDraft, withWhom: PH.withWhom, placeOf,
        cols: COLS, depts: PH.DEPARTMENTS, ready: computed(() => S.load === 'ready'),
        title: computed(() => ({ today: 'Today', upcoming: 'Upcoming', week: 'Whole week', date: day.value && PH.dayFull(day.value) }[when.value])),
        line: computed(() => {
          const all = list(when.value), gone = all.filter((b) => b.status === 'Cancelled').length;
          return filtered.value ? rows.value.length + ' of ' + many(all.length) : many(all.length - gone) + (gone ? ' and ' + gone + ' cancelled' : '');
        }),
        shown: computed(() => rows.value.slice((page.value - 1) * 20, page.value * 20)),
        order: computed({ get: () => by.value + (down.value ? '-down' : ''), set: (v) => { const [id, d] = v.split('-'); stay({ sort: id === 'time' ? null : id, dir: d || null, page: null }); } }),
        elsewhere: computed(() => (!q.value.trim() || rows.value.length ? [] : [['today', 'Today'], ['upcoming', 'Upcoming'], ['week', 'Whole week']].filter((r) => r[0] !== when.value).map(([id, l]) => ({ id, l, n: inRange(id).length })).filter((x) => x.n))),
        pick: (r) => stay({ when: r, date: null, page: null }),
        several: computed(() => !day.value), dayOf: (b) => PH.day(b.date), mobile: (b) => (b.mobile || '').replace(/^(\d{5})(\d{5})$/, '$1 $2'), record: (b) => PH.link('patients', b.uhid),
        rowClick: (e, b) => { if (!e.target.closest('a,button') && !String(window.getSelection())) act(b); }
      };
    },
    template: `<section class="card ap-l" aria-labelledby="ap-l-h">
<div v-if="when !== 'upcoming'" class="ap-wk" role="group" aria-label="Day"><button type="button" class="b2 fd-ib" aria-label="Earlier days" title="Earlier days" @click="off--"><icon n="chevL"></icon></button>
<div class="ap-wk-d"><button v-for="x in days" :key="x.d" type="button" :aria-pressed="x.on ? 'true' : 'false'" :aria-label="(x.wd === 'Today' ? 'Today, ' : '') + x.full + ', ' + many(x.n)" @click="toDay(x.d)"><span>{{ x.wd }}</span><b>{{ x.no }}</b><small>{{ x.n }}<i>&nbsp;{{ x.n === 1 ? 'appointment' : 'appointments' }}</i></small></button></div>
<button type="button" class="b2 fd-ib" aria-label="Later days" title="Later days" @click="off++"><icon n="chevR"></icon></button></div>
<div class="ap-bar"><div class="ap-q"><icon n="search"></icon><input class="f" type="search" v-model="q" data-find aria-label="Search appointments" placeholder="Name, UHID, mobile or appointment ID" autocomplete="off" spellcheck="false"></div>
<select v-for="p in pickers" :key="p.id" class="sel" :class="{on: p.v.value}" v-model="p.v.value" :aria-label="p.all"><option value="">{{ p.all }}</option><option v-for="o in p.options.value" :key="o.v" :value="o.v">{{ o.v }} ({{ o.n }})</option></select>
<button type="button" class="b2 ap-mf" aria-controls="ap-more" :aria-expanded="more ? 'true' : 'false'" @click="more = !more"><icon n="funnel"></icon>More filters<span v-if="extra" class="ap-n">{{ extra }}</span></button></div>
<div v-show="more" id="ap-more" class="fd-col ap-more"><div class="fd-g"><seg label="Show" :options="[{v: 'day', l: 'One day'}, {v: 'week', l: 'Whole week'}]" v-model="span"></seg>
<field label="On a date" v-slot="f"><date-field v-bind="f" v-model="date" title="Choose a date" min="2026-01-01" max="2027-12-31"></date-field></field>
<field label="Department" hint="Rehabilitation appointments are managed in the Rehab Workspace" v-slot="f"><select v-bind="f" class="f sel" v-model="dept"><option value="">All departments</option><option v-for="d in depts" :key="d.id" :value="d.id" :disabled="!d.on">{{ d.name }}</option></select></field></div></div>
<div class="ap-l-h"><h2 id="ap-l-h" ref="top" tabindex="-1">{{ title }}</h2><p role="status">{{ line }}</p><button v-if="filtered" type="button" class="lnk" @click="clearAll">Clear filters</button>
<label v-if="rows.length" class="ap-so">Sort by <select class="sel" v-model="order"><template v-for="c in cols" :key="c[0]"><option :value="c[0]">{{ c[1] }}</option><option :value="c[0] + '-down'">{{ c[1] }}, reversed</option></template></select></label></div>
<table v-if="rows.length" class="t ap-t" :class="{'ap-days': several}" role="table" aria-labelledby="ap-l-h"><colgroup><col v-for="i in 7" :key="i" :class="'c' + i"></colgroup>
<thead role="rowgroup"><tr role="row"><th v-for="c in cols" :key="c[0]" role="columnheader" scope="col" :aria-sort="by === c[0] ? (down ? 'descending' : 'ascending') : null"><button type="button" :class="{on: by === c[0]}" @click="sort(c[0])">{{ c[1] }}<icon :n="by !== c[0] ? 'apSort' : down ? 'apDesc' : 'apAsc'" :size="14"></icon></button></th><th role="columnheader" scope="col">Quick view</th><th role="columnheader" scope="col">Action</th></tr></thead>
<tbody role="rowgroup"><tr v-for="b in shown" :key="b.id" role="row" :class="{'ap-new': fresh === b.id, 'ap-off': b.status === 'Cancelled'}" @click="rowClick($event, b)">
<td role="cell" class="ap-w"><small v-if="several">{{ dayOf(b) }}</small><b v-if="b.time">{{ b.time }}</b><template v-else><span aria-hidden="true">–</span><span class="sr">No time yet</span></template></td>
<th role="rowheader" scope="row" class="ap-p"><a v-if="b.uhid" :href="record(b)">{{ b.name }}</a><b v-else>{{ b.name }}</b><small>{{ mobile(b) }}</small></th>
<td role="cell" class="ap-doc">{{ b.service }}<small>{{ withWhom(b) }}<template v-if="placeOf(b)"> · <span>{{ placeOf(b) }}</span></template></small></td>
<td role="cell" class="ap-st"><pill :s="b.status"></pill></td>
<td role="cell" class="ap-td" :class="{none: !todo(b)}"><template v-if="todo(b)"><span :class="{done: todo(b)[0] === 'Done'}">{{ todo(b)[0] }}</span><small v-if="todo(b)[1]">{{ todo(b)[1] }}</small></template><template v-else><span class="done" aria-hidden="true">–</span><span class="sr">Nothing to do</span></template></td>
<td role="cell" class="ap-qv" :class="{none: !b.uhid}"><quick-icons :uhid="b.uhid" :name="b.name"></quick-icons></td>
<td role="cell" class="ap-ac"><button type="button" class="b2 fd-rb" :aria-label="(isDraft(b) ? 'Continue the booking of ' : 'Open the appointment of ') + b.name + (b.time ? ', ' + b.time : '')" @click="act(b)">{{ isDraft(b) ? 'Continue' : 'Open' }}</button></td></tr></tbody></table>
<div v-else class="state"><span class="state-ic tn-blue"><icon :n="filtered ? 'searchX' : 'cal'" :size="22"></icon></span>
<h3>{{ filtered ? 'No appointment matches' : 'No appointments' }}</h3>
<div v-if="elsewhere.length" class="ap-else"><button v-for="x in elsewhere" :key="x.id" type="button" class="b2 sm" @click="pick(x.id)">{{ x.l }} · {{ x.n }}</button></div></div>
<pager v-model:page="page" :total="rows.length"></pager></section>`
  };

  /* ---------- a new appointment ---------- */
  const STEPS = [['patient', 'Patient'], ['purpose', 'Purpose'], ['clinician', 'Clinician'], ['time', 'Time and payment'], ['confirm', 'Confirm']];
  const NewAppointment = {
    setup() {
      const d = draft, form = ref(null), left = reactive({ name: false, mobile: false }), tried = reactive({});
      const box = (s) => form.value && form.value.querySelector(s);
      const focusStep = () => nextTick(() => nextTick(() => {
        const el = d.step === 'patient' ? box('[data-find]') : box('.ap-step input:checked') || box('.ap-step input:not(:disabled)');
        if (el) el.focus({ preventScroll: true });
      }));
      const go = (id) => { d.step = id; if (id === 'purpose' && !d.service) d.service = 'new'; window.scrollTo(0, 0); focusStep(); };
      onMounted(focusStep);

      const found = computed(() => PH.find(d.q)), searched = computed(() => d.q.trim().length > 1);
      const formOpen = computed(() => d.asNew || (searched.value && !found.value.length));
      const search = () => {
        d.asNew = false; d.isNew = false; d.uhid = null;
        if (isNumber(d.q)) { if (!d.named) d.name = ''; if (!found.value.length) d.mobile = digits(d.q); } else if (!d.named) d.name = d.q.trim();
      };
      const enter = () => { const el = box('.ap-match button') || box('.ap-new-p input.f:placeholder-shown') || box('.ap-new-p input'); if (el) el.focus(); };
      const asNew = () => { d.asNew = true; nextTick(() => box(d.name ? '.ap-mob' : '.ap-new-p input').focus()); };
      const choose = (m) => { d.uhid = m.uhid; d.isNew = false; go('purpose'); };
      const change = () => { d.uhid = null; d.q = ''; if (!d.named) d.name = ''; focusStep(); };

      const wrong = computed(() => newPatientErrors(d));
      const err = computed(() => ({ name: left.name || tried.patient ? wrong.value.name : '', mobile: left.mobile || tried.patient ? wrong.value.mobile : '' }));
      const missing = computed(() => ({
        patient: tried.patient && !has.patient(d) && !formOpen.value ? 'Find the patient, or book as a new patient' : '',
        purpose: tried.purpose && !d.service ? 'Choose what the visit is for' : '',
        clinician: tried.clinician && !d.doctor ? 'Choose who the patient will see' : '',
        time: tried.time && !d.time ? 'Choose a time' : ''
      }));
      watch(() => d.doctor, () => { if (d.date && d.time && !PH.freeTimes(d.doctor, d.date).includes(d.time)) d.time = ''; });

      const next = () => {
        const id = d.step;
        if (id === 'confirm') {
          const gap = NEED.find((n) => !has[n[0]](d));
          if (gap) { tried[gap[0]] = true; go(gap[0]); return; }
          confirm(); return;
        }
        if (id === 'patient' && formOpen.value && !d.uhid) d.isNew = true;
        if (has[id](d)) { tried[id] = false; go(STEPS[STEPS.findIndex((s) => s[0] === id) + 1][0]); return; }
        tried[id] = true; d.isNew = id === 'patient' ? false : d.isNew;
        nextTick(() => { const el = box('.ap-step [aria-invalid="true"]') || box(id === 'patient' ? '[data-find]' : id === 'time' ? '.fd-sl input' : '.ap-step input:not(:disabled)'); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } });
      };
      const cancel = () => {
        const was = PH.clone(d), any = d.q || d.name || d.uhid;
        clear(); PH.go(HERE);
        if (any) PH.toast('New appointment closed. Nothing was booked.', 'info', { label: 'Undo', run: () => { Object.assign(draft, was); PH.go(HERE, 'new'); } });
      };
      const register = () => {
        S.handoff = { name: d.name.trim(), contact: d.contact, mobile: d.mobile, reason: d.reason.trim(), source: d.source };
        clear(); PH.go('registration');
      };

      const still = computed(() => NEED.filter((n) => !has[n[0]](d)).map((n) => n[1]));
      const s = computed(() => service(d));
      return {
        d, form, left, err, missing, found, searched, formOpen, search, enter, asNew, choose, change, next, cancel, register, go, openBooking, s,
        sources: PH.SOURCES, me: PH.ME, rupees: PH.rupees, services: [['new', PH.SERVICES.new]],
        steps: computed(() => { let open = true; return STEPS.map(([id, l]) => { const off = !open, done = has[id] ? has[id](d) : false; open = open && done; return { id, l, done, off, bad: id !== 'confirm' && !!(missing.value[id] || (id === 'patient' && tried.patient && !done)) }; }); }),
        setMobile: (e) => { d.mobile = e.target.value = digits(e.target.value); },
        picked: computed(() => (d.uhid ? PH.patient(d.uhid) : null)),
        back: () => go(STEPS[STEPS.findIndex((x) => x[0] === d.step) - 1][0]),
        line: computed(() => (s.value ? s.value.name + ' · ' + s.value.min + ' min · ' + PH.rupees(s.value.fee) : '')),
        doctorName: computed(() => { const n = doctorOf(d); return d.doctor === 'any' ? 'any available consultant' : n; }),
        slot: computed(() => (d.time ? PH.day(d.date) + ' · ' + d.time : '')),
        badge: computed(() => (still.value.length ? [still.value.length + ' still needed', 'pend'] : ['Ready to confirm', 'ok'])),
        summary: computed(() => [
          ['Source', d.source], ['Patient', has.patient(d) ? nameOf(d) : '', !has.patient(d) ? '' : d.uhid ? 'UHID ' + d.uhid : 'New patient · not registered yet'],
          ['Purpose', s.value && s.value.name], ['Clinician', doctorOf(d), seenBy(d)], ['Date and time', d.time && PH.day(d.date) + ' · ' + d.time],
          ['Fee', s.value ? PH.rupees(s.value.fee) : '—'], ['Payment', 'Pay on arrival'], ['Still needed', still.value.join(' · ') || 'Nothing · check and confirm']
        ]),
        check: computed(() => [
          ['Patient', nameOf(d) + (d.uhid ? ' · UHID ' + d.uhid : ' · not registered yet')], ['Source', d.source], ['Department', at('rehab').name], ['Purpose', s.value && s.value.name], ['Clinician', doctorOf(d), seenBy(d)],
          ['Date and time', PH.day(d.date || PH.TODAY) + ' · ' + d.time], ['Location', PH.ME.dept], ['Fee', s.value && PH.rupees(s.value.fee) + ' · due on arrival']
        ].concat(d.uhid ? [] : [['Registration', 'Provisional number and registration link after booking']], [['Arrival', 'Arrive 15 minutes early · take a token at the kiosk with this mobile']]))
      };
    },
    template: `<stepper :steps="steps" :model-value="d.step" label="New appointment" @update:model-value="go"></stepper>
<form ref="form" class="fd-two" :class="{'ap-one': d.step === 'confirm'}" novalidate @submit.prevent="next"><div class="fd-col ap-step">

<template v-if="d.step === 'patient'">
<panel ico="phone blue" title="How did they book?" note="Saved on the appointment and counted in the source reports"><div class="fd-g"><seg class="w2" label="Source" :options="sources" v-model="d.source"></seg><field label="Marketing campaign" v-slot="f"><select v-bind="f" class="f sel" v-model="d.campaign"><option value="">None / not asked</option></select></field></div></panel>
<panel ico="search violet" title="Find the patient" note="Search first · an existing patient keeps their record and UHID">
<div v-if="picked" class="ap-got"><ico i="user violet"></ico><div><b>{{ picked.name }}</b><small>UHID {{ picked.uhid }} · {{ picked.mobile }}</small></div><button type="button" class="b2 sm" @click="change">Change patient</button></div>
<template v-else><field label="Search" :error="missing.patient" v-slot="f"><div class="ap-q"><icon n="search"></icon><input v-bind="f" class="f" type="search" v-model="d.q" data-find placeholder="Name, mobile, UHID or APT reference" autocomplete="off" spellcheck="false" @input="search" @keydown.enter.prevent="enter"></div></field>
<div role="status"><div v-if="searched && found.length" class="ap-match"><h4>Matches <span>Check the name and mobile with the patient</span></h4>
<ul><li v-for="m in found.slice(0, 8)" :key="m.uhid || m.id"><div><b>{{ m.name }}</b><small>{{ m.uhid ? 'UHID ' + m.uhid : 'Provisional · ' + m.prv }}</small></div><span class="ap-mm">{{ m.ref || '' }}</span><span class="ap-mm">{{ m.mobile || '—' }}</span>
<button v-if="m.kind === 'patient'" type="button" class="b2 sm fd-rb" :aria-label="'Choose ' + m.name" @click="choose(m)">Choose</button><button v-else type="button" class="b2 sm" :aria-label="'Open booking ' + m.ref + ', ' + m.name" @click="openBooking(m.id)">Open booking</button></li></ul>
<button v-if="!d.asNew" type="button" class="b2 ap-nil" @click="asNew">Not in the list · book as a new patient</button></div>
<banner v-else-if="searched" class="ap-gap">No registered patient matches · book as a new patient · registration can follow</banner></div></template></panel>
<panel v-if="formOpen && !picked" class="ap-new-p" ico="user violet" title="New patient · basic details" note="The name and a contact hold the time · full registration follows at the desk"><div class="fd-g">
<field label="Patient name" :error="err.name" v-slot="f"><input v-bind="f" class="f" type="text" v-model="d.name" autocomplete="off" @input="d.named = !!d.name" @blur="left.name = true"></field>
<field label="Contact" v-slot="f"><select v-bind="f" class="f sel" v-model="d.contact"><option>Patient mobile</option></select></field>
<field label="Mobile" :error="err.mobile" v-slot="f"><input v-bind="f" class="f ap-mob" type="tel" inputmode="numeric" :value="d.mobile" placeholder="10-digit mobile" autocomplete="off" @input="setMobile" @blur="left.mobile = !!d.mobile || left.mobile"></field>
<field class="w2" label="Reason for visit" optional v-slot="f"><input v-bind="f" class="f" type="text" v-model="d.reason" autocomplete="off"></field></div></panel>
<div class="fd-acts"><button v-if="picked || formOpen" type="submit" class="b1">{{ picked ? 'Continue' : 'Continue · quick booking' }}</button><button v-if="formOpen && !picked" type="button" class="b2" @click="register">Full registration instead</button><button type="button" class="b2 ap-x" @click="cancel">Cancel</button></div>
</template>

<template v-else-if="d.step === 'purpose'">
<panel ico="form cyan" title="What is the visit for?"><p v-if="missing.purpose" class="ferr ap-err" role="alert">{{ missing.purpose }}</p><fieldset class="fd-cl"><legend class="sr">What is the visit for?</legend><label v-for="[id, x] in services" :key="id" class="fd-pk" :class="{on: d.service === id}"><input type="radio" name="ap-service" :value="id" v-model="d.service"><span class="fd-pk-b"><b>{{ x.name }}</b><span>{{ x.min }} min · {{ rupees(x.fee) }}</span></span></label></fieldset></panel>
</template>

<template v-else-if="d.step === 'clinician'">
<panel ico="steth green" title="Who will the patient see?" :note="line"><p v-if="missing.clinician" class="ferr ap-err" role="alert">{{ missing.clinician }}</p><clinician-pick v-model="d.doctor"></clinician-pick></panel>
</template>

<template v-else-if="d.step === 'time'">
<panel ico="clock amber" :title="'Pick a time with ' + doctorName" :note="s.name + ' · ' + s.min + ' min'"><p v-if="missing.time" class="ferr ap-err" role="alert">{{ missing.time }}</p><time-pick :doctor="d.doctor" v-model:date="d.date" v-model:time="d.time" :min="s.min"></time-pick></panel>
<panel v-if="d.time" ico="wallet rose" title="Payment" :note="slot"><div class="fd-g"><dl class="fd-dl w2"><div><dt>Service</dt><dd>{{ s.name }} · {{ rupees(s.fee) }}</dd></div><div><dt>Payer</dt><dd>Self-pay<small>No package or discount applies to a consultation</small></dd></div><div><dt>Payment status</dt><dd><span class="pl pl-pend">Due · collected on arrival</span></dd></div></dl>
<field label="Collect" v-slot="f"><select v-bind="f" class="f sel" v-model="d.collect"><option>On arrival at the desk</option></select></field></div></panel>
</template>

<template v-else>
<panel ico="newDoc orange" title="Booking details" note="Optional · never put in the message to the patient"><div class="fd-g">
<field class="w2" label="Reason for the visit" v-slot="f"><input v-bind="f" class="f" type="text" v-model="d.reason" autocomplete="off"></field>
<field label="Mobility support needed" v-slot="f"><select v-bind="f" class="f sel" v-model="d.mobility"><option value="">Choose</option><option v-for="x in ['None', 'Walking aid', 'Wheelchair', 'Stretcher']" :key="x">{{ x }}</option></select></field>
<field label="Interpreter needed" v-slot="f"><select v-bind="f" class="f sel" v-model="d.interpreter"><option value="">Choose</option></select></field>
<field label="Who will accompany the patient" v-slot="f"><input v-bind="f" class="f" type="text" v-model="d.companion" autocomplete="off"></field></div></panel>
<panel ico="checkC green" title="Check and confirm" note="The patient gets the confirmation with the arrival instructions"><template #side><span class="pl" :class="'pl-' + badge[1]">{{ badge[0] }}</span></template><facts class="ap-check" :rows="check"></facts>
<div class="fd-g"><field label="Send confirmation by" v-slot="f"><select v-bind="f" class="f sel" v-model="d.sendBy"><option>WhatsApp</option></select></field></div></panel>
</template>

<div v-if="d.step !== 'patient'" class="fd-acts"><button type="submit" class="b1">{{ d.step === 'confirm' ? 'Confirm appointment' : 'Continue' }}</button><button type="button" class="b2" @click="back">Back</button><button type="button" class="b2 ap-x" @click="cancel">Cancel</button></div>
</div>
<summary-card v-if="d.step !== 'confirm'" title="Booking summary" :badge="badge" :rows="summary"></summary-card></form>`
  };

  /* ---------- the details of one ---------- */
  const BookingDetails = {
    props: { id: String }, emits: ['close'],
    setup(p, { emit }) {
      const b = computed(() => PH.booking(p.id)), linking = ref(false), q = ref(''), pick = ref(''), miss = ref(false), root = ref(null);
      const asking = ref(false), reason = ref(''), bad = ref(false), text = ref(null);
      const found = computed(() => PH.find(q.value, 'patients').slice(0, 6));
      watch(q, () => { pick.value = ''; miss.value = false; });
      const focus = (s) => nextTick(() => { const el = document.querySelector('.ap-dt ' + s); if (el) el.focus(); });
      const cancelled = () => {
        if (!reason.value.trim()) { bad.value = true; text.value.focus(); return; }
        const x = PH.cancel(p.id, reason.value.trim());
        if (S.banner && S.banner.ref === x.ref) S.banner = null;
        asking.value = false;
        nextTick(() => { emit('close'); PH.toast('Appointment ' + x.ref + ' cancelled', 'success'); setTimeout(() => { const el = document.getElementById('ap-l-h'); if (el && document.activeElement === document.body) el.focus({ preventScroll: true }); }, 350); });
      };
      const link = () => {
        if (!pick.value) { miss.value = true; focus('.ap-lk input'); return; }
        const x = PH.linkPatient(p.id, pick.value);
        if (S.banner && S.banner.ref === x.ref) S.banner = null;
        linking.value = false;
        PH.toast(x.ref + ' linked to ' + x.name + ' · UHID ' + x.uhid, 'success');
        nextTick(() => { const el = document.querySelector('.pd .pp-x'); if (el) el.focus(); });
      };
      return {
        b, linking, q, pick, miss, root, asking, reason, bad, text, found, cancelled, link, who, when: PH.when, withWhom: PH.withWhom, payLine: PH.payLine, dept: PH.ME.dept,
        place: computed(() => placeOf(b.value)), record: computed(() => PH.link('patients', b.value.uhid)),
        open: computed(() => b.value.status === 'Confirmed'),
        startLink: () => { linking.value = true; q.value = ''; focus('.ap-lq'); },
        stopLink: () => { linking.value = false; nextTick(() => { const el = document.querySelector('.ap-go'); if (el) el.focus(); }); },
        ask: () => { reason.value = ''; bad.value = false; asking.value = true; },
        register: () => PH.link('registration', '', { booking: p.id })
      };
    },
    template: `<sheet side wide :title="'Appointment ' + b.ref" @close="$emit('close')"><div class="ap-dt"><dl class="fd-dl">
<div><dt>Patient</dt><dd><a v-if="b.uhid" class="ap-rec" :href="record">{{ b.name }}</a><template v-else>{{ b.name }}</template><small>{{ who(b) }}</small></dd></div><div><dt>{{ b.kind === 'therapy' ? 'Clinician' : 'Doctor' }}</dt><dd>{{ withWhom(b) }}<small>{{ b.service }}</small></dd></div><div><dt>When</dt><dd>{{ when(b) }}</dd></div>
<div><dt>Source · payment</dt><dd>{{ b.source || '—' }}<small>{{ payLine(b) }}</small></dd></div><div><dt>Status</dt><dd><pill :s="b.status"></pill><small v-if="b.cancelReason">{{ b.cancelReason }}</small></dd></div><div><dt>Where</dt><dd>{{ place || dept }}</dd></div><div><dt>Managed in</dt><dd>Rehab Workspace<small>arrival and fee at the Rehab desk</small></dd></div>
<div v-if="b.mobility"><dt>Mobility support</dt><dd>{{ b.mobility }}</dd></div><div v-if="b.companion"><dt>Accompanied by</dt><dd>{{ b.companion }}</dd></div></dl>
<form v-if="linking" id="ap-link" class="ap-lk" novalidate @submit.prevent="link"><div><h3>Link a registered patient</h3><p>Check the name and mobile with the patient</p></div>
<field label="Find the registered patient" :error="miss ? (found.length ? 'Choose the patient' : 'Find the patient first') : ''" v-slot="f"><div class="ap-q"><icon n="search"></icon><input v-bind="f" class="f ap-lq" type="search" v-model="q" placeholder="Name, mobile or UHID" autocomplete="off" spellcheck="false"></div></field>
<div role="status"><fieldset v-if="found.length" class="ap-pick"><legend class="sr">Matches</legend><label v-for="m in found" :key="m.uhid" class="fd-pk" :class="{on: pick === m.uhid}"><input type="radio" name="ap-link-to" :value="m.uhid" v-model="pick" @change="miss = false"><span class="fd-pk-b"><b>{{ m.name }}</b><span>UHID {{ m.uhid }} · {{ m.mobile }}</span></span></label></fieldset>
<banner v-else-if="q.trim().length > 1">No registered patient matches</banner></div></form></div>
<teleport defer to="#layer"><transition name="modal"><sheet v-if="asking" :title="'Cancel appointment ' + b.ref + '?'" note="This cannot be undone. The time can then be booked by someone else." @close="asking = false">
<field label="Reason" :error="bad && !reason.trim() ? 'Enter a reason' : ''" v-slot="f"><textarea v-bind="f" class="f" ref="text" v-model="reason" rows="3"></textarea></field>
<template #foot><button type="button" class="b2" @click="asking = false">Go back</button><button type="button" class="b1 bad" @click="cancelled">Cancel appointment</button></template></sheet></transition></teleport>
<template v-if="linking || open" #foot><template v-if="linking"><button type="button" class="b2" @click="stopLink">Go back</button><button type="submit" form="ap-link" class="b1">Link patient</button></template>
<template v-else><button type="button" class="b2 ap-no" @click="ask">Cancel appointment</button><button v-if="!b.uhid" type="button" class="b2 ap-go" @click="startLink">Link a registered patient</button><a v-if="!b.uhid" class="b1 ap-a" :href="register()" data-focus>Register patient</a></template></template></sheet>`
  };

  /* ---------- the page ---------- */
  /* The tabs of the recording. Only Today was opened there; of the others only the numbers are known, except Upcoming, which is counted. */
  const TABS = [['', 'Today'], ['upcoming', 'Upcoming'], ['calendar', 'Calendar'], ['online', 'Online', 15], ['waitlist', 'Waitlist', 3], ['changes', 'Changes', 11], ['history', 'History', 49], ['assessments', 'Assessments'], ['reports', 'Reports']];
  /* Everything besides New appointment. wide: beside the page name from this size on, and under the three dots below it. */
  const MORE = [['Book multiple sessions', 'apMulti', 'm'], ['Import from CRM', 'apUp', 'l'], ['Block time', 'ban', 'l'], ['Export', 'apDown', 'l'], ['Plans to schedule', 'list', ''], ['Doctor schedules', 'steth', '', 'doctor-schedules']]
    .map(([l, i, wide, sub]) => ({ l, i, wide, run: () => (sub ? PH.go(HERE, sub) : PH.notYet(l)) }));
  const MoreActions = {
    setup() {
      const open = ref(false), box = ref(null);
      const shut = (e) => { if (open.value && box.value && !box.value.contains(e.target)) open.value = false; };
      onMounted(() => document.addEventListener('mousedown', shut)); onBeforeUnmount(() => document.removeEventListener('mousedown', shut));
      const back = () => { open.value = false; box.value.querySelector('button').focus(); };
      return { open, box, MORE, back, run: (m) => { back(); m.run(); }, out: (e) => { if (e.relatedTarget && !box.value.contains(e.relatedTarget)) open.value = false; } };
    },
    template: `<div class="ap-mo" ref="box" @focusout="out" @keydown.esc.stop="back"><button type="button" class="b2 fd-ib" aria-label="More actions" title="More actions" :aria-expanded="open ? 'true' : 'false'" @click="open = !open"><icon n="dots" :size="18"></icon></button>
<transition name="pop"><div v-if="open" class="popover menu"><button v-for="m in MORE" :key="m.l" type="button" class="mi" :class="m.wide && 'ap-in-' + m.wide" @click="run(m)"><icon :n="m.i"></icon>{{ m.l }}</button></div></transition></div>`
  };
  PH.screens[HERE] = {
    components: { AllAppointments, NewAppointment, BookingDetails, MoreActions },
    setup() {
      const other = computed(() => (S.sub === 'new' || S.sub === 'doctor-schedules' ? S.sub : '')), strip = ref(null);
      const tab = computed(() => (!S.sub || other.value ? (S.query.when === 'upcoming' ? 'upcoming' : '') : TABS.some((t) => t[0] === S.sub) ? S.sub : ''));
      const shown = computed(() => { const b = S.query.id && PH.booking(S.query.id); return b && b.ref && !isDraft(b) ? b.id : null; });
      const inList = (id) => !id || id === 'upcoming';
      const linkOf = (id) => PH.link(HERE, inList(id) ? '' : id, inList(id) ? query({ when: id || null, date: null, page: null, id: null }) : null);
      const show = () => nextTick(() => { const el = strip.value, a = el && el.querySelector('[aria-current]'); if (a) el.scrollLeft = a.offsetLeft - (el.clientWidth - a.offsetWidth) / 2; });
      onMounted(show); watch(tab, show);
      const today = (f) => S.bookings.filter((b) => b.ref && b.date === PH.TODAY && f(b)).length;
      return {
        other, tab, strip, shown, inList, start: PH.link(HERE, 'new'), close: () => stay({ id: null }), buttons: MORE.filter((m) => m.wide),
        tabs: computed(() => TABS.map(([id, l, n]) => ({ id, l, href: linkOf(id), n: id === '' ? PH.count('today') : id === 'upcoming' ? PH.count('upcoming') : n }))),
        open: (id) => { const y = window.scrollY; PH.go(HERE, inList(id) ? '' : id, inList(id) ? query({ when: id || null, date: null, page: null, id: null }) : null); nextTick(() => window.scrollTo(0, y)); },
        figures: computed(() => [
          { l: 'Today', v: PH.count('today'), i: 'cal blue' }, { l: 'Arrived', v: today((b) => b.status === 'Arrived'), i: 'checkC green' }, { l: 'Waiting', v: today((b) => b.status === 'Arrived' && b.arrival && b.arrival.state === 'Waiting'), i: 'apWait amber' },
          { l: 'In session', v: today((b) => b.status === 'In session'), i: 'pulse cyan' }, { l: 'No-shows', v: today((b) => b.status === 'No-show'), i: 'apMissed rose' }
        ])
      };
    },
    template: `<new-appointment v-if="other === 'new'"></new-appointment><soon-page v-else-if="other" slug="appointments"></soon-page>
<template v-else><page-bar><template #actions><button v-for="m in buttons" :key="m.l" type="button" class="b2" :class="'ap-out-' + m.wide" @click="m.run"><icon :n="m.i"></icon>{{ m.l }}</button><more-actions></more-actions><a class="b1 ap-a" :href="start"><icon n="plus"></icon>New appointment</a></template></page-bar>
<dl class="ap-k"><div v-for="k in figures" :key="k.l"><ico :i="k.i"></ico><dt>{{ k.l }}</dt><dd><count-up :value="k.v"></count-up></dd></div></dl>
<div class="ap-v"><nav ref="strip" class="ap-tabs" aria-label="Appointments"><a v-for="t in tabs" :key="t.id" :href="t.href" :aria-current="t.id === tab ? 'page' : null" @click.exact.prevent="open(t.id)">{{ t.l }}<span v-if="t.n !== undefined" class="ap-n">{{ t.n }}</span></a></nav>
<all-appointments v-if="inList(tab)"></all-appointments><soon-page v-else slug="appointments"></soon-page></div></template>
<teleport defer to="#layer"><transition name="pd"><booking-details v-if="shown" :key="shown" :id="shown" @close="close"></booking-details></transition></teleport>`
  };

  /* ---------- scenarios ---------- */
  const PERSON = { q: 'Vinay Malhotra', name: 'Vinay Malhotra', mobile: '9000020522', reason: 'Stroke, left hand' };
  const READY = Object.assign({ isNew: true, service: 'new', doctor: 'oza', date: PH.TODAY, time: '15:30', mobility: 'Walking aid' }, PERSON);
  const show = (sub, q) => { S.sub = sub; S.query = q || {}; };
  PH.scenarios[HERE] = [
    { id: 'match', label: 'New appointment · already booked', run() { show('new'); Object.assign(draft, { q: 'vinay', name: 'vinay' }); } },
    { id: 'new-patient', label: 'New appointment · new patient', run() { show('new'); Object.assign(draft, PERSON); } },
    { id: 'ready', label: 'New appointment · ready to confirm', run() { show('new'); Object.assign(draft, READY, { step: 'confirm' }); } },
    { id: 'booked', label: 'Just booked', run() { Object.assign(draft, READY); const b = confirm(); S.query = Object.assign({}, S.query, { id: b.id }); } },
    { id: 'long-name', label: 'Very long name', run() { show(''); const b = PH.booking('APT-26-1070'); b.name = 'Venkatanarasimharajuvaripeta Subrahmanyam Lakshminarayana Krishnamoorthy Iyengar'; } },
    { id: 'empty', label: 'No appointments', run() { show(''); S.bookings = []; } }
  ];
})();
