/* The front desk's shell: side menu, header, prototype controls, messages. Laid out like Hospital Admin's. */
(function () {
  const { computed, ref } = Vue;
  const S = PH.store, P = S.proto;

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
<nav class="nav" :class="{open: S.ui.nav, min: S.ui.navMin}" aria-label="Workspace">
<div class="brand"><div class="brand-mark"><svg viewBox="2 2.5 42 42" fill="none" stroke="url(#kd-g)" stroke-width="5" aria-hidden="true"><defs><linearGradient id="kd-g" gradientUnits="userSpaceOnUse" x1="7.5" y1="0" x2="38.5" y2="0"><stop offset="0" stop-color="#DF141B"/><stop offset=".17" stop-color="#EE2824"/><stop offset=".5" stop-color="#F36A21"/><stop offset="1" stop-color="#FAA21B"/></linearGradient></defs><path d="M10 18v11" stroke-linecap="round"/><path d="M22.5 18h-3a5.5 5.5 0 0 0 0 11h3M27.5 18h3.1a5.5 5.5 0 0 1 0 11h-3.1"/></svg></div>
<div class="brand-t"><b>{{ hospital }}</b><span>Staff workspace</span></div>
<button type="button" class="nav-b" aria-controls="nav-l" :aria-expanded="S.ui.nav ? 'true' : 'false'" @click="S.ui.nav = !S.ui.nav"><icon :n="S.ui.nav ? 'x' : 'menu'"></icon>Menu</button></div>
<div class="nav-s"><button type="button" class="nav-i nav-tg" aria-controls="nav-l" :aria-expanded="S.ui.navMin ? 'false' : 'true'" :aria-label="S.ui.navMin ? 'Expand menu' : 'Collapse menu'" @click="toggleNav" v-on="tipOn(S.ui.navMin ? 'Expand menu' : 'Collapse menu', true)"><icon :n="S.ui.navMin ? 'panelOpen' : 'panelShut'" :size="18"></icon></button><span class="fd-ws" aria-hidden="true">Workspace</span></div>
<div class="nav-l" id="nav-l">
<a v-for="it in menus" :key="it.slug" class="ni" :class="{act: it.slug === S.page}" :href="it.href" :aria-current="it.slug === S.page ? 'page' : null" @click="picked" v-on="tipOn(it.l)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="it.i"></svg><span class="ni-l">{{ it.l }}</span></a></div>
<div class="nav-p">Powered by PositiveHealth</div>
</nav>
<div v-if="tip" class="nav-tip" aria-hidden="true" :style="{top: tip.y + 'px', left: tip.x + 'px'}">{{ tip.l }}</div>

<div class="col">
<header class="hdr"><h1 class="fd-h1">{{ menu.l }}</h1>
<div class="hdr-r"><button type="button" class="proto-btn" aria-label="Prototype controls" :aria-expanded="P.open ? 'true' : 'false'" @click="P.open = !P.open"><icon n="sliders"></icon><span>Prototype controls</span><kbd>P</kbd></button><role-switch></role-switch>
<div class="hdr-d"><b>{{ today }}</b><span>{{ S.time }} IST</span></div>
<div class="fd-me"><span class="ua" aria-hidden="true">{{ initials(me) }}</span><span><b>{{ me.f }} {{ me.l }}</b><span>{{ me.role }} · {{ me.dept }}</span></span></div>
<button type="button" class="fd-out" aria-label="Sign out" @click="signOut"><icon n="logout"></icon><span>Sign out</span></button></div></header>
<main id="main-content" tabindex="-1" class="pg-main page">
<transition name="fade"><banner v-if="S.banner && S.banner.on === S.page" kind="ok" :on-close="() => { S.banner = null; }">{{ S.banner.text }}<template v-if="S.banner.act" #action><button type="button" class="b2 sm" @click="S.banner.act.run()">{{ S.banner.act.label }}</button></template></banner></transition>
<component :is="screen" :slug="own ? null : S.page" :key="S.page + S.run + S.load"></component></main>
</div>
<div id="layer"></div>
<proto-panel></proto-panel>

<transition name="modal"><sheet v-if="D" :title="D.title" @close="S.ui.dialog = null"><p class="fd-dt">{{ D.body }}</p><template #foot><button v-if="D.ok" type="button" class="b1" @click="S.ui.dialog = null">{{ D.ok }}</button><template v-else><button type="button" class="b2" @click="S.ui.dialog = null">Go back</button><button type="button" class="b1" :class="{bad: D.bad}" @click="yes">{{ D.yes }}</button></template></template></sheet></transition>

<div class="toasts" role="status" aria-live="polite"><transition-group name="toast"><div v-for="t in S.ui.toasts" :key="t.id" class="toast" :class="t.kind"><icon :n="t.kind === 'success' ? 'checkC' : 'info'" :size="18" class="t-ic"></icon><span class="t-txt">{{ t.text }}</span><button v-if="t.act" type="button" class="t-act" @click="t.act.run(); dismiss(t.id)">{{ t.act.label }}</button><button type="button" class="t-x" aria-label="Dismiss" @click="dismiss(t.id)"><icon n="x" :size="14"></icon></button><span class="t-bar" :style="{animationDuration: t.ms + 'ms'}"></span></div></transition-group></div>
</div>`,
    setup() {
      const tip = ref(null), wide = window.matchMedia('(min-width:820px)');
      const tipOn = (l, always) => {
        const on = (e) => { if (!wide.matches || !(always || S.ui.navMin)) return; const r = e.currentTarget.getBoundingClientRect(); tip.value = { l, x: r.right + 10, y: r.top + r.height / 2 }; };
        const off = () => { tip.value = null; };
        return { mouseenter: on, mouseleave: off, focus: (e) => { if (e.currentTarget.matches(':focus-visible')) on(e); }, blur: off };
      };
      const own = computed(() => S.load === 'ready' && !!PH.screens[S.page]);
      return {
        S, P, tip, tipOn, own, D: computed(() => S.ui.dialog), menu: computed(() => PH.menu(S.page)), menus: PH.MENUS,
        me: PH.ME, today: PH.dayFull(PH.TODAY), hospital: PH.HOSPITAL, initials: PH.initials, dismiss: PH.dismissToast,
        screen: computed(() => (!PH.screens[S.page] ? 'SoonPage' : S.load === 'loading' ? 'LoadingPage' : S.load === 'error' ? 'ErrorPage' : PH.screens[S.page])),
        toggleNav: () => { tip.value = null; PH.setNavMin(!S.ui.navMin); },
        picked: () => { S.ui.nav = false; tip.value = null; },
        yes: () => { const d = S.ui.dialog; S.ui.dialog = null; d.run(); },
        signOut: () => { location.href = '../hospital-admin/login.html?as=front-desk'; },
        focusMain: () => document.getElementById('main-content').focus()
      };
    }
  };

  /* "/" goes to the search on the page, the input marked data-find. P opens the prototype controls. */
  document.addEventListener('keydown', (e) => {
    if (/^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[aria-modal="true"]')) return;
    if (e.key === 'Escape') { P.open = false; S.ui.nav = false; }
    else if (e.key === '/') { const el = document.querySelector('[data-find]'); if (el) { e.preventDefault(); el.focus(); } }
    else if (e.key.toLowerCase() === 'p') P.open = !P.open;
  });

  /* A button that leads to another menu goes away with its page: put the focus on the new page */
  Vue.watch(() => S.page, () => [60, 500].forEach((ms) => setTimeout(() => {
    const a = document.activeElement, m = document.getElementById('main-content');
    if (m && (!a || a === document.body)) m.focus({ preventScroll: true });
  }, ms)));

  PH.startRouter();
  const app = Vue.createApp(App);
  Object.keys(PH.shared).forEach((k) => app.component(k, PH.shared[k]));
  app.mount('#app');
})();
