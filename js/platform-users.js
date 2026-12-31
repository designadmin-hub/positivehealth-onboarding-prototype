/* Platform Users and Roles, under Identity and Security: who works on the platform, and what each role may see and change.
   Everything the pages say comes from the old app's screens. */
(function () {
  const { computed } = Vue;
  const DOMAIN = '@positivehealth.example';

  /* ---------- What the old screens say ---------- */
  const ROLES = [
    { id: 'super', l: 'Super Admin', h: 'Super Admins', about: 'Everything, with a second Super Admin for major actions', lock: true },
    { id: 'onboarding', l: 'Onboarding', about: 'Providers, onboarding steps 1, 2 and 6, go-live' },
    { id: 'solutions', l: 'Solutions', about: 'Modules step, catalogue, module configuration' },
    { id: 'finance', l: 'Finance', about: 'Plan and billing step, plans, platform billing' },
    { id: 'compliance', l: 'Compliance', about: 'KYC step, documents, audit logs, consent' },
    { id: 'support', l: 'Support', about: 'Support access, helpdesk, provider read-only' },
    { id: 'readonly', l: 'Read-only', about: 'Sees everything, changes nothing' }
  ];
  /* Name, email before the @, role, status, MFA, last sign-in, here now */
  const USERS = [
    ['Jeeva Kumar', 'jeeva.kumar', 'super', 'active', 'on', 'Today, 09:11', 1], ['Harish Nambiar', 'harish.nambiar', 'super', 'active', 'on', 'Today, 08:40', 1], ['Meera Iyer', 'meera.iyer', 'super', 'waiting', 'unset', '', 0],
    ['Meghna Pillai', 'meghna.pillai', 'onboarding', 'active', 'on', 'Today, 08:15', 1], ['Ishaan Gupta', 'ishaan.gupta', 'onboarding', 'active', 'on', 'Yesterday, 19:12', 0],
    ['Vikram Sethi', 'vikram.sethi', 'solutions', 'active', 'on', 'Today, 12:30', 1], ['Tanvi Rao', 'tanvi.rao', 'solutions', 'active', 'on', 'Thu 12 Nov 2026', 0],
    ['Kavya Iyer', 'kavya.iyer', 'finance', 'active', 'on', 'Today, 08:02', 1], ['Sameer Khan', 'sameer.khan', 'finance', 'active', 'off', 'Wed 11 Nov 2026', 0],
    ['Arjun Mehta', 'arjun.mehta', 'compliance', 'active', 'on', 'Today, 11:48', 1], ['Leena D’Souza', 'leena.dsouza', 'compliance', 'invited', 'unset', '', 0]
  ].map((u) => ({ name: u[0], email: u[1], role: u[2], st: u[3], mfa: u[4], last: u[5], here: !!u[6] }));
  const STATUS = { active: ['Active', '#2E9E6A'], waiting: ['Waiting for approval', '#C27803'], invited: ['Invited', '#4650C6'], suspended: ['Suspended', '#B42318'] };
  const MFA = { on: ['On', '<path d="M9 12l2.2 2.2L15.2 10"/>'], off: ['Off', '<path d="M9.8 9.8l4.4 4.4M14.2 9.8l-4.4 4.4"/>'], unset: ['Not set', '<path d="M9.5 12h5"/>'] };
  const FILTERS = [
    { id: 'all', l: 'All', none: 'No users', is: () => true }, { id: 'active', l: 'Active', none: 'No active users', is: (u) => u.st === 'active' },
    { id: 'pending', l: 'Pending', none: 'No pending users', is: (u) => u.st === 'waiting' || u.st === 'invited' }, { id: 'suspended', l: 'Suspended', none: 'No suspended users', is: (u) => u.st === 'suspended' },
    { id: 'mfa', l: 'MFA off', none: 'No users with MFA off', is: (u) => u.mfa === 'off' }
  ];
  /* What each role may do, in the order of ROLES without Super Admin, which can edit everything. E is Edit, V is View, - is no access.
     A ! in front means nobody can change the row. */
  const ACCESS = [
    ['Overview', ['Platform dashboard|VVVVVV', 'Approvals|EEEE-V']],
    ['Healthcare providers', ['Providers|EVVVVV', 'Onboard provider|EVVV-V', 'Hospital administrators|EV-VVV', 'Domains and deployments|-----V', 'Go-live Checklist|EVVVVV', 'Provider Documents|V-VE-V', 'Offboard Provider|V-EE-V']],
    ['Products', ['Module catalogue|VE--VV', 'Module entitlements|VEV-VV', 'Apps and channels|-----V', 'Feature flags|-E--VV', 'Masters and terminology|VE-VVV', 'Releases and rollouts|VE--VV', 'Module Configuration|VE--VV', 'Publish module configuration|-E---V']],
    ['Insights', ['Usage and adoption|VVV-VV', 'Benchmarks|VVV--V']],
    ['Compliance and consent', ['ABDM registries|EV-E-V', 'Consent and privacy|V--E-V', 'Retention and backups|---E-V']],
    ['Artificial intelligence', ['AI governance|-E-E-V']],
    ['Identity and security', ['!Platform users and roles|-----V', 'SSO configuration|VE-VVV', 'Audit logs|VVVEVV', 'API keys and webhooks|-E-V--', 'Emergency access log|---EV-']],
    ['Integrations and operations', ['Integrations|VE--VV', 'Notification templates|VE--VV', 'System health|VV--VV']],
    ['Commercial and support', ['Plans and pricing|-----V', 'Orders and quotes|-----V', 'Trials|-----V', 'Subscriptions|V-E--V', 'Renewals|-----V', 'Platform billing|--E--V', 'Support access|---VE-', 'Helpdesk and SLAs|VV--EV', 'Knowledge base|VE--EV', 'Publish plan catalogue|-VE--V', 'View invoices|VVEV-V', 'Change contract pricing|-----V', 'Issue invoices|--E--V', 'Verify offline payments|--E--V', 'Approve credits or refunds|-----V', 'Change subscription status|-----V']],
    ['Partners', ['Partners and resellers|V-E--V', 'Demo environments|EE--VV']],
    ['Settings', ['!Platform settings|-----V']]
  ].map((g) => ({ h: g[0], items: g[1].map((x) => { const lock = x[0] === '!', p = x.slice(lock ? 1 : 0).split('|'); return { l: p[0], lock, v: 'E' + p[1] }; }) }));
  const AREAS = ACCESS.reduce((a, g) => a.concat(g.items), []);
  const WORD = { E: 'Edit', V: 'View', '-': 'No access' }, NEXT = { '-': 'V', V: 'E', E: '-' };

  /* ---------- State ---------- */
  /* access holds what was saved here, draft what is changed and not saved yet, both by area and role.
     col and row are the access last worked on. On a narrow screen col is also the role on show. */
  const start = () => ({ ready: false, scenario: 'default', page: 'users', status: 'ready', retrying: false, q: '', f: 'all', users: USERS.map((u) => Object.assign({}, u)), access: {}, draft: {}, saving: false, col: 'onboarding', row: AREAS[0].l, inv: null, ask: false, later: '', fresh: '' });
  const U = PH.store.usr = Vue.reactive(Object.assign({ role: 'admin' }, start()));
  const PAGES = { users: 'Users', roles: 'Roles' };
  const SCENARIOS = {
    users: [['default', 'Eleven users'], ['invite', 'Inviting a user'], ['missing', 'Inviting, details missing'], ['sent', 'Invite sent'], ['nomatch', 'Search finds nothing'], ['none', 'No suspended users'], ['loading', 'Loading'], ['error', 'Couldn’t load']],
    roles: [['default', 'Seven roles'], ['change', 'A change not saved'], ['nomatch', 'Search finds nothing'], ['loading', 'Loading'], ['error', 'Couldn’t load']]
  };
  const scenariosOf = (page) => SCENARIOS[page].map((x) => ({ id: x[0], label: x[1] }));
  const blank = () => ({ f: '', m: '', l: '', email: '', role: '', tried: false, busy: false });
  const SANA = { f: 'Sana', l: 'Qureshi', email: 'sana.qureshi', role: 'support' };
  const setUrl = (s) => { history.replaceState(null, '', location.hash.split('?')[0] + (s && s !== 'default' ? '?s=' + s : '')); PH.store.route.s = s && s !== 'default' ? s : null; U.scenario = s || 'default'; };
  /* Someone new shows at the end of their role. A second Super Admin approves a new one, as the old list shows. */
  const add = (d) => { const name = [d.f, d.m, d.l].map((x) => (x || '').trim()).filter(Boolean).join(' '); U.users = U.users.concat({ name, email: d.email.trim().toLowerCase(), role: d.role, st: d.role === 'super' ? 'waiting' : 'invited', mfa: 'unset', last: '', here: false }); U.fresh = d.email.trim().toLowerCase(); return name; };
  const apply = (page, s, first) => {
    PH.bumpGen();
    Object.assign(U, start(), { ready: true, page, scenario: s, status: 'loading' });
    if (s === 'nomatch') U.q = page === 'users' ? 'Rohan' : 'Payroll';
    if (s === 'none') U.f = 'suspended';
    if (s === 'sent') add(SANA);
    if (s === 'change') Object.assign(U, { draft: { 'Approvals|support': 'E' }, row: 'Approvals', col: 'support' });
    if (s === 'loading') return;
    PH.later(PH.delay(first ? 600 : 320), () => {
      U.status = s === 'error' ? 'error' : 'ready';
      if (s === 'invite') U.inv = Object.assign(blank(), SANA);
      if (s === 'missing') U.inv = Object.assign(blank(), { f: 'Sana', email: 'kavya.iyer', tried: true });
    });
  };

  const words = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = (text, w) => { const s = text.toLowerCase(); return w.every((x) => s.indexOf(x) > -1); };
  const Hit = {
    props: { t: String, w: Array },
    render() {
      if (!this.w.length) return this.t;
      const re = new RegExp('(' + this.w.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return this.t.split(re).map((x, n) => (n % 2 ? Vue.h('mark', x) : x));
    }
  };
  const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
  const LOCK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>';

  /* ---------- The page ---------- */
  const PlatformUsersScreen = {
    name: 'PlatformUsersScreen',
    components: { Icon: PH.Icon, Crumbs: PH.Crumbs, InfoTip: PH.InfoTip, SideDrawer: PH.SideDrawer, Hit },
    template: `
<main class="page cat us" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">Platform Users and Roles</h1>
<crumbs :items="[['Identity and Security'], ['Platform Users and Roles']]"></crumbs>
</div></div>
<section class="card split-c" :aria-label="PAGES[U.page]">
<div class="tbar us-top">
<nav class="us-tabs" aria-label="Users and roles">
<a href="#/platform-users" :aria-current="U.page === 'users' ? 'page' : null"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2" /></svg>Users <span class="fb-n">{{ U.users.length }}</span></a>
<a href="#/platform-users/roles" :aria-current="U.page === 'roles' ? 'page' : null"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 9v3.5" /><circle cx="12" cy="9.5" r="1.2" /></svg>Roles <span class="fb-n">{{ ROLES.length }}</span></a>
</nav>
<div v-if="can" class="us-act"><button v-if="U.page === 'roles'" type="button" class="b2" id="us-new" :disabled="U.status !== 'ready'" @click="openLater('New role', '#us-new')"><icon n="plus"></icon>New role</button><button type="button" class="b1" id="us-inv" :disabled="U.status !== 'ready'" @click="invite"><icon n="plus"></icon>Invite</button></div>
</div>
<div v-if="U.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the {{ U.page }}</h3><button type="button" class="b1" :disabled="U.retrying" @click="retry"><span v-if="U.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ U.retrying ? 'Trying again…' : 'Try again' }}</button></div>

<div v-else :key="U.page" class="us-m">
<div class="us-s">
<div v-if="U.page === 'users'" class="tabs" role="group" aria-label="Status"><button v-for="f in filters" :key="f.id" type="button" class="fb" :aria-pressed="U.f === f.id ? 'true' : 'false'" :disabled="busy" @click="U.f = f.id">{{ f.l }} <span class="fb-n">{{ busy ? '' : f.n }}</span></button></div>
<div v-else class="us-k"><span><i class="us-a e" aria-hidden="true"></i>Edit</span><span><i class="us-a v" aria-hidden="true"></i>View</span><span><i class="us-a n" aria-hidden="true">—</i>No access</span><info-tip v-if="can" about="changing access" text="Press an access to change it: no access, then View, then Edit. The ones with a lock can’t be changed."></info-tip></div>
<label class="us-pick" v-if="U.page === 'roles'"><span>Role</span><select class="sel" v-model="U.col" :disabled="busy"><option v-for="r in ROLES" :key="r.id" :value="r.id">{{ r.l }}</option></select></label>
<label class="search"><icon n="search"></icon><span class="sr">{{ ph }}</span><input type="search" v-model="U.q" :placeholder="ph" :disabled="busy" @keydown.esc="U.q = ''"><button v-if="U.q" type="button" class="clr" aria-label="Clear search" @click="clear"><icon n="x" :size="14"></icon></button></label>
</div>
<div v-if="!busy && !groups.length" class="state" data-fx><span class="state-ic"><icon :n="w.length ? 'searchX' : 'inbox'" :size="22"></icon></span><h3>{{ none }}</h3><button type="button" class="b2" @click="clear">{{ w.length ? 'Clear search' : 'Show all' }}</button></div>

<div v-else-if="U.page === 'users'" class="tw"><table class="t us-t" aria-label="Users">
<thead><tr><th v-for="h in ['User', 'Role', 'Status', 'MFA', 'Last sign-in']" :key="h" scope="col">{{ h }}</th><th v-if="can" scope="col"><span class="sr">More</span></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="k in 7" :key="k" class="skr"><th scope="row"><div class="us-u"><span class="sk us-av"></span><div><span class="sk" style="width:130px;height:13px"></span><span class="sk" style="width:190px;max-width:100%;margin-top:9px"></span></div></div></th><td v-for="c in 4" :key="c"><span class="sk" :style="{width: 78 - c * 7 + '%'}"></span></td><td v-if="can"></td></tr></tbody>
<template v-else><tbody v-for="g in groups" :key="g.id">
<tr class="gh"><th :colspan="can ? 6 : 5" scope="rowgroup">{{ g.h || g.l }} <span class="fb-n">{{ g.items.length }}</span></th></tr>
<tr v-for="u in g.items" :key="u.email" :class="{fresh: u.email === U.fresh}">
<th scope="row"><div class="us-u"><span class="us-av" aria-hidden="true">{{ initials(u.name) }}<i v-if="u.here"></i></span><div><b><hit :t="u.name" :w="w"></hit></b><span class="sub-t"><hit :t="u.email" :w="w"></hit><wbr><hit :t="DOMAIN" :w="w"></hit></span></div></div></th>
<td data-l="Role"><hit :t="g.l" :w="w"></hit></td>
<td data-l="Status"><span class="st"><span class="dot" :style="{background: STATUS[u.st][1]}"></span>{{ STATUS[u.st][0] }}</span></td>
<td data-l="MFA"><span class="us-mfa" :class="u.mfa"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><g v-html="MFA[u.mfa][1]"></g></svg>{{ MFA[u.mfa][0] }}</span></td>
<td data-l="Last sign-in" :class="{z: !u.last}">{{ u.last || '—' }}</td>
<td v-if="can" class="us-mo"><button type="button" class="pib" :id="'mo-' + u.email.replace(/\\./g, '-')" :aria-label="'More for ' + u.name" title="More" @click="openLater(u.name, '#mo-' + u.email.replace(/\\./g, '-'))"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg></button></td>
</tr></tbody></template>
</table></div>

<div v-else class="tw"><table class="t us-r" role="grid" aria-label="Access by role" @keydown="move">
<thead><tr><th scope="col">Access area</th><th v-for="r in roles" :key="r.id" scope="col" :class="{now: r.id === U.col}"><b>{{ r.l }}</b><span class="us-avs" aria-hidden="true"><span v-for="u in r.who.slice(0, 4)" :key="u.email" :title="u.name">{{ initials(u.name) }}</span></span><span class="sub-t">{{ many(r.who.length, 'member') }}</span></th></tr></thead>
<tbody v-if="busy" aria-busy="true"><tr v-for="k in 9" :key="k" class="skr"><th scope="row"><span class="sk" :style="{width: 82 - k * 5 + '%', height: '13px'}"></span></th><td v-for="r in ROLES" :key="r.id" :class="{now: r.id === U.col}"><span class="sk us-sk"></span></td></tr></tbody>
<template v-else><tbody v-for="(g, i) in groups" :key="g.h">
<tr class="gh"><th scope="rowgroup"><hit :t="g.h" :w="w"></hit></th><td v-for="r in ROLES" :key="r.id" aria-hidden="true" :class="{now: r.id === U.col}">{{ i ? r.l : '' }}</td></tr>
<tr v-for="a in g.items" :key="a.l"><th scope="row"><hit :t="a.l" :w="w"></hit></th>
<td v-for="(r, c) in ROLES" :key="r.id" :class="{now: r.id === U.col}"><button v-if="can && !a.lock && !r.lock" type="button" class="us-a" :class="[KIND[val(a, c)], {ch: changed(a, r)}]" :data-a="a.l" :data-r="r.id" :tabindex="stop === a.l && r.id === col ? 0 : -1" :aria-label="a.l + ', ' + r.l + ': ' + WORD[val(a, c)] + (changed(a, r) ? ', not saved' : '')" :disabled="U.saving" @focus="U.row = a.l; U.col = r.id" @click="turn(a, r, c)">{{ val(a, c) === '-' ? '—' : WORD[val(a, c)] }}</button>
<span v-else class="us-a" :class="[KIND[val(a, c)], {lk: a.lock || r.lock}]"><template v-if="can && (a.lock || r.lock)">${LOCK}</template><template v-if="val(a, c) !== '-'">{{ WORD[val(a, c)] }}</template><template v-else><span aria-hidden="true">—</span><span class="sr">No access</span></template><span v-if="can" class="sr">, locked</span></span></td></tr>
</tbody></template>
</table></div>
<span class="sr" role="status">{{ busy ? 'Loading ' + U.page : w.length ? found : '' }}</span>
</div>
</section>
<transition name="fade"><div v-if="U.page === 'roles' && nCh && U.status === 'ready' && can" class="card sbar us-b">
<span class="st" role="status"><span class="dot" style="background:#C27803"></span>{{ many(nCh, 'change') }} not saved</span>
<div class="us-ba"><button type="button" class="b2" :disabled="U.saving" @click="discard">Discard</button><button type="button" class="b1" :disabled="U.saving" @click="save"><span v-if="U.saving" class="spin"></span>{{ U.saving ? 'Saving…' : 'Save access' }}</button></div>
</div></transition>

<transition name="pd"><side-drawer v-if="D" class="wide us-d" title="Invite user" :close="close" :submit="send">
<div role="group" aria-labelledby="us-nl"><span class="lb" id="us-nl">Name</span><div class="nm3">
<div><input class="f" id="us-f" autocomplete="off" aria-label="First name" placeholder="First name" :class="{bad: errs.f}" :aria-invalid="errs.f ? 'true' : null" :aria-describedby="errs.f ? 'us-fe' : null" v-model="D.f"><div v-if="errs.f" class="ferr" id="us-fe" data-fx>{{ errs.f }}</div></div>
<div><input class="f" id="us-mi" autocomplete="off" aria-label="Middle name" placeholder="Middle name" v-model="D.m"></div>
<div><input class="f" id="us-l" autocomplete="off" aria-label="Last name" placeholder="Last name" :class="{bad: errs.l}" :aria-invalid="errs.l ? 'true' : null" :aria-describedby="errs.l ? 'us-le' : null" v-model="D.l"><div v-if="errs.l" class="ferr" id="us-le" data-fx>{{ errs.l }}</div></div></div></div>
<div><label class="lb" for="us-e">Work email</label><div class="us-e wf" :class="{bad: errs.email}"><input id="us-e" autocomplete="off" autocapitalize="off" spellcheck="false" :aria-invalid="errs.email ? 'true' : null" :aria-describedby="'us-dom' + (errs.email ? ' us-ee' : '')" :value="D.email" @input="email"><span id="us-dom">{{ DOMAIN }}</span></div><div v-if="errs.email" class="ferr" id="us-ee" data-fx>{{ errs.email }}</div></div>
<fieldset class="cks us-ros" :aria-describedby="errs.role ? 'us-re' : null"><legend class="lb">Role</legend>
<label v-for="r in ROLES" :key="r.id" class="ob"><input type="radio" name="us-role" :value="r.id" v-model="D.role"><b>{{ r.l }}</b><span>{{ r.about }}</span></label>
<div v-if="errs.role" class="ferr" id="us-re" data-fx>{{ errs.role }}</div></fieldset>
<p v-if="D.role" class="note us-n"><icon n="info"></icon><span>{{ next }}</span></p>
<template #foot><template v-if="U.ask"><b role="alert">Discard these details?</b><span class="pd-acts"><button type="button" class="b2" id="us-keep" @click="U.ask = false">Keep editing</button><button type="button" class="b1 bad" @click="shut">Discard</button></span></template>
<template v-else><button type="button" class="lnk" @click="close">Cancel</button><button type="submit" class="b1" :disabled="D.busy"><span v-if="D.busy" class="spin"></span>{{ D.busy ? 'Sending…' : 'Send invite' }}</button></template></template>
</side-drawer></transition>
<transition name="pd"><side-drawer v-if="U.later" :title="U.later" :close="shut" :submit="shut">
<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>Not part of this redesign yet</h3></div>
<template #foot><button type="button" class="b2" style="margin-left:auto" @click="shut">Close</button></template>
</side-drawer></transition>
</main>`,
    setup() {
      const w = computed(() => words(U.q)), busy = computed(() => U.status === 'loading'), can = computed(() => U.role !== 'viewer'), D = computed(() => U.inv);
      const key = (a, r) => a.l + '|' + r.id;
      const saved = (a, c) => U.access[key(a, ROLES[c])] || a.v[c], val = (a, c) => U.draft[key(a, ROLES[c])] || saved(a, c);
      const groups = computed(() => {
        const g = U.page === 'roles'
          ? ACCESS.map((x) => ({ h: x.h, items: x.items.filter((a) => hits(x.h + ' ' + a.l, w.value)) }))
          : ROLES.map((r) => Object.assign({}, r, { items: U.users.filter((u) => u.role === r.id && FILTERS.find((f) => f.id === U.f).is(u) && hits([u.name, u.email + DOMAIN, r.l].join(' '), w.value)) }));
        return g.filter((x) => x.items.length);
      });
      const n = computed(() => groups.value.reduce((k, g) => k + g.items.length, 0));
      /* The table is one stop for the Tab key, and the arrow keys move inside it */
      const col = computed(() => (U.col === 'super' ? 'onboarding' : U.col));
      const stop = computed(() => { const all = groups.value.reduce((a, g) => a.concat(g.items), []).filter((a) => !a.lock); return (all.find((a) => a.l === U.row) || all[0] || {}).l; });
      const move = (e) => {
        const at = e.target.closest('.us-a[data-a]'), by = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0], Home: [0, -9], End: [0, 9] }[e.key];
        if (!at || !by || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        const all = [...e.currentTarget.querySelectorAll('.us-a[data-a]')].filter((x) => x.offsetParent), line = by[0] ? all.filter((x) => x.dataset.r === at.dataset.r) : all.filter((x) => x.dataset.a === at.dataset.a);
        const to = line[Math.max(0, Math.min(line.length - 1, line.indexOf(at) + by[0] + by[1]))];
        if (to) { to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'nearest' }); }
      };
      const errs = computed(() => {
        const d = U.inv, e = {};
        if (!d || !d.tried) return e;
        const m = d.email.trim().toLowerCase();
        if (!d.f.trim()) e.f = 'Enter the first name';
        if (!d.l.trim()) e.l = 'Enter the last name';
        if (!m) e.email = 'Enter the work email';
        else if (!/^[a-z0-9]+([._-][a-z0-9]+)*$/.test(m)) e.email = 'Use letters, numbers, dots and hyphens';
        else if (U.users.some((u) => u.email === m)) e.email = 'This email is already in the list';
        if (!d.role) e.role = 'Choose a role';
        return e;
      });
      let back = '#us-inv';
      const shut = () => { Object.assign(U, { inv: null, later: '', ask: false }); if (['invite', 'missing'].indexOf(U.scenario) > -1) setUrl(''); PH.catFocus(back); };
      return {
        U, D, w, ROLES, PAGES, STATUS, MFA, WORD, DOMAIN, KIND: { E: 'e', V: 'v', '-': 'n' }, busy, can, groups, val, col, stop, move, errs, many, shut, initials: PH.initials,
        filters: computed(() => FILTERS.map((f) => ({ id: f.id, l: f.l, n: U.users.filter(f.is).length }))),
        roles: computed(() => ROLES.map((r) => Object.assign({}, r, { who: U.users.filter((u) => u.role === r.id) }))),
        ph: computed(() => (U.page === 'users' ? 'Search users' : 'Search access areas')),
        none: computed(() => (w.value.length ? 'No ' + (U.page === 'users' ? 'users' : 'access areas') + ' match “' + U.q.trim() + '”' : FILTERS.find((f) => f.id === U.f).none)),
        found: computed(() => (U.page === 'users' ? many(n.value, 'user') : many(n.value, 'access area')) + ' found'),
        clear: () => { if (U.q) U.q = ''; else U.f = 'all'; if (['nomatch', 'none'].indexOf(U.scenario) > -1) setUrl(''); PH.catFocus('.us .search input'); },
        /* ---------- Access ---------- */
        nCh: computed(() => Object.keys(U.draft).length),
        changed: (a, r) => key(a, r) in U.draft,
        /* Back at what is saved, it no longer counts as a change */
        turn: (a, r, c) => { const v = NEXT[val(a, c)], d = Object.assign({}, U.draft); if (v === saved(a, c)) delete d[key(a, r)]; else d[key(a, r)] = v; Object.assign(U, { draft: d, row: a.l, col: r.id }); },
        discard: () => { U.draft = {}; if (U.scenario === 'change') setUrl(''); PH.toast('Changes discarded.', 'info'); PH.catFocus('.us-a[tabindex="0"]'); },
        save: () => { U.saving = true; PH.later(PH.delay(700), () => { Object.assign(U, { access: Object.assign({}, U.access, U.draft), draft: {}, saving: false }); if (U.scenario === 'change') setUrl(''); PH.toast('Access saved.', 'success'); PH.catFocus('.us-a[tabindex="0"]'); }); },
        /* ---------- Inviting ---------- */
        /* A Super Admin and a Read-only user see every menu, so the end of the old note is only there for the others */
        next: computed(() => { const r = ROLES.find((x) => x.id === U.inv.role); return !r ? '' : r.id === 'super' || r.id === 'readonly' ? 'They get an email, set a password and turn on MFA.' : 'They get an email, set a password, turn on MFA and see only the ' + r.l + ' menu.'; }),
        invite: () => { back = '#us-inv'; U.inv = blank(); },
        /* A whole address pasted in keeps only the part before the @ */
        email: (e) => { const v = e.target.value.split('@')[0]; if (v !== e.target.value) e.target.value = v; U.inv.email = v; },
        openLater: (what, from) => { back = from; U.later = what; },
        close: () => { const d = U.inv; if (d && d.busy) return; if (U.ask) { U.ask = false; return; } if (d && (d.f + d.m + d.l + d.email + d.role).trim()) { U.ask = true; PH.catFocus('#us-keep'); } else shut(); },
        send: () => {
          const d = U.inv;
          if (d.busy) return;
          d.tried = true;
          const e = errs.value, first = e.f ? '#us-f' : e.l ? '#us-l' : e.email ? '#us-e' : e.role ? '.us-ros input' : '';
          if (first) { PH.catFocus(first); return; }
          d.busy = true;
          PH.later(PH.delay(600), () => {
            const name = add(d);
            Object.assign(U, { inv: null, ask: false });
            if (U.page === 'users') Object.assign(U, { q: '', f: 'all' });
            setUrl('');
            PH.toast('Invite sent to ' + name + '.', 'success');
            PH.catFocus('#us-inv');
            Vue.nextTick(() => { const el = document.querySelector('.us-t .fresh'); if (el) el.scrollIntoView({ block: 'center', behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }); });
          });
        },
        retry: () => { U.retrying = true; PH.later(PH.delay(900), () => { Object.assign(U, { retrying: false, status: 'ready' }); setUrl(''); PH.toast(PAGES[U.page] + ' loaded.', 'success'); }); }
      };
    }
  };

  /* ---------- Hook into the app ---------- */
  const Controls = {
    template: `<section class="pp-sec"><label class="pp-f">Signed in as<select class="sel" v-model="U.role"><option value="admin">Platform Super Admin</option><option value="viewer">Read-only viewer</option></select></label></section>`,
    setup: () => ({ U })
  };

  PH.defineFlow({
    id: 'platform-users', menu: 'platform-users-and-roles', path: 'platform-users',
    screens: { PlatformUsersScreen },
    title: (r) => PAGES[r.step] + ' · Platform Users and Roles',
    parse: (x) => ({ step: x[1] === 'roles' ? 'roles' : 'users' }),
    screen: () => 'PlatformUsersScreen',
    key: () => 'platform-users',
    roleName: () => (U.role === 'viewer' ? 'Read-only viewer' : ''),
    enter(r, entered) {
      const asked = SCENARIOS[r.step].some((x) => x[0] === r.s);
      if (!U.ready || asked || U.status !== 'ready') { apply(r.step, asked ? r.s : 'default', !U.ready); return; }
      /* Changes not saved yet stay until they are saved or discarded, also when you come back later */
      Object.assign(U, { page: r.step, scenario: 'default', q: '', f: 'all', inv: null, ask: false, later: '', saving: false });
      if (entered) U.fresh = '';
    },
    scenarios: (r) => scenariosOf(r.step),
    scenario: () => U.scenario,
    setScenario(s, r) { apply(r.step, s); setUrl(s); },
    restart(r) { this.setScenario(U.scenario, r); },
    reset() { Object.assign(U, start(), { role: 'admin' }); },
    proto: { name: 'Platform Users and Roles', items: [{ id: 'us-users', label: 'Users', hash: () => '#/platform-users', match: (r) => r.name === 'platform-users' && r.step === 'users' }, { id: 'us-roles', label: 'Roles', hash: () => '#/platform-users/roles', match: (r) => r.name === 'platform-users' && r.step === 'roles' }] },
    Controls
  });
})();
