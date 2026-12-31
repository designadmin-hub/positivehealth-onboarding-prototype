/* Waiting room: who is expected today and who is here.
   PH.parts.ExpectedList is the Expected card with everything it does, so My day shows the same one: <component :is="PH.parts.ExpectedList">.
   My day's script loads before this one, so read PH.parts when the page is made, not at the top of the file. */
(function () {
  const { computed, reactive, ref, watch, nextTick } = Vue;
  const S = PH.store;

  /* Tokens typed but not used yet, by booking, and the row that has just moved. Both lists share them, and a new scenario clears them. */
  const tokens = reactive({}), adding = ref(null), moved = ref(null);
  let timer = 0;
  const mark = (id) => { moved.value = id; clearTimeout(timer); timer = setTimeout(() => { moved.value = null; }, 8000); };
  watch(() => S.run, () => { Object.keys(tokens).forEach((k) => { delete tokens[k]; }); adding.value = null; moved.value = null; });

  /* The row that had the focus is gone, so the one that took its place gets it, or else the list's name. The row and not its button: a second Enter must not mark the next person. */
  const focusAfter = (e, at) => {
    const card = e.target.closest('.wr-l');
    nextTick(() => { const row = card.querySelectorAll('tbody tr'); (row[Math.min(at, row.length - 1)] || card.querySelector('h3')).focus({ preventScroll: true }); });
  };
  const back = (b) => { tokens[b.id] = b.arrival.token; PH.undoArrival(b.id); mark(b.id); };

  const ExpectedList = {
    setup() {
      const rows = computed(PH.expected);
      const arrive = (b, at, e) => {
        adding.value = null;
        PH.markArrived(b.id, tokens[b.id]);
        delete tokens[b.id];
        mark(b.id);
        focusAfter(e, at);
        PH.toast(b.name + ' · marked arrived', 'success', { label: 'Undo', run: () => {
          const x = PH.booking(b.id);
          if (!x || !x.arrival || x.arrival.state !== 'Waiting') return;
          back(x);
          nextTick(() => { const row = document.querySelector('.wr-ex [data-id="' + x.id + '"]'); if (row) row.focus(); });
        } });
      };
      /* The token box opens on demand. It closes when the row is left or on Escape, and what was typed stays on the button. */
      const say = (b) => (tokens[b.id] || '').trim();
      const add = (b, e) => { const form = e.target.closest('form'); adding.value = b.id; nextTick(() => { const i = form.querySelector('input'); i.focus(); i.select(); }); };
      const close = (e) => { const form = e.target.closest('form'); adding.value = null; nextTick(() => form.querySelector('.wr-tk').focus()); };
      const left = (b, e) => { if (adding.value === b.id && !e.target.closest('.wr-tk') && !e.currentTarget.contains(e.relatedTarget)) adding.value = null; };
      return { rows, tokens, adding, say, add, close, left, moved, arrive, who: PH.consultantOf, fee: PH.feeLabel, reg: (b) => PH.link('registration', '', { booking: b.id }) };
    },
    template: `<section class="card fd-pn flush wr-l wr-ex" aria-labelledby="wr-ex-h">
<div class="fd-pn-h"><ico i="cal blue"></ico><div><h3 id="wr-ex-h" tabindex="-1">Expected<span class="pl pl-ind">{{ rows.length }}</span></h3><p>Booked for today and not arrived yet</p></div></div>
<table v-if="rows.length" class="t plain wr-t" role="table" aria-labelledby="wr-ex-h">
<thead role="rowgroup"><tr role="row"><th role="columnheader">Time</th><th role="columnheader">Patient</th><th role="columnheader">Consultant</th><th role="columnheader">Fee</th><th role="columnheader" class="wr-end">Action</th></tr></thead>
<tbody role="rowgroup"><tr v-for="(b, i) in rows" :key="b.id" role="row" :data-id="b.id" tabindex="-1" :class="{'wr-new': moved === b.id}">
<td role="cell" class="wr-time">{{ b.time }}</td>
<th role="rowheader" scope="row" class="wr-who"><b>{{ b.name }}</b><span v-if="b.uhid">UHID {{ b.uhid }}</span><span v-else><em>Not registered yet</em><span><i aria-hidden="true"> · </i>Booking {{ b.ref }}</span></span></th>
<td role="cell" class="wr-con">{{ who(b) }}</td>
<td role="cell" class="wr-fee"><pill v-if="b.pay === 'due'" :s="fee(b)"></pill><template v-else>{{ fee(b) }}</template></td>
<td role="cell" class="wr-act"><form v-if="b.uhid" @submit.prevent="arrive(b, i, $event)" @focusout="left(b, $event)"><button v-if="adding !== b.id" type="button" class="wr-tk" :aria-label="(say(b) ? 'Change token ' + say(b) : 'Add token') + ' for ' + b.name" @click="add(b, $event)"><icon v-if="!say(b)" n="plus" :size="15"></icon><span>{{ say(b) ? 'Token ' + say(b) : 'Add token' }}</span></button><input v-else @keydown.esc.stop.prevent="close" class="f" type="text" v-model="tokens[b.id]" placeholder="Token (optional)" :aria-label="'Token for ' + b.name + ' (optional)'" autocomplete="off" spellcheck="false" maxlength="12"><button type="submit" class="b2 fd-rb" :aria-label="'Mark arrived: ' + b.name">Mark arrived</button></form>
<a v-else class="fd-go" :href="reg(b)" :aria-label="'Register first: ' + b.name">Register first<icon n="arrowR"></icon></a></td>
</tr></tbody></table>
<div v-else class="state"><span class="state-ic tn-green"><icon n="checkC" :size="22"></icon></span><h3>Nobody is expected</h3></div>
</section>`
  };
  PH.parts = PH.parts || {};
  PH.parts.ExpectedList = ExpectedList;

  const HereList = {
    setup() {
      /* A patient who was seen already and is booked again today comes first until they arrive */
      const rows = computed(() => {
        const again = new Set(PH.expected().map((b) => b.uhid).filter(Boolean)), all = PH.here();
        return all.filter((b) => again.has(b.uhid)).concat(all.filter((b) => !again.has(b.uhid)));
      });
      /* The recording never opens this list. It holds the consultants who can be booked. */
      const docs = PH.DOCTORS.filter((d) => d.books && !d.away);
      const undo = (b, at, e) => { back(b); focusAfter(e, at); PH.toast(b.name + ' · arrival undone', 'success'); };
      const setWho = (b, v) => { PH.setConsultant(b.id, v === 'any' ? null : v); PH.toast(b.name + ' · ' + PH.consultantOf(b), 'success'); };
      return { rows, docs, moved, undo, setWho, who: PH.consultantOf };
    },
    template: `<section class="card fd-pn flush wr-l wr-hr" aria-labelledby="wr-hr-h">
<div class="fd-pn-h"><ico i="checkC green"></ico><div><h3 id="wr-hr-h" tabindex="-1">Here<span class="pl pl-ind">{{ rows.length }}</span></h3><p>Patients who have arrived. Anyone rebooked for today is listed first until they arrive.</p></div></div>
<table v-if="rows.length" class="t plain wr-t" role="table" aria-labelledby="wr-hr-h">
<thead role="rowgroup"><tr role="row"><th role="columnheader">Time</th><th role="columnheader">Patient</th><th role="columnheader">Consultant</th><th role="columnheader">Status</th><th role="columnheader">Arrival</th><th role="columnheader">Vitals done</th><th role="columnheader" class="wr-end">Action</th></tr></thead>
<tbody role="rowgroup"><tr v-for="(b, i) in rows" :key="b.id" role="row" :data-id="b.id" tabindex="-1" :class="{'wr-new': moved === b.id}">
<td role="cell" class="wr-time">{{ b.time }}</td>
<th role="rowheader" scope="row" class="wr-who"><b>{{ b.name }}</b><span>UHID {{ b.uhid }}</span></th>
<td role="cell" class="wr-con"><select v-if="b.arrival.state === 'Waiting'" class="sel" :value="b.consultant || 'any'" :aria-label="'Consultant for ' + b.name" @change="setWho(b, $event.target.value)"><option value="any">Any consultant</option><option v-for="d in docs" :key="d.id" :value="d.id">{{ d.name }}</option></select><template v-else>{{ who(b) }}</template></td>
<td role="cell" class="wr-st"><pill :s="b.arrival.state"></pill><span v-if="b.pay === 'due'">Fee due</span></td>
<td role="cell" class="wr-arr"><span>Arrived {{ b.arrival.at }}</span><b v-if="b.arrival.token">Token {{ b.arrival.token }}</b></td>
<td role="cell" class="wr-vit"><span class="wr-lb" aria-hidden="true">Vitals done </span><span class="wr-yn" :class="{yes: b.arrival.vitals}"><icon v-if="b.arrival.vitals" n="check" :size="15"></icon>{{ b.arrival.vitals ? 'Yes' : 'No' }}</span></td>
<td role="cell" class="wr-act"><button v-if="b.arrival.state === 'Waiting'" type="button" class="b2 sm" :aria-label="'Undo arrival: ' + b.name" @click="undo(b, i, $event)"><icon n="undo" :size="15"></icon>Undo arrival</button></td>
</tr></tbody></table>
<div v-else class="state"><span class="state-ic tn-amber"><icon n="clock" :size="22"></icon></span><h3>Nobody is here yet</h3></div>
</section>`
  };

  PH.screens['waiting-room'] = {
    components: { ExpectedList, HereList },
    setup() {
      const jump = (id) => { const h = document.getElementById(id); h.focus({ preventScroll: true }); h.closest('section').scrollIntoView({ behavior: S.proto.reduce ? 'auto' : 'smooth', block: 'start' }); };
      return { jump, expected: computed(() => PH.expected().length), here: computed(() => PH.here().length) };
    },
    template: `<page-bar text="Today’s rehab consultations: who is expected and who is here"><template #actions><button type="button" class="b2 wr-jump" @click="jump('wr-ex-h')">Expected<b>{{ expected }}</b></button><button type="button" class="b2 wr-jump" @click="jump('wr-hr-h')">Here<b>{{ here }}</b></button></template></page-bar>
<expected-list></expected-list>
<here-list></here-list>`
  };

  /* Bookings taken out of the fresh data, so the lists start empty */
  const today = (b) => b.date === PH.TODAY;
  PH.scenarios['waiting-room'] = [
    { id: 'none-expected', label: 'Nobody expected', run() { S.bookings = S.bookings.filter((b) => !(today(b) && b.status === 'Confirmed' && b.kind === 'consult')); } },
    { id: 'none-here', label: 'Nobody here yet', run() { S.bookings = S.bookings.filter((b) => !(today(b) && b.arrival)); } },
    { id: 'nobody', label: 'Nobody expected or here', run() { S.bookings = S.bookings.filter((b) => !(today(b) && b.kind === 'consult')); } }
  ];
})();
