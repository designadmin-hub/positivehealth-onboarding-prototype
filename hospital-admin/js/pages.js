/* The pages: Overview, Organisation & Facilities, Departments, People & Access, and one for menus still to be designed. */
(function () {
  const { computed, ref, reactive, onMounted, onBeforeUnmount } = Vue;
  const S = PH.store;
  const PILL = { Active: 'pl-ok', Done: 'pl-ok', Invited: 'pl-inv', Next: 'pl-ind', Expired: 'pl-pend', Revoked: 'pl-grey', Waiting: 'pl-grey' };
  const Pill = { props: { s: String }, setup: () => ({ PILL }), template: '<span class="pl" :class="PILL[s]">{{ s }}</span>' };

  const PageHead = {
    props: { slug: String }, components: { Icon: PH.Icon },
    setup: (p) => ({ it: PH.menu(p.slug) }),
    template: `<div class="ph"><div style="min-width:0"><h1 class="h1">{{ it.l }}</h1>
<nav aria-label="Breadcrumb" class="crumbs"><ol><li>{{ it.group }}</li><li><icon n="chevR" :size="13" style="color:#8C93AE"></icon><span aria-current="page" style="color:#3A3F5C">{{ it.l }}</span></li></ol></nav></div><slot></slot></div>`
  };

  PH.PageHead = PageHead;

  /* ---------- Overview ---------- */
  PH.OverviewPage = {
    components: { PageHead, Pill, Icon: PH.Icon, CountUp: PH.CountUp, InfoTip: PH.InfoTip, Ico: PH.Ico },
    setup() {
      const steps = computed(() => {
        const staff = PH.staff();
        const list = [
          { l: 'Rehabilitation module enabled', d: 'By PositiveHealth', done: true },
          { l: 'Create the Rehabilitation department', d: 'Departments', done: S.departments.some((d) => d.name.toLowerCase() === 'rehabilitation'), act: 'Create department', run: () => { PH.go('departments'); setTimeout(() => { S.drawer = { kind: 'dept', name: 'Rehabilitation' }; }, 260); } },
          { l: 'Invite therapists', d: 'People & Access', done: staff.some((p) => p.role === 'Physiotherapist'), act: 'Invite staff member', run: () => { PH.go('people-access'); setTimeout(() => { S.drawer = { kind: 'person' }; }, 260); } },
          { l: 'Staff activate their accounts', d: 'They use the invitation email', done: staff.length > 0 && staff.every((p) => p.status === 'Active') }
        ];
        const at = list.findIndex((x) => !x.done);
        return list.map((x, i) => Object.assign(x, { s: x.done ? 'Done' : i === at ? 'Next' : 'Waiting' }));
      });
      const done = computed(() => steps.value.filter((x) => x.done).length);
      const kpis = computed(() => {
        const staff = PH.staff(), n = S.departments.length;
        return [
          { l: 'Facilities', i: 'building cyan', v: 1, s: 'From onboarding', to: '#/organisation-facilities' },
          { l: 'Departments', i: 'cube orange', v: n, s: n ? S.departments.map((d) => d.name).slice(0, 2).join(', ') + (n > 2 ? ' +' + (n - 2) : '') : 'None yet', to: '#/departments' },
          { l: 'Staff active', i: 'users violet', v: staff.filter((p) => p.status === 'Active').length, s: 'of ' + staff.length + ' invited', to: '#/people-access' },
          { l: 'Modules', i: 'grid blue', v: 6, s: 'Enabled by PositiveHealth' }
        ];
      });
      const admins = computed(() => S.people.filter((p) => p.rank).sort((a, b) => (a.rank > b.rank ? 1 : -1)));
      return { steps, done, kpis, admins, soon: PH.soon, go: PH.go, initials: PH.initials, toneOf: PH.toneOf };
    },
    template: `<main class="page pg-main"><page-head slug="overview"></page-head>
<div class="kpis"><component v-for="k in kpis" :key="k.l" :is="k.to ? 'a' : 'div'" class="kpi" :href="k.to"><ico :i="k.i"></ico><span class="kpi-l">{{ k.l }}</span><span class="kpi-v"><count-up :value="k.v"></count-up></span><span class="kpi-s">{{ k.s }}</span></component></div>
<div class="ov">
<section class="card" aria-labelledby="ov-s"><div class="c-h" style="border:0"><ico i="list green"></ico><h2 id="ov-s">Set-up checklist</h2><span class="z">{{ done }} of {{ steps.length }} done</span></div>
<div class="c-bar" aria-hidden="true"><i :style="{width: done / steps.length * 100 + '%'}"></i></div>
<ol class="steps"><li v-for="(x, i) in steps" :key="x.l" :class="x.s.toLowerCase()"><span class="s-n" aria-hidden="true"><icon v-if="x.done" n="check" :size="15"></icon><template v-else>{{ i + 1 }}</template></span>
<div class="two"><b>{{ x.l }}</b><span>{{ x.d }}</span></div><pill :s="x.s"></pill><button v-if="x.s === 'Next' && x.act" type="button" class="b1 sm" @click="x.run">{{ x.act }}</button></li></ol></section>
<div class="stack">
<section class="card" aria-labelledby="ov-a"><div class="c-h"><ico i="shield amber"></ico><h2 id="ov-a">Approvals</h2></div>
<div class="adm"><div class="two"><b>Nothing waiting for you</b><span>Major actions need both administrators</span></div><button type="button" class="b2 sm" @click="go('approvals')">Review</button></div></section>
<section class="card" aria-labelledby="ov-d"><div class="c-h"><ico i="users violet"></ico><h2 id="ov-d">Administrators</h2><info-tip about="administrators" :parts="[['Two-person approval', 'Starts when your secondary administrator activates.'], ['Lost access', 'PositiveHealth recovery with identity checks.']]"></info-tip></div>
<div v-for="p in admins" :key="p.id" class="adm"><span class="av" :class="toneOf(p.f + p.l)" aria-hidden="true">{{ initials(p) }}</span><div class="two"><b>{{ p.f }} {{ p.l }}</b><span>Managing Director · {{ p.rank }}{{ p.rank === 'Primary' ? ' · you' : '' }}</span></div><pill :s="p.status"></pill></div>
<div class="c-f"><button type="button" class="b2 sm" @click="soon('Switch roles')">Switch roles</button><button type="button" class="b2 sm" @click="soon('Replace administrator')">Replace administrator</button></div></section>
</div></div></main>`
  };

  /* ---------- Organisation & Facilities ---------- */
  PH.FacilitiesPage = {
    components: { PageHead, Ico: PH.Ico },
    setup: () => ({ f: PH.FACILITY, S, soon: PH.soon }),
    template: `<main class="page pg-main"><page-head slug="organisation-facilities"></page-head>
<section class="card tcard" aria-labelledby="fa-h"><div class="c-h"><ico i="building cyan"></ico><h2 id="fa-h">Facilities</h2><span class="z">1 facility</span></div>
<div class="tscroll"><table class="t plain"><thead><tr><th scope="col">Facility</th><th scope="col">Type</th><th scope="col">Location</th><th scope="col">Departments</th><th scope="col">Facility administrator</th></tr></thead>
<tbody><tr><th scope="row"><div class="pcell"><span class="pn">{{ f.name }}</span><span class="pid mono">{{ f.code }}</span></div></th><td>{{ f.type }}</td><td>{{ f.location }}</td><td><a href="#/departments" style="font-weight:700">{{ S.departments.length }}</a></td><td><button type="button" class="bo" @click="soon('Assigning a facility administrator')">Assign</button></td></tr></tbody></table></div></section></main>`
  };

  /* ---------- A drawer with a form. Closing with unsaved changes asks first. ---------- */
  const Drawer = {
    props: { title: String, save: String, dirty: Boolean }, emits: ['save'], components: { Icon: PH.Icon },
    setup(p) {
      const ask = ref(false), box = ref(null), from = document.activeElement;
      const shut = () => { S.drawer = null; };
      const close = () => { if (p.dirty && !ask.value) ask.value = true; else if (!p.dirty) shut(); };
      onMounted(() => { const el = box.value.querySelector('.pd-b input:not(:disabled),.pd-b select'); if (el) el.focus({ preventScroll: true }); });
      onBeforeUnmount(() => { if (from && from.isConnected) from.focus({ preventScroll: true }); });
      return { ask, box, close, shut };
    },
    methods: { trap: PH.trapTab },
    template: `<div class="pd-wrap" ref="box" @keydown.tab="trap"><div class="pd-scrim" @mousedown="close" @wheel.prevent></div>
<form class="pd" role="dialog" aria-modal="true" aria-labelledby="pd-t" novalidate @submit.prevent="$emit('save')">
<div class="pd-h"><h2 id="pd-t">{{ title }}</h2><button type="button" class="pp-x" aria-label="Close" @click="close"><icon n="x"></icon></button></div>
<div class="pd-b"><slot></slot></div>
<div v-if="ask" class="pd-foot" role="alert" key="ask" data-fx><b>Discard changes?</b><span class="pd-acts"><button type="button" class="b2" @click="ask = false">Keep editing</button><button type="button" class="b1 bad" @click="shut">Discard</button></span></div>
<div v-else class="pd-foot" key="save"><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">{{ save }}</button></span></div>
</form></div>`
  };
  const isDirty = (d) => { const was = JSON.stringify(d); return computed(() => JSON.stringify(d) !== was); };
  const toFirstError = () => Vue.nextTick(() => { const el = document.querySelector('.pd .bad'); if (el) el.focus(); });

  /* ---------- Departments ---------- */
  const DeptDrawer = {
    components: { Drawer },
    setup() {
      const it = S.drawer.item, d = reactive({ name: it ? it.name : '', services: it ? it.services.slice() : [] }), dirty = isDirty(d), err = ref('');
      if (!it && S.drawer.name) d.name = S.drawer.name;
      const save = () => {
        const name = d.name.trim().replace(/\s+/g, ' ');
        err.value = !name ? 'Enter a department name.' : S.departments.some((x) => x !== it && x.name.toLowerCase() === name.toLowerCase()) ? 'A department with this name already exists at this facility.' : '';
        if (err.value) { toFirstError(); return; }
        const v = { name, services: PH.SERVICES.filter((x) => d.services.includes(x)) };
        if (it) Object.assign(it, v); else S.departments.push(Object.assign({ id: PH.nextId(S.departments) }, v));
        S.drawer = null;
        PH.toast(it ? 'Department details saved.' : name + ' department created.', 'success');
      };
      return { it, d, dirty, err, save, all: PH.SERVICES, f: PH.FACILITY };
    },
    template: `<drawer :title="it ? 'Edit department' : 'Create a department'" :save="it ? 'Save' : 'Create department'" :dirty="dirty" @save="save">
<fieldset class="fs"><legend>Facility</legend><label class="ob"><input type="radio" checked>{{ f.name }}</label></fieldset>
<div><label class="lb" for="d-n">Department name</label><input class="f" id="d-n" autocomplete="off" maxlength="60" v-model="d.name" :class="{bad: err}" :aria-invalid="err ? 'true' : null" aria-describedby="d-e" @input="err = ''"><div id="d-e" aria-live="polite"><div v-if="err" class="ferr" data-fx>{{ err }}</div></div></div>
<fieldset class="fs"><legend>Services</legend><div class="opts"><label v-for="s in all" :key="s"><input type="checkbox" :value="s" v-model="d.services">{{ s }}</label></div></fieldset>
</drawer>`
  };
  PH.DepartmentsPage = {
    components: { PageHead, DeptDrawer, Icon: PH.Icon, Ico: PH.Ico },
    setup() {
      const q = ref('');
      const rows = computed(() => { const w = q.value.trim().toLowerCase(); return S.departments.filter((d) => !w || (d.name + ' ' + PH.FACILITY.name + ' ' + d.services.join(' ')).toLowerCase().includes(w)); });
      return { S, q, rows, f: PH.FACILITY, add: () => { S.drawer = { kind: 'dept' }; }, edit: (item) => { S.drawer = { kind: 'dept', item }; } };
    },
    template: `<main class="page pg-main"><page-head slug="departments"><button v-if="S.departments.length" type="button" class="b1" @click="add"><icon n="plus"></icon>Create department</button></page-head>
<section v-if="!S.departments.length" class="card state"><span class="state-ic tn-orange"><icon n="inbox" :size="22"></icon></span><h3>No departments yet</h3><p></p><button type="button" class="b1" @click="add"><icon n="plus"></icon>Create department</button></section>
<section v-else class="card tcard" aria-labelledby="de-h"><div class="c-h"><ico i="cube orange"></ico><h2 id="de-h">Departments</h2><label class="search" style="margin-left:auto"><icon n="search"></icon><input type="search" v-model="q" placeholder="Search" aria-label="Search departments"><button v-if="q" type="button" class="clr" aria-label="Clear search" @click="q = ''"><icon n="x" :size="13"></icon></button></label></div>
<div v-if="!rows.length" class="state"><span class="state-ic tn-amber"><icon n="searchX" :size="22"></icon></span><h3>No match for “{{ q.trim() }}”</h3><p></p><button type="button" class="b2" @click="q = ''">Clear search</button></div>
<div v-else class="tscroll"><table class="t plain"><thead><tr><th scope="col">Department</th><th scope="col">Facility</th><th scope="col">Services</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
<tbody><tr v-for="d in rows" :key="d.id"><th scope="row"><span class="pn">{{ d.name }}</span></th><td>{{ f.name }}</td><td><div v-if="d.services.length" class="chips"><span v-for="s in d.services" :key="s">{{ s }}</span></div><span v-else class="z">–</span></td><td class="acts"><button type="button" class="pib" data-t="Edit" :aria-label="'Edit ' + d.name" @click="edit(d)"><icon n="pencil"></icon></button></td></tr></tbody></table></div></section>
<teleport defer to="#layer"><transition name="pd"><dept-drawer v-if="S.drawer && S.drawer.kind === 'dept'"></dept-drawer></transition></teleport></main>`
  };

  /* ---------- People & Access: staff and invitations ---------- */
  const PersonDrawer = {
    components: { Drawer, Icon: PH.Icon },
    setup() {
      const it = S.drawer.item, one = S.departments.length === 1 ? S.departments[0].name : '';
      const d = reactive(it ? { f: it.f, l: it.l, email: it.email, role: it.role, dept: one, scope: it.scope.slice(), skills: it.skills.slice() } : { f: '', l: '', email: '', role: '', dept: one, scope: [], skills: [] });
      const e = reactive({}), dirty = isDirty(d);
      const clinical = computed(() => d.role === 'Physiotherapist');
      const skills = computed(() => (clinical.value ? d.scope.filter((s) => PH.SKILLS[s]).map((s) => ({ s, list: PH.SKILLS[s] })) : []));
      const save = () => {
        const mail = d.email.trim().toLowerCase();
        e.f = d.f.trim() ? '' : 'Enter a first name.';
        e.l = d.l.trim() ? '' : 'Enter a last name.';
        e.email = it ? '' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? 'Enter a work email, like name@hospital.com.' : S.people.some((p) => p.status !== 'Revoked' && p.email.toLowerCase() === mail) ? 'This person is already on the list.' : '';
        e.role = d.role ? '' : 'Select a role.';
        if (e.f || e.l || e.email || e.role) { toFirstError(); return; }
        const known = skills.value.reduce((a, g) => a.concat(g.list), []);
        const v = { f: d.f.trim(), l: d.l.trim(), scope: clinical.value ? PH.SERVICES.filter((x) => d.scope.includes(x)) : [], skills: known.filter((x) => d.skills.includes(x)) };
        if (it) Object.assign(it, v);
        else S.people.unshift(Object.assign({ id: PH.nextId(S.people), email: mail, role: d.role, status: 'Invited', when: 'Sent ' + PH.TODAY + ', ' + S.time }, v));
        S.drawer = null;
        PH.toast(it ? 'Details saved.' : 'Invitation sent to ' + v.f + ' ' + v.l + '.', 'success');
      };
      return { it, d, e, dirty, clinical, skills, save, S, roles: PH.ROLES, services: PH.SERVICES, f: PH.FACILITY };
    },
    template: `<drawer :title="it ? 'Edit details' : 'Invite staff member'" :save="it ? 'Save' : 'Send invitation'" :dirty="dirty" @save="save">
<div class="g2">
<div><label class="lb" for="p-f">First name</label><input class="f" id="p-f" autocomplete="off" v-model="d.f" :class="{bad: e.f}" :aria-invalid="e.f ? 'true' : null" @input="e.f = ''"><div v-if="e.f" class="ferr" data-fx>{{ e.f }}</div></div>
<div><label class="lb" for="p-l">Last name</label><input class="f" id="p-l" autocomplete="off" v-model="d.l" :class="{bad: e.l}" :aria-invalid="e.l ? 'true' : null" @input="e.l = ''"><div v-if="e.l" class="ferr" data-fx>{{ e.l }}</div></div>
</div>
<div><label class="lb" for="p-e">Work email</label><div class="lk"><input class="f" id="p-e" type="email" autocomplete="off" spellcheck="false" :placeholder="it ? '' : 'name@hospital.com'" v-model="d.email" :disabled="!!it" :title="it ? d.email : null" :class="{bad: e.email}" :aria-invalid="e.email ? 'true' : null" @input="e.email = ''"><icon v-if="it" n="lock"></icon></div><div v-if="e.email" class="ferr" data-fx>{{ e.email }}</div></div>
<div class="g2">
<div><label class="lb" for="p-r">Role</label><div v-if="it" class="lk"><input class="f" id="p-r" :value="d.role" disabled><icon n="lock"></icon></div><select v-else class="f" id="p-r" v-model="d.role" :class="{ph: !d.role, bad: e.role}" :aria-invalid="e.role ? 'true' : null" @change="e.role = ''"><option value="" disabled>Select role</option><option v-for="r in roles" :key="r" :value="r">{{ r }}</option></select><div v-if="e.role" class="ferr" data-fx>{{ e.role }}</div></div>
<div><label class="lb" for="p-d">Department</label><div v-if="it" class="lk"><input class="f" id="p-d" :value="d.dept ? d.dept + ' · ' + f.name : '–'" :title="d.dept + ' · ' + f.name" disabled><icon n="lock"></icon></div><select v-else class="f" id="p-d" v-model="d.dept" :class="{ph: !d.dept}" :disabled="!S.departments.length"><option value="" disabled>{{ S.departments.length ? 'Select department' : 'None yet' }}</option><option v-for="x in S.departments" :key="x.id" :value="x.name">{{ x.name }}</option></select></div>
</div>
<fieldset v-if="clinical" class="fs" data-fx><legend>Service scope</legend><div class="opts"><label v-for="s in services" :key="s"><input type="checkbox" :value="s" v-model="d.scope">{{ s }}</label></div></fieldset>
<fieldset v-for="g in skills" :key="g.s" class="fs" data-fx><legend>{{ g.s }} skills <small>· optional, gives no access</small></legend><div class="opts"><label v-for="s in g.list" :key="s"><input type="checkbox" :value="s" v-model="d.skills">{{ s }}</label></div></fieldset>
</drawer>`
  };
  PH.PeoplePage = {
    components: { PageHead, Pill, PersonDrawer, Icon: PH.Icon },
    setup() {
      const tab = ref('All');
      const tabs = computed(() => ['All', 'Invited', 'Active', 'Expired', 'Revoked'].map((l) => ({ l, n: l === 'All' ? S.people.length : S.people.filter((p) => p.status === l).length })));
      const rows = computed(() => S.people.filter((p) => tab.value === 'All' || p.status === tab.value));
      const resend = (p) => { p.when = 'Sent ' + PH.TODAY + ', ' + S.time; PH.toast('Invitation sent again to ' + p.f + ' ' + p.l + '.', 'success'); };
      const revoke = (p) => { S.ui.modal = { title: 'Revoke this invitation?', body: p.f + ' ' + p.l + ' won’t be able to join with it.', confirm: 'Revoke', run: () => { p.status = 'Revoked'; p.when = 'Withdrawn ' + PH.TODAY; PH.toast('Invitation revoked.', 'success'); } }; };
      return { S, tab, tabs, rows, resend, revoke, initials: PH.initials, toneOf: PH.toneOf, add: () => { S.drawer = { kind: 'person' }; }, edit: (item) => { S.drawer = { kind: 'person', item }; } };
    },
    template: `<main class="page pg-main"><page-head slug="people-access"><button type="button" class="b1" @click="add"><icon n="plus"></icon>Invite staff member</button></page-head>
<section class="card tcard" aria-label="Staff and invitations"><div class="tbar"><div class="tabs" role="group" aria-label="Filter by status"><button v-for="t in tabs" :key="t.l" type="button" class="fb" :aria-pressed="tab === t.l ? 'true' : 'false'" @click="tab = t.l">{{ t.l }} <span class="fb-n">{{ t.n }}</span></button></div></div>
<div v-if="!rows.length" class="state"><span class="state-ic tn-violet"><icon n="inbox" :size="22"></icon></span><h3>No {{ tab.toLowerCase() }} invitations</h3></div>
<div v-else class="tscroll"><table class="t plain people"><thead><tr><th scope="col">Person</th><th scope="col">Role</th><th scope="col">Service scope</th><th scope="col">Skills</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
<tbody><tr v-for="p in rows" :key="p.id" :class="{off: p.status === 'Revoked'}"><th scope="row"><div class="who"><span class="av" :class="toneOf(p.f + p.l)" aria-hidden="true">{{ initials(p) }}</span><div class="two"><b>{{ p.f }} {{ p.l }}</b><span>{{ p.email }}</span></div></div></th>
<td>{{ p.role }}</td><td><template v-if="p.scope.length">{{ p.scope.join(', ') }}</template><span v-else class="z">–</span></td><td><div v-if="p.skills.length" class="chips"><span v-for="s in p.skills" :key="s">{{ s }}</span></div><span v-else class="z">–</span></td>
<td><pill :s="p.status"></pill><div v-if="p.when" class="when">{{ p.when }}</div></td>
<td class="acts"><div v-if="p.status !== 'Revoked'"><button v-if="p.status !== 'Active'" type="button" class="bo" style="margin-right:4px" :aria-label="'Resend invitation to ' + p.f + ' ' + p.l" @click="resend(p)">Resend</button><button type="button" class="pib" data-t="Edit details" :aria-label="'Edit details of ' + p.f + ' ' + p.l" @click="edit(p)"><icon n="pencil"></icon></button><button v-if="p.status !== 'Active' && !p.rank" type="button" class="pib del" data-t="Revoke" :aria-label="'Revoke invitation of ' + p.f + ' ' + p.l" @click="revoke(p)"><icon n="ban"></icon></button><span v-else style="width:32px" aria-hidden="true"></span></div></td></tr></tbody></table></div></section>
<teleport defer to="#layer"><transition name="pd"><person-drawer v-if="S.drawer && S.drawer.kind === 'person'"></person-drawer></transition></teleport></main>`
  };

  /* ---------- Menus still to be designed ---------- */
  PH.SoonPage = {
    props: { slug: String }, components: { PageHead },
    setup: (p) => ({ it: PH.menu(p.slug), toneOf: PH.toneOf }),
    template: `<main class="page pg-main"><page-head :slug="slug"></page-head><section class="card state"><span class="state-ic" :class="toneOf(slug)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px" v-html="it.i"></svg></span><h3>This screen isn’t designed yet</h3></section></main>`
  };
})();
