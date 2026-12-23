/* Prototype controls: a drawer that switches screens, scenarios and edge cases. Press P to open. */
(function () {
  const { computed } = Vue;

  /* Screens in the Screen dropdown, grouped by flow. Add a row here when a new screen is built. */
  PH.PROTO_SCREENS = [
    {
      name: 'Provider onboarding',
      items: [
        { id: 'list', label: 'Onboarding list', hash: () => '#/onboarding', match: (r) => r.name === 'list' }
      ].concat(PH.STEPS.map((s) => ({ id: s.id, label: s.name === 'Final review' ? s.name : s.name + ' step', hash: (r) => PH.stepHash(r.name === 'org' && !(r.id === 'new' && s.id === 'organisation') ? r.id : 'PRV-10048', s.id), match: (r) => r.name === 'org' && r.step === s.id && !(r.id === 'new' && s.id === 'organisation') })), [
        { id: 'new', label: 'New provider', hash: () => PH.stepHash('new', 'organisation'), match: (r) => r.name === 'org' && r.id === 'new' && r.step === 'organisation' }
      ])
    }
  ].concat(PH.FLOWS.map((f) => f.proto));

  PH.ProtoPanel = {
    name: 'ProtoPanel',
    components: { Seg: PH.Seg, Tog: PH.Tog, Icon: PH.Icon },
    template: `
<transition name="drawer">
<aside v-if="P.open" class="pp" role="dialog" aria-labelledby="pp-h">
<div class="pp-head">
<h2 id="pp-h">Prototype controls</h2>
<button type="button" class="pp-x" aria-label="Close prototype controls" @click="P.open = false"><icon n="x"></icon></button>
</div>
<div class="pp-body">

<section class="pp-sec">
<div class="pp-f"><label for="pp-screen">Screen</label>
<select class="sel" id="pp-screen" v-model="screenId"><option v-if="menu" value="" disabled>{{ menu.l }}</option><optgroup v-for="g in screens" :key="g.name" :label="g.name"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.label }}</option></optgroup></select></div>
<div v-if="!menu && scenarios.length > 1" class="pp-f"><label for="pp-scenario">Scenario</label>
<div class="pp-pick"><select class="sel" id="pp-scenario" :key="flow ? flow.id + R.step + (R.sec || '') : isList ? 'list' : O.step" v-model="scenarioId"><option v-for="s in scenarios" :key="s.id" :value="s.id">{{ s.label }}</option></select><button type="button" class="pp-re" aria-label="Restart this scenario" title="Restart this scenario" @click="restart"><icon n="refresh"></icon></button></div></div>
</section>

<component v-if="flow" :is="flow.Controls"></component>

<template v-else-if="isList">
<section class="pp-sec">
<h3>Who is signed in</h3>
<seg v-model="L.role" label="Role" :options="[{v: 'admin', l: 'Super admin'}, {v: 'viewer', l: 'Read-only viewer'}]"></seg>
</section>
<section class="pp-sec">
<h3>When “Create provider” is confirmed</h3>
<seg v-model="L.createFails" label="Create provider result" :options="[{v: false, l: 'It succeeds'}, {v: true, l: 'It fails'}]"></seg>
</section>
</template>

<section v-else-if="!menu" class="pp-sec">
<label v-if="O.step === 'organisation'" class="pp-f">Web address<select class="sel" v-model="web"><option value="available">Available (checked)</option><option value="unchecked">Valid, not checked yet</option><option value="taken">Taken by another provider</option><option value="error">Check fails (server error)</option><option value="reserved">Reserved name</option><option value="invalid">Invalid characters</option><option value="empty">Empty</option></select></label>
<template v-if="O.step === 'kyc' && !O.state.ro">
<label class="pp-f">When a document is uploaded<select class="sel" v-model="O.docCheck"><option value="pass">It is verified</option><option value="mismatch">It doesn’t match the records</option><option value="fail">The upload fails</option></select></label>
<label class="pp-f">Agreement<select class="sel" v-model="agreement"><option v-for="a in agStates" :key="a.id" :value="a.id">{{ a.label }}</option></select></label>
</template>
<template v-if="O.step === 'review'">
<div class="pp-f">Signed in as<seg v-model="viewer" label="Signed in as" :options="[{v: 'lead', l: 'Onboarding'}, {v: 'rev', l: 'The reviewer'}]"></seg></div>
<div class="pp-f">When “Create provider” is confirmed<seg v-model="L.createFails" label="Create provider result" :options="[{v: false, l: 'It succeeds'}, {v: true, l: 'It fails'}]"></seg></div>
</template>
<div v-if="canSave" class="pp-f">Autosave<seg v-model="saveMode" label="Autosave" :options="[{v: 'auto', l: 'Works'}, {v: 'saving', l: 'Stuck saving'}, {v: 'failed', l: 'Fails'}]"></seg></div>
</section>

<section class="pp-sec">
<h3>Everywhere</h3>
<tog v-model="P.slow" label="Slow network"></tog>
<tog v-model="P.reduce" label="Reduce motion"></tog>
</section>
</div>
<div class="pp-foot">
<button type="button" class="b2 sm" @click="copyLink"><icon n="link"></icon>Copy link to this state</button>
<button type="button" class="lnk" @click="reset">Reset prototype</button>
</div>
</aside>
</transition>`,
    setup() {
      const S = PH.store, P = S.proto, L = S.list, O = S.org;
      const isList = computed(() => S.route.name === 'list');
      const flow = computed(() => PH.flowOf(S.route.name)), R = computed(() => S.route);
      const menu = computed(() => (S.route.name === 'menu' ? PH.findMenu(S.route.id) : null));
      const st = () => O.state;
      const web = computed({
        get() {
          const s = st(); const a = s.addr || '';
          if (!a) return 'empty';
          if (/[^a-z0-9-]/.test(a)) return 'invalid';
          if (['admin', 'www', 'app', 'api', 'login', 'demo', 'support', 'positivehealth'].indexOf(a) > -1) return 'reserved';
          if (O.checkResult === 'error') return 'error';
          if (!s.checked) return 'unchecked';
          return ['kd', 'kdhospital', 'kdhospitals', 'kd-hospital'].indexOf(a) > -1 ? 'taken' : 'available';
        },
        set(val) {
          const p = PH.orgSource(O.provider, O.state.filled);
          const slug = p.slug || 'new-provider';
          const map = { available: { addr: slug, checked: true }, unchecked: { addr: slug, checked: false }, taken: { addr: 'kdhospitals', checked: true }, error: { addr: slug, checked: false, checkErr: true }, reserved: { addr: 'admin', checked: false }, invalid: { addr: 'kd hospitals!', checked: false }, empty: { addr: '', checked: false } };
          O.checkResult = val === 'error' ? 'error' : 'ok';
          Object.assign(O.state, { checking: false, checkErr: false }, map[val]);
        }
      });
      const allScreens = PH.PROTO_SCREENS.reduce((a, g) => a.concat(g.items), []);
      const screen = computed(() => allScreens.find((x) => x.match(S.route)) || allScreens[0]);
      const screenId = computed({
        get: () => (menu.value ? '' : screen.value.id),
        set: (id) => PH.go(allScreens.find((x) => x.id === id).hash(S.route))
      });
      const scenarios = computed(() => (flow.value ? flow.value.scenarios(S.route) : isList.value ? PH.LIST_SCENARIOS : PH.stepOf(O.step).scenarios));
      const scenarioId = computed({
        get: () => (flow.value ? flow.value.scenario(S.route) : isList.value ? L.scenario : O.scenario),
        set: (id) => PH.setScenario(id)
      });
      const saveMode = computed({ get: () => O.saveMode, set: (val) => PH.setSaveMode(val) });
      return {
        S, P, L, O, R, flow, isList, menu,
        screens: PH.PROTO_SCREENS, screenId,
        scenarios, scenarioId,
        restart: () => PH.restartScenario(),
        web, saveMode, agStates: PH.AG_STATES,
        canSave: computed(() => !O.state.ro && (O.step !== 'review' || PH.reviewOpen(O.state))),
        viewer: computed({ get: () => O.state.as, set: (v) => { O.state.as = v; O.state.drawer = null; PH.syncReview(); } }),
        agreement: computed({ get: () => (O.state.ag || {}).s, set: (s) => PH.setAgreement(O.state, s) }),
        copyLink: () => {
          PH.copyText(location.href).then((ok) => PH.toast(ok ? 'Link copied. It opens this screen and scenario.' : 'Couldn’t copy. The link is in the address bar.', ok ? 'success' : 'error'));
        },
        reset: () => PH.resetPrototype()
      };
    }
  };
})();
