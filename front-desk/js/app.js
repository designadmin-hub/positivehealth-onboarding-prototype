/* The front desk's shell: side menu, header, prototype controls, messages. Laid out like Hospital Admin's. */
(function () {
  const { computed, ref, nextTick } = Vue;
  /* Pages inside a menu: their name is the page heading and the last part of the breadcrumb */
  const SUBS = { appointments: { new: 'New appointment', 'doctor-schedules': 'Doctor schedules' } };
  const S = PH.store, P = S.proto;
  /* A patient's record is named after the patient */
  const subOf = () => (S.page === 'patients' && S.sub ? (PH.patient(S.sub) || {}).name : (SUBS[S.page] || {})[S.sub]);

  const ProtoPanel = {
    setup: () => ({
      P, menus: PH.MENUS, scenarios: computed(() => PH.scenariosOf(S.page)),
      page: computed({ get: () => S.page, set: (v) => PH.go(v) }),
      scenario: computed({ get: () => S.scenario, set: (v) => PH.setScenario(v) }),
      restart: () => { PH.setScenario(S.scenario); PH.toast('Scenario restarted.'); }
    }),
    template: `<transition name="drawer"><aside v-if="P.open" class="pp" role="dialog" aria-labelledby="pp-h">
<div class="pp-head"><h2 id="pp-h">Prototype controls</h2><button type="button" class="pp-x" aria-label="Close prototype controls" @click="P.open = false"><icon n="x"></icon></button></div>
<div class="pp-body"><section class="pp-sec">
<div class="pp-f"><label for="pp-s">Screen</label><select class="sel" id="pp-s" v-model="page"><option v-for="x in menus" :key="x.slug" :value="x.slug">{{ x.l }}</option></select></div>
<div class="pp-f"><label for="pp-c">Scenario</label><div class="pp-pick"><select class="sel" id="pp-c" v-model="scenario"><option v-for="s in scenarios" :key="s.id" :value="s.id">{{ s.label }}</option></select><button type="button" class="pp-re" aria-label="Restart this scenario" title="Restart this scenario" @click="restart"><icon n="refresh"></icon></button></div></div>
</section><section class="pp-sec"><tog v-model="P.reduce" label="Reduce motion"></tog></section></div></aside></transition>`
  };

  const App = {
    components: { ProtoPanel, RoleSwitch: PH.RoleSwitch },
    template: `
<div class="app fd" :class="{rm: P.reduce, 'pp-open': P.open}">
<a class="skip" href="#main-content" @click.prevent="focusMain">Skip to content</a>
<nav class="nav" :class="[{open: S.ui.nav, min: S.ui.navMin}, menuCls]" aria-label="Workspace">
<div class="brand"><div class="brand-mark"><svg viewBox="2 2.5 42 42" fill="none" stroke="url(#kd-g)" stroke-width="5" aria-hidden="true"><defs><linearGradient id="kd-g" gradientUnits="userSpaceOnUse" x1="7.5" y1="0" x2="38.5" y2="0"><stop offset="0" stop-color="#DF141B"/><stop offset=".17" stop-color="#EE2824"/><stop offset=".5" stop-color="#F36A21"/><stop offset="1" stop-color="#FAA21B"/></linearGradient></defs><path d="M10 18v11" stroke-linecap="round"/><path d="M22.5 18h-3a5.5 5.5 0 0 0 0 11h3M27.5 18h3.1a5.5 5.5 0 0 1 0 11h-3.1"/></svg></div>
<div class="brand-t"><b>{{ hospital }}</b><span>Staff workspace</span></div>
<button type="button" class="nav-b" aria-controls="nav-l" :aria-expanded="S.ui.nav ? 'true' : 'false'" @click="S.ui.nav = !S.ui.nav"><icon :n="S.ui.nav ? 'x' : 'menu'"></icon>Menu</button></div>
<div class="nav-s"><button type="button" class="nav-i nav-tg" aria-controls="nav-l" :aria-expanded="S.ui.navMin ? 'false' : 'true'" :aria-label="S.ui.navMin ? 'Expand menu' : 'Collapse menu'" @click="toggleNav" v-on="tipOn(S.ui.navMin ? 'Expand menu' : 'Collapse menu', true)"><icon :n="S.ui.navMin ? 'panelOpen' : 'panelShut'" :size="18"></icon></button>
<button type="button" class="nav-i nav-sb" aria-label="Search menu" @click="findMenu" v-on="tipOn('Search menu')"><icon n="search" :size="18"></icon></button>
<div class="nav-f"><icon n="search"></icon><input ref="navQ" type="text" v-model="q" placeholder="Search menu" aria-label="Search menu" :title="keyHint + ' to search'" :aria-keyshortcuts="keyHint === 'Ctrl K' ? 'Control+K' : 'Meta+K'" aria-controls="nav-l" autocomplete="off" spellcheck="false" maxlength="40" @keydown.esc.stop="escMenu" @keydown.enter.prevent="openFirst" @keydown.down.prevent="stepMenu(1)">
<button v-if="q" type="button" class="nav-x" aria-label="Clear search" @click="clearMenu"><icon n="x" :size="14"></icon></button></div>
<span class="sr" role="status">{{ q.trim() ? found.length + (found.length === 1 ? ' menu found' : ' menus found') : '' }}</span></div>
<div class="nav-l" id="nav-l" ref="navL" @keydown.down.prevent="stepMenu(1)" @keydown.up.prevent="stepMenu(-1)">
<div v-for="g in shown" :key="g.h" role="group" :aria-label="g.h"><div class="sh" aria-hidden="true"><span>{{ g.h }}</span></div>
<a v-for="it in g.items" :key="it.slug" class="ni" :class="['k-' + it.tone, {act: it.slug === S.page}]" :href="it.href" :aria-current="it.slug === S.page ? 'page' : null" @click="picked" v-on="tipOn(it.l)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="it.i"></svg><span class="ni-l">{{ it.l }}</span><span v-if="counts[it.slug]" class="nb">{{ counts[it.slug][0] }}<span class="sr">{{ counts[it.slug][1] }}</span></span></a></div>
<div v-if="!found.length" class="nav-0"><p>No menu matches “{{ q.trim() }}”.</p><button type="button" @click="clearMenu">Clear search</button></div>
</div>
<div class="nav-p">Powered by PositiveHealth</div>
</nav>
<div v-if="tip" class="nav-tip" aria-hidden="true" :style="{top: tip.y + 'px', left: tip.x + 'px'}">{{ tip.l }}</div>

<div class="col">
<header class="hdr"><div class="hdr-p"><button type="button" class="proto-btn" aria-label="Prototype controls" :aria-expanded="P.open ? 'true' : 'false'" @click="P.open = !P.open"><icon n="sliders"></icon><span>Prototype controls</span><kbd>P</kbd></button><role-switch></role-switch></div>
<div class="hdr-r"><button type="button" class="fd-emb" aria-haspopup="dialog" @click="S.ui.emergency = true"><icon n="warn" :size="18"></icon><span>Emergency</span></button><find-patient></find-patient><div class="anchor" data-pop><button type="button" class="um" aria-label="Your account" :aria-expanded="S.ui.menu ? 'true' : 'false'" @click="S.ui.menu = !S.ui.menu"><span class="ua" aria-hidden="true">{{ initials(me) }}</span><span style="font-size:13px;font-weight:700">{{ me.f }} {{ me.l }}</span><icon n="chevD" :size="14" class="chev" :class="{up: S.ui.menu}"></icon></button>
<transition name="pop"><div v-if="S.ui.menu" class="popover menu"><div style="padding:8px 10px 10px;border-bottom:1px solid #EDEFF4;margin-bottom:4px"><div style="font-size:13px;font-weight:700;overflow-wrap:anywhere">{{ me.f }} {{ me.l }}</div><div style="font-size:12px;color:#5A6080;margin-top:2px">{{ me.role }} · {{ me.dept }}</div></div>
<button type="button" class="mi" @click="signOut"><icon n="logout"></icon>Sign out</button></div></transition></div></div></header>
<main id="main-content" tabindex="-1" class="pg-main page">
<div class="ph"><div style="min-width:0"><h1 class="h1">{{ sub || menu.l }}</h1>
<nav aria-label="Breadcrumb" class="crumbs"><ol><li>Workspace</li><li v-if="sub"><icon n="chevR" :size="13" style="color:#8C93AE"></icon><a :href="menu.href">{{ menu.l }}</a></li><li><icon n="chevR" :size="13" style="color:#8C93AE"></icon><span aria-current="page" style="color:#3A3F5C">{{ sub || menu.l }}</span></li></ol></nav></div><div id="ph-a" class="fd-bar-a"></div></div>
<transition name="fade"><banner v-if="S.banner && S.banner.on === S.page" kind="ok" :on-close="() => { S.banner = null; }">{{ S.banner.text }}<template v-if="S.banner.act" #action><button type="button" class="b2 sm" @click="S.banner.act.run()">{{ S.banner.act.label }}</button></template></banner></transition>
<component :is="screen" :slug="own ? null : S.page" :key="S.page + S.run + S.load"></component></main>
</div>
<div id="layer"></div>
<proto-panel></proto-panel>

<transition name="modal"><sheet v-if="D" :title="D.title" @close="S.ui.dialog = null"><p class="fd-dt">{{ D.body }}</p><template #foot><button v-if="D.ok" type="button" class="b1" @click="S.ui.dialog = null">{{ D.ok }}</button><template v-else><button type="button" class="b2" @click="S.ui.dialog = null">Go back</button><button type="button" class="b1" :class="{bad: D.bad}" @click="yes">{{ D.yes }}</button></template></template></sheet></transition>

<transition name="modal"><quick-view v-if="S.ui.quick"></quick-view></transition>
<transition name="modal"><emergency-dialog v-if="S.ui.emergency"></emergency-dialog></transition>

<div class="toasts" role="status" aria-live="polite"><transition-group name="toast"><div v-for="t in S.ui.toasts" :key="t.id" class="toast" :class="t.kind"><icon :n="t.kind === 'success' ? 'checkC' : 'info'" :size="18" class="t-ic"></icon><span class="t-txt">{{ t.text }}</span><button v-if="t.act" type="button" class="t-act" @click="t.act.run(); dismiss(t.id)">{{ t.act.label }}</button><button type="button" class="t-x" aria-label="Dismiss" @click="dismiss(t.id)"><icon n="x" :size="14"></icon></button><span class="t-bar" :style="{animationDuration: t.ms + 'ms'}"></span></div></transition-group></div>
</div>`,
    setup() {
      const tip = ref(null), wide = window.matchMedia('(min-width:820px)'), mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
      const navL = ref(null), navQ = ref(null), q = ref('');
      const shown = computed(() => {
        const w = q.value.trim().toLowerCase(), all = PH.menuStyle.groups ? PH.MENU_GROUPS.map(([h, l]) => ({ h, items: l.map(PH.menu) })) : [{ h: 'Workspace', items: PH.MENUS }];
        return w ? all.map((g) => ({ h: g.h, items: g.items.filter((m) => (g.h + ' ' + m.l).toLowerCase().includes(w)) })).filter((g) => g.items.length) : all;
      });
      const found = computed(() => shown.value.reduce((a, g) => a.concat(g.items), []));
      const counts = computed(() => (PH.menuStyle.counts ? { 'waiting-room': PH.here().length && [PH.here().length, ' here'], appointments: PH.count('today') && [PH.count('today'), ' today'] } : {}));
      const findMenu = () => { tip.value = null; if (!wide.matches) S.ui.nav = true; else if (S.ui.navMin) PH.setNavMin(false); nextTick(() => { navQ.value.focus(); navQ.value.select(); }); };
      PH.findInMenu = findMenu;
      const tipOn = (l, always) => {
        const on = (e) => { if (!wide.matches || !(always || S.ui.navMin)) return; const r = e.currentTarget.getBoundingClientRect(); tip.value = { l, x: r.right + 10, y: r.top + r.height / 2 }; };
        const off = () => { tip.value = null; };
        return { mouseenter: on, mouseleave: off, focus: (e) => { if (e.currentTarget.matches(':focus-visible')) on(e); }, blur: off };
      };
      const own = computed(() => S.load === 'ready' && !!PH.screens[S.page]);
      return {
        S, P, tip, tipOn, own, D: computed(() => S.ui.dialog), menu: computed(() => PH.menu(S.page)), sub: computed(subOf),
        navL, navQ, q, shown, found, counts, menuCls: PH.menuCls, findMenu, keyHint: mac ? '⌘K' : 'Ctrl K',
        clearMenu: () => { q.value = ''; nextTick(() => navQ.value.focus()); },
        escMenu: () => { if (q.value) q.value = ''; else navQ.value.blur(); },
        openFirst: () => { if (!q.value.trim() || !found.value.length) return; const to = found.value[0].slug; q.value = ''; S.ui.nav = false; PH.go(to); },
        stepMenu: (by) => { const all = [...navL.value.querySelectorAll('.ni')], at = all.indexOf(document.activeElement) + by; if (at < 0) navQ.value.focus(); else if (all[at]) all[at].focus(); },
        me: PH.ME, hospital: PH.HOSPITAL, initials: PH.initials, dismiss: PH.dismissToast,
        screen: computed(() => (!PH.screens[S.page] ? 'SoonPage' : S.load === 'loading' ? 'LoadingPage' : S.load === 'error' ? 'ErrorPage' : PH.screens[S.page])),
        toggleNav: () => { tip.value = null; q.value = ''; PH.setNavMin(!S.ui.navMin); },
        picked: (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; q.value = ''; S.ui.nav = false; tip.value = null; },
        yes: () => { const d = S.ui.dialog; S.ui.dialog = null; d.run(); },
        signOut: () => { location.href = '../hospital-admin/login.html?as=front-desk'; },
        focusMain: () => document.getElementById('main-content').focus()
      };
    }
  };

  /* "/" goes to the search on the page, the input marked data-find. P opens the prototype controls. */
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('[data-pop]')) S.ui.menu = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.ui.menu) { e.stopPropagation(); S.ui.menu = false; document.querySelector('.um').focus(); } }, true);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('[aria-modal="true"]')) { e.preventDefault(); PH.findInMenu(); return; }
    if (/^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[aria-modal="true"]')) return;
    if (e.key === 'Escape') { P.open = false; S.ui.nav = false; }
    else if (e.key === '/') { const el = document.querySelector('[data-find]'); if (el) { e.preventDefault(); el.focus(); } }
    else if (e.key.toLowerCase() === 'p') P.open = !P.open;
  });

  /* A button that leads to another menu goes away with its page: put the focus on the new page */
  Vue.watch(() => S.page, () => { S.ui.menu = false; });
  Vue.watch(() => S.page, () => [60, 500].forEach((ms) => setTimeout(() => {
    const a = document.activeElement, m = document.getElementById('main-content');
    if (m && (!a || a === document.body)) m.focus({ preventScroll: true });
  }, ms)));

  PH.startRouter();
  const app = Vue.createApp(App);
  Object.keys(PH.shared).forEach((k) => app.component(k, PH.shared[k]));
  app.mount('#app');
})();
