/* Onboarding list screen */
(function () {
  const { computed } = Vue;

  PH.ListScreen = {
    name: 'ListScreen',
    components: { InfoTip: PH.InfoTip, CountUp: PH.CountUp, Icon: PH.Icon },
    template: `
<main class="page" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph">
<div style="min-width:0">
<h1 class="h1">Provider onboarding</h1>
<nav aria-label="Breadcrumb" class="crumbs"><ol><li>Healthcare Providers</li><li><icon n="chevR" :size="13" style="color:#8C93AE"></icon><span aria-current="page" style="color:#3A3F5C">Provider onboarding</span></li></ol></nav>
</div>
<transition name="fade"><button v-if="canCreate" type="button" class="b1" @click="startNew"><icon n="plus" style="stroke-width:2.4"></icon>Onboard new provider</button></transition>
</div>

<div class="kpis">
<button type="button" class="kpi" @click="setTab('all')">
<span class="kpi-l">In onboarding</span>
<span class="kpi-v"><span v-if="loading" class="sk" style="width:40px;height:30px"></span><count-up v-else :value="kpi.total"></count-up></span>
<span class="kpi-s"><span v-if="loading" class="sk" style="width:110px"></span><template v-else>{{ kpi.ready ? kpi.ready + ' ready to create' : 'None ready to create' }}</template></span>
</button>
<button type="button" class="kpi" @click="setTab('risk')">
<span class="kpi-l"><span class="dot" style="background:#D92D20"></span>At risk</span>
<span class="kpi-v"><span v-if="loading" class="sk" style="width:40px;height:30px"></span><count-up v-else :value="kpi.risk"></count-up></span>
<span class="kpi-s"><span v-if="loading" class="sk" style="width:130px"></span><template v-else>{{ kpi.risk ? 'Go-live date in danger' : 'Nothing at risk' }}</template></span>
</button>
<button type="button" class="kpi" @click="sortBy('overdue')">
<span class="kpi-l"><span class="dot" style="background:#C27803"></span>Overdue tasks</span>
<span class="kpi-v"><span v-if="loading" class="sk" style="width:40px;height:30px"></span><count-up v-else :value="kpi.overdue"></count-up></span>
<span class="kpi-s"><span v-if="loading" class="sk" style="width:120px"></span><template v-else>{{ kpi.overdue ? 'Across ' + kpi.overdueProviders + (kpi.overdueProviders === 1 ? ' provider' : ' providers') : 'Nothing overdue' }}</template></span>
</button>
<button type="button" class="kpi" @click="sortBy('golive')">
<span class="kpi-l">Go-live in the next 7 days</span>
<span class="kpi-v"><span v-if="loading" class="sk" style="width:40px;height:30px"></span><count-up v-else :value="kpi.soon"></count-up></span>
<span class="kpi-s"><span v-if="loading" class="sk" style="width:150px"></span><template v-else>{{ kpi.soonText }}</template></span>
</button>
</div>

<section class="card tcard" aria-labelledby="tbl-h">
<h2 id="tbl-h" class="sr">Onboarding progress by provider</h2>
<div class="tbar">
<div class="tabs" role="group" aria-label="Filter by status">
<button v-for="t in tabs" :key="t.id" type="button" class="fb" :aria-pressed="L.tab === t.id ? 'true' : 'false'" @click="setTab(t.id)">{{ t.label }} <span class="fb-n">{{ loading ? '–' : t.count }}</span></button>
</div>
<div class="tools">
<label class="search"><icon n="search"></icon><span class="sr">Search providers</span><input type="search" v-model="L.q" placeholder="Search provider or PRV ID" @keydown.esc="L.q = ''"><transition name="fade"><button v-if="L.q" type="button" class="clr" aria-label="Clear search" @click="L.q = ''"><icon n="x" :size="14"></icon></button></transition></label>
<div class="anchor" data-pop>
<button type="button" class="ib" :class="{on: L.lead !== 'Anyone'}" :aria-label="L.lead === 'Anyone' ? 'Filter' : 'Filter, lead is ' + L.lead" title="Filter" aria-haspopup="true" :aria-expanded="L.filterOpen ? 'true' : 'false'" @click="L.filterOpen = !L.filterOpen"><icon n="funnel"></icon><transition name="badge"><span v-if="L.lead !== 'Anyone'" class="bd" aria-hidden="true">1</span></transition></button>
<transition name="pop"><div v-if="L.filterOpen" class="popover" style="width:240px;right:0">
<fieldset class="pf"><legend>Filter by lead</legend>
<label v-for="n in leads" :key="n" class="ro"><input type="radio" name="lead" :value="n" v-model="L.lead">{{ n }}</label>
</fieldset>
<div class="pop-foot"><button type="button" class="lnk" @click="L.lead = 'Anyone'">Clear</button><button type="button" class="b1 sm" @click="L.filterOpen = false">Done</button></div>
</div></transition>
</div>
<label class="sort">Sort <select class="sel" v-model="L.sort"><option value="golive">Target go-live</option><option value="overdue">Most overdue</option><option value="least">Least complete</option><option value="recent">Recently started</option></select></label>
</div>
</div>

<div v-if="L.status === 'error'" class="state" data-fx>
<span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span>
<h3>We couldn’t load providers</h3>
<p>The onboarding service didn’t respond. Nothing has changed. Try again in a moment.</p>
<button type="button" class="b1" :disabled="L.retrying" @click="retry"><span v-if="L.retrying" class="spin"></span><icon v-else n="refresh"></icon>{{ L.retrying ? 'Trying again…' : 'Try again' }}</button>
</div>
<template v-else>
<div class="tscroll">
<table class="t">
<thead><tr>
<th scope="col" style="width:22%">Provider</th>
<th scope="col" style="width:14%">Status</th>
<th scope="col" style="width:16%"><span class="th-i">Progress<info-tip about="progress" text="The share of all five stages that is complete."></info-tip></span></th>
<th scope="col" style="width:8%">Overdue</th>
<th scope="col" style="width:17%">Next step</th>
<th scope="col" style="width:11%">Go-live</th>
<th scope="col" style="width:12%">Lead</th>
</tr></thead>
<tbody v-if="loading" aria-busy="true">
<tr v-for="n in 6" :key="n" class="skr">
<th scope="row"><span class="sk" style="width:70%;height:13px"></span><span class="sk" style="width:38%;margin-top:6px"></span></th>
<td><span class="sk" style="width:75%"></span></td>
<td><span class="sk" style="width:85%"></span></td>
<td><span class="sk" style="width:20px"></span></td>
<td><span class="sk" style="width:80%"></span></td>
<td><span class="sk" style="width:65%"></span></td>
<td><span class="sk" style="width:70%"></span></td>
</tr>
</tbody>
<transition-group v-else tag="tbody" name="row" appear @leave="leaveNow">
<tr v-for="(p, i) in rows" :key="p.id" :style="{'--i': i}" :class="{exiting: L.exiting === p.id}" @click="openRow($event, p)">
<th scope="row"><div class="pcell"><a :href="stepHref(p)" class="pn">{{ p.name }}</a><span class="mono pid">{{ p.id }}</span></div></th>
<td><div class="st"><span class="dot" :style="{background: STATUS[p.status].dot}"></span>{{ STATUS[p.status].label }}</div></td>
<td><div class="pg"><span class="bar"><i :style="{width: p.progress + '%'}"></i></span><span style="min-width:34px">{{ p.progress }}%</span></div></td>
<td><span v-if="p.overdue" class="n">{{ p.overdue }}</span><span v-else class="z"><span aria-hidden="true">–</span><span class="sr">None</span></span></td>
<td>
<template v-if="p.next.create"><button v-if="canCreate" type="button" class="bo" @click.stop="askCreate(p)">Create provider</button><span v-else class="z">Awaiting creation</span></template>
<div v-else class="nx"><span class="avs" :title="p.next.owner">{{ initials(p.next.owner) }}</span>{{ p.next.label }}<span v-if="p.next.blocked" class="z" style="font-weight:500">· blocked</span></div>
</td>
<td><div v-if="p.golive === today" class="nx">Today<span v-if="p.conflict" class="warn-ic" tabindex="0" role="img" aria-label="Date conflict: final review is due Thu 3 Dec, after go-live" data-tip="Final review is due Thu 3 Dec, after go-live"><icon n="warn" :size="14"></icon></span></div><template v-else>{{ fmtDate(p.golive) }}</template></td>
<td><div class="nx ld" :title="p.lead"><span class="avs">{{ initials(p.lead) }}</span>{{ firstName(p.lead) }}</div></td>
</tr>
</transition-group>
</table>
</div>
<div v-if="!loading && !rows.length" class="state" data-fx>
<template v-if="!L.providers.length">
<span class="state-ic"><icon n="inbox" :size="22"></icon></span>
<h3>No providers in onboarding</h3>
<p>When you start onboarding a provider, it shows up here with its progress, next step and go-live date.</p>
<button v-if="canCreate" type="button" class="b1" @click="startNew"><icon n="plus" style="stroke-width:2.4"></icon>Onboard new provider</button>
</template>
<template v-else>
<span class="state-ic"><icon n="searchX" :size="22"></icon></span>
<h3>No providers match</h3>
<p>{{ L.q ? 'Nothing matches “' + L.q + '”' : 'Nothing matches these filters' }}{{ L.lead !== 'Anyone' ? ' with ' + (L.lead === 'Me' ? 'you' : L.lead) + ' as lead' : '' }}. Try another search or clear the filters.</p>
<button type="button" class="b2" @click="clearFilters">Clear filters</button>
</template>
</div>
</template>

<div class="tfoot"><span v-if="!loading && L.status !== 'error'">Showing {{ rows.length }} of {{ L.providers.length }} providers</span></div>
</section>
</main>`,
    setup() {
      const S = PH.store, L = S.list;
      const loading = computed(() => L.status === 'loading');
      const canCreate = computed(() => L.role === 'admin');
      const matchLead = (p) => L.lead === 'Anyone' || (L.lead === 'Me' ? p.lead === PH.ME : p.lead === L.lead);
      const matchQ = (p) => { const q = L.q.trim().toLowerCase(); return !q || p.name.toLowerCase().indexOf(q) > -1 || p.id.toLowerCase().indexOf(q) > -1; };
      const base = computed(() => L.providers.filter((p) => matchLead(p) && matchQ(p)));
      const tabs = computed(() => {
        const c = (s) => base.value.filter((p) => p.status === s).length;
        return [
          { id: 'all', label: 'All', count: base.value.length },
          { id: 'risk', label: 'At risk', count: c('risk') },
          { id: 'attention', label: 'Needs attention', count: c('attention') },
          { id: 'ontrack', label: 'On track', count: c('ontrack') },
          { id: 'ready', label: 'Ready to create', count: c('ready') }
        ];
      });
      const rows = computed(() => {
        const r = base.value.filter((p) => L.tab === 'all' || p.status === L.tab).slice();
        const by = {
          golive: (a, b) => a.golive.localeCompare(b.golive),
          overdue: (a, b) => b.overdue - a.overdue || a.golive.localeCompare(b.golive),
          least: (a, b) => a.progress - b.progress,
          recent: (a, b) => b.started.localeCompare(a.started)
        }[L.sort];
        return r.sort(by);
      });
      const kpi = computed(() => {
        const ps = L.providers;
        const soonList = ps.filter((p) => { const d = PH.daysFromToday(p.golive); return d >= 0 && d <= 7; }).sort((a, b) => a.golive.localeCompare(b.golive));
        const todayP = ps.find((p) => p.golive === PH.TODAY);
        return {
          total: ps.length,
          ready: ps.filter((p) => p.status === 'ready').length,
          risk: ps.filter((p) => p.status === 'risk').length,
          overdue: ps.reduce((n, p) => n + p.overdue, 0),
          overdueProviders: ps.filter((p) => p.overdue > 0).length,
          soon: soonList.length,
          soonText: todayP ? todayP.name + ' goes live today' : soonList.length ? 'Next: ' + soonList[0].name + ', ' + PH.fmtDate(soonList[0].golive) : 'None scheduled this week'
        };
      });
      const setTab = (t) => { L.tab = t; };
      const sortBy = (s) => { L.sort = s; L.tab = 'all'; };
      const clearFilters = () => { L.q = ''; L.lead = 'Anyone'; L.tab = 'all'; };
      /* A provider opens at the step it needs next */
      const stepHref = (p) => PH.stepHash(p.id, PH.nextStepOf(p));
      const openRow = (e, p) => {
        const hit = e.target.closest('a,button,[tabindex="0"]');
        if (hit && e.currentTarget.contains(hit)) return;
        PH.go(stepHref(p));
      };
      const startNew = () => PH.go('#/onboarding/new/organisation');
      const retry = () => PH.retryList();
      const askCreate = (p) => {
        const modal = Vue.reactive({
          title: 'Create ' + p.name + '?',
          body: ['Final review passed on Tue 1 Dec. Creating the provider sets up ' + p.slug + '.positivehealth.com and invites its 2 administrators.', 'This can’t be undone, but the go-live date can still change.'],
          confirm: 'Create provider', busyLabel: 'Creating…', busy: false, error: null,
          onConfirm: () => {
            modal.busy = true; modal.error = null;
            PH.later(PH.delay(1300), () => {
              modal.busy = false;
              if (L.createFails) { modal.error = 'Couldn’t create the provider. The workspace service didn’t respond, so nothing was set up. Try again.'; return; }
              S.ui.modal = null;
              L.exiting = p.id;
              PH.toast(p.name + ' created. Invitations sent to 2 administrators.', 'success');
              PH.later(650, () => { L.providers = L.providers.filter((x) => x.id !== p.id); L.exiting = null; });
            });
          }
        });
        S.ui.modal = modal;
      };
      return {
        leaveNow: (el, done) => done(),
        L, S, loading, canCreate, tabs, rows, kpi, leads: PH.LEADS, STATUS: PH.STATUS, today: PH.TODAY,
        setTab, sortBy, clearFilters, stepHref, openRow, startNew, retry, askCreate,
        initials: PH.initials, firstName: PH.firstName, fmtDate: PH.fmtDate
      };
    }
  };
})();
