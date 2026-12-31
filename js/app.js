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
      { l: 'Platform Users and Roles', i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' },
      { l: 'SSO Configuration', i: '<circle cx="8" cy="15.5" r="4.5"/><path d="M11.2 12.3L20 3.5M16 7.5l3 3M13.5 10l2 2"/>' },
      { l: 'Audit Logs', i: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 13.5h6M9 17h4"/>' },
      { l: 'API Keys and Webhooks', i: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>' },
      { l: 'Emergency Access Log', i: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>' }
    ] },
    { h: 'Integrations and Operations', items: [
      { l: 'Integrations', i: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>' },
      { l: 'Notification Templates', i: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>' },
      { l: 'System Health', i: '<path d="M3 12h4l3-8 4 16 3-8h4"/>' }
    ] },
    { h: 'Commercial and Support', items: [
      { l: 'Plans and Pricing', i: '<path d="M4 4h8l8.5 8.5-8 8L4 12zM8.5 8.5h.01"/>' },
      { l: 'Orders and Quotes', i: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5"/>' },
      { l: 'Trials', i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
      { l: 'Subscriptions', i: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>' },
      { l: 'Renewals', i: '<path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4"/>' },
      { l: 'Platform Billing', i: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>' },
      { l: 'Support Access', i: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8h.01"/>' },
      { l: 'Helpdesk and SLAs', i: '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>' },
      { l: 'Knowledge Base', i: '<path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14"/>' }
    ] },
    { h: 'Partners', items: [
      { l: 'Partners and Resellers', i: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4"/>' },
      { l: 'Demo Environments', i: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9"/>' }
    ] },
    { h: 'Settings', items: [
      { l: 'Platform Settings', i: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.8l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.8v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>' }
    ] }
  ];

  /* Every menu opens something: Provider Onboarding and the flows in PH.FLOWS are built, the rest open a page that says it's still to come */
  NAV.forEach((g) => g.items.forEach((it) => { it.group = g.h; it.slug = it.l.toLowerCase().replace(/[^a-z0-9]+/g, '-'); it.flow = PH.FLOWS.find((f) => f.menu === it.slug); it.href = it.home ? '#/onboarding' : it.flow ? '#/' + it.flow.path : '#/menu/' + it.slug; }));
  /* A flow can keep its own number in the menu. Until it does, the one written in NAV shows. */
  const badgeOf = (it) => (it.flow && it.flow.badge ? it.flow.badge() : it.badge || 0);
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
    components: Object.assign({ ListScreen: PH.ListScreen, MenuScreen, ProtoPanel: PH.ProtoPanel, Icon: PH.Icon }, PH.FLOWS.reduce((a, f) => Object.assign(a, f.screens), {}), PH.STEPS.reduce((a, s) => Object.assign(a, { [s.screen]: PH[s.screen] }), {})),
    template: `
<div class="app" :class="{rm: P.reduce, 'pp-open': P.open}">
<a class="skip" href="#main-content" @click.prevent="focusMain">Skip to content</a>
<nav class="nav" ref="navEl" :class="{open: S.ui.nav, min: S.ui.navMin}" aria-label="Platform">
<div class="brand"><div class="brand-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4650C6" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></div>
<div class="brand-t"><b>PositiveHealth</b><span>Platform Administration</span></div>
<button type="button" class="nav-b" aria-controls="nav-l" :aria-expanded="S.ui.nav ? 'true' : 'false'" @click="S.ui.nav = !S.ui.nav"><icon :n="S.ui.nav ? 'x' : 'menu'"></icon>Menu</button></div>
<div class="nav-s">
<button type="button" class="nav-i nav-tg" aria-controls="nav-l" :aria-expanded="S.ui.navMin ? 'false' : 'true'" :aria-label="S.ui.navMin ? 'Expand menu' : 'Collapse menu'" @click="toggleNav" v-on="tipOn(S.ui.navMin ? 'Expand menu' : 'Collapse menu', true)"><icon :n="S.ui.navMin ? 'panelOpen' : 'panelShut'" :size="18"></icon></button>
<button type="button" class="nav-i nav-sb" aria-label="Search menu" @click="findMenu" v-on="tipOn('Search menu')"><icon n="search" :size="18"></icon></button>
<div class="nav-f"><icon n="search"></icon><input ref="navQ" type="text" v-model="q" placeholder="Search menu" aria-label="Search menu" :title="keyHint + ' to search'" :aria-keyshortcuts="keyHint === 'Ctrl K' ? 'Control+K' : 'Meta+K'" aria-controls="nav-l" autocomplete="off" spellcheck="false" maxlength="40" @keydown.esc.stop="escMenu" @keydown.enter.prevent="openFirst" @keydown.down.prevent="stepMenu(1)">
<button v-if="q" type="button" class="nav-x" aria-label="Clear search" @click="clearMenu"><icon n="x" :size="14"></icon></button></div>
<span class="sr" role="status">{{ q.trim() ? (found.length === 1 ? '1 menu found' : found.length + ' menus found') : '' }}</span>
</div>
<div class="nav-l" id="nav-l" ref="navL" @scroll.passive="tip = null" @keydown.down.prevent="stepMenu(1)" @keydown.up.prevent="stepMenu(-1)">
<div v-for="g in shown" :key="g.h" role="group" :aria-label="g.h"><div class="sh" aria-hidden="true"><span>{{ g.h }}</span></div>
<a v-for="it in g.items" :key="it.l" class="ni" :class="{act: isActive(it)}" :href="it.href" :aria-current="isActive(it) && S.route.name !== 'org' ? 'page' : null" @click="picked" v-on="tipOn(it.l)">
<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="it.i"></svg><span class="ni-l"><template v-if="it.cut">{{ it.cut[0] }}<mark>{{ it.cut[1] }}</mark>{{ it.cut[2] }}</template><template v-else>{{ it.l }}</template></span>
<span v-if="it.home" class="nb" :key="count">{{ count }}</span><span v-else-if="badgeOf(it)" class="nb" :key="badgeOf(it)">{{ badgeOf(it) }}</span>
</a>
</div>
<div v-if="!found.length" class="nav-0"><p>No menu matches “{{ q.trim() }}”.</p><button type="button" @click="clearMenu">Clear search</button></div>
</div>
</nav>
<div v-if="tip" class="nav-tip" aria-hidden="true" :style="{top: tip.y + 'px', left: tip.x + 'px'}">{{ tip.l }}</div>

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
      const flow = computed(() => PH.flowOf(S.route.name));
      const screen = computed(() => (flow.value ? flow.value.screen(S.route) : S.route.name === 'org' ? PH.stepOf(S.route.step).screen : S.route.name === 'list' ? 'ListScreen' : S.route.name === 'menu' ? 'MenuScreen' : null));
      /* A new scenario gets a fresh page: reusing the old one could leave a section's fields without a layout in Chrome */
      const screenKey = computed(() => (flow.value ? flow.value.key(S.route) : S.route.name + ':' + (S.route.id || '') + (S.route.name === 'org' ? ':' + S.route.step + ':' + S.org.run : '')));
      const M = computed(() => S.ui.modal);
      /* Final review can also be seen as the reviewer sees it */
      const who = computed(() => { const O = S.org, rev = S.route.name === 'org' && O.step === 'review' && O.state.as === 'rev', name = rev ? O.state.rev : PH.ME; return { name, i: PH.initials(name), role: rev ? 'Reviewer' : (flow.value && flow.value.roleName && flow.value.roleName()) || 'Platform Super Admin' }; });
      const count = computed(() => S.list.providers.length || PH.PROVIDERS.length);
      const closeModal = () => { if (S.ui.modal && !S.ui.modal.busy) S.ui.modal = null; };
      watch(M, (m) => { if (m) nextTick(() => okBtn.value && okBtn.value.focus()); });
      /* ---------- Side menu: search, and collapsing to icons ---------- */
      const navEl = ref(null), navL = ref(null), navQ = ref(null), q = ref(''), tip = ref(null);
      const wide = window.matchMedia('(min-width:820px)'), mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
      const shown = computed(() => {
        const w = q.value.trim().replace(/\s+/g, ' ').toLowerCase();
        if (!w) return NAV;
        return NAV.map((g) => ({ h: g.h, items: g.items.map((it) => {
          const at = it.l.toLowerCase().indexOf(w);
          if (at < 0) return g.h.toLowerCase().indexOf(w) > -1 ? it : null;
          return Object.assign({}, it, { cut: [it.l.slice(0, at), it.l.slice(at, at + w.length), it.l.slice(at + w.length)] });
        }).filter(Boolean) })).filter((g) => g.items.length);
      });
      const found = computed(() => shown.value.reduce((a, g) => a.concat(g.items), []));
      /* Keeps the current menu in sight without moving the page */
      const showActive = (top) => nextTick(() => {
        const box = navL.value, el = box && box.querySelector('.ni.act');
        if (box && top === true) box.scrollTop = 0;
        if (!el) return;
        const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.top < b.top + 8) box.scrollTop -= b.top + 60 - r.top;
        else if (r.bottom > b.bottom - 30) box.scrollTop += r.bottom - b.bottom + 60;
      });
      const toggleNav = () => { tip.value = null; q.value = ''; PH.setNavMin(!S.ui.navMin); showActive(true); };
      const findMenu = () => { tip.value = null; if (!wide.matches) S.ui.nav = true; else if (S.ui.navMin) PH.setNavMin(false); nextTick(() => { if (navQ.value) { navQ.value.focus(); navQ.value.select(); } }); };
      PH.findInMenu = findMenu;
      const clearMenu = () => { q.value = ''; nextTick(() => navQ.value && navQ.value.focus()); };
      const escMenu = () => { if (q.value) q.value = ''; else navQ.value.blur(); };
      const picked = (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; q.value = ''; S.ui.nav = false; tip.value = null; };
      const openFirst = () => { if (!q.value.trim() || !found.value.length) return; const to = found.value[0].href; q.value = ''; S.ui.nav = false; PH.go(to); };
      /* Up and Down move through the menus, and back up into the search */
      const stepMenu = (by) => {
        const all = [...navL.value.querySelectorAll('.ni')], at = all.indexOf(document.activeElement) + by;
        if (at < 0) navQ.value.focus(); else if (all[at]) all[at].focus();
      };
      /* While collapsed, the name shows beside the icon */
      const tipOn = (l, always) => {
        const on = (e) => { if (!wide.matches || !(always || S.ui.navMin)) return; const r = e.currentTarget.getBoundingClientRect(); tip.value = { l, x: r.right + 10, y: r.top + r.height / 2 }; };
        const off = () => { tip.value = null; };
        return { mouseenter: on, mouseleave: off, focus: (e) => { if (e.currentTarget.matches(':focus-visible')) on(e); }, blur: off };
      };
      watch(() => [S.route.name, S.route.id], () => showActive());
      onMounted(() => showActive());
      const isActive = (it) => (flow.value ? it.flow === flow.value : S.route.name === 'menu' ? it.slug === S.route.id : !!it.home);
      const menuSoon = (l) => { S.ui.menu = false; PH.soon(l); };
      const focusMain = () => { const el = document.getElementById('main-content'); if (el) el.focus(); };
      return {
        S, P, M, who, okBtn, hdr, hdrAway, hdrOver, screen, screenKey, count, badgeOf, closeModal, navEl, navL, navQ, q, tip, shown, found, toggleNav, findMenu, clearMenu, escMenu, picked, openFirst, stepMenu, tipOn, keyHint: mac ? '⌘K' : 'Ctrl K', isActive, menuSoon, focusMain,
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
      /* In the other flows, Esc presses the close button of whatever is on top */
      const shut = PH.flowOf(S.route.name) && (document.querySelector('.mback [data-esc]') || document.querySelector('.pd-h .pp-x'));
      if (shut) { shut.click(); return; }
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
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K') && !S.ui.modal) { e.preventDefault(); PH.findInMenu(); return; }
    if (!typing && e.key === '/' && (S.route.name === 'list' || PH.flowOf(S.route.name))) {
      const box = document.querySelector('.search input');
      if (box) { e.preventDefault(); box.focus(); }
    }
  });

  PH.startRouter();
  Vue.createApp(App).mount('#app');
})();
