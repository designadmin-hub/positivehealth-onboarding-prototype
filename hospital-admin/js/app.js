/* App shell: side menu, header, prototype controls, confirmation and toasts. Laid out like Platform Admin's. */
(function () {
  const { computed, watch, nextTick, onMounted, ref } = Vue;
  const S = PH.store, P = S.proto;

  const ProtoPanel = {
    components: { Icon: PH.Icon, Tog: PH.Tog },
    setup: () => ({
      P, nav: PH.NAV, scenarios: PH.SCENARIOS,
      page: computed({ get: () => S.page, set: (v) => PH.go(v) }),
      scenario: computed({ get: () => S.scenario, set: (v) => PH.setScenario(v) }),
      restart: () => { PH.setScenario(S.scenario); PH.toast('Scenario restarted.'); }
    }),
    template: `<transition name="drawer"><aside v-if="P.open" class="pp" role="dialog" aria-labelledby="pp-h">
<div class="pp-head"><h2 id="pp-h">Prototype controls</h2><button type="button" class="pp-x" aria-label="Close prototype controls" @click="P.open = false"><icon n="x"></icon></button></div>
<div class="pp-body"><section class="pp-sec">
<div class="pp-f"><label for="pp-s">Screen</label><select class="sel" id="pp-s" v-model="page"><optgroup v-for="g in nav" :key="g.h" :label="g.h"><option v-for="x in g.items" :key="x.slug" :value="x.slug">{{ x.l }}</option></optgroup></select></div>
<div class="pp-f"><label for="pp-c">Scenario</label><div class="pp-pick"><select class="sel" id="pp-c" v-model="scenario"><option v-for="s in scenarios" :key="s.id" :value="s.id">{{ s.label }}</option></select><button type="button" class="pp-re" aria-label="Restart this scenario" title="Restart this scenario" @click="restart"><icon n="refresh"></icon></button></div></div>
</section><section class="pp-sec"><tog v-model="P.reduce" label="Reduce motion"></tog></section></div></aside></transition>`
  };

  const App = {
    components: { OverviewPage: PH.OverviewPage, FacilitiesPage: PH.FacilitiesPage, DepartmentsPage: PH.DepartmentsPage, PeoplePage: PH.PeoplePage, BrandingPage: PH.BrandingPage, SoonPage: PH.SoonPage, ProtoPanel, RoleSwitch: PH.RoleSwitch, Icon: PH.Icon },
    template: `
<div class="app" :class="{rm: P.reduce, 'pp-open': P.open}">
<a class="skip" href="#main-content" @click.prevent="focusMain">Skip to content</a>
<nav class="nav" :class="[{open: S.ui.nav, min: S.ui.navMin}, menuCls]" aria-label="Hospital">
<div class="brand"><div class="brand-mark"><svg viewBox="2 2.5 42 42" fill="none" stroke="url(#kd-g)" stroke-width="5" aria-hidden="true"><defs><linearGradient id="kd-g" gradientUnits="userSpaceOnUse" x1="7.5" y1="0" x2="38.5" y2="0"><stop offset="0" stop-color="#DF141B"/><stop offset=".17" stop-color="#EE2824"/><stop offset=".5" stop-color="#F36A21"/><stop offset="1" stop-color="#FAA21B"/></linearGradient></defs><path d="M10 18v11" stroke-linecap="round"/><path d="M22.5 18h-3a5.5 5.5 0 0 0 0 11h3M27.5 18h3.1a5.5 5.5 0 0 1 0 11h-3.1"/></svg></div>
<div class="brand-t"><b>{{ hospital }}</b><span>Administration</span></div>
<button type="button" class="nav-b" aria-controls="nav-l" :aria-expanded="S.ui.nav ? 'true' : 'false'" @click="S.ui.nav = !S.ui.nav"><icon :n="S.ui.nav ? 'x' : 'menu'"></icon>Menu</button></div>
<div class="nav-s">
<button type="button" class="nav-i nav-tg" aria-controls="nav-l" :aria-expanded="S.ui.navMin ? 'false' : 'true'" :aria-label="S.ui.navMin ? 'Expand menu' : 'Collapse menu'" @click="toggleNav" v-on="tipOn(S.ui.navMin ? 'Expand menu' : 'Collapse menu', true)"><icon :n="S.ui.navMin ? 'panelOpen' : 'panelShut'" :size="18"></icon></button>
<button type="button" class="nav-i nav-sb" aria-label="Search menu" @click="findMenu" v-on="tipOn('Search menu')"><icon n="search" :size="18"></icon></button>
<div class="nav-f"><icon n="search"></icon><input ref="navQ" type="text" v-model="q" placeholder="Search menu" aria-label="Search menu" :title="keyHint + ' to search'" :aria-keyshortcuts="keyHint === 'Ctrl K' ? 'Control+K' : 'Meta+K'" aria-controls="nav-l" autocomplete="off" spellcheck="false" maxlength="40" @keydown.esc.stop="escMenu" @keydown.enter.prevent="openFirst" @keydown.down.prevent="stepMenu(1)">
<button v-if="q" type="button" class="nav-x" aria-label="Clear search" @click="clearMenu"><icon n="x" :size="14"></icon></button></div>
<span class="sr" role="status">{{ q.trim() ? found.length + (found.length === 1 ? ' menu found' : ' menus found') : '' }}</span></div>
<div class="nav-l" id="nav-l" ref="navL" @scroll.passive="tip = null" @keydown.down.prevent="stepMenu(1)" @keydown.up.prevent="stepMenu(-1)">
<div v-for="g in shown" :key="g.h" role="group" :aria-label="g.h"><div class="sh" aria-hidden="true"><span>{{ g.h }}</span></div>
<a v-for="it in g.items" :key="it.slug" class="ni" :class="['k-' + it.tone, {act: it.slug === S.page}]" :href="it.href" :aria-current="it.slug === S.page ? 'page' : null" @click="picked" v-on="tipOn(it.l)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="it.i"></svg><span class="ni-l">{{ it.l }}</span><span v-if="it.badge" class="nb">{{ it.badge }}</span><span v-else-if="counts[it.slug]" class="nb">{{ counts[it.slug] }}<span class="sr"> invited</span></span></a></div>
<div v-if="!found.length" class="nav-0"><p>No menu matches “{{ q.trim() }}”.</p><button type="button" @click="clearMenu">Clear search</button></div>
</div>
<div class="nav-p">Powered by PositiveHealth</div>
</nav>
<div v-if="tip" class="nav-tip" aria-hidden="true" :style="{top: tip.y + 'px', left: tip.x + 'px'}">{{ tip.l }}</div>

<div class="col">
<header class="hdr"><div class="hdr-p"><button type="button" class="proto-btn" aria-label="Prototype controls" :aria-expanded="P.open ? 'true' : 'false'" @click="P.open = !P.open"><icon n="sliders"></icon><span>Prototype controls</span><kbd>P</kbd></button><role-switch></role-switch></div>
<div class="hdr-r"><div class="hdr-d"><b>Fri, {{ today }}</b><span>{{ S.time }} IST</span></div>
<div class="anchor" data-pop><button type="button" class="um" aria-label="Your account" :aria-expanded="S.ui.menu ? 'true' : 'false'" @click="S.ui.menu = !S.ui.menu"><span class="ua" aria-hidden="true">{{ initials(me) }}</span><span style="font-size:13px;font-weight:700">{{ me.f }} {{ me.l }}</span><icon n="chevD" :size="14" class="chev" :class="{up: S.ui.menu}"></icon></button>
<transition name="pop"><div v-if="S.ui.menu" class="popover menu"><div style="padding:8px 10px 10px;border-bottom:1px solid #EDEFF4;margin-bottom:4px"><div style="font-size:13px;font-weight:700;overflow-wrap:anywhere">{{ me.f }} {{ me.l }}</div><div style="font-size:12px;color:#5A6080;margin-top:2px">{{ me.role }}</div></div>
<button type="button" class="mi" @click="signOut"><icon n="logout"></icon>Sign out</button></div></transition></div></div></header>
<div id="main-content" tabindex="-1" style="outline:0;flex:1;display:flex;flex-direction:column"><transition name="page" mode="out-in"><component :is="screen" :slug="screen === 'SoonPage' ? S.page : null" :key="S.page + S.run"></component></transition></div>
</div>
<div id="layer"></div>
<proto-panel></proto-panel>

<transition name="modal"><div v-if="M" class="mback" @mousedown.self="S.ui.modal = null" @keydown.tab="trap"><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="m-t" aria-describedby="m-b" ref="modalEl">
<h2 id="m-t">{{ M.title }}</h2><p id="m-b">{{ M.body }}</p><div class="m-foot"><button type="button" class="b2" ref="noBtn" @click="S.ui.modal = null">Cancel</button><button type="button" class="b1 bad" @click="confirm">{{ M.confirm }}</button></div></div></div></transition>

<div class="toasts" role="status" aria-live="polite"><transition-group name="toast"><div v-for="t in S.ui.toasts" :key="t.id" class="toast" :class="t.kind"><icon :n="t.kind === 'success' ? 'checkC' : 'info'" :size="18" class="t-ic"></icon><span class="t-txt">{{ t.text }}</span><button type="button" class="t-x" aria-label="Dismiss" @click="dismiss(t.id)"><icon n="x" :size="14"></icon></button><span class="t-bar" :style="{animationDuration: t.ms + 'ms'}"></span></div></transition-group></div>
</div>`,
    methods: { trap: PH.trapTab },
    setup() {
      const navL = ref(null), navQ = ref(null), noBtn = ref(null), q = ref(''), tip = ref(null);
      const wide = window.matchMedia('(min-width:820px)'), mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
      const M = computed(() => S.ui.modal);
      watch(M, (m) => { if (m) nextTick(() => noBtn.value && noBtn.value.focus()); });
      const shown = computed(() => {
        const w = q.value.trim().toLowerCase();
        return w ? PH.NAV.map((g) => ({ h: g.h, items: g.items.filter((it) => (g.h + ' ' + it.l).toLowerCase().includes(w)) })).filter((g) => g.items.length) : PH.NAV;
      });
      const found = computed(() => shown.value.reduce((a, g) => a.concat(g.items), []));
      const showActive = () => nextTick(() => {
        const box = navL.value, el = box && box.querySelector('.ni.act');
        if (!el) return;
        const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.top < b.top + 8) box.scrollTop -= b.top + 60 - r.top;
        else if (r.bottom > b.bottom - 30) box.scrollTop += r.bottom - b.bottom + 60;
      });
      watch(() => S.page, showActive);
      onMounted(showActive);
      const findMenu = () => { tip.value = null; if (!wide.matches) S.ui.nav = true; else if (S.ui.navMin) PH.setNavMin(false); nextTick(() => { navQ.value.focus(); navQ.value.select(); }); };
      PH.findInMenu = findMenu;
      const tipOn = (l, always) => {
        const on = (e) => { if (!wide.matches || !(always || S.ui.navMin)) return; const r = e.currentTarget.getBoundingClientRect(); tip.value = { l, x: r.right + 10, y: r.top + r.height / 2 }; };
        const off = () => { tip.value = null; };
        return { mouseenter: on, mouseleave: off, focus: (e) => { if (e.currentTarget.matches(':focus-visible')) on(e); }, blur: off };
      };
      return {
        S, P, M, q, tip, menuCls: PH.menuCls, counts: computed(() => (PH.menuStyle.counts ? { 'people-access': S.people.filter((p) => p.status === 'Invited').length } : {})), navL, navQ, noBtn, shown, found, findMenu, tipOn, me: PH.ME, today: PH.TODAY, hospital: PH.HOSPITAL, initials: PH.initials,
        keyHint: mac ? '⌘K' : 'Ctrl K', dismiss: PH.dismissToast,
        screen: computed(() => PH.menu(S.page).screen || 'SoonPage'),
        toggleNav: () => { tip.value = null; q.value = ''; PH.setNavMin(!S.ui.navMin); showActive(); },
        clearMenu: () => { q.value = ''; nextTick(() => navQ.value.focus()); },
        escMenu: () => { if (q.value) q.value = ''; else navQ.value.blur(); },
        picked: (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; q.value = ''; S.ui.nav = false; tip.value = null; },
        openFirst: () => { if (!q.value.trim() || !found.value.length) return; const to = found.value[0].slug; q.value = ''; S.ui.nav = false; PH.go(to); },
        stepMenu: (by) => { const all = [...navL.value.querySelectorAll('.ni')], at = all.indexOf(document.activeElement) + by; if (at < 0) navQ.value.focus(); else if (all[at]) all[at].focus(); },
        confirm: () => { const m = S.ui.modal; S.ui.modal = null; m.run(); },
        signOut: () => { location.href = 'login.html'; },
        focusMain: () => document.getElementById('main-content').focus()
      };
    }
  };

  document.addEventListener('mousedown', (e) => { if (!e.target.closest('[data-pop]')) S.ui.menu = false; });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e.target.tagName);
    if (e.key === 'Escape') {
      if (e.target.tagName === 'OPTION') return;
      const x = document.querySelector('.pd-h .pp-x');
      if (S.ui.modal) S.ui.modal = null; else if (x) x.click(); else if (S.ui.menu) S.ui.menu = false; else P.open = false;
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !S.ui.modal && !S.drawer) { e.preventDefault(); PH.findInMenu(); }
    else if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'p') P.open = !P.open;
  });

  PH.startRouter();
  Vue.createApp(App).mount('#app');
})();
