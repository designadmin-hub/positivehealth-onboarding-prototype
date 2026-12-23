/* Module catalogue: the configuration pages under Forms and approvals. js/module-config-forms-data.js has what they show,
   js/module-config.js the values, and js/module-config-pages.js puts them on the page. */
(function () {
  const { computed } = Vue;
  const F = PH.CFG, D = F.D, cfg = F.cfg, P = PH.CFG_PARTS, { LOCK, LATER, SrcTag, EditTag, Trail } = P, focusOn = PH.catFocus;
  const row = (id) => F.rowOf(F.setOf(id)), isKd = () => cfg.prov === PH.CAT.KD, put = (id, v) => F.putAll({ [id]: v });
  const TICK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>';

  /* ---------- Sign-off and approvals ---------- */
  const CfgSignoff = {
    components: { EditTag, Trail, InfoTip: PH.InfoTip }, props: { ro: Boolean },
    template: `<div class="blk"><div class="blk-h"><h3 id="so-h">Who signs the care plan</h3><edit-tag :t="s.tag"></edit-tag></div>
<div class="en" role="radiogroup" aria-labelledby="so-h" id="set-signoff"><label v-for="o in s.opts" :key="o" class="ob"><input type="radio" name="signoff" :checked="s.v === o" :disabled="ro" @change="put('signoff', o)" /><span>{{ o }}</span></label></div>
<p class="fix">${LOCK}A physician always signs before sessions start.</p><trail :x="s" :ro="ro"></trail></div>
<div class="blk"><div class="blk-h"><h3 id="ap-h">Who approves clinical changes</h3><info-tip about="the clinical approver" text="Approves clinical changes to this configuration before they are published. A change of approver is approved by the current one."></info-tip><edit-tag :t="a.tag"></edit-tag></div>
<div class="en ap" role="radiogroup" aria-labelledby="ap-h" id="set-approver"><label v-for="x in people" :key="x.id" class="ob" :class="{no: x.no}"><input type="radio" name="approver" :checked="a.v === x.id" :disabled="ro || !!x.no" @change="put('approver', x.id)" /><span>{{ x.who || x.id }}<small v-if="x.who">{{ x.id }}</small><small class="st"><span class="dot" :style="{background: x.no ? '#8C93AE' : '#2E9E6A'}"></span>{{ x.no || (x.who ? 'Available' : 'No one added yet') }}</small></span></label></div><trail :x="a" :ro="ro"></trail></div>
<div class="blk"><div class="blk-h"><h3>What needs approval</h3><button type="button" class="lnk end" @click="go('ownership')">Ownership</button></div>
<div class="tw"><table class="t dt"><thead><tr><th scope="col">Change</th><th scope="col">Who decides</th><th scope="col">Before publishing</th></tr></thead><tbody>
<tr v-for="x in rules" :key="x.l"><th scope="row"><b>{{ x.l }}</b><span v-if="x.eg" class="sub-t">{{ x.eg }}</span></th><td data-l="Who decides"><b :key="x.who" data-fx>{{ x.who }}</b><span v-if="x.role" class="sub-t">{{ x.role }}</span></td><td data-l="Before publishing">{{ x.then }}</td></tr></tbody></table></div></div>`,
    setup() {
      const s = computed(() => row('signoff')), a = computed(() => row('approver'));
      return {
        s, a, put, go: F.go, people: computed(() => (isKd() ? D.APPROVERS : D.APPROVERS.filter((x) => !x.no).map((x) => ({ id: x.id })))),
        rules: computed(() => {
          const kd = isKd(), him = D.APPROVERS.find((x) => x.id === a.value.v);
          return [
            { l: 'Routine local settings', who: kd ? 'KD hospital administrator' : 'Hospital administrator', then: 'No approval, and no PositiveHealth ticket' },
            { l: 'Clinical changes', eg: 'Disciplines, settings, pathways, sign-off', who: kd ? him.who : him.id, role: kd ? him.id : 'Clinical approver', then: 'Approval needed' },
            { l: 'Commercial changes', eg: 'Billing options', who: kd ? D.FINANCE : 'Finance head', role: kd ? 'KD finance head' : '', then: 'Approval needed' },
            { l: 'Protected controls', who: 'PositiveHealth', then: 'A hospital can’t change them' }
          ];
        })
      };
    }
  };

  /* ---------- Forms and messages ---------- */
  const CfgForms = {
    components: { EditTag, Trail, InfoTip: PH.InfoTip }, props: { ro: Boolean },
    template: `<div class="blk fm-g"><fieldset v-for="x in looks" :key="x.id" class="cks" :id="'set-' + x.id"><legend class="lb">{{ x.l }}<edit-tag :t="x.tag"></edit-tag></legend><div class="obs"><label v-for="o in x.opts" :key="o" class="ob"><input type="radio" :name="x.id" :checked="x.v === o" :disabled="ro" @change="put(x.id, o)" /><span>{{ named(o) }}</span></label></div><trail :x="x" :ro="ro"></trail></fieldset></div>
<div class="blk"><div class="blk-h"><h3>Forms and documents</h3><span class="sub-t end" role="status">{{ on }} of {{ forms.length }} on</span></div>
<div class="tw"><table class="t st-t fm"><thead><tr><th scope="col">Form</th><th scope="col">Used at</th><th scope="col">Signed by</th><th scope="col">Draft</th></tr></thead><tbody>
<tr v-for="x in forms" :key="x.id" :class="{mod: x.changed}"><th scope="row"><b>{{ x.l }}</b><edit-tag :t="x.tag"></edit-tag><trail v-if="!x.lock" :x="x" :ro="ro"></trail></th><td data-l="Used at">{{ x.at }}</td><td data-l="Signed by">{{ x.by }}</td>
<td data-l="Draft"><span v-if="x.lock" class="fd-k">${LOCK}Always on<info-tip about="the care plan form" text="A physician approves every care plan, so this form can’t be turned off."></info-tip></span><label v-else class="tog"><input type="checkbox" role="switch" :id="'set-' + x.id" :checked="x.v" :disabled="ro" :aria-label="x.l" @change="put(x.id, $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span><span class="tog-w" aria-hidden="true">{{ x.v ? 'On' : 'Off' }}</span></label></td></tr></tbody></table></div></div>
<div class="blk"><div class="blk-h"><h3>Messages to patients</h3></div>
<div class="tw"><table class="t st-t ms"><thead><tr><th scope="col">Message</th><th scope="col">When</th><th v-for="w in D.WAYS" :key="w" scope="col">{{ w }}</th></tr></thead><tbody>
<tr v-for="x in msgs" :key="x.id" :class="{mod: x.changed}" :id="'set-' + x.id"><th scope="row"><b>{{ x.short }}</b><edit-tag :t="x.tag"></edit-tag><span v-if="!x.v" class="sub-t">Not sent</span><trail :x="x" :ro="ro"></trail></th><td data-l="When">{{ x.when }}</td>
<td v-for="w in D.WAYS" :key="w" class="ms-w"><label class="ck"><input type="checkbox" :checked="has(x, w)" :disabled="ro" :aria-label="x.short + ' by ' + w" @change="way(x, w, $event.target.checked)" /><span class="ms-l" aria-hidden="true">{{ w }}</span></label></td></tr></tbody></table></div></div>
<div class="blk"><div class="blk-h"><h3>Session notes</h3></div>
<div class="one" :class="{mod: soap.changed}"><label class="tog"><span class="tog-l">SOAP documentation</span><input type="checkbox" role="switch" id="set-soap" :checked="soap.v" :disabled="ro" @change="put('soap', $event.target.checked)" /><span class="tog-t" aria-hidden="true"></span></label><edit-tag :t="soap.tag"></edit-tag><button type="button" class="lnk end" @click="go('notes')">Note templates</button><trail :x="soap" :ro="ro"></trail></div></div>`,
    setup() {
      const has = (x, w) => x.v.split(', ').indexOf(w) > -1, forms = computed(() => D.FORMS.map((x) => (x.lock ? x : F.rowOf(x))));
      return {
        D, put, go: F.go, named: F.named, has, forms, soap: computed(() => row('soap')),
        looks: computed(() => [row('letterhead'), row('doclang')]), msgs: computed(() => D.MESSAGES.map(F.rowOf)),
        on: computed(() => forms.value.filter((x) => x.lock || x.v).length),
        way: (x, w, yes) => put(x.id, D.WAYS.filter((o) => (o === w ? yes : has(x, o))).join(', '))
      };
    }
  };

  /* ---------- Note templates ---------- */
  const STATE = { draft: ['Draft', '#C27803'], review: ['In review', '#4650C6'], pub: ['Published', '#2E9E6A'], retired: ['Retired', '#8C93AE'], old: ['Superseded', '#8C93AE'] };
  const NEW = D.NOTES[0].id, OLD = D.NOTES[1].id, later = () => cfg.nt.eff > PH.TODAY;
  /* Where a template is. The version being edited moves on, and the one before it is replaced once the new one takes effect. */
  const noteNow = (x) => {
    const st = cfg.nt.st, day = PH.fmtDay(cfg.nt.eff);
    if (x.id === NEW) return Object.assign({}, x, { s: st, note: st === 'draft' ? 'Effective ' + day + ' when published' : st === 'review' ? 'With a platform clinical reviewer' : (later() ? 'Effective ' : 'Since ') + day });
    if (x.id === OLD && st === 'pub' && !later()) return Object.assign({}, x, { s: 'old', note: 'Replaced by v' + D.NOTES[0].v });
    return x;
  };
  const NoteState = { props: { s: String }, setup: () => ({ STATE }), template: '<span class="st"><span class="dot" :style="{background: STATE[s][1]}"></span>{{ STATE[s][0] }}</span>' };

  /* The note as it would look. A picture, so nothing in it can be filled in. */
  const NoteView = {
    props: { big: Boolean },
    template: `<div class="rg nv" :class="[nt.view, {big}]" role="img" :aria-label="about"><template v-if="nt.view !== 'signed'"><div class="rg-b"><span class="rg-l">{{ mark }}</span><b>SOAP progress note</b><span>{{ me }}</span></div>
<div class="rg-m"><p class="nv-p">Sample patient A, OPD</p><div class="nv-f"><transition-group name="row" @leave="(el, done) => done()"><div v-for="x in rows" :key="x.id"><span class="rg-n">{{ x.l }}<em v-if="x.req">*</em><small v-else>Optional</small></span><span class="nv-i" :class="{ph: !x.text}">{{ x.text || x.why }}</span></div></transition-group></div>
<div class="rg-a"><span>Save draft</span><span class="on">Sign</span></div></div></template>
<div v-else class="nv-o"><div v-if="letter" class="nv-h"><span class="rg-l">{{ mark }}</span><b>{{ name }}</b></div><b class="rg-t">SOAP progress note</b>
<dl class="nv-d"><div><dt>Patient and episode</dt><dd>Sample patient A, sample episode</dd></div><div><dt>Encounter</dt><dd>Sample OPD visit</dd></div></dl>
<div v-for="x in rows.filter((r) => r.text || r.req)" :key="x.id" class="nv-s"><b>{{ x.l }}</b><span>{{ x.text || 'Filled in by the therapist' }}</span></div>
<p class="nv-e"><b>Signed by {{ me }}</b>{{ role ? ', ' + role : '' }}<br />2 Dec 2026, template v{{ v }}</p></div></div>`,
    setup() {
      const name = computed(() => (PH.provOf(cfg.prov) || {}).name || ''), me = computed(() => (isKd() ? 'Neha Shah' : 'Sample therapist'));
      const rows = computed(() => cfg.nt.fields.map((f) => { const x = D.NOTE_FIELDS.find((o) => o.id === f.id); return Object.assign({}, x, { req: f.req, text: x.eg ? x.eg.replace('{who}', me.value) : '' }); }));
      return {
        nt: computed(() => cfg.nt), name, me, rows, v: D.NOTES[0].v, role: computed(() => (isKd() ? D.APPROVERS.find((x) => x.who === me.value).id : '')), mark: computed(() => (isKd() ? 'KD' : PH.initials(name.value))),
        letter: computed(() => F.val('letterhead') !== 'Plain'), about: computed(() => 'The note with ' + rows.value.length + ' fields: ' + rows.value.map((x) => x.l + (x.req ? ', required' : ', optional')).join('; '))
      };
    }
  };

  const CfgNotes = {
    components: { NoteState, NoteView, Seg: PH.Seg, Icon: PH.Icon, InfoTip: PH.InfoTip },
    template: `<template v-if="!at"><div class="blk"><div class="tw"><table class="t st-t nl"><thead><tr><th scope="col">Template</th><th scope="col">Status</th><th scope="col">Disciplines</th><th scope="col">Care settings</th></tr></thead><tbody>
<tr v-for="x in list" :key="x.id" class="go" @click="row($event, x)"><th scope="row"><a class="lnk" :href="href(x.id)">{{ x.l }}</a><span class="sub-t">v{{ x.v }}</span></th><td data-l="Status"><note-state :s="x.s"></note-state><span class="sub-t">{{ x.note }}</span></td><td data-l="Disciplines">{{ x.disc }}</td><td data-l="Care settings">{{ x.care }}</td></tr></tbody></table></div></div>
<div class="blk"><div class="blk-h"><h3>Who can do what</h3></div><div class="tw"><table class="t dt pt nw"><thead><tr><th scope="col">Role</th><th scope="col">Can do</th></tr></thead><tbody><tr v-for="x in D.NOTE_WHO" :key="x[0]"><th scope="row">{{ x[0] }}</th><td data-l="Can do">{{ x[1] }}</td></tr></tbody></table></div></div></template>

<template v-else><div class="blk nt-t"><div class="nt-b"><ol v-if="at.id === NEW" class="nst" aria-label="Where this version is"><li v-for="(x, i) in ['draft', 'review', 'pub']" :key="x" :class="{on: i === step, ok: i < step}" :aria-current="i === step ? 'step' : null"><span class="nst-n" aria-hidden="true"><template v-if="i < step">${TICK}</template><template v-else>{{ i + 1 }}</template></span>{{ STATE[x][0] }}</li></ol><note-state v-else :s="at.s"></note-state>
<div v-if="edit" class="nt-e"><span id="nt-e">Takes effect</span><seg v-model="nt.eff" label="Takes effect" :options="[{v: TODAY, l: 'Today'}, {v: D.NOTE_LATER, l: day(D.NOTE_LATER)}]"></seg></div><span v-else class="nt-n" role="status">{{ at.note }}</span>
<button v-if="edit" type="button" class="b1" id="b-nt" @click="submit">Submit for review</button><button v-else-if="at.id === NEW && nt.st === 'review' && may" type="button" class="b2" id="b-nt" @click="withdraw">Withdraw</button></div></div>

<div v-if="at.id === NEW" class="blk fx"><div class="fx-l"><div class="blk-h"><h3>Fields</h3><span class="sub-t">{{ nReq }} required, {{ nt.fields.length - nReq }} optional</span></div>
<div class="tw"><table class="t nf"><thead><tr><th scope="col">Field</th><th scope="col">Required</th><th scope="col">A hospital can</th><th v-if="edit" scope="col">Order</th></tr></thead><transition-group tag="tbody" name="row" @leave="(el, done) => done()">
<tr v-for="(x, i) in fields" :key="x.id"><th scope="row"><b>{{ x.l }}</b><span class="sub-t">{{ x.why }}</span></th>
<td data-l="Required"><label class="tog"><input type="checkbox" role="switch" :checked="x.req" :disabled="!edit" :aria-label="x.l + ' is required'" @change="nt.fields[i].req = $event.target.checked" /><span class="tog-t" aria-hidden="true"></span></label></td><td data-l="A hospital can">{{ x.can }}</td>
<td v-if="edit" data-l="Order" class="nf-m"><button type="button" :id="'up-' + x.id" :disabled="!i" :aria-label="'Move ' + x.l + ' up'" @click="move(i, -1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button><button type="button" :id="'down-' + x.id" :disabled="i === fields.length - 1" :aria-label="'Move ' + x.l + ' down'" @click="move(i, 1)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button></td></tr></transition-group></table></div>
<span class="sr" role="status">{{ said }}</span>
<div class="nx-l"><b>Always in the note</b><info-tip about="what is always in the note" text="A hospital can never edit these."></info-tip><ul><li v-for="x in D.NOTE_FIXED" :key="x">${LOCK}{{ x }}</li></ul></div></div>
<aside class="fx-p" aria-labelledby="nv-h"><div class="blk-h"><h3 id="nv-h">Preview</h3><span class="smp">Sample data</span><button type="button" class="b2 sm end" id="b-full" @click="cfg.dialog = {k: 'note'}">Full size</button></div>
<seg v-model="nt.view" label="Preview" :options="[{v: 'desktop', l: 'Desktop'}, {v: 'tablet', l: 'Tablet'}, {v: 'signed', l: 'Signed output'}]"></seg><note-view :key="nt.view" data-fx></note-view></aside></div>
<div v-else class="blk">${LATER('The fields of this template aren’t here yet', 'The old screens only show the fields of SOAP progress note v2.1.')}</div>

<div class="blk ovb"><section aria-labelledby="na-h"><div class="blk-h"><h3 id="na-h">Where it applies</h3></div><dl class="kv bx"><div v-for="x in where" :key="x[0]"><dt>{{ x[0] }}</dt><dd>{{ x[1] }}</dd></div></dl></section>
<section v-if="soap" aria-labelledby="vr-h"><div class="blk-h"><h3 id="vr-h">Versions</h3><info-tip about="versions" text="Signed notes keep their version. Drafts are not moved to a new one."></info-tip></div><ul class="vr"><li v-for="x in versions" :key="x.v"><b>v{{ x.v }}</b><note-state :s="x.s"></note-state><span>{{ x.on }}</span></li></ul></section></div></template>`,
    setup() {
      const at = computed(() => { const x = D.NOTES.find((o) => o.id === cfg.nt.open); return x ? noteNow(x) : null; });
      const may = computed(() => PH.catCan.edit()), edit = computed(() => !!at.value && at.value.id === NEW && cfg.nt.st === 'draft' && may.value), said = Vue.ref(''), soap = computed(() => !!at.value && at.value.l === D.NOTES[0].l);
      const href = (id) => PH.cfgHash(cfg.prov, 'notes/' + id);
      const move = (i, by) => {
        const l = cfg.nt.fields.slice(), x = l.splice(i, 1)[0], to = i + by, end = to === 0 || to === l.length;
        l.splice(to, 0, x);
        cfg.nt.fields = l;
        said.value = D.NOTE_FIELDS.find((o) => o.id === x.id).l + ' is now field ' + (to + 1) + ' of ' + l.length;
        focusOn('#' + ((by < 0) === end ? 'down-' : 'up-') + x.id);
      };
      return {
        D, cfg, NEW, STATE, TODAY: PH.TODAY, day: PH.fmtDay, at, may, edit, said, soap, href, move, nt: computed(() => cfg.nt), list: computed(() => D.NOTES.map(noteNow)),
        row: (e, x) => { if (!e.target.closest('a')) location.hash = href(x.id); },
        step: computed(() => ['draft', 'review', 'pub'].indexOf(cfg.nt.st)), nReq: computed(() => cfg.nt.fields.filter((f) => f.req).length),
        fields: computed(() => cfg.nt.fields.map((f) => Object.assign({}, D.NOTE_FIELDS.find((o) => o.id === f.id), { req: f.req }))),
        where: computed(() => (at.value.id === NEW ? D.NOTE_FOR : [['Disciplines', at.value.disc], ['Care settings', at.value.care]])),
        versions: computed(() => { const a = noteNow(D.NOTES[0]), b = noteNow(D.NOTES[1]); return [{ v: a.v, s: a.s, on: a.s === 'pub' ? PH.fmtDay(cfg.nt.eff) : '' }, { v: b.v, s: b.s, on: '1 Oct 2026' }, { v: '1.0', s: 'old', on: '1 Jun 2026' }]; }),
        /* A reviewer answers after a few seconds, so the whole way can be clicked through */
        submit: () => {
          const nt = cfg.nt;
          nt.st = 'review';
          PH.toast('Sent for review.', 'success');
          focusOn('#b-nt');
          PH.later(PH.delay(6000), () => { if (cfg.nt === nt && nt.st === 'review') { nt.st = 'pub'; PH.toast('SOAP progress note v' + D.NOTES[0].v + ' was approved and published.', 'success'); } });
        },
        withdraw: () => { cfg.nt.st = 'draft'; PH.toast('Back to a draft.', 'info'); focusOn('#b-nt'); }
      };
    }
  };

  /* ---------- Ownership and permissions ---------- */
  const FROM = { O: 'Overridden', I: 'Inherited', N: 'Not allowed' };
  const CfgOwnership = {
    components: { Icon: PH.Icon, InfoTip: PH.InfoTip },
    template: `<div class="blk"><div class="ct"><label class="search"><icon n="search"></icon><span class="sr">Search these settings</span><input type="search" v-model="own.q" placeholder="Search these settings" @keydown.esc="own.q = ''"><button v-if="own.q" type="button" class="clr" aria-label="Clear search" @click="own.q = ''"><icon n="x" :size="14"></icon></button></label>
<label class="ck"><input type="checkbox" v-model="own.only" />Overridden only</label><span class="ct-n" role="status">{{ shown }} of {{ total }} shown</span></div>
<div class="tabs" role="group" aria-label="Who can change it"><button v-for="x in tabs" :key="x.id" type="button" class="fb" :aria-pressed="own.by === x.id ? 'true' : 'false'" @click="own.by = x.id"><span v-if="x.dot" class="dot" :style="{background: x.dot}"></span>{{ x.l }}<span class="fb-n">{{ x.n }}</span></button></div>
<div v-if="!shown" class="state" data-fx><span class="state-ic"><icon n="searchX" :size="22"></icon></span><h3>No settings match</h3><p>Try another word or clear the filters.</p><button type="button" class="b2" @click="clear">Clear filters</button></div>
<div v-else class="tw"><table class="t st-t ow"><thead><tr><th scope="col">Setting</th><th scope="col">Value</th><th scope="col">Who can change it</th><th scope="col">Approval<info-tip about="approval" text="A change that needs no approval is still saved with its history."></info-tip></th><th scope="col">Override<info-tip about="overrides" text="Overridden means the hospital set its own value. Inherited means it uses the platform’s."></info-tip></th></tr></thead>
<tbody v-for="g in groups" :key="g.h"><tr class="gh"><th colspan="5" scope="rowgroup">{{ g.h }}<span v-if="g.note" class="gh-n">{{ g.note }}</span></th></tr>
<tr v-for="x in g.rows" :key="x.id" :id="x.id" tabindex="-1"><th scope="row"><b>{{ x.l }}</b><span v-if="x.lim" class="sub-t">{{ x.lim }}</span><button v-if="x.live" type="button" class="lnk ow-l" :aria-label="'Open ' + x.l + ' in ' + x.page" @click="find(x.live)">Open in {{ x.page }}</button></th>
<td data-l="Value">{{ x.v }}</td><td data-l="Who can change it"><span class="st"><span class="dot" :style="{background: x.who.dot}"></span>{{ x.who.l }}</span><span v-if="x.by" class="sub-t">{{ x.by }}</span></td>
<td data-l="Approval" :class="{z: x.ok === 'None'}">{{ x.ok }}</td><td data-l="Override" :class="{z: x.from !== 'O'}">{{ FROM[x.from] }}</td></tr></tbody></table></div></div>`,
    setup() {
      const own = computed(() => cfg.own), up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      /* The old screens are KD's. Another provider hasn't changed anything here, so it shows the platform's side. Rows that are set on another page follow the draft. */
      const all = computed(() => {
        const kd = isKd();
        return D.OWNERSHIP.map((g) => ({ h: g.h, note: g.note, rows: g.rows.map((r) => {
          const x = Object.assign({}, r, { who: D.OWNERS.find((o) => o.id === r.o) });
          if (r.live) {
            const e = F.eff(cfg.work, r.live, cfg.fac), s = F.setOf(r.live);
            Object.assign(x, { v: r.v ? r.v.replace('{' + r.live + '}', e.v) : F.show(e.v), from: e.src === 'org' || e.src === 'fac' ? 'O' : 'I', page: F.SECTIONS.find((o) => o.id === s.sec).l });
          } else if (!kd && r.from === 'O') Object.assign(x, { v: 'Platform default', from: 'I' });
          if (!kd) Object.assign(x, { by: up(r.by.replace(/^KD /, '')), lim: r.lim.replace('KD ', 'hospital ') });
          return x;
        }) }));
      });
      const hit = (x, g) => { const q = cfg.own.q.trim().toLowerCase(); return (!cfg.own.only || x.from === 'O') && (!q || [x.l, x.v, x.lim, x.by, x.ok, g.h].join(' ').toLowerCase().indexOf(q) > -1); };
      const found = computed(() => all.value.map((g) => Object.assign({}, g, { rows: g.rows.filter((x) => hit(x, g)) }))), flat = (l) => l.reduce((a, g) => a.concat(g.rows), []);
      const groups = computed(() => found.value.map((g) => Object.assign({}, g, { rows: g.rows.filter((x) => cfg.own.by === 'all' || x.o === cfg.own.by) })).filter((g) => g.rows.length));
      return {
        D, own, FROM, groups, find: F.find, total: computed(() => flat(all.value).length), shown: computed(() => flat(groups.value).length),
        tabs: computed(() => { const l = flat(found.value); return [{ id: 'all', l: 'All', n: l.length }].concat(D.OWNERS.map((o) => ({ id: o.id, l: o.l, dot: o.dot, n: l.filter((x) => x.o === o.id).length }))); }),
        clear: () => { cfg.own = { q: '', by: 'all', only: false }; }
      };
    }
  };

  Object.assign(P, { CfgSignoff, CfgForms, CfgNotes, NoteView, CfgOwnership });
})();
