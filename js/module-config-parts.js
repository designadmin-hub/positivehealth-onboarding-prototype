/* Module catalogue: the configuration pages for guided setup, features and the workflow, and the search across every setting.
   js/module-config-data.js has what they show, js/module-config.js the values, and js/module-config-pages.js puts them on the page. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, setOf = (id) => D.SETTINGS.find((s) => s.id === id);
  const LOCK = '<svg class="ic lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>';
  const word = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  /* A page that keeps its place until its old screen is redesigned */
  const LATER = (t, p) => `<div class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>${t}</h3><p>${p}</p></div>`;

  /* Where a value comes from */
  const SrcTag = { props: { t: String }, template: '<span class="src" :class="{own: /override/.test(t)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path v-if="/override/.test(t)" d="M4 20h4L19 9l-4-4L4 16z" /><path v-else d="M6 4v9a3 3 0 0 0 3 3h10M15 12l4 4-4 4" /></svg>{{ t }}</span>' };
  const EditTag = { props: { t: String }, template: '<span v-if="t" class="tag" :class="{un: t === \'Unsaved\'}" :key="t" data-fx>{{ t }}</span>' };
  /* What is live, where the draft value comes from, and the way back. Only there once someone has set a value. */
  const Trail = {
    components: { SrcTag }, props: { x: Object, ro: Boolean }, setup: () => ({ reset: F.resetVal }),
    template: `<div v-if="x.changed || x.own" class="trail" data-fx><span>Published: {{ x.pub }}</span><src-tag :t="x.src"></src-tag><button v-if="x.own && !ro" type="button" class="lnk" :aria-label="'Reset ' + x.l + ' to the inherited value'" @click="reset(x)">Reset to inherited</button></div>`
  };

  /* ---------- Guided setup: eight questions, and the journey they give ---------- */
  const CfgSetup = {
    components: { Icon: PH.Icon, InfoTip: PH.InfoTip, EditTag, Trail }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="su-l">How do you want to start?</h3><info-tip about="the ways to start" text="Every way ends in the same draft, checks and review."></info-tip></div>
<div class="tabs" role="group" aria-labelledby="su-l"><button v-for="s in D.STARTS" :key="s" type="button" class="fb" :aria-pressed="cfg.start === s ? 'true' : 'false'" @click="cfg.start = s">{{ s }}</button></div></div>
<div v-if="cfg.start !== D.STARTS[0]" class="blk">${LATER('{{ cfg.start }}', 'This way of starting isn’t part of the redesign yet. Guided setup is.')}</div>
<div v-else class="blk su">
<ol class="qs"><li v-for="(x, i) in qs" :key="x.id" :class="{mod: x.changed}"><fieldset class="cks" :id="'set-' + x.id"><legend><span class="q-n" aria-hidden="true">{{ i + 1 }}</span><span>{{ x.q.replace('{name}', name) }}<edit-tag :t="x.tag"></edit-tag></span></legend>
<div v-if="x.fixed" class="q-k">${LOCK}<b>{{ x.fixed }}</b><button type="button" class="lnk" @click="go('signoff')">Choose who signs</button></div>
<div v-else class="q-o"><label v-for="o in x.opts" :key="o" class="ob" :class="{no: gone(x, o)}"><input type="radio" :name="x.id" :checked="x.v === o" :disabled="ro || gone(x, o)" @change="answer(x.id, o)" /><span>{{ o }}</span></label></div>
<trail v-if="!x.fixed" :x="x" :ro="ro"></trail></fieldset></li></ol>
<aside class="jr" aria-labelledby="jr-h"><h3 id="jr-h">An OPD patient’s journey</h3>
<ol><li v-for="s in steps" :key="s.l" :class="{hand: s.hand}"><span>{{ s.l }}</span><span class="jr-w" :key="s.w" data-fx>{{ s.w }}</span></li></ol>
<h4>Also set by your answers</h4><dl><div v-for="x in also" :key="x[0]"><dt>{{ x[0] }}</dt><dd :key="x[1]" data-fx>{{ x[1] }}</dd></div></dl>
<p class="jr-f" :class="{warn: odd.length}" role="status"><icon :n="odd.length ? 'warn' : 'checkC'"></icon><span v-if="!odd.length">8 of 8 ready. You can review and publish.</span><span v-else>{{ odd[0].t }}</span></p></aside></div>`,
    setup(p) {
      const v = (id) => F.val(id);
      return {
        D, cfg, answer: F.answer, name: computed(() => (PH.provOf(cfg.prov) || {}).name), qs: computed(() => D.QUESTIONS.map((q) => (q.fixed ? q : F.rowOf(q)))), go: F.go, odd: computed(() => F.checks().warn.filter((x) => x.setup)),
        /* Nobody works at a desk the provider doesn't have */
        gone: (x, o) => x.id !== 'q1' && o === D.DESK && /^No/.test(v('q1')),
        steps: computed(() => D.JOURNEY.map((x) => ({ l: x[0], w: v(x[1]) })).concat([{ l: /^Shared/.test(v('q4')) ? 'Patient appears in the shared rehab queue' : 'Patient appears in the assigned therapist’s My day', w: 'Therapist', hand: true }])),
        also: computed(() => D.ALSO.map((x) => [x[0], x[1](v)]))
      };
    }
  };

  /* ---------- Features that are always on ---------- */
  const CoreList = {
    components: { InfoTip: PH.InfoTip }, setup: () => ({ D }),
    template: `<div class="blk"><div class="blk-h"><h3>Always on</h3><info-tip about="features that are always on" text="They need Sign-in, Users and roles, Patient registration and Notifications."></info-tip></div>
<ul class="core"><li v-for="x in D.CORE" :key="x[0]">${LOCK}<span><b>{{ x[0] }}</b><small>{{ x[1] }}</small><span class="sub-t">{{ x[2] }}</span></span></li></ul></div>`
  };

  /* ---------- Patient entry ---------- */
  const CfgEntry = {
    components: { EditTag, Trail }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="en-h">How new patients start</h3><edit-tag :t="x.tag"></edit-tag></div>
<div class="en" role="radiogroup" aria-labelledby="en-h" id="set-first"><label v-for="o in D.ENTRY" :key="o[0]" class="ob"><input type="radio" name="first" :checked="x.v === o[0]" :disabled="ro" @change="set('first', o[0])" /><span>{{ o[0] }}<small>{{ o[1] }}</small></span></label></div>
<p class="now">In use now: <b>{{ x.pub }}</b></p><trail :x="x" :ro="ro"></trail></div>`,
    setup: () => ({ D, set: F.setVal, x: computed(() => F.rowOf(setOf('first'))) })
  };

  /* ---------- Steps and owners ---------- */
  const CfgSteps = {
    components: { Icon: PH.Icon, EditTag }, props: { ro: Boolean },
    template: `<div class="blk"><div class="ct"><div class="tabs" role="group" aria-label="Workflow"><button v-for="j in D.JOURNEYS" :key="j[0]" type="button" class="fb" :disabled="!!j[2]" :aria-pressed="cfg.journey === j[0] ? 'true' : 'false'" @click="cfg.journey = j[0]">{{ j[1] }}<span v-if="j[2]" class="fb-n">Planned</span></button></div>
<div v-if="cfg.journey === 'opd'" class="ct-e all"><label class="sort">Template<select class="sel" id="fl-t" :disabled="ro" :value="flow || 'x'" @change="setFlow($event.target.value)"><option v-if="!flow" value="x">Custom</option><option v-for="f in D.FLOWS" :key="f[0]" :value="f[0]">{{ f[0] }}</option></select></label><button v-if="!ro" type="button" class="b2 sm" id="b-step" @click="add"><icon n="plus"></icon>Add step</button></div></div>
<template v-if="cfg.journey !== 'opd'">${LATER('IPD rehab', 'The IPD steps aren’t part of the redesign yet. The OPD steps are.')}</template>
<div v-else class="tw"><table class="t fl"><thead><tr><th scope="col">Patient status</th><th scope="col">Moves on when</th><th scope="col">Who does it</th><th scope="col">Needed first</th><th scope="col">Actions</th></tr></thead>
<transition-group tag="tbody" name="row" @leave="(el, done) => done()"><tr v-for="(s, i) in rows" :key="s.id" :class="{mod: s.tag, end: !s.act, go: s.act && !s.added}" @click="row($event, s)">
<th scope="row"><span class="fl-s"><span class="fl-n" aria-hidden="true">{{ i + 1 }}</span><span><b>{{ s.from }}</b><edit-tag :t="s.tag"></edit-tag></span></span></th>
<td v-if="!s.act" colspan="4" class="z">End of the journey</td>
<template v-else><td data-l="Moves on when"><span class="fl-a"><button v-if="!s.added" type="button" class="lnk" :id="'set-' + s.id" @click.stop="open(s.id)">{{ s.act }}</button><span v-else>{{ s.act }}</span><template v-if="s.lock">${LOCK}<span class="sr">Protected</span></template></span><span v-if="s.also" class="sub-t">Also possible: {{ s.also }}</span></td>
<td data-l="Who does it"><span :key="s.who" data-fx>{{ s.who }}</span></td>
<td data-l="Needed first">{{ s.added ? 'Nothing' : s.need > 0 ? word(s.need, 'field') : s.need || 'Nothing' }}</td>
<td data-l="Actions"><button v-if="s.added && !ro" type="button" class="lnk" :aria-label="'Remove ' + s.from" @click.stop="drop('newsteps', s.n)">Remove</button><template v-else>{{ s.todo ? word(s.todo, 'action') : 'None' }}</template></td></template>
</tr></transition-group></table></div></div>`,
    setup(p) {
      const tags = computed(() => {
        const out = {}, note = (k, t) => { if (t && out[k] !== 'Unsaved') out[k] = t; };
        D.SETTINGS.filter((s) => s.step || s.id === 'q2' || s.id === 'q3').forEach((s) => { const t = F.rowOf(s).tag; if (s.step) note(s.step, t); else D.STEPS.filter((x) => x.by === s.id).forEach((x) => note(x.id, t)); });
        out.added = F.rowOf(setOf('newsteps')).tag;
        return out;
      });
      return {
        D, cfg, word, flow: computed(F.flowOf), setFlow: F.setFlow, open: F.openStep, drop: F.dropLine,
        rows: computed(() => F.flow(cfg.work).map((s) => Object.assign(s, { tag: s.added ? tags.value.added : tags.value[s.id] || '' }))),
        row: (e, s) => { if (s.act && !s.added && !e.target.closest('button')) F.openStep(s.id); },
        add: () => { cfg.drawer = { k: 'newstep', name: '', act: '', who: D.DESK, after: 's1', err: {} }; }
      };
    }
  };
  /* One step, in the drawer. Nothing changes until it is applied. */
  const StepForm = {
    components: { Tog: PH.Tog }, props: { d: Object, ro: Boolean },
    template: `<fieldset class="cks sf" :disabled="ro"><p class="sf-m"><b>{{ s.from }}</b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg><span class="sr">to</span><b>{{ next.from }}</b></p>
<div><span class="lb" id="sf-w">Who does it</span>
<template v-if="s.by"><div class="obs" role="radiogroup" aria-labelledby="sf-w" :id="'set-' + s.by"><label v-for="o in opts" :key="o" class="ob"><input type="radio" name="sf-who" :value="o" :disabled="o === D.DESK && noDesk" v-model="d.v[s.by]" /><span>{{ o }}</span></label></div>
<label v-if="s.id === 's1'" class="ck sf-c"><input type="checkbox" id="set-s1_self" v-model="d.v.s1_self" />Patients can also use self check-in</label><p class="hn">{{ twin }}</p></template>
<div v-else class="calc"><span>{{ s.who }}</span><span v-if="s.lock" class="sf-l">${LOCK}Protected</span></div></div>
<div v-if="s.id === 's1'"><span class="lb" id="sf-n">Required before moving</span><div class="opts" role="group" aria-labelledby="sf-n"><label v-for="n in D.NEEDS" :key="n[0]"><input type="checkbox" :id="'set-s1_' + n[0]" v-model="d.v['s1_' + n[0]]" /><span>{{ n[1] }}</span></label></div></div>
<div v-else><span class="lb">Required before moving</span><div class="calc"><span>{{ s.need > 0 ? word(s.need, 'field') : s.need }}</span></div><p v-if="s.need > 0" class="hn">The field names aren’t in this prototype yet.</p></div>
<div v-if="s.id === 's1'"><span class="lb" id="sf-d">Complete when</span><div class="obs two" role="radiogroup" aria-labelledby="sf-d" id="set-s1_done"><label v-for="o in D.DONE" :key="o" class="ob"><input type="radio" name="sf-done" :value="o" v-model="d.v.s1_done" /><span>{{ o }}</span></label></div></div>
<div><span class="lb" id="sf-e">What happens next</span><div class="sf-t" role="group" aria-labelledby="sf-e"><div v-if="next.act" class="sf-x"><span>Next step</span><b>{{ next.act }}, {{ next.who }}</b></div><label v-for="(e, i) in D.EFFECTS" :key="e" class="tog"><span class="tog-l">{{ e }}</span><input type="checkbox" role="switch" :id="'set-' + s.id + '_e' + i" v-model="d.v[s.id + '_e' + i]" /><span class="tog-t" aria-hidden="true"></span></label></div></div></fieldset>
<div v-if="s.screen" class="sf-x bx"><span>Screen</span><b>{{ s.screen }}</b><button type="button" class="lnk" @click="page">Open page and fields</button></div>`,
    setup(p) {
      const s = computed(() => D.STEPS.find((x) => x.id === p.d.id) || D.STEPS[0]), rows = computed(() => F.flow(cfg.work));
      return {
        D, s, word, opts: computed(() => setOf(s.value.by).opts), noDesk: computed(() => /^No/.test(F.val('q1'))),
        next: computed(() => { const l = rows.value; return l[l.findIndex((x) => x.id === s.value.id) + 1] || {}; }),
        twin: computed(() => 'Also sets who does “' + (D.STEPS.find((x) => x.by === s.value.by && x.id !== s.value.id) || {}).act + '”. It’s question ' + (s.value.by || '').slice(1) + ' in Guided setup.'),
        page: () => { cfg.drawer = null; F.go('fields'); }
      };
    }
  };

  /* ---------- Pages and fields ---------- */
  /* The page as staff would see it. A picture of the form, so nothing in it can be filled in. */
  const RegForm = {
    props: { rows: Array },
    template: `<div class="rg" role="img" :aria-label="'Registration with ' + rows.length + ' fields: ' + rows.map((x) => x.l + (x.req ? ', required' : ', optional')).join('; ')"><div class="rg-u" v-if="kd"><i></i><i></i><i></i><span>kdh.positivehealth.com</span></div>
<div class="rg-b"><span class="rg-l">{{ kd ? 'KD' : initials }}</span><b>{{ kd ? 'KD Hospital Rehab' : name }}</b><span>Front desk</span></div>
<div class="rg-m"><b class="rg-t">Registration</b><div class="rg-f"><transition-group name="row" @leave="(el, done) => done()"><div v-for="x in rows" :key="x.l"><span class="rg-n">{{ x.l }}<em v-if="x.req">*</em><small v-else>Optional</small></span>
<span v-if="Array.isArray(x.as)" class="rg-o"><span v-for="(o, i) in x.as" :key="o" :class="{on: !i}">{{ o }}</span></span><span v-else-if="x.as === 'check'" class="rg-c"><i></i>Confirmed</span><span v-else class="rg-i">{{ x.as === 'tel' ? '+91' : x.as === 'date' ? 'DD MMM YYYY' : '' }}</span></div></transition-group></div>
<div class="rg-a"><span>Cancel</span><span class="on">Save</span></div></div></div>`,
    setup: () => { const name = computed(() => (PH.provOf(cfg.prov) || {}).name || ''); return { name, kd: computed(() => cfg.prov === PH.CAT.KD), initials: computed(() => PH.initials(name.value)) }; }
  };
  /* What the page shows for a configuration: hidden fields left out, added ones at the end */
  const formRows = (d) => {
    const v = (id) => F.eff(d, id, cfg.fac).v;
    return D.FIELDS.map((f) => ({ l: f.l, as: f.as, need: f.lock ? 'Required' : v('r_' + f.id) })).filter((x) => x.need !== 'Hidden').concat(F.rowsIn(v('newfields')).map((x) => ({ l: x[0], need: x[1] }))).map((x) => Object.assign(x, { req: x.need === 'Required' }));
  };
  const FullForm = { components: { RegForm }, setup: () => { const b = computed(() => F.book(cfg.prov)); return { rows: computed(() => formRows(cfg.form === 'pub' && b.value.pub ? b.value.pub.data : cfg.work)) }; }, template: '<div class="rg-w"><reg-form :rows="rows"></reg-form></div>' };
  const CfgFields = {
    components: { Icon: PH.Icon, Seg: PH.Seg, EditTag, Trail, RegForm, InfoTip: PH.InfoTip }, props: { ro: Boolean },
    template: `<div class="blk"><div class="ct"><seg v-model="cfg.app" label="App" :options="apps"></seg><template v-if="cfg.app === 'rehab'"><label class="sort">Page<select class="sel" id="pg-p" v-model="cfg.pg"><optgroup v-for="g in D.PAGES" :key="g.h" :label="g.h"><option v-for="x in g.items" :key="x[0]" :value="x[0]">{{ x[0] }} ({{ x[1] }} fields)</option></optgroup></select></label><info-tip about="the pages" :text="'Rehab has ' + D.PAGE_COUNT + ' pages. The front desk, billing and physician pages are listed here.'"></info-tip></template>
<div v-if="open && !ro" class="ct-e"><button type="button" class="b2 sm" id="b-field" @click="add"><icon n="plus"></icon>Add field</button></div></div></div>
<div v-if="!open" class="blk">${LATER("{{ cfg.app === 'admin' ? apps[1].l : cfg.pg }}", "{{ cfg.app === 'admin' ? 'The admin pages aren’t part of the redesign yet.' : 'This page has ' + count + ' fields. It isn’t part of the redesign yet. Registration is.' }}")}</div>
<div v-else class="blk fx"><div class="fx-l"><div class="blk-h"><h3>Registration</h3><span class="sub-t" role="status">{{ sum }}</span></div>
<ul class="fds"><li v-for="x in rows" :key="x.l" :class="{mod: x.changed}" :id="x.lock || x.n != null ? null : 'set-' + x.id"><span class="fd-n"><b>{{ x.l }}</b><edit-tag :t="x.tag"></edit-tag><span v-if="x.why" class="sub-t">{{ x.why }}</span><trail v-if="!x.lock && x.n == null" :x="x" :ro="ro"></trail></span>
<span v-if="x.lock" class="fd-k">${LOCK}Protected, required</span><span v-else-if="x.n != null" class="fd-k">{{ x.need }}<button v-if="!ro" type="button" class="lnk" :aria-label="'Remove ' + x.l" @click="drop('newfields', x.n)">Remove</button></span>
<span v-else-if="ro" class="fd-k">{{ x.v }}</span><seg v-else :model-value="x.v" :label="x.l" :options="x.opts.map((o) => ({v: o, l: o}))" @update:model-value="set(x.id, $event)"></seg></li></ul></div>
<aside class="fx-p" aria-labelledby="fx-h"><div class="blk-h"><h3 id="fx-h">Preview</h3><seg v-if="b.pub" class="end" v-model="cfg.form" label="Which version to preview" :options="[{v: 'draft', l: 'Draft'}, {v: 'pub', l: 'Published'}]"></seg><button type="button" class="b2 sm" id="b-full" :class="{end: !b.pub}" @click="cfg.dialog = {k: 'form'}">Full size</button></div>
<reg-form :rows="shown"></reg-form><p class="hn" role="status">{{ !b.pub ? 'Nothing is published yet.' : same ? 'The draft is the same as published.' : 'The draft is different from what is published.' }}</p></aside></div>`,
    setup(p) {
      const b = computed(() => F.book(cfg.prov)), added = computed(() => F.rowOf(setOf('newfields'))), kd = computed(() => cfg.prov === PH.CAT.KD);
      const rows = computed(() => D.FIELDS.map((f) => (f.lock ? f : Object.assign(F.rowOf(setOf('r_' + f.id)), { l: f.l, why: f.why }))).concat(F.rowsIn(added.value.v).map((x, n) => ({ l: x[0], need: x[1], n, tag: added.value.tag, changed: added.value.changed }))));
      const draft = computed(() => formRows(cfg.work)), pub = computed(() => (b.value.pub ? formRows(b.value.pub.data) : []));
      return {
        D, cfg, b, rows, set: F.setVal, drop: F.dropLine, open: computed(() => cfg.app === 'rehab' && cfg.pg === 'Registration'),
        apps: computed(() => [{ v: 'rehab', l: kd.value ? 'KD Rehab' : 'Rehab' }, { v: 'admin', l: kd.value ? 'KD admin' : 'Admin' }]),
        count: computed(() => D.PAGES.reduce((a, g) => a.concat(g.items), []).find((x) => x[0] === cfg.pg)[1]),
        sum: computed(() => { const n = (w) => rows.value.filter((x) => (x.lock ? 'Required' : x.need || x.v) === w).length; return n('Required') + ' required, ' + n('Optional') + ' optional, ' + n('Hidden') + ' hidden'; }),
        shown: computed(() => (cfg.form === 'pub' && b.value.pub ? pub.value : draft.value)), same: computed(() => JSON.stringify(draft.value) === JSON.stringify(pub.value)),
        add: () => { cfg.drawer = { k: 'newfield', name: '', need: 'Optional', err: {} }; }
      };
    }
  };

  /* ---------- The drawer for a new step or field ---------- */
  const NewForm = {
    props: { d: Object },
    template: `<div><label class="lb" for="nw-n">{{ step ? 'Patient status' : 'Field name' }}</label><input class="f" id="nw-n" autocomplete="off" maxlength="60" v-model="d.name" :class="{bad: d.err.name}" :aria-invalid="d.err.name ? 'true' : null" /><div v-if="d.err.name" class="ferr" data-fx>{{ d.err.name }}</div></div>
<template v-if="step"><div><label class="lb" for="nw-a">Moves on when</label><input class="f" id="nw-a" autocomplete="off" maxlength="60" v-model="d.act" :class="{bad: d.err.act}" :aria-invalid="d.err.act ? 'true' : null" /><div v-if="d.err.act" class="ferr" data-fx>{{ d.err.act }}</div></div>
<div><label class="lb" for="nw-w">Who does it</label><select class="f" id="nw-w" v-model="d.who"><option v-for="r in D.ROLES" :key="r" :value="r">{{ r }}</option></select></div>
<div><label class="lb" for="nw-p">Comes after</label><select class="f" id="nw-p" v-model="d.after"><option v-for="s in D.STEPS.slice(0, -1)" :key="s.id" :value="s.id">{{ s.from }}</option></select></div></template>
<fieldset v-else class="cks"><legend class="lb">On the page</legend><div class="obs two"><label v-for="o in ['Required', 'Optional']" :key="o" class="ob"><input type="radio" name="nw-r" :value="o" v-model="d.need" /><span>{{ o }}</span></label></div></fieldset>`,
    setup: (p) => ({ D, step: computed(() => p.d.k === 'newstep') })
  };

  /* ---------- Search across every setting ---------- */
  const SettingSearch = {
    components: { Icon: PH.Icon },
    data: () => ({ at: 0, open: false }),
    computed: {
      cfg: () => cfg,
      hits() {
        const q = cfg.find.trim().toLowerCase(), secs = F.SECTIONS;
        if (!q) return [];
        return D.SETTINGS.concat(D.EXTRA).map((s) => { const l = s.l.toLowerCase(), i = l.indexOf(q), sec = secs.find((x) => x.id === s.sec).l; return { id: s.id, l: s.l, sec, r: i === 0 || l.indexOf(': ' + q) > -1 ? 0 : i > 0 ? 1 : ((s.q || '') + ' ' + (s.about || '') + ' ' + sec).toLowerCase().indexOf(q) > -1 ? 2 : -1 }; }).filter((x) => x.r > -1).sort((a, b) => a.r - b.r);
      }
    },
    watch: { hits() { this.at = 0; this.open = true; } },
    methods: {
      go(x) { this.open = false; if (x) F.find(x.id); },
      move(n) { const max = Math.min(this.hits.length, 8); if (!max) return; this.open = true; this.at = (this.at + n + max) % max; },
      esc(e) { if (!cfg.find) return; e.stopPropagation(); cfg.find = ''; }
    },
    template: `<div class="fs" @focusout="$event.currentTarget.contains($event.relatedTarget) || (open = false)"><label class="search"><icon n="search"></icon><span class="sr">Search any setting</span><input type="search" id="fs-i" role="combobox" autocomplete="off" aria-autocomplete="list" aria-controls="fs-l" :aria-expanded="open && cfg.find ? 'true' : 'false'" :aria-activedescendant="open && hits.length ? 'fs-' + at : null" v-model="cfg.find" placeholder="Search any setting" @focus="open = true" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="go(hits[at])" @keydown.esc="esc"></label>
<div v-if="open && cfg.find.trim()" class="fs-p" data-fx><ul v-if="hits.length" id="fs-l" role="listbox" aria-label="Settings"><li v-for="(x, i) in hits.slice(0, 8)" :key="x.id" :id="'fs-' + i" role="option" :aria-selected="i === at ? 'true' : 'false'" :class="{on: i === at}" @mousedown.prevent @mouseenter="at = i" @click="go(x)"><b>{{ x.l }}</b><small>{{ x.sec }}</small></li></ul><p role="status" :class="{sr: hits.length && hits.length <= 8}">{{ !hits.length ? 'No setting matches.' : hits.length > 8 ? '8 of ' + hits.length + ' shown. Keep typing to narrow it down.' : hits.length + ' found' }}</p></div></div>`
  };

  PH.CFG_PARTS = { LOCK, LATER, SrcTag, EditTag, Trail, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch };
})();
