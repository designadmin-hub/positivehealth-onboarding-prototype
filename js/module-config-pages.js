/* Module catalogue, the pages of the configuration workspace. js/module-config.js holds the values and the draft behind them,
   js/module-config-parts.js the pages for guided setup, features and the workflow, and js/module-config-forms.js the ones for forms and approval. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, C = PH.CAT.C, PROV = PH.CAT.PROV, can = PH.catCan, focusOn = PH.catFocus, clone = PH.clone;
  const { GROUPS, SECTIONS, PROFILES, DISC, setOf, eff, facName, diffs, saved, unsaved, changes, go } = F;
  const { LOCK, LATER, SrcTag, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, CfgOwnership } = PH.CFG_PARTS;
  const TICK = '<svg class="ic ok-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';
  const WARN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17h.01" /></svg>';

  /* ---------- Parts ---------- */
  /* What differs between two configurations. Without a, only the new value and where it comes from. */
  const DiffTable = {
    components: { SrcTag }, props: { rows: Array, a: String, b: String },
    setup: () => ({ facName }),
    template: `<div class="tw"><table class="t dt df"><thead><tr><th scope="col">Setting</th><th v-if="a" scope="col">{{ a }}</th><th scope="col">{{ b }}</th><th v-if="!a" scope="col">Source</th></tr></thead><tbody><tr v-for="r in rows" :key="r.key"><th scope="row"><b>{{ r.l }}</b><span class="sub-t">{{ facName(r.at) }}</span></th><td v-if="a" :data-l="a">{{ r.a }}</td><td :data-l="b"><b>{{ r.b }}</b></td><td v-if="!a" data-l="Source"><src-tag v-if="r.src" :t="r.src"></src-tag></td></tr></tbody></table></div>`
  };
  const AskDialog = {
    props: { title: String, close: Function, busy: Boolean, big: Boolean },
    mounted() { this.back = document.activeElement; this.$nextTick(() => { const el = this.$el.querySelector('.m-foot button:last-child'); if (el) el.focus(); }); },
    unmounted() { if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); },
    methods: { trap: PH.trapTab, shut() { if (!this.busy) this.close(); } },
    template: `<div class="mback" @keydown.tab="trap" @mousedown.self="shut"><div class="modal md" :class="{big}" role="dialog" aria-modal="true" aria-labelledby="cd-t"><div class="md-h"><h2 id="cd-t">{{ title }}</h2><button type="button" class="pp-x" data-esc aria-label="Close" :disabled="busy" @click="shut"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div><slot></slot><div class="m-foot"><slot name="foot"></slot></div></div></div>`
  };

  /* ---------- Disciplines, care settings and operations, and features: everything that is switched on or off ---------- */
  const TABLES = {
    capabilities: { h: 'Disciplines offered', tip: 'Each discipline is independent. The rehab consultant is a clinical role with consultation, IPD bedside review and plan sign-off, not a therapy service. Offering a discipline does not make it required: each patient gets only the services clinically requested for them.', t: 'Discipline', last: 'Staff', live: true, cats: ['Disciplines'], where: 'Where it applies: ' + D.SERVICES },
    settings: { t: 'Capability', last: 'Where it applies', live: true, cats: ['Care settings', 'Operations'], tips: { Operations: 'Turning one off stops new work. Nothing already started is removed.' } },
    features: { h: 'Optional features', tip: 'Switch per provider or facility.', t: 'Feature', cats: ['Optional features'] }
  };
  const SettingsTable = {
    components: { SrcTag, InfoTip: PH.InfoTip },
    props: { sec: String, ro: Boolean },
    template: `<div class="blk"><div v-if="tb.h" class="blk-h"><h3>{{ tb.h }}</h3><info-tip :about="tb.h.toLowerCase()" :text="tb.tip"></info-tip><span v-if="tb.where" class="sub-t st-w">{{ tb.where }}</span></div>
<div class="tw"><table class="t st-t" :class="tb.live ? 'w5' : 'w3'"><thead><tr><th scope="col">{{ tb.t }}</th><th v-if="tb.live" scope="col">Live</th><th v-if="!tb.live" scope="col">Source</th><th scope="col">Draft</th><th v-if="tb.live" scope="col">Source</th><th v-if="tb.last" scope="col">{{ tb.last }}</th></tr></thead>
<tbody v-for="g in groups" :key="g.h"><tr v-if="groups.length > 1" class="gh"><th colspan="5" scope="rowgroup">{{ g.h }}<info-tip v-if="g.tip" :about="g.h.toLowerCase()" :text="g.tip"></info-tip></th></tr>
<tr v-for="x in g.rows" :key="x.id" :class="{mod: x.changed}">
<th scope="row"><b>{{ x.l }}</b><info-tip v-if="x.tip" :about="x.l" :text="x.tip"></info-tip><span v-if="x.hosp" class="tag">Hospital admin can change</span><span v-if="x.about" class="sub-t">{{ x.about }}</span></th>
<td v-if="tb.live" data-l="Live">{{ x.live }}</td><td v-if="!tb.live" data-l="Source"><src-tag v-if="x.src" :t="x.src"></src-tag></td>
<td data-l="Draft"><span v-if="x.k === 'planned'" class="st"><span class="dot" style="background:#8C93AE"></span>Planned</span><label v-else class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.v" :disabled="ro" :aria-label="x.l" @change="put(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.v ? 'On' : 'Off' }}</span></label></td>
<td v-if="tb.live" data-l="Source"><src-tag :t="x.src"></src-tag></td>
<td v-if="tb.last" class="wh" :data-l="tb.last"><template v-if="x.staff"><b>{{ x.staff }}</b><span class="sub-t">{{ x.forms }}</span></template><template v-else>{{ x.where }}</template></td>
</tr></tbody></table></div></div>`,
    setup(p) {
      const tb = computed(() => TABLES[p.sec]);
      return { tb, put: F.put, groups: computed(() => tb.value.cats.map((h) => ({ h, tip: (tb.value.tips || {})[h], rows: D.SETTINGS.filter((s) => s.sec === p.sec && s.cat === h).map(F.rowOf).concat(p.sec === 'features' ? D.PLANNED : []) }))) };
    }
  };

  /* ---------- Profile and readiness ---------- */
  const CARE_L = { opd: 'OPD', ipd: 'IPD', home: 'Home care', day: 'Day Care' };
  const CfgOverview = {
    components: { InfoTip: PH.InfoTip },
    props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3>Readiness</h3></div><ul class="rdy">
<li v-for="x in items" :key="x.l" :class="{warn: x.warn}"><span class="rdy-i"><template v-if="!x.warn">${TICK}<span class="sr">Ready:</span></template><template v-else>${WARN}<span class="sr">Check:</span></template></span><b>{{ x.l }}</b><span class="rdy-v" :key="x.v" data-fx>{{ x.v }}</span></li></ul></div>
<div class="blk"><div class="blk-h"><h3>Provider profiles</h3><info-tip about="provider profiles" text="A profile fills a draft. Every value stays editable. KD stays Hospital Rehab. A profile never changes KD’s identity or provider type. Preview any profile with synthetic data under Preview."></info-tip></div>
<div class="pf-g" id="profiles" role="radiogroup" aria-label="Provider profiles"><label v-for="p in profiles" :key="p.id" class="pcard" :class="{on: p.on}"><span class="pc-top"><input type="radio" name="prof" :value="p.id" :checked="p.on" :disabled="ro" @change="apply(p.id)" /><span class="pf-t"><small>{{ p.kind }}</small><b>{{ p.l }}</b></span></span>
<span class="pf-l"><span>{{ p.discL }}</span><span>{{ p.careL }}</span><span>{{ p.first }}</span></span><span v-if="p.now" class="pf-now">${TICK}Published</span></label></div></div>
<div class="blk ovb"><section aria-labelledby="sc-h"><div class="blk-h"><h3 id="sc-h">Scope</h3></div><dl class="kv bx"><div v-for="x in SCOPE" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}<span class="sub-t"><a v-if="x[3]" :href="x[3]" class="lnk">{{ x[2] }}</a><template v-else>{{ x[2] }}</template></span></dd></div></dl></section>
<section aria-labelledby="ow-h"><div class="blk-h"><h3 id="ow-h">Who owns what</h3><info-tip about="who owns what" text="The hospital owns its operations and authorised decisions. PositiveHealth owns the configuration framework, protected controls, shared standards and contracted boundaries."></info-tip></div><ul class="locks"><li v-for="x in D.OWNED" :key="x">${LOCK}{{ x }}</li></ul></section></div>`,
    setup: () => ({
      D, apply: F.applyProfile,
      SCOPE: [
        ['Provider', 'KD Hospital', 'Identity, set at onboarding, a preset never changes it'], ['Provider type', 'Multispeciality hospital', 'Identity, protected'], ['Facility', 'KD Hospital, Ahmedabad', 'From KD’s facility list'],
        ['Department', 'Rehabilitation, first enabled department', 'Tenant entitlement, contracted'], ['Other modules', 'OPD, IPD, pharmacy, diagnostics and more are platform modules KD is not using in this prototype', 'See Module Catalogue', '#/modules']
      ],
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
    components: { Icon: PH.Icon, SideNav: PH.SideNav, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, SettingsTable, CfgOverview, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, CfgOwnership, CfgReview, DiffTable, AskDialog },
    template: `
<main class="page cat ws" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0"><h1 class="h1">Module configuration</h1><crumbs :items="[['Products'], ['Module Catalogue', '#/modules'], ['Rehabilitation', '#/modules/rehabilitation'], ['Configure'], [prov.name]]"></crumbs></div><nav class="ph-l" aria-label="Related pages"><a class="lnk" href="#/modules/rehabilitation/how">How module configuration works</a><a class="lnk" :href="'#/onboarding/' + prov.id + '/modules'">Back to onboarding</a></nav></div>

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
<side-nav label="Configuration pages" :groups="nav" :at="cfg.sec" :back="{l: 'Module overview', href: '#/modules/rehabilitation'}" @go="go"></side-nav>
<div class="split-m pad" :key="cfg.sec + (note ? note.id : '')">
<div v-if="!cfg.done" class="sec-top"><a v-if="note" class="lnk sec-b" :href="cfgHash(prov.id, 'notes')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>Note templates</a><h2 id="sec-h" tabindex="-1">{{ secName }}</h2>
<div v-if="!later" class="sec-a"><setting-search></setting-search><button type="button" class="b2 sm" id="b-vs" @click="cfg.drawer = {k: 'vs'}">Compare with template</button><span class="st rdy-n"><span class="dot" style="background:#2E9E6A"></span>8 of 8 ready</span></div>
<p v-if="note && note.id === D.NOTES[0].id && cfg.nt.st === 'draft'" class="scope">Changes are saved to this version only.</p></div>
<div v-if="later" class="blk">${LATER()}</div>
<cfg-overview v-else-if="cfg.sec === 'overview'" :ro="ro"></cfg-overview>
<cfg-setup v-else-if="cfg.sec === 'setup'" :ro="ro"></cfg-setup>
<cfg-entry v-else-if="cfg.sec === 'workflows'" :ro="ro"></cfg-entry>
<cfg-steps v-else-if="cfg.sec === 'steps'" :ro="ro"></cfg-steps>
<cfg-fields v-else-if="cfg.sec === 'fields'" :ro="ro"></cfg-fields>
<cfg-signoff v-else-if="cfg.sec === 'signoff'" :ro="ro"></cfg-signoff>
<cfg-notes v-else-if="cfg.sec === 'notes'"></cfg-notes>
<cfg-forms v-else-if="cfg.sec === 'forms'" :ro="ro"></cfg-forms>
<cfg-ownership v-else-if="cfg.sec === 'ownership'"></cfg-ownership>
<cfg-review v-else-if="cfg.sec === 'review'"></cfg-review>
<template v-else><settings-table :sec="cfg.sec" :ro="ro"></settings-table><core-list v-if="cfg.sec === 'features'"></core-list></template>
</div></div></section>

<div v-if="!ro && !cfg.done && !later" class="card sbar">
<div class="sbar-l"><span class="save" aria-live="polite"><b style="color:#1B1F3B">Changes <span class="sn-n" :class="{hot: nChanged}">{{ nChanged }}</span></b></span><span v-if="nUnsaved" class="st" data-fx><span class="dot" style="background:#C27803"></span>Unsaved changes</span><span class="safe">Changes stay in the draft until Review & publish.</span></div>
<div class="sbar-a"><span v-if="cfg.sec === 'review' && waits" class="why" role="status">Approval required before publishing</span><button type="button" class="b2" :disabled="!nUnsaved || cfg.saving" @click="save()"><span v-if="cfg.saving" class="spin spin-d"></span>{{ cfg.saving ? 'Saving…' : 'Save draft' }}</button>
<button v-if="cfg.sec !== 'review'" type="button" class="b1" :disabled="cfg.saving" @click="review">Review & publish</button><button v-else type="button" class="b1" id="b-pub" :disabled="!nChanged || waits || cfg.saving" @click="cfg.dialog = {k: 'publish', busy: false}">Publish</button></div>
</div>
</template>

<transition name="pd"><side-drawer v-if="cfg.drawer" :class="{wide: !small}" :title="title" :close="close" :submit="submit">
<step-form v-if="cfg.drawer.k === 'step'" :d="cfg.drawer" :ro="ro"></step-form><new-form v-else-if="small" :d="cfg.drawer"></new-form>
<diff-table v-else :rows="cmp" b="Draft"></diff-table>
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
      const small = computed(() => !!cfg.drawer && cfg.drawer.k !== 'vs');
      const note = computed(() => (cfg.sec === 'notes' && D.NOTES.find((x) => x.id === cfg.nt.open)) || null);
      const close = () => { const d = cfg.drawer || {}; cfg.drawer = null; focusOn({ vs: '#b-vs', step: '#set-' + d.id, newstep: '#b-step', newfield: '#b-field' }[d.k]); };
      const ro = computed(() => !can.edit());
      return {
        cfg, C, D, prov: PROV, pub, ro, small, note, close, go, nChanged, nUnsaved: computed(() => unsaved().length), day: PH.fmtDay, cfgHash: PH.cfgHash, waits: F.waits, save: F.save, review: F.review, publish: F.publish,
        later: computed(() => F.LATER.indexOf(cfg.sec) > -1),
        secName: computed(() => (note.value ? note.value.l + ' v' + note.value.v : cfg.sec === 'ownership' ? 'Ownership and permissions' : SECTIONS.find((s) => s.id === cfg.sec).l)),
        nav: computed(() => GROUPS.map((g) => ({ h: g.h, items: g.items.map((s) => ({ id: s[0], l: s[1], n: s[0] === 'review' && nChanged.value ? nChanged.value : null, nl: 'changes', hot: true })) }))),
        /* Everything that isn't what the template and the profile give */
        cmp: computed(() => (cfg.drawer && cfg.drawer.k === 'vs' ? diffs({ profile: cfg.work.profile, org: {}, fac: {} }, cfg.work) : [])),
        title: computed(() => { const d = cfg.drawer; return !d ? '' : { vs: 'Compare with template', newstep: 'Add step', newfield: 'Add field', step: (D.STEPS.find((s) => s.id === d.id) || {}).act }[d.k]; }),
        submit: () => { if (!small.value || ro.value) close(); else if (cfg.drawer.k === 'step') F.applyStep(); else F.saveNew(); },
        ask: computed(() => { const d = cfg.dialog; return !d ? '' : { form: 'Registration', leave: 'Unsaved changes', publish: 'Publish v' + (pub.value.ver + 1) + '?' }[d.k]; }),
        shut: () => { const k = cfg.dialog.k; cfg.dialog = null; if (k === 'form') focusOn('#b-full'); },
        leave: (keep) => { const d = cfg.dialog, next = () => { cfg.dialog = null; d.go(); }; if (keep) F.save(next); else { cfg.work = clone(saved()); next(); } },
        retry: () => { cfg.retrying = true; setTimeout(() => { F.apply('start', { sec: cfg.sec }); PH.catUrl(''); }, PH.delay(900)); }
      };
    }
  };
})();
