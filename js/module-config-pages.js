/* Module catalogue, the pages of the configuration workspace. js/module-config.js holds the values and the draft behind them,
   js/module-config-parts.js the parts for the ways to start and the workflow, js/module-config-forms.js the ones for forms and approval, and js/module-config-ops.js the rest. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, C = PH.CAT.C, PROV = PH.CAT.PROV, can = PH.catCan, focusOn = PH.catFocus, clone = PH.clone;
  const { MENU, SECTIONS, PROFILES, DISC, setOf, eff, diffs, saved, unsaved, changes, go } = F;
  const { LOCK, LATER, SrcTag, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, CfgOwnership, DiffTable, CfgSchedule, CfgOffers, CfgMeasures, CfgRates, CfgBillRules, CfgPreview, CfgHistory } = PH.CFG_PARTS;
  const TICK = '<svg class="ic ok-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';
  const WARN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17h.01" /></svg>';

  /* ---------- Parts ---------- */
  const AskDialog = {
    props: { title: String, close: Function, busy: Boolean, big: Boolean },
    mounted() { this.back = document.activeElement; this.$nextTick(() => { const el = this.$el.querySelector('.m-foot button:last-child'); if (el) el.focus(); }); },
    unmounted() { if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); },
    methods: { trap: PH.trapTab, shut() { if (!this.busy) this.close(); } },
    template: `<div class="mback" @keydown.tab="trap" @mousedown.self="shut"><div class="modal md" :class="{big}" role="dialog" aria-modal="true" aria-labelledby="cd-t"><div class="md-h"><h2 id="cd-t">{{ title }}</h2><button type="button" class="pp-x" data-esc aria-label="Close" :disabled="busy" @click="shut"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div><slot></slot><div class="m-foot"><slot name="foot"></slot></div></div></div>`
  };

  /* ---------- Everything that is only switched on or off ---------- */
  const TABLES = {
    capabilities: [{ h: 'Disciplines offered', by: 'Each discipline is independent', t: 'Discipline', cat: 'Disciplines', staff: true, end: 'The rehab consultant is a clinical role with consultation, IPD bedside review and plan sign-off, not a therapy service. Offering a discipline does not make it required: each patient gets only the services clinically requested for them.' }],
    settings: [{ h: 'Care settings', t: 'Care setting', cat: 'Care settings' }, { h: 'Operations', by: 'Turning one off stops new work, nothing already started is removed', t: 'Operation', cat: 'Operations' }],
    features: [{ h: 'Optional features', id: 'of-h', by: 'Switch per provider or facility', t: 'Feature', cat: 'Optional features' }],
    /* bare: the old screens name no columns here, so only a screen reader hears them */
    billing: [{ h: 'How patients pay', t: 'Way to pay', cat: 'How patients pay', bare: true, end: 'Prices come from KD’s rate list (Rates and packages). This screen does not set prices. Packages are offered only for services in the patient’s plan.' }],
    experience: [{ h: 'Patient app and communications', t: 'Feature', cat: 'Patient app and communications', bare: true }],
    reports: [{ h: 'Reports', t: 'Report', cat: 'Reports', bare: true, solo: true }]
  };
  const SettingsTable = {
    components: { SrcTag },
    props: { sec: String, ro: Boolean },
    template: `<div v-for="g in groups" :key="g.h" class="blk"><div v-if="!g.solo" class="blk-h"><h3 :id="g.id" :tabindex="g.id ? -1 : null">{{ g.h }}</h3><span v-if="g.by" class="by">{{ g.by }}</span></div>
<div class="tw"><table class="t st-t" :class="[g.staff ? 'w4' : 'w3', {bare: g.bare}]"><thead :class="{sr: g.bare}"><tr><th scope="col">{{ g.t }}</th><th v-if="g.staff" scope="col">Staff</th><th scope="col">Source</th><th scope="col"><span class="sr">On or off</span></th></tr></thead><tbody>
<tr v-for="x in g.rows" :key="x.id" :class="{mod: x.changed}">
<th scope="row"><b>{{ x.l }}</b> <span v-if="x.hosp" class="tag">Hospital admin can change</span><span v-if="x.about" class="sub-t">{{ x.about }}</span><span v-if="x.tip" class="sub-t apart">{{ x.tip }}</span></th>
<td v-if="g.staff" data-l="Staff"><b class="who">{{ x.staff }}</b><span class="sub-t">{{ x.forms }}</span></td>
<td :data-l="g.bare ? null : 'Source'"><src-tag v-if="x.src" :t="x.src"></src-tag></td>
<td><span v-if="x.k === 'planned'" class="st"><span class="dot" style="background:#8C93AE"></span>Planned</span><label v-else class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.v" :disabled="ro" :aria-label="x.l" @change="put(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.v ? 'On' : 'Off' }}</span></label></td>
</tr></tbody></table></div><p v-if="g.end" class="hn">{{ g.end }}</p></div>`,
    setup: (p) => ({ put: F.put, groups: computed(() => TABLES[p.sec].map((g) => Object.assign({ rows: D.SETTINGS.filter((s) => s.sec === p.sec && s.cat === g.cat).map(F.rowOf).concat(p.sec === 'features' ? D.PLANNED : []) }, g))) })
  };

  /* ---------- Profile and readiness ---------- */
  const CARE_L = { opd: 'OPD', ipd: 'IPD', home: 'Home care', day: 'Day Care' };
  const CfgOverview = {
    props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3>Provider profiles</h3><span class="by">A profile fills a draft, every value stays editable</span></div>
<div class="pf-g" id="profiles" role="radiogroup" aria-label="Provider profiles"><label v-for="p in profiles" :key="p.id" class="pcard" :class="{on: p.on}"><span class="pc-top"><input type="radio" name="prof" :value="p.id" :checked="p.on" :disabled="ro" @change="apply(p.id)" /><span class="pf-t"><small>{{ p.kind }}</small><b>{{ p.l }}</b></span></span>
<span class="pf-l"><span>{{ p.discL }}</span><span>{{ p.careL }}</span><span>{{ p.first }}</span></span><span v-if="p.now" class="pf-now">${TICK}Published</span></label></div>
<p class="hn">KD stays Hospital Rehab. A profile never changes KD’s identity or provider type. Preview any profile with synthetic data under Preview.</p></div>
<section class="blk" aria-labelledby="ct-h"><div class="blk-h"><h3 id="ct-h">What the published configuration controls</h3><span class="by">New work only, started episodes keep their version</span></div>
<div class="tw"><table class="t st-t ctl"><thead><tr><th scope="col">Capability</th><th scope="col">Live</th><th scope="col">Where it applies</th><th scope="col">Draft</th></tr></thead><tbody>
<tr v-for="x in caps" :key="x.id" :class="{mod: x.changed}"><th scope="row"><b>{{ x.l }}</b></th><td data-l="Live"><span class="st"><span class="dot" :style="{background: x.live === 'On' ? '#2E9E6A' : '#8C93AE'}"></span>{{ x.live }}</span></td><td data-l="Where it applies">{{ x.where }}</td><td data-l="Draft"><b v-if="x.changed" data-fx>{{ x.v ? 'On' : 'Off' }}</b></td></tr></tbody></table></div></section>
<section class="blk" aria-labelledby="sc-h"><div class="blk-h"><h3 id="sc-h">Scope</h3></div><dl class="kv bx sc3"><div v-for="x in SCOPE" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd><dd class="by"><a v-if="x[3]" :href="x[3]" class="lnk">{{ x[2] }}</a><template v-else>{{ x[2] }}</template></dd></div></dl></section>
<div class="blk ovb"><section aria-labelledby="rd-h"><div class="blk-h"><h3 id="rd-h">Readiness</h3></div><ul class="rdy">
<li v-for="x in items" :key="x.l" :class="{warn: x.warn}"><span class="rdy-i"><template v-if="!x.warn">${TICK}<span class="sr">Ready:</span></template><template v-else>${WARN}<span class="sr">Check:</span></template></span><b>{{ x.l }}</b><span class="rdy-v" :key="x.v" data-fx>{{ x.v }}</span></li></ul></section>
<section aria-labelledby="ow-h"><div class="blk-h"><h3 id="ow-h">Who owns what</h3></div><p class="own-p">The hospital owns its operations and authorised decisions. PositiveHealth owns the configuration framework, protected controls, shared standards and contracted boundaries.</p><ul class="locks"><li v-for="x in D.OWNED" :key="x">${LOCK}{{ x }}</li></ul></section></div>`,
    setup: () => ({
      D, apply: F.applyProfile,
      SCOPE: [
        ['Provider', 'KD Hospital', 'Identity, set at onboarding, a preset never changes it'], ['Provider type', 'Multispeciality hospital', 'Identity, protected'], ['Facility', 'KD Hospital, Ahmedabad', 'From KD’s facility list'],
        ['Department', 'Rehabilitation, first enabled department', 'Tenant entitlement, contracted'], ['Other modules', 'OPD, IPD, pharmacy, diagnostics and more are platform modules KD is not using in this prototype', 'See Module Catalogue', '#/modules']
      ],
      caps: computed(() => D.CAPS.map(F.rowOf)),
      items: computed(() => {
        const n = DISC.filter((k) => eff(cfg.work, k, cfg.fac).v).length;
        return [
          { l: 'Published configuration is valid', v: 'All checks pass' }, { l: 'Draft', v: changes().length ? 'Not published' : 'No draft' },
          { l: 'Episodes on older versions', v: '2 active episodes follow an older version, migrate in Changes if needed', warn: true },
          { l: 'Templates for every enabled discipline', v: n + (n === 1 ? ' discipline' : ' disciplines, each') + ' has an assessment and a session-note template' }
        ];
      }),
      profiles: computed(() => PROFILES.map((x) => Object.assign({}, x, { on: cfg.work.profile === x.id, now: cfg.book.pub.data.profile === x.id, careL: x.care.map((k) => CARE_L[k]).join(', '), discL: x.disc.map((k) => setOf(k).short).join(', ') })))
    })
  };

  /* ---------- What the page applies to, from the platform down to the services, and who is acting ---------- */
  const CfgPlace = {
    setup: () => ({
      D, cfg, day: PH.fmtDay, pub: computed(() => cfg.book.pub),
      path: computed(() => ['PositiveHealth', 'KD Hospital, Multispeciality hospital', 'KD Hospital, Ahmedabad', 'Rehabilitation', DISC.filter((k) => eff(cfg.book.pub.data, k, cfg.fac).v).map((k) => setOf(k).short).join(', '), 'Services'])
    }),
    template: `<div class="plc"><ol aria-label="What this applies to"><li v-for="(x, i) in path" :key="x">{{ x }}<svg v-if="i < path.length - 1" class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></li></ol>
<label class="sort">Acting as<select class="sel" id="cx-as" v-model="cfg.actor"><option v-for="x in D.ACTORS" :key="x">{{ x }}</option></select></label></div>`
  };

  /* ---------- Review and publish ---------- */
  const CfgReview = {
    components: { DiffTable, Icon: PH.Icon },
    template: `<div v-if="cfg.done" class="state" data-fx><span class="state-ic good"><icon n="checkC" :size="24"></icon></span><h2 id="done-h" tabindex="-1">Published v{{ pub.ver }}</h2><p>Effective {{ day(pub.effective) }}</p></div>
<div v-else-if="!rows.length" class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>No draft</h3></div>
<template v-else><section class="blk" aria-labelledby="rv-c"><div class="blk-h"><h3 id="rv-c">Changes</h3><span class="fb-n">{{ rows.length }}</span></div><diff-table :rows="rows" :a="'Published v' + pub.ver" b="Draft"></diff-table></section>
<section class="blk" aria-labelledby="rv-a"><div class="blk-h"><h3 id="rv-a">Who approves what</h3></div><dl class="kv bx wide-k"><div v-for="x in needs" :key="x.id"><dt>{{ x.l }}</dt><dd>{{ x.who }}<span class="sub-t">{{ x.id !== 'routine' && cfg.approved ? 'Approved' : x.then }}</span></dd></div></dl></section></template>`,
    setup: () => ({ cfg, rows: computed(changes), needs: F.needs, pub: computed(() => cfg.book.pub), day: PH.fmtDay })
  };

  /* ---------- The workspace around the pages ---------- */
  PH.ConfigScreen = {
    name: 'ConfigScreen',
    components: { Icon: PH.Icon, SideNav: PH.SideNav, ModCard: PH.ModCard, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, SettingsTable, CfgPlace, CfgOverview, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, CfgOwnership, CfgReview, DiffTable, AskDialog, CfgSchedule, CfgOffers, CfgMeasures, CfgRates, CfgBillRules, CfgPreview, CfgHistory },
    template: `
<main class="page cat ws" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0"><h1 class="h1">Module configuration</h1><crumbs :items="[['Products'], ['Module Catalogue', '#/modules'], ['Rehabilitation', '#/modules/rehabilitation'], ['Configure']].concat(crumbs)"></crumbs></div><nav class="ph-l" aria-label="Related pages"><a class="lnk" href="#/modules/rehabilitation/how">How module configuration works</a><a class="lnk" :href="'#/onboarding/' + prov.id + '/modules'">Back to onboarding</a></nav></div>

<section class="card cx" aria-label="What you are configuring">
<label class="cx-f"><span>Provider</span><select class="sel" id="cx-p"><option>{{ prov.name }}</option></select></label>
<label class="cx-f"><span>Facility</span><select class="sel" id="cx-fac" v-model="cfg.fac" :disabled="cfg.status !== 'ready'"><option value="all">All facilities</option><option v-for="f in prov.facs" :key="f.id" :value="f.id">{{ f.name }}</option></select></label>
<dl v-if="cfg.status === 'ready'" class="cx-d"><div><dt>Published</dt><dd>v{{ pub.ver }}<small>Effective {{ day(pub.effective) }}</small></dd></div>
<div><dt>Draft</dt><dd :key="nChanged ? 1 : 0" data-fx>{{ nChanged ? 'Not published' : 'No draft' }}<small v-if="nUnsaved">Unsaved changes</small></dd></div>
<div><dt>Source</dt><dd><span class="st"><span class="dot" style="background:#2E9E6A"></span>Inherited from template</span></dd></div></dl>
</section>

<section v-if="cfg.status === 'loading'" class="card"><div class="sb sb-0" aria-busy="true"><span class="sr" role="status">Loading the configuration</span><span v-for="n in 6" :key="n" class="sk" :style="{width: 88 - n * 8 + '%', height: '12px'}"></span></div></section>
<section v-else-if="cfg.status === 'error'" class="card"><div class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>Couldn’t load the configuration</h3><button type="button" class="b1" :disabled="cfg.retrying" @click="retry"><span v-if="cfg.retrying" class="spin"></span>{{ cfg.retrying ? 'Trying again…' : 'Try again' }}</button></div></section>

<template v-else>
<section class="card split-c" aria-label="Configuration"><div class="split">
<side-nav label="Configuration pages" :groups="[{items: MENU}]" :at="cfg.sec" :now="secName" :back="{l: 'Module overview', href: '#/modules/rehabilitation'}" @go="go"><mod-card></mod-card></side-nav>
<div class="split-m pad" :key="cfg.sec + (note ? note.id : '')">
<div v-if="!cfg.done" class="sec-top"><a v-if="note" class="lnk sec-b" :href="cfgHash(prov.id, 'notes')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>Note templates</a><h2 id="sec-h" tabindex="-1">{{ secName }}</h2>
<div v-if="!later && !placed" class="sec-a"><setting-search></setting-search><button type="button" class="b2 sm" id="b-vs" @click="cfg.drawer = {k: 'vs'}">Compare with template</button><span class="st rdy-n"><span class="dot" style="background:#2E9E6A"></span>8 of 8 ready</span></div>
<p v-if="note && note.id === D.NOTES[0].id && cfg.nt.st === 'draft'" class="scope">Changes are saved to this version only.</p><cfg-place v-if="placed"></cfg-place></div>
<div v-if="later" class="blk">${LATER()}</div>
<cfg-overview v-else-if="cfg.sec === 'overview'" :ro="ro"></cfg-overview>
<cfg-entry v-else-if="cfg.sec === 'workflows'" :ro="ro"></cfg-entry>
<cfg-steps v-else-if="cfg.sec === 'steps'" :ro="ro"></cfg-steps>
<cfg-fields v-else-if="cfg.sec === 'fields'" :ro="ro"></cfg-fields>
<cfg-signoff v-else-if="cfg.sec === 'signoff'" :ro="ro"></cfg-signoff>
<cfg-notes v-else-if="cfg.sec === 'notes'"></cfg-notes>
<cfg-forms v-else-if="cfg.sec === 'forms'" :ro="ro"></cfg-forms>
<cfg-ownership v-else-if="cfg.sec === 'ownership'"></cfg-ownership>
<cfg-review v-else-if="cfg.sec === 'review'"></cfg-review>
<cfg-schedule v-else-if="cfg.sec === 'scheduling'" :ro="ro"></cfg-schedule>
<cfg-rates v-else-if="cfg.sec === 'rates'" :ro="ro"></cfg-rates>
<cfg-bill-rules v-else-if="cfg.sec === 'billrules'" :ro="ro"></cfg-bill-rules>
<cfg-preview v-else-if="cfg.sec === 'preview'"></cfg-preview>
<cfg-history v-else-if="cfg.sec === 'history'"></cfg-history>
<template v-else><cfg-setup v-if="cfg.sec === 'features'" :ro="ro"></cfg-setup><settings-table :sec="cfg.sec" :ro="ro"></settings-table><core-list v-if="cfg.sec === 'features'"></core-list><cfg-offers v-if="cfg.sec === 'billing'"></cfg-offers><cfg-measures v-if="cfg.sec === 'reports'"></cfg-measures></template>
</div></div></section>

<div v-if="!ro && !cfg.done && !later" class="card sbar">
<div class="sbar-l"><button type="button" class="b2 sm" id="b-ch" @click="cfg.drawer = {k: 'changes'}">Changes<span class="sn-n" :class="{hot: nChanged}" :key="nChanged">{{ nChanged }}</span></button><span v-if="nUnsaved" class="st" data-fx><span class="dot" style="background:#C27803"></span>Unsaved changes</span><span class="safe">Changes stay in the draft until Review & publish.</span></div>
<div class="sbar-a"><span v-if="cfg.sec === 'review' && waits" class="why" role="status">Approval required before publishing</span><button type="button" class="b2" :disabled="!nUnsaved || cfg.saving" @click="save()"><span v-if="cfg.saving" class="spin spin-d"></span>{{ cfg.saving ? 'Saving…' : 'Save draft' }}</button>
<button v-if="cfg.sec !== 'review'" type="button" class="b1" :disabled="cfg.saving" @click="review">Review & publish</button><button v-else type="button" class="b1" id="b-pub" :disabled="!nChanged || waits || cfg.saving" @click="cfg.dialog = {k: 'publish', busy: false}">Publish</button></div>
</div>
</template>

<transition name="pd"><side-drawer v-if="cfg.drawer" :class="{wide: !small && cfg.drawer.k !== 'later'}" :title="title" :close="close" :submit="submit">
<step-form v-if="cfg.drawer.k === 'step'" :d="cfg.drawer" :ro="ro"></step-form><new-form v-else-if="small" :d="cfg.drawer"></new-form>
<template v-else-if="cfg.drawer.k === 'later'">${LATER('{{ cfg.drawer.sub }}')}</template><diff-table v-else :rows="cmp" :a="cfg.drawer.k === 'changes' ? 'Published v' + pub.ver : ''" b="Draft"></diff-table>
<template #foot><button v-if="!small || ro" type="button" class="b2" style="margin-left:auto" @click="close">Close</button>
<template v-else><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="submit" class="b1">{{ cfg.drawer.k === 'step' ? 'Apply to draft' : 'Add to draft' }}</button></span></template></template>
</side-drawer></transition>

<transition name="modal"><ask-dialog v-if="cfg.dialog" :big="cfg.dialog.k === 'form'" :title="ask" :close="shut" :busy="!!cfg.dialog.busy || cfg.saving">
<full-form v-if="cfg.dialog.k === 'form'"></full-form><p v-else-if="cfg.dialog.k === 'publish'">New work only. Started episodes keep their version.</p><p v-else>Save them to the draft before you leave?</p>
<template #foot><button type="button" class="b2" :disabled="!!cfg.dialog.busy" @click="shut">{{ cfg.dialog.k === 'form' ? 'Close' : 'Cancel' }}</button>
<button v-if="cfg.dialog.k === 'leave'" type="button" class="b2" :disabled="cfg.saving" @click="leave(false)">Leave without saving</button>
<button v-if="cfg.dialog.k === 'leave'" type="button" class="b1" :disabled="cfg.saving" @click="leave(true)"><span v-if="cfg.saving" class="spin"></span>Save draft</button>
<button v-else-if="cfg.dialog.k === 'publish'" type="button" class="b1" :disabled="cfg.dialog.busy" @click="publish"><span v-if="cfg.dialog.busy" class="spin"></span>{{ cfg.dialog.busy ? 'Publishing…' : 'Publish' }}</button></template>
</ask-dialog></transition>
</main>`,
    setup() {
      const pub = computed(() => cfg.book.pub), nChanged = computed(() => changes().length);
      const small = computed(() => !!cfg.drawer && ['vs', 'changes', 'later'].indexOf(cfg.drawer.k) < 0);
      const note = computed(() => (cfg.sec === 'notes' && D.NOTES.find((x) => x.id === cfg.nt.open)) || null);
      const close = () => { const d = cfg.drawer || {}; cfg.drawer = null; focusOn({ vs: '#b-vs', changes: '#b-ch', later: '#' + d.from, step: '#set-' + d.id, newstep: '#b-step', newfield: '#b-field' }[d.k]); };
      const ro = computed(() => !can.edit());
      const secName = computed(() => (note.value ? note.value.l + ' v' + note.value.v : cfg.sec === 'ownership' ? 'Ownership and permissions' : SECTIONS.find((s) => s.id === cfg.sec).l));
      return {
        cfg, C, D, MENU, prov: PROV, pub, ro, small, note, close, go, nChanged, nUnsaved: computed(() => unsaved().length), day: PH.fmtDay, cfgHash: PH.cfgHash, waits: F.waits, save: F.save, review: F.review, publish: F.publish,
        later: computed(() => F.LATER.indexOf(cfg.sec) > -1),
        placed: computed(() => F.PLACED.indexOf(cfg.sec) > -1), secName,
        crumbs: computed(() => (cfg.sec === 'overview' ? [[PROV.name]] : [[PROV.name, PH.cfgHash(PROV.id)], [secName.value]])),
        /* Everything that isn't what the template and the profile give */
        cmp: computed(() => { const k = (cfg.drawer || {}).k; return k === 'vs' ? diffs({ profile: cfg.work.profile, org: {}, fac: {} }, cfg.work) : k === 'changes' ? changes() : []; }),
        title: computed(() => { const d = cfg.drawer; return !d ? '' : { vs: 'Compare with template', changes: 'Changes', newstep: 'Add step', newfield: 'Add field', later: d.t, step: (D.STEPS.find((s) => s.id === d.id) || {}).act }[d.k]; }),
        submit: () => { if (!small.value || ro.value) close(); else if (cfg.drawer.k === 'step') F.applyStep(); else F.saveNew(); },
        ask: computed(() => { const d = cfg.dialog; return !d ? '' : { form: 'Registration', leave: 'Unsaved changes', publish: 'Publish v' + (pub.value.ver + 1) + '?' }[d.k]; }),
        shut: () => { const k = cfg.dialog.k; cfg.dialog = null; if (k === 'form') focusOn('#b-full'); },
        leave: (keep) => { const d = cfg.dialog, next = () => { cfg.dialog = null; d.go(); }; if (keep) F.save(next); else { cfg.work = clone(saved()); next(); } },
        retry: () => { cfg.retrying = true; setTimeout(() => { F.apply('start', { sec: cfg.sec }); PH.catUrl(''); }, PH.delay(900)); }
      };
    }
  };
})();
