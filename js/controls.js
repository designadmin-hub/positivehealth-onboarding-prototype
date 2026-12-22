/* Prototype controls: a drawer that switches screens, scenarios and edge cases. Press P to open. */
(function () {
  const { computed } = Vue;

  /* Screens in the Screen dropdown, grouped by flow. Add a row here when a new screen is built. */
  PH.PROTO_SCREENS = [
    {
      name: 'Provider onboarding',
      items: [
        { id: 'list', label: 'Onboarding list', hash: '#/onboarding', match: (r) => r.name === 'list' },
        { id: 'org', label: 'Organisation step', hash: '#/onboarding/PRV-10048/organisation', match: (r) => r.name === 'org' && r.id !== 'new' },
        { id: 'new', label: 'New provider', hash: '#/onboarding/new/organisation', match: (r) => r.name === 'org' && r.id === 'new' }
      ]
    }
  ];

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
<select class="sel" id="pp-screen" v-model="screenId"><optgroup v-for="g in screens" :key="g.name" :label="g.name"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.label }}</option></optgroup></select></div>
<div class="pp-f"><label for="pp-scenario">Scenario</label>
<div class="pp-pick"><select class="sel" id="pp-scenario" :key="isList ? 'list' : 'org'" v-model="scenarioId"><option v-for="s in scenarios" :key="s.id" :value="s.id">{{ s.label }}</option></select><button type="button" class="pp-re" aria-label="Restart this scenario" title="Restart this scenario" @click="restart"><icon n="refresh"></icon></button></div></div>
</section>

<template v-if="isList">
<section class="pp-sec">
<h3>Who is signed in</h3>
<seg v-model="L.role" label="Role" :options="[{v: 'admin', l: 'Super admin'}, {v: 'viewer', l: 'Read-only viewer'}]"></seg>
</section>
<section class="pp-sec">
<h3>When “Create provider” is confirmed</h3>
<seg v-model="L.createFails" label="Create provider result" :options="[{v: false, l: 'It succeeds'}, {v: true, l: 'It fails'}]"></seg>
</section>
</template>

<template v-else>
<section class="pp-sec">
<h3>Identity</h3>
<label class="pp-f">Web address<select class="sel" v-model="web"><option value="available">Available (checked)</option><option value="unchecked">Valid, not checked yet</option><option value="taken">Taken by another provider</option><option value="error">Check fails (server error)</option><option value="reserved">Reserved name</option><option value="invalid">Invalid characters</option><option value="empty">Empty</option></select></label>
</section>
<section class="pp-sec">
<h3>People</h3>
<seg v-model="people" label="People" :options="[{v: true, l: 'Filled in'}, {v: false, l: 'Empty'}]"></seg>
</section>
<section class="pp-sec">
<h3>Accreditation</h3>
<seg v-model="regs" label="Accreditation" :options="[{v: true, l: 'Filled in'}, {v: false, l: 'Empty'}]"></seg>
<div v-if="hasJci" class="pp-f">JCI certificate expiry<seg v-model="jci" label="JCI certificate" :options="[{v: 'valid', l: 'Valid'}, {v: 'due', l: 'Renewal due'}, {v: 'expired', l: 'Expired'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>Brand and saving</h3>
<div class="pp-f">Brand colour<seg v-model="brand" label="Brand colour" :options="[{v: 'pass', l: 'Passes contrast'}, {v: 'fail', l: 'Fails contrast'}]"></seg></div>
<div class="pp-f">Autosave<seg v-model="saveMode" label="Autosave" :options="[{v: 'auto', l: 'Works'}, {v: 'saving', l: 'Stuck saving'}, {v: 'failed', l: 'Fails'}]"></seg></div>
</section>
</template>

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
      const isList = computed(() => S.route.name !== 'org');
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
      const source = () => PH.orgSource(O.provider, true);
      const people = computed({
        get: () => !!st().ppl && !!st().ppl.c.length,
        set(val) { const ppl = PH.orgPeople(source(), val); Object.assign(O.state, { ppl, drawer: null }); }
      });
      const regs = computed({
        get: () => !!st().ce,
        set(val) { Object.assign(O.state, { regForm: !val, regQuiet: false, regSnap: null }, val ? { ce: source().ce, acc: ['NABH', 'JCI'], certs: PH.orgCerts('due') } : { ce: '', acc: [], certs: {} }); }
      });
      const jci = computed({
        get: () => PH.expiry(((st().certs || {}).JCI || {}).until).k,
        set(val) { O.state.certs = Object.assign({}, O.state.certs, { JCI: Object.assign({ no: '' }, O.state.certs.JCI, { until: PH.JCI_DATES[val] }) }); }
      });
      /* A sample brand colour that is too light for white text */
      const WEAK = '#E9A23B';
      const brand = computed({
        get: () => (PH.contrast(st().brand === 'custom' && st().custom ? st().custom : '#3743B5') >= 4.5 ? 'pass' : 'fail'),
        set(val) {
          if (val === brand.value) return;
          const s = O.state, own = s.custom !== WEAK ? s.custom : s.ownCustom || '';
          if (val === 'fail') { Object.assign(s, { ownBrand: s.brand, ownCustom: own, brand: 'custom', custom: WEAK, hexDraft: null }); return; }
          const back = s.ownBrand === 'custom' ? !!own && PH.contrast(own) >= 4.5 : !!s.ownBrand;
          Object.assign(s, { brand: back ? s.ownBrand : 'blue', custom: own, hexDraft: null });
        }
      });
      const allScreens = PH.PROTO_SCREENS.reduce((a, g) => a.concat(g.items), []);
      const screen = computed(() => allScreens.find((x) => x.match(S.route)) || allScreens[0]);
      const screenId = computed({
        get: () => screen.value.id,
        set: (id) => PH.go(allScreens.find((x) => x.id === id).hash)
      });
      const scenarios = computed(() => (isList.value ? PH.LIST_SCENARIOS : PH.ORG_SCENARIOS));
      const scenarioId = computed({
        get: () => (isList.value ? L.scenario : O.scenario),
        set: (id) => PH.setScenario(id)
      });
      const saveMode = computed({
        get: () => O.saveMode,
        set(val) { O.saveMode = val; O.save = val === 'auto' ? 'saved' : val; }
      });
      return {
        S, P, L, O, isList,
        screens: PH.PROTO_SCREENS, screenId,
        scenarios, scenarioId,
        restart: () => PH.restartScenario(),
        web, saveMode,
        people, regs, jci, hasJci: computed(() => (st().acc || []).indexOf('JCI') > -1), brand,
        copyLink: () => {
          PH.copyText(location.href).then((ok) => PH.toast(ok ? 'Link copied. It opens this screen and scenario.' : 'Couldn’t copy. The link is in the address bar.', ok ? 'success' : 'error'));
        },
        reset: () => PH.resetPrototype()
      };
    }
  };
})();
