/* Apps and Channels, under Products: the patient and clinician apps each provider uses, and what is happening with them.
   Five pages, one for each tab of the old app. Everything they say comes from its screens; the patient's name is made up. */
(function () {
  const { computed } = Vue;

  /* ---------- What the pages show ---------- */
  const PAGES = [
    { id: 'tenants', l: 'Tenants', n: 4, nl: 'providers' }, { id: 'branded-requests', l: 'Branded requests', n: 0, nl: 'requests' },
    { id: 'releases', l: 'Releases' }, { id: 'operations', l: 'Operations' }, { id: 'hospital-overrides', l: 'Hospital overrides' }
  ];
  const TENANTS = [
    { l: 'KD Hospitals', patient: 'PositiveHealth Patient', brand: 'Co-branded', staff: 'PositiveHealth Clinician', note: '4 to check' },
    { l: 'Metro Physio Clinics', patient: 'PositiveHealth Patient + mobile web', brand: 'Co-branded', staff: 'PositiveHealth Clinician' },
    { l: 'Heart Institute', patient: 'Mobile web only', brand: 'Co-branded', staff: 'PositiveHealth Clinician' },
    { l: 'Clinic Network', patient: 'PositiveHealth Patient', brand: 'PositiveHealth', staff: 'PositiveHealth Clinician' }
  ];
  /* t: what it is. s: what that means for now. end: the part of the app it belongs to, where the old screen names one, or what has been done about it. */
  const CHECKS = [
    { t: 'Anil Verma’s home programme isn’t published by his therapist yet', s: 'He sees “not shared yet”', end: 'Patient features' },
    { t: 'Home programme: Gujarati version is waiting for review', s: 'English is shown until approved', end: 'Patient features' },
    { t: 'Experience survey has no approved Hindi version', s: 'Hindi readers see English', end: 'Patient features' },
    { t: 'Offline session drafts need Clinician app 3.2', s: '58% of KD staff have updated so far' }
  ];
  const ISSUES = [
    { t: 'Clinician 3.1 users can’t save offline drafts', s: '42% of KD staff', end: 'Prompted to update' },
    { t: '1 reminder bounced', s: 'Invalid number', end: 'Front desk told' }
  ];
  const APPS = [
    { l: 'PositiveHealth Patient', profile: 'Shared', ver: '4.2', at: 70, by: '70%', fits: 'Supports all KD patient features' },
    { l: 'PositiveHealth Clinician', profile: 'Shared', ver: '3.2', at: 58, by: '58% updated', fits: 'Offline drafts need 3.2' },
    { l: 'KD Hospital', profile: 'KD-branded patient', ver: '', at: 0, fits: 'Same product as 4.2, KD profile' }
  ];
  const UPDATES = [
    { l: 'Configuration', t: 'Services, owners, languages, permitted features', live: true, how: 'Live on publish', s: 'No app update' },
    { l: 'Content and branding', t: 'Text, images, colours, logo inside the app', live: true, how: 'Live on publish', s: 'Icon and store name need a release' },
    { l: 'Native capability', t: 'New device features, e.g. offline drafts', live: false, how: 'Needs a new app build', s: 'And a store release' }
  ];
  const FIGS = [['Patient-app requests', 0], ['Questionnaires answered', 0], ['App payments', 0], ['Active carers', 1], ['Home programmes published', 0]];
  const LIMITS = [
    { id: 'edit', l: 'Editable by hospital', i: '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19zM14.5 6l3.5 3.5"/>', items: ['Patient distribution and branding', 'Patient features and request owners', 'Clinician roles and capabilities in plan'] },
    { id: 'ask', l: 'Platform approval required', i: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>', items: ['Hospital-branded app', 'Capabilities outside the plan'] },
    { id: 'lock', l: 'Platform controlled', i: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2"/>', items: ['Shared app name, icon and store listing', 'Sign-in service and security policy'] }
  ];

  /* ---------- State ---------- */
  const start = () => ({ page: 'tenants', scenario: 'default', status: 'ready', retrying: false });
  const A = Vue.reactive(Object.assign({ run: 0 }, start()));
  const pageOf = (id) => PAGES.find((x) => x.id === id);
  const href = (id) => '#/apps' + (id === 'tenants' ? '' : '/' + id);
  const apply = (s) => { PH.bumpGen(); Object.assign(A, start(), { page: A.page, run: A.run + 1, scenario: s, status: s === 'default' ? 'ready' : s }); };

  /* ---------- Parts ---------- */
  /* Things to look at, one under another. The same list on Tenants and Operations. */
  const Points = {
    props: { rows: Array, by: String, done: Boolean }, components: { Icon: PH.Icon },
    template: `<ul class="ap-l" :aria-labelledby="by"><li v-for="x in rows" :key="x.t"><span class="ap-i"><icon n="alert" :size="18"></icon><span class="sr">{{ done ? 'Issue' : 'Check' }}</span></span>
<span class="ap-x"><b>{{ x.t }}</b><span class="sub-t">{{ x.s }}</span></span>
<span v-if="done" class="ap-d"><icon n="checkC"></icon>{{ x.end }}</span><span v-else-if="x.end" class="tag">{{ x.end }}</span></li></ul>`
  };

  const AppsScreen = {
    name: 'AppsScreen',
    components: { Icon: PH.Icon, SideNav: PH.SideNav, Crumbs: PH.Crumbs, Points },
    template: `
<main class="page cat ap" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Apps and Channels</h1>
<crumbs :items="trail"></crumbs>
<p class="lead">Shared and branded apps are built from the same product.</p>
</div></div>
<section class="card split-c" aria-label="Apps and Channels">
<div class="split">
<div class="ap-m"><div class="ap-mh"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18h2" /></svg>One mobile foundation</div>
<side-nav label="Apps and Channels pages" :groups="[{items: PAGES}]" :at="A.page" @go="go"></side-nav></div>
<div class="split-m pad" :key="A.page + A.status">
<div class="hb"><h2>{{ P.l }}</h2></div>

<div v-if="A.status === 'loading'" aria-busy="true"><span class="sr" role="status">Loading {{ P.l }}</span><span class="sk" style="width:180px;height:14px;margin:7px 0 19px"></span><div class="ap-sk"><div v-for="n in 4" :key="n"><span class="sk" :style="{width: 74 - n * 6 + '%'}"></span><span class="sk" :style="{width: 40 + n * 7 + '%'}"></span><span class="sk" style="width:60%"></span></div></div></div>
<div v-else-if="A.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load {{ P.l }}</h3><button type="button" class="b1" :disabled="A.retrying" @click="retry"><span v-if="A.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ A.retrying ? 'Trying again…' : 'Try again' }}</button></div>

<template v-else-if="A.page === 'tenants'">
<section class="blk" aria-labelledby="tn-h"><div class="blk-h"><h3 id="tn-h">Tenant app configuration</h3></div>
<div class="tw"><table class="t dt pt ap-t ap-tn" aria-labelledby="tn-h"><thead><tr><th scope="col">Provider</th><th scope="col">Patient app</th><th scope="col">Branding</th><th scope="col">Clinician app</th><th scope="col">Readiness</th></tr></thead><tbody>
<tr v-for="x in TENANTS" :key="x.l"><th scope="row"><b>{{ x.l }}</b></th><td data-l="Patient app">{{ x.patient }}</td><td data-l="Branding">{{ x.brand }}</td><td data-l="Clinician app">{{ x.staff }}</td>
<td data-l="Readiness"><span class="st"><span class="dot" style="background:#2E9E6A"></span>Ready</span><span v-if="x.note" class="sub-t ap-in">{{ x.note }}</span></td></tr></tbody></table></div></section>
<section class="blk" aria-labelledby="ck-h"><div class="blk-h"><h3 id="ck-h">KD Hospitals, before going live</h3><span class="by">4 to check, nothing blocking</span></div><points :rows="CHECKS" by="ck-h"></points></section>
</template>

<div v-else-if="A.page === 'branded-requests'" class="state" data-fx><span class="state-ic"><icon n="inbox" :size="22"></icon></span><h3>No branded-app requests</h3><p>Hospitals request one from <b>Apps and channels › Publishing</b>.</p></div>

<template v-else-if="A.page === 'releases'">
<section class="blk" aria-labelledby="av-h"><div class="blk-h"><h3 id="av-h">App versions</h3><span class="by">KD configuration v3</span></div>
<div class="tw"><table class="t dt pt ap-t ap-av" aria-labelledby="av-h"><thead><tr><th scope="col">App</th><th scope="col">Profile</th><th scope="col">Version</th><th scope="col">Rollout</th><th scope="col">Compatibility</th></tr></thead><tbody>
<tr v-for="x in APPS" :key="x.l"><th scope="row"><b>{{ x.l }}</b></th><td data-l="Profile">{{ x.profile }}</td><td data-l="Version" :class="{z: !x.ver}">{{ x.ver || 'Not built' }}</td>
<td data-l="Rollout"><template v-if="x.at"><span class="st"><span class="dot" style="background:#4650C6"></span>Rolling out</span><span class="ap-r"><span class="bar" aria-hidden="true"><i :style="{width: x.at + '%'}"></i></span>{{ x.by }}</span></template><span v-else class="st ap-no"><span class="dot" style="background:#8C93AE"></span>Not requested</span></td>
<td data-l="Compatibility">{{ x.fits }}</td></tr></tbody></table></div>
<p class="sub-t">Every app, shared or branded, is built from the same product. No forks.</p></section>
<section class="blk" aria-labelledby="up-h"><div class="blk-h"><h3 id="up-h">What needs an app update</h3></div>
<div class="tw"><table class="t dt pt ap-t ap-up" aria-labelledby="up-h"><thead><tr><th scope="col">Change</th><th scope="col">Covers</th><th scope="col">How it goes live</th></tr></thead><tbody>
<tr v-for="x in UPDATES" :key="x.l"><th scope="row"><b>{{ x.l }}</b></th><td data-l="Covers">{{ x.t }}</td><td data-l="How it goes live"><span class="st"><span class="dot" :style="{background: x.live ? '#2E9E6A' : '#D08700'}"></span>{{ x.how }}</span><span class="sub-t ap-in">{{ x.s }}</span></td></tr></tbody></table></div></section>
</template>

<template v-else-if="A.page === 'operations'">
<section class="blk" aria-labelledby="ac-h"><div class="blk-h"><h3 id="ac-h">Activity</h3><span class="by">Counted from recorded activity</span></div>
<dl class="figs ap-f"><div v-for="x in FIGS" :key="x[0]" :class="{none: !x[1]}"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section class="blk" aria-labelledby="is-h"><div class="blk-h"><h3 id="is-h">Operational issues</h3></div><points :rows="ISSUES" by="is-h" done></points></section>
</template>

<section v-else class="blk" aria-labelledby="ho-h"><div class="blk-h"><h3 id="ho-h">What hospitals may change</h3></div>
<div class="ap-g"><section v-for="g in LIMITS" :key="g.id" class="ap-c" :aria-labelledby="'ho-' + g.id"><div class="ap-ch"><span class="tile-i"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="g.i"></svg></span><h4 :id="'ho-' + g.id">{{ g.l }}</h4></div><ul><li v-for="x in g.items" :key="x">{{ x }}</li></ul></section></div></section>
</div>
</div>
</section>
</main>`,
    setup() {
      const P = computed(() => pageOf(A.page));
      return {
        A, P, PAGES, TENANTS, CHECKS, ISSUES, APPS, UPDATES, FIGS, LIMITS,
        trail: computed(() => [['Products']].concat(A.page === 'tenants' ? [['Apps and Channels']] : [['Apps and Channels', '#/apps'], [P.value.l]])),
        go: (id) => PH.go(href(id)),
        retry: () => { A.retrying = true; PH.later(PH.delay(900), () => { Object.assign(A, { retrying: false, status: 'ready', scenario: 'default' }); PH.catUrl(''); }); }
      };
    }
  };

  /* ---------- Hook into the app ---------- */
  const scenarios = (r) => [{ id: 'default', label: r.page === 'branded-requests' ? 'No requests' : pageOf(r.page).l }, { id: 'loading', label: 'Loading' }, { id: 'error', label: 'Couldn’t load' }];
  PH.defineFlow({
    id: 'apps', menu: 'apps-and-channels', path: 'apps',
    screens: { AppsScreen },
    title: (r) => (r.page === 'tenants' ? '' : pageOf(r.page).l + ' · ') + 'Apps and Channels',
    parse: (p) => ({ step: 'page', page: pageOf(p[1]) ? p[1] : 'tenants' }),
    screen: () => 'AppsScreen',
    key: () => 'apps' + A.run,
    enter(r, entered) {
      const was = A.page, ok = scenarios(r).some((x) => x.id === r.s);
      A.page = r.page;
      if (ok) apply(r.s); else if (entered || was !== r.page) Object.assign(A, start(), { page: r.page });
      if (was !== r.page) window.scrollTo(0, 0);
    },
    scenarios,
    scenario: () => A.scenario,
    setScenario(s) { apply(s); PH.catUrl(s === 'default' ? '' : s); },
    restart() { apply(A.scenario); },
    reset() { Object.assign(A, start()); },
    proto: { name: 'Apps and Channels', items: PAGES.map((x) => ({ id: 'app-' + x.id, label: x.l, hash: () => href(x.id), match: (r) => r.name === 'apps' && r.page === x.id })) },
    Controls: { render: () => null }
  });
})();
