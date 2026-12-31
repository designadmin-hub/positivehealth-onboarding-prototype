/* Hospital Administrators, under Healthcare Providers: who runs each provider's account, and how far KD Hospitals' invitations are.
   Everything the page says comes from the old app's screen, apart from the mobile numbers, which are made up. */
(function () {
  const { computed } = Vue;

  /* ---------- The providers and their two administrators, as the old screen lists them ---------- */
  const ST = { active: ['Active', 'pl-ok'], suspended: ['Suspended', 'pl-pend'], waiting: ['Not active yet', 'pl-grey'], missing: ['Missing', 'pl-pend'], locked: ['Locked', 'pl-bad'], expired: ['Expired', 'pl-pend'], invited: ['Invited', 'pl-ind'] };
  const by = (name, st, mail, tel, last, tone) => ({ name, st, mail, tel: '+91 90000 0000' + tel, last, tone });
  /* two: what the row says about two-person approval. A tone is ok, amb or bad. */
  const ROWS = [
    { id: 'clinic', name: 'Clinic Network', st: 'active', two: 'Two-person approval on', tone: 'ok',
      a: by('Priya Nair', 'active', 'priya.nair@clinicnetwork.example', 1, 'Last sign-in Today, 09:12\u00a0· MFA on'),
      b: by('Vikram Joshi', 'active', 'vikram.joshi@clinicnetwork.example', 2, 'Last sign-in Fri 13 Nov 2026, 17:40\u00a0· MFA on') },
    { id: 'heart', name: 'Heart Institute', st: 'active', two: 'Single admin\u00a0· approvals go to PositiveHealth', tone: 'amb',
      a: by('Dr Arun Shah', 'active', 'arun.shah@heartinstitute.example', 3, 'Last sign-in Today, 08:47\u00a0· MFA on'),
      b: { name: '', st: 'missing', last: 'Needed for two-person approval' } },
    { id: 'metro', name: 'Metro Physio Clinics', st: 'active', two: 'Two-person approval paused\u00a0· an administrator is locked', tone: 'bad',
      a: by('Rakesh Jain', 'active', 'rakesh.jain@metrophysio.example', 4, 'Last sign-in Wed 11 Nov 2026, 10:05\u00a0· MFA not set up', 'amb'),
      b: by('Farida Lokhandwala', 'locked', 'farida.l@metrophysio.example', 5, '5 failed sign-ins\u00a0· Sat 14 Nov 2026, 10:20', 'bad') },
    { id: 'eye', name: 'Eye Hospital', st: 'suspended', two: 'Two-person approval starts once both activate',
      a: by('Dr Rohit Pai', 'active', 'rohit.pai@eyehospital.example', 6, 'Last sign-in Thu 5 Nov 2026, 12:15\u00a0· MFA on'),
      b: by('Neha Kulkarni', 'expired', 'neha.kulkarni@eyehospital.example', 7, 'Invite expired Fri 13 Nov 2026', 'amb') },
    { id: 'kd', name: 'KD Hospitals', st: 'waiting', two: 'Two-person approval starts once both activate',
      a: by('Vishwas Karulkar', 'active', 'vishwas.karulkar@kdhospitals.example', 8, 'Last sign-in Today, 08:30\u00a0· MFA on'),
      b: by('Dr Parth Desai', 'invited', 'parth.desai@kdhospitals.example', 9, 'Invite sent Sat 14 Nov 2026\u00a0· expires Thu 3 Dec 2026') }
  ];
  const HEADS = [['name', 'Provider'], ['a', 'Primary administrator'], ['b', 'Secondary administrator']];
  /* An invitation that is still open is only pending. One that ran out needs attention too. */
  const any = (r, ...st) => st.indexOf(r.a.st) > -1 || st.indexOf(r.b.st) > -1;
  const FILTERS = [
    { id: 'all', l: 'All', is: () => true }, { id: 'missing', l: 'Missing secondary', is: (r) => r.b.st === 'missing' }, { id: 'pending', l: 'Pending activation', is: (r) => any(r, 'invited', 'expired') },
    { id: 'two', l: 'Two-person on', is: (r) => r.a.st === 'active' && r.b.st === 'active' }, { id: 'attention', l: 'Needs attention', is: (r) => any(r, 'missing', 'locked', 'expired') }
  ].map((f) => Object.assign(f, { n: ROWS.filter(f.is).length }));

  /* ---------- The invitations of the provider that was just created ---------- */
  const KD = ROWS.find((r) => r.id === 'kd'), WHEN = 'Wed 2 Dec 2026, 09:13';
  const INVITES = [
    { k: 'primary', l: 'Primary administrator', who: KD.a, info: [KD.a.mail, KD.a.tel, 'New account', 'set password'].join('\u00a0· '), steps: ['Invitation created', 'Email sent', 'Invitation accepted', 'Signed in to admin'] },
    { k: 'secondary', l: 'Secondary administrator', who: KD.b, info: KD.b.mail + '\u00a0· invitation sent with the primary' }
  ];

  /* ---------- State ---------- */
  /* later is the drawer for what isn't designed yet: its title, who it is about, and what had the focus */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, q: '', f: 'all', sort: '', dir: 1, later: null });
  const A = PH.store.adm = Vue.reactive(start());
  const SCENARIOS = [{ id: 'default', label: 'Five providers' }, { id: 'attention', label: 'Needs attention' }, { id: 'nomatch', label: 'Search finds nothing' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const setUrl = (s) => { A.scenario = s; PH.catUrl(s === 'default' ? '' : s); };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(A, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'attention') A.f = 'attention';
    if (s === 'nomatch') A.q = 'Kiran';
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { A.status = s === 'error' ? 'error' : 'ready'; });
  };

  /* ---------- Parts ---------- */
  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((x, n) => (n % 2 ? Vue.h('mark', x) : x));
    }
  };
  /* A line in parts. When there is no room for all of it, it breaks after a dot. */
  const Bits = { props: { t: String }, setup: (p) => () => p.t.split('\u00a0· ').map((x, i, all) => [Vue.h('span', x + (i < all.length - 1 ? '\u00a0·' : '')), ' ']) };
  /* Someone's name, how to reach them and when they last signed in */
  const Person = {
    props: { p: Object, w: Array, about: String, id: String }, emits: ['more'], components: { Hit, Bits },
    template: `<div class="adm-p"><div class="adm-n"><b :class="{z: !p.name}"><hit :t="p.name || 'Not assigned'" :w="p.name ? w : []"></hit></b><span class="pl" :class="ST[p.st][1]">{{ ST[p.st][0] }}</span></div>
<div v-if="p.mail" class="adm-c"><span class="adm-e"><hit :t="p.mail" :w="w"></hit></span><span>{{ p.tel }}</span></div>
<div class="adm-l" :class="p.tone"><bits :t="p.last"></bits></div>
<button type="button" class="pib" :id="id" :aria-label="'More for ' + about" title="More" @click="$emit('more')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg></button></div>`,
    setup: () => ({ ST })
  };
  const LOGO = '<svg viewBox="2 2.5 42 42" fill="none" stroke="url(#adm-kd)" stroke-width="5" aria-hidden="true"><defs><linearGradient id="adm-kd" gradientUnits="userSpaceOnUse" x1="7.5" y1="0" x2="38.5" y2="0"><stop offset="0" stop-color="#DF141B"/><stop offset=".17" stop-color="#EE2824"/><stop offset=".5" stop-color="#F36A21"/><stop offset="1" stop-color="#FAA21B"/></linearGradient></defs><path d="M10 18v11" stroke-linecap="round"/><path d="M22.5 18h-3a5.5 5.5 0 0 0 0 11h3M27.5 18h3.1a5.5 5.5 0 0 1 0 11h-3.1"/></svg>';

  const HospitalAdministratorsScreen = {
    name: 'HospitalAdministratorsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, Hit, Bits, Person },
    template: `
<main class="page cat adm" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Hospital Administrators</h1>
<crumbs :items="[['Healthcare Providers'], ['Hospital Administrators']]"></crumbs>
</div></div>

<section class="card tw" aria-labelledby="adm-h">
<div class="adm-h"><h2 id="adm-h" tabindex="-1">Administrators</h2>
<label v-if="A.status !== 'error'" class="search"><icon n="search"></icon><span class="sr">Search provider or administrator</span><input type="search" v-model="A.q" placeholder="Search provider or administrator" :disabled="busy" @input="settle" @keydown.esc="clear"><button v-if="A.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label>
<button v-if="A.status !== 'error'" type="button" class="b2" :disabled="busy || !rows.length" @click="exportCsv"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" /></svg>Export CSV</button></div>
<div v-if="A.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the administrators</h3><button type="button" class="b1" :disabled="A.retrying" @click="retry"><span v-if="A.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ A.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<template v-else>
<div class="tabs adm-f" role="group" aria-label="Show"><button v-for="f in FILTERS" :key="f.id" type="button" class="fb" :aria-pressed="A.f === f.id ? 'true' : 'false'" :disabled="busy" @click="A.f = f.id; settle()">{{ f.l }} <span class="fb-n">{{ busy ? '' : f.n }}</span></button></div>
<div v-if="!busy && !rows.length" class="state adm-0" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No provider or administrator matches “{{ A.q.trim() }}”</h3><button type="button" class="b2" @click="clear">Clear search</button></div>
<template v-else>
<table class="t adm-t" aria-labelledby="adm-h">
<thead><tr><th v-for="h in HEADS" :key="h[0]" scope="col" :aria-sort="A.sort === h[0] ? (A.dir > 0 ? 'ascending' : 'descending') : null"><button type="button" class="th-b" :class="{on: A.sort === h[0]}" :disabled="busy" @click="sort(h[0])">{{ h[1] }}<svg v-if="A.sort === h[0]" class="ic" :class="{up: A.dir < 0}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9.5L12 5.5l4 4M8 14.5l4 4 4-4" /></svg></button></th><th scope="col"><span class="sr">History</span></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="n in 5" :key="n" class="skr"><th scope="row"><span class="sk" style="width:52%;height:13px"></span><span class="sk" style="width:74%;margin-top:9px"></span></th><td v-for="k in 2" :key="k"><span class="sk" style="width:44%;height:13px"></span><span class="sk" style="width:70%;margin-top:9px"></span><span class="sk" style="width:58%;margin-top:9px"></span></td><td></td></tr></tbody>
<transition-group v-else tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="r in rows" :key="r.id" :class="{now: r.id === 'kd'}">
<th scope="row"><div class="adm-n"><a class="pn" :href="providers"><hit :t="r.name" :w="w"></hit></a><span class="pl" :class="ST[r.st][1]">{{ ST[r.st][0] }}</span></div><div class="adm-l" :class="r.tone"><bits :t="r.two"></bits></div><span v-if="r.id === 'kd'" class="sr">Its invitations are shown below the table.</span></th>
<td data-l="Primary administrator"><person :p="r.a" :w="w" :id="'adm-a-' + r.id" :about="r.a.name" @more="open(r.a.name, '#adm-a-' + r.id)"></person></td>
<td data-l="Secondary administrator"><person :p="r.b" :w="w" :id="'adm-b-' + r.id" :about="r.b.name || 'the secondary administrator of ' + r.name" @more="open(r.b.name || 'Secondary administrator, ' + r.name, '#adm-b-' + r.id)"></person></td>
<td class="adm-x"><button type="button" class="pib" :id="'adm-x-' + r.id" :aria-label="'History of ' + r.name" title="History" @click="open('History, ' + r.name, '#adm-x-' + r.id)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3.5 8.2M3.5 3.7v4.5H8M12 7.5V12l3 2" /></svg></button></td>
</tr>
</transition-group>
</table>
<div class="adm-g"><span>{{ busy ? '' : 'Showing ' + (rows.length > 1 ? '1–' : '') + rows.length + ' of ' + rows.length }}</span><div><button type="button" class="ib" aria-label="Previous page" disabled><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button><button type="button" class="ib" aria-label="Next page" disabled><icon n="chevR"></icon></button></div></div>
</template></template>
<span class="sr" role="status">{{ busy ? 'Loading administrators' : A.status === 'ready' && (w.length || A.f !== 'all') ? (rows.length === 1 ? '1 provider' : rows.length + ' providers') : '' }}</span>
</section>

<template v-if="A.status === 'ready'">
<section class="card adm-a" aria-label="Missing secondary administrator"><p>Heart Institute has no secondary administrator, so two-person approvals go to PositiveHealth.</p><button type="button" class="b2" id="adm-ask" @click="open('Ask them to add one', '#adm-ask')">Ask them to add one</button></section>

<section class="card adm-i" aria-labelledby="adm-ih">
<div class="adm-ih"><span class="adm-logo">${LOGO}</span><div><h2 id="adm-ih">KD Hospitals · administrator invitations</h2><p class="sub-t"><span class="mono">PRV-10047</span>&nbsp;· kdh.positivehealth.com/admin</p></div></div>
<div class="adm-ib">
<section v-for="x in INVITES" :key="x.k" class="adm-w" :aria-labelledby="'adm-' + x.k">
<div class="adm-wh"><div><h3 :id="'adm-' + x.k"><span>{{ x.l }}</span> {{ x.who.name }}</h3><p><bits :t="x.info"></bits></p></div><span class="pl" :class="ST[x.who.st][1]">{{ ST[x.who.st][0] }}</span></div>
<ol v-if="x.steps" class="adm-s"><li v-for="s in x.steps" :key="s"><span class="adm-k"><svg class="ic" viewBox="0 0 24 24" aria-label="Done" role="img"><path d="M5 12.5l4.6 4.6L19 7.5" /></svg></span><b>{{ s }}</b><span class="sub-t">{{ WHEN }}</span></li></ol>
</section>
</div>
<div class="adm-z"><a class="b2" :href="providers">Back to providers</a><button type="button" class="b1" id="adm-go" @click="open('Go-live checklist', '#adm-go')">Continue to go-live checklist</button></div>
</section>
</template>

<transition name="pd"><side-drawer v-if="A.later" :title="A.later.t" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>Not part of this redesign yet</h3></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(A.q)), busy = computed(() => A.status === 'loading');
      /* The title before a name doesn't count, and a place nobody has goes last either way */
      const of = (r, k) => (k === 'name' ? r.name : r[k].name.replace(/^Dr /, ''));
      const cmp = (x, y) => (!x || !y ? !x - !y : x.localeCompare(y) * A.dir);
      const rows = computed(() => {
        const found = ROWS.filter((r) => FILTERS.find((f) => f.id === A.f).is(r) && w.value.every((x) => [r.name, r.a.name, r.a.mail, r.b.name, r.b.mail].join(' ').toLowerCase().indexOf(x) > -1));
        return A.sort ? found.sort((a, b) => cmp(of(a, A.sort), of(b, A.sort))) : found;
      });
      const settle = () => { const s = !A.q.trim() && A.f === 'attention' ? 'attention' : 'default'; if (s !== A.scenario) setUrl(s); };
      return {
        A, w, busy, rows, settle, HEADS, FILTERS, INVITES, WHEN, ST,
        providers: PH.findMenu('providers').href,
        /* Up, down, then back to the order it came in */
        sort: (k) => { if (A.sort !== k) Object.assign(A, { sort: k, dir: 1 }); else if (A.dir > 0) A.dir = -1; else Object.assign(A, { sort: '', dir: 1 }); },
        clear: () => { A.q = ''; settle(); PH.catFocus('.adm .search input'); },
        open: (t, back) => { A.later = { t, back }; },
        shut: () => { const b = A.later && A.later.back; A.later = null; if (b) PH.catFocus(b); },
        /* The rows on show, in the order they are in */
        exportCsv: () => {
          const cell = (x) => '"' + String(x || '').replace(/\u00a0/g, ' ').replace(/"/g, '""') + '"', who = (p) => [p.name || 'Not assigned', ST[p.st][0], p.mail, p.tel, p.last];
          const cols = ['Provider', 'Status', 'Two-person approval'].concat(...['Primary', 'Secondary'].map((x) => [x + ' administrator', x + ' status', x + ' email', x + ' mobile', x + ' last sign-in']));
          const csv = [cols].concat(rows.value.map((r) => [r.name, ST[r.st][0], r.two].concat(who(r.a), who(r.b)))).map((l) => l.map(cell).join(',')).join('\r\n');
          const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), a = document.createElement('a');
          Object.assign(a, { href: url, download: 'hospital-administrators.csv' }).click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          PH.toast(rows.value.length === 1 ? '1 provider exported.' : rows.value.length + ' providers exported.', 'success');
        },
        retry: () => { A.retrying = true; PH.later(PH.delay(900), () => { Object.assign(A, { retrying: false, status: 'ready' }); setUrl('default'); PH.catFocus('#adm-h'); PH.toast('Administrators loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'hospital-administrators', menu: 'hospital-administrators', path: 'hospital-administrators',
    screens: { HospitalAdministratorsScreen },
    title: () => 'Hospital Administrators',
    parse: () => ({ step: 'list' }),
    screen: () => 'HospitalAdministratorsScreen',
    key: () => 'hospital-administrators',
    roleName: () => '',
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); A.later = null; if (!A.ready || ok) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => A.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(A.scenario); },
    reset() { Object.assign(A, start()); },
    proto: { name: 'Hospital Administrators', items: [{ id: 'hospital-administrators', label: 'Hospital Administrators', hash: () => '#/hospital-administrators', match: (r) => r.name === 'hospital-administrators' }] },
    Controls: { render: () => null }
  });
})();
