/* App shell: sidebar, header, page transitions, modal and toasts. */
(function () {
  const { computed, watch, nextTick, onMounted, ref } = Vue;

  const NAV = [
    { h: 'Overview', items: [
      { l: 'Platform Dashboard', i: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' },
      { l: 'Approvals', i: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', badge: 3 }
    ] },
    { h: 'Healthcare Providers', items: [
      { l: 'Providers', i: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4"/>' },
      { l: 'Provider Onboarding', i: '<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>', home: true },
      { l: 'Hospital Administrators', i: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2"/>' },
      { l: 'Domains and Deployments', i: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>' }
    ] },
    { h: 'Products', items: [
      { l: 'Module Catalogue', i: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>' },
      { l: 'Module Entitlements', i: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>' },
      { l: 'Apps and Channels', i: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/>' },
      { l: 'Feature Flags', i: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>' },
      { l: 'Masters and Terminology', i: '<path d="M4 19V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/>' },
      { l: 'Clinical Content Library', i: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6"/>' },
      { l: 'Releases and Rollouts', i: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>' }
    ] },
    { h: 'Insights', items: [
      { l: 'Usage and Adoption', i: '<path d="M3 3v18h18M7 16v-4M12 16V8M17 16v-7"/>' },
      { l: 'Benchmarks', i: '<path d="M4 20V10M10 20V4M16 20v-8M2 20h20"/>' }
    ] },
    { h: 'Compliance and Consent', items: [
      { l: 'ABDM Registries', i: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>' },
      { l: 'Consent and Privacy', i: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12l3 3 5-6"/>' },
      { l: 'Retention and Backups', i: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>' }
    ] },
    { h: 'Artificial Intelligence', items: [
      { l: 'AI Governance', i: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>' }
    ] },
    { h: 'Identity and Security', items: [
      { l: 'Platform Users and Roles', i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' }
    ] }
  ];

  /* Every menu opens something: Provider Onboarding is the built screen, the rest open a page that says it's still to come */
  NAV.forEach((g) => g.items.forEach((it) => { it.group = g.h; it.slug = it.l.toLowerCase().replace(/[^a-z0-9]+/g, '-'); it.href = it.home ? '#/onboarding' : '#/menu/' + it.slug; }));
  const MENUS = NAV.reduce((a, g) => a.concat(g.items), []).filter((it) => !it.home);
  PH.findMenu = (slug) => MENUS.find((it) => it.slug === slug) || null;

  const MenuScreen = {
    components: { Icon: PH.Icon },
    template: `
<main class="page" style="padding:20px 28px 40px;display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0">
<h1 class="h1">{{ it.l }}</h1>
<nav aria-label="Breadcrumb" class="crumbs"><ol><li>{{ it.group }}</li><li><icon n="chevR" :size="13" style="color:#8C93AE"></icon><span aria-current="page" style="color:#3A3F5C">{{ it.l }}</span></li></ol></nav>
</div></div>
<section class="card state">
<span class="state-ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px" v-html="it.i"></svg></span>
<h3>This screen isn’t designed yet</h3>
<p>{{ it.l }} will open here. For now, you can click through Provider Onboarding.</p>
<button type="button" class="b1" @click="home">Open Provider Onboarding</button>
</section>
</main>`,
    setup() {
      /* Fixed for this page's life, so it doesn't change while the page fades out */
      return { it: PH.findMenu(PH.store.route.id), home: () => PH.go('#/onboarding') };
    }
  };

  const App = {
    components: Object.assign({ ListScreen: PH.ListScreen, MenuScreen, ProtoPanel: PH.ProtoPanel, Icon: PH.Icon }, PH.STEPS.reduce((a, s) => Object.assign(a, { [s.screen]: PH[s.screen] }), {})),
    template: `
<div class="app" :class="{rm: P.reduce, 'pp-open': P.open}">
<a class="skip" href="#main-content" @click.prevent="focusMain">Skip to content</a>
<nav class="nav" :class="{open: S.ui.nav}" aria-label="Platform">
<div class="brand"><div class="brand-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4650C6" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></div>
<div class="brand-t"><b>PositiveHealth</b><span>Platform Administration</span></div>
<button type="button" class="nav-b" aria-controls="nav-l" :aria-expanded="S.ui.nav ? 'true' : 'false'" @click="S.ui.nav = !S.ui.nav"><icon :n="S.ui.nav ? 'x' : 'menu'"></icon>Menu</button></div>
<div class="nav-l" id="nav-l">
<div v-for="g in nav" :key="g.h" role="group" :aria-label="g.h"><div class="sh" aria-hidden="true">{{ g.h }}</div>
<a v-for="it in g.items" :key="it.l" class="ni" :class="{act: isActive(it)}" :href="it.href" :aria-current="isActive(it) && S.route.name !== 'org' ? 'page' : null" @click="S.ui.nav = false">
<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="it.i"></svg><span class="ni-l">{{ it.l }}</span>
<span v-if="it.home" class="nb" :key="count">{{ count }}</span><span v-else-if="it.badge" class="nb">{{ it.badge }}</span>
</a>
</div>
</div>
</nav>

<div class="col">
<header class="hdr" ref="hdr" :class="{away: hdrAway && !S.ui.menu, over: hdrOver}">
<button type="button" class="proto-btn" :aria-expanded="P.open ? 'true' : 'false'" @click="P.open = !P.open"><icon n="sliders"></icon>Prototype controls<kbd>P</kbd></button>
<div class="anchor" data-pop>
<button type="button" class="um" aria-haspopup="true" :aria-expanded="S.ui.menu ? 'true' : 'false'" @click="S.ui.menu = !S.ui.menu"><span class="ua" aria-hidden="true">{{ who.i }}</span><span style="font-size:13px;font-weight:700">{{ who.name }}</span><icon n="chevD" :size="14" class="chev" :class="{up: S.ui.menu}" style="color:#DDE0FB"></icon></button>
<transition name="pop"><div v-if="S.ui.menu" class="popover menu">
<div style="padding:8px 10px 10px;border-bottom:1px solid #EDEFF4;margin-bottom:4px"><div style="font-size:13px;font-weight:700">{{ who.name }}</div><div style="font-size:12px;color:#5A6080">{{ who.role }}</div></div>
<button type="button" class="mi" @click="menuSoon('Your profile')"><icon n="user"></icon>My profile</button>
<button type="button" class="mi" @click="menuSoon('Signing out')"><icon n="logout"></icon>Sign out</button>
</div></transition>
</div>
</header>
<div id="main-content" tabindex="-1" style="outline:0;flex:1;display:flex;flex-direction:column">
<transition name="page" mode="out-in">
<component :is="screen" v-if="screen" :key="screenKey"></component>
</transition>
</div>
</div>

<proto-panel></proto-panel>

<transition name="modal">
<div v-if="M" class="mback" @mousedown.self="closeModal">
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t">
<h2 id="m-t">{{ M.title }}</h2>
<p v-for="t in M.body" :key="t">{{ t }}</p>
<div v-if="M.error" class="m-err" data-fx role="alert"><icon n="xC"></icon><span>{{ M.error }}</span></div>
<div class="m-foot"><button type="button" class="b2" :disabled="M.busy" @click="closeModal">Cancel</button><button type="button" class="b1" ref="okBtn" :disabled="M.busy" @click="M.onConfirm"><span v-if="M.busy" class="spin"></span>{{ M.busy ? M.busyLabel : (M.error ? 'Try again' : M.confirm) }}</button></div>
</div>
</div>
</transition>

<div class="toasts" role="status" aria-live="polite">
<transition-group name="toast">
<div v-for="t in S.ui.toasts" :key="t.id" class="toast" :class="t.kind">
<icon :n="toastIcon[t.kind]" :size="18" class="t-ic"></icon>
<span class="t-txt">{{ t.text }}</span>
<button v-if="t.action" type="button" class="t-act" @click="t.action.run(); dismiss(t.id)">{{ t.action.label }}</button>
<button type="button" class="t-x" aria-label="Dismiss" @click="dismiss(t.id)"><icon n="x" :size="14"></icon></button>
<span class="t-bar" :style="{animationDuration: t.ms + 'ms'}"></span>
</div>
</transition-group>
</div>
</div>`,
    setup() {
      const S = PH.store, P = S.proto;
      const okBtn = ref(null);
      /* The header leaves on the way down and slides back in on the way up. Small jitters don't count.
         holdHeader() keeps it away while the page scrolls itself to a section; a wheel or a swipe ends that. */
      const hdr = ref(null), hdrAway = ref(false), hdrOver = ref(false);
      let from = window.scrollY, last = from, hold = 0;
      PH.holdHeader = () => { hold = Date.now() + 1200; };
      const onScroll = () => {
        if (!hdr.value) return;
        const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
        const top = hdr.value.parentNode.offsetTop, h = hdr.value.offsetHeight;
        if ((y > last) !== (last > from)) from = last;
        last = y;
        hdrOver.value = y > top;
        if (y <= top) hdrAway.value = false;
        else if (Date.now() < hold) { if (y > top + h) hdrAway.value = true; from = y; }
        else if (y - from > 6 && y > top + h) hdrAway.value = true;
        else if (from - y > 6) hdrAway.value = false;
      };
      const release = () => { hold = 0; };
      onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('wheel', release, { passive: true }); window.addEventListener('touchmove', release, { passive: true }); });
      const screen = computed(() => (S.route.name === 'org' ? PH.stepOf(S.route.step).screen : S.route.name === 'list' ? 'ListScreen' : S.route.name === 'menu' ? 'MenuScreen' : null));
      /* A new scenario gets a fresh page: reusing the old one could leave a section's fields without a layout in Chrome */
      const screenKey = computed(() => S.route.name + ':' + (S.route.id || '') + (S.route.name === 'org' ? ':' + S.route.step + ':' + S.org.run : ''));
      const M = computed(() => S.ui.modal);
      /* Final review can also be seen as the reviewer sees it */
      const who = computed(() => { const O = S.org, rev = S.route.name === 'org' && O.step === 'review' && O.state.as === 'rev', name = rev ? O.state.rev : PH.ME; return { name, i: PH.initials(name), role: rev ? 'Reviewer' : 'Platform Super Admin' }; });
      const count = computed(() => S.list.providers.length || PH.PROVIDERS.length);
      const closeModal = () => { if (S.ui.modal && !S.ui.modal.busy) S.ui.modal = null; };
      watch(M, (m) => { if (m) nextTick(() => okBtn.value && okBtn.value.focus()); });
      const isActive = (it) => (S.route.name === 'menu' ? it.slug === S.route.id : !!it.home);
      const menuSoon = (l) => { S.ui.menu = false; PH.soon(l); };
      const focusMain = () => { const el = document.getElementById('main-content'); if (el) el.focus(); };
      return {
        S, P, M, who, okBtn, hdr, hdrAway, hdrOver, screen, screenKey, count, nav: NAV, closeModal, isActive, menuSoon, focusMain,
        dismiss: PH.dismissToast,
        toastIcon: { success: 'checkC', info: 'info', warn: 'alert', error: 'xC' }
      };
    }
  };

  /* Close popovers on outside click, and keyboard shortcuts */
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('[data-pop]')) return;
    PH.store.ui.menu = false;
    PH.store.list.filterOpen = false;
  });
  document.addEventListener('keydown', (e) => {
    const S = PH.store;
    if (e.key === 'Escape') {
      if (e.target.tagName === 'OPTION' || e.target.closest('[popover]') || document.querySelector('[popover]:popover-open')) return;
      if (S.ui.modal && !S.ui.modal.busy) { S.ui.modal = null; return; }
      if (S.route.name === 'org' && S.org.state.view) { S.org.state.view = null; return; }
      if (S.route.name === 'org' && S.org.state.drawer) { const x = document.querySelector('.pd-h .pp-x'); if (x) x.click(); return; }
      if (S.ui.menu || S.list.filterOpen) { S.ui.menu = false; S.list.filterOpen = false; return; }
      if (S.proto.open) S.proto.open = false;
      return;
    }
    const typing = /^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'p' || e.key === 'P')) {
      e.preventDefault();
      S.proto.open = !S.proto.open;
    }
    if (!typing && e.key === '/' && S.route.name === 'list') {
      const box = document.querySelector('.search input');
      if (box) { e.preventDefault(); box.focus(); }
    }
  });

  PH.startRouter();
  Vue.createApp(App).mount('#app');
})();
