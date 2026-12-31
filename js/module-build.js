/* Module catalogue, the Build pages: the rules that run on the patient journey, the fields they test, who works with them, a page to try them and the versions.
   js/module-build-data.js has the words. A new rule goes in a draft and runs only after that draft is published. */
(function () {
  const { computed } = Vue, X = PH.MODX, { FIELDS, RULES, PEOPLE, OPS, ACTIONS, ROLES, NEEDS, STAGES, VERSIONS, LIVE } = PH.MODBUILD;
  const NOW = 'Wed 2 Dec 2026', field = (id) => FIELDS.find((f) => f.id === id);

  X.start.build = () => ({ live: Object.assign({}, LIVE), added: [], draft: [], versions: VERSIONS.slice(), rec: { at: 'Care plan signed', dx: 'Stroke', risk: 'Low', out: 'Continue', pay: 'Self-pay' }, test: 'live' });
  const B = () => X.S.build, live = () => RULES.concat(B().added), next = () => 'v' + (B().live.v + 1), many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const when = (r) => r.if.map(([f, v], i) => (i ? 'and ' : '') + field(f).name + ' is ' + v).join(' ');

  /* ---------- Parts ---------- */
  /* The top of every Build page */
  const head = (title, intro) => `<div class="hb"><h2 tabindex="-1">${title}</h2><info-tip about="where these rules run" text="${OPS}"></info-tip><span class="tgs"><span class="tg">Workflow rules v{{ B.live.v }}</span><span class="tg">Published {{ B.live.at }}</span></span></div><p class="own-p">${intro}</p>`;
  const base = (more) => () => Object.assign({ B: B(), X, can: PH.catCan }, more && more());
  const RulesTable = {
    components: { Dot: X.Dot }, props: { rows: Array, by: String }, setup: () => ({ when }),
    template: `<div class="tw"><table class="t dt lm mx-ru" :aria-labelledby="by"><thead><tr><th scope="col">Rule</th><th scope="col">When</th><th scope="col">Then</th><th scope="col">Providers</th><th scope="col">Default</th></tr></thead><tbody>
<tr v-for="r in rows" :key="r.id"><th scope="row"><b>{{ r.name }}</b><span class="sub-t">{{ r.id }}</span></th><td data-l="When">{{ when(r) }}</td><td data-l="Then">{{ r.then }}</td><td data-l="Providers">{{ r.may ? 'Providers may switch it' : 'Providers may not switch it' }}</td><td data-l="Default"><dot :s="r.on ? 'ok' : 'off'">{{ r.on ? 'On by default' : 'Off by default' }}</dot></td></tr></tbody></table></div>`
  };
  /* What is live, and the draft when there is one */
  const PublishRules = {
    components: { RulesTable, Dot: X.Dot },
    template: `<section class="blk" aria-labelledby="pb-h"><div class="blk-h"><h3 id="pb-h" tabindex="-1">Publish</h3><span class="tg"><dot>Live v{{ B.live.v }}</dot></span></div>
<div class="mx-row"><p v-if="!B.draft.length"><b>No draft</b>v{{ B.live.v }} is live, published {{ B.live.at }}</p>
<template v-else><p><b>Draft, {{ many(B.draft.length, 'new rule') }}</b>v{{ B.live.v }} is live, published {{ B.live.at }}</p><span v-if="can.edit()" class="mx-bt"><button type="button" class="b2 sm" @click="drop">Discard draft</button><button type="button" class="b1 sm" id="pb-go" @click="X.open('publish', 'pb-go', { dialog: true })">Publish {{ next() }}</button></span></template></div>
<rules-table v-if="B.draft.length" class="mx-dr" :rows="B.draft" by="pb-h" data-fx></rules-table></section>`,
    setup: base(() => ({ many, next, drop: () => { B().draft = []; B().test = 'live'; PH.catFocus('#pb-h'); PH.toast('Draft discarded.', 'success'); } }))
  };
  const Versions = {
    props: { h: String, by: String }, setup: base(),
    template: `<section class="blk" aria-labelledby="vs-h"><div class="blk-h"><h3 id="vs-h">{{ h }}</h3><span class="by wr">{{ by }}</span></div>
<div class="tw"><table class="t dt lm mx-ve"><thead><tr><th scope="col">Version</th><th scope="col">Date</th><th scope="col">By</th><th scope="col">Note</th></tr></thead><tbody><tr v-for="x in B.versions" :key="x.v"><th scope="row"><b>{{ x.v }}</b></th><td data-l="Date">{{ x.date }}</td><td data-l="By">{{ x.by }}</td><td data-l="Note">{{ x.note }}</td></tr></tbody></table></div></section>`
  };
  const newRule = (from) => X.open('rule', from, { f: { name: '', field: 'at', value: 'Care plan signed', and: '', act: ACTIONS[0], who: PEOPLE[0], says: '', may: true, on: true }, errs: {} });
  const parts = { InfoTip: PH.InfoTip, RulesTable, PublishRules, Versions, Dot: X.Dot };

  /* ---------- Workflows ---------- */
  X.PAGES.workflows = {
    components: parts, setup: base(() => ({ STAGES, live: computed(live), newRule })),
    template: head('Workflows', 'Lifecycle stages and the rules that run on them, built from conditions (field, operator, value) and actions. No code change.') +
`<section class="blk" aria-labelledby="ls-h"><div class="blk-h"><h3 id="ls-h">Lifecycle stages</h3><span class="by">The stage order is protected by PositiveHealth</span></div>
<ol class="lc" aria-labelledby="ls-h"><li v-for="(x, i) in STAGES" :key="x"><span class="lc-n">{{ i + 1 }}</span><b>{{ x }}</b></li></ol>
<p class="hn">The same lifecycle, with exits and side states, is on Workflows and lifecycle. Who does each step is set in Module configuration, under Workflow, Steps and owners.</p>
<div class="mx-bt mx-bl"><a class="b2 sm" :href="X.href('lifecycle')">Statuses, exits and side states</a><a class="b2 sm" :href="X.cfg('steps')">Steps and owners</a></div></section>
<section class="blk" aria-labelledby="ru-h"><div class="blk-h"><h3 id="ru-h">Rules</h3><span class="mx-c">v{{ B.live.v }}</span><span class="by">Rules run in this order when a record is created or changes</span><button v-if="can.edit()" type="button" class="b1 sm end" id="ru-new" @click="newRule('ru-new')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New rule</button></div>
<rules-table :rows="live" by="ru-h"></rules-table></section>
<publish-rules></publish-rules>
<versions h="Rule versions" by="Every published version of these rules with its note. The module’s other settings are versioned in Publish and versions."></versions>`
  };

  X.DRAWERS.rule = {
    components: { SideDrawer: PH.SideDrawer },
    template: `<side-drawer title="New rule" :close="X.close" :submit="save"><p class="own-p">When the conditions are true, the action runs on the record. Conditions use the module’s fields. The rule is added to the draft and is live after publishing.</p>
<div class="mx-fs"><div><label class="lb" for="nr-name">Rule name</label><input class="f" id="nr-name" maxlength="80" autocomplete="off" placeholder="e.g. Corporate patient, authorisation first" v-model="f.name" :class="{bad: e.name}" :aria-invalid="e.name ? 'true' : null" :aria-describedby="e.name ? 'nr-e1' : null" @input="e.name = ''" /><div v-if="e.name" class="ferr" id="nr-e1" data-fx>{{ e.name }}</div></div>
<div class="mx-g3"><div><label class="lb" for="nr-f">When</label><select class="f" id="nr-f" v-model="f.field" @change="pick"><option v-for="x in FIELDS" :key="x.id" :value="x.id">{{ x.name }}</option></select></div><div><label class="lb" for="nr-o">Operator</label><select class="f" id="nr-o"><option>is</option></select></div><div><label class="lb" for="nr-v">Value</label><select class="f" id="nr-v" v-model="f.value"><option v-for="x in of" :key="x">{{ x }}</option></select></div></div>
<div><label class="lb" for="nr-a">And (optional)</label><select class="f" id="nr-a" v-model="f.and"><option value="">No second condition</option><optgroup v-for="x in rest" :key="x.id" :label="x.name"><option v-for="o in x.of" :key="o" :value="x.id + '|' + o">{{ x.name }} is {{ o }}</option></optgroup></select></div>
<div class="mx-g2"><div><label class="lb" for="nr-t">Then</label><select class="f" id="nr-t" v-model="f.act"><option v-for="x in ACTIONS" :key="x">{{ x }}</option></select></div><div v-if="f.act !== 'Flag'"><label class="lb" for="nr-w">Who</label><select class="f" id="nr-w" v-model="f.who"><option v-for="x in PEOPLE" :key="x">{{ x }}</option></select></div></div>
<div><label class="lb" for="nr-s">What it says</label><input class="f" id="nr-s" maxlength="120" autocomplete="off" placeholder="e.g. Collect the authorisation letter" v-model="f.says" :class="{bad: e.says}" :aria-invalid="e.says ? 'true' : null" :aria-describedby="e.says ? 'nr-e2' : null" @input="e.says = ''" /><div v-if="e.says" class="ferr" id="nr-e2" data-fx>{{ e.says }}</div></div>
<div class="mx-g2"><div><label class="lb" for="nr-p">Providers</label><select class="f" id="nr-p" v-model="f.may"><option :value="true">May switch it on or off</option><option :value="false">May not switch it</option></select></div><div><label class="lb" for="nr-d">Default</label><select class="f" id="nr-d" v-model="f.on"><option :value="true">On</option><option :value="false">Off</option></select></div></div></div>
<template #foot><span class="pd-acts"><button type="button" class="b2" @click="X.close">Cancel</button><button type="submit" class="b1">Add rule to the draft</button></span></template></side-drawer>`,
    setup() {
      const d = PH.store.cat.mod.drawer, f = d.f, e = d.errs;
      return {
        X, f, e, FIELDS, ACTIONS, PEOPLE, of: computed(() => field(f.field).of), rest: computed(() => FIELDS.filter((x) => x.id !== f.field)),
        pick: () => { f.value = field(f.field).of[0]; if (f.and.split('|')[0] === f.field) f.and = ''; },
        save: () => {
          e.name = f.name.trim() ? '' : 'Enter a rule name.'; e.says = f.says.trim() ? '' : 'Enter what it says.';
          if (e.name || e.says) { PH.catFocus(e.name ? '#nr-name' : '#nr-s'); return; }
          const n = live().length + B().draft.length + 1, says = f.says.trim();
          B().draft.push({ id: 'WF-RH-' + String(n).padStart(2, '0'), name: f.name.trim(), if: [[f.field, f.value]].concat(f.and ? [f.and.split('|')] : []), then: (f.act === 'Flag' ? 'Flag' : (f.act === ACTIONS[0] ? 'Task for ' : 'Approval from ') + f.who) + ': ' + says, may: f.may, on: f.on });
          PH.store.cat.mod.drawer = null; PH.catFocus('#pb-h'); PH.toast('Rule added to the draft.', 'success');
        }
      };
    }
  };

  X.DRAWERS.publish = {
    components: { Ask: X.Ask },
    template: `<ask :title="'Publish ' + next + '?'" :close="X.close"><form id="pv-f" @submit.prevent="go" novalidate><p class="own-p">{{ n }} added. {{ next }} takes the place of v{{ B.live.v }}.</p><label class="lb" for="pv-n" style="margin-top:14px">Note</label><input class="f" id="pv-n" maxlength="80" autocomplete="off" v-model="d.note" :class="{bad: d.err}" :aria-invalid="d.err ? 'true' : null" :aria-describedby="d.err ? 'pv-e' : null" @input="d.err = ''" /><div v-if="d.err" class="ferr" id="pv-e" data-fx>{{ d.err }}</div></form>
<template #foot><button type="button" class="b2" @click="X.close">Cancel</button><button type="submit" form="pv-f" class="b1">Publish</button></template></ask>`,
    setup() {
      const d = PH.store.cat.mod.drawer; if (d.note === undefined) Object.assign(d, { note: '', err: '' });
      Vue.onMounted(() => PH.catFocus('#pv-n'));
      return {
        X, B: B(), d, next: next(), n: many(B().draft.length, 'new rule'),
        go: () => {
          if (!d.note.trim()) { d.err = 'Enter a note.'; PH.catFocus('#pv-n'); return; }
          const b = B(), v = b.live.v + 1; b.added = b.added.concat(b.draft); b.draft = []; b.test = 'live'; b.live = { v, at: NOW }; b.versions.unshift({ v: 'v' + v, date: NOW, by: 'Jeeva Kumar', note: d.note.trim() });
          PH.store.cat.mod.drawer = null; PH.catFocus('#pb-h'); PH.toast('v' + v + ' published.', 'success');
        }
      };
    }
  };

  /* ---------- Fields and forms ---------- */
  X.PAGES.fields = {
    components: parts, setup: base(() => ({ FIELDS, used: (id) => live().filter((r) => r.if.some((c) => c[0] === id)).length })),
    template: head('Fields and forms', 'The fields this module’s forms and rules use.') +
`<section class="blk" aria-labelledby="ff-h"><div class="blk-h"><h3 id="ff-h">Forms and screen fields</h3></div><div class="mx-row"><p>The Rehab screens’ pages and fields, forms, consents and note templates are set in Module configuration. This page lists the fields rules can test.</p><span class="mx-bt"><a class="b2 sm" :href="X.cfg('fields')">Pages and fields</a><a class="b2 sm" :href="X.cfg('forms')">Forms and messages</a><a class="b2 sm" :href="X.cfg('notes')">Note templates</a></span></div></section>
<section class="blk" aria-labelledby="fl-h"><div class="blk-h"><h3 id="fl-h">Fields</h3><span class="mx-c">{{ FIELDS.length }}</span><span class="by">Usable in forms and in rule conditions. Choices are the values a rule can test.</span></div>
<div class="tw"><table class="t dt lm mx-fi"><thead><tr><th scope="col">Field</th><th scope="col">Choices</th><th scope="col">Used by rules</th></tr></thead><tbody><tr v-for="x in FIELDS" :key="x.id"><th scope="row"><b>{{ x.name }}</b><span class="sub-t">{{ x.id }}</span></th><td data-l="Choices">{{ x.of.join(', ') }}</td><td data-l="Used by rules">{{ used(x.id) }}</td></tr></tbody></table></div></section>`
  };

  /* ---------- Rules ---------- */
  X.PAGES.rules = {
    components: parts, setup: base(() => ({ live: computed(live) })),
    template: head('Rules', 'Every rule with its conditions, action and what providers may change.') +
`<section class="blk" aria-labelledby="ra-h"><div class="blk-h"><h3 id="ra-h">Rules</h3><span class="mx-c">{{ live.length }}</span><span class="by"><dot>All rules pass their checks</dot></span><a class="b2 sm end" :href="X.href('workflows')">Add or change rules</a></div><rules-table :rows="live" by="ra-h"></rules-table></section>`
  };

  /* ---------- Roles ---------- */
  X.PAGES.roles = {
    components: parts, setup: base(() => ({ ROLES })),
    template: head('Roles', 'Who works in the module and who configures, approves and publishes it.') +
`<section class="blk" aria-labelledby="wc-h"><div class="blk-h"><h3 id="wc-h">Who may change what</h3></div><div class="mx-row"><p>Configuration rights for each Rehab setting (hospital, hospital approval, platform) are in Module configuration, under Forms and approval, Ownership.</p><span class="mx-bt"><a class="b2 sm" :href="X.cfg('ownership')">Ownership</a></span></div></section>
<section class="blk" aria-labelledby="rl-h"><div class="blk-h"><h3 id="rl-h">Roles</h3><span class="by">Work in the module, and configuration rights</span></div>
<div class="tw"><table class="t dt lm mx-t2"><thead><tr><th scope="col">Role</th><th scope="col">In the module</th></tr></thead><tbody><tr v-for="x in ROLES" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="In the module">{{ x[1] }}</td></tr></tbody></table></div></section>`
  };

  /* ---------- Dependencies ---------- */
  X.PAGES.dependencies = {
    components: parts, setup: base(() => ({ NEEDS })),
    template: head('Dependencies', 'Modules and platform services this module needs.') +
`<section class="blk" aria-labelledby="dn-h"><div class="blk-h"><h3 id="dn-h">Dependencies</h3><span class="by">Platform services every module needs</span></div>
<div class="tw"><table class="t dt lm mx-t3"><thead><tr><th scope="col">Needs</th><th scope="col">Why</th><th scope="col">Kind</th></tr></thead><tbody><tr v-for="x in NEEDS" :key="x[0]"><th scope="row"><b>{{ x[0] }}</b></th><td data-l="Why">{{ x[1] }}</td><td data-l="Kind">Required</td></tr></tbody></table></div></section>`
  };

  /* ---------- Preview and test ---------- */
  X.PAGES.preview = {
    components: parts,
    setup: base(() => ({ FIELDS, runs: computed(() => live().concat(B().test === 'draft' ? B().draft : []).filter((r) => r.on && r.if.every(([f, v]) => B().rec[f] === v))) })),
    template: head('Preview and test', 'Try a sample record against the draft or the published rules.') +
`<section class="blk" aria-labelledby="pt-h"><div class="blk-h"><h3 id="pt-h">Try a record</h3><span class="mx-c">{{ B.test === 'draft' ? 'Draft' : 'Published v' + B.live.v }}, platform defaults</span><span class="by wr">Pick values for a sample record. The rules that would run are listed below. Nothing is saved.</span></div>
<div class="mx-try"><div v-if="B.draft.length"><label class="lb" for="tr-w">Rules</label><select class="f" id="tr-w" v-model="B.test"><option value="live">Published v{{ B.live.v }}</option><option value="draft">Draft</option></select></div><div v-for="x in FIELDS" :key="x.id"><label class="lb" :for="'tr-' + x.id">{{ x.name }}</label><select class="f" :id="'tr-' + x.id" v-model="B.rec[x.id]"><option v-for="o in x.of" :key="o">{{ o }}</option></select></div></div></section>
<section class="blk" aria-labelledby="wh-h"><div class="blk-h"><h3 id="wh-h">What happens</h3><span class="mx-c" role="status">{{ runs.length }} {{ runs.length === 1 ? 'rule' : 'rules' }} run</span><span class="by">In this order, on the record</span></div>
<div v-if="runs.length" class="tw"><table class="t dt lm mx-t2"><thead><tr><th scope="col">Rule</th><th scope="col">Result</th></tr></thead><tbody><tr v-for="r in runs" :key="r.id"><th scope="row"><b>{{ r.name }}</b><span class="sub-t">{{ r.id }}</span></th><td data-l="Result">{{ r.then }}</td></tr></tbody></table></div>
<div v-else class="mx-row"><p>No rule runs on this record.</p></div>
<p class="mx-lk"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span><b>Provider previews.</b> In Hospital Admin, Setup, the last step opens each role’s workspace in a sandbox with the draft settings.</span></p></section>`
  };

  /* ---------- Publish and versions ---------- */
  X.PAGES.versions = {
    components: parts, setup: base(),
    template: head('Publish and versions', 'Draft versus published, publishing and every version.') +
`<section class="blk" aria-labelledby="ov-h"><div class="blk-h"><h3 id="ov-h">One version for the module</h3></div><div class="mx-row"><p>Workflow rules are published here as part of Rehabilitation. Everything else in the module (disciplines, workflow, forms, prices, care plan lists) is published from Module configuration. KD Hospitals: published v3.</p><span class="mx-bt"><a class="b2 sm" :href="X.cfg('history')">Draft, publish and history</a></span></div></section>
<publish-rules></publish-rules><versions h="Versions" by="Every published version with its note"></versions>`
  };

  /* ---------- Scenarios ---------- */
  const sample = () => B().draft.push({ id: 'WF-RH-06', name: 'Corporate patient, authorisation first', if: [['at', 'Care plan signed'], ['pay', 'Corporate']], then: 'Task for Billing: Collect the authorisation letter', may: true, on: true });
  X.SCEN.workflows = [{ id: 'new', label: 'New rule', set: () => newRule('ru-new') }, { id: 'draft', label: 'A rule in the draft', set: sample }, { id: 'publish', label: 'Publishing the draft', set: () => { sample(); X.open('publish', 'pb-go', { dialog: true }); } }];
  X.SCEN.versions = [{ id: 'draft', label: 'A rule in the draft', set: sample }];
  X.SCEN.preview = [{ id: 'draft', label: 'Trying the draft', set: () => { sample(); B().test = 'draft'; B().rec.pay = 'Corporate'; } }, { id: 'none', label: 'No rule runs', set: () => { B().rec.dx = 'Musculoskeletal'; } }];
})();
