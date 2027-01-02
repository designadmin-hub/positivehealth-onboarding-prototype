/* Registration: four steps, a summary beside them, then the UHID and the OPD case.
   #/registration/<step>?booking=APT-26-1089. Steps: '' (patient), visit, family, documents. Without a booking the visit is chosen at step 2. */
(function () {
  const { computed, reactive, ref, watch, nextTick, onMounted } = Vue;
  const S = PH.store, H = PH.HOSPITAL;

  /* Lists the recording opens. A list it never opens stays empty and says so. */
  const L = {
    language: ['English'],
    why: ['New rehab course', 'Consultant review', 'Booked therapy session', { v: 'Transfer from IPD or home care', off: true }],
    want: ['Consultation only', 'Consultation + try a paid trial session', 'Rehab programme', 'Not sure yet'],
    group: ['Musculoskeletal', 'Neurological (stroke, spinal cord, Parkinson’s)', 'Cardiac', 'Pulmonary', 'Post-surgical (joint replacement)'],
    source: ['Doctor referral', 'Friend or family', 'Existing patient', 'Online search', 'Social media', 'Newspaper', 'Hoarding or banner', 'Camp or event', 'Other'],
    state: ['Andhra Pradesh', 'Arunachal Pradesh', 'Chhattisgarh', 'Gujarat', 'Karnataka', 'Tamil Nadu'],
    nationality: ['Indian'], idType: ['Aadhaar card'], title: [], marital: [], relation: [], cgRelation: []
  };
  const off = (v) => ({ v, l: v, off: true });
  const O = {
    sex: ['Female', 'Male', 'Other'], notify: [off('WhatsApp'), off('SMS'), off('Both'), 'None'],
    where: ['Rehab OPD', off('In the ward (IPD)'), off('At home (home care)')], came: ['At the desk', 'Phone call'],
    payer: ['Self-pay', off('Insurance')], discount: ['No', off('Yes')], ask: ['No', 'Yes', 'Not asked'],
    allergy: ['Penicillin', 'Sulfa medicines', 'NSAIDs', 'Aspirin', 'Codeine', 'Contrast dye'],
    kind: ['Medicine', 'Food', 'Skin contact', 'Other'], react: ['Rash or hives', 'Swelling', 'Breathing trouble', 'Stomach upset', 'Anaphylaxis', 'Not sure'], sev: ['Mild', 'Moderate', 'Severe'],
    care: ['See the plan and journey', 'Log home practice and concerns', 'Receive session recaps', 'Pay bills'],
    answer: ['Agree', 'Decline'], giver: ['The patient', 'Someone else for the patient'], given: ['Signed on screen', 'Signed on paper', 'Verbal, with a witness'], fee: ['Collect now', 'Collect later']
  };
  const CONSENTS = [
    { k: 'c1', need: true, t: 'I agree to be examined and treated by the hospital’s clinicians.' },
    { k: 'c2', t: 'I agree that my records may be shared with the hospital’s other departments for my care.' },
    { k: 'c3', t: 'I agree to receive appointment reminders by SMS or WhatsApp.' },
    { k: 'c4', need: true, fee: true, t: 'I have been told the consultation fee and the hospital’s payment policy.' }
  ];
  const SAFETY = [
    { k: 'meds', t: 'Taking blood thinners, insulin or seizure medicines?', n: 'Ask them to show the strip or prescription if they have it' },
    { k: 'other', t: 'Anything else staff should know?', n: 'Pacemaker, seizures, falls, hearing or vision' }
  ];
  const STEPS = [
    { id: '', l: 'Patient', n: 'Who they are, how to reach them and why they came' },
    { id: 'visit', l: 'Visit and payer', n: 'How they reached us, who referred them and who pays' },
    { id: 'family', l: 'Address and family', n: 'Address, emergency contact and caregiver · open when needed' },
    { id: 'documents', l: 'Documents and consent', n: 'Photo ID, consent and cost acknowledgement' }
  ];

  /* ---------- what is needed, in the order of the form ---------- */
  const has = (k) => (f) => !!String(f[k]).trim();
  const ten = (k) => (f) => /^\d{10}$/.test(f[k]);
  const TEN = 'Enter the 10 digits of the number.', FILL = 'Fill in this field.', ANSWER = 'Record the patient’s answer.';
  /* The emergency contact is asked for "if different from the caregiver", so a caregiver with a number will do. */
  const caregiver = (f) => has('cgName')(f) && ten('cgMobile')(f);
  const NEED = [
    ['first', 0, 'First name', has('first'), 'name'], ['last', 0, 'Last name', has('last'), 'name'], ['sex', 0, 'Sex', has('sex')], ['age', 0, 'Age', (f) => !!f.dob || (f.age !== '' && +f.age <= 120), 'age'],
    ['mobile', 0, 'Mobile', ten('mobile'), 'mobile', TEN], ['whatsapp', 0, 'WhatsApp number', (f) => f.same || !f.whatsapp || ten('whatsapp')(f), null, TEN], ['alt', 0, 'Alternative mobile', (f) => !f.alt || ten('alt')(f), null, TEN],
    ['why', 0, 'Why are they here', has('why')], ['want', 0, 'What they want today', has('want')], ['reason', 0, 'Reason for the visit', has('reason'), 'reason'], ['group', 0, 'Condition group', has('group')],
    ['allergy', 0, 'Any allergies?', has('allergy')], ['meds', 0, SAFETY[0].t, has('meds')], ['other', 0, SAFETY[1].t, has('other')],
    ['doctor', 1, 'Consultant', (f, b) => !!b || !!f.doctor, 'slot'], ['time', 1, 'When', (f, b) => !!b || !!(f.date && f.time), 'slot'], ['source', 1, 'Source', has('source'), 'heard'],
    ['address', 2, 'Address', has('address'), 'address'], ['city', 2, 'City', has('city')], ['state', 2, 'State', has('state')], ['pin', 2, 'PIN code', (f) => /^\d{6}$/.test(f.pin), null, 'Enter the 6 digits of the PIN code.'],
    ['ecName', 2, 'Emergency contact name', (f) => has('ecName')(f) || caregiver(f)], ['ecMobile', 2, 'Emergency contact mobile', (f) => ten('ecMobile')(f) || (!f.ecMobile && caregiver(f)), null, TEN],
    ['nationality', 2, 'Nationality', has('nationality'), 'nationality'], ['email', 2, 'Email ID', (f) => !f.email || /^\S+@\S+\.\S+$/.test(f.email), null, 'Check the email address.'], ['cgMobile', 2, 'Caregiver mobile', (f) => !f.cgMobile || ten('cgMobile')(f), null, TEN],
    ['photo', 3, 'Photo ID', (f) => f.photo, 'photo', 'Check the original.'], ['privacy', 3, 'Privacy notice', (f) => f.privacy, 'consent'], ['c1', 3, 'Consent to treatment', has('c1'), 'consent', ANSWER], ['c4', 3, 'Fee and payment policy', has('c4'), 'consent', ANSWER],
    ['giver', 3, 'Who gives these consents', has('giver'), 'consent'], ['given', 3, 'How the consents were given', has('given'), 'consent']
  ].map(([k, s, l, ok, item, msg]) => ({ k, s, l, ok, item: item || null, msg: msg || FILL }));
  const CHECK = [['name', 'First and last name'], ['age', 'Age'], ['mobile', 'Mobile'], ['reason', 'Reason for the visit'], ['slot', 'Consultation slot'], ['address', 'Address'], ['heard', 'How they heard about ' + H], ['photo', 'Photo ID verified'], ['consent', 'Consents answered'], ['nationality', 'Nationality']];

  /* ---------- the form being filled in ---------- */
  /* It lives outside the page, so what was typed is still there after a look at another menu. */
  let draft = null, made = '';
  const blank = () => ({
    first: '', middle: '', last: '', sex: '', dob: '', age: '', mobile: '', alt: '', whatsapp: '', same: true, primary: false, notify: 'None', language: 'English',
    why: '', want: '', reason: '', group: '', where: 'Rehab OPD', allergy: '', allergies: [], meds: '', other: '',
    came: 'At the desk', doctor: '', date: '', time: '', source: '', payer: 'Self-pay', discount: 'No',
    address: '', city: '', state: '', pin: '', ecName: '', ecMobile: '', title: '', marital: '', occupation: '', nationality: 'Indian', email: '', relation: '', cgName: '', cgRelation: '', cgMobile: '', care: [],
    idType: 'Aadhaar card', photo: false, abha: '', privacy: false, c1: '', c2: '', c3: '', c4: '', giver: '', given: '', fee: 'Collect later'
  });
  const fill = (f, x) => {
    const w = (x.name || '').trim().split(/\s+/);
    f.first = w[0] || ''; f.last = w.length > 1 ? w[w.length - 1] : ''; f.middle = w.slice(1, -1).join(' ');
    f.mobile = x.mobile || ''; f.reason = x.reason || '';
  };
  const start = (id, from) => {
    const f = blank(), b = id ? PH.booking(id) : null;
    if (b) fill(f, b); else if (from) { fill(f, from); if (from.source === 'Phone call') f.came = 'Phone call'; }
    draft = reactive({ run: S.run, id: id || '', f, was: JSON.stringify(f), touched: {}, sent: {}, saving: false, done: null, lost: !!id && !b && id !== made });
    return draft;
  };
  const current = (opening) => {
    const id = S.query.booking || '', from = S.handoff;
    if (from) { S.handoff = null; if (!id) return start('', from); }
    return draft && draft.run === S.run && draft.id === id && !(opening && draft.done && !id) ? draft : start(id);
  };

  const Pick = {
    props: { modelValue: String, options: Array, empty: { type: String, default: 'Choose' } }, emits: ['update:modelValue'],
    template: `<select class="f" :class="{ph: !modelValue}" :value="modelValue" @change="$emit('update:modelValue', $event.target.value)"><option value="">{{ empty }}</option><option v-for="o in options" :key="o.v || o" :value="o.v || o" :disabled="o.off">{{ o.v || o }}</option><option v-if="!options.length" value="-" disabled>Options to come</option></select>`
  };

  PH.screens.registration = {
    components: { Pick },
    setup() {
      /* The calendar needs the layer the shell adds last, so a page opened straight from its address waits for it */
      const up = ref(!!document.getElementById('layer'));
      const d = ref(current(true)), root = ref(null), verify = ref(false), how = ref('seen'), more = ref(true), extra = ref('');
      const f = computed(() => d.value.f), b = computed(() => (d.value.done ? PH.booking(d.value.done.id) : d.value.id ? PH.booking(d.value.id) : null));
      /* Registered or linked somewhere else since the link was made */
      const already = computed(() => !d.value.done && !d.value.saving && b.value && b.value.uhid);
      const locked = computed(() => d.value.saving || !!d.value.done);
      const at = computed(() => Math.max(0, STEPS.findIndex((s) => s.id === S.sub)));
      const q = () => (d.value.id ? { booking: d.value.id } : null);

      const missing = computed(() => NEED.filter((x) => !x.ok(f.value, b.value)));
      const items = computed(() => CHECK.map(([id, l]) => { const m = missing.value.find((x) => x.item === id); return { id, l, k: m && m.k }; }));
      const extras = computed(() => missing.value.filter((x) => !x.item));
      const still = computed(() => items.value.filter((x) => x.k).length || (extras.value.length ? 1 : 0));
      const asked = computed(() => d.value.sent[0] && d.value.sent[1] && d.value.sent[2] && d.value.sent[3]);
      const err = (k) => { const x = missing.value.find((m) => m.k === k); return x && !locked.value && (d.value.touched[k] || d.value.sent[x.s]) ? x.msg : ''; };
      const steps = computed(() => STEPS.map((s, i) => { const n = missing.value.some((x) => x.s === i); return { id: s.id, l: s.l, done: !n, bad: n && !!d.value.sent[i] && !locked.value }; }));

      /* ---------- moving around ---------- */
      let target = null;
      const focusOn = (k) => {
        const box = root.value && root.value.querySelector('[data-k="' + k + '"]');
        if (!box) return;
        const el = box.querySelector('input:checked:not(:disabled),input:not(:disabled),select:not(:disabled),button:not(:disabled)') || box;
        box.scrollIntoView({ block: 'center', behavior: S.proto.reduce ? 'auto' : 'smooth' });
        el.focus({ preventScroll: true });
      };
      const heading = () => { const h = root.value && root.value.querySelector('.rg-h'); if (h) h.focus({ preventScroll: true }); };
      const open = (id) => PH.go('registration', id, q());
      const goTo = (k) => {
        const s = NEED.find((x) => x.k === k).s;
        if (k === 'nationality' || k === 'email' || k === 'cgMobile') more.value = true;
        if (s === at.value) nextTick(() => focusOn(k)); else { target = k; open(STEPS[s].id); }
      };
      watch(at, (n, was) => { if (!locked.value) d.value.sent[was] = true; const k = target; target = null; nextTick(() => (k ? focusOn(k) : heading())); });
      watch(() => S.query.booking, () => { if (S.page === 'registration') d.value = current(); });
      /* A field counts as left a moment after it, so an error never moves the button that is being clicked */
      const left = (e) => {
        const box = e.target.closest('[data-k]'), me = d.value;
        if (!box || locked.value || box.contains(e.relatedTarget)) return;
        setTimeout(() => { if (!box.contains(document.activeElement) && !document.querySelector('[aria-modal="true"]')) me.touched[box.dataset.k] = true; }, 180);
      };

      /* ---------- filling in ---------- */
      const digits = (e, n) => { let v = e.target.value.replace(/\D/g, ''); if (n === 10 && v.length === 12 && v.startsWith('91')) v = v.slice(2); e.target.value = v = v.slice(0, n); return v; };
      const age = computed(() => (f.value.dob ? String(PH.ageOn(f.value.dob)) : f.value.age));
      const names = computed(() => f.value.allergies.map((a) => a.n));
      const allergyList = computed(() => O.allergy.concat(names.value.filter((n) => !O.allergy.includes(n))));
      const setAllergies = (to) => { f.value.allergies = to.map((n) => f.value.allergies.find((a) => a.n === n) || { n, kind: 'Medicine', react: [], sev: '', note: '' }); };
      const addAllergy = () => { const n = extra.value.trim(); extra.value = ''; if (!n) return; const known = allergyList.value.find((x) => x.toLowerCase() === n.toLowerCase()) || n; if (!names.value.includes(known)) setAllergies(names.value.concat(known)); };
      const answered = computed(() => ['allergy', 'meds', 'other'].filter((k) => f.value[k]).length);
      const reported = computed(() => (f.value.allergy === 'Yes' ? f.value.allergies.length : 0) + (f.value.meds === 'Yes' ? 1 : 0) + (f.value.other === 'Yes' ? 1 : 0));
      const safetyNote = computed(() => (!answered.value ? 'Ask the three questions · one tap each' : answered.value === 3 && reported.value ? reported.value + ' reported · the nurse confirms at vitals' : answered.value + ' of 3 asked'));
      const askYes = computed(() => O.ask.map((v) => ({ v, l: v === 'Yes' && f.value.allergies.length ? 'Yes · ' + f.value.allergies.length : v })));
      /* A Yes that is already recorded stays */
      const noToAll = () => ['allergy', 'meds', 'other'].forEach((k) => { if (f.value[k] !== 'Yes') f.value[k] = 'No'; });
      const setDoctor = (v) => { f.value.doctor = v; if (f.value.time && !PH.freeTimes(v, f.value.date).includes(f.value.time)) f.value.time = ''; };
      const verified = () => { verify.value = false; f.value.photo = true; PH.toast(f.value.idType + ' verified · no copy kept', 'success'); setTimeout(() => { const r = root.value && root.value.querySelector('[data-k="photo"]'); if (r) r.focus({ preventScroll: true }); }, 60); };

      /* ---------- the summary ---------- */
      const fee = computed(() => PH.rupees((b.value && b.value.fee) || PH.SERVICES.new.fee));
      const who = computed(() => (b.value ? PH.withWhom(b.value) + ' · ' + PH.day(b.value.date) + ' ' + b.value.time : f.value.doctor ? (f.value.doctor === 'any' ? 'Any available consultant' : PH.doctor(f.value.doctor).name) + (f.value.time ? ' · ' + PH.day(f.value.date) + ' ' + f.value.time : '') : ''));
      const rows = computed(() => [['Type', 'Walk-in · self-referred'], ['UHID', d.value.done ? d.value.done.uhid : 'Issued on saving']]
        .concat(d.value.done ? [['Case ID', d.value.done.caseId]] : [], [['Source', f.value.source || 'Not recorded yet'], ['Consultant', who.value], ['Opens', 'OPD case · consultant review']]));
      const badge = computed(() => (d.value.done ? null : still.value ? [still.value + ' still needed', 'grey'] : ['Ready to register', 'ok']));

      const register = () => {
        const me = d.value;
        if (locked.value) return;
        [0, 1, 2, 3].forEach((i) => { me.sent[i] = true; });
        if (missing.value.length) { goTo(missing.value[0].k); return; }
        me.saving = true;
        setTimeout(() => {
          me.saving = false;
          if (me.run !== S.run) return;
          const x = PH.clone(me.f);
          const form = Object.assign(x, { name: [x.first, x.middle, x.last].map((w) => w.trim()).filter(Boolean).join(' '), age: x.dob ? PH.ageOn(x.dob) : +x.age, whatsapp: x.same ? x.mobile : x.whatsapp, allergies: x.allergy === 'Yes' ? x.allergies : [] });
          const r = PH.register(form, me.id || null, me.id ? null : { doctor: x.doctor, date: x.date, time: x.time, reason: x.reason, source: x.came === 'Phone call' ? 'Phone call' : 'Walk-in' });
          me.done = { id: r.booking.id, uhid: r.patient.uhid, caseId: r.patient.caseId };
          if (S.page === 'registration') nextTick(() => { window.scrollTo({ top: 0, behavior: S.proto.reduce ? 'auto' : 'smooth' }); const ok = root.value && root.value.querySelector('.rg-ok'); if (ok) ok.focus({ preventScroll: true }); });
        }, 700);
      };
      const today = computed(() => b.value && b.value.date === PH.TODAY);
      const later = () => PH.go(today.value ? 'waiting-room' : 'appointments');
      const cancel = () => {
        const leave = () => { draft = null; PH.go('appointments'); };
        if (JSON.stringify(f.value) === d.value.was) leave();
        else PH.ask({ title: 'Cancel this registration?', body: 'What was typed is not kept.', yes: 'Cancel registration', bad: true, run: leave });
      };
      onMounted(() => { up.value = true; if (d.value.done) return; if (asked.value && missing.value.length) nextTick(() => focusOn(missing.value[0].k)); });

      return {
        S, H, L, O, STEPS, SAFETY, CONSENTS, up, d, f, b, already, locked, at, root, verify, how, more, extra, missing, items, extras, asked, err, steps, open, goTo, left, digits, age, names, allergyList, setAllergies, addAllergy,
        answered, safetyNote, askYes, noToAll, setDoctor, verified, fee, rows, badge, register, today, later, cancel,
        whenB: computed(() => PH.dayShort(b.value.date) + ' ' + b.value.time), withB: computed(() => PH.withWhom(b.value)), appts: PH.link('appointments'), waiting: PH.link('waiting-room'), notYet: PH.notYet
      };
    },
    template: `<div class="rg" ref="root" :class="{done: d.done}" @focusout="left">
<page-bar title="Register walk-in patient" :text="d.done ? null : 'New patient · no hospital record yet'" :back="appts"><button v-if="up && !already" type="button" class="b2 fd-ib rg-menu" aria-label="Step menu" title="Step menu" @click="notYet('Step menu')"><icon n="menu" :size="18"></icon></button></page-bar>

<banner v-if="already" title="This booking is already registered">{{ b.name }} · UHID {{ b.uhid }}<template #action><a class="b2 sm" :href="waiting">Waiting room</a></template></banner>
<template v-else-if="up">
<stepper :steps="steps" :model-value="STEPS[at].id" label="Registration steps" @update:model-value="open"></stepper>
<div v-if="d.done" class="rg-ok" tabindex="-1"><banner kind="ok">{{ d.id ? 'The booking is linked to' : 'Registered with' }} UHID {{ d.done.uhid }}. Case {{ d.done.caseId }} is open.</banner></div>
<banner v-else-if="b" :title="'From booking ' + b.ref + ' · ' + whenB"><template v-if="at === 0">The visit keeps this time. No other appointment is made. Filled in from the booking. Confirm each detail with the patient, their first and last names too.</template></banner>
<banner v-else-if="d.lost" kind="warn" title="This booking wasn’t found">Choose the consultant and the time at step 2.</banner>

<div class="rg-hd"><h2 class="rg-h" tabindex="-1">{{ STEPS[at].l }}</h2><p>{{ STEPS[at].n }}</p></div>

<div class="fd-two">
<div class="fd-col rg-col">
<fieldset class="rg-fs" :disabled="locked"><legend class="sr">{{ STEPS[at].l }}</legend>
<template v-if="at === 0">
<panel ico="user violet" title="Who the patient is" note="Name, sex and age">
<div class="fd-g">
<field data-k="first" label="First name" :error="err('first')" v-slot="x"><input class="f" v-bind="x" v-model="f.first" autocomplete="off"></field>
<field label="Middle name" optional v-slot="x"><input class="f" v-bind="x" v-model="f.middle" autocomplete="off"></field>
<field data-k="last" label="Last name" :error="err('last')" v-slot="x"><input class="f" v-bind="x" v-model="f.last" autocomplete="off"></field>
<seg data-k="sex" label="Sex" :options="O.sex" v-model="f.sex" :error="err('sex')"></seg>
<field label="Date of birth" v-slot="x"><date-field v-bind="x" v-model="f.dob" title="Date of birth" :disabled="locked"></date-field></field>
<field data-k="age" label="Age" :error="err('age')" v-slot="x"><input class="f" v-bind="x" :value="age" inputmode="numeric" autocomplete="off" :readonly="!!f.dob" @input="f.age = digits($event, 3)"></field>
</div></panel>

<panel ico="phone blue" title="How to reach them" note="Numbers and how we send updates">
<div class="fd-g">
<field data-k="mobile" label="Mobile" :error="err('mobile')" v-slot="x"><input class="f" v-bind="x" type="tel" :value="f.mobile" autocomplete="off" @input="f.mobile = digits($event, 10)"></field>
<div class="w2 rg-wa"><field data-k="whatsapp" label="WhatsApp number" :error="err('whatsapp')" v-slot="x"><input class="f" v-bind="x" type="tel" :value="f.same ? f.mobile : f.whatsapp" :disabled="f.same" autocomplete="off" @input="f.whatsapp = digits($event, 10)"></field>
<div class="rg-tk"><label class="ck"><input type="checkbox" v-model="f.same"><span>Same as mobile</span></label><label class="ck"><input type="checkbox" v-model="f.primary"><span>Primary number</span></label></div></div>
<field data-k="alt" label="Alternative mobile" optional hint="Another number to reach the patient or family" :error="err('alt')" v-slot="x"><input class="f" v-bind="x" type="tel" :value="f.alt" autocomplete="off" @input="f.alt = digits($event, 10)"></field>
<field label="Preferred language" v-slot="x"><pick v-bind="x" :options="L.language" v-model="f.language"></pick></field>
<seg label="Send notifications by" :options="O.notify" v-model="f.notify" hint="No reminders or receipts will be sent · the desk calls instead"></seg>
</div></panel>

<panel ico="form cyan" title="Why they came" note="Visit type, what they want, reason and condition · the consultant confirms the route">
<div class="fd-g">
<field data-k="why" label="Why are they here" :error="err('why')" v-slot="x"><pick v-bind="x" :options="L.why" v-model="f.why"></pick></field>
<field data-k="want" label="What they want today" :error="err('want')" v-slot="x"><pick v-bind="x" :options="L.want" v-model="f.want"></pick></field>
<field data-k="reason" label="Reason for the visit" :error="err('reason')" v-slot="x"><input class="f" v-bind="x" v-model="f.reason" autocomplete="off"></field>
<field data-k="group" label="Condition group" :error="err('group')" v-slot="x"><pick v-bind="x" :options="L.group" v-model="f.group"></pick></field>
<seg class="w2" label="Where will rehab see the patient" :options="O.where" v-model="f.where"></seg>
</div></panel>

<panel ico="shield rose" title="Safety questions" :note="safetyNote" flush><template #side><button v-if="answered < 3 && !locked" type="button" class="b2 sm" @click="noToAll">No to all</button></template>
<div class="rg-row" data-k="allergy"><div class="rg-q"><b>Any allergies?</b><span>Medicines, food, latex or plasters</span></div><seg hide-label label="Any allergies?" :options="askYes" v-model="f.allergy" :error="err('allergy')"></seg>
<div v-if="f.allergy === 'Yes'" class="rg-al">
<chips multi hide-label label="What are they allergic to?" :options="allergyList" :model-value="names" @update:model-value="setAllergies"><input v-if="!locked" class="f rg-else" v-model="extra" placeholder="Something else · e.g. sulfa, iodine, peanuts" aria-label="Something else they are allergic to" autocomplete="off" @keydown.enter.prevent="addAllergy" @blur="addAllergy"></chips>
<fieldset v-for="a in f.allergies" :key="a.n" class="rg-ax"><legend class="sr">{{ a.n }}</legend>
<b aria-hidden="true">{{ a.n }}</b><seg small hide-label :label="a.n + ', type'" :options="O.kind" v-model="a.kind"></seg>
<span aria-hidden="true">Reaction</span><chips multi hide-label :label="a.n + ', reaction'" :options="O.react" v-model="a.react"></chips>
<span aria-hidden="true">Severity</span><div class="rg-sv"><seg small hide-label :label="a.n + ', severity'" :options="O.sev" v-model="a.sev"></seg><input class="f" v-model="a.note" placeholder="When and what happened · e.g. hives after amoxicillin, 2019" :aria-label="a.n + ', when and what happened'" autocomplete="off"></div>
</fieldset></div></div>
<div v-for="s in SAFETY" :key="s.k" class="rg-row" :data-k="s.k"><div class="rg-q"><b>{{ s.t }}</b><span>{{ s.n }}</span></div><seg hide-label :label="s.t" :options="O.ask" v-model="f[s.k]" :error="err(s.k)"></seg></div>
<p class="rg-ft">Patient-reported · the nurse confirms these at vitals · never shown on the TV</p></panel>
</template>

<template v-else-if="at === 1">
<panel ico="steth green" title="Consultant and visit" note="Three quick steps · top to bottom" flush>
<div class="rg-v"><i aria-hidden="true">1</i><div><h4>How they came<small>and whether they asked for a doctor</small></h4><div class="fd-g"><seg hide-label label="How they came" :options="O.came" v-model="f.came"></seg></div></div></div>
<div class="rg-v" data-k="doctor"><i aria-hidden="true">2</i><div><h4>Consultant</h4><p v-if="b">Booked with <b>{{ withB }}</b>.<template v-if="!d.done"> To change the consultant, move the booking in <a :href="appts">Appointments</a>.</template></p>
<template v-else><clinician-pick :model-value="f.doctor" @update:model-value="setDoctor"></clinician-pick><p v-if="err('doctor')" class="ferr">{{ err('doctor') }}</p></template></div></div>
<div class="rg-v" data-k="time" tabindex="-1"><i aria-hidden="true">3</i><div><h4>When<small>see a consultant now, or book a time</small></h4><p v-if="b">Booked · <b>{{ whenB }}</b> · the time of booking {{ b.ref }}</p>
<template v-else><time-pick v-if="f.doctor" :doctor="f.doctor" v-model:date="f.date" v-model:time="f.time"></time-pick><p v-else>Choose the consultant first.</p><p v-if="f.doctor && err('time')" class="ferr">{{ err('time') }}</p></template></div></div>
</panel>
<panel ico="mega orange" title="Source" note="For marketing"><div class="fd-g"><field data-k="source" label="Source" :error="err('source')" v-slot="x"><pick v-bind="x" empty="Choose one" :options="L.source" v-model="f.source"></pick></field></div></panel>
<panel ico="wallet rose" title="Payer" :note="'The consultation fee of ' + fee + ' is collected before the consultant review, whatever the payer · set by ' + H"><div class="fd-g"><seg label="Payer" :options="O.payer" v-model="f.payer"></seg>
<seg label="Employee or corporate discount" :options="O.discount" v-model="f.discount" hint="No discount claimed"></seg></div></panel>
</template>

<template v-else-if="at === 2">
<panel ico="pin cyan" title="Address"><div class="fd-g">
<field class="w2" data-k="address" label="Address" :error="err('address')" v-slot="x"><input class="f" v-bind="x" v-model="f.address" placeholder="House, street, area" autocomplete="off"></field>
<field data-k="city" label="City" :error="err('city')" v-slot="x"><input class="f" v-bind="x" v-model="f.city" placeholder="Ahmedabad" autocomplete="off"></field>
<field data-k="state" label="State" :error="err('state')" v-slot="x"><pick v-bind="x" :options="L.state" v-model="f.state"></pick></field>
<field data-k="pin" label="PIN code" :error="err('pin')" v-slot="x"><input class="f" v-bind="x" :value="f.pin" inputmode="numeric" autocomplete="off" @input="f.pin = digits($event, 6)"></field>
</div></panel>
<panel ico="phone rose" title="Emergency contact"><div class="fd-g">
<field data-k="ecName" label="Name" hint="If different from the caregiver" :error="err('ecName')" v-slot="x"><input class="f" v-bind="x" v-model="f.ecName" autocomplete="off"></field>
<field data-k="ecMobile" label="Mobile" :error="err('ecMobile')" v-slot="x"><input class="f" v-bind="x" type="tel" :value="f.ecMobile" autocomplete="off" @input="f.ecMobile = digits($event, 10)"></field>
</div></panel>
<template v-if="more">
<panel ico="heart violet" title="Caregiver (optional)"><div class="fd-g">
<field label="Name" v-slot="x"><input class="f" v-bind="x" v-model="f.cgName" autocomplete="off"></field>
<field label="Relationship" v-slot="x"><pick v-bind="x" :options="L.cgRelation" v-model="f.cgRelation"></pick></field>
<field data-k="cgMobile" label="Caregiver mobile" :error="err('cgMobile')" v-slot="x"><input class="f" v-bind="x" type="tel" :value="f.cgMobile" autocomplete="off" @input="f.cgMobile = digits($event, 10)"></field>
<fieldset class="full"><legend class="lb">The patient consents to the caregiver being able to:</legend><div class="rg-cks"><label v-for="c in O.care" :key="c" class="ck"><input type="checkbox" :value="c" v-model="f.care"><span>{{ c }}</span></label></div></fieldset>
</div></panel>
<panel ico="list amber" :title="'Additional details · ' + H"><div class="fd-g">
<field label="Title" optional v-slot="x"><pick v-bind="x" :options="L.title" v-model="f.title"></pick></field>
<field label="Marital status" optional v-slot="x"><pick v-bind="x" :options="L.marital" v-model="f.marital"></pick></field>
<field label="Occupation" optional v-slot="x"><input class="f" v-bind="x" v-model="f.occupation" autocomplete="off"></field>
<field data-k="nationality" label="Nationality" :error="err('nationality')" v-slot="x"><pick v-bind="x" :options="L.nationality" v-model="f.nationality"></pick></field>
<field class="w2" data-k="email" label="Email ID" optional :error="err('email')" v-slot="x"><input class="f" v-bind="x" type="email" v-model="f.email" autocomplete="off"></field>
<field label="Relation with patient" optional v-slot="x"><pick v-bind="x" :options="L.relation" v-model="f.relation"></pick></field>
</div></panel></template>
</template>

<template v-else>
<panel ico="idCard blue" title="Documents · KYC" flush>
<div class="rg-id fd-g"><field label="Photo ID type" v-slot="x"><pick v-bind="x" :options="L.idType" v-model="f.idType"></pick></field></div>
<div class="rg-row" data-k="photo" tabindex="-1"><div class="rg-q"><b>Photo ID · {{ f.idType }}</b><span>{{ f.photo ? 'Original seen · no copy kept' : 'Required · check the original and scan it' }}</span></div><div class="rg-do"><pill :s="f.photo ? 'Done' : 'Required'"></pill><button v-if="!f.photo" type="button" class="b2 sm" @click="verify = true">Verify and scan</button></div><p v-if="err('photo')" class="ferr">{{ err('photo') }}</p></div>
<div class="rg-row"><div class="rg-q"><b>Referral letter</b><span>Not needed · self-referred walk-in</span></div><div class="rg-do"><pill s="Done"></pill></div></div></panel>

<panel ico="idCard green" title="ABHA" note="Recorded only, not verified"><div class="fd-g"><field label="ABHA number" v-slot="x"><input class="f" v-bind="x" v-model="f.abha" inputmode="numeric" autocomplete="off"></field></div></panel>

<panel ico="sign orange" :title="'Consents and declarations · ' + H + ' form'" flush>
<div class="rg-nt"><h4>Notice · how {{ H }} uses your data</h4><ul><li>Treatment, therapy sessions and follow-up at {{ H }}</li><li>Sharing with your {{ H }} doctors and therapists only</li><li>Billing and insurance claims, if you use insurance</li><li>Records kept as required by law, then deleted</li><li>You can see, correct or withdraw consent for optional items at any time · contact the {{ H }} privacy officer</li></ul>
<div data-k="privacy"><label class="ck"><input type="checkbox" v-model="f.privacy" :aria-invalid="err('privacy') ? 'true' : null" :aria-describedby="err('privacy') ? 'rg-pe' : null"><span>The patient agrees to the privacy notice and to their data being used for their care</span></label><p v-if="err('privacy')" class="ferr" id="rg-pe">{{ err('privacy') }}</p></div></div>
<p class="rg-ft top">Read each item to the patient in their language · record their actual answer · nothing is pre-ticked</p>
<div v-for="c in CONSENTS" :key="c.k" class="rg-row" :data-k="c.k"><div class="rg-q"><b>{{ c.t }}</b><strong v-if="c.fee">Consultation fee: {{ fee }}</strong><span>{{ c.need ? 'Required' : 'Optional' }} · Text version placeholder-1 · Placeholder, wording to come from Legal</span></div><seg hide-label :label="c.t" :options="O.answer" v-model="f[c.k]" :error="err(c.k)"></seg></div>
<div class="rg-by fd-g"><seg class="w2" data-k="giver" label="Who gives these consents" :options="O.giver" v-model="f.giver" :error="err('giver')"></seg><seg class="w2" data-k="given" label="How the consents were given" :options="O.given" v-model="f.given" :error="err('given')"></seg></div>
</panel>
</template>
</fieldset>

<div v-if="at === 2" class="rg-md"><button type="button" class="b2 sm" :aria-expanded="more ? 'true' : 'false'" @click="more = !more">{{ more ? 'Hide details' : 'Show details' }}</button></div>
<div class="card rg-foot"><button v-if="at > 0" type="button" class="b2" @click="open(STEPS[at - 1].id)"><icon n="chevL"></icon>Back</button><span>Step {{ at + 1 }} of 4 · {{ STEPS[at].l }}</span>
<button v-if="at < 3" type="button" class="b1" @click="open(STEPS[at + 1].id)">Next · {{ STEPS[at + 1].l }}</button>
<button v-else-if="!d.done" type="button" class="b2 rg-last" :disabled="d.saving" @click="register">{{ d.saving ? 'Saving' : 'Register and open OPD case' }}</button></div>
</div>

<summary-card title="Registration summary" :rows="rows" :badge="badge">
<template v-if="!d.done">
<ul class="rg-ck"><li v-for="x in items" :key="x.id" :class="{ok: !x.k}"><icon v-if="!x.k" n="checkC" :size="18"></icon><span v-else class="rg-o" aria-hidden="true"></span><button v-if="x.k && !locked" type="button" @click="goTo(x.k)">{{ x.l }}</button><span v-else>{{ x.l }}</span><span class="sr">{{ x.k ? ', still needed' : ', done' }}</span></li></ul>
<p v-if="extras.length && asked" class="rg-ex"><b>Also needed:</b> <template v-for="(x, i) in extras" :key="x.k"><button type="button" @click="goTo(x.k)">{{ x.l }}</button>{{ i < extras.length - 1 ? ', ' : '' }}</template></p>
<p v-else-if="extras.length" class="rg-ex">{{ extras.length }} more in the form · press Register and open OPD case to see which</p>
<div class="rg-fee"><div><b>Consultation fee</b><b>{{ fee }}</b></div><seg small hide-label label="When to collect the consultation fee" :options="O.fee" v-model="f.fee" :disabled="d.saving"></seg><p>{{ f.fee === 'Collect later' ? 'The fee goes to the worklist as Collect fee · it must be paid before the consultant review' : 'It must be paid before the consultant review' }}</p></div>
<div class="rg-acts"><button type="button" :class="at < 3 ? 'b2' : 'b1'" :disabled="d.saving" @click="register"><span v-if="d.saving" class="rg-sp" aria-hidden="true"></span>{{ d.saving ? 'Saving' : 'Register and open OPD case' }}</button><button type="button" class="b2" :disabled="d.saving" @click="cancel">Cancel</button><p v-if="f.fee === 'Collect later'">Next: the fee shows on the worklist to collect.</p></div>
</template>
<div v-else class="rg-acts"><button type="button" class="b2" disabled aria-describedby="rg-pay">Collect consultation fee</button><p id="rg-pay">Fee collection comes with the payments page.</p><button type="button" class="b1" @click="later">Collect later<icon n="arrowR"></icon></button><p>{{ today ? 'Next: mark them arrived in the Waiting room.' : 'Next: Appointments.' }}</p></div>
</summary-card>
</div></template>

<teleport defer to="#layer"><transition name="modal"><sheet v-if="verify" :title="'Verify photo ID · ' + f.idType" @close="verify = false"><seg label="How are you verifying?" :options="[{v: 'seen', l: 'Seen the original · keep no copy'}]" v-model="how"></seg><p class="fd-dt">You checked the original ID against the patient. Only that it was checked and its type are recorded, never the number.</p><p class="fd-dt">Aadhaar is optional · any government photo ID works.</p><template #foot><button type="button" class="b2" @click="verify = false">Cancel</button><button type="button" class="b1" data-focus @click="verified">Mark verified</button></template></sheet></transition></teleport>
</div>`
  };

  /* ---------- scenarios ---------- */
  const book = (sub) => {
    const b = PH.book({ name: 'Vinay Malhotra', mobile: '9000020522', doctor: 'oza', date: PH.TODAY, time: '15:30', source: 'Phone call', reason: 'Stroke, left hand', mobility: 'Walking aid' });
    made = b.id; S.sub = sub || ''; S.query = { booking: b.id };
    return start(b.id);
  };
  const PART = { dob: '1971-03-14', allergy: 'Yes', allergies: [{ n: 'NSAIDs', kind: 'Medicine', react: ['Rash or hives'], sev: 'Moderate', note: '' }], meds: 'No', other: 'No', source: 'Other', address: '14 Lake View Road', city: 'Ahmedabad', state: 'Gujarat', pin: '380015', ecName: 'Meera Malhotra', ecMobile: '9000020533' };
  const REST = { sex: 'Male', why: 'New rehab course', want: 'Consultation only', group: 'Musculoskeletal', photo: true, privacy: true, c1: 'Agree', c2: 'Agree', c3: 'Agree', c4: 'Agree', giver: 'The patient', given: 'Signed on screen' };
  PH.scenarios.registration = [
    { id: 'from-booking', label: 'From a booking', run() { book(); } },
    { id: 'missing', label: 'A step with things missing', run() { const d = book(); Object.assign(d.f, PH.clone(PART)); d.sent = { 0: true, 1: true, 2: true, 3: true }; } },
    { id: 'ready', label: 'Ready to register', run() { const d = book('documents'); Object.assign(d.f, PH.clone(PART), REST); } },
    { id: 'registered', label: 'Registered', run() {
      const d = book(); Object.assign(d.f, PH.clone(PART), REST);
      const r = PH.register(Object.assign(PH.clone(d.f), { name: 'Vinay Malhotra', age: PH.ageOn(d.f.dob), whatsapp: d.f.mobile }), d.id);
      d.done = { id: r.booking.id, uhid: r.patient.uhid, caseId: r.patient.caseId };
    } }
  ];
})();
