/* Pieces of the recording of 2 January 2027 that more than one page uses: the Emergency dialog, Find patient in the header, and the quick view.
   Loaded after shared.js. Only the Front desk session edits this file. */
(function () {
  const { computed, ref, nextTick } = Vue;
  const S = PH.store, C = PH.shared;
  Object.assign(PH.ICONS, {
    bill: '<path d="M6 3h12v18l-2.500-1.500L13.500 21 12 19.500 10.500 21l-2-1.500L6 21zM9 8h6M9 12h6"/>',
    docOk: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 14.500l2 2 4-4"/>',
    chat: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    speaker: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
    dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'
  });

  /* ---------- Emergency ---------- */
  const WHAT = ['Collapsed', 'Trouble breathing', 'Chest pain', 'Seizure', 'New weakness or slurred speech', 'Fall or injury', 'Bleeding', 'Very drowsy'];
  const WHERE = ['Reception', 'Waiting hall', 'Nursing station', 'Consultation room', 'Therapy gym', 'Day care'];
  C.EmergencyDialog = {
    setup() {
      const what = ref(''), where = ref('Reception'), name = ref(''), sex = ref('Not known'), miss = ref(false), done = ref(null);
      const close = () => { S.ui.emergency = false; };
      return {
        WHAT, WHERE, what, where, name, sex, miss, done, close,
        send: (e) => {
          if (!what.value) { miss.value = true; const box = e.target.closest('[role="dialog"]'); nextTick(() => box.querySelector('.fd-ch input').focus()); return; }
          done.value = PH.raiseEmergency({ what: what.value, where: where.value, name: name.value, sex: sex.value });
          nextTick(() => { const b = document.querySelector('.fd-em-ok'); if (b) b.focus(); });
        },
        mistake: () => { PH.dropEmergency(done.value.id); close(); PH.toast('Emergency withdrawn.'); },
        rows: computed(() => (done.value ? [['Patient', done.value.name + ' · ' + done.value.id + ' · token ' + done.value.token], ['Where', done.value.where], ['What', done.value.what]] : []))
      };
    },
    template: `<sheet :title="done ? 'Emergency raised' : 'Emergency'" wide class="fd-em" @close="close"><p class="fd-em-c">Code team <b>ext 2222</b><span>Call now if the patient is not responding</span></p>
<template v-if="!done"><div><chips label="What is happening" :options="WHAT" v-model="what" @update:model-value="miss = false"></chips><p v-if="miss" class="ferr" role="alert">Choose what is happening</p></div>
<chips label="Where" :options="WHERE" v-model="where"></chips>
<field label="Patient, if known" v-slot="f"><input class="f" v-bind="f" v-model="name" placeholder="Name, mobile or UHID" autocomplete="off" maxlength="60"></field>
<seg label="Sex" hide-label :options="['Female', 'Male', 'Not known']" v-model="sex"></seg></template>
<dl v-else class="fd-dl" role="status"><div v-for="r in rows" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div>
<div v-for="n in ['Dr Aditya Rane', 'Sr Agnes Pereira']" :key="n"><dt>{{ n }}</dt><dd class="fd-em-w">Alerted {{ done.at }} · waiting for an answer</dd></div><div><dt>Later</dt><dd>Name, ID, consent and fee · Kavita Nene completes them</dd></div></dl>
<template #foot><button v-if="!done" type="button" class="b1 bad fd-em-go" @click="send">Alert the doctor and nurse</button><template v-else><button type="button" class="b2" style="margin-right:auto" @click="mistake">Raised by mistake</button><button type="button" class="b1 fd-em-ok" @click="close">Done</button></template></template></sheet>`
  };

  /* ---------- Find patient, in the header ---------- */
  C.FindPatient = {
    setup() {
      const q = ref(''), on = ref(false), at = ref(-1), box = ref(null);
      const hits = computed(() => PH.find(q.value).slice(0, 7)), show = computed(() => on.value && q.value.trim().length > 1);
      const pick = (x) => { q.value = ''; on.value = false; at.value = -1; if (x.kind === 'patient') PH.go('patients', x.uhid); else PH.go('appointments', '', { id: x.id }); };
      return {
        q, on, at, box, hits, show, pick, to: PH.link('patients'),
        step: (by) => { if (hits.value.length) at.value = (at.value + by + hits.value.length) % hits.value.length; },
        enter: () => { const x = hits.value[Math.max(0, at.value)]; if (x) pick(x); },
        out: (e) => { if (!box.value.contains(e.relatedTarget)) on.value = false; },
        esc: (e) => { if (show.value) { e.stopPropagation(); on.value = false; } else e.target.blur(); }
      };
    },
    template: `<div class="fd-fp" ref="box" role="search" @focusout="out"><icon n="search"></icon><input type="text" v-model="q" placeholder="Find patient · name, UHID, mobile" aria-label="Find patient by name, UHID or mobile" role="combobox" aria-autocomplete="list" aria-controls="fd-fp-l" :aria-expanded="show ? 'true' : 'false'" :aria-activedescendant="show && at > -1 ? 'fd-fp-' + at : null" autocomplete="off" spellcheck="false" maxlength="60" @focus="on = true" @input="on = true; at = -1" @keydown.down.prevent="step(1)" @keydown.up.prevent="step(-1)" @keydown.enter.prevent="enter" @keydown.esc="esc">
<div v-if="show" class="popover fd-fp-p"><ul v-if="hits.length" id="fd-fp-l" role="listbox" aria-label="Patients"><li v-for="(x, i) in hits" :key="x.uhid || x.id" :id="'fd-fp-' + i" role="option" :aria-selected="i === at ? 'true' : 'false'" :class="{on: i === at}" @mousedown.prevent="pick(x)"><b>{{ x.name }}</b><span>{{ x.uhid ? 'UHID ' + x.uhid : 'Not registered yet' }} · {{ x.mobile }}</span></li></ul><p v-else role="status">No patient found</p></div></div>
<a class="fd-fp-a" :href="to" aria-label="Find patient" title="Find patient"><icon n="search" :size="18"></icon></a>`
  };

  /* ---------- quick view ---------- */
  /* <quick-icons :uhid="row.uhid" :name="row.name">: the icons of a row. Each opens the quick view at its tab; what a person hasn't got is greyed out. */
  C.QuickIcons = {
    props: { uhid: String, name: String },
    setup: (p) => ({ all: computed(() => PH.quickOf(p.uhid)), open: (x) => PH.quickView(p.uhid, x.id) }),
    template: `<span class="fd-qi" role="group" :aria-label="'Quick view of ' + name"><button v-for="x in all" :key="x.id" type="button" :disabled="!x.on" :aria-label="x.l + ', ' + name" :title="x.l" @click="open(x)"><icon :n="x.i"></icon><i v-if="x.dot" :class="x.dot" aria-hidden="true"></i></button></span>`
  };
  const TABS = { record: ['Patient record', 'form', 'Open patient record', 'overview'], appointments: ['Appointments', 'cal', 'Open all appointments', 'appointments'], billing: ['Billing', 'bill', 'Open billing', 'billing'], consents: ['Consents', 'docOk', 'Open consents', 'consents'], vitals: ['Vitals', 'pulse', 'Open patient record', 'overview'] };
  C.QuickView = {
    setup() {
      const q = S.ui.quick, tab = ref(q.tab), p = PH.patient(q.uhid), ids = Object.keys(TABS);
      const close = () => { S.ui.quick = null; };
      return {
        TABS, tab, p, close, visits: computed(() => PH.visitsOf(q.uhid)), note: [p.age, (p.sex || '').charAt(0)].filter(Boolean).join(' ') + (p.age ? ' · ' : '') + 'UHID ' + p.uhid,
        record: [['Stage', p.stage], ['Next action', p.next], ['Who does it', p.does], ['Mobile', p.mobile], ['Area', p.area ? p.area + ' ' + p.pin : ''], ['Emergency contact', p.emergency], ['Caregiver', p.caregiver]],
        billing: [['Package', p.package], ['Paying by', p.paying]],
        open: () => { const to = TABS[tab.value][3]; close(); PH.go('patients', p.uhid, { tab: to === 'overview' ? null : to }); },
        keys: (e) => { const i = ids.indexOf(tab.value), to = { ArrowRight: (i + 1) % ids.length, ArrowLeft: (i + ids.length - 1) % ids.length, Home: 0, End: ids.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); tab.value = ids[to]; nextTick(() => document.getElementById('qv-' + ids[to]).focus()); }
      };
    },
    template: `<sheet :title="p.name" :note="note" wide @close="close"><div class="fd-qv-t" role="tablist" :aria-label="p.name" @keydown="keys"><button v-for="(t, id) in TABS" :key="id" type="button" role="tab" :id="'qv-' + id" :aria-selected="id === tab ? 'true' : 'false'" :tabindex="id === tab ? 0 : -1" :data-focus="id === tab ? '' : null" aria-controls="qv-p" @click="tab = id"><icon :n="t[1]"></icon>{{ t[0] }}</button></div>
<div id="qv-p" class="fd-qv-p" role="tabpanel" :aria-labelledby="'qv-' + tab"><facts v-if="tab === 'record'" :rows="record" empty="Not added"></facts>
<ul v-else-if="tab === 'appointments' && visits.length" class="fd-ls"><li v-for="v in visits" :key="v.id"><div><b>{{ v.day }}</b><span>{{ v.line }}</span></div><pill :s="v.status"></pill></li></ul><p v-else-if="tab === 'appointments'" class="fd-dt">No appointments booked</p>
<facts v-else-if="tab === 'billing'" :rows="billing" empty="No package yet"></facts>
<ul v-else-if="tab === 'consents' && p.consents" class="fd-ls"><li v-for="c in p.consents" :key="c[0]"><div><b>{{ c[0] }}</b><span>{{ c[1] }}{{ c[2] && c[3] === 'Signed' ? ' · ' + c[2] : '' }}</span></div><pill :s="c[3]"></pill></li></ul><p v-else-if="tab === 'consents'" class="fd-dt">Nothing recorded yet</p>
<p v-else class="fd-dt">{{ p.vitals || 'No vitals recorded today' }}</p></div>
<template #foot><button type="button" class="b2" @click="close">Close</button><button type="button" class="b1" @click="open">{{ TABS[tab][2] }}</button></template></sheet>`
  };
})();
