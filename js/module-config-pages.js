/* Module catalogue, the pages of the configuration workspace. js/module-config.js holds the values, drafts and rules behind them,
   and js/module-config-parts.js the pages for guided setup, features and the workflow. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, book = F.book, C = PH.CAT.C, can = PH.catCan, focusOn = PH.catFocus, clone = PH.clone;
  const { GROUPS, SECTIONS, SETTINGS, PROFILES, DISC, USE, setOf, profOf, eff, show, facName, diffs, facs, saved, unsaved, changes, checks, nextVer, go } = F;
  const { SrcTag: Src, EditTag, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, NoteView, CfgOwnership } = PH.CFG_PARTS;
  const uniq = (l) => l.filter((x, i) => l.indexOf(x) === i), isRo = () => !can.edit() || cfg.lost || F.approval.value === 'wait';
  const TICK = '<svg class="ic ok-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';
  const WARN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3zM12 10v4M12 17h.01" /></svg>';

  /* ---------- Parts ---------- */
  /* Two configurations side by side, only what differs */
  const DiffTable = {
    components: { SrcTag: Src }, props: { rows: Array, a: String, b: String, src: Boolean },
    setup: () => ({ facs: computed(facs), facName }),
    template: `<div class="tw"><table class="t dt df"><thead><tr><th scope="col">Setting</th><th scope="col">{{ a }}</th><th scope="col">{{ b }}</th><th v-if="src" scope="col">Source</th></tr></thead><tbody><tr v-for="r in rows" :key="r.key"><th scope="row"><b>{{ r.l }}</b><span class="sub-t">{{ facName(r.at, facs) }}</span></th><td :data-l="a">{{ r.a }}</td><td :data-l="b"><b>{{ r.b }}</b></td><td v-if="src" data-l="Source"><src-tag v-if="r.src" :t="r.src"></src-tag></td></tr></tbody></table></div>`
  };
  /* A question with its own buttons, for when there are more than two answers */
  const AskDialog = {
    props: { title: String, close: Function, busy: Boolean, big: Boolean },
    mounted() { this.back = document.activeElement; this.$nextTick(() => { const el = this.$el.querySelector('.m-foot button:last-child'); if (el) el.focus(); }); },
    unmounted() { if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); },
    methods: { trap: PH.trapTab, shut() { if (!this.busy) this.close(); } },
    template: `<div class="mback" @keydown.tab="trap" @mousedown.self="shut"><div class="modal md" :class="{big}" role="dialog" aria-modal="true" aria-labelledby="cd-t"><div class="md-h"><h2 id="cd-t">{{ title }}</h2><button type="button" class="pp-x" data-esc aria-label="Close" :disabled="busy" @click="shut"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div><slot></slot><div class="m-foot"><slot name="foot"></slot></div></div></div>`
  };

  /* ---------- The table for everything that is switched on or off ---------- */
  const ALSO_IN = { billing: 'Packages, payment and settlement, and insurance pre-authorisation, are', experience: 'The patient app and self check-in are', reports: 'The management overview is' };
  const SettingsTable = {
    components: { SrcTag: Src, EditTag, Icon: PH.Icon, InfoTip: PH.InfoTip },
    props: { sec: String, ro: Boolean },
    template: `<div class="blk">
<div v-if="big" class="ct">
<label class="search"><icon n="search"></icon><span class="sr">Search capabilities</span><input type="search" v-model="cfg.q" placeholder="Search capabilities" @keydown.esc="cfg.q = ''"><button v-if="cfg.q" type="button" class="clr" aria-label="Clear search" @click="cfg.q = ''"><icon n="x" :size="14"></icon></button></label>
<label class="sort"><span class="sr">Category</span><select class="sel" v-model="cfg.cat"><option value="all">All categories</option><option v-for="c in cats" :key="c" :value="c">{{ c }}</option></select></label>
<label class="ck"><input type="checkbox" v-model="cfg.only" />Changes only</label>
<span class="ct-n" role="status">{{ nChanged ? nChanged + ' changed' : 'No changes' }}</span>
<button v-if="nUnsaved && !ro" type="button" class="lnk" @click="undo">Reset unsaved changes</button>
</div>
<div v-if="!tables.length" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>{{ cfg.only && !cfg.q ? 'No changes here' : 'No capabilities match' }}</h3><p>{{ cfg.only && !cfg.q ? 'Everything on this page matches what is published.' : 'Try another word or clear the filters.' }}</p><button type="button" class="b2" @click="clear">Clear filters</button></div>
<template v-for="tb in tables" :key="tb.h">
<div v-if="tb.h" class="blk-h st-h"><h3>{{ tb.h }}</h3><info-tip :about="tb.h.toLowerCase()" :text="tb.tip"></info-tip><span v-if="tb.where" class="sub-t st-w">Where it applies: {{ tb.where }}</span></div>
<div class="tw"><table class="t st-t" :class="tb.last ? 'w5' : 'nw'"><thead><tr><th scope="col">{{ tb.t }}</th><th scope="col">Published</th><th scope="col">Draft</th><th scope="col">Source</th><th v-if="tb.last" scope="col">{{ tb.last }}</th></tr></thead>
<tbody v-for="g in tb.groups" :key="g.h"><tr v-if="tb.groups.length > 1 || (tb.h && g.h !== tb.h)" class="gh"><th colspan="5" scope="rowgroup">{{ g.h }}</th></tr>
<tr v-for="x in g.rows" :key="x.id" :class="{mod: x.changed}">
<th scope="row"><b>{{ x.l }}</b><info-tip v-if="x.tip" :about="x.l" :text="x.tip"></info-tip><edit-tag :t="x.tag"></edit-tag><span v-if="x.about" class="sub-t">{{ x.about }}</span></th>
<template v-if="x.k === 'planned'"><td data-l="Published" class="z"><span aria-hidden="true">–</span><span class="sr">None</span></td><td data-l="Draft"><span class="st"><span class="dot" style="background:#8C93AE"></span>Planned</span></td><td data-l="Source" class="z"><span aria-hidden="true">–</span><span class="sr">None</span></td></template>
<template v-else><td data-l="Published" :class="{z: x.pub === 'Not published'}">{{ x.pub }}</td>
<td data-l="Draft"><label class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.v" :disabled="ro" :aria-label="x.l" @change="set(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.v ? 'On' : 'Off' }}</span></label></td>
<td data-l="Source"><src-tag :t="x.src"></src-tag><button v-if="x.own && !ro" type="button" class="lnk rs" :aria-label="'Reset ' + x.l + ' to the inherited value'" @click="reset(x)">Reset to inherited</button></td></template>
<td v-if="tb.last" class="wh" :data-l="tb.last"><template v-if="tb.id === 'disc'"><template v-if="kd"><b>{{ x.staff }}</b><span class="sub-t">{{ x.forms }}</span></template><span v-else class="z">No staff added yet</span></template><template v-else-if="tb.id === 'feat'"><template v-if="x.hosp">Can change it</template><span v-else class="z"><span aria-hidden="true">–</span><span class="sr">Not marked</span></span></template><template v-else>{{ x.where }}</template></td>
</tr></tbody></table></div></template>
<p v-if="also" class="hn">{{ also }} set in <button type="button" class="lnk" @click="go('features')">Features</button>.</p>
</div>`,
    setup(p) {
      const all = computed(() => SETTINGS.filter((s) => s.sec === p.sec).concat(p.sec === 'features' ? D.PLANNED : [])), big = computed(() => p.sec === 'capabilities');
      const rows = computed(() => all.value.map((s) => (s.k === 'planned' ? s : F.rowOf(s))));
      const shown = computed(() => { const q = cfg.q.trim().toLowerCase(); return !big.value ? rows.value : rows.value.filter((x) => (!q || [x.l, x.about, x.where, x.staff, x.forms].join(' ').toLowerCase().indexOf(q) > -1) && (cfg.cat === 'all' || x.cat === cfg.cat) && (!cfg.only || x.changed)); });
      const cats = computed(() => uniq(all.value.map((x) => x.cat))), group = (l) => l.map((h) => ({ h, rows: shown.value.filter((x) => x.cat === h) })).filter((g) => g.rows.length);
      return {
        cfg, go, big, cats, kd: computed(() => cfg.prov === PH.CAT.KD), also: computed(() => ALSO_IN[p.sec]),
        tables: computed(() => (big.value ? [
          { id: 'disc', h: 'Disciplines', t: 'Discipline', last: 'Staff and forms', where: D.SERVICES, tip: 'Each discipline is independent. Offering one doesn’t make it required: each patient gets only the services requested for them. The rehab consultant is a clinical role with consultation, IPD bedside review and plan sign-off, not a therapy service.', groups: group(['Disciplines']) },
          { id: 'ops', h: 'Care settings and operations', t: 'Capability', last: 'Where it applies', tip: 'Turning an operation off stops new work. Nothing already started is removed.', groups: group(['Care settings', 'Operations']) }
        ] : p.sec === 'features' ? [{ id: 'feat', t: 'Feature', last: 'Hospital admin', groups: group(cats.value) }] : [{ id: 'one', t: 'Capability', groups: group(cats.value) }]).filter((x) => x.groups.length)),
        nChanged: computed(() => rows.value.filter((x) => x.changed).length), nUnsaved: computed(() => rows.value.filter((x) => x.un).length),
        set: F.setVal, reset: F.resetVal, undo: F.discard, clear: () => Object.assign(cfg, { q: '', cat: 'all', only: false })
      };
    }
  };

  /* ---------- Overview: what is ready, what is left, and the provider profile ---------- */
  const CARE_L = { opd: 'OPD', ipd: 'IPD', home: 'Home care', day: 'Day Care' };
  const CfgOverview = {
    components: { InfoTip: PH.InfoTip },
    props: { ro: Boolean },
    template: `<div class="blk"><h3 class="sr">Readiness</h3><ul class="rdy">
<li v-for="x in items" :key="x.l" :class="x.s"><span class="rdy-i"><template v-if="x.s === 'ok'">${TICK}</template><span v-else-if="x.s === 'info'" class="dot" style="background:#8C93AE"></span><template v-else>${WARN}</template><span class="sr">{{ {ok: 'Ready', info: 'Information', bad: 'Needs fixing', warn: 'Needs a look'}[x.s] }}:</span></span><b>{{ x.l }}</b><span class="rdy-v" :key="x.v" data-fx>{{ x.v }}</span><button v-if="x.act" type="button" class="lnk" :aria-label="x.act + ': ' + x.l" @click="x.go">{{ x.act }}</button></li>
</ul></div>
<div class="blk" id="profiles"><div class="blk-h"><h3>Provider profile</h3><info-tip about="provider profiles" text="A ready-made set of choices for the draft. Every value stays editable. A profile never changes the provider’s name, type or clinical records."></info-tip><span v-if="fac" class="end sub-t">Set for all facilities</span></div>
<div class="pf-g" role="radiogroup" aria-label="Provider profile"><label v-for="p in profiles" :key="p.id" class="pcard" :class="{on: p.on}"><span class="pc-top"><input type="radio" name="prof" :value="p.id" :checked="p.on" :disabled="ro || fac" @change="cfg.pick = p.id" /><span class="pf-t"><b>{{ p.l }}</b><small>{{ p.kind }}</small></span></span>
<span class="pc-rows"><span>Disciplines<b>{{ p.discL }}</b></span><span>Care settings<b>{{ p.careL }}</b></span><span>Workflow<b>{{ p.first }}</b></span></span><span v-if="p.now" class="pf-now">${TICK}{{ p.now }}</span></label></div>
<div v-if="picked" class="note" role="status" data-fx><span><b>{{ picked.l }}</b> is selected. Nothing changes until you apply it.</span><button type="button" class="lnk" @click="cfg.pick = null">Cancel</button><button type="button" class="b1 sm" id="b-prof" @click="open(picked.id)">Compare changes</button></div></div>
<div class="blk ovb"><section aria-labelledby="sc-h"><div class="blk-h"><h3 id="sc-h">Scope</h3></div><dl class="kv bx"><div v-for="x in scope" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}<span class="sub-t"><a v-if="x[3]" :href="x[3]" class="lnk">{{ x[2] }}</a><template v-else>{{ x[2] }}</template></span></dd></div></dl></section>
<section aria-labelledby="ow-h"><div class="blk-h"><h3 id="ow-h">Protected by PositiveHealth</h3><info-tip about="who owns what" text="The hospital owns its operations and authorised decisions. PositiveHealth owns the configuration framework, protected controls, shared standards and contracted boundaries."></info-tip></div><ul class="locks"><li v-for="x in D.OWNED" :key="x"><svg class="ic lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>{{ x }}</li></ul></section></div>`,
    setup(p) {
      const items = computed(() => {
        const b = book(cfg.prov), w = cfg.work, l = changes(), un = unsaved().length, deps = PH.depsFor(cfg.prov), gone = deps.filter((x) => !x.ok);
        const caps = D.CAPS, kd = cfg.prov === PH.CAT.KD, discs = DISC.filter((k) => eff(w, k, cfg.fac).v).length, odd = checks().warn.filter((x) => x.setup), on = caps.filter((s) => eff(w, s.id, cfg.fac).v).length, cap = checks().block.filter((x) => x.cap);
        return [
          { l: 'Provider profile', v: w.profile ? profOf(w.profile).l : 'Not chosen yet', s: w.profile ? 'ok' : 'bad', act: p.ro || w.profile ? '' : 'Choose', go: () => focusOn('#profiles input') },
          { l: 'Dependencies', v: gone.length ? gone.map((x) => x.d.name).join(' and ') + (gone.length > 1 ? ' aren’t' : ' isn’t') + ' set up' : 'All ' + deps.length + ' ready', s: !gone.length ? 'ok' : gone.some((x) => x.d.req) ? 'bad' : 'warn', act: 'Review', go: () => { cfg.drawer = { k: 'deps' }; } },
          { l: 'Guided setup', v: odd.length ? odd[0].t : '8 of 8 ready', s: odd.length ? 'warn' : 'ok', act: 'Open', go: () => go('setup') },
          { l: 'Enabled capabilities', v: cap.length ? cap[0].t : on + ' of ' + caps.length, s: cap.length ? 'bad' : 'ok', act: 'Open', go: () => go('capabilities') },
          { l: 'Draft changes', v: !b.pub ? 'First configuration' : l.length ? l.length + (l.length === 1 ? ' change' : ' changes') + ' since v' + b.pub.ver + (un ? ', ' + un + ' unsaved' : '') : 'None', s: 'info', act: l.length && !p.ro ? 'Review changes' : '', go: F.review },
          kd && discs && { l: 'Discipline templates', v: discs + (discs === 1 ? ' discipline has' : ' disciplines, each with') + ' an assessment and a session note', s: 'ok', act: 'Open', go: () => go('capabilities') },
          kd && b.pub && { l: 'Episodes on older versions', v: '2 active episodes follow an older version', s: 'warn', act: 'Publish history', go: () => go('history') },
          { l: 'Published configuration', v: b.pub ? 'v' + b.pub.ver + ', effective ' + PH.fmtDay(b.pub.effective) + '. All checks pass.' : 'Not published yet', s: b.pub ? 'ok' : 'info', act: b.hist.length ? 'Publish history' : '', go: () => go('history') }
        ].filter(Boolean);
      });
      return {
        D, cfg, items, fac: computed(() => cfg.fac !== 'all'), open: F.openProfile,
        scope: computed(() => {
          const p = PH.provOf(cfg.prov) || {}, kd = cfg.prov === PH.CAT.KD;
          return [
            ['Provider', p.name, 'Set at onboarding. A profile never changes it.'], ['Provider type', kd ? 'Multispeciality hospital' : p.type || 'Not set', 'Protected'], ['Facilities', facs().map((f) => f.name).join(', ') || 'None yet', 'From the provider’s facility list'],
            ['Department', 'Rehabilitation, the first department turned on', 'In the contract'], ['Other modules', 'The OPD, IPD, pharmacy, diagnostics and other modules aren’t used in this prototype', 'Module catalogue', '#/modules']
          ];
        }),
        picked: computed(() => (cfg.pick && cfg.pick !== cfg.work.profile ? profOf(cfg.pick) : null)),
        profiles: computed(() => { const b = book(cfg.prov), pub = b.pub && b.pub.data.profile, w = cfg.work.profile; return PROFILES.map((x) => Object.assign({}, x, { on: (cfg.pick || w) === x.id, careL: x.care.map((k) => CARE_L[k]).join(', '), discL: x.disc.map((k) => setOf(k).short).join(', '), now: x.id === pub ? 'In use now' : x.id === w ? 'In the draft' : '' })); })
      };
    }
  };

  /* ---------- Review and publish ---------- */
  const CfgReview = {
    components: { DiffTable, DateField: PH.DateField, Icon: PH.Icon },
    template: `<div v-if="cfg.done" class="state" data-fx><span class="state-ic good"><icon n="checkC" :size="24"></icon></span><h2 id="done-h" tabindex="-1">Configuration v{{ cfg.done.ver }} is {{ cfg.done.later ? 'scheduled' : 'published' }}</h2><p>{{ cfg.done.later ? 'It takes effect on ' + fmtDay(cfg.done.effective) + '.' : 'New work uses it from today.' }}{{ cfg.done.was ? ' Started episodes keep v' + cfg.done.was + '.' : '' }}</p><div class="ph-a"><button type="button" class="b2" @click="go('history')">View publish history</button><a class="b1" href="#/modules/rehabilitation">Back to module overview</a></div></div>
<div v-else-if="!rows.length" class="state" data-fx><span class="state-ic"><icon n="form" :size="22"></icon></span><h3>Nothing to review</h3><p>There are no changes since {{ b.pub ? 'v' + b.pub.ver : 'the start' }}.</p><button type="button" class="b2" @click="go('capabilities')">Open Clinical capabilities</button></div>
<template v-else>
<section class="blk" aria-labelledby="rv-c"><div class="blk-h"><h3 id="rv-c">{{ b.pub ? 'Changes' : 'What this publishes' }}</h3><span class="fb-n">{{ rows.length }}</span><button v-if="rows.length > 8" type="button" class="lnk end" @click="all = !all">{{ all ? 'Show fewer' : 'Show all' }}</button></div><diff-table :rows="shown" :a="b.pub ? 'Published v' + b.pub.ver : 'Published'" b="Proposed" src></diff-table></section>
<section class="blk" aria-labelledby="rv-k"><div class="blk-h"><h3 id="rv-k">Checks</h3></div>
<div v-for="g in found" :key="g.h" class="fnd" :class="g.c"><h4><icon v-if="g.c === 'info'" n="info"></icon><template v-else>${WARN}</template>{{ g.h }}<span class="fb-n">{{ g.items.length }}</span></h4><ul><li v-for="x in g.items" :key="x.t"><span><b>{{ x.t }}</b><span class="sub-t">{{ x.how }}<span v-if="x.smp" class="smp">Sample figures</span></span></span><button v-if="x.act && !ro" type="button" class="lnk" :aria-label="x.act.l + ': ' + x.t" @click="x.act.go">{{ x.act.l }}</button></li></ul>
<label v-if="g.c === 'warn' && !blocked && (!ro || ap === 'wait')" class="ck"><input type="checkbox" id="rv-seen" v-model="cfg.seen" :disabled="ro" />I have reviewed {{ g.items.length === 1 ? 'this warning' : 'these warnings' }}</label></div></section>
<section class="blk" aria-labelledby="rv-i"><div class="blk-h"><h3 id="rv-i">Impact</h3><span v-if="smp" class="smp">Sample figures</span></div><dl class="imp"><div v-for="x in impact" :key="x[0]"><dt>{{ x[0] }}</dt><dd :class="{none: x[1] === 'None'}">{{ x[1] }}</dd></div></dl></section>
<section v-if="!blocked" class="blk pub" aria-labelledby="rv-p"><div class="blk-h"><h3 id="rv-p">Publication</h3></div><div class="gr">
<div><label class="lb" for="rv-d">Effective date</label><date-field id="rv-d" label="Effective date" v-model="cfg.effective" :bad="badDate" :disabled="ro"></date-field><div v-if="badDate" class="ferr" data-fx>Choose today or a later date.</div></div>
<div><span class="lb">Approval</span><div class="calc" :class="{ok: ap === 'ok'}"><span role="status">{{ {none: 'Not needed', ask: 'Needed before publishing', wait: 'Waiting for approval', ok: 'Approved', back: 'Sent back. Change the draft first.'}[ap] }}</span></div><p v-for="x in needs" :key="x.k" class="hn">{{ x.name }}{{ x.who ? ', ' + x.role : '' }}, for {{ x.k }} changes</p></div>
<div class="s3 nt"><label class="lb" for="rv-n">Publication notes</label><textarea class="f" id="rv-n" rows="2" maxlength="300" :class="{bad: noteBad}" :aria-invalid="noteBad ? 'true' : null" :disabled="ro" v-model="cfg.note"></textarea><div v-if="noteBad" class="ferr" data-fx>Say what is changing.</div></div>
</div></section></template>`,
    setup() {
      const all = Vue.ref(false), rows = computed(changes), k = computed(checks), b = computed(() => book(cfg.prov)), list = (l) => uniq(l).join(', ') || 'None';
      const off = computed(() => rows.value.filter((d) => b.value.pub && d.from === true && d.to === false && USE[d.id])), sum = (i) => (off.value.length ? String(off.value.reduce((a, d) => a + USE[d.id][i], 0)) : 'None');
      return {
        cfg, b, go, all, rows, ap: F.approval, needs: F.needs, fmtDay: PH.fmtDay, blocked: computed(() => k.value.block.length > 0), ro: computed(isRo),
        badDate: computed(() => !cfg.effective || cfg.effective < PH.TODAY), noteBad: computed(() => cfg.noteBad && !cfg.note.trim()), smp: computed(() => off.value.length > 0),
        shown: computed(() => (all.value ? rows.value : rows.value.slice(0, 8))),
        found: computed(() => [{ c: 'block', h: 'Must be fixed', items: k.value.block }, { c: 'warn', h: 'Needs your review', items: k.value.warn }, { c: 'info', h: 'Good to know', items: k.value.info }].filter((g) => g.items.length)),
        impact: computed(() => {
          const r = rows.value, FLOW = ['setup', 'workflows', 'steps'], PAPER = ['signoff', 'forms'], caps = r.filter((d) => setOf(d.id) && ['fields'].concat(FLOW, PAPER).indexOf(d.sec) < 0), flows = r.filter((d) => FLOW.indexOf(d.sec) > -1), few = (l) => { const n = uniq(l.map((d) => d.id)).length; return n > 4 ? n + ' settings' : list(l.map((d) => d.l)); }, discs = off.value.filter((d) => DISC.indexOf(d.id) > -1).map((d) => d.l);
          return [
            ['Provider', PH.provOf(cfg.prov).name], ['Facilities', r.some((d) => d.at === 'all') ? 'All facilities' : list(r.map((d) => facName(d.at, facs())))],
            ['Modified capabilities', few(caps)], ['Modified workflow', few(flows)], ['Forms and approvals', few(r.filter((d) => PAPER.indexOf(d.sec) > -1))],
            ['Modified pages', r.some((d) => d.sec === 'fields') ? 'Registration' : 'None'], ['Affected services', list(caps.map((d) => setOf(d.id).where).filter(Boolean))], ['Missing dependencies', list(PH.depsFor(cfg.prov).filter((x) => !x.ok).map((x) => x.d.name))],
            ['Active treatment episodes', sum(0)], ['Future appointments', sum(1)],
            ['Billing', r.some((d) => d.sec === 'billing' || ['f_pack', 'f_ins', 'q5'].indexOf(d.id) > -1) ? 'New charges only. Issued invoices don’t change.' : 'None'], ['Permissions', discs.length ? 'Staff can’t start new ' + list(discs) + ' work' : 'None']
          ];
        })
      };
    }
  };

  /* ---------- Publish history ---------- */
  const CfgHistory = {
    components: { Icon: PH.Icon },
    template: `<div v-if="!b.hist.length" class="state" data-fx><span class="state-ic"><icon n="inbox" :size="22"></icon></span><h3>Nothing published yet</h3><p>Each publication shows up here, with what changed and who published it.</p></div>
<div v-else class="blk"><div class="tw"><table class="t dt ht"><thead><tr><th scope="col">Version</th><th scope="col">Change summary</th><th scope="col">Published</th><th scope="col">Effective</th><th scope="col">Scope</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
<tr v-for="h in b.hist" :key="h.ver"><th scope="row"><b>v{{ h.ver }}</b></th><td data-l="Change summary">{{ h.sum }}</td><td data-l="Published">{{ h.on }}<span class="sub-t">{{ h.by }}</span></td><td data-l="Effective">{{ fmtDay(h.effective) }}</td><td data-l="Scope">{{ facName(h.at, facs) }}</td><td data-l="Status"><span class="st"><span class="dot" :style="{background: dot(h)}"></span>{{ status(h) }}</span></td>
<td class="ac"><button type="button" class="lnk" :id="'h-' + h.ver" :aria-label="'View changes in v' + h.ver" @click="view(h)">View changes</button><button v-if="!ro && status(h) === 'Replaced'" type="button" class="lnk" :aria-label="'Restore v' + h.ver + ' as a draft'" @click="cfg.dialog = {k: 'restore', ver: h.ver}">Restore</button></td></tr></tbody></table></div></div>`,
    setup() {
      const b = computed(() => book(cfg.prov)), status = (h) => (h.effective > PH.TODAY ? 'Scheduled' : b.value.pub && b.value.pub.ver === h.ver ? 'Current' : 'Replaced');
      return { cfg, b, status, facName, facs: computed(facs), fmtDay: PH.fmtDay, ro: computed(isRo), dot: (h) => ({ Current: '#2E9E6A', Scheduled: '#4650C6', Replaced: '#8C93AE' }[status(h)]), view: (h) => { const l = b.value.hist, p = l[l.indexOf(h) + 1]; cfg.drawer = { k: 'compare', a: p ? p.ver : 0, b: h.ver }; } };
    }
  };

  /* ---------- Preview: what each role would see. Sample patients, and nothing is saved. ---------- */
  const ROLES = [['admin', 'Hospital administrator'], ['consultant', 'Consultant'], ['therapist', 'Therapist'], ['desk', 'Front desk staff'], ['patient', 'Patient']];
  const CfgPreview = {
    components: { Icon: PH.Icon },
    template: `<div class="pvx">
<div class="pvx-b" role="status"><icon n="eye" :size="18"></icon><span><b>Preview mode.</b> Sample data only. Nothing here changes a real record.</span><button type="button" class="b2 sm" @click="exit">Exit preview</button></div>
<div class="pvx-c"><label class="pp-f">Preview as role<select class="sel" id="pv-role" v-model="cfg.as"><option v-for="r in ROLES" :key="r[0]" :value="r[0]">{{ r[1] }}</option></select></label>
<label class="pp-f">Configuration<select class="sel" id="pv-of" v-model="cfg.of"><option value="draft">{{ hasDraft ? 'Draft' : 'Draft (no changes)' }}</option><option v-if="b.pub" value="pub">Published v{{ b.pub.ver }}</option><optgroup label="Provider profiles"><option v-for="p in PROFILES" :key="p.id" :value="p.id">{{ p.l }}</option></optgroup></select></label></div>
<div class="pvx-w"><div class="pvx-f" :class="{phone: cfg.as === 'patient'}" :key="cfg.as + cfg.of" data-fx>
<div class="pvx-t"><b>{{ place }}</b><span>{{ role }}</span></div>
<div class="pvx-m">
<template v-if="cfg.as === 'admin'"><h2>Rehabilitation services</h2><div class="pvx-g"><div v-for="g in caps" :key="g.h"><h3>{{ g.h }}</h3><ul><li v-for="x in g.items" :key="x">{{ x }}</li><li v-if="!g.items.length" class="z">None</li></ul></div></div></template>
<template v-else-if="cfg.as === 'consultant'"><h2>Referrals to review</h2><template v-if="v('first') === D.FIRST[0] && disc.length"><div v-for="(d, i) in disc.slice(0, 3)" :key="d" class="pvx-r"><span class="avs">{{ 'ABC'[i] }}</span><span><b>Sample patient {{ 'ABC'[i] }}</b><small>{{ at(d, i) }}</small></span><button type="button" class="bo" :aria-label="'Review sample patient ' + 'ABC'[i]" @click="noop('Review')">Review</button></div></template><p v-else class="z">{{ disc.length ? 'New patients start with a therapist, so nothing waits here.' : 'Nothing to review with this configuration.' }}</p><button type="button" class="b2" @click="noop('The shared care plan')">Open shared care plan</button></template>
<template v-else-if="cfg.as === 'therapist'"><h2>Today’s sessions</h2><template v-if="v('sessions') && disc.length"><div v-for="(d, i) in disc" :key="d" class="pvx-r"><span class="mono">{{ String(9 + i).padStart(2, '0') }}:00</span><span><b>Sample patient {{ 'ABCDEF'[i] }}</b><small>{{ at(d, i) }}</small></span><button v-if="v('soap')" type="button" class="bo" :aria-label="'SOAP note for sample patient ' + 'ABCDEF'[i]" @click="noop('The SOAP note')">SOAP note</button></div></template><p v-else class="z">No sessions with this configuration.</p><button v-if="v('outcomes')" type="button" class="b2" @click="noop('Clinical outcomes')">Record outcomes</button></template>
<template v-else-if="cfg.as === 'desk'"><h2>Book a session</h2><div v-if="v('sched') && disc.length" class="pvx-d"><label class="pp-f">Discipline<select class="sel"><option v-for="d in disc" :key="d">{{ d }}</option></select></label><label class="pp-f">Care setting<select class="sel"><option v-for="d in care" :key="d">{{ d }}</option></select></label><label v-if="v('f_pack')" class="ck"><input type="checkbox" />Use a package</label><button type="button" class="b1" @click="noop('The booking')">Book session</button></div><p v-else class="z">{{ disc.length ? 'Scheduling is off.' : 'No discipline is on, so nothing can be booked.' }}</p></template>
<template v-else><h2>Your next session</h2><div class="pvx-n"><b>{{ disc[0] || 'No sessions' }}</b><small v-if="disc[0]">Fri 4 Dec, 10:00{{ care[0] ? ', ' + care[0] : '' }}</small></div><button v-if="v('prom')" type="button" class="b2" @click="noop('The questionnaire')">How are you feeling? (PROM)</button><button v-if="v('prem')" type="button" class="b2" @click="noop('The questionnaire')">Rate your visit (PREM)</button></template>
</div></div></div></div>`,
    setup() {
      const b = computed(() => book(cfg.prov));
      const d = computed(() => (cfg.of === 'draft' ? cfg.work : cfg.of === 'pub' && b.value.pub ? b.value.pub.data : { profile: cfg.of, org: {}, fac: {} }));
      const v = (id) => eff(d.value, id, cfg.fac).v, on = (f) => SETTINGS.filter((x) => x.k === 'sw' && f(x) && v(x.id)).map((x) => x.l), care = computed(() => on((x) => x.cat === 'Care settings' || x.id === 'day'));
      return {
        D, cfg, b, v, care, ROLES, PROFILES, hasDraft: computed(() => changes().length > 0), disc: computed(() => on((x) => x.cat === 'Disciplines')), caps: computed(() => ['Disciplines', 'Care settings', 'Operations', 'Optional features'].map((h) => ({ h, items: on((x) => x.cat === h) }))),
        at: (x, i) => x + (care.value.length ? ', ' + care.value[i % care.value.length] : ''), role: computed(() => ROLES.find((r) => r[0] === cfg.as)[1]),
        place: computed(() => (cfg.fac === 'all' ? PH.provOf(cfg.prov).name : facName(cfg.fac, facs()))), noop: (l) => PH.toast(l + ' is only a preview. Nothing was saved.', 'info'), exit: () => go(cfg.from === 'preview' ? 'overview' : cfg.from)
      };
    }
  };

  /* ---------- The workspace around the pages ---------- */
  PH.ConfigScreen = {
    name: 'ConfigScreen',
    components: { Icon: PH.Icon, SideNav: PH.SideNav, Crumbs: PH.Crumbs, SideDrawer: PH.SideDrawer, DepTable: PH.DepTable, SettingsTable, CfgOverview, CfgSetup, CoreList, CfgEntry, CfgSteps, StepForm, CfgFields, FullForm, NewForm, SettingSearch, CfgSignoff, CfgForms, CfgNotes, NoteView, CfgOwnership, CfgReview, CfgHistory, CfgPreview, DiffTable, AskDialog },
    template: `
<main class="page cat ws" style="padding:20px 28px 28px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;width:100%;max-width:1440px">
<div class="ph"><div style="min-width:0"><h1 class="h1">Configure Rehabilitation</h1><crumbs :items="[['Products'], ['Module catalogue', '#/modules'], ['Rehabilitation', '#/modules/rehabilitation'], ['Configure']]"></crumbs></div><nav class="ph-l" aria-label="Related pages"><a class="lnk" href="#/modules/rehabilitation/how">How configuration works</a><a class="lnk" :href="'#/onboarding/' + cfg.prov + '/modules'">Back to onboarding</a></nav></div>

<section class="card cx" aria-label="What you are configuring">
<label class="cx-f"><span>Provider</span><select class="sel" id="cx-p" :value="cfg.prov" @change="setProv"><optgroup label="Assigned"><option v-for="p in given" :key="p.id" :value="p.id">{{ p.name }}</option></optgroup><optgroup v-if="others.length" label="Not assigned"><option v-for="p in others" :key="p.id" :value="p.id">{{ p.name }}</option></optgroup></select></label>
<label class="cx-f"><span>Facility</span><select class="sel" id="cx-fac" :value="cfg.fac" :disabled="!ok" @change="setFac"><option value="all">All facilities</option><option v-for="f in facs" :key="f.id" :value="f.id">{{ f.name }}</option></select></label>
<dl v-if="ok" class="cx-d"><div><dt>Published</dt><dd>{{ b.pub ? 'Configuration v' + b.pub.ver : 'Not yet' }}<small v-if="b.next">v{{ b.next.ver }} starts {{ fmtDay(b.next.effective) }}</small><small v-else-if="b.pub">Effective {{ fmtDay(b.pub.effective) }}</small></dd></div>
<div><dt>Saved draft</dt><dd>{{ b.draft ? (b.draft.from ? 'Based on v' + b.draft.from : 'First draft') : 'None' }}<small v-if="b.draft">Saved at {{ b.draft.at }}</small></dd></div>
<div><dt>This session</dt><dd :key="unsavedN" data-fx><span v-if="unsavedN" class="st"><span class="dot" style="background:#C27803"></span>{{ unsavedN }} unsaved</span><template v-else>Nothing unsaved</template></dd></div></dl>
</section>

<section v-if="!ok" class="card"><div v-if="cfg.status === 'loading'" class="sb sb-0" aria-busy="true"><span class="sr" role="status">Loading the configuration</span><span v-for="n in 6" :key="n" class="sk" :style="{width: 88 - n * 8 + '%', height: '12px'}"></span></div>
<div v-else-if="cfg.status === 'error'" class="state" data-fx><span class="state-ic bad"><icon n="cloudOff" :size="22"></icon></span><h3>We couldn’t load the configuration</h3><p>Nothing has changed in the live environment. Try again in a moment.</p><button type="button" class="b1" :disabled="cfg.retrying" @click="retry"><span v-if="cfg.retrying" class="spin"></span>{{ cfg.retrying ? 'Trying again…' : 'Try again' }}</button></div>
<div v-else class="state" data-fx><span class="state-ic"><icon n="inbox" :size="22"></icon></span><h3>{{ prov.name }} doesn’t have Rehabilitation</h3><p>Assign the module first. Then you can configure it.</p><div class="ph-a"><a class="b2" href="#/modules/rehabilitation">Back to module overview</a><button v-if="may.assign()" type="button" class="b1" @click="assign">Assign Rehabilitation</button></div></div></section>

<section v-else-if="cfg.sec === 'preview'" class="card" aria-label="Preview"><cfg-preview></cfg-preview></section>

<template v-else>
<div v-if="cfg.lost" class="note warn" role="status"><icon n="alert"></icon><span><b>{{ prov.name }} no longer has Rehabilitation.</b> You can look, but not change anything. Started episodes keep v{{ b.pub.ver }}.</span><a class="lnk" href="#/menu/module-entitlements">Module Entitlements</a></div>
<div v-if="C.beta" class="note" role="status"><icon n="info"></icon><span><b>Rehabilitation is in beta.</b> Only providers with beta access can use what you publish.</span></div>
<div v-if="cfg.tplNew && !ro" class="note" role="status" data-fx><icon n="refresh"></icon><span><b>The platform template has changed.</b> Your overrides stay as they are.</span><button type="button" class="lnk" id="b-tpl" @click="cfg.drawer = {k: 'template'}">Compare changes</button></div>
<div v-if="cfg.conflict && !ro" class="note warn" role="status" data-fx><icon n="alert"></icon><span><b>{{ cfg.conflict.by }} saved a different draft at {{ cfg.conflict.at }}.</b> Compare the two before you save.</span><button type="button" class="lnk" id="b-conf" @click="cfg.drawer = {k: 'conflict'}">Compare drafts</button></div>
<section class="card split-c" aria-label="Configuration"><div class="split">
<side-nav label="Configuration pages" :groups="nav" :at="cfg.sec" :back="{l: 'Module overview', href: '#/modules/rehabilitation'}" @go="go"><setting-search></setting-search></side-nav>
<div class="split-m pad" :key="cfg.sec + (note ? note.id : '')">
<div v-if="!cfg.done" class="sec-top"><a v-if="note" class="lnk sec-b" :href="cfgHash(cfg.prov, 'notes')"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>All note templates</a><h2 id="sec-h" tabindex="-1">{{ secName }}</h2>
<p v-if="about" class="scope full">{{ about }}</p>
<template v-else-if="cfg.sec !== 'history' && cfg.sec !== 'review'"><ol class="lvl" aria-label="Where values come from"><li>Platform template</li><li :class="{on: cfg.fac === 'all'}" :aria-current="cfg.fac === 'all' ? 'true' : null">Organisation defaults</li><li :class="{on: cfg.fac !== 'all'}" :aria-current="cfg.fac !== 'all' ? 'true' : null">Facility overrides</li></ol>
<p class="scope" role="status">{{ cfg.fac === 'all' ? 'Changes set the defaults for every ' + prov.name + ' facility.' + ownText : 'Changes apply to ' + facLabel + ' only.' }}</p><button type="button" class="lnk vs" id="b-vs" @click="cfg.drawer = {k: 'vs'}">Compare with template</button></template></div>
<cfg-overview v-if="cfg.sec === 'overview'" :ro="ro"></cfg-overview>
<cfg-setup v-else-if="cfg.sec === 'setup'" :ro="ro"></cfg-setup>
<cfg-entry v-else-if="cfg.sec === 'workflows'" :ro="ro"></cfg-entry>
<cfg-steps v-else-if="cfg.sec === 'steps'" :ro="ro"></cfg-steps>
<cfg-fields v-else-if="cfg.sec === 'fields'" :ro="ro"></cfg-fields>
<cfg-signoff v-else-if="cfg.sec === 'signoff'" :ro="ro"></cfg-signoff>
<cfg-notes v-else-if="cfg.sec === 'notes'"></cfg-notes>
<cfg-forms v-else-if="cfg.sec === 'forms'" :ro="ro"></cfg-forms>
<cfg-ownership v-else-if="cfg.sec === 'ownership'"></cfg-ownership>
<cfg-review v-else-if="cfg.sec === 'review'"></cfg-review>
<cfg-history v-else-if="cfg.sec === 'history'"></cfg-history>
<template v-else><settings-table :sec="cfg.sec" :ro="ro"></settings-table><core-list v-if="cfg.sec === 'features'"></core-list></template>
</div></div></section>

<div v-if="bar" class="card sbar">
<div v-if="cfg.saveErr" class="sv bad" role="alert" data-fx><icon n="alert"></icon><span>The draft couldn’t be saved. Your changes are still on this page.</span><button type="button" :disabled="cfg.saving" @click="save()">{{ cfg.saving ? 'Trying again…' : 'Try again' }}</button></div>
<div class="sbar-l"><span class="save" aria-live="polite"><span v-if="unsavedN" class="dot" style="background:#C27803"></span><b style="color:#1B1F3B">{{ unsavedN ? unsavedN + (unsavedN === 1 ? ' unsaved change' : ' unsaved changes') : b.draft ? 'Draft saved at ' + b.draft.at : 'No unsaved changes' }}</b></span><span class="safe">Draft changes do not affect the live hospital environment until published.</span></div>
<div class="sbar-a"><template v-if="cfg.sec === 'review'"><span v-if="why" class="why" role="status">{{ why }}</span><button v-if="b.draft && !unsavedN && ap !== 'wait'" type="button" class="b2" @click="cfg.dialog = {k: 'drop'}">Discard draft</button><button type="button" class="b2" @click="go('preview')">Preview</button><button v-if="unsavedN" type="button" class="b1" :disabled="cfg.saving" @click="save()"><span v-if="cfg.saving" class="spin"></span>{{ cfg.saving ? 'Saving…' : 'Save draft' }}</button><button v-else-if="ap === 'ask' || ap === 'back'" type="button" class="b1" id="b-send" :disabled="!!stop" @click="send">Send for approval</button><button v-else-if="ap === 'wait'" type="button" class="b1" @click="cfg.approval = 'none'">Withdraw request</button><button v-else type="button" class="b1" id="b-pub" :disabled="!!stop" @click="askPublish">{{ pubL }}</button></template>
<template v-else><button type="button" class="b2" :disabled="!unsavedN || cfg.saving" @click="discard">Discard changes</button><button type="button" class="b2" :disabled="!unsavedN || cfg.saving" @click="save()"><span v-if="cfg.saving" class="spin spin-d"></span>{{ cfg.saving ? 'Saving…' : 'Save draft' }}</button><button type="button" class="b1" :disabled="!changedN || cfg.saving" @click="review">Review changes</button></template></div>
</div>
</template>

<transition name="pd"><side-drawer v-if="cfg.drawer" :class="{wide: !small}" :title="title" :close="close" :submit="submit">
<step-form v-if="cfg.drawer.k === 'step'" :d="cfg.drawer" :ro="ro"></step-form><new-form v-else-if="small" :d="cfg.drawer"></new-form>
<template v-else-if="cfg.drawer.k === 'vs'"><diff-table v-if="cmp.length" :rows="cmp" a="Template" b="This draft" src></diff-table><p v-else class="z">Everything follows the template{{ cfg.work.profile ? ' and the ' + profL + ' profile' : '' }}.</p></template>
<dep-table v-else-if="cfg.drawer.k === 'deps'" :prov="cfg.prov" :ro="ro || !may.assign()"></dep-table>
<template v-else-if="cfg.drawer.k === 'compare'"><div class="nm2"><label class="pp-f">From<select class="sel" v-model.number="cfg.drawer.a"><option v-if="cfg.drawer.b === firstVer" :value="0">Nothing published</option><option v-for="h in b.hist" :key="h.ver" :value="h.ver" :disabled="h.ver === cfg.drawer.b">v{{ h.ver }}</option></select></label><label class="pp-f">To<select class="sel" v-model.number="cfg.drawer.b"><option v-for="h in b.hist" :key="h.ver" :value="h.ver" :disabled="h.ver === cfg.drawer.a">v{{ h.ver }}</option></select></label></div>
<diff-table v-if="cmp.length" :rows="cmp" :a="cfg.drawer.a ? 'v' + cfg.drawer.a : 'Before'" :b="'v' + cfg.drawer.b"></diff-table><p v-else class="z">These two versions are the same.</p></template>
<diff-table v-else-if="cfg.drawer.k === 'conflict'" :rows="cmp" :a="cfg.conflict.by + '’s draft'" b="Your draft"></diff-table>
<template v-else><p v-if="!cmp.length" class="z">Nothing would change.</p><div v-else><div class="lb">{{ cmp.length }} {{ cmp.length === 1 ? 'setting changes' : 'settings change' }}</div><diff-table :rows="cmp" a="Current draft" b="Proposed"></diff-table></div>
<fieldset v-if="overs.length" class="cks"><legend class="lb">Overrides to keep</legend><div class="opts one"><label v-for="o in overs" :key="o.k"><input type="checkbox" v-model="cfg.drawer.keep[o.k]" /><span>{{ o.l }}</span></label></div></fieldset></template>
<template #foot><button v-if="/^(deps|compare|vs)$/.test(cfg.drawer.k) || (ro && small)" type="button" class="b2" style="margin-left:auto" @click="close">Close</button>
<template v-else-if="cfg.drawer.k === 'conflict'"><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="button" class="b2" @click="useTheirs">Use their draft</button><button type="submit" class="b1">Keep mine</button></span></template>
<template v-else><button type="button" class="lnk" @click="close">Cancel</button><span class="pd-acts"><button type="submit" class="b1" :disabled="!small && !cmp.length">{{ /^new/.test(cfg.drawer.k) ? 'Add to draft' : 'Apply to draft' }}</button></span></template></template>
</side-drawer></transition>

<transition name="modal"><ask-dialog v-if="cfg.dialog" :big="/^(form|note)$/.test(cfg.dialog.k)" :title="ask.t" :close="shut" :busy="!!cfg.dialog.busy || cfg.saving">
<p v-for="t in ask.p" :key="t">{{ t }}</p><full-form v-if="cfg.dialog.k === 'form'"></full-form><note-view v-else-if="cfg.dialog.k === 'note'" big></note-view>
<dl v-if="cfg.dialog.k === 'publish'" class="kv bx"><div><dt>Provider</dt><dd>{{ prov.name }}</dd></div><div><dt>Facilities</dt><dd>{{ scopeText }}</dd></div><div><dt>Changes</dt><dd>{{ changedN }}</dd></div><div><dt>Effective</dt><dd>{{ fmtDay(cfg.effective) }}</dd></div><div v-if="approvers"><dt>Approved by</dt><dd>{{ approvers }}</dd></div><div v-if="nWarn"><dt>Warnings</dt><dd>{{ nWarn }} reviewed</dd></div></dl>
<div v-if="cfg.dialog.err" class="m-err" role="alert" data-fx><icon n="xC"></icon><span>{{ cfg.dialog.err }}</span></div>
<template #foot><button type="button" class="b2" :disabled="!!cfg.dialog.busy" @click="shut">{{ /^(form|note)$/.test(cfg.dialog.k) ? 'Close' : 'Cancel' }}</button>
<button v-if="cfg.dialog.k === 'leave'" type="button" class="b2" :disabled="cfg.saving" @click="leave(false)">Discard changes and continue</button>
<button v-if="cfg.dialog.k === 'leave'" type="button" class="b1" :disabled="cfg.saving" @click="leave(true)"><span v-if="cfg.saving" class="spin"></span>Save draft and continue</button>
<button v-else-if="cfg.dialog.k === 'publish'" type="button" class="b1" :disabled="cfg.dialog.busy" @click="publish"><span v-if="cfg.dialog.busy" class="spin"></span>{{ cfg.dialog.busy ? 'Publishing…' : cfg.dialog.err ? 'Try again' : pubL }}</button>
<button v-else-if="cfg.dialog.k === 'drop'" type="button" class="b1 bad" @click="drop">Discard draft</button>
<button v-else-if="cfg.dialog.k === 'restore'" type="button" class="b1" @click="restore">Restore as draft</button></template>
</ask-dialog></transition>
</main>`,
    setup() {
      const b = computed(() => book(cfg.prov)), un = computed(unsaved), ch = computed(changes), k = computed(checks), prov = computed(() => PH.provOf(cfg.prov) || {}), ro = computed(isRo), fs = computed(facs);
      const word = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
      const small = computed(() => !!cfg.drawer && /^(step|newstep|newfield)$/.test(cfg.drawer.k));
      const cmp = computed(() => {
        const d = cfg.drawer;
        if (!d || d.k === 'deps' || small.value) return [];
        if (d.k === 'vs') return diffs({ profile: cfg.work.profile, org: {}, fac: {} }, cfg.work, fs.value);
        if (d.k === 'compare') { const at = (v) => { const h = b.value.hist.find((x) => x.ver === v); return h ? h.data : null; }; return at(d.b) ? diffs(at(d.a), at(d.b), fs.value) : []; }
        if (d.k === 'conflict') return cfg.conflict ? diffs(cfg.conflict.data, cfg.work, fs.value) : [];
        return diffs(cfg.work, F.proposed(d), fs.value);
      });
      const ap = F.approval, asking = computed(() => ap.value === 'ask' || ap.value === 'back');
      const stop = computed(() => (k.value.block.length ? k.value.block.length + ' to fix first' : ap.value === 'back' ? 'Change the draft first' : !cfg.effective || cfg.effective < PH.TODAY ? 'Check the effective date' : !asking.value && !can.publish() ? 'You don’t have permission to publish' : ''));
      const note = computed(() => (cfg.sec === 'notes' && D.NOTES.find((x) => x.id === cfg.nt.open)) || null);
      const close = () => { const d = cfg.drawer || {}; cfg.drawer = null; focusOn({ template: '#b-tpl', conflict: '#b-conf', compare: '#h-' + d.b, profile: '#b-prof', vs: '#b-vs', step: '#set-' + d.id, newstep: '#b-step', newfield: '#b-field' }[d.k] || '#sec-h'); };
      const mayGo = () => {
        if (k.value.warn.length && !cfg.seen) { PH.toast('Review the warnings first.', 'warn'); focusOn('#rv-seen'); return false; }
        if (!cfg.note.trim()) { cfg.noteBad = true; focusOn('#rv-n'); return false; }
        return true;
      };
      return {
        cfg, C, b, prov, ro, cmp, small, stop, close, go, facs: fs, may: can, fmtDay: PH.fmtDay, save: F.save, discard: F.discard, review: F.review, publish: F.publish,
        ok: computed(() => cfg.status === 'ready' && PH.hasRehab(cfg.prov) && !cfg.denied),
        given: computed(() => PH.PROVIDERS.filter((p) => PH.hasRehab(p.id))), others: computed(() => PH.PROVIDERS.filter((p) => !PH.hasRehab(p.id))),
        unsavedN: computed(() => un.value.length), changedN: computed(() => ch.value.length), nWarn: computed(() => k.value.warn.length),
        secName: computed(() => (note.value ? note.value.l + ' v' + note.value.v : SECTIONS.find((s) => s.id === cfg.sec).l)), note, ap, cfgHash: PH.cfgHash, approvers: computed(F.approverNames),
        /* The two pages that aren't part of the provider's draft say so */
        about: computed(() => (cfg.sec === 'ownership' ? 'Who can change each setting, and who approves the change. This page is for reference.' : cfg.sec !== 'notes' ? '' : !note.value ? 'Platform templates for every hospital with Rehabilitation. They are saved and approved on their own, not with this draft.' : note.value.id === D.NOTES[0].id && cfg.nt.st === 'draft' ? 'Changes are saved to this version only, as you make them.' : 'A platform template for every hospital with Rehabilitation.')), facLabel: computed(() => facName(cfg.fac, fs.value)),
        ownText: computed(() => { const l = fs.value.filter((f) => cfg.work.fac[f.id]).map((f) => f.name); return l.length ? ' ' + l.join(' and ') + (l.length > 1 ? ' keep their own values.' : ' keeps its own values.') : ''; }),
        scopeText: computed(() => (ch.value.some((d) => d.at === 'all') ? 'All facilities' : uniq(ch.value.map((d) => facName(d.at, fs.value))).join(', '))),
        pubL: computed(() => (cfg.effective > PH.TODAY ? 'Schedule v' : 'Publish v') + nextVer()),
        nav: computed(() => {
          const l = b.value.pub ? ch.value : [], n = (id) => l.filter((d) => d.sec === id).length || null;
          return GROUPS.map((g) => ({ h: g.h, items: g.items.map((s) => ({ id: s[0], l: s[1], n: n(s[0]), nl: 'changed', hot: true })) }));
        }),
        bar: computed(() => !cfg.done && (cfg.sec === 'review' ? ch.value.length > 0 && can.edit() && !cfg.lost : ['history', 'notes', 'ownership'].indexOf(cfg.sec) < 0 && !ro.value)),
        why: computed(() => stop.value || (ap.value !== 'wait' && k.value.warn.length && !cfg.seen ? word(k.value.warn.length, 'warning') + ' to review' : '')),
        /* Moving to another provider or facility waits for an answer when there are unsaved edits */
        setProv: (e) => { const to = e.target.value; e.target.value = cfg.prov; PH.go(PH.cfgHash(to)); },
        setFac: (e) => { const to = e.target.value, next = () => { cfg.fac = to; }; if (!un.value.length) { next(); return; } e.target.value = cfg.fac; cfg.dialog = { k: 'leave', to: facName(to, fs.value), go: next }; },
        assign: () => { if (cfg.denied) cfg.denied = false; else C.given = C.given.concat([cfg.prov]); PH.toast('Rehabilitation assigned to ' + prov.value.name + '.', 'success'); focusOn('#sec-h'); },
        retry: () => { cfg.retrying = true; setTimeout(() => { F.apply('progress', { sec: cfg.sec, prov: cfg.prov }); PH.catUrl(''); }, PH.delay(900)); },
        title: computed(() => { const d = cfg.drawer; return !d ? '' : { deps: 'Module dependencies', compare: 'Compare versions', conflict: 'Two drafts', template: 'New platform template', vs: 'Compared with the template', newstep: 'Add a step', newfield: 'Add a field', step: (D.STEPS.find((s) => s.id === d.id) || {}).act }[d.k] || 'Apply ' + profOf(d.id).l; }),
        firstVer: computed(() => Math.min(...b.value.hist.map((h) => h.ver))),
        overs: computed(() => { const d = cfg.drawer; return !d || d.k !== 'profile' ? [] : Object.keys(d.keep).map((key) => { const [id, at] = key.split('@'); return { k: key, l: setOf(id).l + ': ' + show(eff(cfg.work, id, at).v, id).toLowerCase() + ', ' + (at === 'all' ? 'all facilities' : facName(at, fs.value)) }; }); }),
        profL: computed(() => (cfg.work.profile ? profOf(cfg.work.profile).l : '')),
        submit: () => { const d = cfg.drawer; if (small.value) { if (ro.value) close(); else if (d.k === 'step') F.applyStep(); else F.saveNew(); } else if (d.k === 'conflict') { cfg.conflict = null; cfg.drawer = null; F.save(); focusOn('#sec-h'); } else if (d.k === 'profile' || d.k === 'template') F.applyDrawer(); else close(); },
        useTheirs: () => { const c = cfg.conflict; Object.assign(cfg, { drawer: null, conflict: null, work: clone(c.data) }); b.value.draft = { data: clone(c.data), at: c.at, by: c.by, from: b.value.pub.ver }; PH.toast(c.by + '’s draft is loaded.', 'success'); focusOn('#sec-h'); },
        shut: () => { const k = cfg.dialog.k; cfg.dialog = null; if (k === 'form' || k === 'note') focusOn('#b-full'); },
        ask: computed(() => {
          const d = cfg.dialog;
          if (!d) return { t: '', p: [] };
          if (d.k === 'form') return { t: (cfg.form === 'pub' && b.value.pub ? 'Published v' + b.value.pub.ver : 'Draft') + ' preview', p: [] };
          if (d.k === 'note') return { t: { desktop: 'On a desktop', tablet: 'On a tablet', signed: 'Signed output' }[cfg.nt.view], p: [] };
          if (d.k === 'leave') { const n = un.value.length; return { t: 'You have unsaved changes', p: [word(n, 'change') + ' for ' + prov.value.name + ', ' + facName(cfg.fac, fs.value) + ', ' + (n === 1 ? 'isn’t' : 'aren’t') + ' saved. Choose what to do before ' + (d.to ? 'switching to ' + d.to : 'leaving') + '.'] }; }
          if (d.k === 'publish') return { t: (cfg.effective > PH.TODAY ? 'Schedule' : 'Publish') + ' configuration v' + nextVer() + '?', p: ['New work only. Started episodes keep their version.'] };
          if (d.k === 'drop') return { t: 'Discard this draft?', p: ['The draft goes back to ' + (b.value.pub ? 'v' + b.value.pub.ver : 'the start') + '. The live environment doesn’t change.'] };
          return { t: 'Restore v' + d.ver + ' as a draft?', p: ['Nothing goes live until the draft is reviewed and published.'].concat(b.value.draft || un.value.length ? ['It replaces the current draft.'] : []) };
        }),
        leave: (keep) => { const d = cfg.dialog, next = () => { cfg.dialog = null; d.go(); }; d.err = ''; if (keep) F.save(next); else { cfg.work = clone(saved()); cfg.saveErr = false; next(); } },
        askPublish: () => { if (mayGo()) cfg.dialog = { k: 'publish', busy: false, err: '' }; },
        send: () => { if (mayGo()) F.sendForApproval(); },
        drop: () => { const x = b.value, was = x.draft; x.draft = null; cfg.work = clone(saved()); cfg.dialog = null; PH.toast('Draft discarded.', 'info', { label: 'Undo', run: () => { x.draft = was; cfg.work = clone(was.data); } }); },
        restore: () => { const v = cfg.dialog.ver, h = b.value.hist.find((x) => x.ver === v); b.value.draft = { data: clone(h.data), at: F.now(), by: 'You', from: v }; cfg.work = clone(h.data); cfg.dialog = null; go('review'); PH.toast('v' + v + ' restored as a draft.', 'success'); }
      };
    }
  };
})();
