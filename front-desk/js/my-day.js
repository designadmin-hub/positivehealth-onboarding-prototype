/* My day: who is at the desk and what to do for them next. Only this menu's session edits this file.
   The people and the actions are in desk-data.js. The recording opens the first tab only, and no … menu. */
(function () {
  const { computed, ref, nextTick, onBeforeUnmount } = Vue;
  const S = PH.store;
  Object.assign(PH.ICONS, {
    mdWalk: '<circle cx="13" cy="4.500" r="1.700"/><path d="M12.500 8.500l-2 5 3.500 2.500 1 5M10.500 13.500L9 17l-3 3.500M12.500 8.500L8.500 10 7 13M12.500 8.500l2.500 3 3 1"/>',
    mdGlobe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.300-3.500-8.500s1-6 3.500-8.500z"/>',
    mdRefer: '<circle cx="5.500" cy="17.500" r="2"/><path d="M5.500 15.500V12a4 4 0 0 1 4-4H20M16.500 4.500L20 8l-3.500 3.500"/>',
    mdKiosk: '<rect x="6.500" y="3" width="11" height="14" rx="2"/><path d="M10 7h4M10 10.500h4M12 17v4M8.500 21h7"/>',
    mdMoon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    mdMiss: '<circle cx="10" cy="8" r="3.500"/><path d="M3.500 20c.8-3.600 3.400-5.500 6.500-5.500 1.300 0 2.500.3 3.500 1M16 15l4.500 4.500M20.500 15L16 19.500"/>',
    mdSort: '<path d="M8 10l4-4 4 4M8 14l4 4 4-4"/>', mdUp: '<path d="M7 14l5-5 5 5"/>', mdDown: '<path d="M7 10l5 5 5-5"/>'
  });
  const slug = (l) => l.toLowerCase().replace(/[^a-z]+/g, '-');
  const TABS = [{ id: 'arrivals', sub: '', l: 'Arrivals and waiting' }].concat(PH.DESK_TABS.map((t) => Object.assign({ sub: slug(t.l) }, t)));
  const SOURCES = [['All sources', ''], ['Walk-in', 'mdWalk'], ['Online', 'mdGlobe'], ['Referral', 'mdRefer'], ['Phone', 'phone']];
  /* What the queue calls a source, as Registration knows it */
  const CAME = { 'Walk-in': 'Walk-in', Online: 'Website', Referral: 'Referral', Phone: 'Phone call' };
  const ACT = { record: 'Open record', token: 'Give token', ticket: 'Open ticket', call: 'Call token', register: 'Register', waiting: 'Waiting room' };

  /* ---------- who is in ---------- */
  /* Everyone is counted once: in all day, or away for a part of it or all of it */
  const inAll = () => PH.STAFF.filter((p) => p.state === 'In'), off = () => PH.STAFF.filter((p) => p.state !== 'In');
  const StaffToday = {
    emits: ['close'],
    setup() {
      const show = ref('all'), q = ref('');
      const list = computed(() => { const w = q.value.trim().toLowerCase(); return (show.value === 'all' ? PH.STAFF : show.value === 'in' ? inAll() : off()).filter((p) => (p.name + ' ' + p.role).toLowerCase().includes(w)); });
      return {
        show, q, list, options: [{ v: 'all', l: 'Everyone · ' + PH.STAFF.length }, { v: 'in', l: 'In all day · ' + inAll().length }, { v: 'off', l: 'Away or on leave · ' + off().length }],
        tone: (p) => ({ In: 'pl-ok', 'On leave': 'pl-grey' }[p.state] || 'pl-pend'), reset: () => { q.value = ''; show.value = 'all'; }
      };
    },
    template: `<sheet title="Staff today · attendance" wide @close="$emit('close')"><div class="md-sf"><seg label="Show" hide-label :options="options" v-model="show"></seg><span class="md-sq"><icon n="search"></icon><input class="f" type="text" v-model="q" placeholder="Search name or role" aria-label="Search name or role" autocomplete="off" spellcheck="false" maxlength="40" data-focus></span></div>
<div class="md-sl"><p class="sr" role="status">{{ list.length }} shown</p><ul v-if="list.length" class="fd-ls"><li v-for="p in list" :key="p.name"><div><b>{{ p.name }}</b><span>{{ p.role }}</span></div><span class="md-sw"><span v-if="p.state !== 'On leave'">{{ p.when }}</span><span class="pl" :class="tone(p)">{{ p.state === 'On leave' ? p.when : p.state }}</span></span></li></ul>
<div v-else class="state"><h3>Nobody found</h3><button type="button" class="b2" @click="reset">Show everyone</button></div></div>
<p class="md-sn">Leave reasons are private · ask the rehab admin if you need cover</p><template #foot><button type="button" class="b1" @click="$emit('close')">Close</button></template></sheet>`
  };

  /* ---------- the queue ---------- */
  const Queue = {
    setup() {
      const source = ref('All sources'), pending = ref(false), sort = ref(''), moved = ref(''), card = ref(null);
      let timer = 0;
      onBeforeUnmount(() => clearTimeout(timer));
      const rows = computed(() => {
        const r = S.queue.filter((x) => (source.value === 'All sources' || x.source === source.value) && (!pending.value || x.pending));
        if (sort.value) r.sort((a, b) => a.name.localeCompare(b.name) * (sort.value === 'up' ? 1 : -1));
        return r.filter((x) => x.state === 'Emergency').concat(r.filter((x) => x.state !== 'Emergency'));
      });
      const reset = () => { source.value = 'All sources'; pending.value = false; };
      /* The focus goes to the row and not to its new button, so a second Enter does nothing by mistake */
      const mark = (id) => {
        if (!rows.value.some((r) => r.id === id)) reset();
        moved.value = id; clearTimeout(timer); timer = setTimeout(() => { moved.value = ''; }, 8000);
        nextTick(() => { const row = card.value.querySelector('[data-id="' + id + '"]'); if (row) { row.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest', behavior: S.proto.reduce ? 'auto' : 'smooth' }); } });
      };
      const register = (r) => {
        const known = !/^(Token |Unknown person)/.test(r.name), why = (r.line.match(/PRN-[\d-]+ · (.+)$/) || [])[1];
        S.handoff = { name: known ? r.name : '', contact: 'Patient mobile', mobile: '', reason: why || (r.state === 'Emergency' ? r.detail : ''), source: CAME[r.source] };
        PH.go('registration');
      };
      const DO = {
        token: (r) => { PH.giveToken(r.id); mark(r.id); }, call: (r) => { PH.callToken(r.id); mark(r.id); },
        ticket: () => PH.notYet(ACT.ticket), register
      };
      return {
        SOURCES, ACT, source, pending, sort, moved, card, rows, reset, line: PH.queueLine, figures: computed(PH.deskFigures), call: (r) => DO.call(r), register,
        next: computed(PH.nextToCall), called: computed(() => S.queue.find((r) => r.state === 'Called' && r.act === 'register')),
        act: (r) => DO[r.act](r), to: (r) => (r.act === 'record' ? PH.link('patients', r.uhid) : r.act === 'waiting' ? PH.link('waiting-room') : ''),
        more: () => PH.notYet('More actions'), turn: () => { sort.value = { '': 'up', up: 'down', down: '' }[sort.value]; }
      };
    },
    template: `<section class="card md-q" ref="card" aria-label="Arrivals and waiting">
<div class="md-bar"><div class="tbar md-src"><div class="tabs" role="group" aria-label="Filter by source"><button v-for="x in SOURCES" :key="x[0]" type="button" class="fb" :aria-pressed="source === x[0] ? 'true' : 'false'" @click="source = x[0]"><icon v-if="x[1]" :n="x[1]"></icon>{{ x[0] }}</button></div></div>
<button type="button" class="md-pend" :aria-pressed="pending ? 'true' : 'false'" @click="pending = !pending"><icon v-if="pending" n="check" :size="15"></icon>Payment or insurance pending · {{ figures.pending }}</button>
<div v-if="next" key="next" class="md-next"><span>{{ figures.toCall }} waiting for the desk</span><button type="button" class="b1" @click="call(next)"><icon n="speaker" :size="18"></icon>Call next · {{ next.id }}</button></div>
<div v-else-if="called" key="called" class="md-next"><span>{{ called.detail.replace('Called to ', '') }}</span><button type="button" class="b1" @click="register(called)">Register · {{ called.id }}</button></div></div>
<p class="sr" role="status">{{ rows.length }} shown</p>
<table v-if="rows.length" class="t plain md-t" role="table" aria-label="Arrivals and waiting">
<thead role="rowgroup"><tr role="row"><th role="columnheader">Time</th><th role="columnheader" :aria-sort="sort ? (sort === 'up' ? 'ascending' : 'descending') : 'none'"><button type="button" class="md-sort" title="Sort by patient" @click="turn">Patient<icon :n="sort === 'up' ? 'mdUp' : sort === 'down' ? 'mdDown' : 'mdSort'" :size="15"></icon></button></th><th role="columnheader">Status</th><th role="columnheader">Quick view</th><th role="columnheader" class="md-end">Action</th></tr></thead>
<tbody role="rowgroup"><tr v-for="r in rows" :key="r.id" role="row" :data-id="r.id" tabindex="-1" :class="{'md-new': moved === r.id, 'md-em': r.state === 'Emergency'}">
<td role="cell" class="md-time" :class="{late: r.late}"><b>{{ r.at }}</b><span>{{ r.how }}</span></td>
<th role="rowheader" scope="row" class="md-who"><b>{{ r.name }}</b><span>{{ r.line }}</span></th>
<td role="cell" class="md-st"><span class="md-pl"><pill :s="r.state"></pill><span v-for="f in r.flags" :key="f" class="pl pl-pend">{{ f }}</span></span><span>{{ line(r) }}</span></td>
<td role="cell" class="md-qv" :class="{none: !r.uhid}"><quick-icons :uhid="r.uhid || ''" :name="r.name"></quick-icons></td>
<td role="cell" class="md-act"><div><a v-if="to(r)" class="fd-go" :href="to(r)" :aria-label="ACT[r.act] + ': ' + r.name">{{ ACT[r.act] }}<icon n="arrowR"></icon></a><button v-else type="button" class="b2 fd-rb" :aria-label="ACT[r.act] + ': ' + r.name" @click="act(r)"><icon v-if="r.act === 'call'" n="speaker"></icon>{{ ACT[r.act] }}</button><button type="button" class="b2 fd-ib md-more" :aria-label="'More actions: ' + r.name" title="More actions" @click="more"><icon n="dots" :size="18"></icon></button></div></td>
</tr></tbody></table>
<div v-else class="state"><ico i="users violet"></ico><h3>{{ S_queue ? 'Nobody matches these filters' : 'Nobody is waiting' }}</h3><button v-if="S_queue" type="button" class="b2" @click="reset">Show everyone</button></div>
</section>`,
    computed: { S_queue: () => S.queue.length }
  };

  /* ---------- the page ---------- */
  PH.screens['my-day'] = {
    components: { StaffToday, Queue },
    template: `
<page-bar><template #actions><button type="button" class="b2 md-a" @click="go('waiting-room')"><icon n="check"></icon>Check in</button><button type="button" class="b2 md-a" @click="go('appointments', 'new')"><icon n="cal"></icon>Book</button><button type="button" class="b2 md-a md-sm" aria-label="Qline kiosk" title="Qline kiosk" @click="later('Qline kiosk')"><icon n="mdKiosk"></icon><span>Qline kiosk</span></button><button type="button" class="b2 md-a md-sm" aria-label="End of day" title="End of day" @click="later('End of day')"><icon n="mdMoon"></icon><span>End of day</span></button><button type="button" class="md-a md-w" :class="busy ? 'b2' : 'b1'" @click="go('registration')"><icon n="plus"></icon>Register walk-in</button></template>
<h2>Welcome back, {{ me.f }}</h2>
<div class="md-team" role="group" aria-label="Team today"><span><b>Team today</b> {{ team.in }} of {{ team.all }} in all day</span><span class="md-off">{{ team.off.length }} away or on leave<span class="md-names"><span v-for="p in team.off" :key="p.name" class="pl" :class="p.state === 'On leave' ? 'pl-grey' : 'pl-pend'">{{ p.name }}{{ p.state === 'On leave' ? '' : p.when.replace('Away', '') }}</span></span></span><button type="button" class="b2 sm" @click="staff = true"><icon n="search" :size="15"></icon>Find staff</button></div></page-bar>
<dl class="md-k"><div v-for="k in figures" :key="k.l" class="card"><ico :i="k.i"></ico><dt>{{ k.l }}</dt><dd>{{ k.v }}<small v-if="k.u"> {{ k.u }}</small></dd></div></dl>
<div class="md-tabs" role="tablist" aria-label="My day" @keydown="keys"><button v-for="t in tabs" :key="t.id" type="button" role="tab" :id="'md-t-' + t.id" :aria-selected="t.id === tab.id ? 'true' : 'false'" aria-controls="md-panel" :tabindex="t.id === tab.id ? 0 : -1" @click="open(t)">{{ t.l }}<span class="md-n">{{ t.n }}</span><i v-if="t.dot" role="img" aria-label="marked with a red dot"></i></button></div>
<div id="md-panel" class="md-panel" role="tabpanel" :aria-labelledby="'md-t-' + tab.id"><queue v-if="tab.id === 'arrivals'"></queue><soon-page v-else slug="my-day"></soon-page></div>
<teleport defer to="#layer"><transition name="modal"><staff-today v-if="staff" @close="staff = false"></staff-today></transition></teleport>`,
    setup() {
      const staff = ref(false);
      const tabs = computed(() => TABS.map((t) => (t.id === 'arrivals' ? Object.assign({}, t, { n: S.queue.length }) : t)));
      const tab = computed(() => TABS.find((t) => t.sub === S.sub) || TABS[0]);
      const open = (t) => { if (t.id !== tab.value.id) PH.go('my-day', t.sub); };
      const show = (t) => { const el = document.getElementById('md-t-' + t.id); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
      return {
        staff, tabs, tab, open, me: PH.ME, go: PH.go, later: PH.notYet,
        /* Call next, or Register after it, is the page's one solid button. Without it, or on another tab, Register walk-in is. */
        busy: computed(() => tab.value.id === 'arrivals' && (!!PH.nextToCall() || S.queue.some((r) => r.state === 'Called' && r.act === 'register'))),
        team: { in: inAll().length, all: PH.STAFF.length, off: off().sort((a, b) => (a.state === 'On leave') - (b.state === 'On leave')) },
        figures: computed(() => { const f = PH.deskFigures(); return [{ l: 'Booked today', i: 'cal blue', v: f.booked }, { l: 'Arrived today', i: 'checkC green', v: f.arrived }, { l: 'Average wait', i: 'clock amber', v: f.wait, u: 'min' }, { l: 'No-shows', i: 'mdMiss rose', v: f.noShows }, { l: 'Open items', i: 'list violet', v: f.open }]; }),
        keys: (e) => {
          const at = TABS.indexOf(tab.value), to = { ArrowRight: (at + 1) % TABS.length, ArrowLeft: (at + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault(); open(TABS[to]); nextTick(() => show(TABS[to]));
        }
      };
    }
  };

  PH.scenarios['my-day'] = [{ id: 'quiet-desk', label: 'Nobody at the desk', run() { S.queue = []; } }];
})();
