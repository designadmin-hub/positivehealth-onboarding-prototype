/* Prototype controls: a drawer that switches screens, scenarios and edge cases. Press P to open. */
(function () {
  const { computed } = Vue;

  PH.PROTO_SCREENS = [
    {
      name: 'Provider onboarding',
      items: [
        { id: 'list', label: 'Onboarding list', hint: 'Every provider and how far along it is', icon: 'list', hash: '#/onboarding', match: (r) => r.name === 'list' },
        { id: 'org', label: 'Organisation step', hint: 'Step 1 for KD Hospitals, part done', icon: 'form', hash: '#/onboarding/PRV-10048/organisation', match: (r) => r.name === 'org' && r.id !== 'new' },
        { id: 'new', label: 'New provider', hint: 'Step 1 for a provider just created', icon: 'newDoc', hash: '#/onboarding/new/organisation', match: (r) => r.name === 'org' && r.id === 'new' }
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
<h3 id="pp-scr-h">Screen</h3>
<div class="pp-screens">
<label v-if="screenCount > 6" class="pp-find"><icon n="search" :size="15"></icon><input v-model="find" type="search" placeholder="Find a screen" aria-label="Find a screen" /></label>
<div v-for="g in screenGroups" :key="g.name">
<p class="pp-grp-h">{{ g.name }}</p>
<ul class="pp-grp" :aria-label="g.name">
<li v-for="x in g.items" :key="x.id"><button type="button" class="pp-scr" :class="{on: x.on}" :aria-current="x.on ? 'page' : null" @click="go(x.hash)"><span class="pp-scr-i"><icon :n="x.icon" :size="16"></icon></span><span class="pp-scr-t"><b>{{ x.label }}</b><small>{{ x.hint }}</small></span><icon v-if="x.on" class="pp-scr-ck" n="checkC" :size="18"></icon></button></li>
</ul>
</div>
<p v-if="!screenGroups.length" class="pp-note">No screen matches “{{ find }}”.</p>
</div>
</section>

<template v-if="isList">
<section class="pp-sec">
<h3>Scenario</h3>
<div class="pp-cards" role="radiogroup" aria-label="List scenario">
<button v-for="s in listScenarios" :key="s.id" type="button" role="radio" :aria-checked="L.scenario === s.id ? 'true' : 'false'" :class="{on: L.scenario === s.id}" @click="setScenario(s.id)"><b>{{ s.label }}</b><span>{{ s.hint }}</span></button>
</div>
<button type="button" class="pp-act" @click="replay"><icon n="refresh"></icon>Replay page load</button>
</section>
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
<h3>Scenario · {{ O.provider ? O.provider.name : '' }}</h3>
<div class="pp-cards" role="radiogroup" aria-label="Organisation step scenario">
<button v-for="s in orgScenarios" :key="s.id" type="button" role="radio" :aria-checked="O.scenario === s.id ? 'true' : 'false'" :class="{on: O.scenario === s.id}" @click="setScenario(s.id)"><b>{{ s.label }}</b><span>{{ s.hint }}</span></button>
</div>
</section>
<section class="pp-sec">
<h3>Identity</h3>
<label class="pp-f">Web address<select class="sel" v-model="web"><option value="available">Available (checked)</option><option value="unchecked">Valid, not checked yet</option><option value="taken">Taken by another provider</option><option value="reserved">Reserved name</option><option value="invalid">Invalid characters</option><option value="empty">Empty</option></select></label>
<div class="pp-f">Availability check<seg v-model="O.checkResult" label="Availability check" :options="[{v: 'ok', l: 'Responds'}, {v: 'error', l: 'Server error'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>People</h3>
<seg v-model="people" label="People" :options="[{v: true, l: 'Added'}, {v: false, l: 'None yet'}]"></seg>
<template v-if="people">
<label class="pp-f">{{ admin1 }}<select class="sel" v-model="inv1"><option v-for="o in invOpts" :key="o.v" :value="o.v">{{ o.l }}</option></select></label>
<label class="pp-f">{{ admin2 }}<select class="sel" v-model="inv2"><option v-for="o in invOpts" :key="o.v" :value="o.v">{{ o.l }}</option></select></label>
</template>
</section>
<section class="pp-sec">
<h3>Legal and tax</h3>
<label class="pp-f">Entity type<select class="sel" v-model="entity"><option value="pvt">Private limited company</option><option value="pub">Public limited company</option><option value="llp">LLP</option><option value="firm">Partnership firm</option><option value="trust">Trust or society</option><option value="sole">Sole proprietorship</option></select></label>
<div class="pp-f">GST<seg v-model="gst" label="GST registration" :options="[{v: 'reg', l: 'Registered'}, {v: 'none', l: 'Not registered'}, {v: 'pending', l: 'Applied'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>Registration and accreditation</h3>
<seg v-model="regs" label="Registrations" :options="[{v: true, l: 'Added'}, {v: false, l: 'None yet'}]"></seg>
<div v-if="regs" class="pp-f">JCI certificate<seg v-model="jci" label="JCI certificate" :options="[{v: 'valid', l: 'Valid'}, {v: 'due', l: 'Renewal due'}, {v: 'expired', l: 'Expired'}]"></seg></div>
</section>
<section class="pp-sec">
<h3>Brand and saving</h3>
<div class="pp-f">Brand colour<seg v-model="brand" label="Brand colour" :options="[{v: 'pass', l: 'Passes contrast'}, {v: 'fail', l: 'Fails contrast'}]"></seg></div>
<div class="pp-f">Autosave<seg v-model="saveMode" label="Autosave" :options="[{v: 'auto', l: 'Works'}, {v: 'saving', l: 'Stuck saving'}, {v: 'failed', l: 'Fails'}]"></seg></div>
<label class="pp-f">Open section<select class="sel" v-model="openSec"><option value="">None (all collapsed)</option><option value="all">All sections (to review every field)</option><option value="identity">1 · Identity</option><option value="people">2 · People</option><option value="legal">3 · Legal and tax</option><option value="registration">4 · Registration and accreditation</option><option value="brand">5 · Brand and region</option></select></label>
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
      const people = computed({
        get: () => (st().nC || 0) > 0 && (st().nA || 0) > 0,
        set(val) { Object.assign(O.state, val ? { nC: 2, nA: 2 } : { nC: 0, nA: 0 }); }
      });
      const regs = computed({
        get: () => st().regs !== false,
        set(val) { Object.assign(O.state, { regs: val, accs: val }); }
      });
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
      /* Screens, grouped by flow. Add a row here when a new screen is built. */
      const find = Vue.ref('');
      const screenCount = PH.PROTO_SCREENS.reduce((n, g) => n + g.items.length, 0);
      const screenGroups = computed(() => {
        const q = find.value.trim().toLowerCase();
        return PH.PROTO_SCREENS.map((g) => ({
          name: g.name,
          items: g.items.filter((x) => !q || (x.label + ' ' + x.hint).toLowerCase().indexOf(q) > -1).map((x) => Object.assign({}, x, { on: x.match(S.route) }))
        })).filter((g) => g.items.length);
      });
      const saveMode = computed({
        get: () => O.saveMode,
        set(val) { O.saveMode = val; O.save = val === 'auto' ? 'saved' : val; }
      });
      return {
        S, P, L, O, isList, find, screenCount, screenGroups,
        listScenarios: PH.LIST_SCENARIOS, orgScenarios: PH.ORG_SCENARIOS,
        web, saveMode,
        people, regs, inv1: field('inv1'), inv2: field('inv2'), entity: field('entity'), gst: field('gst'), jci: field('jci'), brand, openSec,
        admin1: computed(() => 'Invitation · ' + (O.provider ? O.provider.ppl.a[0][0] : '')),
        admin2: computed(() => 'Invitation · ' + (O.provider ? O.provider.ppl.a[1][0] : '')),
        invOpts: [{ v: 'notsent', l: 'Not sent' }, { v: 'sent', l: 'Sent, waiting' }, { v: 'expired', l: 'Expired' }, { v: 'accepted', l: 'Accepted' }],
        go: (h) => PH.go(h),
        setScenario: (id) => PH.setScenario(id),
        replay: () => PH.replayListLoad(),
        copyLink: () => {
          try { navigator.clipboard.writeText(location.href); PH.toast('Link copied. It opens this screen and scenario.', 'success'); }
          catch (e) { PH.toast('Couldn’t copy. The link is in the address bar.', 'error'); }
        },
        reset: () => PH.resetPrototype()
      };
    }
  };
})();
