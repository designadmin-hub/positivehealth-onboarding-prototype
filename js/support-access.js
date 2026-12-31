/* Support Access, under Commercial and Support: who asked to look into a provider's workspace, for how long, and where each request is.
   The list and its buttons come from the old app's screen. The form that asks for access has no old screen: it asks for what the list shows. */
(function () {
  const { computed } = Vue;

  /* ---------- The sessions, as the old screen lists them ---------- */
  /* phi: it includes patient records. sr is a ticket that stands on its own in the line. at is the second line under the hours. */
  const ROWS = [
    { id: 'heart', who: 'Harish Nambiar', team: 'Platform', prov: 'Heart Institute', areas: ['Billing export'], phi: true, why: 'Billing export failing for the finance team', sr: '2317', hrs: 24, st: 'pending', at: 'Asked 08:40' },
    { id: 'kd', who: 'Ishaan Gupta', team: 'Onboarding', prov: 'KD Hospitals', areas: ['Module settings', 'Rehab masters'], phi: false, why: 'Help set up Rehab session rates and packages', sr: '', hrs: 2, st: 'pending', at: 'Asked 09:20' },
    { id: 'clinic', who: 'Sameer Khan', team: 'Finance', prov: 'Clinic Network', areas: ['Plan and billing'], phi: false, why: 'Invoice mismatch on SR-2309', sr: '', hrs: 1, st: 'active', at: 'Until 11:15' },
    { id: 'kd-2', who: 'Vikram Sethi', team: 'Solutions', prov: 'KD Hospitals', areas: ['Departments'], phi: false, why: 'Check department set-up before go-live', sr: '', hrs: 1, st: 'ended', at: 'Ended 16:02' }
  ];
  const STATE = { pending: ['Pending', 'pl-pend'], active: ['Active', 'pl-ok'], ended: ['Ended', 'pl-grey'], cancelled: ['Cancelled', 'pl-grey'] };
  /* The form offers what the list names, and nothing else */
  const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);
  const PROVIDERS = uniq(ROWS.map((r) => r.prov)), AREAS = uniq(ROWS.reduce((a, r) => a.concat(r.areas), []));
  const hours = (n) => n + (n === 1 ? ' hour' : ' hours');
  const HOURS = uniq(ROWS.map((r) => r.hrs)).sort((a, b) => a - b).map((n) => ({ v: n, l: hours(n) }));
  const RECORDS = [{ v: 'no', l: 'No patient records' }, { v: 'yes', l: 'Includes patient records' }];
  /* "Module settings and Rehab masters", with commas once an area has its own "and" */
  const list = (a) => (a.length < 2 || a.some((x) => / and /.test(x)) ? a.join(', ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  /* A word with a hyphen, like SR-2309 or set-up, stays on one line */
  const Keep = { props: { t: String }, render() { return this.t.split(/(\S+-\S+)/).map((x, n) => (n % 2 && x.length < 20 ? Vue.h('span', { class: 'sup-n' }, x) : x)); } };

  /* ---------- State ---------- */
  /* d is the open form: its answers, and whether it was sent once. later says what a button without an old screen opens. */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, rows: PH.clone(ROWS), d: null, later: null, fresh: '' });
  const A = Vue.reactive(start());
  const SCENARIOS = [
    { id: 'default', label: 'Four sessions' }, { id: 'request', label: 'Requesting access' }, { id: 'missing', label: 'Requesting, details missing' }, { id: 'requested', label: 'Access requested' },
    { id: 'cancelled', label: 'Request cancelled' }, { id: 'ended', label: 'Access ended' }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }
  ];
  const blank = () => ({ q: { prov: '', areas: [], phi: '', why: '', sr: '', hrs: 0 }, tried: false, busy: false, ask: false });
  const set = (id, more) => { A.rows = A.rows.map((r) => (r.id === id ? Object.assign({}, r, more) : r)); };
  const CANCEL = { st: 'cancelled', at: 'Cancelled just\u00a0now' }, END = { st: 'ended', at: 'Ended just\u00a0now' };
  /* The list has the waiting requests first, the oldest on top, so a new one comes after the last of them */
  let made = 0;
  const add = (q) => {
    const id = 'new-' + (++made), at = A.rows.reduce((n, r, i) => (r.st === 'pending' ? i + 1 : n), 0);
    const row = { id, who: PH.ME, team: 'Platform', prov: q.prov, areas: AREAS.filter((x) => q.areas.indexOf(x) > -1), phi: q.phi === 'yes', why: q.why.trim(), sr: q.sr, hrs: q.hrs, st: 'pending', at: 'Asked just\u00a0now' };
    A.rows = A.rows.slice(0, at).concat(row, A.rows.slice(at));
    return id;
  };
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(A, start(), { ready: true, scenario: s, status: 'loading' });
    if (s === 'requested') add({ prov: 'KD Hospitals', areas: ['Departments'], phi: 'no', why: 'Check department set-up before go-live', sr: '', hrs: 1 });
    if (s === 'cancelled') set('kd', CANCEL);
    if (s === 'ended') set('clinic', END);
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      A.status = s === 'error' ? 'error' : 'ready';
      if (s === 'request' || s === 'missing') A.d = Object.assign(blank(), { tried: s === 'missing' });
    });
  };
  const setUrl = (s) => { A.scenario = s; PH.catUrl(s === 'default' ? '' : s); };

  const SupportAccessScreen = {
    name: 'SupportAccessScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, Pick: PH.Pick, Keep },
    template: `
<main class="page cat sup" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Support Access</h1>
<crumbs :items="[['Commercial and Support'], ['Support Access']]"></crumbs>
</div></div>
<section class="card tw" aria-labelledby="sup-h">
<div class="sup-h"><h2 id="sup-h">Access sessions</h2><button type="button" class="b1 sm" id="sup-new" :disabled="A.status !== 'ready'" @click="ask"><icon n="plus" :size="14"></icon>Request access</button></div>
<div v-if="A.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the access sessions</h3><button type="button" class="b1" :disabled="A.retrying" @click="retry"><span v-if="A.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ A.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<table v-else class="t sup-t" aria-labelledby="sup-h">
<colgroup><col class="sup-c1"><col><col class="sup-c3"><col class="sup-c4"><col class="sup-c5"></colgroup>
<thead><tr><th v-for="h in ['Asked by', 'Provider and area', 'How long', 'Status', 'Actions']" :key="h" scope="col">{{ h }}</th></tr></thead>
<tbody v-if="A.status === 'loading'" aria-busy="true"><tr v-for="n in 4" :key="n" class="skr"><th scope="row"><div class="sup-u"><span class="sk sup-av"></span><div><span class="sk" style="width:110px;height:13px"></span><span class="sk" style="width:140px;max-width:100%;margin-top:9px"></span></div></div></th><td><span class="sk" style="width:52%;height:13px"></span><span class="sk" style="width:84%;margin-top:9px"></span></td><td><span class="sk" style="width:60px;height:13px"></span><span class="sk" style="width:72px;margin-top:9px"></span></td><td><span class="sk" style="width:60px;height:22px;border-radius:11px"></span></td><td></td></tr></tbody>
<transition-group v-else tag="tbody" name="row">
<tr v-for="r in A.rows" :key="r.id" :data-r="r.id" :class="{fresh: r.id === A.fresh}">
<th scope="row"><div class="sup-u"><span class="sup-av" aria-hidden="true">{{ initials(r.who) }}</span><div><b>{{ r.who }}</b><span class="sub-t">PositiveHealth {{ r.team }}</span></div></div></th>
<td><b class="sup-a">{{ r.prov }}&nbsp;· {{ list(r.areas) }}</b><span class="sub-t sup-l"><span v-if="r.phi" class="sup-p"><icon n="warn" :size="14"></icon>Includes patient records</span><template v-else>No patient records</template>&nbsp;· <keep :t="r.why"></keep><template v-if="r.sr">&nbsp;· <span class="sup-n">SR-{{ r.sr }}</span></template><template v-if="r.phi">&nbsp;· <span class="sup-p">needs Super Admin approval</span></template></span></td>
<td><b class="sup-a">{{ hours(r.hrs) }}</b><span class="sub-t">{{ r.at }}</span></td>
<td><span class="pl" :class="STATE[r.st][1]" :key="r.st">{{ STATE[r.st][0] }}</span></td>
<td><div v-if="r.st === 'pending' || r.st === 'active'" class="sup-b">
<button v-if="r.st === 'pending'" type="button" class="b2 sm" :aria-label="'Cancel, ' + r.who + ', ' + r.prov" @click="stop(r)">Cancel</button>
<template v-else><button type="button" class="b2 sm" :id="'sup-o-' + r.id" :aria-label="'Open read-only, ' + r.prov" @click="open(r)">Open read-only</button><button type="button" class="b2 sm sup-e" :aria-label="'End now, ' + r.who + ', ' + r.prov" @click="stop(r)">End now</button></template></div></td>
</tr>
</transition-group>
</table>
<span class="sr" role="status">{{ A.status === 'loading' ? 'Loading access sessions' : '' }}</span>
</section>

<transition name="pd"><side-drawer v-if="A.d" class="sup" title="Request access" :close="close" :submit="send">
<div><label class="lb" for="sup-prov">Provider</label><select class="f" id="sup-prov" :class="{ph: !q.prov, bad: errs.prov}" :aria-invalid="errs.prov ? 'true' : null" :aria-describedby="errs.prov ? 'sup-prov-e' : null" v-model="q.prov"><option value="" disabled>Choose a provider</option><option v-for="x in PROVIDERS" :key="x" :value="x">{{ x }}</option></select><div v-if="errs.prov" class="ferr" id="sup-prov-e" data-fx>{{ errs.prov }}</div></div>
<fieldset class="cks" id="sup-areas" :aria-describedby="errs.areas ? 'sup-areas-e' : null"><legend class="lb">Area</legend><div class="sup-g"><label v-for="x in AREAS" :key="x" class="ob"><input type="checkbox" :value="x" v-model="q.areas"><span>{{ x }}</span></label></div><div v-if="errs.areas" class="ferr" id="sup-areas-e" data-fx>{{ errs.areas }}</div></fieldset>
<div :class="{'sup-x': errs.phi}"><span class="lb" aria-hidden="true">Patient records</span><pick class="sup-r" id="sup-phi" label="Patient records" :options="RECORDS" :aria-describedby="errs.phi ? 'sup-phi-e' : null" v-model="q.phi"></pick><div v-if="errs.phi" class="ferr" id="sup-phi-e" data-fx>{{ errs.phi }}</div><p v-if="q.phi === 'yes'" class="note sup-w" role="status" data-fx><icon n="info"></icon><span>Needs Super Admin approval</span></p></div>
<div><label class="lb" for="sup-why">Reason</label><input class="f" id="sup-why" autocomplete="off" maxlength="100" :class="{bad: errs.why}" :aria-invalid="errs.why ? 'true' : null" :aria-describedby="errs.why ? 'sup-why-e' : null" v-model="q.why"><div v-if="errs.why" class="ferr" id="sup-why-e" data-fx>{{ errs.why }}</div></div>
<div><label class="lb" for="sup-sr">Ticket</label><div class="sup-s"><span id="sup-sr-p">SR-</span><input id="sup-sr" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="Optional" aria-describedby="sup-sr-p" :value="q.sr" @input="ticket"></div></div>
<div :class="{'sup-x': errs.hrs}"><span class="lb" aria-hidden="true">How long</span><pick id="sup-hrs" label="How long" :options="HOURS" :aria-describedby="errs.hrs ? 'sup-hrs-e' : null" v-model="q.hrs"></pick><div v-if="errs.hrs" class="ferr" id="sup-hrs-e" data-fx>{{ errs.hrs }}</div></div>
<template #foot><template v-if="A.d.ask"><b role="alert">Discard these details?</b><span class="pd-acts"><button type="button" class="b2" id="sup-keep" @click="keep">Keep editing</button><button type="button" class="b1 bad" @click="shut">Discard</button></span></template>
<template v-else><button type="button" class="lnk" @click="close">Cancel</button><button type="submit" class="b1" :disabled="A.d.busy"><span v-if="A.d.busy" class="spin"></span>{{ A.d.busy ? 'Requesting…' : 'Request access' }}</button></template></template>
</side-drawer></transition>
<transition name="pd"><side-drawer v-if="A.later" title="Open read-only" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="eye" :size="22"></icon></span><h3>{{ A.later.prov }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const q = computed(() => (A.d ? A.d.q : blank().q));
      const errs = computed(() => {
        const e = {};
        if (!A.d || !A.d.tried) return e;
        if (!q.value.prov) e.prov = 'Choose a provider';
        if (!q.value.areas.length) e.areas = 'Choose at least one area';
        if (!q.value.phi) e.phi = 'Choose one';
        if (!q.value.why.trim()) e.why = 'Enter the reason';
        if (!q.value.hrs) e.hrs = 'Choose how long';
        return e;
      });
      const FIRST = { prov: '#sup-prov', areas: '#sup-areas input', phi: '#sup-phi', why: '#sup-why', hrs: '#sup-hrs' };
      const empty = () => { const v = q.value; return !v.prov && !v.areas.length && !v.phi && !v.why.trim() && !v.sr && !v.hrs; };
      let back = '#sup-new';
      const shut = () => { Object.assign(A, { d: null, later: null }); if (A.scenario === 'request' || A.scenario === 'missing') setUrl('default'); PH.catFocus(back); };
      const light = (id) => { A.fresh = id; PH.later(2000, () => { if (A.fresh === id) A.fresh = ''; }); };
      return {
        A, q, errs, shut, hours, list, STATE, PROVIDERS, AREAS, RECORDS, HOURS, initials: PH.initials,
        ask: () => { back = '#sup-new'; A.d = blank(); PH.catFocus('#sup-prov'); },
        open: (r) => { back = '#sup-o-' + r.id; A.later = { prov: r.prov }; },
        /* The old screen asks nothing before Cancel or End now, so neither does this. Undo takes it back. */
        stop: (r) => {
          const was = { st: r.st, at: r.at }, waiting = r.st === 'pending';
          set(r.id, waiting ? CANCEL : END);
          PH.toast(waiting ? 'Request for ' + r.prov + ' cancelled.' : 'Access to ' + r.prov + ' ended.', 'success', { label: 'Undo', run: () => { set(r.id, was); PH.catFocus('.sup-t [data-r="' + r.id + '"] button'); } });
          PH.catFocus('#sup-new');
        },
        /* Digits only. A whole ticket pasted in loses its SR- */
        ticket: (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.value = v; A.d.q.sr = v; },
        close: () => { const d = A.d; if (d.busy) return; if (d.ask) { d.ask = false; PH.catFocus('#sup-prov'); } else if (empty()) shut(); else { d.ask = true; PH.catFocus('#sup-keep'); } },
        keep: () => { A.d.ask = false; PH.catFocus('#sup-prov'); },
        send: () => {
          const d = A.d;
          if (d.busy) return;
          d.tried = true;
          d.ask = false;
          const miss = Object.keys(errs.value)[0];
          if (miss) { PH.catFocus(FIRST[miss]); return; }
          d.busy = true;
          PH.later(PH.delay(600), () => {
            const id = add(d.q);
            back = '#sup-new';
            shut();
            light(id);
            PH.toast('Access to ' + d.q.prov + ' requested.', 'success');
            Vue.nextTick(() => { const el = document.querySelector('.sup-t .fresh'); if (el) el.scrollIntoView({ block: 'nearest', behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }); });
          });
        },
        retry: () => { A.retrying = true; PH.later(PH.delay(900), () => { Object.assign(A, { retrying: false, status: 'ready' }); setUrl('default'); PH.catFocus('#sup-new'); PH.toast('Access sessions loaded.', 'success'); }); }
      };
    }
  };

  PH.defineFlow({
    id: 'support-access', menu: 'support-access', path: 'support-access',
    screens: { SupportAccessScreen },
    title: () => 'Support Access',
    parse: () => ({ step: 'list' }),
    screen: () => 'SupportAccessScreen',
    key: () => 'support-access',
    enter(r) {
      const asked = SCENARIOS.some((x) => x.id === r.s);
      if (!A.ready || asked || A.status !== 'ready') { apply(asked ? r.s : 'default', true); return; }
      /* The list stays as it was left. A form that was open doesn't. */
      Object.assign(A, { d: null, later: null, fresh: '', scenario: 'default' });
    },
    scenarios: () => SCENARIOS,
    scenario: () => A.scenario,
    setScenario(s) { apply(s); setUrl(s); },
    restart() { apply(A.scenario); },
    reset() { Object.assign(A, start()); },
    proto: { name: 'Support Access', items: [{ id: 'support-access', label: 'Support Access', hash: () => '#/support-access', match: (r) => r.name === 'support-access' }] },
    Controls: { render: () => null }
  });
})();
