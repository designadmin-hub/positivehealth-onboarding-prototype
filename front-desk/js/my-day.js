/* My day: who to help next. Only this menu's session edits this file.
   The recording shows one still of it. "Ready to schedule" was never opened, and what comes below the Expected table isn't known, so neither is made up here. */
(function () {
  const { computed, ref, nextTick, onBeforeUnmount } = Vue;
  const S = PH.store;
  Object.assign(PH.ICONS, {
    mdWait: '<path d="M6 3h12M6 21h12M7.500 3v3.500L12 12l4.500-5.500V3M7.500 21v-3.500L12 12l4.500 5.500V21"/>',
    mdPlan: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="M3.500 9.500h17M9.200 9.500v10M14.800 9.500v10"/>'
  });
  const TABS = [{ sub: '', id: 'arrivals', l: 'Arrivals and waiting', i: 'mdWait' }, { sub: 'ready-to-schedule', id: 'ready', l: 'Ready to schedule', i: 'mdPlan' }];
  /* The old app shows 1 here. The store has no list behind it until that tab is known. */
  const READY = 1;

  PH.screens['my-day'] = {
    template: `
<page-bar :title="'Hello, ' + me.f" text="Who to help next at the front desk"><template #actions>
<button type="button" class="b2 fd-ib" aria-label="Refresh" title="Refresh" :aria-busy="busy ? 'true' : null" @click="refresh"><icon n="refresh" :class="{'md-spin': busy}"></icon></button>
<button type="button" class="b1" @click="newPatient"><icon n="plus"></icon>New patient</button></template></page-bar>
<dl class="kpis md-k"><div v-for="k in figures" :key="k.l" class="kpi"><ico :i="k.i"></ico><dt class="kpi-l">{{ k.l }}</dt><dd class="kpi-v">{{ k.v }}</dd></div></dl>
<div class="md-tabs" role="tablist" aria-label="My day" @keydown="keys"><button v-for="t in tabs" :key="t.id" type="button" role="tab" :id="'md-t-' + t.id" :aria-selected="t === tab ? 'true' : 'false'" aria-controls="md-panel" :tabindex="t === tab ? 0 : -1" @click="open(t)"><icon :n="t.i" :size="18"></icon>{{ t.l }}</button></div>
<div id="md-panel" class="md-panel" role="tabpanel" :aria-labelledby="'md-t-' + tab.id"><component v-if="tab.id === 'arrivals' && list" :is="list"></component><soon-page v-else slug="my-day"></soon-page></div>`,
    setup() {
      const tab = computed(() => TABS.find((t) => t.sub === S.sub) || TABS[0]), busy = ref(false);
      const open = (t) => { if (t !== tab.value) PH.go('my-day', t.sub); };
      let timer = 0;
      onBeforeUnmount(() => clearTimeout(timer));
      return {
        tabs: TABS, tab, open, busy, me: PH.ME, list: computed(() => (PH.parts || {}).ExpectedList),
        figures: computed(() => [{ l: 'Expected', i: 'cal blue', v: PH.expected().length }, { l: 'Arrived', i: 'checkC green', v: PH.here().length }, { l: 'Ready to schedule', i: 'mdPlan violet', v: READY }]),
        newPatient: () => PH.go('registration'),
        refresh: () => { if (busy.value) return; busy.value = true; timer = setTimeout(() => { busy.value = false; PH.toast('My day is up to date.', 'success'); }, 600); },
        keys: (e) => {
          const at = TABS.indexOf(tab.value), to = { ArrowRight: (at + 1) % TABS.length, ArrowLeft: (at + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault(); open(TABS[to]); nextTick(() => document.getElementById('md-t-' + TABS[to].id).focus());
        }
      };
    }
  };
})();
