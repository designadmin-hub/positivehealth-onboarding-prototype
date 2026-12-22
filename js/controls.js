/* Prototype controls: a drawer that switches screens, scenarios and edge cases. Press P to open. */
(function () {
  const { computed } = Vue;

  /* Screens in the Screen dropdown, grouped by flow. Add a row here when a new screen is built. */
  PH.PROTO_SCREENS = [
    {
      name: 'Provider onboarding',
      items: [
        { id: 'list', label: 'Onboarding list', hint: () => 'Every provider and how far along it is.', hash: '#/onboarding', match: (r) => r.name === 'list' },
        { id: 'org', label: 'Organisation step', hint: (p) => 'Step 1 for ' + p.name + '.', hash: '#/onboarding/PRV-10048/organisation', match: (r) => r.name === 'org' && r.id !== 'new' },
        { id: 'new', label: 'New provider', hint: () => 'Step 1 for a provider just created.', hash: '#/onboarding/new/organisation', match: (r) => r.name === 'org' && r.id === 'new' }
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
<div style="flex:1;min-width:0"><h2 id="pp-h">Prototype controls</h2><p>Changes apply live. Press <kbd>P</kbd> to show or hide.</p></div>
<button type="button" class="pp-x" aria-label="Close prototype controls" @click="P.open = false"><icon n="x"></icon></button>
</div>
<div class="pp-body">

<section class="pp-sec">
<div class="pp-f"><label for="pp-screen">Screen</label>
<select class="sel" id="pp-screen" v-model="screenId" aria-describedby="pp-screen-d"><optgroup v-for="g in screens" :key="g.name" :label="g.name"><option v-for="x in g.items" :key="x.id" :value="x.id">{{ x.label }}</option></optgroup></select>
<p class="pp-note" id="pp-screen-d">{{ screenHint }}</p></div>
<div class="pp-f"><label for="pp-scenario">Scenario</label>
<div class="pp-pick"><select class="sel" id="pp-scenario" :key="isList ? 'list' : 'org'" v-model="scenarioId" aria-describedby="pp-scenario-d"><option v-for="s in scenarios" :key="s.id" :value="s.id">{{ s.label }}</option></select><button type="button" class="pp-re" aria-label="Restart this scenario" title="Restart this scenario" @click="restart"><icon n="refresh"></icon></button></div>
<p class="pp-note" id="pp-scenario-d">{{ scenarioHint }}</p></div>
</section>

<template v-if="isList">
<section class="pp-sec">
<h3>Who is signed in</h3>
<seg v-model="L.role" label="Role" :options="[{v: 'admin', l: 'Super admin'}, {v: 'viewer', l: 'Read-only viewer'}]"></seg>
<p class="pp-note">Viewers can’t onboard or create providers, so those buttons disappear.</p>
</section>
<section class="pp-sec">
<h3>When “Create provider” is confirmed</h3>
<seg v-model="L.createFails" label="Create provider result" :options="[{v: false, l: 'It succeeds'}, {v: true, l: 'It fails'}]"></seg>
<p class="pp-note">Try it on Pearl Dental Studio, which is ready to create.</p>
</section>
</template>

<template v-else>
<section class="pp-sec">
<h3>Identity</h3>
<label class="pp-f">Web address<select class="sel" v-model="web"><option value="available">Available (checked)</option><option value="unchecked">Valid, not checked yet</option><option value="taken">Taken by another provider</option><option value="reserved">Reserved name</option><option value="invalid">Invalid characters</option><option value="empty">Empty</option></select></label>
<div class="pp-f">Availability check<seg v-model="O.checkResult" label="Availability check" :options="[{v: 'ok', l: 'Responds'}, {v: 'error', l: 'Server error'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>People</h3>
<seg v-model="people" label="People" :options="[{v: true, l: 'Filled in'}, {v: false, l: 'Empty'}]"></seg>
<template v-if="people">
<label v-if="hasAdmin" class="pp-f">{{ admin1 }}<select class="sel" v-model="inv1"><option v-for="o in invOpts" :key="o.v" :value="o.v">{{ o.l }}</option></select></label>
<label v-if="hasAdmin > 1" class="pp-f">{{ admin2 }}<select class="sel" v-model="inv2"><option v-for="o in invOpts" :key="o.v" :value="o.v">{{ o.l }}</option></select></label>
</template>
<label class="pp-f">Drawer<select class="sel" v-model="panel"><option value="">Closed</option><option value="c">Add contact</option><option value="a">Add administrator</option><option v-if="people" value="edit">Edit a contact</option></select></label>
</section>
<section class="pp-sec">
<h3>Legal and tax</h3>
<label class="pp-f">Entity type<select class="sel" v-model="entity"><option value="pvt">Private limited company</option><option value="pub">Public limited company</option><option value="llp">LLP</option><option value="firm">Partnership firm</option><option value="trust">Trust or society</option><option value="sole">Sole proprietorship</option></select></label>
<div class="pp-f">GST<seg v-model="gst" label="GST registration" :options="[{v: 'reg', l: 'Registered'}, {v: 'none', l: 'Not registered'}, {v: 'pending', l: 'Applied'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>Accreditation</h3>
<seg v-model="regs" label="Accreditation" :options="[{v: true, l: 'Filled in'}, {v: false, l: 'Empty'}]"></seg>
<div v-if="hasJci" class="pp-f">JCI certificate expiry<seg v-model="jci" label="JCI certificate" :options="[{v: 'valid', l: 'Valid'}, {v: 'due', l: 'Renewal due'}, {v: 'expired', l: 'Expired'}]"></seg><p class="pp-note">JCI is Joint Commission International, an international hospital accreditation. This moves its expiry date.</p></div>
</section>
<section class="pp-sec">
<h3>Brand and saving</h3>
<div class="pp-f">Brand colour<seg v-model="brand" label="Brand colour" :options="[{v: 'pass', l: 'Passes contrast'}, {v: 'fail', l: 'Fails contrast'}]"></seg></div>
<div class="pp-f">Live preview<seg v-model="pv" label="Live preview" :options="[{v: 'show', l: 'Shown'}, {v: 'hide', l: 'Hidden'}]"></seg></div>
<div class="pp-f">Autosave<seg v-model="saveMode" label="Autosave" :options="[{v: 'auto', l: 'Works'}, {v: 'saving', l: 'Stuck saving'}, {v: 'failed', l: 'Fails'}]"></seg></div>
<label class="pp-f">Open section<select class="sel" v-model="openSec"><option value="">None (all collapsed)</option><option value="all">All sections (to review every field)</option><option value="identity">1 · Identity</option><option value="people">2 · People</option><option value="legal">3 · Legal and tax</option><option value="registration">4 · Accreditation</option><option value="brand">5 · Brand and region</option></select></label>
<p class="pp-note">One section is open at a time. Save and continue checks it and opens the next one.</p>
</section>
</template>

<section class="pp-sec">
<h3>Everywhere</h3>
<tog v-model="P.slow" label="Slow network" hint="Saving, checking and creating take about three times longer."></tog>
<tog v-model="P.reduce" label="Reduce motion" hint="Turns off animations. Follows your system setting by default."></tog>
<tog v-model="P.hotspots" label="Highlight clickable areas" hint="Outlines everything you can click or type in."></tog>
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
      const field = (key) => computed({ get: () => st()[key], set: (val) => { st()[key] = val; } });
      const web = computed({
        get() {
          const s = st(); const a = s.addr || '';
          if (!a) return 'empty';
          if (/[^a-z0-9-]/.test(a)) return 'invalid';
          if (['admin', 'www', 'app', 'api', 'login', 'demo', 'support', 'positivehealth'].indexOf(a) > -1) return 'reserved';
          if (!s.checked) return 'unchecked';
          return ['kd', 'kdhospital', 'kdhospitals', 'kd-hospital'].indexOf(a) > -1 ? 'taken' : 'available';
        },
        set(val) {
          const p = PH.orgSource(O.provider, O.state.filled);
          const slug = p.slug || 'new-provider';
          const map = { available: { addr: slug, checked: true }, unchecked: { addr: slug, checked: false }, taken: { addr: 'kdhospitals', checked: true }, reserved: { addr: 'admin', checked: false }, invalid: { addr: 'kd hospitals!', checked: false }, empty: { addr: '', checked: false } };
          Object.assign(O.state, map[val], { checking: false, checkErr: false });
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
      const invField = (i) => computed({
        get: () => { const a = st().ppl && st().ppl.a[i]; return (a && a.inv) || 'notsent'; },
        set: (val) => { O.state.ppl = Object.assign({}, O.state.ppl, { a: O.state.ppl.a.map((x, j) => (j === i ? Object.assign({}, x, { inv: val }) : x)) }); }
      });
      /* The drawer for adding people, opened through the same buttons a person would use */
      const panel = computed({
        get: () => { const d = st().drawer; return !d ? '' : d.id ? 'edit' : d.list; },
        set(val) {
          O.state.drawer = null;
          if (!val) return;
          O.state.open = O.state.open === 'all' ? 'all' : 'people';
          Vue.nextTick(() => { const el = document.querySelector(val === 'edit' ? '#people [data-edit]' : '#add-' + val); if (el) el.click(); });
        }
      });
      const adminName = (i) => { const a = st().ppl && st().ppl.a[i]; return 'Invitation · ' + (a && a.f ? a.f + ' ' + a.l : i ? 'Second administrator' : 'Primary administrator'); };
      const pv = computed({ get: () => (st().pvHide ? 'hide' : 'show'), set(val) { O.state.pvHide = val === 'hide'; } });
      const brand = computed({
        get: () => (PH.contrast(st().brand === 'custom' && st().custom ? st().custom : '#3743B5') >= 4.5 ? 'pass' : 'fail'),
        set(val) { Object.assign(O.state, val === 'fail' ? { brand: 'custom', custom: '#E9A23B', hexDraft: null } : { brand: 'blue', hexDraft: null }); }
      });
      const openSec = computed({
        get: () => st().open || '',
        set(val) {
          if (val === 'all') { Object.assign(O.state, { open: 'all', shut: {} }); return; }
          if (O.state.open === 'all') O.state.open = null;
          if (val) PH.scrollToSection(val); else O.state.open = null;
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
        screens: PH.PROTO_SCREENS, screenId, screenHint: computed(() => screen.value.hint(O.provider || {})),
        scenarios, scenarioId, scenarioHint: computed(() => (scenarios.value.find((s) => s.id === scenarioId.value) || {}).hint),
        restart: () => PH.restartScenario(),
        web, saveMode,
        people, regs, inv1: invField(0), inv2: invField(1), hasAdmin: computed(() => (st().ppl ? st().ppl.a.length : 0)), panel, entity: field('entity'), gst: field('gst'), jci, hasJci: computed(() => (st().acc || []).indexOf('JCI') > -1), brand, pv, openSec,
        admin1: computed(() => adminName(0)),
        admin2: computed(() => adminName(1)),
        invOpts: [{ v: 'notsent', l: 'Not sent' }, { v: 'sent', l: 'Sent, waiting' }, { v: 'expired', l: 'Expired' }, { v: 'accepted', l: 'Accepted' }],
        copyLink: () => {
          PH.copyText(location.href).then((ok) => PH.toast(ok ? 'Link copied. It opens this screen and scenario.' : 'Couldn’t copy. The link is in the address bar.', ok ? 'success' : 'error'));
        },
        reset: () => PH.resetPrototype()
      };
    }
  };
})();
