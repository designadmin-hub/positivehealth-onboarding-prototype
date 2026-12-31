/* Trials, under Commercial and Support: what a trial comes with, and the hospitals that are on one.
   Everything the page says comes from the old app's screen. */
(function () {
  const { computed } = Vue;

  /* ---------- The trial plan ---------- */
  /* \u00a0 keeps the dot at the end of a line, never at the start of the next */
  const LENGTHS = [14, 30], USERS = [5, 10, 25], PATIENTS = [25, 50, 100], EXTEND = 14;
  const opts = (list, unit) => list.map((n) => ({ v: n, l: n + ' ' + unit }));
  const IN = ['Rehabilitation and the patient app', '1 facility', 'Real patients allowed', 'Sample data you can delete in one click'];
  const OUT = ['Live payments', 'ABHA linking', 'Custom domain', 'Branded apps', 'Dedicated hosting'];
  const RULES = [
    ['Trial ends', 'Read-only for 14 days\u00a0· staff can view and export, not book or record'], ['14 days later', 'Suspended\u00a0· data kept for 90 days with reminders'],
    ['After 90 days', 'Deleted through offboarding\u00a0· an export is offered first'], ['Open episodes', 'Flagged to the hospital 7 days before the end so no patient is dropped']
  ];

  /* ---------- The hospitals ---------- */
  /* site: its address, before .positivehealth.com. day: how many days of the trial have passed. act: what its staff do with it while it runs. The old screen never shows Nova's. */
  const HOSPITALS = [
    { id: 'TR-0031', name: 'Sunrise Physio', plan: 'Professional', site: 'sunrisephysio', day: 21, users: 6, patients: 18, act: ['Healthy', 'Sessions every day', '#2E9E6A'] },
    { id: 'TR-0029', name: 'CarePoint Clinic', plan: 'Starter', site: 'carepoint', day: 27, users: 2, patients: 3, act: ['Low activity', 'No sessions in 5 days', '#D92D20'] },
    { id: 'TR-0024', name: 'Nova Rehab Centre', plan: 'Starter', site: 'novarehab', day: 33, users: 4, patients: 12, act: null }
  ];
  const READ_ONLY = 14, WARN = 7, REMINDERS = [7, 3, 1], CONVERTED = [4, 9];
  const NOT = '#8C93AE';

  /* Where a trial is, from its length and the days that have passed. The length counts for every trial, and an extension adds to it. */
  function where(h, length, more) {
    const total = length + more, left = total - h.day, grace = left + READ_ONLY;
    const sent = REMINDERS.filter((n) => left <= n).map((n) => n + (n === 1 ? '\u00a0day' : '\u00a0days'));
    const s = left > WARN ? { st: 'on', cls: 'pl-ind', pill: 'Trial · day ' + (h.day + 1) + ' of ' + total }
      : left > 0 ? { st: 'soon', cls: 'pl-pend', pill: 'Ends in ' + left + ' days' }
        : grace > 0 ? { st: 'read', cls: 'pl-bad', pill: 'Read-only · ' + grace + ' days to convert' }
          : { st: 'off', cls: 'pl-bad', pill: 'Suspended · data kept 90 days' };
    return Object.assign(s, {
      sent: sent.length ? 'Reminders sent: ' + sent.join(', ') + ' before the end' : '',
      act: s.st === 'read' ? ['Not converted', 'View and export only', NOT] : s.st === 'off' ? ['Not converted', 'Access off', NOT] : h.act
    });
  }

  /* ---------- State ---------- */
  const start = () => ({ ready: false, scenario: 'default', status: 'ready', retrying: false, length: 30, users: 10, patients: 50, more: {}, fresh: '', later: null });
  const T = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const plan = (length, users, patients) => ({ id: length === 30 ? 'default' : length + '-' + users + '-' + patients, label: length + ' days, ' + users + ' users, ' + patients + ' patients', set: { length, users, patients } });
  const SCENARIOS = [plan(30, 10, 50), plan(14, 10, 50), plan(14, 5, 50), plan(14, 25, 50), plan(14, 25, 25), plan(14, 25, 100),
    { id: 'extended', label: 'A trial extended', set: { more: { 'TR-0029': EXTEND } } }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  const apply = (s, first) => {
    PH.bumpGen();
    Object.assign(T, start(), { ready: true, scenario: s, status: 'loading' }, PH.clone(SCENARIOS.find((x) => x.id === s).set || {}));
    if (s !== 'loading') PH.later(PH.delay(first ? 600 : 320), () => { T.status = s === 'error' ? 'error' : 'ready'; });
  };

  const TrialsScreen = {
    name: 'TrialsScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, Pick: PH.Pick, SideDrawer: PH.SideDrawer },
    template: `
<main class="page cat tri" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Trials</h1>
<crumbs :items="[['Commercial and Support'], ['Trials']]"></crumbs>
</div></div>
<span class="sr" role="status">{{ T.status === 'loading' ? 'Loading trials' : '' }}</span>

<section v-if="T.status === 'error'" class="card" aria-label="Trials"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the trials</h3><button type="button" class="b1" :disabled="T.retrying" @click="retry"><span v-if="T.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ T.retrying ? 'Trying again…' : 'Try again' }}</button></div></section>

<template v-else>
<section class="card tri-w" aria-label="Trials at a glance" :aria-busy="T.status === 'loading'">
<dl class="tri-f"><div v-for="x in figs" :key="x.l"><dt>{{ x.l }}</dt>
<template v-if="T.status === 'loading'"><dd class="tri-n"><span class="sk" style="width:44px;height:20px"></span></dd><dd class="sub-t"><span class="sk" style="width:70%;margin:4px 0"></span></dd></template>
<template v-else><dd class="tri-n">{{ x.n }}</dd><dd class="sub-t">{{ x.s }}</dd></template></div></dl>
</section>

<section class="card" aria-labelledby="tri-ph">
<div class="tri-h"><h2 id="tri-ph">Trial plan</h2></div>
<div v-if="T.status === 'loading'" class="tri-b tri-sk"><span class="sk" style="width:46%;height:44px;border-radius:10px"></span><span class="sk" style="width:64%"></span><span class="sk" style="width:52%"></span></div>
<div v-else class="tri-b tri-w">
<fieldset class="tri-c clps-in" :disabled="T.role === 'viewer'"><legend class="sr">What a trial comes with</legend>
<div v-for="c in CHOICES" :key="c.k" :class="'tri-' + c.k"><span class="lb" aria-hidden="true">{{ c.l }}</span><pick :label="c.l" :id="'tri-' + c.k" :options="c.o" v-model="T[c.k]"></pick></div></fieldset>
<dl class="tri-i"><div><dt>In a trial</dt><dd><ul class="chips"><li v-for="x in IN" :key="x">{{ x }}</li></ul></dd></div>
<div><dt>Not in a trial</dt><dd><ul class="chips tri-no"><li v-for="x in OUT" :key="x">{{ x }}</li></ul></dd></div></dl>
<ul class="tri-r" aria-label="Rules for every trial"><li v-for="x in RULES" :key="x[0]"><h3>{{ x[0] }}</h3><p>{{ x[1] }}</p></li></ul>
</div>
</section>

<section class="card tw" aria-labelledby="tri-lh">
<div class="tri-h"><h2 id="tri-lh">Trials</h2><button type="button" class="b2 sm" id="tri-see" :disabled="T.status === 'loading'" @click="open('Preview as the hospital', '', '#tri-see')">Preview as the hospital</button></div>
<table class="t tri-t" :class="{ro: T.role === 'viewer'}" aria-labelledby="tri-lh">
<thead><tr><th scope="col">Hospital</th><th scope="col">Trial</th><th scope="col">Usage</th><th scope="col">Activity</th><th v-if="T.role !== 'viewer'" scope="col"><span class="sr">Actions</span></th></tr></thead>
<tbody v-if="T.status === 'loading'" aria-busy="true"><tr v-for="n in 3" :key="n" class="skr"><th scope="row"><span class="sk" style="width:56%;height:13px"></span><span class="sk" style="width:80%;margin-top:10px"></span></th><td v-for="k in 3" :key="k"><span class="sk" style="width:66%;height:13px"></span><span class="sk" style="width:84%;margin-top:10px"></span></td><td v-if="T.role !== 'viewer'"><span class="sk" style="width:70%;height:30px;margin-left:auto;border-radius:8px"></span></td></tr></tbody>
<tbody v-else><tr v-for="r in rows" :key="r.h.id" :class="{fresh: T.fresh === r.h.id}">
<th scope="row"><b>{{ r.h.name }}</b><span class="sub-t">{{ r.h.id }} · {{ r.h.plan }}</span><span class="sub-t tri-u">{{ r.h.site }}.<wbr>positivehealth.com</span></th>
<td data-l="Trial"><span class="pl" :class="r.cls">{{ r.pill }}</span><span v-if="r.sent" class="sub-t tri-s">{{ r.sent }}</span></td>
<td data-l="Usage"><div v-for="u in r.use" :key="u.l" class="tri-m"><span>{{ u.n }} of {{ u.of }} {{ u.l }}</span><span class="bar" aria-hidden="true"><i :style="{width: u.w + '%'}"></i></span></div></td>
<td data-l="Activity"><template v-if="r.act"><span class="st"><span class="dot" :style="{background: r.act[2]}"></span>{{ r.act[0] }}</span><span class="sub-t tri-a">{{ r.act[1] }}</span></template><span v-else class="z"><span aria-hidden="true">—</span><span class="sr">Not known</span></span></td>
<td v-if="T.role !== 'viewer'"><div class="tri-x"><button type="button" class="b2 sm" :aria-label="'Extend 14 days, ' + r.h.name" @click="extend(r.h)">Extend 14 days</button>
<button type="button" class="b2 sm" :id="'cv-' + r.h.id" :aria-label="'Convert, ' + r.h.name" @click="open('Convert', r.h.name, '#cv-' + r.h.id)">Convert</button>
<button type="button" class="lnk" :id="'en-' + r.h.id" :aria-label="'End, ' + r.h.name" @click="open('End', r.h.name, '#en-' + r.h.id)">End</button></div></td>
</tr></tbody>
</table>
<span class="sr" role="status">{{ said }}</span>
</section>
</template>

<transition name="pd"><side-drawer v-if="T.later" :title="T.later.t + (T.later.who ? ', ' + T.later.who : '')" :close="close" :submit="close">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>{{ T.later.who || T.later.t }}</h3><p>Not part of this redesign yet.</p></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="close">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const rows = computed(() => HOSPITALS.map((h) => Object.assign({
        h, use: [['users', h.users, T.users], ['patients', h.patients, T.patients]].map(([l, n, of]) => ({ l, n, of, w: Math.min(100, n / of * 100) }))
      }, where(h, T.length, T.more[h.id] || 0))));
      const at = (...st) => rows.value.filter((r) => st.indexOf(r.st) > -1);
      const said = Vue.ref('');
      return {
        T, rows, said, IN, OUT, RULES,
        CHOICES: [{ k: 'length', l: 'Length', o: opts(LENGTHS, 'days') }, { k: 'users', l: 'Staff users', o: opts(USERS, 'users') }, { k: 'patients', l: 'Patients', o: opts(PATIENTS, 'patients') }],
        figs: computed(() => [
          { l: 'Active trials', n: at('on', 'soon').length, s: at('on', 'soon').map((r) => r.h.name).join(', ') || 'None' },
          { l: 'Ending within 7 days', n: at('soon').length, s: 'Reminders go out at 7, 3 and 1 days' },
          { l: 'Read-only or suspended', n: at('read', 'off').length, s: 'Converting restores full access' },
          { l: 'Converted this quarter', n: CONVERTED.join(' of '), s: Math.round(CONVERTED[0] / CONVERTED[1] * 100) + '% trial-to-paid' }
        ]),
        extend(h) {
          const set = (n) => { T.more = Object.assign({}, T.more, { [h.id]: Math.max(0, (T.more[h.id] || 0) + n) }); };
          set(EXTEND);
          T.fresh = '';
          Vue.nextTick(() => { T.fresh = h.id; said.value = h.name + ': ' + rows.value.find((r) => r.h === h).pill; });
          PH.toast(h.name + ' extended by 14 days.', 'success', { label: 'Undo', run: () => { set(-EXTEND); T.fresh = ''; } });
        },
        open: (t, who, back) => { T.later = { t, who, back }; },
        close: () => { const b = T.later && T.later.back; T.later = null; PH.catFocus(b); },
        retry: () => { T.retrying = true; PH.later(PH.delay(900), () => { Object.assign(T, { retrying: false, status: 'ready', scenario: 'default' }); PH.catUrl(''); }); }
      };
    }
  };

  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="T.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ T })
  };

  PH.defineFlow({
    id: 'trials', menu: 'trials', path: 'trials',
    screens: { TrialsScreen },
    title: () => 'Trials',
    parse: () => ({ step: 'list' }),
    screen: () => 'TrialsScreen',
    key: () => 'trials',
    roleName: () => (T.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r) { const ok = SCENARIOS.some((x) => x.id === r.s); T.later = null; if (!T.ready || ok) apply(ok ? r.s : 'default', true); },
    scenarios: () => SCENARIOS,
    scenario: () => T.scenario,
    setScenario(s) { apply(s); PH.catUrl(s === 'default' ? '' : s); },
    restart() { apply(T.scenario); },
    reset() { Object.assign(T, start(), { role: 'admin' }); },
    proto: { name: 'Trials', items: [{ id: 'trials', label: 'Trials', hash: () => '#/trials', match: (r) => r.name === 'trials' }] },
    Controls
  });
})();
