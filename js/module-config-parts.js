/* Module catalogue: the five ways to start and the core features on the Features page, the three workflow pages, and the search across every setting.
   js/module-config-data.js has what they show, js/module-config.js the values, and js/module-config-pages.js puts them on the page. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, setOf = F.setOf;
  const LOCK = '<svg class="ic lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>';
  /* A page whose old screen hasn't been redesigned keeps its place */
  const LATER = (t, p) => `<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>${t || 'Not part of this redesign yet'}</h3>${t ? '<p>' + (p ? p + '. ' : '') + 'Not part of this redesign yet.</p>' : ''}</div>`;

  /* Where a value comes from, in the words of the old app: Template, From preset or Local change */
  const SrcTag = { props: { t: String }, template: '<span class="tag" :class="{own: t === \'Local change\'}" :key="t" data-fx>{{ t }}</span>' };
  /* Most pages of the old app only marked what was changed locally */
  const LocalTag = { components: { SrcTag }, props: { x: Object }, template: '<src-tag v-if="x.local" t="Local change"></src-tag>' };

  /* What differs between two configurations. Without a, only the new value and where it comes from. */
  const DiffTable = {
    components: { SrcTag }, props: { rows: Array, a: String, b: String },
    setup: () => ({ facName: F.facName }),
    template: `<p v-if="!rows.length" class="hn">No changes</p><div v-else class="tw"><table class="t dt df"><thead><tr><th scope="col">Setting</th><th v-if="a" scope="col">{{ a }}</th><th scope="col">{{ b }}</th><th v-if="!a" scope="col">Source</th></tr></thead><tbody><tr v-for="r in rows" :key="r.key"><th scope="row"><b>{{ r.l }}</b><span class="sub-t">{{ facName(r.at) }}</span></th><td v-if="a" :data-l="a">{{ r.a }}</td><td :data-l="b"><b>{{ r.b }}</b></td><td v-if="!a" data-l="Source"><src-tag v-if="r.src" :t="r.src"></src-tag></td></tr></tbody></table></div>`
  };

  const TICK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';

  /* ---------- Four of the five ways to start. They all fill the same draft. ---------- */
  const StartCopy = {
    props: { ro: Boolean }, setup: () => ({ D, copy: F.copyFrom }),
    template: `<div class="blk" data-fx><div class="blk-h"><h3>Copy setup from another provider</h3><span class="by">Into this draft</span></div>
<ul class="cpl"><li v-for="x in D.COPIES" :key="x.l"><span class="cpl-t"><b>{{ x.l }}</b><span class="sub-t">{{ x.flow }}, {{ x.about }}</span></span><span class="st"><span class="dot" style="background:#2E9E6A"></span>Published v{{ x.ver }}</span><button v-if="!ro" type="button" class="b2 sm" :aria-label="'Copy into draft, ' + x.l" @click="copy(x)">Copy into draft</button></li></ul>
<p class="hn">Copies the workflow, owners and feature switches. Facility settings and masters stay as they are. Nothing goes live until you publish.</p></div>`
  };
  const StartTemplate = {
    props: { ro: Boolean }, setup: () => { const now = computed(F.flowOf); return { D, now, use: (l) => { if (l !== now.value) F.useFlow(l); } }; },
    template: `<ul class="blk tps" data-fx><li v-for="f in D.FLOWS" :key="f[0]" :class="{on: now === f[0]}"><h3>{{ f[0] }}</h3><p>{{ f[3] }}</p>
<div class="tps-f"><button v-if="!ro" type="button" class="b2 sm" :aria-disabled="now === f[0] ? 'true' : null" :aria-label="'Use this template, ' + f[0]" @click="use(f[0])">Use this template</button><span v-if="now === f[0]" class="pf-now" data-fx>${TICK}In use</span></div></li></ul>`
  };
  const StartAdvanced = {
    setup: () => ({
      D, open: (id) => {
        if (id === 'rates') { F.go(id); return; }
        if (id === 'features') { const el = document.getElementById('of-h'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: PH.store.proto.reduce ? 'auto' : 'smooth' }); return; }
        Object.assign(cfg, { journey: 'opd', view: D.VIEWS[id === 'roles' ? 2 : 0] });
        F.go('steps');
      }
    }),
    template: `<div class="blk" data-fx><div class="blk-h"><h3>Advanced, go straight to the editor</h3></div>
<div class="eds"><button v-for="x in D.EDITORS" :key="x[0]" type="button" :id="'ed-' + x[0]" @click="open(x[0])"><span><b>{{ x[1] }}</b> <small>{{ x[2] }}</small></span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button></div>
<p class="hn">For the Solutions team when the setup is already known. The same checks still run before publishing.</p></div>`
  };
  const StartWords = {
    props: { ro: Boolean },
    setup() {
      const busy = Vue.ref(false), err = Vue.ref(false);
      Vue.watch(() => cfg.words, () => { err.value = false; });
      const miss = () => { err.value = true; PH.catFocus('#wd'); };
      return {
        cfg, busy, err, clear: () => { cfg.words = ''; PH.catFocus('#wd'); },
        draft: () => { if (busy.value) return; if (!cfg.words.trim()) { miss(); return; } busy.value = true; setTimeout(() => { busy.value = false; if (cfg.start === D.STARTS[4] && !F.draftWords()) miss(); }, PH.delay(1100)); }
      };
    },
    template: `<form class="blk" data-fx novalidate @submit.prevent="draft"><div class="blk-h"><h3 id="wd-h">Describe how the hospital works</h3><span class="by">AI drafts the setup</span></div>
<textarea class="f wd" id="wd" rows="4" aria-labelledby="wd-h" aria-describedby="wd-n" :aria-invalid="err ? 'true' : null" :disabled="ro || busy" v-model="cfg.words"></textarea>
<div class="wd-f"><p id="wd-n" :class="err ? 'ferr' : 'hn'" :role="err ? 'alert' : null">Write in plain words: who registers, who checks in, who hands over, who signs.</p><span v-if="!ro" class="wd-a"><button type="button" class="b2" :disabled="busy || !cfg.words" @click="clear">Clear</button><button type="submit" class="b1" :disabled="busy"><span v-if="busy" class="spin"></span>Draft the setup</button></span></div>
<p class="hn">The AI only proposes a draft. A person reviews it, the checks run, and nothing goes live until someone publishes.</p></form>`
  };

  /* ---------- How to start, and guided setup: eight questions and the journey they give ---------- */
  const CfgSetup = {
    components: { Icon: PH.Icon, LocalTag, StartCopy, StartTemplate, StartAdvanced, StartWords }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="su-l">How do you want to start?</h3></div>
<div class="tabs" role="group" aria-labelledby="su-l"><button v-for="s in D.STARTS" :key="s" type="button" class="fb" :aria-pressed="cfg.start === s ? 'true' : 'false'" @click="cfg.start = s">{{ s }}</button></div>
<p class="hn"><template v-if="cfg.start === D.STARTS[0]">Answer 8 questions about how the hospital works. The journey <span class="su-r">on the right</span><span class="su-b">below</span> updates as you choose. </template><template v-else>{{ D.START_FOR[D.STARTS.indexOf(cfg.start)] + ' ' }}</template>Every way lands in the same draft, checks and Review & publish.</p></div>
<start-copy v-if="cfg.start === D.STARTS[1]" :ro="ro"></start-copy><start-template v-else-if="cfg.start === D.STARTS[2]" :ro="ro"></start-template><start-advanced v-else-if="cfg.start === D.STARTS[3]"></start-advanced><start-words v-else-if="cfg.start === D.STARTS[4]" :ro="ro"></start-words>
<div v-else class="blk"><div class="blk-h"><h3 id="gs-h" tabindex="-1">Guided setup, KD Hospitals</h3></div><div class="su">
<ol class="qs"><li v-for="(x, i) in qs" :key="x.id" :class="{mod: x.changed}"><fieldset class="cks" :id="'set-' + x.id"><legend><span class="q-n" aria-hidden="true">{{ i + 1 }}</span><span>{{ x.q }}<local-tag :x="x"></local-tag></span></legend>
<div v-if="x.fixed" class="q-k">${LOCK}<b>{{ x.fixed }}</b></div>
<div v-else class="q-o"><label v-for="o in x.opts" :key="o" class="ob"><input type="radio" :name="x.id" :checked="x.v === o" :disabled="ro" @change="put(x.id, o)" /><span>{{ o }}</span></label></div></fieldset></li></ol>
<aside class="jr" aria-labelledby="jr-h"><h3 id="jr-h">Resulting OPD journey</h3>
<ol><li v-for="s in steps" :key="s.l" :class="{hand: s.hand}"><small v-if="s.hand"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>Handoff</small><span>{{ s.l }}</span><span class="jr-w" :key="s.w" data-fx>{{ s.w }}</span></li></ol>
<h4>Also set by your answers</h4><dl><div v-for="x in also" :key="x[0]"><dt>{{ x[0] }}</dt><dd :key="x[1]" data-fx>{{ x[1] }}</dd></div></dl>
<p class="jr-f"><icon n="checkC"></icon><span>Ready for review and publish</span></p></aside></div></div>`,
    setup: () => ({
      D, cfg, put: F.put, qs: computed(() => D.QUESTIONS.map((q) => (q.fixed ? q : F.rowOf(q)))),
      steps: computed(() => D.JOURNEY.map((x) => ({ l: x[0], w: F.val(x[1]) })).concat([{ l: /^Shared/.test(F.val('q4')) ? 'Patient appears in the shared rehab queue' : 'Patient appears in the assigned therapist’s My day', w: 'Therapist', hand: true }])),
      also: computed(() => D.ALSO.map((x) => [x[0], x[1](F.val)]))
    })
  };

  /* ---------- Features that are always on ---------- */
  const CoreList = {
    setup: () => ({ D }),
    template: `<div class="blk"><div class="blk-h"><h3>Core features, always on</h3><span class="by">Needs Sign-in, Users and roles, Patient registration and Notifications</span></div>
<ul class="core"><li v-for="x in D.CORE" :key="x[0]">${LOCK}<span><b>{{ x[0] }}</b> <small>{{ x[1] }}</small><span class="sub-t">{{ x[2] }}</span></span></li></ul></div>`
  };

  /* ---------- Patient entry ---------- */
  const CfgEntry = {
    components: { SrcTag }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="en-h">How new patients start</h3><src-tag :t="x.src"></src-tag><span class="by">Also: <button type="button" class="lnk" @click="go('steps')">Steps and owners</button>, <button type="button" class="lnk" @click="go('fields')">Pages and fields</button></span></div>
<div class="en" role="radiogroup" aria-labelledby="en-h" id="set-first"><label v-for="o in D.ENTRY" :key="o[0]" class="ob"><input type="radio" name="first" :checked="x.v === o[0]" :disabled="ro" @change="put('first', o[0])" /><span>{{ o[0] }}<small>{{ o[1] }}</small></span></label></div>
<p class="now">Registration uses: <b>{{ x.live }} (published)</b></p></div>`,
    setup: () => ({ D, put: F.put, go: F.go, x: computed(() => F.rowOf(setOf('first'))) })
  };

  /* ---------- Steps and owners ---------- */
  const CfgSteps = {
    components: { Icon: PH.Icon, SrcTag, Seg: PH.Seg }, props: { ro: Boolean },
    template: `<div class="blk"><div class="ct"><div class="tabs" role="group" aria-label="Workflow"><button v-for="j in D.JOURNEYS" :key="j[0]" type="button" class="fb" :disabled="!!j[2]" :aria-pressed="cfg.journey === j[0] ? 'true' : 'false'" @click="cfg.journey = j[0]">{{ j[1] }}<span v-if="j[2]" class="fb-n">Planned</span></button></div>
<seg class="end" v-model="cfg.view" label="View" :options="D.VIEWS.map((v) => ({v, l: v}))"></seg></div></div>
<div v-if="cfg.journey !== 'opd'" class="blk">${LATER('IPD rehab')}</div>
<div v-else-if="cfg.view !== D.VIEWS[0]" class="blk">${LATER('{{ cfg.view }}')}</div>
<template v-else><ol class="blk gd"><li><span class="nst-n ok">${TICK}</span><div><b id="gd-t">Start from a template</b><div class="obs" role="radiogroup" aria-labelledby="gd-t"><label v-for="f in D.FLOWS" :key="f[0]" class="ob"><input type="radio" name="flow" :checked="flow === f[0]" :disabled="ro" @change="setFlow(f[0])" /><span>{{ f[0] }}</span></label></div></div></li>
<li><span class="nst-n ok">${TICK}</span><div><b>Adjust the steps</b><p>Click a step to set who, what is required and what happens next</p><button v-if="!ro" type="button" class="b2 sm" id="b-step" @click="add"><icon n="plus"></icon>Add step</button></div></li>
<li><span class="nst-n">3</span><div><b>Check and publish</b><p>{{ changed ? 'You have changes. Run checks, then Review & publish' : 'Run checks, then Review & publish' }}</p><button type="button" class="lnk" id="b-chk" :disabled="chk === 'run'" @click="check"><span v-if="chk === 'run'" class="spin spin-d"></span>Run checks</button><span class="gd-ok" role="status"><template v-if="chk === 'ok'">${TICK}All checks pass</template></span></div></li></ol>
<div class="blk"><div class="blk-h"><h3>OPD rehab workflow, statuses and transitions</h3></div><div class="tw"><table class="t fl"><thead><tr><th scope="col">Patient status</th><th scope="col">Moves on when, who does it</th><th scope="col">Also possible</th></tr></thead>
<transition-group tag="tbody" name="row" @leave="(el, done) => done()"><tr v-for="(s, i) in rows" :key="s.id" :class="{mod: s.local, end: !s.act, go: s.act && !s.added}" @click="row($event, s)">
<th scope="row"><span class="fl-s"><span class="fl-n" aria-hidden="true">{{ i + 1 }}</span><span><b>{{ s.from }}</b><src-tag v-if="s.local" t="Local change"></src-tag></span></span></th>
<td v-if="!s.act" colspan="2" class="z">End of the journey</td>
<template v-else><td><span class="fl-a"><button v-if="!s.added" type="button" class="lnk" :id="'set-' + s.id" @click.stop="open(s.id)">{{ s.act }}</button><span v-else>{{ s.act }}</span><template v-if="s.lock">${LOCK}<span class="sr">Protected</span></template></span><span class="sub-t"><span :key="s.who" data-fx>{{ s.who }}</span>, {{ s.need >= 0 ? s.need + (s.need === 1 ? ' required field' : ' required fields') : s.need }}, {{ s.todo }} {{ s.todo === 1 ? 'action' : 'actions' }}</span></td>
<td>{{ s.also }}<button v-if="s.added && !ro" type="button" class="lnk" :aria-label="'Remove ' + s.from" @click.stop="drop('newsteps', s.n)">Remove</button></td></template>
</tr></transition-group></table></div></div></template>`,
    setup() {
      /* The steps that hold a local change */
      const local = computed(() => D.SETTINGS.filter((s) => (s.step || s.id === 'q2' || s.id === 'q3') && F.rowOf(s).local).reduce((a, s) => a.concat(s.step || D.STEPS.filter((x) => x.by === s.id).map((x) => x.id)), []));
      const chk = Vue.ref('');
      /* A change makes the last check out of date */
      Vue.watch(() => cfg.work, () => { chk.value = ''; });
      return {
        D, cfg, chk, changed: computed(() => F.changes().length > 0), check: () => { chk.value = 'run'; setTimeout(() => { if (chk.value) chk.value = 'ok'; }, PH.delay(700)); },
        flow: computed(F.flowOf), setFlow: F.setFlow, open: F.openStep, drop: F.dropLine,
        rows: computed(() => F.flow(cfg.work).map((s) => Object.assign(s, { local: s.added || local.value.indexOf(s.id) > -1 }))),
        row: (e, s) => { if (s.act && !s.added && !e.target.closest('button')) F.openStep(s.id); },
        add: () => { cfg.drawer = { k: 'newstep', name: '', act: '', who: D.DESK, err: {} }; }
      };
    }
  };
  /* One step, in the drawer. Nothing changes until it is applied. */
  const StepForm = {
    components: { Tog: PH.Tog }, props: { d: Object, ro: Boolean },
    template: `<fieldset class="cks sf" :disabled="ro"><div><span class="lb">Transition</span><p class="sf-m"><b>{{ s.from }}</b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg><span class="sr">to</span><b>{{ next.from }}</b></p></div>
<div><span class="lb" id="sf-w">Conditions, who can do it</span>
<template v-if="s.by"><div class="obs" role="radiogroup" aria-labelledby="sf-w" :id="'set-' + s.by"><label v-for="o in opts" :key="o" class="ob"><input type="radio" name="sf-who" :value="o" v-model="d.v[s.by]" /><span>{{ o }}</span></label></div>
<label v-if="s.id === 's1'" class="ck sf-c"><input type="checkbox" id="set-s1_self" v-model="d.v.s1_self" />Self check-in</label></template>
<div v-else class="calc"><span>{{ s.who }}</span><span v-if="s.lock" class="sf-l">${LOCK}Protected</span></div></div>
<div v-if="s.id === 's1'"><span class="lb" id="sf-n">Validators, required before moving</span><div class="opts" role="group" aria-labelledby="sf-n"><label v-for="n in D.NEEDS" :key="n[0]"><input type="checkbox" :id="'set-s1_' + n[0]" v-model="d.v['s1_' + n[0]]" /><span>{{ n[1] }}</span></label></div></div>
<div v-else><span class="lb">Validators, required before moving</span><div class="calc"><span>{{ s.need > 0 ? s.need + (s.need === 1 ? ' required field' : ' required fields') : s.need }}</span></div></div>
<div v-if="s.id === 's1'"><span class="lb" id="sf-d">Completion condition</span><div class="obs two" role="radiogroup" aria-labelledby="sf-d" id="set-s1_done"><label v-for="o in D.DONE" :key="o" class="ob"><input type="radio" name="sf-done" :value="o" v-model="d.v.s1_done" /><span>{{ o }}</span></label></div></div>
<div v-if="next.act"><span class="lb">Next step</span><div class="calc"><span>{{ next.act }}, {{ next.who }}</span></div></div>
<div><span class="lb" id="sf-e">Post-functions, what happens next</span><div class="sf-t" role="group" aria-labelledby="sf-e"><label v-for="(e, i) in D.EFFECTS" :key="e" class="tog"><span class="tog-l">{{ e }}</span><input type="checkbox" role="switch" :id="'set-' + s.id + '_e' + i" v-model="d.v[s.id + '_e' + i]" /><span class="tog-t" aria-hidden="true"></span></label></div></div></fieldset>
<div v-if="s.screen" class="sf-x bx"><span>Screen</span><b>{{ s.screen }}</b><button type="button" class="lnk" @click="page">Preview</button></div>`,
    setup(p) {
      const s = computed(() => D.STEPS.find((x) => x.id === p.d.id) || D.STEPS[0]), rows = computed(() => F.flow(cfg.work));
      return {
        D, s, opts: computed(() => setOf(s.value.by).opts),
        next: computed(() => { const l = rows.value; return l[l.findIndex((x) => x.id === s.value.id) + 1] || {}; }),
        page: () => { cfg.drawer = null; F.go('fields'); }
      };
    }
  };

  /* ---------- Pages and fields ---------- */
  /* The page as staff would see it. A picture of the form, so nothing in it can be filled in. */
  const RegForm = {
    props: { rows: Array },
    template: `<div class="rg" role="img" :aria-label="'Registration with ' + rows.length + ' fields: ' + rows.map((x) => x.l + (x.req ? ', required' : ', optional')).join('; ')"><div class="rg-u"><i></i><i></i><i></i><span>kdh.positivehealth.com</span></div>
<div class="rg-b"><span class="rg-l">KD</span><b>KD Hospital Rehab</b><span>Front desk</span></div>
<div class="rg-m"><b class="rg-t">Registration</b><div class="rg-f"><transition-group name="row" @leave="(el, done) => done()"><div v-for="x in rows" :key="x.l"><span class="rg-n">{{ x.l }}<em v-if="x.req">*</em><small v-else>&nbsp;Optional</small></span>
<span v-if="Array.isArray(x.as)" class="rg-o"><span v-for="(o, i) in x.as" :key="o" :class="{on: !i}">{{ o }}</span></span><span v-else-if="x.as === 'check'" class="rg-c"><i></i>Confirmed</span><span v-else class="rg-i">{{ x.as === 'tel' ? '+91' : x.as === 'date' ? 'Wed 2 Dec 2026' : '' }}</span></div></transition-group></div>
<div class="rg-a"><span>Cancel</span><span class="on">Save</span></div></div></div>`
  };
  /* What the page shows for a configuration: hidden fields left out, added ones at the end */
  const formRows = (d) => {
    const v = (id) => F.eff(d, id, cfg.fac).v;
    return D.FIELDS.map((f) => ({ l: f.l, as: f.as, need: f.lock ? 'Required' : v('r_' + f.id) })).filter((x) => x.need !== 'Hidden').concat(F.rowsIn(v('newfields')).map((x) => ({ l: x[0], need: x[1] }))).map((x) => Object.assign(x, { req: x.need === 'Required' }));
  };
  const FullForm = { components: { RegForm }, setup: () => ({ rows: computed(() => formRows(cfg.form === 'pub' ? cfg.book.pub.data : cfg.work)) }), template: '<div class="rg-w"><reg-form :rows="rows"></reg-form></div>' };
  /* The pages of the app. A list beside the fields when there is room, a dropdown above them when there isn't. */
  const PagePick = {
    components: { Icon: PH.Icon },
    data: () => ({ q: '', open: false }),
    computed: {
      cfg: () => cfg, count: () => D.PAGE_COUNT, now: () => countOf(cfg.pg),
      groups() { const q = this.q.trim().toLowerCase(); return D.PAGES.map((g) => ({ h: g.h, none: !g.items.length, items: g.items.filter((x) => x[0].toLowerCase().indexOf(q) > -1) })).filter((g) => g.items.length || (g.none && !q)); }
    },
    methods: {
      pick(l) { cfg.pg = l; if (this.open) this.shut(); },
      shut() { this.open = false; this.q = ''; this.$nextTick(() => this.$refs.b.focus()); },
      esc(e) { if (this.q || this.open) e.stopPropagation(); if (this.q) this.q = ''; else if (this.open) this.shut(); }
    },
    template: `<div class="pgs" :class="{open}" @keydown.esc="esc" @focusout="$event.relatedTarget && !$event.currentTarget.contains($event.relatedTarget) && (open = false)"><div class="blk-h"><h3 id="pg-h">Pages</h3><span class="by">{{ count }} pages</span></div>
<button ref="b" type="button" class="sel pgs-b" id="pg-b" :aria-expanded="open ? 'true' : 'false'" aria-controls="pg-l" @click="open = !open"><span>{{ cfg.pg }}</span><small>{{ now }} fields</small><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
<div class="pgs-p" id="pg-l"><label class="search"><icon n="search"></icon><span class="sr">Search pages</span><input type="search" v-model="q" placeholder="Search pages"></label>
<div class="pgs-l" role="group" aria-labelledby="pg-h"><div v-for="g in groups" :key="g.h" role="group" :aria-label="g.h"><div class="sn-h" aria-hidden="true">{{ g.h }}</div><button v-for="x in g.items" :key="x[0]" type="button" class="sn-i" :class="{on: x[0] === cfg.pg}" :aria-current="x[0] === cfg.pg ? 'true' : null" @click="pick(x[0])"><span>{{ x[0] }}</span><span class="sn-n">{{ x[1] }} fields</span></button><p v-if="g.none">Not part of this redesign yet</p></div><p v-if="!groups.length" role="status">No pages match</p></div></div></div>`
  };
  const countOf = (l) => D.PAGES.reduce((a, g) => a.concat(g.items), []).find((x) => x[0] === l)[1];
  const CfgFields = {
    components: { Icon: PH.Icon, Seg: PH.Seg, RegForm, PagePick }, props: { ro: Boolean },
    template: `<div class="blk"><div class="ct"><seg v-model="cfg.app" label="App" :options="[{v: 'rehab', l: 'KD Rehab'}, {v: 'admin', l: 'KD admin'}]"></seg></div></div>
<div v-if="cfg.app === 'admin'" class="blk">${LATER('KD admin')}</div>
<div v-else class="blk pgw"><page-pick></page-pick>
<div v-if="!open">${LATER('{{ cfg.pg }}', '{{ count }} fields')}</div>
<div v-else class="fx"><div class="fx-l"><div class="blk-h"><h3>Registration, KD Hospitals</h3><button v-if="!ro" type="button" class="b2 sm end" id="b-field" @click="add"><icon n="plus"></icon>Add field</button><span class="sub-t fx-n" role="status">{{ sum }}</span></div>
<ul class="fds"><li v-for="x in rows" :key="x.l" :class="{mod: x.changed}" :id="x.lock || x.n != null ? null : 'set-' + x.id"><span class="fd-n"><b>{{ x.l }}</b><span class="sub-t">{{ x.local ? 'Local change' : 'Inherits template' }}{{ x.why ? '. ' + x.why : '' }}</span></span>
<span v-if="x.lock" class="fd-k">${LOCK}Protected, required</span><span v-else-if="x.n != null" class="fd-k">{{ x.need }}<button v-if="!ro" type="button" class="lnk" :aria-label="'Remove ' + x.l" @click="drop('newfields', x.n)">Remove</button></span>
<span v-else-if="ro" class="fd-k">{{ x.v }}</span><seg v-else :model-value="x.v" :label="x.l" :options="x.opts.map((o) => ({v: o, l: o}))" @update:model-value="put(x.id, $event)"></seg></li></ul>
<p class="hn">Records already saved keep their fields.</p></div>
<aside class="fx-p" aria-labelledby="fx-h"><div class="blk-h"><h3 id="fx-h">Preview</h3><seg class="end" v-model="cfg.form" label="Which version to preview" :options="[{v: 'draft', l: 'Draft'}, {v: 'pub', l: 'Published'}]"></seg><button type="button" class="b2 sm" id="b-full" @click="cfg.dialog = {k: 'form'}">Full size</button></div>
<p class="sub-t" role="status">Desktop, Front desk, {{ cfg.form === 'pub' ? 'Published' : same ? 'Same as published' : 'Draft, not published' }}</p><reg-form :rows="shown"></reg-form></aside></div></div>`,
    setup() {
      const added = computed(() => F.rowOf(setOf('newfields')));
      const rows = computed(() => D.FIELDS.map((f) => (f.lock ? f : Object.assign(F.rowOf(setOf('r_' + f.id)), { l: f.l, why: f.why }))).concat(F.rowsIn(added.value.v).map((x, n) => ({ l: x[0], need: x[1], n, local: true, changed: added.value.changed }))));
      const draft = computed(() => formRows(cfg.work)), pub = computed(() => formRows(cfg.book.pub.data));
      return {
        D, cfg, rows, put: F.put, drop: F.dropLine, open: computed(() => cfg.app === 'rehab' && cfg.pg === 'Registration'),
        count: computed(() => countOf(cfg.pg)),
        sum: computed(() => { const n = (w) => rows.value.filter((x) => (x.lock ? 'Required' : x.need || x.v) === w).length; return n('Required') + ' required, ' + n('Optional') + ' optional, ' + n('Hidden') + ' hidden'; }),
        shown: computed(() => (cfg.form === 'pub' ? pub.value : draft.value)), same: computed(() => JSON.stringify(draft.value) === JSON.stringify(pub.value)),
        add: () => { cfg.drawer = { k: 'newfield', name: '', need: 'Optional', err: {} }; }
      };
    }
  };

  /* ---------- The drawer for a new step or field ---------- */
  const NewForm = {
    props: { d: Object },
    template: `<div><label class="lb" for="nw-n">{{ step ? 'Patient status' : 'Field name' }}</label><input class="f" id="nw-n" autocomplete="off" maxlength="60" v-model="d.name" :class="{bad: d.err.name}" :aria-invalid="d.err.name ? 'true' : null" /><div v-if="d.err.name" class="ferr" data-fx>{{ d.err.name }}</div></div>
<template v-if="step"><div><label class="lb" for="nw-a">Moves on when</label><input class="f" id="nw-a" autocomplete="off" maxlength="60" v-model="d.act" :class="{bad: d.err.act}" :aria-invalid="d.err.act ? 'true' : null" /><div v-if="d.err.act" class="ferr" data-fx>{{ d.err.act }}</div></div>
<div><label class="lb" for="nw-w">Who does it</label><select class="f" id="nw-w" v-model="d.who"><option v-for="r in D.ROLES" :key="r" :value="r">{{ r }}</option></select></div></template>
<fieldset v-else class="cks"><legend class="lb">Required or optional</legend><div class="obs two"><label v-for="o in ['Required', 'Optional']" :key="o" class="ob"><input type="radio" name="nw-r" :value="o" v-model="d.need" /><span>{{ o }}</span></label></div></fieldset>`,
    setup: (p) => ({ D, step: computed(() => p.d.k === 'newstep') })
  };

  /* ---------- Search across every setting ---------- */
  const SettingSearch = {
    components: { Icon: PH.Icon },
    data: () => ({ at: 0, open: false }),
    computed: {
      cfg: () => cfg,
      hits() {
        const q = cfg.find.trim().toLowerCase(), words = q.split(/\s+/);
        if (!q) return [];
        return D.SETTINGS.concat(D.EXTRA).map((s) => {
          const l = s.l.toLowerCase(), i = l.indexOf(q), sec = F.SECTIONS.find((x) => x.id === s.sec).l, all = [l, s.q, s.about, sec].join(' ').toLowerCase();
          return { id: s.id, l: s.l, sec, r: i === 0 || l.indexOf(': ' + q) > -1 ? 0 : i > 0 ? 1 : words.every((w) => all.indexOf(w) > -1) ? 2 : -1 };
        }).filter((x) => x.r > -1).sort((a, b) => a.r - b.r);
      }
    },
    watch: { hits() { this.at = 0; this.open = true; } },
    methods: {
      go(x) { this.open = false; if (x) F.find(x.id); },
      move(n) { const max = Math.min(this.hits.length, 8); if (!max) return; this.open = true; this.at = (this.at + n + max) % max; },
      esc(e) { if (!cfg.find) return; e.stopPropagation(); cfg.find = ''; }
    },
    template: `<div class="fs" @focusout="$event.currentTarget.contains($event.relatedTarget) || (open = false)"><label class="search"><icon n="search"></icon><span class="sr">Search any setting</span><input type="search" id="fs-i" role="combobox" autocomplete="off" aria-autocomplete="list" aria-controls="fs-l" :aria-expanded="open && cfg.find ? 'true' : 'false'" :aria-activedescendant="open && hits.length ? 'fs-' + at : null" v-model="cfg.find" placeholder="Search any setting, e.g. BP limit" @focus="open = true" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="go(hits[at])" @keydown.esc="esc"></label>
<div v-if="open && cfg.find.trim()" class="fs-p" data-fx><ul v-if="hits.length" id="fs-l" role="listbox" aria-label="Settings"><li v-for="(x, i) in hits.slice(0, 8)" :key="x.id" :id="'fs-' + i" role="option" :aria-selected="i === at ? 'true' : 'false'" :class="{on: i === at}" @mousedown.prevent @mouseenter="at = i" @click="go(x)"><b>{{ x.l }}</b><small>{{ x.sec }}</small></li></ul><p role="status" :class="{sr: hits.length && hits.length <= 8}">{{ !hits.length ? 'No setting matches.' : hits.length > 8 ? '8 of ' + hits.length : hits.length + ' found' }}</p></div></div>`
  };

  PH.CFG_PARTS = { LOCK, LATER, SrcTag, LocalTag, DiffTable, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch };
})();
